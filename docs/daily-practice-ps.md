# ps 查看进程

`ps = process status（进程状态）`

看系统里**此刻**跑着哪些进程。找进程 PID、确认服务活没活着、看谁在吃 CPU——都靠它。

## 基本用法（两套风格都要认识）

```shell
ps aux                  # BSD 风格：所有用户的所有进程（最常用）
ps -ef                  # SysV 风格：全格式列表（带 PPID 父进程）
ps aux | grep python    # 找特定进程（天天用的组合）
```

## 输出解读（ps aux，逐列看懂）

```
USER       PID  %CPU %MEM    VSZ   RSS TTY    STAT  START   TIME COMMAND
root         1   0.0  0.1 167000 12000 ?      Ss    10:00   0:05 /sbin/init
user      2345  85.0 12.0  ...              R     14:30   2:10 python3 test.py
```

| 列 | 含义 |
|---|---|
| `PID` | 进程号（kill 就靠它） |
| `%CPU` / `%MEM` | CPU / 内存占用百分比 |
| `STAT` | 状态：`R`=运行中、`S`=睡眠、`Z`=**僵尸进程**、`T`=停止 |
| `TIME` | 累计占用 CPU 时间 |
| `COMMAND` | 启动命令 |

> `ps aux | grep xxx` 的结果里总有一行 `grep xxx` 自己——想过滤掉就 `grep [x]xx` 或 `grep -v grep`。

## 实战场景（车载测试）

```bash
# 场景1：确认测试脚本/服务还活着
ps aux | grep stability_test

# 场景2：找"吃 CPU 大户"
ps aux --sort=-%cpu | head -10

# 场景3：找"吃内存大户"
ps aux --sort=-%mem | head -10

# 场景4：发现僵尸进程
ps aux | grep ' Z '
# Z 状态的僵尸进程 kill 不掉，要处理它的父进程

# 场景5：后台任务确认（配合 nohup）
ps aux | grep test.py    # nohup 任务换终端后 jobs 看不到，用 ps 找
```

## 和 top 的分工

- `ps aux`：**快照**——这一瞬间的状态，适合"找某个进程"
- `top`：**实时监控**——持续刷新，适合"盯着看谁占用高"

## 踩坑记录

- `ps aux` 的 `aux` **没有横杠**，`ps -ef` 有——两套风格别混用参数
- grep 到自己：`ps aux | grep [p]ython`（正则小技巧，让 grep 这行不匹配自身）
- PID 会复用，操作前确认 COMMAND 列是你要的那个进程
- 嵌入式 BusyBox 的 ps 功能很弱（不支持 aux 全参数），车上用 `ps` 或 `ps w`

## 练一练

::: details 练习 1：找出当前 CPU 占用最高的 5 个进程
```shell
ps aux --sort=-%cpu | head -6
# head -6 因为第一行是表头
```
:::

::: details 练习 2：找到所有 python 进程的 PID
```shell
ps aux | grep [p]ython
# 更简洁：pgrep python
```
:::

## 面试高频问答

**Q：怎么查看进程？常用参数？**
A：`ps aux`（全量快照，看 %CPU/%MEM/STAT）或 `ps -ef`（带父进程）。配 grep 找特定进程，`--sort=-%cpu` 排序找大户。动态监控用 top。

**Q：怎么杀掉一个进程？**
A：`ps aux | grep 名字` 找到 PID → `kill PID`（优雅终止）→ 不服从再 `kill -9 PID`（强制）。或 `pkill 名字`/`killall 名字` 按名杀。

**Q：僵尸进程是什么？怎么产生的？**
A：子进程结束了但父进程没回收它的退出状态，留下一个 Z 状态的"尸体"。僵尸本身不占资源（CPU/内存为 0），但 PID 耗尽会有问题。kill 不掉僵尸（它已经死了），要处理或重启它的父进程。

## 小结

- 一招鲜：`ps aux | grep [名]字`
- 找大户：`--sort=-%cpu` / `-%mem` + head
- STAT 列认三个：R 在跑、S 在睡、Z 是僵尸
- 快照用 ps，盯梢用 [top](./daily-practice-top.md)，杀掉用 [kill](./daily-practice-kill.md)
