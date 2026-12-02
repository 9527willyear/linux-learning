# ifconfig 网络接口配置

> ⚠️ **新旧更替要分环境**：在现代 Linux 发行版（Ubuntu 22.04 等）上，ifconfig 已被 [ip 命令](./daily-practice-ip.md)取代，默认不再安装。**但是**——车载嵌入式设备常用 BusyBox 精简系统，量产 ECU、老款域控上往往**只有 ifconfig 可用**。所以正确姿势是：新系统用 `ip`，老设备上 `ifconfig` 也要会看会用。

`ifconfig interface config`

`网络接口配置` 配置和显示网络接口参数。

## 基本用法
```shell
# 显示所有网络接口信息
ifconfig

# 显示指定网络接口信息
ifconfig eth0

# 启用网络接口
ifconfig eth0 up

# 禁用网络接口
ifconfig eth0 down
```

## 高级用法
```shell
# 设置IP地址
ifconfig eth0 192.168.1.100

# 设置子网掩码
ifconfig eth0 192.168.1.100 netmask 255.255.255.0

# 设置MTU
ifconfig eth0 mtu 1500

# 启用或禁用ARP协议
ifconfig eth0 arp
ifconfig eth0 -arp
```

## 示例
```shell
ifconfig
# 显示所有网络接口的配置信息

ifconfig eth0 192.168.1.100 netmask 255.255.255.0
# 为eth0接口设置IP地址和子网掩码

ifconfig eth0 up
# 启用eth0网络接口
```