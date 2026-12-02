# ssh 远程登录与 scp 远程拷贝

`ssh = secure shell（安全外壳）` / `scp = secure copy（安全拷贝）`

车载测试的设备（域控、T-Box、台架）都在实验室架子上，不可能抱台显示器去操作——**ssh 上去干活，scp 传文件**，这是每天进门第一件事。

## 一、ssh 远程登录

```shell
ssh user@192.168.1.10              # 基本姿势：用户名@设备IP
ssh -p 2222 user@192.168.1.10      # 非默认端口用 -p
ssh root@192.168.1.10 "dmesg | tail -5"   # 不登录，直接执行单条命令拿结果
```

首次连接会问 `Are you sure you want to continue connecting (yes/no)?`——输 `yes`（它在确认对端指纹，防中间人冒充）。

## 二、scp 传文件（基于 ssh 的拷贝）

```shell
# 本地 → 设备（推固件、推脚本）
scp test_script.py user@192.168.1.10:/home/user/

# 设备 → 本地（拉日志回来分析，测试高频）
scp user@192.168.1.10:/var/log/app.log ./

# 整个目录（-r）
scp -r user@192.168.1.10:/data/logs/ ./logs/

# 非默认端口（注意：scp 用大写 -P，和 ssh 的小写 -p 相反！）
scp -P 2222 file.txt user@192.168.1.10:/tmp/
```

## 三、免密登录（自动化脚本的前提）

```bash
# 1. 生成密钥对（一路回车）
ssh-keygen -t rsa

# 2. 把公钥装到设备上
ssh-copy-id user@192.168.1.10

# 3. 之后 ssh/scp 都不再要密码
# 自动化脚本里要批量操作设备，必须先配好免密
```

## 实战场景（车载测试）

```bash
# 场景1：上班套路——连台架、起监控、跑测试
ssh root@192.168.1.10
tail -F /var/log/diagd.log

# 场景2：把域控上的抓包文件拉回来用 Wireshark 分析
scp root@192.168.1.10:/tmp/capture.pcap ./

# 场景3：批量检查 10 台设备的服务状态（免密是前提）
for ip in 192.168.1.{11..20}; do
  ssh root@$ip "systemctl is-active diagd"
done

# 场景4：SSH 老断线，长测试用 tmux 兜底
ssh root@192.168.1.10
tmux new -s longtest    # 会话跑在设备上，断线不丢（见 tmux 页）
```

## 踩坑记录

- **ssh 是 `-p`，scp 是 `-P`**（大小写相反）——搞混报错看不懂
- 连不上先分层查：`ping` 通吗 → `ssh -v` 看详细过程 → 对端 `ss -tunlp | grep :22` 服务起了吗
- 设备 IP 变过（DHCP 重分配）会报 "Host key verification failed"——删除旧指纹：`ssh-keygen -R 192.168.1.10`
- 免密失败常见原因：设备上 `~/.ssh` 权限必须 700，`.ssh/authorized_keys` 必须 600，松了 sshd 不认

## 练一练

::: details 练习 1：不登录设备，直接拿到它的内核版本
```shell
ssh user@192.168.1.10 "uname -r"
# 命令作为参数直接执行，结果返回本地
```
:::

::: details 练习 2：把设备上 /data/logs 整个目录拉回本地 ./backup 目录
```shell
scp -r user@192.168.1.10:/data/logs/ ./backup/
```
:::

## 面试高频问答

**Q：ssh 怎么实现免密登录？**
A：本地 `ssh-keygen` 生成密钥对，`ssh-copy-id user@主机` 把公钥写入对端 `~/.ssh/authorized_keys`，之后登录走密钥认证不再要密码。自动化脚本批量操作设备的前提。注意对端 .ssh 目录权限 700、authorized_keys 权限 600。

**Q：怎么把远程服务器的文件拷到本地？**
A：`scp user@主机:/远程路径 ./本地路径`，目录加 `-r`，非默认端口用大写 `-P`。量大或频繁同步可用 rsync（增量、断点续传）。

**Q：SSH 连接不上怎么排查？**
A：分层：`ping` 网络层 → `telnet/nc 主机 22` 或 `ss` 看端口 → `ssh -v` 看握手细节 → 对端 `systemctl status sshd` 看服务 → 防火墙/密钥权限。

## 小结

- 登录 `ssh user@IP`，单条命令 `ssh user@IP "命令"`
- 传文件 `scp [-r] 源 目标`，端口是**大写 -P**
- 免密两件套：`ssh-keygen` + `ssh-copy-id`
- 长任务连上去先开 [tmux](./daily-practice-tmux.md)
