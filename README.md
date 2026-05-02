# 🔐 密码保险箱 (Password Vault)

基于 GitHub 开源密码管理器（KeePass、Bitwarden、Password Safe）设计理念，使用 **AES-256-GCM 认证加密** 的 Operit AI 密码保险箱。

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)]()

## 功能

| 功能 | 说明 |
|------|------|
| 🔐 **AES-256-GCM 加密** | 所有密码使用认证加密存储 |
| 🔑 **PBKDF2 密钥派生** | 60万次迭代抗暴力破解 |
| 🔓 **完整密码查看** | 解锁后可查看完整密码明文 |
| 🔒 **自动脱敏** | 锁定状态下密码自动脱敏 |
| 🎲 **密码生成器** | 自定义长度+字符类型+强度评估 |
| 📋 **分类管理** | dev/email/social/finance/work/other |
| 📝 **备忘录系统** | 记录额外安全信息 |
| 📦 **加密备份** | 导出/导入加密备份文件 |

## 工具列表（13个）

- `pwd_vault_init` - 初始化保险箱
- `pwd_vault_unlock` - 解锁保险箱
- `pwd_vault_lock` - 锁定保险箱
- `pwd_generate` - 生成高强度密码
- `pwd_save` - 加密保存密码
- `pwd_list` - 列出所有密码
- `pwd_search` - 搜索密码
- `pwd_get` - 查看完整密码
- `pwd_update` - 更新密码
- `pwd_delete` - 删除密码
- `pwd_memo` - 备忘录管理
- `pwd_export_import` - 加密备份
- `pwd_stats` - 统计信息

## 快速开始

```
# 1. 初始化
pwd_vault_init master_password=你的主密码

# 2. 生成密码
pwd_generate length=16

# 3. 加密保存
pwd_save name=GitHub username=me@email.com password=生成的密码

# 4. 查看完整密码
pwd_vault_unlock master_password=你的主密码
pwd_get id=xxx

# 5. 锁定
pwd_vault_lock
```

## 安全机制

| 特性 | 说明 |
|------|------|
| **加密算法** | AES-256-GCM（认证加密） |
| **密钥派生** | PBKDF2-HMAC-SHA512 × 600,000 次迭代 |
| **存储方式** | 仅存密文，JSON 无明文密码 |
| **错误密码** | GCM 认证标签验证失败，自动拒绝 |

## 参考项目

- [KeePassXC](https://github.com/keepassxreboot/keepassxc)
- [Bitwarden](https://github.com/bitwarden)
- [Password Safe](https://github.com/passafe/password-safe)

## 许可证

MIT
