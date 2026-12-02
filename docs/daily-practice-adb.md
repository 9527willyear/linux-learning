# adb 与 logcat（Android 车机调试）

`adb = Android Debug Bridge（安卓调试桥）`

电脑和 Android 设备之间的"万能遥控器"：传文件、进 shell、装应用、抓日志全靠它。**Android 车机（IVI）测试工程师每天敲得最多的命令，没有之一**。

## 先理解：adb 的架构

```
你的电脑（adb 客户端） ←—USB线/WiFi—→ 车机（adbd 守护进程）
```

电脑上的 `adb` 命令通过 USB 或网络发给车机上的 adbd 执行。所以第一步永远是：**确认连接上了**。

```shell
adb devices
# 正常：emulator-5554   device
# 异常：设备列表是空的（查线、查车机是否开了 USB 调试）
```

多台设备同时连着时，每个命令要加 `-s 设备序列号` 指定操作哪台。

## 一、设备操作基础命令

```shell
adb devices                      # 列出已连接设备
adb shell                        # 进入车机的 shell（就是一台 Linux！）
adb shell ls /sdcard             # 不进入，直接执行单条命令

adb push test.txt /sdcard/       # 电脑 → 车机
adb pull /data/logs ./logs       # 车机 → 电脑（抓日志回分析必用）

adb install app.apk              # 安装应用
adb uninstall com.xxx.app        # 卸载（参数是包名）

adb reboot                       # 重启车机

# 网络连接（不用插线，车机测试常用）
adb connect 192.168.1.100:5555
```

## 二、logcat 抓日志（核心中的核心）

Android 所有应用和系统的日志都汇到 logcat，**APP 崩溃、ANR、功能异常的证据都在这里**。

```shell
# 基础姿势：带时间戳，存文件（后台慢慢分析）
adb logcat -v time > log.txt

# 只看 Error 级别（星号=所有TAG）
adb logcat *:E

# 只看指定 TAG
adb logcat -s "MyApp"

# 清空缓冲区（开始测试前清一下，日志更干净）
adb logcat -c

# 看所有缓冲区（含 crash 专用缓冲区）
adb logcat -b all
```

级别从低到高：`V`(啰嗦) → `D`(调试) → `I`(信息) → `W`(警告) → `E`(错误) → `F`(致命)。

## 三、APP 操作与信息查看

```shell
# 拉起一个 APP
adb shell am start -n com.xxx.app/.MainActivity

# 强制停止 APP
adb shell am force-stop com.xxx.app

# 查看 APP 内存占用
adb shell dumpsys meminfo com.xxx.app

# 查看 CPU 占用
adb shell dumpsys cpuinfo | grep com.xxx

# 查看当前前台显示的 Activity
adb shell dumpsys window | grep mCurrentFocus
```

## 四、monkey 稳定性压测

```shell
# 对指定 APP 随机乱点 50000 次（模拟用户瞎操作）
adb shell monkey -p com.xxx.app -v 50000

# 标准压测流程：
adb logcat -v time > stress_log.txt &     # 1. 后台抓日志
adb shell monkey -p com.xxx.app -v 50000  # 2. 开始压测
# 3. 跑完后搜证据
grep -iE "FATAL|ANR|crash" stress_log.txt
```

**两个关键词**：
- `FATAL EXCEPTION` = APP 崩溃（闪退）
- `ANR in com.xxx` = 应用无响应（卡死超过 5 秒）

## 实战场景（车载测试）

```shell
# 场景1：车机 APP 闪退 —— 抓崩溃日志
adb logcat -c                          # 先清空
adb logcat -v time > crash.txt &       # 后台抓
# 复现闪退，然后：
grep -A 30 "FATAL EXCEPTION" crash.txt
# FATAL 下面紧跟的 30 行就是崩溃堆栈，贴进 bug 单

# 场景2：车机越用越卡 —— 查 APP 内存是否泄漏
adb shell dumpsys meminfo com.xxx.app | grep "TOTAL"
# 每小时记一次 TOTAL 值，持续上涨不回落 = 泄漏实锤

# 场景3：整机 72 小时稳定性测试
adb logcat -v time -b all > stability.log &
adb shell monkey -p com.xxx -v 1000000 --throttle 500
# --throttle 500：每次操作间隔500ms，更像真人
```

## 踩坑记录

- **`adb devices` 列表为空**：查 USB 调试是否开启、线是不是数据线（很多线只充电！）、驱动装没装
- logcat 全量日志**滚得飞快**，盯着屏幕看等于白看——永远重定向到文件再 grep
- 车机量产版可能**关了 adbd 或改了端口**，连不上先问研发要打开方式
- `adb pull` 拉 `/data/data/` 下的私有目录会权限不足，那是应用私有区，需要 root 或应用自己导出

## 练一练

::: details 练习 1：APP 测试中闪退了，写出你抓证据的完整命令序列
```shell
adb logcat -c                        # 清旧日志
adb logcat -v time > crash.txt &     # 后台带时间戳抓
# 复现操作让 APP 闪退
grep -B 2 -A 30 "FATAL EXCEPTION" crash.txt
# 崩溃堆栈连同时间戳一起提 bug 单
```
:::

::: details 练习 2：怎么确认车机当前前台显示的是哪个界面（Activity）？
```shell
adb shell dumpsys window | grep mCurrentFocus
# 输出如：mCurrentFocus=Window{xxx com.xxx.app/.MainActivity}
```
:::

## 面试高频问答

**Q：APP 崩溃/ANR 你怎么定位？**
A：`adb logcat -v time` 重定向到文件后台抓取，复现后搜 `FATAL EXCEPTION`（崩溃）或 `ANR in`（无响应），拿到完整堆栈和时间戳提单。ANR 常见原因是主线程做了耗时操作（网络请求、大数据库查询）。

**Q：adb 常用命令说几个？**
A：`adb devices` 确认连接、`adb shell` 进设备、`adb push/pull` 传文件、`adb logcat` 抓日志、`adb install` 装包、`adb shell dumpsys meminfo` 看内存、`adb shell monkey` 压测。

**Q：logcat 日志太多怎么过滤？**
A：按级别 `adb logcat *:E` 只看错误；按 TAG `-s "标签名"`；开始测试前 `adb logcat -c` 清空缓冲区；长期抓包重定向到文件事后 grep。

## 小结

- 连接第一：`adb devices` 确认设备在线
- 日志第一：`adb logcat -v time > 文件`，永远存文件再 grep
- 崩溃看 `FATAL EXCEPTION`，卡死看 `ANR`
- monkey 压测 + logcat 抓包 = 稳定性测试标准组合
