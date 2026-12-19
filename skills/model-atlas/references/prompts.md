# Reference: Prompts Library (`https://atlas.hongmaple.top/api/prompts.json`)

## Endpoint & Mirror

- JSON: `GET https://atlas.hongmaple.top/api/prompts.json`
- HTML table mirror: `GET https://atlas.hongmaple.top/api/prompts.html`
- Web page: `https://atlas.hongmaple.top/prompts.html`

## Separation Contract

ModelAtlas strictly separates two prompt kinds in `prompts[]`:

1. **`original`** (`kind: "original"`): Verbatim wording preserved directly from the creator or public source (`creator-supplied`, `source-quoted`, or `community-submitted`). **Never alter, translate, or silently optimize `text` when quoting it.**
2. **`adapted`** (`kind: "adapted"`): Editorial template with `{{variable_name}}` placeholders and a `variables[]` schema for local substitution.

## Output Format for Agents

When answering a prompt request:
1. State clearly whether the prompt is **Verbatim Original** or **Editorial / Adapted**.
2. Provide the exact prompt body inside a fenced code block.
3. Attach attribution: creator name (`authorName`), upstream `sourceUrl`, `license`, and ModelAtlas `workUrl`.
4. Remind the user that generation runs in their chosen external tool — ModelAtlas does not run hosted inference.
