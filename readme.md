<p align="center">
  <img src="docs/screens/mark.svg" width="72" alt="">
</p>
<h1 align="center">知序 · myend</h1>
<p align="center">一张随节气变换的个人首页。看一眼山色，记下今天要做的事。</p>
<p align="center">
  <strong><a href="https://pscly.github.io/myend/">打开互动演示 ↗</a></strong>　·　
  <a href="#本地运行">本地运行</a>　·　
  <a href="flask_s/zhixu/README.md">部署指南</a>　·　
  <a href="flask_s/zhixu/API.md">待办 API</a>
</p>

<a href="https://pscly.github.io/myend/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screens/day-night.png">
    <img src="docs/screens/day.png" width="100%" alt="浮翠桌面首页，左侧显示冬至山水与时钟，右侧是今日待办，下方是快捷访问和时辰">
  </picture>
</a>

## 在浮翠里逛一逛

[打开演示](https://pscly.github.io/myend/)就能试用，无需注册。拖动山间的圆形透镜放大细节，轻点透镜，看看这一候的风景。

- **今日待办**　点「＋」记下新任务，勾选后看看今天的进度。展开清单还能拆分子任务、设置到期日。
- **快捷访问**　把常用网站放到手边，按用途分组。桌面和手机可以各排一套布局。
- **随手记**　打开「周末散步路线」改几行，或随手写下一条新笔记。
- **时令历书**　翻看农历和节气，切换昼夜，展开山水卡片进入沉浸视图。

<p align="center">
  <img src="docs/screens/phone.png" width="31%" alt="手机上的浮翠首页和快捷访问">
  &nbsp;
  <img src="docs/screens/phone-sky.png" width="31%" alt="时令历书的公历、农历和节气">
  &nbsp;
  <img src="docs/screens/phone-landscape.png" width="31%" alt="冬至二候，麋角解的沉浸风景">
</p>

> 演示使用虚构数据，编辑保存在当前浏览器。点右上角「演示」→「恢复示例」可以重新开始。演示不提供登录、云端同步、上传或后端 API，请勿输入隐私信息。

## 本地运行

**myend** 是可自托管的 Flask 个人工作台，**知序** 是它的首页。完整应用支持账号同步、待办 API，也保留了文件共享、消息通知等工具。

安装 [uv](https://docs.astral.sh/uv/) 后，在终端运行以下命令。项目使用 Python 3.12，仓库已经包含构建好的前端。

```bash
git clone https://github.com/pscly/myend.git
cd myend/flask_s
uv sync --frozen
uv run --frozen python -m zhixu.install
uv run --frozen flask --app app run --host 127.0.0.1 --port 31001
```

访问 [本地首页](http://127.0.0.1:31001/) 即可用游客模式体验。[原工具页](http://127.0.0.1:31001/explore) 仍可访问。已有数据库请先做一致性备份，再执行安装命令。

默认采用邀请注册。游客和普通账号进入自定首页，演示中的「浮翠」是专属账号主题。配置方法见[知序部署指南](flask_s/zhixu/README.md)。

<details>
<summary><strong>只在本机预览浮翠演示</strong></summary>

在仓库根目录执行，使用 Python 标准库即可。

```bash
python3 demo/build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
```

打开 [127.0.0.1:8000](http://127.0.0.1:8000/)。重新构建前先移走旧的 `_site` 目录。GitHub Pages 使用[同一份构建脚本](demo/build.py)，只发布生成的静态文件。

</details>

<details>
<summary><strong>使用 Docker Compose 部署</strong></summary>

从仓库根目录开始。按 [Compose 配置](docker-compose.yaml) 准备 `.env` 和宿主机文件 `/etc/pscly-myend/flask-session-key`。会话密钥需要 **32 字节原始随机数据**，限制读取权限，容器以只读方式挂载。已有部署请保留原密钥。

```bash
docker compose build y_end_py
docker compose run --rm --no-deps y_end_py python -m zhixu.install
docker compose up -d y_end_py
```

通过 `python app.py` 或容器默认命令启动时，留空 `HOST` 会优先使用 IPv4 / IPv6 双栈。系统无法提供双栈时自动回退到 IPv4。上面的 Flask CLI 示例仍只监听本机 IPv4。

| `HOST` | 监听范围 |
| --- | --- |
| `127.0.0.1` 或 `::1` | 只监听指定协议的本机回环地址 |
| `0.0.0.0` | 所有 IPv4 接口 |
| `::` | 要求双栈，不可用时启动失败 |

也可指定本机其他 IP。指定地址无法绑定时启动失败。容器内的回环地址仅容器自身可访问。要让反向代理从宿主机访问，并限制其他主机直接访问，可保留容器内 `HOST` 为空，将 Compose 的端口映射改为 `127.0.0.1:31002:31001`。公网 IPv6 还需域名 AAAA 记录、可路由的 IPv6 入口和反向代理支持。

默认映射宿主机端口 `31002` 到容器端口 `31001`。部署前请按需限制端口访问范围，外部访问通过 HTTPS 反向代理。备份及升级步骤见[部署指南](flask_s/zhixu/README.md)。

</details>

<details>
<summary><strong>可选服务与环境变量</strong></summary>

将根目录的 [`.env.example`](.env.example) 复制为 `.env`，限制文件权限，只填写用到的配置。请勿将实际凭据、数据库或私人书签提交到仓库。

| 用途 | 环境变量 |
| --- | --- |
| 支付 | `PAY_URL`（HTTPS 网关根地址）、`PAY_PID`、`PAY_KEY`、`SERVER_URL`（回调站点根地址） |
| 钉钉机器人 | `DINGTALK_WEBHOOK`、`DINGTALK_SECRET`，需启用加签 |
| 企业微信 | `WECOM_CORP_ID`、`WECOM_CORP_SECRET`、`WECOM_AGENT_ID`、`WECOM_TO_USER` |
| 私密盘 | `FILES2_PWD`，留空仅允许已授权的登录访问，避免口令写入链接或日志 |
| 数据库 | `SQLALCHEMY_DATABASE_URI`、`MONGODB_USER`、`MONGODB_PWD` |
| 邮件 | `E_TO`，留空时默认发给发件账号 |

Compose 会传入配置文件中列出的变量。直接运行 Python 时请通过进程环境注入。也可以在仓库根目录运行 `./flask_s/run.sh`，脚本会把本机的 `.env` 当作 Shell 代码加载，请仅使用可信文件。更新配置后需重启对应进程或重新创建容器。

支付和消息服务优先读取非空环境变量，兼容私有 `flask_s/y_data.yaml` 同名字段。配置缺失时相应接口返回 503。商户密钥仅用于本地签名。

</details>

## 开发与维护

- [首页前端](flask_s/zhixu/desk/) · [模板构建与账号初始化](flask_s/zhixu/README.md) · [待办 API 接入](flask_s/zhixu/API.md)
- 在 `flask_s` 下执行 `uv run --frozen python -m unittest discover -s tests`，使用 Node.js 执行 `node --test tests/desk-layout.cjs`。

[MIT License](LICENSE)
