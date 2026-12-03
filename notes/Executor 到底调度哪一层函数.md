# Executor 到底调度哪一层函数

timer callback 里连调两个普通函数，这要排几次队？

## 课堂讲解

### Executor 是什么？

Executor 是 ROS 2 的回调调度机制。

主要负责：

- 等待可执行工作。
- 感知哪些实体 Ready。
- 选择可执行实体。
- 调度对应 Callback。
- 管理 Callback 的执行线程。

Executor 调度的是 ROS 2 可执行实体关联的回调，而不是所有普通 C++ 函数。

### 哪些实体会被 Executor 调度？

| 实体 | 典型触发条件 |
|---|---|
| Subscription | 有待处理消息 |
| Timer | 到期 |
| Service Server | 收到 Request |
| Service Client | 收到 Response 或相关事件 |
| Action Server | Goal、Cancel 等相关事件 |
| Action Client | Goal Response、Feedback、Result 等 |

Publisher 本身通常不是由 Executor 调度的 Callback。

例如：

```cpp
void timer_callback()
{
    process_image();
    update_motor();

    publisher_->publish(msg);
}
```

Executor 调度 `timer_callback()`。

进入 Callback 后：

- `process_image()` 由普通函数调用机制执行。
- `update_motor()` 由普通函数调用机制执行。
- `publish()` 由业务代码直接调用。

如果 `process_image()` 耗时 500ms，它仍然会占用当前 Callback 所在线程 500ms。

<details>
<summary>展开核对答案</summary>

这一层只调度 timer callback。进入之后是普通的同步调用；其中一步慢，线程会一直被它占着。

</details>
