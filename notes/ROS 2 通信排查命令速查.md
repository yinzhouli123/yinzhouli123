# ROS 2 通信排查命令速查

topic list、topic info -v 和 topic echo 各能回答哪一层问题？

## 课堂讲解

### 七、常用命令速查表

### ROS 2 通信观察

| 命令 | 主要用途 | 注意事项 |
|---|---|---|
| `ros2 node list` | 查看可发现的节点 | 不证明节点业务正常 |
| `ros2 topic list` | 查看可发现的话题 | 不证明正在发布数据 |
| `ros2 topic info -v /topic` | 查看类型、端点及 QoS 信息 | 是排查 QoS 不匹配的关键命令 |
| `ros2 topic echo /topic` | 观察样本 | CLI 自己也是订阅者，可能受其 QoS 影响 |
| `ros2 topic hz /topic` | 估计收到消息的频率 | 结果受采样、调度和接收路径影响 |
| `ros2 doctor --report` | 检查 ROS 环境信息 | 不是完整的网络诊断工具 |
| `ros2 multicast receive` | 辅助检查多播可达性 | 需要对端配合，不能证明所有 DDS 流量都正常 |

### 环境和网络

```bash
echo "$ROS_DISTRO"
echo "$ROS_DOMAIN_ID"
echo "$RMW_IMPLEMENTATION"
ip addr
ip route
ping <对端IP>
```

记住：`ping` 主要测试 IP 层的 ICMP 可达性，不等于 ROS 2 通信成功。

### `ros2_control` 排查

```bash
ros2 control list_controllers
ros2 control list_hardware_components
ros2 control list_hardware_interfaces
```

主要检查：

- 控制器是否处于 `active`。
- 硬件组件是否处于预期状态。
- 命令接口和状态接口是否存在。
- 命令接口是否被预期控制器 claim。
- 驱动器是否使能，以及目标值与实测值是否一致。

这些命令的可用性、参数和输出格式会因 ROS 2 发行版、`ros2_control` 版本及硬件插件而异。

<details>
<summary>展开核对答案</summary>

依次看可见名称、端点配置和观察者收到的样本；控制器自己的输入还要单独核对。

</details>
