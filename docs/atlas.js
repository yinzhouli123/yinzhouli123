const topics = [
  ["数学与刚体运动", "坐标系变换下，刚体位姿与伴随矩阵如何映射？"],
  ["运动学与静力学", "关节增量与末端位姿、速度、奇异值如何对应？"],
  ["动力学", "给定广义坐标、速度与加速度，如何求解关节力矩？"],
  ["控制与柔顺", "末端与环境接触时，如何约束交互力与柔顺响应？"],
  ["仿真与模型", "URDF 与 MJCF 几何对齐后，动力学参数如何对拍？"],
  ["ROS 2 执行模型", "消息就绪后，Executor 与回调组如何决定调度时机？"],
  ["ros2_control", "控制周期内，反馈、命令与资源占用如何交接？"],
  ["实时系统", "如何分离执行耗时、实际周期与启动延迟？"],
  ["通信与总线", "端点发现之后，如何核验 QoS 匹配与数据到达？"],
  ["工程化与验证", "构建产物、容器环境与测试覆盖如何形成闭环？"],
  ["状态机与异步", "并发与迟到事件下，如何保证状态转移唯一合法？"],
  ["具身学习", "多源异频观测与动作参考系如何时间对齐？"]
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
