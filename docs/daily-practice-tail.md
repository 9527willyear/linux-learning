# tail 查看文件尾部

`tail = 尾巴`

看文件的**末尾**。日志是往下追加写的，最新的永远在最后——所以"看日志"十有八九是 tail 的活儿，尤其是 `tail -f` 实时跟踪。

## 基本用法

```shell
tail app.log              # 默认看最后 10 行
tail -n 50 app.log        # 看最后 50 行（简写 tail -50）
tail -n +100 app.log      # 从第 100 行看到尾（注意是 +）
```

## tail -f：实时跟踪（核心中的核心）

```shell
tail -f app.log           # 文件有新内容就实时显示，Ctrl+C 退出

# 跟踪 + 过滤（只看关心的）
tail -f app.log | grep --line-buffered ERROR
```

**`-f` 和 `-F` 的区别**（面试细节题）：
- `-f`：跟着文件名走，文件被**日志轮转**（改名重建）后会跟丢
- `-F`：文件被轮转后自动重新打开新文件——长时间盯日志用 `-F`

## 实战场景（车载测试）

```bash
# 场景1：操作复现故障时，实时盯着日志看有没有报错
tail -f /var/log/syslog | grep --line-buffered -iE "error|fail"

# 场景2：压测期间盯服务日志
tail -F /data/logs/diagd.log

# 场景3：开机启动脚本执行完没有？看最后几行
tail -n 20 /var/log/boot.log

# 场景4：对比"操作前"和"操作后"日志增量
wc -l app.log          # 操作前记录行数，比如 5000
# ……执行被测操作……
tail -n +5001 app.log  # 只看操作后新增的部分
```

## 和 head 的组合技

```shell
# 看文件的第 100~110 行（先看前110行的尾巴）
head -n 110 app.log | tail -n 10

# 更直接的等价写法
sed -n '100,110p' app.log
```

## 踩坑记录

- `tail -f` 里配 grep 时输出可能"半天不动"——grep 有输出缓冲，加 `--line-buffered` 强制逐行输出
- 日志轮转后 `-f` 会对着旧文件发呆，长时间监控用 `-F`
- `tail -n +N` 的 `+` 是"从第 N 行开始"，和直觉相反，注意区分
- 大文件 tail 很快（直接从尾部读），别用 cat 整个读出来再看尾巴

## 练一练

::: details 练习 1：实时跟踪系统日志，只看 error 级别相关内容
```shell
tail -F /var/log/syslog | grep --line-buffered -i error
```
:::

::: details 练习 2：查看 app.log 的第 50 到 60 行
```shell
head -n 60 app.log | tail -n 11
# 或 sed -n '50,60p' app.log
```
:::

## 面试高频问答

**Q：怎么实时查看日志？**
A：`tail -f 日志文件`；要过滤加管道 `| grep --line-buffered 关键词`；日志会轮转的环境用 `tail -F`（文件重建后自动跟踪新文件）。

**Q：tail -f 和 tail -F 的区别？**
A：`-f` 跟踪文件描述符，日志轮转（原文件被改名、新建同名文件）后会跟丢；`-F` 跟踪文件名，轮转后自动打开新文件继续。生产/长测试环境用 `-F`。

**Q：怎么只看文件的最后 100 行？**
A：`tail -n 100 文件` 或 `tail -100 文件`。

## 小结

- 看末尾：`tail -n 数字`；实时跟踪：`tail -f`（长测试用 `-F`）
- 过滤别忘 `grep --line-buffered`
- `tail -n +N` = 从第 N 行看到尾
- 配 [head](./daily-practice-head.md) 取中间任意行段
