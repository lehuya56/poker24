# Poker 24

A game that provides fun when practicing math — use four cards and arithmetic operations (+, −, ×, ÷) to make 24!

## How to Run

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or later)
- npm (comes with Node.js)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/lehuya56/poker24.git
   cd poker24
   ```

2. Install dependencies:

   ```bash
   npm install --ignore-scripts
   ```

   > **Note:** The `--ignore-scripts` flag is needed because some legacy native dependencies may fail to build on newer Node.js versions. The app runs fine without them.

### Run the Development Server

```bash
npx parcel@latest ./src/index.html
```

The app will be available at **http://localhost:1234**. The dev server supports hot reloading — changes to source files will automatically refresh the browser.

### Build for Production

```bash
npx parcel@latest build ./src/index.html --dist-dir www
```

This outputs the bundled production files to the `www/` directory.

## Roadmap

- [x] Upload to Play Store
- [ ] Upload to Apple Store

## Cordova Build (Mobile)

Build the Cordova release APK:

```bash
cordova build --release
```

APK location:

```
platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk
```

APK sign command:

```bash
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 -keystore <path-to-keystore>/android.keystore app-release-unsigned.apk android-app-key
```

zipAlign command:

```bash
zipalign -v 4 app-release-unsigned.apk app-release.apk
```
