package com.CH.app;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import com.CH.app.plugins.BleAdvertiserPlugin;
import com.CH.app.plugins.UwbRangingPlugin;
import com.CH.app.plugins.WifiRttPlugin;
import com.CH.app.services.BleForegroundService;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BleAdvertiserPlugin.class);
        registerPlugin(UwbRangingPlugin.class);
        registerPlugin(WifiRttPlugin.class);
        super.onCreate(savedInstanceState);
    }

    @Override
    public void onStart() {
        super.onStart();
        notifyService(BleForegroundService.ACTION_APP_FOREGROUND);
    }

    @Override
    public void onStop() {
        super.onStop();
        notifyService(BleForegroundService.ACTION_APP_BACKGROUND);
    }

    private void notifyService(String action) {
        try {
            Intent intent = new Intent(this, BleForegroundService.class);
            intent.setAction(action);
            startService(intent);
        } catch (Exception e) {
            // Service not running, ignore
        }
    }
}
