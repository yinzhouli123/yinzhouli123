# DDS 与 Zenoh 的通信路径

RMW 是 ROS 2 客户端库与中间件之间的抽象层。比较 DDS 和 Zenoh 路径时，需分别检验发现、端点匹配和数据传输。跨网段通信还取决于具体路由与网络配置。

## 例题解析

若两端位于不同子网，应先确认当前发现机制能否跨越该网络边界，再检查已匹配端点的数据路径。引入路由器时还需检验端点与路由器的连接配置。

## 速查

| 名称 | 定位 | 适用说明 |
|---|---|---|
| `rmw_fastrtps_cpp` | 使用 Fast DDS 的 ROS 2 RMW 实现 | ROS 2 应用通过 RMW 使用 Fast DDS |
| `rmw_cyclonedds_cpp` | 使用 Cyclone DDS 的 ROS 2 RMW 实现 | 也是 DDS 路径，但实现和配置可能不同 |
| `rmw_zenoh_cpp` | 使用 Zenoh 的 ROS 2 RMW 实现 | 不是 DDS 实现；发现和数据通信采用 Zenoh 机制 |

## 自测

跨网段发现困难时，换一个 RMW 之前要问什么？

<details>
<summary>参考答案</summary>

先确认当前故障在发现还是数据路径，再核查两端配置、路由与必要的桥接。

</details>
