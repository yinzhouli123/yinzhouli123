# QoS 的 offered／requested 兼容关系

读兼容表时分别标明发布端提供的策略与订阅端请求的策略。仅就 Reliability 而言，RELIABLE 发布端可以满足 BEST_EFFORT 订阅端，反向组合不兼容。实际匹配还需检查其他策略。

## 例题解析

对两个同名、同类型的端点，若发布端提供 BEST_EFFORT 而订阅端请求 RELIABLE，Reliability 条件不满足。交换该对策略的方向后，仍需核查其余兼容条件。

## 速查

| Publisher offered | Subscriber requested | 结果 |
|---|---|---|
| RELIABLE | RELIABLE | 兼容 |
| RELIABLE | BEST_EFFORT | 兼容 |
| BEST_EFFORT | BEST_EFFORT | 兼容 |
| BEST_EFFORT | RELIABLE | **不兼容** |

| Publisher offered | Subscriber requested | 结果 |
|---|---|---|
| VOLATILE | VOLATILE | 兼容 |
| TRANSIENT_LOCAL | VOLATILE | 兼容 |
| VOLATILE | TRANSIENT_LOCAL | 不兼容 |
| TRANSIENT_LOCAL | TRANSIENT_LOCAL | 兼容 |

## 自测

发布端 BEST_EFFORT，订阅端要求 RELIABLE，调大 depth 能让二者匹配吗？

<details>
<summary>参考答案</summary>

不能。先比较对应策略下 offered 与 requested 的要求，depth 无法补足可靠性要求。

</details>
