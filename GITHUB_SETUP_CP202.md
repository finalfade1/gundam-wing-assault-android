# GitHub build and release notes

For the current Android release, see the [project page](README.md) and [build guide](docs/BUILD.md). The [original CP202 setup instructions](https://github.com/finalfade1/gundam-wing-assault-android/blob/4cbc532c1a987ba0cc5322e4b14e1828bc938d91/GITHUB_SETUP_CP202.md) describe the initial private import.

## Release scope

The maintainer has confirmed permission to redistribute the material included in CP209. That confirmation does not grant a separate license to reuse third-party assets or imply endorsement. The project is an independent fan port.

## Build and signing

The [Android workflow](.github/workflows/cp202-android-ci.yml) retains the historical CP202 identifier. It runs on pushes to `main`, pull requests targeting `main`, and manual dispatch. It requires the existing signing secret for the signed build. Keep the keystore and credentials out of commits, issue comments and logs.

Use [GitHub Releases](https://github.com/finalfade1/gundam-wing-assault-android/releases/tag/cp209) for the stable APK. The workflow artifact is temporary and contains a debug APK, validation report and SHA-256 checksum. A passing workflow verifies the build and automated tests. Device behavior and native Director fidelity need separate testing.

## Preservation

The original Director files, recovered Lingo, Flash assets, and checkpoint reports remain at their historical paths. The [CP202 research notes](README_CP202.md) document the evidence and open questions at that checkpoint.
