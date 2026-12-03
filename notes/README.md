# 机器人专题速查

每篇从一道问题开始。先猜答案，再对照讲解里的时序、代码或配置。

## ROS 2 执行模型

- [Callback Group 与 mutex 分别管谁](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/Callback%20Group%20%E4%B8%8E%20mutex%20%E5%88%86%E5%88%AB%E7%AE%A1%E8%B0%81.md)
- [Executor 到底调度哪一层函数](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/Executor%20%E5%88%B0%E5%BA%95%E8%B0%83%E5%BA%A6%E5%93%AA%E4%B8%80%E5%B1%82%E5%87%BD%E6%95%B0.md)
- [Wait Set 能告诉我队列积压了几条消息吗](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/Wait%20Set%20%E8%83%BD%E5%91%8A%E8%AF%89%E6%88%91%E9%98%9F%E5%88%97%E7%A7%AF%E5%8E%8B%E4%BA%86%E5%87%A0%E6%9D%A1%E6%B6%88%E6%81%AF%E5%90%97.md)
- [spin、spin_once 与 spin_some 怎么选](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/spin%E3%80%81spin_once%20%E4%B8%8E%20spin_some%20%E6%80%8E%E4%B9%88%E9%80%89.md)
- [三个线程遇到一个慢回调会怎样](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E4%B8%89%E4%B8%AA%E7%BA%BF%E7%A8%8B%E9%81%87%E5%88%B0%E4%B8%80%E4%B8%AA%E6%85%A2%E5%9B%9E%E8%B0%83%E4%BC%9A%E6%80%8E%E6%A0%B7.md)
- [同一变量的读和写为什么要用同一把锁](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E5%90%8C%E4%B8%80%E5%8F%98%E9%87%8F%E7%9A%84%E8%AF%BB%E5%92%8C%E5%86%99%E4%B8%BA%E4%BB%80%E4%B9%88%E8%A6%81%E7%94%A8%E5%90%8C%E4%B8%80%E6%8A%8A%E9%94%81.md)
- [回调互等和两把锁互等怎么区分](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E5%9B%9E%E8%B0%83%E4%BA%92%E7%AD%89%E5%92%8C%E4%B8%A4%E6%8A%8A%E9%94%81%E4%BA%92%E7%AD%89%E6%80%8E%E4%B9%88%E5%8C%BA%E5%88%86.md)

## ros2_control

- [从反馈快照分别判断一致、新鲜和同步](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E4%BB%8E%E5%8F%8D%E9%A6%88%E5%BF%AB%E7%85%A7%E5%88%86%E5%88%AB%E5%88%A4%E6%96%AD%E4%B8%80%E8%87%B4%E3%80%81%E6%96%B0%E9%B2%9C%E5%92%8C%E5%90%8C%E6%AD%A5.md)
- [旧 controller 停用后命令值去了哪里](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E6%97%A7%20controller%20%E5%81%9C%E7%94%A8%E5%90%8E%E5%91%BD%E4%BB%A4%E5%80%BC%E5%8E%BB%E4%BA%86%E5%93%AA%E9%87%8C.md)

## 实时系统

- [控制循环的三种时间指标](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E6%8E%A7%E5%88%B6%E5%BE%AA%E7%8E%AF%E7%9A%84%E4%B8%89%E7%A7%8D%E6%97%B6%E9%97%B4%E6%8C%87%E6%A0%87.md)

## 通信与中间件

- [DDS 与 Zenoh 的通信路径](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/DDS%20%E4%B8%8E%20Zenoh%20%E7%9A%84%E9%80%9A%E4%BF%A1%E8%B7%AF%E5%BE%84.md)
- [DDS 发现成功以后为什么仍然收不到消息](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/DDS%20%E5%8F%91%E7%8E%B0%E6%88%90%E5%8A%9F%E4%BB%A5%E5%90%8E%E4%B8%BA%E4%BB%80%E4%B9%88%E4%BB%8D%E7%84%B6%E6%94%B6%E4%B8%8D%E5%88%B0%E6%B6%88%E6%81%AF.md)
- [QoS 匹配表要从哪一边读](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/QoS%20%E5%8C%B9%E9%85%8D%E8%A1%A8%E8%A6%81%E4%BB%8E%E5%93%AA%E4%B8%80%E8%BE%B9%E8%AF%BB.md)
- [ROS 2 通信排查命令速查](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/ROS%202%20%E9%80%9A%E4%BF%A1%E6%8E%92%E6%9F%A5%E5%91%BD%E4%BB%A4%E9%80%9F%E6%9F%A5.md)

## 工程化与验证

- [COPY 进去的文件为什么在容器里看不见](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/COPY%20%E8%BF%9B%E5%8E%BB%E7%9A%84%E6%96%87%E4%BB%B6%E4%B8%BA%E4%BB%80%E4%B9%88%E5%9C%A8%E5%AE%B9%E5%99%A8%E9%87%8C%E7%9C%8B%E4%B8%8D%E8%A7%81.md)
- [Compose 的 .env 和容器环境变量](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/Compose%20%E7%9A%84%20.env%20%E5%92%8C%E5%AE%B9%E5%99%A8%E7%8E%AF%E5%A2%83%E5%8F%98%E9%87%8F.md)
- [Docker 构建缓存为何从某一层失效](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/Docker%20%E6%9E%84%E5%BB%BA%E7%BC%93%E5%AD%98%E4%B8%BA%E4%BD%95%E4%BB%8E%E6%9F%90%E4%B8%80%E5%B1%82%E5%A4%B1%E6%95%88.md)
- [Dockerfile 的 RUN、CMD 和 ENTRYPOINT](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/Dockerfile%20%E7%9A%84%20RUN%E3%80%81CMD%20%E5%92%8C%20ENTRYPOINT.md)
- [EXPOSE 和 ports 怎么读](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/EXPOSE%20%E5%92%8C%20ports%20%E6%80%8E%E4%B9%88%E8%AF%BB.md)
- [Runner tag 与并发容量](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/Runner%20tag%20%E4%B8%8E%E5%B9%B6%E5%8F%91%E5%AE%B9%E9%87%8F.md)
- [amd64、x86_64、arm64 与 aarch64 对照](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/amd64%E3%80%81x86_64%E3%80%81arm64%20%E4%B8%8E%20aarch64%20%E5%AF%B9%E7%85%A7.md)
- [pull、restart 与 recreate 的区别](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/pull%E3%80%81restart%20%E4%B8%8E%20recreate%20%E7%9A%84%E5%8C%BA%E5%88%AB.md)
- [挂载 C++ 源码后为什么程序还是旧的](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E6%8C%82%E8%BD%BD%20C%2B%2B%20%E6%BA%90%E7%A0%81%E5%90%8E%E4%B8%BA%E4%BB%80%E4%B9%88%E7%A8%8B%E5%BA%8F%E8%BF%98%E6%98%AF%E6%97%A7%E7%9A%84.md)
- [跨仓需求的总入口与交接清单](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E8%B7%A8%E4%BB%93%E9%9C%80%E6%B1%82%E7%9A%84%E6%80%BB%E5%85%A5%E5%8F%A3%E4%B8%8E%E4%BA%A4%E6%8E%A5%E6%B8%85%E5%8D%95.md)

## 状态机与异步

- [任务编号如何挡住迟到结果](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E4%BB%BB%E5%8A%A1%E7%BC%96%E5%8F%B7%E5%A6%82%E4%BD%95%E6%8C%A1%E4%BD%8F%E8%BF%9F%E5%88%B0%E7%BB%93%E6%9E%9C.md)
- [取消中收到启动成功该怎么收尾](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E5%8F%96%E6%B6%88%E4%B8%AD%E6%94%B6%E5%88%B0%E5%90%AF%E5%8A%A8%E6%88%90%E5%8A%9F%E8%AF%A5%E6%80%8E%E4%B9%88%E6%94%B6%E5%B0%BE.md)
- [队列里的启动成功在哪一行改变状态](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E9%98%9F%E5%88%97%E9%87%8C%E7%9A%84%E5%90%AF%E5%8A%A8%E6%88%90%E5%8A%9F%E5%9C%A8%E5%93%AA%E4%B8%80%E8%A1%8C%E6%94%B9%E5%8F%98%E7%8A%B6%E6%80%81.md)

## 具身学习

- [一次 action chunk 的位姿锚点](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E4%B8%80%E6%AC%A1%20action%20chunk%20%E7%9A%84%E4%BD%8D%E5%A7%BF%E9%94%9A%E7%82%B9.md)
- [手持示范要从拿杯子里记录什么](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E6%89%8B%E6%8C%81%E7%A4%BA%E8%8C%83%E8%A6%81%E4%BB%8E%E6%8B%BF%E6%9D%AF%E5%AD%90%E9%87%8C%E8%AE%B0%E5%BD%95%E4%BB%80%E4%B9%88.md)
- [没有机器人指令的示范怎样生成动作标签](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E6%B2%A1%E6%9C%89%E6%9C%BA%E5%99%A8%E4%BA%BA%E6%8C%87%E4%BB%A4%E7%9A%84%E7%A4%BA%E8%8C%83%E6%80%8E%E6%A0%B7%E7%94%9F%E6%88%90%E5%8A%A8%E4%BD%9C%E6%A0%87%E7%AD%BE.md)
- [测量时刻与接收时刻如何区分](https://github.com/yinzhouli123/yinzhouli123/blob/main/notes/%E6%B5%8B%E9%87%8F%E6%97%B6%E5%88%BB%E4%B8%8E%E6%8E%A5%E6%94%B6%E6%97%B6%E5%88%BB%E5%A6%82%E4%BD%95%E5%8C%BA%E5%88%86.md)
