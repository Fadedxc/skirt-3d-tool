# Skirt 3D Tool / 裙子 3D 工具

A browser-based parametric 3D skirt generator. Adjust the style, pattern and
wind sway, then export the result as a model you can use in Blender or other
3D tools — no modelling from scratch.

在浏览器里参数化生成 3D 裙子：调整款式、花纹和风吹摆动，然后导出模型到
Blender 等 3D 工具里使用，不用从零建模。

**Live demo / 在线演示:** https://fadedxc.github.io/skirt-3d-tool/

## Features / 功能

- **Styles:** pleated (knife / box / accordion), A-line flare, gathered,
  tight/bodycon
  款式：百褶（刀褶 / 箱褶 / 风琴褶）、喇叭 A 字、抽褶、紧身包臀
- **Shape controls:** skirt length, hem flare, pleat count and pleat depth
  形状：裙长、裙摆、褶数、褶深可调
- **Patterns:** plaid, houndstooth, stripes, polka dots and floral, with
  three-colour controls and custom pattern image upload
  花纹：格纹、千鸟格、条纹、波点、小花，三色自调，可上传自己的花纹图
- **Wind sway:** strength, speed and direction
  风吹摆动：强度、速度、风向可调
- **Camera:** presets and auto-rotation; drag to rotate, pinch to zoom
  相机：预设视角和自动旋转；拖拽旋转、双指缩放
- **Export:**
  - **GLB** with embedded texture (metres, Y-up, Blender-ready)
  - **OBJ** mesh
  - **PNG** render, optional transparent background

  导出：GLB（含贴图，米制、Y 轴向上，可直接进 Blender）、OBJ、PNG
  （可透明背景）

## Usage / 使用

Open the [live demo](https://fadedxc.github.io/skirt-3d-tool/), or run it
locally — it is a static site with no build step:

打开[在线演示](https://fadedxc.github.io/skirt-3d-tool/)即可，或在本地运行
（纯静态页面，无需构建）：

```bash
git clone https://github.com/Fadedxc/skirt-3d-tool.git
cd skirt-3d-tool
python3 -m http.server 8000
# open http://localhost:8000
```

## Project structure / 项目结构

| File | Description |
| --- | --- |
| `index.html` | Page markup / 页面结构 |
| `styles.css` | UI styles / 界面样式 |
| `app.js` | Skirt generation, patterns, wind sway and export logic / 裙子生成、花纹、风吹摆动与导出逻辑 |
| `vendor/three-bundle.js` | Bundled [Three.js](https://threejs.org/) (MIT) / 打包的 Three.js |

## Status / 状态

New project, first release. Phone gestures and pattern upload are still being
checked on-device. Issues and pull requests are welcome.

新项目，第一版。手机手势和花纹上传还在真机验证中。欢迎提 Issue 和 PR。

## License / 许可

[MIT](LICENSE) © 2026 Fadedxc

Bundled third-party code: Three.js, © 2010–2026 Three.js Authors,
SPDX-License-Identifier: MIT (license notice retained in
`vendor/three-bundle.js`).
