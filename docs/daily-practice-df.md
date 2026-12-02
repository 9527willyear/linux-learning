# df 与 du 磁盘空间

`df = disk free（磁盘剩余）` / `du = disk usage（磁盘占用）`

**磁盘满了**是测试环境的头号事故（日志写爆、抓包塞满）。这对兄弟的分工：`df` 看"哪个分区满了"，`du` 找"分区里谁占的"。

## 一、df：分区级总览

```shell
df -h
```

```
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        50G   45G  2.8G  95% /
```

| 列 | 含义 |
|---|---|
| `Use%` | **使用率——90% 以上要警惕，95% 以上随时炸** |
| `Avail` | 剩余可用空间 |
| `Mounted on` | 挂载点（`/` 根分区、`/boot` 等） |

> `-h` = 人类可读（G/M 显示），不加 -h 显示的是块数，没人看得懂。记死：**df 永远带 -h**。

## 二、du：目录级下钻

发现 `/` 满了之后，逐层找凶手：

```shell
# 看当前目录下各子项的占用（一层）
du -sh ./*

# 从根开始找（权限报错屏蔽掉）
du -sh /* 2>/dev/null | sort -rh | head -10

# 找到了大目录，继续下钻
du -sh /var/log/* | sort -rh | head
```

- `-s` 汇总（只要总数，不列每个文件）
- `-h` 人类可读
- 配 `sort -rh` 从大到小排

## 实战场景（车载测试）

```bash
# 场景1：标准排障流程——域控报存储不足
df -h                                   # ① 哪个分区满了？（比如 / 95%）
du -sh /* 2>/dev/null | sort -rh | head # ② 哪个目录最大？（比如 /var）
du -sh /var/log/* | sort -rh | head     # ③ 下钻到具体目录/文件

# 场景2：长时间抓包前，确认磁盘够不够
df -h /tmp
# 剩 2G，iperf/tcpdump 抓 1 小时约 X百M——够不够心里有数

# 场景3：定时监控磁盘（防半夜写爆）
# crontab 加一行：
# */30 * * * * df -h | awk '$5+0 > 90 {print}' >> /tmp/disk_alarm.log

# 场景4：删了大文件空间没释放
df -h                          # 还是满的？
sudo lsof | grep deleted       # 有进程拽着已删除的文件（见 lsof 页）
```

## 踩坑记录

- **df 看分区，du 看目录**——`du -sh /` 能把整个系统扫一遍（很慢），别搞错对象
- 删除文件空间不释放：文件被进程打开着，见 [lsof 页](./daily-practice-lsof.md) 的 `grep deleted` 场景
- `du -sh ./[!.]*` 才能看到隐藏目录的占用（`.` 开头的目录 `*` 匹配不到）
- 清理日志推荐 `> app.log`（清空保留文件）而不是 `rm`（被占用的文件 rm 了也不释放空间）

## 练一练

::: details 练习 1：找出根分区下占用最大的前 5 个目录
```shell
du -sh /* 2>/dev/null | sort -rh | head -5
```
:::

::: details 练习 2：df 显示 /var 满了，写出你的处理流程
```shell
du -sh /var/* 2>/dev/null | sort -rh | head     # 定位大户（多半是 log）
du -sh /var/log/* | sort -rh | head             # 继续下钻
# 清理：旧日志 rm；被占用的日志用 > 清空
# 顺手加 crontab 定时清理防复发
```
:::

## 面试高频问答

**Q：磁盘满了怎么排查？**
A：`df -h` 定位满的分区 → `du -sh 目录/* | sort -rh` 逐层下钻找大文件/目录 → 清理（旧日志、临时文件）。删了文件空间没释放就用 `lsof | grep deleted` 找占用进程。根治靠日志轮转（logrotate）或 crontab 定时清理。

**Q：df 和 du 的区别？**
A：df 从文件系统层面看分区整体用量（快）；du 遍历目录逐个文件统计（慢但精确到目录）。df 报满但 du 加起来不够数？差额多半是被删除但仍被进程占用的文件（lsof 查）。

**Q：怎么防止日志把磁盘写爆？**
A：三层防御——① logrotate 日志轮转；② crontab 定时清理旧文件（`find ... -mtime +7 -delete`）；③ 监控告警（crontab 定期检查 df，超阈值记录/通知）。

## 小结

- `df -h` 定位分区 → `du -sh` 下钻找凶手，`sort -rh` 排序
- Use% 超 90% 警惕；删文件不释放找 `lsof | grep deleted`
- 清日志用 `> 文件` 清空比 rm 安全
- 根治三件套：logrotate、crontab 清理、监控告警
