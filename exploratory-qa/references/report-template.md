# Report template

Keep this order. Drop a closing section only if it would be empty. The index is sorted by severity, then the issues are numbered in that order.

````markdown
# QA report: <app or scope>

| | |
|---|---|
| Tested | <date> |
| Build | `<branch>` at `<commit>`, <how it was started> |
| Target | <environment and URL> |
| Tool | agent-browser, <browser>, <screen sizes>, <network conditions> |
| Accounts | <account names and roles, never passwords> |
| Method | <how: exploratory testing, checks against which documents, API or database probes> |

## Verdict

<Two to four sentences a decision can be made on: what works, what to fix before real use and why. Name the issues by ID.>

| ID | Severity | Area | Issue |
|---|---|---|---|
| [001](#issue-001) | **Critical** | <page> | <symptom in one line> |

---

## ISSUE-001

**Critical: <symptom in one line>.**

**Area:** <page(s), role, screen size, network condition>

**Steps**

1. <action with the exact input>

   ![<what the picture shows>](screenshots/finding-1a.png)

2. <action>

**Expected:** <intended behaviour, with the requirement ID if there is one>

**Actual:** <what happens>

![<what the picture shows>](screenshots/finding-1b.png)

**Why it matters:** <only when the impact is not obvious>

**Likely cause:** <`file:line` and one sentence; leave out if you did not find it>

**Fix idea (not tried):** <one or two sentences; leave out if you have none>

---

## What worked

| Area | Result |
|---|---|

## Coverage

| Page | Desktop | Tablet | Mobile | Slow / offline | Notes |
|---|---|---|---|---|---|

## By design, worth knowing

## Not confirmed

<Seen once or by one tester only, not reproduced.>

## Not tested

## Test data left behind
````

When nothing is visible (focus loss, a wrong database value), write "No screenshot:" with the reason and how you verified it.
