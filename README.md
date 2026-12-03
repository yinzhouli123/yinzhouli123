![机器人工程学习手记](docs/field-notes.png)

# 机器人工程学习手记

**[进入在线手记](https://yinzhouli123.github.io/yinzhouli123/)** · [浏览 14 本工程速查手册](docs/handbooks/README.md)

## 一台机器人怎样工作？

沿目标、控制、执行与反馈追踪一次运动，再读任务管理、示范学习与工程交付。

- [关节角相同，为什么两个模型算出的末端位置不同？](docs/articles/tool-frame.md)　先定基座和工具点，才能把关节角换成可比较的末端位姿。
- [消息已经就绪，为什么另外两个线程还在等？](docs/articles/callback-ready.md)　沿端点就绪、组权限和执行线程，定位回调在等什么。
- [控制器读到了一批完整反馈，为什么还可能是旧的？](docs/articles/feedback-age.md)　把队列、采样时间和快照批次放到同一条反馈路径上。
- [旧 controller 停用后，下一次 write 会发什么？](docs/articles/command-handoff.md)　追踪接口归属、命令缓冲和驱动器反馈。
- [一轮只用了 2 ms，为什么控制循环还是晚了？](docs/articles/cycle-time.md)　分别标出计划起点、实际起点和终点。
- [迟到的启动成功，还属于现在的任务吗？](docs/handbooks/async.md)　录制状态机怎样核对任务编号、状态和终结事件。
- [拿杯子的示范怎样变成下一段动作？](docs/articles/umi.md)　用决策时可用的观测配对未来动作，确定整批目标的位姿锚点。
- [一个字段经过三个仓库，究竟要改哪一个？](docs/articles/cross-repo-ai.md)　核对生产方、传输路径和消费方，再按版本交接验证结果。

## 离线阅读

下载仓库并打开 `docs/index.html`，即可阅读文章、检索手册并使用时序练习。
