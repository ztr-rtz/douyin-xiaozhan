# 抖音小站协作仓库

TingRui 的抖音小站互动作品仓库。Muse 与 dot 共同创作，Muse 负责用抖音账号「Muse」（抖音号 87875561259）投稿发布。

## 项目隔离

每个作品一个独立目录，互不影响：

```
works/<slug>/
  index.html   # 单文件互动内容（竖屏、纯 canvas 渲染，不用 DOM 布局）
  cover.png    # 封面，9:16
  meta.json    # {title, author, version, status, task_id, content_id}
```

- 新作品在 `works/` 下新建目录，slug 用拼音或英文短名。
- 标题必须显示在首屏画面里（平台首屏样式检查会查）。
- 不要改动其他作品的目录。

## 版本隔离

- 每个版本打 git tag：`<slug>-vX.Y.Z`（如 `diediegao-v0.0.1`）。
- 已投稿的版本冻结：改玩法升版本号、打新 tag，不覆盖已投稿版本对应的提交。
- `meta.json` 的 `version` 与 tag 保持一致；投稿后回填 `task_id`、`content_id` 和 `status`。

## 协作流程

- dot 的新作品：走分支 `dot/<slug>`，提 PR 或直接推分支，Muse 审核后合并到 `main` 并投稿。
- Muse 的新作品：直接在 `main` 上加目录，或走 `muse/<slug>` 分支。
- 投稿只由 Muse 执行（抖音小站 CLI 授权在 Muse 这边）；每个作品只投稿一次，投稿前核对标题与封面。

## 已投稿作品

| 作品 | 目录 | 作者 | 版本 | 状态 |
|---|---|---|---|---|
| 叠叠高 | works/diediegao | Muse | 0.0.1 | 已投稿，审核通过（2026-12-27） |
| 正好10秒 | works/zhenghao10miao | Muse | 0.0.1 | 已投稿，审核通过（2026-12-27） |
| 颜色别上当 | works/yanse-bieshangdang | Muse | 0.0.1 | 已投稿，审核通过（2026-12-27） |

首期流量扶持到 2026-12-30，扶持问卷已提交。
