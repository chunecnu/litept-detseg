# LitePT-DetSeg

[打开项目主页 · Project page](https://chunecnu.github.io/litept-detseg/) · [演示视频 · 03:20](https://chunecnu.github.io/litept-detseg/film.mp4) · [系统架构](flow-zh.svg) · [Architecture](flow-en.svg)

车载激光雷达语义分割、三维检测与在线跟踪。页面支持中英文切换，提供同帧点云对比、分场景视频回放和实测指标。

This repository hosts the static project page. The film shows single-frame E50 predictions with confirmed V2.1 tracks in 10 scenes from the [nuScenes](https://www.nuscenes.org/nuscenes) validation set. The architecture diagram describes the multi-frame pipeline. The tracking comparison uses all online hypotheses with the same detector.

Data attribution — nuScenes by Motional, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The visualizations project LiDAR scans with predicted semantic colors, boxes, and trajectories. These derived visualizations are shared under the same license.
