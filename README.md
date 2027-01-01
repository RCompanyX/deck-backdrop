# Deck Backdrop

Deck Backdrop is my personal take on the Steam Deck interface. I made it around my own tastes and how I’d like the Deck to look and feel. It’s entirely subjective: I like giving game artwork more room, putting the covers and main actions near the bottom, and keeping the extra controls out of the way when I don’t need them.

This is an unofficial theme for Steam Deck, not affiliated with or endorsed by Valve.

![Moving between covers on Home, opening the Steam menu, a game's details, the volume bar, and Quick Access, and going back](docs/demo.webp)

| Home | Game details |
| --- | --- |
| ![Home with the covers at the bottom and the selected game's artwork behind them](docs/home.webp) | ![Game details with full-screen artwork and the action row at the bottom](docs/game-details.webp) |

| Steam menu | Quick Access |
| --- | --- |
| ![Steam menu with a translucent dark panel and the focused item in white](docs/steam-menu.webp) | ![Quick Access with the same translucent panel and the focused slider in white](docs/quick-access.webp) |

Recorded on a Steam Deck with some top bar elements, the footer, and the paired Bluetooth devices hidden. The games are fictional: their artwork is AI-generated, and the titles and play times are placeholders.

## Features

- A customized Home screen and game details view.
- Options to hide elements in the top bar and footer, and the whole top bar in game details.
- Settings for background position, action row transparency, and main button colors.
- CSS Loader support.

Available settings and their defaults are defined in [`theme.json`](theme.json). For implementation details and the status of verification checks, see the [functional and technical documentation](FUNCTIONAL-AND-TECHNICAL-DOCUMENTATION.md).

## Installation

With CSS Loader installed, copy `theme.json` and all root `.css` files into `/home/deck/homebrew/themes/deck-backdrop/` on the Deck. In Gaming Mode, open CSS Loader from Quick Access, scroll to the bottom of the theme list, and select **Refresh**. Enable `deck-backdrop` and configure its settings there. Refresh again after updating the files. See the [CSS Loader guide](https://docs.deckthemes.com/CSSLoader/theming_step_by_step/#reloading-theme).

## Development

I’ve used an AI assistant to help build the theme. The design choices are mine, and I use Steam Deck testing to see how they hold up in practice.

The theme uses `theme.json` and the CSS files directly, with no build step. Read `AGENTS.md` and the functional and technical documentation before making changes.
