# wc 统计行数/字数

`wc = word count（字数统计）`

统计文件的**行数、单词数、字节数**。看着不起眼，但在管道里是"计数担当"——`grep` 筛出来的东西有多少条？`wc -l` 一句话回答。

## 基本用法

```shell
wc file.txt           # 三个数字：行数 词数 字节数
wc -l file.txt        # 只数行数（最常用，占 90% 场景）
wc -w file.txt        # 只数单词数
wc -c file.txt        # 只数字节数
```

输出示例：

```
$ wc app.log
1523  18945  156789 app.log
 │      │       │
 行数   词数    字节数
```

## 灵魂用法：在管道里当"计数器"

单独用 wc 的场景不多，它真正的价值是接在管道最后：

```shell
# 日志里有多少条 ERROR？
grep ERROR app.log | wc -l

# 有多少个 python 进程在跑？
ps aux | grep python | grep -v grep | wc -l

# 目录下有多少个 .log 文件？
ls *.log | wc -l

# 登录失败了多少次？
grep "Failed password" auth.log | wc -l
```

**模式记住**：`筛选命令 | wc -l` = "有多少条？"——这是回答量化问题的标准句式。

## 实战场景

```bash
# 场景1：快速判断服务是否正常——错误日志行数为 0 即正常
ERR=$(grep -c ERROR today.log)
[ "$ERR" -eq 0 ] && echo "今日无报错" || echo "今日报错 $ERR 条"

# 场景2：对比两次抓取的进程数（判断进程是否在泄漏增长）
ps aux | grep myapp | grep -v grep | wc -l

# 场景3：统计有效数据行（排除空行和注释行）
grep -v '^#' config.txt | grep -v '^$' | wc -l

# 场景4：车载路测日志完整性校验——该有 10000 帧报文，数一下够不够
wc -l can_frames.log
```

## wc -l vs grep -c（高频混淆）

两个都能"数条数"，区别：

```shell
grep -c ERROR app.log          # grep 自带计数：匹配的行数
grep ERROR app.log | wc -l     # 管道计数：同样的结果
```

- 数**单个关键词**：用 `grep -c`，少一层管道更干净
- 数**多步处理的结果**（筛完再处理再筛）：只能用 `wc -l` 收尾
- 注意：`grep -c` 数的是**行数**，一行里出现多次也只算 1；要数总次数：`grep -o 关键词 文件 | wc -l`

## 踩坑记录

- `wc -l` 数的是**换行符数量**——文件最后一行如果没有换行符，会少数一行（老坑，知道即可）
- `ps aux | grep xxx | wc -l` 会把 grep 自己数进去（多 1 行），记得 `grep -v grep` 排除，或用 `pgrep -c xxx`
- 字节数（`-c`）≠ 字符数——UTF-8 中文一个字占 3 字节，数中文字符用 `wc -m`

## 练一练

::: details 练习 1：统计 /etc/passwd 里有多少个用户
```shell
wc -l /etc/passwd
```
:::

::: details 练习 2：统计 access.log 里 404 错误出现了多少行
```shell
grep -c ' 404 ' access.log
# 或
grep ' 404 ' access.log | wc -l
```
:::

## 面试高频问答

**Q：怎么统计日志里 ERROR 出现的次数？**
A：按行数用 `grep -c ERROR app.log`；按出现总次数用 `grep -o ERROR app.log | wc -l`（区别：一行多个匹配前者算 1，后者算实际次数）。

**Q：wc 三个数字分别是什么？**
A：行数、单词数、字节数。常用 `-l` 只取行数。

**Q：怎么统计当前有多少个某进程？**
A：`pgrep -c 进程名`，或 `ps aux | grep 进程名 | grep -v grep | wc -l`。

## 小结

- `wc -l` 数行数，占 90% 使用场景
- 标准句式：`筛选 | wc -l` = "有多少条"
- 单关键词计数用 `grep -c`，多步管道用 `wc -l` 收尾
- 防坑：`grep xxx` 数进程时排除 grep 自身
