# 镜像更新与容器重建

pull 更新本地可用镜像。restart 重新启动已有容器，保留其创建时绑定的镜像。要应用新镜像，需按目标配置重新创建容器。

## 例题解析

容器创建时使用镜像 A，之后服务器上同名标签指向镜像 B。pull 获取 B 后，restart 仍启动原容器；重新创建时才重新选择镜像。

## 速查

| 命令 | 作用 |
|---|---|
| docker pull | 下载镜像 |
| docker build | 构建镜像 |
| docker push | 上传镜像 |
| docker restart | 重启现有容器 |
| docker compose up | 根据配置创建或启动服务 |
| docker compose down | 删除 Compose 容器和网络 |
| docker compose up --force-recreate | 强制重新创建容器 |

## 自测

同名 tag 指向新镜像，重启旧容器会自动换镜像吗？

<details>
<summary>参考答案</summary>

旧容器仍绑定原镜像。先获取新镜像，再依照新的配置重新创建容器。

</details>
