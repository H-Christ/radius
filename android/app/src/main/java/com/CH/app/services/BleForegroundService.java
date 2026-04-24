package com.CH.app.services;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattServer;
import android.bluetooth.BluetoothGattServerCallback;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.le.AdvertiseCallback;
import android.bluetooth.le.AdvertiseData;
import android.bluetooth.le.AdvertiseSettings;
import android.bluetooth.le.BluetoothLeAdvertiser;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;
import android.os.ParcelUuid;
import android.os.SystemClock;

import android.util.Log;

import com.CH.app.MainActivity;

import java.util.UUID;

public class BleForegroundService extends Service {

    private static final String TAG = "BleForegroundService";
    private static final int NOTIFICATION_ID = 1001;
    private static final String CHANNEL_ID = "radius_ble_channel";
    private static final String PROMPT_CHANNEL_ID = "radius_ble_prompt_v2";

    public static final String ACTION_START = "com.CH.app.BLE_START";
    public static final String ACTION_STOP = "com.CH.app.BLE_STOP";
    public static final String ACTION_UPDATE_UWB = "com.CH.app.BLE_UPDATE_UWB";
    public static final String ACTION_APP_FOREGROUND = "com.CH.app.APP_FOREGROUND";
    public static final String ACTION_APP_BACKGROUND = "com.CH.app.APP_BACKGROUND";
    public static final String ACTION_KEEP_RUNNING = "com.CH.app.BLE_KEEP_RUNNING";
    public static final String EXTRA_USER_ID = "userId";
    public static final String EXTRA_UWB_JSON = "uwbJson";

    private static final long BACKGROUND_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes
    private static final long GRACE_PERIOD_MS = 5 * 60 * 1000; // 5 minutes after prompt
    private static final int PROMPT_NOTIFICATION_ID = 1002;

    private static final UUID SERVICE_UUID =
        UUID.fromString("0000fade-0000-1000-8000-00805f9b34fb");
    private static final UUID USER_ID_CHAR_UUID =
        UUID.fromString("0000fade-0001-1000-8000-00805f9b34fb");
    private static final UUID UWB_INFO_CHAR_UUID =
        UUID.fromString("0000fade-0002-1000-8000-00805f9b34fb");

    private static final String ACTION_ALARM_PROMPT = "com.CH.app.ALARM_PROMPT";
    private static final String ACTION_ALARM_GRACE = "com.CH.app.ALARM_GRACE";
    private static final int ALARM_PROMPT_REQUEST = 2001;
    private static final int ALARM_GRACE_REQUEST = 2002;

    private BluetoothLeAdvertiser advertiser;
    private BluetoothGattServer gattServer;
    private AdvertiseCallback advertiseCallback;
    private String currentUserId;
    private String uwbInfoJson = "{\"supported\":false}";
    private boolean isAdvertising = false;
    private boolean appInForeground = true;

    private static BleForegroundService instance;

    public static BleForegroundService getInstance() {
        return instance;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        createNotificationChannel();
        Log.d(TAG, "Service created");
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) {
            stopSelf();
            return START_NOT_STICKY;
        }

        String action = intent.getAction();
        if (action == null) action = ACTION_START;

        switch (action) {
            case ACTION_START:
                currentUserId = intent.getStringExtra(EXTRA_USER_ID);
                if (currentUserId == null) {
                    // Defensive: entering foreground-service state with no userId leaves
                    // the service alive but unable to advertise. Cleaner to bail out than
                    // to run an inert foreground service that holds a user-visible notification.
                    Log.e(TAG, "ACTION_START received without EXTRA_USER_ID — stopping service");
                    stopSelf();
                    return START_NOT_STICKY;
                }
                startForeground(NOTIFICATION_ID, buildNotification());
                beginAdvertising();
                break;
            case ACTION_STOP:
                cancelBackgroundTimers();
                stopBleAdvertising();
                stopForeground(true);
                stopSelf();
                break;
            case ACTION_UPDATE_UWB:
                String uwb = intent.getStringExtra(EXTRA_UWB_JSON);
                if (uwb != null) uwbInfoJson = uwb;
                break;
            case ACTION_APP_FOREGROUND:
                appInForeground = true;
                cancelBackgroundTimers();
                dismissPromptNotification();
                // Restore the normal ongoing notification
                if (isAdvertising) {
                    NotificationManager nm = getSystemService(NotificationManager.class);
                    if (nm != null) nm.notify(NOTIFICATION_ID, buildNotification());
                }
                break;
            case ACTION_APP_BACKGROUND:
                appInForeground = false;
                startBackgroundTimer();
                break;
            case ACTION_KEEP_RUNNING:
                Log.d(TAG, "User chose to keep running");
                dismissPromptNotification();
                cancelAlarm(ACTION_ALARM_GRACE, ALARM_GRACE_REQUEST);
                // Restart the 10-minute timer
                startBackgroundTimer();
                break;
            case ACTION_ALARM_PROMPT:
                Log.d(TAG, "Alarm: background timeout reached");
                showKeepRunningPrompt();
                break;
            case ACTION_ALARM_GRACE:
                Log.d(TAG, "Alarm: grace period expired");
                stopAfterGracePeriod();
                break;
        }

        return START_NOT_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        cancelBackgroundTimers();
        dismissPromptNotification();
        stopBleAdvertising();
        instance = null;
        Log.d(TAG, "Service destroyed");
        super.onDestroy();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager == null) return;

            // Low-importance channel for the ongoing "Finding nearby people" notification
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "Radius BLE",
                NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Keeps Radius discovering nearby people");
            channel.setShowBadge(false);
            manager.createNotificationChannel(channel);

            // High-importance channel for the "still running?" prompt — pops up as heads-up
            NotificationChannel promptChannel = new NotificationChannel(
                PROMPT_CHANNEL_ID,
                "Radius Alerts",
                NotificationManager.IMPORTANCE_HIGH
            );
            promptChannel.setDescription("Asks if you want to keep Radius running in the background");
            promptChannel.setShowBadge(true);
            manager.createNotificationChannel(promptChannel);
        }
    }

    private Notification buildNotification() {
        Intent tapIntent = new Intent(this, MainActivity.class);
        tapIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            this, 0, tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            builder = new Notification.Builder(this, CHANNEL_ID);
        } else {
            builder = new Notification.Builder(this);
        }

        return builder
            .setContentTitle("Radius")
            .setContentText("Finding nearby people")
            .setSmallIcon(android.R.drawable.stat_sys_data_bluetooth)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build();
    }

    private void beginAdvertising() {
        if (isAdvertising) {
            Log.d(TAG, "Already advertising, skipping");
            return;
        }

        if (currentUserId == null) {
            Log.e(TAG, "Cannot advertise without userId");
            return;
        }

        BluetoothManager btManager = (BluetoothManager) getSystemService(Context.BLUETOOTH_SERVICE);
        if (btManager == null) {
            // Rare Android configurations where BLUETOOTH_SERVICE isn't registered.
            // Previously this would NPE at `btManager.getAdapter()` below.
            Log.e(TAG, "BluetoothManager not available from system service");
            return;
        }
        BluetoothAdapter adapter = btManager.getAdapter();

        if (adapter == null || !adapter.isEnabled()) {
            Log.e(TAG, "Bluetooth not enabled");
            return;
        }

        advertiser = adapter.getBluetoothLeAdvertiser();
        if (advertiser == null) {
            Log.e(TAG, "BLE advertising not supported");
            return;
        }

        setupGattServer(btManager);

        AdvertiseSettings settings = new AdvertiseSettings.Builder()
            .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY)
            .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_MEDIUM)
            .setConnectable(true)
            .setTimeout(0)
            .build();

        AdvertiseData data = new AdvertiseData.Builder()
            .addServiceUuid(new ParcelUuid(SERVICE_UUID))
            .setIncludeDeviceName(false)
            .setIncludeTxPowerLevel(false)
            .build();

        AdvertiseData scanResponse = new AdvertiseData.Builder()
            .setIncludeTxPowerLevel(true)
            .build();

        advertiseCallback = new AdvertiseCallback() {
            @Override
            public void onStartSuccess(AdvertiseSettings settingsInEffect) {
                isAdvertising = true;
                Log.d(TAG, "Advertising started successfully");
            }

            @Override
            public void onStartFailure(int errorCode) {
                isAdvertising = false;
                Log.e(TAG, "Advertising failed: " + errorCode);
            }
        };

        advertiser.startAdvertising(settings, data, scanResponse, advertiseCallback);
    }

    private void stopBleAdvertising() {
        if (advertiser != null && advertiseCallback != null) {
            try {
                advertiser.stopAdvertising(advertiseCallback);
            } catch (Exception e) {
                Log.e(TAG, "Error stopping advertising", e);
            }
        }
        if (gattServer != null) {
            try {
                gattServer.close();
            } catch (Exception e) {
                Log.e(TAG, "Error closing GATT server", e);
            }
            gattServer = null;
        }
        isAdvertising = false;
        advertiseCallback = null;
    }

    private void setupGattServer(BluetoothManager btManager) {
        gattServer = btManager.openGattServer(this,
            new BluetoothGattServerCallback() {
                @Override
                public void onCharacteristicReadRequest(
                    android.bluetooth.BluetoothDevice device,
                    int requestId, int offset,
                    BluetoothGattCharacteristic characteristic
                ) {
                    if (USER_ID_CHAR_UUID.equals(characteristic.getUuid())) {
                        gattServer.sendResponse(device, requestId,
                            BluetoothGatt.GATT_SUCCESS,
                            0, currentUserId != null ? currentUserId.getBytes() : new byte[0]);
                    } else if (UWB_INFO_CHAR_UUID.equals(characteristic.getUuid())) {
                        gattServer.sendResponse(device, requestId,
                            BluetoothGatt.GATT_SUCCESS,
                            0, uwbInfoJson.getBytes());
                    }
                }
            });

        BluetoothGattService service = new BluetoothGattService(
            SERVICE_UUID, BluetoothGattService.SERVICE_TYPE_PRIMARY);

        BluetoothGattCharacteristic userIdChar = new BluetoothGattCharacteristic(
            USER_ID_CHAR_UUID,
            BluetoothGattCharacteristic.PROPERTY_READ,
            BluetoothGattCharacteristic.PERMISSION_READ);

        BluetoothGattCharacteristic uwbInfoChar = new BluetoothGattCharacteristic(
            UWB_INFO_CHAR_UUID,
            BluetoothGattCharacteristic.PROPERTY_READ,
            BluetoothGattCharacteristic.PERMISSION_READ);

        service.addCharacteristic(userIdChar);
        service.addCharacteristic(uwbInfoChar);
        gattServer.addService(service);
    }

    public boolean isCurrentlyAdvertising() {
        return isAdvertising;
    }

    public void updateUwbInfo(String json) {
        this.uwbInfoJson = json;
    }

    private void startBackgroundTimer() {
        cancelBackgroundTimers();
        scheduleAlarm(ACTION_ALARM_PROMPT, ALARM_PROMPT_REQUEST, BACKGROUND_TIMEOUT_MS);
        Log.d(TAG, "Background timer started — will prompt in 10 minutes");
    }

    private void cancelBackgroundTimers() {
        cancelAlarm(ACTION_ALARM_PROMPT, ALARM_PROMPT_REQUEST);
        cancelAlarm(ACTION_ALARM_GRACE, ALARM_GRACE_REQUEST);
    }

    private void scheduleAlarm(String action, int requestCode, long delayMs) {
        AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent intent = new Intent(this, BleForegroundService.class);
        intent.setAction(action);
        PendingIntent pi = PendingIntent.getService(
            this, requestCode, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        long triggerAt = SystemClock.elapsedRealtime() + delayMs;
        am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);
    }

    private void cancelAlarm(String action, int requestCode) {
        AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent intent = new Intent(this, BleForegroundService.class);
        intent.setAction(action);
        PendingIntent pi = PendingIntent.getService(
            this, requestCode, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
    }

    private void showKeepRunningPrompt() {
        if (appInForeground || !isAdvertising) return;

        Log.d(TAG, "Showing keep-running prompt notification");

        // "Keep Running" action
        Intent keepIntent = new Intent(this, BleForegroundService.class);
        keepIntent.setAction(ACTION_KEEP_RUNNING);
        PendingIntent keepPending = PendingIntent.getService(
            this, 1, keepIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        // "Stop" action
        Intent stopIntent = new Intent(this, BleForegroundService.class);
        stopIntent.setAction(ACTION_STOP);
        PendingIntent stopPending = PendingIntent.getService(
            this, 2, stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        // Tap opens the app
        Intent tapIntent = new Intent(this, MainActivity.class);
        tapIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tapPending = PendingIntent.getActivity(
            this, 3, tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            builder = new Notification.Builder(this, PROMPT_CHANNEL_ID);
        } else {
            builder = new Notification.Builder(this);
        }

        Notification notification = builder
            .setContentTitle("Radius is still running")
            .setContentText("You've been away for 10 minutes. Keep radar on?")
            .setSmallIcon(android.R.drawable.stat_sys_data_bluetooth)
            .setContentIntent(tapPending)
            .setAutoCancel(false)
            .addAction(new Notification.Action.Builder(
                null, "Keep Running", keepPending).build())
            .addAction(new Notification.Action.Builder(
                null, "Stop", stopPending).build())
            .build();

        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm != null) nm.notify(PROMPT_NOTIFICATION_ID, notification);

        // Start grace period — auto-stop after 2 minutes if no response
        scheduleAlarm(ACTION_ALARM_GRACE, ALARM_GRACE_REQUEST, GRACE_PERIOD_MS);
    }

    private void stopAfterGracePeriod() {
        if (appInForeground) return;
        Log.d(TAG, "Grace period expired — stopping BLE service");
        dismissPromptNotification();
        stopBleAdvertising();
        stopForeground(true);
        stopSelf();
    }

    private void dismissPromptNotification() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm != null) nm.cancel(PROMPT_NOTIFICATION_ID);
    }
}
