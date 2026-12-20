# Atlas Reign — Alpha release preparation

## Candidate identity

- Candidate version: `0.1.0-alpha.1`
- Source branch: `world-dominion`
- Validated baseline commit: `55951ec32d2bb03342a61561467851447b56f05d`
- CI run: [run #10](https://github.com/senpaiparsa008/atlas-reign/actions/runs/50633482009)
- CI result: **success** (build, lint, formatting, generated maps, and all three test shards).

This identifies the source baseline that passed CI. It is not a claim that a public server has been deployed.

## What the first Alpha is for

The first Alpha is a controlled preview of the current playable fork and its interface improvements. The candidate includes the Atlas Reign branding, English and Persian localization, Theme Studio, improved lobby setup summary, recent-map selection, and the initial rail-market/economy integration.

The Alpha should be treated as an early test build. Larger roadmap items such as a complete diplomacy layer, deeper country-management systems, and a fully independent offline mode are not release promises for this candidate.

## Build a downloadable container candidate

The workflow **Actions → Alpha candidate → Run workflow** builds the production Docker image from the selected `world-dominion` branch, checks that the image contains the server bundle and startup files, and uploads a compressed image artifact plus a manifest.

1. Select the `world-dominion` branch.
2. Keep the version at `0.1.0-alpha.1` for the first candidate.
3. Run the workflow and wait for its result.
4. Download the `atlas-reign-alpha-0.1.0-alpha.1` artifact from that run.

The image can be loaded on a Docker host with:

```bash
gunzip -c atlas-reign-alpha-image.tar.gz | docker load
```

The artifact is a build candidate only. The workflow does not publish an image to a registry, configure DNS, create secrets, or deploy a server.

## Local browser preview

For a quick development preview, use the repository's supported Node/npm versions and lockfile workflow:

```bash
npm install --global --ignore-scripts npm@12.1.0
npm run inst
SKIP_BROWSER_OPEN=true VITE_HOST=lan npm run dev
```

The development server uses the local development configuration. It is useful for checking the interface and client behavior, but it does not prove that a public multiplayer deployment is configured.

## Deployment prerequisites

Do not expose the container publicly until all of these are decided and configured:

- A domain and HTTPS termination/reverse proxy, including WebSocket upgrade support.
- A compatible API/JWKS endpoint for the chosen `DOMAIN`. The server derives its JWT issuer from `DOMAIN` and requests `https://api.<DOMAIN>/.well-known/jwks.json`; an arbitrary new domain will not work until its API side exists.
- Server environment values such as `GAME_ENV`, `DOMAIN`, `GIT_COMMIT`, `TURNSTILE_SITE_KEY`, `API_KEY`, `INSTANCE_LETTER`, and `NUM_WORKERS`, with valid values for the target environment.
- Turnstile site configuration for the Alpha hostname.
- A deployment owner and a private, least-privilege method for storing runtime secrets. Never commit real keys to the repository or place them in an artifact.
- A rollback procedure and a separate test hostname so Alpha does not replace any existing game service.

The existing upstream Deploy and Release workflows are not a fork deployment solution: they are guarded for the original `openfrontio/OpenFrontIO` repository and rely on that project's hosts, registry, secrets, and private Gatekeeper checkout. Do not remove that guard or point this fork at upstream production infrastructure.

## Acceptance checklist

### Automated checks

- [x] CI build and TypeScript checks passed on the validated baseline.
- [x] Lint passed.
- [x] Formatting check passed.
- [x] Generated-map check passed.
- [x] All three test shards passed.
- [ ] Alpha candidate Docker build and container-content smoke check passed.

### Before public testing

- [ ] Confirm the Alpha API/JWKS and hostname configuration.
- [ ] Start the container with the intended Alpha-only environment.
- [ ] Verify `/api/health` and `/commit.txt` over HTTPS.
- [ ] Test creating and joining a multiplayer lobby from two separate browser sessions.
- [ ] Test reconnecting to a game and WebSocket routing.
- [ ] Check Persian/English switching, Theme Studio persistence, recent maps, and rail-economy display.
- [ ] Check desktop and mobile layouts.
- [ ] Confirm logs contain no secrets and that rollback restores the previous image.

## Licensing and attribution

Keep the existing AGPL-3.0 source obligations, asset licensing, copyright notices, and upstream attribution. Network-accessible modified versions must comply with the applicable AGPL-3.0 terms. See the repository's `LICENSE`, `LICENSE-ASSETS`, and `LICENSING.md`.
