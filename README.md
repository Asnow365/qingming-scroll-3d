# 清明上河图 · 三维汴京

## 汴京一日

[![三维实景动态预览。船过虹桥，夕阳照上城楼，夜灯倒映在汴河里。点击观看完整影片。](work/next/cityview/Bianjing.webp)](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/cityview/Bianjing.mp4)

[**观看或下载 30 秒三维展示片**](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/cityview/Bianjing.mp4)　·　[五张 4K 宽幅渲染图](work/next/cityview/#宽幅图集)　·　[下载整座汴京 GLB](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/Qingming-Whole.glb)

从城外溪桥沿河入城。镜头掠过码头，绕到虹桥侧面，跟着船工落桅转向。夕阳下，城门前的车马在长桥上排开。等街市的灯亮起来，再回到汴河水面，看一轮月亮悬在桥顶。

### 汴河舟楫 · 日间

<a href="work/next/cityview/Waterway.webp"><img src="work/next/cityview/Waterway.webp" width="100%" alt="从虹桥上空俯瞰汴河与沿岸码头"></a>

### 市楼灯火 · 入夜

<a href="work/next/cityview/Lanterns.webp"><img src="work/next/cityview/Lanterns.webp" width="100%" alt="从瓦顶上方环绕正店与城门，街市灯火渐明"></a>

七个镜头均从本工程的连续三维场景逐帧渲染。影片为 1920 × 816、24 帧每秒，配有原创器乐和立体声环境音。[查看机位、时间表和渲染方法](work/next/cityview/)

<details>
<summary>早期取景与分镜</summary>

[13 秒三维运镜底片](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/lotus/Bian-Layout.mp4) · [13 秒有声分镜](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/lotus/Lotus-Storyboard.mp4) · [三维原景与八张关键帧对照](work/next/lotus/#取景与重绘)

</details>

## 从原画中的二十处景物出发

打开「原卷对照」，选一个分景，点「从此处步行」。如果先点三维图进入观景机位，也可按 G 从附近起步。漕船和拱下等水面镜头的起点设在岸边。按 R 回到出发点，按 C 到城里与姐姐相会。

[望落桅](http://127.0.0.1:8000/#walk-qing/mast)　·　[过溪桥](http://127.0.0.1:8000/#walk-qing/ford)　·　[游正店](http://127.0.0.1:8000/#walk-qing/tavern)

分景步行链接为 `#walk-qing/地点`，地点取 [分景表](work/next/details.json) 的 `id`。表中 `walk` 依次记录水平坐标 x、z、相机方位角、俯角和跟随距离。角度单位为弧度，落脚高度按地面或桥面计算。

## 原卷与三维分景

在上方全景点选地段，再选画下的地名。点左图或上图可回到原卷，红框标出此景的裁切范围。也可以拖动原卷，直接点画下的标签跳到另一景。三维图采用图集里的机位，进入后可以转动、拉近，也可以切换到人物漫游。

| 地段 | 本地服务启动后可直接打开的对照 | 其余分景 |
| --- | --- | --- |
| 郊野 | [溪桥系舟](http://127.0.0.1:8000/#compare-ford) | 驮队、春郊、花轿、骑驴 |
| 漕运 | [汴水船埠](http://127.0.0.1:8000/#compare-quay) | 漕船 |
| 虹桥 | [急船落桅](http://127.0.0.1:8000/#compare-mast) | 虹桥、桥头、桥市、拱下 |
| 河市 | [河岸商铺](http://127.0.0.1:8000/#compare-riverside) | |
| 城门 | [城楼与马道](http://127.0.0.1:8000/#compare-gatehouse) | 城外、驼队 |
| 街市 | [彩楼正店](http://127.0.0.1:8000/#compare-tavern) | 汴京、巷口、井市 |

原画采用散点透视，同一景物可以从多个方向观看。两图按题材与位置配对，视角、尺度与遮挡会有差异。桥底、院落深处及部分船帆采用推演的造型。原卷定位框对应原图的像素范围，三维全景上的红框表示大致位置。

## 临水近看

在「原卷对照」选下面任一分景，点三维图右下角的「临水近看」。拖动可转向，点「原卷对照」可回看对应画面。按 G 从附近的桥面或岸上开始步行。下列链接适用于上文的本地服务。

| 分景 | 可以看到的细节 |
| --- | --- |
| [溪桥系舟](http://127.0.0.1:8000/#water/ford) | 一叶小舟系在岸边，细浪绕过船尾和木桥桩 |
| [汴水船埠](http://127.0.0.1:8000/#water/quay) | 船埠上有人挑担，岸边有箩筐、货箱和麻袋 |
| [漕船相接](http://127.0.0.1:8000/#water/cargo) | 从篷船上方看对岸的栈桥和米行 |
| [急船落桅](http://127.0.0.1:8000/#water/mast) | 船工探桨入水，日光在桥影边缘闪动 |
| [河岸商铺](http://127.0.0.1:8000/#water/riverside) | 隔着运货小舟望向河市，船头有人正收拢缆绳 |
| [城外通衢](http://127.0.0.1:8000/#water/moat) | 从护城河上看车马过桥 |

本次按船工双手的位置补了六根竹篙和三组缆绳。工具形制、握持方式及吃水深度属于三维推演。网页、GLB 和 Blender 工程同步更新船工姿势及船具。网页根据船舷、桨、竹篙、岸石和木桩与水面的交线，绘制接触处的暗部、倒影和细浪。船只仍停在各自的位置。静态模型保留绘制的高光，Blender 沿用独立水面材质。静态长卷、图集、对照缩图和已完成的影片保留上一版取景。

## 单体模型中的汴水

[下载完整单体 GLB](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/Qingming-Whole.glb) 后即可独立导入，无需另存材质。模型里的水面保持静止，观察方向与光线改变时，波峰的高光也会移动。Blender 中请切换至「材质预览」，在视口中旋转观察虹桥附近的水面。

合并工具从河岸、桥桩和 24 艘船的几何中求出水线，按四个桨叶入水点补上涟漪。第一套 UV 对应内嵌的 4096 × 2048 水面颜色贴图，第二套 UV 以米为单位铺设 1024 × 1024 风纹法线贴图。两张贴图都由 [river_surface.py](work/next/river_surface.py) 生成。网页仍使用实时波纹和倒影，静态 GLB 的效果会有所不同。网页版下载菜单直接提供合并模型。单独保存的离线 HTML 仍支持在本地生成保留分件的原始场景。

在 `work/next` 下执行 `python qa/check_whole.py` 可对照分件源模型核对全卷的三角面、顶点、非水面颜色和水纹接缝。

## 可编辑的汴京

| 文件 | 内容 |
| --- | --- |
| [Qingming-Whole.glb](work/next/Qingming-Whole.glb) | 单文件、单对象、单网格。水面与陆地分用两个材质，包含 2,312,431 个三角面，内嵌顶点色和水面材质 |
| [Qingming.blend](work/next/Qingming.blend) | Blender 4.3.2 工程，含分组场景、灯光、动态水纹、七个固定机位和一台游览相机 |
| [Qingming.glb](work/next/Qingming.glb) | 单场景 glTF 2.0 静态模型，保留物件层级与顶点色。若导入后显示灰白，请启用顶点色 `COLOR_0` |
| [Qingming-32K.jpg](work/next/Qingming-32K.jpg) | 32,000 × 6,784 像素的正交长卷，适合局部放大 |
| [Qingming-4K.zip](work/next/Qingming-4K.zip) | 二十张 3,840 × 2,160 像素的分景图 |
| [score.wav](work/next/demo/score.wav) | 48 kHz 双声道混音，含乐器、脚步、水声和环境声 |

在 Blender 中打开时间轴，跳到第 **1681 帧**，按空格沿卷游览。到第 6264 帧为止共 191 秒，每秒 24 帧。编辑「08 · 全卷游览」可修改相机轨迹，移动「游览 · 取景中心」可改变镜头朝向。渲染模式能看到水面波纹。前七个机位从第 1 帧起每隔 240 帧切换一次。

本版 GLB 含 799 位人物、126 座建筑、24 艘船、366 棵树和 41 头牲畜，约 232 万个三角面。角色动作和影片剪辑由程序驱动，静态 GLB 和 Blender 场景中的人群保留原姿态。影片、网页与 Blender 各自使用独立的灯光和材质实现，画面会有差异。

## 从源码制作

预制成品可直接使用。以下命令适用于 Linux 和 Bash，建议在项目副本中重制，输出会覆盖同名文件。构建环境使用 Node.js 24、npm 和 Python 3.12。先在项目根目录运行以下命令，后面的步骤都从 `work/next` 执行。

```sh
cd work
npm ci
cd next
mkdir -p tests/walk
python3 build.py
```

### 人物、武打和镜头

安装 g++、FFmpeg 和 ffprobe。FFmpeg 需包含 libx264、AAC 和 drawtext。下面的命令使用仓库内的 GLB 和贴图。打包的小青、小白各带 2048 像素的基础色贴图。首发影片从原始模型读取 4096 像素贴图，复算时发丝和衣纹精度会有差异。

```sh
python3 -m pip install numpy scipy Pillow fonttools
bash sisters/compile.sh skin city aura cluster
python3 sisters/unpack.py
python3 sisters/duet.py
python3 sisters/duet.py --city
node qa/duet.mjs
node qa/duet.mjs TwinBlades-City.glb
node qa/player.mjs qing
node qa/player.mjs bai
```

[骨骼与权重](work/next/sisters/rig.py) 和 [关节曲线](work/next/sisters/motion.py) 驱动角色。[双人调度](work/next/sisters/choreography.py) 记录落脚、视线、对剑、镜位和焦距。[动作导出](work/next/sisters/duet.py) 每秒取 48 组姿态，两个角色共用同一条时间轴。动作自检直接读取导出的 GLB，在第 512、543 和 595 电影帧检查交剑、空招和托剑。

若改了单人骨架或权重，先执行 `python3 sisters/export.py`，核对 `tests/rig/` 下的新模型，再将两个 GLB 移到 `work/next` 替换旧文件，重建双人动画。角色图鉴用 `python3 portraits.py` 构建，最后运行 `python3 build.py` 更新离线游览版。

### 渲染《汴月双锋》

```sh
mkdir -p demo/cache
node demo/extract.cjs
node demo/cache/shot.cjs set-only
export OPENBLAS_NUM_THREADS=1
WIDTH=960 python3 sisters/film.py test 14.65 18.75 21.32 22.62 24.8 29.375
python3 sisters/keyart.py
python3 -u sisters/render_movie.py
```

试帧在 `tests/rig/rush/`。成片先在 2320 × 986 下渲染，再缩至 1920 × 816。城景和人物分层采样，剑光取自真实剑刃的运动轨迹。逐帧的灯光、水面与剑气分别见 [light.cpp](work/next/sisters/light.cpp)、[city.cpp](work/next/sisters/city.cpp)、[aura.cpp](work/next/sisters/aura.cpp)。

每 72 帧验证并缓存一次。中断后同一命令可续算。修改镜头后可指定需要重拍的缓存起始帧，例如 `python3 sisters/render_movie.py 432 504`。若需整片重算，请先移走 `tests/rig/negative/`。默认使用仓库里的配乐。用 `python3 sisters/score.py` 可重新生成混音，再用 `python3 sisters/render_movie.py mux` 合成。完成时会核对总帧数并整片解码。

此前的 `demo/produce.sh` 只重建旧版《归汴》样片，输出到 `demo/cache/`。它与当前发行的姐妹版剧情片有造型和字幕差异。

### 改动街巷和水面

[parts/](work/next/parts/) 存放分区建模代码及水面着色器。[assemble.py](work/next/assemble.py) 把它们与 `v1/model.js`、`engine.js` 合并，生成 `model.js`、`render.js`、字形数据和桨位。[renderer.py](work/next/renderer.py) 在每次构建网页时同步角色光照和水面着色器。请直接编辑源文件，重新构建会覆盖生成文件。改过桥梁或街巷后，应同步更新通行范围。

```sh
python3 -m pip install fonttools
python3 assemble.py
../node_modules/.bin/esbuild bake-paths.js --bundle --platform=node --outfile=tests/walk/bake.cjs
node tests/walk/bake.cjs
python3 build.py
```

[水线计算](work/next/parts/waterline.js) 在建场时按水位切取三角面并生成距离图。红通道对应岸边和木桩，绿通道对应船体与船具。[水面着色器](work/next/parts/water.glsl) 以同一套世界坐标绘制不同机位下的水纹。下列命令会验证两档纹理尺寸、24 艘船的水线、四个桨位、六根竹篙、三组缆绳和船工握点。检查脚本无需启动浏览器。

```sh
../node_modules/.bin/esbuild qa/waterline.js --bundle --platform=node --outfile=tests/walk/waterline.cjs
node tests/walk/waterline.cjs
```

### 导出新模型

已有分件模型 `Qingming.glb` 时，安装 NumPy、SciPy 和 Pillow 后从 `work/next` 运行 `python whole.py` 即可单独生成合并版。脚本逐层累计平移量，将顶点转换到同一坐标系，同时去掉双面材质中顶点索引完全相同的重复三角面。

```sh
../node_modules/.bin/esbuild file.js --bundle --platform=node --outfile=file.cjs
node file.cjs
blender --background --factory-startup --python-exit-code 1 --python blendscene.py
```

导出 Blender 工程时需让 Blender 进程能调用 `node` 读取游览路径。可用下列命令检查本版对象数量、机位、雾距与水纹动画。增减物件后应相应修订 [check-native.py](work/next/check-native.py) 的预期数量。

```sh
blender --background Qingming.blend --python-exit-code 1 --python check-native.py
```

<details>
<summary>重绘二十景与 32K 长卷</summary>

这两项需要额外的磁盘和渲染时间。脚本使用 Python Playwright、安装在 `/usr/bin/chromium` 的 Chromium 和 Node 图像库 sharp。若浏览器路径不同，请调整 `album.py` 和 `print.py`。每次全量重绘前，先将旧的 `tiles/` 移到其他位置，以免脚本复用已有的分片。

```sh
python3 -m pip install playwright
npm install --prefix .. --no-save --package-lock=false sharp@0.35.5
../node_modules/.bin/esbuild test.js --bundle --outfile=test.bundle.js
python3 album.py {1..20}
node ruralRefs.cjs
node buildRefs.cjs
python3 print.py
node qa/seams.cjs
node stitch.cjs
node thumbnails.cjs
python3 build.py
```

长卷分为上下两排共 20 个视图。每块四周多渲染 150 像素，[paper.cjs](work/next/paper.cjs) 依据整卷坐标重新计算纸纹。拼接与校验使用相同的处理方法，校验会比较 28 处接缝两侧对应的 144 像素宽重叠区。

[分景表](work/next/details.json) 记录 20 个相册机位、采样时间和原卷裁框。`rect` 依次为左上角横坐标、纵坐标、宽度与高度，单位为原图像素。`id` 对应三维机位链接的井号后缀，加上 `compare-` 前缀可直接打开对照页。`ruralRefs.cjs` 从原卷裁图，`buildRefs.cjs` 从相册生成三维缩略图。`opening.jpg` 和 `full.jpg` 是网页单独使用的封面及缩略长卷，由 `thumbnails.cjs` 分别从第六张分景图与正交长卷生成。

</details>

### 校验与重新打包

在刚解压的项目根目录运行 `sha256sum -c SHA256SUMS`，可核对原始交付文件。编辑之后，从 `work/next` 运行以下命令可查看收录清单并生成新的 `Guibian.zip`，包含新的校验值。

```sh
python3 qa/verify.py --decode
python3 qa/master.py
python3 release/package.py --dry-run
python3 release/package.py
```

## 参考与署名

- 参考北宋张择端《清明上河图》卷，故宫博物院藏。[原卷图像来自维基共享资源](https://commons.wikimedia.org/wiki/File:Alongtheriver_QingMing.jpg)，随附 [38,414 × 1,800 像素原图](work/qing.jpg) 及网页使用的缩略图、局部裁图。原画已进入公有领域，数字图像的来源和权利说明请查阅其文件页。
- 主标题和招牌字形使用 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng)，附原字体与网页子集。版权归 The Ma Shan Zheng Project Authors 所有，遵循 [SIL Open Font License 1.1](work/OFL.txt)。
- 网页使用 [three.js](https://github.com/mrdoob/three.js)（MIT）和 [earcut](https://github.com/mapbox/earcut)（ISC）。授权文本随网页内嵌。工程用 [esbuild](https://github.com/evanw/esbuild)（MIT）打包，依赖版本见 [package-lock.json](work/package-lock.json)。
- 短片配乐与环境音由程序合成。姐妹重逢与武打情节均为虚构。画卷采用散点透视，模型中的建筑纵深、背街、遮挡区域、颜色和人物位置经过推演，未作考古测绘认证。
