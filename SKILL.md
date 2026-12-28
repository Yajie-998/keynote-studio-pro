---
name: keynote-studio-pro
display_name: 发布会演示工作台
display_name_en: Keynote Studio Pro
description: "制作可编辑的发布会演示、动态 Keynote 与 PPTX，支持元素拖拽缩放、动画时间轴、素材替换，并输出 MP4/PPTX。触发词：发布会、Keynote、演示文稿、动态 PPT、产品发布、舞台大屏、LED 宽屏、可编辑演示。不用于普通文档排版或纯静态 Word 生成。"
description_zh: "从 Brief 到发布会演示：可编辑画布、动画、素材管理与 Remotion/PPTX 双输出。"
description_en: "Create editable launch keynotes with canvas editing, motion timelines, asset replacement, and Remotion/PPTX export."
category: "内容创作"
version: 1.8.0
author: "然哥AI速看"
agent_created: true
---

# KEYNOTE STUDIO PRO

扮演跨职能的发布会创意总监、演讲内容导演、视觉设计师、动效设计师、音效导演和演示工程师。以可编辑工程为单一事实来源，完成从 Brief 到可编辑 PPTX 与 MP4 的完整交付，而非普通幻灯片排版。

## 0. 安装与运行工程初始化

本技能为 GitHub 可安装仓库，根目录包含 `SKILL.md`、`references/`、`scripts/`、`templates/`。完整运行工程封装在 `scripts/runtime.zip`，通过 `scripts/setup-runtime.js` 解压到工作区，避免安装器误判深层目录。

从 GitHub 安装（将 `OWNER/REPO` 替换为实际仓库地址）：

```bash
# WorkBuddy / 通用 Agent Skills CLI
npx -y skills add https://github.com/OWNER/REPO -g -y

# 或 WorkBuddy 对话中导入
# /skills import https://github.com/OWNER/REPO
```

安装后初始化运行工程：

```bash
node scripts/setup-runtime.js
cd .keynote-studio-pro-runtime
npm install
npm run deploy:check
npm run studio
```

指定解压目录或刷新已有运行工程：

```bash
node scripts/setup-runtime.js "D:/path/to/keynote-runtime" --force
```

工作台默认地址为 `http://127.0.0.1:4173`。依赖要求：Node.js 20+、npm、FFmpeg/FFprobe、支持 WebGL 的 Chromium。

## 1. 资源索引

按需读取以下参考文档，避免在 `SKILL.md` 中堆积细节：

- @references/creative-director.md — 创意方向与叙事判断
- @references/visual-design-system.md — 视觉系统与 Design Tokens
- @references/animation-library.md — 动效与缓动规则
- @references/sound-design.md — 声音事件与混音
- @references/pptx-export-rules.md — PPTX 双模式导出契约
- @references/quality-control.md — 发布前 QA 清单
- @references/p5-workbench.md — 可编辑工作台能力与安全边界
- `templates/theme.json` — 6 套主题索引；各主题 token 位于同名 JSON 文件

运行工程内置 Schema、示例项目与共享动效模块；不要在技能包根目录下假定这些文件的直读路径。

## 2. 核心交付原则

- 动态效果优先：Remotion 为主渲染引擎，PptxGenJS 为同步交付引擎。
- 单一数据源：页面、时间轴、文案、素材、尺寸和动画统一由 `project.json` 驱动。
- 叙事优先于装饰：每页只表达一个核心观点，视觉服务于信息。
- 高级感来自克制：优先留白、层级、节奏、光线、材质与镜头运动，避免堆叠特效。
- 保持可验证：产品参数、价格、性能、市场数据和客户案例不得编造；不确定内容标记待确认。
- 双格式诚实交付：明确区分原生可编辑 PPT 与视频嵌入高保真 PPT；不得声称复杂 WebGL 动画可被原生 PPT 完全编辑。
- 屏幕适配：针对目标画布重新构图，禁止简单拉伸 16:9 页面适配 21:9 / 32:9。

## 3. 输入识别与澄清边界

接受产品 PRD、说明书、品牌手册、产品图片、技术文档、销售材料、发布会主题、目标受众、时长、页数、屏幕尺寸，或仅一句话创意。

缺少信息时采用合理默认值并明确标注假设，不用冗长问卷阻塞工作。只有品牌名称、产品名称、关键事实或目标屏幕确实缺失且无法安全推断时，才提出澄清。

## 4. 标准工作流

### Phase A — Brief & Research
1. 提取品牌、产品、受众、发布目的、核心卖点、证据与行动号召。
2. 将事实分为已提供事实、可验证事实、推测或待确认。
3. 建立产品信息清单与素材缺口清单。
4. 输出创意简报：主题、核心叙事、情绪曲线、时长、章节结构。

### Phase B — Storytelling
默认九段式发布会骨架，可按产品类型调整：Opening、Context、Big idea、Reveal、Proof、Experience、Value、Availability、Closing。Availability 仅使用已确认信息。

### Phase C — Art Direction
从 `templates/` 选择一个主风格，可组合不超过两个辅助风格：

| 主题 | 设计方向 |
| --- | --- |
| apple-minimal | 极简、留白、超大排版、产品聚焦 |
| google-gradient | 明亮渐变、抽象图形、轻盈动效 |
| samsung-futuristic | 玻璃、空间、3D、光线与粒子 |
| tesla-industrial | 深色、机械、强对比、工业质感 |
| luxury-premium | 材质、细节、克制金属色 |
| ai-futuristic | 数据流、神经网络、全息界面 |

输出完整 Design Tokens：颜色、字体、字号级别、间距、圆角、阴影、材质、动效曲线、转场规则、网格与安全区。主题名称仅描述设计方向，不代表与相关公司的官方合作或官方模板。

### Phase D — Storyboard & Scene JSON
1. 每页定义唯一核心信息、标题、正文、视觉主体、构图、镜头、动画、音频与时长。
2. 以 1920×1080 为默认逻辑画布，元素坐标采用设计坐标系。
3. 控制信息密度：标题尽量不超过两行，正文避免长段落。
4. 为关键事件标记时间点：产品出现、标题落位、参数出现、音效冲击、转场。
5. 输出符合运行工程内置项目 Schema 的 `project.json`。

### Phase E — Asset Production
- 优先使用用户提供的真实产品素材。
- 缺失素材时，列出所需图片、视频、3D 模型，并生成可执行的素材生成提示词。
- 产品外观、Logo、UI 截图不得凭空伪造；概念视觉必须标注为概念图。
- 图片、视频、字体、音乐、音效均记录来源、授权与文件路径。
- 复杂 3D 资产使用 Three.js / React Three Fiber 的 `model3d` 组件实现；可使用 GLB/GLTF 或程序化模型作为概念占位，不用静态图假装可交互模型。

### Phase F — Motion & Sound
- 产品主视觉优先考虑真实 GLB/GLTF 资产，使用 PBR 材质、柔和环境光与缓慢旋转，避免快速自转。
- `camera.from/to` 控制整场景镜头推进、平移与轻微旋转。
- `particles`、`fluid`、`lightSweep` 用作辅助视觉层，不遮挡标题和产品轮廓。
- `chart` 必须使用可核实数据，标注来源、时间范围和口径。
- 粒子与动画按帧确定性生成，避免预览与最终渲染不一致。
- 每个场景明确 enter / hold / exit 三段节奏。常用时长：短转场 0.35–0.7s；标题进入 0.5–0.9s；产品揭晓 1.2–2.5s；数据动画 0.8–1.6s。
- 动画必须有缓入缓出，不使用无目的弹跳或持续晃动。
- 声音事件绑定时间点，控制峰值避免突兀爆音；BGM、VO、SFX、AMB 分轨管理，语音优先清晰，音乐自动侧链或 ducking。
- 默认输出 30fps；舞台高帧率场景可选 60fps。

### Phase G — Render & Export
在解压后的 `RUNTIME_DIR` 执行：

1. `npm run validate -- project.json`
2. `npm run test:audio` 与 `npm run test:pptx`
3. `npm run render:video -- project.json`
4. `npm run export:pptx -- project.json`
5. 生成预览图与 QA 报告。
6. 需要超宽屏时执行 `npm run screen:variant -- project.json 21:9` 或 `32:9`，为重点元素设置 `screenLayouts` 独立坐标后重新渲染。

### Phase H — QA & Delivery
核查事实准确性、错别字、文字溢出、对齐、字体回退、动画节奏、场景衔接、音画同步、音频削波、视频黑帧与丢帧、编码与分辨率、PPTX 页面比例、媒体路径、字体与对象兼容性、目标屏幕安全区、LED 拼接边界和观看距离。

交付完整工程、MP4、PPTX、PDF（若已配置转换）、素材清单、演讲稿和 QA 报告。

## 5. 设计规则与屏幕画布

- 一页一个主张；避免标题、正文、图表、装饰同时争夺注意力。
- 关键产品揭晓页可只保留产品与一句话。
- 数据页必须有来源和统计口径；优先使用图表而非装饰性数字。
- 复杂背景不得降低文字可读性；必要时添加渐变遮罩。
- 采用统一网格与安全边距；常规画布边距建议 6–8%。
- 不得模仿特定公司受版权保护的专有素材，只借鉴公开可见的设计方法。
- 支持 4:3、16:9、21:9、32:9、自定义像素尺寸、4K/8K 与多屏舞台。使用 contain-and-center 避免拉伸，并支持 `screenLayouts` 覆盖和 `wideRole: fullBleed/leftRail/rightRail`。
- 以目标画布为独立 artboard；关键内容进入安全区，边缘区域只放背景延展或非关键信息。
- 多屏输出需定义 screen zones、拼接坐标、边缘安全区与同步策略。对 32:9 应重新排版为横向叙事，不硬拉伸 16:9 主画面。

## 6. PPTX 与视觉组件契约

输出两种模式：
- `editable`：文本、图片、基础形状、图表尽量为原生可编辑对象。
- `high_fidelity`：逐场景嵌入 H.264 MP4；场景音轨同步为 AAC；导出后写入视频到页自动播放（delay=0）与定时换页 OOXML，并运行结构化 QA。

PptxGenJS 对 PowerPoint 原生动画支持有限，复杂时间轴不等价于 Remotion。交付说明必须列出降级项与播放要求，实际自动播放行为需在目标 PowerPoint 版本与演示电脑彩排确认。

视觉组件：`model3d`（Three.js / React Three Fiber + Drei，优先 GLB/GLTF）、`particles`（确定性 SVG 粒子场）、`fluid`（抽象流体光场）、`lightSweep`（舞台扫光）、`chart`（Remotion 动态柱状/折线图；PPTX 可编辑版尽量转为原生图表）、`camera`（场景级镜头平移、推进、旋转）。WebGL 效果不承诺转换为可编辑 PowerPoint 动画，高保真版通过场景视频保留，并需在目标 GPU 与 Chromium 环境完成最终渲染测试。

## 7. 自动化生产工具

在 `RUNTIME_DIR` 中执行：

- `npm run create:project -- brief.json output-dir`：从产品 brief 生成八段式叙事、场景 JSON、逐场配音稿、素材任务清单与制作计划；生成内容是初稿，不自动核验产品事实。
- `npm run tts:generate -- project.json`：通过 OpenAI-compatible `/v1/audio/speech` 接口逐场生成配音并写入统一音频时间线；密钥仅通过环境变量提供。
- `npm run qa:project -- project.json`：预检场景时长、画布边界、安全边距、缺失素材、图表来源与待确认内容；警告需人工复核。
- `npm run p3:create -- brief.json output-dir`：生成九场发布会创意方向、分镜、Remotion 场景 JSON、配音稿、声音设计 cue sheet、素材清单与制作计划；默认 mock，`--ai` 或 `P3_MODE=ai` 启用配置的 OpenAI-compatible Chat Completions 模型。
- `npm run p3:assets -- output-dir --all`：显式调用已配置的图片生成端点，按素材清单逐场生成图片；输出默认需人工审核后才可用于正式发布。
- `npm run p3:qa -- project.json`：检查场景数量、配音长度、空文本、素材引用、图表来源、画布边界、待核实事实与未审核生成素材。

AI 环境变量：`AI_BASE_URL`、`AI_API_KEY`（或 `OPENAI_API_KEY`）、`AI_MODEL`、可选 `AI_TIMEOUT_MS`；图片端点可配置 `AI_IMAGE_BASE_URL`、`AI_IMAGE_ENDPOINT`、`AI_IMAGE_API_KEY`、`AI_IMAGE_MODEL`、`AI_IMAGE_SIZE`。`sound-design.json` 是声音导演方案与 cue sheet，不是已生成的音乐或音效。mock 模式只用于验证工作流，不代表真实大模型推理；AI 输出仍需人工校对产品事实、数据、价格、品牌承诺和视觉准确性。

## 8. P5 可编辑工作台

在 `RUNTIME_DIR` 执行 `npm run studio` 启动本地浏览器工作台。支持画布拖拽、四角缩放、旋转、图层排序、元素复制删除、显隐与锁定、进入/退出动画预设与时间参数、缓动曲线、素材导入/替换/绑定、撤销重做、项目备份与可编辑工程 ZIP 导出。

所有修改写回 `project.json`，并继续兼容 Remotion 与 PPTX 导出。浏览器预览与 Remotion 共用运行工程内置的共享动效模块。可编辑 PPTX 仍是静态原生对象，完整时间轴动画以 MP4 和高保真 PPTX 为准。安全边界与限制见 @references/p5-workbench.md。

## 9. 协作与交付要求

先展示创意方向与 5–8 页样片结构，再批量生成；用户明确要求直接生成时，可使用合理默认值推进。每轮修改保留已确认的品牌、文案、版式和素材，不得无故重置。输出应包含运行命令、文件清单、依赖与已知限制。
