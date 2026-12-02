# vmstat 与 iostat 系统性能观测

`vmstat = virtual memory statistics` / `iostat = IO statistics`

一对好兄弟：系统**变慢**了，是 CPU 忙、内存不够、还是磁盘扛不住？`vmstat` 看全局趋势，`iostat` 专看磁盘。两个都来自 `sysstat`/procps 工具集。

```shell
# 安装（iostat 在 sysstat 包里）
sudo apt install sysstat
```

## 一、vmstat：每秒一行，看系统"生命体征"

```shell
vmstat 1        # 每 1 秒刷一行，Ctrl+C 停
vmstat 1 10     # 刷 10 次自动停
```

### 输出解读（重点，面试会考）

```shell
$ vmstat 1
procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 2  0      0 204800 102400 512000    0    0    10    25  300  500 15  5 78  2  0
```

| 列 | 含义 | 异常信号 |
|---|---|---|
| `r` | 排队等 CPU 的进程数 | **持续 > CPU 核数 = CPU 不够用了** |
| `b` | 等 IO 的阻塞进程数 | 持续不为 0 = IO 瓶颈 |
| `swpd` | 已用的交换分区（KB） | 不为 0 说明内存紧张过 |
| `si`/`so` | 每秒换入/换出 swap | **持续不为 0 = 内存严重不足**，系统在用磁盘冒充内存，巨慢 |
| `bi`/`bo` | 每秒磁盘读/写块数 | 结合 iostat 分析 |
| `us` | 用户态 CPU 占比 | 应用忙 |
| `sy` | 内核态 CPU 占比 | 系统调用/驱动忙 |
| `id` | 空闲 CPU 占比 | 接近 0 = CPU 打满 |
| `wa` | **等 IO 的 CPU 占比** | **持续高 = 磁盘/存储瓶颈**（不是 CPU 的锅！） |
| `st` | 被虚拟机偷走的 CPU | 虚拟机环境才有意义 |

### 一句话诊断口诀

- `us` 高 → 应用算得猛（正常业务或死循环）
- `wa` 高 → 磁盘慢（去看 iostat）
- `si/so` 有值 → 内存不够（去看 free 和进程）

## 二、iostat：磁盘 IO 的"体检报告"

```shell
iostat -x 1     # 扩展模式，每秒刷一行（-x 才有详细指标）
```

### 输出解读

```shell
Device    r/s    w/s   rkB/s   wkB/s  await  %util
sda       5.0  120.0    80.0  4800.0   12.5   95.2
```

| 列 | 含义 | 异常信号 |
|---|---|---|
| `r/s`、`w/s` | 每秒读/写次数 | — |
| `rkB/s`、`wkB/s` | 每秒读/写数据量 | — |
| `await` | 每个 IO 平均等待毫秒数 | **持续几十上百 ms = 磁盘响应慢** |
| `%util` | 磁盘繁忙时间占比 | **长期接近 100% = 磁盘扛不住了** |

## 实战场景（车载测试）

```shell
# 场景1：DVR 行车记录仪场景 —— 录像写入是否把磁盘打满
iostat -x 1
# 看 wkB/s 是否持续高位、%util 是否接近 100%
# 磁盘写满了还继续写 → 录像丢帧、车机卡顿

# 场景2：车机卡顿，判断是 CPU 问题还是磁盘问题
vmstat 1
# us/sy 高 → CPU 瓶颈；wa 高 → 磁盘瓶颈（转 iostat 细查）

# 场景3：日志疯狂落盘场景 —— 确认磁盘是否成为瓶颈
iostat -x 1 | grep -E "sda|mmcblk"
# 域控常用 eMMC/SD 卡，写入寿命和速度都有限，要盯

# 场景4：内存是否不足（swap 起来没有）
vmstat 1
# si/so 列持续非 0 → 内存不够，在拿磁盘当内存用，车机必卡
```

## 踩坑记录

- vmstat/iostat 的**第一行是开机以来的平均值**，不是当前值——看趋势从第二行开始看
- `%util` 高 ≠ 一定有问题（顺序写快的磁盘高 util 也正常），要结合 `await` 一起看
- 域控常用 **eMMC**（显示为 `mmcblk0`），别只盯 `sda`
- 单独某一刻的数据没意义，**性能问题都要看一段时间的趋势**

## 练一练

::: details 练习 1：系统变慢，用一条命令初步判断瓶颈方向，并说明看什么列
```shell
vmstat 1
# r 高 → CPU 排队；wa 高 → 磁盘瓶颈；si/so 非 0 → 内存不足
```
:::

::: details 练习 2：如何确认磁盘是否被打满？
```shell
iostat -x 1
# 看 %util 是否长期接近 100%，await 是否飙高
# 注意第一行是历史平均值，从第二行看
```
:::

## 面试高频问答

**Q：系统负载高，怎么定位是哪类瓶颈？**
A：先 `top` 看是 CPU 还是内存；`vmstat 1` 看趋势——`r` 持续超过核数是 CPU 饱和，`si/so` 非 0 是内存不足在换页，`wa` 高是 IO 等待；IO 怀疑再 `iostat -x 1` 看 `%util` 和 `await`。分层定位，不乱猜。

**Q：vmstat 里 wa 高说明什么？怎么进一步排查？**
A：wa（IO wait）高说明 CPU 大量时间在等磁盘，瓶颈在存储不在计算。进一步用 `iostat -x 1` 看具体哪块盘、`%util` 和 `await`；再 `iotop` 或 `pidstat -d` 找是哪个进程在读写。

**Q：swap 的 si/so 一直不为 0 意味着什么？**
A：物理内存不足，内核在内存和磁盘之间倒腾数据（换页），性能会急剧下降。应该查内存占用大户（top 按 M 排序），加内存或优化应用，而不是忍着。

## 小结

- `vmstat 1` 看全局：`r`（CPU 排队）、`si/so`（内存换页）、`wa`（IO 等待）三列定方向
- `iostat -x 1` 看磁盘：`%util` + `await` 判断磁盘是否扛不住
- 第一行是历史平均，从第二行看起
- 性能问题看**趋势**，不看单点
