# Radius

A proximity-based networking app that shows nearby people at events on a real-time radar. Cross-platform (iOS + Android) via Capacitor wrapping a React/TypeScript web app, with native Bluetooth Low Energy advertising/scanning, UWB ranging where supported, and GPS/compass sensor fusion for direction estimation.

## Developer

**Christian Hennigan** &lt;cmhennigan@gmail.com&gt;

See `AUTHORS.md` for full attribution and `git log` for the authoritative commit history.

## Tech stack

- React + TypeScript + Vite
- Tailwind CSS + shadcn/ui
- Capacitor 7 (iOS + Android wrappers)
- Custom native plugins:
  - BLE Advertiser — Android (Java) and iOS (Swift, `CBPeripheralManager`)
  - UWB Ranging — Android (Kotlin, `androidx.core.uwb`) and iOS (Swift, `NearbyInteraction`)
  - WiFi RTT — Android only (Java, `WifiRttManager`)
- Android foreground service for BLE advertising with `AlarmManager`-based background timeouts
- Particle filter direction resolution and Kalman-filtered RSSI for indoor distance estimation
- Supabase (auth, Postgres with row-level security, realtime, edge functions)
- Lovable.dev project URL: https://lovable.dev/projects/325412b1-bf2f-4b89-b2b8-9a24b50b3c9f

## Building

Web (development server with hot reload):

```sh
npm install --legacy-peer-deps
npm run dev
```

Android (requires Android Studio):

```sh
npm run build && npx cap sync android
# then open android/ in Android Studio and run on a connected device
```

iOS (requires Xcode on macOS):

```sh
npm run build && npm run cap:sync:ios
# then open ios/App/App.xcworkspace in Xcode and run on a connected device
```

The `cap:sync:ios` script (rather than plain `npx cap sync ios`) re-applies the `packageClassList` patch needed for the custom Swift plugins to register on iOS.

## Architecture and conventions

For detailed architecture, build gotchas, known platform-specific issues, and conventions for working with this codebase (including BLE/UWB calibration constants, Android foreground service lifecycle, iOS plugin registration quirks, and Supabase edge function patterns), see `CLAUDE.md` at the project root.

## Deployment

The project deploys via Lovable. See https://lovable.dev/projects/325412b1-bf2f-4b89-b2b8-9a24b50b3c9f for the publish flow. Native iOS and Android binaries are built locally via Xcode and Android Studio respectively.
