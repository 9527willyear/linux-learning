# awk 日志分析与文本处理

`awk = 三位作者姓氏首字母（Aho, Weinberger, Kernighan）`

按**列**处理文本的神器。日志一行十几个字段，你要"只要第 9 列是 404 的行，并统计次数"——grep 做不到，awk 一句话搞定。**测试岗面试"日志分析"题的标准答案**。

## 先理解：awk 看世界的方式

awk 把每一行自动按空格切成列：`$1` 第一列、`$2` 第二列……`$0` 是整行。

```
192.168.1.5 - - [28/Nov/2025:08:01:10] "GET /api/users" 200 3412
$1         $2 $3        $4               $5    $6 ...
```

你的工作变成：**挑列、设条件、做统计**。

## 基本用法

```shell
# 打印第 1 列
awk '{print $1}' access.log

# 指定分隔符（/etc/passwd 用冒号分隔）
awk -F: '{print $1}' /etc/passwd        # 所有用户名

# 带条件：只要第 9 列（状态码）是 404 的行
awk '$9==404' access.log

# 条件 + 挑列：404 的请求，只看 IP 和路径
awk '$9==404 {print $1, $7}' access.log

# 统计行数（END 在所有行处理完后执行）
awk '$9==404 {count++} END {print count}' access.log
```

## 进阶三板斧（面试高频）

```shell
# 1. 统计每个 IP 的访问次数（分组计数，面试经典题）
awk '{count[$1]++} END {for (ip in count) print ip, count[ip]}' access.log

# 2. 求和/平均：统计总成绩和平均分（scores.txt：姓名 分数）
awk '{sum+=$2; n++} END {print "总分:", sum, "平均:", sum/n}' scores.txt

# 3. NR 是当前行号：只看第 10~20 行
awk 'NR>=10 && NR<=20' system.log
```

## 实战场景（车载测试）

```bash
# 场景1：分析 nginx 访问日志，统计各类状态码数量
awk '{print $9}' access.log | sort | uniq -c | sort -rn
# 输出：  15 200 / 3 404 / 2 500 ...（一眼看出接口健康状况）

# 场景2：CAN 日志里统计每个 ID 出现次数（报文周期验证）
candump -l can0    # 录取日志后
awk '{print $2}' candump-xxx.log | sort | uniq -c | sort -rn | head

# 场景3：日志文件几个G，只提取故障时段 14:30~14:35 的行
awk '/14:3[0-5]/' system.log > fault.log

# 场景4：面试经典题——找出访问量最高的前 3 个 IP
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -3
```

## 和 grep、sed 的分工（面试必考）

| 工具 | 干什么 | 类比 |
|---|---|---|
| grep | **找行**（含关键词的行筛出来） | 筛子 |
| sed | **改行**（替换、删除某些行） | 编辑器 |
| awk | **算列**（按列提取、统计、计算） | 计算器 |

口诀：**找用 grep，改用 sed，算用 awk**。

## 踩坑记录

- 默认按**空格/Tab**切列，冒号、逗号分隔的文件必须 `-F` 指定分隔符
- 条件里字符串比较用引号：`awk '$9=="404"'`（数字比不引也行，字符串必须引）
- 日志列数不齐时 `$9` 可能取错列——先用 `head` 看几行确认列的位置
- Windows 下 Git Bash 里 awk 的单引号规则和 Linux 一致，但别把脚本写进双引号里

## 练一练

::: details 练习 1：scores.txt（姓名 分数）中，找出所有不及格的（分数<60）
```shell
awk '$2<60' scores.txt
```
:::

::: details 练习 2：统计 access.log 中 500 错误出现的次数
```shell
awk '$9==500 {count++} END {print count}' access.log
```
:::

## 面试高频问答

**Q：怎么统计日志里某个状态码出现的次数？**
A：两种思路——`grep -c " 404 " access.log`，或更灵活的 `awk '$9==404 {c++} END {print c}' access.log`。要分组统计（每个状态码各多少次）就必须 awk 或 sort+uniq 组合。

**Q：grep、sed、awk 的区别？**
A：grep 负责按关键词找出行；sed 负责对行做替换删除等编辑；awk 负责按列处理（取列、条件过滤、分组统计、求和）。日志分析时三者常管道组合使用。

**Q：怎么取日志的第 N 列？**
A：`awk '{print $N}' 文件`；非空格分隔加 `-F`，如 `awk -F: '{print $1}' /etc/passwd`。

## 小结

- 核心模型：行自动切列，`$1~$N` 取列，`$0` 整行
- 三件套：`条件 {动作}`、`-F` 分隔符、`END` 收尾统计
- 分组计数模板：`{count[$1]++} END {for (k in count) print k, count[k]}`
- 记住分工：grep 找、sed 改、awk 算
