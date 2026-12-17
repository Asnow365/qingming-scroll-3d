# 汴河拾莲

一缕黑丝从小白掌心掠走莲花。小青追过市街，落向汴河。小白从船上迎来，两剑在花下碰了一下。水声平息，小青先看姐姐。

[有声分镜 MP4](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/lotus/Lotus-Storyboard.mp4) · [三维运镜底片 MP4](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/lotus/Bian-Layout.mp4) · [汴京全城 GLB（不含姐妹角色）](https://raw.githubusercontent.com/Asnow365/qingming-scroll-3d/main/work/next/Qingming-Whole.glb)

两条片子同为 13 秒、24 fps。分镜用八幅 AI 关键帧确定动作、光色和剪辑节奏，配有为这条时间线编写的合成音乐及音效。人物尚无连续表演。无声的三维底片有六段实际运镜，用于核对取景与空间。两片的日暮分段和合剑时点相同，画面没有逐像素配准。

## 取景与重绘

汴京来自本项目的 [model.js](../model.js) 和 [city.cpp](../sisters/city.cpp)。只渲染城市、河道、船只、市民等环境，未载入小青、小白的角色网格或骨骼。下表左列是四张实际的三维取景参考，右列是结合双人造型图生成的电影关键帧。AI 对建筑、远山、船位、群演和衣料做了重绘，飞檐处尤其明显。成片中需要跟踪的建筑和船只应以三维场景为定位依据。

| 原始三维取景 | AI 电影分镜 |
| --- | --- |
| ![早市](scouts/bridge.jpg) | ![汴河开场](frames/01-bridge.png) |
| ![桥前](scouts/boat.jpg) | ![船上拔剑](frames/03-draw.png) |
| ![市街](scouts/street.jpg) | ![踏瓦飞跃](frames/04-ridge.png) |
| ![月夜](scouts/moon.jpg) | ![双剑断线](frames/07-cut.png) |

## 八幅分镜

点击画面查看原图。

<table>
<tr>
<td width="50%"><a href="frames/01-bridge.png"><img src="frames/01-bridge.png" alt="虹桥远景"></a><br>01　虹桥远景</td>
<td width="50%"><a href="frames/02-thread.png"><img src="frames/02-thread.png" alt="莲花离手"></a><br>02　莲花离手</td>
</tr>
<tr>
<td width="50%"><a href="frames/03-draw.png"><img src="frames/03-draw.png" alt="半剑出鞘"></a><br>03　半剑出鞘</td>
<td width="50%"><a href="frames/04-ridge.png"><img src="frames/04-ridge.png" alt="踏瓦飞跃"></a><br>04　踏瓦飞跃</td>
</tr>
<tr>
<td width="50%"><a href="frames/05-dive.png"><img src="frames/05-dive.png" alt="俯冲入夜"></a><br>05　俯冲入夜</td>
<td width="50%"><a href="frames/06-guard.png"><img src="frames/06-guard.png" alt="小白蓄势"></a><br>06　小白蓄势</td>
</tr>
<tr>
<td width="50%"><a href="frames/07-cut.png"><img src="frames/07-cut.png" alt="月下断线"></a><br>07　月下断线</td>
<td width="50%"><a href="frames/08-return.png"><img src="frames/08-return.png" alt="掌中还莲"></a><br>08　掌中还莲</td>
</tr>
</table>

## 剪辑表

| 入点（秒） | 帧数 | 镜头及后续表演方向 |
| ---: | ---: | --- |
| 0 | 48 | [虹桥远景](frames/01-bridge.png)　越过柳枝，朝河上放桅的货船推进 |
| 2 | 27 | [莲花离手](frames/02-thread.png)　黑线绷紧，花上水珠滞后 |
| 3.125 | 33 | [半剑出鞘](frames/03-draw.png)　小白伸手，小青压肩拔剑 |
| 4.5 | 33 | [日落市街](frames/04-ridge.png)　从左向右跟随，后足蹬瓦，剑尖先行 |
| 5.875 | 24 | [俯冲](frames/05-dive.png)　高位越肩向下看，追到汴河上方 |
| 6.875 | 27 | [小白蓄势](frames/06-guard.png)　压低重心，双手提剑，视线指向左下 |
| 8 | 42 | [双剑断线](frames/07-cut.png)　小青贴水，小白高落，剑尖在花下相接，黑线断开 |
| 9.75 | 78 | [归还](frames/08-return.png)　水花落下，小青看姐姐，小白看掌中花，余音退场 |

## 本地重制

在 `work/next` 执行。需要 Python 3、NumPy、SciPy、带 libx264 的 FFmpeg。关键帧原图已包含在仓库中，重剪不调用在线生成模型。混音复用了 [score.py](../sisters/score.py) 的合成乐器。

```sh
python lotus/montage.py
```

如需重渲三维底片，另需 Node.js、项目的 npm 依赖及支持 C++17 的 g++。相机起止点和日夜光照参数在 [layout.py](layout.py)。底片使用场景主体和原有的市民动画缓存。

```sh
npm ci --prefix ..
mkdir -p demo/cache
node demo/extract.cjs
node demo/cache/shot.cjs set-only
bash sisters/compile.sh city
python lotus/layout.py
```
