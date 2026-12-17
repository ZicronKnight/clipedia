// Pack zh de Title Studio: interfaz + contenido de los 16 presets.
// Cada preset trae los campos que sus slots consumen (k/s/b/sub/cl).
// body y credits son globales del pack, igual que en el español.
export const TS_ZH = {
  ui: {
    "appDesc": "电影感动画标题",
    "close": "关闭",
    "tabPresets": "预设",
    "tabText": "文字",
    "tabStyle": "样式",
    "templates": "模板",
    "searchPh": "搜索预设…",
    "noResults": "没有结果",
    "randomize": "随机",
    "resetPreset": "重置预设",
    "active": "已启用",
    "customize": "自定义",
    "custom": "自定义",
    "preset": "预设",
    "navText": "文字",
    "navTitle": "标题",
    "navEffects": "特效",
    "secText": "文字",
    "kicker": "眉标",
    "kickerPh": "PRODUCED BY…",
    "script": "手写标题",
    "scriptPh": "手写体文字",
    "font": "字体",
    "size": "大小",
    "rotation": "旋转",
    "block": "主标题",
    "tracking": "字间距",
    "italic": "斜体",
    "upper": "大写",
    "subtitle": "副标题",
    "subtitlePh": "副标题",
    "bodyLabel": "正文",
    "bodyPh": "正文段落…",
    "textFont": "正文字体",
    "align": "对齐",
    "alignLeft": "左",
    "alignCenter": "中",
    "alignRight": "右",
    "secCast": "演职员",
    "castBadge": "演职员",
    "castHint": "最多三位，出现在画面下方。",
    "actor": "演员",
    "creditLine": "署名行",
    "creditLinePh": "A FILM BY…",
    "secMixed": "混合排版",
    "overlap": "重叠",
    "blend": "混合模式",
    "blockRot": "主标题旋转",
    "globalScale": "整体缩放",
    "secColor": "颜色",
    "cScript": "手写色",
    "cBlock": "主标题色",
    "cText": "正文色",
    "cAccent": "强调色",
    "palettes": "配色",
    "texture": "质感",
    "txClean": "干净",
    "txMetallic": "金属",
    "txNeon": "霓虹",
    "rules": "装饰线",
    "secFx": "特效",
    "fxGlow": "发光",
    "fxDraw": "手写描画",
    "fxSwash": "花体尾笔",
    "fxFlare": "镜头光晕",
    "fxGrain": "颗粒",
    "fxVignette": "暗角",
    "fxLetterbox": "黑边",
    "fxShadow": "阴影",
    "shColor": "颜色",
    "shBlur": "模糊",
    "shOpacity": "强度",
    "shX": "X 偏移",
    "shY": "Y 偏移",
    "shSoft": "柔和",
    "shHard": "硬边",
    "shHalo": "光环",
    "shHint": "阴影绘制在文字后方，与导出一致。",
    "secAnim": "动画",
    "duration": "时长",
    "animTail": "预览与导出使用同一套曲线。",
    "secScene": "场景",
    "myBg": "我的背景",
    "importBg": "导入背景",
    "use": "使用",
    "removeBg": "移除背景",
    "bgDim": "压暗背景",
    "canvasFormat": "画布比例",
    "transparent": "透明背景",
    "sceneHint": "透明背景会关闭场景，导出带 alpha 通道。",
    "qualityHint": "高 = 1080p · 中等 = 720p。",
    "outLabel": "输出",
    "outAlpha": "含 alpha",
    "project": "项目",
    "transparentBg": "透明背景",
    "withScene": "带场景",
    "quality": "质量",
    "qMedia": "中等",
    "qAlta": "高",
    "qMediaTip": "720p · 更轻",
    "qAltaTip": "1080p · 更清晰",
    "fps": "帧率",
    "export": "导出",
    "cancelExport": "取消导出",
    "playPause": "播放 / 暂停",
    "restart": "回到开头",
    "loop": "循环",
    "fullscreen": "全屏",
    "btnText": "文字",
    "btnTransform": "变换",
    "btnGuides": "参考线",
    "resetPieces": "重置各部件位置",
    "transformHint": "拖动任意部件即可单独移动",
    "mRelation": "比例",
    "mSettings": "设置",
    "mUndo": "撤销",
    "mRedo": "重做",
    "mCenter": "居中",
    "mCustom": "自定义",
    "mAnim": "动画",
    "mStyle": "样式",
    "mFx": "特效",
    "mFeatured": "精选",
    "mLayers": "图层",
    "mMovement": "运动",
    "mAllAnims": "全部动画",
    "mCanvas": "画布",
    "fontAll": "全部",
    "fontScript": "手写",
    "fontBlock": "标题",
    "fontText": "正文",
    "fontSearchPh": "搜索字体…",
    "toastPreset": "已应用预设",
    "toastRandom": "随机样式",
    "toastBgType": "不支持的图片格式",
    "toastBgOk": "背景已载入",
    "toastBgBad": "无法载入背景",
    "toastBgRemoved": "背景已移除",
    "toastNoRecorder": "此浏览器不支持录制",
    "toastCancelled": "导出已取消",
    "toastEmpty": "导出的视频为空",
    "toastClockWarn": "时长校正失败，已使用原始时钟",
    "toastExportOk": "导出完成",
    "toastExportErr": "导出出错",
    "toastNoFullscreen": "无法进入全屏"
  },
  anims: {
    "mixed": {
      "n": "混排入场",
      "d": "每个字母带弹跳依次落下。"
    },
    "fade": {
      "n": "柔和淡入",
      "d": "整体上浮并淡入，安静克制。"
    },
    "mask": {
      "n": "遮罩揭示",
      "d": "主标题由左至右被擦出。"
    },
    "flicker": {
      "n": "霓虹闪烁",
      "d": "像灯管一样点亮并轻微呼吸。"
    },
    "glitch": {
      "n": "数字故障",
      "d": "RGB 错位与抖动，冲击感强。"
    },
    "typewriter": {
      "n": "打字机",
      "d": "逐字写出，节奏均匀。"
    },
    "drop": {
      "n": "坠落弹跳",
      "d": "从高处落下并回弹定位。"
    },
    "rise": {
      "n": "上升浮现",
      "d": "自下而上平滑浮现。"
    },
    "pop": {
      "n": "弹出放大",
      "d": "由小迅速弹到正常尺寸。"
    },
    "stamp": {
      "n": "印章落下",
      "d": "超大盖章式压入画面。"
    },
    "wave": {
      "n": "文字波浪",
      "d": "字母依次起伏，收尾归位。"
    },
    "swing": {
      "n": "左右摆动",
      "d": "字母交替摆动入场。"
    }
  },
  scenes: {
    "storefront": "夜间店铺",
    "tram": "高架电车",
    "street": "夜街",
    "bokeh": "散景光斑",
    "hall": "暗色走廊",
    "warm": "暖色羽毛",
    "station": "夜加油站",
    "cafe": "咖啡串灯",
    "diner": "霓虹餐车",
    "none": "无场景",
    "custom": "自定义"
  },
  groups: {
    "All": "全部",
    "Mixed Fonts": "混排字体",
    "Cinematic": "电影感",
    "Neon": "霓虹",
    "Script & Block": "手写 + 标题",
    "Editorial": "编辑风",
    "Quote": "引言",
    "Bold": "粗黑"
  },
  blends: {
    "normal": "正常",
    "lighter": "变亮",
    "screen": "滤色",
    "multiply": "正片叠底",
    "overlay": "叠加",
    "difference": "差值"
  },
  presets: {
    "neon-marquee": {
      "n": "霓虹招牌",
      "k": "首映 · 12月20日",
      "s": "光影",
      "b": "电影"
    },
    "golden-hour": {
      "n": "黄金时刻",
      "k": "暮色降临 · 城市未眠",
      "s": "微光",
      "b": "周末",
      "sub": "安娜·克鲁兹 作品"
    },
    "retro-boulevard": {
      "n": "复古大道",
      "s": "我们梦见",
      "b": "关于设计\n与爱的\n电影。"
    },
    "signal-bloom": {
      "n": "信号绽放",
      "k": "信号 · 城市频道",
      "s": "绽放",
      "b": "夜行"
    },
    "gilded-premiere": {
      "n": "鎏金首映",
      "k": "隆重首映",
      "b": "鎏金时代",
      "sub": "只此一夜的放映"
    },
    "violet-voltage": {
      "n": "紫电",
      "k": "高压 · 紫电",
      "s": "午夜霓虹",
      "sub": "让城市为你亮起"
    },
    "editorial-dusk": {
      "n": "暮色编辑",
      "s": "暮色",
      "b": "城市随笔"
    },
    "sovereign": {
      "n": "威仪",
      "k": "第一幕",
      "b": "威仪"
    },
    "proverb-red": {
      "n": "红色箴言",
      "k": "箴言",
      "b": "热爱\n即是答案",
      "cl": "写给仍在坚持的人"
    },
    "love-letter": {
      "n": "情书",
      "s": "亲爱的",
      "b": "情书"
    },
    "green-circuit": {
      "n": "绿色电路",
      "s": "电流",
      "b": "绿色信号",
      "sub": "系统已上线"
    },
    "crimson-signal": {
      "n": "绯红信号",
      "k": "紧急播报",
      "b": "绯红",
      "sub": "信号中断 · 请重试"
    },
    "midnight-feature": {
      "n": "午夜场",
      "s": "午夜",
      "b": "午夜场",
      "sub": "两点整 · 只映一场"
    },
    "acid-statement": {
      "n": "酸性宣言",
      "b": "大声\n说出来",
      "sub": "一份不加修饰的宣言"
    },
    "quiet-authority": {
      "n": "静默权威",
      "b": "静默\n自有分量",
      "cl": "无需喧哗的权威"
    },
    "mint-neon": {
      "n": "薄荷霓虹",
      "s": "薄荷",
      "b": "清凉霓虹",
      "sub": "夏夜 · 一杯冰饮"
    }
  },
  body: "在从不入睡的街道上拍摄。每个镜头都用霓虹调过色，带着胶片颗粒与变形宽银幕光晕：一段属于夜晚的序列。",
  credits: ["林 安然","周 予恒","苏 未晚"],
} as const;
