# Wait Set 能告诉我队列积压了几条消息吗

一个订阅端积了三条消息，看到 ready 能读出数字 3 吗？

## 课堂讲解

### Wait Set 是什么？

Wait Set 是 Executor 感知可执行实体就绪状态的重要机制。

直观理解：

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

### Wait Set 与消息队列的区别

非常重要：

**Wait Set 不是一个保存所有 ROS 2 消息的统一队列。**

在常见的 DDS 通信路径中：

| 组件 | 主要作用 |
|---|---|
| DDS History / 接收缓存 | 管理消息历史和待处理数据 |
| Wait Set | 反映可执行实体是否 Ready |
| Executor | 选择实体并调度 |
| Callback | 处理具体业务消息 |

不能简单认为 Executor 内部存在一个按照消息到达时间排列的 FIFO 消息队列。

具体缓存和数据传递机制依赖中间件、QoS 和实现配置。

<details>
<summary>展开核对答案</summary>

ready 提供可执行的线索。要判断积压程度，还要观察时间戳、处理速率或队列指标。

</details>
