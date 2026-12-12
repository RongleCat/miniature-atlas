# Miniature Atlas · 微缩漫游图鉴

把城市、地标或记忆中的家乡，做成一段可以亲手探索的微缩旅程。

[在线演示](https://post.tiezhu.dev/) · [下载 Skill](https://github.com/RongleCat/miniature-atlas/releases/latest/download/miniature-atlas.zip) · [查看 SKILL.md](SKILL.md)

Miniature Atlas is an Agent Skill for building interactive dioramas from places, photos and travel memories. It includes a complete offline example, scene templates and a visual calibration tool.

## 试着和 Agent 说

> 用 $miniature-atlas 帮我做一段小时候的江南水乡。跟着一只装满橘子的竹筐，从果园坐船去赶集。我想亲手挑一张花纸，等到了集市，还能认出那颗橘子。

Skill 会引导 Agent 先设计一条连续的路线，再安排每一处的日常动效、可触碰的细节，以及沿途选择怎样改变结局。它也支持有楼层图和路线依据的景区、场馆导览。

## 安装

在支持项目级 Agent Skills 的工具中，可从项目根目录执行以下命令。

```sh
git clone --depth 1 https://github.com/RongleCat/miniature-atlas.git .agents/skills/miniature-atlas
```

也可以解压 [ZIP](https://github.com/RongleCat/miniature-atlas/releases/latest/download/miniature-atlas.zip)，将包含 `SKILL.md` 的整个 `miniature-atlas` 目录放入宿主的技能目录。支持导入单个技能文件的工具可以下载 [miniature-atlas.skill](https://github.com/RongleCat/miniature-atlas/releases/latest/download/miniature-atlas.skill)。

## 跑通第一个示例

脚本需要 Node.js 18 或更新版本，无需安装 npm 依赖。在本仓库根目录执行，目标目录需要是新目录。

```sh
node scripts/create.mjs demo ../my-forest
node ../my-forest/build.mjs
```

用浏览器打开生成的 `../my-forest/秋日森林.html`。点「寄一叶秋色」，在叠瀑摇风铃，等小火车经过枫桥站，再到镜湖点亮莲灯。试着在半路离开纸舟，看看还能不能跟上它。

| 创建模式 | 用途 |
| --- | --- |
| `demo` | 从完整的秋日森林示例入手，观察移轴景深、水流、角色与遮挡 |
| `example` | 用短例子理解跨场景的选择与反馈 |
| `scene` | 从空白工程创作新地点，用标定台定位景物和运动路径 |
| `guide` | 基于已核验的平面图和点位资料制作导览 |

创建工程和运行示例均可离线完成。创作新画稿时按宿主提供的图像能力和用户预算选择工具，脚本本身不调用生成服务。

## 创作手册

[三段旅程与十个选题](references/journeys.md) · [取材与核验](references/fieldwork.md) · [画面与动效](references/art-direction.md) · [图像工具](references/providers.md) · [工程与验收](references/production.md)

## 许可

[MIT](LICENSE)。内置示例的水彩底图由 Google Flow 生成。
