# Wing Assault — CP88 research turn scheduler

1. Unzip the **Offline CP88 Demo** and open `index.html` in a desktop browser that allows local images/scripts. No remote server is needed.
2. Click **Show grid simulation** in the CP86 section if you want the game-grid overlay. Scroll down to **Checkpoint 88 · Bounded turn coordinator**.
3. Enter a documented `startit random(7)` value from 1 to 7 (this is **user-supplied**, not the game's historical random draw); click **Choose original strategy**.
4. Select an original player Gundam and a source-legal destination, click **Dispatch player move**, then **Run until next safety boundary**. This advances CP86 `MOVEIT` ticks and CP87 source-ordered AI decisions, stopping at the next player turn or an unresolved event.
5. An actual encounter requires two units to meet on the same cell. When one occurs, supply both weapons, the Gundam's stance and an **assumed source gTurn**, then commit the formula. The scheduler **pauses** at `go("GridPlay")`.
6. To experimentally test the possible suffix/retreat, explicitly choose an assumed next turn and tick **I understand this executes an unverified continuation hypothesis**, then approve. This is not historical Director execution.
7. Export the source evidence and complete event trace to JSON for comparisons.

Avoid mixing the CP86/87 manual override controls with CP88 automated stepping in the same attempt. Reload the page to reset the full research model. The original DCR remains unchanged.

**Known blockers:** historical Director frame and event scheduling, RNG seed, audio, final pixel-perfect palettes/transparency, Android compilation and hardware testing. The source Android project is importable but not an APK.
