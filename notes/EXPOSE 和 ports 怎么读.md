# EXPOSE 和 ports 怎么读

看到 8080:80，从宿主机访问哪个端口？

## 课堂讲解

### ports 与 EXPOSE

Dockerfile：

```dockerfile
EXPOSE 80
```

只是声明容器预期使用的端口。

Compose：

```yaml
ports:
  - "8080:80"
```

才是真正的宿主机端口映射：

```text
Host:8080
    |
    v
Container:80
```

<details>
<summary>展开核对答案</summary>

8080 是宿主端口，80 是容器端口。镜像里的 EXPOSE 只提供预期端口信息。

</details>
