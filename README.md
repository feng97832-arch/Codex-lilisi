# 莉莉丝 · Codex 智能伙伴

银紫短发、玫瑰弯角和心形尾巴的小魅魔。向左拖动时她会躺在地上哭闹，向右拖动时会扇动翅膀飞行。

![莉莉丝的左右拖动动作](previews/moves.gif)

## 成品和素材

- [透明 PNG 图集](spritesheet.png) 使用 V2 格式，1536 × 2288 像素，每帧 192 × 208。前九行是状态动画，最后两行是 16 个视线方向。
- [完整动画视频](previews/Lilith.mp4) 和 [逐帧预览](previews/frames.png) 可用于核对动作顺序。
- [美术源素材](art/strips/) 包含角色主造型、动画条和视线参考。[生成提示词](art/prompts/) 和 [排版参考](art/layout-guides/) 可用于继续设计。左右拖动最终使用的提示词见 [拖动动作修订](art/prompts/drag-revision.txt)。

## 重建成品

准备 Python 3 和 Node.js，从仓库根目录运行：

```shell
python -m pip install -r requirements.txt
python scripts/build.py
```

构建脚本从 [排好帧的原始图集](art/before-sharpening.png) 开始，先增强细线对比，再加粗约 1.05 像素的外轮廓。结果写入 `build/spritesheet.png`。
