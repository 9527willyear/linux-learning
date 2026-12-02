# tmux 终端复用器

`tmux = terminal multiplexer（终端复用器）`

让终端会话**脱离 SSH 独立存在**：任务在会话里跑，SSH 断了会话还在，下次连上"重新接管"，现场原样恢复。nohup 的现代升级版，长时间测试的职业玩法。

## 先理解：tmux 和 nohup 的区别

| | nohup | tmux |
|---|---|---|
| 断 SSH 进程死吗 | 不死 | 不死 |
| 能实时看输出吗 | 只能 tail 日志 | **重新接管会话，现场原样** |
| 能交互操作吗 | 不能 | 能（会话里随便操作） |
| 多窗口 | 不能 | 能（分屏、多窗口） |

一句话：nohup 是"扔出去不管"，tmux 是"寄存在那里，随时回来接着玩"。

```shell
sudo apt install tmux
```

## 基本用法（10 分钟上手版）

```shell
# 创建一个叫 test 的会话
tmux new -s test

# 在会话里正常干活（跑压测、抓日志……）
python3 stability_test.py

# 离开会话但不杀它（detach）：按 Ctrl+B，松开，再按 D
# ——现在关 SSH、关电脑都没关系了

# 下次回来：列出会话
tmux ls

# 重新接管（attach），现场原样恢复
tmux attach -t test
```

**核心快捷键**（都是先按 `Ctrl+B` 松开，再按下一个键）：

| 按键 | 作用 |
|---|---|
| `D` | 离开会话（任务继续跑） |
| `C` | 新建窗口 |
| `N` / `P` | 下一个/上一个窗口 |
| `%` | 左右分屏 |
| `"` | 上下分屏 |
| 方向键 | 在分屏间切换 |

## 实战场景（车载测试）

```bash
# 场景1：72 小时稳定性测试
tmux new -s stab
python3 stability_72h.py
# Ctrl+B 再按 D 离开 → 关电脑下班
# 第二天早上：ssh 上去，tmux attach -t stab，现场还在跑

# 场景2：一边压测一边监控（分屏）
tmux new -s monitor
stress-ng --cpu 4 --timeout 3600s
# Ctrl+B 再按 % → 右边分屏
# 右屏跑：vmstat 1
# 一屏看压力，一屏看指标

# 场景3：多个测试并行（多窗口）
# 窗口1 跑 CAN 压测，窗口2 抓 tcpdump，窗口3 看日志
# Ctrl+B 再按 C 新建窗口，N/P 切换
```

## 踩坑记录

- 快捷键是**两段式**：先 `Ctrl+B`（松开），再按功能键——按住不放没反应
- 会话名起有意义的（`tmux new -s can_test`），不然 `tmux ls` 一堆 0/1/2 分不清
- tmux 里的翻页：先 `Ctrl+B` 再按 `[` 进入滚动模式，按 q 退出
- 忘了 detach 直接关 SSH 也没关系——tmux 会话本来就在服务器上活着，重新 attach 即可（这正是它存在的意义）

## 练一练

::: details 练习 1：创建一个会话跑一条长命令，离开后再回来接管
```shell
tmux new -s demo
watch -n 1 date          # 会话里跑个时钟
# Ctrl+B，松开，按 D（离开）
tmux ls                  # 看到 demo 会话还在
tmux attach -s demo      # 接管，时钟还在走
# 退出时钟 Ctrl+C，输入 exit 关闭会话
```
:::

## 面试高频问答

**Q：怎么保证 SSH 断开后任务继续运行？**
A：两个方案——① `nohup 命令 > log 2>&1 &`（简单，但不能交互）；② tmux/screen 终端复用器（可重连、可交互、可分屏）。长时间测试推荐 tmux：`tmux new -s 名字` 跑任务，Ctrl+B D 离开，`tmux attach -t 名字` 回来。

**Q：tmux 和 screen 的区别？**
A：同类工具，screen 更老。tmux 会话管理更清晰（命名会话）、分屏更强、社区更活跃。会一个就够，现在主流推荐 tmux。

## 小结

- 三句话会用：`tmux new -s 名`（建）、`Ctrl+B` 然后 `D`（走）、`tmux attach -t 名`（回）
- 分屏 `Ctrl+B` 然后 `%`/`"`，多窗口 `Ctrl+B` 然后 `C`
- 长测试职业玩法 = tmux 会话 + 里面随便跑
- 简单后台需求用 [nohup](./daily-practice-nohup.md)，需要回来看现场用 tmux
