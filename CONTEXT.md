# CONTEXT.md: RaBbLE-World

```
epoch: 0 | status: live at joinrabble.world, deploys from main | reconciled: 2026-11-24 (S364)
```

The public face: static HTML, no bundler, no framework. World holds structure and state. Everything seen comes from Aether (CSS) and NeBuLA (drawing), loaded from their CDNs.

## Pages

| Page | What | Entity |
|---|---|---|
| `index.html` | the face: Arrive, Boot, Meet, Summon, Enter; chat with sCoRE | `<rabble-entity>` |
| `world/account.html` | sign-in, account, captures, admin | `<rabble-entity>` |
| `world/os.html` | RaBbLE-OS developer preview; the model thin page (14 lines of its own CSS) | none |

Next, planned and not started: the portal page (`../RaBbLE-Grimoire/log/plans/Portal-Plan.md`).

## How a page loads

`RaBbLE-config.js` first: the one place URLs are decided. Then `RaBbLE-aether.js` (injects the stylesheet, shows a banner if it fails), then `RaBbLE-nebula-loader.js` where a page draws. Production pins the CDN releases (`v0.1.1-rc.1` on new-horizons, so dev.joinrabble.world; main keeps `v0.1.0` until the release); localhost uses the working trees through `dev-serve.sh`. There is no vendored copy.

## Rules of the house

- Page CSS is layout only. A colour, border, font, shadow, `@keyframes` or canvas in a page is a bug: it belongs in Aether or NeBuLA. `python3 ../RaBbLE-Grimoire/spells/design-lint.py --list RaBbLE-World`
- `backend="nimbus"` since S367 (NeBuLA v0.1.1-rc.1 pinned); `alive` is only an alias now. The page and the pin move together: v0.1.0 has no `nimbus`.
- Never redefine `<rabble-entity>` here. No backend logic here.
- `main` deploys production: pull request from `new-horizons`, never a direct push.

## Read next

1. `AGENT.md`: rules and the file map
2. `../RaBbLE-Grimoire/RaBbLE-Agent/RaBbLE-Design-System.md`: before any CSS
3. `../RaBbLE-Grimoire/RaBbLE-World/RaBbLE-World-Roadmap.md`
4. How it got here: `../RaBbLE-Grimoire/RaBbLE-World/RaBbLE-World-Context-History.md`
