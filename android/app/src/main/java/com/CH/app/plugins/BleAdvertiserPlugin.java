package com.CH.app.plugins;

import com.getcapacitor.PermissionState;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.Manifest;
import android.util.Log;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import com.CH.app.services.BleForegroundService;

@CapacitorPlugin(
    name = "BleAdvertiser",
    permissions = {
        @Permission(
            alias = "bleAdvertise",
            strings = { Manifest.permission.BLUETOOTH_ADVERTISE }
        ),
        @Permission(
            alias = "bleConnect",
            strings = { Manifest.permission.BLUETOOTH_CONNECT }
        ),
        @Permission(
            alias = "notifications",
            strings = { "android.permission.POST_NOTIFICATIONS" }
        )
    }
)
public class BleAdvertiserPlugin extends Plugin {

    private static final String TAG = "BleAdvertiserPlugin";
    private String currentUserId;

    @PluginMethod
    public void startAdvertising(PluginCall call) {
        String userId = call.getString("userId");
        if (userId == null) {
            call.reject("userId is required");
            return;
        }
        this.currentUserId = userId;

        // Check permissions on Android 12+
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            boolean needsPermission = false;
            if (getPermissionState("bleAdvertise") != PermissionState.GRANTED ||
                getPermissionState("bleConnect") != PermissionState.GRANTED) {
                needsPermission = true;
            }
            // Android 13+ needs notification permission for foreground service
            if (Build.VERSION.SDK_INT >= 33 &&
                getPermissionState("notifications") != PermissionState.GRANTED) {
                needsPermission = true;
            }
            if (needsPermission) {
                requestAllPermissions(call, "onPermissionResult");
                return;
            }
        }

        startForegroundService(call);
    }

    @PermissionCallback
    private void onPermissionResult(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (getPermissionState("bleAdvertise") != PermissionState.GRANTED) {
                call.reject("BLUETOOTH_ADVERTISE permission denied");
                return;
            }
        }
        // Proceed even if notification permission denied — service still works,
        // just the notification won't show
        startForegroundService(call);
    }

    private void startForegroundService(PluginCall call) {
        try {
            Log.d(TAG, "Starting BleForegroundService with userId: " + currentUserId);
            Intent intent = new Intent(getContext(), BleForegroundService.class);
            intent.setAction(BleForegroundService.ACTION_START);
            intent.putExtra(BleForegroundService.EXTRA_USER_ID, currentUserId);
            ContextCompat.startForegroundService(getContext(), intent);
            call.resolve(new JSObject().put("status", "advertising"));
        } catch (Exception e) {
            Log.e(TAG, "Failed to start foreground service", e);
            call.reject("Failed to start BLE service: " + e.getMessage());
        }
    }

    @PluginMethod
    public void setUwbInfo(PluginCall call) {
        String address = call.getString("address", "");
        int channel = call.getInt("channel", -1);
        int preambleIndex = call.getInt("preambleIndex", -1);
        boolean supported = call.getBoolean("supported", false);

        String uwbJson = "{\"address\":\"" + address + "\","
            + "\"channel\":" + channel + ","
            + "\"preambleIndex\":" + preambleIndex + ","
            + "\"supported\":" + supported + "}";

        // Update running service directly if available
        BleForegroundService service = BleForegroundService.getInstance();
        if (service != null) {
            service.updateUwbInfo(uwbJson);
        } else {
            // Service not running yet, send via intent
            Intent intent = new Intent(getContext(), BleForegroundService.class);
            intent.setAction(BleForegroundService.ACTION_UPDATE_UWB);
            intent.putExtra(BleForegroundService.EXTRA_UWB_JSON, uwbJson);
            try {
                getContext().startService(intent);
            } catch (Exception e) {
                // Service not running, ignore
            }
        }

        call.resolve(new JSObject().put("status", "updated"));
    }

    @PluginMethod
    public void stopAdvertising(PluginCall call) {
        try {
            Intent intent = new Intent(getContext(), BleForegroundService.class);
            intent.setAction(BleForegroundService.ACTION_STOP);
            getContext().startService(intent);
        } catch (Exception e) {
            // Service not running, that's fine
        }
        call.resolve(new JSObject().put("status", "stopped"));
    }
}
