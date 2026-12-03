# Controller 停用后的命令缓冲与交接

controller 停用后，其正常 update 停止；硬件读写循环可能继续。接口 claim 的解除、缓冲值的更新和驱动器的实际输出是独立环节，应按具体实现逐项确认。

## 例题解析

已确认 controller 停用，只能推出该 controller 的正常更新已停止。要判断下一轮硬件输出，还需观察硬件循环、命令缓冲值、模式反馈与切换期间的输出策略。

## 自测

旧 controller 不再 update，硬件下一次 write 读到什么？

<details>
<summary>参考答案</summary>

检查命令缓冲和切换交接的具体行为。解除资源占用本身不能说明旧值已经清除。

</details>
