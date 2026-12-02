# ss 查看端口与连接状态

`ss = socket statistics（套接字统计）`

查看系统的网络连接、监听端口、进程占用——**netstat 的现代替代品**，更快、信息更全。排查"服务起没起""端口被谁占了"的标准工具。

## 先理解：为什么说 netstat 过时了

- `netstat` 属于 `net-tools` 软件包，已经**停止维护十几年**，很多新系统默认不装
- netstat 靠遍历 `/proc` 文件系统，连接一多就慢；`ss` 直接从内核 netlink 接口读，**快一个数量级**
- 面试被问"netstat 和 ss 的区别"，标准答案就是上面这两条

老资料里 netstat 出镜率很高，看到要认识；自己敲，用 ss。

## 基本用法（五个字母记住 90% 场景）

```shell
ss -tunlp
```

| 参数 | 含义 |
|---|---|
| `-t` | TCP 连接 |
| `-u` | UDP 连接 |
| `-n` | 数字显示端口（不把 22 翻译成 ssh） |
| `-l` | 只看监听（LISTEN）状态 |
| `-p` | 显示占用进程（要 sudo 才能看全） |

```shell
# 看所有监听的 TCP/UDP 端口及进程（最常用）
sudo ss -tunlp

# 看所有连接（包括已建立的）
ss -tuna

# 统计概览（各状态连接数）
ss -s
```

## 输出解读（面试常考）

```shell
$ sudo ss -tunlp
Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
tcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*     users:(("sshd",pid=800,fd=3))
tcp   LISTEN 0      100        127.0.0.1:3306       0.0.0.0:*     users:(("mysqld",pid=1200,fd=21))
udp   UNCONN 0      0            0.0.0.0:68         0.0.0.0:*     users:(("dhclient",pid=600,fd=6))
```

| 列 | 含义 |
|---|---|
| `Netid` | 协议类型（tcp/udp） |
| `State` | `LISTEN`=在等别人连；`ESTAB`=已建立连接；`TIME_WAIT`=连接刚关闭在收尾 |
| `Local Address:Port` | 本机地址和端口。`0.0.0.0:22` = 所有网卡都监听；`127.0.0.1:3306` = **只允许本机连**（外网连不上！） |
| `Process` | 占用进程名和 PID |

> **`0.0.0.0` vs `127.0.0.1` 是高频坑**：服务明明启动了，别的设备却连不上——来这一看，服务只监听了 `127.0.0.1`（只允许本机访问），改配置绑 `0.0.0.0` 才行。

## 实战场景（车载测试）

```shell
# 场景1：DoIP 诊断连不上 —— 先看诊断端口 13400 有没有在监听
sudo ss -tunlp | grep 13400
# 没有输出 = 诊断服务压根没启动，别在客户端瞎折腾了

# 场景2：启动服务报错"Address already in use" —— 端口被谁占了
sudo ss -tunlp | grep :8080
# 找到占用进程的 PID，再决定 kill 还是换端口

# 场景3：确认 T-Box 和云端的连接是否活着
ss -tuna | grep ESTAB

# 场景4： SOME/IP 服务端口是否正常监听
sudo ss -tunlp | grep -E "5000|5001"
```

## 踩坑记录

- `-p` 不加 sudo 时，**别人的进程显示不出来**（只能看到自己的）——排障直接 `sudo ss -tunlp`
- 端口被占但 ss 里查不到？可能是 **TIME_WAIT 残留**（刚关闭的连接占着端口），等几十秒或查 `ss -tuna` 全状态
- 别再用 `netstat -tunap | grep LISTEN` 背口诀了，迁移成 `ss -tunlp`，考试和工作都认这个

## 练一练

::: details 练习 1：找出本机所有处于监听状态的 TCP 端口及对应进程
```shell
sudo ss -tlnp
# -t TCP、-l 监听、-n 数字端口、-p 进程
```
:::

::: details 练习 2：一个服务启动报"端口被占用"，写出你的定位步骤
```shell
sudo ss -tunlp | grep :端口号
# 看 Process 列拿到进程名和 PID
ps -fp <PID>     # 确认是什么进程
# 决定 kill <PID> 还是给自己的服务换端口
```
:::

## 面试高频问答

**Q：怎么查看某个端口是否被占用？被谁占用？**
A：`sudo ss -tunlp | grep :端口号`，Process 列直接给出进程名和 PID。老版本用 `netstat -tunlp`，同理。

**Q：服务启动了但外部连不上，怎么排查？**
A：先 `ss -tunlp` 看服务监听的地址：绑在 `127.0.0.1` 就只允许本机连，要改成 `0.0.0.0`；再查防火墙；最后 `ping` + `telnet/nc` 分层验证网络。

**Q：TIME_WAIT 状态是什么？多了有什么影响？**
A：TCP 连接主动关闭方在关闭后保持的状态（确保对方收到最后的确认）。高并发短连接场景 TIME_WAIT 堆积会耗尽端口资源，导致无法建立新连接——压力测试时要关注。

## 小结

- 一条口诀：`sudo ss -tunlp`（看监听 + 进程）
- 看懂两列：`State`（LISTEN/ESTAB/TIME_WAIT）和 `Local Address`（0.0.0.0 vs 127.0.0.1）
- netstat 已淘汰，认识即可，动手用 ss
- 搭配使用：[ping](./daily-practice-ping.md) 测连通 → ss 看端口 → [tcpdump](./daily-practice-tcpdump.md) 抓包，网络排障三板斧
