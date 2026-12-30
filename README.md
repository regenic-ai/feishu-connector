# feishu-connector
feishu-connector

## 连接身份

从 `lark-cli profile list` 选择已登录的配置名，在新增连接时填写。需要支持 `--profile` 且 `auth status --json` 能返回应用 ID 和用户 Open ID 的 CLI。连接器校验品牌、应用和用户身份，命名配置只使用 CLI，禁用默认 HTTP 令牌回退。参见 [飞书 CLI 配置说明](https://github.com/larksuite/cli/issues/29)。

留空沿用共享登录。旧记录和游标保持不变，不自动归入新账号。独立连接按安装实例区分会话、消息和访问范围，目录、同步、发送和媒体操作固定使用指定配置。更换身份请新增连接。撤权或绑定不匹配时请恢复原登录，避免在运行中重命名或替换配置。

本地测试使用模拟 CLI。部署时配合 [Regenic 核心更新](https://github.com/regenic-ai/regenic/pull/574)，并用测试账号验证登录、历史同步、发送和附件。
