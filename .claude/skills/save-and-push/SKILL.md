---
name: save-and-push
description: 存档并推送代码变更。使用场景：用户要求提交代码、git commit、push、存档推送。
allowed-tools: Bash
---

# Save & Push 存档推送

当用户调用此命令时，完成以下操作：

## 步骤

1. **检查状态** — 运行 `git status`，展示待提交的文件
2. **生成 commit message** — 根据 `git diff --staged` 的实际改动，生成一段中文 commit message，格式：
   - 标题用 emoji 前缀概括改动类型（如 ✨ 🐛 🔧 📝）
   - 正文列出每条主要改动，一句话描述
   - 末尾追加 `Co-Authored-By: Claude <noreply@anthropic.com>`
3. **让用户确认** — 展示完整 commit message，问用户是否确认提交
4. **提交** — `git commit -m "<生成的message>"`
5. **推送** — `git push`，如果分支尚未推送到远程则 `git push -u origin <branch>`
6. **报告结果** — 展示 commit hash 和推送结果

## 约束

- 如果 working tree 干净没有改动，直接告知用户无需存档
- 如果推送失败（网络问题），告知用户稍后手动 `git push`，不要反复重试
- 如果不在 git 仓库中，报告错误
