# 🎨 3D 模型资产、骨骼槽位与动画全字典 (3D_ASSET_MANIFEST.md)

> **给接手 Agent 的前端维护手册**：每当用户在阶段一（Week 1~5）完成当周 Kotlin 设计模式重构后，你需要自动升级 `dungeon-3d-showcase/` 的 3D 表现。修改 Three.js 代码前请查阅本字典，切勿凭空猜测节点名或骨骼动作名！

---

## 一、 空间坐标系与网格基准 (`TILE = 2.0`)

* KayKit 地砖（`floor_tile.glb`）原始包围盒为 `X: [-1.0, +1.0], Z: [-1.0, +1.0]`，因此**单格世界尺寸严格为 `2.0 × 2.0` 单位**。
* 对于 `N × N` 棋盘（默认 `8 × 8`），网格坐标 `(gx, gz)` 转 Three.js 世界坐标公式：
  ```js
  const TILE = 2.0;
  const gridToWorld = (g, gridSize = 8) => (g - (gridSize - 1) / 2) * TILE;
  ```
* **微缩沙盘剖面视角原则（Cutaway Diorama）**：
  * 北侧（`-Z` 远端）与西侧（`-X` 远端）立起完整的哥特式高墙（`wall_arched.glb` 宽 `4.0` = 跨 2 格，高 `4.0`）并挂载火把（`torch_lit.glb`）；
  * 南侧（`+Z` 近端）与东侧（`+X` 近端）只放低矮石栏（高 `0.34`），棋盘内部障碍物统一使用石柱（`pillar.glb` 缩放 `0.68, 0.52, 0.68`），**绝对不要在近景或内部放 `4.0` 高墙遮挡玩家镜头**！

---

## 二、 本地已就绪的 `.glb` 资产清单（位于 `dungeon-3d-showcase/assets/`）

所有 `.glb` 文件**均已内嵌贴图 Buffer（自包含，无需外部 `.png` 即可由 `GLTFLoader` 直接加载）**。

### 1. 英雄角色：`Knight.glb`（圣殿骑士）
* **关键事实（极重要！）**：`Knight.glb` 场景树内**同时打包了多套武器与盾牌网格**，加载后必须先将以下 7 个子节点全部设为 `visible = false`，再按当前装备流派单独开启对应节点，否则骑士手上会重叠握着 3 把剑和 4 面盾！
  * 右手武器子节点：`'1H_Sword'`（单手剑）、`'2H_Sword'`（双手破甲大剑）
  * 左手副手/盾牌子节点：`'1H_Sword_Offhand'`（双持副手剑）、`'Badge_Shield'`（纹章骑士盾）、`'Rectangle_Shield'`（重装方盾）、`'Round_Shield'`（圆盾）、`'Spike_Shield'`（尖刺盾）
  * 骨骼挂点（如需额外挂载新远程武器如法杖/十字弩）：`'handslot.r'`、`'handslot.l'`
* **UnrealBloom 附魔发光控制**：
  * 遍历 `'1H_Sword'`、`'2H_Sword'`、`'1H_Sword_Offhand'` 下的 `Mesh`，对其执行 `mesh.material = mesh.material.clone()`（**必须 clone**，否则共享材质会导致骑士全身盔甲一起发光！），随后修改 `material.emissive` 与 `emissiveIntensity`（配合 `UnrealBloomPass` `threshold = 0.86`，强度设为 `2.2 ~ 2.8` 即可产生纯净的剑刃辉光）。

### 2. 怪物与生态领主（均含 95 个骨骼动画！）
| 文件名 | 适用定位 | 关键子节点与骨骼挂点 | 发光强化技巧 |
| :--- | :--- | :--- | :--- |
| `Skeleton_Minion.glb` | 幽暗地牢 / 通用巡逻小怪 | 眼部网格 `'Skeleton_Minion_Eyes'`；右手槽 `'handslot.r'` | Clone 眼部材质设 `emissiveIntensity = 2.4` |
| `Skeleton_Mage.glb` | 极寒冰窟领主（霜语巫妖） | 眼部网格 `'Skeleton_Mage_Eyes'`；巫师帽 `'Skeleton_Mage_Hat'`；右手槽 `'handslot.r'` | 在 `'handslot.r'` 下 `add()` 程序化冰晶法杖 Group |
| `Skeleton_Warrior.glb` | 熔岩地狱领主（熔核战狂） | 眼部网格 `'Skeleton_Warrior_Eyes'`；头盔/披风；右手槽 `'handslot.r'` | 在 `'handslot.r'` 下 `add()` 程序化熔岩巨剑 Group |

### 3. 地牢建筑与交互道具
| 文件名 | 原始尺寸 / 关键子节点 | 用途说明 |
| :--- | :--- | :--- |
| `floor_tile.glb` | `2.0 × 0.15 × 2.0` | 标准石砖地面（四周边界与石柱下方统一用它） |
| `floor_decorated.glb` | `2.0 × 0.4 × 2.0`（带蜡烛碎石细节） | 仅用于空旷可行走室内格点缀，勿放在墙体/宝箱正下方以免穿模 |
| `floor_grate.glb` | `2.0 × 0.15 × 2.0`（镂空铁栅栏） | 机关陷阱格！下方 `y = -0.04` 垫一块高发光平面即可透出冰霜/岩浆辉光 |
| `wall_arched.glb` / `wall_window.glb` | `4.0 × 4.0 × 1.0` | 远端北墙与西墙（每块跨 2 格） |
| `pillar.glb` | `2.2 × 4.0 × 1.7` | 拐角塔柱，或缩放 `(0.68, 0.52, 0.68)` 作为棋盘内阻挡掩体 |
| `torch_lit.glb` | `0.55 × 1.1 × 0.55` | 墙面火把底座，上方 `y + 0.58` 叠放发光火焰体与动态 `PointLight` |
| `chest_gold.glb` | 含独立盒盖节点 **`'chest_gold_lid'`**！ | 开箱动画：用 GSAP 旋转 `chestLidNode.rotation.x` 至 `-1.75` 弧度即可开盖！ |
| `coins.glb` | `1.4 × 1.15 × 1.6` | 缩放 `0.55` 置于宝箱内部，开箱时设为 `visible = true` |
| `potion_green.glb` | 高 `0.88` | 圣泉恢复药剂 / 背包战利品 3D 展示模型 |
| `banner_yellow.glb` | `2.2 × 3.2 × 0.37`（黄色纹章战旗） | 缩放 `0.62` 挂载于黄金旗杆，作为击杀领主后从天而降的通关胜利战旗 |

---

## 三、 已验证可用的骨骼动画片段速查表 (`AnimationClip.name`)

`Knight.glb` 与三款 `Skeleton_*.glb` 共享 KayKit 标准骨骼动画命名体系，在 `ActorRig.fadeTo(clipName, duration, loop)` 中可安全调用以下动作：

* **待机类 (`loop = true`)**：`'Idle'`（通用/单手剑盾）、`'2H_Melee_Idle'`（双手巨剑/巨斧）、`'Idle_Combat'`（怪物战斗戒备）、`'Unarmed_Idle'`
* **移动类 (`loop = true`)**：`'Running_A'`（骑士冲刺走格）、`'Walking_A'`（沉稳迈步）、`'Walking_D_Skeletons'`（骷髅特色摇晃行军）
* **近战挥砍类 (`loop = false`)**：
  * 单手剑盾：`'1H_Melee_Attack_Slice_Diagonal'`、`'1H_Melee_Attack_Chop'`（重劈暴击）、`'1H_Melee_Attack_Stab'`
  * 双手重武：`'2H_Melee_Attack_Chop'`、`'2H_Melee_Attack_Slice'`、`'2H_Melee_Attack_Spin'`（360° 旋风顺劈！）
  * 双持武器：`'Dualwield_Melee_Attack_Slice'`、`'Dualwield_Melee_Attack_Chop'`
* **施法与远程类 (`loop = false`)**：`'Spellcast_Raise'`（高举吟唱：治疗/唤盾/召唤）、`'Spellcast_Shoot'`（向前发射火球/冰锥飞弹）、`'Spellcast_Long'`、`'1H_Ranged_Shoot'`
* **交互、受击与阵亡 (`loop = false`)**：
  * 开箱/拾取/喝药：`'Interact'`、`'PickUp'`、`'Use_Item'`、`'Cheer'`（过关欢呼！）
  * 咆哮狂暴：`'Taunt'`（Boss 二阶段狂暴觉醒最佳动作！）
  * 受击/格挡：`'Hit_A'`、`'Hit_B'`、`'Block_Hit'`
  * 阵亡倒地：`'Death_A'`（播放倒地）、`'Death_A_Pose'`（瞬间定格倒地态，用于悔棋/同步）、骷髅专属散架 `'Death_C_Skeletons'` 与静态 `'Death_C_Pose'`！

---

## 四、 后续周次按需扩展更多 CC0 3D 资产的官方直链源

当 Week 1~4 解锁新职业武器（法杖、巨斧、弓弩）或跨层楼梯（`stairs`）时，Agent 可直接通过 `Invoke-WebRequest` 从以下同源 CC0 仓库免鉴权拉取 `.glb` 至 `assets/`：
* 冒险者与武器库：`https://cdn.jsdelivr.net/gh/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0@main/addons/kaykit_character_pack_adventures/`（如 `Characters/gltf/Mage.glb`、`Rogue.glb`）
* 地牢建筑道具库：`https://cdn.jsdelivr.net/gh/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0@main/addons/kaykit_dungeon_remastered/Assets/gltf/`（如 `stairs_walled.gltf.glb` 过关楼梯、`barrel_large.gltf.glb` 可破坏木桶、`banner_shield_blue.gltf.glb` 墙旗等）
