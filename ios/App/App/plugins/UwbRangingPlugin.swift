import Foundation
import Capacitor
import NearbyInteraction

@available(iOS 16.0, *)
@objc(UwbRangingPlugin)
public class UwbRangingPlugin: CAPPlugin {

    private var niSession: NISession?
    private var niDelegate: UwbSessionDelegate?
    private var localDiscoveryToken: NIDiscoveryToken?
    private var activePeerId: String?

    @objc func getCapabilities(_ call: CAPPluginCall) {
        var result: [String: Any] = [:]

        if #available(iOS 16.0, *) {
            let supported = NISession.deviceCapabilities.supportsPreciseDistanceMeasurement
            result["supported"] = supported
            if !supported {
                result["reason"] = "Device does not support UWB (requires U1/U2 chip)"
            }
        } else {
            result["supported"] = false
            result["reason"] = "iOS 16+ required"
        }

        call.resolve(result)
    }

    @objc func prepareSession(_ call: CAPPluginCall) {
        guard #available(iOS 16.0, *) else {
            call.reject("iOS 16+ required for UWB")
            return
        }

        // Clean up existing session
        niSession?.invalidate()

        niDelegate = UwbSessionDelegate(plugin: self)
        niSession = NISession()
        niSession?.delegate = niDelegate

        guard let token = niSession?.discoveryToken else {
            call.reject("Failed to get discovery token")
            return
        }

        localDiscoveryToken = token

        // Serialize discovery token to base64 for exchange via BLE
        do {
            let tokenData = try NSKeyedArchiver.archivedData(
                withRootObject: token,
                requiringSecureCoding: true
            )
            let tokenBase64 = tokenData.base64EncodedString()

            call.resolve([
                "address": tokenBase64,
                "channel": -1,
                "preambleIndex": -1
            ])
        } catch {
            call.reject("Failed to serialize discovery token: \(error.localizedDescription)")
        }
    }

    @objc func startRanging(_ call: CAPPluginCall) {
        guard #available(iOS 16.0, *) else {
            call.reject("iOS 16+ required")
            return
        }

        guard let session = niSession else {
            call.reject("Must call prepareSession first")
            return
        }

        guard let peerTokenBase64 = call.getString("peerAddress") else {
            call.reject("peerAddress (base64 discovery token) is required")
            return
        }

        let peerId = call.getString("peerId") ?? "unknown"
        activePeerId = peerId

        // Decode peer's discovery token
        guard let peerTokenData = Data(base64Encoded: peerTokenBase64) else {
            call.reject("Invalid base64 discovery token")
            return
        }

        do {
            guard let peerToken = try NSKeyedUnarchiver.unarchivedObject(
                ofClass: NIDiscoveryToken.self,
                from: peerTokenData
            ) else {
                call.reject("Failed to deserialize peer discovery token")
                return
            }

            let config = NINearbyPeerConfiguration(peerToken: peerToken)
            session.run(config)
            call.resolve(["status": "ranging"])
        } catch {
            call.reject("Failed to start ranging: \(error.localizedDescription)")
        }
    }

    @objc func stopRanging(_ call: CAPPluginCall) {
        niSession?.invalidate()
        niSession = nil
        niDelegate = nil
        localDiscoveryToken = nil
        activePeerId = nil
        call.resolve(["status": "stopped"])
    }

    // Called by delegate to emit events to JS
    fileprivate func emitRangingResult(_ data: [String: Any]) {
        notifyListeners("rangingResult", data: data)
    }

    fileprivate func getCurrentPeerId() -> String {
        return activePeerId ?? "unknown"
    }
}

@available(iOS 16.0, *)
private class UwbSessionDelegate: NSObject, NISessionDelegate {

    private weak var plugin: UwbRangingPlugin?

    init(plugin: UwbRangingPlugin) {
        self.plugin = plugin
    }

    func session(_ session: NISession, didUpdate nearbyObjects: [NINearbyObject]) {
        // If the plugin has been deallocated mid-session, bail out entirely.
        // Previously `plugin?.getCurrentPeerId() ?? "unknown"` silently emitted
        // position data with peerId="unknown", which the JS side couldn't route
        // to any actual peer — data corruption rather than a crash.
        guard let plugin = plugin else {
            print("[UWB-iOS] didUpdate: plugin deallocated, dropping event")
            return
        }
        print("[UWB-iOS] didUpdate: \(nearbyObjects.count) objects")
        for obj in nearbyObjects {
            var data: [String: Any] = [
                "peerId": plugin.getCurrentPeerId(),
                "type": "position",
                "timestamp": Int(Date().timeIntervalSince1970 * 1000)
            ]

            // Distance (always available when ranging succeeds)
            if obj.distance != nil {
                data["distance"] = obj.distance!
                data["distanceConfidence"] = 1.0
            }

            // Direction (azimuth) — available on devices with U1+ chip
            if let direction = obj.direction {
                // direction is a simd_float3 unit vector (x, y, z)
                // Convert to azimuth angle in degrees
                let azimuthRadians = atan2(direction.x, direction.z)
                let azimuthDegrees = azimuthRadians * 180.0 / .pi
                data["azimuth"] = azimuthDegrees
                data["azimuthConfidence"] = 1.0
            }

            plugin.emitRangingResult(data)
        }
    }

    func session(_ session: NISession, didRemove nearbyObjects: [NINearbyObject], reason: NINearbyObject.RemovalReason) {
        guard let plugin = plugin else {
            print("[UWB-iOS] didRemove: plugin deallocated, dropping event")
            return
        }
        print("[UWB-iOS] didRemove: reason=\(reason.rawValue)")
        let data: [String: Any] = [
            "peerId": plugin.getCurrentPeerId(),
            "type": "disconnected",
            "timestamp": Int(Date().timeIntervalSince1970 * 1000)
        ]
        plugin.emitRangingResult(data)
    }

    func sessionWasSuspended(_ session: NISession) {
        print("[UWB-iOS] Session SUSPENDED")
    }

    func sessionSuspensionEnded(_ session: NISession) {
        print("[UWB-iOS] Session suspension ended, resuming")
    }

    func session(_ session: NISession, didInvalidateWith error: Error) {
        guard let plugin = plugin else {
            print("[UWB-iOS] didInvalidateWith: plugin deallocated, dropping event")
            return
        }
        print("[UWB-iOS] Session INVALIDATED: \(error.localizedDescription)")
        let data: [String: Any] = [
            "peerId": plugin.getCurrentPeerId(),
            "type": "disconnected",
            "timestamp": Int(Date().timeIntervalSince1970 * 1000)
        ]
        plugin.emitRangingResult(data)
    }
}
