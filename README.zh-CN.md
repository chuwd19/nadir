# 垂城 · NADIR

[**在线进入垂城**](https://chuwd19.github.io/nadir/) · [English](README.md)

一座用 Three.js 搭建的双层城市。乘玻璃直梯穿过云层，去日冕城看机械太阳。沿货运线向下，地下 3,200 米的钟水湾有一条发光的运河。

![天环上空的垂城主界面](docs/title.jpg)

## 本地运行

准备 Node.js 22.12 或更高版本、npm，以及支持 WebGL 2 并开启硬件加速的浏览器。

```sh
npm ci
npm run dev
```

打开 Vite 输出的本地网址。首次打开时默认使用简体中文。点击主界面右上角的 **EN** 可切换到英文，浏览器会记住你的选择。选择「进入垂城」抵达灯笼街，也可以从「城市地图」选择起点，或让「自动巡游」带你飞越整座城市。首次点击后启用声音。

在网址末尾加上 `#walk`、`#meridian` 或 `#bellwater` 可直接进入灯笼街、日冕城或钟水湾。建筑、动画与音景由浏览器实时生成。浏览器允许本地存储时，设置和飞车停靠位置会保存在当前设备。

## 推荐路线

从日冕城出发，沿天桥走向机械太阳。在广场上瞄准黄铜控制台，按 **E** 向下城送出一束光。保持游戏运行，乘电梯下到钟水湾，看看运河会如何回应。

| 操作 | 功能 |
| --- | --- |
| 点击场景 · Esc | 锁定鼠标 · 释放鼠标并打开设置 |
| WASD · Shift | 移动或驾驶 · 奔跑或加速 |
| 鼠标或方向键 | 环顾四周 |
| E 或锁定后的鼠标左键 · Q | 交互 · 选择另一站或使用空中服务 |
| Tab | 展开地图、查看不同高度、设置路标 |
| G · J | 寻找飞车或泊位 · 火箭背包起降 |
| 飞行时 Space / X · Z | 上升 / 下降 · 减速 |
| V · E 或 P | 切换飞行视角 · 在空闲泊位上方停靠 |
| C · 巡游时 Space | 切换模式 · 暂停巡游并环顾 |
| M · H · F | 静音 · 隐藏界面 · 切换全屏 |

触屏设备可用左下角摇杆移动，在其他区域拖动转向，轻触交互按钮使用设施。

## 构建与测试

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 生成静态网站 `dist/` 和可离线打开的单文件 `NADIR.html` |
| `npm run preview` | 在本机预览构建后的网站 |
| `npm test` | 先构建，再检查路径净空、步行、电梯、飞行、地图起点、中英文切换、离线运行和子路径部署 |

每次推送到 main 分支，[部署工作流](.github/workflows/pages.yml) 都会自动构建游戏并发布到 GitHub Pages。部署到其他静态网站时，请将 **`dist/` 中的全部内容** 一起发布。网页使用相对资源路径，可放在以仓库名命名的子目录下。需要单文件离线版时，只需复制构建生成的 `NADIR.html`。

浏览器测试默认通过 Playwright 启动本机的 Google Chrome，需要 WebGL 2。若使用 Playwright 提供的 Chromium，先运行 `npx playwright install chromium`，再将环境变量 `BROWSER_CHANNEL` 设为 `chromium`。单独运行 `npm run test:geometry` 可以在没有浏览器的环境检查航线净空。

## 代码导览

| 位置 | 内容 |
| --- | --- |
| [src/main.js](src/main.js) | 场景组装与渲染循环 |
| [src/meridian.js](src/meridian.js)、[src/strata.js](src/strata.js)、[src/bellwater.js](src/bellwater.js) | 日冕城、垂直裂隙与下城 |
| [src/street/](src/street/) | 步行路线、建筑内部、居民、公共交通与街道音景 |
| [src/air/](src/air/) | 飞车、背包、碰撞检测与停靠系统 |
| [src/journey.js](src/journey.js)、[src/atlas.js](src/atlas.js) | 巡游镜头、抵达位置与立体地图 |
| [src/prelude.js](src/prelude.js)、[src/locale.js](src/locale.js) | 菜单、偏好设置与本地化 |
| [src/sound.js](src/sound.js) | 实时合成的配乐与城市环境声 |
| [checks/](checks/) | 几何检查和浏览器测试 |

Three.js 和字体各自的授权信息见[第三方声明](THIRD_PARTY.md)。
