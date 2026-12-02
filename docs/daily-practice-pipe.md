# 管道与重定向（|、>、>>、2>&1、tee）

`管道 pipe / 重定向 redirect`

这不是一条命令，却是**所有命令的"胶水"**——把命令的输出接到另一个命令的输入、把结果存进文件。Linux 命令行的威力一半来自它。看不懂 `> log 2>&1 &`，就看不懂任何一条真实工作命令。

## 一、重定向：输出改道

命令的结果默认打印到屏幕，重定向让它改道去文件：

```shell
ls > files.txt          # > 输出写入文件（覆盖！原内容没了）
date >> files.txt       # >> 追加到文件末尾（安全）
```

**`>` 覆盖 vs `>>` 追加，记一辈子**：记录日志用 `>>`；用 `>` 会把昨天的记录冲掉。

### 2>&1：把错误也一起收编

命令的输出其实有两股水流：

```
1 = stdout（正常输出）
2 = stderr（错误信息）
```

```shell
python3 test.py > result.txt         # 只收了正常输出，报错还在屏幕上
python3 test.py > result.txt 2>&1    # 正常+错误都进文件（排障必用）
```

`2>&1` 读法："把 2 号水流并进 1 号水流"。后台跑任务时漏了它，错误信息就丢了——这就是 nohup 页里 `nohup python3 test.py > test.log 2>&1 &` 的完整含义。

## 二、管道 |：命令接力

`|` 把左边命令的**输出**，当作右边命令的**输入**：

```shell
cat /var/log/system.log | grep ERROR | wc -l
#   ①读出全文      →  ②筛出含ERROR的行  →  ③数有几行
```

像工厂流水线：每个工人（命令）只干一道工序，接力完成复杂任务。**日志分析的组合拳全是管道拼的**：

```shell
# 统计访问日志中各状态码出现次数，按次数排序
awk '{print $9}' access.log | sort | uniq -c | sort -rn
```

## 三、tee：边看边存

`>` 会把输出全拐进文件，屏幕上看不到了。想**既看又存**：

```shell
python3 test.py | tee test.log
# 屏幕上照常显示，同时写入 test.log（压测时盯进度+留证据）
```

## 实战场景

```bash
# 场景1：长测试后台跑，输出和错误全留档
nohup python3 stability.py > run.log 2>&1 &

# 场景2：日志里统计每个 CAN ID 出现次数
candump -l can0 && awk '{print $2}' candump-xxx.log | sort | uniq -c | sort -rn

# 场景3：抓包同时看进度
sudo tcpdump -i eth0 'port 13400' | tee diag.txt

# 场景4：快速造一个测试文件（不用编辑器）
echo "hello" > a.txt        # 覆盖写
echo "world" >> a.txt       # 追加
cat a.txt                   # hello / world
```

## 踩坑记录

- **`>` 覆盖无警告**：`cat important.log > wrong.txt` 方向一错，重要日志就被清空了——箭头方向=数据流向，想清楚再回车
- `2>&1` 的**位置有讲究**：`> log 2>&1` ✅；写成 `2>&1 > log` 就收不到错误了（先并流再改道=白并）
- 管道里某段命令出错，错误信息**不会流进管道**（走的是 stderr），会打在屏幕上——觉得结果不对先检查有没有漏 `2>&1`
- 管道超长时从左往右读，一段段想：每段输入是什么、输出是什么

## 练一练

::: details 练习 1：统计 fruits.txt 中每种水果出现次数，按次数从高到低排
```shell
sort fruits.txt | uniq -c | sort -rn
# sort 聚堆 → uniq -c 计数 → sort -rn 按数字倒序
```
:::

::: details 练习 2：把脚本的正常输出和报错都存进 run.log，并且屏幕上也要能看到
```shell
python3 test.py 2>&1 | tee run.log
# 注意顺序：先 2>&1 并流，再 tee
```
:::

## 面试高频问答

**Q：`>`、`>>`、`2>&1` 分别什么意思？**
A：`>` 输出覆盖写入文件；`>>` 追加写入；`2>&1` 把标准错误合并到标准输出。组合 `> log 2>&1` = 正常和错误输出都进文件。

**Q：管道符 | 的作用？举一个组合命令的例子。**
A：把前一个命令的输出作为后一个命令的输入。例：`cat app.log | grep ERROR | wc -l` 统计日志中 ERROR 行数；`awk '{print $1}' access.log | sort | uniq -c | sort -rn | head` 统计访问量最高的 IP。

**Q：tee 是干什么的？**
A：同时输出到屏幕和文件（T 型三通管的形象）。测试时想实时看进度又要留完整记录，就 `命令 | tee log.txt`。

## 小结

- `>` 覆盖、`>>` 追加——方向=数据流向
- `2>&1` 收编错误流；`> log 2>&1 &` 是后台任务的标配尾巴
- `|` 管道让命令接力：grep 找 → sort 排 → uniq 算 → head 取
- `tee` 边看边存
