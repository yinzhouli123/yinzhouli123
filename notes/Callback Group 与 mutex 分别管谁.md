# Callback Group 与互斥锁的作用域

MutuallyExclusive 组限制同组回调同时执行。mutex 约束所有遵守同一加锁协议的访问方。分析共享变量时，应列出全部读写方，特别是未通过 Executor 调度的线程。

## 例题解析

同组两个订阅回调读写对象 S，另有一个接收线程更新 S。组内互斥只约束前两个回调。接收线程的写入仍需与读取方建立同步关系。

## 速查

| 类型 | 执行约束 |
|---|---|
| Mutually Exclusive | 同一组内同一时刻最多执行一个 Callback |
| Reentrant | 允许组内多个 Callback 并发执行，包括同一 Callback 的多个实例 |

| 比较 | Callback Group | Mutex |
|---|---|---|
| 所属层次 | ROS 2 调度机制 | C++ 并发同步 |
| 保护对象 | Callback 执行权限 | 共享资源访问 |
| 普通线程 | 不受其直接保护 | 可以使用 |
| 不同 Group | 允许并发 | 可通过同一把锁协调 |

## 配套示例

```cpp
auto group = this->create_callback_group(
    rclcpp::CallbackGroupType::MutuallyExclusive
);
```

```cpp
auto group = this->create_callback_group(
    rclcpp::CallbackGroupType::Reentrant
);
```

## 自测

订阅回调都放在同一个互斥组，自己创建的线程也会跟着排队吗？

<details>
<summary>参考答案</summary>

自建线程不经过该组调度。共享数据的所有访问方仍须遵守同一套同步规则。

</details>
