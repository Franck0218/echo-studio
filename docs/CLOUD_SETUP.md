# 云端同步配置指南（可选功能）

Echo Studio 默认完全离线运行。如果你想跨设备同步进度，可以按本指南开启**可选云端同步**（基于 Supabase 免费档，数据存储在你自己的账号里）。

> ⚠️ 隐私说明：云服务账号需要由你本人注册（应用不内置任何开发者的服务端）；进度数据（练习统计）存在你自己的 Supabase 项目中，不经过任何第三方。

## 一、创建 Supabase 项目（约 5 分钟）

1. 访问 https://supabase.com 注册并登录
2. 点击 **New project**，随便起个名字（如 `echo-studio`），选离你近的 Region，设置数据库密码
3. 创建完成后，找到两个配置值（新版后台没有单独的 API 页面，用下面任一方式）：

   **方式 A（最快）**：在项目页顶部点 **Connect** 按钮 → 弹窗中同时显示 **Project URL** 和 **publishable key**

   **方式 B**：左侧边栏底部 **⚙️ Project Settings → API Keys** 页面，列出所有 key

   需要记下的两个值：
   - **Project URL**：形如 `https://abcdefgh.supabase.co`
   - **公开 Key**：新版项目是 `sb_publishable_...` 开头的短字符串；旧版项目是 `eyJ...` 开头的长串（anon key）
   - ⚠️ **绝不能用的**：`sb_secret_...` 或 service_role 开头的 key（那是管理员钥匙，泄露等于数据库裸奔）

## 二、建数据表（复制粘贴即可）

进入项目 **SQL Editor**，粘贴以下语句并运行：

```sql
create table if not exists progress (
  user_id uuid primary key references auth.users on delete cascade,
  payload jsonb not null,
  updated_at timestamptz default now()
);

alter table progress enable row level security;

create policy "用户只能读写自己的进度"
  on progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

## 三、在应用中配置

1. 打开 Echo Studio → 右上角 **设置**
2. 在「云端同步」区域填入 **Project URL** 和 **公开 Key**（新版 `sb_publishable_...` 或旧版 `eyJ...` 均可，应用统一通过 apikey 请求头发送，两者兼容；点击其他地方即自动保存）
3. 填入你的**邮箱和密码**（首次点「注册」，之后点「登录」）
4. 登录后可用：
   - **上传当前档案**：把当前学习档案的进度推到云端
   - **从云端恢复**：把云端进度覆盖到当前档案（有确认提示）
   - **自动同步**：勾选后，每次答题约 4 秒后自动上传（防抖，不会频繁请求）

## 四、跨设备使用

另一台设备上打开本应用 → 设置里配置**同一个** Supabase 项目 + 登录**同一个**账号 → 「从云端恢复」即可。

也可以用「导出/导入进度文件」离线迁移，两种方式都支持。

## 安全说明（Key 显示的问题）

- **公开 Key（sb_publishable / anon）本身就是设计为可公开的**：它相当于"图书馆的门牌号"，真正的数据保护靠两层：
  1. **行级安全策略（RLS）**——上面 SQL 已配置"每个用户只能读写自己的进度"，即使别人拿到你的公开 Key，也只能访问他自己注册的账号数据
  2. **你的登录密码**——上传/恢复必须先登录
- 应用 UI 中 Key 输入框为掩码显示、已保存的 Key 不回显明文；未登录前上传/恢复按钮为禁用状态
- 绝对不能配置的是 **service_role / sb_secret** 开头的管理员 Key——应用不提供该输入项，请勿手动改配置文件写入

## 常见问题

- **file:// 直接打开能用云端吗？** 通常可以（Supabase 允许跨域请求，邮箱密码登录不需要跳转），但更推荐把项目文件夹托管到 GitHub Pages / Vercel 后用 https 地址访问。
- **提示"未配置云端服务"？** 检查 URL 是否以 `https://` 开头、Key 是否为公开 Key（`sb_publishable_...` 或 anon key，切勿使用 service_role / sb_secret 管理员 Key）。
- **想换云方案？** 代码在 `js/cloud.js`，REST 直连无 SDK，换 Firebase/自建后端只需替换该文件的 `rest/signUp/signIn/push/pull` 几个函数。
