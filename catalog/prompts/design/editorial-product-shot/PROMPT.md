# Editorial product photography / 杂志风产品摄影

> Create a premium editorial product image with controlled lighting, material detail, and a deliberate composition.

## Variables
- `{{product}}`: product name and physical characteristics (required)
- `{{surface}}`: tabletop or environment (default: warm limestone)
- `{{palette}}`: color palette (default: restrained earth tones)
- `{{aspect_ratio}}`: output ratio (default: 4:5)

## Prompt
```text
Create a premium editorial product photograph featuring {{product}}.
Place it on {{surface}} and use a restrained {{palette}} color palette.
Compose the frame with a clear visual hierarchy, intentional negative space,
credible physical materials, realistic contact shadows, and refined commercial
art direction. Use soft directional key light with subtle fill; preserve accurate
product geometry, labels, proportions, and material texture. The image should
feel like a real photograph made for a high-end design magazine, not a 3D render.
Output aspect ratio: {{aspect_ratio}}.
Do not invent brand marks, text, accessories, or product features that are not
present in the reference or supplied description.
```

## Usage notes
Provide a clean product reference when identity accuracy matters. Replace each variable before use. If the model supports image references, explicitly state which reference controls product identity and which controls style.

## Evidence
This is a reusable prompt contribution. No model output is claimed or included in this repository yet; treat results as unverified until a dated run is added.

## Limitations
Different models interpret photography language differently. Exact label typography and small text may still require post-production.
