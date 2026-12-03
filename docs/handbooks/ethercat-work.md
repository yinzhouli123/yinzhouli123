# EtherCAT 工作速查

[手册目录](README.md) · [离线 HTML 文件](ethercat-work.html)

本地知识库 · 独立速查原稿转版

<details>
<summary>章节导航</summary>

- [排查顺序](#section-1)
- [状态与映射](#section-2)
- [WKC](#section-3)
- [DC 与时序](#section-4)
- [SDO 错误码](#section-5)

</details>

<p>核对基线：2026-11-19 的 Beckhoff 官方资料与原学习笔记；不是特定主站/驱动的实机验收记录。</p>

<a name="section-1"></a>

## 排查顺序

<ol>
<li>物理链路：供电、网口 link、线缆、从站顺序，核对 Vendor ID / Product Code / Revision 与 ESI。</li>
<li>主站帧收发：Wireshark 用 <code>ecat</code> 或 <code>eth.type == 0x88a4</code>；IgH 可用 <code>ethercat slaves</code>（其他主站用自身工具）。</li>
<li>从站状态与 AL Status Code：定位卡在什么转换，再查 SM、FMMU、PDO 和 DC 配置。</li>
<li>比对预期/实际 WKC，检查过程映像的长度、偏移、字节序、单位和数据新鲜度。</li>
<li>总线 OP 后仍需确认驱动 CiA 402 状态、模式反馈与初始目标，见 <a href="can-work.md">CANopen与驱动器速查</a>。</li>
</ol>

<a name="section-2"></a>

## 状态与映射

<table>
<thead>
<tr>
<th>状态</th>
<th>工作中检查什么</th>
</tr>
</thead>
<tbody>
<tr>
<td>INIT</td>
<td>基础寄存器、SII 身份与拓扑；邮箱未就绪</td>
</tr>
<tr>
<td>PRE-OP</td>
<td>邮箱通信；按设备允许项配置 CoE 对象与 PDO</td>
</tr>
<tr>
<td>SAFE-OP</td>
<td>输入过程数据可用，输出行为由设备配置决定</td>
</tr>
<tr>
<td>OP</td>
<td>正常过程数据输出；不等于驱动器已使能</td>
</tr>
</tbody>
</table>

<p>FMMU 管逻辑地址映射；SyncManager 管 EtherCAT 与设备应用侧的数据交接。CoE 常见 0x1600/0x1A00 为 PDO mapping，0x1C12/0x1C13 为 PDO assignment。是否支持动态修改、修改顺序和允许状态，查 ESI 与设备手册。</p>

<p>依据：<a href="https://infosys.beckhoff.com/content/1033/el2535/1036980875.html">Beckhoff 从站状态机</a>。</p>

<a name="section-3"></a>

## WKC

<p>每个 datagram 按实际命令计算期望值。读/写命令成功通常各 +1；读写命令仅读成功 +1、仅写成功 +2、两者成功 +3。不能只按从站数量统一估计。</p>

<ul>
<li>0 或偏小：地址、映射、SM/FMMU、设备状态、链路/掉电。</li>
<li>波动：结合错误计数、帧时间、线缆与主站周期排查。</li>
<li>正常但数据错：继续核对映射语义、长度、字节序与设备数据有效位。</li>
</ul>

<p>依据：<a href="https://infosys.beckhoff.com/content/1033/tc3_io_intro/1446515467.html">Beckhoff 命令与 WKC</a>。</p>

<a name="section-4"></a>

## DC 与时序

<p>核对参考时钟是否支持 DC，SYNC0/SYNC1 周期、相位和输出数据到达窗口是否与驱动配置一致。硬件时间分辨率不等于整机同步误差；控制更新率与 SYNC0 可存在设备支持的多速率关系，不强制一比一。</p>

<p>周期抖动、DC 时钟误差、命令年龄分别测量。cyclictest 只覆盖主机唤醒延迟，不代替 DC 诊断。SM watchdog 报警时先查帧到达与负载，不直接延长 timeout 掩盖问题。</p>

<p>依据：<a href="https://infosys.beckhoff.com/content/1033/ethercatsystem/2469102219.html">Beckhoff DC</a>。主机侧见 <a href="rt-linux.md">实时Linux工作速查</a>。</p>

<a name="section-5"></a>

## SDO 错误码

<table>
<thead>
<tr>
<th>代码</th>
<th>含义</th>
</tr>
</thead>
<tbody>
<tr>
<td>0x05030000</td>
<td>Toggle bit 未交替</td>
</tr>
<tr>
<td>0x05040000</td>
<td>协议超时</td>
</tr>
<tr>
<td>0x05040001</td>
<td>命令说明符无效或未知</td>
</tr>
<tr>
<td>0x06010000 / 0x06010002</td>
<td>不支持访问 / 写只读对象</td>
</tr>
<tr>
<td>0x06020000 / 0x06090011</td>
<td>对象 / 子索引不存在</td>
</tr>
<tr>
<td>0x06040041 / 0x06040042</td>
<td>不可映射 / 映射长度超限</td>
</tr>
<tr>
<td>0x06090030</td>
<td>参数超范围</td>
</tr>
<tr>
<td>0x08000022</td>
<td>当前设备状态不允许</td>
</tr>
</tbody>
</table>

<p>SDO 参数流程放在非实时配置路径，遵守主站库的通道串行与超时约束。不同从站是否可并行取决于实现。</p>

<p>依据：<a href="https://software-dl.ti.com/processor-industrial-sw/esd/ind_comms_sdk/am243x/09_00_00_03/docs/am243x/ethercat_slave/group___s_d_o_abort.html">TI SDO Abort Codes</a>。</p>
