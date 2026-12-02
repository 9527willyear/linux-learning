# tar 打包与压缩

`tar = tape archive（磁带归档）`

把一堆文件/目录打成一个包（常顺带压缩）。日志打包归档、固件包解压、测试报告收集——Linux 世界的"压缩包"标准格式。

## 先理解：打包 ≠ 压缩

- **打包**：100 个文件合成 1 个文件（体积不变）——tar 干的
- **压缩**：把文件变小——gzip（.gz）/ xz（.xz）干的
- 日常看到的 `.tar.gz`（= `.tgz`）就是"先 tar 打包再 gzip 压缩"

## 基本用法（记三个字母组合就够）

```shell
# 打包+压缩（c=create）
tar -czvf logs.tar.gz /var/log/mytest/

# 解压（x=extract）
tar -xzvf logs.tar.gz                 # 解压到当前目录
tar -xzvf logs.tar.gz -C /tmp/        # 解压到指定目录

# 只看内容不解压（t=list）
tar -tzvf logs.tar.gz
```

| 字母 | 含义 |
|---|---|
| `c` / `x` / `t` | 创建 / 解压 / 查看（**三选一**，互斥） |
| `z` | 用 gzip 压缩（对应 .gz） |
| `v` | 显示过程（verbose） |
| `f` | 指定文件名（**必须放最后**，后面紧跟文件名） |
| `-C 目录` | 解压到指定位置 |

## 实战场景（车载测试）

```bash
# 场景1：测试结束打包所有日志提单/归档
tar -czvf bug_20251128_logs.tar.gz /var/log/mytest/ ./test_report/

# 场景2：收到固件包/工具链，解压
tar -xzvf toolchain.tar.gz -C /opt/

# 场景3：拿到一个包先看看里面是啥（防止解压出一堆文件污染当前目录）
tar -tzvf xxx.tar.gz | head

# 场景4：从设备上把日志打包后一次性拉回（比 scp 一千个小文件快得多）
ssh root@192.168.1.10 "tar -czf - /var/log/" > logs.tar.gz
# 高阶：远端打包直接流到本地文件，一条命令搞定
```

## 踩坑记录

- **`f` 必须紧贴文件名**：`tar -czvf 包名 目录` ✅；`tar -czfv 包名` 会把 v 当文件名报错
- 解压前**先 `-t` 看一眼**：有的包没套顶层目录，直接解压会把几十个文件撒在当前目录
- `.tar.gz` 用 `z`，`.tar.xz` 用 `J`，`.tar.bz2` 用 `j`——记混了会报错；新版 tar 能自动识别，写 `tar -xf` 就行
- 打包时文件还在被写（比如正在抓的日志），包里的文件可能不完整——先停写入再打包

## 练一练

::: details 练习 1：把 /home/user/test 目录打包压缩成 test.tar.gz 放到 /tmp
```shell
tar -czvf /tmp/test.tar.gz /home/user/test/
```
:::

::: details 练习 2：只想确认包里有没有 config.yaml，不解压
```shell
tar -tzvf 包名.tar.gz | grep config.yaml
```
:::

## 面试高频问答

**Q：tar 常用参数？**
A：三选一的动作：`c` 创建、`x` 解压、`t` 查看；`z` gzip 压缩、`v` 显示过程、`f` 指定文件（必须最后）、`-C` 指定解压目录。口诀：压缩 `czvf`，解压 `xzvf`。

**Q：tar、tar.gz、zip 的区别？**
A：tar 只打包不压缩；tar.gz = tar 打包 + gzip 压缩（Linux 标准）；zip 是 Windows 世界常见格式（Linux 用 zip/unzip 命令处理）。Linux 环境默认用 tar.gz。

**Q：怎么把远程服务器的日志打包拉回本地？**
A：两种方式——① 远端 `tar -czvf` 打包，再 `scp` 拉回；② 一条流式命令：`ssh host "tar -czf - /var/log/" > logs.tar.gz`（省去中间文件）。

## 小结

- 口诀：`c` 打包、`x` 解包、`t` 看包，配 `zvf`
- 解压前 `-t` 先验货
- `.tar.gz` = 打包 + gzip；新版 tar `xf` 自动识别格式
- 远程打包一条流：`ssh host "tar -czf - 目录" > 本地文件`
