# pull、restart 与 recreate 的区别

同名 tag 指向新镜像，重启旧容器会自动换镜像吗？

## 课堂讲解

### 核心区别

```text
Image
  |
  | docker run
  v
Container
  |
  | docker stop
  v
Stopped Container
  |
  | docker start
  v
Running Container
```

- Image 是镜像。
- Container 是镜像的运行实例。
- 容器退出不代表镜像消失。
- 删除容器不代表镜像消失。

### 最容易混淆的命令

| 命令 | 作用 |
|---|---|
| docker pull | 下载镜像 |
| docker build | 构建镜像 |
| docker push | 上传镜像 |
| docker restart | 重启现有容器 |
| docker compose up | 根据配置创建或启动服务 |
| docker compose down | 删除 Compose 容器和网络 |
| docker compose up --force-recreate | 强制重新创建容器 |

核心原则：

**更新 Image 不等于更新 Container。**

### 两种常见更新方式

### 方式 A：本地修改 Dockerfile

```bash
docker compose build robot
docker compose up -d robot
```

也可以：

```bash
docker compose up -d --build robot
```

适用于 Compose 配置包含 build 的场景。

### 方式 B：从镜像仓库拉取新版本

先修改 Compose：

```yaml
services:
  robot:
    image: registry.example.com/robot:v2
```

然后：

```bash
docker compose pull robot

docker compose up -d --force-recreate robot
```

完整流程：

```text
发布端：
docker build
    |
docker push
    |
    v
镜像仓库发布 v2

部署端：
修改 Compose tag
    |
docker compose pull
    |
docker compose up -d --force-recreate
    |
    v
新容器使用 v2
```

注意：

- pull 不会自动替换运行中的容器。
- restart 不会让旧容器自动使用新镜像。
- force-recreate 本身不负责下载镜像。
- 先 pull 或 build，再重新创建容器。

生产部署建议使用明确版本 tag，或固定 digest，避免 tag 指向发生变化导致难以追踪。

<details>
<summary>展开核对答案</summary>

旧容器仍绑定原镜像。先获取新镜像，再依照新的配置重新创建容器。

</details>
