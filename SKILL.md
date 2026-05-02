---
name: password-vault
description: AES-256-GCM 加密密码保险箱，支持生成、加密保存、完整查看、备忘录和加密备份
author: DevMaster
version: 2.0.0
category: security
---

# 🔐 密码保险箱 (Password Vault)

基于 GitHub 开源密码管理器（KeePass、Bitwarden、Password Safe）设计理念，使用 **AES-256-GCM 认证加密** 的离线密码保险箱。

**安全性：** 所有密码经 AES-256 加密后存储，主密码通过 PBKDF2 60万次迭代派生密钥，错误密码自动拒绝解密。

---

## 📋 全部工具及参数

### 1️⃣ 初始化保险箱
```
pwd_vault_init master_password=你的主密码
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `master_password` | ✅ | 主密码，建议12位以上高强度密码。**请牢记，丢失无法恢复！** |

> ⚠️ **首次使用必须先执行此命令！** 会生成加密盐值并创建主密钥。

---

### 2️⃣ 解锁/锁定保险箱

**解锁（查看完整密码前需先解锁）：**
```
pwd_vault_unlock master_password=你的主密码
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `master_password` | ✅ | 与初始化时相同的主密码 |

**锁定（密码自动脱敏保护）：**
```
pwd_vault_lock
```
> 锁定后，`pwd_list`、`pwd_search`、`pwd_get` 返回的密码字段自动脱敏显示（如 `H****3`）

---

### 3️⃣ 生成强密码
```
pwd_generate length=16 upper=true lower=true numbers=true symbols=true
```
| 参数 | 必填 | 默认 | 说明 |
|------|:----:|:----:|------|
| `length` | ❌ | `16` | 密码长度，范围 4-128 |
| `upper` | ❌ | `true` | 是否包含大写字母 A-Z |
| `lower` | ❌ | `true` | 是否包含小写字母 a-z |
| `numbers` | ❌ | `true` | 是否包含数字 0-9 |
| `symbols` | ❌ | `true` | 是否包含特殊符号 !@#$%^*_-+=? |

**返回值：** `password` + `length` + `strength`（弱/中/强/极强）+ `score`（评分）

**示例：**
```
# 20位全字符强密码
pwd_generate length=20
# 返回: {password: "aB3#kL9$zX7@pQ2&wR5*", strength: "极强", score: 90}

# 8位纯数字密码
pwd_generate length=8 upper=false lower=false numbers=true symbols=false
# 返回: {password: "38472915", strength: "弱", score: 25}
```

---

### 4️⃣ 加密保存密码
```
pwd_save name=名称 password=密码 [username=用户名] [url=网址] [category=分类] [tags=标签] [memo=备注]
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `name` | ✅ | 名称，如 GitHub、微信、Google |
| `password` | ✅ | 要保存的密码明文 |
| `username` | ❌ | 用户名或邮箱 |
| `url` | ❌ | 网站地址 |
| `category` | ❌ | 分类：`dev` / `email` / `social` / `finance` / `work` / `other`（默认） |
| `tags` | ❌ | 标签，多个用英文逗号分隔，如 `code,git,oss` |
| `memo` | ❌ | 备注说明 |

> ✅ 密码会通过 **AES-256-GCM** 加密后存储到 `passwords.json`，JSON 文件中无明文密码泄露。

**示例：**
```
pwd_save name=GitHub username=dev@github.com password=MyStr0ng!P@ss url=https://github.com category=dev tags=code,git memo=主开发平台
# 返回: {success: true, id: "id_xxx...", encrypted: true}

pwd_save name=Google username=user@gmail.com password=G00gle!Pass category=email

pwd_save name=微信 username=wx_123 password=WeChat!2024 category=social
```

---

### 5️⃣ 列出所有密码
```
pwd_list [category=分类]
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `category` | ❌ | 按分类过滤，如 `dev` / `email` / `social` |

> - 🔓 **已解锁状态：** 返回完整密码明文
> - 🔒 **锁定状态：** 密码自动脱敏显示

---

### 6️⃣ 搜索密码
```
pwd_search keyword=关键词
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `keyword` | ✅ | 搜索关键词，匹配名称/用户名/网址/备注/标签 |

**示例：**
```
pwd_search keyword=github
pwd_search keyword=google
pwd_search keyword=8888    # 搜索银行卡号
```

---

### 7️⃣ 查看单条完整密码
```
pwd_get id=条目ID
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `id` | ✅ | 密码条目ID（从 pwd_list 或 pwd_save 返回中获得） |

> - 🔓 **已解锁：** 返回完整密码明文 ✅
> - 🔒 **锁定状态：** 密码脱敏显示

**返回内容：** id / name / username / url / category / tags / **password** / strength / memo / created_at / isEncrypted

---

### 8️⃣ 更新密码
```
pwd_update id=条目ID [name=新名称] [password=新密码] [username=新用户名] [url=新网址] [category=新分类] [tags=新标签] [memo=新备注]
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `id` | ✅ | 要更新的条目ID |
| 其他 | ❌ | 只传需要修改的字段，不传的保持原值 |

**示例：**
```
# 只改密码
pwd_update id=id_xxx password=NewStr0ng!P@ss2024

# 改用户名+备注
pwd_update id=id_xxx username=new@email.com memo=已更新邮箱
```

---

### 9️⃣ 删除密码
```
pwd_delete id=条目ID
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `id` | ✅ | 要删除的密码条目ID |

> ⚠️ 删除后不可恢复，请谨慎操作！

---

### 🔟 备忘录管理
```
pwd_memo action=add name=标题 content=内容
pwd_memo action=list
pwd_memo action=get id=备忘录ID
pwd_memo action=delete id=备忘录ID
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `action` | ✅ | `add` 添加 / `list` 列出 / `get` 查看 / `delete` 删除 |
| `name` | add时必填 | 备忘录标题 |
| `content` | add时必填 | 备忘录内容 |
| `id` | get/delete时必填 | 备忘录ID |

**示例：**
```
pwd_memo action=add name=SSH密钥 content=id_ed25519 位于 ~/.ssh/
pwd_memo action=list
pwd_memo action=get id=memo_xxx
pwd_memo action=delete id=memo_xxx
```

---

### 1️⃣1️⃣ 加密导出/导入备份
```
# 导出加密备份
pwd_export_import action=export master_password=你的主密码 [path=自定义路径]

# 导入恢复
pwd_export_import action=import master_password=你的主密码 path=备份文件路径
```
| 参数 | 必填 | 说明 |
|------|:----:|------|
| `action` | ✅ | `export` 导出 / `import` 导入 |
| `master_password` | ✅ | 用于加密/解密备份文件 |
| `path` | 导入必填/导出可选 | 备份文件路径，导出不填则自动生成 |

> 备份文件同样使用 AES-256-GCM 加密，不包含明文数据。

---

### 1️⃣2️⃣ 统计信息
```
pwd_stats
```
返回保险箱统计：总条数、各分类数量、密码强度分布。

---

## 💡 快速上手示例

```
# 1. 初始化
pwd_vault_init master_password=MyStr0ng!M@sterKey

# 2. 生成密码
pwd_generate length=16

# 3. 保存
pwd_save name=GitHub username=me@email.com password=生成的密码 category=dev

# 4. 查看完整密码
pwd_vault_unlock master_password=MyStr0ng!M@sterKey
pwd_get id=刚才返回的ID

# 5. 锁定
pwd_vault_lock

# 6. 统计
pwd_stats
```

## 🔒 安全机制

| 特性 | 说明 |
|------|------|
| **加密算法** | AES-256-GCM（认证加密，防篡改） |
| **密钥派生** | PBKDF2-HMAC-SHA512 × 600,000 次迭代 |
| **存储方式** | 仅存密文，JSON 文件无明文密码 |
| **解锁机制** | 会话级解锁，锁定后自动脱敏 |
| **错误密码** | GCM 认证标签验证失败，自动拒绝 |
| **备份加密** | 导出备份同样 AES 加密 |

## 📁 数据文件位置

```
/storage/emulated/0/Download/Operit/password_vault/
├── passwords.json         ← 加密后的密码数据库
├── master.salt            ← 主密码盐值
├── memos.json             ← 备忘录
└── backup_*.json.enc      ← 加密导出备份
```

---

*基于 KeePassXC、Bitwarden、Password Safe 等开源项目设计理念构建。*
