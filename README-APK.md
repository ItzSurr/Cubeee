# Cube Master Pro – Android APK build

This repository is the source project plus a GitHub Actions workflow that builds an Android APK.

## Build the APK
1. Create a new GitHub repository.
2. Upload the **contents** of this ZIP to the repository (the `.github/workflows/apk.yml` folder must be included).
3. Open the repository's **Actions** tab.
4. Select **Build Android APK** and run it with **Run workflow** (or push to `main`).
5. When the run finishes, open the run and download the `cube-master-pro-apk` artifact.
6. Extract the artifact and install the APK on your Android phone. Android may ask you to allow installation from that source.

The APK is intended for testing/sideloading, not Play Store publication.

## Important
- The project source currently describes itself as Phases 1–2. Some requested features are not implemented yet; see the `Chưa làm` section below.
- The APK is built on GitHub's hosted runner because this local environment does not have the Android SDK configured.
- The current source's Node test command does not run directly under plain Node 22 because the tests import TypeScript files without a TypeScript loader. This is not a successful test result; validate the app after building.
