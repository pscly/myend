# 知序 v1.0.3

首页位于 `/` 与 `/home`。原首页在 `/explore`。登录沿用 Flask-Login 的用户名会话，内容按 `users.id` 隔离。游客布置存于当前浏览器，可在登录后选择导入。天气为可编辑文字。

## 部署

在 `flask_s` 下运行 `python -m zhixu.install` 创建同步表。已有数据库先做 SQLite 一致性备份。安装可重复执行，不更新已有账号或覆盖已有首页。正式环境需按 Compose 配置只读挂载 32 字节会话密钥并通过 HTTPS 访问。请勿把密钥、数据库、私有书签或配置提交到仓库。

需要专属主题时，使用 `python -m zhixu.install --owner ID NAME < /受保护的路径/import.json` 一次性指定已有管理员。输入对象包含 links 数组及 sites 图标映射。仅空白初始化可用 `{"links":[],"sites":{}}`。若账号已有首页，原首页保留。请勿复用已有用户的数字 ID。

默认邀请注册。管理员在头像菜单中管理注册策略。邀请码只可成功注册一次，使用后可生成新码。新账号 user_type 为 0，不自动开放旧私密盘。桌面和手机布局按主题分别保存。首页按版本检查写入冲突，最多保留十版历史。时辰记录单独增删。

## 待办

使用新依赖重建镜像后运行上述安装命令。不要在升级时导入首页。所有账号可通过 `/home?open=todo#work` 使用待办，在「API 管理」设置授权，详见 [接入指南](API.md)。

图片使用服务端已有的 COS 配置，在 `zhixu/todo/` 下分账号加密保存。备份时同时保留 SQLite 数据库和 COS 对象，数据库中的图片密钥不可丢失。备份应限制访问。

## 维护

在本目录安装 package.json 中的开发依赖后运行 `npm run build`，同时提交生成的 guest.html、sync.html、owner.html。模板由 Flask 按身份选择，禁止将目录整体映射成静态资源。运行时无需 Node。回到 `flask_s` 运行 `python -m unittest discover -s tests`。
