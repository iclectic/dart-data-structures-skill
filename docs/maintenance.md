# Maintenance

## What to monitor

| Surface | Watch for | Action |
| --- | --- | --- |
| Dart SDK | New stable releases; breakage vs documented baseline **3.14.2** | Update `references/sources.md`, CI matrix, and lab notes; re-run tests/benchmarks |
| Agent Skills specification | Frontmatter / packaging changes | Adjust `SKILL.md`, `agents/openai.yaml`, Claude zip layout |
| `collection` package | API / `PriorityQueue` behaviour changes | Update references and labs |
| `test` / `benchmark_harness` | Runner or reporting changes | Update scripts and CI |
| Flutter docs (performance / isolates) | Guidance shifts affecting the performance bridge | Update `docs/flutter-performance-bridge.md` |
| Host products (Codex, Claude Code, Grok Build) | Skills install paths | Update `docs/compatibility.md` and mark tested vs documented |

## Agent restrictions

Coding agents working in this repository **must not**:

1. **Merge their own pull requests** without explicit human authorisation.
2. **Publish** packages to pub.dev, npm, or skill marketplaces without authorisation.
3. **Enable GitHub Pages** or change org/repo publishing settings without authorisation (a workflow file may exist as a draft path only).
4. **Fabricate** stars, download counts, screenshots, or benchmark numbers.
5. **Force-push** shared branches unless a human explicitly requests it under an incident process.

Agents **may** create feature branches, commits, and (when instructed) open PRs for human review.

## Release hygiene

- Bump `metadata.version` in `SKILL.md` and record notes in `CHANGELOG.md`.
- Keep British English in prose; preserve Dart API identifiers unchanged.
- Re-run `node scripts/check-env.mjs` and decision-engine smoke flags before tagging.
- If benchmarks are published, attach environment metadata and evidence labels.

## Ownership boundaries

- `assets/engine` and `assets/scenarios` are owned by the visualisation vertical slice — do not casually overwrite.
- `tools/dds_lab` educational APIs may diverge from SDK types; document divergences in references.
