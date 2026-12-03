# Dockerfile 的 RUN、CMD 和 ENTRYPOINT

镜像构建完成后，docker run 末尾换一个参数，哪一步不会重跑？

## 课堂讲解

### RUN、CMD、ENTRYPOINT 的区别

这是 Dockerfile 最重要的知识点之一。

### RUN：构建时执行

```dockerfile
RUN apt-get update
RUN apt-get install -y vim
```

执行时机：

```text
docker build
    |
    v
执行 RUN
    |
    v
生成 Image
```

### CMD：容器默认启动命令

```dockerfile
CMD ["python3", "main.py"]
```

执行时机：

```text
docker run
    |
    v
执行 CMD
```

如果通过 `docker run image bash` 指定了其他命令，默认 CMD 会被覆盖。

### ENTRYPOINT：容器的主要执行程序

```dockerfile
ENTRYPOINT ["ros2", "run", "my_pkg", "my_node"]

CMD ["--ros-args"]
```

默认执行：

```bash
ros2 run my_pkg my_node --ros-args
```

如果执行：

```bash
docker run my_image --help
```

则相当于：

```bash
ros2 run my_pkg my_node --help
```

因为参数替换了默认 CMD。

### 记忆口诀

```text
RUN         构建镜像时做什么
ENTRYPOINT  容器主要运行什么程序
CMD         默认使用什么命令或参数
```

Compose 中：

```yaml
command: python3 debug.py
```

默认会覆盖 Dockerfile 的 CMD。

```yaml
entrypoint: ["python3"]
```

则会覆盖 Dockerfile 的 ENTRYPOINT。

<details>
<summary>展开核对答案</summary>

构建层里的 RUN 已经执行。启动时再看 entrypoint 与命令参数如何组合，尤其要留意 exec 形式。

</details>
