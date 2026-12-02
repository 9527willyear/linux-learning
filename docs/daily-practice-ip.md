# ip 网络配置（ifconfig 的现代替代）

`ip = iproute2 工具集的核心命令`

Linux 网络管理**唯一的标准命令**：看网卡、配 IP、查路由，全归它管。它一个就替代了 `ifconfig`（看网卡/IP）、`route`（路由）、`arp`（邻居表）三个老命令。

> **一个例外要牢记**：车载嵌入式设备常用 BusyBox 精简系统，量产 ECU、老款域控上可能**没有 ip 命令，只有 ifconfig/route**——所以新系统上用 ip，老设备上 ifconfig 也得会（见 [ifconfig 页](./daily-practice-ifconfig.md)）。

## 先理解：ip 的"对象"结构

ip 命令长这样：`ip 对象 动作`——对什么（对象）做什么（动作）：

| 对象 | 管什么 | 高频度 |
|---|---|---|
| `ip link` | 网卡本身（up/down、MAC、统计） | ⭐⭐⭐ |
| `ip addr` | IP 地址（查看、增删） | ⭐⭐⭐⭐⭐ |
| `ip route` | 路由表（数据往哪走） | ⭐⭐⭐ |
| `ip neigh` | ARP 邻居表（IP↔MAC 对应） | ⭐ |

对象可以简写：`ip addr show` → `ip a`，`ip link show` → `ip l`，`ip route show` → `ip r`。

## 一、ip addr：看/配 IP（最常用）

```shell
ip addr show              # 看所有网卡的 IP（天天用，简写 ip a）
ip addr show eth0         # 只看指定网卡
```

### 输出解读（核心技能，逐行看懂）

```
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 ...
    link/ether 52:54:00:12:34:56 brd ff:ff:ff:ff:ff:ff
    inet 192.168.1.100/24 brd 192.168.1.255 scope global eth0
```

| 内容 | 含义 |
|---|---|
| `<...,UP,LOWER_UP>` | **网卡状态**：UP=启用；没有 UP 就是没启用（配了 IP 也不通！） |
| `mtu 1500` | 最大传输单元 |
| `link/ether 52:54:00:...` | MAC 地址 |
| `inet 192.168.1.100/24` | **IP 地址/子网掩码**（/24 = 255.255.255.0） |

```shell
# 临时加/删 IP（重启失效，见踩坑）
sudo ip addr add 192.168.1.200/24 dev eth0
sudo ip addr del 192.168.1.200/24 dev eth0
```

## 二、ip link：网卡的"电源开关"和体检

```shell
ip link show                     # 看网卡列表和 UP/DOWN 状态

sudo ip link set eth0 up         # 启用网卡（配了 IP 不通？先看 up 没）
sudo ip link set eth0 down       # 禁用

# 看网卡统计：收发包数、错误、丢包（排障重点！）
ip -s link show eth0
```

`ip -s link` 输出里的 `errors`、`dropped` 计数持续增长 = 链路质量有问题（线束/接触不良）——车载以太网排障的硬证据。

> **车载延伸**：SocketCAN 把 CAN 当网卡管，所以 CAN 通道也是用它配置：`sudo ip link set can0 up type can bitrate 500000`，详见 [can-utils 页](./daily-practice-can-utils.md)。

## 三、ip route：数据包往哪走

```shell
ip route show                    # 看路由表（简写 ip r）
# 关键看有没有这一行：
# default via 192.168.1.1 dev eth0     ← 默认网关，没有它出不了局域网

ip route get 8.8.8.8             # 查"去这个 IP 会走哪条路"（定位路由问题神器）

sudo ip route add default via 192.168.1.1        # 加默认网关
sudo ip route del default                        # 删默认路由
```

## 实战场景（车载测试）

```bash
# 场景1：上车第一件事——设备网络配置对不对
ip addr show eth0       # IP 对不对？
ip link show eth0       # UP 了没？
ip route show           # 网关有没有？
# 三件套按顺序查，90% 的"连不上"在这一步现形

# 场景2：静态 IP 没生效 / 和 DHCP 打架
ip addr flush dev eth0                              # 清空
sudo ip addr add 192.168.1.100/24 dev eth0          # 重配
sudo ip link set eth0 up                            # 启用

# 场景3：ping 不通网关——判断是网卡问题还是路由问题
ip link show eth0           # ① 网卡 UP？
ip addr show eth0           # ② IP 在不在？
ip route show               # ③ 有没有 default 路由？
ip -s link show eth0        # ④ 错误计数涨不涨（线束问题）？

# 场景4：车载以太网多网卡，确认线插对了口
ip link show
# 插拔网线，看哪个网卡的 state 在 UP/DOWN 间变化，就是哪个口
```

## 踩坑记录

- **`ip addr add` 是临时的，重启就没**——永久配置要改系统配置文件（Netplan/NetworkManager），测试时临时改才用 ip 命令
- `ip addr flush dev eth0` 会**清空网卡所有 IP**——SSH 远程操作时慎用，清了 IP 你就连不上了
- `ifconfig` 看到的"网卡没 UP"和"没配 IP"是两回事：`ip link` 管开关，`ip addr` 管地址，分清楚
- `/24` 这种写法叫 CIDR：/24=255.255.255.0，/16=255.255.0.0——看不懂掩码就没法判断两个 IP 在不在同一网段

## 练一练

::: details 练习 1：查看所有网卡，找出处于 UP 状态且有 IPv4 地址的
```shell
ip addr show
# 找标志里有 UP,LOWER_UP 且有 inet 字段的网卡
```
:::

::: details 练习 2：设备 ping 不通外网，写出你的排查顺序
```shell
ip link show eth0       # 1. 网卡 UP 吗？
ip addr show eth0       # 2. 有 IP 吗？
ip route show           # 3. 有 default 默认网关吗？
ping 192.168.1.1        # 4. 网关通吗？
ip -s link show eth0    # 5. 错误计数在涨吗（线束/硬件）？
```
:::

## 面试高频问答

**Q：ifconfig 和 ip 的区别？**（高频中的高频）
A：ifconfig 属于 net-tools 包，已停止维护，新发行版默认不装；ip 属于 iproute2，是现行标准，一个命令覆盖 ifconfig（地址）+ route（路由）+ arp（邻居表），且信息更全（如 `ip -s link` 的错误统计）。**但要补一句**：车载嵌入式 BusyBox 系统上可能只有 ifconfig——答案是"新标准用 ip，老设备两个都得会"，这样答才完整。

**Q：怎么查看和临时修改 IP 地址？**
A：查看 `ip addr show`；临时添加 `sudo ip addr add 192.168.1.100/24 dev eth0`，删除用 `del`。注意这是临时生效，重启丢失，永久配置要改 Netplan/NetworkManager 配置。

**Q：设备网络不通，你的排查思路？**
A：分层查：① `ip link` 网卡 UP 没；② `ip addr` IP 配上没；③ `ip route` 默认网关有没有；④ `ping` 网关通不通；⑤ `ip -s link` 看错误丢包计数判断物理链路。从下到上逐层排除。

## 小结

- 记结构：`ip 对象 动作`——`addr`（地址）、`link`（网卡）、`route`（路由）
- 上车三件套：`ip a`（IP 对吗）→ `ip l`（UP 了吗）→ `ip r`（网关有吗）
- 排障加分项：`ip -s link` 看错误计数，定位线束/硬件问题
- 修改是临时的；`flush` 在远程操作时等于自断双手
