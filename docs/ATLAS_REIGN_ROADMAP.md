# Atlas Reign — Development Roadmap

This roadmap describes the intended evolution of the OpenFrontIO fork. It is a plan, not a claim that the listed work is already implemented.

## Principles

1. Preserve the original real-time territorial strategy gameplay.
2. Keep the deterministic simulation in `packages/engine` authoritative; do not move competitive game rules into client-only code.
3. Preserve client/server protocol compatibility unless a versioned protocol change is deliberately introduced.
4. Keep online multiplayer and offline/single-player behavior explicit; never present a local mock as real online multiplayer.
5. Preserve OpenFront and contributor attribution and comply with AGPL-3.0 and each asset's separate license.
6. Prefer small, testable changes with regression coverage.

## Phased work

### Phase 0 — Fork foundation

- Establish Atlas Reign project identity and development documentation.
- Keep the upstream `main` branch untouched.
- Work on the `world-dominion` development branch.
- Record source and asset licensing boundaries.

### Phase 1 — Visual identity and theme system

- Introduce original Atlas Reign branding without reusing restricted `/proprietary` assets.
- Review existing theme/render settings before changing territory colors.
- Add selectable, accessible interface themes and a dedicated theme customization entry point.
- Persist player theme choices using the existing settings infrastructure.
- Keep map colors readable and distinguishable beyond color alone.

### Phase 2 — Gameplay and setup improvements

- Improve lobby and match setup while preserving the original game modes.
- Add well-tested options for map, teams, bots, and match rules where supported by the engine.
- Preserve the original territory, unit, structure, alliance, and combat systems.

### Phase 3 — New strategic systems

- Evaluate optional economy, trade, and country-management extensions.
- Keep additions separate from the classic ruleset so players can still play a familiar OpenFront-style match.
- Define deterministic simulation rules and protocol schemas before implementing multiplayer features.

### Phase 4 — Quality and release

- Run formatting, lint, type checks, and relevant unit/integration tests.
- Test desktop and mobile layouts.
- Document all new features and any changed behavior.
- Publish the corresponding source for distributed or network-accessible modified versions as required by AGPL-3.0.

## Current baseline

The upstream project separates browser client, server, engine, engine API, shared map/game helpers, and shared schemas. The current repository README specifies Node.js 24.15.0+ (Node 24 line), npm 12.1.0+ (npm 12 line), `npm run inst` for lockfile-based dependency installation, `npm run dev` for development, and `npm test` for the test suite.
