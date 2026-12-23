'use strict';
'require view';
'require rpc';
'require ui';

/*
 * OpenWrt 文件管理 —— LuCI 视图入口
 *
 * 界面与交互全部由 filemanager/app.js 实现，这里只负责：
 *   1. 声明 rpcd 方法调用；
 *   2. 加载样式与脚本；
 *   3. 把 backend 适配器交给界面。
 */

var callList    = rpc.declare({ object: 'openwrt_filemanager', method: 'list',    params: [ 'path' ] });
var callStat    = rpc.declare({ object: 'openwrt_filemanager', method: 'stat',    params: [ 'path' ] });
var callRead    = rpc.declare({ object: 'openwrt_filemanager', method: 'read',    params: [ 'path', 'offset', 'limit' ] });
var callWrite   = rpc.declare({ object: 'openwrt_filemanager', method: 'write',   params: [ 'path', 'data', 'offset', 'mode' ] });
var callMkdir   = rpc.declare({ object: 'openwrt_filemanager', method: 'mkdir',   params: [ 'path' ] });
var callRemove  = rpc.declare({ object: 'openwrt_filemanager', method: 'remove',  params: [ 'path' ] });
var callRename  = rpc.declare({ object: 'openwrt_filemanager', method: 'rename',  params: [ 'from', 'to' ] });
var callCopy    = rpc.declare({ object: 'openwrt_filemanager', method: 'copy',    params: [ 'from', 'to' ] });
var callChmod   = rpc.declare({ object: 'openwrt_filemanager', method: 'chmod',   params: [ 'path', 'mode' ] });
var callArchive = rpc.declare({ object: 'openwrt_filemanager', method: 'archive', params: [ 'path' ] });
var callDf      = rpc.declare({ object: 'openwrt_filemanager', method: 'df' });
var callSysinfo = rpc.declare({ object: 'openwrt_filemanager', method: 'sysinfo' });

var backend = {
	list:    function(path) { return callList(path); },
	stat:    function(path) { return callStat(path); },
	read:    function(path, offset, limit) { return callRead(path, offset, limit); },
	write:   function(path, data, offset, mode) { return callWrite(path, data, offset, mode); },
	mkdir:   function(path) { return callMkdir(path); },
	remove:  function(path) { return callRemove(path); },
	rename:  function(from, to) { return callRename(from, to); },
	copy:    function(from, to) { return callCopy(from, to); },
	chmod:   function(path, mode) { return callChmod(path, mode); },
	archive: function(path) { return callArchive(path); },
	df:      function() { return callDf(); },
	sysinfo: function() { return callSysinfo(); }
};

var assetsReady = null;

function loadAssets() {
	if (assetsReady)
		return assetsReady;

	assetsReady = new Promise(function (resolve, reject) {
		if (!document.querySelector('link[data-ofm-style]')) {
			var link = document.createElement('link');
			link.rel = 'stylesheet';
			link.href = L.resource('filemanager/app.css');
			link.setAttribute('data-ofm-style', '1');
			document.head.appendChild(link);
		}

		if (window.OpenWrtFM) { resolve(); return; }

		var script = document.createElement('script');
		script.src = L.resource('filemanager/app.js');
		script.async = false;
		script.onload = function () { resolve(); };
		script.onerror = function () { reject(new Error(_('无法加载 filemanager/app.js'))); };
		document.head.appendChild(script);
	});

	return assetsReady;
}

return view.extend({
	render: function () {
		var host = E('div', { 'class': 'ofm-host' }, [
			E('div', { 'class': 'ofm' }, [
				E('div', { 'class': 'ofm-empty' }, [ _('正在加载文件管理器…') ])
			])
		]);

		loadAssets().then(function () {
			window.OpenWrtFM.mount(host, backend);
		}).catch(function (err) {
			host.innerHTML = '';
			host.appendChild(E('div', { 'class': 'alert-message warning' }, [
				E('strong', {}, [ _('文件管理插件未能启动') ]),
				E('br'),
				E('span', {}, [ String(err && err.message || err) ]),
				E('br'),
				E('span', {}, [
					_('若提示方法不存在，请在路由器上执行：'),
					E('code', {}, [ '/etc/init.d/rpcd restart' ]),
					_(' 后刷新页面。')
				])
			]));
		});

		return host;
	},

	handleSave: null,
	handleSaveApply: null,
	handleReset: null
});
