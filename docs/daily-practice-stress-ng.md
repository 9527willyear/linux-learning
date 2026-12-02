# stress / stress-ng 压力测试

`stress-ng = stress next generation（压力测试·新一代）`

主动把 CPU、内存、磁盘 IO **打满**，验证系统在高负载下稳不稳。稳定性测试、高负载复现故障的标准工具（stress 是老版本，stress-ng 功能全得多，直接用 ng）。

```shell
sudo apt install stress-ng
```

## 先理解：为什么测试要"自找麻烦"

正常环境下功能都好好的，用户环境里却偶发卡死——因为真实场景里**设备是同时在干很多事的**（导航+录像+语音+网络）。测试要主动制造这种"忙不过来"的状态，看系统扛不扛得住、忙完能不能恢复。这就是压力测试。

## 基本用法

```shell
# 打满 4 个 CPU 核，持续 60 秒
stress-ng --cpu 4 --timeout 60s

# CPU + 内存 + 磁盘一起压（模拟真实高负载）
stress-ng --cpu 4 --vm 2 --vm-bytes 512M --io 2 --timeout 60s

# 压完输出指标报告（操作数、耗时等）
stress-ng --cpu 4 --timeout 60s --metrics-brief
```

| 参数 | 含义 |
|---|---|
| `--cpu N` | 启 N 个进程疯狂运算 |
| `--vm N` | 启 N 个进程操作内存 |
| `--vm-bytes 512M` | 每个内存进程用 512M |
| `--io N` | 启 N 个进程疯狂读写磁盘 |
| `--timeout 60s` | 持续多久（**不加就一直压，别忘了加！**） |

## 实战场景（车载测试）

```bash
# 场景1：域控高负载稳定性测试
stress-ng --cpu 4 --io 2 --vm 2 --vm-bytes 512M --timeout 3600s &
# 后台压 1 小时，期间操作核心功能验证响应是否正常

# 场景2：复现"偶发卡死"——怀疑是高负载触发
stress-ng --cpu 0 --timeout 300s
# --cpu 0 = 有多少核压多少核，直接拉满
# 同时观察：vmstat 1（看趋势）+ 操作功能复现故障

# 场景3：压测结束后验证资源是否正常释放
free -h
# 停止压测后内存应回落；不回落 → 可能有泄漏，结合之前的记录对比
```

## 踩坑记录

- **不加 `--timeout` 会一直压下去**，直到你手动 kill——别把测试机压死回不了命令
- `--vm-bytes` 写太大（超过物理内存）会触发 swap 甚至 OOM，系统可能直接卡死——压内存要留余量
- 在**被测设备**上压测和在工作机上压测是两回事，别把压力打在自己记录数据的那台机器上
- 压测时本机操作变卡是**正常现象**（这正是压测的目的），别误判成 bug

## 练一练

::: details 练习 1：对系统做 30 秒 CPU 压力测试，同时用 vmstat 观察
```shell
# 终端1
vmstat 1
# 终端2
stress-ng --cpu 2 --timeout 30s
# 观察 vmstat 的 us 列冲高、r 列上升
```
:::

::: details 练习 2：压测时要验证"高负载下服务是否正常"，写出完整操作
```shell
# 1. 后台启动压力（记时 5 分钟）
stress-ng --cpu 4 --timeout 300s &
# 2. 前台验证服务/功能
curl -s http://192.168.1.10:8080/api/health
# 3. 压测结束后确认资源释放
free -h
```
:::

## 面试高频问答

**Q：怎么做系统的压力/稳定性测试？**
A：stress-ng 按维度加压（`--cpu` 算力、`--vm` 内存、`--io` 磁盘），`--timeout` 控制时长，期间操作业务功能验证正常，同时用 vmstat/top 观察趋势，结束后确认资源释放。长时间稳定性测试配合 nohup 后台跑。

**Q：stress 和 stress-ng 的区别？**
A：stress 是老工具，只能简单压 CPU/内存/IO；stress-ng 是重写版，有 200+ 种压测方式（socket、fork、缓存等），支持指标报告（--metrics）。新项目用 stress-ng。

**Q：压力测试时要观察什么？**
A：压测中——业务功能是否正常响应、vmstat 的 r/wa/si/so 趋势；压测后——CPU/内存是否回落正常（free -h）、dmesg 有没有 OOM 或硬件报错、服务有没有崩溃记录（journalctl）。

## 小结

- 三维加压：`--cpu`（算力）、`--vm`（内存）、`--io`（磁盘）
- 永远记得 `--timeout`，长任务配 `nohup &`
- 压测三看：看中（业务正常吗）、看后（资源回落吗）、看日志（dmesg/journalctl 有异常吗）
- 观测配合：[vmstat/iostat](./daily-practice-vmstat-iostat.md)、[top](./daily-practice-top.md)
