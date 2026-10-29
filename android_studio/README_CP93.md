# Wing Assault Checkpoint 93 — implementation checkpoint

**Contents:** complete preserved Checkpoint 92 source baseline, updated offline browser renderer and Android Studio project, reversible CP93 research journal, fail-closed journal import/rollback, native Android local research journal save slot, tests, sample replay, build diagnostic.

The CP93 journal is limited to 32 states, bound to the existing CP91 research-session schema, and reports every hypothetical original-Director transition explicitly. It is not a reimplementation of Director's full event clock.

For the browser, extract `Gundam_Wing_CP93_Offline_Demo.zip`, open `index.html`, and choose the focused game test. Then use the **Checkpoint 93 · Reversible gameplay research** section to run source-model actions and Undo/Redo or import/export a journal. Using older controls outside the journal intentionally invalidates its history until you select **Rebase to existing state**.

For Android, extract `Gundam_Wing_CP93_Android_Studio_Project.zip`, import the folder into Android Studio with installed Android SDK Platform 35, Java 17, Gradle 8.9 and network access for AGP 8.7.3. See `BUILD93.md` and `build93.py` for build/installer instructions. Version code 93 uses the same application ID and CP91 research-session file name as previous checkpoints. Journal history is a separate app-private slot and is only saved on explicit user request.

**NOT included:** APK (missing build tools), historic Director 7 runtime, certified rendering parity, continuous fully playable game, verified Razr Fold behavior.
