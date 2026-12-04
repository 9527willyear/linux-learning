# uniq 去重与计数

`uniq = unique（唯一）`

去掉重复的行。但要记住它的脾气：**只认相邻的重复行**——所以 uniq 几乎从不单独出场，永远跟在 sort 后面。

## 基本用法

```shell
sort file.txt | uniq          # 排序后去重（标准姿势）
sort file.txt | uniq -c       # 去重并统计每行出现次数（最常用）
sort file.txt | uniq -d       # 只看重复出现的行
sort file.txt | uniq -u       # 只看没重复过的行
```

## -c 计数演示（核心技能）

```
$ cat fruits.txt
apple
banana
apple
orange
banana
apple

$ sort fruits.txt | uniq -c
      3 apple        ← 出现 3 次
      2 banana
      1 orange
```

`-c` 把"哪些值、各出现几次"一次算清——这就是日志统计的基本功。

## 为什么必须先 sort（原理讲透）

uniq 的工作方式：**只看当前行和上一行一不一样**。

```
$ cat fruits.txt | uniq        ← 不排序直接用
apple        ← 第1个 apple
banana
apple        ← 又一个 apple（和上一行 banana 不同，照样输出）
orange
banana
apple        ← 去重失败！
```

相同的行没排在一起，uniq 就认不出它们重复。**`sort | uniq` 是不可拆散的组合。**

## 实战场景

```bash
# 场景1：日志里有多少种不同的错误码？各几次？
grep -oE 'ERR_[0-9]+' app.log | sort | uniq -c | sort -rn

# 场景2：找出暴力破解的 IP（失败登录超过 5 次的）
grep "Failed password" auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c | sort -rn | awk '$1 > 5'

# 场景3：检查配置清单里有没有重复项
sort config_list.txt | uniq -d        # 有输出 = 有重复

# 场景4：统计今天日志里每个小时产生了多少条记录
grep -oE '^[0-9-]+ [0-9]{2}' app.log | sort | uniq -c
```

## 踩坑记录

- 忘排序直接用 uniq：去重结果**漏而不报错**，最危险——数据错了你还以为对了
- `-c` 输出的计数列前面有空格，后续用 awk 处理时注意 `$1` 是计数、`$2` 才是内容
- `-d`（重复行）和 `-u`（唯一行）常常记反：d = duplicated（重复的），u = unique（仅此一份的）

## 练一练

::: details 练习 1：统计 fruits.txt 里每种水果出现次数，按次数从多到少排
```shell
sort fruits.txt | uniq -c | sort -rn
```
:::

::: details 练习 2：找出 auth.log 里失败登录次数最多的 3 个来源 IP
```shell
grep "Failed password" auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c | sort -rn | head -3
```
:::

## 面试高频问答

**Q：uniq 去重前为什么必须先 sort？**
A：uniq 只比较相邻行，相同行不相邻就无法识别重复。sort 把相同行聚到一起，uniq 才能正确去重。

**Q：怎么统计日志里某个字段出现次数并排序？**
A：`grep/awk 提取字段 | sort | uniq -c | sort -rn`，日志统计的标准管道。

**Q：`-d` 和 `-u` 的区别？**
A：`-d` 输出重复出现过的行（查重），`-u` 输出只出现一次的行（查孤本）。

## 小结

- uniq 永远跟在 sort 后面：先聚堆，再去重
- `-c` 计数是核心：日志统计全靠它
- `-d` 查重复、`-u` 查唯一
- 黄金组合最后一环：`sort | uniq -c | sort -rn | head`
