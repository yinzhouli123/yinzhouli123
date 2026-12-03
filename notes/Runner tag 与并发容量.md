# Runner tag 与并发容量

两个 job 都要求同一个 tag，是不是注定串行？

## 课堂讲解

> `build_core` 和 `build_tools` 都需要 `ros2` tag，所以如果只有一个 ROS2 Runner，就不能并行。

更准确应该是：

```text
tags:
  - ros2
```

意思只是：

> 这个 job 只能被**拥有 `ros2` tag 的 Runner** 接走。

它没有指定：

```text
必须是 Runner A
```

GitLab 会从所有符合 tag 条件、可用的 Runner 中调度。

而且即使：

```text
只有一个 Runner
```

也**可能同时运行多个 job**。

因为 Runner 本身有并发能力。GitLab Runner 的配置里有：

```toml
concurrent = 4
```

以及单个 runner 的：

```toml
limit = 2
```

它们会限制 Runner 同时执行多少 job。GitLab 官方也明确说明，一个 Runner 可以并发执行多个 jobs。

所以更准确的判断方式是：

```text
build_core
build_tools

同 stage
   ↓
逻辑上允许并行
   ↓
都有 ros2 tag
   ↓
寻找满足 ros2 tag 的 Runner
   ↓
Runner 当前是否有可用并发槽位？
   ↓
YES → 真正同时执行
NO  → 某个 job pending 等待
```

<details>
<summary>展开核对答案</summary>

先看依赖，再看合格的 Runner 及空闲并发容量。tag 约束可接单范围。

</details>
