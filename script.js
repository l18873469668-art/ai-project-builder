const form = document.querySelector("#project-form");
const ideaInput = document.querySelector("#idea");
const resultContent = document.querySelector("#result-content");
const emptyState = document.querySelector("#empty-state");
const copyButton = document.querySelector("#copy-result");

const defaultIdea = "帮助学生申请模型 token 的 AI 项目构建助手";

function normalizeIdea(value) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : defaultIdea;
}

function inferAudience(idea) {
  if (idea.includes("学生") || idea.includes("申请")) {
    return "需要把想法整理成可提交项目材料的学生和初学者";
  }
  if (idea.includes("企业") || idea.includes("团队")) {
    return "需要快速评估 AI 项目可行性的业务团队";
  }
  return "有 AI 项目想法但缺少产品拆解和技术表达能力的普通用户";
}

function buildPlan(idea) {
  const audience = inferAudience(idea);

  return {
    pain:
      `${audience}常常只有一句模糊想法，不知道如何提炼核心痛点、设计功能边界、说明模型价值，也很难写出适合平台审核的项目成果描述。`,
    value:
      `本项目把“${idea}”转化为结构化项目方案，让用户在一个页面内获得痛点、功能、技术路线、多 Agent 分工和申报文案。`,
    reasoning: [
      "理解输入想法，识别目标用户、使用场景和约束条件。",
      "抽取真实痛点，区分用户表面需求和必须解决的核心问题。",
      "拆解 MVP 范围，保留能在短时间内演示的关键功能。",
      "规划模型调用位置，明确哪些步骤需要长链推理或多轮生成。",
      "生成可复制的项目说明，并保留后续接入真实模型 API 的接口位置。"
    ],
    agents: [
      "需求分析 Agent：提炼用户、场景、任务和约束。",
      "产品设计 Agent：把痛点转成页面、功能和交互流程。",
      "技术架构 Agent：设计前端、模型调用、数据结构和异常处理。",
      "申报文案 Agent：输出适合 GitHub README 和平台申请表的描述。"
    ],
    output:
      `项目成果是一个可访问的 Web MVP。用户输入项目想法后，页面会生成完整项目草案，展示核心痛点、长链推理步骤、多 Agent 协作逻辑和具体申报文本。后续获得模型 token 后，可以把当前本地生成逻辑替换为真实模型 API 调用。`
  };
}

function escapeHtml(value) {
  const replacements = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  };

  return value.replace(/[&<>"']/g, (char) => replacements[char]);
}

function renderList(items) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function renderPlan(plan) {
  resultContent.innerHTML = `
    <section class="result-block">
      <h3>1. 核心痛点</h3>
      <p>${escapeHtml(plan.pain)}</p>
    </section>
    <section class="result-block">
      <h3>2. 解决方案</h3>
      <p>${escapeHtml(plan.value)}</p>
    </section>
    <section class="result-block">
      <h3>3. 长链推理流程</h3>
      ${renderList(plan.reasoning)}
    </section>
    <section class="result-block">
      <h3>4. 多 Agent 协作</h3>
      ${renderList(plan.agents)}
    </section>
    <section class="result-block">
      <h3>5. 具体成果</h3>
      <p>${escapeHtml(plan.output)}</p>
    </section>
  `;

  emptyState.classList.add("hidden");
  resultContent.classList.remove("hidden");
}

function toPlainText() {
  if (resultContent.classList.contains("hidden")) {
    return "";
  }
  return resultContent.innerText.trim();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const idea = normalizeIdea(ideaInput.value);
  renderPlan(buildPlan(idea));
});

copyButton.addEventListener("click", async () => {
  const text = toPlainText();
  if (!text) {
    copyButton.textContent = "暂无内容";
    setTimeout(() => {
      copyButton.textContent = "复制结果";
    }, 1200);
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    copyButton.textContent = "已复制";
  } catch {
    copyButton.textContent = "复制失败";
  }

  setTimeout(() => {
    copyButton.textContent = "复制结果";
  }, 1200);
});