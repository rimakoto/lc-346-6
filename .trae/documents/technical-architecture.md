## 1. 架构设计

```mermaid
graph TD
    "用户浏览器" --> "React前端层"
    "React前端层" --> "Three.js 3D渲染层"
    "React前端层" --> "音效控制层"
    "Three.js 3D渲染层" --> "场景管理模块"
    "Three.js 3D渲染层" --> "粒子系统模块"
    "Three.js 3D渲染层" --> "光照系统模块"
    "Three.js 3D渲染层" --> "后处理效果模块"
    "音效控制层" --> "Web Audio API"
    "React前端层" --> "状态管理层 (Zustand)
```

## 2. 技术说明

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite
- **样式方案**: Tailwind CSS@3
- **3D渲染**: Three.js + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- **状态管理**: Zustand
- **音效处理**: Web Audio API (原生API，生成合成音效无需外部音频文件

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 3D篝火营地主页面 |

## 4. 核心模块设计

### 4.1 3D场景模块

| 组件 | 功能 |
|------|------|
| CampfireScene | 主场景容器，管理整体3D场景 |
| Ground | 草地地面 |
| Campfire | 篝火（石头圈+木柴 |
| FlameParticles | 火焰粒子系统 |
| SparkParticles | 火星粒子系统 |
| Tent | 帐篷模型 |
| FireLight | 动态点光源 |
| Sky | 星空/夜空背景 |

### 4.2 UI模块

| 组件 | 功能 |
|------|------|
| FireIntensityBar | 火焰强度指示条 |
| SoundToggle | 音效开关按钮 |
| HintText | 操作提示文字 |

### 4.3 状态管理

```typescript
interface CampfireState {
  fireIntensity: number // 0-100
  isSoundOn: boolean
  addWood: () => void
  decreaseFire: (delta: number) => void
  toggleSound: () => void
}
```

### 4.4 音效系统

使用 Web Audio API 合成以下音效：
- 虫鸣：高频振荡器 + 滤波器模拟
- 火噼啪声：白噪声 + 随机爆发包络
- 无需外部音频文件，确保可访问性

## 5. 性能优化

- 粒子数量限制：火焰粒子≤150，火星粒子≤50
- 使用 InstancedMesh 优化粒子渲染
- 合理的帧率控制
- 移动端降级策略
