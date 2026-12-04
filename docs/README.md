# 描述
用于学习linux指令，主打就是熟能生巧，了解每个指令作用

# 网页
https://9527willyear.github.io/linux-learning/

# 学习路线（新同学从这里开始）

本文档分三层，**按顺序学**，不要跳着看：

| 层次 | 内容 | 目标 |
|---|---|---|
| ① 基础命令 | ls / cd / grep / chmod / ps …（下面前五个分组） | 能熟练操作文件、看懂权限 |
| ② 进阶实战命令 | dmesg / journalctl / ss / tcpdump / iperf3 / vmstat / can-utils | 能排查日志、网络、性能问题 |
| ③ 实战场景篇 | 车载测试场景中的命令组合运用 | 能把命令组合起来解决真实问题 |

> 说明：本文档只讲 **Linux**。Android 车机的 adb/logcat 调试不属于 Linux 命令，会单独出文档。

# 指南

## 基础指令

| 命令        | 英文单词/缩写                 | 含义          | 链接     |
| --------- | ----------------------- | ----------- |--------|
| **ls**    | list                    | 列出目录内容      | [ls](./daily-practice-ls.md) |
| **cd**    | change directory        | 切换目录        | [cd](./daily-practice-cd.md) |
| **pwd**   | print working directory | 显示当前路径      | [pwd](./daily-practice-pwd.md) |
| **echo**  | echo（回声）                | 输出字符串/变量    | [echo](./daily-practice-echo.md) |
| **cat**   | concatenate             | 查看文件内容/连接文件 | [cat](./daily-practice-cat.md) |
| **touch** | touch（触碰）               | 创建空文件/修改时间戳 | [touch](./daily-practice-touch.md) |
| **mkdir** | make directory          | 创建目录        | [mkdir](./daily-practice-mkdir.md) |
| **rmdir** | remove directory        | 删除空目录       | [rmdir](./daily-practice-rmdir.md) |
| **rm**    | remove                  | 删除文件/目录     | [rm](./daily-practice-rm.md) |
| **cp**    | copy                    | 复制文件/目录     | [cp](./daily-practice-cp.md) |
| **mv**    | move                    | 移动/重命名      | [mv](./daily-practice-mv.md) |
| **管道/重定向** | pipe / redirect | 命令接力与输出存文件（\|、>、>>、2>&1、tee） | [管道](./daily-practice-pipe.md) |

## 文件查看与处理

| 命令       | 英文含义                            | 功能                | 链接 |
| -------- | ------------------------------- | ----------------- | --- |
| **more** | more（更多）                        | 分页查看文件            | [more](./daily-practice-more.md) |
| **less** | less（更少）                        | 分页查看（比 `more` 强大） | [less](./daily-practice-less.md) |
| **head** | head（头部）                        | 查看前几行             | [head](./daily-practice-head.md) |
| **tail** | tail（尾部）                        | 查看后几行/动态监控日志      | [tail](./daily-practice-tail.md) |
| **grep** | global regular expression print | 全局正则表达式搜索         | [grep](./daily-practice-grep.md) |
| **find** | find（查找）                        | 查找文件/目录           | [find](./daily-practice-find.md) |
| **wc**   | word count                      | 统计行数、单词数、字节数      | [wc](./daily-practice-wc.md) |
| **sort** | sort（排序）                        | 排序内容              | [sort](./daily-practice-sort.md) |
| **uniq** | unique（唯一）                      | 去重                | [uniq](./daily-practice-uniq.md) |
| **awk** | Aho/Weinberger/Kernighan | 按列处理文本、日志统计分析 | [awk](./daily-practice-awk.md) |
| **sed** | stream editor | 流式编辑：替换/删除/提取行 | [sed](./daily-practice-sed.md) |
| **diff** | difference | 对比文件差异（回归验证） | [diff](./daily-practice-diff.md) |
| **xargs** | extended arguments | 把管道输出变成参数，批量处理 | [xargs](./daily-practice-xargs.md) |

## 权限与用户

| 命令         | 英文含义            | 功能        | 链接 |
| ---------- | --------------- | --------- | --- |
| **chmod**  | change mode     | 修改权限      | [chmod](./daily-practice-chmod.md) |
| **chown**  | change owner    | 修改所有者     | [chown](./daily-practice-chown.md) |
| **chgrp**  | change group    | 修改用户组     | [chgrp](./daily-practice-chgrp.md) |
| **who**    | who（谁）          | 显示当前登录用户  | [who](./daily-practice-who.md) |
| **whoami** | who am i        | 显示当前用户名   | [whoami](./daily-practice-whoami.md) |
| **su**     | substitute user | 切换用户      | [su](./daily-practice-su.md) |
| **sudo**   | superuser do    | 以超级用户执行命令 | [sudo](./daily-practice-sudo.md) |
| **passwd** | password        | 修改密码      | [passwd](./daily-practice-passwd.md) |

## 系统与进程

| 命令            | 英文含义           | 功能       | 链接                                   |
|---------------|----------------|----------|--------------------------------------|
| **ps**        | process status | 查看进程     | [ps](./daily-practice-ps.md)         |
| **top**       | top（顶部）        | 动态显示进程   | [top](./daily-practice-top.md)       |
| **kill**      | kill（杀死）       | 终止进程     | [kill](./daily-practice-kill.md)     |
| **df**        | disk free      | 查看磁盘空间   | [df](./daily-practice-df.md)         |
| **du**        | disk usage     | 查看磁盘占用   | [du](./daily-practice-df.md)（并入 df 页）         |
| **free**      | free（空闲）       | 查看内存使用情况 | [free](./daily-practice-free.md)     |
| **uptime**    | uptime（运行时间）   | 系统运行时长   | [uptime](./daily-practice-uptime.md) |
| **uname**     | unix name      | 显示系统信息   | [uname](./daily-practice-uname.md)   |
| **date**      | date（日期）       | 显示时间日期   | [date](./daily-practice-date.md)     |
| **cal**       | calendar       | 显示日历     | [cal](./daily-practice-cal.md)       |
| **systemctl** | system control | 系统操作     | [systemctl](./daily-practice-systemctl.md) |
| **lsof** | list open files | 谁占用了文件/端口 | [lsof](./daily-practice-lsof.md) |
| **nohup** | no hang up | 后台运行，断连不停 | [nohup](./daily-practice-nohup.md) |
| **watch** | watch（监视） | 定时重复执行并刷新显示 | [watch](./daily-practice-watch.md) |
| **mount** | mount（挂载） | 挂载U盘/SD卡/磁盘 | [mount](./daily-practice-mount.md) |

## 网络

| 命令              | 英文含义                   | 功能      | 链接                                       |
|-----------------|------------------------|---------|------------------------------------------|
| **ping**        | ping（声纳）               | 测试网络连通性 | [ping](./daily-practice-ping.md)         |
| **curl**        | client URL             | 发送网络请求  | [curl](./daily-practice-curl.md)         |
| **wget**        | web get                | 下载文件    | [wget](./daily-practice-wget.md)         |
| **ssh**         | secure shell           | 远程登录    | [ssh](./daily-practice-ssh.md)           |
| **scp**         | secure copy            | 远程拷贝    | [scp](./daily-practice-ssh.md)（并入 ssh 页）           |
| **ftp**         | file transfer protocol | 文件传输    | [ftp](./daily-practice-ftp.md)           |
| **netstat**     | network statistics     | 网络状态（新系统用 ss，老嵌入式设备常用它） | [netstat](./daily-practice-netstat.md)   |
| **ifconfig/ip** | interface config       | 网络接口配置（新系统用 ip，老嵌入式设备常用它） | [ifconfig](./daily-practice-ifconfig.md) |
| **ip**          | ip                     | 网络管理    | [ip](./daily-practice-ip.md)             |

## 进阶实战命令

| 命令 | 英文含义 | 功能 | 链接 |
| --- | --- | --- | --- |
| **dmesg** | display message | 查看内核日志（硬件/驱动层） | [dmesg](./daily-practice-dmesg.md) |
| **journalctl** | journal control | 查看服务/系统日志（应用层） | [journalctl](./daily-practice-journalctl.md) |
| **ss** | socket statistics | 查看端口与连接（netstat 的现代替代） | [ss](./daily-practice-ss.md) |
| **tcpdump** | TCP dump | 网络抓包（配合 Wireshark 分析） | [tcpdump](./daily-practice-tcpdump.md) |
| **iperf3** | internet perf v3 | 网络带宽/吞吐量测试 | [iperf3](./daily-practice-iperf3.md) |
| **vmstat** | virtual memory statistics | 系统性能趋势（CPU/内存/IO） | [vmstat/iostat](./daily-practice-vmstat-iostat.md) |
| **iostat** | IO statistics | 磁盘 IO 性能 | [vmstat/iostat](./daily-practice-vmstat-iostat.md) |
| **stress-ng** | stress next generation | 压力测试（CPU/内存/IO 打满） | [stress-ng](./daily-practice-stress-ng.md) |
| **can-utils** | CAN utilities | CAN 总线收发/监听/回放（SocketCAN） | [can-utils](./daily-practice-can-utils.md) |

## 实战场景篇（车载测试）

| 篇章 | 内容 | 链接 |
| --- | --- | --- |
| 总览与 vcan 练习环境 | 学什么、怎么练、零成本虚拟 CAN 环境搭建 | [总览](./car-linux-overview.md) |
| CAN 与车载以太网实战 | can-utils、ip、iperf3、tcpdump、ss 的场景运用 | [网络实战](./car-linux-network.md) |
| 日志·性能·接口实战 | journalctl/dmesg 分层排障、压测、curl/MQTT | [排障实战](./car-linux-debug.md) |

## 工具
| 命令              | 英文含义                   | 功能      | 链接 |
| --------------- | ---------------------- | ------- | --- |
| **tar**         | tape archive            | 压缩和解压缩文件 | [tar](./daily-practice-tar.md) |
| **vim**         | Vi IMproved             | 文本编辑器（服务器上改文件必备） | [vim](./daily-practice-vim.md) |
| **crontab**     | cron table              | 定时任务 | [crontab](./daily-practice-crontab.md) |
| **tmux**        | terminal multiplexer    | 终端复用（断线会话不丢，可分屏） | [tmux](./daily-practice-tmux.md) |
| **screen**      | screen                  | 终端复用（老牌，推荐用 tmux） | [screen](./daily-practice-screen.md) |
| **screen** | screen      | 终端会话管理        | [screen](./daily-practice-screen.md)  |
