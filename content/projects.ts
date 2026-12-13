import type { Project } from '../shared/types'

export const projects: Project[] = [
  {
    name: 'HyPlayer', repo: 'HyPlayer/HyPlayer',
    description: '开源的第三方网易云音乐播放器，支持歌词与桌面播放。',
    category: '音乐与桌面', language: 'C# / UWP', role: '主开发者',
    image: 'images/hyplayer.webp', imageWidths: [640, 960, 1600], imageAlt: 'HyPlayer 项目公开的播放器界面截图',
  },
  {
    name: 'BiliDuang', repo: 'kengwang/BiliDuang',
    description: '使用 C# 编写的 Bilibili 视频下载工具。',
    category: '实用工具', language: 'C# / .NET', role: '个人项目',
    image: 'images/biliduang.webp', imageWidths: [640, 960, 1100], imageAlt: 'BiliDuang 项目 README 中的真实软件界面',
  },
  {
    name: 'Depository', repo: 'kengwang/Depository',
    description: '.NET 的 IoC 与依赖注入容器。',
    category: '开发者工具', language: 'C# / .NET', role: '个人项目',
  },
  {
    name: 'ALRC', repo: 'kengwang/ALRC',
    description: '歌词格式与配套工具。',
    category: '音乐与桌面', language: 'C#', role: '个人项目',
  },
  {
    name: 'EarthQuakeWarning', repo: 'kengwang/EarthQuakeWarning',
    description: '基于 C# / WPF 的非官方地震预警实验项目。',
    category: '实用工具', language: 'C# / WPF', role: '个人项目',
  },
]

export const contributions: Project[] = [
  { name: 'GZ::CTF', repo: 'GZTimeWalker/GZCTF', description: '基于 ASP.NET Core 的开源 CTF 平台。', category: '安全', language: 'C#', role: '参与贡献' },
  { name: 'Lagrange.Core', repo: 'LagrangeDev/Lagrange.Core', description: '使用 C# 实现的 NTQQ 协议库。', category: '开源协作', language: 'C#', role: '参与贡献' },
]
