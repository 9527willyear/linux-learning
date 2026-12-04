# sudo 以管理员权限执行

`sudo = superuser do（以超级用户身份执行）`

Linux 里普通用户权限有限，改系统配置、装软件、看系统日志这些"动系统"的操作都要提权。sudo 就是**临时借管理员的身份执行一条命令**——不用切换用户，用完就还。

## 为什么不直接用 root

三个原因，也是面试考点：

- **安全**：root 权限太大，一条 `rm -rf` 手滑就毁系统；sudo 每次只放行一条命令，风险可控
- **可追溯**：每条 sudo 命令都记录在日志里（`/var/log/auth.log`），谁干了什么有据可查
- **最小权限原则**：管理员只给特定用户开 sudo 权限，不是人人都当 root

## 基本用法

```shell
sudo command          # 以 root 权限执行 command
sudo apt install vim  # 装软件（典型场景）
sudo vim /etc/hosts   # 改系统配置
sudo systemctl restart nginx   # 管理系统服务
```

首次使用会要求输入**你自己的密码**（不是 root 的密码）——sudo 验证的是"你被授权了吗"，不是"你知道 root 密码吗"。

## 高频用法

```shell
sudo -i               # 直接切换成 root 身份（连续要干很多管理操作时用）
sudo su -             # 同上，另一种写法
sudo -l               # 查看我被授予了哪些 sudo 权限
sudo !!               # 上一条命令加 sudo 重跑（忘了加 sudo 的救星）
sudo -u www-data cmd  # 以指定用户（不是 root）身份执行
```

`sudo !!` 场景演示：

```shell
$ systemctl restart nginx
Failed to restart nginx.service: Access denied    ← 忘了 sudo，权限不够

$ sudo !!                                          ← 等价于 sudo systemctl restart nginx
[sudo] password for user:
# 成功
```

## sudo 配置文件（了解即可）

权限配置在 `/etc/sudoers` 文件里，**只能用 `visudo` 命令编辑**（它会在保存时检查语法，防止改坏导致谁都 sudo 不了）：

```
# 含义：用户  在哪台主机=(以谁的身份)  能执行什么命令
tester   ALL=(ALL)       ALL              # tester 可以 sudo 任何命令
deploy   ALL=(root)      NOPASSWD: /usr/bin/systemctl  # deploy 免密只能管服务
```

`NOPASSWD` 常见于自动化脚本——脚本里没法交互输密码，管理员会专门给脚本账号配免密 sudo。

## 实战场景

```bash
# 场景1：查看系统日志（普通用户没权限读）
sudo cat /var/log/auth.log
sudo dmesg | grep -i error

# 场景2：排查端口占用（看别的用户的进程需要提权）
sudo lsof -i :8080
sudo ss -tlnp | grep 8080

# 场景3：车载台架上改网络配置后重启服务
sudo vim /etc/netplan/01-config.yaml
sudo netplan apply

# 场景4：抓包需要管理员权限
sudo tcpdump -i eth0 -w capture.pcap
```

## 踩坑记录

- **sudo 后环境变量会变**：`sudo echo $PATH` 里的 `$PATH` 还是你的（shell 先解析再交给 sudo），但命令执行时的 PATH 是 root 的——脚本放自己目录里 sudo 后找不到命令，多半是这个原因，用绝对路径
- `sudo vim /etc/sudoers` 直接编辑是**大忌**，语法错了所有人 sudo 全废，必须用 `visudo`
- 重定向不归 sudo 管：`sudo echo x > /root/file` 会报权限拒绝，因为 `>` 是你的 shell 执行的。正确写法：`echo x | sudo tee /root/file`
- 密码 5 分钟内不用重复输（sudo 有短暂的"信任期"），这是特性不是 bug

## 练一练

::: details 练习 1：不用 sudo 读 /var/log/auth.log 失败了，用一条命令补救（不重打命令）
```shell
sudo !!
```
:::

::: details 练习 2：把一行配置追加写入只有 root 能写的 /etc/sysctl.conf
```shell
echo "net.ipv4.ip_forward=1" | sudo tee -a /etc/sysctl.conf
```
:::

## 面试高频问答

**Q：sudo 和 su 的区别？**
A：`su` 是**切换用户**（切到 root 要 root 密码，切过去就一直是 root）；`sudo` 是**临时借权**执行单条命令（验证自己的密码，执行完就还原）。sudo 更安全、可审计，企业环境都用 sudo。

**Q：为什么不直接用 root 登录操作？**
A：① 风险大，误操作无缓冲 ② 无法追溯是谁干的 ③ 违反最小权限原则。正规公司 root 密码只有少数人知道，日常操作一律 sudo。

**Q：sudo 执行的日志在哪看？**
A：`/var/log/auth.log`（Debian/Ubuntu）或 `/var/log/secure`（CentOS），记录了谁、什么时间、执行了什么 sudo 命令。

**Q：脚本里需要 sudo 但又不能交互输密码怎么办？**
A：让管理员在 sudoers 里给该用户配置 `NOPASSWD` 指定命令（只放开需要的命令，不要全开）。

## 小结

- sudo = 临时借 root 身份执行一条命令，输的是**自己的密码**
- 忘了 sudo 用 `sudo !!` 补救；重定向提权用 `| sudo tee`
- 查自己权限 `sudo -l`；改权限配置必须用 `visudo`
- sudo vs su：借一条命令 vs 整个切换身份——企业用 sudo 为了可审计
