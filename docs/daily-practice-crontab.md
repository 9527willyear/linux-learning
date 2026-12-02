# crontab 定时任务

`cron（时间之神 Chronos）+ tab（表）`

让 Linux **自动定时**执行命令或脚本：每小时记录一次内存、每天凌晨清理旧日志、每分钟检查服务活没活着——自动化测试和稳定性观测的基础设施。

## 先理解：五颗星的时间格式

```
┌─────────── 分钟 (0-59)
│ ┌───────── 小时 (0-23)
│ │ ┌─────── 日 (1-31)
│ │ │ ┌───── 月 (1-12)
│ │ │ │ ┌─── 星期 (0-7，0和7都是周日)
│ │ │ │ │
* * * * *  要执行的命令
```

| 写法 | 含义 |
|---|---|
| `* * * * *` | 每分钟 |
| `0 * * * *` | 每小时整点 |
| `*/5 * * * *` | 每 5 分钟 |
| `0 2 * * *` | 每天凌晨 2 点 |
| `0 9 * * 1-5` | 周一到周五早上 9 点 |

## 基本用法

```shell
# 编辑当前用户的定时任务（第一次会让你选编辑器，选 vim 或 nano）
crontab -e

# 查看当前已有的定时任务
crontab -l

# 删除所有定时任务（危险！想清楚）
crontab -r
```

在 `crontab -e` 里每行写一个任务：

```shell
# 每小时记录一次内存（内存泄漏观测自动化！）
0 * * * * free -h >> /home/user/mem_monitor.log

# 每天凌晨 2 点清理 7 天前的日志
0 2 * * * find /var/log/mytest -name "*.log" -mtime +7 -delete

# 每 5 分钟检查一次诊断服务，没起就拉起来
*/5 * * * * systemctl is-active diagd || systemctl restart diagd
```

## 实战场景（车载测试）

```bash
# 场景1：稳定性测试期间自动记录资源趋势（人下班了数据照记）
crontab -e
# 加一行：
# */10 * * * * echo "=== $(date) ===" >> /tmp/res.log; free -h >> /tmp/res.log; vmstat 1 3 >> /tmp/res.log

# 场景2：每天定时跑自动化测试脚本（下班后跑，早上看报告）
# 30 18 * * * cd /home/user/autotest && python3 run_all.py >> report.log 2>&1

# 场景3：域控存储小，自动清理旧抓包文件防爆盘
# 0 */4 * * * find /tmp -name "*.pcap" -mtime +1 -delete
```

## 踩坑记录

- **环境变量坑（最高频）**：cron 的环境和你登录的终端不一样，`python3` 可能找不到——脚本里**写绝对路径**（`/usr/bin/python3`），或者在 crontab 里先定义 PATH
- 命令里的 `%` 是特殊字符（换行符），date 要写成 `+\%Y-\%m-\%d` 转义，或者干脆包成脚本再调用
- 任务没执行先查：cron 服务起没起（`systemctl status cron`）、语法对不对、去 `/var/log/syslog` 里 grep CRON 看执行记录
- 输出别忘了重定向，不然 cron 会把输出当邮件发给你（多数系统根本收不到，等于丢了）

## 练一练

::: details 练习 1：写一个定时任务，每 10 分钟把当前时间和内存使用情况追加到 /tmp/mem.log
```shell
crontab -e
# 添加：
# */10 * * * * date >> /tmp/mem.log; free -h >> /tmp/mem.log
```
:::

::: details 练习 2："每周一到周五的下午 6 点半执行 /home/user/daily_test.sh" 怎么写？
```shell
30 18 * * 1-5 /home/user/daily_test.sh
# 分钟30 小时18 日* 月* 星期1-5
```
:::

## 面试高频问答

**Q：crontab 五个星号分别代表什么？**
A：分、时、日、月、星期。`*` 表示"每"，`*/5` 表示"每5个单位"，`1-5` 表示范围，逗号表示枚举（如 `1,3,5`）。

**Q：crontab 任务没执行，怎么排查？**
A：① `systemctl status cron` 确认服务在跑；② `crontab -l` 确认任务写对了；③ 检查命令是否用了绝对路径（cron 环境变量和终端不同）；④ `grep CRON /var/log/syslog` 看执行记录；⑤ 确认输出有重定向，报错能看见。

**Q：怎么实现"服务挂了自动拉起"？**
A：crontab 加一条每分钟检查：`*/1 * * * * systemctl is-active myservice || systemctl restart myservice`。更专业的做法是让 systemd 自己管（`Restart=always`），面试能答出这个加分。

## 小结

- 五颗星：分 时 日 月 星期
- `crontab -e` 编辑，`-l` 查看，`-r` 全删（慎用）
- 脚本用**绝对路径**，输出**必重定向**
- 测试场景两大用途：定时记录资源趋势、定时跑自动化脚本
