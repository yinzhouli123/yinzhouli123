# ROS 2 Executor：回调从就绪到执行

相机回调处理一帧图像需要 500 ms。它刚开始运行，电机状态订阅就收到一条新消息。电机回调要等多久？在单线程配置下，可以根据相机回调的剩余时间给出下界。换成三个线程，还需要知道两个订阅属于哪个 Callback Group。

## 一次调用占用一个执行线程

在常规 rclcpp Executor 中，订阅有样本可取、定时器到期，都可能使相应实体就绪。Executor 检查就绪工作，选取允许执行的一项，由执行线程进入回调。**就绪时刻**描述工作何时可处理，**进入时刻**描述代码何时真正开始运行。两者之间可以有等待。

假设相机回调直接调用一个普通函数：

```cpp
void on_camera_frame(const Image & frame)
{
    process_image(frame);  // 假设本次同步调用耗时 500 ms
}
```

从进入 `on_camera_frame` 到 `process_image` 返回，这条调用链一直占着执行它的线程。把图像处理拆成单独的函数，改变了代码组织；只有显式把工作交给其他执行资源，才会改变这条执行路径。即使函数中途因等锁而休眠，该线程也仍未返回 Executor，无法接手下一项回调。

设本轮使用 `SingleThreadedExecutor`，相机在 0 ms 进入、500 ms 返回；电机在 10 ms 就绪。电机回调最早在 **500 ms** 开始，从就绪算起至少等待 **490 ms**。即使电机处理本身只用 2 ms，样本的处理延迟仍可能接近半秒。这里的 490 ms 是由唯一线程被占用推得的下界，实际还可能有其他就绪工作和调度延迟。

## 三个线程，为什么仍可能串行？

现在保持相机任务和消息到达时刻不变，只将 Executor 的线程数改为 3。一次相机回调仍只占一个线程。若另外两个线程空闲，电机能否提前运行，取决于它能否取得回调组的执行权限。

**MutuallyExclusive 的互斥范围是同一个组实例。** 一个回调尚未返回时，该组内其他回调不能开始。一个节点中未显式分组的订阅和定时器通常使用节点的默认互斥组。因此只改线程数、保留原来的默认分组，常会看到与单线程相似的时序。

再加入一个耗时 1 ms 的定时器回调。设相机已开始，电机和定时器随后就绪，三者之间没有额外锁竞争。比较下列配置：

| 可用执行资源 | 回调分组 | 相机执行期间会发生什么 |
|---|---|---|
| 1 个执行线程 | 三个独立互斥组 | 电机和定时器都要等。组允许并发，但唯一线程尚未返回。 |
| 3 个执行线程 | 同一互斥组 | 两个空闲线程也不能接手同组工作。相机返回后，电机和定时器谁先执行仍取决于调度。 |
| 3 个执行线程 | 相机单独一组；电机与定时器共用另一互斥组 | 电机和定时器中可以有一个与相机重叠执行；两者彼此串行。 |
| 3 个执行线程 | 三个独立互斥组 | 三者具备同时推进的条件。各组内部仍然互斥。 |

这也解释了为什么不必为了让两个回调重叠执行，就把它们都设为 `Reentrant`。**两个独立的互斥组**已经允许跨组并发，同时还能防止各组回调重入。需要允许同一组内多个回调、甚至同一回调的多个实例并发时，才需要考虑可重入组及相应的数据同步。

## 分组要落实到订阅和定时器

下面摘出节点初始化中与分组直接相关的几行。相机订阅通过 `SubscriptionOptions` 指定组；定时器在创建时直接传入组。两组都保存在节点成员中，生命周期覆盖对应回调。

```cpp
camera_group_ = create_callback_group(rclcpp::CallbackGroupType::MutuallyExclusive);
timer_group_  = create_callback_group(rclcpp::CallbackGroupType::MutuallyExclusive);

rclcpp::SubscriptionOptions options;
options.callback_group = camera_group_;
camera_sub_ = create_subscription<Image>("camera", 10, on_frame, options);
timer_ = create_wall_timer(std::chrono::milliseconds(10), on_tick, timer_group_);
```

这里的 `Image`、`on_frame` 和 `on_tick` 分别代表节点已有的消息类型和回调。若只创建组，却没有在创建订阅时传入 `options`，该订阅仍会使用默认组。组也没有固定绑定到某条工作线程；同一订阅前后两次调用可以由不同线程承担。

分组解决了调度问题，也可能暴露原先被串行执行掩盖的数据竞争。例如，相机回调写入 `latest_pose`，定时器读取它。拆组后读写可能重叠，需要双方遵守同一同步协议。采用互斥锁时，可以在锁内复制所需状态，再在锁外计算，避免整个图像处理过程都占着锁。

## 用执行区间验证并发

记录每次回调的名称、线程 ID、进入和退出时刻。各时间戳使用同一单调时钟。下面是一组用于说明判据的示意记录：

| 回调 | 线程 | 进入 | 退出 |
|---|---|---:|---:|
| Camera | T1 | 0 ms | 500 ms |
| Motor | T2 | 12 ms | 14 ms |
| Timer | T2 | 15 ms | 16 ms |

Motor 和 Timer 都落在 Camera 的执行区间内，说明它们分别与 Camera 有过重叠；Motor 与 Timer 的两个区间没有重叠。由此可以确认**这一轮发生了什么**。仅凭这一轮，还不能确定 Motor 和 Timer 是否同组：即使分属不同组，也可能先后由 T2 执行。执行区间重叠也不足以证明两个线程始终在不同 CPU 核上并行运行。

排查时每次只改一个条件。固定线程数、任务负载和输入，先比较同组与分组时的执行区间；再保持分组不变，比较单线程与多线程。如果回调已经进入却迟迟不能完成，应在等锁或同步等待前后再加时间戳，把**等 Executor 调度**与**回调内部等待**分开测量。

相关案例：[Service 完成处理所需的线程与回调组权限](../handbooks/executor.md#future-check)。

## 参考资料

- [ROS 2 Jazzy · Executors](https://github.com/ros2/ros2_documentation/blob/jazzy/source/Concepts/Intermediate/About-Executors.rst)　就绪工作、执行线程与调度语义。
- [ROS 2 Jazzy · Using Callback Groups](https://github.com/ros2/ros2_documentation/blob/jazzy/source/How-To-Guides/Using-callback-groups.rst)　默认回调组、互斥组与可重入组的配置。
