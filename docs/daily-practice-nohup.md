# nohup 与后台任务（&、jobs、fg）

`nohup = no hang up（不挂断）`

让命令在**后台**运行，并且**关掉终端/断开 SSH 也不会停**。长时间压测、抓日志、跑自动化脚本的必备姿势。

## 先理解：为什么需要它

SSH 连上域控跑一个 72 小时稳定性测试，然后你下班关电脑——**SSH 一断，测试进程就被杀掉了**，三天后回来发现白跑。因为默认情况下，终端里启动的进程是终端的"孩子"，终端没了孩子跟着没。

解决分两步：

| 需求 | 命令 |
|---|---|
| 不占着终端，后台跑 | 命令末尾加 `&` |
| 关掉终端/断 SSH 也不停 | 前面加 `nohup` |

## 基本用法

```shell
# 后台运行（终端可以继续敲别的命令）
python3 test_script.py &

# 后台 + 断开 SSH 也不停（标准姿势）
nohup python3 test_script.py &

# 输出重定向到文件（不然 nohup 默认写 nohup.out）
nohup python3 test_script.py > test.log 2>&1 &
# 2>&1 表示把错误输出也合并到同一个文件
```

## 任务管理：jobs / fg / bg / Ctrl+Z

```shell
jobs              # 查看当前终端的后台任务列表
# 输出：[1]+ Running    python3 test_script.py &

fg %1             # 把 1 号任务拉回前台
Ctrl+Z            # 把前台任务挂起（暂停）
bg %1             # 让挂起的任务转到后台继续跑

kill %1           # 杀掉 1 号后台任务
# 或者先查 PID 再杀：
ps aux | grep test_script
kill <PID>
```

## 实战场景（车载测试）

```bash
# 场景1：72 小时稳定性测试，挂着跑，SSH 断了也不怕
nohup python3 stability_test.py > stability.log 2>&1 &
# 第二天上来 tail -f stability.log 看进度

# 场景2：后台持续抓 CAN 日志
nohup candump -l can0 > /dev/null 2>&1 &
# candump -l 自己写日志文件，屏幕输出丢掉（>/dev/null）

# 场景3：压测期间还要干别的活
stress-ng --cpu 4 --timeout 3600s &    # 后台加压
iostat -x 5                             # 前台继续观测磁盘
```

## 踩坑记录

- 只加 `&` 不加 `nohup`：**SSH 一断进程照样死**——长任务必须两个都加
- 忘了重定向输出：nohup 会把输出写进 `nohup.out`，多个任务混写在一起没法看——**永远显式 `> xxx.log 2>&1`**
- 后台任务没输出以为死了：`jobs` 或 `ps aux | grep` 确认它还在跑
- 重新登录 SSH 后 `jobs` 看不到旧任务（jobs 只认当前终端），用 `ps` 找

## 练一练

::: details 练习 1：让一条命令后台运行 10 分钟，且关闭终端也不停，输出存到 task.log
```shell
nohup stress-ng --cpu 2 --timeout 600s > task.log 2>&1 &
jobs        # 确认在跑
```
:::

::: details 练习 2：后台跑着的任务怎么确认它还在？怎么停掉它？
```shell
ps aux | grep stress-ng     # 找 PID
kill <PID>                   # 停掉
# 如果是当前终端启动的：jobs 看编号，kill %编号
```
:::

## 面试高频问答

**Q：怎么让程序在后台运行，关闭终端也不停止？**
A：`nohup 命令 > 输出.log 2>&1 &`。`&` 放后台，`nohup` 忽略挂断信号（终端关闭不杀进程），`2>&1` 把错误输出合并进日志文件。更现代的方案是 screen/tmux 会话工具。

**Q：jobs、fg、bg 是干什么的？**
A：jobs 列出当前终端的后台任务；fg 把后台任务拉回前台；bg 让 Ctrl+Z 挂起的任务在后台继续运行。注意 jobs 只管当前终端启动的任务，换终端要用 ps 找进程。

**Q：`2>&1` 是什么意思？**
A：文件描述符 2 是标准错误（stderr），1 是标准输出（stdout），`2>&1` 把错误输出合并到标准输出——这样 `> test.log 2>&1` 能让正常输出和报错**都进同一个文件**，排障时不会漏掉错误信息。

## 小结

- 长任务标准姿势：`nohup 命令 > xxx.log 2>&1 &`
- `&` 管后台，`nohup` 管"断线不死"，两个都要
- jobs/fg/bg 管当前终端的任务；跨终端用 ps + kill
- 真实项目里更常用 screen/tmux（可重连的终端会话），面试提一句是加分项
