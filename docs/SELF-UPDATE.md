# Steal from Kantin self-updates

## Platforms
- Windows installer: electron-updater downloads the new NSIS update and offers restart.
- Linux AppImage: electron-updater downloads the AppImage update and offers restart.
- Linux DEB: the app checks GitHub Releases and opens the release page; the system package manager must install the DEB.
- iPhone and Android PWA: the service worker checks for new web assets and asks before reloading.
- Native Android APK: the app checks the latest GitHub release and opens the signed APK download when one is attached. Android still asks the user to confirm installation.

## Publish a release
1. Keep `source/js/config.js` version, `linux/package.json` version, and Android `versionCode` in sync.
2. In GitHub, open Actions → Publish self-updating releases → Run workflow, or push a tag such as `v8.5.0`.
3. Windows and Linux jobs publish their installer/update metadata to the GitHub Release.

## Native Android signing
Android only permits an in-place APK update when the new APK is signed with the same private key as the installed APK. Never replace or regenerate the signing key after distributing the app.

Add these repository Actions secrets before expecting the workflow to attach an Android APK:
- `ANDROID_KEYSTORE_BASE64`: base64-encoded original release keystore.
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Without these secrets, the Android APK release step is skipped. The Android and iPhone PWA versions can still update through the browser/service worker.
