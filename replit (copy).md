# 助盲跑 · 许邓2026

志愿者与视障跑者的 1v1 陪跑平台——让每一步都有人陪伴。

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS
- API: Express 5
- DB: PostgreSQL + Drizzle ORM（后端尚未对接，前端当前使用 localStorage）
- Storage key: `xudeng2026.bca.v3`

## Where things live

- `artifacts/website/src/App.tsx` — 主应用，tab 导航、TTS、登录状态
- `artifacts/website/src/store.ts` — localStorage 数据管理，全部 CRUD 操作
- `artifacts/website/src/types.ts` — TypeScript 类型定义
- `artifacts/website/src/utils/tts.ts` — 中文 TTS 语音合成
- `artifacts/website/src/components/` — 各 Tab 和弹窗组件

## Architecture decisions

- 纯 localStorage 模式：前端完全自洽，双击 index.html 即可运行
- 角色系统：volunteer（领跑） / blind（跑者） / auditor（审核员，预置账号：审核员/0613）
- 志愿者才能发布活动（双重守卫：UI 隐藏 + 提交校验）
- 接单后活动置灰 + storage 事件实现跨标签同步
- AMap JS API Key: 199d3f6513384e849239b4ac0408d6fd（需在高德后台配 referrer 白名单）

## Product

- 👋 欢迎页：未登录时先展示的落地页（介绍 + 语音朗读 + 「登录」按钮），点登录进入登录页
- 🆘 SOS 紧急求助：仅视障跑者可见，每页固定左下角悬浮红色按钮；点开可设置/拨打紧急联络人（tel: 一键呼叫 + 语音播报）。联络人存 localStorage（key `xudeng2026.sos.<userId>`）
- 📅 活动：浏览/搜索/筛选（全部/可报名/我的）、发布/报名/取消/详情弹窗+地图
- ⚡ 跑步：计时器、距离/配速/卡路里估算、SOS 紧急信号、跑步记录
- 👤 我的：资料、活动历史、跑步记录、退出登录；审核员多"审核中心"入口
- 🛡 审核中心：隐藏/恢复/删除活动，仅审核员可见
- 🔊 TTS：右下角浮动读屏按钮，关键操作均有语音反馈

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- 后端 server.js 已在需求文档中描述但尚未实现，前端用 localStorage 替代
- AMap 需要在高德平台配置 referrer 白名单才能在生产环境正常加载
- 注册时仅能选 volunteer 或 blind，auditor 为预置账号

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
