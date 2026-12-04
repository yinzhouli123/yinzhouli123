![机器人工程学习手记](docs/field-notes.png)

# 机器人工程学习手记

**[进入在线手记](https://yinzhouli123.github.io/yinzhouli123/)** · [浏览 14 本工程手册](docs/handbooks/README.md)

<a name="tool-frame"></a>

## 机器人系统与控制闭环

对照机械臂末端位姿时，先在同一组关节角下比较腕部，再核对腕部到工具点的固定变换。

- [ROS 2 Executor：回调从就绪到执行](docs/articles/callback-ready.md)
- [反馈快照的一致性、新鲜度与采样同步](docs/articles/feedback-age.md)
- [控制器切换：接口归属、命令缓冲与硬件反馈](docs/articles/command-handoff.md)
- [控制循环计时：周期、耗时与启动延迟](docs/articles/cycle-time.md)
- [异步状态机：事件提交、任务编号与取消](docs/handbooks/async.md)
- [UMI 示范数据：观测对齐、动作标签与位姿锚点](docs/articles/umi.md)
- [跨仓 AI 开发：接口核查、验证与交接](docs/articles/cross-repo-ai.md)

## 离线阅读

下载仓库并打开 `docs/index.html`，即可阅读文章、检索手册并使用时序练习。

## 维护专题文章

公开站点由本仓库的 `docs/` 发布。UMI 专题以 `docs/articles/umi.md` 为正文源，插图位于同目录的 `figures/`。使用安装了 Mistune 3 的 Python，在仓库根目录执行 `python scripts/render_umi.py`，可更新 HTML 中的正文、插图、目录和摘要。提交 Markdown、生成的 HTML 及插图后，由 GitHub Pages 部署。
