# ModelAtlas relationship schema

ModelAtlas stores relationships as evidence-backed, directed edges. An empty `relations: []` means no relationship has been verified; it does not mean that no relationship exists.

## Record shape

```js
{
  type: "tested-with",
  targetType: "model", // model | prompt | demo | workflow | skill
  targetId: "provider-model-id",
  evidenceType: "independently-reproduced",
  sourceUrl: "https://example.com/evidence",
  note: "Concise description of what the source establishes."
}
```

## Allowed relationship types

- `tested-with`: a demo or workflow was actually run with the target model.
- `recommended-by-publisher`: the publisher explicitly recommends the target.
- `compatible-with`: compatibility is explicitly documented or reproduced.
- `derived-from`, `inspired-by`: documented lineage or inspiration.
- `integrates`: a documented integration.
- `supersedes`: an explicitly stated successor relationship.
- `related`: a useful relationship supported by a cited source, with the reason explained in `note`.

## Evidence labels

- `vendor-claim`: the vendor or publisher states the relationship.
- `community-report`: a community member reports it; not independently reproduced.
- `independently-reproduced`: ModelAtlas or a named contributor reproduced it and provides reproducible evidence.

Every edge must include a valid target, HTTPS evidence URL, evidence label, and explanatory note. Edges are directional; do not duplicate a reverse edge unless it has its own evidence. The validator checks target existence and rejects self-links and duplicate edges. Never infer a relationship from similar names, shared vendors, or category membership.

Capability tags and vendor descriptions are not independent benchmark results. ModelAtlas does not rank models unless a separate, documented evaluation supports that ranking.
