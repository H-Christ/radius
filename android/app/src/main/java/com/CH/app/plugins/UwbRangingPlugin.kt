package com.CH.app.plugins

import android.content.Context
import android.os.Build
import android.util.Log
import androidx.core.uwb.*
import com.getcapacitor.*
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.onEach
import kotlinx.coroutines.flow.launchIn

@CapacitorPlugin(
    name = "UwbRanging",
    permissions = [
        Permission(
            alias = "uwbRanging",
            strings = ["android.permission.UWB_RANGING"]
        )
    ]
)
class UwbRangingPlugin : Plugin() {

    companion object {
        private const val TAG = "UwbRangingPlugin"
    }

    private var sessionScope: UwbClientSessionScope? = null
    private var rangingJob: Job? = null
    private val pluginScope = CoroutineScope(Dispatchers.Main + SupervisorJob())

    // Cached local address from session preparation
    private var localAddressHex: String? = null
    private var localChannel: Int = -1
    private var localPreambleIndex: Int = -1

    @PluginMethod
    fun getCapabilities(call: PluginCall) {
        val result = JSObject()

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            result.put("supported", false)
            result.put("reason", "Android 12+ required")
            call.resolve(result)
            return
        }

        try {
            val hasUwb = context.packageManager.hasSystemFeature("android.hardware.uwb")
            result.put("supported", hasUwb)
            if (!hasUwb) {
                result.put("reason", "Device does not have UWB hardware")
            }
            call.resolve(result)
        } catch (e: Exception) {
            result.put("supported", false)
            result.put("reason", e.message)
            call.resolve(result)
        }
    }

    @PluginMethod
    fun prepareSession(call: PluginCall) {
        val isController = call.getBoolean("isController", false) ?: false

        // Check permission on Android 13+
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (getPermissionState("uwbRanging") != PermissionState.GRANTED) {
                saveCall(call)
                requestAllPermissions(call, "onUwbPermissionResult")
                return
            }
        }

        doPrepareSession(call, isController)
    }

    @PermissionCallback
    private fun onUwbPermissionResult(call: PluginCall) {
        if (getPermissionState("uwbRanging") != PermissionState.GRANTED) {
            call.reject("UWB_RANGING permission denied")
            return
        }
        val isController = call.getBoolean("isController", false) ?: false
        doPrepareSession(call, isController)
    }

    private fun doPrepareSession(call: PluginCall, isController: Boolean) {
        pluginScope.launch {
            try {
                val uwbManager = UwbManager.createInstance(context)

                if (isController) {
                    val controller = uwbManager.controllerSessionScope()
                    sessionScope = controller

                    localAddressHex = controller.localAddress.address.toHex()
                    localChannel = controller.uwbComplexChannel.channel
                    localPreambleIndex = controller.uwbComplexChannel.preambleIndex

                    val result = JSObject()
                    result.put("address", localAddressHex)
                    result.put("channel", localChannel)
                    result.put("preambleIndex", localPreambleIndex)
                    call.resolve(result)
                } else {
                    val controlee = uwbManager.controleeSessionScope()
                    sessionScope = controlee

                    localAddressHex = controlee.localAddress.address.toHex()

                    val result = JSObject()
                    result.put("address", localAddressHex)
                    result.put("channel", -1)
                    result.put("preambleIndex", -1)
                    call.resolve(result)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed to prepare UWB session", e)
                call.reject("Failed to prepare UWB session: ${e.message}")
            }
        }
    }

    @PluginMethod
    fun startRanging(call: PluginCall) {
        val peerAddress = call.getString("peerAddress")
        val sessionId = call.getInt("sessionId")
        val sessionKeyHex = call.getString("sessionKey")
        val channel = call.getInt("channel")
        val preambleIndex = call.getInt("preambleIndex")
        val peerId = call.getString("peerId") ?: "unknown"

        if (peerAddress == null || sessionId == null || sessionKeyHex == null) {
            call.reject("peerAddress, sessionId, and sessionKey are required")
            return
        }

        val scope = sessionScope
        if (scope == null) {
            call.reject("Must call prepareSession first")
            return
        }

        try {
            val peerUwbAddress = UwbAddress(peerAddress.hexToBytes())
            val peerDevice = UwbDevice(peerUwbAddress)

            val uwbChannel: UwbComplexChannel = when (scope) {
                is UwbControllerSessionScope -> scope.uwbComplexChannel
                else -> {
                    if (channel == null || preambleIndex == null) {
                        call.reject("Controlee requires channel and preambleIndex from controller")
                        return
                    }
                    UwbComplexChannel(channel, preambleIndex)
                }
            }

            val params = RangingParameters(
                uwbConfigType = RangingParameters.CONFIG_MULTICAST_DS_TWR,
                sessionId = sessionId,
                subSessionId = 0,
                sessionKeyInfo = sessionKeyHex.hexToBytes(),
                subSessionKeyInfo = null,
                complexChannel = uwbChannel,
                peerDevices = listOf(peerDevice),
                updateRateType = RangingParameters.RANGING_UPDATE_RATE_AUTOMATIC
            )

            rangingJob = scope.prepareSession(params)
                .onEach { result -> handleRangingResult(result, peerId) }
                .catch { e -> Log.e(TAG, "Ranging flow error", e) }
                .launchIn(pluginScope)

            call.resolve(JSObject().put("status", "ranging"))
        } catch (e: Exception) {
            Log.e(TAG, "Failed to start ranging", e)
            call.reject("Failed to start ranging: ${e.message}")
        }
    }

    private fun handleRangingResult(result: RangingResult, peerId: String) {
        when (result) {
            is RangingResult.RangingResultPosition -> {
                val data = JSObject()
                data.put("peerId", peerId)
                data.put("type", "position")

                result.position.distance?.let {
                    data.put("distance", it.value)
                }
                result.position.azimuth?.let {
                    data.put("azimuth", it.value)
                }
                result.position.elevation?.let {
                    data.put("elevation", it.value)
                }

                data.put("timestamp", System.currentTimeMillis())
                notifyListeners("rangingResult", data)
            }
            is RangingResult.RangingResultPeerDisconnected -> {
                val data = JSObject()
                data.put("peerId", peerId)
                data.put("type", "disconnected")
                data.put("timestamp", System.currentTimeMillis())
                notifyListeners("rangingResult", data)
            }
        }
    }

    @PluginMethod
    fun stopRanging(call: PluginCall) {
        try {
            rangingJob?.cancel()
            rangingJob = null
            sessionScope = null
            call.resolve(JSObject().put("status", "stopped"))
        } catch (e: Exception) {
            Log.e(TAG, "Failed to stop ranging", e)
            call.reject("Failed to stop ranging: ${e.message}")
        }
    }

    override fun handleOnDestroy() {
        rangingJob?.cancel()
        pluginScope.cancel()
        super.handleOnDestroy()
    }

    // --- Hex utilities ---

    private fun ByteArray.toHex(): String = joinToString("") { "%02x".format(it) }

    private fun String.hexToBytes(): ByteArray {
        check(length % 2 == 0) { "Hex string must have even length" }
        return chunked(2).map { it.toInt(16).toByte() }.toByteArray()
    }
}
