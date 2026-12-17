// Overlay de 中文 para el diccionario principal.
// deepMerge compara FORMAS antes de pisar: objeto↔objeto, string↔string,
// array↔array. Si el overlay no coincide con la estructura del español,
// esa clave conserva el español. Nunca revienta al evaluar el módulo.
export const zhOverlay = {
  "studio": {
    "actions": {
      "export": "导出",
      "exporting": "导出中 {n}%",
      "new": "新建",
      "import": "导入",
      "cancel": "取消",
      "save": "保存",
      "open": "打开",
      "undo": "撤销",
      "redo": "重做",
      "split": "分割",
      "delete": "删除",
      "play": "播放",
      "pause": "暂停",
      "apply": "应用",
      "close": "关闭",
      "reset": "重置",
      "random": "随机",
      "duplicate": "复制",
      "mute": "静音",
      "unmute": "取消静音",
      "lock": "锁定",
      "unlock": "解锁"
    },
    "tabs": {
      "media": "媒体",
      "audio": "音频",
      "text": "文字",
      "subtitles": "字幕",
      "stickers": "贴纸",
      "effects": "特效",
      "transitions": "转场",
      "properties": "属性",
      "tools": "工具"
    },
    "timeline": {
      "zoomIn": "放大",
      "zoomOut": "缩小",
      "fit": "适应",
      "snap": "吸附",
      "ripple": "波纹删除"
    }
  },
  "nav": {
    "home": "首页",
    "tools": "工具",
    "studio": "编辑器",
    "converter": "转换器",
    "plus": "Plus",
    "pricing": "价格",
    "blog": "博客",
    "help": "帮助",
    "login": "登录",
    "signup": "注册",
    "account": "账户",
    "logout": "退出登录",
    "menu": "菜单",
    "language": "语言"
  },
  "common": {
    "loading": "加载中…",
    "error": "出错了",
    "retry": "重试",
    "save": "保存",
    "cancel": "取消",
    "close": "关闭",
    "delete": "删除",
    "edit": "编辑",
    "search": "搜索",
    "filter": "筛选",
    "sort": "排序",
    "all": "全部",
    "none": "无",
    "yes": "是",
    "no": "否",
    "back": "返回",
    "next": "下一步",
    "done": "完成",
    "copy": "复制",
    "copied": "已复制",
    "download": "下载",
    "upload": "上传",
    "settings": "设置",
    "more": "更多",
    "less": "收起"
  },
  "footer": {
    "rights": "保留所有权利",
    "privacy": "隐私政策",
    "terms": "服务条款",
    "contact": "联系我们"
  }
} as const;

type Plain = Record<string, unknown>;
const isPlain = (v: unknown): v is Plain =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export function deepMerge<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base)) return (Array.isArray(over) ? (over as unknown as T) : base);
  if (isPlain(base)) {
    if (!isPlain(over)) return base;
    const out: Plain = { ...base };
    for (const k of Object.keys(base)) {
      if (!Object.prototype.hasOwnProperty.call(over, k)) continue;
      const b = (base as Plain)[k];
      const o = over[k];
      if (o === undefined || o === null) continue;
      if (isPlain(b)) { if (isPlain(o)) out[k] = deepMerge(b, o); continue; }
      if (Array.isArray(b)) { if (Array.isArray(o)) out[k] = o; continue; }
      if (typeof b === 'string' && typeof o === 'string') { out[k] = o; continue; }
      if (typeof b === typeof o && (typeof b === 'number' || typeof b === 'boolean')) out[k] = o;
    }
    return out as T;
  }
  return (typeof base === typeof over ? (over as T) : base);
}
