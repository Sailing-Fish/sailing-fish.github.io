---
title: "ROS2 自主导航踩坑（一）：TF 坐标树与代价地图膨胀"
description: "从零搭通移动机器人的 TF 坐标变换与 Nav2 Costmap，梳理 SE(2) 位姿链、时间戳对齐以及最容易踩坑的局部膨胀参数。"
date: 2026-12-10
category: "笔记"
tags: ["ROS2", "Robotics", "Nav2", "SLAM"]
series: "ROS2 自主导航实战"
seriesOrder: 1
---

在仿真里把小车跑起来往往很快，但只要把雷达、里程计和规划器真正串到一起，十有八九会先卡在 **TF 坐标树** 和 **Costmap 参数** 上。这篇笔记把我在调试过程中踩过的几个典型问题整理成可复查的清单。

> [!note] 这篇示例文章演示的功能
> 你可以在这篇正文里直接看到 **Obsidian 风格 Callout**、**KaTeX 数学公式**、**Mermaid 架构图**、**代码高亮与一键复制**，以及右侧的 **目录高亮** 和顶部 **系列连载导航**。正式上线前可以直接替换成你的真实笔记。

## 1. 坐标变换链：为什么 `map -> odom -> base_link` 不能省

Nav2 对坐标树有一个非常明确的职责拆分：

```mermaid
flowchart LR
  M["map (全局定位/SLAM)"] -->|"低频跳变修正"| O["odom (里程计)"]
  O -->|"高频连续漂移"| B["base_link (车体中心)"]
  B -->|"静态标定"| L["laser_frame (激光雷达)"]
  B -->|"静态标定"| I["imu_link (IMU)"]
```

之所以不让 SLAM 直接发布 `map -> base_link`，是因为局部控制器需要**高频且平滑连续**的位姿估计（由 `odom -> base_link` 提供），而全局定位的回环修正允许离散跳变（吸收在 `map -> odom` 里）。

二维平面上，任意传感器点 $p_L \in \mathbb{R}^2$ 变换到全局地图坐标系下的点 $p_M$ 可以写成刚体变换的复合：

$$
T_M^L = T_M^O \cdot T_O^B \cdot T_B^L, \quad
T = \begin{bmatrix} \cos\theta & -\sin\theta & t_x \\ \sin\theta & \cos\theta & t_y \\ 0 & 0 & 1 \end{bmatrix} \in SE(2)
$$

## 2. 占据栅格的对数几率更新

在 Costmap / 占据栅格建图中，直接连乘条件概率容易下溢，工程上通常转成 **Log-Odds** 形式累加：

$$
l_t(m_i) = l_{t-1}(m_i) + \log \frac{p(m_i \mid z_t, x_t)}{1 - p(m_i \mid z_t, x_t)} - l_0
$$

> [!warning] 仿真与实机最容易忽略的时间戳问题
> 在 Gazebo / Isaac Sim 中如果忘记给所有节点统一打开 `use_sim_time: true`，`tf2` 会在查询历史变换时频繁抛出 `Extrapolation into the future`，表面现象往往是小车原地不动或者规划器无输出。

## 3. Costmap 膨胀层的最小可用配置

狭窄走廊里小车“贴墙不敢走”或“擦碰转角”，核心通常是 `inflation_radius` 与 `cost_scaling_factor` 没配平：

```yaml
local_costmap:
  local_costmap:
    ros__parameters:
      use_sim_time: true
      rolling_window: true
      width: 4
      height: 4
      resolution: 0.05
      robot_radius: 0.22
      plugins: ["voxel_layer", "inflation_layer"]
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        inflation_radius: 0.45
        cost_scaling_factor: 3.5
```

调试经验是：**先把 `inflation_radius` 设在车体半径的 1.8 ~ 2.2 倍**，确认车体能在狭窄通道里找到可行解后，再微调 `cost_scaling_factor` 控制小车“远离障碍物的倾向强度”。

下一篇会继续复盘局部规划器（DWB / MPPI）在动态避障中的振荡问题。
