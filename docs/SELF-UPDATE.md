# Steal from Kantin self-updates

## Platform behaviour
- Windows installer: Electron checks GitHub Releases, downloads the new NSIS update, then installs it when the player restarts or closes the game.
- Linux AppImage: Electron checks GitHub Releases and applies the downloaded AppImage update on restart.
- Linux DEB: the game checks for a newer release and opens the release page. Install the new DEB with the system package manager.
- Android native app: the in-game update button finds the newest APK asset and opens the Android download/installer flow. Android asks for installation confirmation.
- iPhone and browser/PWA: the service worker checks for new web assets, asks before restarting, and preserves local game saves.

## Publishing
Pushing a game update to main starts the multi-platform release workflow. It checks that the game and desktop versions match, builds Windows, Linux and Android packages, and publishes the assets to the matching GitHub Release. A tag push (v*) can also start the release workflow.

## Android signing requirement
Android only accepts an in-place update when the new APK is signed with the same private key as the installed APK. Configure these GitHub Actions secrets to enable stable release signing:
- ANDROID_KEYSTORE_BASE64
- ANDROID_KEYSTORE_PASSWORD
- ANDROID_KEY_ALIAS
- ANDROID_KEY_PASSWORD

If these secrets are absent, CI publishes `release/Steal-from-Kantin-v<version>.apk` from the repository when it exists (built locally and signed with the permanent key).

If that file is missing too, CI builds a debug APK. A debug APK built on a fresh CI runner may not share the signing key with a previously installed APK, so Android may require uninstalling the old app before installing that build. Do not uninstall if you need to preserve app-private data. After stable signing is configured, keep the same keystore permanently.
