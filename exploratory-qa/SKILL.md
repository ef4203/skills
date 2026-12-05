---
name: exploratory-qa
description: Explorative QA of a running web app in any repository - starts the app, finds test accounts, sends parallel tester subagents with agent-browser through every page, button and input on desktop, tablet, mobile and slow or lost network, and compiles one verified REPORT.md with screenshots and severities. Only use when the user explicitly invokes this skill by name.
disable-model-invocation: true
argument-hint: "[scope, e.g. a feature, URL or 'mobile only']"
compatibility: agent-browser CLI, Python 3, Node 22+ (slow-network script), subagents (without them, test the areas one after another yourself)
---

# Exploratory QA

Test a web app the way a demanding user would, and report what is broken, risky or does not make sense. The goal is a polished, thoroughly tested app, and a report a developer can act on without asking you anything.

The user may narrow the run ("only the checkout", "mobile only", a URL). Without a scope, test every page and every function.

You only test. Do not change application code, even for an obvious fix: the report is the result.

`<skill>` below is this skill's own directory, `${CLAUDE_SKILL_DIR}`. Give subagents the expanded path. Read `agent-browser skills get core` before your first browser command.

## Safety

- Test a local or disposable environment. If the only target is shared, staging or production, ask first, and stay read-only unless the user says otherwise.
- Do not reset or drop a database, delete data you did not create, or send mail or payments to real recipients without asking.
- Use only test credentials that the repository itself provides for development, or accounts you create. Passwords, secrets and cookies never go into the report folder.

## 1. Learn the project

Read before you click. Follow the repository's own instructions (`CLAUDE.md`, `AGENTS.md`), then find out:

| Question | Where to look |
|---|---|
| How to start the app, and its URL | README, `Makefile`, `package.json`, compose files, `dev/` or `bin/` scripts |
| Test accounts and roles | README, seeders, fixtures, e2e helpers, `.env.example` |
| What the app should do | requirements, specs, user stories, ADRs |
| What is already accepted or unfinished | "accepted risks", open stories, placeholders, known limitations |
| What can lock you out | rate limits, account lockout, session timeouts, single-session rules |
| How to look behind the UI | server logs, database shell, mail catcher, API description |
| Which pages exist | router or routes file, then confirm by clicking the navigation per role |

If the app cannot be started or there is no way to get an account, say what you tried and ask. Do not report on an app you could not use.

## 2. Start the app

Start it with the project's own command, rebuilt so the running build matches the checkout. Record the branch, commit and whether there are uncommitted changes. Check that the start page and one API call answer.

## 3. Create the report folder

Create `qa-report-YYYY-MM-DD/` with today's date (add `-2`, `-3` if it exists) in the first place that applies:

1. the folder the project's instructions name for agent output
2. `.agents/artifacts/`, if the project has it
3. otherwise the project root

`<report>` below is this folder.

```
qa-report-YYYY-MM-DD/
├── REPORT.md
├── screenshots/        evidence used by the report
├── agent-a/            one folder per tester: findings.md and raw screenshots
└── agent-b/
```

Screenshots can show personal or test data. Check with `git check-ignore <report>`. If git does not ignore the folder, warn the user, at once and again in the final summary, that the report could get committed. Do not change `.gitignore`, `.git/info/exclude` or any other git setting yourself: what git ignores is the user's decision.

## 4. Plan the testers

Write the inventory of pages and functions, per role. Give every entry to exactly one tester, so nothing is skipped or tested twice. Split by area of the app, not by kind of check: a tester who knows a page also tests its layouts, slow network and offline behaviour.

Three to five testers is usual. Use fewer if the app's server has few workers or the machine is slow, because contention looks like app bugs.

Parallel testers share one server and one set of data. Anything that changes what another tester sees goes into a **last, single tester** that starts after the others have finished: global settings, deactivating accounts or changing roles, password or other sign-in changes, signing out other sessions, lockout and rate-limit tests, restarting services, stopping the database. That tester restores what it changes.

## 5. Sign the sessions in

Each tester gets its own agent-browser session (`qa-a`, `qa-b`, ...); the default session is shared and testers would steer each other's browser. A named session stays signed in between commands, so sign them all in yourself, one at a time, before you start any tester. Several agents guessing at a login form is the fastest way to trigger a lockout and stop the whole run.

Sign in the way the project provides for development, including every further step it asks for. Look for a helper in its tests and scripts first. If you have to write one, keep it in a temporary folder, not in this skill or the report. If the app limits how a credential can be used (once, or only so often), make the helper or the tester prompts enforce that across all testers.

## 6. Run the testers

Start the parallel testers in one message. Each prompt is self-contained and has:

- the instruction to read `<skill>/references/tester-brief.md` first (absolute path)
- app URL, build, its area as a list of pages and functions, and the roles to test them with
- session name, accounts, how to sign in again, and the lockout rules you found
- its absolute output folder and its data prefix (for example `QA-A`)
- where the requirements are, and what is already accepted or unfinished
- the absolute path of `<skill>/scripts/`, and of any sign-in helper

Then run the last tester from step 4.

Some setups do not let subagents write report files. Such a tester returns its findings in its reply: save them to its `findings.md` yourself, without passwords or secrets.

Check the coverage table of each tester. An empty area means another run for that area, not a gap hidden in the report.

## 7. Verify and judge

Tester findings are claims. Save your own check screenshots in `<report>/agent-verify/`, not in `screenshots/`. Before findings enter the report:

1. Reproduce every Critical and High yourself, in a fresh session, following the written steps. For Medium and Low, look at the screenshot and reproduce the doubtful ones. What you cannot reproduce goes to "Not confirmed", not to the issue list.
2. Merge duplicates. One cause on five pages is one issue that names the five pages.
3. Compare with the requirements. Behaviour that is specified or accepted goes to "By design, worth knowing". A requirement breach names the requirement.
4. Set the severity yourself, by the scale below, so that it is consistent across testers.
5. Now you may read the source to add "Likely cause" with `file:line`. Mark fix ideas as not tried.
6. Read the server logs for errors during the run that no tester saw.

| Severity | Meaning |
|---|---|
| Critical | Data is lost or silently changed, security or privacy is broken, or a core task is impossible |
| High | Broken, risky or unusable |
| Medium | Annoying, works with caveats, or works partly |
| Low | Cosmetic, small tweak |
| Suggestion | Not a defect: nice to have, or a question for the product owner |

## 8. Write the report

Write `REPORT.md` after `<skill>/references/report-template.md`. It must stand alone: no reference to the agent folders, and every screenshot it uses is copied into `screenshots/` as `finding-<number><letter>.png` (issue 3: `finding-3a.png`, `finding-3b.png`). Plain language, short sentences. Quote UI text in the app's language.

```bash
python3 <skill>/scripts/check_report.py <report>/REPORT.md
```

Fix what it prints.

## 9. Clean up

Close the sessions you opened (`agent-browser --session qa-a close`), stop throttling processes, and restore data or settings you changed. Leave the app running. In chat, give the verdict, the count per severity, the Critical and High titles, what was not tested, and the path of the report.
