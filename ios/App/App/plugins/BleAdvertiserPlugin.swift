import Foundation
import Capacitor
import CoreBluetooth

@objc(BleAdvertiserPlugin)
public class BleAdvertiserPlugin: CAPPlugin, CBPeripheralManagerDelegate {

    private let SERVICE_UUID = CBUUID(string: "0000fade-0000-1000-8000-00805f9b34fb")
    private let USER_ID_CHAR_UUID = CBUUID(string: "0000fade-0001-1000-8000-00805f9b34fb")
    private let UWB_INFO_CHAR_UUID = CBUUID(string: "0000fade-0002-1000-8000-00805f9b34fb")

    private var peripheralManager: CBPeripheralManager?
    private var userIdCharacteristic: CBMutableCharacteristic?
    private var uwbInfoCharacteristic: CBMutableCharacteristic?
    private var currentUserId: String?
    private var uwbInfoJson: String = "{\"supported\":false}"
    private var pendingCall: CAPPluginCall?

    @objc func startAdvertising(_ call: CAPPluginCall) {
        guard let userId = call.getString("userId") else {
            call.reject("userId is required")
            return
        }
        self.currentUserId = userId
        self.pendingCall = call

        if peripheralManager == nil {
            peripheralManager = CBPeripheralManager(delegate: self, queue: nil)
        } else if peripheralManager?.state == .poweredOn {
            beginAdvertising()
        }
    }

    @objc func setUwbInfo(_ call: CAPPluginCall) {
        let address = call.getString("address") ?? ""
        let channel = call.getInt("channel") ?? -1
        let preambleIndex = call.getInt("preambleIndex") ?? -1
        let supported = call.getBool("supported") ?? false

        self.uwbInfoJson = "{\"address\":\"\(address)\",\"channel\":\(channel),\"preambleIndex\":\(preambleIndex),\"supported\":\(supported)}"
        call.resolve(["status": "updated"])
    }

    @objc func stopAdvertising(_ call: CAPPluginCall) {
        peripheralManager?.stopAdvertising()
        peripheralManager?.removeAllServices()
        call.resolve(["status": "stopped"])
    }

    private func beginAdvertising() {
        guard let manager = peripheralManager else { return }

        manager.removeAllServices()

        userIdCharacteristic = CBMutableCharacteristic(
            type: USER_ID_CHAR_UUID,
            properties: [.read],
            value: nil,
            permissions: [.readable]
        )

        uwbInfoCharacteristic = CBMutableCharacteristic(
            type: UWB_INFO_CHAR_UUID,
            properties: [.read],
            value: nil,
            permissions: [.readable]
        )

        let service = CBMutableService(type: SERVICE_UUID, primary: true)
        service.characteristics = [userIdCharacteristic!, uwbInfoCharacteristic!]
        manager.add(service)

        let advertisementData: [String: Any] = [
            CBAdvertisementDataServiceUUIDsKey: [SERVICE_UUID],
            CBAdvertisementDataLocalNameKey: "Radius"
        ]

        manager.startAdvertising(advertisementData)

        // iOS doesn't have a clean success callback, resolve after a brief delay
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
            self.pendingCall?.resolve(["status": "advertising"])
            self.pendingCall = nil
        }
    }

    public func peripheralManagerDidUpdateState(_ peripheral: CBPeripheralManager) {
        if peripheral.state == .poweredOn {
            beginAdvertising()
        } else {
            pendingCall?.reject("Bluetooth not available: \(peripheral.state.rawValue)")
            pendingCall = nil
        }
    }

    public func peripheralManager(_ peripheral: CBPeripheralManager, didReceiveRead request: CBATTRequest) {
        if request.characteristic.uuid == USER_ID_CHAR_UUID, let userId = currentUserId {
            request.value = userId.data(using: .utf8)
            peripheral.respond(to: request, withResult: .success)
        } else if request.characteristic.uuid == UWB_INFO_CHAR_UUID {
            request.value = uwbInfoJson.data(using: .utf8)
            peripheral.respond(to: request, withResult: .success)
        } else {
            peripheral.respond(to: request, withResult: .attributeNotFound)
        }
    }
}