# journalctl 系统服务日志

`journalctl = journal（日志）+ ctl（控制）`

查看 **systemd 日志系统**（journal）的工具。现代 Linux 发行版上，所有服务的启动、停止、报错日志都归它管——它是排查"某个服务为什么挂了"的第一工具。

## 先理解：它和传统日志文件有什么不同

以前看日志是 `cat /var/log/xxx.log`。systemd 时代，日志被统一收进一个**带索引的二进制日志库**，journalctl 负责查询。好处：

- 不用记每个服务的日志文件在哪，`journalctl -u 服务名` 直接看
- 可以按时间、级别、服务**组合过滤**（传统 cat + grep 做不到这么精确）
- 重启后日志还在（配置了持久化的话），dmesg 那种环形缓冲区会丢

## 基本用法

```shell
# 查看全部日志（从最早的开始，自动分页，q 退出）
journalctl

# 看最新的 100 行
journalctl -n 100

# 实时跟踪新日志（最常用，类似 tail -f）
journalctl -f

# 看本次开机以来的日志
journalctl -b

# 看上一次开机的日志（系统刚重启过，查重启原因时用！）
journalctl -b -1
```

## 按服务过滤（核心技能）

```shell
# 只看某个服务的日志
journalctl -u sshd.service

# 服务名 + 实时跟踪（排障标准姿势）
journalctl -u diagd.service -f

# 多个服务一起看
journalctl -u nginx.service -u mysql.service
```

## 按时间和级别过滤

```shell
# 按时间段（排查"下午 2 点到 3 点的故障"）
journalctl --since "14:00" --until "15:00"
journalctl --since "2025-11-28 14:00:00"
journalctl --since "1 hour ago"        # 最近一小时

# 按级别（0=emerg 最严重 … 7=debug）
journalctl -p err          # 只看 error 及以上
journalctl -p warning..err # 区间写法

# 只看内核消息（效果和 dmesg 类似）
journalctl -k
```

## 实战场景（车载测试）

```shell
# 场景1：域控上的诊断服务刷写失败 —— 看它的服务日志
journalctl -u diagd.service -n 200

# 场景2：服务总是自动重启 —— 看重启原因和时间点
journalctl -u myservice.service | grep -iE "failed|exit|restart"

# 场景3：故障发生在路测下午 —— 锁定时段细看
journalctl --since "2025-11-28 14:30" --until "2025-11-28 14:45"

# 场景4：日志占了多少磁盘？（域控存储小，要留意）
journalctl --disk-usage
# 太大就清理：sudo journalctl --vacuum-size=100M
```

## 踩坑记录

- **重启后日志没了？** 有些系统默认把 journal 存在内存（`/run/log/journal`），重启即清空。需要持久化就建目录 `/var/log/journal` 并重启 systemd-journald
- `journalctl` 不带参数从头翻，内容可能**非常多**——养成加 `-n`、`-f`、`--since` 的习惯
- 服务名写错不会报错，只是**显示空**。用 `systemctl list-units --type=service` 先确认服务名

## 练一练

::: details 练习 1：实时跟踪 ssh 服务的日志，然后另开窗口登录一次，观察输出
```shell
journalctl -u sshd.service -f
# 另开终端执行 ssh localhost 或从别的机器登录
# 能看到 login 相关日志实时滚出
```
:::

::: details 练习 2：查出今天所有 error 级别以上的日志
```shell
journalctl --since today -p err
```
:::

## 面试高频问答

**Q：journalctl 和 dmesg 的区别？**（最高频）
A：分层不同。dmesg 只有内核消息（硬件、驱动）；journalctl 是 systemd 统一日志，包含所有系统服务和应用的日志，支持持久化、按服务/时间/级别组合过滤。排障思路：应用问题先 journalctl，怀疑硬件驱动再 dmesg。

**Q：系统重启后怎么查重启原因？**
A：`journalctl -b -1` 看上一次开机的日志，重点关注结尾处；再配合 `last reboot` 确认重启时间点；如果结尾戛然而止没有正常关机日志，多半是掉电或内核 panic。

**Q：怎么只看某个服务最近一小时的报错？**
A：`journalctl -u 服务名 --since "1 hour ago" -p err`

## 小结

- 三把钥匙：`-u 服务名`（看哪个）、`--since/--until`（看哪段）、`-p 级别`（看多严重）
- 实时排障标配：`journalctl -u xxx -f`
- 系统重启查原因：`journalctl -b -1`
- 内核层的事别找它，找 [dmesg](./daily-practice-dmesg.md)
