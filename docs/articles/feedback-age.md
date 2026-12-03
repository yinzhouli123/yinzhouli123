# 反馈快照的一致性、新鲜度与采样同步

快照是控制器在一次读取中取得的一组反馈值。判断这些值能否用于当前控制周期，需要分别核查采样时刻、批次和读取过程。

快照固定一次读取所得的字段值。访问安全、批次一致、数据年龄与采样同步各有独立判据。

<a name="p0"></a>

## 反馈年龄

**测量年龄 = 消费时刻 − 采样时刻**，前提是两个时间戳已换算到同一时基。只有接收时戳时，可以计算接收后的等待时间。

算例：100 ms 拍摄、120 ms 送达，到达时图像已有 20 ms 的年龄。重放 110 ms 的在线决策时，该图像尚不可用。减小 QoS history depth 可减少历史样本积压，采集与传输延迟仍需单独测量。

![一次拍摄，三个时刻](../articles/figures/sample-arrival.svg)

<a name="p1"></a>

## 快照判据

| 属性 | 检查量 | 典型失效 |
|---|---|---|
| 访问安全 | 读写遵守同一同步协议 | 复制时存在并发写入 |
| 批次一致 | sequence、批次号或整批提交边界 | 六轴逐个更新，结果五新一旧 |
| 新鲜度 | 消费时的测量年龄与允许上限 | 复制完整，但整批反馈已过期 |
| 采样同步 | 各轴采样时刻的最大差值 | 同批交付的字段来自不同采样时刻 |

多关节目标应固定名称与下标映射。接口若要求全量更新，缺轴应拒收整条命令；允许部分更新时，须定义缺失轴的处理。

<a name="p2"></a>

## 诊断记录

在采集、接收、消费三个位置关联同一序号。序号停滞时定位最后一次有效采集或提交；序号递增而年龄持续超限时，分段比较传输与消费延迟。

<a name="p3"></a>

## 参考资料

- [ROS 2 Jazzy · Quality of Service settings](https://github.com/ros2/ros2_documentation/blob/jazzy/source/Concepts/Intermediate/About-Quality-of-Service-Settings.rst)　history、depth 及端点兼容性
- [Chi 等 · Universal Manipulation Interface，RSS 2024](https://umi-gripper.github.io/)　手持示范采集、延迟匹配与相对轨迹表示
