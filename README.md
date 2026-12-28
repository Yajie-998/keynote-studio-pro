# KEYNOTE STUDIO PRO · GitHub 可安装技能包

发布会演示工作台：以单一 `project.json` 驱动 Remotion 渲染与 PptxGenJS 导出，支持本地浏览器可编辑工作台、MP4 与双模式 PPTX 交付。

当前版本：`1.8.0`  
作者：然哥
分类：内容创作
邮箱：646541215@qq.com
公众号：rangewalk
欢迎跟我合作交流，为您的事业增添帮助！
网站建设，AI工作台，自媒体创作，获客推广，GEO优化服务


## 1. 仓库结构

将本目录内容作为 GitHub 仓库根目录推送，根目录下必须保留 `SKILL.md`。

```text
.
├── SKILL.md                 # 技能主入口与工作流规范
├── README.md                # 安装、初始化与验证说明
├── install.ps1              # Windows 一键安装脚本
├── install.sh               # macOS / Linux 一键安装脚本
├── .gitignore
├── LICENSE-NOTES.md
├── references/              # 创意、视觉、动效、音效、PPTX、QA 参考规则
├── templates/               # 6 套主题 token 与 theme.json 索引
└── scripts/
    ├── setup-runtime.js     # 解压运行工程到工作区
    ├── runtime.zip          # 完整 Remotion / Studio 运行工程
    └── validate-skill.js    # 技能包完整性自检
```

以下 `OWNER/REPO` 为占位符，发布后替换为实际 GitHub 仓库地址，例如 `your-name/keynote-studio-pro`。

## 2. 安装命令

### 方式 A：WorkBuddy 对话导入（推荐）

在 WorkBuddy 对话框输入：

```text
/skills import https://github.com/OWNER/REPO
```

或直接发送：

```text
安装这个技能：https://github.com/OWNER/REPO
```

导入后 WorkBuddy 会读取根目录 `SKILL.md` 并注册技能。新装技能通常需要新建会话才会加载。

### 方式 B：Agent Skills CLI（跨 Claude Code / Codex / Cursor 等）

```bash
# 用户级全局安装
npx -y skills add https://github.com/OWNER/REPO -g -y

# 项目级安装（在当前项目目录执行）
npx -y skills add https://github.com/OWNER/REPO -y

# 仅安装指定技能
npx -y skills add https://github.com/OWNER/REPO --skill keynote-studio-pro -g -y
```

CLI 建议使用 Node.js 22.20+；运行工程本身要求 Node.js 20+。

### 方式 C：Git 克隆到 WorkBuddy 用户级技能目录

Windows PowerShell：

```powershell
$target = "$env:USERPROFILE\.workbuddy\skills\keynote-studio-pro"
git clone https://github.com/OWNER/REPO.git $target
```

macOS / Linux：

```bash
git clone https://github.com/OWNER/REPO.git "$HOME/.workbuddy/skills/keynote-studio-pro"
```

仅在当前项目生效（项目级）：

```bash
# Windows PowerShell
git clone https://github.com/OWNER/REPO.git ".workbuddy\skills\keynote-studio-pro"

# macOS / Linux
git clone https://github.com/OWNER/REPO.git .workbuddy/skills/keynote-studio-pro
```

### 方式 D：一键安装脚本

Windows PowerShell：

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 -RepoUrl "https://github.com/OWNER/REPO.git" -InitRuntime
```

macOS / Linux：

```bash
./install.sh "https://github.com/OWNER/REPO.git" --init-runtime
```

脚本支持 `-Scope User` / `-Scope Project`（Unix 对应 `--scope user` / `--scope project`）；不带 `-RepoUrl` 时直接复制当前目录。

## 3. 安装后初始化运行工程

技能包仅保留轻量入口，完整运行工程封装在 `scripts/runtime.zip`。在技能目录执行：

```bash
node scripts/setup-runtime.js
cd .keynote-studio-pro-runtime
npm install
npm run deploy:check
npm run studio
```

打开 `http://127.0.0.1:4173` 使用可编辑工作台。

指定目录或刷新已有运行工程：

```bash
node scripts/setup-runtime.js "D:/path/to/keynote-runtime" --force
```

环境依赖：

- Node.js 20+、npm
- FFmpeg / FFprobe（含 libx264；不在 PATH 时设置 `FFMPEG_PATH` 与 `FFPROBE_PATH`）
- 支持 WebGL 的 Chromium（Remotion 渲染与 3D 组件需要）

## 4. 完整性自检

```bash
node scripts/validate-skill.js
```

自检覆盖：`SKILL.md` frontmatter、版本一致性、`@references/` 引用、主题索引与主题文件、`runtime.zip` 内关键资产。

## 5. 更新与卸载

```bash
# 全局 CLI 安装
npx -y skills update keynote-studio-pro -g -y
npx -y skills remove keynote-studio-pro -g -y

# Git 克隆安装（Windows PowerShell）
$target = "$env:USERPROFILE\.workbuddy\skills\keynote-studio-pro"
git -C $target pull
node "$target\scripts\setup-runtime.js" --force
```

Git 克隆安装卸载：删除对应技能目录后重启 WorkBuddy。

## 6. 发布到 GitHub

```bash
git init
git add .
git commit -m "Release keynote-studio-pro v1.8.0"
git branch -M main
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
```

建议同时创建 `v1.8.0` tag，便于需要固定版本的使用者按 tag 安装。
