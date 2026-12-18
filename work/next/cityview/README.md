# 汴京一日

[**下载三维场景展示片 MP4**](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/cityview/Bianjing.mp4)　·　[循环预览](Bianjing.webp)　·　[全城模型](../Qingming-Whole.glb)

镜头沿着水路看汴京，从城外一叶系舟，到入夜时虹桥下一片碎银。30 秒，全片 720 帧，无对白。画面采用 H.264，1920 × 816，24 帧每秒。声音采用 48 kHz AAC 立体声。

| 入点（秒） | 取景 | 镜头 |
| ---: | --- | --- |
| 0 | 春郊溪桥 | 穿过树影向溪桥靠近，前景枝叶让出河湾和田间小路。 |
| 3.5 | 汴水船埠 | 沿航道向前，帆船与沿岸铺面依次进入画面。 |
| 7.5 | 桥上市集 | 镜头在桥侧横移，顺着拱形桥面看摊棚与人群。 |
| 10 | 虹桥落桅 | 由高处绕向水面，漕船收桅、转向，船头推开水纹。 |
| 16.5 | 城外通衢 | 贴近城楼，远山上的落日从屋脊一侧露出来。 |
| 20.5 | 城内街市 | 镜头越过瓦顶，街边的店铺和灯笼逐渐亮起。 |
| 24.5 | 月下虹桥 | 贴近河面，桥灯与月光在波纹中交错。 |

## 高空环视

[汴河舟楫](Waterway.webp) 沿虹桥上空绕行，[市楼灯火](Lanterns.webp) 越过密集的屋脊望向城门。两个机位单独渲染，各自循环 5 秒。点击首页动图可查看原尺寸。

## 宽幅图集

五个机位各自以 5120 × 2176 渲染，缩采样为 3840 × 1632。点击画面可查看大图。

[![汴水船埠](Quay.jpg)](Quay.jpg)

[![虹桥落桅](Rainbow.jpg)](Rainbow.jpg)

[![城楼夕照](Gate.jpg)](Gate.jpg)

[![街市上灯](Market.jpg)](Market.jpg)

[![月下虹桥](Moonrise.jpg)](Moonrise.jpg)

## 渲染方法

[场景源文件](../model.js) 生成地形、建筑、舟船、树木与市民。[离线渲染器](../sisters/city.cpp) 逐帧计算相机投影、水面反射、阴影、天空和灯光。影片中的船桅会放倒，桥边的纤夫会随拉索动作，其他市民主要有轻微的身体动作。街上车马位置固定。单体 GLB 保留静态几何，影片的昼夜变化与水波由渲染器计算。

[views.py](views.py) 记录七条相机路径和光照参数。影片先以 2240 × 952 渲染，按相机位移和深度计算运动模糊，再缩至输出尺寸。[river.py](river.py) 使用项目[音色库](../sisters/score.py) 编写这段器乐与环境声。

在 Linux 下安装 Node.js、g++、Python 3 和带 libx264、AAC 的 FFmpeg。以下命令从仓库根目录执行。中间片段和成片写入 `work/next/tests/cityview`，便于与发布版对照。

```sh
cd work/next
npm ci --prefix ..
python3 -m pip install numpy scipy Pillow
mkdir -p demo/cache
node demo/extract.cjs
node demo/cache/shot.cjs set-only
bash sisters/compile.sh city
python3 cityview/river.py tests/cityview
python3 -u cityview/views.py tests/cityview
ffprobe -v error -show_streams tests/cityview/Bianjing.mp4
```

若需重建首页的 8 秒循环动图，需 FFmpeg 启用 `libwebp_anim`。在上面的渲染结束后运行以下命令。

```sh
python3 cityview/views.py tests/cityview preview
```

若只生成两个高空环视镜头，在三维场景缓存和渲染器就绪后执行以下命令。每条相机轨迹首尾相接，以每秒 15 帧渲染，输出 800 × 320 的循环 WebP。

```sh
python3 cityview/panorama.py tests/cityview
```
