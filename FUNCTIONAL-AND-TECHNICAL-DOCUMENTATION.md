# Deck Backdrop: Functional and Technical Documentation

Development reference for the theme’s screens, behavior, CSS Loader settings, implementation files, and Steam Deck testing.

## Screens

| Screen | Status |
| --- | --- |
| Home | Customized; see `theme.json` for the current theme version. |
| Game details | Initial view customized. |
| Steam menu | Minimal panel, focus, and current-section styling; also covered by the bottom-bar setting. |
| Quick Access | Minimal panel, tab, and control styling; also covered by the bottom-bar setting. Full inventory pending. |
| Library and dialogs | Shared Steam footer covered by the bottom-bar setting. |
| Notifications | Unchanged. |
| Volume indicator | Minimal bar in Big Picture. |

### Home

- **Game covers:** The carousel sits at the bottom. The gap below the focused cover matches the top inset of the header icons: about 9 CSS px to the screen edge with **General: hide bottom bar** on, or to the top of the footer with it off. The focused card shows Steam’s native game title and, when available, the native play time for the last two weeks, centered on the card’s own midpoint. The gap between this group and the artwork follows **General: hide bottom bar** to balance the spacing above the cover and below it to the screen edge. The title is bold, white, and 22 CSS px, with a text shadow and no background. The group can extend beyond the card on both sides, up to 440 CSS px or 60% of the viewport, whichever is smaller. The title wraps to up to two balanced lines, and the play time appears underneath in 12 CSS px uppercase type. This is always enabled; the remaining details below the covers stay hidden. The top and bottom bars are visible by default.
- **Cover spacing:** Covers sit 8 CSS px apart instead of Steam’s 12, or about 9.6 beside the focused wide cover. A focused narrow cover grows 5.3%, so it shifts right by half that growth and the covers after it by all of it, which keeps 8 CSS px on both sides. Like the wide cover’s gap, this applies only while Steam enlarges the cover. Steam’s script hardcodes the cell positions, so the theme lays the cells out in a flex row with a −4 CSS px margin. Steam still scrolls to its own positions: the focused cover drifts 4 CSS px left per position, up to 80 at the end of a 21-item carousel. The row needs every cell mounted, as Steam does today.
- **Library card:** The last card, which opens the library, stretches over the space Steam still reserves for its wider gaps and ends 10 CSS px from the right edge, like the clock. With 21 items it grows from 134 to 229 CSS px with **Top bar: hide search** on, or 215 with it off. Both row insets sit inside the width Steam sets for the row. Steam restores the scroll position from that width, so a longer row would jump on return. The row therefore stays still while focus moves across the last items. Steam does not enlarge this card. Beside a focused cover its left side is trimmed by 7 CSS px, or 24 for the wide one, instead of moving the card. Steam’s left inset, 2.8vw, is hardcoded because the theme moves it. This is always enabled.
- **Wide cover focus:** The wide recent-game card stacks above its neighbors while focused, with or without **Top bar: hide search**. It uses the same 15 CSS px focus depth as Steam’s narrow covers and keeps Steam’s transition. The narrow cards move 24 CSS px right to leave a gap, then return when focus leaves the wide card. The shift follows Steam’s 300 ms focus easing and is immediate with reduced motion. On touch, Steam removes its `Focusable` class and the enlargement while the cover keeps browser focus, so the gap and the wide cover’s 11 CSS px offset also require that class. The title stays visible.
- **Leaving Home:** Steam moves focus to the next screen before Home has faded out, which shrank the focused cover and closed the row’s gap in view. While Steam marks Home as the exiting screen (`BS2rS1FpgMA-`), the theme delays changes to the covers, title, and play time by 1 second, longer than Steam’s 200 ms fade. Only Steam’s own fade and 5% scale of the whole screen remain; the white focus outline still disappears when focus moves. These delayed changes include discrete properties, so the title keeps `-webkit-line-clamp: 2` with or without focus: Chromium 126 aborts when a discrete transition of that property starts from its initial value, `none`.
- **Returning to Home:** Steam restores focus while Home is still invisible. For the 800 ms of its entrance, the theme places the enlarged cover, gap, title, and play time without animation, so only Steam’s fade and scale are visible. A custom property set by an animation on Home limits this to the entrance, because Steam keeps its own entering class for several seconds. Moving between covers during those 800 ms is also immediate.
- **Library background:** Steam gives the library card no background and leaves the last game’s artwork on screen. With **Home: library background** on Covers, the default, `home-library-background.css` fades in a dark wall of blank covers over it in 300 ms while the card is focused. It is an inline SVG pattern, not real artwork: CSS cannot know which games are in the library. Reduced motion removes the fade. Once the wall is opaque, the theme hides the artwork under it, because a strip of it showed past the wall’s right edge while Steam scaled Home. The wall holds while Home fades out and appears at once on return. Original keeps Steam’s behavior.
- **Returning to the library card:** Unlike game covers, this card gets its focus ring from a separate Steam layer. Steam applies the entrance scale to that ring twice, so it started beside the card and slid into place. The theme hides the layer for the same 800 ms and draws a matching outline on the card. If focus returns to an item in the lower panel, any ring from that layer also appears after 800 ms.
- **Running game:** Steam adds a 22 CSS px carousel cell with a vertical divider after the wide cover. The theme always hides the divider and collapses its cell, so the spacing matches Home without a running game.
- **Panel:** Pressing **Down** from the carousel brings Steam’s news, friends, and recommendations panel into view. Pressing **Up** from the top of the panel returns focus to the carousel. Steam handles focus and scrolling: its script scrolls to 40 CSS px above the panel’s box, so the space for the top bar must be a margin. With padding instead, the view stops 40 CSS px short. The scroller’s bottom scroll padding is 0 so moving between covers does not shift the view.
- **Left alignment:** With **Top bar: hide search** on, the leading magnifying glass and the Home carousel use a 10 CSS px left inset, matching the clock’s native right inset. The wide recent-game cover shifts 11 CSS px right on focus to compensate for the enlargement. With **Top bar: hide search** off (the default), the carousel uses Steam’s native left inset.
- **Background:** With **Home: full-screen background** enabled, the selected game’s hero artwork fills Home to the bottom edge behind the covers. `home-fullscreen-background.css` replaces Steam’s two radial masks with one vertical gradient that dims the artwork from 75% opacity at the top to 40% at the bottom. Turning the setting off restores Steam’s fade. The artwork still updates when another cover is selected, and **Home: background position** controls its framing in both modes.

### Shared top bar

- The top-bar controls sit 2 CSS px above their native position. Home’s carousel sits 2 CSS px lower to preserve the vertical balance.

- The shared top bar stays transparent in Steam’s native dark-background state, including when navigating from Home to the bar. Controls keep Steam’s native focus highlight.
- The search field, notification bell, network icon, recent chats, battery indicator, clock, active voice chat indicator, and account avatar can each be hidden wherever Steam shows its shared top bar in Gaming Mode. Recent chats and active voice chat are shown only when Steam makes them available. Except for search, these settings also apply to the separate bar Quick Access shows over a running game. Hiding the bell leaves the Quick Access Notifications tab and notification pop-ups available.
- When **Top bar: hide search** is on, the white magnifying glass stays visible on the left whenever the shared top bar is shown. The glyph shifts 1 CSS px left and 2 CSS px up from its native position to match the clock’s side and top insets. The transparent search field and its white placeholder text appear while the bar has focus. The other header controls keep their positions and Steam keeps its navigation order.

### Game details

- **Initial view:** The hero artwork extends behind the native action row (Play, last session, play time, and game options when available). The row has a full-width black background with adjustable transparency. It sits just above Steam’s footer and moves down when **General: hide bottom bar** is enabled. The buttons have 10 CSS px on every side: above, below (to the screen edge or Steam’s footer), and to the screen’s side edges, in line with the magnifying glass and clock in the top bar, instead of Steam’s 16 px vertically and 2.8% of the viewport width at the sides. The content below the row keeps Steam’s margins.
- **Game logo:** When available, the logo sits above the action row with a 16 px gap. It keeps Steam’s horizontal placement, with its height capped at 120 px or 22% of the viewport, whichever is smaller.
- **Title without a logo:** Steam writes the title as text at the bottom of the artwork, where the action row now sits. The theme places it above the row with the same 16 px gap and aligns it with Play, 10 px from the left edge. Steam does not wrap this text, so very long titles run off the right edge, as they do without this rule. With a logo, Steam keeps the same container without a title. It can still hold the “controller required” or “VR required” notice on the right, which moves above the row as well.
- **Game launch:** On Steam’s native launch screen with a game logo, the top bar, Steam footer, game-details action row (Play and settings), layout illustration, descriptive text, and status are hidden. The logo descends 100 px to the center and fades in over 700 ms, matching the timing of the action row on cancellation. Its space is 24% of the viewport height and its width is capped at 680 px or 85% of the viewport, whichever is smaller. Reduced motion centers it immediately. Steam retains the original screen for games without a logo, generic loading, and the actionable shader-processing screen. The theme does not delay the game.
- **Launch artwork:** The game-details artwork keeps its framing and brightness when the launch screen opens. While the logo-only screen is visible, the native tint behind the action row is removed and a 3 px backdrop blur softens the artwork without leaving a dark line at the viewport edge.
- **Game start:** Steam closes the launch screen the same way when the game starts and when the launch is cancelled. When the game starts, the centered logo and blurred artwork hold still until Steam leaves the screen, and the game-details logo, action row, and top bar stay hidden. The theme tells the cases apart by the main button: on cancellation Steam restores the Play class (`ylRSLFomuFU-`); on start the button becomes Resume without it. If a cancelled launch returns to an action other than Play, the logo holds until Steam removes the launch screen and game details then appear without animation.
- **Cancel launch:** Once Steam restores Play, about 50 ms after closing begins, the centered logo disappears immediately. The game-details logo and action row rise together from 100 px below their usual positions and fade in over 700 ms. With reduced motion, they return without animation.
- **Bar animations:** As the logo-only launch screen opens, the top bar slides up (unless **Details: hide top bar** already hides it) and the game-details logo and Play action row slide down together, keeping their 16 px gap; all fade out over 700 ms. Most of the fade happens early: the exit curve mirrors the centered logo’s, so one fades out exactly as fast as the other fades in. The theme replaces Steam’s own 267 ms exit for the logo. The taller action row travels farther so that both bars clear their screen edges at approximately the same point in the animation, and the logo travels the same distance as the row. On cancellation they return in the opposite directions and fade in over the same duration. Reduced motion keeps the immediate hide and show behavior.
- **Action row background:** The configurable tint moves with the action row. Steam’s stationary panel tint starts below the row, so a second translucent strip does not appear during the return animation.
- **Main button:** Play, Install, Update, Pause, Resume, Stop, Stream, and the other primary actions share one design: transparent with white text and icon at rest, and the configured colors on focus (white and dark by default, like the settings button). Steam renders all of them with the same component, so the selectors target its container instead of each icon. Waiting states such as Stopping, Launching, and queued downloads, which Steam marks as unavailable, use the same design dimmed: transparent with 70% white text, plus a 20% tint of the configured background on focus. The split-menu control and the separate Stop button beside Resume keep Steam’s style. The colored focus and hover shimmer is removed. Color settings do not change Steam’s focus order.
- **Top bar:** With **Details: hide top bar** on, the default, the whole shared top bar is hidden in game details. It slides up and fades out with the previous screen in 200 ms, and slides back in with the next one in 600 ms after Steam’s 200 ms wait, using Steam’s own easing. This covers Home, Library, and the Steam menu, in both directions. Pressing **Up** from the action row brings the bar back in 200 ms while it has focus, because Steam still moves focus there; it hides again when focus leaves. It stays hidden during launch and cancellation, and behind an open Steam menu or Quick Access. The separate bar Quick Access shows over a running game does not change. Reduced motion removes the animation. With the setting off, the bar stays visible and only moves on launch and cancellation.
- **Below the fold:** Steam Cloud status, notices, and the Activity, Your Stuff, Community, and Game Info tabs remain in Steam’s native scroll area. Press **Down** from Play to bring the lower panel into view. Steam chooses whether a notice or a tab gets focus first; while either is focused, CSS scroll snapping keeps the action row out of view. Press **Up** from the first focusable control in the lower panel to return to the actions.
- **Implementation:** The hero is explicitly set to the viewport height so the action row and logo share the same vertical reference. The row overlaps the hero by 68 px (48 px buttons and 10 px above and below) plus 42 px when Steam’s footer is visible. CSS preserves Steam’s focus order and artwork alignment.

### Steam menu

- **Panel:** 70% black instead of Steam’s opaque dark blue. In Big Picture, Steam also dims and blurs the screen behind the menu. With a game running, the area beside the menu keeps the same dimming and blur, and the running-game panel is transparent over it.
- **Running-game panel:** Options (Resume, Controller Settings, and so on) use the same white focus and current-option bar as the menu. The options column loses Steam’s gradient, glow, and border, and the controller layout loses its nearly opaque background; its headings and secondary text are 70% white. The Controller Settings button has a 15% white background at rest and Steam’s white focus. Over the game itself, Steam does not blur the picture, so the theme uses a solid dark background (`#040608`) across the screen, including the top bar, to keep the controller layout readable. The menu and the panel read as the same near-black tone. Game details and other screens keep Steam’s 70% and blur.
- **Top bar:** A single full-height tint covers the menu and the area behind the shared top bar, below its icons. It slides in and out with the menu, using Steam’s 240 px distance, 300 ms duration, and easing. Reduced motion skips the slide. While the menu is open, the bar’s own background is cleared, including Steam’s opaque black over a running game.
- **Focus and current section:** The focused row is white with dark text and icon, like the main button in game details. The current section has bold text and a 3 × 24 CSS px bar on the left, white at rest and dark on focus. Rows no longer grow 10% when focused or current. Rows restricted by parental controls stay dimmed.
- **Implementation:** The menu is a separate view painted above the top bar, so extending it upward would dim the icons, and splitting the tint between both views leaves a seam while they move. Big Picture therefore paints the whole tint in the container that holds the menu, below the bar, and the menu’s own backgrounds are transparent. With a running game the menu view is as wide as the screen and the menu collapses from 240 to 44 px beside the panel, which Big Picture cannot detect. In that layout (`min-width: 400px`) the menu paints its own tint, with a shadow covering the 40 px behind the top bar, and Big Picture only paints the 44 × 40 px corner under the search icon. Steam sets that container to `display: none` while closed, so opening relies on `@starting-style`. Keep that rule and its `@media` at the top level: Chromium 126 ignores at-rules nested inside a pseudo-element. Steam paints focus with an animation, so the stylesheet disables it. Rows use `position: relative` because Steam’s removed transform also anchored the current-section bar. Navigation and focus order are unchanged.

### Quick Access

- **Panel:** The Steam menu’s 70% black over the screen Steam already dims and blurs. Over the game itself, Steam does neither, so the panel is solid near-black (`#010202`), the tone the Steam menu has there. Unlike the Steam menu, it leaves the game beside the panel uncovered, so the effect of brightness or performance changes stays visible.
- **Top bar:** A single full-height tint covers the panel and the area behind the shared top bar, below its icons. It slides in and out with the panel, using Steam’s 348 px distance (854 with friends or chat expanded), 250 ms duration, and easing. Reduced motion skips the slide. While Quick Access is open, the bar’s own background is cleared. Over the game itself, the popup includes its own top bar and moves as one piece.
- **Title:** Scrolled content fades out over 16 px below the title. Over the game itself, Steam’s solid shadow does this instead.
- **Tabs:** The open tab is white with a 3 × 24 CSS px bar on the left; the others are 70% white. The focused tab is white with a dark icon. Steam’s green alert state is unchanged. The lines beside the tabs and at the panel’s edges are hidden.
- **Controls:** Slider fills and enabled switches are white at rest. Focused rows turn white with dark text and controls. Rows that contain their own button or dropdown get a neutral dark gray (`#1a1a1a`) instead of Steam’s blue-gray, because the focused button is already white.
- **Friends:** This tab embeds Steam’s friends list, which has its own blue gradient, blue-gray buttons and icons, colored separators, gray focus, and a title 14 CSS px higher. The theme gives it the shared panel, title position, grays, and white focus. Names keep Steam’s green and blue status colors at rest; focused rows use dark text, and the avatar’s bar keeps the status color. An open chat keeps Steam’s style.
- **Implementation:** `quick-access.css` is injected into `QuickAccess.*` and Big Picture. The popup starts below the top bar, so Big Picture paints the tint in the container that holds it, as in the Steam menu, with `@starting-style` for opening. Steam marks the over-the-game state with `h7ZbQBsAv-E-` in the popup and `nCn4C6x8X-Y-` in the container. Steam’s compositor applies the popup’s alpha twice: 28% white measured 8% on screen once the panel was transparent. The theme therefore uses opaque grays, and replaces Steam’s translucent separators and buttons outside the game unless high contrast is on. Steam’s tabs keep the title outside the scroller, so a fixed mask fades the content. Decky’s title sticks inside the scroller, so its mask follows the scroll with a `view()` timeline inset by the title’s 34 px. Steam paints row and tab focus with an animation, so the stylesheet disables it. The popup may start up to about two frames after the tint when opening.

### Volume indicator

- Pressing **Vol +** or **Vol −** shows only the filled portion of Steam’s volume bar. The track is centered horizontally at the top. The fill grows equally to both sides from the center and shrinks back toward it, with a 150 ms ease-out width transition. Reduced motion disables the width transition. The popup background, shadow, unfilled track, speaker icon, and output-device label are hidden. At zero volume the fill has zero width. Steam retains the indicator’s vertical offset, show/hide timing, and volume handling.

## CSS Loader settings

| Setting | Default | Values and behavior |
| --- | --- | --- |
| **Home: background position** | Center | Center, Left, Right, Top, or Bottom. Controls how the Home background is framed. |
| **Home: full-screen background** | On | On shows the artwork to the bottom edge; Off restores Steam’s fade. |
| **Home: library background** | Covers | Original keeps the last game’s artwork behind the focused library card; Covers shows a dark wall of blank covers. |
| **Details: hide top bar** | On | On hides the whole top bar in game details, with an animation on the way in and out, and shows it while it has focus. Off keeps it visible. |
| **Details: action row transparency** | 80% | 0% (solid black) to 100% (no tint) in 10-point steps. CSS Loader sets `--steam-deck-theme-details-action-opacity` to the corresponding opacity. Only the game-details action background is affected. |
| **Details: button background color** | Custom (`#ffffff`) | Original keeps Steam’s background, green or blue on focus depending on the action. Custom is transparent at rest and uses the picker color on focus. |
| **Details: button text and icon color** | Custom (`#0e141b`) | Original keeps Steam’s colors; Custom uses white at rest and the picker color on focus. |
| **Top bar: hide search** | Off | Off / On. Keeps the left magnifying glass visible, shows the search field only while the shared top bar has focus, and removes the separate blurred tint. |
| **Top bar: hide notification bell** | Off | Off / On. Hides the notification shortcut in the shared top bar. |
| **Top bar: hide network icon** | Off | Off / On. Hides the Internet settings shortcut in the shared top bar. |
| **Top bar: hide recent chats** | Off | Off / On. Hides the recent chats shortcut in the shared top bar when Steam shows it. |
| **Top bar: hide battery indicator** | Off | Off / On. Hides the battery indicator in the shared top bar. |
| **Top bar: hide clock** | Off | Off / On. Hides the clock in the shared top bar. |
| **Top bar: hide active voice chat** | Off | Off / On. Hides the voice chat indicator in the shared top bar when Steam shows it. |
| **Top bar: hide account avatar** | Off | Off / On. Hides the account shortcut in the shared top bar. |
| **Steam menu: style** | Minimal | Original keeps Steam’s menu; Minimal applies the translucent panel, white focus, and current-section bar. Injected into the Steam menu and Big Picture. |
| **Quick Access: style** | Minimal | Original keeps Steam’s panel; Minimal applies the Steam menu’s translucent panel (solid over the game itself), white focus, open-tab bar, and white controls. Injected into Quick Access and Big Picture. |
| **General: hide bottom bar** | Off | Removes Steam’s shared controller and keyboard hint footer from the layout. The stylesheet is injected into Big Picture, the Steam menu, and Quick Access. Inline hints are preserved. On Home and in game details, the carousel or action row moves into the freed space. The Steam side menu, its running-game panel (logo, Resume, and Controller Settings), and the Big Picture container that sizes Quick Access reclaim the 40 px bottom reservation. Quick Access retains Steam’s embedded and keyboard-open layouts. The focused Home cover sits about 9 CSS px from the bottom edge. |
| **General: volume indicator** | Minimal (`#1a9fff`) | Original restores Steam’s popup. Minimal shows just the fill; **Bar color** sets `--steam-deck-theme-volume-color`. |

The exact English labels and values are in [`theme.json`](theme.json). Names start with the area they affect (`Home:`, `Details:`, `Top bar:`, `Steam menu:`, `Quick Access:`, or `General:`), and the manifest keeps each group together because CSS Loader lists settings in that order. CSS Loader stores choices by setting name: after a rename, existing installations and saved profiles need their options reselected.

The manifest uses CSS Loader v8 format and the `System-Wide` catalog target. The target does not determine injection; `inject` and `patches` still define the affected CEF tabs. Theme-owned CSS variables use the `--steam-deck-theme-` prefix; Steam variables keep their native names. The prefix change does not rename saved setting labels, choices, or color picker components.

## Steam Deck verification

- Logo exit on launch: the user reported the lower logo disappearing faster than the bars when a game opens. Steam’s stylesheet fades it in 267 ms, against 700 ms for the bars. After a CSS Loader reload in the 854 × 534 viewport with the footer hidden and **Details: hide top bar** on, a launch simulated in CEF showed the logo and action row with the same opacity in every sample and a constant distance between them, including when Steam’s logo class changed two frames early (tested with temporary CSS). Simulated cancellations, one of them halfway through the exit, returned both together, and a simulated game start kept both hidden. The user then reported the exit lagging behind the centered logo, because both lasted 700 ms but the exit started slowly. With the mirrored curve installed and CSS Loader reloaded, the opacities of the lower and centered logos added up to 1 in every sample. The user confirmed that the exit looks better. The launch checks, which now compare the logo’s animation with the row’s, passed for the logo on that simulated screen, and the installed details runner reported no failures. A real cancellation, reduced motion, a visible footer, a visible top bar, and external display checks remain pending.
- Top bar in game details: after a CSS Loader reload in the 854 × 534 viewport with the footer hidden, frame recordings with simulated keys showed the bar’s opacity matching the outgoing screen on entry and the incoming one on exit. They covered leaving for Home and Library from the Steam menu, and returning from Library with **Back**; Home → details → Home was recorded with the same CSS applied temporarily, and its end states were confirmed after the reload. **Up** showed the bar in about 200 ms and **Down** hid it. A simulated launch and cancellation never showed the bar. Switching the setting to Off through CSS Loader kept the bar visible and restored its launch animation; the saved settings were then restored. With reduced motion emulated, the end states were correct. The installed details runner, which now checks the bar, reported no failures with the setting on and off, nor did the Home runner. The user then confirmed on the Deck entering and leaving with the physical controller, a real launch and cancellation, opening Quick Access in game details and leaving from there, and the same behavior with a game running. Touchscreen and external display checks remain pending.
- Title without a logo: the user reported the title showing behind Play in a game without artwork. After a CSS Loader reload in the 854 × 534 viewport with the footer hidden, CEF measured the title 10 CSS px from the left edge, level with Play, and its container ending at the top of the action row. Setting the footer variable to 42 px moved both up together. A long placeholder title ran off the right edge without touching the buttons. The installed details runner, which now checks this title, reported no failures. In 13 installed games with a logo and artwork, the logo, artwork, action row, and lower panel measured the same with and without the rule. A visible footer, a game with artwork but no logo, the required-controller and VR notices, launching from this screen, and external display checks remain pending.
- Crash when opening Library from the Steam menu: the user reported that the whole Steam interface restarted, only with the theme enabled. Five `steamwebhelper` crashes shared one stack, in Chromium’s style code for a discrete transition. When the menu closes, Steam returns focus to the cover while Home is already leaving, so the title went from no line limit to `-webkit-line-clamp: 2` in a discrete transition. The limit no longer depends on focus. After a CSS Loader reload in the 854 × 534 viewport, menu navigation simulated through CEF opened Library four times, three from the wide cover and one from a narrow one. Focus returned to the cover during the exit each time, without a crash. Store and Settings, selected twice each, did not crash either; that focus return was not seen there. The focused cover and title still hold while a game opens. The installed Home runner, which now checks the limit on every title, reported no failures. The interface reloaded once more afterward without a crash: going back reached a history entry that Steam had kept from before the crashes, and loading it reloads the whole page. Restart Steam after a crash before testing navigation. The user then confirmed on the Deck that it works. Touchscreen, long titles, and external display checks remain pending.
- Details action row insets: after a CSS Loader reload in the 1500 × 844 viewport with the footer hidden, CEF measured Play and the options 10 CSS px from the side edges, down from 42, and 10 CSS px from the row’s top and bottom, down from 16. The row went from 80 to 68 CSS px high, with the same button size, and the logo kept its 16 CSS px gap. Setting the footer variable to 42 px gave a 110 CSS px row with the same margins above the reserved space. The magnifying glass and clock also sit about 10 CSS px from the edges. Simulated focus added no outline, shadow, or scaling that could clip. The installed details runner passed the padding and bottom-edge checks; its only failure was the artwork height, 844.531 against the rounded viewport height of 844, which this change does not affect. Built-in display, visible footer, launch and cancel animations, Install and Resume states, physical controller, and touchscreen checks remain pending.
- Library background edge: the user reported a line on the right edge when returning to Home. A CEF screencast in the 854 × 534 viewport showed a strip about 2 physical px wide of the last game’s artwork beside the wall while Home scaled. After hiding the covered artwork and reloading CSS Loader, the strip was gone in seven recorded returns and one exit, and the installed Home runner reported no failures. Some frames still have one faint tinted pixel at that edge. It also appears with the setting on Original, and replacing the background mask with a gradient did not remove it. The user then approved the result on the Deck. `Page.captureScreenshot` ignores the background mask, so it shows the wall brighter than the screencast does.
- Library background: after a CSS Loader reload in the 854 × 534 viewport, CEF recordings with simulated keys showed the wall fully opaque from the first visible frame to the last when leaving for the library and returning. Moving focus between two covers took a median of 10.8 ms of script, style, and layout work with the stylesheet and 11.0 without it, over 20 moves each. The installed Home runner reported no failures. Switching to Original in CSS Loader, physical controller, touchscreen, reduced motion, and external display checks remain pending.
- Library card ring on return: the user reported the ring appearing outside the card and sliding into place after returning with **B**. In the 854 × 534 viewport, a CEF recording showed it starting 28 CSS px left of the card and taking about 460 ms to settle. After a CSS Loader reload, a recording with simulated keys showed the card’s own outline from the first focused frame and Steam’s ring taking over in place once the scale had ended. Physical controller, touchscreen, returning to the lower panel, and external display checks remain pending.
- Library card: the user reported empty space after the last card, about 100 CSS px in the 854 × 534 viewport. After a CSS Loader reload with **Top bar: hide search** on, simulated keys reached the stretched card and CEF measured 9.6 CSS px to its right, whether it or either of the two covers before it was focused, and 8 CSS px between covers. Temporarily disabling the search stylesheet also gave 9.6. The installed Home runner, which now checks this card and the row length, reported no failures with the wide cover and the last narrow cover focused. Physical controller, touchscreen, short libraries, a running game, and external display checks remain pending.
- Library card position on return: the user reported the card shifting into place on return. An earlier version made the row 20 CSS px longer than Steam expected, so its scroll moved from 2530.7 to 2550.7 when focus returned, at zero opacity with simulated keys. After the fix and a CSS Loader reload, recordings of leaving and returning held 2530.7 throughout; only Steam’s fade and 5% scale remained. The user then approved the result on the Deck. Touchscreen and external display checks remain pending.
- Home navigation cost: the user noticed stutter on **Down** from the carousel. In the 854 × 534 viewport on battery, CEF performance metrics for each `:has()` rule attributed the measurable cost to the one that opened the wide-cover gap; removing any of the others made no measurable difference. It now matches the first cell by position and animates `translate` instead of `left`. In medians of six simulated moves, **Down** fell from 275 to 254 ms of style recalculation and from 14 to 2 ms of layout, with total main-thread time down from 473 to 440 ms. Gaps are unchanged (13.7 CSS px beside the focused wide cover). Most of the remaining cost is Steam’s: an earlier frame check lost about 120 ms per move with the theme disabled, against 167 ms with it. After a CSS Loader reload, the installed Home runner reported no failures. The physical controller, reduced motion, a running game with this change, and external display checks remain pending.
- Home panel scroll: the user reported that **Down** from the carousel stopped partway. CEF measured 494 of 534 CSS px, with or without the running-game divider rules. After changing the panel’s top padding to a margin and reloading CSS Loader, simulated keys reached 534 on every **Down** and 0 on every return to the carousel, from the wide cover and narrow covers, in the 854 × 534 viewport with the footer hidden. The user then confirmed the fix on the Deck. Touchscreen, visible footer, and external display checks remain pending.
- Quick Access style: after a CSS Loader reload in the 1382 × 778 Big Picture viewport without a running game, the installed Quick Access and Home runners reported no failures and the saved settings were unchanged. Composited Deck screenshots of Quick Settings, Performance, and Decky, taken with the same CSS applied temporarily, showed the translucent panel, no seam at the top bar, and scrolled content fading below the title. After the change to opaque grays, controls at rest recovered their contrast. Over eight installed openings, the popup’s movement trailed the tint’s by about 20 ms (median, at most 36, counting Steam’s 30 ms head start); closing stayed within 18 ms. Simulated focus classes gave white rows and buttons and `#1a1a1a` for a row with its own button. The user then approved the colors and style, but reported that hidden top-bar icons, such as the battery and avatar, reappeared. With a real game running, CEF showed that Quick Access has its own bar there, which those settings did not reach. After extending them and reloading CSS Loader, the installed runner reported no failures over that game: solid panel, no tint, and recent chats, battery, and avatar hidden, with network and clock still visible. The user then reported that Friends looked different. After the fix, a composited Deck screenshot with simulated focus showed the shared panel, title position, and white focus on a friend, a group, and a header button. Hiding the other icons in that bar, the other Friends lists, expanded chat, the Notifications tab, keyboard open, visible footer, reduced motion, switching to Original, physical controller, touchscreen, and external display checks remain pending.
- Running-game divider: with a game running, temporary CEF testing in the 854 × 534 viewport reduced the gap after the focused wide cover from 35.7 to 13.7 CSS px. Simulated focus reached the last game cover and returned without clipping. After a CSS Loader reload, CEF confirmed the hidden divider and the 13.7 CSS px gap, and the installed Home runner reported no failures. Physical controller, touchscreen, external display, and starting or closing a game while on Home remain pending.
- Leaving Home: the user reported that the wide cover shrank and the row moved when opening game details. A CEF recording showed focus moving about 90 ms after the exit began, with Home still at full opacity: the wide cover lost its enlargement and jumped 11 CSS px left. After a CSS Loader reload in the 854 × 534 viewport, recordings with a simulated confirm key showed the cover, gap, title, and play time holding until Home was removed, from both the wide cover and a narrow one. The installed Home runner reported no failures after returning. Physical controller, touchscreen taps, reduced motion, and external display checks remain pending.
- Focused narrow cover spacing: the user reported that narrow covers lost their spacing when enlarged. After a CSS Loader reload in the 854 × 534 viewport, CEF measured 8.0 CSS px on both sides of the focused cover at positions 2, 3, and 9, and before the cover at position 20, up from 4.4. The gap beside the focused wide cover stayed near 9.6. The installed Home runner reported no failures with a narrow cover focused. The user then approved the result on the Deck. Touchscreen and external display checks remain pending.
- Returning to Home: the user reported a similar movement on return. CEF showed the enlargement, gap, and title animating for about 300 ms during the fade. After a CSS Loader reload in the 854 × 534 viewport, recordings with simulated keys showed the wide and narrow covers fully placed at zero opacity, and later movement between covers still animated. The installed Home runner reported no failures. The user then approved opening a game and returning on the Deck. Touchscreen, reduced motion, and external display checks remain pending.
- Cover spacing: after a CSS Loader reload in the 854 × 534 viewport, CEF measured 8 CSS px between covers, 9.6 beside the focused wide cover, and 4.4 beside a focused narrow cover, whose outline just fits. Simulated keys reached the last of 21 items and returned with every cell mounted. A simulated divider cell took no space. The installed Home runner reported no failures. Earlier gap measurements below predate this change. Physical controller, touchscreen, a real running game, and external display checks remain pending.
- Wide cover after touch: the user reported a wider gap after moving with the touchscreen. CEF inspection of that state measured 25 CSS px beside the unenlarged cover, which had also stayed 11 CSS px to the right. After a CSS Loader reload in the 854 × 534 viewport with **Top bar: hide search** on, a simulated swipe returned the cover to the 10 CSS px left inset with Steam’s 12 CSS px gap. Simulated keys restored the enlargement and the 13.6 CSS px gap. The installed Home runner reported no failures. The user then confirmed the fix on the Deck. A running game, **Top bar: hide search** off, and external display checks remain pending.
- Wide cover gap: temporary CEF testing with **Top bar: hide search** and **General: hide bottom bar** enabled measured a 10.3 CSS px overlap before moving the narrow cards and a 13.7 CSS px gap after. The user confirmed the issue was resolved with the updated installation. An installed CEF run passed its available Home checks, but the wide cover did not have focus during that run, so the gap was not measured again.
- Wide cover focus: a CSS Loader reload verified the stacking rule but the wide cover still had only 7 CSS px of native focus depth and did not overlap its neighbor. A temporary CEF test with 15 CSS px depth measured about 10 CSS px of overlap, confirmed that the wide cover paints on top, and kept the left and bottom gaps near 10 and 8 CSS px with **Top bar: hide search** and **General: hide bottom bar** enabled. Reload and physical controller checks for the depth change remain pending.
- Home left alignment: temporary CEF testing and verification after reloading CSS Loader measured 10.0 CSS px from the clock text to the right edge, 10.0 CSS px from the left edge to the magnifying glass and the wide cover without focus, and 9.9 CSS px to the cover with simulated focus in the 1231 × 693 viewport. Physical input and other viewport sizes remain pending.
- Magnifying glass alignment: after reloading CSS Loader in the 1231 × 693 viewport, CEF measured 8.0 CSS px above the painted glyph and 7.9 CSS px above the clock’s text box. The two side insets still measure 10.0 CSS px. Physical input and other viewport sizes remain pending.

- Vertical spacing: temporary CEF testing and verification after reloading CSS Loader in the 1231 × 693 viewport measured 9.0 CSS px above the magnifying glass’s SVG and 7.9 CSS px above the clock’s text box. The gap below the focused cover measured 8.1 CSS px with the footer hidden and 9.1 CSS px to the visible footer. Both footer states were verified through CSS Loader, then the original hidden state was restored. The carousel margin is −42 CSS px by default and −84 CSS px with the footer hidden; the corresponding title offsets are 56 and 14 CSS px. Physical input, other viewports, and the game-launch bar animation remain pending.

- Standards review: temporary CEF testing confirmed that all eight header toggles still hide their controls without `!important`, including the search backdrop. The game-details logo retains `!important` on `top` to override Steam’s inline position. The updated Home runner reported no failures; checks blocked by the current UI state and verification after CSS Loader reload remain pending. A stable/beta compatibility matrix has not been verified.
- Temporary CEF testing on Home confirmed that the dark gradient behind the focused top bar is removed. Verification after a CSS Loader reload and with physical input is pending.
- Home title: An earlier CEF test on the built-in display confirmed that exactly one title is visible above the focused card. Grid padding and positioning extend the clipping area above the covers. That test used earlier title offsets of 62 and 20 CSS px; see the vertical spacing check above for the current offsets. Physical navigation, touchscreen, and external display checks are pending.
- CEF confirmed that the title and cover have the same horizontal midpoint on both the wide (430 CSS px) and narrow (134 CSS px) Home cards.
- With the footer hidden, live CEF testing confirmed that native play time appears below the title without clipping and preserves the 18 CSS px gap above the focused wide card. CSS Loader reload and physical input remain pending.
- The metadata group sits 3 CSS px closer to the cover to compensate for the difference between the text box and the visible letters measured in CEF, on both card sizes and with either footer state.
- On focus, the Home title and play time fade in together while rising 10 CSS px over 260 ms. The animation is disabled when reduced motion is requested.
- With **Top bar: hide search** enabled, CEF showed that Steam’s `#header::before` still paints a black tint and backdrop blur separately from the hidden search field. Temporary CEF testing confirmed that the option now removes that layer too. Verification after CSS Loader reload and with physical input is pending.
- CEF testing confirmed that simulated input moves focus from the carousel to the panel and back, the background changes with the selected game, and CSS Loader applies all five positions.
- Home artwork: temporary CEF testing on the built-in display confirmed that the artwork reaches the viewport edge at 534 CSS px, with unchanged framing and card position. The Home regression confirmed the new outer gradient and removal of the inner mask. Toggling the setting after CSS Loader reload, visual checks with different artwork, physical input, and external display checks are pending.
- To test Home with the controller, press **Down** from a cover and **Up** from the first item in the panel. Toggle **General: hide bottom bar** to check the carousel position and confirm that the top bar stays visible.
- Temporary CEF tests confirmed that each top-bar stylesheet matches exactly its intended element, leaves the others unchanged, and works in combination with the other seven. Recent chats and active voice chat were already hidden by Steam during the test.
- After removing the Home scope, a temporary CEF test outside Home confirmed that each of the seven controls present in the shared header matched only its own rule. The recent chats control was absent. The Steam menu and Quick Access inspector targets did not contain a separate instance of the shared header.
- With **Top bar: hide search** enabled on the built-in display, simulated controller input in CEF reproduced invisible focus from both the Home carousel and the game-details action row: **Up** moved Steam's navigation focus to the hidden search input; **Right** moved it to the visible network shortcut. Applying `display: none` directly to the input still let Steam choose it as its preferred entry target. That path does not call the directional scan modified by CSS Loader's Nav Patch. A temporary CEF navigation override reached the network shortcut on the first **Up** and kept focus outside the header when all controls were hidden. A separate CSS-only trial on Home showed just the native search icon while search had controller focus, with the input text hidden and the network shortcut in the same position; the icon disappeared when focus moved away. Both trials were removed after testing. Physical controller verification is pending.
- The previous icon-only cue was verified on Home after a CSS Loader reload. For the full search bar, temporary CEF testing confirmed that clipping the unfocused field lets the browser focus the actual input, while `display: none` left browser focus on the previous control. The bar reappeared at its native width on focus and hid again when moving to Wi-Fi, whose position did not change.
- After deploying the full search bar and refreshing CSS Loader, simulated input on Home confirmed that **Up** shows the bar and focuses the actual input, **Right** hides it and focuses Wi-Fi without shifting it, **Left** restores the bar, and **Down** from search returns focus to the carousel. The top-bar tint stayed hidden. The Home runner reported no failures; physical controller, search activation and text entry, touchscreen, and external display checks are pending.
- After refreshing CSS Loader, CEF confirmed that the focused search background is transparent and the input text and icons are white. **Top bar: hide search** also suppresses the animated trailing magnifying glass while retaining the leading one. Temporary CEF testing confirmed that only the trailing icon is hidden. Physical controller and external display checks are pending.
- Temporary CEF testing confirmed that the search field and leading icon remain visible when the header has focus and the search input does not. The updated rule was confirmed installed after reloading CSS Loader; physical navigation remains pending.
- After reloading CSS Loader, CEF measured the leading magnifying glass 15 CSS px from the left edge of the search field both with and without focus on search, while the top bar had focus.
- After reloading the always-visible icon change, CEF confirmed the same 15 CSS px alignment with focus inside and outside the header, and confirmed that the input is visible only while the header has focus.
- Top-bar settings still need verification after a CSS Loader reload and with physical controller and touchscreen input. Check focus across the remaining buttons, including with all eight hidden; repeat with recent chats and voice chat visible and on an external display.
- The downward touchscreen swipe still needs to be implemented and verified. External display validation is also pending.
- Navigation stutter was also observed on Steam’s unmodified Home screen.
- Home **Down**/**Up** stutter: CEF measurements with simulated keys traced the theme’s share to one launch-screen selector in `game-details.css`. `> ._9EruAXPiYy4- > :not(.b7oLKTf-hV0-)`, nested under the launch screen’s `:has()`, made style recalculation expensive across Big Picture even on Home. The rule now lists the logo’s three siblings by class, taken from Steam’s own markup. If Steam adds another sibling, it will appear on the logo-only launch screen until it is listed. Avoid ending a selector in a bare `:not()` or `*` under `:has()`.
  - After reloading CSS Loader in the 1231 × 693 viewport, frames over 25 ms per move fell from about 6 to 1.5, against 0–0.5 with the theme’s stylesheets disabled. Style recalculation for **Down** fell from about 250 to 116 ms, against 95 ms.
  - An isolated reproduction of the launch markup gave identical computed styles and box sizes before and after the change, excluding animated properties, for six transition states with a logo, without one, and with shader skipping. The installed Home runner reported no failures.
  - The user confirmed with the physical controller that moving between the Home carousel and panel is smooth, and that a real launch and cancellation work correctly. The 854 × 534 viewport remains pending. These installed measurements used version `0.0.2`, including the wide-cover focus changes.
- Wide cover focus: with version `0.0.2` installed and **Top bar: hide search** on, CEF measured the focused cover 9.7 CSS px from the left edge (10.0 without focus) and 13.6 CSS px from the next cover in the 1231 × 693 viewport. Simulated **Right**/**Left** moved the neighboring covers and restored them. Physical input, reduced motion, **Top bar: hide search** off, and other viewports remain pending.
- Game details: CEF on the Deck’s built-in display (854 × 534 CSS px) confirmed that the action buttons fit above the footer, Steam Cloud starts below the initial viewport, and simulated **Down**/**Up** moves between Play and Activity. Physical controller, touchscreen, external display, long titles, and games without hero artwork still need verification.
- CEF confirmed both states of **General: hide bottom bar** in game details: enabling it hides the footer and lowers the action row by 42 px while keeping the rest of the content below the initial viewport. Verification after a CSS Loader refresh is pending.
- A temporary CEF test on the Deck confirmed that the shared footer in Library changes from visible to hidden and back when the stylesheet is added and removed. Verification after a CSS Loader refresh is pending, including Store, Downloads, Settings, dialogs, the Steam menu, and Quick Access. Physical controller, touchscreen, and external display checks are also pending.
- A temporary CEF test confirmed that the revised rule removes the 42 px shared footer from the layout in Big Picture and that the Steam side menu grows from 454 to 494 CSS px in its 534 px viewport. The user confirmed the Steam side menu works. Before the Quick Access sizing fix, CEF confirmed the footer was hidden and focus reached the last sidebar tab, but the popup retained its 454 px viewport. Inspection of Steam’s original interface identified the Big Picture container that sizes the popup. A temporary CEF test confirmed that setting the container’s bottom offset to zero grows it from 454 to 494 CSS px and aligns it with the bottom of the screen. Verification after a CSS Loader reload, with the controller, keyboard open, in-game, and on an external display is pending.
- A CEF screenshot confirmed that the game artwork remains visible through the full-width translucent action row with Steam’s footer hidden.
- With a game running, temporary CEF testing confirmed that the running-game panel and its scroll area now reach the bottom of the built-in display (y=534 CSS px, up from y=494). The left Steam menu still reaches the same edge. With the stylesheet disabled, both panels end at y=494 as in Steam’s native layout. The running-game panel keeps its native vertical scrolling. Verification after a CSS Loader reload, with the physical controller and touchscreen, and on an external display is pending.
- With **General: hide bottom bar** enabled, the in-game controller layout preview flexes to fill the available height with 8 CSS px of space below the **Controller Settings** button when the content fits. On shorter views, it scrolls vertically to keep the button reachable. Temporary CEF testing confirmed the 8 px gap on the built-in display and that the button can be scrolled fully into view when the preview area is shortened. Verification after a CSS Loader reload, with physical inputs and on an external display, is pending.
- **General: hide bottom bar** also removes the separate 40 px bottom padding inside the Quick Access popup so the tabs and content flex into the reclaimed space. In a temporary CEF test on the built-in display, the tab rail and content pane both moved from y=494 to y=534, retaining their native scrolling behavior. Verification after a CSS Loader reload, with physical inputs, with the keyboard open, and on an external display is pending.
- With **General: hide bottom bar** enabled, the final native Quick Access section drops its 24 px trailing margin while retaining spacing between sections. In CEF, scrolling to the end of Performance left only the last row’s native 10 px padding below Reset to Default. Verification after a CSS Loader reload, with the controller and touchscreen, and in other tabs is pending.
- CEF confirmed the computed background for all eleven transparency values and the 80% default. The slider itself still needs verification in CSS Loader after a refresh.
- With the footer hidden, simulated navigation in CEF confirmed that **Down** from Play reveals the full lower view when the Deck Verified notice takes focus, then continues to Activity. **Up** from the notice returns to Play at the top.
- CEF confirmed the 16 px gap between the logo container and action row in both states of **General: hide bottom bar**, with the action row moving by 42 px. Other logo alignments and external displays remain unverified.
- A simulated native launch screen in CEF verified that the logo is centered, the controller layout, status, and both bars are hidden, and the original presentation remains when the logo is missing or shader skipping is available. End-to-end verification after refreshing CSS Loader is pending.
- Before-and-after CEF screenshots of a simulated launch on the built-in display confirmed that the dark line at the top disappears with the backdrop blur. A real launch after CSS Loader reload and external display verification are pending.
- A real launch captured in CEF revealed a separate 1 CSS px native divider at the top of the logo-only screen. The theme hides the divider in that state and preserves it when Steam offers to skip shader processing. A real launch after CSS Loader reload is pending.
- Game start: the user reported that the logo jumped and rose from below just before a game started. A real launch and cancellation recorded in CEF showed the same closing classes in both cases. Play returned 49 ms after closing began on cancellation; on start, Resume appeared after 79 ms and Steam left the screen after 416 ms. After a CSS Loader reload in the 854 × 534 viewport with the footer hidden, a second recording confirmed that the centered logo holds until Steam leaves the screen, with the game-details logo and action row hidden, and that the cancellation animation runs in full. The user confirmed both cases on the Deck. Reduced motion, a visible footer, external display, slow-starting games, games without a logo, shader skipping, streaming, and cancelling to an action other than Play remain pending.
- Main button: the two button settings (now under **Details:**) replace the four separate Play and Install settings; colors saved under the old names are not carried over. After a CSS Loader reload, CEF confirmed both stylesheets and their default colors were injected and the other settings kept their values. A CEF fixture using Steam’s button markup confirmed the same rest and focus colors for the Play, in-game Resume, download, and pause icon variants, with the split-menu control unchanged. The user then reported that Stopping kept Steam’s gray style; the waiting-state rules were added and confirmed in the CEF fixture after another reload, and the user approved the result. Real Install, Update, Pause, and Stream states, color changes in the picker, physical controller, touchscreen, and external display checks are pending.
- Steam menu: after a CSS Loader reload in the 1231 × 693 Big Picture viewport, opening the menu through CEF confirmed the 70% panel, white focus with dark text, no row scaling, and a 24 CSS px current-section bar. CEF screenshots covered the current section with focus and another row with focus. The user then reported a mismatch with the top bar. Composited Deck screenshots on Home confirmed that the tint now continues behind the bar with its icons at full brightness, also with Steam’s running-game bar class simulated; closing the menu restored the bar’s background. After the user reported that the bar darkened abruptly, frame sampling in CEF confirmed that the tint and the menu move together when opening and closing, usually within 2 CSS px, and that the running-game portion fades with its class simulated. The user still noticed the difference, so the whole tint moved to Big Picture as one surface; rows can still trail it by a frame. The user confirmed that it now moves together. With a real game running, the user found the area beside the menu darker than without one: the theme added its own 70% tint there. After removing it, composited screenshots of the same game details matched at the sampled points with and without the game running. The running-game panel was then checked over a real game by compositing captures of the game, Big Picture, and the menu, with focus on the menu, an option, and the Controller Settings button (its focus class was simulated). The tint follows the collapsed menu. The user approved the final in-game look on screen. Notes, achievements, and guides remain pending. The bar over the running game itself, parental restrictions, switching to Original, physical controller, touchscreen, and external display checks are pending. In this scene the runner reports `footer/state` as failed because the menu target has no shared footer element; that check predates the style.
- Setting groups: after migrating the saved names in the test installation and reloading CSS Loader, its settings list returned the 15 renamed settings in manifest order with the previous values. The user confirmed the list looks right in CSS Loader.
- Verification of the English settings after deployment and CSS Loader reload, including saved selections and physical input, is pending.
- Volume indicator: temporary CEF CSS confirmed the transparent background and track, hidden icon, and blue or white fill. After CSS Loader reload, CEF confirmed the saved white fill and a color change through CSS Loader, then restored white. Simulated volume keys showed the indicator at 95% and 100% and confirmed that it hides again. Physical buttons, picker interaction in the UI, in-game, and external display checks are pending.
- Volume alignment: temporary CEF CSS and a CSS Loader reload both confirmed that the track midpoint matches the built-in viewport midpoint.
- Center-out volume fill: temporary CEF CSS confirmed equal left and right gaps and proportional widths at 0%, 25%, 50%, and 100%. After CSS Loader reload, CEF confirmed the centered fill, 150 ms transition, and saved white color. Physical button and reduced-motion checks are pending.

## Theme files

- [`home.css`](home.css): Home carousel, panel, and background; shared top-bar focus styling.
- [`game-details.css`](game-details.css): Game details hero height and spacing below the action row.
- [`hide-details-top-bar.css`](hide-details-top-bar.css): Optional hiding of the shared top bar in game details. It applies while a game details screen is mounted and not exiting (`BS2rS1FpgMA-`), so one CSS transition covers both directions. It uses opacity and `translate` because `display: none` leaves Steam’s focus on an invisible control, and disables the bar’s launch animations. The Steam menu and Quick Access styles only clear the bar’s transition delay while open; `transition: none` there would make the bar jump when leaving game details from the menu.
- `main-button-*.css`: Optional background and text/icon overrides for the primary game-details button in every state, including dimmed waiting states.
- [`volume-indicator.css`](volume-indicator.css): Big Picture-only popup styling; sets Steam’s native slider fill color and preserves its width calculation.
- [`steam-menu.css`](steam-menu.css): Optional Steam menu styling. `MainMenu.*` receives the row styles; Big Picture receives the panel tint.
- [`quick-access.css`](quick-access.css): Optional Quick Access styling. `QuickAccess.*` receives the control styles; Big Picture receives the panel tint.
- [`hide-footer.css`](hide-footer.css): Removes Steam’s shared footer, gives its reserved space back to the Steam side menu, the running-game panel, and Quick Access, and repositions the Home carousel and game-details action row. The running-game panel uses a local `--gamepadui-current-footer-height` override for its native height and bottom-margin calculations.
- [`home-library-background.css`](home-library-background.css): Optional Home background while the library card is focused.
- `hide-home-*.css`: One stylesheet per top-bar checkbox. Most hide a direct child of the shared Big Picture header, and of the bar inside Quick Access over a running game, with `display: none`; these are injected into `QuickAccess.*` too. The search stylesheet hides the unfocused input with opacity, keeping it focusable and the left icon visible. Steam’s `.gpfocuswithin` class and CSS `:focus-within` on the header each reveal the input.
- [`theme.json`](theme.json): Theme version, stylesheets, and CSS Loader settings.

## Regression runner

Run from the PC with the Deck in Gaming Mode and remote CEF debugging enabled.
The [regression matrix](tests/regression-matrix.json) defines the scenes, CSS Loader
profiles, operator instructions, and manual checks.

### SteamOS update workflow

1. **Before updating:** keep the same checkout and runner for both sides of the
   comparison. Pick repeatable input states: an installed title, an installable
   title, long or missing artwork, a real launch with and without a logo, and a
   launch that offers shader skipping. Keep any record of those selections out of
   the repository. Record the displayed SteamOS and Steam Client builds and
   channels, and the Decky and CSS Loader versions.
2. **Capture a baseline:** use `--suite smoke` for the controller route and critical
   installed checks, or `--suite full` for the full matrix. The full suite includes
   a native Steam profile with this theme disabled, then the default, Original
   Details button/volume, and custom profiles. For each profile use CSS Loader and reload
   before measuring. Answer the manual checks based on physical controller, touch,
   volume buttons, real launches and observed persistence. The runner does not
   navigate or change saved settings.
3. **After updating:** repeat the same suite with the same theme source, input
   states, and display. Run separately with `--display built-in` and
   `--display external` for a full compatibility sweep. The guided suite asks which
   display is active; a focused run only labels the report. Compare CSS viewports
   and device pixel ratios to verify comparable layouts. The runner records Steam's
   CEF version and the local theme's version and source fingerprint; installed
   checks inspect the styles and behavior in the live CEF target.
4. **Compare the JSON reports.** A new failure in an installed check calls for
   rechecking the same scene with the theme disabled and inspecting Steam's native
   state. If native Steam behaves as expected, verify CSS Loader applied the
   selected profile and then inspect the theme selectors and computed styles.

Example baseline and comparison (use the actual version/build strings):

```sh
python3 tests/deck-regression.py --cef 'http://<deck-ip>:8081' --suite full --display built-in \
  --steamos '<build and channel>' --steam '<build and channel>' \
  --decky '<version>' --css-loader '<version>' \
  --output /tmp/opencode/deck-before.md --json-output /tmp/opencode/deck-before.json

# After updating, repeat with the new versions and deck-after output paths.
python3 tests/deck-regression.py \
  --compare /tmp/opencode/deck-before.json /tmp/opencode/deck-after.json
```

In the guided suite, **Enter** takes the measurement or arms a transient check;
**s** explicitly blocks a case you cannot prepare; **q** stops and leaves
unvisited cases pending. When armed for launch or volume, trigger the event on the
Deck within the displayed wait window. JSON is saved after each step when
`--json-output` is supplied. The Markdown comparison shows changed results,
evidence, versions, and viewport dimensions. It requires the same suite or focused
case, display label, theme source and runner; an incomplete baseline cannot
produce a passing comparison.

### Focused checks

```sh
python3 tests/deck-regression.py --check-manifest
python3 tests/deck-regression.py --cef 'http://<deck-ip>:8081' --scene home --mode installed \
  --output /tmp/opencode/deck-regression-home.md
python3 tests/deck-regression.py --cef 'http://<deck-ip>:8081' --scene details-install --profile custom --mode installed
python3 tests/deck-regression.py --cef 'http://<deck-ip>:8081' --scene volume --wait 20 --mode both
```

Replace `<deck-ip>` with your Deck’s address for live runs. Focused runs default to `--profile current`
and `--mode both`. For the installed settings contract, choose `defaults`,
`original` or `custom` and prepare that profile first. `--profile native` checks
the native baseline with the theme disabled. The `details` and `launch` aliases
detect the current variant; use explicit variants when verifying coverage. The
five shared footer scenes are selected by the operator. Quick Access checks
measure both its own target and its container in Big Picture, including the tint. Footer checks
apply only over a running game, when the popup includes its own footer.

- **Installed** measures the live page. **Temporary** applies local CSS in a
  separate layer and restores it before reporting. Start with the controls and
  footer visible to test hide transitions. Temporary results do not verify
  settings in CSS Loader. **Manual** records input, visual checks, and settings
  changes that require an operator.
- The Home scene measures the spacing between covers and around the focused one. Run it after
  touch input as well: it then expects the wide cover back in place without the enlargement.
- The launch scenes with a logo also follow the closing launch screen, for up to 8 seconds, and
  check that the centered logo holds while game details stay hidden. Let the game start: a
  cancelled launch blocks `launch-logo`. Opening a game from Home and returning is a manual
  check, because the runner does not navigate.
- `FAIL` means an expected result differed; `BLOCKED` means the required target,
  state, or prerequisite was unavailable; `PENDING` means a case was not run;
  `N/A` is used for optional subchecks when Steam omits a conditional element.
- Exit `1` means at least one failure; `2` means incomplete without failures;
  `0` means the required checks for that run passed. Manual checks are required
  for suite approval. A focused `0` only covers that focused run.
- Generate reports outside the theme directory. Reviewed text-only baselines may
  be copied into `tests/baselines/` for comparison. Keep screenshots, artwork,
  game titles, game identifiers and account data out of the archive.

Validation of the spacing and launch checks on the built-in display (854 × 534 CSS px), with
theme `0.0.6` installed: Home passed with the wide cover focused, with a narrow cover focused, and
after a simulated swipe. A real launch passed and a real cancellation was reported as blocked.
Temporary CSS that undid each fix made the matching check fail. The new manual checks, **Top bar:
hide search** off, reduced motion, and external displays remain pending.

Before the rename to Deck Backdrop, the corrected runner reported 55 passing checks on the
installed Home scene in a 1231 × 693 CSS px CEF viewport. It detected the
enabled **Top bar: hide search** stylesheet and confirmed the hidden field stays
focusable, the leading icon stays visible, and the backdrop is removed.
This run used the existing CSS Loader settings without a fresh reload.
Physical input, a new installed run for Deck Backdrop `0.0.1`, and the full suite remain pending.

Runner validation on the integrated display (854 × 534 CSS px): the offline
manifest checks and installed Home measurements passed. The Home diagnostics also
measured the five background positions, the full-screen mask, and the matching
header and footer rules; already-hidden controls blocked seven transition checks.
Closed Quick Access and game details were correctly rejected as unavailable
scenes. Separate Play and Install fixtures in CEF verified color, icon and all
eleven transparency assertions and cleaned up the temporary styles. A CEF
reveal of the existing volume popup verified the saved fill color and temporary
samples at 0%, 25%, 50%, and 100%; the output-device label was absent. Full runs
after applying the named profiles in CSS Loader, real launches, physical volume
buttons, external display and physical input remain pending.

## README demo

The README shows `docs/demo.webp` (animation) and one still per screen. They are recordings of the
real theme on a Deck, with fictional games swapped in through CEF. Record them again when a change
is visible in them, and add a still when a new screen is finished. The capture scripts are not kept in
the repository; the method is below.

### Artwork

Never record real artwork, even briefly: a published frame stays in the Git history. Use original
images without text, logos, or recognizable characters, and check that the image generator’s terms
allow publishing them. Keep the source images outside the repository.

| Image | Count | Size | Notes |
| --- | --- | --- | --- |
| Wide cover | Game 1 | 860 × 402 | Subject on the left, title on the right. |
| Narrow cover | Games 2–7 | 600 × 900 | Keep a calm area for the title. |
| Background | Games 1–4 | 1920 × 1080 | Subject in the upper right; the covers and actions hide the bottom. |
| Logo | Each game whose details are opened | About 900 × 280 | Transparent PNG with the title. |

Add the titles afterward instead of generating them as part of the image. Current titles: The Keeper
Above the Clouds, Cinder and Satchel, Sprocket in the Ferns, Amethyst Perigee, The Ochre Regatta,
Marzipan Grand Loop, and The Icebound Stacks. Before adding one, search for existing games with that name.

### Preparation

1. Install the version to show, reload CSS Loader, and unlock the Deck on Home with no game running
   and CEF debugging enabled. Do not touch it while recording.
2. Load each image separately in the Big Picture target as a `Blob` and use its object URL. In one
   attempt, putting every image in one stylesheet as data URLs was followed by a Steam UI restart.
3. Inject a stylesheet that blanks every image except `steaminputglyphs` with `content: url(…) !important`,
   then give each marked image its replacement. Anything not recognized stays blank instead of
   showing real artwork. Hide avatars as well.
4. Mark images and replace text from a `MutationObserver`, because Steam renders them again as focus moves:
   - Covers: use the cell’s `aria-posinset`. Repeat the narrow covers from the eighth cell on.
   - Backgrounds and logos: match the app ID in the image URL to the cell’s `data-id`.
   - Text: replace titles, hidden accessible labels, play time, last session, and the main button in
     English, hide the “recently added” label, give games that are not installed the play time icon,
     and set the clock to 12:00 so the loop does not jump. Write only when the value differs, or the
     observer triggers itself forever.
   - Labels: hide “recently added” (`.lQZUTlSqfik-`) and the small title in game details (`.nottVSCFmRA-`).
5. The menus are separate targets. Translate their labels there and hide the paired Bluetooth devices.
   Do not open the notifications or friends tabs of Quick Access.
6. Run this from Home: the game IDs come from the carousel. The game whose details are opened must be installed.

### Recording

- Record the composited screen on the Deck over SSH. CEF captures one target at a time, so they cannot
  include the menus. This gives 1280 × 800 at the display’s frame rate, about 15 MB per second:

  ```sh
  XDG_RUNTIME_DIR=/run/user/1000 timeout -s INT 32 gst-launch-1.0 -e \
    pipewiresrc target-object=gamescope do-timestamp=true \
    ! queue max-size-buffers=0 max-size-bytes=0 max-size-time=0 \
    ! videoconvert ! jpegenc quality=95 ! matroskamux ! filesink location=/tmp/demo.mkv
  ```

- Move with `Input.dispatchKeyEvent`, sent to the target that has the focus: arrow keys, **Enter** to open
  details, and **Escape** to go back. Send the key release without waiting for a reply, or network delay
  repeats the key. Never press **Enter** in game details, because it launches the game, or in Quick Access,
  because it changes settings. Visit each cover once beforehand so its artwork is already decoded.
- The route is covers 1 → 4, the Steam menu, the fourth game’s details, the volume bar, back to Home, Quick
  Access, and back to cover 1, so the loop closes. Pause after opening details and after going back, so the
  top bar can be seen leaving and returning.
- **Loop:** Steam zooms each background slowly for 25 seconds and keeps the zoom going while the image stays
  mounted. Start recording on cover 3, move to cover 1, and cut both ends at the same delay after reaching it.
- **Menus:** open them from the `SharedJSContext` target with `OpenSideMenu(1)` for the Steam menu or
  `OpenQuickAccessMenu(4)` for Quick Settings, and close them with `CloseSideMenus()`, on
  `SteamUIStore.WindowStore.GamepadUIMainWindowInstance.MenuStore`. Quick Access remembers its focus, so
  place it on the first slider before recording.
- **Volume bar:** simulated volume keys do not reach Steam through CEF. Change the real volume over SSH
  in 5% steps about 160 ms apart; Steam shows the bar for each change and hides it about a second after
  the last one. Note the volume first and restore it afterward.

  ```sh
  XDG_RUNTIME_DIR=/run/user/1000 wpctl set-volume @DEFAULT_AUDIO_SINK@ 0.35
  ```

- **Animation:** extract 25 frames per second at 960 × 600 with the Deck’s `ffmpeg`. The recording uses
  limited-range color marked as full, so expand it (luma 16–235, chroma 16–240) or white looks gray. Use
  `lutyuv` for this, because `scale=in_range=tv` has no effect on these JPEG frames. Merge
  nearly identical frames and encode an animated WebP with Pillow at quality 50, about 4 MB for 23 seconds.
- **Stills:** capture the composited screen over SSH and save it at 1280 × 800:

  ```sh
  XDG_RUNTIME_DIR=/run/user/1000 GAMESCOPE_WAYLAND_DISPLAY=gamescope-0 \
    gamescopectl screenshot /tmp/demo.png
  ```

  The file is written after the command returns; wait until it is complete. Copy it and delete it from the Deck.

These class names, URLs, and internal Steam functions can change with a client update. Check them first.

### Before publishing

1. Review every frame of the animation in a contact sheet, and each still at full size. Look for real
   artwork, titles, account data, friends, and device names.
2. Save the stills as WebP, quality 90, in `docs/`. Update the README images, alternative text, and the
   note about fictional games, AI-generated artwork, and hidden interface elements.
3. Restore Steam by running `SteamClient.Browser.RestartJSContext()` in `SharedJSContext`. This restarts
   the interface and asks for the PIN if one is set. Confirm that nothing injected remains, then
   delete the temporary captures.
4. Leave `docs/` out of the release archive: `git archive … -- . ':(exclude)docs'`.
