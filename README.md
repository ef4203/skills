# skills

## My skills
**exploratory-qa**: exploratory QA of a running web app, ending in a verified report with screenshots.

*Needs [agent-browser](https://github.com/vercel-labs/agent-browser), Python 3, Node 22+.*

```bash
npx skills add ef4203/skills
```

Then run `/exploratory-qa`.

## Other skills I recommend

### General

**rpi**: Researches a change, works through design choices with you, and implements it from local documents.
```
npx skills add humanlayer/skills --skill rpi
```
Then run `/rpi`

**visual-pr**: Creates or updates a pull request with a concise visual outline that helps reviewers understand the change.
```bash
npx skills add humanlayer/skills --skill visual-pr
```
Then run `/visual-pr`

**show-me**: Explains the current topic with concise diagrams, code-shape sketches, and focused HTML artifacts.
```bash
npx skills add humanlayer/skills --skill show-me
```
Then run `/show-pr`

**improve-claude-md**: Rewrites your CLAUDE.md using `<important if>` blocks to improve instruction adherence.

```bash
npx skills add humanlayer/skills --skill improve-claude-md
```
Then run `/improve-claude-md`

**asd-ste100**: Rewrites dense, ambiguous English into ASD-STE100 Simplified Technical English (STE).
```bash
npx skills add danyuchn/asd-ste100-skill
```
=> Configure via `CLAUDE.md` to use this skill.

**ponytail**: Code rules for agents.
```bash
npx skills add DietrichGebert/ponytail
```
=> Configure via `CLAUDE.md` to use this skill.

### Language Specific

**dotnet-webapi**: ASP.NET skill
```bash
npx skills add dotnet/skills --skill dotnet-webapi
```
=> Configure via `CLAUDE.md` to use this skill.

## License
[MIT](LICENSE). The shortest license that works.
