# Agent integration guide / Agent 接入指南

ModelAtlas Skills are portable instruction packages. The canonical skill format is a folder containing `SKILL.md` and optional `references/`, `examples/`, and `scripts/`.

## Supported integration styles
1. **Manual import** — copy a skill folder into the host's documented skills directory.
2. **Repository reference** — point an agent to a skill's raw Markdown file.
3. **Package manager / registry** — future distribution adapters may install the same canonical skill; adapters must not fork the source content.

Host paths change over time. Do not hard-code an unverified path into a skill. Link to the host's current official documentation and let the user confirm the destination.

## Host-neutral contract
A skill must declare:
- Name and purpose
- When to use / when not to use
- Required inputs and expected outputs
- Step-by-step procedure
- Tool permissions and side effects
- Safety boundaries and validation
- Example invocation
- Version and license

## Example install by cloning
```bash
git clone https://github.com/hongmaple0820/model-atlas.git
# Open skills/<skill-name>/SKILL.md in your preferred agent
```

## Adapter policy
- Keep `SKILL.md` authoritative.
- Host-specific files may only add integration metadata, never silently change behavior.
- Clearly label unsupported hosts and experimental adapters.
- Never request broad filesystem, shell, network, or credential permissions when a narrower scope is sufficient.
