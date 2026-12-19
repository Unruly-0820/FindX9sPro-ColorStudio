# OPPO Find X9s Pro 可换背板手机壳与离线 3D 设计室

同一个包边可以换不同背板和镜框。圆弧全背系列有 19 款可选，另外还有 4 款日常结构和 4 款镂空骨架。想用 TPU 95A 打印包边，可以试试平滑的墨玉、两侧带波纹的潮汐，或四角加厚的云角。无需磁吸或胶水。

解压后用桌面版 Chrome 或 Edge 打开 ColorStudio.html。拖动旋转，点击“展开”查看零件。可以分开调整壁厚、屏幕保护唇、背板厚度、镜框间隙和加高量，也能封闭安装缝、移动开孔或添加挂绳孔。选好配色后导出 3MF，已有配件时可仅导出包边。

工程按拓竹 X2D、0.4 mm 喷嘴及 0.20 mm 层高配置。第 1 盘为包边，第 2 盘为背板或专用嵌件，第 3 盘为镜框。请按盘核对耗材。开放式壳体请使用配套嵌件。镜框加高量从壳背起算。预览中的青色手机为示意件，图片为渲染图。不同耗材的收缩和回弹有差异，请先检查按键、镜头和贴膜周围的余量。未对全部组合做实物试装或跌落测试。

模型采用 CC BY-NC-SA 4.0，项目原创代码采用 MIT。模拟器内嵌的模型与图案沿用模型许可。Manifold 保留 Apache-2.0 许可，见 package/LICENSE。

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
