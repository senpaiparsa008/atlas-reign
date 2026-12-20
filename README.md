# Atlas Reign

**Atlas Reign** is an independent, community-developed fork of [OpenFrontIO](https://github.com/openfrontio/OpenFrontIO), an open-source, browser-based real-time strategy game focused on territorial control, expansion, and alliances.

The goal of this project is to preserve the original game's core real-time strategy experience while developing a distinct identity and carefully scoped improvements. The first development priorities are a dedicated visual theme system, clearer game setup, and quality-of-life improvements that do not compromise the deterministic simulation or multiplayer compatibility.

## Upstream project and attribution

This repository is a fork of [openfrontio/OpenFrontIO](https://github.com/openfrontio/OpenFrontIO). OpenFrontIO itself credits [WarFrontIO](https://github.com/WarFrontIO). Atlas Reign retains the upstream attribution and required copyright notices; this project is not affiliated with or endorsed by OpenFront Inc.

The in-game copyright notices for **© OpenFront and Contributors** must remain visible as required by the upstream project.

## Licensing

- Source code is licensed under **GNU Affero General Public License v3.0 (AGPL-3.0)**. Modified source code and network-accessible modified versions must comply with the applicable AGPL-3.0 obligations.
- Assets under `/resources` are licensed under **Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)** and require attribution to OpenFront or OpenFront Inc.
- Assets under `/proprietary` and assets served from OpenFront's external services are restricted. Do not copy, modify, or redistribute them outside the permissions granted by their applicable license.
- Keep the original `LICENSE`, `LICENSE-ASSETS`, `LICENSING.md`, and required attribution notices intact.

See [LICENSE](LICENSE), [LICENSE-ASSETS](LICENSE-ASSETS), and [LICENSING.md](LICENSING.md) for the full terms.

## Development requirements

- Node.js **24.15.0 or newer in the Node 24 release line**
- npm **12.1.0 or newer in the npm 12 release line**
- A modern web browser

Install dependencies using the repository's guarded lockfile workflow:

```bash
npm run inst
```

Start the client and development server:

```bash
npm run dev
```

Run the test suite:

```bash
npm test
```

Do not replace `npm run inst` with an unrestricted `npm install` / `npm i`; follow the upstream dependency policy documented in the repository.

## Project architecture

- `src/client` — browser client, interface, input, and rendering.
- `src/server` — multiplayer server, lobbies, matchmaking, and server services.
- `packages/engine` — deterministic game simulation.
- `packages/engine-api` — engine contracts, schemas, and worker protocol.
- `packages/engine-lib` — shared simulation and map helpers.
- `packages/shared` — shared client/server utilities and schemas.
- `resources` — open game assets, maps, and localization data.

## Atlas Reign development roadmap

See [docs/ATLAS_REIGN_ROADMAP.md](docs/ATLAS_REIGN_ROADMAP.md) for the planned development sequence and compatibility principles.

## Alpha candidate

The first controlled Alpha candidate is tracked in [docs/ALPHA_RELEASE.md](docs/ALPHA_RELEASE.md). It documents the validated baseline, candidate-image workflow, deployment prerequisites, and pre-release acceptance checklist. A successful CI run is not the same as a public deployment.
