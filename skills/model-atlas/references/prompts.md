# Reference: Prompts Library (`/api/prompts.json`)

## Separation Contract

ModelAtlas strictly separates two prompt fields:

1. **`originalPrompt`** (`kind: "original"`): Verbatim wording preserved directly from the creator or public source (`creator-supplied`, `source-quoted`, or `community-submitted`). **Never alter, translate, or silently optimize `originalPrompt.text` when quoting it.**
2. **`adaptedPrompt`** (`kind: "adapted"`): Editorial template with `{{variable_name}}` placeholders and a `variables[]` schema for local substitution.

## Output Format for Agents

When answering a prompt request:
1. State whether the prompt is **Verbatim Original** or **Editorial/Adapted**.
2. Provide the exact prompt block inside a fenced code block.
3. Attach attribution: creator name, upstream `sourceUrl`, `license`, and ModelAtlas `workUrl`.
4. Remind the user that generation runs in their chosen external tool — ModelAtlas does not run hosted inference.
