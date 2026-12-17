window.MODELATLAS_CATALOG = [
  {
    id: "design-editorial-product-shot",
    type: "prompt",
    category: "design",
    title: "Editorial product photography",
    titleZh: "杂志风产品摄影",
    summary: "A reusable art-direction prompt for premium, realistic product photography.",
    summaryZh: "用于高质感、真实产品摄影的可复用视觉指导提示词。",
    tags: ["image", "photography", "product"],
    status: "illustrative",
    source: "https://github.com/hongmaple0820/model-atlas/blob/main/catalog/prompts/design/editorial-product-shot/PROMPT.md",
    prompt: "Create a premium editorial product photograph featuring {{product}}.\nPlace it on {{surface}} and use a restrained {{palette}} color palette.\nCompose the frame with a clear visual hierarchy, intentional negative space, credible physical materials, realistic contact shadows, and refined commercial art direction. Use soft directional key light with subtle fill; preserve accurate product geometry, labels, proportions, and material texture. The image should feel like a real photograph made for a high-end design magazine, not a 3D render.\nOutput aspect ratio: {{aspect_ratio}}.\nDo not invent brand marks, text, accessories, or product features that are not present in the reference or supplied description.",
    variables: [
      {name:"product",label:"Product / 产品",placeholder:"e.g. a matte ceramic coffee dripper",required:true},
      {name:"surface",label:"Surface / 场景",placeholder:"warm limestone"},
      {name:"palette",label:"Palette / 色彩",placeholder:"restrained earth tones"},
      {name:"aspect_ratio",label:"Aspect ratio / 比例",placeholder:"4:5"}
    ]
  },
  {
    id: "demo-coming-soon",
    type: "demo",
    category: "image",
    title: "First verified demo is coming",
    titleZh: "首个实测案例即将上线",
    summary: "We only publish demos with real outputs, model settings, and reproducible steps. This is a notice, not a model result.",
    summaryZh: "我们只发布包含真实输出、模型参数和复现步骤的案例。这是一条说明，不是模型生成结果。",
    tags: ["quality", "reproducibility"],
    status: "needs-review",
    source: "https://github.com/hongmaple0820/model-atlas/tree/main/catalog/demos"
  }
];
