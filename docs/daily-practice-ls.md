# ls 列出目录

`ls list`

`列出目录内容` 显示当前目录或指定目录中的文件和子目录。

## 基本用法
```shell
# 列出当前目录内容
ls

# 列出指定目录内容
ls /home/user

# 显示详细信息（长格式）
ls -l

# 显示隐藏文件
ls -a

# 组合选项：显示所有文件的详细信息
ls -la
```

## 高级用法
```shell
# 按修改时间排序
ls -lt

# 按文件大小排序
ls -lS

# 递归显示子目录
ls -R

# 以人类可读格式显示文件大小
ls -lh

# 只显示目录
ls -d */
```

## 示例
```shell
ls
Desktop Documents Downloads Music

ls -la
total 32
drwxr-xr-x  5 user user 4096 Dec  1 10:30 .
drwxr-xr-x  3 root root 4096 Nov 30 09:15 ..
-rw-r--r--  1 user user  220 Nov 30 09:15 .bash_logout
drwxr-xr-x  2 user user 4096 Dec  1 10:30 Desktop
```

## 输出解读（ls -l 每一列是什么）

```
-rw-r--r--  1 user user  220 Nov 30 09:15 .bash_logout
│           │ │    │      │       │
│           │ │    │      │       └─ 最后修改时间
│           │ │    │      └─ 大小（字节）
│           │ │    └─ 所属组
│           │ └─ 所有者
│           └─ 硬链接数（目录是子目录数）
└─ 权限（第1字符：-=文件 d=目录 l=软链接）
```

看懂这行，[chmod 权限](./daily-practice-chmod.md)那页的知识就串起来了。

## 坑与技巧

- **隐藏文件不显示**：以 `.` 开头的文件（`.bashrc`、`.git`）默认看不见，排查"文件明明在但 ls 看不到"时先加 `-a`
- **找最新产生的日志**：`ls -lt | head`——按时间倒序，最新的在最上面，台架上找"刚才那次测试生成的日志"必用
- **找最大的文件**：`ls -lS | head`——磁盘满了排查谁是元凶（深度排查用 [df/du](./daily-practice-df.md)）
- **ls 别用于脚本解析**：`for f in $(ls)` 遇到带空格的文件名会炸，脚本里用 `for f in *` 通配符更安全
