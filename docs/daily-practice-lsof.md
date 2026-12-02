# lsof 查看被占用的文件与端口

`lsof = list open files（列出打开的文件）`

Linux 哲学"一切皆文件"——网络连接是文件、设备是文件、普通文件更是文件。lsof 就是回答一个问题的万能工具：**"谁在占用它？"**

## 先理解：什么时候非它不可

- 启动服务报错"端口被占用"——被**谁**占了？
- 删文件/卸载磁盘报"device is busy"——被**谁**开着？
- 磁盘满了删了大文件空间却没释放——被**谁**还拽着？

这些问题 `ps` 答不了（ps 只看进程，不管进程开了什么），lsof 能。

## 基本用法

```shell
# 谁占用了 8080 端口？（最高频用法）
sudo lsof -i :8080

# 看所有网络连接（-P 不解析端口名，-n 不解析主机名，更快）
sudo lsof -i -P -n

# 谁打开了这个文件？
lsof /var/log/system.log

# 这个用户在跑什么、开了什么文件？
lsof -u user

# 这个进程开了哪些文件/连接？
lsof -p 1234
```

## 输出解读

```shell
$ sudo lsof -i :8080
COMMAND  PID USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
java    2345 app   45u  IPv6  12345      0t0  TCP *:8080 (LISTEN)
```

| 列 | 含义 |
|---|---|
| `COMMAND` / `PID` | 进程名和进程号（拿到 PID 就能 kill） |
| `FD` | 文件描述符（45u 的 u 表示读写模式） |
| `NAME` | 打开的对象：`*:8080 (LISTEN)` = 在监听 8080 |

## 实战场景

```bash
# 场景1：服务起不来，报 Address already in use
sudo lsof -i :8080          # 找到占用者 PID
kill 2345                    # 或确认后用别的端口

# 场景2：磁盘 100%，删了 2G 的日志文件，df 一看空间没变！
# 原因：文件被进程打开着，删除只是"摘掉名牌"，空间不释放
sudo lsof | grep deleted    # 找被删除但仍被占用的文件
# 解决办法：重启对应进程（或 kill），空间才会真正释放

# 场景3：卸载 U 盘/磁盘报 busy
sudo lsof /media/usb        # 看谁在用，关掉再卸载
```

## 和 ss 的分工

| 问题 | 工具 |
|---|---|
| 哪些端口在监听、连接状态如何 | `ss -tunlp`（更快更现代） |
| 端口/文件具体被谁占着、找 deleted 文件 | `lsof`（反查能力更强） |

两者高度重叠，面试问到都说得出即可。

## 练一练

::: details 练习 1：查 80 端口被哪个进程占用
```shell
sudo lsof -i :80
# COMMAND 列是进程名，PID 列是进程号
```
:::

::: details 练习 2：删除了大文件但磁盘空间没释放，怎么定位？
```shell
sudo lsof | grep deleted
# 找到拽着已删除文件的进程，kill 或重启它，空间即释放
```
:::

## 面试高频问答

**Q：怎么查看端口被哪个进程占用？**
A：`sudo lsof -i :端口号`，或 `sudo ss -tunlp | grep :端口号`，都能拿到进程名和 PID。

**Q：删除文件后空间没有释放，为什么？怎么办？**
A：文件被运行中的进程打开着——删除只是移除目录项（文件名），磁盘块要等进程关闭文件才释放。用 `sudo lsof | grep deleted` 找到占用进程，重启或杀掉它。这就是为什么清理日志推荐 `> app.log`（清空）而不是 `rm app.log`。

**Q：lsof 是干什么的？**
A：list open files——列出进程打开的文件。因为 Linux 一切皆文件，它能查：文件被谁打开、端口被谁占用、网络连接归属、被删未释放的文件。

## 小结

- 一句口诀："谁在占用它？" → `lsof -i :端口` / `lsof 文件路径`
- 磁盘空间删文件不释放 → `lsof | grep deleted`
- 和 ss 重叠但侧重不同：ss 看连接状态，lsof 反查占用者
