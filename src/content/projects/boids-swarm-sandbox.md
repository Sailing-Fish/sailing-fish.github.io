---
title: "Boids Flow Field — Swarm Sandbox"
tagline: "结合 Reynolds 群智规则与连续流场的轻量 Canvas 2D 实时模拟（本站首屏交互核心）。"
description: "用极克制的视觉语言实现多智能体局部协同：每个个体仅依赖邻域信息完成分离、对齐与聚合，同时叠加柔和流场与鼠标尾流扰动。"
date: 2026-12-16
period: "2026.12"
status: "completed"
featured: true
order: 2
stack: ["TypeScript", "Canvas 2D", "Swarm Intelligence", "Astro"]
github: "https://github.com/Sailing-Fish"
demo: "https://sailing-fish.github.io"
---

## 设计动机

在规划个人主页的视觉记忆点时，我不想堆砌花哨的模板特效，而是希望放一个**同时呼应站点主题与研究兴趣（Robotics / 多智能体协同）**的小实验。

Craig Reynolds 在 1986 年提出的 Boids 模型非常贴切：没有任何中心指挥官，仅靠三条极简的局部规则，群体就会涌现出像鱼群或无人机编队一样的协调运动。

## 核心动力学模型

对于第 $i$ 个智能体，其在感知半径 $R$ 内的邻域集合记为 $\mathcal{N}_i$，下一时刻的加速度由四项局部力叠加：

$$
\mathbf{a}_i = w_{\text{sep}} \sum_{j \in \mathcal{N}_i^{\text{close}}} \frac{\mathbf{x}_i - \mathbf{x}_j}{\|\mathbf{x}_i - \mathbf{x}_j\|^2} + w_{\text{ali}} \left(\bar{\mathbf{v}}_{\mathcal{N}_i} - \mathbf{v}_i\right) + w_{\text{coh}} \left(\bar{\mathbf{x}}_{\mathcal{N}_i} - \mathbf{x}_i\right) + \mathbf{f}_{\text{flow}}(\mathbf{x}_i, t)
$$

其中 $\mathbf{f}_{\text{flow}}$ 是一个随时间缓慢演化的三角流场，让鱼群在无外部扰动时呈现出类似洋流的自然滑行节奏。

## 工程与体验细节

* **阅读友好优先**：控制透明度与线段粗细，配合文字区的径向柔和遮罩，确保首屏大标题始终拥有高对比度。
* **主题无缝跟随**：画布直接读取 CSS 变量 `--boids-primary` 与 `--boids-secondary`，切换昼夜主题时无需重建实例即可即时换色。
* **性能与无障碍**：移动端自动降低个体数量，页面切到后台时自动停止 `requestAnimationFrame`，并尊重系统的 `prefers-reduced-motion` 设置。
