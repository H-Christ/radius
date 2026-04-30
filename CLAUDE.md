# Radius — Project Context for Claude Code

## What This App Is

Radius is a React/TypeScript web app wrapped in Capacitor for Android and iOS. It shows nearby people at events on a radar screen. Core flow: users check into an event, then see other attendees plotted as dots on a circular radar based on real-time distance (BLE RSSI) and direction (GPS bearing + compass/RSSI heuristic fallback).

Backend is Supabase (auth, events, profiles, real-time location sharing).

## Current Status

Working on three devices: two Google Pixel 7s (Android) and one iPhone (iOS). Pixel-to-Pixel discovery working well with good distance accuracy (~1-3ft at close range) and direction tracking. **iPhone↔Pixel BLE working (as of 2026-04-11):** iPhone BLE advertising fixed (custom plugin registration via `packageClassList` patch), iPhone BLE scanning and GATT reads fixed (serialized GATT with scan pause on iOS). **Compass working cross-session (fixed 2026-04-17):** Stale permission after WebView restart now properly detected and re-prompts via Radius toggle instead of silently failing with null headings. Self-scanning filtered out (phone excludes own userId from nearby list). Stale dots handled: BLE prunes after 10s, GPS expires after 15s, re-fetch every 3s. Platform-specific BLE calibration (Android: tx=-65, n=2.2, Q=0.3, R=8.0; iOS: tx=-59, n=2.0, Q=0.5, R=6.0). RSSI outlier rejection (>-20 or <-110 dropped). **Direction offset is now user-tunable (2026-04-17):** manual +/− buttons on the radar persist to localStorage; default 180° on iOS, 0° on Android. Replaces the prior hardcoded platform offset. **Android foreground service working (fixed 2026-04-14):** BLE advertising runs as a foreground service with background timeout — after 10 minutes in background, a heads-up notification prompts user to "Keep Running" or "Stop"; if no response within 5 minutes, broadcasting auto-kills. Uses `AlarmManager.setAndAllowWhileIdle()` for reliable background timer delivery. **UWB between iPhones (tested 2026-04-12, stability fixes 2026-04-17):** iPhone 13 ↔ iPhone 16 Pro producing distance data (~0.30m at close range). Three reliability bugs fixed 2026-04-17 (uwbInfo preservation across scan ticks, iOS role-swap skip, TOCTOU race in startPeerRanging). Azimuth pending retest — may need `atan2(direction.x, -direction.z)` formula fix once 2-person testing is possible. WiFi RTT plugin written (Android only). Capacitor v7. Android Gradle pinned to AGP 8.7.2 / Gradle 8.11.1 / Kotlin 1.9.25 (do not let Android Studio auto-upgrade — AGP 9.x breaks Capacitor plugins).

## Architecture Overview

```
UI Layer:
  src/pages/Nearby.tsx              — main event nearby page
  src/pages/NearbyStandalone.tsx    — standalone variant
  src/components/nearby/NearbyRadar.tsx — SVG radar visualization

BLE Layer:
  src/hooks/useNativeBLE.ts                                — scanning + GATT reading
  src/hooks/useBleAdvertiser.ts                            — JS wrapper with retry
  src/plugins/BleAdvertiser.ts                             — Capacitor plugin registration
  android/.../plugins/BleAdvertiserPlugin.java             — Android native (Capacitor bridge → service)
  android/.../services/BleForegroundService.java           — Android foreground service (BLE advertiser + GATT server + background timeout)
  ios/App/App/plugins/BleAdvertiserPlugin.swift            — iOS native (CBPeripheralManager)
  ios/App/App/plugins/BleAdvertiserPlugin.m                — iOS Objective-C registration

UWB Layer:
  src/hooks/useUwbRanging.ts                               — UWB session management + ranging hook
  src/plugins/UwbRanging.ts                                — Capacitor plugin registration
  android/.../plugins/UwbRangingPlugin.kt                  — Android native (androidx.core.uwb)
  ios/App/App/plugins/UwbRangingPlugin.swift               — iOS native (NearbyInteraction)
  ios/App/App/plugins/UwbRangingPlugin.m                   — iOS Objective-C registration

WiFi RTT Layer:
  src/hooks/useWifiRtt.ts                                  — WiFi RTT hook (Android only)
  android/.../plugins/WifiRttPlugin.java                   — Android native (WifiRttManager)

Direction/Location Layer:
  src/hooks/useLocationSharing.ts    — browser Geolocation API → Supabase
  src/hooks/useDirectionResolver.ts  — particle filter direction resolution
  src/hooks/useCompass.ts            — browser DeviceOrientation API
  src/lib/geo.ts                     — bearing/distance math (Haversine); Haversine + GPS-accuracy reliability rule were ported from a Semilocal C source file (~/Desktop/Semilocal_Mobile_Software, predecessor project)
  src/lib/particleFilter.ts          — circular particle filter (von Mises likelihood)

Backend:
  Supabase table: participant_locations (id, event_id, user_id, latitude, longitude, accuracy, heading, updated_at)
  RLS policies in place, realtime enabled
```

## Key BLE Constants

| Setting | Value | Where |
|---------|-------|-------|
| Service UUID | `0000fade-0000-1000-8000-00805f9b34fb` | both plugins, useNativeBLE |
| User ID Characteristic | `0000fade-0001-1000-8000-00805f9b34fb` | both plugins, useNativeBLE |
| RSSI smoothing (iOS) | Kalman filter (Q=0.5, R=6.0) | useNativeBLE.ts |
| RSSI smoothing (Android) | Kalman filter (Q=0.3, R=8.0) | useNativeBLE.ts |
| TX Power reference (iOS) | -59 dBm | useNativeBLE.ts |
| TX Power reference (Android) | -65 dBm | useNativeBLE.ts |
| Path loss exponent (iOS) | 2.0 | useNativeBLE.ts |
| Path loss exponent (Android) | 2.2 | useNativeBLE.ts |
| Cross-platform calibration | Uses remote device's TX power | useNativeBLE.ts (rssiToDistance checks device name) |
| RSSI outlier rejection | drop raw > -20 or < -110 | useNativeBLE.ts |
| Max radar distance | 9.144m (30ft) | Nearby.tsx |
| Render throttle | 500ms | useNativeBLE.ts |
| Re-fetch interval | 3000ms | Nearby.tsx |
| Advertiser timeout | 5s | BleAdvertiserPlugin.java |
| Advertiser max retries | 3 | useBleAdvertiser.ts |
| GPS push interval | 3000ms | useLocationSharing.ts |
| GPS accuracy threshold | 8m | geo.ts |
| GPS bearing minimum distance | 15m | geo.ts (under this, GPS bearing is suppressed) |
| Stillness threshold | 8m position OR speed < 0.5 m/s | useDirectionResolver.ts |

## Direction Resolution — Current System

`useDirectionResolver.ts` uses a **particle filter** (`src/lib/particleFilter.ts`) as the core direction estimator, with UWB as a direct override. Designed for indoor use where RSSI reflections create multimodal angle distributions.

### Architecture

1. **UWB** (Tier 0, direct override) — Bypasses the particle filter entirely. Also injects particles so the filter converges quickly if UWB drops.

2. **Particle filter** (Tier 1, primary) — 120 particles on a circular domain (0-360°). Fed by GPS bearing and RSSI observations simultaneously. Uses von Mises likelihood (circular Gaussian) and systematic resampling. Output is the circular weighted mean + resultant length as confidence.

3. **Stable random** (Tier 2, fallback) — Hash-based per-user-id, deterministic. Only used when no observations have been fed and particle confidence is < 0.15.

### Observation Sources → Particle Filter

| Source | Concentration (κ) | Notes |
|--------|-------------------|-------|
| GPS bearing | 2-10 (scales with distance/accuracy) | Only when accuracy < 8m, distance > 15m |
| RSSI peaks | 0.5-4 (scales with signal strength) | Clustered into 30° bins, top 3 peaks fed as separate observations — handles multimodal reflections |

### Key Features
- **Adaptive diffusion**: σ=1.5° when stationary, σ=8° when moving
- **Compass heading smoothing**: Adaptive EMA (α=0.05 small changes, α=0.3 fast turns)
- **Stillness locking**: When stationary with confidence > 0.4, returns locked absolute angle converted to heading-relative (prevents particle drift while still responding to phone rotation)
- **Absolute angle storage**: Locked angles are stored relative to north and converted to heading-relative on return, so rotating the phone moves the dot on radar even when stationary
- **180° output offset REMOVED (2026-04-12)**: The +180° correction was removed from `useDirectionResolver.ts` line ~297. Testing showed direction improved on Android without it — dots now appear in the correct quadrant. The offset was likely compensating for an earlier bug that has since been fixed. iPhone still has the old build with the offset and shows dots in the wrong quadrant — needs rebuild.
- **GPS jump filter**: Rejects readings >20m in <2 seconds
- **UWB particle injection**: When UWB is active, 40 particles are injected around the UWB angle so the filter pre-converges

### Radar-Level Smoothing (NearbyRadar.tsx)

On top of the particle filter, the radar applies:
- **Angle**: Dead-zone lock (<5° change = no movement), confidence-weighted damping (α=0.04-0.12)
- **Position**: framer-motion tween animation (1.2s easeOut) for smooth visual transitions

## Distance — Current System

### RSSI → Distance
- `useNativeBLE.ts` uses a **1D Kalman filter** (Q=0.5, R=6.0) on raw RSSI before log-distance conversion
- Path loss model: `d = 10^((txPower - rssi) / (10 * n))` with n=2.0, txPower=-59 dBm

### Distance Selection (Nearby.tsx)
```typescript
// Priority: UWB > BLE (close range) > GPS (far range)
UWB distance (if fresh < 2s) → normalized to 30ft
BLE distance (if < 0.55 normalized ≈ 5m) → used directly
GPS distance → used when BLE unavailable or > 5m
```

### Radar Distance Smoothing (NearbyRadar.tsx)
- Accumulates last 20 readings
- Locks distance when variance < 0.03
- Otherwise smooths at α=0.06 toward median

## Known Issues / Gotchas

- **Foxx Miro A1 (Android Go phone)**: BLE advertising stack gets stuck. Requires full device restart to clear. The 3-retry timeout helps but isn't always sufficient. Recommendation: use Pixel-class devices for development.
- **Vite peer dependency conflict**: `@vitejs/plugin-react-swc@3.11.0` doesn't accept Vite 8. Always use `npm install --legacy-peer-deps`.
- **Capacitor geolocation plugin**: We removed `@capacitor/geolocation` because of a Kotlin plugin double-registration conflict on Android. Now using browser `navigator.geolocation` which works on both Android and iOS WebViews.
- **Capacitor motion plugin**: Same issue, removed. Using browser `DeviceOrientationEvent` instead.
- **iOS sandboxing**: `ENABLE_USER_SCRIPT_SANDBOXING` must be `NO` in `ios/App/App.xcodeproj/project.pbxproj` (was causing "Sandbox: bash deny" errors).
- **iOS deployment target**: Must be 16.0 minimum (was 14.0 by default).
- **Bundle ID**: User's current bundle ID is unique per their Apple Developer account (not `com.CH.app` which was taken).
- **macOS sed differs from Linux sed**: The project's `package.json` had a postinstall script with Linux `sed -i` syntax that fails on Mac. Currently the postinstall uses macOS syntax — be careful if syncing across systems.
- **TypeScript editor errors in NearbyRadar.tsx**: Pre-existing `Record<string, unknown>` type errors that appear in the editor but don't block builds. Can be silenced with `as any` casts but aren't critical.
- **Capacitor version alignment**: All `@capacitor/*` packages must be on the same major version (currently v7). CLI v7 will not work with v5 core/ios packages. If versions drift, run: `npm install @capacitor/core@7 @capacitor/ios@7 @capacitor/android@7 --legacy-peer-deps`
- **iOS→Android BLE discovery (PARTIALLY FIXED, needs iOS rebuild + Android work)**: Android can't see iOS service UUIDs (iOS BLE overflow area). iOS fix done: `BleAdvertiserPlugin.swift` now advertises with `CBAdvertisementDataLocalNameKey: "Radius"`. Needs iOS rebuild on macOS. Android side: unfiltered scan approach was attempted but caused severe issues (GATT probe timeouts to random devices choked the BLE stack, killed scanning entirely). Reverted to filtered scan for Pixel-to-Pixel reliability. **Next step after iOS rebuild**: test if Android's filtered scan picks up the "Radius" name from iOS. If not, implement native BLE scanning in the Android foreground service (`BleForegroundService.java`) to bypass the community plugin's limitations.
- **iOS compass permission (FIXED, needs iOS rebuild)**: On iOS 13+, `DeviceOrientationEvent.requestPermission()` must be called from a user gesture before compass heading works. Fix applied: `useCompass.ts` now exports `requestPermission()` + `permissionGranted`, and `Nearby.tsx` calls `requestCompassPermission()` when the Radius toggle is turned on. Android is unaffected (no `requestPermission` method exists). **Requires `npm run build && npx cap sync ios` + Xcode rebuild on macOS to take effect on iPhone.**
- **Android background timers (FIXED 2026-04-14)**: `Handler.postDelayed()` is unreliable when the app is backgrounded — Android's App Standby Buckets and Doze mode can defer callbacks indefinitely. Use `AlarmManager.setAndAllowWhileIdle()` for any timer that needs to fire while the app is in the background. Do NOT use `setExactAndAllowWhileIdle()` — it requires `SCHEDULE_EXACT_ALARM` permission which must be manually granted by the user on Android 12+.
- **Android notification channel importance is immutable**: Once a notification channel is created on a device, its importance level cannot be changed programmatically. If you need to change importance (e.g., from LOW to HIGH for heads-up display), you must use a new channel ID. The prompt channel was bumped to `radius_ble_prompt_v2` for this reason.

## Android Foreground Service & Background Timeout — WORKING (tested 2026-04-14)

### Overview
BLE advertising on Android runs inside `BleForegroundService.java`, a foreground service that keeps advertising alive when the app is backgrounded. Without it, Android would kill the BLE advertiser when the app leaves the foreground. The service also implements a background timeout system to prevent indefinite battery drain.

### Key File
`android/app/src/main/java/com/CH/app/services/BleForegroundService.java` (~454 lines)

### Service Lifecycle
1. **Start**: `BleAdvertiserPlugin.java` calls `startAdvertising(userId)` → starts `BleForegroundService` with `ACTION_START` → service calls `startForeground()` with an ongoing "Finding nearby people" notification → begins BLE advertising + GATT server
2. **App backgrounds**: `MainActivity.onStop()` sends `ACTION_APP_BACKGROUND` → service sets `appInForeground = false` and starts the 10-minute background timer via `AlarmManager`
3. **App foregrounds**: `MainActivity.onStart()` sends `ACTION_APP_FOREGROUND` → cancels all timers, dismisses any prompt notification
4. **Stop**: `ACTION_STOP` → cancels timers, stops advertising, stops GATT server, removes foreground notification, calls `stopSelf()`

### Background Timeout Flow
- **10 minutes** after app goes to background → `ALARM_PROMPT` fires → `showKeepRunningPrompt()` shows a heads-up notification with "Keep Running" and "Stop" buttons
- **5 minutes** after prompt with no response → `ALARM_GRACE` fires → `stopAfterGracePeriod()` kills the service
- **"Keep Running" tapped** → cancels grace period alarm, restarts the 10-minute timer
- **"Stop" tapped** → immediately kills the service
- **App returns to foreground at any point** → cancels all timers, dismisses prompt

### Timer Implementation — AlarmManager with PendingIntent.getService() (NOT Handler, NOT BroadcastReceiver)
The timers use `AlarmManager.setAndAllowWhileIdle()` with `ELAPSED_REALTIME_WAKEUP` and `PendingIntent.getService()` to deliver alarm intents directly to the service's `onStartCommand()`. This is critical because:
- `Handler.postDelayed()` callbacks are **not reliable** when the app is backgrounded — Android's App Standby Buckets and Doze mode can defer them by 5-20+ minutes past the target time. Testing confirmed: set for 10 minutes, fired at 15-30+ minutes.
- `setExactAndAllowWhileIdle()` requires `SCHEDULE_EXACT_ALARM` permission which on Android 12+ (API 31+) must be manually granted by the user in system Settings — **do not use**
- `setAndAllowWhileIdle()` works without special permissions and fires within ~45 seconds of target time (tested on Pixel 7, Android 13+)
- **`PendingIntent.getService()` not `PendingIntent.getBroadcast()`**: An earlier implementation used a dynamically registered `BroadcastReceiver` to receive alarm intents. This worked at short intervals (1 minute) but failed at longer intervals (10 minutes) — the dynamically registered receiver became undeliverable when the app was deeply backgrounded. Switching to `PendingIntent.getService()` delivers the alarm intent directly to the foreground service's `onStartCommand()`, which is always alive and reachable. This eliminated the need for a `BroadcastReceiver` entirely.

The alarm fires → Android delivers the intent to `BleForegroundService.onStartCommand()` with `ACTION_ALARM_PROMPT` or `ACTION_ALARM_GRACE` → the switch statement routes to `showKeepRunningPrompt()` or `stopAfterGracePeriod()`.

### Notification Channels
| Channel ID | Importance | Purpose |
|------------|------------|---------|
| `radius_ble_channel` | LOW | Ongoing "Finding nearby people" foreground service notification (no sound/vibration) |
| `radius_ble_prompt_v2` | HIGH | "Radius is still running" heads-up popup with action buttons |

**Important**: Android locks notification channel importance at creation time. If the channel already exists on the device, changing `IMPORTANCE_HIGH` in code has no effect. The `_v2` suffix was added to force a fresh channel creation after the original was created with wrong importance. If the prompt notification ever stops appearing as heads-up, bump the channel ID suffix again (e.g., `_v3`).

### Constants
| Constant | Value | Notes |
|----------|-------|-------|
| `BACKGROUND_TIMEOUT_MS` | 10 minutes (600,000ms) | Time in background before prompt |
| `GRACE_PERIOD_MS` | 5 minutes (300,000ms) | Time after prompt before auto-kill |
| `NOTIFICATION_ID` | 1001 | Foreground service notification |
| `PROMPT_NOTIFICATION_ID` | 1002 | Background timeout prompt |
| `ALARM_PROMPT_REQUEST` | 2001 | PendingIntent request code for prompt alarm |
| `ALARM_GRACE_REQUEST` | 2002 | PendingIntent request code for grace alarm |

### Intent Actions
| Action | Source | Handler |
|--------|--------|---------|
| `ACTION_START` | BleAdvertiserPlugin | Start advertising + foreground service |
| `ACTION_STOP` | Notification "Stop" button / plugin | Kill everything |
| `ACTION_APP_FOREGROUND` | MainActivity.onStart() | Cancel timers |
| `ACTION_APP_BACKGROUND` | MainActivity.onStop() | Start 10-min timer |
| `ACTION_KEEP_RUNNING` | Notification "Keep Running" button | Reset timers |
| `ACTION_UPDATE_UWB` | BleAdvertiserPlugin | Update UWB metadata |
| `ACTION_ALARM_PROMPT` | AlarmManager → PendingIntent.getService() | Show prompt notification |
| `ACTION_ALARM_GRACE` | AlarmManager → PendingIntent.getService() | Auto-kill service |

### Service Registration (AndroidManifest.xml)
```xml
<service android:name=".services.BleForegroundService"
         android:foregroundServiceType="connectedDevice"
         android:exported="false" />
```
Requires permissions: `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_CONNECTED_DEVICE`, `POST_NOTIFICATIONS` (Android 13+), `BLUETOOTH_ADVERTISE`, `BLUETOOTH_CONNECT`.

### Gotchas Discovered During Development
- **`Handler.postDelayed` unreliable in background**: Was the original implementation — timers simply never fired. Switched to `AlarmManager` which is designed for background delivery.
- **`setExactAndAllowWhileIdle` crashes on Android 12+**: Requires `SCHEDULE_EXACT_ALARM` permission which is a special permission the user must manually grant in system Settings. Use `setAndAllowWhileIdle` instead — no special permission needed.
- **Notification channel importance is immutable after creation**: If you create a channel with LOW importance and later change code to HIGH, Android ignores the change. Must use a new channel ID. This caused the prompt notification to silently appear in the notification shade instead of as a heads-up popup.
- **Dynamically registered `BroadcastReceiver` unreliable for background alarms**: A `BroadcastReceiver` registered in `onCreate()` worked for short-interval alarms (1 min) but failed at longer intervals (10 min) — the receiver became undeliverable when the app was deeply backgrounded. Solution: use `PendingIntent.getService()` to deliver alarm intents directly to the foreground service's `onStartCommand()`, bypassing the need for a receiver entirely.
- **Service type `connectedDevice`**: Required for foreground services that use Bluetooth on Android 14+. Without it, `startForeground()` throws a `ForegroundServiceTypeNotAllowedException`.
- **`START_NOT_STICKY`**: Service does not auto-restart if killed by the system. This is intentional — if the OS kills it for memory, it shouldn't silently restart and drain battery.

## UWB Implementation — TESTED, Working (iPhone↔iPhone)

Tested 2026-04-12 between iPhone 13 (U1) and iPhone 16 Pro (U2). UWB ranging produces distance data (~0.30m at close range). Azimuth was `undefined` at close range — may need phones 1-2m apart with tops facing each other for direction data.

### How It Works
- BLE discovery finds a peer → reads UWB session info via GATT characteristic (`0000fade-0002-...`)
- Both devices compute deterministic session ID + key from their user IDs (lexicographic sort)
- Lexicographically smaller userId = UWB controller, other = controlee
- UWB ranging starts → distance + azimuth + elevation streamed to `useUwbRanging.ts`
- Stale peers pruned after 3s of no updates
- **Both phones must be in the event with Radius on** before UWB starts — if one phone enters first, it will show "no results" until the second phone's session is active. Toggling Radius or re-entering the event on the first phone will re-initiate the handshake.

### Distance Priority
- **Radar view** (`distance`): UWB > BLE (close range) > GPS (far range)
- **List view** (`bleDistance`): UWB > BLE > falls back to blended distance
- UWB distance is used when fresh (< 2s old)

### Key Files
| File | Purpose |
|------|---------|
| `android/.../UwbRangingPlugin.kt` (246 lines) | Wraps `androidx.core.uwb` (Android 14+) |
| `ios/.../UwbRangingPlugin.swift` | Wraps `NearbyInteraction` framework |
| `src/hooks/useUwbRanging.ts` | Session management, role negotiation, peer map |
| `src/plugins/UwbRanging.ts` | Capacitor plugin registration |

### Known Issues
- **Azimuth undefined at close range** — NINearbyObject.direction can be nil when phones are < 30cm apart or not in line-of-sight orientation. Needs further testing at 1-2m.
- **Cross-platform interop** (Android ↔ iOS UWB) — Apple uses `NIDiscoveryToken`, Android uses session keys. Will not interoperate without a translation layer.
- **Pixel 7 base model does NOT have UWB** — only Pro models. Test Pixels don't support it.
- **Session ordering** — Both phones must have Radius on and be in the event. The first phone to enter won't get UWB until the second phone's session is established.

### WiFi RTT (Written, Lower Priority)
- `useWifiRtt.ts` + `WifiRttPlugin.java` — Android only
- Requires 802.11mc APs (uncommon in consumer routers)
- Supplementary indoor distance, not a primary source

## Event Lifecycle

Events have a `status` enum (`draft`, `pre_event`, `live`, `wrapped`, `archived`) and an `is_active` boolean.

- **Supabase trigger** (`trg_sync_is_active_on_status`): Automatically sets `is_active = false` when status → `wrapped`/`archived`, `true` when → `live`/`pre_event`
- **Events.tsx**: Shows "Ended" chip for wrapped events, blocks navigation to nearby page
- **Nearby.tsx**: Shows "Event Has Ended" screen, disables BLE scanning/advertising when `event.status` is `wrapped` or `archived`
- Host can re-open a wrapped event → trigger flips `is_active` back, attendee UI recovers automatically via periodic re-fetch

## Radar Rendering

- Only people with a detected distance (BLE, UWB, or GPS) appear on the radar — checked-in attendees without proximity data are excluded from radar view but still shown in list view
- Empty radar shows "No One in Range" with contextual message when people are checked in but not detected

## Build & Deploy Commands

```bash
# Install deps (always use legacy peer deps)
npm install --legacy-peer-deps

# Web build
npm run build

# Android
npx cap sync android
# Then open Android Studio and run

# iOS (macOS only — Xcode required)
npx cap sync ios
npx cap open ios
# Then build/run from Xcode
```

## iOS Setup After Fresh `npx cap add ios`

When the `ios/` folder is regenerated (e.g., after `rm -rf ios && npx cap add ios`), the native Swift plugins won't be in the Xcode project. Fix:

1. The plugin files live in `ios/App/App/plugins/` (4 files: BleAdvertiser .swift/.m, UwbRanging .swift/.m)
2. Open Xcode, right-click the inner **App** group → **"Add Files to 'App'..."**
3. Select the `plugins` folder — make sure **"Create groups"** and **"Add to targets: App"** are checked, **"Copy items"** is unchecked
4. A bridging header is required at `ios/App/App/App-Bridging-Header.h` — if missing, create it with just a comment line
5. In Build Settings → **Objective-C Bridging Header**, set to `App/App-Bridging-Header.h` (relative to `ios/App/`)
6. **Delete the app from the phone** before first run after regenerating — stale cached binary won't have the plugins
7. Clean Build Folder (Cmd+Shift+K) then Build & Run (Cmd+R)

## Previous Project Reference

A previous copy of the project exists at `~/Desktop/Radius/OLDRadiusCrossPlatform/`. Search there for previous settings, dependencies, or configurations that may be needed if something is missing from the current project.

## Linux Development Notes

- The parent folder was renamed from `RadiusIOS` to `Radius` — project root is now `Radius/radius-people-sense-main/`
- iOS builds require macOS + Xcode — cannot build iOS from Linux
- Android builds work from Linux via Android Studio
- **node_modules are platform-specific**: If `node_modules` were installed on macOS, they will fail on Linux (missing native bindings like `@rolldown/binding-linux-x64-gnu`). Fix: `rm -rf node_modules package-lock.json && npm install --legacy-peer-deps`
- The `package.json` postinstall script uses macOS `sed -i` syntax — if building on Linux, the `sed -i ''` call will fail. Either remove the postinstall or change to Linux syntax (`sed -i` without `''`)
- All TypeScript/React changes (particle filter, direction resolver, radar smoothing, Kalman filter) work on both platforms since they run in the WebView
- Only native plugin changes (Java/Kotlin/Swift) are platform-specific

## Android Sync Steps (from Linux, 2026-04-14)

**Last synced & deployed to Pixels: 2026-04-14.** Background timeout for BLE foreground service fixed and tested. All changes below are deployed and verified.

### What changed since last Android build (2026-04-14)
Native Java changes to `BleForegroundService.java` — requires Android Studio clean build.

1. **Background timeout fixed**: Replaced `Handler.postDelayed()` timers with `AlarmManager.setAndAllowWhileIdle()` for reliable background delivery. `Handler` callbacks were being deferred by 5-20+ minutes by Android's App Standby when the app was backgrounded. `AlarmManager` fires within ~45 seconds of target (tested on Pixel 7).
2. **Alarm delivery via `PendingIntent.getService()`**: Alarms deliver intents directly to the service's `onStartCommand()`. An earlier attempt used a dynamically registered `BroadcastReceiver` which worked at 1-minute intervals but failed at 10 minutes — the receiver became undeliverable when deeply backgrounded. `PendingIntent.getService()` is always reachable since the foreground service is alive.
3. **Notification channel ID bumped to `_v2`**: Android locks channel importance at creation time. The original `radius_ble_prompt` channel was created with wrong importance, so the heads-up popup never appeared. Changed to `radius_ble_prompt_v2` to force fresh creation with `IMPORTANCE_HIGH`.
4. **Grace period changed from 2 minutes to 5 minutes**: More time for the user to notice and respond to the prompt.
5. **Removed `SCHEDULE_EXACT_ALARM` permission**: Was added then removed — `setExactAndAllowWhileIdle()` requires this permission which on Android 12+ must be manually granted by the user. Switched to `setAndAllowWhileIdle()` which doesn't need it.
6. **Removed `BroadcastReceiver`**: No longer needed — alarm intents go directly to the service. Simplified the code by removing the receiver, `IntentFilter`, `registerReceiver()`/`unregisterReceiver()`, and related imports.

### Previous changes (2026-04-12, still deployed)
1. **App renamed from "Radius2" to "Radius"** — changed in `capacitor.config.ts`, `android/app/src/main/res/values/strings.xml` (both `app_name` and `title_activity_main`), and `android/app/src/main/assets/capacitor.config.json`.
2. **Adaptive direction interval** — `Nearby.tsx` direction resolver now starts at 300ms for 5s then slows to 1000ms.
3. **List view distance uses UWB when available** — `Nearby.tsx` `bleDistance` field now checks UWB peers first.
4. **Reduced console log spam** — direction interval no longer spams on every effect cycle.

### Build steps on Linux
```bash
# 1. Reinstall node_modules for Linux (if coming from macOS)
rm -rf node_modules package-lock.json && npm install --legacy-peer-deps

# 2. Build web assets
npm run build

# 3. Sync to Android
npx cap sync android

# 4. Open Android Studio (open the android/ folder)
# 5. Clean Project (Build > Clean Project) — REQUIRED for Java changes
# 6. Run on device
```

### Potential issues
- **postinstall sed syntax**: The `package.json` postinstall uses macOS `sed -i ''` syntax. On Linux this will fail. Either temporarily remove the postinstall script from `package.json` before `npm install`, or change `sed -i ''` to `sed -i` (no empty quotes).
- **node_modules platform mismatch**: Always `rm -rf node_modules package-lock.json` when switching between macOS and Linux. The native bindings (rolldown, etc.) are platform-specific.
- **AGP version**: Do NOT let Android Studio auto-upgrade Gradle/AGP when it prompts. Keep AGP 8.7.2 / Gradle 8.11.1 / Kotlin 1.9.25. AGP 9.x breaks Capacitor plugins.
- **Java changes require clean build**: Unlike TypeScript-only changes, modifications to Java files (like `BleForegroundService.java`) may need Build > Clean Project in Android Studio before deploying. Android Studio's incremental build sometimes caches stale `.class` files.
- **Stale APK on device**: If you see crashes from old code after deploying (e.g., `setExactAndAllowWhileIdle` crash after switching to `setAndAllowWhileIdle`), uninstall the app from the device and redeploy. Old logcat errors persist across deploys — filter by timestamp to distinguish old vs new crashes.

## Testing Workflow

1. Build with `npm run build`
2. Sync to platform: `npx cap sync android` or `npx cap sync ios`
3. Open IDE and deploy to device
4. Open browser inspector:
   - Android: `chrome://inspect` in Chrome
   - iOS: Safari → Develop → iPhone → App (macOS only)
5. Use the console to monitor BLE/GPS/direction logs

## Devices

- **Pixel 7 (×2)**: Primary test devices, reliable BLE and GPS. Do NOT have UWB (only Pixel 7 Pro has UWB).
- **iPhone 13**: UWB working (U1 chip). BLE advertising and scanning working.
- **iPhone 16 Pro**: UWB working (U2 chip). BLE advertising and scanning working.
- **Foxx Miro A1**: Avoid for development — flaky BLE advertiser

## Important Behavior Notes

- BLE scans use `allowDuplicates: true` for continuous RSSI updates
- Scanning and advertising effects are deliberately split into separate `useEffect` hooks in `Nearby.tsx` to prevent unnecessary scan restarts when `currentUserId` changes
- The GATT characteristic returns the user's Supabase auth ID as a UTF-8 string, used to match BLE devices to participant profiles
- Distance display is normalized 0-1 where 1 = 30 feet (9.144m)
- All sensitive plugin behavior changes require both rebuild AND `npx cap sync`
- Java/Swift native code changes require Gradle clean / Xcode clean before they take effect
- After regenerating `ios/` folder, native plugins must be manually re-added to Xcode project (see iOS Setup section above)
- Android BLE advertising runs in a foreground service (`BleForegroundService`) that survives app backgrounding. It only stops when: user taps "Stop" on the timeout notification, the 5-minute grace period expires after prompt, the user explicitly stops via the app UI, or the app is force-stopped
- `MainActivity.onStart()`/`onStop()` send foreground/background intents to the service to manage the background timeout timer
- The background timeout uses `AlarmManager` (not `Handler`) — this is critical for reliable delivery when the app is backgrounded

## iOS Fixes Applied (2026-04-11 Session)

### Fixed: Custom Plugin Registration (BleAdvertiser + UwbRanging)
Capacitor v7's auto-generated `packageClassList` in `ios/App/App/capacitor.config.json` only includes Pod-installed plugins. Custom inline Swift plugins were excluded, causing `"BleAdvertiser" plugin is not implemented on ios` errors.

**Fix:** Added `npm run cap:sync:ios` script in `package.json` that runs `npx cap sync ios` then patches `packageClassList` to include `BleAdvertiserPlugin` and `UwbRangingPlugin`. **Always use `npm run cap:sync:ios` instead of `npx cap sync ios` for iOS builds.**

**Xcode caching gotcha:** After deleting Xcode derived data (`~/Library/Developer/Xcode/DerivedData/App-*`), you must quit and reopen Xcode before building — otherwise stale cached binaries get deployed. Cmd+Shift+K (clean) alone is NOT sufficient if derived data was manually deleted.

### Fixed: GATT Read Timeouts on iOS
iOS BLE stack can't handle concurrent GATT connections while scanning with `allowDuplicates: true`. All GATT reads were timing out, preventing userId resolution from Pixels.

**Fix:** `useNativeBLE.ts` now serializes GATT reads (one at a time via `gattBusyRef` lock), pauses scanning during GATT on iOS, and has a 15-second per-device cooldown after failures. A `gattQueueRef` processes devices sequentially with 500ms delay between attempts.

### Fixed: iOS Compass Permission
On iOS 13+, `DeviceOrientationEvent.requestPermission()` must be called from a user gesture. Calling it from `useEffect` throws `NotAllowedError` and can poison subsequent attempts on the same page load.

**Fix:** Removed the `useEffect` auto-request. Compass permission is triggered from the Radius toggle button tap (`Nearby.tsx` line ~441). In `useCompass.ts`, the init `useEffect` now attempts `requestPermission()` to check if permission was already granted from a previous session (returns "granted" immediately without popup). Falls back to waiting for user gesture if not yet decided.

### Direction Offset — Status: USER-TUNABLE (2026-04-17)
The direction offset is now **user-controlled** via +/− buttons on the radar UI. History: hardcoded +180° on both platforms → removed 2026-04-12 (Android dots correct without it) → re-added as iOS-only 180° in the BROKEN session but only applied to one of five return paths of `getDirection` so buttons never moved dots → replaced 2026-04-17 with a wrapper around `getDirectionRaw` that applies the offset uniformly to all return paths (UWB, stillness-locked, GPS-jump, particle, random). Offset is persisted in `localStorage` under `radius_direction_offset`. Platform default: iOS 180°, Android 0°.

**Why manual and not auto-calibrated:** the 180° bug has at least three layered root causes (sensor frame convention differences iOS vs Android, compass vs UWB direction origins, user body orientation vs phone orientation) and any auto-diagnosis gets it wrong in a different context. GPS course auto-calibration isn't viable anyway — `position.coords.heading` requires sustained outdoor-quality GPS, but Radius is designed for indoor use where iOS returns null for GPS course even while walking.

**UI:** visible on both platforms below `<ConnectivityScale />` when radar mode is on. 5° increments. `reset` restores platform default.

### Fixed: Xcode Project Setup
- `App-Bridging-Header.h` must be in the Xcode project (not just on disk) with Build Settings → Objective-C Bridging Header set to `App/App-Bridging-Header.h`
- Plugin files must be added to the App target via "Add Files to App" → select `plugins/` folder with "Create groups" + "Add to targets: App" checked

### Fixed: Compass Re-Attaching After Navigation (2026-04-12)
When compass permission is granted via the Radius toggle, the grant is stored in `localStorage` (`radius_compass_granted`). On subsequent page loads/navigations, the `useCompass` hook detects this flag and calls `requestPermission()` from useEffect — since permission is already granted, iOS returns "granted" instantly without a user gesture, and the listener attaches. Note: just attaching the listener without calling `requestPermission()` does NOT work on iOS — `requestPermission()` must be called once per page load even when already granted.

### BUG: iOS Compass Direction Dies After App Sits Idle Overnight (FIXED 2026-04-17)

**Symptom:** After the app hasn't been used for ~24 hours, compass/direction stops working on iOS. Dots fall back to static random positions. Toggling Radius OFF→ON fixes it because the toggle triggers `requestCompassPermission()` from a user gesture.

**Root cause:** iOS kills the WKWebView process when the app is idle overnight to reclaim memory. On relaunch, the `localStorage` flag `radius_compass_granted` still exists, so `useCompass.ts` line 63 calls `DOE.requestPermission()` from `useEffect` (not a user gesture). But iOS has silently revoked the DeviceOrientation permission when it killed the WebView process. The call either:
1. Throws `NotAllowedError` (no user gesture context), OR
2. Returns a non-"granted" result

The catch block at line 70 optimistically calls `attachListener()` as a fallback, but the listener fires with **null alpha values** because permission wasn't actually re-granted. This means `headingRef.current` stays `null`, the direction tick in `Nearby.tsx` line 400 returns early (`if (currentHeading === null) return`), no RSSI observations are fed to the particle filter, and everything falls back to the static random hash angle.

**Secondary effect:** All in-memory direction state (`particleFiltersRef`, `lockedAngleRef`, `rssiHistoryRef`, `smoothedHeadingRef`) is lost when the WebView process is killed. The particle filter starts from scratch with uniform particles. Combined with no compass data flowing, there are zero observations so direction never converges.

**Fix applied 2026-04-17 (`useCompass.ts`):**
1. Catch block now clears `localStorage[COMPASS_GRANTED_KEY]` and sets `permissionGranted=false` instead of optimistically calling `attachListener()`. This ensures the next Radius toggle tap re-prompts for permission from a user-gesture context.
2. `.then()` handler's non-"granted" branch also clears the flag and leaves `permissionGranted=false` so the toggle re-prompts.
3. The fallback `attachListener()` call is gone — attaching without real permission would produce null headings silently.

**User-facing behavior after fix:** First launch after overnight idle, the user taps Radius ON once and sees the iOS "Allow Motion & Orientation" popup again; grant it and compass works. In-session the permission persists silently via the localStorage flag, same as before.

### UWB Discovery
The iPhone reports `UwbRanging.getCapabilities: {supported: true}` and successfully prepares sessions. UWB ranging is code-complete but untested between devices. The iPhone's UWB address is an `NIDiscoveryToken` (base64-encoded plist) — cross-platform interop with Android's `androidx.core.uwb` session keys is an open question.

### Supabase Auth Change
Supabase rolled out stricter auth defaults to existing projects (leaked password protection + email confirmation). Not a code issue — disable in Supabase Dashboard → Authentication settings if blocking testing.

## Cross-Platform Changes (2026-04-12 Session) — AFFECTS PIXELS

These changes are in shared TypeScript files. **Pixels need `npm run build && npx cap sync android` + Android Studio rebuild to pick them up.** On Linux, remember to `rm -rf node_modules package-lock.json && npm install --legacy-peer-deps` first if node_modules were installed on macOS.

### Cross-Platform BLE Distance Calibration
`useNativeBLE.ts` — `rssiToDistance()` now accepts the remote device's name and uses the **remote device's TX power calibration** instead of always using the local platform's calibration. This fixes distance estimates when different platforms communicate:

- **Pixel scanning iPhone** (device name "Radius"): uses iOS calibration (txPower=-59, n=2.0) instead of Android's (txPower=-65, n=2.2). Without this, Pixels underestimate distance to iPhone because iPhone transmits at higher power.
- **iPhone scanning Pixel** (device name contains "Pixel"): uses Android calibration (txPower=-65, n=2.2) instead of iOS's (txPower=-59, n=2.0).
- **Same platform** (Pixel↔Pixel, iPhone↔iPhone): uses own calibration as before.

**Impact on Pixels:** Distance to iPhone will now be more realistic (farther). Pixel-to-Pixel distance is unchanged.

### Distance Display: Radar vs List View
`Nearby.tsx` — Radar and list view now use different distance sources:

- **Radar view** (`person.distance`): Uses GPS-blended distance (BLE under ~5m, GPS above). GPS blend provides stability — dots don't bounce as much. This is unchanged from original behavior.
- **List view** (`person.bleDistance`): New field. Uses raw BLE distance when available, falls back to blended distance. This prevents the list view from showing "~30ft" when GPS is inaccurate indoors.

**Impact on Pixels:** Both changes apply. The `bleDistance` field is added to the participant data in `fetchNearbyPeople()`. The list view distance text now reads from `bleDistance ?? distance`.

### GATT Serialization (from 2026-04-11, recap for Pixel context)
`useNativeBLE.ts` — GATT reads are now serialized via a queue (`gattQueueRef`, `gattBusyRef`). On iOS, scanning pauses during GATT. On Android, the serialization still applies but scanning continues (iOS-only pause check via `platform === 'ios'`).

**Impact on Pixels:** GATT reads are serialized (one at a time) which is slightly slower than the old concurrent approach, but prevents BLE stack overload. There's a 15-second cooldown per device after GATT failures. This is a minor behavioral change — Pixel-to-Pixel GATT was already working, so the impact should be negligible.

### Diagnostic Logging (can be removed later)
Added `console.log` statements to `useNativeBLE.ts`, `useCompass.ts`, `useLocationSharing.ts`, and `Nearby.tsx` with prefixes `[BLE]`, `[Compass]`, `[Location]`, `[Direction]`. These are helpful for debugging but produce a lot of console output. They can be removed once iOS is stable. **These affect both platforms.**

## 2026-04-17 Session — Recovery + Stability Fixes

This session's context: a previous session (snapshotted in `~/Desktop/RadiusCrossPlatformBROKEN`) had attempted several UWB reliability improvements, an iOS direction-offset re-introduction, and a manual offset UI. The combination broke the radar in subtle ways and the whole thing was abandoned. Today's work picks apart which of those changes were real bug fixes worth keeping vs which were the cause of the breakage, and applies only the safe ones plus a corrected version of the manual offset feature.

### Desktop Reference Folders

Three folders on `~/Desktop/` are relevant for context. None are git repos.

- **`RadiusCrossPlatform/`** — the live working copy. This is where all code now lives.
- **`RadiusCrossPlatform 3/`** — a snapshot from 2026-04-12, pre-Apr-14 Android foreground service work. Stale, useful only as a historical reference. `src/` and iOS plugins identical to current; only differences are earlier versions of `MainActivity.java` and `BleForegroundService.java` (before AlarmManager timeout), and an earlier CLAUDE.md.
- **`RadiusCrossPlatformBROKEN/`** — a post-2026-04-14 working copy that attempted UWB retries + 180° iOS offset + offset buttons + Auth.tsx OAuth change. Was abandoned because a BLE GATT-retry mechanism (supplement issue #1 below) paused scanning on every attempt, causing radar dots to stutter/freeze. Do not use this as a base; cherry-pick specific fixes only.
- **`~/Desktop/RADIUS_CLAUDE_SUPPLEMENT.md`** — notes-to-self document from the BROKEN session listing six distinct UWB findings with "safe to apply / apply with caution / needs verification" labels. The safe ones were carried over today; the cautious one (issue #1) was skipped; the unverified one (issue #5 azimuth formula) is pending a 2-person physical test.

### What Was Applied Today

All edits landed in the live working copy. `npm run build && npx cap sync ios` was run; `packageClassList` patch was re-applied to `ios/App/App/capacitor.config.json` (sync clobbered it). Ready for Xcode build & run.

1. **Compass idle-overnight fix** — `src/hooks/useCompass.ts`. See the "BUG: iOS Compass Direction Dies After App Sits Idle Overnight" section above. Clears stale localStorage flag on permission revocation so next Radius toggle re-prompts cleanly.

2. **UWB #2: uwbInfo preservation across scan ticks** — `src/hooks/useNativeBLE.ts:254`. Added `uwbInfo: existing?.uwbInfo,` to the scan-callback device merge. Without this, the scan tick (every ~500ms on RSSI updates) clobbered `uwbInfo` that had just been written by the GATT read path, so any mechanism that populated `uwbInfo` would be erased before UWB ranging could use it. This was a root cause of "UWB discovery flickers" type behavior.

3. **UWB #3: iOS role-swap skip in startPeerRanging** — `src/hooks/useUwbRanging.ts`. iOS `NISession` doesn't use channel/preamble negotiation (Apple's `NearbyInteraction` handles it internally); `channel` is always `-1` on iOS regardless of role. The role-swap check `isController && channel === -1` therefore always fired on iOS, causing `prepareSession` to re-run on every `startPeerRanging` call. Symptoms were multiple `[UWB] Session prepared` logs in rapid succession and ranging never stabilizing. Fix: wrap the role-swap block with `if (!isIOS) { ... }` using `Capacitor.getPlatform() === 'ios'`.

4. **UWB #4: TOCTOU race in activePeersRef** — `src/hooks/useUwbRanging.ts`. The claim-slot call `activePeersRef.current.add(peerUserId)` was happening after several `await` points. Because `Nearby.tsx`'s UWB-gate effect re-fires on every RSSI update (~500ms via the `devices` dependency), multiple `startPeerRanging` invocations could pass the `has()` check concurrently before anyone had claimed the peer. All would call `prepareSession` and `setUwbInfo` before one finally reached `add()`. Fix: move the `add()` call immediately after the `has()` / `!peerUwbInfo.supported` guards, before any `await`. Existing `catch` block already handles removal on error, so failure paths still clean up.

5. **Manual direction offset (corrected)** — `src/hooks/useDirectionResolver.ts` + `src/pages/Nearby.tsx`. The BROKEN version added offset buttons but they never moved dots — the offset was only applied to the particle-filter return path (line 297), while the stillness-path (line 187, reads `lockedAngleRef`), UWB-path (line 129), GPS-jump path (line 151), and random-hash path (line 286) all returned without it. When the user is still indoors (the common case), the stillness path is hit almost exclusively, so the offset was dead code. Fix: rename the existing `getDirection` to `getDirectionRaw` and add a thin wrapper `getDirection` that applies `offsetRef.current` uniformly on every return. Reading from a ref avoids invalidating the callback on every offset change, which would have cascaded re-renders.

   **Public API added:** `offsetDeg`, `adjustOffset(delta)`, `resetOffset()` exported from `useDirectionResolver`. UI block rendered in `Nearby.tsx` when `radiusOn && !isDemoMode && viewMode === "radar"`. Storage key `radius_direction_offset`. 5° increment steps. Platform default 180° on iOS, 0° on Android.

### What Was Skipped (Intentional)

- **Supplement issue #1: GATT retry for late-uwbInfo race.** If Phone B hasn't called `setUwbInfo` at the moment Phone A's scanner GATT-reads B, A's `device.uwbInfo` stays undefined for the session and UWB never starts. The BROKEN session's fix added a backoff retry (3s, 6s, 12s, 20s, 30s per device) that re-ran the GATT read for the UWB characteristic. This worked but each iOS GATT read pauses BLE scanning for several hundred ms, causing the radar dot to visibly stutter. With multiple peers, the pauses compounded and the radar froze. Skipped. Current workaround remains: user toggles Radius OFF→ON on the first phone to re-initiate discovery. A better re-implementation would read `uwbInfo` via BLE characteristic notification (no GATT read, no scan pause) or a lower-priority connection — revisit only if UWB pairing reliability becomes blocking.

- **Supplement issue #5: iOS azimuth formula.** `UwbRangingPlugin.swift:158` currently uses `atan2(direction.x, direction.z)`. Apple's own `NearbyInteraction` sample code uses `atan2(direction.x, -direction.z)`. The supplement walks through cardinal cases showing front/back are swapped with the current formula. But the bug was never confirmed because `NINearbyObject.direction` only emits when phones are >30cm apart, in motion, and in non-degenerate orientation — solo testing never produced a direction value. Needs a 2-person test (phones 1.5–2m apart, both upright, tops facing each other, gentle motion) to verify before swapping. If changed, may eliminate the need for the 180° iOS manual offset default on iPhone↔iPhone sessions.

- **Auth.tsx OAuth change.** The BROKEN version swapped Lovable auth for direct Supabase OAuth. Not carried over because it's orthogonal to the iOS stability work this session was focused on.

### What's Left To Do

Short list, in rough priority order:

1. **Rebuild and test on iPhone.** Verify: (a) compass still works same session; (b) after simulating overnight idle (force-kill app, wait, reopen), first toggle ON re-prompts for permission and compass works; (c) manual offset buttons actually rotate dots; (d) UWB iPhone↔iPhone distance still works, ideally with more consistent ranging thanks to UWB fixes #2–4.
2. **2-person UWB azimuth test** to decide on the `atan2(direction.x, -direction.z)` change. See supplement issue #5.
3. **"Compass doesn't re-attach after navigating away from Nearby"** (pre-existing, different from the overnight bug) — workaround is toggle OFF→ON. Not investigated this session.
4. **Late-uwbInfo race** — only address if UWB pairing reliability is blocking. Prefer a non-GATT-read solution (characteristic notification).

### Session-Specific Gotchas

- **`cap sync ios` clobbers `packageClassList`**: Running `npx cap sync ios` resets `ios/App/App/capacitor.config.json` to only include `BluetoothLe`, dropping the custom-plugin registrations for `BleAdvertiserPlugin` and `UwbRangingPlugin`. This breaks iPhone BLE advertising silently. Re-apply after every sync. See the existing "iOS Setup After Fresh `npx cap add ios`" section for the full list.
- **`node_modules` platform mismatch**: If `npm run build` fails with `Cannot find module '@rolldown/binding-darwin-universal'`, the `node_modules` were installed on a different OS (e.g. Linux). Fix: `npm install --legacy-peer-deps` (incremental — usually enough). Full nuke `rm -rf node_modules package-lock.json && npm install --legacy-peer-deps` only if incremental fails.

## Style/Code Notes

- TypeScript throughout the React app
- Tailwind for styling
- framer-motion for SVG animations
- Use `useRef` for values that shouldn't trigger re-renders (smoothed values, history, locks)
- Use `useMemo` for derived state from props/state
- Prefer adding to existing files over creating new ones unless there's a clear separation of concerns
