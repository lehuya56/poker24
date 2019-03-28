# Poker 24

This is a sample README for the game. We will add more later.

## Roadmap

- [x] Upload to Play Store
- [ ] Upload to Apple Store

Cordova build:

```
cordova build --release
```

APK location:

```
C:\Users\cody\App\myApp\platforms\android\app\build\outputs\apk\release\app-release-unsigned.apk
```

APK sign command:

```
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 -keystore C:/Users/cody/App/android.keystore app-release-unsigned.apk android-app-key
```

zipAlign command:

```
C:\Users\cody\AppData\Local\Android\Sdk\build-tools\28.0.3\zipAlign -v 4 app-release-unsigned.apk app-release.apk
```
