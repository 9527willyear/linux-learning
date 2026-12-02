# CAN 与车载以太网命令实战

> 上一篇搭好了 vcan 练习环境，这一篇进入正题：**总线通信类命令**——车载测试工程师日常最高频的一组。所有 CAN 命令都可以在 vcan0 上跟着练。

## 一、CAN 总线：can-utils 全家桶

`can-utils` 是 Linux 下 CAN 测试的标准工具套装（`sudo apt install can-utils`）。把它想象成**CAN 总线的"瑞士军刀"**：监听、发送、造流量、回放、看负载，一个命令管一件事。

先理解一个背景：Linux 把 CAN 控制器**当成一块网卡来管**（这套框架叫 SocketCAN）。所以：

- 设置 CAN 用的是网卡命令 `ip link`
- 收发报文用的是"socket"编程接口
- 这对测试的好处：工具链和网络工具的思路是统一的

### 1. 启用 CAN 通道（真硬件才需要波特率）

```bash
# 真 CAN 卡：设置 500kbps 并启用
sudo ip link set can0 up type can bitrate 500000

# 虚拟 CAN：直接启用（vcan 没有波特率概念）
sudo ip link set up vcan0
```

> **踩坑记录**：真硬件上 `candump` 什么都收不到，九成是这两个原因之一——通道没 `up`，或者**波特率和被测设备不一致**（对方 500k 你设 250k，永远收不到）。先查这两样再怀疑人生。

### 2. candump —— 监听总线（耳朵）

```bash
candump vcan0                 # 实时显示所有报文
candump vcan0 | grep 7E8      # 只看诊断响应 ID 7E8（管道组合！）
candump -l vcan0              # 边监听边存日志文件（candump-日期.log）
```

输出格式：`vcan0  123  [4]  11 22 33 44` = `网卡 ID [长度] 数据`。

### 3. cansend —— 发送单帧（嘴巴）

```bash
cansend vcan0 123#1122334455667788    # ID#数据，数据是十六进制，最多8字节
cansend vcan0 7DF#021001              # 发一条 UDS "进默认会话"请求
```

模拟节点发报文、单步验证诊断流程都靠它。

### 4. cangen —— 造流量（压力发生器）

```bash
cangen vcan0 -g 10 -v     # 每 10ms 发一帧随机报文，-v 显示详情
```

用途：制造总线负载，观察被测件在高负载下是否丢帧、死机。

### 5. cansniffer —— 盯变化（信号跳变检测）

```bash
cansniffer vcan0
```

普通 candump 是流水账，一屏滚过去看不清。**cansniffer 按 ID 分行固定显示，哪个字节变了会高亮标红**——验证"拨转向灯后哪个信号位跳变"这类问题特别好用。

### 6. canplayer —— 回放日志（时光机）

```bash
# 先用 candump -l 录好日志，再回放（复现路测故障场景）
canplayer -I candump-2025-11-28_103000.log
```

用途：实车路测抓到故障时的 CAN 数据，回办公室**原样回放**，让问题在台架上重现——这是排查偶发故障的核心手段。

### 7. isotpsend / isotprecv —— 诊断传输层（进阶）

```bash
isotprecv -s 0x7E0 -d 0x7E8 vcan0    # 监听 ISO-TP
isotpsend -s 0x7E0 -d 0x7E8 vcan0    # 发送 ISO-TP
```

**为什么有它**：CAN 单帧只能装 8 字节，而诊断数据经常超过 8 字节（比如读 VIN 码 17 字节）。ISO-TP 协议负责"拆包-传输-重组"。UDS 诊断就是跑在 ISO-TP 之上的——`7E0/7E8` 正是诊断请求/响应的经典 ID 对。想深入协议细节，去看《车载测试学习手册》里的 UDS 诊断章节。

## 二、车载以太网：网络诊断命令

域控之间、摄像头到域控走的是以太网，这组命令就是干这个的。

### 1. ip —— 网卡状态（替代 ifconfig）

```bash
ip addr show        # 所有网卡的 IP
ip link show        # 链路状态（up/down）
```

**测试用途**：上车第一件事——确认域控的网口是不是 up、IP 对不对。多网卡设备（域控常有 eth0/eth1 好几块）靠它确认线插对了口。

### 2. ping —— 连通性测试

```bash
ping 192.168.1.10 -c 10 -I eth0
# -c 10：发10个包就停
# -I eth0：指定从哪块网卡发（多网卡设备必加）
```

**测试用途**：验证 ECU↔ECU、T-Box↔云端、测试机↔域控通不通。ping 不通先查 ip，再查线。

### 3. iperf3 —— 带宽测试 ⭐

车载以太网标称 100M/1000M，**实际达不达标要实测**：

```bash
# 被测设备（如域控）上启动服务端
iperf3 -s

# 测试机上发起测试
iperf3 -c 192.168.1.10 -t 30 -i 1 -P 4
# -t 30：测30秒    -i 1：每秒刷新    -P 4：4路并行流
```

`-P 4` 的意义：模拟多路摄像头/雷达同时传数据的真实负载。1000M 链路实测只有 90M？链路协商成百兆了（线束/水晶头问题），这在实车上是常见坑。

### 4. tcpdump —— 抓包（车载以太网测试的命根子）

```bash
sudo tcpdump -i eth0 -w capture.pcap                    # 全量抓，存成文件
sudo tcpdump -i eth0 host 192.168.1.10 and port 5000    # 只抓某IP某端口
sudo tcpdump -i eth0 'udp port 5001' -w udp.pcap        # 只抓 UDP
```

**工作流**：车上用 tcpdump 抓成 `.pcap` 文件 → 拷回电脑 → 用 **Wireshark** 打开深度分析（SOME/IP、DoIP 报文时序、丢包重传一目了然）。

> **踩坑记录**：① tcpdump 要 `sudo`；② 抓包文件会涨得飞快，长时间抓记得加过滤条件，别把磁盘塞满（域控存储通常很小）。

### 5. ss —— 端口状态（替代 netstat）

```bash
ss -tunap | grep LISTEN        # 谁在监听端口
ss -tunap | grep 13400         # DoIP 诊断端口 13400 起来没
```

**测试用途**：诊断服务刷不进去？先看 13400 端口有没有在监听——服务压根没启动，你发什么都白搭。

## 三、两个组合实战场景

**场景 A：验证 ECU 上电后 CAN 通信正常**

```bash
sudo ip link set can0 up type can bitrate 500000
candump can0 &                  # 后台监听
cansend can0 100#1122           # 发一帧
# candump 里能收到自己发的（或对方回发的），说明链路通
```

**场景 B：验证车载以太网带宽达标**

```bash
# 域控上
iperf3 -s
# 测试机上
iperf3 -c 192.168.1.10 -P 4 -t 60
# 看 SUM 行：1000M 链路应 ≈940Mbps，差太多就查链路
```

## 练一练

::: details 练习 1：在 vcan0 上制造背景流量，同时用 candump 只观察 ID 以 7 开头的报文
```bash
cangen vcan0 -g 50 &            # 后台造随机流量
candump vcan0 | grep " 7"       # 过滤 ID 列含 7 的（vcan 上随机ID不固定，体会思路即可）
```
真实工作中就是"总线很吵，只看我关心的 ID"。
:::

::: details 练习 2：被测域控 DoIP 诊断连不上，用两条命令快速定位是网络问题还是服务问题
```bash
ping 192.168.1.10 -c 4              # ① 网络层通不通
# 通了之后，在域控上：
ss -tunap | grep 13400              # ② DoIP 服务端口在不在监听
# ping 不通 → 查线查IP；ping通但没监听 → 诊断服务没启动
```
:::

## 面试高频问答

**Q：怎么确认 CAN 总线通信正常？**
A：三板斧——`ip link show can0` 看通道 up 没；`candump can0` 看能不能收到预期 ID 的报文；`cansend` 发一帧看对方有没有响应。收不到先查波特率是否匹配。

**Q：tcpdump 和 Wireshark 怎么配合？**
A：车上资源紧张，用 tcpdump 命令行抓成 .pcap 文件（可加过滤条件缩小体积），拷回 PC 用 Wireshark 图形界面分析协议字段和时序。前者是"采集"，后者是"分析"。

**Q：iperf3 实测 1000M 链路只有 100M 左右，可能是什么原因？**
A：最典型的是链路协商成百兆——线束不是全 8 芯、接插件接触不良、或者车载以太网 PHY 配置错误。

## 小结

- CAN 五件套：`candump`（听）、`cansend`（说）、`cangen`（造压力）、`cansniffer`（盯变化）、`canplayer`（回放）
- 以太网四件套：`ip`（看网卡）、`ping`（测连通）、`iperf3`（测带宽）、`tcpdump`（抓包）+ `ss`（看端口）
- 记住淘汰关系：ifconfig→ip，netstat→ss
- 下一篇：[日志·性能·接口实战](./car-linux-debug.md)
