# diff 文件对比

`diff = difference（差异）`

逐行对比两个文件，输出哪里不一样。**测试的本质就是对比**：预期结果 vs 实际结果、改版前配置 vs 改版后配置——diff 是干这件事的标准工具。

## 基本用法

```shell
diff old.conf new.conf
```

输出读法：

```
3c3
< timeout=30
---
> timeout=60
```

| 符号 | 含义 |
|---|---|
| `3c3` | 第 3 行**改**了（change） |
| `<` | 左边文件（old.conf）的内容 |
| `>` | 右边文件（new.conf）的内容 |
| `a` / `d` | 新增（add）/ 删除（delete） |

**无输出 = 两个文件完全一致**（这本身就是一个测试结果！）

## 常用参数

```shell
diff -y old.conf new.conf          # 左右并排显示（更直观）
diff -u old.conf new.conf          # 统一格式，带上下文（生成补丁的标准格式）
diff -r dirA dirB                  # 递归对比两个目录
diff -q a.txt b.txt                # 只报告"是否不同"，不看细节（快）
```

## 实战场景（车载测试）

```bash
# 场景1：回归测试——新版本输出和基线版本对比
./run_test_v1.sh > baseline.txt
./run_test_v2.sh > current.txt
diff baseline.txt current.txt
# 无输出 = 回归通过；有输出 = 差异就是问题点

# 场景2：配置改了导致故障——和历史备份对比找出改了什么
diff /etc/diagd.conf /etc/diagd.conf.bak

# 场景3：对比两次路测抓的 CAN 报文差异
diff trip1.log trip2.log | head -50

# 场景4：批量验证——两个版本的测试报告目录哪里不同
diff -rq report_v1/ report_v2/
```

## 和其他对比方式的配合

```bash
# 只看两个大文件是否一致（不需要知道哪不同）：校验和更快
md5sum a.bin b.bin

# 排序后再对比（行顺序不同但内容相同的两个文件）
diff <(sort a.txt) <(sort b.txt)
```

## 踩坑记录

- diff 是**逐行**对比：两行内容相同但顺序不同也会报差异——顺序不重要就先 sort 再 diff
- 二进制文件别用 diff（输出无意义），用 `md5sum` 或 `cmp`
- 对比前注意编码和换行符：Windows 文件（CRLF）和 Linux 文件（LF）逐行全报差异，先 `file` 命令确认

## 练一练

::: details 练习 1：怎么快速确认两次测试生成的结果文件完全一致？
```shell
diff -q result1.txt result2.txt && echo "一致"
# 无差异时 diff 退出码为 0，&& 后的命令才会执行
```
:::

::: details 练习 2：找出配置文件相对备份被改了哪些地方
```shell
diff -u app.conf.bak app.conf
# -u 带上下文，改动位置一目了然
```
:::

## 面试高频问答

**Q：diff 怎么用？输出怎么看？**
A：`diff 文件A 文件B`。输出里 `<` 是 A 的内容，`>` 是 B 的内容；`c`=改、`a`=增、`d`=删。加 `-y` 并排显示、`-u` 带上下文、`-r` 递归比目录。无输出即一致。

**Q：测试工作中 diff 用在哪？**
A：回归测试对比新旧版本输出、故障排查对比配置改动、对比两次采集的日志/报文差异。配合退出码（一致 0 / 不同 1）可以写进自动化脚本做断言。

**Q：diff 和 cmp 的区别？**
A：diff 逐行对比文本，告诉你哪行不同；cmp 逐字节对比，主要用于二进制文件，只告诉你从第几个字节开始不同。文本用 diff，二进制用 cmp 或 md5sum。

## 小结

- `diff A B`：`<` 是 A，`>` 是 B，无输出=一致
- `-y` 并排、`-u` 上下文、`-r` 目录、`-q` 只要结论
- 测试断言好搭档：退出码 0=一致 1=不同
- 二进制别 diff，用 md5sum
