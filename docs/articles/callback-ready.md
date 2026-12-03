# Executor 回调调度与并发条件

在 ROS 2 中，Executor 从就绪实体选取工作，执行线程调用相应的 callback。Callback Group 定义哪些回调可以同时执行。

就绪表示实体有工作可取。一个回调开始执行，还需要可用的 Executor 线程与 Callback Group 的执行权限。

<a name="p0"></a>

## 执行条件

| 条件 | 判定依据 |
|---|---|
| 工作就绪 | 订阅有可取样本，或定时器等实体触发 |
| 线程可用 | 至少一个执行线程可以承担本次调用 |
| 回调组放行 | 同一 MutuallyExclusive 组在任一时刻至多执行一个回调；Reentrant 允许并发 |

<a name="p1"></a>

## 三线程算例

相机回调执行 500 ms，期间占用一个执行线程。若定时器与相机同属默认互斥组，即使另外两个线程空闲，定时器也须等相机回调返回。分属可并发的组时，空闲线程才有机会执行定时器。若两者访问同一可变对象，仍需同步读写。

<a name="p2"></a>

## 并发验证

固定负载和线程数，仅改变分组。记录回调名称、线程 ID、进入与退出时间。两个执行区间重叠，可以确认该次并发；线程 ID 不同只能确认由不同线程执行。该对照用于检验组权限是否限制并发。

<a name="p3"></a>

## 参考资料

- [ROS 2 Jazzy · Executors](https://github.com/ros2/ros2_documentation/blob/jazzy/source/Concepts/Intermediate/About-Executors.rst)　wait set、线程与就绪工作项的调度语义
- [ROS 2 Jazzy · Using Callback Groups](https://github.com/ros2/ros2_documentation/blob/jazzy/source/How-To-Guides/Using-callback-groups.rst)　互斥组、可重入组和同步等待的约束
