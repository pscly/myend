# 知序插件与自定义页面

登录后下滑，在「随手记」右边打开内置插件「中转站余额监控」，或直接访问 `/home#dashboard`。底部标签栏的「+」可添加以下内容。

- 普通页面用于整理链接、笔记和空间。
- 自定义 HTML 可以粘贴代码或导入本地 .html / .htm 文件。保存后每个模块都有自己的标签，已有模块会自动显示。眼睛按钮控制打开此标签时是否自动运行。
- 中转站余额监控默认已添加。点击「添加站点」选择 DeepSeek 或管理员登记的站点。点击站点切换详情，星标站点优先排列。切换账号请另建站点，防止混入原账号的历史。隐藏插件只会收起标签，采集仍继续，随时可以从「+」加回。
- 喝水记录是可编辑源码的 HTML 插件示例，修改后可预览并保存多份，各自独立存储。

插件菜单由 modules.js 中的注册表提供。内置功能随站点代码发布，用户代码只在 HTML 沙箱内运行。首页仅从受登录保护的 `/api/modules/navigation` 读取当前用户的 HTML 模块标识和名称，不加载余额或代码。旧版「自定义」页通过显示别名兼容，保留原页面和笔记。

## 部署

从 flask_s 目录运行 `python -m zhixu.module_cli install`，也可在新装时使用原来的 `python -m zhixu.install`。已有账户库无需迁移。请保持 .zx-modules 目录私有并持久化。使用 SQLite 在线备份方式备份 modules.db。master.key 必须另行安全备份，遗失后已有密钥无法解密。不要将目录提交、作为静态文件或加入公开镜像。

可选的 .zx-modules/sub2api.json 仅由运维编辑，格式如下。

```json
{
  "relay-example":{"name":"示例中转站","host":"relay.example.org"},
  "credits-example":{"name":"示例点数站","host":"credits.example.org","kind":"credits"}
}
```

仅登记你信任、确认提供 HTTPS GET /v1/usage 的公网域名。保存后刷新看板即可使用。默认该接口需返回 balance 和 unit（USD 或 CNY），有 daily_usage 时读取 actual_cost 和 requests。DeepSeek 使用官方 /user/balance 的 balance_infos。密钥只向所选站点发送，禁用重定向，密文绑定用户、模块、站点及完整 URL。不要更改已有标识的域名，迁移后需重新填写密钥。401 或 403 会暂停该模块的自动采集。

点数站选择 credits，读取 remaining 和单位 Credits。只把上海时区 periods.today 的单日费用和请求数写入当日记录，last7d 和 last30d 仅作同一截止日的滚动汇总，避免重复计费。无分日数据的日期留空。

每小时运行一次 `python -m zhixu.module_cli collect`。容器部署可采用 deploy 下的 systemd 单元，先检查容器名和 docker 路径，再安装到 /etc/systemd/system 并运行 `systemctl daemon-reload`、`systemctl enable --now zhixu-balances.timer`。服务退出码非零表示有站点失败。首次可通过界面添加，也可以把“站点标识到 API Key”的 JSON 对象经安全标准输入交给 `python -m zhixu.module_cli seed-owner`。只处理唯一的在用主题管理员，跳过已存在的站点。

按北京时间每天保留最后一次成功余额，历史不自动删除，界面可切换近 7、30、90 天。比较昨日和今天的余额差时包含充值、赠额等变化。每日实际费用沿用站点日期，缺失留空。采集失败保留上次余额。用户手动刷新每站间隔一分钟。

## HTML 和存储

支持内联 CSS、JavaScript、data 图片。仅运行自己信任的内容，勿在代码里放密钥。独立 sandbox iframe 没有同源权限，默认禁止外部资源、表单及网络请求。预览只使用临时内存。运行异常可用 `/home?safe=1#dashboard` 停用自定义模块脚本并编辑或删除模块。

```html
<button id="inc">记录一次</button><output id="value"></output>
<script>
(async () => {
  const out = document.querySelector('#value')
  out.value = await zx.get('count') ?? 0
  document.querySelector('#inc').onclick = async () => {
    const next = Number(out.value) + 1
    await zx.set('count', next)
    out.value = next
  }
})()
</script>
```

- 每个模块有独立的 JSON 键值空间。异步接口为 zx.get(key)、zx.set(key,value)、zx.delete(key)、zx.keys()。不存在的键返回 null。键名长度 1–128 个字符，每条序列化值上限 1 MiB。请捕获超限等错误。删除模块会一并删除它的记录。
- 每个账号默认 50 MB，1 MB 按 1,048,576 字节计。独立 SQLite 库按账号隔离，管理员在看板底部「配额管理」按用户调整。逻辑用量含代码、标题、站点标识、加密凭证、历史、键值的字节数以及每模块 128、每记录 48 字节的固定开销。SQLite 索引、空闲页和原有待办等不计入。降低配额保留现有记录，超额时只允许不增加用量的操作。
- 每人最多 48 个模块，其中最多 16 个站点。每分钟最多提交 8 次密钥。HTML 长度上限 256000 字符。页面中可调高度 100–800 像素。

## Markdown 随手记

随手记默认是时间流。点击空白编辑区会展开，输入内容自动保存在本机草稿，点击其他区域会保存并收起，Ctrl/Cmd+Enter 保存后继续新建。保存结果是 Markdown 文件，默认使用北京时间命名，也可以从文件位置菜单指定文件名和文件夹。点击已有记录进入阅读模式，点击放大编辑进入深色 Markdown 源码和实时预览工作台。

支持 @ 引用笔记、待办、附件和插件，双中括号引用笔记，#标签，任务清单、代码块、表格和拖放或粘贴附件。图片和附件进入私有对象存储，使用 AES-GCM 加密，正文、附件、HTML 模块、中转站历史与插件数据共用每个账号默认 50 MB 的空间。管理员可以在余额看板的配额管理中调整。

导入导出入口支持单个 Markdown、Markdown 文件夹 ZIP、Obsidian 笔记库 ZIP 和 Memos 迁移 ZIP。Memos 迁移使用官方 manifest.json 与 memos/*.json 格式，先预览新增、跳过、附件和空间占用，再确认写入。导出的 Memos 笔记全部设为 PRIVATE，不迁移账号、Space、评论权限或外链文件。导出的 ZIP 未加密，请妥善保存。

旧版「随手记」页面仍保留。首次使用新版时可以在左侧「旧版内容」中复制文字笔记，旧页面不会被改写。Markdown 编辑器和 Memos 格式转换均在登录后的接口中运行，不会在首页载荷中包含正文或附件。
