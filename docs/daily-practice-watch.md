# watch 定时重复执行

`watch = 监视`

**每隔几秒自动重跑一次命令**，全屏显示最新结果——不用手动一遍遍敲。盯进度、盯资源、盯日志增长，把它开在一个窗口里就行。

## 基本用法

```shell
# 每 2 秒（默认）看一次内存
watch free -h

# 每 1 秒看一次磁盘（-n 指定间隔秒数）
watch -n 1 df -h

# 高亮显示变化的部分（-d = differences，精髓！）
watch -d -n 1 'cat /sys/class/thermal/thermal_zone0/temp'

# 退出：Ctrl+C
```

## 实战场景（车载测试）

```bash
# 场景1：压测时盯内存变化
stress-ng --cpu 4 --vm 2 --vm-bytes 512M --timeout 300s &
watch -n 2 free -h
# 内存数字实时跳动，压测停后看是否回落

# 场景2：长时间测试，每小时记录一次资源趋势（配合重定向）
watch -n 3600 'free -h >> /tmp/mem.log'
# 人不用守着，数据自动积累——内存泄漏判断就靠这种趋势数据

# 场景3：盯日志文件的增长速度（抓包/写日志是否在正常进行）
watch -n 5 'ls -l /var/log/'

# 场景4：盯 CAN 通道状态变化
watch -n 2 'ip -s link show can0'
# 看 RX/TX 包数和错误计数是否增长
```

## 和"循环"的对比

```shell
# 不用 watch 的土办法：
while true; do free -h; sleep 2; done

# watch 更优雅：自动清屏、显示时间、可高亮变化
watch -d -n 2 free -h
```

## 踩坑记录

- 命令含管道/重定向时**要加引号**：`watch -n 2 'free -h | grep Mem'`，不加引号管道会被 shell 先解释掉
- 间隔别设太短：`-n 0.1` 之类的会给系统添负担，观测本身就影响了被测对象（观察者效应）
- watch 是全屏程序，输出太多的命令不适合（屏幕装不下会截断）

## 练一练

::: details 练习 1：每 5 秒观察一次内存使用，并要求高亮变化的数字
```shell
watch -d -n 5 free -h
```
:::

::: details 练习 2：如何每 10 秒把磁盘使用情况追加记录到文件（后台持续记录）？
```shell
nohup watch -n 10 'df -h >> /tmp/disk.log' > /dev/null 2>&1 &
# watch 负责定时，>> 负责追加，nohup & 负责断线不停
```
:::

## 面试高频问答

**Q：watch 命令是干什么的？**
A：周期性重复执行一条命令并全屏刷新显示结果。`-n` 设间隔，`-d` 高亮变化。监控场景常用：盯内存、盯磁盘、盯服务状态。

**Q：怎么持续监控内存泄漏趋势？**
A：实时盯：`watch -n 5 free -h`；留档分析：`watch -n 3600 'free -h >> mem.log'` 每小时记录一次，跑 24 小时后看 used 是否单调增长不回落——有趋势数据才能下泄漏结论。

## 小结

- `watch -n 秒数 '命令'`：定时重跑 + 全屏刷新
- `-d` 高亮变化，盯数字跳动神器
- 留档趋势：watch + `>> 文件`，长测试自动积累数据
- 含管道记得加引号
