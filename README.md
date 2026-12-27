# OPPO Find X9s Pro 可换背板手机壳与离线 3D 设计室

同一个包边可以换不同背板和镜框。圆弧全背系列有 19 款可选，另外还有 4 款日常结构和 4 款镂空骨架。想用 TPU 95A 打印包边，可以试试平滑的墨玉、两侧带波纹的潮汐，或四角加厚的云角。无需磁吸或胶水。

**[下载完整项目 ZIP](https://github.com/Unruly-0820/FindX9sPro-ColorStudio/archive/refs/heads/main.zip)** · [MakerWorld 模型与打印配置](https://makerworld.com/zh/models/3855263-oppo-find-x9s-pro-interchangeable-back-panel-phone) · [33 份预设 3MF](Print/)

解压后用桌面版 Chrome 或 Edge 打开 `ColorStudio.html`，无需联网。先选择 PETG 或 TPU 95A，再选款式和配色。拖动旋转，点击“展开”查看零件。可分别调整壁厚、屏幕保护唇、背板厚度、镜框间隙和加高量，也能封闭安装缝、移动开孔或添加挂绳孔。

## 新增四角贴合调节

**作者实装推荐 D 强扣。** 我在自己的 Find X9s Pro 上试过，D 档能正常装上，松紧最合适，日常使用中也起到了防摔作用。这是个人使用体验，未做标准化跌落测试。不同耗材、打印机和贴膜会影响配合，请先单独试打包边，遇阻不要硬压。

如果直边贴合、只有一个角松，可以只调那个角。**同款、同接口且只改四角时，点“仅导出包边”，重打第 1 盘即可。** 预设 3MF 保持原样，使用新参数需要从设计室重新导出。

| 四角贴合 | 侧壁额外内收 | 屏幕扣边额外内收 |
| --- | ---: | ---: |
| B 加收（基准） | 0.00 mm | 0.00 mm |
| C 紧扣 | 0.14 mm | 0.20 mm |
| **D 强扣（作者推荐）** | **0.23 mm** | **0.32 mm** |
| 自定义 | 0.00–0.50 mm | 0.00–0.59 mm |

表中数值均为相对 B 档的设计增量。扣边沿水平方向内收，保护唇高度单独调节。想放松可选 A 轻收或原版。

1. 设计室默认选中 B 档。要复现作者的四角设置，请在“四角贴合”中选 **D 强扣**。装配偏紧时退回 C 或 B 档。若只有背面右上角松，勾选“逐角调节”，选“右上”，其余三个角保持原值。
2. 拖动滑块或直接输入数字，步进为 0.01 mm。联动时，侧壁输入 0.18 mm，扣边会自动设为 0.25 mm。取消“扣边随侧壁联动”可单独调扣边。
3. 关闭逐角调节会把当前角的值应用到四角。重新联动会按各角侧壁值重算扣边。PETG 与 TPU 的设置在当前页面分别保留。
4. 核对 3D 标注，再导出 3MF 并重新切片。超过 D 档时尤其要留意装配阻力，顶膜、压键或需要强压时请停止安装。0.01 mm 是调节步进，实际配合取决于打印精度和材料。

## 打印与装配

工程按拓竹 X2D、0.4 mm 喷嘴及 0.20 mm 层高配置。第 1 盘为包边，第 2 盘为背板或专用嵌件，第 3 盘为镜框。请按盘核对耗材。开放式壳体请使用配套嵌件。镜框加高量从壳背起算。预览中的青色手机为示意件，图片为渲染图。不同耗材的收缩和回弹有差异，请先检查按键、镜头和贴膜周围的余量。未对全部组合做实物试装或跌落测试。

从包边内侧放入镜框，再装背板或嵌件，确认平齐后装机。旧镜头接口改为“同步 1 mm”时，需要配套更换第 1、3 盘。请检查超广角和闪光灯有无遮挡。TPU 款的握持段内收可独立调节，详见[柔壳使用说明](使用说明.txt)。

模型采用 [CC BY-NC-SA 4.0](LICENSE-MODELS.txt)，项目原创代码采用 [MIT](LICENSE-CODE.txt)。模拟器内嵌的模型与图案沿用模型许可。Manifold 保留 [Apache-2.0](package/LICENSE) 许可。

## 构建

使用 Python 3.10 或更高版本在解压目录执行 python src/build.py，可用标准库重建离线页面。assets/data.json 含 198 个工程资源，包含压缩网格、装配变换和配置。基础几何以网格提供。src/cad.js 和 size.js 处理孔、安装缝和尺寸，grip.js 定义材料预设，datum.json 定义基准孔位。要重建柔壳加强条，安装 numpy、shapely、manifold3d 后运行 python src/shapes.py，再构建页面。可选测试在安装 Node.js、Playwright 和 Chrome 后运行 node src/test.cjs 和 node src/catalog.cjs，导出到 qa 目录。Print 下的成品可独立使用。

## 文件索引

- 冰川雾窗　Print/Mist.3mf
- 行旅竖纹　Print/Cabin.3mf
- 潮汐握脊　Print/Surf.3mf
- 轻环留白　Print/Halo.3mf
- 交叉桁架　Print/Bridge.3mf
- 潮汐礁石　Print/Tide.3mf
- 疾风百叶　Print/Vector.3mf
- 落日拱廊　Print/Dawn.3mf
- 月下猫　Print/Nocturne.3mf
- 双鲤　Print/Koi.3mf
- 日弧　Print/Solstice.3mf
- 环星　Print/Orbit.3mf
- 奶油雏菊　Print/Bloom.3mf
- 柚子汽水　Print/Yuzu.3mf
- 芯片封装　Print/Die.3mf
- 逐风　Print/Swifts.3mf
- 海风　Print/Marina.3mf
- 相位　Print/Phase.3mf
- 花窗　Print/Rosette.3mf
- 探头兔　Print/Bunny.3mf
- 纸飞机　Print/Flight.3mf
- 落日　Print/Dusk.3mf
- 青海波　Print/Ripple.3mf
- 竞速　Print/Sprint.3mf
- 月山　Print/Moon.3mf
- 赛道　Print/Track.3mf
- 素板　Print/Blank.3mf
- 墨玉套件　Print/Ink.3mf
- 墨玉单包边　Print/InkFrame.3mf
- 潮汐套件　Print/Wave.3mf
- 潮汐单包边　Print/WaveFrame.3mf
- 云角套件　Print/Cloud.3mf
- 云角单包边　Print/CloudFrame.3mf
