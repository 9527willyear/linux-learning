# 日志、性能与接口测试实战

> 前两篇解决了"通信"问题，这一篇解决另外三件日常大事：**出问题了去哪看日志、车机卡了怎么找原因、云端/接口怎么测**。

## 一、日志抓取与调试

测试工程师的日常：一半时间在"制造问题"，另一半在"从日志里找问题"。

### 1. dmesg —— 内核日志（硬件层的报警器）

```bash
dmesg | tail -50          # 看最近 50 条内核消息
dmesg | grep -i error     # 只找报错
dmesg | grep -i can       # 找 CAN 控制器相关的
dmesg -w                  # 实时滚动（插拔 USB/网线时盯着看）
```

**什么时候用它**：CAN 控制器异常、网卡断开、USB 设备热插拔、系统重启前内核最后的"遗言"。设备莫名掉线，第一个想到 dmesg。

### 2. journalctl —— 系统服务日志（systemd 时代的主力）

域控上跑的服务（诊断服务、网络管理、OTA 守护进程）日志都在这里：

```bash
journalctl -u diagd.service -f                    # 实时跟踪某个服务（-f 类似 tail -f）
journalctl -u diagd.service --since "10:00" --until "11:00"   # 只看故障时段
journalctl -k                                     # 只看内核日志
journalctl -p err                                 # 只看 error 及以上级别
```

**和 dmesg 的分工**：dmesg 看"硬件/内核层"，journalctl 看"应用/服务层"。

### 3. adb logcat —— Android 车机的命根子 ⭐

Android 车机（IVI）测试几乎离不开 adb：

```bash
adb devices                          # 确认设备连上了（没设备先查这个）
adb logcat -v time > log.txt         # 带时间戳抓全量日志存文件
adb logcat *:E                       # 只看 Error 级别
adb logcat -s "MyApp"                # 只看指定 TAG
adb shell dumpsys meminfo com.xxx    # 看某 APP 内存占用
adb pull /data/logs ./logs           # 把设备里的日志拉回电脑
adb reboot                           # 重启设备
```

**APP 崩溃/ANR 排查套路**：

```bash
adb logcat -v time > test_log.txt &      # 后台开始抓
adb shell monkey -p com.xxx -v 50000     # 用 monkey 随机压测 5 万次操作
# 跑完后在 test_log.txt 里搜：
grep -iE "FATAL|ANR|crash" test_log.txt
```

> **踩坑记录**：logcat 全量日志涨得非常快，长时间稳定性测试一定要重定向到文件再事后 grep，别盯着滚屏看——等你看到崩溃关键字，它早滚没了。

## 二、性能监控与压力测试

### 1. 看资源：top / free / vmstat / iostat

```bash
top                 # CPU/内存实时占用，按 1 看每个核
free -h             # 内存总量/已用/可用（-h 人类可读）
vmstat 1            # 每秒刷一行：CPU、内存、IO 趋势
iostat -x 1         # 磁盘 IO 利用率（DVR 录像场景常看）
```

### 2. 内存泄漏怎么判断？

单个时间点的内存占用说明不了什么。**方法**：`free -h` 每小时记一次，连续跑 24 小时稳定性测试，如果 `used` **单调上涨、测试结束后不回落**，基本坐实泄漏。把数据贴给开发，比一百句"感觉越用越卡"都有力。

### 3. stress-ng —— 主动制造压力

```bash
stress-ng --cpu 4 --io 2 --vm 2 --vm-bytes 512M --timeout 60s
# 打满4核CPU + 2路IO + 2路内存加压，持续60秒
```

**测试用途**：验证"高负载下车机还能不能正常交互"——导航在算路、DVR 在录像、语音在识别的时候，空调调节还灵不灵？压上去再看。

## 三、接口与云端测试

### 1. curl —— HTTP 接口测试

T-Box 云端接口、车机本地 HTTP API，不用写代码就能测：

```bash
curl -X POST http://192.168.1.10:8080/api/diagnostic \
  -H "Content-Type: application/json" \
  -d '{"vin":"TEST123","cmd":"read_dtc"}'
```

返回什么、状态码多少、耗时多久，一眼看到。接口自动化的第一步永远是先用 curl 手动调通。

### 2. mosquitto_pub / mosquitto_sub —— MQTT 测试

车云通信常用 MQTT 协议（T-Box 上报车况、云端下发指令）：

```bash
sudo apt install mosquitto-clients

# 订阅：车上报了什么（# 是通配符，-v 显示主题名）
mosquitto_sub -h 192.168.1.10 -t "vehicle/status/#" -v

# 发布：模拟云端下指令
mosquitto_pub -h 192.168.1.10 -t "vehicle/cmd" -m "restart"
```

一边 sub 一边 pub，车云链路通不通、消息格式对不对，当场验证。

## 四、综合实战：一个真实排障案例

**故障现象**：路测反馈"车机偶发卡死，几分钟后自动恢复"。

一个有条理的排查过程长这样：

```bash
# 1. 复现期间抓系统服务日志，看故障时段有没有服务崩溃重启
journalctl --since "14:00" --until "15:00" -p err

# 2. 看内核日志有没有硬件层异常（内存耗尽 OOM、看门狗触发）
dmesg | grep -iE "error|oom|watchdog"

# 3. 如果是 Android 车机，抓 logcat 找 ANR
adb logcat -v time > log.txt &
# 复现后：
grep -iE "ANR|FATAL" log.txt

# 4. 怀疑内存泄漏 → 每小时记录内存
watch -n 3600 'free -h >> /tmp/mem.log'

# 5. 怀疑高负载触发 → 主动加压复现
stress-ng --cpu 4 --timeout 300s
```

**这个案例的重点不是命令本身，而是思路**：先锁定故障时间段 → 分层看日志（服务层/内核层/APP层）→ 形成假设（泄漏？负载？）→ 主动复现验证。命令只是工具，**排查思路才是值钱的部分**。

## 练一练

::: details 练习 1：只想看 logcat 里级别为 Error 的日志，怎么写？
```bash
adb logcat *:E
# 星号代表所有 TAG，:E 表示只看 Error 及以上
```
:::

::: details 练习 2：怀疑某服务内存泄漏，写出你的验证方案（说思路即可）
1. `free -h` 或 `adb shell dumpsys meminfo com.xxx` 定时记录（如每小时一次）
2. 保持业务运行足够长时间（几小时到几天）
3. 观察内存是否单调增长、空闲时不回落
4. 是 → 附数据提 bug；否 → 排除该假设
:::

::: details 练习 3：要验证"云端下发 restart 指令后 T-Box 能收到"，用 MQTT 工具怎么测？
```bash
# 测试机订阅 T-Box 会监听的指令主题
mosquitto_sub -h <T-Box_IP> -t "vehicle/cmd" -v
# 另开窗口模拟云端发布
mosquitto_pub -h <T-Box_IP> -t "vehicle/cmd" -m "restart"
# sub 窗口收到 restart 即链路通
```
:::

## 面试高频问答

**Q：车机 APP 崩溃你怎么抓证据？**
A：`adb logcat -v time` 重定向到文件后台抓，复现后用 `grep -iE "FATAL|ANR|crash"` 定位，连同时间戳和复现步骤一起提单。

**Q：dmesg 和 journalctl 有什么区别？**
A：dmesg 是内核环形缓冲区，看硬件和驱动层（CAN 控制器、网卡、USB）；journalctl 是 systemd 日志系统，看应用服务层，支持按服务、时间段、级别过滤。排查时分层使用。

**Q：怎么验证车机高负载下的稳定性？**
A：stress-ng 把 CPU/内存/IO 打满（模拟导航+DVR+语音并发场景），然后操作核心功能验证响应，同时 top 观察是否有进程异常占用，跑完后 free 看内存是否正常释放。

## 小结

- 日志三件套：`dmesg`（内核层）、`journalctl`（服务层）、`adb logcat`（Android APP 层），分层排查
- 性能四件套：`top`、`free`、`vmstat`、`iostat`；内存泄漏靠**长时间趋势**判断
- 接口两件套：`curl`（HTTP）、`mosquitto_pub/sub`（MQTT）
- 最重要的不是背命令，是**"定时段 → 分层看 → 提假设 → 做复现"**的排查方法论
- 到这里，车载测试 Linux 实战三篇完结。建议把每篇的"练一练"都在自己的环境里真敲一遍——看十遍不如敲一遍
