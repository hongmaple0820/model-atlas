# ModelAtlas Skills / Agent 技能库

Each skill is a portable instruction package. The canonical source is its `SKILL.md`; optional references, examples, and scripts live beside it.

## Available skills
- [modelatlas-curator](modelatlas-curator/SKILL.md) — create, review, and validate reproducible demos, prompts, workflows, and contributions.

## Install and use
1. Clone or download this repository.
2. Open the selected skill's `SKILL.md` in your agent, or copy the skill folder into the agent's documented skills directory.
3. Ask the agent to use the skill by name and provide the task context.
4. Review all proposed file changes before accepting them.

Host-specific installation paths and discovery conventions evolve. Use the host's official documentation rather than assuming one universal path.

## Skill quality bar
Every skill must include frontmatter (`name`, `description`), usage triggers, non-goals, inputs, steps, safety boundaries, output contract, and validation. Keep instructions concise and vendor-neutral. Never silently grant broad tool permissions.
