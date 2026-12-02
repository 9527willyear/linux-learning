# find 查找文件

`find = 查找`

按名字、时间、大小、类型**在目录树里找文件**。"测试日志存在哪了""哪些文件 7 天没动过""大文件把磁盘撑满了，凶手是谁"——都找它。

## 基本用法

```shell
find /var/log -name "*.log"        # 按名字找（* 通配符）
find . -name "*.txt"               # . = 当前目录
find / -name "config.yaml" 2>/dev/null   # 全盘找（2>/dev/null 屏蔽权限报错）
find . -iname "*.LOG"              # -iname 忽略大小写
```

## 按条件找（进阶核心）

```shell
# 按时间（mtime = 修改时间，单位天）
find /var/log -mtime +7            # 7 天前修改的（旧文件）
find . -mtime -1                   # 1 天内改过的（今天动的）

# 按大小
find / -size +100M 2>/dev/null     # 找大于 100M 的（查磁盘杀手）

# 按类型
find . -type f                     # 只要文件（f）
find . -type d                     # 只要目录（d）

# 组合：7天前 + 是文件 + log结尾
find /var/log -type f -name "*.log" -mtime +7
```

## 找到之后干什么（-exec 与 xargs）

```shell
# 方式一：find 自带的 -exec
find /var/log -name "*.log" -mtime +7 -exec rm {} \;
# {} = 找到的文件；\; = 命令结束标记

# 方式二：交给 xargs（详见 xargs 页）
find /var/log -name "*.log" -mtime +7 | xargs rm -f
```

## 实战场景（车载测试）

```bash
# 场景1：磁盘满了，找出罪魁（大于500M的文件）
find / -type f -size +500M 2>/dev/null -exec ls -lh {} \;

# 场景2：自动清理旧日志（配合 crontab 每天执行）
find /data/logs -name "*.log" -mtime +7 -delete

# 场景3：找今天产生的测试报告
find /home/user -name "*.html" -mtime -1

# 场景4：批量改配置文件里的 IP
find ./conf -name "*.conf" | xargs sed -i.bak 's/192.168.1.10/10.0.0.10/g'
```

## 踩坑记录

- 全盘搜索 `find /` 会刷一堆 "Permission denied"——加 `2>/dev/null` 屏蔽
- `-mtime +7` 是"**7 天之前**"（超过 7 天），`-7` 是"7 天以内"——方向记反是最高频错误
- `-delete` 和 `-exec rm` **不可逆**，先不带删除跑一遍看清单
- 文件名带空格时配 xargs 要用 `-print0 | xargs -0`

## 练一练

::: details 练习 1：找出 /var/log 下所有大于 10M 的日志文件
```shell
find /var/log -type f -name "*.log" -size +10M
```
:::

::: details 练习 2：删除 /tmp 下 3 天前的所有 .tmp 文件（要求先确认）
```shell
find /tmp -name "*.tmp" -mtime +3          # 先看清单
find /tmp -name "*.tmp" -mtime +3 -delete  # 确认后删
```
:::

## 面试高频问答

**Q：find 按时间查找怎么写？**
A：`-mtime +N`（N 天前）、`-mtime -N`（N 天内）、`-mtime N`（正好第 N 天）。还有 `-mmin`（分钟级）、`-atime`（访问时间）、`-ctime`（状态改变时间）。

**Q：怎么找大文件？**
A：`find / -type f -size +500M 2>/dev/null`，配 `-exec ls -lh {} \;` 看大小。磁盘排查也可先 `df -h` 定位分区，再 `du -sh /*` 逐层下钻。

**Q：find 和 grep 的区别？**
A：find 按**文件属性**（名字/时间/大小）找文件；grep 按**文件内容**搜文本。常组合：find 找到文件，grep 搜内容（`find ... | xargs grep 关键词`）。

## 小结

- 三条件组合：`-name` 名字、`-mtime` 时间、`-size` 大小、`-type` 类型
- 处理结果：`-exec cmd {} \;` 或 `| xargs cmd`
- 删除前先裸跑一遍看清单
- 全盘搜加 `2>/dev/null`
