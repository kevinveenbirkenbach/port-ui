# Changelog

## [3.0.0] - 2026-12-30

Breaking:

* Dashboard: *dashboard.view* is required, one of *wall*, *calm*, *workspace*

Added:

* Dashboard: three views to switch in the toolbar; the browser remembers it
* Tiles: tiles of different sizes; two or more always fill whole rows
* Start page: a greeting, the search and six apps, favourites first
* Workspace: favourites, recently used and every app grouped by its folder
* Theming: CSS properties for the colours and the radius of the tiles
* Translations: the new interface strings in all 183 languages

Fixed:

* Phones: pages use the width of the screen instead of a shrunk desktop page
* Favourites: the keyboard focus stays on the star after a click on it

Version jumps:

* Image: Python 3.15 and Node 26
* Libraries: jQuery 4.1.0, Bootstrap 5.3.9, Bootstrap Icons 1.13.2

Upgrade notes:

* Config with a *dashboard* section: add *view: wall* below it

Contributors:

* [Kevin Veen-Birkenbach](https://veen.world): dashboard views, updates

## [2.3.0] - 2026-11-04

Added:

* Dashboard: an optional *dashboard* section turns on the features below
* Folders: nested folders with counts, a breadcrumb and Back and Forward
* Folders: the open folder lives in *?folder=*, so links and reloads keep it
* Search: a picker under the field finds apps by title, text, tags, folder
* Search: keyboard use, one typo allowed, *?q=*, */* or *Ctrl+K* to focus
* Favourites and Recently used rows; a tile or list view that is remembered
* Cards: a New badge from each card's *added* date and *new_days*
* Frame: header and footer boxes with side borders and adaptive corners
* Theming: CSS properties for the frame border, its radius and the shadows
* Chips: *window.portui.chips* lets a deployment put badges on tiles
* Translations: the new interface strings in all 183 languages

Changed:

* Iframe: Back and Forward open, close or switch the frame to match the URL
* Iframe: closing the frame keeps other URL parameters such as *?folder=*
* Iframe: Ctrl, Cmd, Shift and middle clicks open the app as a normal link

## [2.2.2] - 2026-09-23

* Vendor assets: marked 18 is found again, so the image build stops failing
* Iframe: a page without an iframe parameter no longer frames itself
* Security: the iframe and the new tab only open a URL the validator returned
* Tests: the inline-script check parses the page instead of matching a regex
* Tests: a regression spec guards the page that carries no iframe parameter
* CI: the Node jobs run the version Cypress 16 supports

## [2.2.1] - 2026-09-23

* Images: releases ship arm64 next to amd64, for ARM servers and Apple Silicon
* CI: each architecture builds on its own native runner, no QEMU emulation
* CI: one run per branch, so two pushes stop racing through the same jobs
* CI: closing a pull request or deleting a branch cancels its pending runs
* Dependencies: Dependabot watches actions, images, compose, pip and npm daily
* Runtime: Python 3.14 and Node 25 base images
* Frontend: Bootstrap 5.3.8, jQuery 4, Font Awesome 7, marked 18, Cypress 16

## [2.2.0] - 2026-09-23

* Images: releases ship arm64 next to amd64, for ARM servers and Apple Silicon
* CI: each architecture builds on its own native runner, no QEMU emulation

## [2.1.3] - 2026-09-11

* CSP: UI strings ship as a JSON data block, not a CSP-blocked inline script
* Cards: broken icon images fall back to the icon font (*onerror* fixed)
* Iframe: a cross-origin iframe no longer throws a *SecurityError* on load
* Fullscreen: scroll recalculation stops when the header animation ends
* Fullscreen: a resize that keeps the fullscreen state triggers no recalc
* Test coverage: no executable inline scripts; recalc must stop (Cypress)

## [2.1.2] - 2026-09-10

* CI: lint tests install the project first, so the image publishes again
* Tooling: make test runs every local suite in .venv and keeps going
* Image: multi-stage build ships only runtime assets, no node or dev packages
* Security: CodeQL findings fixed; iframe links only open configured origins
* i18n: interface strings translated for all 184 languages, test-enforced

## [2.1.1] - 2026-09-10

* Accessibility: header icons are *aria-hidden*, links read by label alone
* Test coverage: unit test requires *aria-hidden* on every header icon

## [2.1.0] - 2026-08-22

* Multilingual site: every ISO 639-1 language has its own URL, */* follows the visitor's browser language, and a switcher in the navbar lists all 184 in their own script
* Right-to-left layouts: Arabic, Hebrew, Persian, Urdu and six more mirror the page automatically
* Machine translation: *make i18n* fills your card and menu texts from a LibreTranslate instance, *make i18n-ui* the interface strings; hand-corrected entries are never overwritten
* Brand protection: list your product names in *app/i18n/keep.txt* and they stay untranslated in every language
* Search engines: each page declares a canonical URL and an *hreflang* alternate per language
* Security: configuration and translations are HTML-escaped, script URLs are stripped from links, images and the iframe view — set *TRUSTED_HOSTS* in *.env* to pin your public hostname
* Reliability: a slow NASA APOD lookup no longer takes the page down
* Developer tooling: *make test-e2e* runs Cypress directly instead of through act, and YAML, JavaScript and shell now have linters in CI

## [2.0.0] - 2026-05-18

* * Asset resolution: new probe-first resolver tries a HEAD request and embeds reachable image URLs directly via a new external_url field, falling back to the cache-download path only when the probe fails; broken /static/https://... URLs no longer appear when the source cannot be downloaded
* Template integration: an asset_src context processor in app.py picks external_url first and url_for(static, cache) second, so base.html.j2, navigation.html.j2, and card.html.j2 never wrap an absolute URL in the static prefix
* Test coverage: 16 new unit tests cover every probe, cache, and fallback branch; a live integration test exercises https://file.infinito.nexus/assets/img/logo.png to prove the probe-first path works end-to-end without writing to the cache directory
* Sample configuration: new Infinito.Nexus card in app/config.sample.yaml driven by the canonical file.infinito.nexus asset URL
* SPOT for build variables: env.example is the single source of truth for IMAGE_NAME and PORT; the Makefile and docker-compose.yml reference both with no defaults and fail loudly when either variable is missing
* Bootstrap targets: make env and make config materialise .env and app/config.yaml from their checked-in templates without overwriting existing files; build, build-no-cache, up, run-dev, run-prod, dev, prod, and browse depend on both so a fresh checkout runs in a single make invocation
* Recipe sourcing: Makefile recipes load .env at recipe-execution time via a shared _require_env helper, so a freshly bootstrapped .env is picked up in the same make invocation that created it
* README: PortUI screenshot added under the title
* Lint: removed an unused sys import in the live integration test


## [1.2.0] - 2026-05-11

* * Navigation behavior: Top-level dropdowns now open reliably on hover and click via Bootstrap, escape the header and navbar overflow clips, and flip between downward and upward based on whether more space is above or below the toggle
* Compose-driven dependencies: docker-compose runs npm install inside the container on every up and persists node_modules plus static/vendor in named volumes, removing the host-side npm-install step from up, dev, prod, and test-e2e
* Test coverage: New Cypress specs cover both header and footer dropdown directions, with a Jinja unit test guarding the data-bs-toggle attribute on top-level dropdown toggles
* Harness configuration: Enabled the Claude Code sandbox with scoped filesystem rules, consolidated the bash allowlist behind a single wildcard, and gitignored local-only state under .claude


## [1.1.0] - 2026-03-30

* *CI stabilization and modularization*: Split into reusable workflows (lint, security, tests) with correct permissions for CodeQL and SARIF uploads
* *Modern Python packaging*: Migration to pyproject.toml and updated Dockerfile using Python 3.12
* *Improved test coverage*: Added unit, integration, lint, security, and E2E tests using act
* *Local vendor assets*: Replaced external CDNs with npm-based local asset pipeline
* *Enhanced build workflow*: Extended Makefile with targets for test, lint, security, and CI plus vendor build process
* *Frontend fix*: Prevented navbar wrapping and improved layout behavior
* *Developer guidelines*: Introduced AGENTS.md and CLAUDE.md with enforced pre-commit rules


## [1.0.0] - 2026-02-19

* Official Release🥳

