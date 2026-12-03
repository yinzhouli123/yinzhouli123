# ROS 2 通信观测命令与证据范围

topic list 用于查看可见的话题名，topic info -v 用于核对端点和 QoS，topic echo 用于观察其自身订阅收到的样本。检查目标节点时，还需核实该节点实际订阅的话题和类型。

## 例题解析

排查次序为列出完整话题名、核对具体端点、观察样本，再核对目标节点的订阅和执行。每一步应注明观察者，避免把命令行订阅者的结果归给业务节点。

## 速查

| 命令 | 主要用途 | 注意事项 |
|---|---|---|
| `ros2 node list` | 查看可发现的节点 | 不证明节点业务正常 |
| `ros2 topic list` | 查看可发现的话题 | 不证明正在发布数据 |
| `ros2 topic info -v /topic` | 查看类型、端点及 QoS 信息 | 是排查 QoS 不匹配的关键命令 |
| `ros2 topic echo /topic` | 观察样本 | CLI 自己也是订阅者，可能受其 QoS 影响 |
| `ros2 topic hz /topic` | 估计收到消息的频率 | 结果受采样、调度和接收路径影响 |
| `ros2 doctor --report` | 检查 ROS 环境信息 | 不是完整的网络诊断工具 |
| `ros2 multicast receive` | 辅助检查多播可达性 | 需要对端配合，不能证明所有 DDS 流量都正常 |

```bash
echo "$ROS_DISTRO"
echo "$ROS_DOMAIN_ID"
echo "$RMW_IMPLEMENTATION"
ip addr
ip route
ping <对端IP>
```

```bash
ros2 control list_controllers
ros2 control list_hardware_components
ros2 control list_hardware_interfaces
```

## 自测

topic list、topic info -v 和 topic echo 各能回答哪一层问题？

<details>
<summary>参考答案</summary>

依次看可见名称、端点配置和观察者收到的样本；控制器自己的输入还要单独核对。

</details>
