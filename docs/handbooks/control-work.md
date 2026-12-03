# ros2_control 工作速查

[手册目录](README.md) · [离线 HTML 文件](control-work.html)

本地知识库 · 独立速查原稿转版

<details>
<summary>章节导航</summary>

- [先看状态与资源](#section-1)
- [生命周期与启动命令](#section-2)
- [实时数据路径](#section-3)
- [接口导出与控制器链](#section-4)
- [常见问题先查](#section-5)

</details>

<p>基线为 Jazzy 文档与 ros2_control 固定提交 <code>b558c3ab693fbf9aa472392cafc0c0f14f9fc549</code>。项目安装版本未锁定，使用时核对包版本与 <code>--help</code>；文档核对不等于已通过编译或真机验证。</p>

<a name="section-1"></a>

## 先看状态与资源

```bash
ros2 control list_controllers
ros2 control list_hardware_components
ros2 control list_hardware_interfaces
ros2 run controller_manager spawner <controller_name> --inactive
ros2 control set_controller_state <controller_name> active
ros2 control set_controller_state <controller_name> inactive
ros2 control set_hardware_component_state <hardware_name> active
```

<p>管理入口是 controller_manager，不把硬件组件假设成独立 lifecycle node。接口名、被谁 claim、硬件状态与控制器状态分别核对。</p>

<p>依据：<a href="https://control.ros.org/jazzy/doc/ros2_control/ros2controlcli/doc/userdoc.html">CLI</a>。</p>

<a name="section-2"></a>

## 生命周期与启动命令

<table>
<thead>
<tr>
<th>回调/阶段</th>
<th>检查点</th>
</tr>
</thead>
<tbody>
<tr>
<td>on_init</td>
<td>参数、结构与缓冲分配，调用所用版本要求的父类初始化</td>
</tr>
<tr>
<td>on_configure</td>
<td>通信配置、身份/模式校验、超时与资源清理路径</td>
</tr>
<tr>
<td>on_activate</td>
<td>确认反馈有效、初始化本模式命令、验证驱动使能结果</td>
</tr>
<tr>
<td>on_deactivate</td>
<td>按设备/负载方案完成停止、制动与输出门控</td>
</tr>
<tr>
<td>on_cleanup / on_shutdown</td>
<td>清理通信和线程，不能由回调名称推断已物理断电</td>
</tr>
</tbody>
</table>

<p>位置模式首帧使用有效实测位置，不盲目清零；检查 NaN、单位/符号、状态年龄和命令变化率。Inactive 可读状态，Jazzy 硬件 write/命令输出仍需要插件门控，不能当作 EtherCAT Safe-Op 的自动映射。</p>

<p>回调 SUCCESS/FAILURE/ERROR 分开处理。硬件 read/write 返回 ERROR 进入硬件 on_error；on_error SUCCESS 后回 Unconfigured，FAILURE/ERROR 后到 Finalized。控制器 update 错误另查对应控制器/管理器行为。</p>

<p>依据：<a href="https://control.ros.org/jazzy/doc/ros2_control/hardware_interface/doc/lifecycle_of_a_hardware_component.html">硬件生命周期</a>、<a href="https://control.ros.org/jazzy/doc/ros2_control/hardware_interface/doc/handling_errors_during_read_write.html">I/O 错误</a>。</p>

<a name="section-3"></a>

## 实时数据路径

<p>默认同步路径是 read → active controllers update → write。异步组件需另核线程与同步。循环中避免分配、阻塞锁、日志和无界 I/O，整个链路共同满足周期预算。</p>

<ul>
<li>Non-RT → RT 最新快照：<code>RealtimeBuffer::writeFromNonRT()</code> / <code>readFromRT()</code>；RT 侧 try-lock 失败沿用旧快照，不是完全无锁。检查时间戳，类型赋值必须有界，不能长时间持有读指针。</li>
<li>RT → Non-RT 诊断：固定大小数据的 RealtimePublisher 或经验证的有界队列，队满/锁竞争有明确策略；没有 <code>writeFromRT()</code> API。</li>
<li>原子标量需核对目标类型的平台 lock-free 能力；多个原子不会自动组成一致快照。</li>
<li>参数、SDO 与重配置由非实时路径处理，不能靠“用了 Service”断言无阻塞。</li>
</ul>

<p>依据：<a href="https://control.ros.org/jazzy/doc/api/realtime__buffer_8hpp_source.html">RealtimeBuffer 源码</a>、<a href="https://control.ros.org/jazzy/doc/realtime_tools/doc/index.html">realtime_tools</a>。</p>

<a name="section-4"></a>

## 接口导出与控制器链

<p>接口命名 <code>{component}/{interface}</code>。joint 对应关节，sensor 主要提供状态，gpio 表达非关节控制量。标准 effort 为关节力矩 Nm 或移动关节力 N，电流需在硬件层换算。</p>

<p>旧式 <code>export_*_interfaces()</code> + double* 与 Jazzy 新式框架创建接口的所有权不同，按目标版本示例实现，不混用。GPIO 控制器参数格式由具体实现决定。</p>

<p>非链式按加载顺序更新，链式按接口依赖由上游先更新。限幅层可导出 reference interfaces 供上游 claim，但链式结构本身不代表功能安全认证。</p>

<p>STRICT 不是事务回滚保证，SwitchController 没有 atomic 参数。切换后同时检查返回结果、实际状态和接口 claim，设计部分切换失败时的动作。项目里的 SafetyController、realtime_controller_manager 与 phase timestamp 方案不等同上游标准组件。</p>

<p>依据：<a href="https://control.ros.org/jazzy/doc/ros2_control/hardware_interface/doc/writing_new_hardware_component.html">硬件接口开发</a>、<a href="https://control.ros.org/jazzy/doc/ros2_control/controller_manager/doc/controller_chaining.html">控制链</a>、<a href="https://github.com/ros-controls/ros2_control/blob/b558c3ab693fbf9aa472392cafc0c0f14f9fc549/controller_manager_msgs/srv/SwitchController.srv">SwitchController 固定源码</a>。</p>

<a name="section-5"></a>

## 常见问题先查

<table>
<thead>
<tr>
<th>现象</th>
<th>先查</th>
</tr>
</thead>
<tbody>
<tr>
<td>激活失败</td>
<td>硬件状态、接口 claim、驱动握手、命令初值</td>
</tr>
<tr>
<td>关节启动跳变</td>
<td>实际位置有效性、模式、零值/旧命令、单位和变化率</td>
</tr>
<tr>
<td>RT 抖动</td>
<td>日志/分配/等待、快照年龄、总线阻塞与整周期耗时</td>
</tr>
<tr>
<td>停用后仍输出</td>
<td>HWI 输出门控与驱动器实际状态，不只看 controller inactive</td>
</tr>
<tr>
<td>组切换部分成功</td>
<td>各控制器实际状态、接口资源与应用恢复策略</td>
</tr>
</tbody>
</table>

<p>停止、抱闸、失联和恢复需要驱动器与机械负载证据，不能统一套用零力矩、保持最后命令或碰撞后退。心跳监测见 驱动开发清单；线程设置见 <a href="rt-linux.md">实时Linux工作速查</a>。</p>
