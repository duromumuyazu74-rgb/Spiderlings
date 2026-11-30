# Contributing

Spiderlings has one independent maintainer. The same checks apply to the maintainer and coding agents.

## Runtime and tooling

- Runtime Mod code is plain JavaScript, loaded through the manifest in the native KD global environment. Keep shared state in the existing Spiderlings namespace and document compatibility hooks.
- Maintenance code may use JavaScript, Python or PowerShell. JSON, CSV, Markdown, HTML/CSS, workflow configuration and artwork retain their existing data, documentation and preview roles. Adding another programming language requires a deliberate policy change. New launchers use PowerShell; personal artist-kit launchers are excluded from the public repository.
- Explain why a compatibility workaround exists rather than restating the code.
- Keep the content of `README.md` and `README.zh-CN.md` synchronized, with reciprocal links at the top.

## Code conventions

Prettier owns JavaScript, JSON, YAML, Markdown, HTML and CSS layout. JavaScript uses four spaces, double quotes, semicolons, trailing commas and a 120-column target. JSON/YAML/Markdown use two-space indentation. Keep existing runtime line endings; use LF for new files. Generated atlas JSON and self-contained generated preview pages are excluded from formatting and remain subject to their builders and delivery checks.

ESLint checks changed JavaScript for actionable mistakes, including undefined names, accidental assignments in conditions, unused bindings and debugger statements. Native KD globals are explicitly listed in `.github/kd-globals.json`; verify new names against the supported game version before adding them. Use strict equality except deliberate null checks or documented native coercion. Python and PowerShell use four-space indentation and receive syntax checks when changed.

Use descriptive names and preserve established module boundaries. Keep public interfaces small, handle errors at the boundary that can act on them, and add regression coverage for changed behavior. Avoid unrelated cleanup and arbitrary function-size rewrites. Runtime scripts must preserve native load order, save compatibility and Mod ownership rules.

Checks apply to added or modified files relative to the target branch. Existing untouched files are not reformatted or linted retroactively. When a file needs formatting to adopt the convention, put that cleanup in a separate `style:` commit before the behavior change. Never run a formatter recursively over the game or original artwork inputs. Formatting runtime files still changes package bytes and follows the versioned delivery rules.

## Issues, commits and PRs

1. Track nontrivial work in a GitHub Issue with scope and acceptance criteria.
2. Branch from `test` for development, or from `main` for a formal-only fix or maintenance change. Use `feat/<issue>-<slug>`, `fix/<issue>-<slug>` or `chore/<slug>`.
3. Commit focused code/configuration changes using `type(scope): summary`; scope is optional. Types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` and `revert`. Example: `fix(webbing): preserve escape progress`. A commit that changes only Markdown may use a plain descriptive subject such as `Update README.md`, including when it is later carried into a code PR.
4. Open a PR to the intended branch. For code/configuration changes, use the same subject format for its title and link an Issue with `Refs #N`; a small maintenance correction may instead explain `Issue: none - <reason>`. A PR changing only Markdown needs neither a Conventional Commit title nor an Issue or exception statement. CI checks the complete file change list, including deletions and renames, to distinguish documentation from mixed changes. Existing migration commits are explicitly grandfathered in the policy configuration.
5. Record relevant tests, results and delivery artifacts in the PR. Inspect the diff, pass `Repository checks` against the current target branch, and resolve review conversations. The sole maintainer can rebase-merge their own PR; required external approvals are zero. Rebase merging preserves separate formatting and behavior commits. Update a stale feature branch by rebasing it onto its target before rerunning checks.

Both `main` and `test` require PRs and the GitHub Actions `Repository checks` status. The target branch must be up to date for merging. Direct pushes, force pushes and deleting these branches are blocked, including for administrators. GitHub settings can still be deliberately changed by the owner; repository rules are not a substitute for account ownership.

The intended remote configuration is recorded in `.github/branch-protection.json` and `.github/repository-settings.json`. Updating these files alone does not update GitHub settings; apply and read back any requested settings change through the repository API.

CI validates supported file types, syntax, formatting and PR subject structure.

Dependabot PRs limited to the approved dependency manifests, lockfile and workflow paths need no manual Issue link. This exception requires the actual `dependabot[bot]` author identity; titles, commit subjects and all checks still apply. [Dependency updates](docs/DEPENDENCIES.md) defines the schedule, security-update coverage and cross-branch review. Personal authoring paths listed in `.github/repository-policy.json` must remain untracked even when local generators recreate them.

## Verification

Use Node.js 24 and install the locked maintenance dependencies with `npm ci`. From the repository root:

```powershell
npm run check -- --base origin/test
npm test
npm run test:public
```

For a change targeting `main`, use `--base origin/main`. `check` includes staged, unstaged and untracked files that are not ignored. It also validates the two README language links and manifest file availability. Format only the named changed files with `npx prettier --write <file...>`.

Before a long build or native acceptance run, use `npm run check:preflight -- --base <starting-commit>` to run repository checks followed by the existing affected public/local tests and selected policy tests. It stops at the first failed stage and leaves native scenes as follow-up recommendations. Use it after relevant source changes; final verification still follows the matrix below.

This section is the authority for verification scope throughout the repository, including package documentation and private tools. Apply every relevant row when a change spans categories.

| Change                                                                             | Required local verification                                                                                                                                                        | Version and installable ZIP                                                                                                       |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Markdown only, including package docs and AGENTS.md                                | Repository `check`; inspect affected links and agreement with the documented behavior.                                                                                             | No version bump or local ZIP. No game or original artwork needed.                                                                 |
| Repository policy, CI or dependency configuration                                  | Repository `check`, policy tests and the affected public tests or build steps.                                                                                                     | No version bump when runtime payloads are unchanged. Verify a candidate ZIP if packaging behavior changes.                        |
| Private maintenance scripts, test fixtures or test selection                       | Repository `check`, policy tests, public tests and the complete local watcher.                                                                                                     | No version bump when runtime payloads are unchanged. Builder or archive-verifier changes also require candidate ZIP verification. |
| Runtime JavaScript, manifest, translations or assets, including runtime formatting | Repository `check`, policy tests, public tests and the complete local watcher after the final ZIP build. Exercise changed native behavior or visuals in-game.                      | Deliver a new versioned ZIP under the version rules below.                                                                        |
| Formal promotion or requested delivery                                             | Verify the final ZIP against its source; run the complete local watcher and applicable in-game acceptance. Record the commit, game version, package filename, SHA-256 and results. | Preserve previous packages. Publish a formal Release only when explicitly requested.                                              |

Every runtime delivery must also pass native acceptance with the same final ZIP on **KD 5.4.92 and the latest fetched commit of the official GitHub `5.5` branch**. Run `npm run test:compatibility` for each delivery; it fetches upstream even when its version string is unchanged, updates the isolated source cache, builds outside that source and tests both versions. Record the fetched commit, runtime versions and ZIP hash. Add scenarios for changed behavior when the shared scenarios do not cover it. A failed update or missing environment remains unverified; previous results and the historical local 5.5.0 snapshot do not establish compatibility with the latest commit. See [dual-version setup](docs/DEVELOPMENT.md#dual-version-runtime-acceptance). Documentation-only changes do not require gameplay runs.

The complete local watcher runs all registered Mod tests and the package checker. `npm run test:local` runs all Mod tests without checking an existing ZIP. Both use `KinkyDungeon-Spiderlings/tools/test-suites.json`; every test file must appear exactly once. The public group includes self-contained Jumper Dash, Spinner capture and texture-loading regressions. The local group additionally covers native KD contracts and original-art provenance and requires the read-only game and artwork described in [development setup](docs/DEVELOPMENT.md#setup).

GitHub CI runs repository checks, policy tests and the public group. It also regenerates the committed atlas, builds and verifies the installable ZIP, and retains that commit's package as a 14-day workflow artifact. A CI candidate for a documentation or tooling commit may retain the existing Mod version; it is not a new player-facing test delivery. Public CI does not replace local native compatibility or in-game acceptance.

After the applicable checks pass, create a focused git commit for the authorized local changes, preserving unrelated working and staged changes. Record required local and in-game evidence in the PR. Commits and PR preparation do not imply permission to merge or publish a Release.

For final package verification, use `npm run report:delivery` to collect these checks, source state, ZIP verification and exit codes in one report. After the required native run, supply its `acceptance.json` through `--evidence`. [Delivery evidence](docs/DELIVERY-EVIDENCE.md) explains the public/full modes and game acceptance input. Selected native scenarios are partial debugging evidence and cannot supply full delivery acceptance. Focused checks remain useful during debugging; the matrix determines the final gates. Documentation-only edits do not require a delivery report.

## Formal promotion and releases

Prison alpha packages use an increasing `major.minor.patch-prison.alpha.N` channel.
The integration into `test` retains the verified alpha.19 version and ZIP bytes without advancing the formal version.
Later ordinary test deliveries follow the `-test.N` rule below; retained alpha packages keep their original names and evidence.

Formal versions use `major.minor.patch`, normally incrementing the latest formal patch number. An already prepared formal source version without a ZIP may be packaged as that version. Test deliveries use their formal baseline plus an increasing `-test.N`, starting at 1; each delivery gets a new ZIP and leaves the formal sequence unchanged. Keep the manifest's `modbuild` and `Spiderlings_<modbuild>.zip` consistent. Preserve previous formal and test ZIPs. Source edits alone do not complete a runtime delivery.

Promote accepted gameplay through a PR to `main` with the next version after the latest formal release and complete local delivery evidence. The test baseline can be older than current `main`; removing the test suffix is not a promotion rule. Shared maintenance or hotfix changes can be carried between branches through focused PRs without promoting unrelated test gameplay.

Publication channels, authorization, tags and Latest behavior are defined in [Releases](docs/DEVELOPMENT.md#releases). A PR merge alone does not publish a Release or authorize publication. See [Issue operations](docs/agents/issue-tracker.md) for repository work tracking.

Every GitHub Release must include complete Simplified Chinese and English release notes. Both sections must describe the same player-facing changes, supported game versions, installation or update instructions, and known limitations relevant to that release. Keep version numbers, asset filenames and links consistent between languages. Check both sections before publication and read back the published text afterward.
