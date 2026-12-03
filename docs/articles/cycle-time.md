# 控制循环计时：周期、耗时与启动延迟

控制循环按计划周期重复读取状态、计算控制量、提交命令。分析时需区分“多久启动一次”和“一次执行多久”。

统一使用可比较的单调时钟。设 pₖ 为计划起点，sₖ 为实际起点，eₖ 为本轮终点。

<a name="p0"></a>

## 指标与采样点

| 指标 | 公式 | 用途 |
|---|---|---|
| 实际周期 | sₖ − sₖ₋₁ | 相邻两轮实际启动的间隔 |
| 执行耗时 | eₖ − sₖ | 本轮从开始到结束的经过时间，包含中途等待 |
| 启动延迟 | sₖ − pₖ | 实际启动相对计划的偏差 |

在本文列出的 ros2_control 源码版本中，主循环向 read、update、write 传入 measured_period。低频 controller 可能跳过若干轮，其实际更新间隔需单独记录。

![周期与耗时从哪里量起](../handbooks/figures/period-interval.svg)

<a name="p1"></a>

## 计算例

上轮实际起点 0 ms，本轮计划起点 10 ms、实际起点 12 ms、终点 14 ms。实际周期 **12 ms**，执行耗时 **2 ms**，启动延迟 **2 ms**。若仅将终点改为 15 ms，只有执行耗时变为 3 ms。

<a name="p2"></a>

## 分段测量与统计

按“请求锁 → 取得锁 → 完成复制”打点，分别计算等待与复制耗时。记录平均值、最大观测值、超期次数及反馈年龄。统计输出放到高频路径之外；并发读取统计量时同样需要同步。有限样本的最大值不能作为 WCET 上界。

<a name="p3"></a>

## 参考资料

- [ros2_control · ros2_control_node.cpp](https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/ros2_control_node.cpp)　周期起点、measured_period 与 read/update/write 调用顺序
- [ros2_control · controller_manager.cpp](https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/controller_manager.cpp)　控制器更新条件、接口释放与切换流程
