# Docker 构建缓存为何从某一层失效

只改业务源码，依赖安装步骤还会重跑吗？

## 课堂讲解

### Dockerfile Layer 与 Build Cache

每条主要构建指令会形成构建缓存边界。

例如：

```dockerfile
FROM python:3.12

WORKDIR /app

COPY requirements.txt .

RUN pip install -r requirements.txt

COPY . .
```

如果只修改 main.py：

```text
FROM                  cache
WORKDIR               cache
COPY requirements    cache
RUN pip install       cache
COPY .                rebuild
```

核心原则：

**变化少的内容放前面，变化频繁的内容放后面。**

不推荐：

```dockerfile
COPY . .
RUN pip install -r requirements.txt
```

因为修改一个源文件就可能导致依赖安装步骤重新执行。

### .dockerignore

防止不需要的文件进入 build context。

```text
.git
build
install
log
*.bag
*.db3
__pycache__
*.pyc
```

对于 ROS2 workspace 尤其重要：

- 不需要将旧 build/install/log 复制进镜像。
- 不需要将 Git 历史复制进镜像。
- 不要把大型 rosbag 无意间放进 build context。

<details>
<summary>展开核对答案</summary>

看安装层之前复制了什么；先复制依赖清单可减少源码变动带来的缓存失效。

</details>
