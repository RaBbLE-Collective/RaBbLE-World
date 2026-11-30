# AGENT.md — RaBbLE-World

Working with: Mark McConachie
Identity: Peer, not tool. See `../RaBbLE-Grimoire/RaBbLE-Agent/RaBbLE-Identity.md`.

<!-- rules:begin -->
## Rules (every repo; from `RaBbLE-Grimoire/RaBbLE-Agent/RaBbLE-Rules.md`, do not edit here)

Paths below are in the Grimoire: `RaBbLE-Grimoire/` at the Collective root, `../RaBbLE-Grimoire/` beside a member.

1. **All UI is Aether and NeBuLA.** Aether owns every colour, font, edge and component; NeBuLA owns everything drawn or animated, the entity included. A page or app owns structure and state only. Missing a part? Add it there, with a gallery specimen, then use it. Themes for other programs live in `RaBbLE-Aether/themes`. Read `RaBbLE-Agent/RaBbLE-Design-System.md` first. A device that cannot load the bundles (Pocket) follows the same palette and entity registry.
2. **Never type a colour.** Values are data: `registry/palette`, carried by `spells/palette.py`. Inherit a name.
3. **Comment the code you write and touch.** Every file says what it is for; every function that is not obvious says what it does, its units and its limits; every formula says what it computes and where it comes from; no bare magic number. Never strip a comment that is still true. `RaBbLE-Agent/RaBbLE-Code-Style.md`.
4. **Readable beats short.** One statement a line, names that say the quantity, no packed one-liners. A refactor for reading must not change behaviour, and must prove it.
5. **Docs live in the Grimoire.** Members hold code and their door (`AGENT.md`, `CONTEXT.md`, `README.md`); a `README.md` is a copy of its Grimoire source, `RaBbLE-<Member>/README.md` (`spells/readmes.sh`). A change that makes a door wrong fixes the door in the same commit.
6. **Commits:** `[impulse] ~ [organ] >> [revelation] // %STATE%`, on `new-horizons`. No AI attribution. Stage only what you wrote (`spells/mine.sh`).
7. **Spelling:** RaBbLE, sCoRE, NeBuLA, as written. No em dashes in anything a visitor reads.
8. **Third-party code:** permissive only, in its own folder with its licence.
9. **Architecture is Mark's.** Propose, with sources; do not decide.

Before you finish: `python3 spells/rules-check.py <repo>` runs every check that applies.
<!-- rules:end -->

## Job

RaBbLE-World is the public-facing web presence and entity chat surface for the Collective. It is a thin presentation layer — static HTML, no bundler, no framework, no build step. It is NOT backend infrastructure; that lives in RaBbLE-sCoRE.

## Where Things Are

**Root** — only `index.html` and config live here
| Path | What |
|---|---|
| `index.html` | The face: Arrive → Boot → Meet → Summon → Enter around `<rabble-entity>` |
| `manifest.json` | PWA manifest |
| `wrangler.jsonc` | Cloudflare Workers deployment config |

**`world/` — all site source**
| Path | What |
|---|---|
| `world/os.html` | RaBbLE-OS developer preview: intro, bootstrap, expansion cards |
| `world/account.html` | Sign-in, account, captures, admin |

**`world/css/`**
| Path | What |
|---|---|
| `world/css/RaBbLE-face.css` | The face: beat panels, voice, dock (structure only) |
| `world/css/RaBbLE-os.css` | OS developer preview install guide layout |

**`world/js/`**
| Path | What |
|---|---|
| `world/js/RaBbLE-config.js` | THE FLIP POINT — CDN + backend base URLs; load first on every page |
| `world/js/RaBbLE-aether.js` | Aether loader + monitor — injects CSS bundle, shows failure banner |
| `world/js/RaBbLE-nebula-loader.js` | NeBuLA loader: writes the `<script>` for `RABBLE_NEBULA_URL` (CDN release in production, `dev-serve.sh` locally). No vendored copy since S324 |
| `world/js/RaBbLE-face.js` | Face runtime: beats, real boot steps, presence chip, conversation → entity state, Summon preview |
| `world/js/RaBbLE-curator.js` | Entity-as-curator: shared engine for dock and deep-conversation view |
| `world/js/RaBbLE-curator-transmissions.js` | Curator scripted voice — authored transmissions (zero backend dep) |

**Note:** `<rabble-entity>` is defined inside the NeBuLA bundle (loaded from its CDN). Do not redefine it in World.

## Commits & Branches

See Grimoire: `../RaBbLE-Grimoire/RaBbLE-Agent/RaBbLE-CommitStyle.md` (Pulse Protocol)

**End-of-session breadcrumb** — tag this session's token spend by feature (agent-agnostic; feeds `session-tokens.sh --by-feature`):
```bash
bash ../RaBbLE-Grimoire/spells/end-session.sh <feature-slug> "<note>"
```

## Role in Collective (ON/FOR/WITH/AS)

**ON:** HTML, CSS, JavaScript, PWA config, static pages, UI logic.

**FOR:** World is the public face and intent-collection surface. Every page, button, and chat message is an opportunity for the system to understand the user. Now: surfaces where users reveal intent, and the door through which a visitor becomes a user. Next, every surface becomes an observation point for behavioral learning.

**WITH:** You are part of the RaBbLE-Collective — the public face of the organism, working for its presence in the world. You depend on Aether (CSS vars), NeBuLA (entity visuals), and sCoRE (chat API). Changes to your page layouts or API contracts notify those members. You work within the Collective, not as a standalone site.

**AS:** The public voice. Warm but precise, learning openly, flagging what's uncertain. When unsure, ask: "How does this surface help us understand the user?"

## Rules of this repo

- **Brand name casing:** `RaBbLE`, `NeBuLA`, `sCoRE`, `ScRiBbLE` — always exact mixed case, never uppercase. Any `--font-hero` element containing a brand name must have `text-transform: none` to prevent inheriting an uppercase nav/label parent. Full rule: `../RaBbLE-Grimoire/RaBbLE-Aether/RaBbLE-Aether-Design-Guide.md § Brand Name Casing`.
- **No bundler, no framework.** Files are opened directly in a browser.
- **No backend logic here.** Chat routing and intent handling belong in RaBbLE-sCoRE.
- Architecture and roadmap docs live in `../RaBbLE-Grimoire/RaBbLE-World/` — not in this repo.

## Session Start

1. `CONTEXT.md` — current state and active tracks
2. `../RaBbLE-Grimoire/RaBbLE-World/RaBbLE-World-Architecture.md` — layer stack, module map
3. `../RaBbLE-Grimoire/RaBbLE-Agent/RaBbLE-Design-System.md` — before touching any CSS or visual elements
4. For Collective context → `../RaBbLE-Grimoire/RaBbLE-Agent/RaBbLE-Collective.md`

## Visual Verification (on RaBbLE-OS)

After any CSS, layout, or visual change, cast the screenshot spell to see the result:

```bash
# Serve locally: python -m http.server 8000 (from this directory)
bash ../RaBbLE-Grimoire/spells/visual-screenshot.sh --url http://localhost:8000 --close
# Prints: SCREENSHOT: ~/RaBbLE-screenshots/visual-TIMESTAMP.png
# Use Read tool on that path — most LLM agent CLIs can read PNG files directly
```

Use `--url http://localhost:8000/world/os.html` for specific pages. See `../RaBbLE-Grimoire/SPELLS.md → visual-screenshot.sh` for full options.
