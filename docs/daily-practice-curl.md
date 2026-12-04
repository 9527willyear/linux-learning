# curl 接口请求工具

`curl = Client URL（客户端 URL 工具）`

用命令行发 HTTP 请求。**接口测试的入门工具**——测一个 API 通不通、返回对不对、鉴权有没有效，不需要打开 Postman，一条 curl 就搞定。后端联调、T-Box 云端接口测试、健康检查脚本里全是它。

## 为什么学它而不只用 Postman

- 服务器/车机台架上**没有图形界面**，只有命令行，curl 是唯一能用的
- curl 命令可以**直接写进脚本**做自动化（定时探测接口、CI 里做冒烟测试）
- 面试必问，Postman 操作没法在面试里讲，curl 命令可以

## 基本用法

```shell
# 最简单的 GET 请求
curl http://192.168.1.100:8080/api/vehicle/status

# 只看响应头（查状态码、服务类型）
curl -I http://192.168.1.100:8080/api/status

# 显示详细过程（请求头+响应头+耗时，排查问题必加）
curl -v http://192.168.1.100:8080/api/status
```

## 输出怎么看（以 -v 为例）

```
> GET /api/status HTTP/1.1            ← 你发出的请求行
> Host: 192.168.1.100:8080
> User-Agent: curl/7.81.0
>
< HTTP/1.1 200 OK                     ← 服务器返回的状态行（最重要的一行）
< Content-Type: application/json
< Content-Length: 58
<
{"code":0,"msg":"ok","data":{...}}    ← 响应体（业务数据）
```

**`>` 开头是你发的，`<` 开头是服务器回的**，最后一坨是响应体。排查"是我的问题还是服务端的问题"，看这里一目了然。

## 高频参数（接口测试四件套）

```shell
# ① -X 指定请求方法
curl -X POST http://api.example.com/login
curl -X PUT http://api.example.com/user/123
curl -X DELETE http://api.example.com/user/123

# ② -H 加请求头（Content-Type、鉴权 token 都靠它）
curl -H "Content-Type: application/json" http://api.example.com/data
curl -H "Authorization: Bearer eyJhbGci..." http://api.example.com/user

# ③ -d 带请求体（POST/PUT 的数据）
curl -X POST http://api.example.com/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"123456"}'

# ④ -o 把响应存到文件 / -s 静默模式（脚本里用）
curl -s -o result.json http://api.example.com/data
```

## 状态码速查（面试必考）

| 状态码 | 含义 | 测试视角 |
| --- | --- | --- |
| 200 | 成功 | 正常 |
| 301/302 | 重定向 | 地址变了，加 `-L` 自动跟随 |
| 400 | 请求参数错误 | 检查你发的 JSON 格式 |
| 401 | 未认证 | token 没带或失效 |
| 403 | 无权限 | 带了 token 但权限不够 |
| 404 | 接口不存在 | URL 路径错了，或服务没部署这个接口 |
| 500 | 服务器内部错误 | **服务端 bug，提单** |
| 502/504 | 网关错误/超时 | 后端服务挂了或太慢 |

## 实战场景

```bash
# 场景1：车载 T-Box 云端接口冒烟测试——登录拿 token，再查车辆状态
TOKEN=$(curl -s -X POST http://api.example.com/login \
  -H "Content-Type: application/json" \
  -d '{"username":"tester","password":"xxx"}' | grep -oE '"token":"[^"]+"' | cut -d'"' -f4)

curl -s -H "Authorization: Bearer $TOKEN" http://api.example.com/vehicle/status

# 场景2：定时健康检查脚本（服务挂了能第一时间发现）
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://192.168.1.100:8080/health)
[ "$STATUS" != "200" ] && echo "$(date) 服务异常: $STATUS" >> alert.log

# 场景3：测接口响应时间（性能摸底）
curl -o /dev/null -s -w "总耗时: %{time_total}s\n" http://api.example.com/data
```

## 踩坑记录

- JSON 里有双引号时，整个 `-d` 用**单引号**包住（shell 不会解析单引号内的内容）
- 返回 301/302 不代表错——URL 变了，加 `-L` 让 curl 自动跟随重定向再试
- `-d` 一加，curl 默认变成 POST；显式写 `-X GET -d` 之类的组合容易把自己绕晕，方法写清楚
- HTTPS 自签名证书报错的，临时调试用 `-k` 跳过证书校验（**生产环境禁用**，会失去加密意义）
- 只想要状态码不想要内容：`-o /dev/null -s -w "%{http_code}"`

## 练一练

::: details 练习 1：向登录接口 POST 一个 JSON，要求带正确的 Content-Type
```shell
curl -X POST http://api.example.com/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'
```
:::

::: details 练习 2：只获取某接口的 HTTP 状态码，不输出内容
```shell
curl -o /dev/null -s -w "%{http_code}" http://api.example.com/data
```
:::

## 面试高频问答

**Q：curl 怎么发 POST 请求带 JSON？**
A：`curl -X POST -H "Content-Type: application/json" -d '{"key":"value"}' URL`。`-X` 定方法、`-H` 定头、`-d` 定体。

**Q：401 和 403 的区别？**
A：401 是"你是谁？"（没认证，token 缺失或失效）；403 是"我知道你是谁，但你没权限"（认证通过，权限不足）。

**Q：curl 和 Postman 的区别？**
A：本质都是发 HTTP 请求。Postman 是图形界面适合手动调试；curl 是命令行，能在无界面的服务器上用、能写进脚本做自动化。测试工程师两个都要会。

**Q：怎么测接口性能？**
A：curl 加 `-w "%{time_total}"` 看单次耗时；压测用 [stress-ng](./daily-practice-stress-ng.md) 思路或专业工具（jmeter）。

## 小结

- 四件套：`-X` 方法、`-H` 请求头、`-d` 请求体、`-v` 看全过程
- 状态码分四档记：2xx 成功、3xx 重定向（加 `-L`）、4xx 你的问题、5xx 服务端的问题
- 脚本里用 `-s` 静默 + `-w "%{http_code}"` 拿状态码做判断
- JSON 请求体用单引号包，避免转义地狱
