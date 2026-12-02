# 日志、性能与接口测试实战

> 前两篇解决了"通信"问题，这一篇解决另外两件日常大事：**出问题了去哪看日志、系统卡了怎么找原因、接口怎么测**。全部基于纯 Linux 命令。（Android 车机的 adb/logcat 调试不属于 Linux 命令范畴，会单独出一份文档。）

## 一、日志抓取与调试

测试工程师的日常：一半时间在"制造问题"，另一半在"从日志里找问题"。Linux 上的日志分两层，记住这个分层，排障就有章法：

```
应用/服务层  →  journalctl   （服务启动失败、业务报错）
内核/驱动层  →  dmesg        （网卡掉线、CAN 控制器异常、OOM）
```

### 1. journalctl —— 服务层日志

域控上跑的服务（诊断服务、网络管理、OTA 守护进程）日志都归它管：

```bash
journalctl -u diagd.service -f                    # 实时跟踪某个服务
journalctl -u diagd.service --since "10:00" --until "11:00"   # 锁定故障时段
journalctl -b -1                                  # 看上一次开机的日志（查重启原因）
journalctl -p err                                 # 只看 error 及以上级别
```

### 2. dmesg —— 内核层日志

```bash
dmesg -T | tail -50         # 人性化时间戳看最近 50 条
dmesg | grep -iE "error|can|usb"    # 关键词过滤
dmesg -w                    # 实时滚动（插拔设备时盯着看）
```

> 两个命令的详细讲解（输出解读、参数、面试问答）见各自的命令详解页：[journalctl](./daily-practice-journalctl.md)、[dmesg](./daily-practice-dmesg.md)。

### 3. 分层排障的思路（比命令本身值钱）

遇到一个"设备不工作了"，按这个顺序问自己：

1. **服务起了吗？** → `systemctl status 服务名`，没起看 `journalctl -u 服务名`
2. **服务起了但行为异常？** → `journalctl -u 服务名 -p err --since "1 hour ago"`
3. **服务日志看着正常？** → 怀疑驱动/硬件层，`dmesg -T | grep -i 关键词`
4. **内核也正常？** → 那问题可能在通信对端，转到抓包（tcpdump）

## 二、性能监控与压力测试

### 1. 看资源：top / free / vmstat / iostat

```bash
top                 # CPU/内存实时占用，按 1 展开每个核
free -h             # 内存总量/已用/可用
vmstat 1            # 每秒一行：CPU、内存、IO 趋势（r/wa/si/so 是关键列）
iostat -x 1         # 磁盘繁忙度（%util、await）
```

方向判断：`vmstat` 里 `r` 高是 CPU 排队、`wa` 高是磁盘瓶颈、`si/so` 非 0 是内存不足在换页。详见 [vmstat/iostat 详解页](./daily-practice-vmstat-iostat.md)。

### 2. 内存泄漏怎么判断？

单个时间点的内存占用说明不了什么。**方法**：`free -h` 每小时记一次，连续跑 24 小时稳定性测试，如果 `used` **单调上涨、测试结束后不回落**，基本坐实泄漏。把趋势数据贴给开发，比一百句"感觉越用越卡"都有力。

### 3. stress-ng —— 主动制造压力

```bash
stress-ng --cpu 4 --io 2 --vm 2 --vm-bytes 512M --timeout 60s
# 打满4核CPU + 2路IO + 2路内存加压，持续60秒
```

**测试用途**：验证"高负载下系统还能不能正常干活"——导航在算路、录像在写入的时候，其他功能还灵不灵？压上去再看。

## 三、接口测试

### 1. curl —— HTTP 接口

设备本地 HTTP API、云端接口，不用写代码就能测：

```bash
curl -X POST http://192.168.1.10:8080/api/diagnostic \
  -H "Content-Type: application/json" \
  -d '{"vin":"TEST123","cmd":"read_dtc"}'
```

返回什么、状态码多少、耗时多久，一眼看到。接口自动化的第一步永远是先用 curl 手动调通。

### 2. mosquitto_pub / mosquitto_sub —— MQTT 测试

车云通信常用 MQTT 协议（状态上报、云端下发指令）：

```bash
sudo apt install mosquitto-clients

# 订阅：设备上报了什么（# 是通配符，-v 显示主题名）
mosquitto_sub -h 192.168.1.10 -t "vehicle/status/#" -v

# 发布：模拟云端下指令
mosquitto_pub -h 192.168.1.10 -t "vehicle/cmd" -m "restart"
```

一边 sub 一边 pub，链路通不通、消息格式对不对，当场验证。

## 四、综合实战：一个真实排障案例

**故障现象**：路测反馈"域控偶发服务中断，几分钟后自动恢复"。

有条理的排查过程：

```bash
# 1. 锁定故障时段，看服务层有没有崩溃重启记录
journalctl --since "14:00" --until "15:00" -p err

# 2. 看内核层有没有异常（OOM 杀进程、看门狗触发）
dmesg -T | grep -iE "error|oom|watchdog"

# 3. 怀疑内存泄漏 → 定时记录内存趋势
watch -n 3600 'free -h >> /tmp/mem.log'

# 4. 怀疑高负载触发 → 主动加压复现
stress-ng --cpu 4 --timeout 300s

# 5. 怀疑对端通信问题 → 抓包看证据
sudo tcpdump -i eth0 'port 13400' -w diag.pcap
```

**这个案例的重点是思路**：先锁定故障时间段 → 分层看日志（服务层/内核层）→ 形成假设（泄漏？负载？对端？）→ 主动复现验证。命令只是工具，**排查思路才是值钱的部分**。

## 练一练

::: details 练习 1：一个服务今天凌晨挂过，怎么查当时的日志？
```bash
journalctl -u 服务名 --since "00:00" --until "06:00" -p err
# 拿不准服务名就先 systemctl list-units --type=service
```
:::

::: details 练习 2：怀疑系统内存泄漏，写出你的验证方案（说思路即可）
1. `free -h` 定时记录（如每小时一次，写进文件）
2. 保持业务运行足够长时间（几小时到几天）
3. 观察 used 是否单调增长、空闲时不回落
4. 是 → 附趋势数据提 bug；否 → 排除该假设
:::

::: details 练习 3：要验证"云端下发 restart 指令后设备能收到"，用 MQTT 工具怎么测？
```bash
# 窗口1订阅设备监听的指令主题
mosquitto_sub -h <设备IP> -t "vehicle/cmd" -v
# 窗口2模拟云端发布
mosquitto_pub -h <设备IP> -t "vehicle/cmd" -m "restart"
# sub 窗口收到 restart 即链路通
```
:::

## 面试高频问答

**Q：系统服务挂了你怎么定位？**
A：先 `systemctl status` 看状态；`journalctl -u 服务名 --since 故障时段 -p err` 看应用层报错；应用层正常就降一层 `dmesg -T` 看内核/驱动（OOM、看门狗、硬件掉线）；再不行抓包看对端。分层排查，不瞎猜。

**Q：dmesg 和 journalctl 怎么分工？**
A：dmesg 是内核环形缓冲区，只有内核/驱动层消息（硬件检测、设备掉线、OOM）；journalctl 是 systemd 日志系统，收集所有服务/应用日志，支持持久化和多维过滤。先服务层后内核层。

**Q：怎么验证系统高负载下的稳定性？**
A：stress-ng 把 CPU/内存/IO 打满模拟真实压力，同时操作核心功能验证响应，`vmstat 1` 观察趋势（r/wa/si/so），跑完 `free -h` 看内存是否正常释放。

## 小结

- 日志分层：服务层 `journalctl`，内核层 `dmesg`，按层排查不迷路
- 性能四件套：`top`、`free`、`vmstat`、`iostat`；内存泄漏靠**长时间趋势**判断
- 接口两件套：`curl`（HTTP）、`mosquitto_pub/sub`（MQTT）
- 方法论：**定时段 → 分层看 → 提假设 → 做复现**
- 到这里，车载测试 Linux 实战三篇完结。建议把每篇的"练一练"都真敲一遍——看十遍不如敲一遍
