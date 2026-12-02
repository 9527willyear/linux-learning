# tcpdump 网络抓包

`tcpdump = TCP + dump（转储）`

命令行抓包工具，把网卡上流过的报文原样抓下来。车上没有图形界面，**抓包只能靠它**；抓回 `.pcap` 文件再到 PC 上用 Wireshark 分析——这是网络问题排查的标准工作流。

## 先理解：为什么测试工程师必须会它

"两个 ECU 通信异常"——是你发的有问题，还是对方没回，还是中间丢了？嘴说不清，日志不全，**只有抓包是铁证**。tcpdump 负责"采集证据"，Wireshark 负责"审讯证据"。

> 名字里虽有 TCP，但它什么都能抓：TCP、UDP、ICMP、ARP……别被名字骗了。

## 基本用法

```shell
# 抓 eth0 网卡的所有包（需要 root 权限）
sudo tcpdump -i eth0

# 抓所有网卡
sudo tcpdump -i any

# 抓包存文件（核心姿势，-w write）
sudo tcpdump -i eth0 -w capture.pcap

# 读已保存的抓包文件（-r read）
tcpdump -r capture.pcap

# 抓 100 个包自动停
sudo tcpdump -i eth0 -c 100

# 不把 IP 解析成域名、不把端口解析成服务名（更快更直观）
sudo tcpdump -i eth0 -nn
```

## 过滤表达式（灵魂所在，必学）

全盘抓包像用渔网捞整个湖，过滤表达式是"只捞我要的鱼"：

```shell
# 按主机
sudo tcpdump -i eth0 host 192.168.1.10           # 和该IP有关的所有包
sudo tcpdump -i eth0 src host 192.168.1.10       # 只看它发出的
sudo tcpdump -i eth0 dst host 192.168.1.10       # 只看发给它的

# 按端口
sudo tcpdump -i eth0 port 5000
sudo tcpdump -i eth0 'udp port 5001'             # 指定协议+端口

# 组合（and / or / not，注意复杂表达式加引号）
sudo tcpdump -i eth0 'host 192.168.1.10 and port 5000'
sudo tcpdump -i eth0 'not port 22'               # 排除 SSH（远程登录时防刷屏）
```

## 输出解读

```
14:32:01.123456 IP 192.168.1.100.5000 > 192.168.1.10.8080: Flags [S], seq 1000, length 0
```

| 部分 | 含义 |
|---|---|
| `14:32:01.123456` | 微秒级时间戳（分析通信时序全靠它） |
| `192.168.1.100.5000 > 192.168.1.10.8080` | 源IP.源端口 > 目的IP.目的端口 |
| `Flags [S]` | TCP 标志位：`[S]`=SYN（请求连接）、`[S.]`=SYN+ACK、`[.]`=ACK、`[F]`=FIN（断开）、`[R]`=RST（异常复位） |

> 看到连续多个 `[S]` 没有 `[S.]` 回应 = 对方不应答；看到 `[R]` = 对方端口没开或被拒。这是判断"谁的问题"的第一线索。

## 实战场景（车载测试）

```shell
# 场景1：抓 DoIP 诊断通信（诊断端口 13400）
sudo tcpdump -i eth0 'port 13400' -w doip.pcap

# 场景2：SOME/IP 服务发现异常，抓 UDP 30490 端口（SD 协议端口）
sudo tcpdump -i eth0 'udp port 30490' -nn

# 场景3：远程登录着域控抓包，先排除自己的 SSH 流量防干扰
sudo tcpdump -i eth0 'not port 22' -w test.pcap

# 场景4：路测长时间抓包，限制文件大小滚动存储（防撑爆域控磁盘）
sudo tcpdump -i eth0 -w test.pcap -C 100 -W 5
# -C 100：单个文件100MB； -W 5：最多5个文件滚动覆盖
```

## 踩坑记录

- **必须 sudo**（抓包需要原始套接字权限）
- 长时间全量抓包会**把磁盘塞满**——一定加过滤条件，或用 `-C` + `-W` 滚动存储
- 抓包文件直接双击给 Wireshark 打开就行，**别试图在命令行里"看懂"大文件**
- 交换机环境下只能抓到和自己相关的包（广播/组播除外），这不是故障，是交换机的工作原理

## 练一练

::: details 练习 1：只抓取本机访问 baidu.com 的流量，存成文件
```shell
sudo tcpdump -i any 'host www.baidu.com' -w baidu.pcap -c 50
# 另开终端 curl www.baidu.com 触发流量
```
:::

::: details 练习 2：远程 SSH 到一台设备抓包，如何避免把自己的 SSH 流量抓进来？
```shell
sudo tcpdump -i eth0 'not port 22' -w out.pcap
# SSH 走 22 端口，排除它即可
```
:::

## 面试高频问答

**Q：tcpdump 怎么用？怎么和 Wireshark 配合？**
A：设备上用 `tcpdump -i 网卡 过滤条件 -w 文件.pcap` 抓包（可加 -C/-W 滚动防磁盘满），拷回 PC 用 Wireshark 图形化分析协议字段、时序、重传。采集与分析分离，是车载/嵌入式环境的标配流程。

**Q：怎么判断网络问题是客户端还是服务端的？**
A：抓包看三次握手：只看到 SYN 没有 SYN-ACK → 服务端没响应（服务没起/防火墙丢包）；收到 RST → 端口没监听；握手正常但数据阶段异常 → 应用层问题。抓包让"扯皮"变成"看证据"。

**Q：tcpdump 能抓 CAN 报文吗？**
A：能！Linux SocketCAN 把 CAN 当网卡管理，`sudo tcpdump -i can0` 就能抓 CAN 帧。但日常看 CAN 还是 candump 更直观，tcpdump 抓 can0 主要用于存 pcap 格式归档。

## 小结

- 核心工作流：`tcpdump -w` 采集 → Wireshark 分析
- 过滤三要素：`host`（谁）、`port`（哪个端口）、协议（tcp/udp）
- 看 TCP Flags 定位问题方：`[S]` 无回应=服务端没应答，`[R]`=端口拒绝
- 长时间抓包务必 `-C` + `-W` 滚动存储
