# sed 流编辑器

`sed = stream editor（流式编辑器）`

不打开文件，直接对文本**按行批量处理**：替换、删除、插入。改配置、清洗日志、批量处理数据，一行命令顶手工改一小时。

## 先理解："流"是什么意思

普通编辑器（vim）是打开整个文件慢慢改；sed 是让文本像流水一样**逐行流过**，每经过一行就按你的规则处理一下，结果流出来。好处：几个 G 的大文件也能处理（不占内存），适合自动化脚本。

## 基本用法

```shell
# 替换：把每行第一个 error 换成 ERROR（只输出到屏幕，不改文件）
sed 's/error/ERROR/' test.log

# 替换所有匹配（g = global）
sed 's/error/ERROR/g' test.log

# 真正写回文件（-i = in-place，危险！先备份）
sed -i.bak 's/error/ERROR/g' test.log    # 自动生成 test.log.bak 备份

# 删除含 DEBUG 的行
sed '/DEBUG/d' test.log

# 只打印第 10~20 行（-n 静默 + p 打印）
sed -n '10,20p' test.log
```

## 进阶用法

```shell
# 删除空行
sed '/^$/d' test.log

# 在含 "server" 的行后面插入一行
sed '/server/a # 这是新增的配置' app.conf

# 只替换第 5 行
sed '5s/8080/9090/' app.conf

# 多条规则一起用（-e）
sed -e '/DEBUG/d' -e 's/INFO/信息/g' test.log

# 正则：提取 14:30~14:39 的日志（时间段提取，排障常用）
sed -n '/14:3[0-9]/p' system.log
```

## 实战场景（车载测试/日常工作）

```bash
# 场景1：批量改配置——把测试环境 IP 换成正式环境
sed -i.bak 's/192.168.1.10/10.20.30.40/g' *.conf

# 场景2：清洗日志——删掉 DEBUG 行再看，瞬间清爽
sed '/DEBUG/d' app.log | less

# 场景3：提取故障时段日志（给开发提单附证据）
sed -n '/2025-11-28 14:30/,/2025-11-28 14:35/p' system.log > fault.log

# 场景4：改 DBC/脚本里的信号名（批量重命名）
sed -i 's/VehicleSpeed/VehSpd/g' testcase.py
```

## 踩坑记录

- **`-i` 直接改原文件，不可撤销**——养成 `-i.bak` 自动备份的习惯
- sed 默认**只改每行第一个匹配**，忘了 `g` 是最高频错误
- 替换内容含 `/` 时换分隔符：`sed 's|/old/path|/new/path|g'`（用 | 代替 /）
- macOS（BSD sed）和 Linux（GNU sed）的 `-i` 写法不同，面试/换平台要注意

## 练一练

::: details 练习 1：把 scores.txt 里的 zhangsan 全部改成张三，并保留原文件备份
```shell
sed -i.bak 's/zhangsan/张三/g' scores.txt
# 原文件自动备份为 scores.txt.bak
```
:::

::: details 练习 2：只查看 system.log 的第 100 到 150 行
```shell
sed -n '100,150p' system.log
# 对比：head -150 system.log | tail -51 也行，但 sed 更直接
```
:::

## 面试高频问答

**Q：sed 常用操作说几个？**
A：替换 `sed 's/旧/新/g'`；删除行 `sed '/关键词/d'`；打印行范围 `sed -n '10,20p'`；就地修改加 `-i`（建议 `-i.bak` 留备份）。

**Q：怎么批量替换目录下所有文件里的某个字符串？**
A：`sed -i.bak 's/旧/新/g' *.conf`，或配合 find：`find . -name "*.py" -exec sed -i 's/旧/新/g' {} +`。

**Q：sed 的 s 命令里 / 和 g 分别是什么？**
A：`s/旧/新/` 的 s 是 substitute（替换）；末尾 g 是 global（替换该行所有匹配，不加则只换第一个）。

## 小结

- 两个动作记牢：`s/旧/新/g`（替换）、`/关键词/d`（删行）
- `-n '起始,结束p'` 提取行范围，排障取证常用
- `-i` 前先想备份：`-i.bak`
- 分工口诀：grep 找、sed 改、[awk](./daily-practice-awk.md) 算
