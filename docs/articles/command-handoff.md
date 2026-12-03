# 控制器切换：接口归属、命令缓冲与硬件反馈

在 ros2_control 中，controller 计算目标并写入 command interface；硬件插件在 write() 阶段读取该接口，将目标转换为设备命令。

controller 停用后停止正常 update；若 hardware 仍处于 Active，周期 write 可能继续。下次输出取决于缓冲值和硬件插件的发送规则。

<a name="p0"></a>

## 切换失败阶段

| 失败位置 | 可确定的事实 | 后续核查 |
|---|---|---|
| 前置检查拒绝切换，尚未执行停用 | 旧 controller 尚未因本次请求停用 | 活跃状态、冲突接口 |
| 旧 controller 已停用，新 controller 激活失败 | 旧控制器已停止正常更新 | 实际 claim、残留目标、插件门控 |

STRICT 表示切换请求的严格处理策略。部分步骤已执行时，须查询实际状态；请求结果不足以证明输出连续。

<a name="p1"></a>

## 命令交接与故障边界

| 层次 | 直接证据 |
|---|---|
| 控制器 | lifecycle 状态、接口是否已 claim |
| 命令缓冲 | 数值、来源、最后更新时间 |
| 硬件插件 | 模式请求、发送条件、实际发送记录 |
| 驱动器 | 模式确认、设备状态、执行反馈 |

解除 claim 本身不会清空旧目标。read 返回错误也不能证明停止命令已送达。通信恢复后，须按恢复契约处理旧指令。

<a name="p2"></a>

## 位置保持接管

若设计要求维持当前位置，先确认位置反馈有效且新鲜，再用该值初始化目标，核对第一条实际发送的命令与驱动模式反馈。初始零值、NaN 或单独一个有限数值，都不足以确认有效位置。

<a name="p3"></a>

## 参考资料

- [ros2_control · controller_manager.cpp](https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/controller_manager.cpp)　控制器更新条件、接口释放与切换流程
- [ros2_control · ros2_control_node.cpp](https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/ros2_control_node.cpp)　周期起点、measured_period 与 read/update/write 调用顺序
