# wget 文件下载

`wget = web get（网络获取）`

专注**下载文件**的命令行工具：下安装包、拉日志文件、批量抓资源。和 curl 分工明确：**curl 主攻接口请求，wget 主攻文件下载**。

## 基本用法

```shell
# 下载文件（保存为原始文件名）
wget http://example.com/package.tar.gz

# 指定保存的文件名
wget -O mypackage.tar.gz http://example.com/package.tar.gz

# 下载到指定目录
wget -P /tmp/downloads/ http://example.com/package.tar.gz
```

## 高频参数

```shell
wget -c http://example.com/big.iso       # -c 断点续传（大文件必加，断了接着下）
wget -b http://example.com/big.iso       # -b 后台下载（不占用终端）
wget --limit-rate=1m http://...          # 限速 1MB/s（怕占满带宽影响别人）
wget -q http://example.com/pkg.tar.gz    # 静默模式（脚本里用）
wget -i url_list.txt                     # 批量下载：文件里一行一个 URL
```

## 断点续传演示（最实用的技能）

```shell
# 下到一半网断了/按了 Ctrl+C
wget http://example.com/firmware_2GB.bin
# 已下载 45% 中断...

# 加 -c 重新执行，从 45% 继续，不从头下
wget -c http://example.com/firmware_2GB.bin
```

> **车载场景**：OTA 固件包动辄几个 GB，测试下载固件时 `-c` 是救命参数。

## curl 还是 wget？（面试常考）

| 场景 | 用谁 | 原因 |
| --- | --- | --- |
| 调接口、测 API | **curl** | 请求方法/头/体控制精细 |
| 下载文件 | **wget** | 断点续传 `-c`、批量 `-i`、后台 `-b` 更顺手 |
| 递归下载整个目录 | **wget** | `wget -r` 支持递归，curl 没有 |
| 只要状态码/响应头 | **curl** | `-I`、`-w` 输出格式灵活 |

一句话：**测接口用 curl，下文件用 wget**。

## 实战场景

```bash
# 场景1：下载并解压工具包（部署环境的经典两步）
wget http://example.com/tool.tar.gz
tar -zxvf tool.tar.gz

# 场景2：批量下载一批测试日志（url_list.txt 里每行一个地址）
wget -i url_list.txt -P ./logs/

# 场景3：脚本里静默下载，失败重试 3 次
wget -q --tries=3 --timeout=30 http://example.com/pkg.tar.gz || echo "下载失败"
```

## 踩坑记录

- 大文件忘记加 `-c`，网络抖一下前功尽弃——**下大文件养成必加 `-c` 的习惯**
- HTTPS 证书报错时临时可用 `--no-check-certificate`（同 curl 的 `-k`，生产禁用）
- 文件名里有特殊字符时 URL 要加引号：`wget "http://example.com/file?name=a&id=1"`
- `-b` 后台下载后，进度写在 `wget-log` 文件里，用 `tail -f wget-log` 看进度

## 练一练

::: details 练习 1：下载一个 2GB 固件包，要求支持中断后继续
```shell
wget -c http://example.com/firmware.bin
```
:::

::: details 练习 2：把 10 个日志文件的 URL 放在 urls.txt 里，一次性全部下载到 /tmp/logs
```shell
wget -i urls.txt -P /tmp/logs/
```
:::

## 面试高频问答

**Q：wget 和 curl 的区别？**
A：curl 是通用的 HTTP 客户端，精细控制请求方法/头/体，主攻接口调试；wget 专注下载，支持断点续传（`-c`）、批量（`-i`）、递归（`-r`）、后台（`-b`）。测接口用 curl，下文件用 wget。

**Q：下载中断了怎么办？**
A：`wget -c` 断点续传，从上次下载的位置继续，不重新下载已完成部分。

**Q：怎么在脚本里判断下载成功？**
A：`wget -q` 静默执行后用 `$?` 判断退出码（0 成功），或 `|| echo 失败` 处理。

## 小结

- 下载三参数：`-c` 续传、`-b` 后台、`-i` 批量
- `-O` 改名、`-P` 定目录、`-q` 静默
- 分工记住：curl 测接口、wget 下文件
