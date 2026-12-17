# Changelog

## [0.1.5] - 2026-12-17

`@regenic/connector-contract` 和 `@regenic/plugin-host` 改由内核提供。安装包不再自带这两份模块。

## [0.1.4] - 2026-12-15

用当前 lark-cli 的 DPoP 登录加载会话。

## [0.1.3] - 2026-12-15

安装包带上 `@regenic/connector-contract` 和 `@regenic/plugin-host`。市场安装不再把它们留在 peer 里，驱动可以加载。

## [0.1.2] - 2026-12-14

保存的用户令牌过期时，会话列表改由 lark-cli 加载。

## [0.1.1] - 2026-12-11

准备步骤由包声明：`lark-cli` 未安装时只显示安装，已安装但未登录时只显示登录。

## [0.1.0] - 2026-12-10

首个独立发布版本：从 Regenic 内核拆出，通过应用市场按 npm 包安装。
