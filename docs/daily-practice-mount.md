# mount / umount 挂载与卸载

`mount = 挂载`

Linux 里插入 U 盘/SD 卡后**不会自动出现盘符**——设备是个"文件"，要挂载到某个目录才能读写。车载测试导日志、刷机拷固件，天天和 U 盘打交道。

## 先理解：挂载是什么意思

Windows：插 U 盘 → 自动出现 E: 盘。
Linux：插 U 盘 → 内核只识别到一个**设备文件** `/dev/sdb1` → 你要把它"挂"到一个目录（如 `/mnt/usb`）上，之后访问 `/mnt/usb` 就是在读写 U 盘。

```
/dev/sdb1（U盘本体）──mount──→ /mnt/usb（一个空目录当"挂载点"）
```

## 基本用法

```shell
# 1. 插上 U 盘，找到它是哪个设备（看内核刚识别到什么）
dmesg | tail -10
# 或列出所有块设备：
lsblk

# 2. 创建挂载点并挂载
sudo mkdir -p /mnt/usb
sudo mount /dev/sdb1 /mnt/usb

# 3. 正常使用
ls /mnt/usb
cp test.log /mnt/usb/

# 4. 用完卸载（相当于 Windows 的"安全弹出"）
sudo umount /mnt/usb
```

## 实战场景（车载测试）

```bash
# 场景1：从域控上把日志拷到 U 盘带走
lsblk                                   # 找到 U 盘（如 sdb1）
sudo mount /dev/sdb1 /mnt/usb
cp -r /var/log/mytest/ /mnt/usb/
sudo umount /mnt/usb                    # 必须卸载后再拔！

# 场景2：往域控拷固件刷机包
sudo mount /dev/sdb1 /mnt/usb
cp /mnt/usb/firmware_v2.bin /data/update/
sudo umount /mnt/usb

# 场景3：查看当前挂载了什么、各分区用量
df -h
# 或看详细挂载信息：
mount | grep sdb
```

## 踩坑记录

- **不 umount 直接拔 U 盘 = 数据可能没写完**（Linux 有写缓存）——拷完文件务必 umount，报 "device is busy" 就用 `lsof /mnt/usb` 查谁占着（多半是你自己还 cd 在里面）
- 设备名别认死：`sdb1` 不固定，**每次插都先 `lsblk` 确认**，挂错设备可能挂到系统盘上
- U 盘是 NTFS 格式可能挂不上（缺驱动）：`sudo apt install ntfs-3g`
- 挂载点目录必须**先存在**：`mkdir -p /mnt/usb`

## 练一练

::: details 练习 1：插入 U 盘后，写出从识别到安全拔除的完整命令序列
```shell
lsblk                        # 1. 确认设备名（如 sdb1）
sudo mkdir -p /mnt/usb       # 2. 建挂载点
sudo mount /dev/sdb1 /mnt/usb
cp xxx /mnt/usb/             # 3. 读写
cd ~                         # 4. 离开挂载目录（否则 umount 报 busy）
sudo umount /mnt/usb         # 5. 卸载后再拔
```
:::

::: details 练习 2：umount 时报 "target is busy"，怎么处理？
```shell
lsof /mnt/usb       # 看谁在用这个目录
# 常见原因：自己终端还 cd 在里面 → cd 出来
# 或有进程在读写 → kill 后再 umount
```
:::

## 面试高频问答

**Q：Linux 下 U 盘怎么使用？**
A：插上后 `lsblk` 或 `dmesg` 确认识别到的设备名（如 /dev/sdb1），`mount /dev/sdb1 /mnt/xxx` 挂载到目录，读写完成后 `umount` 卸载再拔。没图形界面的设备（域控/服务器）全靠这套流程导数据。

**Q：mount 和 Windows 的盘符有什么区别？**
A：Windows 给每个设备分配独立盘符（C: D: E:）；Linux 是单一目录树，设备要挂载到树的某个目录上才能访问——一切皆文件，设备也是文件。

**Q：umount 提示 busy 怎么办？**
A：有进程正在使用该挂载点（最常见是自己还 cd 在里面）。`lsof /mnt/xxx` 找到占用者，退出目录或结束进程后再卸载。紧急情况可 `umount -l`（懒卸载），但正常流程先查占用。

## 小结

- 流程五步走：`lsblk` 认设备 → `mkdir` 建目录 → `mount` 挂载 → 读写 → `umount` 卸载
- 不卸载就拔 = 数据可能丢失
- busy 报错用 [lsof](./daily-practice-lsof.md) 查占用
- 识别设备的消息在 [dmesg](./daily-practice-dmesg.md) 里看
