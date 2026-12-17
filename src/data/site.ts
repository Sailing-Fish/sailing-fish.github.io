export interface SmallExperiment {
  title: string;
  year: string;
  summary: string;
  stack: string[];
  url?: string;
  status: 'active' | 'completed' | 'archived';
}

export const SITE = {
  brand: 'Sailing.',
  name: 'Sailing',
  title: 'Sailing — Robotics & AI',
  description:
    'Sailing 的个人主页与技术博客。SZTU CS Student，关注 Robotics & AI，记录学习过程、项目复盘与阶段思考。',
  role: 'SZTU · CS Student · Robotics & AI',
  tagline: '持续学习与构建中。记录机器人、AI 工程实践、复盘与阶段性思考。',
  url: 'https://sailing-fish.github.io',
  links: {
    github: 'https://github.com/Sailing-Fish',
    x: 'https://x.com/sailing_fcy',
    email: 'mailto:sailingfish123@gmail.com',
  },
  nav: [
    { label: 'Writing', href: '/writing' },
    { label: 'Projects', href: '/projects' },
    { label: 'Now', href: '/now' },
    { label: 'About', href: '/about' },
  ],
  /**
   * 后台静默访问统计（任选其一填上即可生效，不填则不加载任何第三方脚本）
   * - Umami Cloud: https://cloud.umami.is
   * - GoatCounter: https://www.goatcounter.com
   */
  analytics: {
    umamiWebsiteId: '',
    umamiScriptUrl: 'https://cloud.umami.is/script.js',
    goatcounterCode: '',
  },
} as const;

export const NOW_DATA = {
  updated: '2026.12',
  summary: '正在系统推进 Robotics 运动规划、ROS2 工程实践与深度学习底层原理。',
  learning: [
    {
      title: '机器人状态估计与运动规划',
      detail: '系统推进《Probabilistic Robotics》与经典路径规划算法（A*、RRT*、轨迹优化），边推公式边写最小原型验证直觉。',
    },
    {
      title: '深度学习与 Embodied AI',
      detail: '跟进 VLA 与强化学习在仿真环境（Isaac / MuJoCo）中的实践，关注 sim-to-real 的实际瓶颈。',
    },
    {
      title: 'C++ 与系统底层',
      detail: '补强现代 C++ 内存模型、并发与 ROS2 节点通信性能调优。',
    },
  ],
  building: [
    {
      title: 'Sailing 个人博客与作品集',
      detail: '用 Astro + Tailwind 从零构建，持续沉淀学习笔记，后续会把跑通的仿真和算法实验做成交互组件嵌进文章里。',
    },
    {
      title: '自主导航仿真与实机实验',
      detail: '对齐传感器标定与局部避障参数，整理成「ROS2 自主导航实战」连载复盘。',
    },
  ],
  reading: [
    '《Modern Robotics: Mechanics, Planning, and Control》— Kevin M. Lynch',
    '把“学完一个知识点”变成“能复现、能讲清、能指出边界条件”，少做机械收藏，多做输出复盘。',
  ],
} as const;

export const SMALL_EXPERIMENTS: SmallExperiment[] = [
  {
    title: 'Boids Flow Field Sandbox',
    year: '2026',
    summary: '本站首屏使用的轻量群智鱼群模拟，结合基础 Reynolds 规则与柔和流场扰动。',
    stack: ['Canvas 2D', 'TypeScript', 'Swarm'],
    url: '/',
    status: 'active',
  },
  {
    title: '2D A* / RRT* Path Planning Visualizer',
    year: '2026',
    summary: '对比网格搜索与采样规划在狭窄通道下的节点扩展效率与路径平滑度。',
    stack: ['Python', 'Motion Planning'],
    url: 'https://github.com/Sailing-Fish',
    status: 'completed',
  },
  {
    title: 'ROS2 Lidar Odometry Notes & Bag Scripts',
    year: '2026',
    summary: '学习 ROS2 期间整理的 bag 回放、TF 坐标变换校验与点云降采样脚本集。',
    stack: ['ROS2', 'C++', 'PCL'],
    url: 'https://github.com/Sailing-Fish',
    status: 'active',
  },
  {
    title: 'Tinygrad-style Autograd in 180 Lines',
    year: '2025',
    summary: '从零手写标量/张量反向传播与简单 MLP，用于彻底搞懂计算图与梯度流。',
    stack: ['Python', 'NumPy', 'Deep Learning'],
    url: 'https://github.com/Sailing-Fish',
    status: 'completed',
  },
];
