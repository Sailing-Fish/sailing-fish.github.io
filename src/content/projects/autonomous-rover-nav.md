---
title: "Autonomous Rover Nav Stack"
tagline: "基于 ROS2 与 Nav2 的差速机器人自主导航与仿真验证框架。"
description: "围绕室内未知环境建图、AMCL 定位与局部避障，搭建可一键复现的仿真与实机一致化导航工作流，并沉淀参数调优与诊断脚本。"
date: 2026-12-08
period: "2026.09 — Now"
status: "active"
featured: true
order: 1
stack: ["ROS2", "C++", "Python", "Nav2", "Gazebo"]
github: "https://github.com/Sailing-Fish"
---

## 项目背景

在入门机器人导航系统时，最大的摩擦往往不在单个算法本身，而在于**建图、定位、规划、控制四个模块之间的坐标约定与参数耦合**。这个项目是我从零搭建的一套最小可行导航栈，用来做个人算法替换实验和课程/实验室复现。

## 系统架构

```mermaid
flowchart TB
  Sim["Gazebo / 实机底盘"] -->|"LaserScan + Odom"| SLAM["SLAM Toolbox / AMCL"]
  SLAM -->|"map -> odom"| Nav["Nav2 Behavior Tree"]
  Nav --> Global["Global Planner (Smac / NavFn)"]
  Nav --> Local["Local Controller (DWB / MPPI)"]
  Local -->|"cmd_vel"| Sim
```

## 关键实现与收获

1. **统一的 Launch 与参数分层**：将仿真时间、机器人几何尺寸和代价地图参数拆分成独立 YAML，避免同一份配置在仿真和实机间互相覆盖。
2. **可观测性工具**：编写了 TF 延迟监控与速度追踪脚本，能快速定位拐角振荡和定位漂移。
3. **复盘沉淀**：整个调试过程已整理进系列文章 [ROS2 自主导航踩坑（一）](/writing/ros2-nav-part1-tf-and-costmap) 与 [ROS2 自主导航踩坑（二）](/writing/ros2-nav-part2-local-planner-tuning)。

## 下一步计划

* 接入深度相机点云，补齐 3D 矮障碍物检测（Voxel Layer）
* 引入轻量局部强化学习避障策略，与经典 MPPI 在动态障碍场景做基准对比
