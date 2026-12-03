# 机器人工程手记

我在这里整理学机器人时值得多问一步的问题：回调已经就绪，为什么还没运行？控制循环只算了 2 ms，怎么还是晚了？我喜欢先猜一次，再用时序图、代码或日志检查自己的判断。

**[打开交互手记](https://yinzhouli123.github.io/yinzhouli123/)** · **[按主题查阅 31 篇笔记](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/README.md)**

### 可以从这三题开始

- [任务编号如何挡住迟到结果](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E4%BB%BB%E5%8A%A1%E7%BC%96%E5%8F%B7%E5%A6%82%E4%BD%95%E6%8C%A1%E4%BD%8F%E8%BF%9F%E5%88%B0%E7%BB%93%E6%9E%9C.md)　两条“启动成功”交换一下顺序，同一个测试还能说明什么？
- [从反馈快照分别判断一致、新鲜和同步](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E4%BB%8E%E5%8F%8D%E9%A6%88%E5%BF%AB%E7%85%A7%E5%88%86%E5%88%AB%E5%88%A4%E6%96%AD%E4%B8%80%E8%87%B4%E3%80%81%E6%96%B0%E9%B2%9C%E5%92%8C%E5%90%8C%E6%AD%A5.md)　六个关节的数据一起复制出来，就能说它们是同时采样的吗？
- [一次 action chunk 的位姿锚点](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E4%B8%80%E6%AC%A1%20action%20chunk%20%E7%9A%84%E4%BD%8D%E5%A7%BF%E9%94%9A%E7%82%B9.md)　从 A 到 B，再从 B 到 C，下一段动作究竟相对于谁？
