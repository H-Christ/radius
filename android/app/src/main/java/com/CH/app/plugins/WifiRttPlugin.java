package com.CH.app.plugins;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.net.wifi.ScanResult;
import android.net.wifi.WifiManager;
import android.net.wifi.rtt.RangingRequest;
import android.net.wifi.rtt.RangingResult;
import android.net.wifi.rtt.RangingResultCallback;
import android.net.wifi.rtt.WifiRttManager;
import android.os.Build;
import android.util.Log;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;

@CapacitorPlugin(
    name = "WifiRtt",
    permissions = {
        @Permission(
            alias = "fineLocation",
            strings = { android.Manifest.permission.ACCESS_FINE_LOCATION }
        ),
        @Permission(
            alias = "wifiState",
            strings = { android.Manifest.permission.ACCESS_WIFI_STATE,
                        android.Manifest.permission.CHANGE_WIFI_STATE }
        )
    }
)
public class WifiRttPlugin extends Plugin {

    private static final String TAG = "WifiRttPlugin";

    private WifiRttManager rttManager;
    private WifiManager wifiManager;
    private Executor executor = Executors.newSingleThreadExecutor();
    private boolean isRanging = false;
    private android.os.Handler mainHandler = new android.os.Handler(android.os.Looper.getMainLooper());
    private Runnable rangingRunnable;

    @PluginMethod
    public void getCapabilities(PluginCall call) {
        JSObject result = new JSObject();

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            result.put("supported", false);
            result.put("reason", "Android 9+ required for WiFi RTT");
            call.resolve(result);
            return;
        }

        boolean hasRtt = getContext().getPackageManager()
            .hasSystemFeature(PackageManager.FEATURE_WIFI_RTT);
        result.put("supported", hasRtt);
        if (!hasRtt) {
            result.put("reason", "Device does not support WiFi RTT");
        }
        call.resolve(result);
    }

    @PluginMethod
    public void startRanging(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            call.reject("WiFi RTT requires Android 9+");
            return;
        }

        int intervalMs = call.getInt("intervalMs", 2000);

        // Check location permission
        if (getPermissionState("fineLocation") != PermissionState.GRANTED) {
            saveCall(call);
            requestAllPermissions(call, "onRttPermissionResult");
            return;
        }

        doStartRanging(call, intervalMs);
    }

    @PermissionCallback
    private void onRttPermissionResult(PluginCall call) {
        if (getPermissionState("fineLocation") != PermissionState.GRANTED) {
            call.reject("Location permission denied (required for WiFi RTT)");
            return;
        }
        int intervalMs = call.getInt("intervalMs", 2000);
        doStartRanging(call, intervalMs);
    }

    private void doStartRanging(PluginCall call, int intervalMs) {
        try {
            wifiManager = (WifiManager) getContext().getApplicationContext()
                .getSystemService(Context.WIFI_SERVICE);
            rttManager = (WifiRttManager) getContext().getSystemService(Context.WIFI_RTT_RANGING_SERVICE);

            if (rttManager == null) {
                call.reject("WiFi RTT service not available");
                return;
            }

            isRanging = true;

            // Start periodic ranging
            rangingRunnable = new Runnable() {
                @Override
                public void run() {
                    if (!isRanging) return;
                    performRangingScan();
                    mainHandler.postDelayed(this, intervalMs);
                }
            };

            // Trigger initial WiFi scan, then start ranging loop
            performRangingScan();
            mainHandler.postDelayed(rangingRunnable, intervalMs);

            call.resolve(new JSObject().put("status", "ranging"));
        } catch (Exception e) {
            Log.e(TAG, "Failed to start WiFi RTT", e);
            call.reject("Failed to start WiFi RTT: " + e.getMessage());
        }
    }

    private void performRangingScan() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) return;
        if (wifiManager == null || rttManager == null) return;

        try {
            // Get cached scan results (WiFi scan runs in background by the system)
            List<ScanResult> scanResults = wifiManager.getScanResults();
            List<ScanResult> rttCapable = new ArrayList<>();

            for (ScanResult sr : scanResults) {
                if (sr.is80211mcResponder()) {
                    rttCapable.add(sr);
                }
            }

            if (rttCapable.isEmpty()) {
                // No 802.11mc APs found — emit empty result
                JSObject data = new JSObject();
                data.put("type", "scan");
                data.put("accessPoints", new JSArray());
                data.put("timestamp", System.currentTimeMillis());
                notifyListeners("rttResult", data);
                return;
            }

            // Cap at 10 APs per request (API limit)
            if (rttCapable.size() > 10) {
                rttCapable = rttCapable.subList(0, 10);
            }

            RangingRequest.Builder builder = new RangingRequest.Builder();
            for (ScanResult ap : rttCapable) {
                builder.addAccessPoint(ap);
            }
            RangingRequest request = builder.build();

            rttManager.startRanging(request, executor, new RangingResultCallback() {
                @Override
                public void onRangingResults(List<RangingResult> results) {
                    JSArray apResults = new JSArray();
                    for (RangingResult rr : results) {
                        if (rr.getStatus() == RangingResult.STATUS_SUCCESS) {
                            JSObject ap = new JSObject();
                            ap.put("bssid", rr.getMacAddress().toString());
                            ap.put("distance", rr.getDistanceMm() / 1000.0); // mm to meters
                            ap.put("distanceStdDev", rr.getDistanceStdDevMm() / 1000.0);
                            ap.put("rssi", rr.getRssi());
                            ap.put("numAttempted", rr.getNumAttemptedMeasurements());
                            ap.put("numSuccessful", rr.getNumSuccessfulMeasurements());
                            ap.put("timestamp", rr.getRangingTimestampMillis());

                            // Find matching scan result for SSID
                            for (ScanResult sr : scanResults) {
                                if (sr.BSSID != null && sr.BSSID.equals(rr.getMacAddress().toString())) {
                                    ap.put("ssid", sr.SSID);
                                    ap.put("frequency", sr.frequency);
                                    break;
                                }
                            }
                            apResults.put(ap);
                        }
                    }

                    JSObject data = new JSObject();
                    data.put("type", "scan");
                    data.put("accessPoints", apResults);
                    data.put("timestamp", System.currentTimeMillis());
                    notifyListeners("rttResult", data);
                }

                @Override
                public void onRangingFailure(int code) {
                    Log.w(TAG, "WiFi RTT ranging failed with code: " + code);
                }
            });
        } catch (SecurityException e) {
            Log.w(TAG, "WiFi RTT permission denied: " + e.getMessage());
        } catch (Exception e) {
            Log.w(TAG, "WiFi RTT scan error: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stopRanging(PluginCall call) {
        isRanging = false;
        if (rangingRunnable != null) {
            mainHandler.removeCallbacks(rangingRunnable);
            rangingRunnable = null;
        }
        call.resolve(new JSObject().put("status", "stopped"));
    }
}
