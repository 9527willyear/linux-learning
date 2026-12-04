# echo 输出字符串

`echo echo（回声）`

`输出字符串/变量` 将文本或变量的值打印到标准输出（终端）。

## 基本用法
```shell
# 输出字符串
echo "Hello World"

# 输出变量
name="Tom"
echo "My name is $name"

# 不换行输出（默认会换行）
echo -n "Hello"
echo " World"

# 解析转义字符（换行、制表符等）
echo -e "Line1\nLine2\tTabbed"
```

## 高级用法
```shell
# 输出重定向到文件（覆盖）
echo "This is a test" > output.txt

# 输出追加到文件
echo "Add new line" >> output.txt

# 输出命令执行结果
echo "Today is $(date)"

# 输出环境变量（例如 PATH）
echo $PATH
```

## 示例
```shell
echo "linux"
linux

name="world"
echo "hello $name"
hello world
```
## 坑与技巧

- **单引号 vs 双引号（脚本最大坑之一）**：

```shell
name="Tom"
echo "hello $name"     # 输出 hello Tom（双引号会解析变量）
echo 'hello $name'     # 输出 hello $name（单引号原样输出）
```

想让变量生效用双引号；内容里有 `$`、`!`、反引号等特殊字符想原样输出用单引号。

- **echo 写文件是覆盖**：`echo x > file` 会把原内容清空，追加必须 `>>`
- **脚本里 echo 是调试利器**：脚本逻辑不生效时，在关键位置 `echo "DEBUG: 变量=$var"` 打印中间值——最低成本排错法
- **echo -e 的兼容性**：`echo -e "a\nb"` 在部分精简 shell（车机 busybox）里行为不同，写跨平台脚本时改用 `printf "a\nb\n"` 更稳
- **配合 sudo 写系统文件**：`echo x | sudo tee /etc/config`——直接 `sudo echo x > /etc/config` 会失败（重定向不走 sudo）
