#!/bin/sh
# 打包 luci-app-openwrt-filemanager 为 OpenWrt 25.12+ (apk) 安装包
# 用法：./build.sh [输出目录]     依赖 apk-tools 3.x（apk 命令）
set -e

SRC=$(cd "$(dirname "$0")" && pwd)
OUT=${1:-$SRC/dist}
NAME=luci-app-openwrt-filemanager
VER=1.0.1
APKCMD=${APKCMD:-apk}

mkdir -p "$OUT"

chmod 0755 "$SRC/root/usr/libexec/rpcd/openwrt_filemanager"
find "$SRC/root" -type d -exec chmod 0755 {} +
find "$SRC/root" -type f ! -path '*/openwrt_filemanager' -exec chmod 0644 {} +

"$APKCMD" mkpkg \
  --info "name:$NAME" \
  --info "version:$VER" \
  --info "description:LuCI 文件管理器（左侧目录树 + 右侧文件列表）" \
  --info "arch:noarch" \
  --info "license:Apache-2.0" \
  --info "origin:$NAME" \
  --info "url:https://github.com/ljr78/$NAME" \
  --info "maintainer:刘盛鑫" \
  --info "depends:luci-base" \
  --info "depends:ucode" \
  --info "depends:ucode-mod-fs" \
  --files "$SRC/root" \
  --output "$OUT/$NAME-$VER.apk"

echo "OK: $OUT/$NAME-$VER.apk"
