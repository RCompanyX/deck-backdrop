# Deck Backdrop

## Theme and documentation

- CSS Loader consumes `theme.json` and the root CSS directly; there is no build step. Treat the manifest as the source of truth for setting labels, defaults, and injection targets. `home.css` and `game-details.css` are always injected into `bigpicture`; optional styles are wired through `patches`.
- Despite their names, `hide-home-*.css` target the shared Big Picture header. `hide-footer.css` also injects into `MainMenu.*` and `QuickAccess.*`; the Quick Access container is sized in Big Picture.
- Read [`FUNCTIONAL-AND-TECHNICAL-DOCUMENTATION.md`](FUNCTIONAL-AND-TECHNICAL-DOCUMENTATION.md) before editing the theme. Update it in the same change for screen, feature, or setting changes: record values, defaults, implementation details, and what passed or remains pending in CEF, after CSS Loader reload, and with physical input.

## Authorship and privacy

- Use [official DeckThemes documentation](https://docs.deckthemes.com/) for the theme format and inspect native Steam in CEF for selectors and states. Do not copy or adapt code, selectors, manifests, or assets from published or installed themes.
- Keep credentials, SSH keys, account data, game titles, and game-specific identifiers out of the repository, including docs and test notes. Use placeholders for device addresses in documentation.

## Inventory and design

- Before redesigning, inventory native states, CSS limits, settings, and controller checks; start with Home, game details, Steam menu, and Quick Access before Library and shared UI. Reuse visual patterns across screens and group settings by purpose. Keep controller focus visually distinct from selection and preserve Steam’s native navigation.

## Workflow and validation

- For CEF testing, keep the Deck in Gaming Mode and enable Decky’s **Allow Remote CEF Debugging**. On the PC, open `http://<deck-ip>:8081/` in Firefox and select the Steam Big Picture target (the title depends on Steam’s language). `MainMenu` and `QuickAccess` are separate targets; inspection and screenshots cover only the selected target. If Firefox fails, use the [Chromium remote inspection procedure](https://docs.deckthemes.com/CSSLoader/Cef_Debugger/).
- Try temporary CSS in CEF first. After each theme change, copy the updated theme files over SSH to this theme’s test install only (`tests/` is the PC-side runner). Reload CSS Loader and verify the installed theme and affected settings.
- Focused regression from the PC with the scenario open: `python3 tests/deck-regression.py --cef 'http://<deck-ip>:8081' --scene home --mode installed --output /tmp/opencode/deck-regression-home.md`. Use `--display external` when testing on the external display. For updates, run the documented `--suite smoke` or `--suite full` before and after the update, generate reports outside the repository, and use `--compare`. Reviewed text-only baselines may be archived in `tests/baselines/`; keep screenshots, artwork, game titles, and game identifiers out of that directory. Temporary checks do not verify installed settings. Exit `2` means incomplete; focused results do not clear a suite's manual checklist.
- Compare against native Steam with the physical controller: Home → game details → Quick Access → back, plus Steam menu. Check focus, clipping, and artwork cropping on both the built-in and external displays; include long titles and missing artwork. Check affected touchscreen interactions separately and test blur or animation performance before enabling effects by default.
- Push with a larger buffer: `git -c http.postBuffer=52428800 push …`. The images in `docs/` make a plain HTTPS push fail with HTTP 400.
