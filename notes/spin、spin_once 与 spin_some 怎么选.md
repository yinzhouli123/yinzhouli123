# spin、spin_once 与 spin_some 怎么选

自己还有一段循环要跑，直接把 spin 放在循环前面会发生什么？

## 课堂讲解

### spin()

```cpp
rclcpp::spin(node);
```

这是常见的便捷接口，内部使用 SingleThreadedExecutor 管理 Node 并执行。

概念上：

```cpp
while (rclcpp::ok())
{
    wait_for_work();
    select_executable();
    execute_callback();
}
```

通常会持续阻塞当前调用流程，直到 Executor 停止运行。

手动写法：

```cpp
rclcpp::executors::SingleThreadedExecutor executor;

executor.add_node(node);

executor.spin();
```

其中：

| API | 职责 |
|---|---|
| `add_node()` | 将 Node 加入 Executor 管理范围 |
| `spin()` | 启动持续执行循环 |

`add_node()` 本身不会启动 Callback 执行。

### spin_once()

```cpp
executor.spin_once(
    std::chrono::milliseconds(100)
);
```

典型语义：

- 等待工作就绪。
- 最多等待指定时间。
- 执行一次可执行工作。
- 返回调用者。

100ms 是等待工作的超时时间，不是整个函数执行时间的严格上限；Callback 自身耗时还需要计算在内。

### spin_some()

```cpp
executor.spin_some();
```

典型语义：

- 处理当前可执行的一批工作。
- 不持续等待未来的新工作。
- 执行完当前批次后返回。

注意：

`spin_some()` 不保证清空所有消息缓存，也不保证处理所有未来到达的消息。

具体执行数量和时间行为需要结合 ROS 2 发行版及 Executor 实现确认。

### 三者对比

| API | 等待行为 | 执行行为 |
|---|---|---|
| `spin()` | 持续等待 | 持续执行 |
| `spin_once()` | 最多等待指定时间 | 执行一次工作 |
| `spin_some()` | 不持续等待新工作 | 尽可能处理当前工作 |

工程建议：

- 普通 ROS 2 Node：优先使用 `spin()`。
- 需要手动控制执行循环：考虑 `spin_once()` / `spin_some()`。
- 实时控制循环：不能仅靠 `spin_some()` 保证实时性。

<details>
<summary>展开核对答案</summary>

spin 持续处理工作，后面的循环通常要等它退出才能开始。还要区分一次处理一个实体与处理一批就绪工作。

</details>
