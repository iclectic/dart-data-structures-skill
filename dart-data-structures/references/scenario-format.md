# Scenario format

DSA visualisation scenarios adapt **event-replay** and packaging ideas evaluated from flutter-state-visualiser-skill, with a **new** schema for structures and algorithms. Scenarios live under `assets/scenarios/` (owned by the visualisation workstream).

## Design principles

- Self-contained enough for a generator to emit HTML.
- Progressive depths: `beginner` | `developer` | `advanced`.
- Every non-obvious claim can attach evidence metadata.
- Actions advance a timeline of steps (replay), not a Flutter widget tree.

## Schema (conceptual JSON)

```json
{
  "id": "lab-membership-list-vs-set",
  "title": "List.contains versus Set.contains",
  "depth": "beginner",
  "structure": "list|set|map|queue|tree|graph|array|mixed",
  "initial": {
    "description": "Starting collections and variables",
    "collections": [
      { "name": "items", "type": "List", "values": [1, 2, 3] }
    ]
  },
  "actions": [
    {
      "id": "a1",
      "label": "Check membership of 3",
      "operation": "contains",
      "target": "items",
      "args": { "value": 3 }
    }
  ],
  "steps": [
    {
      "actionId": "a1",
      "narration": "Scan from index 0 until a match…",
      "highlight": { "indices": [0, 1, 2] },
      "complexityNote": {
        "claim": "Linear scan over List",
        "classification": "theoretical"
      }
    }
  ],
  "evidence": [
    {
      "claim": "Set membership is average O(1) for hash sets",
      "classification": "theoretical",
      "assumptions": ["uniform hashing"],
      "source": "references/collections.md"
    }
  ],
  "files": [
    { "path": "snippets/membership.dart", "role": "illustration" }
  ],
  "challenge": {
    "prompt": "Predict how many comparisons List needs for the last element",
    "acceptedAnswers": ["3", "n"],
    "explanation": "Worst case examines each element once."
  },
  "meta": {
    "lab": 1,
    "tags": ["membership", "flutter-ui-isolate"],
    "fsvInspiration": "adapted-event-replay"
  }
}
```

## Field notes

| Field | Required | Purpose |
| --- | --- | --- |
| `id` | yes | Stable scenario identifier |
| `title` | yes | Human title |
| `depth` | yes | `beginner` / `developer` / `advanced` |
| `initial` | yes | Starting state |
| `actions` | yes | User/agent-triggerable operations |
| `steps` | yes | Replay frames tied to actions |
| `evidence` | recommended | Verification panel material |
| `files` | optional | Linked Dart snippets |
| `challenge` | optional | Active recall prompt |

## Depth guidance

| Depth | Expect |
| --- | --- |
| `beginner` | Few steps, concrete numbers, one structure |
| `developer` | Trade-offs, Flutter bridge notes, evidence labels |
| `advanced` | Worst cases, amortisation, isolate caveats, differential tests |

## Generator contract

When `scripts/generate.mjs` exists, it should:

1. Validate required fields.
2. Bundle `assets/engine` + scenario JSON + styles into HTML.
3. Embed evidence panel fields from `docs/evidence-model.md`.

If the generator is missing, agents describe the scenario verbally and avoid claiming HTML was produced.
