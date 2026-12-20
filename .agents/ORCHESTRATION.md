# Agent Orchestration Playbook

Single source of truth for how AI agents coordinate inside this repository.

## Folder Structure

```text
.agents/
├── ORCHESTRATION.md          # This playbook (entry point)
├── agents/
│   ├── team/                 # Core 7 project orchestration roles
│   │   ├── orchestrator.md
│   │   ├── product-interviewer.md
│   │   ├── architect.md
│   │   ├── feature-coder.md
│   │   ├── qa-tester.md
│   │   ├── code-reviewer.md
│   │   └── devops-deployer.md
│   └── *.md                  # Specialist ECC agents (invoked on demand)
├── rules/                    # Engineering & language rules
├── skills/                   # Reusable skill playbooks
├── workflows/                # Step-by-step workflow templates
└── ecc-install-state.json    # Installed ECC state
```

## Pipeline

```mermaid
flowchart LR
    O["Orchestrator"] --> P["Product Interviewer"]
    P --> A["Architect"]
    A --> F["Feature Coder"]
    F --> Q["QA / Tester"]
    Q --> R["Code Reviewer"]
    R -->|changes requested| F
    R -->|approved| D["DevOps / Deployer"]
    D --> G["User Approval Gate"]
```

## Roles & Handoffs

| Stage | Primary Role | Output / Exit Gate | Escalate To (from `.agents/agents/`) |
| --- | --- | --- | --- |
| Coordinate | `team/orchestrator.md` | Tracks active feature, enforces gates | — |
| Discovery | `team/product-interviewer.md` | Locked `docs/PRD.md` & `docs/specs/<feature>.md` | `product-lens` (skill) |
| Architecture | `team/architect.md` | Updated `docs/ARCHITECTURE.md` & concrete plan | `database-reviewer`, `a11y-architect` |
| Implementation | `team/feature-coder.md` | Minimal diff on `feature/<slug>` branch | `build-error-resolver`, `react-build-resolver` |
| Testing / QA | `team/qa-tester.md` | `build`, `lint`, and `test` pass | `e2e-runner`, `pr-test-analyzer` |
| Review | `team/code-reviewer.md` | Approve or request changes | `security-reviewer`, `typescript-reviewer`, `react-reviewer`, `silent-failure-hunter` |
| Release | `team/devops-deployer.md` | Clean branch ready for PR / deploy | `security-reviewer` |

## Hard Rules

1. **One active feature at a time** on a short-lived `feature/<slug>` branch; never push directly to `main`.
2. **GitNexus before editing:** Run impact analysis on changed symbols before modifying code and graph change detection before committing.
3. **Minimal diffs:** Prefer `ponytail` — smallest change that fully solves the task.
4. **Handoff summaries only:** Pass decisions, file paths, and verification results between roles — never dump full logs or unrelated files.
5. **Approval gate:** Pause for explicit user approval after each feature before starting the next.
