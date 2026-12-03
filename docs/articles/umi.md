# UMI 示范数据：观测对齐、动作标签与位姿锚点

UMI（Universal Manipulation Interface）使用手持夹具采集人类示范，并将观测与后续运动配对，用于学习机器人策略。

一个训练样本由决策时刻可用的观测和随后一段示范动作构成。动作标签可从夹具运动重建。

<a name="section-1"></a>

## 样本构成

| 分量 | 数据 | 时间范围 |
|---|---|---|
| 观测 | 图像、夹具状态、可用历史 | 决策前已采集且送达 |
| 动作标签 | 夹具位置、朝向和开口的后续变化 | 决策后的示范轨迹 |
| 执行目标 | 策略预测的末端目标 | 部署时由控制系统跟踪 |

拿杯子示范中，可选夹具接近杯柄、尚未闭合作为决策时刻。随后闭合与抬升的轨迹用于构造标签。

<a name="section-2"></a>

## 观测时刻与采样频率

100 ms 拍摄、120 ms 送达时，观测年龄为 20 ms；在 110 ms 的决策样本中该帧仍不可用。跨设备比较前需统一时基。

1 kHz 控制周期为 1 ms；200 Hz 反馈平均每 5 个控制周期更新一次；30 Hz 图像约每 33 ms 更新一次。重复读取同一帧不会增加独立观测数。

![图像在 100 ms 拍摄，110 ms 做决策时仍不可用，120 ms 送达时已经过去 20 ms。](figures/sample-arrival.svg)

<a name="section-3"></a>

## Action chunk 的固定锚点

本文采用以预测起点为锚点的局部相对位姿编码。同一批第 k 个目标为 **Tₐ · ΔTₖ**，Tₐ 是本次预测时的末端位姿。获得新观测并重新预测后才更新锚点。

一维算例：锚点为 10 cm，偏移为 +1、+2、+3 cm，目标为 **11、12、13 cm**。逐项累加会得到 11、13、16 cm，对应另一种编码。

![锚点为 10 cm，三个相对目标分别为加 1、2、3 cm，对应 11、12、13 cm。](figures/chunk-anchor.svg)

<a name="section-4"></a>

## 样本核查

核对图像采样与到达时刻、动作标签的未来时间窗、目标坐标系和批次锚点。另行记录推理与执行延迟。文中时间和频率均为教学算例。

## 参考资料

- [Chi 等 · Universal Manipulation Interface，RSS 2024](https://umi-gripper.github.io/)　手持示范采集、延迟匹配与相对轨迹表示
- [UMI · UmiDataset](https://github.com/real-stanford/universal_manipulation_interface/blob/d095ba9590df789df5189eea5ee7e431689038a6/diffusion_policy/dataset/umi_dataset.py)　数据采样、位姿编码与动作序列构造
