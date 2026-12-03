# RUN、CMD 与 ENTRYPOINT 的执行时机

RUN 在镜像构建时执行。对常见的 exec 形式，ENTRYPOINT 定义启动程序，CMD 提供默认命令或参数；启动容器时显式给出的命令参数可替换 CMD。

## 例题解析

设 ENTRYPOINT 为 ["python3"]、CMD 为 ["main.py"]。未传参数时执行 python3 main.py；运行时显式传入 debug.py，则执行 python3 debug.py。两次启动均不重新执行构建层。

## 自测

镜像构建完成后，docker run 末尾换一个参数，哪一步不会重跑？

<details>
<summary>参考答案</summary>

构建层里的 RUN 已经执行。启动时再看 entrypoint 与命令参数如何组合，尤其要留意 exec 形式。

</details>
