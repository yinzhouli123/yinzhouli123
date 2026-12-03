const topics = [
  ["数学与刚体运动", "同一点换个坐标系描述，位置和方向怎样变？"],
  ["运动学与静力学", "关节转动一点，末端会往哪里走？"],
  ["动力学", "给定姿态和加速度，关节需要多大的力矩？"],
  ["控制与柔顺", "末端碰到环境时，希望它怎样让步？"],
  ["仿真与模型", "两个模型的末端位姿一致，还需要分别验证哪些量？"],
  ["ROS 2 执行模型", "消息已经到达，callback 什么时候才会运行？"],
  ["ros2_control", "一次控制循环里，反馈和指令各经过哪些接口？"],
  ["实时系统", "怎样分开测量循环间隔与一轮执行耗时？"],
  ["通信与总线", "看见话题后，怎么确认预期的订阅端收到了消息？"],
  ["工程化与验证", "一次测试通过，具体覆盖了哪一种顺序？"],
  ["状态机与异步", "迟到的成功事件，还属于当前任务吗？"],
  ["具身学习", "相机、关节和动作以不同频率记录时，怎样对齐？"]
];
const $ = s => document.querySelector(s);
const total = values => values.reduce((sum, value) => sum + value, 0);
const pad = i => String(i + 1).padStart(2, "0");
const linksBetween = (i, j) => i === j ? 0 : atlas.edges[i][j] + atlas.edges[j][i];
const maxCount = Math.max(...atlas.counts);

$("#statDomains").textContent = topics.length;
$("#statNodes").textContent = total(atlas.counts);
$("#totals").textContent =
  `${topics.length} 个域收录了 ${total(atlas.counts)} 个知识点、${total(atlas.edges.flat())} 条关联。选一个域，看看它和哪些问题相连。`;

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
    row.querySelector(".fill").style.width = (100 * item.count / related[0].count) + "%";
    bars.append(row);
  }
}
renderDomain(6);

function renderTiming() {
  const oldFirst = document.querySelector("[name=order]:checked").value === "old";
  const steps = oldFirst
    ? [["A 的结果先到", "B 仍在启动，两道检查在这里分出不同结果。"], ["B 的结果后到", "核对编号的分支此时才进入录制。"]]
    : [["B 的结果先到", "编号与状态都符合，B 进入录制。"], ["A 的结果后到", "当前已在录制，单靠状态也会忽略旧结果。"]];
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
    ? "只查状态会拿 A 的成功把 B 提前切到录制中。再查任务编号，就会忽略 A，继续等 B。"
    : "两种检查得到相同结果。这一次的时序无法单独检验编号检查。";
  $("#sequence").replaceChildren(list, result);
}
document.querySelector("#timing fieldset").addEventListener("change", renderTiming);
renderTiming();
