# DDS 发现、端点匹配与回调执行

发现阶段提供参与者和端点的信息。数据能否进入预期的回调，还取决于话题与类型、QoS 兼容性、数据通路及 Executor 调度。仅观察到话题名称不足以定位故障阶段。

## 例题解析

若可发现话题但订阅回调没有输出，至少存在两类解释：端点未匹配，或数据已就绪但回调尚未调度。分别检查端点信息和执行时序可以区分两类故障。

## 速查

| 对象 | 含义 |
|---|---|
| Domain | 通信逻辑隔离域；不同 `ROS_DOMAIN_ID` 通常不会在普通 DDS 配置下互相发现 |
| DomainParticipant | 节点进程或通信上下文参与 DDS Domain 的实体；一个进程不一定只对应一个 Participant |
| DataWriter | 发布数据的一端，对应 ROS 2 Publisher 背后的写入实体 |
| DataReader | 接收数据的一端，对应 ROS 2 Subscriber 背后的读取实体 |
| Discovery | 让通信实体发现对方并了解对方的相关信息 |
| RTPS | DDS 常见的线上互操作协议，用于发现和数据通信 |

| 检查项 | 作用 | 常见误区 |
|---|---|---|
| `ROS_DOMAIN_ID` | 确认节点是否在预期的 Domain 中 | IP 相通就以为 Domain 无关紧要 |
| 网络接口与路由 | 确认流量是否走了正确的网卡和路径 | 机器有多个网卡，却没有确认实际选路 |
| UDP 与防火墙 | 检查发现和数据通信所需的流量 | 只检查 ICMP 的 `ping` |
| 多播 | 检查当前 DDS 发现配置是否依赖多播，以及多播能否通过网络 | 认为跨网段多播一定能正常工作 |
| 容器网络 | 检查 Docker 网络模式、UDP、接口和多播行为 | 容器能访问宿主机，就认为 DDS 一定正常 |
| RMW 实现与配置 | 确认两端使用的实现、发现配置和兼容性 | 认为只要话题名相同就必然互通 |

## 配套示例

```bash
echo "$ROS_DOMAIN_ID"
echo "$RMW_IMPLEMENTATION"
ros2 doctor --report
ros2 node list
ros2 topic list
ros2 multicast receive
```

## 自测

能列出对端的话题后，下一条证据查什么？

<details>
<summary>参考答案</summary>

查预期的发布和订阅端点、类型及 QoS；还要分清消息未送达和回调未得到执行这两种现象。

</details>
