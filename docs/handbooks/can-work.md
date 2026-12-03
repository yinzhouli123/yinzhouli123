# CANopen 与驱动器速查

[手册目录](README.md) · [离线 HTML 文件](can-work.html)

本地知识库 · 独立速查原稿转版

<details>
<summary>章节导航</summary>

- [通信对象与常用 COB-ID](#section-1)
- [CiA 402 状态确认](#section-2)
- [模式与常见对象](#section-3)

</details>

<p>CANopen CiA 301 管通信与对象字典；CiA 402 管驱动器状态与运行模式。NMT Operational 不等于电机 Operation Enabled。</p>

<a name="section-1"></a>

## 通信对象与常用 COB-ID

<p>以下是经典 CANopen 预定义连接集，n 为 Node-ID；设备可能重配 PDO/SDO 的 COB-ID，实际查 EDS 与对象字典。</p>

<table>
<thead>
<tr>
<th>功能</th>
<th>CAN-ID</th>
</tr>
</thead>
<tbody>
<tr>
<td>NMT</td>
<td>0x000</td>
</tr>
<tr>
<td>SYNC</td>
<td>0x080</td>
</tr>
<tr>
<td>Emergency</td>
<td>0x080+n</td>
</tr>
<tr>
<td>TPDO1 / RPDO1</td>
<td>0x180+n / 0x200+n</td>
</tr>
<tr>
<td>TPDO2 / RPDO2</td>
<td>0x280+n / 0x300+n</td>
</tr>
<tr>
<td>TPDO3 / RPDO3</td>
<td>0x380+n / 0x400+n</td>
</tr>
<tr>
<td>TPDO4 / RPDO4</td>
<td>0x480+n / 0x500+n</td>
</tr>
<tr>
<td>SDO 服务端响应 / 客户端请求</td>
<td>0x580+n / 0x600+n</td>
</tr>
<tr>
<td>Heartbeat</td>
<td>0x700+n</td>
</tr>
</tbody>
</table>

<p>对象以 Index/Sub-index 寻址。常查：0x1001 错误寄存器、0x1017 心跳周期、0x1018 身份；0x1400/0x1600 起为 RPDO 通信/映射，0x1800/0x1A00 起为 TPDO 通信/映射。具体访问权限、映射能力与可改状态以设备手册为准。</p>

<p>SDO 做参数与诊断，PDO 交换过程数据。SDO 超时和对象错误码见 <a href="ethercat-work.md">EtherCAT工作速查#SDO 错误码</a>（CoE 共用相应 SDO 语义）。</p>

<a name="section-2"></a>

## CiA 402 状态确认

<p>0x6040 为 Controlword，0x6041 为 Statusword，均为 16 位。下面是常用握手序列，不是全设备统一的停机/复位策略。</p>

<table>
<thead>
<tr>
<th>步骤</th>
<th>Controlword 示例</th>
<th>反馈确认</th>
</tr>
</thead>
<tbody>
<tr>
<td>Shutdown</td>
<td>0x0006</td>
<td><code>(sw &amp; 0x006F) == 0x0021</code></td>
</tr>
<tr>
<td>Switch On</td>
<td>0x0007</td>
<td><code>(sw &amp; 0x006F) == 0x0023</code></td>
</tr>
<tr>
<td>Enable Operation</td>
<td>0x000F</td>
<td><code>(sw &amp; 0x006F) == 0x0027</code></td>
</tr>
</tbody>
</table>

<p>每步由状态反馈推进，设置超时并记录原始状态字；不要 sleep 后假设完成。Fault、Fault Reaction Active、Quick Stop 等状态按设备手册的完整掩码解析，不能仅用 bit3 把反应中状态当成可复位状态。</p>

<p>Controlword bit2 与 Quick Stop、bit7 与 Fault Reset 有关。动作效果受状态、模式、option code 与制动配置影响，Quick Stop 不是独立安全急停。先解决故障原因，确认复位与重新使能条件，不自动反复复位和恢复运动。</p>

<a name="section-3"></a>

## 模式与常见对象

<table>
<thead>
<tr>
<th>模式值</th>
<th>名称</th>
<th>主要目标对象</th>
</tr>
</thead>
<tbody>
<tr>
<td>8</td>
<td>CSP</td>
<td>0x607A 目标位置</td>
</tr>
<tr>
<td>9</td>
<td>CSV</td>
<td>0x60FF 目标速度</td>
</tr>
<tr>
<td>10</td>
<td>CST</td>
<td>0x6071 目标力矩</td>
</tr>
<tr>
<td>6</td>
<td>Homing</td>
<td>按设备回零参数</td>
</tr>
</tbody>
</table>

<p>0x6060 为请求模式，0x6061 为实际模式；0x6064/0x606C/0x6077 为位置/速度/力矩反馈。单位、缩放、符号、限值和模式支持查驱动器手册。</p>

<p>Following Error 排查：比对目标与实际位置、首帧初始化、跳变、负载/卡滞、编码器和控制响应。0x6065 是常见误差窗口对象，启用条件和故障动作由设备决定，不能套用“单关节快停→全身快停”作为全部机器人的流程。</p>

<p>相关工作路径：can、<a href="control-work.md">ros2_control工作速查</a>。本页从原通信/驱动笔记提取，不代替目标驱动器手册和实机验证。</p>
