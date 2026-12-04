# systemctl 服务管理

`systemctl = system control（系统控制）`

systemd 是 Linux 的"服务大管家"——系统里跑的各种后台服务（nginx、docker、自定义的采集程序）都由它统一管。systemctl 就是你对这个大管家下达指令的入口：**启动、停止、重启、开机自启、看状态**。

## 先理解：服务（service）是什么

服务 = 在后台持续运行的程序。比如：

- nginx：一直跑着等 HTTP 请求
- sshd：一直跑着等 SSH 连接
- 车载场景：数据采集服务一直跑着往服务器传日志

这些程序不是你手动 `./app` 启动的（那样终端一关就没了），而是注册给 systemd，让它**开机自动拉起、崩溃自动重启、统一管日志**。

## 输出怎么看（status 逐行解读）

```shell
systemctl status nginx
```

```
● nginx.service - A high performance web server
   Loaded: loaded (/lib/systemd/system/nginx.service; enabled; ...)  ← ①
   Active: active (running) since Mon 10:23:45; 2h 31min ago          ← ②
 Main PID: 1234 (nginx)                                                ← ③
    Tasks: 3 (limit: 4915)
   Memory: 12.5M                                                       ← ④
   CGroup: /system.slice/nginx.service
           ├─1234 nginx: master process
           └─1235 nginx: worker process
Mon 14:55:01 systemd[1]: Starting nginx...                            ← ⑤
Mon 14:55:02 systemd[1]: Started nginx.
```

| 行 | 含义 | 排查时看什么 |
| --- | --- | --- |
| ① Loaded | 服务文件加载情况、`enabled`=开机自启 | enabled/disabled 对不对 |
| ② Active | **当前状态**：active (running) 正常；failed 挂了；inactive 没启动 | 第一眼就看这行 |
| ③ Main PID | 主进程号 | 配合 ps/kill 用 |
| ④ Memory | 内存占用 | 内存泄漏线索 |
| ⑤ 最近日志 | 最后几行日志 | 启动失败原因常写在这 |

## 高频命令（按使用频率排序）

```shell
# 状态与启停（需要 sudo）
sudo systemctl status nginx      # 看状态（排查第一步）
sudo systemctl start nginx       # 启动
sudo systemctl stop nginx        # 停止
sudo systemctl restart nginx     # 重启（改了配置后用）

# 开机自启
sudo systemctl enable nginx      # 设置开机自启
sudo systemctl disable nginx     # 取消开机自启

# 排查专用
sudo systemctl --failed          # 列出所有启动失败的服务（排障神器）
sudo systemctl list-units --type=service --state=running   # 看正在跑的服务
journalctl -u nginx -f           # 实时看该服务的日志（配合 journalctl 页）
```

## 实战场景

```bash
# 场景1：服务挂了排查四步走（标准动作，背下来）
sudo systemctl status myapp          # ① 看状态和最近日志
journalctl -u myapp -n 50            # ② 看更完整的日志找报错
sudo systemctl restart myapp         # ③ 尝试重启
sudo systemctl status myapp          # ④ 确认恢复 active (running)

# 场景2：台架上的采集服务改了配置不生效
sudo systemctl restart data-collector    # 改配置必须重启才生效

# 场景3：部署新服务后设置开机自启（重启设备后不用手动拉）
sudo systemctl enable data-collector
sudo systemctl is-enabled data-collector   # 验证：输出 enabled

# 场景4：设备重启后发现服务没起来，批量查失败服务
sudo systemctl --failed
```

## enable 和 start 的区别（高频混淆点）

```
start  = 现在跑起来（重启设备后就没了）
enable = 注册"开机时自动跑"（现在不一定在跑）

新部署服务要两条都执行：
sudo systemctl start myapp     ← 现在跑
sudo systemctl enable myapp    ← 以后开机自动跑

（或一条：sudo systemctl enable --now myapp）
```

## 踩坑记录

- `restart` 会短暂中断服务（先停再启）；只想重新读配置用 `reload`（不是所有服务都支持）
- 改了服务的 `.service` 配置文件后必须 `sudo systemctl daemon-reload`，否则 systemctl 还按旧配置跑
- 服务启动失败先看 `journalctl -u 服务名 -n 50`，**不要盲重启**——重启解决不了配置错误
- `Active: active (exited)` 不是异常！一次性任务（跑完就退出的脚本型服务）正常状态就是这个

## 练一练

::: details 练习 1：设备重启后发现 nginx 没启动，怎么排查并彻底解决？
```shell
sudo systemctl status nginx        # 发现是 inactive (dead)
sudo systemctl start nginx         # 先拉起来恢复业务
sudo systemctl enable nginx        # 设开机自启，根治"重启就没了"
```
:::

::: details 练习 2：列出系统里所有启动失败的服务
```shell
sudo systemctl --failed
```
:::

## 面试高频问答

**Q：systemctl 常用命令？**
A：status 看状态、start/stop/restart 启停、enable/disable 开机自启、--failed 查失败服务。日志配合 `journalctl -u 服务名`。

**Q：enable 和 start 的区别？**
A：start 立即启动（重启失效）；enable 设置开机自启（不影响当前）。新服务要两个都做，或 `enable --now` 一条搞定。

**Q：服务起不来了怎么排查？**
A：`status` 看最近日志 → `journalctl -u 服务名 -n 50` 看完整日志找报错 → 修配置/依赖 → `daemon-reload`（如果改了 service 文件）→ restart。

**Q：改了 .service 文件要注意什么？**
A：必须 `sudo systemctl daemon-reload` 让 systemd 重新加载配置，再 restart 服务，否则修改不生效。

## 小结

- 五件套：status / start / stop / restart / enable
- 排查先看 `status` 的 Active 行和最近日志，再 `journalctl -u` 深挖
- enable ≠ start：一个管"以后开机跑"，一个管"现在跑"
- 改 service 文件后先 `daemon-reload`
