# DDS 与 Zenoh 的通信路径

跨网段发现困难时，换一个 RMW 之前要问什么？

## 课堂讲解

### 常见通信路径

| 名称 | 定位 | 你应该记住什么 |
|---|---|---|
| `rmw_fastrtps_cpp` | 使用 Fast DDS 的 ROS 2 RMW 实现 | ROS 2 应用通过 RMW 使用 Fast DDS |
| `rmw_cyclonedds_cpp` | 使用 Cyclone DDS 的 ROS 2 RMW 实现 | 也是 DDS 路径，但实现和配置可能不同 |
| `rmw_zenoh_cpp` | 使用 Zenoh 的 ROS 2 RMW 实现 | 不是 DDS 实现；发现和数据通信采用 Zenoh 机制 |

`RMW_IMPLEMENTATION` 用于选择当前环境要使用的 RMW 实现，例如：

```bash
echo "$RMW_IMPLEMENTATION"
```

如果环境变量没有显式设置，ROS 2 也可能使用安装环境中的默认实现。切换 RMW 通常需要确保对应实现已经安装，并在启动节点前设置好环境。

### 什么情况下考虑 Zenoh？

当机器人部署涉及跨网段、多站点、复杂网络拓扑或需要集中管理通信路径时，可以评估 Zenoh 的路由能力和部署方式。

但要避免两个误区：

- **误区一：** 换成 Zenoh 就一定能解决所有多机通信问题。
- **误区二：** 一端用 DDS、另一端用 Zenoh，只要 Topic 名称相同就会自动互通。

实际部署需要考虑双方 RMW、路由配置、端口、防火墙、网络拓扑和必要的桥接方案。更换中间件也会带来部署与维护成本，应该由问题和需求驱动，而不是把它当作排障万能开关。

<details>
<summary>展开核对答案</summary>

先确认当前故障在发现还是数据路径，再核查两端配置、路由与必要的桥接。

</details>
