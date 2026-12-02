# free 查看内存

`free = 空闲`

看内存还剩多少。车机越跑越卡、服务莫名被杀（OOM），第一个该看的命令。一行输出，但**看懂它有个关键诀窍**。

## 基本用法

```shell
free -h          # -h 人类可读（G/M），不加显示的是 KB
```

## 输出解读（关键在这）

```
               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       1.5Gi       500Mi       100Mi       1.8Gi       2.0Gi
Swap:          1.0Gi          0Ki       1.0Gi
```

**新人最大的误区**：看 `free` 列只有 500M 就喊"内存不够了"。错！

- Linux 会把空闲内存拿去做缓存（`buff/cache`），**这部分随时可以让出来**
- 真正"还能用的"是 **`available` 列**（2.0G）——看这个
- `Swap` 的 used 不为 0 且持续增长 = 物理内存真的紧张了

## 实战场景（车载测试）

```bash
# 场景1：车机卡顿——先看内存是不是快没了
free -h
# available 很小 + swap used 在涨 = 内存不足实锤

# 场景2：内存泄漏判断——看趋势，不看单点
watch -n 3600 'free -h >> /tmp/mem.log'
# 每小时记一次，24 小时后看 used 是否单调上涨不回落

# 场景3：服务"莫名被杀"——验证是不是 OOM
free -h                                   # 内存紧张？
dmesg -T | grep -i "out of memory"        # 有 OOM 记录 = 实锤（见 dmesg 页）

# 场景4：压测结束验证资源是否释放
stress-ng --vm 2 --vm-bytes 512M --timeout 60s
# 压测中 free 看 used 冲高；停掉后再 free，used 应回落
```

## 踩坑记录

- `free` 列小 ≠ 内存不足，**看 `available`**（这是 Linus 社区专门为纠正这个误解加的列）
- swap 用了不代表马上出问题，但 `si/so` 持续有值（见 [vmstat 页](./daily-practice-vmstat-iostat.md)）说明在拿磁盘当内存，性能会崩
- 嵌入式设备经常没开 swap——内存耗尽直接 OOM 杀进程，没有缓冲
- 单次看没意义，泄漏判断要**长时间趋势**数据

## 练一练

::: details 练习 1：判断当前系统内存是否真的紧张
```shell
free -h
# 看 available 列（不是 free 列）；再看 Swap 的 used 是否为 0
```
:::

::: details 练习 2：写出一个 24 小时内存趋势监控方案
```shell
# 方式一：watch + 重定向
nohup watch -n 3600 'free -h >> /tmp/mem.log' > /dev/null 2>&1 &
# 方式二：crontab 每小时执行
# 0 * * * * free -h >> /tmp/mem.log
```
:::

## 面试高频问答

**Q：free 命令怎么看？内存够不够看哪列？**
A：看 `available` 列（可回收缓存也算可用），不是 `free` 列。Linux 会把空闲内存做 buff/cache，需要时释放，所以 free 小不代表不足。还要结合 Swap 使用量和 vmstat 的 si/so 是否有持续换页。

**Q：怎么判断内存泄漏？**
A：单点数据不能判断，看趋势——定时记录 free（或具体进程的 RSS），业务运行期间 used/进程内存单调上涨、空闲时不回落，就是泄漏的特征。附上趋势数据提单最有说服力。

**Q：OOM 是什么？怎么确认发生过？**
A：内存耗尽时内核的 OOM Killer 会选进程杀掉保命。确认：`dmesg -T | grep -i oom` 或 `journalctl -k | grep -i oom`，里面会写明杀了哪个进程。

## 小结

- `free -h`，看 **available** 别看 free
- swap 涨 + si/so 有值 = 真紧张
- 泄漏判断靠趋势：watch/crontab 定时记录
- 服务被杀先查 `dmesg | grep -i oom`
