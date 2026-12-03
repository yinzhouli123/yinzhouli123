# Compose 的 .env 和容器环境变量

仅在 .env 写一项，容器里就必然能读到吗？

## 课堂讲解

### environment 与 .env

Compose：

```yaml
services:
  robot:
    environment:
      ROS_DOMAIN_ID: "${ROS_DOMAIN_ID:-20}"
```

项目目录下的 `.env`：

```text
ROS_DOMAIN_ID=30
```

这里的 `.env` 可以为 Compose 文件提供变量插值。

注意：

`.env` 文件用于变量替换，并不意味着里面所有变量都会自动进入容器。需要通过 environment 或 env_file 显式传入。

<details>
<summary>展开核对答案</summary>

先看 Compose 插值结果，再看 environment 或 env_file 实际传入了哪些变量。

</details>
