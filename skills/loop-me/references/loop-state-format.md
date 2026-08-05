# LOOP-STATE.md format — the state-handoff file

(Read when writing or resuming a Medium/Large batch's state file. Moved verbatim from SKILL.md in
the 2026-08-06 slimming.)

Medium/Large batches keep this file in the project root so any attempt, session, or agent can pick
up where the last left off. Produce it in exactly this shape:

```markdown
# LOOP-STATE — batch: dashboard cleanup (started 2026-07-02)

## Run
- Run ID: loop-2026-07-02-a · Pre-run HEAD: 4f2a9c1
- Budget: dispatches 7/40 · wall-clock ceiling 4h

## Queue
| ID | Concern                                      | Tier   | Route       | Provenance  | Attempts | Status     |
|----|----------------------------------------------|--------|-------------|-------------|----------|------------|
| T1 | Incoming-document count wrong on dashboard   | Small  | fix-me      | user-intake | 1/3      | passed     |
| T2 | Add "released" status to document lifecycle  | Medium | build-me    | user-intake | 2/3      | active     |
| T3 | Reshuffle the reports page layout            | Medium | redesign-me | user-intake | 0/3      | queued     |
| T4 | Export queue to PDF                          | Small  | —           | user-intake | 0/3      | dropped    |

## Attempt log

### T2 — attempt 1 (failed)
- **Tried:** build-me added the status to the enum and transition table; migration applied.
- **Verified:** build-me BT report — 2 fail: released documents still appear in the active queue
  view; the "for release" → "released" transition is not enforced.
- **Handed to next attempt:** the queue view filters on `IsActive`, which the new status never
  sets — target the projection/query layer, not the enum. Different layer, same route.

### T4 — dropped at human checkpoint
- Out of scope for this batch per the human (2026-07-02); revisit after the reports rework.
```

Statuses: `queued` | `active` | `passed` | `unresolved` | `dropped` | `blocked` (`blocked` = a
`blocked-on-fact` park awaiting the human's answer — it is terminal for this run). `Provenance` is
the §0 instruction-source tag: `user-intake` rows auto-execute on resume; `agent-derived` /
`external-content-derived` rows do not. `Attempts n/3` counts attempts *started* — `active 2/3`
means attempt 2 is in progress; a first-try success reads `passed 1/3`. Small batches keep the
same queue table in-thread instead of a file; the columns and statuses are identical.
