# Compose 变量插值与容器环境

Compose 在解析配置时可从 .env 取值进行插值。容器内能否读取某个变量，取决于最终服务配置及镜像环境；在 .env 声明变量本身不会自动向容器注入同名项。

## 例题解析

设 .env 中 ROS_DOMAIN_ID=30。若服务声明 environment: {ROS_DOMAIN_ID: "${ROS_DOMAIN_ID}"}，解析后的服务环境包含该值；只保留 .env 时，不能据此推断容器内有同名变量。

## 配套示例

```yaml
services:
  robot:
    environment:
      ROS_DOMAIN_ID: "${ROS_DOMAIN_ID:-20}"
```

```text
ROS_DOMAIN_ID=30
```

## 自测

仅在 .env 写一项，容器里就必然能读到吗？

<details>
<summary>参考答案</summary>

先看 Compose 插值结果，再看 environment 或 env_file 实际传入了哪些变量。

</details>
