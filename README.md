# LitePT-DetSeg

[项目主页](https://chunecnu.github.io/litept-detseg/) · [场景图集](https://chunecnu.github.io/litept-detseg/#gallery) · [系统架构](flow-zh.svg) · [性能目标](https://chunecnu.github.io/litept-detseg/#results) · [E50 验证实测](https://chunecnu.github.io/litept-detseg/#measured)

多帧激光雷达联合感知。视频展示 10 个 nuScenes 场景中的 400 个验证关键帧。图集支持在同一时间戳和视角下切换原始扫描、点云语义、三维框、轨迹，以及单帧和多帧模型的对照。

| nuScenes | mIoU | mAP | NDS | AMOTA |
|---|---:|---:|---:|---:|
| 性能目标 / Targets | 80.4% | 70.4% | 73.1% | 75.3% |
| 单帧实测 / Single-frame E50 | 79.65% | 51.28% | 48.34% | 34.43% |
| 多帧实测 / Multi-sweep E50 | 80.47% | 56.66% | 60.96% | 47.21% |

首页和评测区的目标值共用同一组数据。样例、逐类图表与分距离分析均来自第 50 轮模型的实际输出。

The multi-sweep model uses up to 10 scans and outputs labels for the current scan. The film and primary views use the same epoch 50 checkpoint. Detection views show scores ≥ 0.45. The film and tracking views display confirmed tracks only. The seven-class online tracking scores include tentative hypotheses. Results compare entire systems with the same V2.1 tracker across 6,019 validation frames. Validation CSV scores are fractions.

Data attribution — [nuScenes](https://www.nuscenes.org/nuscenes) by Motional, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The visualizations project LiDAR scans with predicted semantic colors, boxes, and trajectories. These derived visualizations are shared under the same license.
