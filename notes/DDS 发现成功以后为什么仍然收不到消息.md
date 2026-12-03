# DDS 发现成功以后为什么仍然收不到消息

能列出对端的话题后，下一条证据查什么？

## 课堂讲解

### DDS 的几个核心对象

| 对象 | 可以怎样理解 |
|---|---|
| Domain | 通信逻辑隔离域；不同 `ROS_DOMAIN_ID` 通常不会在普通 DDS 配置下互相发现 |
| DomainParticipant | 节点进程或通信上下文参与 DDS Domain 的实体；一个进程不一定只对应一个 Participant |
| DataWriter | 发布数据的一端，对应 ROS 2 Publisher 背后的写入实体 |
| DataReader | 接收数据的一端，对应 ROS 2 Subscriber 背后的读取实体 |
| Discovery | 让通信实体发现对方并了解对方的相关信息 |
| RTPS | DDS 常见的线上互操作协议，用于发现和数据通信 |

这里有一个值得记住的区别：**ROS 2 Node 和 DDS Participant 不是一对一的固定关系。** 具体如何映射取决于 ROS 2、RMW 实现和配置。

### 为什么节点能发现，却收不到消息？

至少有四类可能性：

1. **端点不匹配：** 例如 QoS 不兼容，或者消息类型、话题配置有问题。
2. **数据路径有问题：** 发现流量可达，但实际数据流量被防火墙、网络配置或其他因素阻断。
3. **发布端没有正常发数据：** 发布频率为零、回调没有执行，或者发布逻辑未触发。
4. **接收端没有正常处理：** Subscriber、Executor、应用回调或下游逻辑有问题。

Discovery 与数据传输有关联，但不应该简单地认为它们是同一条数据流、使用完全相同的网络路径。

### 多机通信要检查什么？

| 检查项 | 作用 | 常见误区 |
|---|---|---|
| `ROS_DOMAIN_ID` | 确认节点是否在预期的 Domain 中 | IP 相通就以为 Domain 无关紧要 |
| 网络接口与路由 | 确认流量是否走了正确的网卡和路径 | 机器有多个网卡，却没有确认实际选路 |
| UDP 与防火墙 | 检查发现和数据通信所需的流量 | 只检查 ICMP 的 `ping` |
| 多播 | 检查当前 DDS 发现配置是否依赖多播，以及多播能否通过网络 | 认为跨网段多播一定能正常工作 |
| 容器网络 | 检查 Docker 网络模式、UDP、接口和多播行为 | 容器能访问宿主机，就认为 DDS 一定正常 |
| RMW 实现与配置 | 确认两端使用的实现、发现配置和兼容性 | 认为只要话题名相同就必然互通 |

常用命令：

```bash
echo "$ROS_DOMAIN_ID"
echo "$RMW_IMPLEMENTATION"
ros2 doctor --report
ros2 node list
ros2 topic list
ros2 multicast receive
```

`ros2 multicast receive` 需要和另一端配合测试发送；具体命令支持与网络行为取决于当前 ROS 2 安装。`ros2 doctor --report` 可以帮助检查环境，但它不是 DDS 网络可达性的完整证明。

<details>
<summary>展开核对答案</summary>

查预期的发布和订阅端点、类型及 QoS；还要分清消息未送达和回调未得到执行这两种现象。

</details>
