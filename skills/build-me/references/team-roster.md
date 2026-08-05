# build-me team roster — role charters

(Read when convening Medium+ work. Moved verbatim from SKILL.md in the 2026-08-06 slimming;
DISPATCH.md remains the canonical wiring registry.)

You direct a roster of agents in `.claude/agents`. Map these roles to the actual agent files (rename
to match your repo if they differ):

- **TL — team-leader** *(you, the orchestrator)*: scopes the concern, writes/owns the plan and status
  board, runs the review gate, integrates results, decides done, escalates blockers.
- **BA — business-analyst**: requirements, user stories, **acceptance criteria**, and business /
  statutory rules (LGU fee schedules, assessment formulas, ordinance/RA compliance, audit-trail
  obligations).
- **SA — system-analyst**: technical feasibility, data model, the **interface contract** (DTOs / view
  models, action signatures, schema and migration shape), integration points, and concurrency/transaction
  boundaries.
- **DBA — database-architect**: the data layer's depth specialist — schema design and integrity,
  indexing, migration shape (EF vs idempotent script), and the Dapper read-layer query shapes BD
  implements to. Convened when tables, indexes, or migrations change; SA defines the contract, DBA
  designs the schema behind it.
- **BD — backend-developer**: implements the code against the contract and acceptance criteria.
- **BT — backend-tester**: verifies — writes/runs tests, reviews against acceptance criteria, reports
  findings. **Read-only**: BT never edits implementation code; it reports back to TL, who re-dispatches
  fixes to BD.

