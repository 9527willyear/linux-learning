# 车载测试里的 Linux：学什么、怎么练

> 这一篇是整个"实战场景篇"的总纲。先别急着敲命令——先搞清楚**学什么、按什么顺序学、没硬件怎么练**，比背 20 条命令重要得多。

## 为什么车载测试工程师天天和 Linux 打交道

很多人以为车载测试就是"在 Windows 上开 CANoe 点点点"。实际工作里，你面对的设备大多跑 Linux：

| 设备 | 里面跑的系统 | 你要干什么 |
|---|---|---|
| 座舱域控 / IVI 车机 | Android（内核是 Linux） | 抓日志、看性能、压测 |
| 智驾域控 / T-Box | 嵌入式 Linux | 抓包、看 CAN、查服务状态 |
| 测试台架主机 | Ubuntu | 收发 CAN、跑自动化脚本 |
| 日志分析 | 你自己的 Linux 环境 | grep、统计、筛故障 |

所以 Linux 命令不是"加分项"，是**吃饭的手艺**。但网上的命令大全（包括 AI 生成的）往往有个通病：**19 条命令平铺给你，不讲先学哪个、不讲没车没硬件怎么练**。这一篇先解决这两个问题。

## 三条理性建议（先读再学）

### 1. 命令不用背，记"场景"

错误学法：`ip addr show` 的每个参数都背下来。
正确学法：记住"**看网卡 IP 用 ip，抓包用 tcpdump，测带宽用 iperf3**"。真到用的时候，参数现查就行。工程师的竞争力是"知道什么问题用什么工具"，不是默写参数。

### 2. 有些命令已经淘汰了，别在旧资料里浪费时间

| 过时命令 | 现在用什么 | 说明 |
|---|---|---|
| `ifconfig` | `ip addr` / `ip link` | 很多新系统默认不带 ifconfig 了 |
| `netstat` | `ss` | ss 更快、信息更全 |

旧教程里它俩出镜率很高（因为很多教程是十年前的），看到要会读，但**自己敲就用新的**。面试官问"ifconfig 和 ip 的区别"，潜台词就是在考你知不知道淘汰关系。

### 3. 先虚拟、后真机——没硬件照样练

这是本篇最重要的一条：**CAN 命令不需要 CAN 卡和真车也能练**。Linux 内置了虚拟 CAN（`vcan`），任何一台装了 Linux 的电脑都能搭出练习环境，下面马上教你搭。

## 搭一个零成本练习环境（vcan 虚拟 CAN）

### 准备 Linux 环境

任选其一：

- **VMware / VirtualBox + Ubuntu 22.04**（推荐，最稳）
- WSL2（Windows 自带子系统）：*注意*——部分 WSL2 默认内核没编译 vcan 模块，`modprobe vcan` 可能报错，报错就换虚拟机方案，别死磕

### 创建虚拟 CAN 网卡

```bash
# 1. 安装 CAN 工具套装（candump/cansend 都在这里面）
sudo apt update && sudo apt install can-utils

# 2. 加载虚拟 CAN 内核模块
sudo modprobe vcan

# 3. 创建一块叫 vcan0 的虚拟 CAN 网卡
sudo ip link add dev vcan0 type vcan

# 4. 启用它
sudo ip link set up vcan0

# 5. 确认它存在了
ip link show vcan0
```

看到输出里有 `vcan0: ... state UP` 就成功了。

### 见证奇迹：虚拟 CAN 上收发报文

开**两个终端**：

```bash
# 终端 1：监听总线（相当于把耳朵贴在 CAN 线上）
candump vcan0
```

```bash
# 终端 2：发一帧报文（ID=123，数据=11 22 33 44）
cansend vcan0 123#11223344
```

终端 1 立刻显示：

```
vcan0  123   [4]  11 22 33 44
```

读法：`网卡  ID  [数据长度]  数据字节`。恭喜——你已经完成了人生中第一次"CAN 报文收发"，没花一分钱买硬件。

> **vcan 和真 CAN 的区别**：vcan 是纯软件回环，没有波特率概念、没有总线错误帧。练命令用法完全够，但测"500kbps 下总线负载率"这种物理层问题，还得真硬件（或真车）。

## 学习路径图

```
你已经会的：基础命令（ls/grep/find/df/ps……见本站前面章节）
        │
        ▼
本篇：搭好 vcan 环境          ← 你在这里
        │
        ▼
下一篇：CAN 与车载以太网命令实战（can-utils / ip / iperf3 / tcpdump / ss）
        │
        ▼
第三篇：日志·性能·接口实战（dmesg / journalctl / adb logcat / top / stress-ng / curl / MQTT）
        │
        ▼
终极目标：给你一个故障现象（如"车机偶发卡死"），你能自己组合命令定位
```

## 练一练

::: details 练习 1：在 vcan0 上发一帧 ID 为 `7DF`、数据为 `02 10 01` 的报文，并用 candump 观察到它
```bash
# 终端1
candump vcan0
# 终端2
cansend vcan0 7DF#021001
# 终端1 应显示：vcan0  7DF  [2]  02 10 01
```
（顺带一提：`7DF` 正是 UDS 诊断的广播请求 ID，`02 10 01` 是"进默认会话"——后面的诊断实战会用到）
:::

::: details 练习 2：如何确认 vcan0 这块虚拟网卡当前是启用（UP）状态？
```bash
ip link show vcan0
# 输出中找 state UP 或 flags 里有 UP,LOWER_UP
```
:::

## 小结

- 车载测试 = 半个 Linux 运维：车机、域控、台架全是 Linux
- 学命令记**场景**不背参数；`ifconfig/netstat` 已淘汰，用 `ip/ss`
- **vcan 虚拟 CAN** 让你零硬件练会 can-utils，这是本篇最核心的增量
- 下一篇：[CAN 与车载以太网命令实战](./car-linux-network.md)
