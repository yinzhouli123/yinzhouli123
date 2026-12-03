# 镜像层与 bind mount 的路径遮蔽

COPY 在构建阶段将文件写入镜像层。容器启动后，若将宿主目录挂载到同一路径，进程在该路径下读取挂载目录的内容。卸载挂载或以同一镜像创建无此挂载的容器，即可观察原镜像内容。

## 例题解析

镜像内 /app/config.yaml 为默认配置，运行时在同一路径挂载开发配置。容器进程将读取开发配置；移除挂载并重新创建容器后，默认配置重新可见。

## 速查

| 对比 | COPY | Bind Mount |
|---|---|---|
| 时机 | Build-time | Runtime |
| 数据来源 | Build context | 宿主机 |
| 宿主机修改后是否同步 | 不会自动同步 | 通常立即可见 |
| 适合用途 | 固定程序和资源 | 开发代码、配置、数据 |

## 配套示例

```dockerfile
COPY config.yaml /app/config.yaml
```

```yaml
volumes:
  - ./config:/app/config
```

## 自测

把宿主目录挂到已有文件的路径，旧文件还在镜像里吗？

<details>
<summary>参考答案</summary>

镜像层仍在。运行时看到的是挂载的目录；用没有这处挂载的新容器可以比较。

</details>
