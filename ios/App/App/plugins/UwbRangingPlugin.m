#import <Foundation/Foundation.h>
#import <Capacitor/Capacitor.h>

CAP_PLUGIN(UwbRangingPlugin, "UwbRanging",
    CAP_PLUGIN_METHOD(getCapabilities, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(prepareSession, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(startRanging, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(stopRanging, CAPPluginReturnPromise);
)
