# ros2_control 源码导读

[手册目录](README.md) · [离线 HTML 文件](ros2-control-source.html)

<details>
<summary>章节导航</summary>

- [版本与阅读路径](#source-map)
- [两条执行路径与退出顺序](#threads)
- [目标周期、实测间隔与等待分支](#period)
- [read：区分跳过、失败与数据陈旧](#read)
- [update：调度机会与控制器实际周期](#update)
- [write：错误处理与硬件反馈](#write)
- [切换：用失败点判断现有输出](#switch)
- [参考资料](#references)

</details>

<a name="source-map"></a>

## 版本与阅读路径

<p>本文以 ros2_control 提交 34554753d75fcb7e500da541be7ce2d5f4693234 为基线，按控制线程入口、资源管理器与控制器管理器三个位置定位调用。请用部署版本复核。</p>

<table>
<thead>
<tr>
<th>源文件</th>
<th>阅读问题</th>
</tr>
</thead>
<tbody>
<tr>
<td>ros2_control_node.cpp [3]</td>
<td>周期循环在哪里启动，谁在 spin？</td>
</tr>
<tr>
<td>controller_manager.cpp [4]</td>
<td>哪个 controller 在本轮具备更新条件？</td>
</tr>
<tr>
<td>resource_manager.cpp [5]</td>
<td>何时实际调用某个组件的 read？</td>
</tr>
</tbody>
</table>

<a name="threads"></a>

## 两条执行路径与退出顺序

![read 读取反馈，update 按控制器条件计算命令，write 向资源层提交命令。Executor 在另一条执行路径处理回调。](figures/control-cycle.svg)

<p>控制线程按序调用 read、update、write；另一条路径将 ControllerManager 加入 Executor 并 spin。读取 service 回调时先标明执行线程，读取周期链时再标明数据交接点。Executor 的线程数不能直接推出硬件采样频率。</p>

<p>程序退出路径中，spin 返回后调用 cm_thread.join()。若硬件操作长期阻塞，分析退出耗时时须继续追踪控制线程停在哪一步。参见入口与 join [6]。</p>

<a name="period"></a>

## 目标周期、实测间隔与等待分支

![measured_period 取相邻两轮的实际起点之差。本轮执行耗时取本轮终点与起点之差。](figures/period-interval.svg)

<p>设定周期由 update_rate 换算。循环在本轮起点读取 trigger clock，以本轮与上轮起点之差生成 measured_period，传入三个阶段。因此 measured_period 可以包含前一轮之后的等待；要计算本轮执行耗时，应在本轮起止处另行采样。</p>

<table>
<thead>
<tr>
<th>本轮条件</th>
<th>调用路径</th>
</tr>
</thead>
<tbody>
<tr>
<td>启用仿真时间</td>
<td>sleep_for_sim_time</td>
</tr>
<tr>
<td>非仿真时间，预期硬件读写阻塞</td>
<td>sleep_for_blocking_read_write</td>
</tr>
<tr>
<td>其他情况</td>
<td>sleep_for_periodic_cycle</td>
</tr>
</tbody>
</table>

<p>此处是互斥分支，不能把额外固定 sleep 当作所有配置的通用步骤。循环与等待分支 [7]</p>

<a name="read"></a>

## read：区分跳过、失败与数据陈旧

对照两条执行轨迹：第一条在管理器的频率判断处跳过硬件读取；第二条进入插件 read()，但只复制了接收线程上次提交的缓存。两条轨迹中关节位置都可能原样返回。要区分它们，在插件入口记录调用序号，在接收端记录反馈序号。前者证明读路径得到调用，后者才说明设备数据有更新。

![资源锁不可得时整次读取提前返回；组件锁不可得时跳过该组件。组件还受读取频率条件约束。](figures/read-gates.svg)

<p>ControllerManager 调用资源层读取。ResourceManager 先尝试取得资源锁，再对组件尝试加锁。资源锁不可得时本次提前返回；单个组件锁不可得时跳过该组件继续遍历。只有实际调用组件 read 后，才有该次调用返回的硬件结果。</p>

<p>rw_rate 分支还决定本次是否应读取某个组件。主循环运行、进入资源层和目标组件更新了反馈，是三个不同的观察点。判断数据是否陈旧应结合最近有效测量的时间与状态。管理层入口 [8] · 资源锁与频率判断 [5]</p>

<a name="update"></a>

## update：调度机会与控制器实际周期

<p>沿 controller 列表检查活动状态、更新频率及触发条件，再定位 trigger_update 的时间参数。主循环提供触发机会，各控制器的实际更新间隔可与主循环周期不同。分析异步 controller 时，还需区分发起一次触发与后台更新完成。</p>

<p><strong>算例</strong>：在理想的 1 kHz 主循环中，250 Hz 同步 controller 平均每 4 ms 更新一次。四轮是标称调度关系；实际间隔需读取时戳，不能把每一次主循环都计为 controller 完成了一次更新。更新条件与 trigger_update [9]</p>

<a name="write"></a>

## write：错误处理与硬件反馈

<p>update 产生 command interface 值；write 将命令提交给资源层。资源层报告 ERROR 时，管理层依据失败硬件关联的 controller 收集停用对象，并进入命令模式处理及停用流程。DEACTIVATE 走单独分支，进一步检查活动命令接口与受影响硬件的关系。</p>

<p>软件停用记录不能直接证明驱动器收到了某条命令。模式反馈、设备状态和实际执行仍需独立观测。资源层 write [10] · 管理层错误分支 [11]</p>

<a name="switch"></a>

## 切换：用失败点判断现有输出

<p>先查看请求检查中对 STRICT 与 BEST_EFFORT 的分支，再区分请求检查和实际切换。若新 controller 在前置检查阶段被拒绝，旧 controller 尚未因该请求停用；若故障出现在停用旧 controller 之后，需读取后续处置和接口状态才能判断输出连续性。</p>

<p><strong>复查顺序</strong>：失败发生在哪一行？旧 controller 当时是否仍 active？谁持有 command interface？write 将读取什么值？最后一项若无驱动反馈，只能报告软件侧观测。switch_controller 请求检查 [12]。</p>

<a name="references"></a>

## 参考资料

<ol><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/ros2_control_node.cpp">ros2_control · ros2_control_node.cpp</a>　周期起点、measured_period 与 read/update/write 调用顺序</li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/controller_manager.cpp">ros2_control · controller_manager.cpp</a>　控制器更新条件、接口释放与切换流程</li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/ros2_control_node.cpp#L145-L183">ros2_control_node.cpp</a></li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/controller_manager.cpp#L3442-L3545">controller_manager.cpp</a></li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/hardware_interface/src/resource_manager.cpp#L2424-L2485">resource_manager.cpp</a></li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/ros2_control_node.cpp#L145-L184">入口与 join</a></li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/ros2_control_node.cpp#L142-L176">循环与等待分支</a></li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/controller_manager.cpp#L3344-L3365">管理层入口</a></li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/controller_manager.cpp#L3442-L3550">更新条件与 trigger_update</a></li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/hardware_interface/src/resource_manager.cpp#L2525-L2558">资源层 write</a></li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/controller_manager.cpp#L3680-L3743">管理层错误分支</a></li><li><a href="https://github.com/ros-controls/ros2_control/blob/34554753d75fcb7e500da541be7ce2d5f4693234/controller_manager/src/controller_manager.cpp#L1916-L2070">switch_controller 请求检查</a></li></ol>
