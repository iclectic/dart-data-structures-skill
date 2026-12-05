# Contributing

Thank you for improving the Dart Data Structures skill.

## Language and identifiers

- Prose uses **British English** (optimisation, visualisation, behaviour, favour, labelled).
- Preserve Dart API identifiers exactly (`List`, `LinkedHashMap`, `hashCode`, …).

## Evidence honesty

- Do not fabricate benchmarks, stars, download counts, or screenshots.
- Label claims using the evidence model in `docs/evidence-model.md`.
- Prefer updating `docs/implementation-status.md` when shipping status changes.

## Development

```bash
cd dart-data-structures
node scripts/check-env.mjs
node scripts/decision.mjs --help

cd tools/dds_lab
dart pub get
dart test
```

Do not overwrite `dart-data-structures/assets/engine` or `assets/scenarios` unless you are intentionally working on the visualisation vertical slice.

## Pull requests

- Keep changes focused; update `CHANGELOG.md` for user-visible work.
- Agents must **not** merge their own PRs or publish packages without human authorisation (`docs/maintenance.md`).
- Enabling GitHub Pages or marketplace publishing requires authorisation.

## Licence

Contributions are accepted under the MIT licence (see `LICENSE`).
