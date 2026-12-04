const topics = [
  ["数学与刚体运动", "位姿变换与伴随矩阵在不同坐标系间的表达。"],
  ["运动学与静力学", "关节增量、末端位姿与雅可比矩阵的关系。"],
  ["动力学", "广义坐标、速度、加速度与关节力矩的关系。"],
  ["控制与柔顺", "末端接触时的力位约束与柔顺响应。"],
  ["仿真与模型", "URDF 与 MJCF 模型的几何和动力学参数对照。"],
  ["ROS 2 执行模型", "从端点就绪到回调执行的线程与回调组约束。"],
  ["ros2_control", "控制周期内的反馈读取、命令提交与接口归属。"],
  ["实时系统", "执行耗时、实测周期和启动延迟的采样边界。"],
  ["通信与总线", "端点发现、QoS 匹配与样本到达的分层观测。"],
  ["工程化与验证", "构建产物、容器环境与目标平台验证。"],
  ["状态机与异步", "并发事件、任务编号与迟到结果的处理条件。"],
  ["具身学习", "多源异频观测的时序对齐与动作参考系。"]
];
const readings = [
  [
    "观测位姿与动作参考系",
    "articles/umi.html#section-3"
  ],
  [
    "腕部与工具坐标系",
    "#tool-frame"
  ],
  null,
  [
    "控制模式与位置保持",
    "articles/command-handoff.html#p2"
  ],
  null,
  [
    "回调就绪与执行",
    "articles/callback-ready.html"
  ],
  [
    "控制栈的状态与交接",
    "handbooks/integrated-control-stack-cheatsheet.html#states"
  ],
  [
    "实际周期与执行耗时",
    "articles/cycle-time.html#p1"
  ],
  [
    "发现成功后的端点诊断",
    "handbooks/middleware.html#section-6"
  ],
  [
    "Runner、镜像与目标架构",
    "handbooks/gitlab-ci.html#section-5"
  ],
  [
    "任务编号与取消竞态",
    "handbooks/async.html#deadline"
  ],
  [
    "UMI 观测对齐与动作编码",
    "articles/umi.html"
  ]
];
const $ = s => document.querySelector(s);
const total = values => values.reduce((sum, value) => sum + value, 0);
const pad = i => String(i + 1).padStart(2, "0");
const linksBetween = (i, j) => i === j ? 0 : atlas.edges[i][j] + atlas.edges[j][i];
const maxCount = Math.max(...atlas.counts);

$("#statDomains").textContent = topics.length;
$("#statNodes").textContent = total(atlas.counts);
$("#totals").textContent =
  `${topics.length} 个知识域 · ${total(atlas.counts)} 个节点 · ${total(atlas.edges.flat())} 条关联。选定单域查看跨域依赖。`;

const tiles = topics.map(([name], i) => {
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "tile";
  tile.innerHTML = '<span class="idx"></span><span class="name"></span><span class="meter"><i></i><span></span></span>';
  tile.querySelector(".idx").textContent = pad(i);
  tile.querySelector(".name").textContent = name;
  tile.querySelector(".meter span").textContent = atlas.counts[i];
  tile.querySelector(".meter i").style.setProperty("--w", (100 * atlas.counts[i] / maxCount) + "%");
  tile.setAttribute("aria-label", `${name}，${atlas.counts[i]} 个知识点`);
  tile.addEventListener("click", () => renderDomain(i));
  $("#tiles").append(tile);
  return tile;
});

function renderDomain(i) {
  const related = topics.map(([name], j) => ({ name, j, count: linksBetween(i, j) }))
    .filter(item => item.count).sort((a, b) => b.count - a.count);
  tiles.forEach((tile, j) => {
    tile.setAttribute("aria-pressed", String(i === j));
    tile.classList.toggle("linked", i !== j && linksBetween(i, j) > 0);
  });
  $("#detailIdx").textContent = `Domain ${pad(i)} / ${pad(topics.length - 1)}`;
  $("#detailName").textContent = topics[i][0];
  $("#description").textContent = topics[i][1];
  const reading = $("#domain-reading");
  reading.replaceChildren();
  if (readings[i]) {
    const [title, href] = readings[i];
    const link = document.createElement("a");
    link.textContent = title;
    link.href = href;
    reading.append(link);
  } else {
    reading.textContent = "本站尚无该域的独立专题。";
  }
  $("#factNodes").textContent = atlas.counts[i];
  $("#factWithin").textContent = atlas.edges[i][i];
  $("#factCross").textContent = total(related.map(x => x.count));
  const bars = $("#bars");
  bars.replaceChildren();
  if (!related.length) {
    const none = document.createElement("p");
    none.className = "none";
    none.textContent = "暂未收录跨域关联，目前只有域内关联。";
    bars.append(none);
  }
  for (const item of related) {
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = '<span></span><div class="track"><div class="fill"></div></div><strong></strong>';
    row.firstChild.textContent = item.name;
    row.lastChild.textContent = item.count;
    row.querySelector(".fill").style.transform = `scaleX(${item.count / related[0].count})`;
    bars.append(row);
  }
}
renderDomain(6);

function renderTiming() {
  const oldFirst = document.querySelector("[name=order]:checked").value === "old";
  const steps = oldFirst
    ? [["A 先到达", "B 仍在「启动中」；是否校验任务编号在此分叉。"], ["B 后到达", "带编号守卫的分支至此才切入「录制中」。"]]
    : [["B 先到达", "状态与编号同时匹配，正常进入「录制中」。"], ["A 后到达", "状态已变，单靠状态守卫亦会丢弃旧事件。"]];
  const list = document.createElement("ol");
  list.className = "steps";
  for (const [title, detail] of steps) {
    const step = document.createElement("li");
    const heading = document.createElement("b");
    heading.textContent = title;
    const text = document.createElement("span");
    text.textContent = detail;
    step.append(heading, text);
    list.append(step);
  }
  const result = document.createElement("p");
  result.textContent = oldFirst
    ? "仅查状态会被 A 的旧事件误推进；叠加任务编号校验则拦截 A，等待 B。"
    : "两分支结果一致，此顺序无法独立验证编号守卫。";
  $("#sequence").replaceChildren(list, result);
}
document.querySelector("#timing fieldset").addEventListener("change", renderTiming);
renderTiming();
