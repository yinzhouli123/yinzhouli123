# COPY 进去的文件为什么在容器里看不见

把宿主目录挂到已有文件的路径，旧文件还在镜像里吗？

## 课堂讲解

### COPY 与 Volume

COPY：

```dockerfile
COPY config.yaml /app/config.yaml
```

在构建镜像时复制文件。

Volume / Bind Mount：

```yaml
volumes:
  - ./config:/app/config
```

在运行容器时挂载目录。

区别：

| 对比 | COPY | Bind Mount |
|---|---|---|
| 时机 | Build-time | Runtime |
| 数据来源 | Build context | 宿主机 |
| 宿主机修改后是否同步 | 不会自动同步 | 通常立即可见 |
| 适合用途 | 固定程序和资源 | 开发代码、配置、数据 |

重要陷阱：挂载目录会遮住镜像原本该目录中的文件。

```text
Image:
/workspace
  ├── file_A
  └── file_B

Host:
/project
  ├── file_C
  └── file_D

Mount:
/project -> /workspace

Container 实际看到：
/workspace
  ├── file_C
  └── file_D
```

原本的 file_A 和 file_B 没有被删除，只是被挂载遮住了。

<details>
<summary>展开核对答案</summary>

镜像层仍在。运行时看到的是挂载的目录；用没有这处挂载的新容器可以比较。

</details>
