# cat 查看文件内容

`cat concatenate`

`查看文件内容/连接文件` 显示文件内容或连接多个文件。

## 基本用法
```shell
# 查看文件内容
cat file.txt

# 查看多个文件
cat file1.txt file2.txt

# 连接文件并输出到新文件
cat file1.txt file2.txt > combined.txt

# 显示行号
cat -n file.txt
```

## 高级用法
```shell
# 显示非打印字符
cat -A file.txt

# 压缩连续空行为单行
cat -s file.txt

# 在行末显示 $
cat -E file.txt

# 从标准输入创建文件
cat > newfile.txt
# 输入内容，按 Ctrl+D 结束
```

## 示例
```shell
cat hello.txt
Hello World
This is a test file.

cat -n hello.txt
1  Hello World
2  This is a test file.
```
## 坑与技巧

- **大文件别用 cat**：几万行的日志 cat 出来瞬间刷屏，终端卡死、前面内容全冲走。超过一屏的文件用 [less](./daily-practice-less.md)，看结尾用 [tail](./daily-practice-tail.md)
- **cat -A 排查诡异脚本错误**：Windows 编辑过的脚本传到 Linux 执行报 `bad interpreter: No such file or directory`，九成是 Windows 换行符（`\r\n`）作怪。`cat -A script.sh` 能看到行尾的 `^M$` 现形——`^M` 就是罪魁祸首，用 `sed -i 's/\r$//' script.sh` 清除
- **cat 反着看用 tac**：`tac app.log` 从最后一行往前输出（cat 倒序），找"最后一次报错"时配合 head 很快
- **cat > file 会清空原文件**：`cat xxx > file` 和 `echo xxx > file` 都是覆盖写，想追加用 `>>`，手滑一下数据全无
