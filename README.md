# 清明上河图 · 三维长卷

![虹桥](work/next/opening.jpg)

下载工程后用支持 WebGL 2 的浏览器打开 [三维游览](work/next/index.html)。点击「人物漫游」或按 G 进入，使用方向键或 W、A、S、D 行走，按 E 挥手，按 Shift 快跑。手机可用左侧摇杆或点按路面。

可编辑模型在 [Blender](work/next/Qingming.blend) 和 [GLB](work/next/Qingming.glb)。在项目根目录运行 `python3 -m http.server 8000 --directory work/next` 可以在本地预览。

## 汴京人物

女扮男装的少女手持带鞘长剑，带着家书归汴。用浏览器打开 [汴京人物](work/next/figures.html) 可环绕检视青衣剑客、阿娘、仕女、书生、挑夫、童子和守卫。下载 [少女动画模型](work/next/Traveller.glb) 可独立使用四段循环动作。完整的汴京模型保留 799 位城中人物的姿态，少女由网页另行生成。

在 `work/` 运行 `npm ci`，进入 `next/` 后，`python3 build.py` 构建游览页，`bash qa/walk.sh` 重算步行栅格并回放三座桥和城门的路线，`node qa/player.mjs` 检验少女动作。构建人物页需安装 fonttools 后运行 `python3 portraits.py`。

## 参考与署名

- 参考北宋张择端《清明上河图》卷，故宫博物院藏。[原卷图像来自维基共享资源](https://commons.wikimedia.org/wiki/File:Alongtheriver_QingMing.jpg)，随附 [38,414 × 1,800 像素原图](work/qing.jpg) 及网页使用的缩略图、局部裁图。原画已进入公有领域，数字图像的来源和权利说明请查阅其文件页。
- 主标题和招牌字形使用 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng)，附原字体与网页子集。版权归 The Ma Shan Zheng Project Authors 所有，遵循 [SIL Open Font License 1.1](work/OFL.txt)。
- 网页使用 [three.js](https://github.com/mrdoob/three.js)（MIT）和 [earcut](https://github.com/mapbox/earcut)（ISC）。授权文本随网页内嵌。工程用 [esbuild](https://github.com/evanw/esbuild)（MIT）打包，依赖版本见 [package-lock.json](work/package-lock.json)。
