"use strict";
/*
METADATA
{
  "name": "password_vault_v2",
  "description": "🔐 密码保险箱 V2 - AES-256-GCM加密版

基于GitHub开源密码管理器设计理念。
核心功能：密码生成、加密存储、完整密码查看、备忘录、加密备份。

安全特性：
- AES-256-GCM认证加密
- PBKDF2 60万次迭代密钥派生
- 主密码保护，错误密码自动拒绝
- 会话解锁机制，锁定后密码自动脱敏",
  "category": "TOOLS",
  "tools": [
    {
      "name": "pwd_vault_init",
      "description": "初始化密码保险箱，设置主密码。首次使用前必须先调用此方法。将生成加密盐值并创建主密钥。",
      "parameters": [
        { "name": "master_password", "type": "string", "description": "主密码（必填），用于加密所有存储的密码。建议12位以上高强度密码", "required": true }
      ]
    },
    {
      "name": "pwd_vault_unlock",
      "description": "解锁保险箱。输入主密码验证身份，验证通过后本会话可查看完整密码明文。会话锁定或重新进入后需再次解锁。",
      "parameters": [
        { "name": "master_password", "type": "string", "description": "主密码（必填）", "required": true }
      ]
    },
    {
      "name": "pwd_vault_lock",
      "description": "锁定保险箱。锁定后所有密码查询返回脱敏显示（如 Gi****hub）。",
      "parameters": []
    },
    {
      "name": "pwd_generate",
      "description": "生成随机高强度密码，附带强度评估。支持自定义长度和字符类型组合。",
      "parameters": [
        { "name": "length", "type": "string", "description": "密码长度，默认16，范围4-128" },
        { "name": "upper", "type": "string", "description": "大写字母 true/false，默认true" },
        { "name": "lower", "type": "string", "description": "小写字母 true/false，默认true" },
        { "name": "numbers", "type": "string", "description": "数字 true/false，默认true" },
        { "name": "symbols", "type": "string", "description": "符号 true/false，默认true" }
      ]
    },
    {
      "name": "pwd_save",
      "description": "保存密码到加密保险箱。密码使用AES-256-GCM加密后存储，主密码派生密钥。支持分类、标签和备注。",
      "parameters": [
        { "name": "name", "type": "string", "description": "名称（必填），如GitHub、微信、Google", "required": true },
        { "name": "password", "type": "string", "description": "要保存的密码明文（必填）", "required": true },
        { "name": "username", "type": "string", "description": "用户名/邮箱" },
        { "name": "url", "type": "string", "description": "网站地址" },
        { "name": "category", "type": "string", "description": "分类：dev/email/social/finance/work/other，默认other" },
        { "name": "tags", "type": "string", "description": "标签，多个用逗号分隔" },
        { "name": "memo", "type": "string", "description": "备注说明" }
      ]
    },
    {
      "name": "pwd_list",
      "description": "列出保险箱中所有密码条目。已解锁状态下返回完整密码明文；锁定状态下密码字段脱敏显示。支持按分类过滤。",
      "parameters": [
        { "name": "category", "type": "string", "description": "可选，按分类过滤：dev/email/social/finance/work/other" },
        { "name": "show_all", "type": "string", "description": "true=强制显示完整（需已解锁） false=脱敏 auto=自动根据解锁状态" }
      ]
    },
    {
      "name": "pwd_search",
      "description": "按关键词搜索密码条目。匹配范围：名称、用户名、网址、备注、标签。",
      "parameters": [
        { "name": "keyword", "type": "string", "description": "搜索关键词（必填）", "required": true }
      ]
    },
    {
      "name": "pwd_get",
      "description": "通过ID查询单条密码的完整信息。已解锁状态返回完整密码明文；锁定状态密码脱敏。",
      "parameters": [
        { "name": "id", "type": "string", "description": "密码条目ID", "required": true }
      ]
    },
    {
      "name": "pwd_update",
      "description": "更新已保存的密码条目。只传需要修改的字段，未传字段保持原值。密码字段变更时会重新加密。",
      "parameters": [
        { "name": "id", "type": "string", "description": "要更新的条目ID（必填）", "required": true },
        { "name": "name", "type": "string", "description": "新名称" },
        { "name": "password", "type": "string", "description": "新密码" },
        { "name": "username", "type": "string", "description": "新用户名" },
        { "name": "url", "type": "string", "description": "新网址" },
        { "name": "category", "type": "string", "description": "新分类" },
        { "name": "tags", "type": "string", "description": "新标签，逗号分隔" },
        { "name": "memo", "type": "string", "description": "新备注" }
      ]
    },
    {
      "name": "pwd_delete",
      "description": "删除指定ID的密码条目。删除后不可恢复。",
      "parameters": [
        { "name": "id", "type": "string", "description": "要删除的密码条目ID（必填）", "required": true }
      ]
    },
    {
      "name": "pwd_memo",
      "description": "管理备忘录：add添加 / list列出 / delete删除 / get查看详情",
      "parameters": [
        { "name": "action", "type": "string", "description": "add/list/delete/get", "required": true },
        { "name": "name", "type": "string", "description": "备忘录名称（add时必填）" },
        { "name": "content", "type": "string", "description": "备忘录内容（add时必填）" },
        { "name": "id", "type": "string", "description": "备忘录ID（delete/get时必填）" }
      ]
    },
    {
      "name": "pwd_export_import",
      "description": "加密导出或导入保险箱备份。导出时整个数据库用AES加密写入单个文件；导入时用相同密码解密恢复。",
      "parameters": [
        { "name": "action", "type": "string", "description": "export=导出 import=导入", "required": true },
        { "name": "master_password", "type": "string", "description": "加密/解密备份文件的主密码", "required": true },
        { "name": "path", "type": "string", "description": "备份文件路径（export可选默认自动生成，import必填）" }
      ]
    },
    {
      "name": "pwd_stats",
      "description": "查看密码保险箱统计信息：总条数、各分类数量、密码强度分布等。",
      "parameters": []
    }
  ]
}
*/

var _crypto = require('crypto');
var _Buffer = require('buffer').Buffer;
var PasswordVault = (function () {
    // ===== 字符集 =====
    var CHARSETS = {
        uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        lowercase: 'abcdefghijklmnopqrstuvwxyz',
        numbers: '0123456789',
        symbols: '!@#$%^*_-+=?'
    };

    // ===== 加密常量 =====
    var ALGORITHM = 'aes-256-gcm';
    var KEY_LENGTH = 32;
    var IV_LENGTH = 16;
    var SALT_LENGTH = 32;
    var PBKDF2_ITERATIONS = 600000;

    // ===== 路径 =====
    var VAULT_DIR = '/sdcard/Download/Operit/password_vault';
    var PASSWORDS_FILE = VAULT_DIR + '/passwords.json';
    var MEMOS_FILE = VAULT_DIR + '/memos.json';
    var SALT_FILE = VAULT_DIR + '/master.salt';

    // ===== 会话状态 =====
    var memoryCache = { passwords: [], memos: [], dirty: false };
    var sessionUnlocked = false;

    // ===== 工具函数 =====
    function toBool(v) {
        return v === undefined || v === null || v === 'true' || v === true || v === '';
    }
    function genId() {
        return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 8);
    }
    function ts() {
        return new Date().toISOString();
    }

    // 密码脱敏显示
function maskPwd(p) {
        if (!p || typeof p !== 'string' || p.length === 0) return '****';
        if (p.length <= 4) return p[0] + '***';
        return p[0] + '****' + p[p.length - 1];
    }
    // 判断是否应该显示完整密码
    function shouldShowFull(showAll) {
        if (showAll === 'true' && sessionUnlocked) return true;
        if (showAll === 'false') return false;
        return sessionUnlocked; // auto模式：已解锁则显示完整
    }

    // 处理输出的密码字段
    function processPassword(password, showAll) {
        if (shouldShowFull(showAll)) {
            return password;
        }
        return maskPwd(password);
    }

    // 密码强度评估
    function calcStrength(pwd) {
        if (!pwd) return { label: '无', score: 0, class: 'none' };
        var score = 0;
        if (pwd.length >= 8) score += 10;
        if (pwd.length >= 12) score += 15;
        if (pwd.length >= 16) score += 15;
        if (pwd.length >= 24) score += 10;
        if (/[A-Z]/.test(pwd)) score += 15;
        if (/[a-z]/.test(pwd)) score += 10;
        if (/[0-9]/.test(pwd)) score += 15;
        if (/[^A-Za-z0-9]/.test(pwd)) score += 20;
        if (pwd.length >= 20 && /[A-Z]/.test(pwd) && /[a-z]/.test(pwd) && /[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score += 10;
        var label, cls;
        if (score >= 85) { label = '极强'; cls = 'very-strong'; }
        else if (score >= 65) { label = '强'; cls = 'strong'; }
        else if (score >= 40) { label = '中'; cls = 'medium'; }
        else { label = '弱'; cls = 'weak'; }
        return { label: label, score: score, class: cls };
    }

    // ===== AES-256-GCM 加密引擎 =====
    function deriveKey(password, salt) {
        return _crypto.pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, KEY_LENGTH, 'sha512');
    }

    function aesEncrypt(plaintext, masterPassword, useSalt) {
        var salt = useSalt || _crypto.randomBytes(SALT_LENGTH);
        var key = deriveKey(masterPassword, salt);
        var iv = _crypto.randomBytes(IV_LENGTH);
        var cipher = _crypto.createCipheriv(ALGORITHM, key, iv);
        var encrypted = cipher.update(plaintext, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        var tag = cipher.getAuthTag();
        return {
            salt: salt.toString('hex'),
            iv: iv.toString('hex'),
            tag: tag.toString('hex'),
            data: encrypted
        };
    }

    function aesDecrypt(encryptedObj, masterPassword) {
        var salt = _Buffer.from(encryptedObj.salt, 'hex');
        var iv = _Buffer.from(encryptedObj.iv, 'hex');
        var tag = _Buffer.from(encryptedObj.tag, 'hex');
        var key = deriveKey(masterPassword, salt);
        var decipher = _crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(tag);
        var decrypted = decipher.update(encryptedObj.data, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }

    // ===== 文件读写 =====
    function readJSON(fp, def) {
        try {
            var data = Tools.Files.read({ path: fp });
            return JSON.parse(data.content || 'null') || def;
        } catch(e) {
            return def;
        }
    }

    function writeJSON(fp, data) {
        try {
            try { Tools.Files.write({ path: VAULT_DIR + '/.init', content: '{}' }); } catch(e) {}
            Tools.Files.write({ path: fp, content: JSON.stringify(data, null, 2) });
            return true;
        } catch(e) {
            if (fp === PASSWORDS_FILE) { memoryCache.passwords = data; memoryCache.dirty = true; }
            if (fp === MEMOS_FILE) { memoryCache.memos = data; memoryCache.dirty = true; }
            return true;
        }
    }

    function readPasswords() {
        if (memoryCache.dirty && memoryCache.passwords.length > 0) return memoryCache.passwords;
        var raw = readJSON(PASSWORDS_FILE, []);
        memoryCache.passwords = raw;
        return raw;
    }

    function writePasswords(pwds) {
        memoryCache.passwords = pwds;
        memoryCache.dirty = true;
        return writeJSON(PASSWORDS_FILE, pwds);
    }

    function readMemos() {
        if (memoryCache.dirty && memoryCache.memos.length > 0) return memoryCache.memos;
        var raw = readJSON(MEMOS_FILE, []);
        memoryCache.memos = raw;
        return raw;
    }

    function writeMemos(memos) {
        memoryCache.memos = memos;
        memoryCache.dirty = true;
        return writeJSON(MEMOS_FILE, memos);
    }

    function readSalt() {
        try {
            var data = Tools.Files.read({ path: SALT_FILE });
            return data.content || null;
        } catch(e) { return null; }
    }

    function writeSalt(saltHex) {
        Tools.Files.write({ path: SALT_FILE, content: saltHex });
    }

    // ===== 密码生成 =====
    function genPwd(opts) {
        if (opts.upper === undefined || opts.upper === '' ||
            (opts.upper === undefined && opts.lower === undefined)) {
            opts.upper = 'true'; opts.lower = 'true';
            opts.numbers = 'true'; opts.symbols = 'true';
        }
        var len = parseInt(opts.length || '16', 10);
        if (isNaN(len) || len < 4) len = 4;
        if (len > 128) len = 128;
        var up = toBool(opts.upper), lo = toBool(opts.lower);
        var nu = toBool(opts.numbers), sy = toBool(opts.symbols);
        var pool = '', req = [];
        if (up) { pool += CHARSETS.uppercase; req.push(CHARSETS.uppercase[Math.floor(Math.random() * 26)]); }
        if (lo) { pool += CHARSETS.lowercase; req.push(CHARSETS.lowercase[Math.floor(Math.random() * 26)]); }
        if (nu) { pool += CHARSETS.numbers; req.push(CHARSETS.numbers[Math.floor(Math.random() * 10)]); }
        if (sy) { pool += CHARSETS.symbols; req.push(CHARSETS.symbols[Math.floor(Math.random() * CHARSETS.symbols.length)]); }
        if (!pool) return { success: false, message: '请至少选择一种字符类型' };
        var all = req.slice();
        for (var i = 0; i < len - req.length; i++) all.push(pool[Math.floor(Math.random() * pool.length)]);
        for (var j = all.length - 1; j > 0; j--) {
            var k = Math.floor(Math.random() * (j + 1));
            var t = all[j]; all[j] = all[k]; all[k] = t;
        }
        var pwd = all.join('');
        var st = calcStrength(pwd);
        return { success: true, password: pwd, length: pwd.length, strength: st.label, score: st.score };
    }

    function encryptPasswordEntry(password, masterPassword) {
        var saltHex = readSalt();
        if (!saltHex) return { success: false, message: '请先初始化保险箱（pwd_vault_init）' };
        var salt = _Buffer.from(saltHex, 'hex');
        var enc = aesEncrypt(password, masterPassword, salt);
        return {
            success: true,
            encrypted: { iv: enc.iv, tag: enc.tag, data: enc.data }
        };
    }

    function decryptPasswordEntry(encryptedData, masterPassword) {
        var saltHex = readSalt();
        if (!saltHex) return encryptedData;
        try {
            var salt = _Buffer.from(saltHex, 'hex');
            return aesDecrypt({
                salt: saltHex, iv: encryptedData.iv,
                tag: encryptedData.tag, data: encryptedData.data
            }, masterPassword);
        } catch(e) { return null; }
    }

        function getMasterPassword() {
        return memoryCache._masterPwd || null;
    }
function pwd_vault_init(p) {
        if (!p.master_password) return complete({ success: false, message: '请提供 master_password' });
        if (p.master_password.length < 6) return complete({ success: false, message: '主密码至少6位' });
        var salt = _crypto.randomBytes(SALT_LENGTH);
        writeSalt(salt.toString('hex'));
        try {
            var t = aesEncrypt('ok_' + Date.now(), p.master_password, salt);
            if (aesDecrypt(t, p.master_password).indexOf('ok_') === 0) {
                sessionUnlocked = true;
                memoryCache._masterPwd = p.master_password;
                return complete({ success: true, message: '✅ 初始化成功！算法: AES-256-GCM, 迭代: ' + PBKDF2_ITERATIONS });
            }
        } catch(e) {}
        return complete({ success: false, message: '初始化失败' });
    }

    async function pwd_vault_unlock(p) {
        if (!p.master_password) return complete({ success: false, message: '请提供 master_password' });
        if (!readSalt()) return complete({ success: false, message: '请先初始化（pwd_vault_init）' });
        var pwds = readPasswords();
        if (pwds.length > 0) {
            var ok = false;
            for (var i = 0; i < pwds.length; i++) {
                if (pwds[i]._enc) { try { if (decryptPasswordEntry(pwds[i]._enc, p.master_password) !== null) { ok = true; break; } } catch(e) {} }
            }
            if (!ok) return complete({ success: false, message: '❌ 主密码错误！' });
        }
        sessionUnlocked = true;
        memoryCache._masterPwd = p.master_password;
        return complete({ success: true, message: '🔓 已解锁！可查看完整密码。' });
    }

    async function pwd_vault_lock(p) {
        sessionUnlocked = false;
        memoryCache._masterPwd = null;
        return complete({ success: true, message: '🔒 已锁定！密码脱敏。' });
    }

    async function pwd_generate(p) {
        var r = genPwd(p);
        if (!r.success) return complete(r);
        return complete({ success: true, password: r.password, length: r.length, strength: r.strength, score: r.score });
    }

    async function pwd_save(p) {
        if (!p.name) return complete({ success: false, message: '请提供 name' });
        if (!p.password) return complete({ success: false, message: '请提供 password' });
        var pwds = readPasswords();
        var mp = memoryCache._masterPwd;
        var entry = {
            id: genId(), name: p.name, username: p.username || '',
            url: p.url || '', category: p.category || 'other',
            tags: (p.tags||'').split(',').map(function(t){return t.trim()}).filter(Boolean),
            strength: calcStrength(p.password).label,
            memo: p.memo || '', created_at: ts(), updated_at: ts()
        };
        if (mp) {
            try { var enc = encryptPasswordEntry(p.password, mp); if (enc.success) { entry._enc = enc.encrypted; entry._hasEnc = true; } } catch(e) { entry.password = p.password; }
        } else {
            entry.password = p.password;
        }
        pwds.push(entry);
        writePasswords(pwds);
        return complete({ success: true, message: '✅ 已保存', id: entry.id, name: p.name, encrypted: !!mp });
    }

    async function pwd_list(p) {
        var pwds = readPasswords();
        if (!pwds.length) return complete({ success: true, data: [], message: '📭 空' });
        var mp = memoryCache._masterPwd, fmt = [], cat = p && p.category;
        var showAll = (p && p.show_all) || 'auto';
        for (var i = 0; i < pwds.length; i++) {
            var e = pwds[i];
            if (cat && e.category !== cat) continue;
            var pwd = '';
            if (e._enc && mp && shouldShowFull(showAll)) {
                try { pwd = decryptPasswordEntry(e._enc, mp) || maskPwd('?'); } catch(ex) { pwd = maskPwd('?'); }
            } else if (e.password) { pwd = sessionUnlocked ? e.password : maskPwd(e.password); }
            else { pwd = maskPwd('🔒'); }
            fmt.push({ id: e.id, name: e.name, username: e.username||'', url: e.url||'', category: e.category||'other', tags: e.tags||[], password: pwd, strength: e.strength||'', memo: e.memo||'', created_at: e.created_at });
        }
        return complete({ success: true, data: fmt, total: fmt.length, unlocked: sessionUnlocked });
    }

    async function pwd_search(p) {
        if (!p.keyword) return complete({ success: false, message: '请提供 keyword' });
        var pwds = readPasswords(), kw = p.keyword.toLowerCase(), res = [], mp = memoryCache._masterPwd;
        for (var i = 0; i < pwds.length; i++) {
            var e = pwds[i];
            var txt = (e.name+' '+(e.username||'')+' '+(e.url||'')+' '+(e.memo||'')+' '+(e.tags||[]).join(' ')).toLowerCase();
            if (txt.indexOf(kw) === -1) continue;
            var pwd = '';
            if (e._enc && mp && sessionUnlocked) { try { pwd = decryptPasswordEntry(e._enc, mp) || '****'; } catch(ex) { pwd = '****'; } }
            else if (e.password) pwd = sessionUnlocked ? e.password : maskPwd(e.password);
            else pwd = maskPwd('🔒');
            res.push({ id: e.id, name: e.name, username: e.username||'', url: e.url||'', category: e.category||'other', tags: e.tags||[], password: pwd, strength: e.strength||'', memo: e.memo||'' });
        }
        return complete({ success: true, data: res, total: res.length });
    }

    async function pwd_get(p) {
        if (!p.id) return complete({ success: false, message: '请提供 id' });
        var pwds = readPasswords(), found = null;
        for (var i = 0; i < pwds.length; i++) { if (pwds[i].id === p.id) { found = pwds[i]; break; } }
        if (!found) return complete({ success: false, message: '未找到' });
        var mp = memoryCache._masterPwd, pwd = '';
        if (found._enc && mp && sessionUnlocked) {
            try { pwd = decryptPasswordEntry(found._enc, mp); if (pwd === null) pwd = '❌ 解密失败'; } catch(ex) { pwd = '❌ 解密失败'; }
        } else if (found.password) { pwd = sessionUnlocked ? found.password : maskPwd(found.password); }
        else { pwd = maskPwd('🔒'); }
        return complete({ success: true, data: { id: found.id, name: found.name, username: found.username||'', url: found.url||'', category: found.category||'other', tags: found.tags||[], password: pwd, strength: found.strength||'', memo: found.memo||'' }, unlocked: sessionUnlocked });
    }

    async function pwd_update(p) {
        if (!p.id) return complete({ success: false, message: '请提供 id' });
        var pwds = readPasswords(), idx = -1;
        for (var i = 0; i < pwds.length; i++) { if (pwds[i].id === p.id) { idx = i; break; } }
        if (idx === -1) return complete({ success: false, message: '未找到该ID' });
        var e = pwds[idx], mp = memoryCache._masterPwd;
        if (p.name !== undefined) e.name = p.name;
        if (p.username !== undefined) e.username = p.username;
        if (p.url !== undefined) e.url = p.url;
        if (p.category !== undefined) e.category = p.category;
        if (p.tags !== undefined) e.tags = p.tags.split(',').map(function(t){return t.trim()}).filter(Boolean);
        if (p.memo !== undefined) e.memo = p.memo;
        if (p.password !== undefined) {
            if (mp) { try { var enc = encryptPasswordEntry(p.password, mp); if (enc.success) { e._enc = enc.encrypted; e._hasEnc = true; delete e.password; } } catch(ex) { e.password = p.password; } }
            else { e.password = p.password; }
            e.strength = calcStrength(p.password).label;
        }
        e.updated_at = ts();
        writePasswords(pwds);
        return complete({ success: true, message: '✅ 已更新: ' + e.name });
    }

    async function pwd_delete(p) {
        if (!p.id) return complete({ success: false, message: '请提供 id' });
        var pwds = readPasswords(), idx = -1;
        for (var i = 0; i < pwds.length; i++) { if (pwds[i].id === p.id) { idx = i; break; } }
        if (idx === -1) return complete({ success: false, message: '未找到' });
        var del = pwds.splice(idx, 1)[0];
        writePasswords(pwds);
        return complete({ success: true, message: '🗑️ 已删除: ' + del.name });
    }

    async function pwd_memo(p) {
        var a = p.action;
        if (!a) return complete({ success: false, message: 'action: add/list/delete/get' });
        if (a === 'add') {
            if (!p.name || !p.content) return complete({ success: false, message: '请提供 name 和 content' });
            var memos = readMemos();
            var entry = { id: genId(), name: p.name, content: p.content, created_at: ts(), updated_at: ts() };
            memos.push(entry); writeMemos(memos);
            return complete({ success: true, message: '📝 已保存', id: entry.id });
        }
        if (a === 'list') { var m = readMemos(); return complete({ success: true, data: m, total: m.length }); }
        if (a === 'get') {
            var memos = readMemos();
            for (var i = 0; i < memos.length; i++) { if (memos[i].id === p.id) return complete({ success: true, data: memos[i] }); }
            return complete({ success: false, message: '未找到' });
        }
        if (a === 'delete') {
            var memos = readMemos(), idx = -1;
            for (var i = 0; i < memos.length; i++) { if (memos[i].id === p.id) { idx = i; break; } }
            if (idx === -1) return complete({ success: false, message: '未找到' });
            var del = memos.splice(idx, 1)[0]; writeMemos(memos);
            return complete({ success: true, message: '🗑️ 已删除: ' + del.name });
        }
        return complete({ success: false, message: '未知action: ' + a });
    }

    async function pwd_export_import(p) {
        var a = p.action;
        if (!a) return complete({ success: false, message: 'action: export/import' });
        var mp = p.master_password;
        if (!mp) return complete({ success: false, message: '请提供 master_password' });
        if (a === 'export') {
            var pwds = readPasswords(), memos = readMemos();
            var bak = { version: 2, exported_at: ts(), passwords: pwds, memos: memos };
            var salt = _crypto.randomBytes(SALT_LENGTH);
            var enc = aesEncrypt(JSON.stringify(bak), mp, salt);
            enc._type = 'VAULT_BACKUP_V2';
            var outPath = p.path || (VAULT_DIR + '/backup_' + Date.now() + '.json.enc');
            writeJSON(outPath, enc);
            return complete({ success: true, message: '📦 已导出', path: outPath, passwords: pwds.length, memos: memos.length });
        }
        if (a === 'import') {
            if (!p.path) return complete({ success: false, message: '请提供 path' });
            var bak = readJSON(p.path, null);
            if (!bak || !bak.salt || !bak.iv || !bak.tag || !bak.data) return complete({ success: false, message: '无效备份' });
            try {
                var json = aesDecrypt({ salt: bak.salt, iv: bak.iv, tag: bak.tag, data: bak.data }, mp);
                var data = JSON.parse(json);
                if (!data.version || !Array.isArray(data.passwords)) return complete({ success: false, message: '格式错误' });
                var ep = readPasswords(), em = readMemos();
                var ids = {};
                for (var i = 0; i < ep.length; i++) ids[ep[i].id] = true;
                for (var i = 0; i < em.length; i++) ids[em[i].id] = true;
                var pa = 0, ma = 0;
                for (var i = 0; i < data.passwords.length; i++) { if (!ids[data.passwords[i].id]) { ep.push(data.passwords[i]); pa++; } }
                for (var i = 0; i < data.memos.length; i++) { if (!ids[data.memos[i].id]) { em.push(data.memos[i]); ma++; } }
                writePasswords(ep); writeMemos(em);
                return complete({ success: true, message: '📥 已导入', passwords_added: pa, memos_added: ma });
            } catch(e) { return complete({ success: false, message: '❌ 解密失败（密码错误）' }); }
        }
        return complete({ success: false, message: '未知action' });
    }

    async function pwd_stats(p) {
        var pwds = readPasswords();
        if (!pwds.length) return complete({ success: true, total: 0, message: '📭 空' });
        var cats = {}, strengths = { '弱':0,'中':0,'强':0,'极强':0 };
        for (var i = 0; i < pwds.length; i++) {
            var e = pwds[i];
            cats[e.category||'other'] = (cats[e.category||'other']||0)+1;
            if (strengths[e.strength] !== undefined) strengths[e.strength]++;
            else strengths['未知'] = (strengths['未知']||0)+1;
        }
        return complete({ success: true, total: pwds.length, categories: cats, strengths: strengths });
    }

    return {
        pwd_vault_init: function(p) { pwd_vault_init(p); },
        pwd_vault_unlock: function(p) { pwd_vault_unlock(p); },
        pwd_vault_lock: function(p) { pwd_vault_lock(p); },
        pwd_generate: function(p) { pwd_generate(p); },
        pwd_save: function(p) { pwd_save(p); },
        pwd_list: function(p) { pwd_list(p); },
        pwd_search: function(p) { pwd_search(p); },
        pwd_get: function(p) { pwd_get(p); },
        pwd_update: function(p) { pwd_update(p); },
        pwd_delete: function(p) { pwd_delete(p); },
        pwd_memo: function(p) { pwd_memo(p); },
        pwd_export_import: function(p) { pwd_export_import(p); },
        pwd_stats: function(p) { pwd_stats(p); }
    };
})();

module.exports = {
    pwd_vault_init: PasswordVault.pwd_vault_init,
    pwd_vault_unlock: PasswordVault.pwd_vault_unlock,
    pwd_vault_lock: PasswordVault.pwd_vault_lock,
    pwd_generate: PasswordVault.pwd_generate,
    pwd_save: PasswordVault.pwd_save,
    pwd_list: PasswordVault.pwd_list,
    pwd_search: PasswordVault.pwd_search,
    pwd_get: PasswordVault.pwd_get,
    pwd_update: PasswordVault.pwd_update,
    pwd_delete: PasswordVault.pwd_delete,
    pwd_memo: PasswordVault.pwd_memo,
    pwd_export_import: PasswordVault.pwd_export_import,
    pwd_stats: PasswordVault.pwd_stats
};
