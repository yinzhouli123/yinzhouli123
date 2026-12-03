# Executor 的调度边界

Executor 选择就绪的可执行实体并安排其回调运行。回调内部直接调用的普通函数沿当前调用栈执行，耗时计入该回调占用线程的时间。

## 例题解析

timer_callback 依次调用 process_image 和 publish。在未显式派发后台任务的前提下，process_image 的同步执行时间包含在 timer_callback 的线程占用时间中。

## 速查

| 实体 | 典型触发条件 |
|---|---|
| Subscription | 有待处理消息 |
| Timer | 到期 |
| Service Server | 收到 Request |
| Service Client | 收到 Response 或相关事件 |
| Action Server | Goal、Cancel 等相关事件 |
| Action Client | Goal Response、Feedback、Result 等 |

## 配套示例

```cpp
void timer_callback()
{
    process_image();
    update_motor();

    publisher_->publish(msg);
}
```

## 自测

timer callback 里连调两个普通函数，这要排几次队？

<details>
<summary>参考答案</summary>

这一层只调度 timer callback。进入之后是普通的同步调用；其中一步慢，线程会一直被它占着。

</details>
