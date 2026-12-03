# GitLab Runner 的标签匹配与并发容量

job 具备运行条件后，Runner 必须满足其全部标签要求。两个 job 能否同时运行，还取决于调度时的可用并发容量。相同标签既不能唯一确定 Runner，也不能单独确定执行顺序。

## 例题解析

两个已就绪的 job 均要求 ros2 标签。即使仅有一个匹配的 Runner，仍需查询并发配置与空闲槽位。可用槽位为 1 时两个 job 须竞争同一槽位。

## 配套示例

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

## 自测

两个 job 都要求同一个 tag，是不是注定串行？

<details>
<summary>参考答案</summary>

先看依赖，再看合格的 Runner 及空闲并发容量。tag 约束可接单范围。

</details>
