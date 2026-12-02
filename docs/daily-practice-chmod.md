# chmod 修改文件权限

`chmod = change mode（修改模式）`

控制"谁能对这个文件读/写/执行"。脚本下了没权限执行、`Permission denied` 报错、日志文件要限制访问——都是 chmod 的场景。

## 先理解：权限模型（看懂 ls -l）

```shell
$ ls -l test.sh
-rwxr-xr-- 1 user user 128 Nov 28 10:00 test.sh
 └┬┘└┬┘└┬┘
  │  │  └─ 其他人（other）：r-- 只读
  │  └──── 同组（group）：r-x 读+执行
  └─────── 属主（user）：rwx 读+写+执行
```

三种权限：`r`=读（4）、`w`=写（2）、`x`=执行（1）。三类人：属主、同组、其他。

## 数字法（最快）

每类人的权限 = 数字相加：`rwx`=4+2+1=**7**、`r-x`=4+1=**5**、`rw-`=4+2=**6**

```shell
chmod 755 test.sh     # rwxr-xr-x：脚本标准权限（自己全权，别人读+执行）
chmod 644 config.ini  # rw-r--r--：普通文件标准权限
chmod 600 secret.key  # rw-------：只有自己能读写（密钥文件）
chmod 777 share/      # 所有人全权（危险！测试目录可以，生产慎用）
```

## 符号法（局部调整）

```shell
chmod +x test.sh      # 所有人加执行权限（最常用，下载的脚本先敲这个）
chmod u+x test.sh     # 只给属主加执行
chmod go-w file.txt   # 去掉组和其他的写权限
chmod -R 755 mydir/   # -R 递归整个目录
```

## 实战场景（车载测试）

```bash
# 场景1：测试脚本拷到设备上，跑不起来
./run_test.sh
# bash: ./run_test.sh: Permission denied
chmod +x run_test.sh      # 加执行权限就好（最高频的坑）

# 场景2：日志目录只允许特定用户访问
chmod -R 750 /data/testlogs/

# 场景3：诊断证书/密钥文件收紧权限
chmod 600 device.key

# 场景4：误操作把权限搞乱了，看当前权限状态
ls -l                     # 长格式查看权限
stat -c "%a %n" test.sh   # 直接看数字权限（755）
```

## 踩坑记录

- **目录的 x 权限 = 能不能进入（cd）它**——目录去掉 x 后，有 r 也只能看文件名进不去
- `chmod -R 777` 一时爽，安全火葬场——递归全权是面试里经典的"反模式"
- chmod 改的是权限，改属主是另一个命令 [chown](./daily-practice-chown.md)
- 脚本 Permission denied 还有一个隐藏原因：文件系统挂载成 noexec（U 盘常见）——`cp` 到普通目录再跑

## 练一练

::: details 练习 1：让脚本只有自己能读写执行，其他人一律不能碰
```shell
chmod 700 run_test.sh     # rwx------
```
:::

::: details 练习 2：不记数字，给所有用户加上执行权限怎么写？
```shell
chmod +x test.sh          # 等价于 chmod a+x test.sh
```
:::

## 面试高频问答

**Q：755、644、600 分别是什么意思？**
A：755 = 属主读写执行、组和其他读执行（脚本常用）；644 = 属主读写、其他人只读（普通文件）；600 = 仅属主读写（密钥/敏感文件）。数字由 r=4 w=2 x=1 相加而来。

**Q：脚本执行报 Permission denied 怎么办？**
A：① `chmod +x 脚本` 加执行权限；② 还不行检查文件系统是否 noexec 挂载（U 盘常见，拷到 home 目录再执行）；③ 也可以 `bash 脚本.sh` 绕过执行位直接解释运行。

**Q：chmod 777 有什么问题？**
A：任何人都能读写执行——多用户环境下任何人可篡改/删除你的文件，脚本被植入恶意内容后还能被执行。安全和规范上都是红线，正确做法是最小权限原则：文件 644、脚本 755、敏感文件 600。

## 小结

- 数字口诀：r=4 w=2 x=1，相加得权限
- 三个肌肉记忆：755 脚本、644 文件、600 密钥
- 最常用的一条：`chmod +x 脚本`
- 目录的 x = 能不能 cd 进去
