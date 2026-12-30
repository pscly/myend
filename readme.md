#  简介

此项目是集大家于一身的项目
实现功能:

1. 模拟共享网盘系统
2. 后端专用接口模拟
3. 文本加密签名验证
4. 集成自动化 DDNS 

## 运行

### 使用docker

1. docker-compose up -d
   
### 使用 uv 本地运行

```bash
cd flask_s
uv sync
uv run python app.py
```

也可以直接运行脚本：

```bash
./flask_s/run.sh
```

### 监听地址（IPv4 / IPv6）

默认绑定 `::`（IPv6 通配地址），在支持双栈的系统上同时接受 IPv4 与 IPv6 连接；若运行环境不支持 IPv6，会自动回退到 `0.0.0.0`。可通过环境变量 `HOST` 覆盖，例如 `HOST=0.0.0.0` 仅监听 IPv4。Docker Compose 会透传 `HOST`；若需要从宿主机通过 IPv6 访问，请同时在 `docker-compose.yaml` 的 `ports` 中发布 IPv6 端口（如 `"[::]:31002:31001"`）。


## TODO

1. 考虑补充开放API文档
2. 加密解密功能也整个接口出来试试

## 私有配置

复制根目录的 `.env.example` 到同目录的 `.env`，仅在本机填写新值，限制文件权限。Docker Compose 会传入列出的变量。直接启动 Python 时，请用进程环境注入，应用不会自行加载 .env。请勿把真实值放入源码、测试或示例中。更改后需重新创建容器或重启相应进程才会生效。

- 支付使用 PAY_URL（HTTPS 网关根地址）、PAY_PID、PAY_KEY、SERVER_URL（回调站点根地址）。商户密钥只参与本地签名。
- 钉钉使用 DINGTALK_WEBHOOK 和 DINGTALK_SECRET，需要启用加签。
- 企业微信使用 WECOM_CORP_ID、WECOM_CORP_SECRET、WECOM_AGENT_ID、WECOM_TO_USER。
- 支付和消息服务优先读非空环境变量，兼容私有的 flask_s/y_data.yaml 同名字段。缺少配置时相应接口返回 503。
- FILES2_PWD 为空时禁止通过口令访问私密盘，保留已授权的登录访问。请避免在共享链接或访问日志中记录口令。
- SQL 数据库连接串使用 SQLALCHEMY_DATABASE_URI。
- MongoDB 通过 MONGODB_PWD 设置口令。邮件默认收件人通过 E_TO 设置，留空时使用发件账号。
