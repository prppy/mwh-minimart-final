# Project rules

How we work together on the minimart app. These rules apply to everyone who contributes, and to any AI assistant they use.

## Approvals

The **author** is the person making the change. A **reviewer** is any other contributor.

1. **Spec:** a reviewer agrees to it before anything is built.
2. **Pull request:** a reviewer approves it before it is merged.

### Working with an AI assistant

The author is responsible for what their assistant writes. The assistant must:

- show the author each change, and wait for a yes, before it commits
- wait for the author's yes before it opens a pull request
- work in the author's own checkout, on the change's branch

## Docs

| Level | Question it answers | File | Changes when |
| --- | --- | --- | --- |
| 1. Project rules | How do we work? | `docs/rules.md` | A working rule changes |
| 2. Product map | What does the app have, and what is missing? | `docs/product.md` | A feature is added or its status changes |
| 3. Feature spec | What must this feature do? | `docs/features/feat-<name>.md` | Behaviour changes |
| 4. Change plan | How will we build this change? | `docs/changes/<ticket>-<description>.md` | Large changes only |

- A feature spec describes behaviour, not code. It has a purpose, requirements, acceptance checks, what is missing or wrong, what is not included, and open questions. [Cart and checkout](features/feat-cart.md) is the example to copy.
- Name a feature spec `feat-` plus a short name, such as `feat-access` or `feat-voucher`. The [product map](product.md) lists the name for each feature.
- Each requirement has an ID, such as `ACCESS-3`, and a status: Planned or Built. IDs are never reused.
- A change plan covers the approach, database changes, tasks, release steps and risks. It is a record of one change and is not updated after the change ships.
- When a feature changes, update its spec in the same pull request. A new feature gets a new spec before it is built.
- **Missing or wrong** lists known gaps. When the team decides to close one, add a requirement marked Planned, and remove the gap once it is Built.

## From idea to merge

1. Open a GitHub issue for the change.
2. Create a branch named after the issue, and work in that branch.
3. Add or edit the requirements in the feature spec, marked Planned. Large changes also get a change plan.
4. A reviewer agrees to the spec.
5. Build it, with tests named after the requirement IDs.
6. The author checks the finished change against each requirement.
7. Commit, then open a pull request that lists each requirement and how it was checked. Spec and code go in the same pull request, which marks the requirements Built.
8. A reviewer approves it, then it is merged.

| Size of change | Example | Spec edit | Change plan |
| --- | --- | --- | --- |
| Small: behaviour stays as specified | Fix a typo or a layout bug | No | No |
| Normal: one feature behaves differently | Show recent transactions on the profile | Yes | No |
| Large: several features, the database or permissions | Access control | Yes | Yes |

A small change skips the spec step. It still needs a reviewer before it is merged.

## Packages

Use pnpm, not npm, in both `client/` and `server/`.

| Instead of | Use |
| --- | --- |
| `npm install` | `pnpm install` |
| `npm install <package>` | `pnpm add <package>` |
| `npm run <script>` | `pnpm <script>` |
| `npx <tool>` | `pnpm exec <tool>` if it is installed in the project, otherwise `pnpm dlx <tool>` |

Commit `pnpm-lock.yaml`, not `package-lock.json`.

## Branches

Format: `<type>/<ticket>-<description>`, for example `feature/61-show-recent-transactions`.

| Type | Use for |
| --- | --- |
| `feature/` | New features and functionality |
| `bugfix/` | Non-critical bug fixes |
| `hotfix/` | Critical production fixes |
| `release/` | Production release preparation |
| `docs/` | Documentation updates |
| `refactor/` | Code restructuring |
| `test/` | Test additions or updates |
| `chore/` | Maintenance tasks |

- Use lowercase with hyphens.
- Include the ticket or issue ID when there is one.
- Keep descriptions brief and clear.
- Use present tense verbs.

## Commits

Format: `<type>[<scope>]: <subject>`, for example `fix(auth): resolve login issue with OAuth token`.

| Type | Use for |
| --- | --- |
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation changes |
| `style` | Formatting or whitespace |
| `refactor` | Code restructuring |
| `test` | Test changes |
| `chore` | Build or tool changes |
| `perf` | Performance improvements |
| `ci` | CI configuration |
| `build` | Build system changes |
| `temp` | Temporary commits |

- The scope is optional: a page, module or component.
- Write the subject in the present tense, in lowercase, with no period.
