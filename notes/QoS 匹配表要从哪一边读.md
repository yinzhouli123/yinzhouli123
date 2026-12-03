# QoS 匹配表要从哪一边读

发布端 BEST_EFFORT，订阅端要求 RELIABLE，调大 depth 能让二者匹配吗？

## 课堂讲解

### QoS 兼容性：必须会判断

下面是两个最常见的兼容性判断。

| Publisher offered | Subscriber requested | 结果 |
|---|---|---|
| RELIABLE | RELIABLE | 兼容 |
| RELIABLE | BEST_EFFORT | 兼容 |
| BEST_EFFORT | BEST_EFFORT | 兼容 |
| BEST_EFFORT | RELIABLE | **不兼容** |

记忆方式：**发布端提供的 QoS 必须满足订阅端的要求。** 对 Reliability 来说，RELIABLE 提供的保证更强，而 BEST_EFFORT 订阅者接受这两种发布端。

Durability 的常见情况：

| Publisher offered | Subscriber requested | 结果 |
|---|---|---|
| VOLATILE | VOLATILE | 兼容 |
| TRANSIENT_LOCAL | VOLATILE | 兼容 |
| VOLATILE | TRANSIENT_LOCAL | 不兼容 |
| TRANSIENT_LOCAL | TRANSIENT_LOCAL | 兼容 |

实际判断应以 ROS 2 当前版本支持的 QoS 兼容规则为准；其他策略也可能影响端点是否匹配。

<details>
<summary>展开核对答案</summary>

不能。先比较对应策略下 offered 与 requested 的要求，depth 无法补足可靠性要求。

</details>
