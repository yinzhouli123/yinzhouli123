# Wait Set 的就绪语义

Wait Set 反映被监视实体是否具备可处理工作。在课程讨论的订阅场景中，就绪标志不能给出积压消息数。评估积压还需独立观察到达速率、处理速率或消息年龄。

## 例题解析

假设订阅端分别积压 1 条和 3 条可处理消息。在两个场景中均可能观察到 ready。因此，无法从这一观测反推出排队长度。

## 速查

| 组件 | 主要作用 |
|---|---|
| DDS History / 接收缓存 | 管理消息历史和待处理数据 |
| Wait Set | 反映可执行实体是否 Ready |
| Executor | 选择实体并调度 |
| Callback | 处理具体业务消息 |

## 配套示例

```text
Subscription A：Ready
Subscription B：Not Ready
Timer C：Ready
Service D：Not Ready
          |
          v
        Wait Set
          |
          v
       Executor
          |
          v
      选择 Callback
```

## 自测

一个订阅端积了三条消息，看到 ready 能读出数字 3 吗？

<details>
<summary>参考答案</summary>

ready 提供可执行的线索。要判断积压程度，还要观察时间戳、处理速率或队列指标。

</details>
