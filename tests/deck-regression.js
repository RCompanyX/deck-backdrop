async (scene, manifest, css, profile, mode, wait, variant) => {
    const rows = [];
    const viewport = [innerWidth, innerHeight, devicePixelRatio];
    const find = (selector, root = document) => root.querySelector(selector);
    const style = (element, property, pseudo) => getComputedStyle(element, pseudo).getPropertyValue(property).trim();
    const rect = element => element.getBoundingClientRect();
    const rounded = number => Math.round(number * 10) / 10;
    const midpoint = box => box.left + box.width / 2;
    const visible = element => {
        if (!element || style(element, "visibility") !== "visible") return false;
        const box = rect(element);
        return box.width > 0 && box.height > 0 && box.right > 0 && box.bottom > 0
            && box.left < innerWidth && box.top < innerHeight;
    };
    const installed = mode !== "temporary";
    const diagnose = mode === "temporary" || mode === "both";
    const native = mode === "native";
    const observationLayer = native ? "native" : installed ? "installed" : "temporary";
    let layer = observationLayer;
    const report = (status, id, evidence) => rows.push([status, id, layer, evidence]);
    const check = (id, actual, expected, tolerance = 0) => {
        const matches = tolerance ? Math.abs(actual - expected) <= tolerance : actual === expected;
        report(matches ? "PASS" : "FAIL", id, `Expected ${expected}${tolerance ? ` ± ${tolerance}` : ""}; observed ${actual}.`);
    };
    const observe = (id, evidence) => report("PASS", id, evidence);
    const requireElement = (id, element, state = false) => {
        if (element) return true;
        report(state ? "BLOCKED" : "FAIL", id, state ? "Expected screen or state unavailable." : "Expected element missing in this scene.");
        return false;
    };
    const computed = (id, selector, property, expected) => {
        const element = find(selector);
        if (requireElement(id, element)) check(id, style(element, property), expected);
    };
    const sourceSelector = file => css[file].replace(/\/\*[\s\S]*?\*\//g, "").split("{")[0].trim();
    const normalize = selector => selector.trim().replace(/\s+/g, " ");
    const initialRules = [...document.styleSheets].flatMap(sheet => {
        try {
            return [...sheet.cssRules];
        } catch {
            return [];
        }
    });
    const hasRule = (selector, property) => initialRules.some(rule =>
        rule.selectorText && normalize(rule.selectorText) === normalize(selector)
        && (!property || rule.cssText.includes(`${property}:`)));
    const hasFile = (file, property) => hasRule(sourceSelector(file), property);
    const temporary = (files, run) => {
        const previousLayer = layer;
        const sheet = document.createElement("style");
        sheet.textContent = [files].flat().map(file => css[file]).join("\n");
        document.head.append(sheet);
        layer = "temporary";
        try {
            run(sheet.sheet);
        } finally {
            sheet.remove();
            layer = previousLayer;
        }
    };
    const overriding = (element, properties, run) => {
        const previous = element.getAttribute("style");
        try {
            for (const [name, value] of Object.entries(properties)) element.style.setProperty(name, value, "important");
            run();
        } finally {
            if (previous === null) {
                if (element.hasAttribute("style")) element.removeAttribute("style");
            } else {
                element.setAttribute("style", previous);
            }
        }
    };

    const header = ".Atj4xeM5i3U- > .FlexGrowUniversalSearch";
    const search = `${header} > .xoD0HmS4Uks-`;
    const carousel = ".DaA-L7ruhkI- > .Q6pMVWlnU08- > .l3JGrIrMK00-";
    const artwork = ".Q6pMVWlnU08- .Ii-H-52Dzjw-";
    const details = ".BasicUI .aqfOaplliDM-";
    const hero = `${details} > .tBc3IiNaaho-`;
    const actions = `${details} > .tDK2Pg6-zpk- .XzQVNZx-stM-`;
    const footer = "._7byyHZsSfW4-:not(.Z-Bi821ijvY-)";
    const steamMenu = ".vmUN9Pgmwks- > .cTzdmBsj0u8-:not(.sqoqMrIC9GY-)";
    const runningPanel = ".vmUN9Pgmwks- > ._5aJxP5wMWhs-";
    const preview = ".vmUN9Pgmwks- .UzTtefQAL4M-";
    const quickContent = ".BasicUI.z-7owsLBLxU- .kJMfcnIo664-";
    const quickLast = ".BasicUI.z-7owsLBLxU-.h7ZbQBsAv-E- .n-PUfsImslU- > .cGtmpwuGgRg-:last-child";
    const quickContainer = ".BasicUI .vAH3wKorak0-";
    const quickRegular = `${quickContainer}:not(.zubxFHIEp78-, .-eJ3d4HHysw-)`;
    const launch = ".TMbLxXO0hoY-";
    const launchLogo = "._9EruAXPiYy4- > .b7oLKTf-hV0- img";
    const shaderSkip = ".B-LnKbLKnNg-";
    const volumePopup = ".WcupY86KdX0-";
    const trackSelector = `${volumePopup} .SliderTrack`;
    const patches = manifest.patches;
    const footerFile = "hide-footer.css";
    const footerSignature = "--steam-deck-theme-home-title-gap";
    const footerActive = hasFile(footerFile, footerSignature);
    const footerHidden = profile === "custom" || (profile === "current" && footerActive);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const positionValues = {
        Center: "50% 50%", Left: "0% 50%", Right: "100% 50%",
        Top: "50% 0%", Bottom: "50% 100%",
    };
    const masks = {
        outer: "linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.4))",
        inner: `${artwork} .PNqI-7IfIqw-`,
    };

    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    const waitFor = async (probe, duration, interval = 50) => {
        const deadline = performance.now() + duration;
        let element = probe();
        while (!element && performance.now() < deadline) {
            await delay(interval);
            element = probe();
        }
        return element;
    };
    const fileState = (id, file, expected, property) => check(`${id}/stylesheet`, hasFile(file, property), expected);
    const profileOption = (label, alternative) => profile === "custom" && alternative !== undefined
        ? alternative : patches[label].default;
    const rgb = hex => `rgb(${hex.slice(1).match(/.{2}/g).map(channel => Number.parseInt(channel, 16)).join(", ")})`;
    const opacityColor = label => {
        const alpha = (100 - Number.parseInt(label, 10)) / 100;
        return alpha === 1 ? "rgb(0, 0, 0)" : `rgba(0, 0, 0, ${alpha})`;
    };

    const checkFooter = () => {
        const element = find(footer);
        if (installed) {
            fileState("footer", footerFile, footerHidden, footerSignature);
            if (requireElement("footer/state", element)) {
                const onScreen = visible(element);
                check("footer/state", onScreen, !footerHidden);
                observe("footer/layout", `${rounded(rect(element).height)} CSS px high.`);
            }
        }
        if (diagnose && requireElement("footer/temporary-element", element, true)) {
            const before = style(element, "display");
            temporary(footerFile, () => {
                check("footer/hidden", style(element, "display"), "none");
                if (scene.startsWith("home")) computed("footer/carousel", carousel, "margin-bottom", "-84px");
                if (scene.startsWith("details")) computed("footer/actions", actions, "padding-bottom", "10px");
                if (scene.startsWith("steam")) computed("footer/menu", steamMenu, "margin-bottom", "0px");
                if (scene === "steam-running") {
                    computed("footer/running-panel", runningPanel, "--gamepadui-current-footer-height", "0px");
                    computed("footer/controller-preview", preview, "padding-block-end", "8px");
                }
                if (scene === "quick") {
                    computed("footer/quick-content", quickContent, "padding-bottom", "0px");
                    computed("footer/quick-last-section", quickLast, "margin-block-end", "0px");
                }
            });
            layer = "temporary";
            check("footer/restored", style(element, "display"), before);
            if (before === "none") report("BLOCKED", "footer/transition", "Start with the footer visible.");
            layer = observationLayer;
        }
    };
    const headerFiles = Object.entries(patches).flatMap(([label, patch]) =>
        Object.keys(patch.values.Yes || {}).filter(file => file.startsWith("hide-home-")).map(file => [label, file]));
    const headerHasFocus = bar => bar.matches(".gpfocuswithin, :focus-within");
    const headerTarget = file => file === "hide-home-search.css" ? search : sourceSelector(file);
    const hiddenSearch = input => input && style(input, "opacity") === "0";
    const checkHeader = bar => {
        if (installed && bar.parentElement.matches("._0ndGx7c-LXc-")) {
            check("header/dark-background-state", style(bar.parentElement, "background-color"), "rgba(0, 0, 0, 0)");
        }
        for (const [label, file] of headerFiles) {
            const id = file.slice("hide-home-".length, -4);
            const selector = headerTarget(file);
            const target = find(selector);
            const input = id === "search" && target ? find("input", target) : null;
            const isHidden = () => id === "search" ? hiddenSearch(input) : !!target && style(target, "display") === "none";
            const active = id === "search"
                ? hasRule(`${header}::before, ${search} > ._2oGxKi-LGu4-`, "display")
                : hasFile(file, "display");
            const expected = profile === "current" ? active : !native && profileOption(label, "Yes") === "Yes";
            if (installed) {
                check(`header/${id}/stylesheet`, active, expected);
                if (expected && id === "search" && requireElement("header/search-input", input)) {
                    check("header/search-field", isHidden(), !headerHasFocus(bar));
                    check("header/search-focusable", style(input, "display") !== "none", true);
                    check("header/search-backdrop", style(bar, "display", "::before"), "none");
                    const icon = find(":scope > .n5-7ebhCqZE-", target);
                    check("header/search-leading-icon", visible(icon) && style(icon, "opacity") !== "0", true);
                    if (headerHasFocus(bar)) check("header/search-text-color", style(input, "color"), "rgb(255, 255, 255)");
                } else if (expected && target) {
                    check(`header/${id}/hidden`, isHidden(), true);
                } else if (!target && /recent-chats|voice-chat/.test(id)) {
                    report("N/A", `header/${id}/availability`, "Conditional control absent in this scene; exercise the visible state in the manual checklist.");
                } else if (expected && id !== "search") {
                    requireElement(`header/${id}/match`, target);
                }
            }
            if (!diagnose) continue;
            temporary(file, sheet => {
                if (!target && /recent-chats|voice-chat/.test(id)) {
                    report("BLOCKED", `header/${id}/transition`, "Make the conditional control visible first.");
                    return;
                }
                if (!requireElement(`header/${id}/match`, target)) return;
                // Read the original state with this test sheet disabled, then enable it again.
                sheet.disabled = true;
                const before = isHidden();
                const neighbors = [...bar.children].filter(child => child !== target);
                const displays = neighbors.map(child => style(child, "display"));
                sheet.disabled = false;
                if (id === "search" && headerHasFocus(bar)) {
                    report("BLOCKED", "header/search/transition", "Move focus out of the header first.");
                    return;
                }
                check(`header/${id}/match`, document.querySelectorAll(selector).length, 1);
                check(`header/${id}/scope`, neighbors.every((child, index) => style(child, "display") === displays[index]), true);
                check(`header/${id}/hidden`, isHidden(), true);
                if (before) report("BLOCKED", `header/${id}/transition`, "Start with this control visible.");
                if (id === "search" && input) {
                    bar.classList.add("gpfocuswithin");
                    try {
                        check("header/search-revealed", hiddenSearch(input), false);
                    } finally {
                        bar.classList.remove("gpfocuswithin");
                    }
                }
            });
        }
        if (diagnose && !headerHasFocus(bar)) {
            const targets = headerFiles.map(([, file]) => find(headerTarget(file)));
            if (targets.every(Boolean)) {
                temporary(headerFiles.map(([, file]) => file), () => {
                    const input = find(`${search} > input`);
                    check("header/all-hides-together", !!hiddenSearch(input) && targets.every(target =>
                        target === input.parentElement || style(target, "display") === "none"), true);
                });
            }
        }
    };

    const checkCoverSpacing = (focused, enlarged) => {
        const capsules = [...document.querySelectorAll(`${carousel} [role="listitem"] ._8yMpZzQWXLQ-`)];
        const gaps = capsules.slice(1).map((cover, index) => rounded(rect(cover).left - rect(capsules[index]).right));
        const wideFocused = focused.matches(".Q3LQtVW-hN0-");
        // The enlarged wide cover has its own gap, which also depends on the left alignment.
        const wideGap = wideFocused && enlarged ? gaps.shift() : null;
        if (wideGap !== null) {
            if (hasFile("hide-home-search.css")) check("home/wide-cover-gap", wideGap, 9.6, 1);
            else check("home/wide-cover-gap", wideGap >= 8, true);
        }
        if (requireElement("home/cover-spacing", gaps.length, true)) {
            const worst = gaps.reduce((a, b) => Math.abs(b - 8) > Math.abs(a - 8) ? b : a);
            check("home/cover-spacing", worst, 8, 0.5);
        }
        const library = find(`${carousel} .vBiGF8lDUsk-`);
        if (library) {
            const cell = library.closest('[role="listitem"]');
            check("home/library-card-width", rounded(rect(library).width - rect(cell).width), 0, 1);
            check("home/library-card-end", rounded(rect(cell.parentElement).right - rect(library).right), 10, 1);
            // Steam restores the scroll position from the row's width; any extra makes it jump on return.
            const row = cell.parentElement;
            check("home/library-row-length", row.parentElement.scrollWidth - row.offsetWidth, 0, 1);
            const ring = find(".DaA-L7ruhkI-:has(> .Q6pMVWlnU08-) > ._-5HDHEcJvzI-");
            if (requireElement("home/library-ring-layer", ring)) {
                check("home/library-ring-layer", style(ring, "animation-name"), "steam-deck-theme-home-ring-enter");
            }
        } else {
            report("N/A", "home/library-card-width", "Steam shows no library card.");
        }
        // Touch removes the enlargement but not browser focus; the wide cover must return to its place.
        if (wideFocused && !enlarged) check("home/wide-cover-touch-offset", style(focused, "translate"), "none");
    };

    const checkHome = () => {
        const carouselElement = find(carousel);
        if (!requireElement("home/scene", visible(carouselElement) && carouselElement, true)) return;
        const bar = find(header);
        if (scene === "home-header" && !requireElement("header/focus",
            bar && find(search)?.contains(document.activeElement), true)) return;
        const focused = find(`${carousel} .UkS643S252c-:focus-within`);
        const image = find(`${artwork} img`);
        const fullFile = "home-fullscreen-background.css";
        if (installed) {
            check("home/carousel-rule", hasRule(".Q6pMVWlnU08- > .l3JGrIrMK00-", "margin-bottom"), !native);
            if (focused && focused.firstElementChild) {
                const cover = find("img", focused.firstElementChild) || focused.firstElementChild;
                const nativeFooter = find(footer);
                const bottom = visible(nativeFooter) ? rect(nativeFooter).top : innerHeight;
                const gap = rounded(bottom - rect(cover).bottom);
                if (native) observe("home/cover-inset", `${gap} CSS px to footer or viewport edge.`);
                else {
                    const enlarged = focused.matches(".Focusable");
                    checkCoverSpacing(focused, enlarged);
                    if (focused.matches(".Q3LQtVW-hN0-")) {
                        check("home/wide-cover-stacking", style(focused, "z-index"), "1");
                        const capsule = find("._8yMpZzQWXLQ-:focus", focused);
                        if (!enlarged) {
                            report("N/A", "home/wide-cover-depth", "Steam does not enlarge covers after touch input.");
                        } else if (requireElement("home/wide-cover-depth", capsule)) {
                            check("home/wide-cover-depth",
                                new DOMMatrix(style(capsule, "transform")).m43, 15, 0.5);
                        }
                    }
                    // Without the enlargement (touch), the cover ends about 5px higher.
                    check("home/cover-inset", gap, enlarged ? 9 : 14, 4);
                    const title = find(".mD402PM9LNI-", focused);
                    if (requireElement("home/title", title)) {
                        const titleRect = rect(title);
                        check("home/title-visible", visible(title), true);
                        check("home/title-center", rounded(midpoint(titleRect) - midpoint(rect(cover))), 0, 2);
                        check("home/title-above-artwork", titleRect.bottom <= rect(cover).top, true);
                        check("home/title-max-lines", style(title, "-webkit-line-clamp"), "2");
                        const group = find(".wClSnbWsCHk-", focused);
                        if (requireElement("home/title-motion", group)) {
                            check("home/title-motion", style(group, "animation-name"), reduced ? "none" : "steam-deck-theme-home-title-enter");
                        }
                        const metadata = find(".ZZkmNwpwp2o- > .fm-HkOElLLc-", focused);
                        if (metadata && visible(metadata)) {
                            check("home/play-time-below-title", rect(metadata).top >= titleRect.bottom, true);
                        } else {
                            report("N/A", "home/play-time-below-title", "Native play time is unavailable on the focused card.");
                        }
                    }
                }
            } else if (scene !== "home-header") {
                report("BLOCKED", "home/focused-cover", "Focus a cover before running Home.");
            }
            if (!native) {
                check("home/carousel-position", style(carouselElement, "position"), "static");
                check("home/carousel-margin", style(carouselElement, "margin-bottom"), footerHidden ? "-84px" : "-42px");
                // A value that changes with focus crashes Chromium 126 when Home leaves from the Steam menu.
                const titles = [...document.querySelectorAll(`${carousel} .mD402PM9LNI-`)];
                if (requireElement("home/title-clamp-constant", titles.length, true)) {
                    check("home/title-clamp-constant", titles.every((title) => style(title, "-webkit-line-clamp") === "2"), true);
                }
                // Steam scrolls to 40px above the panel box; that must equal the last scroll position.
                const panel = find(".DaA-L7ruhkI- > .tnXUD5b4-eI-");
                if (requireElement("home/panel-scroll-end", panel)) {
                    const scroller = panel.parentElement;
                    check("home/panel-scroll-end", rounded(rect(panel).top + scroller.scrollTop - 40),
                        scroller.scrollHeight - scroller.clientHeight, 1);
                }
                const divider = find(".raCwrRi6010-", carouselElement);
                if (divider) {
                    check("home/running-divider-hidden", style(divider, "display"), "none");
                    const cell = divider.parentElement;
                    check("home/running-divider-space", rounded(rect(cell.nextElementSibling).left - rect(cell).left), 0, 1);
                } else {
                    report("N/A", "home/running-divider-hidden", "Steam adds the divider only with a running game.");
                }
                computed("home/inactive-details-hidden", `${carousel} :is(.xtBr-L5Owus-, .bxuznikjijI-, ._42qC-aV-Q5I-)`,
                    "visibility", "hidden");
                const full = profile === "current" ? hasFile(fullFile, "mask-image") : profileOption("Home: full-screen background", "No") === "Yes";
                fileState("home/fullscreen", fullFile, full, "mask-image");
                const libraryFile = "home-library-background.css";
                const covers = profile === "current" ? hasFile(libraryFile)
                    : profileOption("Home: library background") === "Covers";
                fileState("home/library-background", libraryFile, covers);
                if (covers && requireElement("home/library-background-hidden", find(artwork))) {
                    check("home/library-background-hidden", getComputedStyle(find(artwork), "::after").opacity, "0");
                }
                if (image && profile !== "current") {
                    check("home/background-position", style(image, "object-position"),
                        positionValues[profileOption("Home: background position", "Top")]);
                } else if (!image) {
                    report("BLOCKED", "home/background-position", "Choose a cover with hero artwork for the framing check.");
                }
                if (full) {
                    computed("home/background-mask", artwork, "mask-image", masks.outer);
                    computed("home/background-inner-mask", masks.inner, "mask-image", "none");
                    if (find(artwork)) check("home/background-edge", rounded(rect(find(artwork)).bottom - innerHeight), 0, 2);
                } else if (find(artwork)) {
                    check("home/native-background-fade", style(find(artwork), "mask-image") !== masks.outer, true);
                }
                if (requireElement("header/scene", bar)) checkHeader(bar);
            }
        } else if (bar) {
            checkHeader(bar);
        }
        if (diagnose) {
            temporary("home.css", () => {
                if (!requireElement("home/background-image", image, true)) return;
                for (const [label, values] of Object.entries(patches["Home: background position"].values)) {
                    const property = "--steam-deck-theme-home-background-position";
                    overriding(image, {[property]: values[property]?.[0] || "center"}, () =>
                        check(`home/background-position/${label}`, style(image, "object-position"), positionValues[label]));
                }
            });
            temporary(fullFile, () => {
                computed("home/fullscreen-mask", artwork, "mask-image", masks.outer);
                computed("home/fullscreen-inner-mask", masks.inner, "mask-image", "none");
            });
        }
        checkFooter();
    };

    const checkedButton = button => {
        const focused = () => button.matches(":focus, .gpfocus");
        for (const [label, property, custom, rest] of [
            ["button background color", "background-color", "#d42b63", "rgba(0, 0, 0, 0)"],
            ["button text and icon color", "color", "#f7e394", "rgb(255, 255, 255)"],
        ]) {
            const setting = `Details: ${label}`;
            const patch = patches[setting];
            const file = Object.keys(patch.values.Custom)[0];
            const component = patch.components[0];
            const variable = `--${component.css_variable}`;
            const expectedCustom = profile === "current" ? hasFile(file)
                : !native && profile !== "original" && profileOption(setting, "Custom") === "Custom";
            const id = `details/button/${property}`;
            const checkColor = (expected, scope = id) => {
                check(scope, style(button, property), expected);
                if (property === "color") {
                    const icon = find(":scope > svg", button);
                    if (requireElement(`${scope}/icon`, icon)) check(`${scope}/icon`, style(icon, "fill"), expected);
                }
            };
            if (installed) {
                fileState(id, file, expectedCustom, property === "color" ? "color" : "background");
                if (expectedCustom && profile !== "current") {
                    checkColor(focused() ? rgb(profile === "custom" ? custom : component.default) : rest);
                }
            }
            if (!diagnose) continue;
            temporary(file, () => overriding(button, {[variable]: custom, transition: "none"}, () => {
                if (!focused()) checkColor(rest, `${id}/rest`);
                const hadFocus = button.classList.contains("gpfocus");
                try {
                    button.classList.add("gpfocus");
                    checkColor(rgb(custom), `${id}/custom`);
                } finally {
                    if (!hadFocus) button.classList.remove("gpfocus");
                }
            }));
        }
    };

    const checkDetails = () => {
        const action = find(actions);
        if (!requireElement("details/scene", visible(action) && action, true)) return;
        const match = find(sourceSelector("main-button-background.css"));
        const button = visible(match) ? match : null;
        // Steam marks Install, Download, PreLoad and download Resume with the same arrow.
        const expected = {"details-play": ".ylRSLFomuFU- > *", "details-install": ":has(.DownloadArrow)"}[scene];
        if (button && expected && !button.matches(expected)) {
            report("BLOCKED", "details/button-state", "Open the game details variant named by this scene.");
            return;
        }
        if (requireElement("details/primary-button", button)) checkedButton(button);
        if (installed) {
            check("details/action-row-rule", hasRule(actions, "background-color"), !native);
            const heroFrame = find(`${hero} .i9KcRmbfbvg-`);
            if (native && heroFrame) {
                observe("details/artwork-height", `${rounded(rect(heroFrame).height)} CSS px.`);
            } else if (!native) {
                computed("details/artwork-height", `${hero} .i9KcRmbfbvg-`, "height", `${innerHeight}px`);
                computed("details/artwork-opacity", `${hero} .rzNYjeGJ-u8-`, "opacity", "1");
                computed("details/lower-panel-snap", `${details} .FxbXgQP6ze4-`, "scroll-snap-align", "start");
                check("details/action-padding", style(action, "padding"), footerHidden ? "10px" : "10px 10px 52px");
                check("details/action-bottom", rounded(rect(action).bottom), innerHeight, 1);
                if (profile !== "current") check("details/action-transparency", style(action, "background-color"),
                    opacityColor(profileOption("Details: action row transparency", "40 %")));
                const gameLogo = find(`${hero} .qmSsmzf9b4E-`);
                if (gameLogo && visible(gameLogo)) {
                    check("details/logo-height-limit", Number.parseFloat(style(gameLogo, "max-height")),
                        Math.min(120, innerHeight * 0.22), 0.2);
                    check("details/logo-gap", rounded(rect(action).top - rect(gameLogo).bottom), 16, 2);
                } else {
                    report("N/A", "details/logo-gap", "Native game logo unavailable.");
                }
                const textTitle = find(`${hero} .jwmOqyEZJ3c-`);
                if (textTitle && visible(textTitle)) {
                    check("details/text-title-position", rounded(rect(action).top - rect(textTitle).bottom), 0, 1);
                    check("details/text-title-padding", style(textTitle, "padding"), "0px 10px 16px");
                } else {
                    report("N/A", "details/text-title-position", "Steam shows the title as text only without a logo.");
                }
            }
        }
        const bar = find(header);
        if (installed && requireElement("details/top-bar", bar)) {
            const active = hasFile("hide-details-top-bar.css", "animation");
            if (profile !== "current") check("details/top-bar-stylesheet", active,
                !native && patches["Details: hide top bar"].default === "Yes");
            const shown = !active || headerHasFocus(bar);
            check("details/top-bar-opacity", style(bar, "opacity"), shown ? "1" : "0");
            if (!shown) check("details/top-bar-offscreen", rect(bar).bottom <= 0, true);
        }
        if (diagnose) temporary("game-details.css", () => {
            const property = "--steam-deck-theme-details-action-opacity";
            for (const [label, values] of Object.entries(patches["Details: action row transparency"].values)) {
                overriding(action, {[property]: values[property][0]}, () =>
                    check(`details/transparency/${label}`, style(action, "background-color"), opacityColor(label)));
            }
        });
        checkFooter();
    };

    // Steam closes the launch screen for both a started game and a cancellation; only Play tells them apart.
    const checkLaunchStart = async (popup, logoSlot) => {
        const exiting = ".R2k41sCacAw-, .oEgC49UpFYE-, .w9aZ6l4jYak-";
        const closing = await waitFor(() => !popup.isConnected || popup.matches(exiting), 8000, 10);
        if (!closing || !popup.isConnected) {
            report("BLOCKED", "launch/start-hold", closing ? "The closing state was too short to measure."
                : "The launch screen did not close within 8 seconds.");
            return;
        }
        const problems = new Set();
        let samples = 0;
        let cancelled = false;
        const deadline = performance.now() + 3000;
        while (popup.isConnected && popup.matches(exiting) && performance.now() < deadline) {
            const action = find(actions);
            if (action && find(".-hiWGIFEsJs-.ylRSLFomuFU-", action)) {
                cancelled = true;
                break;
            }
            if (action) {
                samples++;
                const box = rect(logoSlot);
                const gameLogo = find(`${hero} .hNHwGI-JZlg-`);
                if (style(popup, "opacity") !== "1") problems.add("centered logo faded");
                if (Math.abs(midpoint(box) - innerWidth / 2) > 3
                    || Math.abs(box.top + box.height / 2 - innerHeight / 2) > 3) problems.add("centered logo moved");
                if (gameLogo && style(gameLogo, "visibility") !== "hidden") problems.add("game-details logo visible");
                if (style(action, "visibility") !== "hidden") problems.add("action row visible");
            }
            await delay(10);
        }
        if (cancelled) {
            report(scene === "launch" ? "N/A" : "BLOCKED", "launch/start-hold", "The launch was cancelled; let the game start.");
        } else if (requireElement("launch/start-hold", samples, true)) {
            check("launch/start-hold", [...problems].join(", ") || "held", "held");
        }
    };

    const checkLaunch = async () => {
        const popup = await waitFor(() => {
            const element = find(launch);
            return visible(element) && style(element, "opacity") !== "0" ? element : null;
        }, wait);
        if (!requireElement("launch/scene", popup, true)) return;
        const logo = find(launchLogo, popup);
        const skip = find(shaderSkip, popup);
        const logoOnly = !!logo && !skip;
        const wrongVariant = (scene === "launch-logo" && !logoOnly)
            || (scene === "launch-shaders" && !skip)
            || (["launch-no-logo", "launch-loading"].includes(scene) && (logoOnly || skip));
        if (wrongVariant) {
            report("BLOCKED", "launch/variant", "A different native launch variant was observed.");
            return;
        }
        observe("launch/state", `${skip ? "Shader skip" : logoOnly ? "With logo" : "Native loading without logo"}; reduced motion ${reduced ? "on" : "off"}.`);
        const frame = find("._9EruAXPiYy4-", popup);
        const art = find(`${hero} ._1SO3fzpXZMg-`);
        const checkAppearance = () => {
            if (logoOnly) {
                check("launch/height", style(popup, "height"), `${innerHeight}px`);
                computed("launch/illustration", `${launch} > ._51r-1jKj1wQ-`, "display", "none");
                if (requireElement("launch/logo-frame", frame)) {
                    check("launch/logo-frame-position", style(frame, "position"), "absolute");
                    check("launch/logo-frame-center", style(frame, "justify-content"), "center");
                }
                if (requireElement("launch/artwork-blur", art)) check("launch/artwork-blur", style(art, "backdrop-filter", "::after"), "blur(3px)");
                const logoSlot = logo.closest(".b7oLKTf-hV0-");
                const animatedState = popup.matches(".Nf1ohuuwR24-, ._2bpM-6XIRhY-, ._1lC2qAMndoI-");
                if (reduced || animatedState) check("launch/logo-animation", style(logoSlot, "animation-name"), reduced ? "none" : "details-launch-logo");
                const gameLogo = find(`${hero} .hNHwGI-JZlg-`);
                const action = find(actions);
                if (gameLogo && action && (reduced || animatedState)) {
                    const motion = element => ["animation-name", "animation-duration", "animation-timing-function", "animation-direction", "visibility"]
                        .map(property => style(element, property)).join(" ");
                    check("launch/game-logo-animation", motion(gameLogo), motion(action));
                }
            } else {
                if (skip) check("launch/shader-action-visible", visible(skip), true);
                if (art) check("launch/native-artwork", style(art, "backdrop-filter", "::after") !== "blur(3px)", true);
            }
        };
        if (installed) {
            fileState("launch/game-details", "game-details.css", !native, "--steam-deck-theme-details-motion-duration");
            if (native) observe("launch/layout", `${rounded(rect(popup).height)} CSS px high.`);
            else checkAppearance();
        }
        if (diagnose) temporary("game-details.css", checkAppearance);
        if (installed && !native && logoOnly) await checkLaunchStart(popup, logo.closest(".b7oLKTf-hV0-"));
    };

    const checkVolume = async () => {
        const popup = await waitFor(() => {
            const element = find(volumePopup);
            if (!visible(element) || style(element, "opacity") === "0") return null;
            if (variant !== "zero") return element;
            const slider = find('[role="slider"][aria-valuenow]', element);
            return slider?.getAttribute("aria-valuenow") === "0" ? element : null;
        }, wait);
        if (!requireElement("volume/popup", popup, true)) return;
        // Let the popup settle and the fill finish its 150 ms transition before measuring.
        await delay(220);
        const track = find(trackSelector);
        const slider = track?.closest('[role="slider"][aria-valuenow]');
        if (!requireElement("volume/slider", visible(popup) && slider, true)) return;
        const fill = property => style(track, property, "::before");
        const geometry = (value, id) => {
            check(`${id}/width`, rounded(Number.parseFloat(fill("width"))), rounded(rect(track).width * value), 2);
            check(`${id}/left-right-balance`, rounded(Number.parseFloat(fill("margin-left")) - Number.parseFloat(fill("margin-right"))), 0, 1);
        };
        const checkMinimal = (color, id) => {
            check(`${id}/background`, style(popup, "background-color"), "rgba(0, 0, 0, 0)");
            check(`${id}/shadow`, style(popup, "box-shadow"), "none");
            check(`${id}/track`, style(track, "background-color"), "rgba(0, 0, 0, 0)");
            const icon = find(".-mv7APUvgY0-", popup);
            if (requireElement(`${id}/icon`, icon)) check(`${id}/icon`, style(icon, "display"), "none");
            const label = find(".iklg2eh3B-4-", popup);
            if (label) check(`${id}/label`, style(label, "display"), "none");
            else report("N/A", `${id}/label`, "Native output-device label unavailable.");
            check(`${id}/fill-color`, fill("background-color"), color);
            check(`${id}/transition`, fill("transition-duration"), reduced ? "0s" : "0.15s");
            if (!popup.matches(".gMjKGIU3OAQ-")) {
                check(`${id}/track-center`, rounded(midpoint(rect(track)) - innerWidth / 2), 0, 2);
            }
        };
        const active = hasFile("volume-indicator.css", "box-shadow");
        const minimal = profile === "current" ? active : !native && profile !== "original"
            && profileOption("General: volume indicator", "Minimal") === "Minimal";
        const color = "#d42b63";
        const level = Number(slider.getAttribute("aria-valuenow"));
        observe("volume/level", `Slider ${variant === "zero" ? "at zero" : level === 0 ? "at zero" : "above zero"}; reduced motion ${reduced ? "on" : "off"}.`);
        if (installed) {
            fileState("volume", "volume-indicator.css", minimal, "box-shadow");
            if (minimal) {
                const variable = style(track, "--steam-deck-theme-volume-color");
                const expected = profile === "custom" ? color : profile === "current" && /^#[\da-f]{6}$/i.test(variable)
                    ? variable : patches["General: volume indicator"].components[0].default;
                checkMinimal(rgb(expected), "volume");
                geometry(level, "volume/fill");
            } else {
                check("volume/original-appearance", style(popup, "background-color") !== "rgba(0, 0, 0, 0)", true);
            }
        }
        if (diagnose) temporary("volume-indicator.css", () => {
            overriding(track, {"--steam-deck-theme-volume-color": color}, () => checkMinimal(rgb(color), "volume"));
            const freeze = document.createElement("style");
            freeze.textContent = `${trackSelector}::before { transition: none !important; }`;
            document.head.append(freeze);
            try {
                for (const sample of [0, 0.25, 0.5, 1]) {
                    overriding(slider, {"--normalized-slider-value": sample}, () => geometry(sample, `volume/sample/${sample}`));
                }
            } finally {
                freeze.remove();
            }
        });
        if (installed && wait) {
            const dismissed = await waitFor(() => !visible(popup) || style(popup, "opacity") === "0", 4000);
            check("volume/dismissed", !!dismissed, true);
        }
    };

    if (variant === "reduced" && !reduced) {
        report("BLOCKED", "reduced-motion", "CEF is not reporting the reduced-motion preference.");
    } else if (scene.startsWith("home")) checkHome();
    else if (scene.startsWith("details")) checkDetails();
    else if (scene.startsWith("launch")) await checkLaunch();
    else if (scene === "volume") await checkVolume();
    else if (scene === "quick-container") {
        const box = [...document.querySelectorAll(quickContainer)].find(visible);
        if (requireElement("quick/container", box, true)) {
            observe("quick/container-layout", `${rounded(rect(box).height)} CSS px high; bottom ${rounded(rect(box).bottom)}.`);
            if (installed && box.matches(quickRegular)) {
                if (footerHidden) check("quick/container-edge", rounded(rect(box).bottom - innerHeight), 0, 2);
                else check("quick/container-inset", rect(box).bottom < innerHeight, true);
            }
            if (diagnose && box.matches(quickRegular)) temporary(footerFile, () =>
                check("quick/container-edge", rounded(rect(box).bottom - innerHeight), 0, 2));
            if (installed && hasFile("quick-access.css", "background")) {
                if (box.matches(".nCn4C6x8X-Y-")) check("quick/tint", style(box, "content", "::before"), "none");
                else {
                    check("quick/tint", style(box, "background-color", "::before"), "rgba(0, 0, 0, 0.7)");
                    check("quick/tint-height", Number.parseFloat(style(box, "height", "::before")), innerHeight, 1);
                    check("quick/tint-top", rounded(rect(box).top + Number.parseFloat(style(box, "top", "::before"))), 0, 1);
                    check("quick/top-bar", style(find(header), "background-color"), "rgba(0, 0, 0, 0)");
                }
            }
            if (!box.matches(quickRegular)) report("N/A", "quick/container-edge", "Steam's embedded or keyboard-open sizing is preserved.");
        }
    } else if (scene.startsWith("steam")) {
        const menu = find(steamMenu);
        const panel = find(runningPanel);
        if (requireElement("steam/menu", visible(menu) && menu, true)
            && (scene !== "steam-running" || requireElement("steam/preview", visible(find(preview)) && panel, true))) {
            if (installed) {
                observe("steam/layout", `${rounded(rect(menu).height)} CSS px high.`);
                const active = hasFile("steam-menu.css", "background-color");
                const minimal = profile === "current" ? active : !native && profile !== "original";
                fileState("steam/style", "steam-menu.css", minimal, "background-color");
                if (minimal) {
                    check("steam/panel", style(menu, "background-color"), innerWidth >= 400 ? "rgba(0, 0, 0, 0.7)" : "rgba(0, 0, 0, 0)");
                    const focused = find(".K8qCeOKfwRI-:is(:focus, .gpfocus)", menu);
                    if (focused) check("steam/focus", style(focused, "background-color"), "rgb(255, 255, 255)");
                    else report("N/A", "steam/focus", "No menu item has focus.");
                    const bar = find(".qoFVlqx8dbI-", menu);
                    if (bar) check("steam/section-bar", rounded(rect(bar).height), rounded(rect(bar.parentElement).height / 2), 1);
                    else report("N/A", "steam/section-bar", "No current section is shown.");
                }
                if (footerHidden) check("steam/menu-edge", rounded(rect(menu).bottom - innerHeight), 0, 2);
                if (scene === "steam-running" && footerHidden) {
                    check("steam/running-panel-edge", rounded(rect(panel).bottom - innerHeight), 0, 2);
                    computed("steam/preview-padding", preview, "padding-block-end", "8px");
                    computed("steam/preview-scroll", preview, "overflow-y", "auto");
                }
            }
            checkFooter();
        }
    } else if (scene.startsWith("quick")) {
        const content = find(quickContent);
        if (requireElement("quick/content", visible(content) && content, true)) {
            // Over a running game the popup includes Steam's own header and footer.
            const overGame = !!content.closest(".h7ZbQBsAv-E-");
            if (installed) observe("quick/content-layout", `${rounded(rect(content).bottom)} CSS px from viewport top.`);
            if (installed) {
                const minimal = profile === "current" ? hasFile("quick-access.css", "background")
                    : !native && profile !== "original";
                fileState("quick/style", "quick-access.css", minimal, "background");
                if (minimal) computed("quick/panel", ".QC-urYkMmYw-", "background-color",
                    overGame ? "rgb(1, 2, 2)" : "rgba(0, 0, 0, 0)");
                const friends = find(".tab_Friends .friendlist", content);
                if (minimal && visible(friends)) check("quick/friends-panel", style(friends, "background-image"), "none");
            }
            if (installed && footerHidden && overGame && scene === "quick") {
                check("quick/content-padding", style(content, "padding-bottom"), "0px");
                computed("quick/last-section-margin", quickLast, "margin-block-end", "0px");
            }
            if (installed && overGame) for (const [, file] of headerFiles) {
                const target = file !== "hide-home-search.css" && hasFile(file, "display") && find(sourceSelector(file));
                if (target) check(`quick/header-${file.slice("hide-home-".length, -4)}`, style(target, "display"), "none");
            }
            if (overGame) checkFooter();
            else report("N/A", "quick/footer", "The popup has no footer outside the game.");
        }
    } else if (requireElement("shared/screen", find(".BasicUI") && find(footer), true)) {
        checkFooter();
    }

    return {rows, viewport};
}
