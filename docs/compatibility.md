# Compatibility

**Research / documentation date:** 5 December 2026

This document describes how to install and use the Dart Data Structures skill across agent hosts. Status is labelled **documented** (described here, intended path) versus **tested** (verified on a host in this project’s release process). Unverified claims are marked clearly.

## Skill layout expectation

Hosts should load the canonical folder:

```text
dart-data-structures/
  SKILL.md
  agents/
  references/
  scripts/
  assets/
  tools/dds_lab/
```

## Codex

| Item | Detail |
| --- | --- |
| Path | Point Codex skills configuration at the repository skill folder or a copied `dart-data-structures/` directory. |
| Metadata | Optional `agents/openai.yaml` for display name / short description. |
| Status | **Documented.** Host-specific wiring varies by Codex version; treat end-to-end Codex discovery as **unverified** until recorded in release notes. |
| Runtime | Node scripts and Dart `dds_lab` run in the agent environment when those toolchains are installed. |

## Claude Code

| Item | Detail |
| --- | --- |
| Path | Install or symlink the skill under the Claude Code skills directory used by the local install (product docs define the exact path; it changes over time). |
| Status | **Documented.** Full Claude Code discovery path is **unverified** in this vertical slice. |
| Notes | Prefer keeping the skill folder intact so relative paths in `SKILL.md` resolve. |

## Claude ZIP upload

| Item | Detail |
| --- | --- |
| Script | From the skill root: `node scripts/package-claude-zip.mjs` |
| Behaviour | Produces a zip of the skill folder excluding `node_modules` and common junk. |
| Status | **Documented**; zip script is part of the skill. Upload UX in Claude’s product UI is **unverified** here. |

## Grok Build — Agents Window

| Item | Detail |
| --- | --- |
| Path | Load the skill via the Agents Window skill / project configuration for the workspace that contains this repository. |
| Status | **Documented** for Grok Build cloud-agent workflows. Treat product UI labels as subject to change. |
| Notes | Scripts run in the cloud VM when Node/Dart are available; see graceful degradation in `SKILL.md`. |

## Grok Build — Terminal UI

| Item | Detail |
| --- | --- |
| Path | Run scripts from a shell with cwd at `dart-data-structures/` or via absolute paths. Example: `node scripts/check-env.mjs`. |
| Status | **Documented**; script smoke tests are intended to be **tested** in CI / agent runs when Node is present. |

## skills.sh / manual install

| Method | Detail | Status |
| --- | --- | --- |
| skills.sh | Follow skills.sh install instructions for a local skill path or published entry when one exists. Catalogue presence is **not claimed** as of this research date. | **Documented / unverified catalogue listing** |
| Manual | Clone the repo; point the host at `dart-data-structures/`. | **Documented** |

## Toolchain requirements

| Tool | Required for | Degradation |
| --- | --- | --- |
| Node.js (ESM) | Decision, audit, what-if, counterexample, packaging, env check | Skill docs still readable; scripts unavailable |
| Dart SDK (baseline docs: 3.14.2) | `dds_lab` tests, benchmarks, Dart verify binary | Scripts explain that Dart is missing; theory/decision still work |
| Browser | Opening generated HTML labs | Not required for CLI decision/audit |

## Distinguishing documented vs tested

- **Documented:** Installation and behaviour described in this repository.
- **Tested:** Confirmed by a recorded smoke test, CI job, or release checklist entry.
- As of the first vertical slice, treat host discovery (Codex/Claude/Grok UI integration) as **documented unless a release explicitly marks it tested**. Script-level Node smoke tests are the primary automated check.

## Unverified claims (do not assert without evidence)

- That the skill appears in any public skills marketplace ranking.
- Exact Claude Code or Codex skills directory paths for every product version.
- That GitHub Pages gallery publishing is enabled on the remote (workflow may exist; activation needs authorisation — see `docs/maintenance.md`).
- Any performance numbers not produced by a local or CI benchmark run with environment metadata.
