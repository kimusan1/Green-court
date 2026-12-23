# GREEN COURT — Codex repository instructions

Read [CODEX_HANDOFF.md](CODEX_HANDOFF.md) and [README.md](README.md) before modifying this game. The checked-out source and tests are authoritative if the dated handoff differs from later changes.

- Preserve the original 16-bit cat dodgeball identity: a single joined court, six selectable cat teams, always five infield cats (two in the tutorial) and three opposing perimeter cats, automatic control transfer when a friendly cat receives the ball, and movement while carrying/charging.
- All visible game UX/UI must be drawn by Canvas 2D, not DOM/HTML controls. Keep HTML/CSS limited to bootstrapping a single game canvas. The one exception is the invisible text field that `askName` in `ui.js` creates while a name is typed, so phones can open their keyboard; its text is still drawn on Canvas. Diagnostic test pages are exempt.
- Keep the playable web build compatible with GitHub Pages and iPhone/mobile landscape (including portrait orientation lock), keyboard/mouse and touch. Preserve the interactive tutorial; don't put permanent key/control instructions over the court.
- Story mode (`story.js`, `story-ui.js`) uses its own club at `TEAM[6]`; only the first `LEAGUE` teams are selectable or random rivals. Keep its script and characters original.
- Use original artwork/audio/levels. No copying specific existing games or assets.
- After gameplay or UI changes, run `node tests/game.test.cjs`, `node tests/ui.test.cjs` and `node tests/story.test.cjs`, rebuild with `node scripts/build-dist.cjs`, and inspect the desktop/mobile render of the actual build. Fix regressions before delivery.
- Follow the user's current task scope, preserve unrelated changes, and clearly report tests and remaining device limitations. After each requested code change passes QA, commit and push to `main` and verify GitHub Pages deployment unless the user explicitly asks to hold publication. Do not treat a successful commit alone as proof of deployment.
- Do not change gameplay simply because this handoff exists. For a handoff-only task, read, inspect and report understanding; wait for a concrete requested development task.
