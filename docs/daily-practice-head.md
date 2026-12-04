# head 查看文件头部

`head head（头部）`

`查看文件前几行` 显示文件的开头部分，默认显示前10行。

## 基本用法
```shell
# 显示文件前10行
head filename

# 显示文件前N行
head -n 20 filename

# 显示文件前N个字节
head -c 100 filename
```

## 高级用法
```shell
# 显示多个文件的头部
head file1 file2

# 显示文件名标识
head -v file1 file2

# 静默模式，不显示错误信息
head -q file1 file2
```

## 示例
```shell
head /etc/passwd
# 显示passwd文件的前10行

head -n 5 /etc/passwd
# 显示passwd文件的前5行

head -c 50 example.txt
# 显示example.txt文件的前50个字节
```
## 坑与技巧

- **head/tail 是日志分析的"取景框"**：排行榜组合 `sort | uniq -c | sort -rn | head -10` 的最后一步就是 head——"取前 10 名"
- **head -n 可以用负数**：`head -n -5 file` 显示"除了最后 5 行"的所有内容（去掉日志结尾几行的场景）
- **和 tail 配合取中间段**：取第 91~100 行——`head -100 file | tail -10`（先截前 100，再取后 10）
- **管道里 head 会让上游命令收到 SIGPIPE**：`cat 大文件 | head` 时 cat 会被提前终止，这是正常机制不是报错
- **看结尾请用 [tail](./daily-practice-tail.md)**：`tail -f` 实时跟踪日志是 head 做不到的
