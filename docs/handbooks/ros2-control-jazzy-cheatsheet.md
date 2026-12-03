# ROS 2 Jazzy ros2_control 高密度速查

[手册目录](README.md) · [离线 HTML 文件](ros2-control-jazzy-cheatsheet.html)

ros2-control.zip · 原版内容转排

<details>
<summary>章节导航</summary>

- [ros2_control：生命周期、周期链与实时边界](#section-1)
- [所有权与数据流](#architecture)
- [Hardware lifecycle：SUCCESS 是可验证承诺](#lifecycle)
- [一个正常控制周期](#cycle)
- [状态快照契约](#snapshot)
- [命令交接与发送证据](#section-6)
- [四个 timeout，各有主人](#timeouts)
- [实时线程硬边界](#realtime)
- [三只时钟](#rates)
- [Jazzy 常用观察命令](#cli)

</details>

<p class="muted">高密度速查 · ROS 2 Jazzy · ros2_control 真机 SystemInterface</p>

<a name="section-1"></a>

## ros2_control：生命周期、周期链与实时边界

<p class="goal">正常基线：硬件被正确配置和激活，通信线程持续提供完整新鲜状态，controller 使用实际 period 更新，write 有界交接命令，发送结果与故障按层传播。</p>

<a name="architecture"></a>

## 所有权与数据流

```
驱动器/传感器 → fieldbus Inputs → 通信线程 → StateSnapshot
→ hardware_interface::read()
→ state interfaces
→ controller::update(time, period)
→ command interfaces
→ hardware_interface::write()
→ CommandSnapshot → 通信线程 → fieldbus Outputs → 驱动器/执行器
```

<table>
<thead><tr><th>组件</th><th>职责</th><th>不应代替谁</th></tr></thead>
<tbody>
<tr><td>Controller Manager</td><td>管理控制循环、controller/hardware、接口 claim 与切换</td><td>不直接解释厂商总线协议</td></tr>
<tr><td>Resource Manager</td><td>加载 hardware plugin，管理 state/command interfaces</td><td>不实现控制算法</td></tr>
<tr><td>SystemInterface</td><td>生命周期、状态发布、命令接收、故障传播</td><td>不应在实时 read/write 中阻塞总线</td></tr>
<tr><td>Controller</td><td>读取 state、使用 period 计算、写 command</td><td>不应把过期硬件状态当新状态</td></tr>
<tr><td>通信线程/栈</td><td>实际收发、解码、快照与发送证据</td><td>不应隐藏持续通信故障</td></tr>
</tbody>
</table>

<a name="lifecycle"></a>

## Hardware lifecycle：SUCCESS 是可验证承诺

```
Hardware component（主路径）

UNCONFIGURED ──configure/on_configure──→ INACTIVE
     ↑                                      │
     └────────cleanup/on_cleanup────────────┘
                                            │ activate/on_activate
                                            ↓
                                         ACTIVE
                                            │ deactivate/on_deactivate
                                            └──────────────→ INACTIVE

任一主状态 ──shutdown──→ FINALIZED
转换回调返回 ERROR/抛异常 → on_error
on_error SUCCESS → UNCONFIGURED；on_error FAILURE/ERROR → FINALIZED
```

<table>
<thead><tr><th>Hardware 主状态</th><th>System/Actuator 接口能力</th><th>此状态代表</th></tr></thead>
<tbody>
<tr><td>UNCONFIGURED</td><td>state/command 不供控制器使用</td><td>配置已解析，但通信与硬件尚未准备完成</td></tr>
<tr><td>INACTIVE</td><td>state 可读；语义上不得应用运动 command</td><td>通信/状态读取已准备，可执行安全检查</td></tr>
<tr><td>ACTIVE</td><td>state + command 可用于控制</td><td>插件承诺功率/运动与周期控制条件已满足</td></tr>
<tr><td>FINALIZED</td><td>不可继续使用</td><td>软件生命周期终态；不代表物理安全</td></tr>
</tbody>
</table>

<p class="warning"><strong>Jazzy 实现注意：</strong>官方生命周期语义说 INACTIVE 下 System/Actuator command interfaces 不可用于运动；但 Jazzy 文档同时注明当前实现仍可能让所有 command interfaces 可见并调用 write。因此插件必须自行按 lifecycle gate 抑制运动命令，只发送项目定义的安全保活/安全输出，不能只依赖框架替你挡住。</p>

<p><code>FAILURE</code> 表示转换未完成，通常回到/停留在该转换定义的稳定状态；<code>ERROR</code> 进入错误处理。具体服务返回与组件状态应通过 Controller Manager 再观察，不假设自动重试。</p>

<table>
<thead><tr><th>回调/结果</th><th>正常职责</th><th>失败要点</th></tr></thead>
<tbody>
<tr><td><code>on_init()</code><br/>UNCONFIGURED</td><td>解析/验证 HardwareInfo；预分配固定结构</td><td>配置无效则失败；不建立运动承诺</td></tr>
<tr><td><code>on_configure()</code><br/>→ INACTIVE</td><td>建立通信、核对身份/接口/PDO；安全读取状态</td><td>设备少轴/身份错/配置不完整不能成功</td></tr>
<tr><td><code>on_activate()</code><br/>→ ACTIVE</td><td>安全初始化命令，逐轴使能并等待新鲜确认</td><td>只发 enable 不够；部分成功要回滚</td></tr>
<tr><td><code>read()/write()</code></td><td>有界交换状态/命令，检查契约</td><td>返回 <code>return_type::ERROR</code> 传播运行故障</td></tr>
<tr><td><code>on_deactivate()</code><br/>→ INACTIVE</td><td>安全停止/撤销使能/抱闸并确认</td><td>无确认不能谎报 SUCCESS</td></tr>
<tr><td><code>on_cleanup()</code><br/>→ UNCONFIGURED</td><td>停止线程、释放通信和部分资源</td><td>不能留下仍可写的后台路径</td></tr>
<tr><td><code>on_error()</code></td><td>尽力进入安全、可诊断状态</td><td>SUCCESS → UNCONFIGURED；FAILURE/ERROR → FINALIZED</td></tr>
</tbody>
</table>

<p><strong>两类返回值：</strong>生命周期回调使用 <code>CallbackReturn::{SUCCESS,FAILURE,ERROR}</code>；周期 <code>read/write</code> 使用 <code>hardware_interface::return_type::{OK,ERROR}</code>。转换失败不会自动无限重试，恢复由上层明确触发。</p>

### Controller lifecycle 与接口 claim

```
UNCONFIGURED ──configure──→ INACTIVE ──activate/switch──→ ACTIVE
     ↑                         ↑                            │
     └──── cleanup ────────────┘──────── deactivate ───────┘

shutdown → FINALIZED；unload 由 Controller Manager 移除实例
```

<table>
<thead><tr><th>Controller 状态</th><th>典型行为</th><th>观察</th></tr></thead>
<tbody>
<tr><td>UNCONFIGURED</td><td>插件已加载，尚未建立运行配置</td><td><code>list_controllers</code></td></tr>
<tr><td>INACTIVE</td><td>已配置但不执行控制 update；不占用运行所需 command interfaces</td><td>接口声明、配置参数</td></tr>
<tr><td>ACTIVE</td><td>参与 update，认领所需接口并生成命令</td><td>claimed interfaces、update/diagnostics</td></tr>
<tr><td>FINALIZED</td><td>终态，不再参与控制</td><td>生命周期状态</td></tr>
</tbody>
</table>

<p>hardware ACTIVE 与 controller ACTIVE 是两项独立条件：硬件可运动不代表某 controller 正在运行；controller 想激活也必须先成功取得所需接口。</p>

### Activate 最小门槛

<ul class="compact">
<li>总线允许安全输出；通信健康。</li>
<li>六轴完整新鲜快照、初始速度/状态可接受。</li>
<li>命令初始化为安全值，避免跳变。</li>
<li>逐步写 Controlword；每步等待新鲜 Statusword。</li>
<li>全部必需轴 Operation enabled 后才 SUCCESS。</li>
</ul>

### Error / FINALIZED

<ul class="compact">
<li>安全反应不能等待软件回滚；STO 等由独立系统保障。</li>
<li>部分停止未确认：如项目约定，回调返回 ERROR。</li>
<li><code>on_error()</code> 仍失败 → FINALIZED。</li>
<li>FINALIZED 只证明软件终态；不证明零速、抱闸、断电。</li>
<li>恢复通常需修复原因并重启承载进程，再重建全部证据链。</li>
</ul>

<a name="cycle"></a>

## 一个正常控制周期

```
t_k 开始
1. read(time, period)
   取得已原子发布的 StateSnapshot
   检查 valid/full/fault/WKC/age/skew → 发布 state interfaces → OK
2. controller.update(time, period)
   使用 state interfaces + 实际 period 计算 command
3. write(time, period)
   读取 command interfaces → 形成 CommandSnapshot → 非阻塞交接 → OK
4. 通信线程
   获取最新 command → 编码/发送 → 成功后更新 last_tx_at / tx_seq
下一通信周期产生新 Inputs → 新 StateSnapshot
```

<p><code>period</code> 是相邻 update 起始时间差，不是 update 函数执行耗时。积分/差分使用实际 period，不要硬编码 <code>0.002</code>。</p>

<a name="snapshot"></a>

## 状态快照契约

```
通信线程：
  在 next_snapshot 中收齐六轴 → 解码/校验 → 记录 received_at/sequence
  → 检查 valid_axes_mask、batch、WKC/valid、age、skew、drive fault
  → 一次性原子发布整份快照

read()：
  一次取得整份已发布快照 → 检查 → 一次发布全部 state interfaces
```

<table>
<thead><tr><th>字段/检查</th><th>正常条件</th><th>失败</th></tr></thead>
<tbody>
<tr><td><code>valid_axes_mask</code></td><td>全部必需轴有效</td><td>不提交五新一旧</td></tr>
<tr><td><code>sequence/batch</code></td><td>属于同一采集批次/周期定义</td><td>撕裂快照</td></tr>
<tr><td><code>received_at / age</code></td><td><code>now - received_at ≤ state_timeout</code></td><td><code>read() ERROR</code></td></tr>
<tr><td><code>max_skew</code></td><td>轴间采样/接收差 ≤ 项目阈值</td><td>不提交候选快照</td></tr>
<tr><td><code>comm_fault/WKC</code></td><td>总线数据有效</td><td>不把看似齐全的数据发布</td></tr>
<tr><td>CiA 402/fault</td><td>满足当前生命周期契约</td><td>记录具体 drive fault</td></tr>
</tbody>
</table>

<p>控制 500 Hz、通信 100 Hz 时，一份合格快照被连续读取约 5 次是正常的；sequence 不必每次 read 增加。上一份完整快照仍在 timeout 内时，项目可允许重复使用；过期后必须 ERROR。</p>

<a name="section-6"></a>

## 命令交接与发送证据

```
controller command interfaces
→ write() 构造 command_seq=N
→ try_set()/handoff 成功          = 实时侧交接成功
→ comm thread try_get()
→ bus_send 成功                   = 主机侧总线发送成功
→ 驱动新鲜 Statusword/actual 响应 = 接收/应用/运动的后续证据
```

<p>最新值控制目标通常使用单槽 latest-value box；如果每条离散命令都不可丢，改用有界队列，并定义容量、满队列策略和时限。通信线程只有实际发送成功后才能更新 <code>last_tx_at</code>。</p>

<a name="timeouts"></a>

## 四个 timeout，各有主人

<table>
<thead><tr><th>超时</th><th>测量</th><th>责任层</th><th>典型处理</th></tr></thead>
<tbody>
<tr><td><code>reference_timeout</code></td><td>上层最后有效目标 age</td><td>controller</td><td>保持位置、零速、安全停止或报错，按项目定义</td></tr>
<tr><td><code>handoff_timeout</code></td><td>command 无法交给通信线程多久</td><td><code>write()</code></td><td>有界容忍；持续失败 → ERROR</td></tr>
<tr><td><code>tx_timeout</code></td><td>最后一次主机侧实际发送成功 age</td><td>hardware/通信层</td><td><code>write() ERROR</code>；不能等反馈也坏</td></tr>
<tr><td><code>state_timeout</code></td><td>最后有效完整反馈 age</td><td><code>read()</code></td><td><code>read() ERROR</code></td></tr>
<tr><td>drive watchdog</td><td>驱动多久没收到约定过程数据</td><td>驱动/从站</td><td>设备侧安全响应；主机软件失效后的后盾</td></tr>
</tbody>
</table>

<p>阈值按实际生产周期、允许丢帧、抖动和安全反应时间配置，不由 controller update_rate 自动推导。使用 <code>steady_clock</code> 做 duration/age。</p>

<a name="realtime"></a>

## 实时线程硬边界

<table>
<thead><tr><th>实时 read/update/write 中避免</th><th>放在哪里</th></tr></thead>
<tbody>
<tr><td>阻塞 socket/CAN/EtherCAT I/O、无界等待、sleep</td><td>专用通信线程；实时侧看 timeout/fault</td></tr>
<tr><td>动态分配、容器扩容、字符串拼接、格式化</td><td>init/configure 预分配；故障只写固定结构</td></tr>
<tr><td>普通日志洪泛、文件/网络/参数服务、ROS service</td><td>非实时诊断线程；实时侧计数/错误码/时间戳</td></tr>
<tr><td>可能无限阻塞的 mutex/condition_variable</td><td>RealtimeBuffer/ThreadSafeBox/原子量；有界尝试</td></tr>
<tr><td>进程创建、插件加载、设备发现、生命周期长等待</td><td>非实时生命周期/管理线程</td></tr>
<tr><td>异常穿过周期边界、页错误、未锁内存</td><td>启动前准备；捕获并转固定错误状态</td></tr>
</tbody>
</table>

<p>实时性要求最坏情况有上界，不是平均很快。观测：execution time、period/jitter、deadline miss、连续超期、通信 age。</p>

<a name="rates"></a>

## 三只时钟

<table>
<thead><tr><th>频率</th><th>谁配置/决定</th><th>关系</th></tr></thead>
<tbody>
<tr><td>Controller Manager update rate</td><td>controller_manager 参数</td><td>主 read/update/write 调度基准</td></tr>
<tr><td>Controller update rate</td><td>controller/异步 controller 配置</td><td>可低于或独立于 manager，按 Jazzy 能力/配置</td></tr>
<tr><td>Hardware rw/通信周期</td><td>hardware info、插件、fieldbus master/线程</td><td>不会由 controller update_rate 自动设置</td></tr>
</tbody>
</table>

```
通信 100 Hz，控制 500 Hz：每个新状态通常被控制器使用约 5 次
控制 100 Hz，通信 500 Hz：控制周期通常只取当前最新状态；中间状态不必逐个消费
命令是否每个通信周期改变，取决于 controller/插值/驱动模式
```

<a name="cli"></a>

## Jazzy 常用观察命令

<table>
<thead><tr><th>目的</th><th>命令</th></tr></thead>
<tbody>
<tr><td>列 controller</td><td><code>ros2 control list_controllers</code></td></tr>
<tr><td>列硬件组件</td><td><code>ros2 control list_hardware_components -v</code></td></tr>
<tr><td>列 hardware interfaces</td><td><code>ros2 control list_hardware_interfaces</code></td></tr>
<tr><td>切换 controller</td><td><code>ros2 control switch_controllers --activate ... --deactivate ...</code></td></tr>
<tr><td>查看参数</td><td><code>ros2 param get /controller_manager update_rate</code></td></tr>
<tr><td>节点/话题/服务</td><td><code>ros2 node info /controller_manager</code><br/><code>ros2 topic hz ...</code></td></tr>
</tbody>
</table>

<p>控制器 claim 的接口、hardware lifecycle、总线状态、CiA 402 状态必须分别观察。命令选项随安装版本变化时先运行 <code>ros2 control COMMAND --help</code>。</p>

<details>

<summary>自查：这里如果说不清，就提问</summary>

<ul>
<li>为什么通信线程、read、state interfaces、update、command interfaces、write 不能省略任何一层？</li>
<li>一份完整快照可以重复读，为什么五新一旧不能发布？</li>
<li>handoff success、bus_send success、驱动应用分别需要什么证据？</li>
<li>reference/state/tx/drive-watchdog timeout 的主人是谁？</li>
<li>on_activate SUCCESS 到底承诺了什么？</li>
</ul>

</details>

<p>主读：<a href="https://control.ros.org/jazzy/doc/getting_started/getting_started.html">ros2_control Jazzy Getting Started</a> · <a href="https://control.ros.org/jazzy/doc/ros2_control/controller_manager/doc/userdoc.html">Controller Manager</a> · <a href="https://control.ros.org/jazzy/doc/ros2_control/hardware_interface/doc/hardware_components_userdoc.html">Hardware Components</a>。</p>
