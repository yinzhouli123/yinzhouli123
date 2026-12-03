# Docker 构建缓存的依赖顺序

在同一构建阶段，某层输入发生变化会影响该层及其依赖的后续步骤。将依赖清单与频繁变化的源码分开复制，可在仅修改源码时复用依赖安装层。

## 例题解析

若先 COPY 整个源码目录再安装依赖，源文件修改可能使后续安装层重建。先复制依赖清单、安装依赖，再复制业务代码，可将两种输入变化分开。

## 配套示例

```dockerfile
FROM python:3.12

WORKDIR /app

COPY requirements.txt .

RUN pip install -r requirements.txt

COPY . .
```

## 自测

只改业务源码，依赖安装步骤还会重跑吗？

<details>
<summary>参考答案</summary>

看安装层之前复制了什么；先复制依赖清单可减少源码变动带来的缓存失效。

</details>
