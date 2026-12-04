# sort 排序

`sort（排序）`

对文本行排序。单独用是基本功，**真正发光是在管道里**：`grep 筛出来 → sort 排好 → uniq 统计`，这是日志分析的黄金组合。

## 基本用法

```shell
sort file.txt           # 按字母顺序排序（默认按字符）
sort -r file.txt        # 倒序（reverse）
sort -n numbers.txt     # 按数字大小排序（重点！）
sort -u file.txt        # 排序+去重
```

## -n 为什么必须单独讲（最大坑点）

默认排序是**按字符**比，不是按数值比：

```
$ sort numbers.txt        $ sort -n numbers.txt
1                         1
10                        2
2                         10
```

字符比较下 `"10" < "2"`（因为第一个字符 1 < 2）。**只要排数字，必加 `-n`**，否则结果一定是错的。

## 高频参数

```shell
sort -k 2 file.txt          # 按第 2 列排序（默认空格分隔）
sort -t: -k 3 -n /etc/passwd  # -t 指定分隔符为 :，按第 3 列（UID）数字排序
sort -rn file.txt           # 数字倒序（最常用组合：找最大的排最前）
sort -u file.txt            # 去重
```

按列排序实战（passwd 按 UID 排）：

```shell
$ sort -t: -k 3 -n /etc/passwd | head -3
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
bin:x:2:2:bin:/bin:/usr/sbin/nologin
```

## 黄金组合（背下来）

```shell
# ① 统计每个 IP 的访问次数，按次数从高到低排（日志分析第一名场面）
grep -oE '[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+' access.log | sort | uniq -c | sort -rn | head

# ② 统计日志中各状态码出现次数
grep -oE ' [0-9]{3} ' access.log | sort | uniq -c | sort -rn

# ③ 找日志里出现最多的错误类型
grep ERROR app.log | awk '{print $5}' | sort | uniq -c | sort -rn | head
```

**组合逻辑**：`sort`（相同的排一起）→ `uniq -c`（相邻去重并计数）→ `sort -rn`（按计数从大到小）→ `head`（取前几名）。

## 实战场景

```bash
# 场景1：找出访问最频繁的前 10 个 IP（排查异常来源）
grep -oE '^[0-9.]+' access.log | sort | uniq -c | sort -rn | head -10

# 场景2：两份配置清单对比前先排序（diff 要求输入有序）
sort old_config.txt > a.txt && sort new_config.txt > b.txt && diff a.txt b.txt

# 场景3：车载路测日志按时间戳排序（多路日志合并后乱序）
sort -t' ' -k1,2 merged.log > sorted.log
```

## 踩坑记录

- 排数字忘加 `-n`：**错误排行榜第一名**，结果看似排了其实是乱的
- `uniq` 只能去**相邻**的重复行——所以必须先 sort 再 uniq，顺序反了去重无效
- 按列排序时分隔符不对整列错位：空格分隔的日志要小心连续空格（awk 更稳）
- 大文件排序默认用磁盘临时文件，内存不够不会崩，但会慢——正常现象

## 练一练

::: details 练习 1：把成绩文件按分数从高到低排列
```shell
sort -rn scores.txt        # -n 数值 + -r 倒序
```
:::

::: details 练习 2：统计 access.log 中出现次数最多的前 5 个 IP
```shell
grep -oE '^[0-9.]+' access.log | sort | uniq -c | sort -rn | head -5
```
:::

## 面试高频问答

**Q：sort 按数字排序注意什么？**
A：必须加 `-n`。默认按字符序排，`10` 会排在 `2` 前面。

**Q：`sort | uniq -c | sort -rn` 这个组合在干什么？**
A：先排序让相同行相邻 → uniq -c 统计每行出现次数 → 再按计数数字倒序。日志统计（IP、状态码、错误类型排行）的标准套路。

**Q：uniq 去重前为什么要先 sort？**
A：uniq 只比较**相邻行**，相同行不相邻就去不掉。先 sort 把相同行聚到一起，uniq 才有效。

## 小结

- 排数字必加 `-n`，倒序加 `-r`，去重加 `-u`
- 按列排序：`-t` 定分隔符 + `-k` 定列号
- 黄金组合：`sort | uniq -c | sort -rn | head` = 排行榜
- uniq 前置条件：必须先 sort
