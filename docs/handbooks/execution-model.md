# ROS 2 执行模型与控制链路

[手册目录](README.md) · [离线 HTML 文件](execution-model.html)

W13 · 据课程综合总结整理

<details>
<summary>章节导航</summary>

- [一、ROS 2 的基本执行模型](#section-1)
- [二、线程、CPU、并发与异步](#section-2)
- [三、共享数据、同步与生命周期](#section-3)
- [四、快照、一致性与新鲜度](#section-4)
- [五、消息传输、QoS 与数据时间](#section-5)
- [六、 ros2_control 的核心结构](#section-6)
- [七、控制频率、广播器与实时性](#section-7)
- [八、生命周期、模式切换与故障恢复](#section-8)
- [九、性能测量与排查](#section-9)

</details>

<a name="section-1"></a>

## 一、ROS 2 的基本执行模型

### 1. 进程、节点、线程、回调、Executor

<table>
<thead>
<tr>
<th>概念</th>
<th>含义</th>
<th>容易混淆的地方</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>进程 Process</strong></td>
<td>操作系统中运行的程序实例，通常有独立地址空间</td>
<td>不保证互不影响，仍会竞争 CPU 等资源</td>
</tr>
<tr>
<td><strong>节点 Node</strong></td>
<td>组织某项功能及其 ROS 通信接口的模块</td>
<td>节点不等于进程，也不等于线程</td>
</tr>
<tr>
<td><strong>线程 Thread</strong></td>
<td>实际执行代码的执行单元</td>
<td>一个线程不必独占一个 CPU 核心</td>
</tr>
<tr>
<td><strong>回调 Callback</strong></td>
<td>事件就绪后执行的函数</td>
<td>创建回调不等于为它创建线程</td>
</tr>
<tr>
<td><strong>Executor</strong></td>
<td>等待就绪工作，选择回调，并由执行线程运行</td>
<td>通常不是 DDS 接收线程直接执行用户回调</td>
</tr>
</tbody>
</table>

<p>一个进程可以有多个节点、多个 Executor 和多个线程。这几个数量没有一一对应关系。</p>

```mermaid
flowchart LR
    E["消息到达 / 定时器就绪"] --> R["Executor 发现可执行工作"]
    R --> G{"回调组允许执行？"}
    G -->|允许且有执行线程| C["线程执行回调"]
    C --> O["操作系统安排线程使用 CPU"]
```

<p>图中是概念关系；真正运行回调代码，必须同时具备执行资格和 CPU 时间。</p>

### 2. spin() 做什么？

<p>可以理解为持续运行事件处理循环：</p>

<p><strong>等待工作 → 选择可执行回调 → 执行 → 继续等待。</strong></p>

<p>常见的 <code>rclcpp::spin(node)</code> 使用单线程 Executor 驱动节点。注册了订阅和定时器后，通常还需要 Executor 运行，回调才会得到执行。</p>

### 3. 单线程与多线程 Executor

<table>
<thead>
<tr>
<th>情况</th>
<th>两个回调能否同时执行</th>
</tr>
</thead>
<tbody>
<tr>
<td>同一个单线程 Executor</td>
<td>不能</td>
</tr>
<tr>
<td>多线程 Executor，同一个互斥回调组</td>
<td>不能</td>
</tr>
<tr>
<td>多线程 Executor，不同互斥回调组</td>
<td>可以，前提是工作就绪且资源允许</td>
</tr>
</tbody>
</table>

<p><strong>节点分开，不代表执行资源分开。</strong> 两个节点共用单线程 Executor 时，一个慢回调会挡住另一个节点的回调。</p>

### 4. Callback Group：回调的并发约束

<ul>
<li><strong>MutuallyExclusive，互斥组</strong>：同组回调不能同时执行。</li>
<li><strong>Reentrant，可重入组</strong>：允许组内并发，同一个回调也可能有多个执行实例。</li>
<li>节点的默认回调组是互斥组。没有显式分组时，多线程 Executor 也可能表现为串行。</li>
</ul>

<p>边界非常重要：</p>

<blockquote>
<p><strong>回调组约束 Executor 执行的回调，不保护它们与自建线程之间的数据访问。</strong></p>
</blockquote>

<hr/>

<a name="section-2"></a>

## 二、线程、CPU、并发与异步

### 1. 线程与 CPU 核心

<ul>
<li>操作系统安排线程使用逻辑核心。</li>
<li>多个线程可以轮流使用同一个逻辑核心。</li>
<li>同一个线程可以被调度到不同核心，除非特别设置亲和性。</li>
<li>一个物理核心可能提供多个逻辑核心，但并非所有 CPU 都如此。</li>
<li>“8 核 16 线程”不代表程序最多只能创建 16 个线程。</li>
<li>等待锁、休眠、等待 I/O 的线程，不是在持续占用 CPU 执行。</li>
</ul>

### 2. 并发与并行

<table>
<thead>
<tr>
<th>概念</th>
<th>含义</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>并发</strong></td>
<td>多个任务在一段时间内交替推进</td>
</tr>
<tr>
<td><strong>并行</strong></td>
<td>多个任务在同一时刻执行</td>
</tr>
</tbody>
</table>

<p>多线程可以产生并发，但是否并行取决于可用 CPU 资源等条件。</p>

### 3. 异步不等于多线程

<ul>
<li><strong>异步</strong>：发起操作后，不必原地等待结果。</li>
<li><strong>多线程</strong>：有多个执行线程。</li>
</ul>

<p>单线程也能异步处理服务请求。关键是发出请求后让当前回调返回，之后再处理响应。</p>

<p><strong>用了异步接口后又阻塞等结果，仍然会占住执行线程。</strong></p>

### 4. 把任务移到后台，不等于消除等待

```text
交给工作线程 → 控制线程立即等结果
```

<p>控制线程仍然被阻塞。</p>

<p>真正不阻塞的安排是：</p>

```text
交接任务 → 当前周期使用已有有效结果继续
后台完成 → 后续周期接收新结果
```

<p>这会引入结果延迟，只有算法允许时才能采用。</p>

### 5. 线程暂停，不等于任务结束

<p>线程被操作系统暂停时：</p>

<ul>
<li>回调还没结束。</li>
<li>Executor 执行线程仍被该回调占用。</li>
<li>互斥回调组仍受该回调占用。</li>
<li>持有的锁不会自动释放。</li>
</ul>

<hr/>

<a name="section-3"></a>

## 三、共享数据、同步与生命周期

### 1. 共享数据到底是什么？

<p>同进程线程可以访问同一对象，但：</p>

<p><strong>同一个变量名，不等于同一个变量。</strong></p>

<p>两个节点各有一个 <code>distance_</code>，通常是不同内存位置上的两份数据。只有双方访问同一个对象，才是在共享。</p>

<p>不同进程默认有独立地址空间。普通指针或 <code>shared_ptr</code> 不能直接让另一个进程访问本进程对象；需要通信或专门的进程间共享内存机制。</p>

### 2. shared_ptr 与共享内存不是一回事

<table>
<thead>
<tr>
<th>概念</th>
<th>解决的问题</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>shared_ptr</code></td>
<td>谁还持有对象，对象什么时候释放</td>
</tr>
<tr>
<td>进程间共享内存</td>
<td>不同进程怎样访问同一块底层内存</td>
</tr>
<tr>
<td><code>mutex</code></td>
<td>多个线程怎样安全访问共享数据</td>
</tr>
</tbody>
</table>

<p>复制 <code>shared_ptr</code> 不复制对象，也不自动保护对象字段。</p>

### 3. 数据竞争与原子变量

<p>多个线程缺少正确同步地访问同一内存，并且至少一个写入时，可能产生数据竞争。</p>

<p><strong>只有一个普通 <code>double</code>，也不能据此认为并发读写安全。</strong></p>

<p>原子变量可以支持单个变量的安全原子操作，但不能自动保证：</p>

```text
位置、速度、力矩来自同一批反馈
```

### 4. 互斥锁与互斥回调组

<table>
<thead>
<tr>
<th>机制</th>
<th>保护范围</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>mutex</code></td>
<td>代码中持锁的临界区</td>
</tr>
<tr>
<td>互斥回调组</td>
<td>整个回调的执行</td>
</tr>
</tbody>
</table>

<p>两个函数可以同时执行，只是不能同时进入受同一把锁保护的临界区。</p>

<p>常见做法：</p>

<p><strong>锁外等待、解析和准备数据；锁内只进行必要交接。</strong></p>

<p>所有相关访问方都必须遵守同一套同步规则，不能只有写方加锁。</p>

### 5. 死锁与优先级反转

<p><strong>死锁</strong>：形成循环等待。</p>

```text
A 持有锁 1，等锁 2
B 持有锁 2，等锁 1
```

<p>增加线程不能解除这种等待。减少嵌套持锁、统一拿锁顺序，可以避免部分问题。</p>

<p><strong>优先级反转</strong>：高优先级线程等待低优先级线程持有的资源，却因中优先级任务抢占而被间接拖延。优先级继承可以缓解部分情况，但需要系统和锁支持。</p>

### 6. 自建线程如何退出？

<p>典型顺序：</p>

<p><strong>通知停止 → 必要时唤醒 → 线程自行退出 → <code>join()</code> 等待完成 → 释放资源。</strong></p>

<p><code>join()</code> 不会强制停止线程。<code>rclcpp::shutdown()</code> 也不会自动替你管理所有自建线程。</p>

<hr/>

<a name="section-4"></a>

## 四、快照、一致性与新鲜度

跨窗口例题：[控制器读到了一批完整反馈，为什么还可能是旧的？](../articles/feedback-age.md)

<p>这是整个对话最重要的一组区分。</p>

<table>
<thead>
<tr>
<th>层面</th>
<th>回答什么</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>访问安全</strong></td>
<td>是否存在不安全的并发读写？</td>
</tr>
<tr>
<td><strong>同批一致</strong></td>
<td>多个字段、多个关节是否属于同次更新？</td>
</tr>
<tr>
<td><strong>时间新鲜</strong></td>
<td>数据现在是否还值得使用？</td>
</tr>
<tr>
<td><strong>采样同步</strong></td>
<td>数据是否在同一时刻采集？</td>
</tr>
</tbody>
</table>

<p>它们不能相互替代。</p>

### 1. 快照像照片，共享对象像白板

<ul>
<li>引用／指向可变对象的共享指针：继续看同一块白板。</li>
<li>独立值快照：拍下一张照片。</li>
<li>后台更新白板，不改变已取得的照片。</li>
<li><strong>拍照过程本身也要正确同步</strong>，避免复制到更新一半的数据。</li>
</ul>

### 2. 多关节目标整体交接

<p>需要协调运动的关节，其目标位置、前馈力矩、时间等应作为完整一批交接，避免新旧混搭。</p>

<p>还要固定关节名称与数组下标的对应关系。</p>

<p>如果接口约定必须提供所有关节，缺少关节应拒绝整条指令。若允许部分更新，也必须明确缺失关节的行为。</p>

### 3. 软件一致不等于硬件同步

<p>整体写入六关节目标，不能保证六个驱动器同时执行。同步执行还依赖总线、设备时间和同步触发等机制。</p>

<p>同理，一次复制全部反馈，也不能让不同时间采集的反馈变成同时采样。</p>

<hr/>

<a name="section-5"></a>

## 五、消息传输、QoS 与数据时间

### 1. 传输与执行是两个环节

<p><strong>数据传得快，不代表回调处理得及时。</strong></p>

<p>进程内通信、共享内存传输可以减少部分开销，但效果取决于配置和实现，不自动保证零复制。</p>

### 2. QoS 的两个维度

<table>
<thead>
<tr>
<th>配置</th>
<th>主要作用</th>
</tr>
</thead>
<tbody>
<tr>
<td>History / Depth</td>
<td>保留哪些待处理消息、保留多少</td>
</tr>
<tr>
<td>Reliability</td>
<td>传输可靠性策略</td>
</tr>
</tbody>
</table>

<p><code>KeepLast(N)</code> 保留最近 N 条历史。处理长期跟不上输入时，增大队列只会缓冲，不能提高处理能力，还可能增加数据年龄。</p>

<p><code>Reliable</code> 不等于：</p>

<ul>
<li>每条消息都及时进入业务回调。</li>
<li>每条消息一定被业务处理。</li>
<li>系统不会过载。</li>
</ul>

### 3. 三种时间不要混淆

<table>
<thead>
<tr>
<th>时间</th>
<th>用途</th>
</tr>
</thead>
<tbody>
<tr>
<td>采样／产生时间</td>
<td>观测本身有多旧</td>
</tr>
<tr>
<td>本地接收时间</td>
<td>多久没收到新反馈</td>
</tr>
<tr>
<td>计算完成时间</td>
<td>结果是什么时候算出来的</td>
</tr>
</tbody>
</table>

<p><strong>结果刚算完，不代表它描述的是当前状态。</strong></p>

<p>比较时间必须注意时间基准；跨设备采样时间还涉及同步。超时测量通常应使用合适的单调时钟。</p>

<hr/>

<a name="section-6"></a>

## 六、 ros2_control 的核心结构

### 1. 三个主要角色

<table>
<thead>
<tr>
<th>角色</th>
<th>职责</th>
</tr>
</thead>
<tbody>
<tr>
<td>Controller Manager</td>
<td>管理控制器，组织更新和切换</td>
</tr>
<tr>
<td>Controller</td>
<td>根据目标、状态生成命令</td>
</tr>
<tr>
<td>Hardware Component</td>
<td>与设备通信，读取状态、发送命令</td>
</tr>
</tbody>
</table>

### 2. 我们采用的参考执行模型

```mermaid
flowchart LR
    subgraph ROS["Executor 线程"]
        CB["目标回调：检查并整理目标"]
    end
    T[("目标交接缓冲区")]
    subgraph LOOP["同步控制循环线程"]
        R["read：更新状态接口"] --> U["update：计算命令"]
        U --> W["write：处理硬件输出"]
    end
    subgraph COMM["后台接收线程"]
        RX["接收、解析硬件反馈"]
    end
    F[("反馈缓存")]
    HW["驱动器与电机"]

    CB --> T --> U
    HW --> RX --> F --> R
    W --> HW
```

<p>这是典型模型，不是强制结构。发送可以在 <code>write()</code> 中直接进行，也可以由后台发送线程完成，或者由同一通信线程收发。</p>

### 3. 状态接口与命令接口

<table>
<thead>
<tr>
<th>接口</th>
<th>典型规则</th>
</tr>
</thead>
<tbody>
<tr>
<td>状态接口</td>
<td>可供多个控制器、广播器读取</td>
</tr>
<tr>
<td>命令接口</td>
<td>同一接口通常由一个控制器独占</td>
</tr>
</tbody>
</table>

<p>不同命令接口不代表硬件支持同时使用。例如 <code>position</code> 与 <code>effort</code> 不同，但驱动器可能只允许一种模式。</p>

### 4. 同步循环的数据流

<p><strong><code>read()</code> 更新状态 → <code>update()</code> 读取状态、更新命令 → <code>write()</code> 使用命令。</strong></p>

<p>仅因为这三个函数之间有读写，不需要加锁；在同步模型中它们由同一线程顺序执行。其他线程也访问这些数据时，才需要重新分析。</p>

### 5. 位置命令与力矩命令

<ul>
<li>下发位置时，驱动器通常承担位置跟踪，ROS 侧可能负责轨迹生成。</li>
<li>ROS 根据位置、速度误差计算力矩时，位置外环主要在 ROS 侧。</li>
<li>驱动器通常通过电流控制实现力矩输出，不一定直接闭环控制真实关节输出力矩。</li>
<li>旋转关节 <code>effort</code> 通常表示 N·m，不能把电流值直接当力矩。</li>
</ul>

<hr/>

<a name="section-7"></a>

## 七、控制频率、广播器与实时性

### 1. 多种频率彼此不同

<ul>
<li>Controller Manager 主循环频率。</li>
<li>各 controller 的更新频率。</li>
<li>HW 读写频率。</li>
<li>总线反馈频率。</li>
<li>驱动器内部控制频率。</li>
<li>ROS 状态发布频率。</li>
</ul>

<p>支持情况和调度细节需要对应 Jazzy 的实际软件包版本。</p>

<p>控制 1000 Hz、反馈 250 Hz，意味着平均约四轮才有一次新反馈。重复读取不一定是故障。</p>

### 2. joint_state_broadcaster

<p>它在自己的 <code>update()</code> 阶段读取状态、准备发布交接；实际 ROS 发布可由实时发布工具的非实时线程完成。</p>

<ul>
<li>它也消耗控制循环时间。</li>
<li>运动控制器不会因“更重要”而自动获得执行优先级。</li>
<li>发布少一次，不等于控制少执行一次。</li>
<li>状态话题频率不直接代表控制频率。</li>
</ul>

### 3. 实时性

<p><strong>实时性关心按期限完成，而不只是平均速度快。</strong></p>

<p>一个 1 ms 周期，要容纳本轮所有：</p>

<p><strong>HW <code>read</code> + controllers/broadcasters <code>update</code> + HW <code>write</code> + 框架处理。</strong></p>

<p>框架处理包括遍历、状态和频率判断、统计、切换管理等。</p>

<p>配置 1 kHz 不会自动让代码满足 1 ms 预算。规模应按耗时和依赖评估，而不是固定限制硬件或控制器数量。</p>

<hr/>

<a name="section-8"></a>

## 八、生命周期、模式切换与故障恢复

### 1. 激活与停用

<p>控制器主要经历未配置、未激活、已激活等状态。硬件有自己的生命周期，不能混为一谈。</p>

<p>位置保持控制器激活时，常将初始目标对齐到当前有效位置，避免追赶默认零位或旧目标。</p>

### 2. 停用 controller 不等于停止硬件输出

<p>在 HW 保持 Active 时：</p>

<ul>
<li>主循环通常继续。</li>
<li>被停用 controller 不再正常 <code>update()</code>。</li>
<li>HW <code>read()</code> / <code>write()</code> 仍可能继续。</li>
<li>命令接口中的旧值不会因解除 claim 自动消失。</li>
</ul>

<p>我们核对过 Jazzy 默认实现：<code>prepare_command_mode_switch()</code> 和 <code>perform_command_mode_switch()</code> 默认直接返回 <code>OK</code>，不会替插件切换驱动器或清空命令。</p>

### 3. 切换时要交接两件事

<p><strong>控制权，以及输出值。</strong></p>

<p>位置模式切入力矩模式，不能直接采用未检查的旧力矩缓存；也不能认为零力矩一定安全。承重关节可能需要重力补偿等策略。</p>

<p>需区分：</p>

<p><strong>请求模式 → 已确认模式 → 指令接受 → 实际执行。</strong></p>

<p>异步硬件切换时，软件控制器 Active 不代表驱动器已准备好。插件需要输出门控、超时和失败处理；框架模式切换接口没有通用的“稍后完成”返回状态。</p>

### 4. 启动、故障、恢复

<ul>
<li>初始零值不代表真实零位。</li>
<li><code>NaN</code> 可以表示尚无有效反馈，但不是自动保护。</li>
<li>数值有限不代表反馈新鲜。</li>
<li><code>read()</code> 返回错误不代表停止指令已到电机。</li>
<li>收不到反馈不代表驱动器收不到命令。</li>
<li>通信恢复不代表可以自动重放旧目标。</li>
</ul>

<p>恢复为位置保持时，可重新对齐当前有效位置，作废旧目标，按约定重新激活并等待新指令。</p>

<hr/>

<a name="section-9"></a>

## 九、性能测量与排查

### 1. 三个执行指标

<table>
<thead>
<tr>
<th>指标</th>
<th>测量方式</th>
</tr>
</thead>
<tbody>
<tr>
<td>执行耗时</td>
<td>本轮结束 − 本轮开始</td>
</tr>
<tr>
<td>实际循环间隔</td>
<td>本轮开始 − 上轮开始</td>
</tr>
<tr>
<td>启动延迟</td>
<td>实际开始 − 计划开始</td>
</tr>
</tbody>
</table>

<p>入参 <code>period</code> 表达调用间隔，<strong>不是当前函数执行耗时</strong>。</p>

<p>函数内测量仍是在调用它的线程中执行，不会新建线程。使用 <code>steady_clock</code> 前后相减，测得的是经过时间，也包含可能的线程暂停。</p>

### 2. 分段测量

<p>例如：</p>

<p><strong>尝试拿锁 → 成功拿锁 → 复制完成。</strong></p>

<p>可以帮助区分锁获取段与复制段。获取锁很慢、复制很快时，先查持锁逻辑、竞争和调度，不急着优化复制。</p>

### 3. 统计与输出

<p>至少观察：</p>

<ul>
<li>平均耗时。</li>
<li>最大观测耗时。</li>
<li>超期次数。</li>
<li>实际周期和反馈年龄。</li>
</ul>

<p>不要在高频控制路径每轮打印。运行时由其他线程读取统计，需要正确同步；停止测试后再读取，是更简单的入门方式。</p>

<p><strong>最大观测值不是最坏情况保证。</strong></p>

<hr/>
