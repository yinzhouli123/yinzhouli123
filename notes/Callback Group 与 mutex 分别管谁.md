# Callback Group 与 mutex 分别管谁

订阅回调都放在同一个互斥组，自己创建的线程也会跟着排队吗？

## 课堂讲解

### 两种类型

| 类型 | 执行约束 |
|---|---|
| Mutually Exclusive | 同一组内同一时刻最多执行一个 Callback |
| Reentrant | 允许组内多个 Callback 并发执行，包括同一 Callback 的多个实例 |

### Mutually Exclusive

```cpp
auto group = this->create_callback_group(
    rclcpp::CallbackGroupType::MutuallyExclusive
);
```

同一个 Group 内：

```text
Camera Callback 正在执行
        |
        v
Motor Callback Ready
        |
        v
需要等待组内执行权限
```

不同 Group 之间允许并发。

### Reentrant

```cpp
auto group = this->create_callback_group(
    rclcpp::CallbackGroupType::Reentrant
);
```

允许：

```text
Thread 1：motor_callback(msg1)
Thread 2：motor_callback(msg2)
```

两个实例同时执行。

但 Reentrant 不保证一定并发，还取决于：

- 是否有多个工作实例 Ready。
- Executor 是否有可用线程。
- 是否有其他执行约束。

Reentrant 也不自动保证数据安全。

### 默认 Callback Group

Node 的默认 Callback Group 通常是 Mutually Exclusive。

未显式指定 Callback Group 的实体通常进入默认组。

默认 Group 通常自动加入管理该 Node 的 Executor。

如果手动创建 Callback Group 并设置不自动加入 Executor，需要显式管理其加入关系。

Callback Group 应保存为成员变量，保持有效生命周期。

### Callback Group 与 Mutex 的区别

| 比较 | Callback Group | Mutex |
|---|---|---|
| 所属层次 | ROS 2 调度机制 | C++ 并发同步 |
| 保护对象 | Callback 执行权限 | 共享资源访问 |
| 普通线程 | 不受其直接保护 | 可以使用 |
| 不同 Group | 允许并发 | 可通过同一把锁协调 |

核心：

- Executor：提供线程资源。
- Callback Group：控制回调并发约束。
- Mutex：保护共享数据。

三者不能互相替代。

<details>
<summary>展开核对答案</summary>

自建线程不经过该组调度。共享数据的所有访问方仍须遵守同一套同步规则。

</details>
