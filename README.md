# luci-app-openwrt-filemanager

OpenWrt **25.12+（apk 包管理器）** 的图形化文件管理器 LuCI 插件：**左侧目录树 + 右侧内容栏**，装好后在「系统 → 文件管理」。

- 安装包：[Releases](https://github.com/ljr78/luci-app-openwrt-filemanager/releases/latest) 下载 `luci-app-openwrt-filemanager-1.0.1.apk`（架构 `noarch`）
- 纯 `ucode` 后端（rpcd 插件）+ 原生 JS 前端，无第三方依赖
- 界面左上角常驻版本徽标，系统信息卡片底部有版本与构建日期

## 安装

```sh
apk add --allow-untrusted /tmp/luci-app-openwrt-filemanager-1.0.1.apk
/etc/init.d/rpcd restart
```

- `--allow-untrusted`：包为本地构建、未用 OpenWrt 官方密钥签名；加进 `/etc/apk/keys` 或自建签名仓库后可去掉。
- 装完刷新浏览器（`Ctrl+F5`），左侧菜单出现「系统 → 文件管理」。
- 依赖：`luci-base`、`ucode`、`ucode-mod-fs`（已声明，`apk` 自动校验）。

卸载：

```sh
apk del luci-app-openwrt-filemanager
```

## 功能

**左侧目录树**：从 `/` 懒加载、点箭头展开/点名字跳转、当前目录高亮并自动展开；常用位置快捷入口（`/etc/config`、`/etc/init.d`、`/tmp`、`/root`、`/www`、`/overlay`、`/mnt`）；底部常驻系统信息（机型 / OpenWrt 版本 / 内核 / 运行时长 / 插件版本）。

**右侧内容栏**：名称、大小、权限、修改时间四列，可按名称/大小/时间排序升降序；单击选中、再单击或双击打开；面包屑 + 路径跳转输入框（支持绝对与相对路径）；当前目录实时筛选；隐藏文件开关；底部状态栏显示条目数与 `/overlay`、`/tmp` 占用。

**文件操作**：新建文件夹/空文件、多选上传（分块追加，大文件不占内存）、单文件下载、目录「打包下载 .tar.gz」、重命名、复制副本（递归）、改权限、递归删除、右键菜单、属性弹窗、内置文本编辑器（base64 读写，保留原权限）。

**自适应**：≥1100px 左右分栏；<1100px 隐藏路径跳转框；<900px 目录树变抽屉、按钮收成图标；<560px 进一步压缩表头。样式跟随 LuCI 主题变量（明/暗）。

## 为什么不用 ubus 的 `file` 对象

LuCI 自带 `file` ubus 对象能力够用，但 `luci-base` 的 ACL 对路径是白名单，只能读写极少数固定文件，做通用文件管理器会被挡死。因此本插件自带 rpcd 可执行插件 `/usr/libexec/rpcd/openwrt_filemanager`（rpcd 以 root 执行），前端通过 `rpc.declare({object:'openwrt_filemanager'})` 调用，权限由 `acl.d` 只授予管理员组。

后端方法（ucode，请求走 stdin JSON）：

| 方法 | 参数 | 说明 |
| --- | --- | --- |
| `list` | `path` | 列目录（权限位、大小、mtime、软链接目标） |
| `stat` | `path` | 单文件/目录详情 |
| `read` | `path`, `offset`, `limit` | 读文件，返回 base64 |
| `write` | `path`, `data`, `offset`, `mode` | 写文件，`offset>0` 为追加 |
| `mkdir` | `path` | 新建目录 |
| `remove` | `path` | 删除（目录递归） |
| `rename` | `from`, `to` | 重命名/移动（跨分区退化为复制+删除） |
| `copy` | `from`, `to` | 递归复制 |
| `chmod` | `path`, `mode` | 改权限（八进制） |
| `archive` | `path` | 目录打 `tar.gz` 到 `/tmp` 供下载 |
| `df` | — | `/overlay`、`/tmp` 容量占用 |
| `sysinfo` | — | 机型、版本、内核、运行时长 |

## 目录结构

```
root/
└── usr/libexec/rpcd/openwrt_filemanager                          # rpcd 后端（0755，ucode）
└── usr/share/rpcd/acl.d/luci-app-openwrt-filemanager.json         # ACL
└── usr/share/luci/menu.d/luci-app-openwrt-filemanager.json        # 菜单项
www/luci-static/resources/view/filemanager/main.js                 # LuCI 视图入口
www/luci-static/resources/filemanager/app.js                       # 界面逻辑
www/luci-static/resources/filemanager/app.css                      # 界面样式
```

## 自行打包

需要 apk-tools 3.x（OpenWrt 25.12 自带，或 Alpine 的 `apk-tools-static`）：

```sh
APKCMD=/path/to/apk.static ./build.sh
# 产物：dist/luci-app-openwrt-filemanager-1.0.1.apk
```

CI 在 push 到 `main` 时自动打包并把 apk 附到 Release（见 `.github/workflows/build-apk.yml`）。

## 安全提醒

插件等价于把 root 级文件系统操作暴露给网页，仅 `luci-admin` 组可访问。不要把 LuCI 暴露到公网，远程管理走 WireGuard/Tailscale 或 SSH 隧道；删除为不可恢复操作，界面有红色二次确认。

## License

Apache-2.0
