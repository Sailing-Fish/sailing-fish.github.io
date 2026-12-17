---
title: "ROS2 自主导航踩坑（二）：局部规划器振荡复盘与参数收敛"
description: "记录在狭窄拐角与动态障碍物场景下，如何定位 DWB 控制器原地画圈与速度抖动问题，并对比切换 MPPI 后的实际表现。"
date: 2026-12-14
category: "复盘"
tags: ["ROS2", "Robotics", "Motion Planning"]
series: "ROS2 自主导航实战"
seriesOrder: 2
---

接上一篇，坐标树和代价地图跑通之后，机器人终于能动起来了——但很快遇到了另一个更折磨人的现象：**小车在拐角处反复前后微调，或者在靠近目标点时原地左右摇摆**。

## 1. 现象定位：先看轨迹打分，不要盲调参数

最开始我直接去改最大线速度和角速度，结果越调越乱。后来把规划器的候选轨迹和各 Critic 分项全部打到 RViz 里，才发现问题出在两个权重互相打架：

| 现象 | 表面原因 | 实际根因 |
| --- | --- | --- |
| 拐角原地反复掉头 | `PathAlign` 权重过高 | 全局路径贴近膨胀区边缘，局部障碍物代价把最优轨迹推开 |
| 终点附近画小圈 | 容差过小 + 角速度过冲 | `xy_goal_tolerance` 设成 `0.05m`，差速车低速转向死区导致超调 |
| 直线段速度一顿一顿 | 控制频率与加速度不匹配 | `controller_frequency` 偏低且 `acc_lim_x` 过保守 |

> [!tip] 复盘结论
> 调控制与规划参数时，**一定要先建立可观测性**（录一个固定的 rosbag 场景 + 打印分项代价），再做单变量对照实验，否则每次改参数都像在抽盲盒。

## 2. 最小控制回路检查

排查低速死区时写了一段极简的速度指令记录脚本，确认下发 `cmd_vel` 与编码器反馈之间存在约 `90ms` 延迟：

```python
import rclpy
from geometry_msgs.msg import Twist
from rclpy.node import Node


class CmdVelProbe(Node):
    def __init__(self) -> None:
        super().__init__("cmd_vel_probe")
        self.sub = self.create_subscription(Twist, "/cmd_vel", self.on_cmd, 10)

    def on_cmd(self, msg: Twist) -> None:
        self.get_logger().info(
            f"v={msg.linear.x:+.3f} m/s | w={msg.angular.z:+.3f} rad/s"
        )
```

把底盘控制延迟补偿进前瞻时间（`sim_time`）后，拐角处的振荡立刻收敛了一大半。

## 3. 接下来想验证的方向

目前这一套经典几何规划在静态室内已经比较稳定，但面对突然穿行的动态行人仍然偏保守。下一步计划在仿真环境里对比 **MPPI（Model Predictive Path Integral）** 的采样轨迹平滑度，同时测一下在边缘板卡上的 CPU 占用。
