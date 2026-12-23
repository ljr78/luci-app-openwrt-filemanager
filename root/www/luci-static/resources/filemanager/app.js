/*
 * OpenWrt 文件管理 —— 前端界面
 *
 * 纯原生 JS，不依赖任何框架；由 LuCI 视图 main.js 载入后调用
 *   OpenWrtFM.mount(container, backend)
 * backend 提供 list/stat/read/write/mkdir/remove/rename/copy/chmod/df/sysinfo/archive
 * 全部返回 Promise，解析为 rpcd 的结果对象（{ ok:1, ... } / { ok:0, error:"..." }）。
 */
(function (global) {
	'use strict';

	var VERSION = '1.0.1';
	var BUILD   = '2026-12-23';

	/* ------------------------------------------------------------ 基础工具 */

	var SVG = {
		logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="9" cy="13" r="1.6" fill="currentColor" stroke="none"/><circle cx="15" cy="13" r="1.6" fill="currentColor" stroke="none"/><path d="M9 13h6"/></svg>',
		folder: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10.6 3H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.2L10.6 3z"/></svg>',
		folderOpen: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v1H6.5A2.5 2.5 0 0 0 4 10.5V19a2 2 0 0 1-2-2V5z"/><path d="M6.5 10h15.2a1.3 1.3 0 0 1 1.25 1.66l-1.9 6.9A2 2 0 0 1 19.1 20H4.9a2 2 0 0 1-1.95-1.44l-1.9-6.9A1.3 1.3 0 0 1 2.3 10h4.2z"/></svg>',
		file: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2H6.5A2.5 2.5 0 0 0 4 4.5v15A2.5 2.5 0 0 0 6.5 22h11a2.5 2.5 0 0 0 2.5-2.5V8.5L13.5 2zm0 2.4L18.1 9h-4.6V4.4z"/></svg>',
		link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1L10.6 5.3"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2a5 5 0 0 0 7.1 7.1l1.4-1.4"/></svg>',
		code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/></svg>',
		archive: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16v4H4z"/><path d="M5 9h14v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V9zm7 2h1v5h-1z"/></svg>',
		gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/></svg>',
		caret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
		dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
		search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
		refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4.5V11h-6"/></svg>',
		tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4v16"/><path d="M4 9h5M4 15h5"/><path d="M9 6.5h11M9 12.5h11M9 18.5h11" opacity=".55"/></svg>',
		plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
		upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="M7.5 8.5L12 4l4.5 4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
		download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12"/><path d="M7.5 11.5L12 16l4.5-4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
		empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>'
	};

	function esc(s) {
		return String(s == null ? '' : s)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
	}

	function pad(n) { return (n < 10 ? '0' : '') + n; }

	function fmtSize(n) {
		n = Number(n) || 0;
		if (n < 1024) return n + ' B';
		var u = [ 'K', 'M', 'G', 'T' ], i = -1, v = n;
		do { v = v / 1024; i++; } while (v >= 1024 && i < u.length - 1);
		return (v >= 100 ? v.toFixed(0) : (v >= 10 ? v.toFixed(1) : v.toFixed(2))) + u[i];
	}

	function fmtTime(sec) {
		var d = new Date((Number(sec) || 0) * 1000);
		if (isNaN(d.getTime()) || !sec) return '—';
		return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
			' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
	}

	function fmtUptime(sec) {
		sec = Math.floor(Number(sec) || 0);
		var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60);
		if (d > 0) return d + ' 天 ' + h + ' 小时';
		if (h > 0) return h + ' 小时 ' + m + ' 分';
		return m + ' 分钟';
	}

	function joinPath(dir, name) {
		if (!dir || dir === '/') return '/' + name;
		return dir.replace(/\/+$/, '') + '/' + name;
	}

	function parentOf(path) {
		if (!path || path === '/') return '/';
		var p = path.replace(/\/+$/, '');
		var i = p.lastIndexOf('/');
		return i <= 0 ? '/' : p.substring(0, i);
	}

	function baseOf(path) {
		if (!path || path === '/') return '/';
		var p = path.replace(/\/+$/, '');
		return p.substring(p.lastIndexOf('/') + 1);
	}

	function extOf(name) {
		var i = name.lastIndexOf('.');
		return i > 0 ? name.substring(i + 1).toLowerCase() : '';
	}

	var TYPE_STYLE = {
		conf:  { color: '#c8871a', icon: 'file' },
		cfg:   { color: '#c8871a', icon: 'file' },
		sh:    { color: '#2f9e6a', icon: 'code' },
		uc:    { color: '#2f9e6a', icon: 'code' },
		js:    { color: '#c8871a', icon: 'code' },
		json:  { color: '#c8871a', icon: 'code' },
		html:  { color: '#e5484d', icon: 'code' },
		css:   { color: '#3b82f6', icon: 'code' },
		lua:   { color: '#3b82f6', icon: 'code' },
		py:    { color: '#3b82f6', icon: 'code' },
		ipk:   { color: '#7c5cff', icon: 'archive' },
		apk:   { color: '#7c5cff', icon: 'archive' },
		tar:   { color: '#7c5cff', icon: 'archive' },
		gz:    { color: '#7c5cff', icon: 'archive' },
		xz:    { color: '#7c5cff', icon: 'archive' },
		zip:   { color: '#7c5cff', icon: 'archive' },
		img:   { color: '#2f9e6a', icon: 'file' },
		png:   { color: '#2f9e6a', icon: 'file' },
		jpg:   { color: '#2f9e6a', icon: 'file' },
		svg:   { color: '#2f9e6a', icon: 'file' },
		log:   { color: '#7c8794', icon: 'file' },
		txt:   { color: '#7c8794', icon: 'file' },
		md:    { color: '#7c8794', icon: 'file' }
	};

	function fileIcon(entry) {
		if (entry.type === 'directory' || entry.linkdir)
			return '<span class="ofm-file-ico" style="color:var(--ofm-accent)">' + SVG.folder + '</span>';
		if (entry.type === 'link')
			return '<span class="ofm-file-ico" style="color:#7c5cff">' + SVG.link + '</span>';
		var st = TYPE_STYLE[extOf(entry.name)] || { color: 'var(--ofm-muted)', icon: 'file' };
		return '<span class="ofm-file-ico" style="color:' + st.color + '">' + SVG[st.icon] + '</span>';
	}

	function bytesToB64(u8) {
		var s = '', CH = 0x8000;
		for (var i = 0; i < u8.length; i += CH)
			s += String.fromCharCode.apply(null, u8.subarray(i, Math.min(i + CH, u8.length)));
		return btoa(s);
	}

	function b64ToBytes(b64) {
		var bin = atob(b64 || ''), u8 = new Uint8Array(bin.length);
		for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
		return u8;
	}

	function utf8Decode(u8) { return new TextDecoder('utf-8').decode(u8); }
	function utf8Encode(str) { return new TextEncoder().encode(str); }

	function readBlob(blob) {
		return new Promise(function (resolve, reject) {
			var fr = new FileReader();
			fr.onload = function () { resolve(fr.result); };
			fr.onerror = function () { reject(fr.error || new Error('读取文件失败')); };
			fr.readAsArrayBuffer(blob);
		});
	}

	/* ---------------------------------------------------------------- 应用 */

	function App(host, backend) {
		this.host = host;
		this.backend = backend;
		this.root = null;
		this.el = {};
		this.state = {
			cwd: '/',
			entries: [],
			sel: null,
			showHidden: false,
			sortKey: 'name',
			sortDir: 1,
			filter: '',
			busy: 0,
			sysinfo: null,
			df: []
		};
		this.tree = { '/': { path: '/', name: '/', children: null, loaded: false, expanded: true, loading: false } };
		this.menu = null;
		this.modal = null;
	}

	App.prototype.template = function () {
		return '' +
		'<div class="ofm">' +
			'<div class="ofm-top">' +
				'<div class="ofm-brand">' +
					'<span class="ofm-logo">' + SVG.logo + '</span>' +
					'<span class="ofm-name">文件管理</span>' +
					'<span class="ofm-ver" title="插件版本 v' + VERSION + '（' + BUILD + '）">v' + VERSION + '</span>' +
					'<span class="ofm-badge" id="ofm-badge"><span class="dot"></span><span class="txt">root@openwrt</span></span>' +
				'</div>' +
				'<div class="ofm-spacer"></div>' +
				'<div class="ofm-actions">' +
					'<button class="ofm-btn ofm-tree-toggle" data-act="tree" title="显示/隐藏目录树">' + SVG.tree + '</button>' +
					'<button class="ofm-btn" data-act="refresh" title="重新读取当前目录">' + SVG.refresh + '<span>刷新</span></button>' +
					'<button class="ofm-btn" data-act="new" data-menu="1" title="新建文件夹 / 文件">' + SVG.plus + '<span>新建</span></button>' +
					'<button class="ofm-btn ofm-btn-primary" data-act="upload" title="上传文件">' + SVG.upload + '<span>上传</span></button>' +
				'</div>' +
			'</div>' +

			'<div class="ofm-body">' +
				'<aside class="ofm-side">' +
					'<div class="ofm-side-head"><span>目录树</span><span class="ofm-spacer"></span>' +
						'<button class="ofm-icon-btn" data-act="tree-refresh" title="刷新目录树">' + SVG.refresh + '</button>' +
					'</div>' +
					'<div class="ofm-shortcuts" id="ofm-shortcuts"></div>' +
					'<div class="ofm-tree" id="ofm-tree"></div>' +
					'<div class="ofm-side-foot" id="ofm-sysinfo">' +
						'<div class="ofm-syscard-title">系统信息</div>' +
						'<div class="ofm-syscard-line">读取中…</div>' +
					'</div>' +
				'</aside>' +

				'<section class="ofm-main">' +
					'<div class="ofm-crumbbar">' +
						'<div class="ofm-crumbs" id="ofm-crumbs"></div>' +
						'<div class="ofm-search">' + SVG.search +
							'<input id="ofm-filter" type="text" placeholder="筛选当前目录…" autocomplete="off" spellcheck="false">' +
						'</div>' +
					'</div>' +
					'<div class="ofm-toolbar">' +
						'<label class="ofm-check"><input type="checkbox" id="ofm-hidden">显示隐藏文件</label>' +
						'<select class="ofm-select" id="ofm-sort">' +
							'<option value="name">名称 ↑</option>' +
							'<option value="name-">名称 ↓</option>' +
							'<option value="size">大小 ↑</option>' +
							'<option value="size-">大小 ↓</option>' +
							'<option value="mtime-">时间 新→旧</option>' +
							'<option value="mtime">时间 旧→新</option>' +
						'</select>' +
						'<span class="ofm-spacer"></span>' +
						'<div class="ofm-jump">' +
							'<input id="ofm-jump" type="text" placeholder="跳转路径 /回车确认" autocomplete="off" spellcheck="false">' +
						'</div>' +
					'</div>' +
					'<div class="ofm-table">' +
						'<div class="ofm-thead">' +
							'<div class="ofm-th ofm-c-name" data-sort="name">名称</div>' +
							'<div class="ofm-th ofm-c-size" data-sort="size">大小</div>' +
							'<div class="ofm-th ofm-c-perm" data-sort="perm">权限</div>' +
							'<div class="ofm-th ofm-c-time" data-sort="mtime">修改时间</div>' +
							'<div class="ofm-c-op"></div>' +
						'</div>' +
						'<div class="ofm-rows" id="ofm-rows"></div>' +
					'</div>' +
					'<div class="ofm-status">' +
						'<span id="ofm-stat-left">—</span>' +
						'<span class="ofm-spacer"></span>' +
						'<span id="ofm-stat-right"></span>' +
					'</div>' +
				'</section>' +
			'</div>' +

			'<div class="ofm-progress" id="ofm-progress"></div>' +
			'<input type="file" id="ofm-file" multiple style="display:none">' +
		'</div>';
	};

	App.prototype.start = async function () {
		var self = this;
		this.host.innerHTML = this.template();
		this.root = this.host.querySelector('.ofm');

		this.el.rows = this.root.querySelector('#ofm-rows');
		this.el.tree = this.root.querySelector('#ofm-tree');
		this.el.crumbs = this.root.querySelector('#ofm-crumbs');
		this.el.shortcuts = this.root.querySelector('#ofm-shortcuts');
		this.el.badge = this.root.querySelector('#ofm-badge .txt');
		this.el.sysinfo = this.root.querySelector('#ofm-sysinfo');
		this.el.statLeft = this.root.querySelector('#ofm-stat-left');
		this.el.statRight = this.root.querySelector('#ofm-stat-right');
		this.el.jump = this.root.querySelector('#ofm-jump');
		this.el.progress = this.root.querySelector('#ofm-progress');
		this.el.fileInput = this.root.querySelector('#ofm-file');
		this.el.filter = this.root.querySelector('#ofm-filter');
		this.el.hidden = this.root.querySelector('#ofm-hidden');
		this.el.sort = this.root.querySelector('#ofm-sort');

		this.renderShortcuts();
		this.wire();
		this.loadSysinfo();
		this.loadDf();

		var last = null;
		try { last = localStorage.getItem('ofm.lastPath'); } catch (e) { }
		await this.navigate(last && last.charAt(0) === '/' ? last : '/');
	};

	App.prototype.wire = function () {
		var self = this;

		this.root.addEventListener('click', function (ev) {
			var act = ev.target.closest('[data-act]');
			if (act) {
				var a = act.getAttribute('data-act');
				if (a === 'refresh') { self.navigate(self.state.cwd); return; }
				if (a === 'tree') { self.root.classList.toggle('is-tree-open'); return; }
				if (a === 'tree-refresh') { self.tree = { '/': { path: '/', name: '/', children: null, loaded: false, expanded: true, loading: false } }; self.loadTree('/').then(function () { self.renderTree(); }); return; }
				if (a === 'new') {
					self.showMenu(act, [
						{ act: 'mkdir', label: '新建文件夹', icon: SVG.folder },
						{ act: 'mkfile', label: '新建空文件', icon: SVG.file }
					], function (pick) {
						if (pick === 'mkdir') self.newDir(); else self.newFile();
					});
					return;
				}
				if (a === 'newdir') { self.newDir(); return; }
				if (a === 'newfile') { self.newFile(); return; }
				if (a === 'upload') { self.el.fileInput.click(); return; }
				if (a === 'parent') { self.navigate(parentOf(self.state.cwd)); return; }
				if (a === 'close-tree') { self.root.classList.remove('is-tree-open'); return; }
			}

			var node = ev.target.closest('.ofm-node');
			if (node) {
				var path = node.getAttribute('data-path');
				if (ev.target.closest('.ofm-caret')) { self.toggleNode(path); return; }
				self.navigate(path);
				return;
			}

			var chip = ev.target.closest('.ofm-chip');
			if (chip) { self.navigate(chip.getAttribute('data-path')); return; }

			var crumb = ev.target.closest('.ofm-crumb');
			if (crumb) { self.navigate(crumb.getAttribute('data-path')); return; }

			var th = ev.target.closest('.ofm-th');
			if (th) { self.sortBy(th.getAttribute('data-sort')); return; }

			var row = ev.target.closest('.ofm-row');
			if (row) {
				var p = row.getAttribute('data-path');
				if (ev.target.closest('[data-menu]')) { self.openMenu(p, ev); return; }
				self.onRowClick(p, row.getAttribute('data-dir') === '1');
				return;
			}
		});

		this.root.addEventListener('dblclick', function (ev) {
			var row = ev.target.closest('.ofm-row');
			if (!row) return;
			var p = row.getAttribute('data-path');
			if (row.getAttribute('data-dir') === '1') self.navigate(p);
			else self.openFile(p);
		});

		this.root.addEventListener('contextmenu', function (ev) {
			var row = ev.target.closest('.ofm-row');
			if (!row) return;
			ev.preventDefault();
			self.openMenu(row.getAttribute('data-path'), ev);
		});

		this.el.jump.addEventListener('keydown', function (ev) {
			if (ev.key !== 'Enter') return;
			var v = this.value.trim();
			if (!v) return;
			if (v.charAt(0) !== '/') v = joinPath(self.state.cwd, v);
			this.value = '';
			self.navigate(v);
		});

		this.el.filter.addEventListener('input', function () {
			self.state.filter = this.value.trim().toLowerCase();
			self.renderRows();
		});

		this.el.hidden.addEventListener('change', function () {
			self.state.showHidden = this.checked;
			self.renderRows();
		});

		this.el.sort.addEventListener('change', function () {
			var v = this.value, dir = 1;
			if (v.charAt(v.length - 1) === '-') { dir = -1; v = v.slice(0, -1); }
			self.state.sortKey = v;
			self.state.sortDir = dir;
			self.renderRows();
		});

		this.el.fileInput.addEventListener('change', function () {
			var files = Array.prototype.slice.call(this.files || []);
			this.value = '';
			if (files.length) self.uploadFiles(files);
		});

		document.addEventListener('keydown', function (ev) {
			if (ev.key === 'Escape') {
				if (self.menu) self.closeMenu();
				if (self.modal) self.closeModal();
			}
		});

		document.addEventListener('click', function (ev) {
			if (self.menu && !ev.target.closest('.ofm-menu') && !ev.target.closest('[data-menu]'))
				self.closeMenu();
		});
	};

	/* ------------------------------------------------------------- 数据调用 */

	App.prototype.call = async function (fn, a, b, c, d) {
		var res = await fn.call(this.backend, a, b, c, d);
		if (res == null) throw new Error('路由器没有返回数据');
		if (res.ok === 0 || res.ok === false || res.ok === '0') throw new Error(res.error || '操作失败');
		return res;
	};

	App.prototype.busy = function (on) {
		this.state.busy += on ? 1 : -1;
		if (this.state.busy < 0) this.state.busy = 0;
		this.el.progress.classList.toggle('is-on', this.state.busy > 0);
	};

	App.prototype.loadSysinfo = async function () {
		try {
			var res = await this.call(this.backend.sysinfo);
			var info = res.info || {};
			this.state.sysinfo = info;
			this.el.badge.textContent = 'root@' + (info.hostname || 'openwrt');

			var lines = [];
			if (info.model) lines.push('<div class="ofm-syscard-line" title="' + esc(info.model) + '">' + esc(info.model) + '</div>');
			if (info.release) lines.push('<div class="ofm-syscard-line" title="' + esc(info.release) + '">' + esc(info.release) + '</div>');
			if (info.kernel) lines.push('<div class="ofm-syscard-line">内核 ' + esc(info.kernel) + '</div>');
			if (info.uptime) lines.push('<div class="ofm-syscard-line">已运行 ' + esc(fmtUptime(info.uptime)) + '</div>');

			this.el.sysinfo.innerHTML = '<div class="ofm-syscard-title">系统信息</div>' +
				(lines.length ? lines.join('') : '<div class="ofm-syscard-line">—</div>') +
				'<div class="ofm-syscard-line ofm-ver-line">插件 v' + esc(VERSION) + ' · ' + esc(BUILD) + '</div>';
		}
		catch (e) {
			this.el.sysinfo.innerHTML = '<div class="ofm-syscard-title">系统信息</div>' +
				'<div class="ofm-syscard-line ofm-error">' + esc(e.message) + '</div>' +
				'<div class="ofm-syscard-line ofm-ver-line">插件 v' + esc(VERSION) + ' · ' + esc(BUILD) + '</div>';
		}
	};

	App.prototype.loadDf = async function () {
		try {
			var res = await this.call(this.backend.df);
			var seen = {};
			var rows = (res.filesystems || []).filter(function (f) {
				if (seen[f.mount]) return false;
				seen[f.mount] = 1;
				return f.mount === '/' || f.mount === '/overlay' || f.mount === '/tmp';
			});
			this.state.df = rows;
			this.renderStatus();
		}
		catch (e) { /* 忽略 */ }
	};

	App.prototype.renderShortcuts = function () {
		var items = [ '/etc/config', '/etc/init.d', '/tmp', '/root', '/www', '/overlay', '/mnt' ];
		this.el.shortcuts.innerHTML = items.map(function (p) {
			return '<span class="ofm-chip" data-path="' + esc(p) + '">' + esc(p) + '</span>';
		}).join('');
	};

	/* --------------------------------------------------------------- 目录树 */

	App.prototype.node = function (path, name) {
		var n = this.tree[path];
		if (!n) {
			n = this.tree[path] = { path: path, name: name, children: null, loaded: false, expanded: false, loading: false };
		}
		return n;
	};

	App.prototype.loadTree = async function (path) {
		var n = this.node(path);
		if (n.loading) return n.children || [];
		if (n.loaded) return n.children || [];
		n.loading = true;
		try {
			var res = await this.call(this.backend.list, path);
			var dirs = (res.entries || []).filter(function (e) {
				return e.type === 'directory' || e.linkdir;
			}).map(function (e) { return { path: e.path, name: e.name }; });
			dirs.sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
			n.children = dirs;
			n.loaded = true;
			return dirs;
		}
		catch (e) {
			n.children = [];
			n.loaded = true;
			n.error = e.message;
			return [];
		}
		finally {
			n.loading = false;
		}
	};

	App.prototype.toggleNode = async function (path) {
		var n = this.node(path);
		if (n.expanded) { n.expanded = false; this.renderTree(); return; }
		n.expanded = true;
		if (!n.loaded) {
			this.busy(true);
			n.loading = true;
			this.renderTree();
			await this.loadTree(path);
			this.busy(false);
		}
		this.renderTree();
	};

	App.prototype.expandTo = async function (path) {
		var chain = [ '/' ];
		var parts = path.split('/').filter(Boolean);
		var cur = '';
		for (var i = 0; i < parts.length; i++) {
			cur += '/' + parts[i];
			chain.push(cur);
		}
		for (var j = 0; j < chain.length; j++) {
			var n = this.node(chain[j]);
			n.expanded = true;
			if (!n.loaded)
				await this.loadTree(chain[j]);
		}
	};

	App.prototype.renderTree = function () {
		var out = [];
		var self = this;
		var root = this.node('/');
		root.expanded = true;

		out.push(this.nodeHtml({ path: '/', name: '/' }, 0, root.expanded, true));

		(function walk(path, depth) {
			var n = self.tree[path];
			if (!n || !n.children) return;
			n.children.forEach(function (child) {
				var cn = self.node(child.path, child.name);
				out.push(self.nodeHtml(child, depth, cn.expanded, false));
				if (cn.expanded) walk(child.path, depth + 1);
			});
		})('/', 1);

		this.el.tree.innerHTML = out.join('');
	};

	App.prototype.nodeHtml = function (item, depth, expanded, isRoot) {
		var active = (this.state.sel === item.path) || (!this.state.sel && this.state.cwd === item.path);
		var n = this.tree[item.path];
		var hasKids = isRoot || (n && n.children && n.children.length > 0) || !n || !n.loaded;
		var cls = 'ofm-node' + (active ? ' is-active' : '') + ((n && n.loading) ? ' is-loading' : '');
		return '<div class="' + cls + '" data-path="' + esc(item.path) + '" style="padding-left:' + (6 + depth * 13) + 'px">' +
			'<span class="ofm-caret' + (expanded ? ' is-open' : '') + (hasKids ? '' : ' is-leaf') + '">' + SVG.caret + '</span>' +
			'<span class="ofm-node-ico">' + (expanded ? SVG.folderOpen : SVG.folder) + '</span>' +
			'<span class="ofm-node-label">' + esc(isRoot ? '根目录 /' : item.name) + '</span>' +
		'</div>';
	};

	/* ------------------------------------------------------------- 内容列表 */

	App.prototype.navigate = async function (path) {
		var self = this;
		this.busy(true);
		try {
			var res = await this.call(this.backend.list, path);
			this.state.cwd = res.path || path;
			this.state.entries = res.entries || [];
			this.state.sel = null;
			try { localStorage.setItem('ofm.lastPath', this.state.cwd); } catch (e) { }
			await this.expandTo(this.state.cwd);
			this.renderAll();
			if (this.root.classList.contains('is-tree-open'))
				this.root.classList.remove('is-tree-open');
		}
		catch (e) {
			this.el.rows.innerHTML = '<div class="ofm-empty">' + SVG.empty + '<div>' + esc(e.message) + '</div>' +
				'<button class="ofm-btn" data-act="parent">返回上级目录</button></div>';
			this.toast(e.message, 'err');
		}
		finally {
			this.busy(false);
		}
	};

	App.prototype.renderAll = function () {
		this.renderCrumbs();
		this.renderTree();
		this.renderRows();
		this.renderStatus();
	};

	App.prototype.renderCrumbs = function () {
		var cwd = this.state.cwd;
		var parts = cwd.split('/').filter(Boolean);
		var out = [ '<span class="ofm-crumb' + (parts.length ? '' : ' is-last') + '" data-path="/">根目录</span>' ];
		var cur = '';
		for (var i = 0; i < parts.length; i++) {
			cur += '/' + parts[i];
			out.push('<span class="ofm-crumb-sep">/</span>');
			out.push('<span class="ofm-crumb' + (i === parts.length - 1 ? ' is-last' : '') + '" data-path="' + esc(cur) + '">' + esc(parts[i]) + '</span>');
		}
		this.el.crumbs.innerHTML = out.join('');
	};

	App.prototype.visibleEntries = function () {
		var st = this.state;
		var list = st.entries.filter(function (e) {
			if (!st.showHidden && e.name.charAt(0) === '.') return false;
			if (st.filter && e.name.toLowerCase().indexOf(st.filter) < 0) return false;
			return true;
		});

		var key = st.sortKey, dir = st.sortDir;
		list.sort(function (a, b) {
			var ad = (a.type === 'directory' || a.linkdir) ? 0 : 1;
			var bd = (b.type === 'directory' || b.linkdir) ? 0 : 1;
			if (ad !== bd) return ad - bd;
			var r = 0;
			if (key === 'size') r = (a.size || 0) - (b.size || 0);
			else if (key === 'mtime') r = (a.mtime || 0) - (b.mtime || 0);
			else if (key === 'perm') r = String(a.perm || '').localeCompare(String(b.perm || ''));
			else r = a.name.toLowerCase().localeCompare(b.name.toLowerCase());
			return r * dir;
		});
		return list;
	};

	App.prototype.renderRows = function () {
		var self = this;
		var list = this.visibleEntries();

		if (!list.length) {
			this.el.rows.innerHTML = '<div class="ofm-empty">' + SVG.empty +
				'<div>' + (this.state.entries.length ? '没有匹配的项目' : '此目录为空') + '</div></div>';
			this.renderStatus();
			return;
		}

		var html = list.map(function (e) {
			var isDir = (e.type === 'directory' || e.linkdir);
			var name = esc(e.name);
			if (e.type === 'link' && e.target)
				name += ' <span class="tgt">→ ' + esc(e.target) + '</span>';
			return '<div class="ofm-row' + (isDir ? ' is-dir' : '') + (self.state.sel === e.path ? ' is-selected' : '') +
				'" data-path="' + esc(e.path) + '" data-dir="' + (isDir ? '1' : '0') + '" data-name="' + esc(e.name) + '">' +
				'<div class="ofm-c-name">' + fileIcon(e) + '<span class="name" title="' + esc(e.path) + '">' + name + '</span></div>' +
				'<div class="ofm-c-size">' + (isDir ? '—' : esc(fmtSize(e.size))) + '</div>' +
				'<div class="ofm-c-perm">' + esc(e.perm || '') + '</div>' +
				'<div class="ofm-c-time">' + esc(fmtTime(e.mtime)) + '</div>' +
				'<div class="ofm-c-op"><button data-menu="1" title="更多操作">' + SVG.dots + '</button></div>' +
			'</div>';
		}).join('');

		this.el.rows.innerHTML = html;
		this.renderStatus();
	};

	App.prototype.renderStatus = function () {
		var total = this.state.entries.length;
		var dirs = this.state.entries.filter(function (e) { return e.type === 'directory' || e.linkdir; }).length;
		var sel = this.state.sel;
		var left = total + ' 项 · ' + dirs + ' 个目录';
		if (sel) left += ' · 已选 ' + baseOf(sel);
		this.el.statLeft.textContent = left;

		var parts = [];
		this.state.df.forEach(function (f) {
			var label = f.mount === '/' ? '根' : f.mount;
			parts.push(label + ' ' + fmtSize(f.used) + '/' + fmtSize(f.size) + ' (' + f.pct + '%)');
		});
		this.el.statRight.textContent = parts.join('   ');
	};

	App.prototype.sortBy = function (key) {
		if (!key) return;
		if (this.state.sortKey === key) this.state.sortDir = -this.state.sortDir;
		else { this.state.sortKey = key; this.state.sortDir = 1; }
		this.el.sort.value = key + (this.state.sortDir < 0 ? '-' : '');
		if (this.el.sort.value !== key + (this.state.sortDir < 0 ? '-' : ''))
			this.el.sort.value = key;
		this.renderRows();
	};

	App.prototype.select = function (path) {
		this.state.sel = path;
		this.renderRows();
		this.renderTree();
	};

	App.prototype.entryAt = function (path) {
		for (var i = 0; i < this.state.entries.length; i++)
			if (this.state.entries[i].path === path) return this.state.entries[i];
		return null;
	};

	App.prototype.onRowClick = function (path, isDir) {
		if (isDir) { this.select(path); this.navigate(path); return; }
		if (this.state.sel === path) this.openFile(path);
		else this.select(path);
	};

	/* --------------------------------------------------------------- 菜单 */

	App.prototype.openMenu = function (path, ev) {
		var self = this;
		var entry = this.entryAt(path) || { path: path, name: baseOf(path), type: 'file' };
		var isDir = (entry.type === 'directory' || entry.linkdir);

		var items = [];
		if (isDir) {
			items.push({ act: 'open', label: '打开目录' });
			items.push({ act: 'tar', label: '打包下载 (.tar.gz)' });
		}
		else {
			items.push({ act: 'open', label: '查看 / 编辑' });
			items.push({ act: 'download', label: '下载到电脑' });
		}
		items.push({ sep: true });
		items.push({ act: 'rename', label: '重命名' });
		items.push({ act: 'copy', label: '复制副本' });
		items.push({ act: 'chmod', label: '修改权限' });
		items.push({ sep: true });
		items.push({ act: 'path', label: '复制完整路径' });
		items.push({ act: 'props', label: '属性' });
		items.push({ sep: true });
		items.push({ act: 'delete', label: '删除', danger: true });

		var menu = document.createElement('div');
		menu.className = 'ofm-menu is-open';
		menu.innerHTML = items.map(function (it) {
			if (it.sep) return '<div class="ofm-menu-sep"></div>';
			return '<div class="ofm-menu-item' + (it.danger ? ' is-danger' : '') + '" data-mact="' + it.act + '">' + esc(it.label) + '</div>';
		}).join('');
		this.root.appendChild(menu);

		var rect = this.root.getBoundingClientRect();
		var x = ev.clientX - rect.left, y = ev.clientY - rect.top;
		var mw = menu.offsetWidth, mh = menu.offsetHeight;
		if (x + mw > rect.width - 8) x = Math.max(8, rect.width - mw - 8);
		if (y + mh > rect.height - 8) y = Math.max(8, y - mh);
		menu.style.left = x + 'px';
		menu.style.top = y + 'px';

		menu.addEventListener('click', function (e) {
			var it = e.target.closest('[data-mact]');
			if (!it) return;
			var act = it.getAttribute('data-mact');
			self.closeMenu();
			self.menuAction(act, entry);
		});

		this.menu = menu;
	};

	App.prototype.showMenu = function (anchorEl, items, onPick) {
		var self = this;
		this.closeMenu();

		var menu = document.createElement('div');
		menu.className = 'ofm-menu is-open';
		menu.innerHTML = items.map(function (it) {
			if (it.sep) return '<div class="ofm-menu-sep"></div>';
			return '<div class="ofm-menu-item' + (it.danger ? ' is-danger' : '') + '" data-mact="' + it.act + '">' +
				(it.icon || '') + esc(it.label) + '</div>';
		}).join('');
		this.root.appendChild(menu);

		var rect = this.root.getBoundingClientRect();
		var ar = anchorEl.getBoundingClientRect();
		var x = ar.right - rect.left - menu.offsetWidth;
		var y = ar.bottom - rect.top + 4;
		if (x < 8) x = 8;
		if (y + menu.offsetHeight > rect.height - 8) y = ar.top - rect.top - menu.offsetHeight - 4;
		menu.style.left = x + 'px';
		menu.style.top = y + 'px';

		menu.addEventListener('click', function (e) {
			var it = e.target.closest('[data-mact]');
			if (!it) return;
			var act = it.getAttribute('data-mact');
			self.closeMenu();
			onPick(act);
		});

		this.menu = menu;
	};

	App.prototype.closeMenu = function () {
		if (this.menu && this.menu.parentNode) this.menu.parentNode.removeChild(this.menu);
		this.menu = null;
	};

	App.prototype.menuAction = function (act, entry) {
		if (act === 'open') {
			if (entry.type === 'directory' || entry.linkdir) this.navigate(entry.path);
			else this.openFile(entry.path);
			return;
		}
		if (act === 'download') { this.download(entry.path, entry.name, entry.size); return; }
		if (act === 'tar') { this.downloadDir(entry.path, entry.name); return; }
		if (act === 'rename') { this.renameEntry(entry); return; }
		if (act === 'copy') { this.duplicate(entry); return; }
		if (act === 'chmod') { this.chmodEntry(entry); return; }
		if (act === 'path') { this.copyText(entry.path); return; }
		if (act === 'props') { this.showProps(entry.path); return; }
		if (act === 'delete') { this.removeEntry(entry); return; }
	};

	/* ----------------------------------------------------------- 弹窗框架 */

	App.prototype.modalShell = function (opts) {
		var self = this;
		this.closeModal();

		var overlay = document.createElement('div');
		overlay.className = 'ofm-overlay';
		overlay.innerHTML =
			'<div class="ofm-dialog' + (opts.wide ? ' is-wide' : '') + '">' +
				'<div class="ofm-dialog-head">' + esc(opts.title || '') +
					(opts.sub ? '<span class="sub">' + esc(opts.sub) + '</span>' : '') + '</div>' +
				'<div class="ofm-dialog-body">' + (opts.body || '') + '</div>' +
				'<div class="ofm-dialog-foot">' + (opts.foot || '') + '</div>' +
			'</div>';

		overlay.addEventListener('mousedown', function (e) {
			if (e.target === overlay && opts.dismissable !== false) self.closeModal();
		});

		this.root.appendChild(overlay);
		this.modal = overlay;
		return overlay;
	};

	App.prototype.closeModal = function () {
		if (this.modal && this.modal.parentNode) this.modal.parentNode.removeChild(this.modal);
		this.modal = null;
	};

	App.prototype.promptDialog = function (opts) {
		var self = this;
		var overlay = this.modalShell({
			title: opts.title,
			sub: opts.sub,
			body: '<div class="ofm-field"><label>' + esc(opts.label || '') + '</label>' +
				'<input class="ofm-input" id="ofm-prompt-input" type="text" value="' + esc(opts.value || '') + '" spellcheck="false"></div>' +
				(opts.tip ? '<div class="ofm-tip">' + esc(opts.tip) + '</div>' : ''),
			foot: '<span class="ofm-spacer"></span>' +
				'<button class="ofm-btn" data-x="cancel">取消</button>' +
				'<button class="ofm-btn ofm-btn-primary" data-x="ok">' + esc(opts.okText || '确定') + '</button>'
		});

		var input = overlay.querySelector('#ofm-prompt-input');
		setTimeout(function () { input.focus(); input.select(); }, 40);

		function submit() {
			var v = input.value.trim();
			if (!v) { input.focus(); return; }
			self.closeModal();
			opts.onOk(v);
		}

		input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
		overlay.querySelector('[data-x="cancel"]').addEventListener('click', function () { self.closeModal(); });
		overlay.querySelector('[data-x="ok"]').addEventListener('click', submit);
	};

	App.prototype.confirmDialog = function (opts) {
		var self = this;
		var overlay = this.modalShell({
			title: opts.title,
			body: '<div>' + (opts.html || esc(opts.text || '')) + '</div>',
			foot: '<span class="ofm-spacer"></span>' +
				'<button class="ofm-btn" data-x="cancel">取消</button>' +
				'<button class="ofm-btn ofm-btn-primary" data-x="ok"' +
				(opts.danger ? ' style="background:var(--ofm-danger);border-color:var(--ofm-danger)"' : '') + '>' +
				esc(opts.okText || '确定') + '</button>'
		});
		overlay.querySelector('[data-x="cancel"]').addEventListener('click', function () { self.closeModal(); });
		overlay.querySelector('[data-x="ok"]').addEventListener('click', function () { self.closeModal(); opts.onOk(); });
	};

	App.prototype.toast = function (msg, kind) {
		var box = this.root.querySelector('.ofm-toasts');
		if (!box) {
			box = document.createElement('div');
			box.className = 'ofm-toasts';
			this.root.appendChild(box);
		}
		var t = document.createElement('div');
		t.className = 'ofm-toast' + (kind === 'ok' ? ' is-ok' : (kind === 'err' ? ' is-err' : ''));
		t.textContent = msg;
		box.appendChild(t);
		setTimeout(function () {
			t.style.opacity = '0';
			t.style.transition = 'opacity .2s';
			setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 220);
		}, kind === 'err' ? 5200 : 2600);
	};

	App.prototype.progress = function (text) {
		this.el.statLeft.textContent = text || '';
		if (!text) this.renderStatus();
	};

	App.prototype.copyText = function (text) {
		var self = this;
		try {
			if (navigator.clipboard && navigator.clipboard.writeText) {
				navigator.clipboard.writeText(text).then(function () { self.toast('已复制：' + text, 'ok'); },
					function () { self.toast(text); });
				return;
			}
		} catch (e) { }
		this.toast(text);
	};

	/* --------------------------------------------------------------- 操作 */

	App.prototype.newDir = function () {
		var self = this;
		this.promptDialog({
			title: '新建文件夹', sub: this.state.cwd, label: '文件夹名称', value: 'new-folder',
			onOk: async function (name) {
				var p = joinPath(self.state.cwd, name);
				self.busy(true);
				try {
					await self.call(self.backend.mkdir, p);
					self.toast('已创建 ' + p, 'ok');
					await self.reloadTree(self.state.cwd);
					await self.navigate(self.state.cwd);
				}
				catch (e) { self.toast(e.message, 'err'); }
				finally { self.busy(false); }
			}
		});
	};

	App.prototype.newFile = function () {
		var self = this;
		this.promptDialog({
			title: '新建空文件', sub: this.state.cwd, label: '文件名', value: 'new-file.txt',
			tip: '新建后可直接在编辑器中写入内容。',
			onOk: async function (name) {
				var p = joinPath(self.state.cwd, name);
				self.busy(true);
				try {
					await self.call(self.backend.write, p, '', 0, '0644');
					self.toast('已创建 ' + p, 'ok');
					await self.navigate(self.state.cwd);
					self.openFile(p);
				}
				catch (e) { self.toast(e.message, 'err'); }
				finally { self.busy(false); }
			}
		});
	};

	App.prototype.renameEntry = function (entry) {
		var self = this;
		this.promptDialog({
			title: '重命名', sub: entry.path, label: '新名称', value: entry.name,
			onOk: async function (name) {
				if (name === entry.name) return;
				var to = joinPath(parentOf(entry.path), name);
				self.busy(true);
				try {
					await self.call(self.backend.rename, entry.path, to);
					self.toast('已重命名为 ' + name, 'ok');
					await self.reloadTree(parentOf(entry.path));
					await self.navigate(self.state.cwd);
				}
				catch (e) { self.toast(e.message, 'err'); }
				finally { self.busy(false); }
			}
		});
	};

	App.prototype.duplicate = function (entry) {
		var self = this;
		var name = entry.name.replace(/(\.[^.]+)?$/, function (m) { return ' 副本' + (m || ''); });
		var to = joinPath(parentOf(entry.path), name);
		this.busy(true);
		this.call(this.backend.copy, entry.path, to).then(function () {
			self.toast('已复制为 ' + name, 'ok');
			return self.navigate(self.state.cwd);
		}).catch(function (e) {
			self.toast(e.message, 'err');
		}).then(function () {
			self.busy(false);
		});
	};

	App.prototype.chmodEntry = function (entry) {
		var self = this;
		var cur = (entry.perm || '').replace(/^[a-z-]/, '');
		var oct = '';
		try {
			oct = (Number(entry.mode) & 4095).toString(8).replace(/^/, '0');
		} catch (e) { oct = '0644'; }

		var overlay = this.modalShell({
			title: '修改权限', sub: entry.name,
			body: '<div class="ofm-field"><label>八进制权限（如 0644 / 0755 / 0600）</label>' +
				'<input class="ofm-input" id="ofm-mode" type="text" value="' + esc(oct.length === 3 ? '0' + oct : oct) + '"></div>' +
				'<div class="ofm-tip">当前权限：<code>' + esc(entry.perm || '') + '</code><br>' +
				'常用值：644 配置文件 · 755 目录与脚本 · 600 私钥</div>',
			foot: '<span class="ofm-spacer"></span><button class="ofm-btn" data-x="cancel">取消</button>' +
				'<button class="ofm-btn ofm-btn-primary" data-x="ok">保存</button>'
		});

		var input = overlay.querySelector('#ofm-mode');
		setTimeout(function () { input.focus(); input.select(); }, 40);

		overlay.querySelector('[data-x="cancel"]').addEventListener('click', function () { self.closeModal(); });
		overlay.querySelector('[data-x="ok"]').addEventListener('click', async function () {
			var v = input.value.trim().replace(/^0+/, '');
			if (!/^[0-7]{3,4}$/.test(v)) { self.toast('权限格式不正确', 'err'); return; }
			self.closeModal();
			self.busy(true);
			try {
				await self.call(self.backend.chmod, entry.path, v);
				self.toast('权限已改为 ' + v, 'ok');
				await self.navigate(self.state.cwd);
			}
			catch (e) { self.toast(e.message, 'err'); }
			finally { self.busy(false); }
		});
	};

	App.prototype.removeEntry = function (entry) {
		var self = this;
		var isDir = (entry.type === 'directory');
		this.confirmDialog({
			title: '删除确认', danger: true, okText: '删除',
			html: '<div>确定要删除 <b>' + esc(entry.name) + '</b> 吗？</div>' +
				(isDir ? '<div class="ofm-tip" style="margin-top:8px">这是一个目录，其中的全部内容都会被递归删除，且无法恢复。</div>'
					: '<div class="ofm-tip" style="margin-top:8px">删除后无法恢复。</div>'),
			onOk: async function () {
				self.busy(true);
				try {
					await self.call(self.backend.remove, entry.path);
					self.toast('已删除 ' + entry.name, 'ok');
					await self.reloadTree(parentOf(entry.path));
					await self.navigate(self.state.cwd);
				}
				catch (e) { self.toast(e.message, 'err'); }
				finally { self.busy(false); }
			}
		});
	};

	App.prototype.reloadTree = async function (path) {
		var n = this.tree[path] || this.tree['/'];
		if (n) { n.loaded = false; n.children = null; }
	};

	App.prototype.showProps = async function (path) {
		var self = this;
		this.busy(true);
		try {
			var res = await this.call(this.backend.stat, path);
			var e = res.entry || {};
			this.modalShell({
				title: '属性', sub: e.path,
				body: '<dl class="ofm-kv">' +
					'<dt>名称</dt><dd>' + esc(e.name) + '</dd>' +
					'<dt>路径</dt><dd>' + esc(e.path) + '</dd>' +
					'<dt>类型</dt><dd>' + esc(e.type) + (e.linkdir ? '（指向目录）' : '') + '</dd>' +
					'<dt>大小</dt><dd>' + esc((e.type === 'directory' ? '—' : fmtSize(e.size) + '（' + e.size + ' 字节）')) + '</dd>' +
					'<dt>权限</dt><dd>' + esc(e.perm) + '（0' + (Number(e.mode) & 4095).toString(8) + '）</dd>' +
					'<dt>属主</dt><dd>' + esc(e.uid) + ' : ' + esc(e.gid) + '</dd>' +
					'<dt>修改时间</dt><dd>' + esc(fmtTime(e.mtime)) + '</dd>' +
					(e.target ? '<dt>链接目标</dt><dd>' + esc(e.target) + '</dd>' : '') +
					'</dl>',
				foot: '<span class="ofm-spacer"></span><button class="ofm-btn" data-x="close">关闭</button>'
			});
			this.modal.querySelector('[data-x="close"]').addEventListener('click', function () { self.closeModal(); });
		}
		catch (e) { this.toast(e.message, 'err'); }
		finally { this.busy(false); }
	};

	/* --------------------------------------------------------------- 文件 */

	App.prototype.openFile = async function (path) {
		var self = this;
		var entry = this.entryAt(path) || { name: baseOf(path) };
		this.busy(true);
		try {
			var res = await this.call(this.backend.read, path, 0, 262144);
			var bytes = b64ToBytes(res.data);
			this.busy(false);

			if (res.binary) {
				this.confirmDialog({
					title: '二进制文件', okText: '下载',
					html: '<div>' + esc(entry.name) + ' 是二进制文件（' + fmtSize(res.size) + '），无法在编辑器中打开。</div>',
					onOk: function () { self.download(path, entry.name, res.size); }
				});
				return;
			}

			this.showEditor(path, utf8Decode(bytes), res.size, res.eof);
		}
		catch (e) {
			this.busy(false);
			this.toast(e.message, 'err');
		}
	};

	App.prototype.showEditor = function (path, text, size, complete) {
		var self = this;
		var name = baseOf(path);
		var overlay = this.modalShell({
			title: '编辑文件', sub: path + '  ·  ' + fmtSize(size),
			wide: true,
			body: (complete ? '' : '<div class="ofm-tip ofm-error">文件较大，仅载入了前 256 KB，保存会覆盖原文件全部内容。</div>') +
				'<textarea class="ofm-textarea" id="ofm-editor" spellcheck="false"></textarea>',
			foot: '<span class="ofm-tip" id="ofm-editor-hint">Ctrl / ⌘ + S 保存</span>' +
				'<span class="ofm-spacer"></span>' +
				'<button class="ofm-btn" data-x="close">关闭</button>' +
				'<button class="ofm-btn ofm-btn-primary" data-x="save">保存</button>'
		});

		var ta = overlay.querySelector('#ofm-editor');
		ta.value = text;

		function save() {
			var content = ta.value;
			var bytes = utf8Encode(content);
			self.busy(true);
			self.call(self.backend.write, path, bytesToB64(bytes), 0)
				.then(function () {
					self.toast('已保存 ' + baseOf(path) + '（' + fmtSize(bytes.length) + '）', 'ok');
					self.closeModal();
					return self.navigate(self.state.cwd);
				})
				.catch(function (e) { self.toast(e.message, 'err'); })
				.then(function () { self.busy(false); });
		}

		ta.addEventListener('keydown', function (e) {
			if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); save(); }
		});
		overlay.querySelector('[data-x="close"]').addEventListener('click', function () { self.closeModal(); });
		overlay.querySelector('[data-x="save"]').addEventListener('click', save);
		setTimeout(function () { ta.focus(); }, 50);
	};

	/* --------------------------------------------------------- 上传 / 下载 */

	App.prototype.uploadFiles = async function (files) {
		var self = this;
		var CH = 512 * 1024;
		var okCount = 0;

		this.busy(true);
		try {
			for (var i = 0; i < files.length; i++) {
				var file = files[i];
				var dest = joinPath(this.state.cwd, file.name);
				var off = 0;

				if (file.size === 0) {
					await this.call(this.backend.write, dest, '', 0, '0644');
					okCount++;
					continue;
				}

				while (off < file.size) {
					var end = Math.min(off + CH, file.size);
					var buf = await readBlob(file.slice(off, end));
					var b64 = bytesToB64(new Uint8Array(buf));
					await this.call(this.backend.write, dest, b64, off, off === 0 ? '0644' : null);
					off = end;
					this.progress('上传 ' + file.name + ' · ' + Math.round(off / file.size * 100) + '%' +
						(files.length > 1 ? '（' + (i + 1) + '/' + files.length + '）' : ''));
				}
				okCount++;
			}
			this.toast('上传完成：' + okCount + ' 个文件 → ' + this.state.cwd, 'ok');
		}
		catch (e) {
			this.toast('上传失败：' + e.message, 'err');
		}
		finally {
			this.busy(false);
			this.progress('');
			this.loadDf();
			await this.navigate(this.state.cwd);
		}
	};

	App.prototype.download = async function (path, name, size) {
		var CH = 1024 * 1024;
		var parts = [], off = 0;
		this.busy(true);
		try {
			while (true) {
				var res = await this.call(this.backend.read, path, off, CH);
				var bytes = b64ToBytes(res.data);
				if (bytes.length) parts.push(bytes);
				off += bytes.length;
				this.progress('下载 ' + name + ' · ' + (size ? Math.round(off / size * 100) + '%' : fmtSize(off)));
				if (res.eof || bytes.length === 0) break;
			}
			var blob = new Blob(parts, { type: 'application/octet-stream' });
			var url = URL.createObjectURL(blob);
			var a = document.createElement('a');
			a.href = url;
			a.download = name;
			document.body.appendChild(a);
			a.click();
			setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 2000);
			this.toast('已开始下载 ' + name + '（' + fmtSize(off) + '）', 'ok');
		}
		catch (e) {
			this.toast('下载失败：' + e.message, 'err');
		}
		finally {
			this.busy(false);
			this.progress('');
		}
	};

	App.prototype.downloadDir = async function (path, name) {
		var self = this;
		this.busy(true);
		try {
			this.progress('正在打包 ' + name + ' …');
			var res = await this.call(this.backend.archive, path);
			this.busy(false);
			await this.download(res.file, (res.name || name) + '.tar.gz', res.size);
			try { await this.call(this.backend.remove, res.file); } catch (e) { }
		}
		catch (e) {
			this.busy(false);
			this.toast('打包失败：' + e.message, 'err');
		}
		finally {
			this.progress('');
		}
	};

	/* ------------------------------------------------------------------ 导出 */

	global.OpenWrtFM = {
		mount: function (host, backend) {
			var app = new App(host, backend);
			app.start().catch(function (e) {
				host.innerHTML = '<div class="ofm"><div class="ofm-empty">加载失败：' + esc(e.message) + '</div></div>';
			});
			return app;
		},
		version: VERSION
	};
})(window);
