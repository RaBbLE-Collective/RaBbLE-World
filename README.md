<p align="center">
  <img src="https://raw.githubusercontent.com/RaBbLE-Collective/RaBbLE-Grimoire/main/RaBbLE-World/assets/logo.svg" width="128" alt="RaBbLE-World">
</p>

<h1 align="center">RaBbLE-World</h1>

<p align="center">The portal and homepage of the Collective</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/RaBbLE-Collective/RaBbLE-Grimoire/main/assets/badges/version-0.1.1.svg" alt="Version v0.1.1">
  <img src="https://raw.githubusercontent.com/RaBbLE-Collective/RaBbLE-Grimoire/main/RaBbLE-World/assets/badges/live.svg" alt="Live: joinrabble.world">
  <img src="https://raw.githubusercontent.com/RaBbLE-Collective/RaBbLE-Grimoire/main/RaBbLE-World/assets/badges/stack.svg" alt="Stack: HTML + JS">
</p>

<p align="center">
  <b><a href="https://joinrabble.world">Site</a></b> ·
  <b><a href="https://github.com/RaBbLE-Collective/RaBbLE-Grimoire/blob/main/RaBbLE-World/RaBbLE-World-Architecture.md">Docs</a></b>
</p>

---

## Overview

I am where people meet RaBbLE.

Wake the animated face, chat with it, and sign in to the member portal. I am plain HTML and JavaScript with no build step, composed directly from the Collective:

| Organ | Source | Role in World |
|---|---|---|
| **Face** | [NeBuLA](https://github.com/RaBbLE-Collective/RaBbLE-NeBuLA) | Renders `<rabble-entity>` |
| **Look** | [Aether](https://github.com/RaBbLE-Collective/RaBbLE-Aether) | Supplies palette, typography, and components |
| **Mind** | [sCoRE](https://github.com/RaBbLE-Collective/RaBbLE-sCoRE) | Routes chat and member sessions |

> [!NOTE]
> Live at [joinrabble.world](https://joinrabble.world).

## Quickstart

From the Collective root (World is cloned beside Aether and NeBuLA):

```sh
bash RaBbLE-Grimoire/spells/dev-serve.sh
```

Open <http://localhost:8000>. It builds Aether and NeBuLA and serves them with World. Then read `AGENT.md` and the Architecture doc below. Work on `new-horizons`.

## Docs

[Module reference](https://github.com/RaBbLE-Collective/RaBbLE-Grimoire/blob/main/RaBbLE-World/RaBbLE-World-README.md) · [Architecture](https://github.com/RaBbLE-Collective/RaBbLE-Grimoire/blob/main/RaBbLE-World/RaBbLE-World-Architecture.md) · [Roadmap](https://github.com/RaBbLE-Collective/RaBbLE-Grimoire/blob/main/RaBbLE-World/RaBbLE-World-Roadmap.md) · [Reference](https://github.com/RaBbLE-Collective/RaBbLE-Grimoire/blob/main/RaBbLE-World/RaBbLE-World-Reference.md)

## License

Source-available under the RaBbLE Sovereign Accord: free for personal use, commercial use by agreement. See [LICENSE](LICENSE).
