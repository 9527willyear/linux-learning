# grep 文本搜索

`grep = global regular expression print（全局正则搜索打印）`

在文件/输出里**按关键词找行**。日志几千行里找那一条报错、配置里找某个参数——grep 是测试工程师使用频率最高的命令，没有之一。

## 基本用法

```shell
grep ERROR app.log              # 找含 ERROR 的行
grep -i error app.log           # -i 忽略大小写
grep -n ERROR app.log           # -n 显示行号（定位到第几行）
grep -v DEBUG app.log           # -v 反向：排除含 DEBUG 的行
grep -c ERROR app.log           # -c 只统计行数
grep -r "timeout" /etc/         # -r 递归搜整个目录
```

## 管道组合（灵魂用法）

```shell
cat app.log | grep ERROR | wc -l        # 统计错误行数
dmesg | grep -i usb                     # 内核日志里找 USB 事件
ps aux | grep python                    # 找 python 进程
```

## 正则基础（拉开差距的地方）

```shell
grep ^ERROR app.log             # ^ 行首：只找行首是 ERROR 的
grep 'error$' app.log           # $ 行尾
grep 'err.r' app.log            # . 匹配任意一个字符
grep '[0-9]' scores.txt         # 含数字的行
grep -E 'error|fail' app.log    # -E 扩展正则：多个关键词"或"
```

## 上下文参数（看报错前后的现场）

```shell
grep -A 5 ERROR app.log         # After：匹配行+后5行
grep -B 5 ERROR app.log         # Before：匹配行+前5行
grep -C 5 ERROR app.log         # Context：前后各5行（最常用）
```

## 实战场景

```bash
# 场景1：几个G的日志里提取故障时段的报错
grep -C 3 "14:3[0-5]" system.log | grep -iE "error|fail"

# 场景2：统计 nginx 日志中各状态码数量
grep -oE ' [0-9]{3} ' access.log | sort | uniq -c | sort -rn

# 场景3：压测后检查日志里有没有 crash
grep -icE "fatal|crash|panic" stress.log
```

## 踩坑记录

- 搜的内容带空格/特殊字符**一定加引号**：`grep "Failed password" auth.log`
- `$`、`^`、`.`、`[` 在正则里有特殊含义，想搜字面量就转义（`\$`）或用 `grep -F`（纯文本模式）
- `grep -c` 数的是**行数**不是次数——一行有两个匹配也只算 1
- 大文件搜索先加 `-m 100`（最多 100 个匹配就停）防止刷屏

## 练一练

::: details 练习 1：统计 system.log 中 ERROR 出现几次，并显示行号
```shell
grep -c ERROR system.log     # 数量
grep -n ERROR system.log     # 行号+内容
```
:::

::: details 练习 2：找出 passwd 里所有能登录的用户（排除 nologin）
```shell
grep -v nologin /etc/passwd
```
:::

## 面试高频问答

**Q：grep 常用参数？**
A：`-i` 忽略大小写、`-n` 行号、`-v` 反选、`-c` 计数、`-r` 递归目录、`-A/-B/-C` 上下文、`-E` 扩展正则。

**Q：怎么统计日志里某个关键词出现次数？**
A：`grep -c 关键词 文件`（按行计）；要精确到次数用 `grep -o 关键词 文件 | wc -l`。

**Q：grep、sed、awk 的区别？**
A：grep 找行、sed 改行、[awk](./daily-practice-awk.md) 算列。日志分析三剑客，常管道组合。

## 小结

- 五个高频参数：`-i` `-n` `-v` `-c` `-r`
- 看现场用 `-C 5`（前后 5 行）
- 正则四符号：`^` 行首、`$` 行尾、`.` 任意字符、`-E` 多选
- 管道组合：grep 筛 → sort 排 → uniq 算 → head 取
