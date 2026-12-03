# CPU 架构与容器平台

[手册目录](README.md) · [离线 HTML 文件](cpu-architecture.html)

W15 · 据架构专题重建，原附件不可访问

<details>
<summary>章节导航</summary>

- [架构名称对照](#section-1)
- [宿主、镜像与二进制](#section-2)
- [检查命令](#section-3)
- [多架构镜像与模拟执行](#section-4)
- [交叉编译的角色](#section-5)

</details>

<a name="section-1"></a>

## 架构名称对照

<table>
<thead>
<tr>
<th>软件包或平台</th>
<th>常见系统标识</th>
<th>含义</th>
</tr>
</thead>
<tbody>
<tr>
<td>amd64</td>
<td>x86_64</td>
<td>64 位 x86</td>
</tr>
<tr>
<td>arm64</td>
<td>aarch64</td>
<td>64 位 ARM</td>
</tr>
</tbody>
</table>

<a name="section-2"></a>

## 宿主、镜像与二进制

<p>宿主架构决定本机原生执行能力，镜像声明所面向的平台，镜像内的程序还须满足目标指令集与 ABI。多架构镜像可为不同平台提供不同构建。工具链运行所在的 host 与生成程序运行的 target 可以不同。</p>

<a name="section-3"></a>

## 检查命令

```bash
uname -m
docker image inspect --format '{{.Os}}/{{.Architecture}}' IMAGE
file PATH_TO_BINARY
```

<p>若三者不同，先确认是原生执行、交叉编译还是模拟执行，再解释构建通过与目标机运行之间的差异。</p>

<a name="section-4"></a>

## 多架构镜像与模拟执行

<p>同一标签可关联多个平台的 manifest。拉取镜像时，客户端按平台选择具体镜像；若标签只包含 amd64 版本，在 arm64 宿主上强制选择该版本还需要可用的模拟执行支持。平台选择本身不会将已有二进制重新编译成另一种架构。</p>

<a name="section-5"></a>

## 交叉编译的角色

<table>
<thead>
<tr>
<th>角色</th>
<th>x86 工作站生成 ARM64 程序的例子</th>
</tr>
</thead>
<tbody>
<tr>
<td>构建环境</td>
<td>x86_64 Linux</td>
</tr>
<tr>
<td>编译器</td>
<td>面向 AArch64 的交叉工具链</td>
</tr>
<tr>
<td>目标依赖</td>
<td>ARM64 sysroot、头文件与链接库</td>
</tr>
<tr>
<td>产物验收</td>
<td>检查 ELF 架构、动态加载器与依赖后，在目标环境验证</td>
</tr>
</tbody>
</table>

<p>在 Runner 上测试通过，只证明该次测试所在的执行环境。验收目标平台时，还需记录选择的镜像平台、目标程序架构及目标端运行结果。</p>
