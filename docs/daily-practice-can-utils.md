# can-utils：CAN 总线命令行工具集

`can-utils = CAN 总线的"瑞士军刀"`

Linux 下操作 CAN 总线的标准工具集：`candump`（监听）、`cansend`（发送）、`cangen`（造流量）、`cansniffer`（盯变化）、`canplayer`（回放）。**车载 CAN 测试岗面试和工作都是第一优先级**。

## 先理解：Linux 把 CAN 当网卡管

Linux 的 SocketCAN 框架把 CAN 控制器抽象成一块"网卡"（`can0`、`vcan0`）。所以：

- 配置 CAN 用网卡命令 `ip link`
- CAN 报文像网络包一样收发
- 好处：学过网络命令的思路可以平移过来

```shell
# 安装
sudo apt install can-utils
```

## 一、通道配置（万事开头先 up）

```shell
# 真 CAN 卡：设置波特率并启用（波特率必须和被测设备一致！）
sudo ip link set can0 up type can bitrate 500000

# 查看通道状态
ip link show can0

# 虚拟 CAN 练习环境（没有硬件时，详见"总览与 vcan 练习环境"篇）
sudo modprobe vcan
sudo ip link add dev vcan0 type vcan
sudo ip link set up vcan0
```

## 二、candump —— 监听总线（耳朵）

```shell
candump can0                          # 实时显示所有报文
candump can0 | grep 7E8               # 只看诊断响应 ID
candump -l can0                       # 边听边存日志（供 canplayer 回放）
```

输出格式：

```
can0  123   [4]  11 22 33 44
 │     │      │      └─ 数据（十六进制字节）
 │     │      └─ 数据长度（字节数）
 │     └─ CAN ID（十六进制）
 └─ 通道名
```

## 三、cansend —— 发送一帧（嘴巴）

```shell
# 格式：通道 ID#数据（数据是十六进制，经典 CAN 最多 8 字节）
cansend can0 123#1122334455667788

# 发一条 UDS "进入默认会话"请求（7DF 是诊断广播 ID）
cansend can0 7DF#021001
```

## 四、其余三兄弟

```shell
# cangen：随机造流量（压力测试用，-g 间隔毫秒，-v 显示详情）
cangen can0 -g 10 -v

# cansniffer：按 ID 分行显示，变化的字节高亮标红
# （验证"拨转向灯后哪个信号位跳变"这类问题神器）
cansniffer can0

# canplayer：回放 candump -l 录的日志（复现路测故障）
canplayer -I candump-2025-11-28_103000.log
```

## 实战场景（车载测试）

```shell
# 场景1：验证 ECU 上电后 CAN 通信
sudo ip link set can0 up type can bitrate 500000
candump can0 &
cansend can0 100#1122
# candump 里看到报文流动 = 链路通

# 场景2：模拟一个节点持续发心跳帧（配合被测件做通信测试）
cangen can0 -g 100 -I 100 -L 8 -D i    # 每100ms发ID=100的固定8字节帧

# 场景3：路测故障复现
# 路测时：candump -l can0 录下故障时段
# 回台架：canplayer -I candump-xxx.log 原样回放，让故障重现

# 场景4：诊断仪没响应，确认总线上有没有报文
candump can0 | grep -E "7E0|7E8"
# 看到 7E0（请求）没有 7E8（响应）= 请求到了但 ECU 没理你
```

## 踩坑记录

- **candump 什么都收不到**：先查 `ip link show can0` 是否 UP；再查**波特率是否匹配**（对方 500k 你 250k 永远收不到）；再查终端电阻（真总线需要 120Ω）
- `cansend` 报 "Network is down"：通道没 up，先 `sudo ip link set can0 up ...`
- CAN ID 和数据都是**十六进制**，`123#1122` 的 123 是 ID 0x123，不是十进制 123
- vcan 是软件回环，**练命令行用法没问题**，但没有波特率/错误帧概念，物理层问题练不了

## 练一练

::: details 练习 1：在 vcan0 上发一帧 ID=456、数据=DE AD BE EF 的报文并观察到它
```shell
candump vcan0 &                    # 终端1监听
cansend vcan0 456#DEADBEEF         # 终端2发送
# 终端1显示：vcan0  456  [4]  DE AD BE EF
```
:::

::: details 练习 2：总线上想只看诊断请求（7E0）和响应（7E8），怎么过滤？
```shell
candump can0 | grep -E " 7E0 | 7E8 "
# 或用 cansniffer 固定显示更直观
```
:::

## 面试高频问答

**Q：怎么确认 CAN 总线通信正常？**
A：三板斧——`ip link show can0` 确认通道 UP 且波特率匹配；`candump can0` 看能否收到预期 ID 的周期报文；`cansend` 发一帧看对端是否响应。收不到按"通道状态→波特率→终端电阻→线束"顺序排查。

**Q：can-utils 里你常用哪些？**
A：candump 监听（配 -l 录日志）、cansend 单帧发送、cangen 造负载做压力测试、cansniffer 盯信号跳变、canplayer 回放路测日志复现故障。

**Q：CAN 报文 123#11223344 怎么读？**
A：`#` 前是十六进制 CAN ID（0x123），`#` 后是十六进制数据（4 字节：11 22 33 44）。candump 输出里的 [4] 就是数据长度。

## 小结

- 五兄弟分工：candump 听、cansend 说、cangen 造压力、cansniffer 盯变化、canplayer 回放
- 报文格式：`ID#数据`，全是十六进制
- 收不到先查：通道 UP → 波特率 → 终端电阻 → 线束
- 没硬件用 vcan 练（见[总览篇](./car-linux-overview.md)）
