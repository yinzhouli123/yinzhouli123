# 工程速查手册（19 本 + 1 份附表）

[← 返回首页](../../README.md) · [专题速查目录](../../notes/README.md)

> 点击书名可在 GitHub 直接阅读。下载仓库后，在浏览器打开同目录的 `index.html` 可使用统一排版书架、即时检索、分类筛选与打印样式。

## 01 · 现场总线与控制栈

| 编号 | 手册 | 覆盖范围 |
|---|---|---|
| 01.01 | [EtherCAT + IgH CLI 高密度速查](ethercat-igh-cheatsheet.md) | 健康总线、ESM 状态机、过程数据与 IgH 1.6 只读排查 |
| 01.02 | [CANopen + can-utils 高密度速查](canopen-canutils-cheatsheet.md) | NMT 状态机、对象字典、PDO/SDO 字节与 SocketCAN 诊断 |
| 01.03 | [ROS 2 Jazzy ros2_control 高密度速查](ros2-control-jazzy-cheatsheet.md) | 生命周期、周期链、快照契约、实时硬边界与观测命令 |
| 01.04 | [ros2_control + CANopen + EtherCAT 综合速查](integrated-control-stack-cheatsheet.md) | 端到端启动/运行/停机图、五条状态线与两套总线定位对照 |
| 01.05 | [EtherCAT 与 SocketCAN 命令行速查](fieldbus-cli-cheatsheet.md) | 按分层查阅 IgH ethercat 与 can-utils 现场命令 |
| 附表 | [CiA 402 基本值速查](cia402-basic-values.md) | Controlword 6 → 7 → F 使能/回滚与 Statusword 位解码 |

## 02 · 课程综合速查

| 编号 | 手册 | 覆盖范围 |
|---|---|---|
| 02.01 | [C++ 执行模型与 ROS 2 Executor](executor.md) | 消息到达、Wait Set、Callback Group、死锁证伪与 Debug |
| 02.02 | [ros2_control 源码导读](ros2-control-source.md) | 固定提交逐段核对：控制线程、read/update/write 与切换失败 |
| 02.03 | [ROS 2 执行模型与控制链路](execution-model.md) | 线程并发、共享数据同步、快照一致性与控制循环测量 |
| 02.04 | [ROS 2 中间件与底盘通信排查](middleware.md) | DDS 发现、QoS 兼容性、Zenoh 路径与排障决策树 |
| 02.05 | [状态机与异步录制](async.md) | 转移函数、状态所有权、取消竞态、任务编号与验证矩阵 |
| 02.06 | [Docker 与 Docker Compose](docker.md) | Dockerfile 缓存、Compose 环境变量与 ROS 2 容器排障 SOP |
| 02.07 | [CPU 架构与容器平台](cpu-architecture.md) | amd64/arm64 名称对照、多架构镜像与交叉编译验收 |
| 02.08 | [GitLab CI、Runner 与跨架构构建](gitlab-ci.md) | Pipeline、Job 调度、Runner tag 并发容量与跨架构构建 |

## 03 · 工作速查

| 编号 | 手册 | 覆盖范围 |
|---|---|---|
| 03.01 | [CANopen 与驱动器速查](can-work.md) | 常用 COB-ID、CiA 402 状态确认、运行模式与对象字典 |
| 03.02 | [EtherCAT 工作速查](ethercat-work.md) | 排查顺序、状态机、PDO 映射与 WKC 判读 |
| 03.03 | [ros2_control 工作速查](control-work.md) | 状态与资源检查、生命周期启动命令与实时数据路径 |
| 03.04 | [实时 Linux 工作速查](rt-linux.md) | 环境记录、进入实时循环前检查、周期超期与隔离定位 |
| 03.05 | [ROS 2 Launch 功能速查](ros-launch.md) | 参数注入、重映射、命名空间、ComposableNode 与事件响应 |
| 03.06 | [ROS 2 日常速记](ros-daily.md) | 工作空间 source、Node 形态、时间超时、录包与同机通信 |
