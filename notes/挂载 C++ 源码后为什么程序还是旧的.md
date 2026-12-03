# 挂载 C++ 源码后为什么程序还是旧的

容器能 cat 到新源码，实际节点为什么还能跑旧逻辑？

## 课堂讲解

### C++ 源码挂载不等于重新编译

假设：

```yaml
volumes:
  - ./src:/robot_ws/src
```

宿主机修改了：

```text
src/my_pkg/src/main.cpp
```

容器中可以看到源码变化，但 C++ 可执行文件不会自动更新。

仍需要：

```bash
cd /robot_ws

source /opt/ros/jazzy/setup.bash

colcon build --packages-select my_pkg

source install/setup.bash
```

如果正在运行的节点没有重新启动，它也不会自动切换到新编译的程序。

<details>
<summary>展开核对答案</summary>

核对编译、安装、环境和正在运行的可执行文件；挂载只改变可见文件。

</details>
