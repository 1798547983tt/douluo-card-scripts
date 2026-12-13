// 斗罗远程正文 floor.js 3.5.1
// 斗罗楼层：由 源码/build.py 生成，勿手改。正文外观取自 样稿/正文样稿.html，接线见 源码/楼层/。
const PROSE_CSS = "/* ═══════════════ 斗罗正文画卷：象牙暖白 / 极简白 / 光学棱镜（与状态栏彻底解耦；前缀 dlp-） ═══════════════ */\n[data-dlp-theme]:not(html){\n  container-type:inline-size;container-name:dlp;\n  position:relative;isolation:isolate;overflow:visible;\n  box-sizing:border-box;margin:.35em 0 .6em;\n  padding:28px 26px 26px;\n  border-radius:6px;\n  font-size:var(--dlp-fs,15px);\n  --dlp-av:64px;\n  line-height:1.86;\n  text-align:left;\n  letter-spacing:.01em;\n  font-variant-numeric:tabular-nums;\n  --dlp-serif:\"Noto Serif SC\",\"Source Han Serif SC\",\"Source Han Serif CN\",\"Songti SC\",\"STSong\",\"SimSun\",serif;\n  --dlp-sans:\"Noto Sans SC\",\"PingFang SC\",\"Hiragino Sans GB\",\"Microsoft YaHei\",system-ui,sans-serif;\n  --dlp-kai:\"LXGW WenKai\",\"Kaiti SC\",\"STKaiti\",\"KaiTi\",\"BiauKai\",var(--dlp-serif);\n  --dlp-mono:\"JetBrains Mono\",\"Cascadia Mono\",\"SFMono-Regular\",Consolas,monospace;\n  --dlp-title:var(--dlp-serif);\n  --dlp-num:var(--dlp-serif);\n  --dlp-body-font:var(--dlp-serif);\n  --dlp-ease:cubic-bezier(.22,1,.36,1);\n  --dlp-grain:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\");\n  color:var(--dlp-ink);\n  background:var(--dlp-sheet);\n  border:1px solid var(--dlp-sheet-edge);\n  box-shadow:var(--dlp-sheet-shadow);\n  font-family:var(--dlp-body-font);\n}\n/* 流式零频闪预着色：酒馆每次重写 .mes_text 刚插入裸 [data-dl-content] 尚未经 JS 水合（或外部扩展提前同步读布局 / .TH-streaming 克隆）的第 0 毫秒起，\n   即按 html[data-dlp-root] 锁定与水合态完全一致的纸面底色与边框，并禁用常态背景色 transition，彻底根除透明黑底→象牙白 0.28s 呼吸频闪 */\nhtml:not([data-dlp-bg=\"native\"])[data-dlp-root=\"ivory\"] :is(.mes_text,.TH-streaming) [data-dl-content]:not([data-dlp-theme]){\n  box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:6px;\n  background:#F4EFE4;color:#201B16;border:1px solid rgba(184,151,98,.38);box-shadow:0 8px 26px rgba(46,36,22,.08);\n}\nhtml:not([data-dlp-bg=\"native\"])[data-dlp-root=\"minimal\"] :is(.mes_text,.TH-streaming) [data-dl-content]:not([data-dlp-theme]){\n  box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:3px;\n  background:#F7F5EF;color:#141414;border:1px solid rgba(20,20,20,.16);border-top:3px solid #161616;box-shadow:0 6px 22px rgba(20,20,20,.06);\n}\nhtml:not([data-dlp-bg=\"native\"]):not([data-dlp-host=\"dark\"])[data-dlp-root=\"prism\"] :is(.mes_text,.TH-streaming) [data-dl-content]:not([data-dlp-theme]){\n  box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:6px;\n  background:#0B0E14;color:#ECEEF4;border:1px solid rgba(255,255,255,.12);box-shadow:0 14px 40px rgba(0,0,0,.55);\n}\n[data-dlp-theme][data-dlp-font=\"sans\"]{--dlp-body-font:var(--dlp-sans)}\n[data-dlp-theme][data-dlp-font=\"kai\"]{--dlp-body-font:var(--dlp-kai)}\n[data-dlp-theme] *,[data-dlp-theme] *::before,[data-dlp-theme] *::after{box-sizing:border-box}\n[data-dlp-theme][data-dlp-open=\"1\"]:not(html),\n[data-dlp-theme]:not(html):has(> .dlp-ctrl.open){z-index:40}\n/* 第三方生图/前端插件兼容（如 st-chatu8 智绘姬与内嵌 HTML iframe 前端）：保留按钮皮肤与 iframe 透明画布，防深色宿主 color-scheme 冲突强刷大白底 */\n[data-dlp-theme] .TH-render,[data-dlp-theme] iframe{color-scheme:light;background:transparent}\n[data-dlp-theme] .dlp-flow :is(.image-tag-button,.st-chatu8-image-button){\n  font-family:var(--dlp-sans);vertical-align:middle;margin:3px 6px 3px 0;pointer-events:auto;\n}\n[data-dlp-theme] .dlp-flow :is(.st-chatu8-image-span,.st-chatu8-image-container,.st-chatu8-collapse-wrapper){\n  max-width:100%;\n}\n[data-dlp-theme] .dlp-flow .st-chatu8-image-container img,\n[data-dlp-theme] .dlp-flow .st-chatu8-image-container video{\n  max-width:100%;height:auto;\n}\n[data-dlp-theme] .dlp-flow{position:relative;z-index:2}\n[data-dlp-theme] .dlp-flow > p{margin:.72em 0;color:var(--dlp-ink);line-height:1.88;overflow-wrap:anywhere}\n[data-dlp-theme] .dlp-flow > p:first-child{margin-top:0}\n[data-dlp-theme] .dlp-flow > p:last-child{margin-bottom:0}\n[data-dlp-theme] .dlp-flow > p.dlp-lead::first-letter{\n  font-family:var(--dlp-serif);font-size:1.68em;font-weight:700;line-height:1;\n  color:var(--dlp-lead-ink,var(--dlp-ink));padding-right:.12em;\n}\n[data-dlp-theme] .dlp{position:relative;margin:.95em 0;font-family:var(--dlp-body-font);font-style:normal;text-align:left;line-height:1.68;font-variant-numeric:tabular-nums}\n[data-dlp-theme] .dlp p{margin:0}\n[data-dlp-theme] .dlp strong,[data-dlp-theme] .dlp small,[data-dlp-theme] .dlp b,[data-dlp-theme] .dlp i{font-style:normal;text-decoration:none}\n[data-dlp-theme] .dlp:first-child{margin-top:0}\n.dlp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n\n/* ══ 主题 1：象牙暖白（ivory · 默认，严格对照 象牙暖白.jpeg） ══ */\n[data-dlp-theme=\"ivory\"]{\n  color-scheme:light;\n  --dlp-sheet:#F4EFE4;\n  --dlp-sheet-edge:rgba(184,151,98,.38);\n  --dlp-sheet-shadow:0 8px 26px rgba(46,36,22,.08);\n  --dlp-bg:#F9F5EB;\n  --dlp-bg2:#EFE8D8;\n  --dlp-ink:#201B16;\n  --dlp-ink2:#5E5548;\n  --dlp-ink3:#8B806E;\n  --dlp-on:#201B16;\n  --dlp-on2:#62584A;\n  --dlp-on-line:rgba(184,151,98,.36);\n  --dlp-line:rgba(184,151,98,.34);\n  --dlp-line2:#B89558;\n  --dlp-acc:#C66E4B;\n  --dlp-acc-ink:#FCF9F2;\n  --dlp-gold:#B89352;\n  --dlp-ring-edge:rgba(160,126,72,.58);\n  --dlp-speech-bar:rgba(184,151,98,.75);\n  --dlp-speech-ul:rgba(198,110,75,.72);\n  --dlp-card-bg:rgba(252,248,239,.72);\n  --dlp-card-edge:rgba(184,151,98,.34);\n  --dlp-lead-ink:#1A1510;\n  --dlp-ctrl-bg:rgba(249,245,235,.92);\n  --dlp-ctrl-pop:#FCF9F2;\n}\n[data-dlp-theme=\"ivory\"]::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background:radial-gradient(62% 38% at 100% 0%,rgba(220,194,142,.22),transparent 62%),\n             radial-gradient(56% 36% at 0% 100%,rgba(216,188,136,.20),transparent 60%);\n}\n[data-dlp-theme=\"ivory\"]::after{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background-image:var(--dlp-grain);opacity:.035;\n}\n\n/* ══ 主题 2：极简白（minimal，严格对照 极简白.jpeg） ══ */\n[data-dlp-theme=\"minimal\"]{\n  color-scheme:light;\n  --dlp-sheet:#F7F5EF;\n  --dlp-sheet-edge:rgba(20,20,20,.16);\n  --dlp-sheet-shadow:0 6px 22px rgba(20,20,20,.06);\n  --dlp-bg:#FCFBF7;\n  --dlp-bg2:#EFECE4;\n  --dlp-ink:#141414;\n  --dlp-ink2:#4E4E4E;\n  --dlp-ink3:#7A7872;\n  --dlp-on:#141414;\n  --dlp-on2:#555555;\n  --dlp-on-line:rgba(20,20,20,.22);\n  --dlp-line:rgba(20,20,20,.18);\n  --dlp-line2:#181818;\n  --dlp-acc:#C02E2E;\n  --dlp-acc-ink:#FFFFFF;\n  --dlp-gold:#9F7B24;\n  --dlp-ring-edge:rgba(20,20,20,.45);\n  --dlp-speech-bar:#181818;\n  --dlp-speech-ul:#C02E2E;\n  --dlp-card-bg:rgba(255,254,250,.76);\n  --dlp-card-edge:rgba(20,20,20,.22);\n  --dlp-lead-ink:#0D0D0D;\n  --dlp-ctrl-bg:rgba(252,251,247,.94);\n  --dlp-ctrl-pop:#FFFFFF;\n  border-top:3px solid #161616;\n  border-radius:3px;\n}\n[data-dlp-theme=\"minimal\"]::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background-image:linear-gradient(90deg,rgba(20,20,20,.048) 1px,transparent 1px);\n  background-size:20% 100%;background-position:10% 0;\n}\n[data-dlp-theme=\"minimal\"]::after{\n  content:\"\";position:absolute;left:16px;right:16px;top:3px;height:1px;pointer-events:none;z-index:1;\n  background:rgba(20,20,20,.72);\n}\n\n/* ══ 主题 3：光学棱镜 / 黑夜模式（prism；深色宿主下透明融入原生酒馆背景，浅色宿主保留暗曜石底保可读） ══ */\n[data-dlp-theme=\"prism\"]{\n  --dlp-sheet:#0B0E14;\n  --dlp-sheet-edge:rgba(255,255,255,.12);\n  --dlp-sheet-shadow:0 14px 40px rgba(0,0,0,.55);\n  --dlp-bg:#111622;\n  --dlp-bg2:#181F2F;\n  --dlp-ink:#ECEEF4;\n  --dlp-ink2:#A2ABC0;\n  --dlp-ink3:#727C92;\n  --dlp-on:#ECEEF4;\n  --dlp-on2:#A2ABC0;\n  --dlp-on-line:rgba(255,255,255,.18);\n  --dlp-line:rgba(255,255,255,.13);\n  --dlp-line2:rgba(255,255,255,.32);\n  --dlp-acc:#78C6FF;\n  --dlp-acc-ink:#08101A;\n  --dlp-gold:#E7C36A;\n  --dlp-ring-edge:rgba(255,255,255,.35);\n  --dlp-speech-bar:rgba(255,255,255,.38);\n  --dlp-speech-ul:linear-gradient(90deg,#DF6982,#8B78E8,#5CC8FF);\n  --dlp-card-bg:color-mix(in srgb,var(--SmartThemeBlurTintColor,#121826) 58%,rgba(255,255,255,.05));\n  --dlp-card-edge:rgba(255,255,255,.14);\n  --dlp-lead-ink:#F7F9FD;\n  --dlp-ctrl-bg:rgba(20,26,38,.88);\n  --dlp-ctrl-pop:#141A26;\n  --dlp-spec:linear-gradient(90deg,rgba(255,255,255,.06) 0%,#5EC8FF 18%,#A682FF 38%,#F278A8 56%,#F2C66D 76%,#5FE4C4 92%,rgba(255,255,255,.06) 100%);\n}\n[data-dlp-theme=\"prism\"]::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background:radial-gradient(60% 42% at 95% 4%,rgba(116,184,255,.13),transparent 62%),\n             radial-gradient(48% 36% at 5% 96%,rgba(176,120,255,.10),transparent 64%),\n             linear-gradient(180deg,rgba(255,255,255,.025) 0%,transparent 28%);\n}\n[data-dlp-theme=\"prism\"]::after{\n  content:\"\";position:absolute;left:18px;right:18px;top:0;height:1.5px;pointer-events:none;z-index:3;\n  background:var(--dlp-spec);opacity:.92;\n}\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"]:not(html){\n  background:transparent;\n  border:0;\n  border-radius:0;\n  box-shadow:none;\n  padding:26px 2px 6px;\n  margin:.2em 0 .45em;\n  --dlp-sheet:transparent;\n  --dlp-bg:rgba(255,255,255,.06);\n  --dlp-bg2:rgba(255,255,255,.09);\n  --dlp-ink:var(--SmartThemeBodyColor,#ECEEF4);\n  --dlp-ink2:color-mix(in srgb,var(--SmartThemeBodyColor,#ECEEF4) 74%,transparent);\n  --dlp-ink3:color-mix(in srgb,var(--SmartThemeBodyColor,#ECEEF4) 52%,transparent);\n  --dlp-on:var(--SmartThemeBodyColor,#ECEEF4);\n  --dlp-on2:color-mix(in srgb,var(--SmartThemeBodyColor,#ECEEF4) 72%,transparent);\n  --dlp-lead-ink:var(--SmartThemeBodyColor,#F7F9FD);\n}\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"]::before,\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"]::after,\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"] > .dlp-orn{\n  display:none;\n}\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"] > .dlp-ctrl{top:0;right:0}\n\n/* ══ 原生背景模式（关闭正文外层纸面/棱镜背景，切回酒馆原生背景；头像、气泡与全部卡片排版保持不变） ══ */\n[data-dlp-theme][data-dlp-bg=\"native\"]:not(html){\n  background:transparent !important;\n  border:0 !important;\n  border-top:0 !important;\n  border-radius:0 !important;\n  box-shadow:none !important;\n  padding:26px 0 4px !important;\n  margin:.2em 0 .45em;\n}\n[data-dlp-theme][data-dlp-bg=\"native\"]::before,\n[data-dlp-theme][data-dlp-bg=\"native\"]::after,\n[data-dlp-theme][data-dlp-bg=\"native\"] > .dlp-orn{\n  display:none !important;\n}\n[data-dlp-theme][data-dlp-bg=\"native\"] > .dlp-ctrl{top:0;right:0}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"]{\n  --dlp-sheet:transparent;\n  --dlp-bg:rgba(255,255,255,.06);\n  --dlp-bg2:rgba(255,255,255,.09);\n  --dlp-ink:var(--SmartThemeBodyColor,#E6E9F0);\n  --dlp-ink2:color-mix(in srgb,var(--SmartThemeBodyColor,#E6E9F0) 74%,transparent);\n  --dlp-ink3:color-mix(in srgb,var(--SmartThemeBodyColor,#E6E9F0) 54%,transparent);\n  --dlp-on:var(--SmartThemeBodyColor,#E6E9F0);\n  --dlp-on2:color-mix(in srgb,var(--SmartThemeBodyColor,#E6E9F0) 72%,transparent);\n  --dlp-on-line:rgba(255,255,255,.20);\n  --dlp-line:rgba(255,255,255,.18);\n  --dlp-line2:rgba(255,255,255,.34);\n  --dlp-ring-edge:rgba(255,255,255,.36);\n  --dlp-speech-bar:rgba(255,255,255,.36);\n  --dlp-card-bg:color-mix(in srgb,var(--SmartThemeBlurTintColor,#141822) 56%,rgba(255,255,255,.05));\n  --dlp-card-edge:rgba(255,255,255,.16);\n  --dlp-lead-ink:var(--SmartThemeBodyColor,#F4F6FA);\n  --dlp-ctrl-bg:rgba(22,26,36,.82);\n  --dlp-ctrl-pop:#171B24;\n}\n[data-dlp-theme=\"prism\"] .dlp-ctrl-pop,\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-ctrl-pop{color-scheme:dark}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"light\"]{\n  color-scheme:light;\n  --dlp-sheet:transparent;\n  --dlp-bg:rgba(0,0,0,.04);\n  --dlp-bg2:rgba(0,0,0,.07);\n  --dlp-ink:var(--SmartThemeBodyColor,#1E1B18);\n  --dlp-ink2:color-mix(in srgb,var(--SmartThemeBodyColor,#1E1B18) 72%,transparent);\n  --dlp-ink3:color-mix(in srgb,var(--SmartThemeBodyColor,#1E1B18) 54%,transparent);\n  --dlp-on:var(--SmartThemeBodyColor,#1E1B18);\n  --dlp-on2:color-mix(in srgb,var(--SmartThemeBodyColor,#1E1B18) 70%,transparent);\n  --dlp-on-line:rgba(24,22,20,.20);\n  --dlp-line:rgba(24,22,20,.18);\n  --dlp-line2:rgba(24,22,20,.36);\n  --dlp-ring-edge:rgba(24,22,20,.36);\n  --dlp-speech-bar:rgba(24,22,20,.36);\n  --dlp-card-bg:rgba(255,255,255,.52);\n  --dlp-card-edge:rgba(24,22,20,.16);\n  --dlp-lead-ink:var(--SmartThemeBodyColor,#12100E);\n  --dlp-ctrl-bg:rgba(252,250,246,.88);\n  --dlp-ctrl-pop:#FCFBF8;\n}\n[data-dlp-theme][data-dlp-bg=\"native\"] .dlp-cp-seg button[aria-pressed=\"true\"],\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"] .dlp-cp-seg button[aria-pressed=\"true\"]{\n  background:var(--dlp-ink);color:var(--dlp-ctrl-pop);border-color:var(--dlp-ink);\n}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-name{--nc:var(--d)}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"light\"] .dlp-name{--nc:var(--l)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-st-mark,\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-st-mark{\n  background:rgba(255,255,255,.06);border:1.5px solid var(--dlp-line2);color:var(--dlp-ink);\n  box-shadow:inset 0 0 0 3px rgba(0,0,0,.35),inset 0 0 0 4px var(--dlp-line);\n}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-st-div{border-top-color:var(--dlp-line2);border-bottom-color:var(--dlp-line)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-face{\n  background:rgba(255,255,255,.06);border-color:var(--dlp-rim,var(--dlp-line2));\n  box-shadow:0 0 0 1px var(--dlp-line2),inset 0 0 0 1px var(--dlp-line);\n}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-face-ring{border-color:var(--dlp-rim,var(--dlp-line2));opacity:.65}\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-face{\n  background:rgba(255,255,255,.06);\n  box-shadow:0 0 0 1px rgba(212,175,98,.48),inset 0 0 0 1px rgba(212,175,98,.32);\n}\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-skill{background:var(--dlp-card-bg)}\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sk-box{\n  background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 3px rgba(0,0,0,.35),inset 0 0 0 4px rgba(212,175,98,.42);\n}\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sk-kind{background:rgba(255,255,255,.06);border-color:rgba(212,175,98,.45)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-skill{border-bottom-color:var(--dlp-line2);background:var(--dlp-card-bg)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sk-rule{border-top-color:var(--dlp-line2);border-bottom-color:var(--dlp-line)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sk-box{border-color:var(--dlp-line2);background:rgba(255,255,255,.06)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sc-rule{background:var(--dlp-line2)}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-line > b,\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-k,\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-chip.to,\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-warn{color:var(--q2)}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-k{border-color:color-mix(in srgb,var(--q2) 50%,transparent)}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-chip.to{border-color:var(--q2)}\n\n/* ── 画卷背景装饰层（象牙暖白古铜星轨+小朱印 / 光学棱镜晶面三角） ── */\n.dlp-orn{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:1}\n.dlp-orn-ivory,.dlp-orn-prism{display:none;position:absolute;inset:0}\n[data-dlp-theme=\"ivory\"] .dlp-orn-ivory{display:block}\n[data-dlp-theme=\"prism\"] .dlp-orn-prism{display:block}\n.dlp-orn-tr{position:absolute;top:-14px;right:-14px;width:142px;height:142px;opacity:.52}\n.dlp-orn-bl{position:absolute;bottom:-18px;left:-18px;width:128px;height:128px;opacity:.46}\n.dlp-orn-seal{position:absolute;left:54px;bottom:10px;width:22px;height:22px;opacity:.68}\n.dlp-orn-p1{position:absolute;top:-8px;right:-8px;width:290px;height:210px;opacity:.75}\n.dlp-orn-p2{position:absolute;bottom:-10px;right:-10px;width:240px;height:190px;opacity:.62}\n.dlp-orn-p3{position:absolute;top:24%;left:-18px;width:110px;height:160px;opacity:.48}\n\n/* ── 右上角独立阅读控件（Aa 微标 + 浮层，捕获级事件委托兼容 .TH-streaming 克隆，不遮挡 02/08） ── */\n.dlp-ctrl{position:absolute;top:7px;right:10px;z-index:60;font-family:var(--dlp-sans);pointer-events:auto}\n.dlp-ctrl-btn{\n  display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;\n  border-radius:999px;border:1px solid var(--dlp-line);\n  background:var(--dlp-ctrl-bg);color:var(--dlp-ink2);\n  font:600 11px/1 var(--dlp-sans);letter-spacing:.04em;cursor:pointer;\n  opacity:.46;backdrop-filter:blur(6px);pointer-events:auto;touch-action:manipulation;\n  transition:opacity .2s ease,border-color .2s ease,color .2s ease,transform .18s var(--dlp-ease);\n}\n.dlp-ctrl-btn > *,.dlp-ctrl-pop button > *{pointer-events:none}\n[data-dlp-theme]:hover .dlp-ctrl-btn,.dlp-ctrl.open .dlp-ctrl-btn,.dlp-ctrl-btn:hover,.dlp-ctrl-btn:focus-visible{\n  opacity:1;border-color:var(--dlp-acc);color:var(--dlp-ink);outline:none;\n}\n.dlp-ctrl-btn:active{transform:scale(.96)}\n.dlp-ctrl-dot{width:6px;height:6px;border-radius:50%;background:var(--dlp-acc);flex:none}\n[data-dlp-theme=\"prism\"] .dlp-ctrl-dot{background:conic-gradient(#5EC8FF,#A682FF,#F278A8,#F2C66D,#5EC8FF)}\n.dlp-ctrl-pop{\n  position:absolute;top:calc(100% + 6px);right:0;z-index:65;width:248px;max-width:calc(100cqw - 16px);\n  padding:12px 13px;border-radius:10px;border:1px solid var(--dlp-line2);\n  background:var(--dlp-ctrl-pop);color:var(--dlp-ink);\n  box-shadow:0 14px 36px rgba(0,0,0,.24);pointer-events:auto;\n  display:none;flex-direction:column;gap:10px;\n}\n.dlp-ctrl.open .dlp-ctrl-pop{display:flex;animation:dlpPopIn .18s var(--dlp-ease) both}\n@keyframes dlpPopIn{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}\n.dlp-cp-row{display:flex;flex-direction:column;gap:5px}\n.dlp-cp-hd{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--dlp-ink2);letter-spacing:.04em}\n.dlp-cp-hd b{font-family:var(--dlp-mono);color:var(--dlp-ink);font-weight:600}\n.dlp-cp-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}\n.dlp-cp-seg.dlp-cp-seg--2{grid-template-columns:repeat(2,minmax(0,1fr))}\n.dlp-cp-seg button{\n  display:inline-flex;align-items:center;justify-content:center;gap:4px;\n  height:28px;padding:0 4px;border-radius:6px;border:1px solid var(--dlp-line);\n  background:transparent;color:var(--dlp-ink2);font:500 11px/1 var(--dlp-sans);\n  cursor:pointer;white-space:nowrap;transition:all .16s ease;\n}\n.dlp-cp-seg button:hover{border-color:var(--dlp-line2);color:var(--dlp-ink)}\n.dlp-cp-seg button[aria-pressed=\"true\"]{background:var(--dlp-ink);color:var(--dlp-sheet);border-color:var(--dlp-ink);font-weight:600}\n.dlp-cp-sw{width:8px;height:8px;border-radius:50%;border:1px solid rgba(128,128,128,.35);flex:none}\n.dlp-cp-size{display:flex;align-items:center;gap:6px}\n.dlp-cp-size button{\n  width:28px;height:26px;border-radius:6px;border:1px solid var(--dlp-line);\n  background:transparent;color:var(--dlp-ink);font:600 13px/1 var(--dlp-mono);cursor:pointer;flex:none;\n}\n.dlp-cp-size button:hover{border-color:var(--dlp-acc);color:var(--dlp-acc)}\n.dlp-cp-size input[type=\"range\"]{\n  flex:1;min-width:0;height:4px;accent-color:var(--dlp-acc);cursor:pointer;margin:0;\n}\n@media (hover:none){.dlp-ctrl-btn{opacity:.76}}\n\n/* ── 角色名字色板（8 档配角色 + 主角金，深浅画卷自动切换高可读色） ── */\n[data-dlp-tone=\"0\"]{--d:#6EC8E8;--l:#1C647E}\n[data-dlp-tone=\"1\"]{--d:#C4D268;--l:#5B6816}\n[data-dlp-tone=\"2\"]{--d:#E87F95;--l:#A93450}\n[data-dlp-tone=\"3\"]{--d:#74D196;--l:#276E44}\n[data-dlp-tone=\"4\"]{--d:#A694F2;--l:#5B43A0}\n[data-dlp-tone=\"5\"]{--d:#EB9E6B;--l:#9E4E20}\n[data-dlp-tone=\"6\"]{--d:#7EA8F4;--l:#2B509E}\n[data-dlp-tone=\"7\"]{--d:#A8B8C2;--l:#4A5D68}\n[data-dlp-tone=\"hero\"]{--d:#EBC668;--l:#8F641A}\n[data-dlp-theme=\"ivory\"] .dlp-name,[data-dlp-theme=\"minimal\"] .dlp-name{--nc:var(--l)}\n[data-dlp-theme=\"prism\"] .dlp-name{--nc:var(--d)}\n.dlp-name{color:inherit;font-weight:500;white-space:nowrap}\n.dlp-name b{font-weight:600;color:var(--nc,inherit)}\n/* 对白头部角色名：首标字大一号显色，其余字雅致收墨（完全对照三张设计稿） */\n[data-dlp-theme] .dlp-say > .dlp-col > .dlp-name{\n  display:inline-flex;align-items:baseline;gap:.05em;\n  font:500 1.02em/1.15 var(--dlp-title);letter-spacing:.08em;color:var(--dlp-ink2);\n}\n[data-dlp-theme] .dlp-say > .dlp-col > .dlp-name b{\n  font-size:1.58em;font-weight:700;line-height:1;color:var(--nc);\n}\n\n/* ════════ 1. 幕签 <story>（完全对照三张设计稿顶部编排） ════════ */\n.dlp-story{\n  display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;\n  gap:4px 16px;padding:4px 2px 14px;margin:0 0 18px !important;\n  position:relative;color:var(--dlp-ink);\n}\n.dlp-st-mark{\n  position:relative;display:grid;place-items:center;flex:none;\n  width:42px;height:42px;font:700 20px/1 var(--dlp-serif);color:var(--dlp-ink);\n}\n.dlp-st-main{display:flex;flex-direction:column;gap:3px;min-width:0}\n.dlp-st-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;font-size:.78em;color:var(--dlp-ink2);letter-spacing:.04em}\n.dlp-st-date{font-family:var(--dlp-sans)}\n.dlp-st-title{\n  display:block;font:700 clamp(20px,3.4cqw,29px)/1.2 var(--dlp-title);\n  letter-spacing:.06em;color:var(--dlp-ink);overflow-wrap:anywhere;\n}\n.dlp-st-no{\n  display:flex;align-items:flex-end;gap:8px;text-align:right;white-space:nowrap;padding-top:4px;\n}\n.dlp-st-no-lbl{display:flex;flex-direction:column;align-items:flex-end;gap:1px;line-height:1.25}\n.dlp-st-no-lbl b{font:700 .9em/1.2 var(--dlp-serif);color:var(--dlp-ink)}\n.dlp-st-no-lbl small{font:400 .72em/1.1 var(--dlp-sans);color:var(--dlp-ink3)}\n.dlp-st-no-dig{display:inline-flex;align-items:baseline;gap:2px;font-family:var(--dlp-serif);line-height:.88}\n.dlp-st-no-dig em{font-style:normal;font-size:2.35em;font-weight:400;letter-spacing:-.03em;color:var(--dlp-ink)}\n.dlp-st-no-dig span{font-size:.82em;color:var(--dlp-ink3)}\n.dlp-story[data-known=\"false\"] .dlp-st-no-dig{display:none}\n.dlp-story[data-known=\"false\"] .dlp-st-no-lbl small{display:none}\n\n/* 幕签三主题专属分割线与左印框 */\n.dlp-st-div{\n  position:absolute;left:0;right:0;bottom:0;height:1px;pointer-events:none;\n}\n[data-dlp-theme=\"ivory\"] .dlp-st-mark{\n  border:0;color:var(--dlp-ink2);\n  background-color:var(--dlp-bg);\n  background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 42 42'%3E%3Cpolygon points='7,1 35,1 41,7 41,35 35,41 7,41 1,35 1,7' fill='none' stroke='%23B89352' stroke-width='1.1'/%3E%3Cpolygon points='9.5,4.2 32.5,4.2 37.8,9.5 37.8,32.5 32.5,37.8 9.5,37.8 4.2,32.5 4.2,9.5' fill='none' stroke='%23B89352' stroke-opacity='.55' stroke-width='.75'/%3E%3C/svg%3E\");\n  background-position:center;background-size:100% 100%;background-repeat:no-repeat;\n  clip-path:polygon(16.5% 2%,83.5% 2%,98% 16.5%,98% 83.5%,83.5% 98%,16.5% 98%,2% 83.5%,2% 16.5%);\n}\n[data-dlp-theme=\"ivory\"] .dlp-st-div{\n  background:linear-gradient(90deg,rgba(184,147,82,.18),rgba(184,147,82,.68) 25%,rgba(184,147,82,.68) 75%,rgba(184,147,82,.18));\n}\n[data-dlp-theme=\"ivory\"] .dlp-st-div::after{\n  content:\"\";position:absolute;left:50%;top:50%;width:6px;height:6px;\n  background:var(--dlp-gold);transform:translate(-50%,-50%) rotate(45deg);\n}\n[data-dlp-theme=\"minimal\"] .dlp-st-mark{\n  border:1.5px solid #181818;background:var(--dlp-bg);color:#141414;\n  box-shadow:inset 0 0 0 3px var(--dlp-bg),inset 0 0 0 4px #181818;\n}\n[data-dlp-theme=\"minimal\"] .dlp-st-div{\n  height:5px;border-top:2px solid #161616;border-bottom:1px solid #161616;\n}\n[data-dlp-theme=\"prism\"] .dlp-st-mark{\n  border:1px solid rgba(164,210,255,.55);\n  background:linear-gradient(145deg,rgba(44,58,84,.8),rgba(14,19,30,.92));\n  color:#F2F6FC;\n  box-shadow:inset 0 0 0 2px rgba(12,16,26,.85),inset 0 0 0 3px rgba(255,255,255,.22),0 0 16px -4px rgba(112,190,255,.45);\n}\n[data-dlp-theme=\"prism\"] .dlp-st-div{\n  height:1.5px;background:var(--dlp-spec);box-shadow:0 0 12px rgba(114,194,255,.32);\n}\n\n/* ════════ 2. 对白 {名}「…」：方正最高魂环色头像 + 无框编辑风排版（主角默认居左，Aa 可切居右与三档引号） ════════ */\n.dlp-say{\n  display:flex;align-items:flex-start;gap:clamp(10px,calc(var(--dlp-av,64px) * .22),18px);margin:1.05em 0 !important;\n  --dlp-face:var(--dlp-av,64px);\n}\n[data-dlp-theme][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"]{flex-direction:row-reverse}\n[data-dlp-theme] .dlp-say[data-cont]{margin-top:-.32em !important}\n.dlp-face,.dlp-gap{flex:none;width:var(--dlp-face)}\n.dlp-face{\n  position:relative;display:grid;place-items:center;\n  width:var(--dlp-face);height:var(--dlp-face);\n  background:var(--dlp-bg2);\n  border:2px solid var(--dlp-rim,var(--dlp-line2));\n  overflow:visible;\n  transition:transform .24s var(--dlp-ease),box-shadow .24s ease;\n}\n.dlp-face-in{\n  position:relative;width:100%;height:100%;display:grid;place-items:center;overflow:hidden;\n}\n.dlp-face img{display:block;width:100%;height:100%;object-fit:cover}\n.dlp-face b{\n  position:relative;z-index:2;\n  font:700 calc(var(--dlp-face) * .46)/1 var(--dlp-serif);\n  color:var(--dlp-ink);\n}\n.dlp-face-ring{\n  position:absolute;inset:5px;border-radius:50%;\n  border:1.5px solid var(--dlp-rim,var(--dlp-line2));opacity:.48;pointer-events:none;\n}\n.dlp-face-ticks{position:absolute;inset:3px;pointer-events:none;z-index:3}\n.dlp-face-ticks i{position:absolute;width:7px;height:7px;border-color:var(--dlp-rim,var(--dlp-acc));border-style:solid;border-width:0}\n.dlp-face-ticks i:nth-child(1){top:0;left:0;border-top-width:1.4px;border-left-width:1.4px}\n.dlp-face-ticks i:nth-child(2){top:0;right:0;border-top-width:1.4px;border-right-width:1.4px}\n.dlp-face-ticks i:nth-child(3){bottom:0;left:0;border-bottom-width:1.4px;border-left-width:1.4px}\n.dlp-face-ticks i:nth-child(4){bottom:0;right:0;border-bottom-width:1.4px;border-right-width:1.4px}\n/* 方正头像三主题细化（外框随角色最高年限魂环着色） */\n[data-dlp-theme=\"ivory\"] .dlp-face{\n  padding:3px;background:var(--dlp-bg);border-radius:2px;\n  box-shadow:0 0 0 1px rgba(184,147,82,.42),inset 0 0 0 1px rgba(184,147,82,.35);\n}\n[data-dlp-theme=\"ivory\"] .dlp-face-ticks{inset:5px;opacity:.65}\n[data-dlp-theme=\"minimal\"] .dlp-face{\n  padding:3px;background:var(--dlp-bg);border-radius:0;\n  border-color:var(--dlp-rim,#181818);\n  box-shadow:0 0 0 1px #181818,inset 0 0 0 1px #181818;\n}\n[data-dlp-theme=\"minimal\"] .dlp-face-ring{border-color:#181818;opacity:.75;inset:6px}\n[data-dlp-theme=\"prism\"] .dlp-face{\n  padding:3px;border-radius:3px;background:linear-gradient(145deg,#1A2234,#0C101A);\n  box-shadow:0 0 0 1px rgba(255,255,255,.16),0 0 18px -4px var(--dlp-rim,rgba(120,198,255,.45));\n}\n[data-dlp-theme=\"prism\"] .dlp-face b{color:#F2F6FC;text-shadow:0 0 10px var(--dlp-rim,rgba(120,198,255,.4))}\n[data-dlp-theme=\"prism\"] .dlp-face-ring{opacity:.68;box-shadow:0 0 10px -2px var(--dlp-rim,rgba(120,198,255,.35))}\n.dlp-say:hover .dlp-face{transform:translateY(-1px)}\n[data-dlp-theme=\"prism\"] .dlp-say:hover .dlp-face{box-shadow:0 0 0 1px rgba(255,255,255,.28),0 0 24px -2px var(--dlp-rim,rgba(120,198,255,.72))}\n\n.dlp-col{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0;max-width:min(38em,calc(100% - var(--dlp-face) - 16px))}\n[data-dlp-theme][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-col{align-items:flex-end}\n[data-dlp-theme] .dlp-bubble{\n  position:relative;padding:2px 0 8px 12px;\n  background:transparent;color:var(--dlp-ink);\n  font-size:1em;line-height:1.72;white-space:pre-wrap;overflow-wrap:anywhere;\n}\n[data-dlp-theme][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble{\n  padding:2px 12px 8px 0;text-align:right;\n}\n.dlp-say-bar{\n  position:absolute;left:0;top:4px;bottom:10px;width:1.5px;\n  background:var(--dlp-speech-bar);pointer-events:none;\n}\n[data-dlp-theme][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-say-bar{\n  left:auto;right:0;\n}\n/* 对白引号三档：single（默认单引号，居左在句尾 ”、居右在句首 “） / double（成对双引号 “…”） / off（关闭引号）；经典封闭气泡模式下自动抑制外挂大引号 */\n[data-dlp-theme]:not([data-dlp-say=\"classic\"]):not([data-dlp-quote=\"off\"]):not([data-dlp-quote=\"double\"]) .dlp-say[data-side=\"them\"] .dlp-bubble::after,\n[data-dlp-theme]:not([data-dlp-say=\"classic\"]):not([data-dlp-quote=\"off\"]):not([data-dlp-quote=\"double\"]):not([data-dlp-hero=\"right\"]) .dlp-say[data-side=\"me\"] .dlp-bubble::after,\n[data-dlp-theme]:not([data-dlp-say=\"classic\"])[data-dlp-quote=\"double\"] .dlp-say .dlp-bubble::after{\n  content:\"\\2060”\";display:inline;margin-left:.22em;white-space:nowrap;\n  font:700 1.2em/.8 var(--dlp-serif);color:var(--dlp-ink2);vertical-align:.08em;\n}\n[data-dlp-theme]:not([data-dlp-say=\"classic\"]):not([data-dlp-quote=\"off\"]):not([data-dlp-quote=\"double\"])[data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before,\n[data-dlp-theme]:not([data-dlp-say=\"classic\"])[data-dlp-quote=\"double\"] .dlp-say .dlp-bubble::before{\n  content:\"“\\2060\";display:inline;margin-right:.22em;white-space:nowrap;\n  font:700 1.2em/.8 var(--dlp-serif);color:var(--dlp-ink2);vertical-align:.08em;\n}\n.dlp-say-ul{\n  position:absolute;left:0;right:0;bottom:0;height:1.5px;pointer-events:none;\n  background:var(--dlp-speech-ul);\n}\n[data-dlp-theme=\"minimal\"] .dlp-say-ul{height:2px}\n[data-dlp-theme=\"prism\"] .dlp-say[data-side=\"me\"] .dlp-say-ul{\n  background:linear-gradient(90deg,#5CC8FF,#A682FF,#E7B866);\n}\n.dlp-caret{\n  display:inline-block;width:.42em;height:1em;margin-left:.18em;vertical-align:-.12em;\n  background:var(--dlp-acc);opacity:.72;animation:dlpBlink 1s steps(2,jump-none) infinite;\n}\n@keyframes dlpBlink{50%{opacity:.12}}\n\n/* ── 2b. 经典气泡模式（data-dlp-say=\"classic\"：统一圆头像 + 随 html[data-dl-theme] 九套状态栏联动封闭气泡，严格隔离画卷与气泡明暗极性） ── */\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#F2EDE1;--dlp-bub-bg2:#EBE4D3;--dlp-bub-ink:#1E1C19;\n  --dlp-bub-line:#C9BFA8;--dlp-bub-line2:#2B2924;--dlp-bub-acc:#1F4E79;\n  --dlp-bub-ring-edge:rgba(30,28,25,.42);--dlp-bub-tone:var(--l);--dlp-bub-nc:var(--l);\n}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say :is(.dlp-face-ticks,.dlp-say-bar,.dlp-say-ul){display:none !important}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  padding:0;border-radius:50%;overflow:hidden;\n  background:var(--dlp-bub-bg2);\n  border:3px solid var(--dlp-rim,var(--dlp-bub-line2));\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge);\n}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face-in,\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face img{border-radius:50%;clip-path:none}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face b{color:var(--dlp-bub-tone);text-shadow:none}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face-ring{inset:4px;border-color:var(--dlp-rim,var(--dlp-bub-line2));opacity:.52;box-shadow:none}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  z-index:0;padding:.58em .96em;text-align:left;\n  background:var(--dlp-bub-bg);color:var(--dlp-bub-ink);\n  line-height:1.75;border-radius:2px;\n}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble :is(.dlp-name,.dlp-n){--nc:var(--dlp-bub-nc);color:var(--dlp-bub-ink)}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble :is(a,.dlp-item){color:var(--dlp-bub-acc)}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble code{color:var(--dlp-bub-ink);background:color-mix(in srgb,var(--dlp-bub-ink) 10%,transparent)}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble .dlp-caret{background:var(--dlp-bub-acc)}\n\n/* ① 魂师手札（shouzha，浅色，亦作斗1/2/神界/英雄未启用状态栏时的默认回退） */\nhtml[data-dl-theme=\"shouzha\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble,\nhtml:not([data-dl-theme=\"zhongduan\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"]:not([data-dlp-fb=\"zhongduan\"]) .dlp-say .dlp-bubble{\n  border:1px solid var(--dlp-bub-line2);border-radius:0;\n  box-shadow:inset 0 0 0 3px var(--dlp-bub-bg),inset 0 0 0 4px var(--dlp-bub-line);\n  padding:.64em 1.02em;\n}\nhtml[data-dl-theme=\"shouzha\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before,\nhtml:not([data-dl-theme=\"zhongduan\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"]:not([data-dlp-fb=\"zhongduan\"]) .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;top:-1px;left:-1px;width:9px;height:9px;background:var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"shouzha\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before,\nhtml:not([data-dl-theme=\"zhongduan\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"]:not([data-dlp-fb=\"zhongduan\"])[data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{\n  left:auto;right:-1px;\n}\n\n/* ② 联邦终端（zhongduan，深色，亦作斗3/4未启用状态栏时的默认回退） */\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"] .dlp-say{\n  --dlp-bub-bg:#14181B;--dlp-bub-bg2:#1A2025;--dlp-bub-ink:#D5DDE2;\n  --dlp-bub-line:#2F3C46;--dlp-bub-line2:#4B5C68;--dlp-bub-acc:#55C7DC;\n  --dlp-bub-ring-edge:#8FA3B0;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n  --dlp-bub-cut:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px));\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:var(--dlp-bub-line2);clip-path:var(--dlp-bub-cut);padding:.58em .96em .58em 1.12em;\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-bub-cut);\n  background:var(--dlp-bub-bg) linear-gradient(rgba(85,199,220,.05) 1px,transparent 1px) 0 0/100% 4px;pointer-events:none;\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble{\n  padding-left:.96em;padding-right:1.12em;\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{\n  left:auto;right:0;\n}\n\n/* ③ 星斗森林（senlin，深色） */\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#0F1A15;--dlp-bub-bg2:#15231C;--dlp-bub-ink:#E6E0CF;\n  --dlp-bub-line:#2B3D31;--dlp-bub-line2:#4E6A4B;--dlp-bub-acc:#6FE3C4;\n  --dlp-bub-ring-edge:#9DB3A0;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n}\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge),0 0 14px -3px var(--dlp-rim,transparent);\n}\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  background:var(--dlp-bub-bg2);border:1px solid var(--dlp-bub-line);border-radius:2px;\n  box-shadow:0 8px 20px -14px var(--dlp-bub-tone);\n}\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;top:-3px;left:12px;width:5px;height:5px;border-radius:50%;\n  background:var(--dlp-bub-tone);box-shadow:0 0 8px 1px var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{\n  left:auto;right:12px;\n}\n\n/* ④ 海神（hai，深色） */\nhtml[data-dl-theme=\"hai\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#082D38;--dlp-bub-bg2:#0B3C48;--dlp-bub-ink:#E4F4F1;\n  --dlp-bub-line:rgba(88,222,211,.26);--dlp-bub-line2:#1F6A73;--dlp-bub-acc:#58DED3;\n  --dlp-bub-ring-edge:#9FD9D2;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n}\nhtml[data-dl-theme=\"hai\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge),0 0 16px -4px var(--dlp-rim,var(--dlp-bub-acc));\n}\nhtml[data-dl-theme=\"hai\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  background:radial-gradient(80% 120% at 0 0,rgba(88,222,211,.12),transparent 60%),linear-gradient(180deg,#0c4250,#082e3a);\n  border:1px solid var(--dlp-bub-line);box-shadow:inset 3px 0 0 var(--dlp-bub-tone);\n}\nhtml[data-dl-theme=\"hai\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble{\n  box-shadow:inset -3px 0 0 var(--dlp-bub-tone);\n}\n\n/* ⑤ 星穹（xing，深色） */\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#080A14;--dlp-bub-bg2:#0E1222;--dlp-bub-ink:#EEF1FB;\n  --dlp-bub-line:rgba(164,234,255,.2);--dlp-bub-line2:#2C3A5A;--dlp-bub-acc:#A4EAFF;\n  --dlp-bub-ring-edge:#A2B6D2;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n}\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  border-width:1.5px;\n  box-shadow:0 0 0 2.5px var(--dlp-bub-bg),0 0 0 3.8px var(--dlp-rim,var(--dlp-bub-line2)),0 0 16px -4px var(--dlp-rim,var(--dlp-bub-acc));\n}\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:linear-gradient(180deg,#0e1222,#080a14);border:1px solid var(--dlp-bub-line);\n}\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;left:0;top:0;width:10px;height:10px;\n  border-left:1px solid var(--dlp-bub-acc);border-top:1px solid var(--dlp-bub-acc);pointer-events:none;\n}\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;right:0;bottom:0;width:10px;height:10px;\n  border-right:1px solid var(--dlp-bub-tone);border-bottom:1px solid var(--dlp-bub-tone);pointer-events:none;\n}\n\n/* ⑥ 琉璃（liu，深色） */\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#17121F;--dlp-bub-bg2:#1F1929;--dlp-bub-ink:#F1EAD9;\n  --dlp-bub-line:rgba(214,190,130,.28);--dlp-bub-line2:#6B5A35;--dlp-bub-acc:#E3B04B;\n  --dlp-bub-ring-edge:#C8B98E;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n  --dlp-bub-arch:polygon(0 100%,0 34%,14% 14%,50% 0,86% 14%,100% 34%,100% 100%);\n}\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1.5px rgba(227,176,75,.58),0 4px 10px -4px rgba(0,0,0,.45);\n}\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:var(--dlp-bub-bg2);padding:.68em 1.02em;\n  box-shadow:inset 0 0 0 1px var(--dlp-bub-line2),inset 0 0 0 3px var(--dlp-bub-bg2),inset 0 0 0 4px rgba(227,176,75,.32);\n}\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;top:-5px;left:10px;width:12px;height:9px;\n  background:var(--dlp-bub-tone);clip-path:var(--dlp-bub-arch);pointer-events:none;\n}\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{\n  left:auto;right:10px;\n}\n\n/* ⑦ 冰晶（bing，浅色） */\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#F7FBFE;--dlp-bub-bg2:#E4F1F9;--dlp-bub-ink:#0F2C44;\n  --dlp-bub-line:rgba(26,92,134,.24);--dlp-bub-line2:rgba(26,92,134,.5);--dlp-bub-acc:#0F7EA8;\n  --dlp-bub-ring-edge:rgba(15,44,68,.45);--dlp-bub-tone:var(--l);--dlp-bub-nc:var(--l);\n  --dlp-bub-cut:polygon(0 8px,8px 0,calc(100% - 16px) 0,100% 16px,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%);\n  --dlp-bub-fill:linear-gradient(155deg,#ffffff 0 34%,#eef7fc 34% 61%,#f7fbfe 61% 78%,#e6f2f9 78%);\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  border-color:var(--dlp-rim,#7fc4e6);\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge),0 4px 12px -6px rgba(15,44,68,.45);\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:var(--dlp-bub-line2);clip-path:var(--dlp-bub-cut);padding:.6em 1.25em .6em 1.05em;\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-bub-cut);background:var(--dlp-bub-fill);pointer-events:none;\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;left:0;top:8px;bottom:0;width:3px;background:var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{\n  left:auto;right:0;top:16px;\n}\n\n/* ⑧ 雷霆（lei，深色；头像保持统一纯圆，不再切六角） */\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#0E0C20;--dlp-bub-bg2:#15122E;--dlp-bub-ink:#EEF4FF;\n  --dlp-bub-line:rgba(170,192,255,.22);--dlp-bub-line2:#3B3C78;--dlp-bub-acc:#F4FF58;\n  --dlp-bub-ring-edge:#AAB8E8;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n  --dlp-bub-cut:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%);\n  --dlp-bub-fill:linear-gradient(100deg,#15122e,#0e0c20 60%);\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge),0 0 14px -3px var(--dlp-rim,rgba(143,233,255,.45));\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:var(--dlp-bub-line2);clip-path:var(--dlp-bub-cut);padding:.56em 1.45em .56em 1.35em;\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-bub-cut);background:var(--dlp-bub-fill);pointer-events:none;\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;left:3px;top:0;bottom:0;width:9px;\n  background:var(--dlp-bub-tone);clip-path:polygon(66% 0,100% 0,34% 100%,0 100%);pointer-events:none;\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{\n  left:auto;right:3px;\n}\n\n/* ⑨ 六翼圣辉（sheng，浅色；头像保持统一纯圆，不再切六角） */\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#FFFDF4;--dlp-bub-bg2:#F6ECD0;--dlp-bub-ink:#2A2110;\n  --dlp-bub-line:rgba(150,112,34,.32);--dlp-bub-line2:#B8923A;--dlp-bub-acc:#9A6F12;\n  --dlp-bub-ring-edge:rgba(42,33,16,.45);--dlp-bub-tone:var(--l);--dlp-bub-nc:var(--l);\n  --dlp-bub-cut:polygon(0 0,100% 0,calc(100% - 12px) 100%,0 100%);\n  --dlp-bub-fill:linear-gradient(180deg,#fffdf4,#fbf4df);\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1.5px rgba(211,166,64,.55),0 3px 10px -4px rgba(84,58,12,.24);\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:linear-gradient(120deg,#e6c873,#b8923a 50%,#f1dc9a);\n  clip-path:var(--dlp-bub-cut);padding:.56em 1.55em .56em 1.08em;\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-bub-cut);background:var(--dlp-bub-fill);pointer-events:none;\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble{\n  clip-path:polygon(12px 0,100% 0,100% 100%,0 100%);padding:.56em 1.08em .56em 1.55em;\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{\n  clip-path:polygon(12px 0,100% 0,100% 100%,0 100%);\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{\n  left:auto;right:0;\n}\n\n/* ════════ 3. 技能 / 领域卡 <skill>（严格对照三张设计稿：方框大印 + 右侧 [类型] + 方形色标） ════════ */\n.dlp-skill{\n  position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;\n  gap:6px 18px;padding:18px 18px 16px;margin:1.25em 0 !important;\n  background:var(--dlp-card-bg);color:var(--dlp-ink);\n  border:1px solid var(--dlp-card-edge);border-top:0;\n  --dlp-rc:var(--dlp-line2);--dlp-rcv:var(--dlp-rc);\n  overflow:visible;\n}\n.dlp-skill[data-dark]{--dlp-rcv:var(--dlp-ring-edge)}\n/* 技能卡顶部分割线（三主题各自标志性顶线） */\n.dlp-sk-rule{position:absolute;left:0;right:0;top:0;height:1px;pointer-events:none;z-index:2}\n[data-dlp-theme=\"ivory\"] .dlp-skill{\n  border-left:0;border-right:0;border-radius:0;\n  border-top:1px solid rgba(184,147,82,.42);border-bottom:1px solid rgba(184,147,82,.38);\n  padding:20px 10px 18px;\n  background-color:var(--dlp-card-bg);\n}\n[data-dlp-theme=\"ivory\"] .dlp-sk-rule{\n  top:-1px;height:1px;\n  background:linear-gradient(90deg,rgba(184,147,82,.18),rgba(184,147,82,.72) 20%,rgba(184,147,82,.72) 80%,rgba(184,147,82,.18));\n}\n[data-dlp-theme=\"ivory\"] .dlp-sk-rule::after{\n  content:\"\";position:absolute;left:50%;top:50%;width:6px;height:6px;\n  background:var(--dlp-gold);transform:translate(-50%,-50%) rotate(45deg);\n}\n[data-dlp-theme=\"minimal\"] .dlp-skill{border-radius:0;border-left:0;border-right:0;border-bottom:1px solid #161616;padding:20px 8px 16px;background:transparent}\n[data-dlp-theme=\"minimal\"] .dlp-sk-rule{height:5px;border-top:2.5px solid #161616;border-bottom:1px solid #161616}\n[data-dlp-theme=\"prism\"] .dlp-skill{\n  border-radius:3px;border:1px solid rgba(255,255,255,.12);\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 10px 28px -14px rgba(0,0,0,.65);\n}\n[data-dlp-theme=\"prism\"] .dlp-sk-rule{height:1.5px;background:var(--dlp-spec)}\n\n/* 技能卡左侧方框单字大印（域 / 九 / 八 / 三 / 骨 / 真 / 融 / 创 / 兽） */\n.dlp-sk-em{\n  position:relative;flex:none;width:72px;height:72px;\n  display:grid;place-items:center;\n}\n.dlp-sk-box{\n  position:relative;width:100%;height:100%;display:grid;place-items:center;\n  border:1.5px solid var(--dlp-line2);background:var(--dlp-bg);\n}\n.dlp-sk-box svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}\n.dlp-sk-glyph{\n  position:relative;z-index:2;font:700 34px/1 var(--dlp-serif);color:var(--dlp-ink);\n  letter-spacing:0;\n}\n.dlp-sk-corners{position:absolute;inset:4px;pointer-events:none;z-index:3}\n.dlp-sk-corners i{position:absolute;width:8px;height:8px;border-style:solid;border-width:0;border-color:var(--dlp-rcv)}\n.dlp-sk-corners i:nth-child(1){top:0;left:0;border-top-width:1.6px;border-left-width:1.6px}\n.dlp-sk-corners i:nth-child(2){top:0;right:0;border-top-width:1.6px;border-right-width:1.6px}\n.dlp-sk-corners i:nth-child(3){bottom:0;left:0;border-bottom-width:1.6px;border-left-width:1.6px}\n.dlp-sk-corners i:nth-child(4){bottom:0;right:0;border-bottom-width:1.6px;border-right-width:1.6px}\n.dlp-sk-wreath{display:none}\n[data-dlp-theme=\"ivory\"] .dlp-sk-box{\n  border-color:rgba(184,147,82,.65);background:var(--dlp-bg);\n  box-shadow:inset 0 0 0 3px var(--dlp-sheet),inset 0 0 0 4px rgba(184,147,82,.42);\n}\n[data-dlp-theme=\"ivory\"] .dlp-sk-corners{display:none}\n[data-dlp-theme=\"ivory\"] .dlp-sk-wreath{display:block}\n[data-dlp-theme=\"minimal\"] .dlp-sk-box{\n  border:1.5px solid #181818;background:var(--dlp-bg);\n}\n[data-dlp-theme=\"prism\"] .dlp-sk-box{\n  border:1px solid color-mix(in srgb,var(--dlp-rcv) 55%,rgba(255,255,255,.22));\n  background:radial-gradient(circle at 50% 48%,color-mix(in srgb,var(--dlp-rcv) 22%,transparent),rgba(13,17,26,.94) 72%);\n  box-shadow:0 0 22px -6px color-mix(in srgb,var(--dlp-rcv) 55%,transparent),inset 0 0 12px color-mix(in srgb,var(--dlp-rcv) 18%,transparent);\n}\n[data-dlp-theme=\"prism\"] .dlp-sk-glyph{\n  color:color-mix(in srgb,var(--dlp-rcv) 52%,#F4F7FC);\n  text-shadow:0 0 14px color-mix(in srgb,var(--dlp-rcv) 55%,transparent);\n}\n[data-dlp-theme=\"prism\"] .dlp-skill[data-kind=\"domain\"] .dlp-sk-glyph{color:#DCE6F7;text-shadow:0 0 12px rgba(130,198,255,.45)}\n\n.dlp-sk-body{min-width:0;display:flex;flex-direction:column;gap:3px}\n.dlp-sk-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;font-size:.82em;color:var(--dlp-ink2)}\n.dlp-sk-top .dlp-name{color:var(--dlp-ink);font-weight:600}\n.dlp-sk-kind{\n  margin-left:auto;font:500 .95em/1.2 var(--dlp-sans);color:var(--dlp-ink2);white-space:nowrap;letter-spacing:.04em;\n}\n.dlp-sk-kind::before{content:\"[ \";opacity:.65}\n.dlp-sk-kind::after{content:\" ]\";opacity:.65}\n[data-dlp-theme=\"ivory\"] .dlp-sk-kind{\n  padding:1px 7px;border:1px solid rgba(184,147,82,.42);border-radius:2px;background-color:var(--dlp-bg);\n}\n.dlp-sk-name{\n  display:block;font:700 1.42em/1.25 var(--dlp-title);letter-spacing:.06em;\n  color:var(--dlp-ink);overflow-wrap:anywhere;margin:1px 0 2px;\n}\n.dlp-sk-meta{\n  display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;\n  font-size:.82em;color:var(--dlp-ink2);line-height:1.5;\n}\n.dlp-sk-meta > span:not(.dlp-sk-dot):not(.dlp-sk-loose):not(:first-child)::before{\n  content:\"|\";margin-right:6px;opacity:.42;\n}\n.dlp-sk-dot{\n  flex:none;width:.74em;height:.74em;border-radius:1px;\n  background:var(--dlp-rc);box-shadow:0 0 0 1px var(--dlp-ring-edge);margin-right:2px;\n}\n.dlp-sk-meta b{font-weight:600;color:var(--dlp-ink)}\n.dlp-sk-loose{\n  padding:0 5px;font-size:.88em;color:var(--dlp-ink3);border:1px dashed var(--dlp-line2);border-radius:2px;\n}\n[data-dlp-theme] .dlp-sk-fx{\n  margin-top:2px !important;font-size:.88em;line-height:1.68;color:var(--dlp-ink2);\n}\n.dlp-sk-sweep{\n  position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit;\n}\n.dlp-sk-sweep::before{\n  content:\"\";position:absolute;inset:0;opacity:0;\n  background:linear-gradient(108deg,transparent 32%,rgba(255,255,255,.22) 50%,transparent 68%);\n  transform:translateX(-110%);\n}\n[data-dlp-theme=\"ivory\"] .dlp-sk-sweep::before{background:linear-gradient(108deg,transparent 32%,rgba(200,169,110,.22) 50%,transparent 68%)}\n[data-dlp-theme=\"minimal\"] .dlp-sk-sweep::before{background:linear-gradient(108deg,transparent 38%,rgba(192,46,46,.10) 50%,transparent 62%)}\n\n/* ════════ 4. 转场 <scene>（与三张设计稿风格一脉相承） ════════ */\n.dlp-scene{display:flex;align-items:center;gap:14px;margin:1.3em 0 !important;color:var(--dlp-ink2)}\n.dlp-sc-rule{flex:1 1 0;height:1px;background:var(--dlp-line);position:relative}\n.dlp-sc-tag{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:2px 8px;max-width:76%;text-align:center}\n.dlp-sc-tag b{font:600 .94em/1.4 var(--dlp-title);letter-spacing:.08em;color:var(--dlp-ink)}\n.dlp-sc-tag small{font-size:.78em;color:var(--dlp-ink3);font-family:var(--dlp-sans)}\n[data-dlp-theme=\"ivory\"] .dlp-sc-rule:first-child{background:linear-gradient(90deg,transparent,rgba(184,147,82,.65))}\n[data-dlp-theme=\"ivory\"] .dlp-sc-rule:last-child{background:linear-gradient(90deg,rgba(184,147,82,.65),transparent)}\n[data-dlp-theme=\"ivory\"] .dlp-sc-tag::before,[data-dlp-theme=\"ivory\"] .dlp-sc-tag::after{\n  content:\"◆\";font-size:.6em;color:var(--dlp-gold);align-self:center;opacity:.85;\n}\n[data-dlp-theme=\"minimal\"] .dlp-sc-rule{height:1px;background:#181818;opacity:.45}\n[data-dlp-theme=\"minimal\"] .dlp-sc-tag b::before{content:\"〔 \";color:var(--dlp-acc)}\n[data-dlp-theme=\"minimal\"] .dlp-sc-tag b::after{content:\" 〕\";color:var(--dlp-acc)}\n[data-dlp-theme=\"prism\"] .dlp-sc-rule:first-child{background:linear-gradient(90deg,transparent,#5EC8FF,#A682FF)}\n[data-dlp-theme=\"prism\"] .dlp-sc-rule:last-child{background:linear-gradient(90deg,#A682FF,#F278A8,transparent)}\n[data-dlp-theme=\"prism\"] .dlp-sc-tag{padding:2px 12px;border:1px solid rgba(255,255,255,.16);background:rgba(18,24,36,.72);border-radius:2px}\n\n/* ════════ 5. 心声折叠卡 <inner_voice>（方正迷你头像 + 编辑独白条） ════════ */\n[data-dlp-theme] .dlp-voice{\n  --dlp-face:clamp(30px,calc(var(--dlp-av,64px) * .56),48px);margin:.75em 0 !important;max-width:40em;\n  background:var(--dlp-card-bg);color:var(--dlp-ink2);\n  border:1px solid var(--dlp-card-edge);border-left:2.5px solid var(--dlp-acc);border-radius:3px;\n}\n[data-dlp-theme] .dlp-voice > summary{\n  display:flex;align-items:center;gap:10px;padding:7px 12px;cursor:pointer;list-style:none;color:var(--dlp-ink);\n}\n[data-dlp-theme] .dlp-voice > summary::-webkit-details-marker{display:none}\n[data-dlp-theme] .dlp-voice .dlp-face{border-width:1.5px;padding:2px}\n[data-dlp-theme] .dlp-voice .dlp-face-ticks{display:none}\n[data-dlp-theme] .dlp-vo-dots{display:inline-flex;gap:3px;align-items:center}\n[data-dlp-theme] .dlp-vo-dots i{width:4.5px;height:4.5px;border-radius:50%;background:var(--dlp-acc);opacity:.55}\n[data-dlp-theme] .dlp-vo-t small{color:var(--dlp-ink3)}\n[data-dlp-theme] .dlp-vo-b{\n  padding:4px 14px 12px calc(var(--dlp-face) + 22px);font-style:italic;line-height:1.82;color:var(--dlp-ink2);overflow-wrap:anywhere;\n}\n[data-dlp-theme] .dlp-vo-b p{margin:.25em 0}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-voice:not([open]) .dlp-vo-dots i{animation:dlpVo 1.5s ease-in-out infinite}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-voice .dlp-vo-dots i:nth-child(2){animation-delay:.2s}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-voice .dlp-vo-dots i:nth-child(3){animation-delay:.4s}\n@keyframes dlpVo{50%{opacity:1;transform:translateY(-2px)}}\n\n/* ════════ 6. 块标签素框 & 气运 <气运> / <结局>（完全适配三套深浅主题） ════════ */\n.dlp-block{margin:1em 0;padding:.3em 0 .3em 1em;border-left:2px solid var(--dlp-line2)}\n.dlp-qy{--q:#8E867B;--q2:#C6BEB2}\n.dlp-qy[data-tier=\"彩\"]{--q:#C96B8C;--q2:#82A8F4}\n.dlp-qy[data-tier=\"金\"]{--q:#B88928;--q2:#E5C264}\n.dlp-qy[data-tier=\"红\"]{--q:#BE3E34;--q2:#E87A6D}\n.dlp-qy[data-tier=\"紫\"]{--q:#7D5BAE;--q2:#B696E8}\n.dlp-qy[data-tier=\"黄\"]{--q:#AE8A32;--q2:#DFBE68}\n.dlp-qy[data-tier=\"白\"]{--q:#8A8680;--q2:#BDB8B0}\n.dlp-qy[data-tier=\"厄\"]{--q:#9B433E;--q2:#CF706A}\n.dlp-qy[data-tier=\"绝\"]{--q:#A82424;--q2:#E45A5A}\n.dlp-qy-line{\n  position:relative;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;\n  padding:8px 14px;margin:.85em 0 !important;\n  background:var(--dlp-card-bg);border:1px solid var(--dlp-card-edge);border-left:3px solid var(--q);\n  border-radius:3px;color:var(--dlp-ink);line-height:1.72;\n}\n.dlp-qy-line > b{font-family:var(--dlp-title);font-weight:700;color:var(--q);letter-spacing:.06em;white-space:nowrap}\n[data-dlp-theme=\"prism\"] .dlp-qy-line > b{color:var(--q2)}\n.dlp-qy-line > span{color:var(--dlp-ink2)}\n.dlp-qy-blk{\n  position:relative;overflow:hidden;margin:1.1em 0 !important;padding:15px 18px 14px;\n  background:var(--dlp-card-bg);border:1px solid color-mix(in srgb,var(--q) 46%,var(--dlp-card-edge));\n  border-top:2px solid var(--q);border-radius:3px;color:var(--dlp-ink);\n}\n[data-dlp-theme=\"minimal\"] .dlp-qy-blk{border-radius:0;border-left:0;border-right:0;border-top:2.5px solid var(--q);border-bottom:1px solid var(--dlp-line2)}\n.dlp-qy-blk > header{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;font-size:.78em;color:var(--dlp-ink2);letter-spacing:.14em}\n.dlp-qy-k{padding:1px 7px;border:1px solid color-mix(in srgb,var(--q) 55%,transparent);color:var(--q);font-weight:600}\n[data-dlp-theme=\"prism\"] .dlp-qy-k{color:var(--q2);border-color:color-mix(in srgb,var(--q2) 50%,transparent)}\n.dlp-qy-t{margin:2px 0 4px;font:700 1.32em/1.3 var(--dlp-title);letter-spacing:.08em;color:var(--dlp-ink)}\n.dlp-qy-t small{font-size:.66em;margin-left:6px;color:var(--q);font-weight:500}\n.dlp-qy-tr{display:flex;align-items:center;gap:8px;margin:4px 0 6px}\n.dlp-qy-chip{padding:2px 8px;font-size:.76em;border:1px solid var(--dlp-line2);color:var(--dlp-ink2)}\n.dlp-qy-chip.to{border-color:var(--q);color:var(--q);font-weight:700}\n[data-dlp-theme=\"prism\"] .dlp-qy-chip.to{color:var(--q2);border-color:var(--q2)}\n.dlp-qy-arr{width:20px;height:1px;background:var(--q)}\n.dlp-qy-eff,.dlp-qy-who,.dlp-qy-warn,.dlp-qy-hint{margin:4px 0 !important;font-size:.86em;color:var(--dlp-ink2);line-height:1.6}\n.dlp-qy-warn{color:var(--q);font-weight:500}\n[data-dlp-theme=\"prism\"] .dlp-qy-warn{color:var(--q2)}\n.dlp-qy-body{margin-top:8px;padding-top:8px;border-top:1px dashed var(--dlp-line)}\n.dlp-qy-st{margin-left:auto;display:inline-flex;gap:4px}\n.dlp-qy-st i{padding:1px 6px;border:1px solid var(--dlp-line);font-size:.9em;color:var(--dlp-ink3)}\n.dlp-qy-st i.on{border-color:var(--q);color:var(--q)}\n.dlp-qy-st i.cur{background:var(--q);color:#fff;font-weight:700}\n.dlp-qy-crack,.dlp-qy-chain{position:absolute;right:10px;top:10px;width:120px;height:28px;opacity:.22;pointer-events:none;fill:none;stroke:var(--q);stroke-width:1.4}\n.dlp-qy-end dl{display:grid;grid-template-columns:52px minmax(0,1fr);gap:4px 10px;margin:8px 0;font-size:.88em}\n.dlp-qy-end dt{color:var(--dlp-ink3)}\n.dlp-qy-end dd{margin:0;color:var(--dlp-ink)}\n.dlp-qy-endf{margin-top:10px !important;font-size:.82em;color:var(--dlp-ink3);letter-spacing:.12em}\n\n/* ════════ 7. 克制微动效（仅最新楼层 [data-play] 播一次，历史与离屏自动静默） ════════ */\n@keyframes dlpRise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n@keyframes dlpRuleIn{from{transform:scaleX(.2);opacity:0}to{transform:scaleX(1);opacity:1}}\n@keyframes dlpSweep{0%{opacity:0;transform:translateX(-110%)}25%{opacity:1}100%{opacity:0;transform:translateX(115%)}}\n@keyframes dlpWreathSpin{to{transform:rotate(360deg)}}\n@keyframes dlpPrismGlow{0%,100%{opacity:.82}50%{opacity:1}}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-story[data-play]{animation:dlpRise .42s var(--dlp-ease) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-story[data-play] .dlp-st-div{transform-origin:center;animation:dlpRuleIn .55s var(--dlp-ease) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-skill[data-play]{animation:dlpRise .45s var(--dlp-ease) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-sk-sweep::before{animation:dlpSweep 1.1s var(--dlp-ease) both;animation-delay:calc(var(--dlp-t,0s) + .12s)}\n[data-dlp-theme=\"ivory\"][data-dlp-motion=\"full\"] .dlp-sk-wreath{transform-origin:50% 50%;animation:dlpWreathSpin 34s linear infinite}\n[data-dlp-theme=\"ivory\"][data-dlp-motion=\"full\"] .dlp-orn-tr{transform-origin:50% 50%;animation:dlpWreathSpin 90s linear infinite}\n[data-dlp-theme=\"prism\"][data-dlp-motion=\"full\"]::after{animation:dlpPrismGlow 5s ease-in-out infinite}\n[data-dlp-theme][data-dlp-motion=\"reduced\"] [data-play]{animation:dlpFade .24s ease-out both}\n@keyframes dlpFade{from{opacity:0}to{opacity:1}}\n[data-dlp-theme][data-dlp-motion=\"off\"],\n[data-dlp-theme][data-dlp-motion=\"off\"]::before,\n[data-dlp-theme][data-dlp-motion=\"off\"]::after,\n[data-dlp-theme][data-dlp-motion=\"off\"] :is([class*=\"dlp-\"],.dlp-vo-dots i,.dlp-ctrl *),\n[data-dlp-theme][data-dlp-motion=\"off\"] [class*=\"dlp-\"]::before,\n[data-dlp-theme][data-dlp-motion=\"off\"] [class*=\"dlp-\"]::after{\n  animation:none !important;transition:none !important;\n}\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme],\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme]::before,\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme]::after,\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme] :is([class*=\"dlp-\"],.dlp-vo-dots i,.dlp-ctrl *),\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme] [class*=\"dlp-\"]::before,\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme] [class*=\"dlp-\"]::after{\n  animation-play-state:paused !important;\n}\n@media (prefers-reduced-motion:reduce){\n  [data-dlp-theme],[data-dlp-theme]::before,[data-dlp-theme]::after,\n  [data-dlp-theme] :is([class*=\"dlp-\"],.dlp-vo-dots i,.dlp-ctrl *),\n  [data-dlp-theme] [class*=\"dlp-\"]::before,[data-dlp-theme] [class*=\"dlp-\"]::after{animation:none !important;transition:none !important}\n}\n\n/* ════════ 8. 窄屏响应式（手机与窄聊天气泡） ════════ */\n@container dlp (max-width:520px){\n  [data-dlp-theme]:not(html){padding:26px 14px 20px}\n  [data-dlp-theme][data-dlp-bg=\"native\"]:not(html){padding:24px 0 4px !important}\n  [data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"]:not(html){padding:24px 0 4px}\n  .dlp-story{grid-template-columns:auto minmax(0,1fr);gap:4px 12px;padding-bottom:12px}\n  .dlp-st-mark{width:36px;height:36px;font-size:17px}\n  .dlp-st-no{grid-column:1 / -1;justify-content:flex-end;padding-top:2px}\n  .dlp-st-no-dig em{font-size:1.85em}\n  .dlp-say{--dlp-face:clamp(36px,calc(var(--dlp-av,64px) * .8),78px);gap:10px}\n  .dlp-col{max-width:calc(100% - var(--dlp-face) - 10px)}\n  .dlp-skill{gap:4px 12px;padding:15px 12px 14px}\n  .dlp-sk-em{width:56px;height:56px}\n  .dlp-sk-glyph{font-size:26px}\n  .dlp-sk-name{font-size:1.22em}\n  .dlp-sc-tag{max-width:84%}\n  .dlp-ctrl-pop{width:230px}\n}";
const PROSE_CODE = "// 斗罗魂环色板：魂环颜色（变量里的 魂环颜色）→ 实际画出来的颜色。ZOD、状态栏、正文、小手机共用这一份。\n// 规则：\n//   1 变量里写了 魂环颜色 就按它画；没写（null）按年限：十年白、百年黄、千年紫、万年黑、十万年红（金纹）、百万年金。\n//   2 按年限画时，带内越往上颜色越深；越接近下一档，越透出下一档的颜色（九万九千年＝黑里发红）。\n//   3 颜色是开放的：先查命名色（含别名），查不到就按字拆（“暗紫金”＝暗紫＋金），也认 #RRGGBB 和 #A>#B 渐变；\n//      实在认不出就按名字算一个固定颜色，同一个名字永远是同一种色。\n// 没有任何依赖；构建时原样拼进各脚本，样稿页直接 <script src> 引它。\n// eslint-disable-next-line no-unused-vars\nfunction createRingPalette() {\n  'use strict';\n  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n  const hex2rgb = (x) => { const n = parseInt(String(x).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };\n  const rgb2hex = (a) => '#' + a.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();\n  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };\n  const lighten = (c, t) => mix(c, '#FFFFFF', t);\n  const darken = (c, t) => mix(c, '#000000', t);\n  function luminance(x) {\n    const [r, g, b] = hex2rgb(x).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });\n    return 0.2126 * r + 0.7152 * g + 0.0722 * b;\n  }\n  function hsl(h, s, l) {\n    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;\n    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);\n    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));\n    return rgb2hex([f(0) * 255, f(8) * 255, f(4) * 255]);\n  }\n  const hash = (s) => { let x = 2166136261; for (const ch of String(s)) { x ^= ch.codePointAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };\n\n  // 年限色带：[名, 下限, 带内最浅, 带内最深]\n  const BANDS = [['白', 10, '#F4F1EA', '#CFC8B8'], ['黄', 100, '#F2D46B', '#C08A17'], ['紫', 1000, '#B08AE0', '#4E2585'], ['黑', 1e4, '#45434B', '#0D0C10'], ['红', 1e5, '#C8323A', '#6E0F16'], ['金', 1e6, '#F0CF6A', '#B8891F']];\n  const BAND_NAMES = BANDS.map((b) => b[0]);\n  const bandIndex = (y) => { let i = 0; while (i < BANDS.length - 1 && y >= BANDS[i + 1][1]) i += 1; return i; };\n  const bandOf = (y) => BANDS[bandIndex(y)][0];\n\n  // 命名色：s 色组（第一个是主色）；gold 金纹道数；rainbow 彩色流转；shimmer 神光；note 谁用（写进提示词）\n  const NAMED = {\n    彩色: { s: ['#FF5A5F', '#FFB341', '#FFE45C', '#5FD88A', '#3FC1F0', '#6C7BFF', '#D96BFF'], rainbow: true, note: '龙神（五彩斑斓、流转）' },\n    淡金: { s: ['#F3E7BE', '#D9DEE6', '#EAD9A0'], note: '银龙王（淡金带银）' },\n    红金: { s: ['#C21F2E', '#E8B04A'], gold: 3, note: '修罗神' },\n    蓝金: { s: ['#2B74C9', '#E8C25A'], gold: 3, note: '海神' },\n    紫金: { s: ['#6A34A8', '#E2B84E'], gold: 3, note: '罗刹神' },\n    绿: { s: ['#5ACB75', '#2C9A55'], note: '生命魂环' },\n    玫瑰金: { s: ['#E8A090', '#C97668', '#F0C98A'], note: '三眼金猊' },\n    灰: { s: ['#A3A6AC', '#5E6168'], note: '伊莱克斯（死灵）' },\n    冰蓝: { s: ['#C4EEFF', '#5BB4E5'], note: '冰属性' },\n    绿金: { s: ['#5E9E3A', '#E2C35A'], gold: 3, note: '' },\n    蓝银: { s: ['#3576C8', '#D3DDE8'], note: '蓝银皇' },\n    金银: { s: ['#E8C25A', '#DCE1E8'], note: '金银双龙' },\n    冰火: { s: ['#7FD3FF', '#FF6A3D'], note: '冰火两仪' },\n    琉璃: { s: ['#A6EBFF', '#E9B8FF', '#FFE5A6', '#B8FFD9'], note: '七宝琉璃' },\n    极光: { s: ['#3BF0C0', '#47A6FF', '#9A6BFF'], note: '' },\n    星空: { s: ['#232870', '#6A5CE0', '#D6D8FF'], note: '' },\n    神金: { s: ['#FFF3C8', '#E8C25A', '#FFF3C8'], shimmer: true, note: '神级魂环' },\n    橙金: { s: ['#F0A030', '#E8C25A'], note: '凶兽魂环' },\n    白金: { s: ['#FAF6EA', '#E6CF8C'], note: '' },\n    黑金: { s: ['#1A171D', '#D4AB4C'], gold: 3, note: '' },\n    黑红: { s: ['#141116', '#A3121F'], note: '' },\n    暗金: { s: ['#A9852F', '#6E5418'], note: '' },\n    暗赤金: { s: ['#7A2A1C', '#C9953E'], gold: 3, note: '' },\n    银: { s: ['#E6EAEF', '#A9B1BC'], note: '' },\n    血红: { s: ['#A3101F', '#5C0710'], note: '' },\n    青: { s: ['#3CC4B3', '#1C7F75'], note: '' },\n    碧: { s: ['#4FCB9F', '#1F8F78'], note: '' },\n    粉: { s: ['#F9BCD5', '#E07AA6'], note: '' },\n    蓝: { s: ['#4A8BE0', '#2456A6'], note: '' },\n    橙: { s: ['#F7A445', '#D06A16'], note: '' },\n    紫红: { s: ['#9A2E86', '#D84A72'], note: '' },\n    幽蓝: { s: ['#21407F', '#5584E0'], note: '' },\n    雷紫: { s: ['#7C5CFF', '#CBBDFF'], note: '' },\n    墨: { s: ['#1D1C22', '#3E3C47'], note: '' },\n  };\n  // 别名 → 命名色或年限色\n  const ALIAS = {\n    龙神: '彩色', 七彩: '彩色', 五彩: '彩色', 彩虹: '彩色', 五彩斑斓: '彩色', 斑斓: '彩色', 炫彩: '彩色', 幻彩: '彩色', 虹: '彩色', 彩: '彩色',\n    银龙王: '淡金', 浅金: '淡金', 修罗: '红金', 修罗神: '红金', 金红: '红金', 海神: '蓝金', 金蓝: '蓝金', 罗刹: '紫金', 罗刹神: '紫金', 金紫: '紫金',\n    生命: '绿', 生命魂环: '绿', 三眼金猊: '玫瑰金', 伊莱克斯: '灰', 死灵: '灰', 死灵圣法神: '灰', 蓝银皇: '蓝银', 金绿: '绿金', 冰: '冰蓝',\n    七宝琉璃: '琉璃', 冰火两仪: '冰火', 金龙王: '金', 金银龙: '金银', 神级: '神金', 凶兽: '橙金', 红黑: '黑红', 赤金: '红金',\n    十年: '白', 百年: '黄', 千年: '紫', 万年: '黑', 十万年: '红', 百万年: '金',\n  };\n  const NULLISH = /^(无|没有|暂无|默认|按年限|年限色|正常|普通|null|undefined|none|—|-)?$/iu;\n  // 按字拆用的单色字（长的先认）；修饰字：淡浅亮明嫩 变浅，深暗沉浓重 变深\n  const TOKENS = Object.entries({\n    玫瑰: '#D9677F', 天青: '#7FC4C8', 琥珀: '#D9902A', 翡翠: '#2FA36B', 珊瑚: '#F07B6B', 胭脂: '#C2335A', 天蓝: '#6FB7F2', 海蓝: '#2A6FBF', 湖蓝: '#2F8FB8', 宝蓝: '#2747B8',\n    藏青: '#1F2E5A', 月白: '#E6EEF7', 象牙: '#F3EBD6', 薄荷: '#8FE3C0', 柠檬: '#F2E35A', 橄榄: '#7D8A2E', 酒红: '#7A1730', 樱: '#F5A3B8', 桃: '#F59AA0',\n    金: '#E8C25A', 银: '#CDD3DB', 红: '#C8323A', 赤: '#D93A2B', 朱: '#D4452E', 丹: '#D23A2A', 橙: '#F08A30', 黄: '#F2D46B', 绿: '#4FB05E', 翠: '#2FAF6A',\n    碧: '#2E9E86', 青: '#2FAFA0', 蓝: '#3F7FD9', 靛: '#3B3F9E', 紫: '#8A5BC4', 粉: '#F29CC0', 黑: '#1A191E', 墨: '#17161B', 玄: '#1C1A24', 白: '#F4F1EA',\n    雪: '#F7FBFF', 灰: '#8A8D93', 褐: '#8A5A3A', 棕: '#8A5A3A', 冰: '#A8E0F5', 霜: '#DCEFF7', 火: '#F26A2E', 炎: '#F2552E', 焰: '#FF7A30', 血: '#9E1020',\n    雷: '#9C8CFF', 电: '#B5A8FF', 光: '#FFF2B8', 星: '#7C7FE6', 月: '#E9E6D6', 日: '#F7B733', 夜: '#1E2140',\n  }).sort((a, b) => b[0].length - a[0].length);\n  const LIGHT_MOD = '淡浅亮明嫩', DARK_MOD = '深暗沉浓重';\n\n  // 写法归一：去空白、去“魂环”、去结尾的“色”，别名换成正名；空、“无”“默认”“按年限”返回 null\n  function normalize(v) {\n    if (v == null) return null;\n    let s = String(v).replace(/\\s+/gu, '');\n    if (NULLISH.test(s)) return null;\n    s = s.replace(/^魂环/u, '').replace(/魂环$/u, '');\n    const known = (x) => (NAMED[x] || BAND_NAMES.includes(x) ? x : ALIAS[x] || null);\n    if (known(s)) return known(s);\n    if (s.length > 1 && s.endsWith('色')) { const t = s.slice(0, -1); if (known(t)) return known(t); if (!/#/u.test(t)) s = t; }\n    return s || null;\n  }\n  function parse(name) {\n    const hex = String(name).match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/giu);\n    if (hex) return { s: hex.slice(0, 7).map((h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).toUpperCase()) };\n    if (/彩|虹|斑斓/u.test(name)) return { s: NAMED.彩色.s, rainbow: true };\n    const out = [];\n    let mod = 0;\n    for (let i = 0; i < name.length;) {\n      const ch = name[i];\n      if (LIGHT_MOD.includes(ch)) { mod = 1; i += 1; continue; }\n      if (DARK_MOD.includes(ch)) { mod = -1; i += 1; continue; }\n      const hit = TOKENS.find(([t]) => name.startsWith(t, i));\n      if (!hit) { i += 1; continue; }\n      out.push(mod > 0 ? lighten(hit[1], 0.38) : mod < 0 ? darken(hit[1], 0.38) : hit[1]);\n      mod = 0; i += hit[0].length;\n    }\n    if (out.length) return { s: out.slice(0, 7), gold: out.length > 1 && /金/u.test(name) ? 3 : 0 };\n    const h = hash(name) % 360;\n    return { s: [hsl(h, 62, 60), hsl(h + 38, 58, 40)] };\n  }\n\n  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);\n  // 一个魂环的完整外观\n  //   name 显示名；custom 是否来自变量里的魂环颜色；main 主色；stops 色组（≥1，按环一圈排）；second 第二色；\n  //   glow 光晕色（按年限时就是下一档的颜色）；hint 0–1，透出下一档的程度；gold 金纹道数；rainbow 彩色流转；shimmer 神光；dark/light 主色很深/很浅\n  function look(r) {\n    const ring = r || {};\n    const y = num(ring.年限);\n    const want = normalize(ring.魂环颜色 != null ? ring.魂环颜色 : ring.特殊色);\n    const band = y != null ? bandOf(Math.max(y, 10)) : null;\n    let o;\n    if (want && want !== band) {\n      const spec = NAMED[want] || (BAND_NAMES.includes(want) ? bandSpec(want) : parse(want));\n      const s = spec.s.slice();\n      let gold = spec.gold || 0;\n      if (gold && y != null && y >= 1e5) gold = Math.max(gold, Math.min(9, Math.floor(y / 1e5)));\n      o = { name: want, custom: true, main: s[0], stops: s, second: s[1] || s[0], glow: spec.glow || s[0], hint: 0, gold, rainbow: !!spec.rainbow, shimmer: !!spec.shimmer || !!ring.神级 };\n    } else if (!want && ring.神级) {\n      const s = NAMED.神金.s;\n      o = { name: '神级', custom: false, main: '#F3E2A6', stops: s, second: s[1], glow: '#FFE9A8', hint: 0, gold: 0, rainbow: false, shimmer: true };\n    } else if (!want && ring.凶兽) {\n      const c = mix('#F0A030', '#C8781A', y ? clamp(Math.log10(y) - 5, 0, 1) : 0.5);\n      o = { name: '橙金', custom: false, main: c, stops: [c, '#E8C25A'], second: '#E8C25A', glow: c, hint: 0, gold: 0, rainbow: false, shimmer: false };\n    } else {\n      o = yearLook(y);\n      if (o.name === '红') o.gold = num(ring.金纹) != null ? ring.金纹 : Math.floor((y || 0) / 1e5);\n    }\n    const L = luminance(o.main);\n    o.dark = L < 0.06; o.light = L > 0.7;\n    return o;\n  }\n  function bandSpec(name) {\n    const b = BANDS[BAND_NAMES.indexOf(name)];\n    return { s: [mix(b[2], b[3], 0.35)] };\n  }\n  function yearLook(y0) {\n    const y = Math.max(y0 == null ? 10 : y0, 10);\n    const i = bandIndex(y), [name, lo, light, deep] = BANDS[i];\n    const main = mix(light, deep, clamp(Math.log10(y / lo), 0, 1));\n    const o = { name, custom: false, main, stops: [main], second: main, glow: main, hint: 0, gold: 0, rainbow: false, shimmer: false };\n    if (i < BANDS.length - 1 && y0 != null) {\n      const k = Math.pow(clamp((y - lo) / (lo * 9), 0, 1), 1.6);\n      const next = BANDS[i + 1], nc = mix(next[2], next[3], 0.25);\n      if (k > 0.04) {\n        o.hint = k;\n        o.second = mix(main, nc, 0.15 + 0.7 * k);\n        o.glow = mix(main, nc, Math.min(1, 0.3 + k));\n        o.stops = [main, o.second];\n      }\n    }\n    return o;\n  }\n  // 名字的颜色（不看年限），给设置页、提示词色卡用\n  const swatch = (name) => look({ 魂环颜色: name, 年限: null });\n\n  // CSS 片段：linear 色带、conic 一圈、border4 四边（圆形边框上四段）\n  function linear(o, deg = 135) { const s = o.stops.length > 1 ? o.stops : [o.main, o.main]; return `linear-gradient(${deg}deg,${s.join(',')})`; }\n  function conic(o) { const s = o.stops.length > 1 ? o.stops : [o.main, o.main]; return `conic-gradient(from 0deg,${[...s, s[0]].join(',')})`; }\n  function border4(o) { const s = o.stops, n = s.length; return [0, 1, 2, 3].map((i) => (n === 2 ? s[i % 2] : s[Math.floor((i * n) / 4) % n])).join(' '); }\n  // SVG 渐变的停点：[[位置 0–1, 颜色]…]，首尾同色好让环上接缝不明显\n  function svgStops(o) {\n    const s = o.stops.length > 1 ? [...o.stops, o.stops[0]] : [o.main, o.main];\n    return s.map((c, i) => [i / (s.length - 1), c]);\n  }\n  const key = (o) => 'r' + hash(o.stops.join('') + (o.rainbow ? '~' : '')).toString(36);\n  const list = () => Object.entries(NAMED).map(([n, v]) => ({ name: n, note: v.note || '', stops: v.s.slice(), gold: v.gold || 0, rainbow: !!v.rainbow }));\n  const aliases = () => Object.assign({}, ALIAS);\n\n  return { BANDS: BANDS.map((b) => b.slice()), bandOf, normalize, look, swatch, linear, conic, border4, svgStops, key, list, aliases, mix, luminance };\n}\n\n/* 气运词条摘要：由 源码/build.py 从 词条库.json 与 气运扩充.json 摘出来，勿手改。\n * 变量里只存词条的效果、代价和各种条件；状态栏和正文要显示的简介、死劫三段预警（未显 / 将至 / 临头）按词条名在这里查。 */\nconst LUCK_NOTES = {\n \"位面钟灵\": {\"简介\":\"天地垂青，险局自有位面气数暗护\"},\n \"瑞兽临世\": {\"简介\":\"祥瑞汇身，滋养百兽且引动气数接引\"},\n \"众念归宗\": {\"简介\":\"亿兆香火念力回流，稳固神位根基\"},\n \"万劫不磨\": {\"简介\":\"筋骨百炼不崩，承受极限反噬而不毁\"},\n \"机缘天成\": {\"简介\":\"险地必逢奇遇，先人一步截得秘藏\"},\n \"逆命争锋\": {\"简介\":\"战意压服绝境，越级死斗每能破限\"},\n \"鸿运齐天\": {\"简介\":\"绝路常转奇遇，择宝探秘总占先机\"},\n \"绝处逢生\": {\"简介\":\"死局必留生门，每部危机关头险死还生\"},\n \"天命归心\": {\"简介\":\"自带领袖气象，易揽当世豪杰与势力拥戴\"},\n \"武魂通玄\": {\"简介\":\"武魂深藏蜕变潜能，易引二次觉醒与共鸣\"},\n \"双核天成\": {\"简介\":\"魂力自成气旋，凝聚双魂核反噬大减\"},\n \"凶兽真身\": {\"简介\":\"体藏远古凶兽霸血，渡劫与化形皆具奇威\"},\n \"神降无碍\": {\"简介\":\"深谙下界秩序，行走凡尘少受位面排斥\"},\n \"神考垂青\": {\"简介\":\"气息契合古神残意，极易引动高阶神考\"},\n \"以战养道\": {\"简介\":\"越战越勇，在棋逢对手的血斗中迅猛破境\"},\n \"器道神匠\": {\"简介\":\"锻造暗器与魂导器一点即通，成器易生灵性\"},\n \"灵台明镜\": {\"简介\":\"识海澄澈如镜，诸般幻魅难侵且洞穿虚妄\"},\n \"仙草圣体\": {\"简介\":\"百草相亲，服食天材地宝药力尽化底蕴\"},\n \"越限承环\": {\"简介\":\"经脉坚韧超常，吸收魂环年限上限大增\"},\n \"魂骨缘深\": {\"简介\":\"猎魂探秘易遇奇骨，融合顺遂成长更快\"},\n \"领域先觉\": {\"简介\":\"洞悉领域韵律，早年可触领域门槛\"},\n \"血脉压制\": {\"简介\":\"体蕴上位血脉威压，震慑同源兽武魂与魂兽\"},\n \"大器晚成\": {\"简介\":\"前半程厚积薄发，跨入高阶后破境如潮\"},\n \"以杀证道\": {\"简介\":\"杀气凝而不散，百战血火淬炼冰冷杀意\"},\n \"桃花照命\": {\"简介\":\"风仪出众红尘缘深，易与当世俊杰结宿缘\"},\n \"万兽共尊\": {\"简介\":\"天生林野王者威仪，百兽听调不犯领地\"},\n \"劫雷锻骨\": {\"简介\":\"引天劫雷霆洗炼筋骨，化生死劫为大造化\"},\n \"权柄余韵\": {\"简介\":\"神位权柄留痕绵长，所立赐福与封印难散\"},\n \"神装自孕\": {\"简介\":\"神装神器与神识相融，受损自愈并渐生妙用\"},\n \"燃血焚躯\": {\"简介\":\"绝境主动焚血换力，短时爆发惊世战力\"},\n \"名师引路\": {\"简介\":\"贵人缘深，歧路常逢隐世高人倾囊指点\"},\n \"精神海阔\": {\"简介\":\"识海辽阔浑厚，承载魂灵与神识蜕变极快\"},\n \"机关算尽\": {\"简介\":\"城府谋略深沉，擅设暗局借势制衡群雄\"},\n \"商海通神\": {\"简介\":\"鉴宝生财无往不利，以雄厚财力撬动资源\"},\n \"借势化力\": {\"简介\":\"招式圆转如水，善卸蛮力并引敌招反噬\"},\n \"潜影无踪\": {\"简介\":\"敛息藏形天成，潜伏刺探与遁逃堪称一绝\"},\n \"化形隐息\": {\"简介\":\"化形重修兽气尽敛，难被封号斗罗一眼看破\"},\n \"兽域天成\": {\"简介\":\"身契原生山海地利，主场作战威势大增\"},\n \"神识洞微\": {\"简介\":\"神识凝丝隐蔽探查，不易触怒同阶强者\"},\n \"百毒不侵\": {\"简介\":\"经脉奇异，凡俗剧毒迷烟难以伤及肺腑\"},\n \"天生神力\": {\"简介\":\"筋骨沉雄，未动魂力亦有裂石崩山之伟力\"},\n \"魂技精微\": {\"简介\":\"魂技收放极细，省力增效且擅分心变化\"},\n \"锻体如钢\": {\"简介\":\"皮膜筋骨如玄铁，最擅硬抗重击与持久血战\"},\n \"器阵奇才\": {\"简介\":\"精通机括阵纹，研习暗器魂导与斗铠事半功倍\"},\n \"巧舌如簧\": {\"简介\":\"辞令锋锐圆融，谈判离间与脱身皆凭口才\"},\n \"临危不乱\": {\"简介\":\"崩山于前色不变，死局之中思绪反更清明\"},\n \"丹药良相\": {\"简介\":\"辨草知性，服药食补皆能祛杂增效\"},\n \"疾风掠影\": {\"简介\":\"身法灵动迅疾，抢占先机与万里奔袭出众\"},\n \"世家底蕴\": {\"简介\":\"承古族隐脉遗泽，通晓秘闻并留旧日暗线\"},\n \"灵眸洞察\": {\"简介\":\"目力清明敏锐，善观魂力轨迹与伪装破绽\"},\n \"元素亲和\": {\"简介\":\"深受天地元素眷顾，同属性攻防如鱼得水\"},\n \"众星捧月\": {\"简介\":\"风采耀眼亲和力佳，公开场合极易脱颖而出\"},\n \"借花献佛\": {\"简介\":\"善观强敌相争，混战之中总能巧手渔利\"},\n \"逆境淬魂\": {\"简介\":\"身处高压绝地越挫越勇，苦修效率反胜寻常\"},\n \"灵药寻踪\": {\"简介\":\"嗅觉灵通，密林深谷易觅奇花异草与灵泉\"},\n \"香火常续\": {\"简介\":\"下界留有残庙遗民，细微香火绵延不断\"},\n \"冥想静心\": {\"简介\":\"入定极快，闹市荒野皆可安稳修习魂力\"},\n \"刀头舔血\": {\"简介\":\"久惯江湖凶险，对杀意暗算嗅觉极为敏锐\"},\n \"精打细算\": {\"简介\":\"理财经商眼光独到，买卖筹资绝不吃暗亏\"},\n \"体健如牛\": {\"简介\":\"精力充沛耐力悠长，长途奔走久战难倦\"},\n \"长辈偏爱\": {\"简介\":\"懂礼合眼缘，在宗门学院极易得前辈关照\"},\n \"魂兽亲和\": {\"简介\":\"气息温和纯净，非暴戾魂兽不易主动敌视\"},\n \"手巧心细\": {\"简介\":\"十指极稳，锻造铭刻与修配精密器物少失误\"},\n \"顺藤摸瓜\": {\"简介\":\"查案追凶直觉敏锐，总能揪出隐秘蛛丝马迹\"},\n \"义薄云天\": {\"简介\":\"重诺守信，结交豪客战友多肯两肋插刀\"},\n \"兵法通晓\": {\"简介\":\"善察战局地形，带队团战与布阵游刃有余\"},\n \"百步穿杨\": {\"简介\":\"手眼配合奇准，远程魂技与暗器指哪打哪\"},\n \"火候老辣\": {\"简介\":\"临阵稳守底牌、善抓空隙，极少冒进犯错\"},\n \"夜瞳遗脉\": {\"简介\":\"双瞳含微弱夜行血韵，入夜暗战视听清明\"},\n \"血气充盈\": {\"简介\":\"血脉气血炙热浑厚，抗寒抗邪且伤愈迅速\"},\n \"逢赌必赢\": {\"简介\":\"偏财手气极佳，抽签博弈险押常占上风\"},\n \"名门风范\": {\"简介\":\"举止贵气从容，初入权贵圈子便自得体面\"},\n \"兽语通心\": {\"简介\":\"辨懂百兽嘶鸣情绪，与异族交涉少生误会\"},\n \"神威敛尘\": {\"简介\":\"收尽九天神仪，混迹市井毫不显山露水\"},\n \"厨艺绝佳\": {\"简介\":\"灶台手艺一绝，一顿好饭便能拉近人心\"},\n \"酒量惊人\": {\"简介\":\"千杯不醉，酒桌最易套出豪客与守卫真言\"},\n \"市井百晓\": {\"简介\":\"混迹茶楼巷陌如鱼得水，风声传闻总先入耳\"},\n \"辨识矿石\": {\"简介\":\"懂金石成色纹理，买铁淘矿不易看走眼\"},\n \"早起精神\": {\"简介\":\"破晓醒来神清气爽，晨间修行格外专心\"},\n \"路痴克星\": {\"简介\":\"方向感奇准，密林暗道走过一次便不忘\"},\n \"面善无害\": {\"简介\":\"眉眼温和显憨厚，初见极易让人卸下防备\"},\n \"讨价还价\": {\"简介\":\"嘴甜善磨价，市集采买总能省币拿添头\"},\n \"笔墨传神\": {\"简介\":\"字迹清峻绘图工整，书信拜帖颇得体面\"},\n \"耳聪目明\": {\"简介\":\"五感微敏，隔墙轻语与林间细响易入耳中\"},\n \"皮糙肉厚\": {\"简介\":\"从小耐摔打，切磋擦撞多只留皮外青紫\"},\n \"小财常临\": {\"简介\":\"常撞零碎小便宜，钱包总不至彻底空空\"},\n \"水性极佳\": {\"简介\":\"入水如鱼，渡江涉海闭气潜行胜过常人\"},\n \"血脉温顺\": {\"简介\":\"血气魂力平和顺畅，极少与外力生排异\"},\n \"包扎利落\": {\"简介\":\"通晓外伤急救，危急时能先保伤员一口气\"},\n \"猫狗亲近\": {\"简介\":\"寻常鸟兽宠物见之欢喜，常能带路报些巧信\"},\n \"天煞孤星\": {\"简介\":\"克亲克友克良缘，亲近之人接连横祸不断\"},\n \"环噬之躯\": {\"简介\":\"每纳新环必生怨念反噬，修为愈高痛楚愈烈\"},\n \"毒脉反噬\": {\"简介\":\"剧毒倒灌肺腑，每逢阴雨子午钻心蚀骨\"},\n \"众叛亲离\": {\"简介\":\"天生招忌易遭背刺，难得大势力长久信任\"},\n \"位面厌弃\": {\"简介\":\"天地魂力排斥此身，苦修极慢且易惹天威\"},\n \"兽血招狩\": {\"简介\":\"周身隐散极品魂骨异香，沦为天下魂师活靶\"},\n \"神位生裂\": {\"简介\":\"神位暗藏旧伤裂隙，动用权柄即漏力反噬\"},\n \"心魔噬魂\": {\"简介\":\"识海暗蛰执念心魔，破境血战随时乱神\"},\n \"病骨支离\": {\"简介\":\"气血亏虚体魄极脆，畏重击且忌久战强攻\"},\n \"霉运缠身\": {\"简介\":\"百事横生枝节，好事多磨险事必撞正着\"},\n \"魂力漏斗\": {\"简介\":\"经脉蓄气不住，施技耗力暴增极易枯竭\"},\n \"煞气外露\": {\"简介\":\"眉宇透出凶煞之气，行至何处皆易惹大祸\"},\n \"血脉排斥\": {\"简介\":\"体内血脉孤傲排外，难容异源魂环与辅助\"},\n \"情劫噬心\": {\"简介\":\"动情即召惨变，挚爱必成立场死敌或反目\"},\n \"散财童子\": {\"简介\":\"财不聚手，资财奇珍到手必逢横祸破耗\"},\n \"残躯早夭\": {\"简介\":\"先天寿元断绝，二十四岁生辰气血枯竭\",\"预警\":[\"偶感胸口闷塞，晨起指尖冰凉，似有沉疴暗伏心脉深处。\",\"面色渐泛病态惨白，运功过剧偶咳血丝，生辰渐近寒意彻骨。\",\"二十四岁生辰钟响之际，丹田魂力倒卷枯竭，心脉如游丝将断，唯余一息抢救生机。\"]},\n \"早慧早折\": {\"简介\":\"锋芒过盛遭天忌，三十岁未登封号则魂海崩\",\"预警\":[\"深夜冥想偶闻颅内细微碎裂异响，次日醒来额角隐隐抽痛。\",\"识海裂痕时隐时现，催动高阶魂技易引一阵剧烈眩晕与耳鸣。\",\"三十岁生辰子夜，魂海如瓷龟裂倾塌，狂暴魂力即将撑碎识海夺命。\"]},\n \"宿敌索命\": {\"简介\":\"命中招惹绝世大敌，三载期满遭必杀围猎\",\"预警\":[\"暗中偶觉冰冷目光窥伺，黑市隐约流传针对主角的暗花悬赏。\",\"宿敌麾下精锐开始频频截杀试探，一封染血索命信已送至门前。\",\"三载劫期届满，宿敌亲身现身封死四面退路，必杀绝招直取主角首级。\"]},\n \"血债难偿\": {\"简介\":\"身背宗门级旧日血债，两年期满遭死士绝杀\",\"预警\":[\"街头偶遇神色怨毒的陌生人盯梢，陈年血案流言开始在坊间蔓延。\",\"接连两拨死士自爆截杀，血仇同盟已锁定主角常驻落脚之城。\",\"两年劫期已至，数名死士隐于人群骤然引爆必杀绝阵，烈火杀机四面合围。\"]},\n \"武魂崩解\": {\"简介\":\"武魂本源暗藏死裂，冲破大关随时反噬爆体\",\"预警\":[\"释放武魂时虚影偶有细颤，魂力输出忽强忽弱似藏隐滞。\",\"武魂表层浮现细密裂纹，逼近大关瓶颈时经脉灼痛宛若刀割。\",\"冲击大关最后一息，武魂轰然剧震倒卷全部魂力，肉身即将炸裂崩解。\"]},\n \"天劫倍至\": {\"简介\":\"魂兽大限提前且雷劫倍增，寻常渡劫必成飞灰\",\"预警\":[\"晴空无故响起沉闷雷鸣，体内修为年限偶生莫名躁动与窒息威压。\",\"栖身领地终日乌云压顶、紫电游走，周边魂兽惊恐逃离不敢近身。\",\"九霄劫云轰然合拢，灭世紫金劫雷撕裂天幕直劈天灵，唯留一线渡劫生路。\"]},\n \"神陨天罚\": {\"简介\":\"触神界忌讳或遭位面强排，一年半内降灭神罚\",\"预警\":[\"神位深处浮现一丝暗黑裂印，偶有冰冷杀意自虚空极高处扫过。\",\"神力流转屡遭无形锁链拉扯，苍穹隐现裁决异象死死锁定真身。\",\"五百四十日劫期已满，虚空裂开降下灭神血雷，神位剧震即将彻底崩碎。\"]},\n \"邪念夺舍\": {\"简介\":\"识海潜伏远古凶残残魂，一年期满强夺肉身\",\"预警\":[\"梦境频现陌生血腥记忆残片，醒来偶觉手脚片刻不听自己使唤。\",\"耳畔阴冷低语日夜不绝，重伤疲惫时眼底竟一闪而过诡异凶芒。\",\"一年劫期将满，残魂冲破识海壁垒化黑雾吞天，本我意识即将被彻底抹除。\"]},\n \"绝命死契\": {\"简介\":\"身缚古老违禁血契，逃避或违约即焚魂抹杀\",\"预警\":[\"胸口暗红契纹时隐时烫，宛若有一道冰冷视线昼夜盯紧一言一行。\",\"契纹蔓延至颈侧开始暗抽生机，警示严苛试炼与最后期限迫在眉睫。\",\"死契血光冲天引爆，血链贯穿经脉绞杀生机，唯有一搏破契或赴约方能活命。\"]},\n \"众怒公敌\": {\"简介\":\"因果招祸举世皆敌，大势交汇遭正邪合围必杀\",\"预警\":[\"坊间渐起抹黑主角的恶毒流言，原本中立的势力态度骤冷暗藏杀意。\",\"多方通缉令与高额悬赏贴满大城，四面眼线已开始封锁出城要道。\",\"风云突变之夜，正邪数位封号强敌齐至合围，绝杀大阵升空断绝一切退路。\"]},\n \"先天道胎\": {\"简介\":\"百脉自通契合天地至理，万法一触即融\"},\n \"紫气东来\": {\"简介\":\"鸿蒙紫气萦绕命宫，逢凶化吉且大势归心\"},\n \"太初龙髓\": {\"简介\":\"骨髓深藏一缕太古祖龙神韵，气血镇压万灵\"},\n \"万古兽祖\": {\"简介\":\"背负魂兽一族复兴气数，万兽共奉如神明\"},\n \"创世余泽\": {\"简介\":\"神魂沾染创世本源微光，神力生生不息\"},\n \"诸界道标\": {\"简介\":\"神识映照星海坐标，跨位面巡游无往不利\"},\n \"一剑破万法\": {\"简介\":\"锋芒纯粹无匹，以绝对锐意斩破繁复法则\"},\n \"轮回宿慧\": {\"简介\":\"灵魂深蕴百世磨砺底蕴，悟道破局超凡入圣\"},\n \"因果不沾\": {\"简介\":\"命数超脱尘网之外，推演诅咒与株连皆落空\"},\n \"混沌神魔躯\": {\"简介\":\"肉身兼容狂暴异种能量，吞吐百气皆化己用\"},\n \"生生造化体\": {\"简介\":\"体内暗涌无尽生命源泉，断骨重创顷刻回春\"},\n \"阴阳造化脉\": {\"简介\":\"血脉自成阴阳二气循环，极寒炽烈完美共济\"},\n \"神庭执律\": {\"简介\":\"言出隐合天宪威严，裁决邪祟与叛逆势如破竹\"},\n \"诸天奇缘客\": {\"简介\":\"命格偶通域外气数，易得跨界奇珍与异法点拨\"},\n \"无垢琉璃心\": {\"简介\":\"道心澄明纤尘不染，万般心魔邪祟触之自焚\"},\n \"帝皇祥云\": {\"简介\":\"气血交织命运祥云，趋吉避凶且血脉返祖不息\"},\n \"星海霸主命\": {\"简介\":\"气魄吞吐星河万里，统舰征伐与开疆无往不利\"},\n \"太虚古神体\": {\"简介\":\"体魄契合宇宙虚空本源，横渡绝域肉身不朽\"},\n \"剑心通明\": {\"简介\":\"心意澄澈如百炼青锋，兵刃攻伐感悟一日千里\"},\n \"九转玄功体\": {\"简介\":\"每一次破境宛若重锻筋骨，体魄气血层层暴涨\"},\n \"丹道宗师\": {\"简介\":\"深谙药理火候玄机，炼丹制药成色冠绝当世\"},\n \"阵锁乾坤\": {\"简介\":\"胸罗奇门阵道枢机，破禁困敌皆在谈笑之间\"},\n \"古兽返祖\": {\"简介\":\"体藏稀薄远古神兽遗脉，修为愈深真血愈醒\"},\n \"山海共主\": {\"简介\":\"兼具山林与瀚海霸主气度，水陆百族皆愿归心\"},\n \"伴生灵宝\": {\"简介\":\"降生或成道时伴生奇物胚胎，随主同修共长\"},\n \"神火铸魂\": {\"简介\":\"神魂经纯粹神火千锤百炼，凝练坚韧远胜同阶\"},\n \"神界星枢\": {\"简介\":\"命数与神界中枢隐隐呼应，最擅统筹大局调配元力\"},\n \"跨界神游\": {\"简介\":\"擅借虚空缝隙投射神念，洞察万界风起云涌\"},\n \"雷火金身\": {\"简介\":\"筋骨亲和狂暴雷火，越是酷烈轰击越能淬炼真身\"},\n \"天机一线\": {\"简介\":\"危局迷雾之中总现灵光，直指唯一破局生路\"},\n \"斗铠天成\": {\"简介\":\"血脉气机与有灵合金天然交融，斗铠温养神速\"},\n \"魂灵共主\": {\"简介\":\"识海温厚极具感召，高阶魂兽甘愿化灵生死相随\"},\n \"吞天噬元\": {\"简介\":\"血脉暗蕴归墟鲸吞之性，可化敌方散逸能量补己\"},\n \"浩然正气\": {\"简介\":\"胸养天地至刚浩然之气，诸邪辟易万鬼莫侵\"},\n \"太阴冰魄\": {\"简介\":\"血脉流淌太阴清冷本源，冰寒控场臻至极致门槛\"},\n \"大日金乌脉\": {\"简介\":\"体内奔涌煌煌大日真火，焚邪破障霸烈无双\"},\n \"国士无双\": {\"简介\":\"才略气度折服庙堂，极易获一国或联邦倾力托举\"},\n \"虚空行者\": {\"简介\":\"体魄亲和空间涟漪，瞬移闪避与破空潜行天成\"},\n \"血海不枯\": {\"简介\":\"脏腑造血生机磅礴如海，持久鏖战越打越盛\"},\n \"星舰统帅\": {\"简介\":\"天生的立体星战大脑，驾舰统群洞察全局死角\"},\n \"音律入圣\": {\"简介\":\"琴箫歌咏皆载神韵，既能抚平道心亦可乱敌神魂\"},\n \"万法归宗眼\": {\"简介\":\"双瞳直窥能量流转本质，拆招破技快人一步\"},\n \"气吞万里\": {\"简介\":\"王者霸气浑然天成，正面对决先夺敌方三分胆魄\"},\n \"福地洞天主\": {\"简介\":\"命数易掌一方秘境宝地，坐拥源源不断修行资粮\"},\n \"法言天宪\": {\"简介\":\"神念吐字暗引天地律令，一言既出法则随行\"},\n \"不屈战魂\": {\"简介\":\"伤势愈重斗志愈炽，绝不向任何强权威压跪伏\"},\n \"天锻雷感\": {\"简介\":\"落锤深合金属脉搏，沟通元素法则事半功倍\"},\n \"深海霸血\": {\"简介\":\"流淌远洋顶级霸主血统，瀚海深渊皆为主场\"},\n \"净渊圣芒\": {\"简介\":\"气血魂力自带涤秽微芒，专克异界吞噬魔物\"},\n \"御剑乘风\": {\"简介\":\"深得蜀山修真御器之妙，千里飞剑取敌要害\"},\n \"双甲奇才\": {\"简介\":\"精擅斗铠与重型机甲联动，双甲流操控出神入化\"},\n \"暗器百解\": {\"简介\":\"手法暗器与机括拆装炉火纯青，诡道奇袭防不胜防\"},\n \"古树亲眷\": {\"简介\":\"气息深得神木古树喜爱，沐浴生命本源厚赐\"},\n \"龙威凛然\": {\"简介\":\"血脉透出纯正真龙威严，龙族秘境与大比占尽先机\"},\n \"神官巡天\": {\"简介\":\"恪守天条巡狩星域，追缉叛神与整肃位面老练果决\"},\n \"神厨百味\": {\"简介\":\"以厨入道融七情于刀火，珍馐一席可动封号诸神\"},\n \"紫极神瞳\": {\"简介\":\"双目朝纳紫气凝练神光，堪破迷妄兼修瞳术绝杀\"},\n \"玄玉百毒手\": {\"简介\":\"双掌温润如玄玉坚不可摧，隔绝剧毒寒热侵袭\"},\n \"赌石天眼\": {\"简介\":\"神识触石即感内蕴宝光，原石盲盒切涨十拿九稳\"},\n \"泰坦巨力脉\": {\"简介\":\"承袭大地泰坦神猿血韵，掌控重力且拳碎山岳\"},\n \"凤凰涅槃血\": {\"简介\":\"血脉深藏浴火重生灵性，绝境重创反引真火蜕变\"},\n \"幽冥鬼影步\": {\"简介\":\"踝骨奇轻身形飘忽如鬼魅，贴身游斗难觅真身\"},\n \"星相占卜师\": {\"简介\":\"仰观星象俯察气机，善引星光之力辅助控场\"},\n \"魂导炮神\": {\"简介\":\"精通重型魂导火炮阵列，火力倾泻精准而狂暴\"},\n \"皇族贵胄\": {\"简介\":\"天生帝王将相龙虎气派，统御臣属与联姻结盟极顺\"},\n \"百战宿将\": {\"简介\":\"尸山血海磨出铁血统帅命，治军守城稳若泰山\"},\n \"兽神赐印\": {\"简介\":\"身怀顶级凶兽善意烙印，出入兽域获大佬照拂\"},\n \"符箓奇门\": {\"简介\":\"通晓封存能量于玉符灵纸之术，临敌底牌层出不穷\"},\n \"冰肌玉骨\": {\"简介\":\"肌骨莹润无垢不留疤痕，驻颜抗毒且经脉通透\"},\n \"狂战血怒\": {\"简介\":\"战血一沸痛感顿消，攻速与撕裂力随血气节节攀升\"},\n \"灵植催生\": {\"简介\":\"指尖流溢温和生机，培育灵草仙植年份增长飞快\"},\n \"海魂亲眷\": {\"简介\":\"深获海洋气数眷顾，远航渡海风平浪静奇遇频生\"},\n \"神念分身\": {\"简介\":\"识海精擅一念二分之术，双线行事探险稳妥无比\"},\n \"古墓寻幽\": {\"简介\":\"专通上古遗迹秘窟门道，避开绝杀禁制满载而归\"},\n \"重瞳破障\": {\"简介\":\"天生双瞳叠影异相，自带精神威慑与慢放视界\"},\n \"龙骑合契\": {\"简介\":\"与巨龙或顶级坐骑心灵相通，合体冲锋威震星海\"},\n \"星辰锻骨\": {\"简介\":\"骨骼暗合周天星斗节律，接引星光淬体坚韧非凡\"},\n \"七情入道\": {\"简介\":\"喜怒哀惧皆化精神锋芒，善引对手情绪失控破防\"},\n \"化腐为奇\": {\"简介\":\"擅从残篇废器中悟出妙用，冷门旧物到手即放异彩\"},\n \"凶威震煞\": {\"简介\":\"眸藏太古凶兽戾煞，一声怒吼震溃猎魂敌胆\"},\n \"信仰金身\": {\"简介\":\"体魄可聚万民敬仰愿力，化作金辉护盾抵御重创\"},\n \"隐宗少主\": {\"简介\":\"身承隐世秘宗衣钵气数，绝学护道底牌深厚\"},\n \"雷霆极速\": {\"简介\":\"神经反应快若奔雷掣电，先手突袭无人能及\"},\n \"元素剥离\": {\"简介\":\"天生掌控元素排斥律动，善瓦解敌方属性凝聚\"},\n \"机甲通灵\": {\"简介\":\"驾驭魂导机甲如使臂指，过载微操得心应手\"},\n \"辟谷清修\": {\"简介\":\"餐风饮露即可维持生机，绝境闭关不虑断粮\"},\n \"观气辨人\": {\"简介\":\"善察生灵气血善恶虚实，邪修伪装一眼看穿\"},\n \"敛魂假死\": {\"简介\":\"危急关头可锁死心脉生机，瞒过强敌借尸脱困\"},\n \"寒暑不侵\": {\"简介\":\"体温恒定气血自调，酷寒火山皆如履春郊\"},\n \"拟态亲和\": {\"简介\":\"极擅借拟态修炼场参悟，学院进修效率傲视同辈\"},\n \"星际领航\": {\"简介\":\"深通太空跃迁与乱流航道，星海远航稳避陨石暗涡\"},\n \"兽潮统御\": {\"简介\":\"咆哮号令极具威慑调度力，驱策群兽进退有度\"},\n \"蜕鳞换羽\": {\"简介\":\"每隔数载可褪旧甲生新鳞，祛除沉疴暗伤再添防御\"},\n \"神域园丁\": {\"简介\":\"打理神域仙植灵泉井井有条，自家洞府元力浓郁\"},\n \"神念织网\": {\"简介\":\"神识细密交织如天罗，防备潜入与隔空传音极佳\"},\n \"雷音叱咤\": {\"简介\":\"中气浑厚声若奔雷，吐气开声可震破幻术敌胆\"},\n \"剑丸暗藏\": {\"简介\":\"丹田温养一枚浓缩奇金剑丸，关键时刻暴起穿心\"},\n \"暗拍行家\": {\"简介\":\"熟稔各大拍场黑市规矩，匿名竞宝与销赃滴水不漏\"},\n \"龙血沸脉\": {\"简介\":\"体内流淌一缕躁动亚龙精血，爆发冲锋势如破竹\"},\n \"清风羽骨\": {\"简介\":\"骨骼中空轻韧似神禽，御风滑翔与高空变向极灵\"},\n \"百草医心\": {\"简介\":\"仁心精湛通晓经络医理，调理武魂暗伤妙手回春\"},\n \"铁壁守御\": {\"简介\":\"守势沉稳滴水不漏，护佑同伴时防御潜能倍增\"},\n \"福泽同袍\": {\"简介\":\"自带旺队祥和气场，与人组队历练伤亡少收获丰\"},\n \"宗门柱石\": {\"简介\":\"天生的宗门中流砥柱，处理宗务与传功育徒井然有序\"},\n \"破禁灵指\": {\"简介\":\"指尖触感敏锐绝伦，开锁破阵拆解机关弹指可成\"},\n \"血契共生\": {\"简介\":\"极擅缔结平等共生血契，人兽搭档休戚与共互哺修为\"},\n \"阴影亲和\": {\"简介\":\"血脉亲近幽暗角落，阴影之中疗伤隐匿俱得加成\"},\n \"雷霆淬脉\": {\"简介\":\"经脉内壁覆有微弱电弧，魂力奔涌迅猛且抗麻痹\"},\n \"古卷通译\": {\"简介\":\"博古通今善辨残碑密文，冷门秘辛一读即懂\"},\n \"军团荣耀\": {\"简介\":\"军旅气数亨通，投身边军舰队极易立功授勋\"},\n \"食铁奇胃\": {\"简介\":\"胃囊能熔炼稀有矿石金属，化金石精华为鳞爪锋芒\"},\n \"海渊潜行\": {\"简介\":\"适应深海幽暗水压，水下敛息猎杀无声无迹\"},\n \"清心寡欲\": {\"简介\":\"不为财色虚名所动，魅惑利诱与贪念陷阱皆无效\"},\n \"绝路奇兵\": {\"简介\":\"思维跳脱常规套路，逆境总出神鬼莫测奇招\"},\n \"斗天猎手\": {\"简介\":\"外勤任务嗅觉精准，清剿高危目标总获丰厚战利\"},\n \"风灵亲眷\": {\"简介\":\"周身常伴轻灵微风，听风辨位且箭术身法俱增\"},\n \"古器共鸣\": {\"简介\":\"易得蒙尘古器认主，激发前人遗留器魂余威\"},\n \"红颜知己\": {\"简介\":\"待人真挚温和，易得才女佳人或俊彦倾心相助\"},\n \"百脉俱通\": {\"简介\":\"奇经八脉天生宽阔顺畅，修习玄天功等内功极快\"},\n \"巡猎神卫\": {\"简介\":\"久经神界战阵操演，结阵攻防与追踪缉拿扎实老练\"},\n \"大地脉动\": {\"简介\":\"双足踏地即连山岳厚势，下盘稳固且借地回气\"},\n \"幻雾迷踪\": {\"简介\":\"善借云雾水汽布设迷障，困敌隐退皆有奇效\"},\n \"千锻好手\": {\"简介\":\"锤感扎实稳健，百锻千锻提纯稀有金属很少失手\"},\n \"军阵先锋\": {\"简介\":\"沙场冲锋悍勇果敢，率小队破阵极易振奋士气\"},\n \"星网高手\": {\"简介\":\"虚拟战网对战意识一流，无伤磨炼实战经验极快\"},\n \"冬眠养元\": {\"简介\":\"擅借沉眠收敛消耗，疗愈重伤并稳步积攒年限\"},\n \"捕猎好手\": {\"简介\":\"深谙荒野追踪伏击之道，下风潜伏一击必中\"},\n \"神祠守庙人\": {\"简介\":\"与古老神祇庙宇有旧缘，虔诚驻留易得微弱神眷\"},\n \"筋骨柔韧\": {\"简介\":\"关节韧带柔若无骨，卸力挣脱束缚极为灵巧\"},\n \"药浴固本\": {\"简介\":\"懂得配伍强身药汤，日积月累夯实低中阶体魄\"},\n \"航海弄潮\": {\"简介\":\"识海图通洋流风向，远洋乘船不晕不迷颇得船家敬重\"},\n \"硬甲护背\": {\"简介\":\"脊背皮骨隐含坚甲血统，防备背后偷袭能力出众\"},\n \"急智善变\": {\"简介\":\"脑筋转得飞快，盘问露馅或突发尴尬总能圆场\"},\n \"重诺轻财\": {\"简介\":\"待友慷慨从不斤斤计较，危急时总有人肯还人情\"},\n \"魂导巧修\": {\"简介\":\"精于魂导器与机甲战地抢修，省钱耐用故障极少\"},\n \"烈血抗寒\": {\"简介\":\"北境耐寒血统遗传，风雪天作战手脚绝不僵硬\"},\n \"草木隐身\": {\"简介\":\"气息贴合林间花草，伏于丛林几与草木同色\"},\n \"耐毒胃腑\": {\"简介\":\"肠胃消化霸道强健，生冷杂食与微毒浆果皆可果腹\"},\n \"守口如瓶\": {\"简介\":\"嘴严心稳重密信，酷刑逼供与套话皆撬不开牙关\"},\n \"善结脚夫\": {\"简介\":\"车行船帮与驿站熟人多，赶路运货快捷又省心\"},\n \"苦修不辍\": {\"简介\":\"耐得住十年寒窗寂寞，日复一日打磨基本功\"},\n \"善识良驹\": {\"简介\":\"懂相马驯兽之道，代步骑乘与战宠调教得心应手\"},\n \"神界闲云\": {\"简介\":\"不慕神权派系倾轧，诸神政争中常能超然免祸\"},\n \"巡山灵觉\": {\"简介\":\"对领地陌生气味与金属寒气敏感，提前避开猎魂队\"},\n \"同门师兄缘\": {\"简介\":\"初入师门便讨师兄师姐欢心，切磋喂招倾囊相授\"},\n \"善藏私房\": {\"简介\":\"狡兔三窟惯留后手，遇劫被擒亦保得住核心底牌\"},\n \"呼吸绵长\": {\"简介\":\"肺活量惊人换气极缓，高原缺氧与毒烟环境耐受佳\"},\n \"审时度势\": {\"简介\":\"拿捏进退火候极准，见势不妙撤退果断绝不死撑\"},\n \"利爪破甲\": {\"简介\":\"指爪骨质锋利坚硬，近身撕扯轻甲盾牌颇具穿透\"},\n \"微光治愈\": {\"简介\":\"血脉带一丝柔和暖意，轻伤擦撞与魂力透支恢复快\"},\n \"官道通行\": {\"简介\":\"文书路引齐全合规，过关入城少遭税吏城卫故意刁难\"},\n \"猎环吉星\": {\"简介\":\"入林猎魂手气颇顺，易遇属性对口且落单的魂兽\"},\n \"沉稳下盘\": {\"简介\":\"腰马合一桩功极稳，硬接冲撞不易踉跄跌倒\"},\n \"记仇笃定\": {\"简介\":\"吃亏暗算牢记心底，再战旧敌招招专打对方痛处\"},\n \"市集淘金\": {\"简介\":\"爱逛旧货地摊杂铺，偶尔能以铜币淘到真玩意\"},\n \"善解人意\": {\"简介\":\"察言观色温和体贴，安抚受挫同伴颇有一套\"},\n \"步履轻健\": {\"简介\":\"脚力好不磨脚泡，日行百里山路依旧利索\"},\n \"睡眠香甜\": {\"简介\":\"沾枕即着少做恶梦，短睡两个时辰便满血复活\"},\n \"识草采菇\": {\"简介\":\"认得山野常见菌果草药，荒野露宿不愁鲜食伤药\"},\n \"嗓音洪亮\": {\"简介\":\"说话清亮穿透力强，嘈杂闹市与战场喊话字字入耳\"},\n \"针线修补\": {\"简介\":\"手巧善缝衣甲皮具，破损劲装披风转眼补得妥帖\"},\n \"善钓鱼虾\": {\"简介\":\"临水垂钓从不空军，静心养性兼得鲜美水产\"},\n \"记性极佳\": {\"简介\":\"见过的人脸与听过的名字过目不忘，极少认错失礼\"},\n \"生火露营\": {\"简介\":\"阴雨天亦能拢起干柴旺火，扎营选址避风又防虫\"},\n \"孩童缘佳\": {\"简介\":\"村镇孩童见之亲切不惧，常从童言里听得真消息\"},\n \"善吹口哨\": {\"简介\":\"哨音清脆多变，林间暗号联络与唤宠极为顺手\"},\n \"皮毛光亮\": {\"简介\":\"鳞羽皮毛顺滑洁净不沾泥垢，卖相极佳讨喜\"},\n \"储食习性\": {\"简介\":\"爱在领地树洞石缝藏灵果，饥荒养伤不缺口粮\"},\n \"神侍谨严\": {\"简介\":\"通晓神界典仪礼数，值守神殿与传宣法旨从无差池\"},\n \"云海拾星\": {\"简介\":\"漫步神界云海边缘，偶能拾得凝结的念力碎晶\"},\n \"善熬药粥\": {\"简介\":\"慢火熬煮药米羹粥极养脾胃，病后初愈调养最宜\"},\n \"字正腔圆\": {\"简介\":\"通晓各国方言官话与贵族口音，异乡行走不露生分\"},\n \"手稳善射\": {\"简介\":\"端弩持枪手臂不晃，制式诸葛神弩与射线枪准头佳\"},\n \"耐晒抗风\": {\"简介\":\"久经风吹日晒皮实耐造，烈日戈壁与海风不伤皮肤\"},\n \"善算账目\": {\"简介\":\"心算飞快账目分明，打理小队经费与工坊收支零差错\"},\n \"牙齿坚利\": {\"简介\":\"齿口咬合力强且坚硬耐磨，啃骨撕皮毫不费劲\"},\n \"夜宿警醒\": {\"简介\":\"浅眠留三分耳目，房门轻撬或帐外异响立刻睁眼\"},\n \"顺路捎带\": {\"简介\":\"远行常遇顺风车船或同行商队，省脚力又添照应\"},\n \"工读生韧劲\": {\"简介\":\"出身寒微手脚勤快，半工半读不卑不亢反惹师长惜才\"},\n \"毛发御寒\": {\"简介\":\"绒毛细密厚实锁温，冰水浸身甩干即暖\"},\n \"善辨真伪\": {\"简介\":\"对假银币、劣质药散与假徽章眼尖手准，不受小骗\"},\n \"邻里和睦\": {\"简介\":\"落脚安家极有人缘，街坊宿友乐意帮忙看门望风\"},\n \"攀援灵巧\": {\"简介\":\"十指抓握有力，攀树翻墙登悬崖敏捷稳当\"},\n \"茶道静神\": {\"简介\":\"懂烹茶品茗雅趣，一盏清茶助人宁神叙话\"},\n \"微末善缘\": {\"简介\":\"随手施恩不图回报，日后偶得意外善果回响\"},\n \"温润嗓音\": {\"简介\":\"声线清润悦耳极具感染力，歌咏劝慰令人如沐春风\"},\n \"经脉淤塞\": {\"简介\":\"数处正经天生滞涩狭窄，运功提速如逆水行舟\"},\n \"厄难随行\": {\"简介\":\"落脚之处易生祸乱，平静小城亦会突发灾劫\"},\n \"天机蒙蔽\": {\"简介\":\"灵觉灰暗如蒙迷雾，秘境择路与局势押注常走偏\"},\n \"血脉枯竭\": {\"简介\":\"祖脉稀薄且逐年衰退，气血恢复迟缓后劲不足\"},\n \"神识蒙尘\": {\"简介\":\"识海笼罩灰暗尘翳，精神感知迟钝且易遭幻术趁虚\"},\n \"道心微瑕\": {\"简介\":\"昔年惨败或亏心旧事留痕，遇同源威压易生怯意\"},\n \"因果缠身\": {\"简介\":\"欠下多桩沉重人情旧账，每逢紧要关头必被催讨\"},\n \"走火隐患\": {\"简介\":\"体内异种魂力暗流冲突，急怒强攻易引真气逆行\"},\n \"狂兽失智\": {\"简介\":\"兽性凶戾压过灵智，受伤流血极易陷入敌我不分狂暴\"},\n \"器毁人伤\": {\"简介\":\"命格克器，随身兵刃魂导器与斗铠极易过载崩裂\"},\n \"下界反噬\": {\"简介\":\"位面法则极端排斥真身，稍动神威即引天雷反震\"},\n \"寒毒入髓\": {\"简介\":\"骨髓深伏万年阴寒陈毒，风雪入夜则四肢僵冷刺骨\"},\n \"贪食暴饮\": {\"简介\":\"气血代谢异常亢进，半日不进厚食便头昏力乏\"},\n \"化形破绽\": {\"简介\":\"化形重修难掩兽瞳鳞痕，情绪激荡即露魂兽马脚\"},\n \"香火断绝\": {\"简介\":\"下界道统覆灭信徒凋零，再无半分凡间念力供养\"},\n \"怀璧招贼\": {\"简介\":\"随身宝光难掩风声易走，偶得奇珍必引饿狼觊觎\"},\n \"孤高招忌\": {\"简介\":\"锋芒清傲不善逢迎，在学院官场极易遭权贵穿小鞋\"},\n \"杀孽缠心\": {\"简介\":\"手下亡魂怨气郁结眉心，夜深冥想常闻凄厉哭嚎\"},\n \"领地招灾\": {\"简介\":\"栖息巢穴总撞天灾人祸，难守一处安生百年老窝\"},\n \"冤魂索债\": {\"简介\":\"家族传承武魂背负先辈血孽，遇特定仇族必遭死磕\"},\n \"睡眠梦魇\": {\"简介\":\"入睡必堕光怪陆离凶梦，醒来精神倦怠冷汗淋漓\"},\n \"兽核自毁\": {\"简介\":\"体内兽核狂暴失衡，四载之内必引能量坍缩爆体\",\"预警\":[\"静卧时胸腹兽核偶发灼热悸动，吐纳气流夹杂紊乱火星。\",\"兽核裂响日夜清晰可闻，体表鳞毛下隐现失控溢出的刺目血芒。\",\"四载大限届满，兽核轰然向内坍缩狂暴炸裂，毁灭洪流瞬间吞没全身。\"]},\n \"神格凋零\": {\"简介\":\"神格本源持续枯萎剥落，两年期满跌落凡尘魂飞魄散\",\"预警\":[\"背后神环光晕偶有暗淡闪烁，指尖萦绕的法则丝线悄然断裂两根。\",\"神装表面灵光大片剥落，神格深处传出腐木朽坏般的死寂寒意。\",\"两载期满之刻，背后神环寸寸崩碎成烟，枯竭神魂即将彻底消散天地。\"]},\n \"时空迷失\": {\"简介\":\"身缠错乱时空裂痕，大限一至将被乱流强行扯入虚无\",\"预警\":[\"身影在日光下偶有刹那虚幻重影，手边小物无故消失于空。\",\"周身不时裂开漆黑细缝传出恐怖吸力，双足离地时常觉失重飘移。\",\"三载期满，狂暴时空乱流当头撕开巨口，无匹吸力欲将此身绞成虚无齑粉。\"]},\n \"五衰临身\": {\"简介\":\"修仙大劫天人五衰缠体，三十五岁生辰精气神尽绝\",\"预警\":[\"鬓角无故添上数缕枯白霜发，清晨吐纳偶觉胸中暮气沉沉。\",\"五衰败象渐显，随身灵草佩花数日即枯，周身生机急速流逝。\",\"三十五岁生辰降临，五脏六腑生机同时熄灭，血肉急速干瘪将化枯骨。\"]},\n \"原罪反噬\": {\"简介\":\"神魂沾染狂暴原罪恶念，失控期满沦为毁灭疯魔\",\"预警\":[\"神念深处常泛起无名妒火与暴怒，眼角偶掠过一抹妖异暗紫。\",\"原罪低语震耳欲聋，神力染上毁灭戾气，几番险些对亲近之人痛下杀手。\",\"九百日大限一到，原罪黑火彻底焚尽神智，执法审判雷光已自九天劈落。\"]},\n \"血脉石化\": {\"简介\":\"远古灰岩诅咒潜伏血脉，四肢逐寸僵硬终化顽石\",\"预警\":[\"夜半醒来觉指尖冰硬麻木，皮肤表层隐约浮现细小灰白石纹。\",\"小腿与前臂半数覆上沉重石壳，弯曲关节时发出刺耳摩擦脆响。\",\"二十八岁生辰至，灰白石斑瞬间爬满胸膛锁死心跳，整具躯体即将彻底化石。\"]},\n \"黑洞噬神\": {\"简介\":\"神核烙上宇宙黑洞引力印，神力外泄不止终被吞没\",\"预警\":[\"神核周围光线微微弯曲，吐纳间总觉有一股阴冷吸力暗扯本源。\",\"胸前浮现漆黑旋涡印记，周遭天地元力尚未入体便被扯碎吞没。\",\"黑洞死印全面坍缩爆发，恐怖引力将神躯寸寸扯向无底黑暗深渊。\"]},\n \"深渊寄宿\": {\"简介\":\"心脉暗种深渊位面魔种，破入高阶即破膛夺躯\",\"预警\":[\"心口皮肤下偶有黑气游走，斩杀生灵时魔种传出贪婪欢愉悸动。\",\"血液渐染诡异灰黑，梦中频见一百零八层深渊魔域的猩红呼唤。\",\"破关刹那魔种长出利刺撕裂心房，狂暴深渊魔气直冲脑海欲彻底抹杀意识。\"]},\n \"深红同化\": {\"简介\":\"血肉混入不死深红粒子，五百日内将被母体强行回收\",\"预警\":[\"指尖流出的鲜血隐现诡异暗红晶芒，耳畔偶闻遥远星空的母体呼唤。\",\"半边肩背血肉渐趋能量化，神智时常陷入吞噬万物的冰冷漠然。\",\"五百日大限已至，全身血肉骤然沸腾分解成猩红光雾，即将被隔空抽走湮灭。\"]},\n \"丹田碎裂\": {\"简介\":\"气海丹田曾受致命重创濒碎，两年内不补必废亡\",\"预警\":[\"小腹丹田常感隐隐坠痛，收功吐气时偶有一丝血腥味涌上喉头。\",\"丹田内魂力旋涡歪斜欲散，稍一提气便痛得冷汗湿透重衣。\",\"两年期满，丹田壁障轰然寸断，毕生魂力化作乱刃瞬间绞碎五脏生机。\"]},\n \"冰族天残\": {\"简介\":\"传承凄美极寒血脉诅咒，二十六岁本源冻绝而逝\",\"预警\":[\"每次收起武魂后指尖结霜久久不化，体温比常人低上数分。\",\"双眸与长发渐染霜雪惨白，心脉跳动微弱如冬夜残烛。\",\"二十六岁生辰落雪之刻，心头最后一滴热血凝成玄冰，生机彻底封冻。\"]},\n \"血月献祭\": {\"简介\":\"生辰八字被邪教大阵锁作祭品，一年半血月夜抽魂\",\"预警\":[\"每逢十五月圆便心慌气短，影子里偶尔多出一道扭曲血影。\",\"邪教追捕小队四处出没紧逼，眉心浮现洗不掉的暗红祭祀咒文。\",\"血月悬空大限夜，万里邪阵隔空锁死魂海，凄厉鬼爪正将神魂硬生生扯出躯壳。\"]},\n \"天魔解体\": {\"简介\":\"先祖曾施禁术遗祸血脉，四十岁气血逆爆解体\",\"预警\":[\"剧烈交手后皮肤下偶现蛛网状细碎血丝，久久难以消退。\",\"周身大穴时常鼓胀欲裂，稍一发力毛孔便渗出细密血珠。\",\"四十岁大限临头，全身气血如脱缰狂龙逆冲炸裂，肉身即将寸寸解体。\"]},\n \"猎神必杀\": {\"简介\":\"名字登上传灵或武魂殿必猎榜首，大成之日强者合围\",\"预警\":[\"栖息林区外围频现高阶探测魂导波与精锐斥候潜伏窥探痕迹。\",\"多座大城密调重型锁魂网与弑神重武器，合围铁桶正悄然收紧。\",\"雷劫刚散气血见底刹那，四面锁空大阵骤起，数道绝世杀招同时当头轰落。\"]},\n \"龙怨蚀骨\": {\"简介\":\"误染万龙墓地滔天死怨，三载不化则骨融魂销\",\"预警\":[\"阴冷之夜关节隐隐酸痛，耳边仿佛回荡着远古巨龙悲怆低吟。\",\"全身骨骼日渐轻脆剧痛，体表浮现灰败死气，寻常药石毫无起色。\",\"三年期满，万龙死怨化作黑炎自骨髓深处燃起，欲将浑身骸骨连同魂魄蚀尽。\"]},\n \"神考抹杀\": {\"简介\":\"误触残缺古神严苛黑考，逾期未过即降神雷抹杀\",\"预警\":[\"眉心暗金烙印偶发滚烫刺痛，脑海中回响冷漠无情的倒计催促。\",\"神考死印转为刺目血红，每次歇息皆受法则鞭挞，神魂摇摇欲坠。\",\"大限最后一刻已到，眉心血印轰然炸开，无情古神裁决之力直贯灵台抹杀。\"]},\n \"邪塔锁魂\": {\"简介\":\"一缕分魂曾落死神塔底，大劫发作主魂被强扯入塔\",\"预警\":[\"午夜惊醒偶觉胸膛空落，仿佛魂魄深处被一根无形细线遥遥拽动。\",\"识海缺口剧痛加剧，远处天际隐现惨白怨灵哀嚎与邪塔森冷吸力。\",\"招魂邪阵全力发动，无形铁链自虚空探出锁死主魂，欲将其彻底拽出识海吞没。\"]}\n};\n\n/* 斗罗正文本体（ADR 0022）：象牙暖白 / 极简白 / 光学棱镜三套独立正文画卷 + 右上角 Aa 阅读控件。\n * 只管“文字 → 节点”与画卷外观/偏好；宿主（楼层脚本）负责取严格行首单行 <content>、取变量、流式挂载。\n * window.DLProse = { build, has, look, getPrefs, setPrefs, THEMES, themeOf, pure }\n */\n(function () {\n  'use strict';\n  const SVGNS = 'http://www.w3.org/2000/svg';\n  const PREFS_KEY = 'dl-prose:v1';\n  const THEMES = ['ivory', 'minimal', 'prism'];\n  const FONTS = ['serif', 'sans', 'kai'];\n  const MOTIONS = ['full', 'reduced', 'off'];\n  const QUOTES = ['single', 'double', 'off'];\n  const HERO_ALIGNS = ['left', 'right'];\n  const SAY_STYLES = ['editorial', 'classic'];\n  const BUB_THEMES = ['shouzha', 'zhongduan', 'senlin', 'hai', 'xing', 'liu', 'bing', 'lei', 'sheng'];\n  const DEFAULT_PREFS = { theme: 'ivory', fontSize: 15, font: 'serif', motion: 'full', nativeBg: false, avatarSize: 64, quote: 'single', heroAlign: 'left', sayStyle: 'editorial' };\n\n  function fallbackBubbleTheme(stat) {\n    const part = stat && stat.时空 && stat.时空.当前部;\n    return part === '斗3' || part === '斗4' ? 'zhongduan' : 'shouzha';\n  }\n\n  function setAttrs(el, attrs) {\n    for (const k in attrs || {}) {\n      const v = attrs[k];\n      if (v == null || v === false) continue;\n      if (k === 'class') el.setAttribute('class', v);\n      else if (k === 'text') el.textContent = v;\n      else if (k === 'style') { for (const p in v) if (v[p] != null) el.style.setProperty(p, v[p]); }\n      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);\n      else el.setAttribute(k, v === true ? '' : v);\n    }\n  }\n  function add(el, kids) {\n    for (const c of kids.flat(Infinity)) {\n      if (c == null || c === false || c === '') continue;\n      el.append(c.nodeType ? c : document.createTextNode(String(c)));\n    }\n    return el;\n  }\n  const h = (tag, attrs, ...kids) => { const el = document.createElement(tag); setAttrs(el, attrs); return add(el, kids); };\n  const sv = (tag, attrs, ...kids) => { const el = document.createElementNS(SVGNS, tag); setAttrs(el, attrs); return add(el, kids); };\n  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n  const entries = (o) => Object.entries(o && typeof o === 'object' ? o : {});\n  const SEP = /[\\s·•・.\\-_]/u;\n\n  /* ═══════════════ 0. 独立正文偏好管理（与状态栏彻底解耦） ═══════════════ */\n  function normPrefs(raw) {\n    const o = raw && typeof raw === 'object' ? raw : {};\n    const fs = Number(o.fontSize);\n    const av = Number(o.avatarSize);\n    return {\n      theme: THEMES.includes(o.theme) ? o.theme : DEFAULT_PREFS.theme,\n      fontSize: Number.isFinite(fs) ? clamp(Math.round(fs), 13, 20) : DEFAULT_PREFS.fontSize,\n      font: FONTS.includes(o.font) ? o.font : DEFAULT_PREFS.font,\n      motion: MOTIONS.includes(o.motion) ? o.motion : DEFAULT_PREFS.motion,\n      nativeBg: Boolean(o.nativeBg),\n      avatarSize: Number.isFinite(av) ? clamp(Math.round(av), 40, 96) : DEFAULT_PREFS.avatarSize,\n      quote: QUOTES.includes(o.quote) ? o.quote : DEFAULT_PREFS.quote,\n      heroAlign: HERO_ALIGNS.includes(o.heroAlign) ? o.heroAlign : DEFAULT_PREFS.heroAlign,\n      sayStyle: SAY_STYLES.includes(o.sayStyle) ? o.sayStyle : DEFAULT_PREFS.sayStyle,\n    };\n  }\n  function detectNativeSurface() {\n    try {\n      if (typeof document === 'undefined' || typeof window === 'undefined' || !window.getComputedStyle) return 'dark';\n      const hostEl = document.querySelector('#chat .mes_text') || document.getElementById('chat') || document.getElementById('pv-app') || document.body;\n      if (!hostEl) return 'dark';\n      const pv = hostEl.closest && hostEl.closest('[data-chat]');\n      if (pv && (pv.dataset.chat === 'light' || pv.dataset.chat === 'dark')) return pv.dataset.chat;\n      const m = /rgba?\\(\\s*([\\d.]+)[\\s,]+([\\d.]+)[\\s,]+([\\d.]+)/u.exec(window.getComputedStyle(hostEl).color || '');\n      if (!m) return 'dark';\n      return (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255 > 0.5 ? 'dark' : 'light';\n    } catch (_) { return 'dark'; }\n  }\n  let memPrefs = null;\n  let storageBroken = false;\n  function getPrefs() {\n    if (!storageBroken) {\n      try {\n        if (typeof localStorage !== 'undefined') {\n          const s = localStorage.getItem(PREFS_KEY);\n          if (s) return normPrefs(JSON.parse(s));\n        }\n      } catch (_) { storageBroken = true; }\n    }\n    return Object.assign({}, memPrefs || DEFAULT_PREFS);\n  }\n  function syncToolbarDom(wrap, p) {\n    if (!wrap || !p) return;\n    const pop = wrap.querySelector(':scope > .dlp-ctrl-pop');\n    if (!pop) return;\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"theme\"]')) {\n      const v = String(b.dataset.k === p.theme);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"bg\"]')) {\n      const v = String((b.dataset.bg === 'native') === !!p.nativeBg);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"font\"]')) {\n      const v = String(b.dataset.k === p.font);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"motion\"]')) {\n      const v = String(b.dataset.k === p.motion);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"say-style\"]')) {\n      const v = String(b.dataset.k === p.sayStyle);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"quote\"]')) {\n      const v = String(b.dataset.k === p.quote);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"hero-align\"]')) {\n      const v = String(b.dataset.k === p.heroAlign);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    const fsLabel = pop.querySelector('[data-dlp-fs-lbl]');\n    const fsSlider = pop.querySelector('input[data-dlp-act=\"fs-range\"]');\n    const fsTxt = p.fontSize + 'px';\n    if (fsLabel && fsLabel.textContent !== fsTxt) fsLabel.textContent = fsTxt;\n    if (fsSlider && fsSlider.value !== String(p.fontSize)) fsSlider.value = String(p.fontSize);\n    const avLabel = pop.querySelector('[data-dlp-av-lbl]');\n    const avSlider = pop.querySelector('input[data-dlp-act=\"av-range\"]');\n    const avTxt = p.avatarSize + 'px';\n    if (avLabel && avLabel.textContent !== avTxt) avLabel.textContent = avTxt;\n    if (avSlider && avSlider.value !== String(p.avatarSize)) avSlider.value = String(p.avatarSize);\n  }\n  function syncAllControls(prefs) {\n    if (typeof document === 'undefined') return;\n    if (document.documentElement.dataset.dlpRoot !== prefs.theme) document.documentElement.dataset.dlpRoot = prefs.theme;\n    if (prefs.nativeBg) {\n      if (document.documentElement.dataset.dlpBg !== 'native') document.documentElement.dataset.dlpBg = 'native';\n    } else if (document.documentElement.dataset.dlpBg != null) {\n      delete document.documentElement.dataset.dlpBg;\n    }\n    const hostSurf = detectNativeSurface();\n    if (document.documentElement.dataset.dlpHost !== hostSurf) document.documentElement.dataset.dlpHost = hostSurf;\n    const surf = prefs.nativeBg ? hostSurf : (prefs.theme === 'prism' ? 'dark' : 'light');\n    const fsVal = prefs.fontSize + 'px', avVal = prefs.avatarSize + 'px';\n    for (const box of document.querySelectorAll('[data-dlp-theme]')) {\n      if (box === document.documentElement) continue;\n      if (box.dataset.dlpTheme !== prefs.theme) box.dataset.dlpTheme = prefs.theme;\n      if (box.dataset.dlpFont !== prefs.font) box.dataset.dlpFont = prefs.font;\n      if (box.dataset.dlpMotion !== prefs.motion) box.dataset.dlpMotion = prefs.motion;\n      if (box.dataset.dlpQuote !== prefs.quote) box.dataset.dlpQuote = prefs.quote;\n      if (box.dataset.dlpHero !== prefs.heroAlign) box.dataset.dlpHero = prefs.heroAlign;\n      if (box.dataset.dlpSay !== prefs.sayStyle) box.dataset.dlpSay = prefs.sayStyle;\n      if (box.dataset.dlpSurface !== surf) box.dataset.dlpSurface = surf;\n      if (box.dataset.dlpHost !== hostSurf) box.dataset.dlpHost = hostSurf;\n      if (prefs.nativeBg) { if (box.dataset.dlpBg !== 'native') box.dataset.dlpBg = 'native'; }\n      else if (box.dataset.dlpBg != null) delete box.dataset.dlpBg;\n      if (box.style.getPropertyValue('--dlp-fs') !== fsVal) box.style.setProperty('--dlp-fs', fsVal);\n      if (box.style.getPropertyValue('--dlp-av') !== avVal) box.style.setProperty('--dlp-av', avVal);\n      const ctrl = box.querySelector(':scope > .dlp-ctrl');\n      if (ctrl) syncToolbarDom(ctrl, prefs);\n    }\n  }\n  function setPrefs(patch) {\n    const next = normPrefs(Object.assign(getPrefs(), patch || {}));\n    memPrefs = next;\n    try {\n      if (typeof localStorage !== 'undefined') {\n        localStorage.setItem(PREFS_KEY, JSON.stringify(next));\n        storageBroken = false;\n      }\n    } catch (_) { storageBroken = true; }\n    syncAllControls(next);\n    try {\n      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {\n        window.dispatchEvent(new CustomEvent('dl-prose-prefs-changed', { detail: next }));\n        window.dispatchEvent(new CustomEvent('dlp-prefs-changed', { detail: next }));\n      }\n    } catch (_) { /* ignore */ }\n    return next;\n  }\n\n  /* ═══════════════ 1. 数字、年限、魂环取色 ═══════════════ */\n  const DIGIT = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };\n  const UNIT = { 十: 10, 百: 100, 千: 1000 };\n  const half = (t) => String(t == null ? '' : t).replace(/[０-９]/gu, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));\n  function cnNumber(text) {\n    const s = half(text).replace(/[,，\\s]/gu, '');\n    if (!s) return null;\n    const m = /^(\\d+(?:\\.\\d+)?)(十万|百万|千万|万|千|百|亿)?$/u.exec(s);\n    if (m) return Math.round(parseFloat(m[1]) * ({ 百: 100, 千: 1e3, 万: 1e4, 十万: 1e5, 百万: 1e6, 千万: 1e7, 亿: 1e8 }[m[2]] || 1));\n    let total = 0, section = 0, num = 0;\n    for (const ch of s) {\n      if (ch in DIGIT) num = DIGIT[ch];\n      else if (ch in UNIT) { section += (num || 1) * UNIT[ch]; num = 0; }\n      else if (ch === '万') { total += (section + num || 1) * 1e4; section = 0; num = 0; }\n      else if (ch === '亿') { total = (total + section + num || 1) * 1e8; section = 0; num = 0; }\n      else return null;\n    }\n    return total + section + num;\n  }\n  const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];\n  const cnOrdinal = (n) => (n >= 1 && n <= 10 ? CN[n] : n > 10 && n < 20 ? '十' + CN[n - 10] : String(n));\n  function yearsOf(text) {\n    const s = half(text).replace(/\\s+/gu, '');\n    if (!s) return null;\n    if (/神级|神赐/u.test(s)) return { years: null, god: true };\n    const m = /^(?:约|近|逾|超过|将近|大约)?([0-9.,，零〇一二两三四五六七八九十百千万亿]+)(?:余|多)?年/u.exec(s);\n    const n = m ? cnNumber(m[1]) : null;\n    return n ? { years: n, god: false } : null;\n  }\n  function fmtYears(n) {\n    if (n == null) return '';\n    if (n >= 1e4) return String(+(n / 1e4).toFixed(n % 1e4 ? 1 : 0)) + ' 万年';\n    return n.toLocaleString('en-US') + ' 年';\n  }\n\n  const RP = createRingPalette();\n  const BAND_WORD = { 白: '十年', 黄: '百年', 紫: '千年', 黑: '万年', 红: '十万年', 金: '百万年' };\n  function ringLook(r) {\n    const y = r && typeof r.年限 === 'number' ? r.年限 : null;\n    const want = r ? (r.魂环颜色 != null ? r.魂环颜色 : r.特殊色) : null;\n    if (!r || (y == null && !want && !r.神级 && !r.凶兽)) return { color: null, gold: 0, band: '', dark: false, years: y, stops: [], glow: null, rainbow: false };\n    const o = RP.look(r);\n    const band = o.custom ? (/^#/u.test(o.name) ? '异色' : o.name + (/色$/u.test(o.name) ? '' : '色')) : o.name === '神级' ? '神级' : o.name === '橙金' ? '凶兽' : BAND_WORD[o.name] || o.name;\n    return { color: o.main, gold: o.gold, band, dark: o.dark, years: y, stops: o.stops, glow: o.hint > 0.15 ? o.glow : null, rainbow: o.rainbow };\n  }\n  const topRing = (rings) => rings.reduce((best, r) => {\n    const rank = (x) => (x.神级 ? 1e12 : x.凶兽 ? 1e10 : typeof x.年限 === 'number' ? x.年限 : x.魂环颜色 || x.特殊色 ? 1e9 : 0);\n    return !best || rank(r) >= rank(best) ? r : best;\n  }, null);\n\n  /* ═══════════════ 2. 拆分：文字 → 结构化段（保留外部预设标签与代码块掩码） ═══════════════ */\n  const TAGS = ['story', 'scene', 'skill'];\n  const TAG_OPEN = /<(story|scene|skill)\\s*>/giu;\n  const NAME_BODY = '[^{}\\\\n「」『』“”\"\\'：:，,。！？!?<>=;/\\\\\\\\]{1,16}?';\n  const MOOD_BODY = '[^()（）\\\\n「」『』“”\"\\'{}]{1,20}?';\n  const SAY_START = new RegExp(`^[ \\\\t]*\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}[ \\\\t]*(?:[(（]\\\\s*(${MOOD_BODY})\\\\s*[)）])?[ \\\\t]*[：:]?[ \\\\t]*(?=[「“\"『])`, 'u');\n  const NAME_ONLY = new RegExp(`^[ \\\\t]*\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}[ \\\\t]*(?:[(（][^()（）\\\\n「」『』“”\"'{}]{0,20}[)）]?)?[ \\\\t]*[：:]?[ \\\\t]*$`, 'u');\n  const VOICE_OPEN = /<inner_voice\\b([^<>]*)>/giu;\n  const VOICE_HALF = /^<\\/?(?:i(?:n(?:n(?:e(?:r(?:_(?:v(?:o(?:i(?:c(?:e)?)?)?)?)?)?)?)?)?)?)?$|^<inner_voice\\b[^>\\n]*$/u;\n  const INLINE_NAME = `(?<!\\\\{)\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}(?!\\\\})`;\n  const CLOSE_OF = { '「': '」', '『': '』', '“': '”', '\"': '\"' };\n  const TRAILING = /^[\\s。．.，,、！!？?…—\\-~～）)]*$/u;\n  const NAME_LIMIT = 17;\n  const isName = (name) => /\\p{L}/u.test(String(name == null ? '' : name));\n\n  function blockTable() {\n    const m = window.__DL_PROSE_BLOCKS__;\n    if (!(m && typeof m.get === 'function' && m.size)) return OWN_BLOCKS;\n    const all = new Map(OWN_BLOCKS);\n    for (const [tag, spec] of m) {\n      if (tag === '气运') continue;\n      if (tag === '结局' && spec && typeof spec.render === 'function') all.set(tag, { render: (part, kit) => (qyEnded(kit.env && kit.env.stat) ? qyEnding(part, kit) : spec.render(part, kit)) });\n      else all.set(tag, spec);\n    }\n    return all;\n  }\n\n  /* 气运内置块（<气运>、<结局>） */\n  const QY_TN = { 彩: '彩阶', 金: '金阶', 红: '红阶', 紫: '紫阶', 黄: '黄阶', 白: '白阶', 厄: '厄运', 绝: '绝命' };\n  const QY_DOWN = { 彩: '金', 金: '红', 红: '紫', 紫: '黄', 黄: '白' };\n  const QY_OMEN = ['未显', '将至', '临头'];\n  const QY_HEAD = ['词条', '事件', '死因', '下手'];\n  const qyNote = (n) => {\n    try {\n      const dyn = window.__DL_LUCK__ && typeof window.__DL_LUCK__.notes === 'function' ? window.__DL_LUCK__.notes() : null;\n      if (dyn && dyn[n]) return dyn[n];\n    } catch (_) { /* ignore */ }\n    return (typeof LUCK_NOTES === 'object' && LUCK_NOTES && LUCK_NOTES[n]) || {};\n  };\n  const qyOf = (stat) => (stat && stat.主角 && stat.主角.气运 && typeof stat.主角.气运 === 'object' ? stat.主角.气运 : null);\n  const qyEntry = (stat, n) => { const q = qyOf(stat); return (q && q.词条 && typeof q.词条 === 'object' && q.词条[n]) || null; };\n  const qyEnded = (stat) => { const q = qyOf(stat); return !!(q && q.结局 && q.结局.已终结 === true); };\n  function qyHead(inner) {\n    const lines = String(inner || '').replace(/^\\s*\\n|\\n\\s*$/gu, '').split('\\n');\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i++) {\n      const m = /^\\s*([^｜|\\s]{1,4})\\s*[｜|]\\s*(.*)$/u.exec(lines[i]);\n      if (!m || !QY_HEAD.includes(m[1])) break;\n      meta[m[1]] = m[2].trim();\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n  const qyPlay = (kit) => { const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null; return t == null ? {} : { 'data-play': true, style: { '--dlp-t': `-${t.toFixed(2)}s` } }; };\n  function qyBlock(part, kit) {\n    const stat = kit.env && kit.env.stat, raw = String(part.inner || '').trim(), writing = part.closed ? null : true;\n    const shell = (cls, tier, more) => Object.assign({ class: 'dlp dlp-qy ' + cls, 'data-tier': tier, 'data-writing': writing }, qyPlay(kit), more || {});\n    if (!raw.includes('\\n')) {\n      const cut = raw.search(/[｜|]/u);\n      const name = (cut < 0 ? raw : raw.slice(0, cut)).trim(), line = cut < 0 ? '' : raw.slice(cut + 1).trim();\n      const e = qyEntry(stat, name);\n      return h('div', shell('dlp-qy-line', (e && e.品阶) || '白'), h('b', { text: name }), line ? h('span', { text: line }) : null);\n    }\n    const { meta, body } = qyHead(raw);\n    const name = meta.词条 || '', e = qyEntry(stat, name);\n    const ev = meta.事件 || (e && e.死劫 ? '劫兆' : '');\n    const text = body ? h('div', { class: 'dlp-qy-body' }, kit.sub(body)) : null;\n    if (ev === '晋阶') {\n      const to = e && QY_TN[e.品阶] ? e.品阶 : null, from = to && QY_DOWN[to];\n      return h('section', shell('dlp-qy-blk dlp-qy-up', to || '金'),\n        h('header', null, h('span', { class: 'dlp-qy-k', text: '气运 · 晋阶' })),\n        from ? h('div', { class: 'dlp-qy-tr' }, h('span', { class: 'dlp-qy-chip', 'data-tier': from, text: QY_TN[from] }), h('i', { class: 'dlp-qy-arr', 'aria-hidden': 'true' }), h('span', { class: 'dlp-qy-chip to', 'data-tier': to, text: QY_TN[to] })) : null,\n        h('h4', { class: 'dlp-qy-t', text: name }),\n        e && e.效果 ? h('p', { class: 'dlp-qy-eff', text: e.效果 }) : null, text);\n    }\n    if (ev === '化解' || ev === '压制') {\n      const press = ev === '压制' || !!(e && e.状态 === '压制');\n      return h('section', shell('dlp-qy-blk dlp-qy-fix', (e && e.品阶) || '厄', { 'data-kind': press ? 'press' : 'free' }),\n        h('header', null, h('span', { class: 'dlp-qy-k', text: press ? '气运 · 压制' : '气运 · 化解' })),\n        h('h4', { class: 'dlp-qy-t' }, press ? name : h('s', { text: name })),\n        e && e.化解 && e.化解.条件 ? h('p', { class: 'dlp-qy-eff', text: e.化解.条件 }) : null, text);\n    }\n    if (ev === '劫兆') {\n      const stage = e && e.死劫 && QY_OMEN.includes(e.死劫.劫兆) ? e.死劫.劫兆 : '将至', idx = QY_OMEN.indexOf(stage);\n      const warn = (qyNote(name).预警 || [])[idx] || '';\n      return h('section', shell('dlp-qy-blk dlp-qy-omen', (e && e.品阶) || '绝', { 'data-stage': String(idx) }),\n        sv('svg', { class: 'dlp-qy-crack', viewBox: '0 0 120 28', 'aria-hidden': 'true' }, sv('path', { d: 'M0 16 L24 10 L42 20 L68 6 L92 18 L120 12' })),\n        h('header', null, h('span', { class: 'dlp-qy-k', text: '气运 · 劫兆' }),\n          h('span', { class: 'dlp-qy-st' }, QY_OMEN.map((s, i) => h('i', { class: (i <= idx ? 'on' : '') + (i === idx ? ' cur' : '') || null, text: s })))),\n        h('h4', { class: 'dlp-qy-t', 'data-text': '劫兆' + stage, text: '劫兆' + stage }),\n        h('p', { class: 'dlp-qy-who' }, name, e && e.倒计时 != null ? [' · ', h('b', { text: e.倒计时 }), ' 天'] : null),\n        warn ? h('p', { class: 'dlp-qy-warn', text: warn }) : null, text,\n        idx === 2 ? h('p', { class: 'dlp-qy-hint', text: '化解：' + ((e && e.化解 && e.化解.条件) || '条件不明') }) : null);\n    }\n    return h('section', shell('dlp-qy-line', (e && e.品阶) || '白', { style: { display: 'block' } }), h('b', { text: name || '气运' }), text);\n  }\n  function qyEnding(part, kit) {\n    const { meta, body } = qyHead(part.inner);\n    const E = (qyOf(kit.env && kit.env.stat) || {}).结局 || {};\n    const rows = [['死因', meta.死因 || E.死因], ['下手', meta.下手 || E.下手]].filter(([, v]) => v);\n    return h('section', Object.assign({ class: 'dlp dlp-qy dlp-qy-blk dlp-qy-end', 'data-tier': '绝', 'data-writing': part.closed ? null : true }, qyPlay(kit)),\n      h('header', null, h('span', { class: 'dlp-qy-k', text: '气运已尽' })),\n      h('h4', { class: 'dlp-qy-t' }, E.词条 || '死劫', h('small', { text: '应验' })),\n      rows.length ? h('dl', null, rows.map(([k, v]) => [h('dt', { text: k }), h('dd', { text: v })])) : null,\n      body ? h('div', { class: 'dlp-qy-body' }, kit.sub(body)) : null,\n      part.closed ? h('p', { class: 'dlp-qy-endf', text: '此局已终，之后不再推进。' }) : null);\n  }\n  const OWN_BLOCKS = new Map([['气运', { render: qyBlock }], ['结局', { render: qyEnding }]]);\n\n  // 掩码保护：代码块、st-chatu8 生图提示词标签与配对的非斗罗容器标签原样保留，绝不拆坏\n  const escRe = (s) => String(s).replace(/[.*+?^${}()|[\\]\\\\]/gu, '\\\\$&');\n  function chatu8TagPattern() {\n    let startTag = 'image###', endTag = '###';\n    try {\n      if (typeof window !== 'undefined' && window) {\n        const ctxSettings = window.SillyTavern && typeof window.SillyTavern.getContext === 'function' && window.SillyTavern.getContext().extensionSettings;\n        const cfg = (ctxSettings && ctxSettings['st-chatu8']) || (window.extension_settings && window.extension_settings['st-chatu8']);\n        if (cfg && typeof cfg.startTag === 'string' && cfg.startTag) startTag = cfg.startTag;\n        if (cfg && typeof cfg.endTag === 'string' && cfg.endTag) endTag = cfg.endTag;\n      }\n    } catch (_) { /* 读不到扩展配置时用默认标签 */ }\n    return new RegExp(`${escRe(startTag)}[\\\\s\\\\S]*?${escRe(endTag)}`, 'gu');\n  }\n  const INLINE_HTML = new Set(['a', 'b', 'strong', 'i', 'em', 'u', 's', 'del', 'ins', 'mark', 'small', 'sub', 'sup', 'span', 'font', 'ruby', 'rt', 'rp', 'q', 'cite', 'abbr', 'kbd']);\n  const VOID_HTML = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'wbr', 'col', 'area', 'base', 'embed', 'param', 'source', 'track']);\n  const FOREIGN_TOK = /<(\\/?)([A-Za-z][\\w:-]{0,31}|[\\u4e00-\\u9fa5][\\w\\u4e00-\\u9fa5:-]{0,15})(?:\\s[^<>]*?)?(\\/?)>/gu;\n  function ownTagSet() {\n    const set = new Set(['story', 'scene', 'skill', 'content', 'updatevariable', 'inner_voice']);\n    const table = blockTable();\n    if (table) for (const k of table.keys()) if (typeof k === 'string' && k) set.add(k.toLowerCase());\n    return set;\n  }\n  function maskCode(text) {\n    let coded = String(text).replace(/(`{3,}|~{3,})[\\s\\S]*?(?:\\1|$)|`[^`\\n]*`/gu, (m) => m.replace(/[^\\n]/gu, ' '));\n    const imgRe = chatu8TagPattern();\n    coded = coded.replace(imgRe, (m) => m.replace(/[^\\n]/gu, ' '));\n    if (!coded.includes('<')) return coded;\n    const own = ownTagSet(), stack = [], spans = [];\n    FOREIGN_TOK.lastIndex = 0;\n    for (let m = FOREIGN_TOK.exec(coded); m; m = FOREIGN_TOK.exec(coded)) {\n      const closing = m[1] === '/', name = m[2].toLowerCase(), self = m[3] === '/';\n      if (self || own.has(name) || INLINE_HTML.has(name) || VOID_HTML.has(name)) continue;\n      if (!closing) { stack.push({ name, start: m.index }); continue; }\n      for (let k = stack.length - 1; k >= 0; k -= 1) {\n        if (stack[k].name !== name) continue;\n        spans.push([stack[k].start, m.index + m[0].length]);\n        stack.length = k;\n        break;\n      }\n    }\n    if (!spans.length) return coded;\n    spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);\n    let out = '', pos = 0;\n    for (const [s, e] of spans) {\n      if (e <= pos) continue;\n      if (s > pos) out += coded.slice(pos, s);\n      const from = Math.max(s, pos);\n      out += coded.slice(from, e).replace(/[^\\n]/gu, ' ');\n      pos = e;\n    }\n    return out + coded.slice(pos);\n  }\n  function blockRanges(masked) {\n    const table = blockTable();\n    if (!table) return [];\n    const names = [...table.keys()].filter((t) => typeof t === 'string' && t);\n    if (!names.length) return [];\n    const open = new RegExp(`^[ \\\\t]*<(${names.map(escRe).join('|')})\\\\s*>`, 'gmu');\n    const out = [];\n    for (let m = open.exec(masked); m; m = open.exec(masked)) {\n      const tag = m[1], from = m.index + m[0].length;\n      const close = new RegExp(`</${escRe(tag)}\\\\s*>`, 'u').exec(masked.slice(from));\n      const innerEnd = close ? from + close.index : masked.length, end = close ? innerEnd + close[0].length : masked.length;\n      out.push({ start: m.index, from, innerEnd, end, tag, closed: !!close });\n      open.lastIndex = end;\n    }\n    return out;\n  }\n  function pendingCut(masked) {\n    let cut = -1;\n    const lt = masked.lastIndexOf('<');\n    if (lt !== -1) {\n      const tail = masked.slice(lt).toLowerCase();\n      const table = blockTable(), tags = table ? TAGS.concat([...table.keys()]) : TAGS;\n      if (!tail.includes('>') && !/\\n/u.test(tail) && (tail === '<' || tail === '</' || tags.some((t) => `<${t}>`.startsWith(tail) || `</${t}>`.startsWith(tail)) || VOICE_HALF.test(tail))) cut = lt;\n    }\n    const brace = masked.lastIndexOf('{');\n    if (brace !== -1 && !/[}\\n]/u.test(masked.slice(brace)) && masked.length - brace <= NAME_LIMIT) cut = cut === -1 ? brace : Math.min(cut, brace);\n    const lineStart = masked.lastIndexOf('\\n') + 1;\n    const only = NAME_ONLY.exec(masked.slice(lineStart));\n    if (only && isName(only[1])) cut = cut === -1 ? lineStart : Math.min(cut, lineStart);\n    return cut;\n  }\n  function closeQuote(line, at) {\n    const open = line[at], close = CLOSE_OF[open];\n    let depth = 0;\n    for (let i = at; i < line.length; i++) {\n      const ch = line[i];\n      if (open === close) { if (i > at && ch === close) return i; }\n      else if (ch === open) depth++;\n      else if (ch === close && --depth === 0) return i;\n    }\n    return -1;\n  }\n  function sayLine(line, masked) {\n    const items = [];\n    let rest = line, restMasked = masked;\n    for (;;) {\n      const m = SAY_START.exec(restMasked);\n      if (!m || !isName(m[1])) break;\n      const quoteAt = m[0].length, end = closeQuote(restMasked, quoteAt);\n      items.push({ type: 'say', name: m[1].trim(), mood: (m[2] || '').trim(), speech: rest.slice(quoteAt + 1, end === -1 ? rest.length : end).trim(), closed: end !== -1 });\n      const after = end === -1 ? rest.length : end + 1;\n      rest = rest.slice(after); restMasked = restMasked.slice(after);\n    }\n    if (!items.length) return null;\n    if (!TRAILING.test(rest)) items.push({ type: 'text', text: rest.trim() });\n    return items;\n  }\n  function textParts(text, masked, out) {\n    let offset = 0;\n    for (const line of text.split(/(?<=\\n)/u)) {\n      const body = line.replace(/\\r?\\n$/u, '');\n      const items = sayLine(body, masked.slice(offset, offset + body.length));\n      if (items) out.push(...items, { type: 'text', text: line.slice(body.length) });\n      else out.push({ type: 'text', text: line });\n      offset += line.length;\n    }\n  }\n  const cells = (inner) => String(inner).split(/[｜|]/u).map((c) => c.trim());\n  function storyFields(inner) {\n    const out = { date: '', arc: '', no: null, title: '' };\n    const raw = String(inner).replace(/(当前(?:时间|日期)|当前篇章?|当前幕)\\s*[:：]\\s*/gu, '｜').replace(/\\s{2,}/gu, '｜');\n    for (const cell of cells(raw)) {\n      if (!cell) continue;\n      const act = /^第\\s*([0-9〇零一二两三四五六七八九十]{1,4})\\s*幕[\\s·:：、.\\-—]*(.*)$/u.exec(cell);\n      if (act) { out.no = cnNumber(act[1]); out.title = act[2].trim(); continue; }\n      if (!out.date && /\\d+\\s*年|^\\d{1,6}[-/.]\\d{1,2}[-/.]\\d{1,2}$/u.test(half(cell))) { out.date = cell; continue; }\n      const both = /^(.+?篇)[\\s·]*第\\s*([0-9〇零一二两三四五六七八九十]{1,4})\\s*幕[\\s·:：、.\\-—]*(.*)$/u.exec(cell);\n      if (both) { out.arc = both[1]; out.no = cnNumber(both[2]); out.title = both[3].trim(); continue; }\n      if (!out.arc && /篇$/u.test(cell)) { out.arc = cell; continue; }\n      if (!out.title) out.title = cell;\n    }\n    return out;\n  }\n  function storyDate(text) {\n    const m = /(前)?\\s*(\\d{1,6})\\s*[年\\-/.]\\s*(\\d{1,2})\\s*[月\\-/.]\\s*(\\d{1,2})/u.exec(half(text));\n    return m ? { bc: !!m[1], y: +m[2], m: +m[3], d: +m[4] } : null;\n  }\n  function skillFields(inner) {\n    const c = cells(inner);\n    if (c.length < 2 || !c[0]) return null;\n    return c.length === 2 ? { who: c[0], kind: '', name: c[1], years: '', effect: '' } : { who: c[0], kind: c[1], name: c[2] || '', years: c[3] || '', effect: c.slice(4).join('｜') };\n  }\n  const moodKey = (m) => String(m == null ? '' : m).replace(/\\s+/gu, '');\n  function voiceRanges(text, masked) {\n    const out = [];\n    VOICE_OPEN.lastIndex = 0;\n    for (let m = VOICE_OPEN.exec(masked); m; m = VOICE_OPEN.exec(masked)) {\n      const open = text.slice(m.index, m.index + m[0].length);\n      const attr = (k) => { const r = new RegExp(`\\\\b${k}\\\\s*=\\\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\\\s\"'>]+))`, 'iu').exec(open); return r ? [r[1], r[2], r[3]].find((x) => x != null).trim() : ''; };\n      const from = m.index + m[0].length;\n      const close = /<\\/inner_voice\\s*>/iu.exec(masked.slice(from));\n      const innerEnd = close ? from + close.index : masked.length, end = close ? innerEnd + close[0].length : masked.length;\n      out.push({ start: m.index, from, innerEnd, end, voice: true, name: attr('name') || attr('role'), mood: attr('mood'), closed: !!close });\n      VOICE_OPEN.lastIndex = end;\n    }\n    return out;\n  }\n  function flatParts(text, masked, parts) {\n    const marks = [];\n    TAG_OPEN.lastIndex = 0;\n    for (let m = TAG_OPEN.exec(masked); m; m = TAG_OPEN.exec(masked)) {\n      const tag = m[1].toLowerCase(), from = m.index + m[0].length;\n      const nl = masked.indexOf('\\n', from), lineEnd = nl === -1 ? masked.length : nl;\n      const close = new RegExp(`</${tag}\\\\s*>`, 'iu').exec(masked.slice(from, lineEnd));\n      if (!close && nl === -1) { marks.push({ start: m.index, end: masked.length, part: null }); break; }\n      const innerEnd = close ? from + close.index : lineEnd, end = close ? innerEnd + close[0].length : lineEnd;\n      const inner = text.slice(from, innerEnd).trim();\n      let part = null;\n      if (tag === 'story') { const f = storyFields(inner); if (f.date || f.arc || f.no || f.title) part = { type: 'story', fields: f }; }\n      else if (tag === 'scene') { const c = cells(inner); if (c[0] || c[1]) part = { type: 'scene', place: c[0] || '', time: c.slice(1).join(' ') }; }\n      else { const f = skillFields(inner); if (f) part = { type: 'skill', ...f }; }\n      marks.push({ start: m.index, end, part });\n      TAG_OPEN.lastIndex = end;\n    }\n    let cursor = 0;\n    for (const mark of marks) {\n      textParts(text.slice(cursor, mark.start), masked.slice(cursor, mark.start), parts);\n      if (mark.part) parts.push(mark.part);\n      cursor = mark.end;\n    }\n    textParts(text.slice(cursor), masked.slice(cursor), parts);\n  }\n  function parse(raw) {\n    let text = String(raw == null ? '' : raw), masked = maskCode(text);\n    const cut = pendingCut(masked);\n    if (cut !== -1) { text = text.slice(0, cut); masked = masked.slice(0, cut); }\n    const parts = [];\n    let at = 0;\n    const ranges = blockRanges(masked).concat(voiceRanges(text, masked)).sort((a, b) => a.start - b.start);\n    for (const b of ranges) {\n      if (b.start < at) continue;\n      flatParts(text.slice(at, b.start), masked.slice(at, b.start), parts);\n      const inner = text.slice(b.from, b.innerEnd).replace(/^[ \\t]*\\r?\\n/u, '').replace(/\\s+$/u, '');\n      if (!b.voice) parts.push({ type: 'block', tag: b.tag, inner, closed: b.closed });\n      else {\n        const body = inner.replace(/^\\$\\{\\s*/u, '').replace(/\\s*\\}$/u, '').trim();\n        if (b.name && (body || !b.closed)) parts.push({ type: 'voice', name: b.name, mood: b.mood, body, closed: b.closed });\n        else flatParts(inner, maskCode(inner), parts);\n      }\n      at = b.end;\n    }\n    flatParts(text.slice(at), masked.slice(at), parts);\n    const merged = [];\n    let last = null, lastMood = '';\n    for (const part of parts) {\n      if (part.type === 'text') {\n        if (!part.text) continue;\n        const prev = merged[merged.length - 1];\n        if (prev && prev.type === 'text') prev.text += part.text; else merged.push({ ...part });\n        if (part.text.trim()) last = null;\n      } else if (part.type === 'say') {\n        const k = moodKey(part.mood), same = last === part.name;\n        merged.push({ ...part, cont: same && !(k && k !== lastMood) });\n        lastMood = k || (same ? lastMood : '');\n        last = part.name;\n      } else { merged.push(part); last = null; }\n    }\n    return { parts: merged, cut: cut !== -1 };\n  }\n  function has(text) {\n    const value = maskCode(String(text == null ? '' : text));\n    if (/<\\/?(?:story|scene|skill)\\s*>/iu.test(value)) return true;\n    if (blockRanges(value).length || /<inner_voice\\b/iu.test(value)) return true;\n    for (const m of value.matchAll(new RegExp(INLINE_NAME, 'gu'))) if (isName(m[1])) return true;\n    return pendingCut(value) !== -1;\n  }\n\n  /* ═══════════════ 3. 认人：颜色、头像、最高魂环外圈、变量档案 ═══════════════ */\n  function context(env) {\n    const stat = env.stat || null, lib = env.avatars || null;\n    const part = (stat && stat.时空 && stat.时空.当前部) || null;\n    const hero = (stat && stat.主角) || null;\n    const idOf = (name) => (lib ? lib.identity(name, part) : String(name).trim());\n    const heroId = hero && hero.姓名 ? idOf(hero.姓名) : null;\n    function person(name) {\n      if (!stat) return null;\n      const tries = [String(name).trim()].concat(lib ? lib.alsoKnownAs(name, part) : []);\n      for (const n of tries) {\n        if (hero && hero.姓名 === n) return hero;\n        if (stat.人物 && stat.人物[n]) return Object.assign({ 姓名: n }, stat.人物[n]);\n      }\n      return null;\n    }\n    function tone(name) {\n      const id = idOf(name);\n      if (heroId && id === heroId) return 'hero';\n      let hash = 2166136261;\n      for (const ch of id) { hash ^= ch.codePointAt(0); hash = Math.imul(hash, 16777619); }\n      return String((hash >>> 0) % 8);\n    }\n    const chosen = env.chosen || {};\n    function avatar(name) {\n      const n = String(name).trim(), p = person(n);\n      const canon = lib ? lib.canon(n, part) : null;\n      const mine = chosen[n] || (canon && chosen[canon]) || (p && chosen[p.姓名]) || null;\n      if (mine && mine.src) return mine.src;\n      const hit = lib ? lib.pick(n, { part, age: p ? p.年龄 : null, choice: mine && mine.pick }) || (p ? lib.pick(p.姓名, { part, age: p.年龄, choice: mine && mine.pick }) : null) : null;\n      if (hit) return hit.src;\n      return heroId && idOf(n) === heroId ? env.persona || null : null;\n    }\n    const dress = new Map();\n    function look(name, mood, salt) {\n      if (!mood || !lib || typeof lib.expr !== 'function') return null;\n      const n = String(name).trim(), p = person(n), id = idOf(n);\n      const canonName = lib.canon(n, part);\n      const mine = chosen[n] || (canonName && chosen[canonName]) || (p && chosen[p.姓名]) || null;\n      const ask = { part, age: p ? p.年龄 : null, choice: mine && mine.pick, active: dress.has(id) ? dress.get(id) : undefined, mood, salt };\n      const hit = lib.expr(n, ask) || (p && p.姓名 !== n ? lib.expr(p.姓名, ask) : null);\n      if (hit && hit.outfit) dress.set(id, hit.outfit);\n      return hit;\n    }\n    function rim(name) {\n      const p = person(name);\n      if (!p) return null;\n      const souls = entries(p.武魂).map(([, w]) => w);\n      const soul = souls.find((w) => w.使用中 && (w.魂环 || []).length) || souls.find((w) => (w.魂环 || []).length);\n      if (soul) return ringLook(topRing(soul.魂环)).color;\n      return p.修为年限 ? ringLook({ 年限: p.修为年限, 凶兽: p.凶兽 }).color : null;\n    }\n    const date = stat && stat.时空 ? stat.时空.外界日期 : null;\n    function shown(name) {\n      const n = String(name).trim(), p = person(n);\n      return lib && lib.persona ? lib.persona(n, { part, date, call: p && p.姓名 === n ? p.称呼 : null }) || n : n;\n    }\n    const known = new Set(lib ? lib.names(part) : []);\n    if (hero && hero.姓名) known.add(hero.姓名);\n    for (const [n] of entries(stat && stat.人物)) known.add(n);\n    const list = [...known].filter((n) => [...n].length >= 2 && !(lib && lib.ambiguous(n))).sort((a, b) => b.length - a.length);\n    const esc = (s) => s.replace(/[.*+?^${}()|[\\]\\\\]/gu, '\\\\$&');\n    const finder = new RegExp(INLINE_NAME + (list.length ? '|(' + list.map(esc).join('|') + ')' : ''), 'gu');\n    return { env, stat, lib, part, hero, heroId, idOf, person, tone, avatar, rim, finder, shown, look };\n  }\n\n  function nameGlyphs(name) {\n    const chars = [...String(name == null ? '' : name)];\n    let marked;\n    if (/^[A-Za-z]/u.test(chars[0] || '')) marked = [0];\n    else {\n      const counted = chars.map((ch, i) => (SEP.test(ch) ? -1 : i)).filter((i) => i !== -1);\n      marked = counted.length <= 1 ? counted : counted.filter((_, k) => k % 2 === 0 && k < counted.length - 1);\n    }\n    return chars.map((ch, i) => ({ ch, hi: marked.includes(i) }));\n  }\n  function nameTag(name, ctx) {\n    return h('span', { class: 'dlp-name', 'data-dlp-tone': ctx.tone(name), 'data-id': ctx.idOf(name) },\n      nameGlyphs(name).map(({ ch, hi }) => (hi ? h('b', { text: ch }) : ch)));\n  }\n\n  /* ═══════════════ 4. 技能签解析（查变量优先，正文补写兜底） ═══════════════ */\n  function skillKind(raw) {\n    const s = String(raw || '').replace(/\\s+/gu, '');\n    let m = /^(?:(.+?)[·・\\-—:：])?第([0-9〇零一二两三四五六七八九十]+)(?:魂技|魂环技?|环)$/u.exec(s);\n    if (m) { const n = cnNumber(m[2]); return { kind: 'ring', soul: m[1] || null, n, label: `第${cnOrdinal(n)}魂技` }; }\n    m = /^(?:(.+?)[·・\\-—:：])?(?:武魂)?真身$/u.exec(s);\n    if (m) return { kind: 'body', soul: m[1] || null, label: '武魂真身' };\n    if (/魂骨/u.test(s)) return { kind: 'bone', part: s.replace(/魂骨.*$/u, '').replace(/[·・]$/u, ''), label: s || '魂骨' };\n    if (/领域/u.test(s)) return { kind: 'domain', label: '领域' };\n    if (/融合/u.test(s)) return { kind: 'fusion', label: '武魂融合技' };\n    if (/魂兽|天赋/u.test(s)) return { kind: 'beast', label: /魂兽/u.test(s) ? '魂兽技' : '天赋' };\n    if (/功法|心法/u.test(s)) return { kind: 'art', label: '功法' };\n    if (/自创|绝学|秘技/u.test(s)) return { kind: 'self', label: '自创魂技' };\n    if (/魂技/u.test(s)) return { kind: 'ring', soul: null, n: null, label: '魂技' };\n    return { kind: 'other', label: s || '技能' };\n  }\n  const sameName = (a, b) => !!a && !!b && (a === b || a.includes(b) || b.includes(a));\n  function findRing(p, k, name) {\n    const souls = entries(p.武魂).filter(([, w]) => w && Array.isArray(w.魂环));\n    const named = k.soul ? souls.filter(([n]) => sameName(n, k.soul)) : [];\n    const pool = named.length ? named : souls.slice().sort((a, b) => (b[1].使用中 ? 1 : 0) - (a[1].使用中 ? 1 : 0));\n    const hasSkill = (r, exact) => (r.魂技 || []).find((s) => (exact ? s.名称 === name : sameName(s.名称, name)));\n    for (const exact of [true, false]) {\n      if (k.n) for (const [sn, w] of pool) { const r = w.魂环[k.n - 1]; if (r && hasSkill(r, exact)) return { soul: sn, rings: w.魂环, index: k.n - 1, skill: hasSkill(r, exact) }; }\n      if (name) for (const [sn, w] of pool) { const i = w.魂环.findIndex((r) => hasSkill(r, exact)); if (i !== -1) return { soul: sn, rings: w.魂环, index: i, skill: hasSkill(w.魂环[i], exact) }; }\n    }\n    if (k.n) for (const [sn, w] of pool) if (w.魂环[k.n - 1]) return { soul: sn, rings: w.魂环, index: k.n - 1, skill: null };\n    return null;\n  }\n  function resolveSkill(tag, ctx) {\n    const k = skillKind(tag.kind), p = ctx.person(tag.who);\n    const said = yearsOf(tag.years);\n    const out = { who: tag.who, kind: k.kind, label: k.label, name: tag.name, sub: '', look: null, rings: null, index: -1, gold: 0, years: null, beast: '', cost: '', effect: '', extra: '', limit: '', loose: false, numeral: '' };\n    let hit = false;\n    if (p && k.kind === 'ring') {\n      const f = findRing(p, k, tag.name);\n      if (f) {\n        hit = true;\n        const r = f.rings[f.index];\n        Object.assign(out, { sub: f.soul, rings: f.rings.map(ringLook), index: f.index, look: ringLook(r), beast: r.来源魂兽 || (r.魂灵 && r.魂灵.名称) || '', label: `第${cnOrdinal(f.index + 1)}魂技`, numeral: cnOrdinal(f.index + 1) });\n        if (f.skill) { out.effect = f.skill.效果 || ''; out.cost = f.skill.消耗 || ''; if (!out.name) out.name = f.skill.名称; }\n      }\n    } else if (p && k.kind === 'body') {\n      const souls = entries(p.武魂).filter(([, w]) => w && (w.魂环 || []).length);\n      const f = souls.find(([n]) => k.soul && sameName(n, k.soul)) || souls.find(([n]) => sameName(n, tag.name)) || souls.find(([, w]) => w.使用中) || souls[0];\n      if (f) { hit = true; Object.assign(out, { sub: f[0], rings: f[1].魂环.map(ringLook), look: ringLook(topRing(f[1].魂环)) }); }\n    } else if (p && k.kind === 'bone') {\n      const f = entries(p.魂骨).find(([, b]) => b.名称 === tag.name || (b.技能 || []).some((s) => s.名称 === tag.name)) || entries(p.魂骨).find(([part]) => k.part && sameName(part, k.part));\n      if (f) {\n        hit = true;\n        const [part, b] = f, sk = (b.技能 || []).find((s) => s.名称 === tag.name) || (b.技能 || [])[0];\n        Object.assign(out, { sub: b.名称 === out.name ? '' : b.名称, label: (part === '外附' ? '外附魂骨' : part + '魂骨'), look: ringLook({ 年限: b.年限 }), beast: b.来源魂兽 || '', effect: sk ? sk.效果 || '' : '' });\n      }\n    } else if (p && k.kind === 'domain') {\n      const f = entries(p.领域).find(([n]) => sameName(n, tag.name));\n      if (f) { hit = true; Object.assign(out, { effect: f[1].效果 || '', extra: f[1].层次 === '神级' ? '神级领域' : '', look: f[1].层次 === '神级' ? ringLook({ 神级: true }) : null, sub: f[1].环境加成 || '' }); }\n    } else if (p && k.kind === 'fusion') {\n      const f = entries(p.融合技).find(([n]) => sameName(n, tag.name));\n      if (f) { hit = true; Object.assign(out, { effect: f[1].效果 || '', partners: f[1].搭档 || [], extra: f[1].契合度 != null ? `契合度 ${f[1].契合度}%` : '' }); }\n    } else if (p && k.kind === 'self') {\n      const list = entries(p.自创魂技), f = list.find(([n]) => n === tag.name) || list.find(([n]) => sameName(n, tag.name));\n      if (f) {\n        hit = true;\n        const x = f[1];\n        Object.assign(out, { effect: x.效果 || '', cost: x.消耗 || '', sub: x.依托 || '', limit: x.限制 || '', extra: [x.熟练度, x.创者 ? x.创者 + '所创' : ''].filter(Boolean).join(' · ') });\n        if (!out.name) out.name = f[0];\n      }\n    } else if (p && k.kind === 'beast') {\n      const tList = entries(p.天赋能力);\n      const f = tList.find(([n]) => n === tag.name) || tList.find(([n]) => sameName(n, tag.name));\n      if (f) {\n        hit = true;\n        out.effect = f[1].效果 || '';\n        out.cost = f[1].消耗 || '';\n        if (!out.name) out.name = f[0];\n        if (!p.修为年限 && Array.isArray(f[1].类型) && f[1].类型.length) out.extra = f[1].类型.join(' · ');\n      }\n      if (p.修为年限) {\n        hit = true;\n        out.look = ringLook({ 年限: p.修为年限, 凶兽: p.凶兽 });\n        out.sub = p.种族 || '';\n        out.label = '魂兽技';\n      } else {\n        out.label = '天赋';\n        out.sub = p.种族 || '';\n      }\n    } else if (p && k.kind === 'art') {\n      const aList = entries(p.功法);\n      const f = aList.find(([n]) => n === tag.name) || aList.find(([n]) => sameName(n, tag.name));\n      if (f) {\n        hit = true;\n        const x = f[1] || {};\n        out.effect = x.简介 || x.效果 || '';\n        out.sub = x.类别 || '';\n        out.extra = [x.层数 ? (typeof x.层数 === 'number' ? `第${x.层数}层` : String(x.层数)) : '', x.熟练度 || ''].filter(Boolean).join(' · ');\n        if (!out.name) out.name = f[0];\n      }\n    }\n    if (p && !hit && (k.kind === 'other' || k.kind === 'self')) {\n      const aList = entries(p.功法);\n      const fa = aList.find(([n]) => n === tag.name) || aList.find(([n]) => sameName(n, tag.name));\n      if (fa) {\n        hit = true;\n        const x = fa[1] || {};\n        out.kind = 'art';\n        out.label = '功法';\n        out.effect = x.简介 || x.效果 || '';\n        out.sub = x.类别 || '';\n        out.extra = [x.层数 ? (typeof x.层数 === 'number' ? `第${x.层数}层` : String(x.层数)) : '', x.熟练度 || ''].filter(Boolean).join(' · ');\n        if (!out.name) out.name = fa[0];\n      } else if (k.kind === 'other') {\n        const tList = entries(p.天赋能力);\n        const ft = tList.find(([n]) => n === tag.name) || tList.find(([n]) => sameName(n, tag.name));\n        if (ft) {\n          hit = true;\n          out.kind = 'beast';\n          out.label = p.修为年限 ? '魂兽技' : '天赋';\n          out.effect = ft[1].效果 || '';\n          out.cost = ft[1].消耗 || '';\n          out.sub = p.种族 || '';\n          if (p.修为年限) out.look = ringLook({ 年限: p.修为年限, 凶兽: p.凶兽 });\n          else if (Array.isArray(ft[1].类型) && ft[1].类型.length) out.extra = ft[1].类型.join(' · ');\n          if (!out.name) out.name = ft[0];\n        }\n      }\n    }\n    if (!out.look && said) { out.look = ringLook({ 年限: said.years, 神级: said.god }); out.loose = true; }\n    if (!out.effect && tag.effect) { out.effect = tag.effect; out.loose = true; }\n    if (!hit && !out.loose && (tag.years || tag.effect)) out.loose = true;\n    if (out.kind === 'ring' && !out.numeral) { out.numeral = k.n ? cnOrdinal(k.n) : ''; if (!out.rings && out.look) { out.rings = [out.look]; out.index = 0; } }\n    if (out.look) { out.years = out.look.years; out.gold = out.look.gold; }\n    if (out.kind === 'fusion') {\n      const mine = ctx.rim(tag.who), other = (out.partners || []).map((n) => ctx.rim(n)).find(Boolean);\n      out.pair = [mine, other || mine];\n    }\n    return out;\n  }\n\n  /* ═══════════════ 5. 渲染节点（严格对齐三张设计稿） ═══════════════ */\n  const PART_MARK = { 斗1: '壹', 斗2: '贰', 神界: '神', 英雄: '英', 斗3: '参', 斗4: '肆' };\n  const two = (v) => String(v).padStart(2, '0');\n\n  function storyCard(fields, ctx, key) {\n    const act = ctx.env.acts && ctx.env.acts.resolve ? ctx.env.acts.resolve({ arc: fields.arc, no: fields.no, title: fields.title, part: ctx.part }) : null;\n    const known = !!(act && act.known);\n    const part = (act && act.part) || ctx.part;\n    const ymd = storyDate(fields.date);\n    const no = known ? act.no : fields.no;\n    const mark = PART_MARK[part] || '幕';\n    const t = ctx.env.playAt ? ctx.env.playAt(key) : null;\n    return h('div', { class: 'dlp dlp-story', 'data-known': String(known), 'data-play': t != null ? true : null, style: { '--dlp-t': t != null ? `-${t.toFixed(2)}s` : null } },\n      h('span', { class: 'dlp-st-mark', 'aria-hidden': 'true', text: mark }),\n      h('span', { class: 'dlp-st-main' },\n        h('span', { class: 'dlp-st-top' },\n          fields.date ? h('span', { class: 'dlp-st-date', text: ymd ? `斗罗历 ${ymd.bc ? '前 ' : ''}${ymd.y}年${two(ymd.m)}月${two(ymd.d)}日` : fields.date }) : null,\n          (known ? act.arc : fields.arc) ? h('span', { text: known ? act.arc : fields.arc }) : null),\n        h('strong', { class: 'dlp-st-title', text: (known ? act.title : fields.title) || (no ? `第${cnOrdinal(no)}幕` : '') })),\n      no ? h('span', { class: 'dlp-st-no' },\n        h('span', { class: 'dlp-st-no-lbl' }, h('b', { text: `第${cnOrdinal(no)}幕` }), known ? h('small', { text: '本篇' }) : null),\n        known ? h('span', { class: 'dlp-st-no-dig' }, h('em', { text: two(act.at) }), h('span', { text: '/' + two(act.of) })) : null) : null,\n      h('i', { class: 'dlp-st-div', 'aria-hidden': 'true' }));\n  }\n\n  function sceneLine(part) {\n    return h('div', { class: 'dlp dlp-scene' },\n      h('i', { class: 'dlp-sc-rule', 'aria-hidden': 'true' }),\n      h('span', { class: 'dlp-sc-tag' }, h('span', { class: 'dlp-sr', text: '转场：' }), part.place ? h('b', { text: part.place }) : null, part.time ? h('small', { text: part.time }) : null),\n      h('i', { class: 'dlp-sc-rule', 'aria-hidden': 'true' }));\n  }\n\n  function face(name, ctx, expr) {\n    const src = (expr && expr.src) || ctx.avatar(name), rim = ctx.rim(name);\n    const glyph = () => [h('i', { class: 'dlp-face-ring', 'aria-hidden': 'true' }), h('b', { text: ([...name].find((ch) => !SEP.test(ch)) || '?').toUpperCase() })];\n    const inner = h('span', { class: 'dlp-face-in' });\n    if (!src) add(inner, glyph());\n    else {\n      const img = h('img', { src, alt: '', decoding: 'async', draggable: 'false' });\n      img.addEventListener('error', () => inner.replaceChildren(...glyph()), { once: true });\n      inner.append(img);\n    }\n    return h('span', { class: 'dlp-face', 'aria-hidden': 'true', style: { '--dlp-rim': rim } },\n      inner,\n      h('span', { class: 'dlp-face-ticks', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')));\n  }\n\n  function sayRow(part, ctx) {\n    const me = !!ctx.heroId && ctx.idOf(part.name) === ctx.heroId;\n    const name = ctx.shown(part.name);\n    const expr = part.mood ? ctx.look(part.name, part.mood, part.speech) : null;\n    return h('div', { class: 'dlp dlp-say', 'data-side': me ? 'me' : 'them', 'data-cont': part.cont || null, 'data-dlp-tone': ctx.tone(part.name), 'data-mood': part.mood || null },\n      part.cont ? h('span', { class: 'dlp-gap', 'aria-hidden': 'true' }) : face(name, ctx, expr),\n      h('div', { class: 'dlp-col' },\n        part.cont ? h('span', { class: 'dlp-sr', text: name + '：' }) : nameTag(name, ctx),\n        h('p', { class: 'dlp-bubble' }, h('i', { class: 'dlp-say-bar', 'aria-hidden': 'true' }), part.speech, part.closed ? null : h('i', { class: 'dlp-caret', 'aria-hidden': 'true' }), h('i', { class: 'dlp-say-ul', 'aria-hidden': 'true' }))));\n  }\n\n  function voiceCard(part, ctx) {\n    const name = ctx.shown(part.name), expr = part.mood ? ctx.look(part.name, part.mood, part.body) : null;\n    const paras = part.body.split(/\\n+/u).map((t) => t.trim()).filter(Boolean);\n    return h('details', { class: 'dlp dlp-voice', 'data-dlp-tone': ctx.tone(part.name), 'data-mood': part.mood || null },\n      h('summary', { class: 'dlp-vo-h' }, face(name, ctx, expr),\n        h('span', { class: 'dlp-vo-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),\n        h('span', { class: 'dlp-vo-t' }, nameTag(name, ctx), h('small', { text: ' 的心声' }))),\n      h('div', { class: 'dlp-vo-b' }, paras.map((t) => h('p', { text: t })), part.closed ? null : h('i', { class: 'dlp-caret', 'aria-hidden': 'true' })));\n  }\n\n  // 象牙暖白专属交织花环 SVG（围绕方框单字大印，颜色随本招魂环色）\n  function ivoryWreathSvg() {\n    const s = sv('svg', { class: 'dlp-sk-wreath', viewBox: '0 0 80 80', 'aria-hidden': 'true' });\n    const g = sv('g', { fill: 'none', stroke: 'var(--dlp-rcv)', 'stroke-width': 1.25, opacity: .82 });\n    g.append(\n      sv('circle', { cx: 40, cy: 40, r: 30, opacity: .45 }),\n      sv('circle', { cx: 40, cy: 40, r: 25, 'stroke-dasharray': '3 3', opacity: .55 }),\n    );\n    for (let i = 0; i < 8; i++) {\n      g.appendChild(sv('ellipse', { cx: 40, cy: 40, rx: 31, ry: 21, transform: `rotate(${i * 22.5} 40 40)`, opacity: i % 2 ? .32 : .55 }));\n    }\n    s.appendChild(g);\n    return s;\n  }\n\n  const SKILL_GLYPH = { domain: '域', bone: '骨', body: '真', fusion: '融', self: '创', beast: '兽', art: '功', other: '技' };\n  function skillGlyphOf(info) {\n    if (info.kind === 'ring') return info.numeral || '技';\n    if (info.kind === 'beast' && info.label === '天赋') return '赋';\n    return SKILL_GLYPH[info.kind] || '技';\n  }\n\n  function skillCard(part, ctx, key) {\n    const info = resolveSkill(part, ctx);\n    const look = info.look;\n    const color = look && look.color ? look.color : info.kind === 'fusion' && info.pair && info.pair[0] ? info.pair[0] : (info.kind === 'self' || info.kind === 'art' || (info.kind === 'beast' && !look)) ? ctx.rim(info.who) || null : null;\n    const t = ctx.env.playAt ? ctx.env.playAt(key) : null;\n    const meta = [];\n    if (info.kind === 'body' && info.rings) {\n      meta.push(h('span', { class: 'dlp-sk-dot', 'aria-hidden': 'true' }), h('b', { text: `${info.rings.length} 个魂环` }));\n      if (info.years != null) meta.push(h('span', { text: '最高 ' + fmtYears(info.years) }));\n    } else if (look && look.color) {\n      meta.push(h('span', { class: 'dlp-sk-dot', 'aria-hidden': 'true' }));\n      const what = info.kind === 'ring' ? '魂环' : info.kind === 'bone' ? '魂骨' : info.kind === 'beast' ? '修为' : '';\n      meta.push(h('b', { text: look.band + what }));\n      if (info.years != null) meta.push(h('span', { text: fmtYears(info.years) }));\n    }\n    if (info.beast) meta.push(h('span', { text: info.beast }));\n    if (info.gold && info.kind !== 'body') meta.push(h('span', { text: `金纹${info.gold}道` }));\n    if (info.partners && info.partners.length) meta.push(h('span', {}, '搭档 ', info.partners.map((n, i) => [i ? '、' : '', nameTag(n, ctx)])));\n    if (info.extra) meta.push(h('span', { text: info.extra }));\n    if (info.cost) meta.push(h('span', { text: '消耗 ' + info.cost }));\n    if (info.limit) meta.push(h('span', { text: '限制 ' + info.limit }));\n    if (info.kind !== 'ring' && info.kind !== 'bone' && info.kind !== 'body' && info.sub && info.kind !== 'beast' && info.kind !== 'art') meta.push(h('span', { text: (info.kind === 'domain' ? '环境加成：' : info.kind === 'self' ? '依托 ' : '') + info.sub }));\n    if (info.loose) meta.push(h('span', { class: 'dlp-sk-loose', title: '这张卡的年限或效果取自正文，变量里还没有记录', text: '未入档' }));\n\n    return h('div', {\n      class: 'dlp dlp-skill', 'data-kind': info.kind, 'data-dark': look && look.dark ? true : null,\n      'data-play': t != null ? true : null, 'data-dlp-tone': ctx.tone(info.who),\n      style: { '--dlp-rc': color, '--dlp-t': t != null ? `-${t.toFixed(2)}s` : null },\n    },\n    h('i', { class: 'dlp-sk-rule', 'aria-hidden': 'true' }),\n    h('span', { class: 'dlp-sk-em', 'aria-hidden': 'true' },\n      h('span', { class: 'dlp-sk-box' },\n        ivoryWreathSvg(),\n        h('span', { class: 'dlp-sk-corners' }, h('i'), h('i'), h('i'), h('i')),\n        h('span', { class: 'dlp-sk-glyph', text: skillGlyphOf(info) }))),\n    h('div', { class: 'dlp-sk-body' },\n      h('div', { class: 'dlp-sk-top' }, nameTag(ctx.shown(info.who), ctx),\n        (info.kind === 'ring' || info.kind === 'body' || info.kind === 'bone' || info.kind === 'beast' || info.kind === 'art') && info.sub ? h('span', { text: info.sub }) : null,\n        h('b', { class: 'dlp-sk-kind', text: info.label })),\n      h('strong', { class: 'dlp-sk-name', text: info.name || info.label }),\n      meta.length ? h('div', { class: 'dlp-sk-meta' }, meta) : null,\n      info.effect ? h('p', { class: 'dlp-sk-fx', text: info.effect }) : null),\n    h('i', { class: 'dlp-sk-sweep', 'aria-hidden': 'true' }));\n  }\n\n  /* ── 名字着色与关键节点首段汉字首字放大（Q3=A；跳过第三方按钮与生图提示词区间） ── */\n  const EXT_SKIP_SEL = 'button, .TH-render, [class*=\"custom-\"], .image-tag-button, .st-chatu8-image-button, .st-chatu8-image-span, .st-chatu8-image-container, .st-chatu8-collapse-wrapper, [data-chatu8-managed]';\n  const NAME_SKIP = `code, pre, textarea, script, style, details, summary, ${EXT_SKIP_SEL}, .dlp-story, .dlp-scene, .dlp-name, .dlp-face, .dlp-sk-meta, .dlp-sk-name, .dlp-sk-kind, .dlp-nodeco, .dlp-ctrl`;\n  function decorateNames(root, ctx) {\n    const imgRe = chatu8TagPattern();\n    const walker = document.createTreeWalker(root, 4);\n    const hits = [];\n    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.trim() && !(node.parentElement && node.parentElement.closest(NAME_SKIP))) hits.push(node);\n    for (const node of hits) {\n      const text = node.nodeValue, pieces = [];\n      const skipRanges = [];\n      imgRe.lastIndex = 0;\n      for (let im = imgRe.exec(text); im; im = imgRe.exec(text)) skipRanges.push([im.index, im.index + im[0].length]);\n      let cursor = 0;\n      ctx.finder.lastIndex = 0;\n      for (const m of text.matchAll(ctx.finder)) {\n        const name = (m[1] != null ? m[1] : m[2] || '').trim();\n        if (!name || (m[1] != null && !isName(name))) continue;\n        const ms = m.index, me = ms + m[0].length;\n        if (skipRanges.some(([s, e]) => ms < e && me > s)) continue;\n        pieces.push(text.slice(cursor, ms), nameTag(name, ctx));\n        cursor = me;\n      }\n      if (!pieces.length) continue;\n      pieces.push(text.slice(cursor));\n      node.replaceWith(...pieces.filter((p) => p !== ''));\n    }\n  }\n  function markLeadParagraphs(holder) {\n    const imgRe = chatu8TagPattern();\n    let wantLead = true;\n    for (const node of [...holder.children]) {\n      if (node.classList && (node.classList.contains('dlp-story') || node.classList.contains('dlp-skill') || node.classList.contains('dlp-scene') || node.classList.contains('dlp-qy-blk') || node.classList.contains('dlp-block'))) {\n        wantLead = true;\n        continue;\n      }\n      if (node.classList && (node.classList.contains('dlp-say') || node.classList.contains('dlp-voice') || node.classList.contains('TH-render'))) {\n        wantLead = false;\n        continue;\n      }\n      if (wantLead && node.tagName === 'P' && !node.classList.contains('dlp') && !node.closest(EXT_SKIP_SEL) && !node.querySelector(EXT_SKIP_SEL)) {\n        const txt = (node.textContent || '').trim();\n        imgRe.lastIndex = 0;\n        if (txt.length >= 12 && /^[\\u4e00-\\u9fa5]/u.test(txt) && !imgRe.test(txt)) {\n          node.classList.add('dlp-lead');\n          wantLead = false;\n        }\n      }\n    }\n  }\n\n  function blockEl(part, env, key) {\n    const table = blockTable(), spec = table && table.get(part.tag);\n    const sub = (text) => build(String(text == null ? '' : text), env);\n    if (spec && typeof spec.render === 'function') {\n      try {\n        const out = spec.render(part, { h, sv, sub, env, key, playAt: env.playAt ? () => env.playAt(key) : () => null });\n        if (out && out.nodeType) return out;\n      } catch (e) { console.error(`[正文本体] 块标签 <${part.tag}> 没画出来，按普通正文显示`, e); }\n    }\n    return h('div', { class: 'dlp dlp-block', 'data-tag': part.tag }, sub(part.inner));\n  }\n\n  const SLOT = /DLPSLOT(\\d+)Q/gu;\n  function build(text, env) {\n    const ctx = context(env || {});\n    const { parts } = parse(text);\n    const made = [];\n    let source = '', skills = 0, stories = 0, blocksSeen = 0;\n    for (const part of parts) {\n      if (part.type === 'text') { source += part.text; continue; }\n      const floor = env && env.floor != null ? env.floor : '';\n      const el = part.type === 'story' ? storyCard(part.fields, ctx, `${floor}:st${stories++}`)\n        : part.type === 'scene' ? sceneLine(part)\n        : part.type === 'skill' ? skillCard(part, ctx, `${floor}:${skills++}:${part.who}:${part.name}`)\n        : part.type === 'block' ? blockEl(part, env, `${floor}:b${blocksSeen++}:${part.tag}`)\n        : part.type === 'voice' ? voiceCard(part, ctx)\n        : sayRow(part, ctx);\n      source += `\\n\\nDLPSLOT${made.length}Q\\n\\n`;\n      made.push(el);\n    }\n    const holder = document.createElement('div');\n    if (source.trim()) holder.innerHTML = env && env.format ? env.format(source) : '';\n    const placed = new Set();\n    const take = (i) => { const el = made[+i]; if (!el || placed.has(el)) return null; placed.add(el); return el; };\n    const SLOT_SKIP = 'code, pre, textarea, script, style';\n    const walker = document.createTreeWalker(holder, 4), hits = [];\n    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.includes('DLPSLOT') && !(node.parentElement && node.parentElement.closest(SLOT_SKIP))) hits.push(node);\n    for (const node of hits) {\n      const tokens = [...node.nodeValue.matchAll(SLOT)], parent = node.parentElement;\n      if (tokens.length === 1 && parent && parent !== holder && parent.textContent.trim() === tokens[0][0]) { const el = take(tokens[0][1]); if (el) parent.replaceWith(el); else parent.remove(); continue; }\n      const out = [];\n      let cursor = 0;\n      for (const tk of tokens) { out.push(node.nodeValue.slice(cursor, tk.index)); const el = take(tk[1]); if (el) out.push(el); cursor = tk.index + tk[0].length; }\n      out.push(node.nodeValue.slice(cursor));\n      node.replaceWith(...out.filter((p) => p !== ''));\n    }\n    if (placed.size < made.length && env && env.format) {\n      holder.replaceChildren();\n      let i = 0;\n      for (const part of parts) {\n        if (part.type !== 'text') { holder.append(made[i++]); continue; }\n        if (!part.text.trim()) continue;\n        const box = document.createElement('div');\n        box.innerHTML = env.format(part.text);\n        holder.append(...box.childNodes);\n      }\n    }\n    for (const el of made) if (!holder.contains(el)) holder.append(el);\n    decorateNames(holder, ctx);\n    markLeadParagraphs(holder);\n    if (env && env.streaming) {\n      const last = holder.lastElementChild;\n      if (last && last.tagName === 'P' && !last.classList.contains('dlp') && !last.querySelector('.dlp-caret')) {\n        last.append(h('i', { class: 'dlp-caret', 'aria-hidden': 'true' }));\n      }\n    }\n    return [...holder.childNodes];\n  }\n\n  /* ═══════════════ 6. 画卷背景装饰与右上角 Aa 控制浮层 ═══════════════ */\n  let ornUid = 0;\n  function createOrnaments() {\n    const gid = 'dlp-pg-' + (++ornUid);\n    const ivoryAstro = (cls) => sv('svg', { class: cls, viewBox: '0 0 160 160', 'aria-hidden': 'true' },\n      sv('g', { fill: 'none', stroke: '#B89352', 'stroke-width': .9 },\n        sv('circle', { cx: 80, cy: 80, r: 66 }), sv('circle', { cx: 80, cy: 80, r: 52, 'stroke-dasharray': '2 4' }),\n        sv('circle', { cx: 80, cy: 80, r: 34 }),\n        sv('line', { x1: 80, y1: 6, x2: 80, y2: 154, opacity: .6 }),\n        sv('line', { x1: 6, y1: 80, x2: 154, y2: 80, opacity: .6 }),\n        sv('path', { d: 'M80 28 L85 75 L132 80 L85 85 L80 132 L75 85 L28 80 L75 75 Z', fill: 'rgba(184,147,82,.10)' })));\n    const seal = sv('svg', { class: 'dlp-orn-seal', viewBox: '0 0 36 36', 'aria-hidden': 'true' },\n      sv('rect', { x: 2, y: 2, width: 32, height: 32, rx: 3, fill: 'none', stroke: '#B8473C', 'stroke-width': 1.8 }),\n      sv('text', { x: 18, y: 23, 'text-anchor': 'middle', fill: '#B8473C', 'font-size': 15, 'font-family': 'Noto Serif SC, serif', 'font-weight': 700, text: '卷' }));\n    const p1 = sv('svg', { class: 'dlp-orn-p1', viewBox: '0 0 300 220', 'aria-hidden': 'true' },\n      sv('defs', null,\n        sv('linearGradient', { id: gid, x1: 0, y1: 0, x2: 1, y2: 1 },\n          sv('stop', { offset: '0%', 'stop-color': '#5EC8FF', 'stop-opacity': '.34' }),\n          sv('stop', { offset: '50%', 'stop-color': '#A682FF', 'stop-opacity': '.14' }),\n          sv('stop', { offset: '100%', 'stop-color': '#F278A8', 'stop-opacity': '.04' }))),\n      sv('polygon', { points: '120,0 300,0 240,128', fill: `url(#${gid})`, stroke: 'rgba(150,210,255,.26)', 'stroke-width': .8 }),\n      sv('polygon', { points: '220,30 300,90 265,215 170,130', fill: 'rgba(166,130,255,.07)', stroke: 'rgba(242,120,168,.24)', 'stroke-width': .8 }),\n      sv('polygon', { points: '250,0 300,0 300,82', fill: 'rgba(95,228,196,.12)', stroke: 'rgba(255,255,255,.2)', 'stroke-width': .6 }));\n    const p2 = sv('svg', { class: 'dlp-orn-p2', viewBox: '0 0 240 190', 'aria-hidden': 'true' },\n      sv('polygon', { points: '240,30 240,190 90,190 165,98', fill: 'rgba(94,200,255,.07)', stroke: 'rgba(140,210,255,.22)', 'stroke-width': .8 }),\n      sv('polygon', { points: '140,190 240,118 240,190', fill: 'rgba(242,198,109,.06)', stroke: 'rgba(242,198,109,.2)', 'stroke-width': .7 }));\n    const p3 = sv('svg', { class: 'dlp-orn-p3', viewBox: '0 0 110 160', 'aria-hidden': 'true' },\n      sv('polygon', { points: '0,16 74,78 0,144', fill: 'rgba(166,130,255,.06)', stroke: 'rgba(166,130,255,.22)', 'stroke-width': .8 }));\n    return h('div', { class: 'dlp-orn', 'aria-hidden': 'true' },\n      h('div', { class: 'dlp-orn-ivory' }, ivoryAstro('dlp-orn-tr'), ivoryAstro('dlp-orn-bl'), seal),\n      h('div', { class: 'dlp-orn-prism' }, p1, p2, p3));\n  }\n\n  const OWNER_TOKEN = {};\n  let openKey = null;\n  function createPopover() {\n    const themeBtns = [\n      ['ivory', '象牙暖白', '#EFE5CE'],\n      ['minimal', '极简白', '#FFFFFF'],\n      ['prism', '光学棱镜', '#161E30'],\n    ].map(([k, lbl, sw]) => h('button', { type: 'button', 'data-dlp-act': 'theme', 'data-k': k }, h('i', { class: 'dlp-cp-sw', style: { background: sw } }), lbl));\n\n    const bgBtns = [\n      ['card', '画卷背景'],\n      ['native', '原生背景'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'bg', 'data-bg': k }, lbl));\n\n    const fsLabel = h('b', { 'data-dlp-fs-lbl': '1', text: '15px' });\n    const fsSlider = h('input', { type: 'range', 'data-dlp-act': 'fs-range', min: '13', max: '20', step: '1', value: '15', 'aria-label': '正文字号' });\n    const fsMinus = h('button', { type: 'button', 'data-dlp-act': 'fs-dec', 'aria-label': '减小字号' }, 'A-');\n    const fsPlus = h('button', { type: 'button', 'data-dlp-act': 'fs-inc', 'aria-label': '增大字号' }, 'A+');\n\n    const avLabel = h('b', { 'data-dlp-av-lbl': '1', text: '64px' });\n    const avSlider = h('input', { type: 'range', 'data-dlp-act': 'av-range', min: '40', max: '96', step: '2', value: '64', 'aria-label': '正文头像大小' });\n    const avMinus = h('button', { type: 'button', 'data-dlp-act': 'av-dec', 'aria-label': '缩小头像' }, '−');\n    const avPlus = h('button', { type: 'button', 'data-dlp-act': 'av-inc', 'aria-label': '放大头像' }, '+');\n\n    const fontBtns = [\n      ['serif', '宋体'],\n      ['sans', '黑体'],\n      ['kai', '楷体'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'font', 'data-k': k }, lbl));\n\n    const motionBtns = [\n      ['full', '完整'],\n      ['reduced', '减弱'],\n      ['off', '关闭'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'motion', 'data-k': k }, lbl));\n\n    const sayStyleBtns = [\n      ['editorial', '书卷无框'],\n      ['classic', '经典气泡'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'say-style', 'data-k': k }, lbl));\n\n    const quoteBtns = [\n      ['single', '单引号'],\n      ['double', '双引号'],\n      ['off', '关闭'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'quote', 'data-k': k }, lbl));\n\n    const heroBtns = [\n      ['left', '主角居左'],\n      ['right', '主角居右'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'hero-align', 'data-k': k }, lbl));\n\n    return h('div', { class: 'dlp-ctrl-pop', role: 'dialog', 'aria-label': '正文画卷设置' },\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: '正文主题' })), h('div', { class: 'dlp-cp-seg' }, themeBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: '正文背景' })), h('div', { class: 'dlp-cp-seg dlp-cp-seg--2' }, bgBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: '对白样式' })), h('div', { class: 'dlp-cp-seg dlp-cp-seg--2' }, sayStyleBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: '阅读字号' }), fsLabel), h('div', { class: 'dlp-cp-size' }, fsMinus, fsSlider, fsPlus)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: '头像大小' }), avLabel), h('div', { class: 'dlp-cp-size' }, avMinus, avSlider, avPlus)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: '对白引号' })), h('div', { class: 'dlp-cp-seg' }, quoteBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: '对白方向' })), h('div', { class: 'dlp-cp-seg dlp-cp-seg--2' }, heroBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: '字体样式' })), h('div', { class: 'dlp-cp-seg' }, fontBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: '微动效' })), h('div', { class: 'dlp-cp-seg' }, motionBtns)));\n  }\n  function closeAllPopovers(except) {\n    if (!except) openKey = null;\n    if (typeof document === 'undefined') return;\n    for (const c of document.querySelectorAll('.dlp-ctrl.open')) {\n      if (c === except) continue;\n      c.classList.remove('open');\n      const b = c.querySelector('.dlp-ctrl-btn');\n      if (b) b.setAttribute('aria-expanded', 'false');\n      const pop = c.querySelector(':scope > .dlp-ctrl-pop');\n      if (pop) pop.remove();\n      const box = c.closest('[data-dlp-theme]');\n      if (box && box !== document.documentElement) delete box.dataset.dlpOpen;\n    }\n  }\n  function openToolbar(wrap, prefs) {\n    if (!wrap) return;\n    closeAllPopovers(wrap);\n    if (!wrap.querySelector(':scope > .dlp-ctrl-pop')) wrap.append(createPopover());\n    wrap.classList.add('open');\n    const b = wrap.querySelector('.dlp-ctrl-btn');\n    if (b) b.setAttribute('aria-expanded', 'true');\n    const box = wrap.closest('[data-dlp-theme]');\n    if (box && box !== document.documentElement) box.dataset.dlpOpen = '1';\n    openKey = box && box.dataset ? box.dataset.dlpKey || null : null;\n    syncToolbarDom(wrap, prefs || getPrefs());\n  }\n  function bindDocEvents() {\n    if (typeof document === 'undefined' || !document || typeof document.addEventListener !== 'function' || typeof window === 'undefined' || !window) return;\n    if (window.__DL_PROSE_CLOSE__) {\n      if (window.__DL_PROSE_CLOSE__.owner === OWNER_TOKEN) return;\n      try { if (typeof window.__DL_PROSE_CLOSE__.off === 'function') window.__DL_PROSE_CLOSE__.off(); } catch (_) { /* ignore */ }\n    }\n    const targetEl = (e) => (e && e.target ? (e.target.nodeType === 1 ? e.target : e.target.parentElement) : null);\n    const onClick = (e) => {\n      const t = targetEl(e);\n      if (!t || !t.closest) { closeAllPopovers(null); return; }\n      const toggleBtn = t.closest('.dlp-ctrl-btn');\n      if (toggleBtn) {\n        const wrap = toggleBtn.closest('.dlp-ctrl');\n        if (!wrap) return;\n        e.preventDefault();\n        e.stopPropagation();\n        if (wrap.classList.contains('open')) closeAllPopovers(null);\n        else openToolbar(wrap, getPrefs());\n        return;\n      }\n      const actBtn = t.closest('.dlp-ctrl-pop button[data-dlp-act]');\n      if (actBtn) {\n        e.preventDefault();\n        e.stopPropagation();\n        const act = actBtn.dataset.dlpAct;\n        if (act === 'theme' && actBtn.dataset.k) setPrefs({ theme: actBtn.dataset.k });\n        else if (act === 'bg') setPrefs({ nativeBg: actBtn.dataset.bg === 'native' });\n        else if (act === 'font' && actBtn.dataset.k) setPrefs({ font: actBtn.dataset.k });\n        else if (act === 'motion' && actBtn.dataset.k) setPrefs({ motion: actBtn.dataset.k });\n        else if (act === 'say-style' && actBtn.dataset.k) setPrefs({ sayStyle: actBtn.dataset.k });\n        else if (act === 'quote' && actBtn.dataset.k) setPrefs({ quote: actBtn.dataset.k });\n        else if (act === 'hero-align' && actBtn.dataset.k) setPrefs({ heroAlign: actBtn.dataset.k });\n        else if (act === 'fs-dec') setPrefs({ fontSize: getPrefs().fontSize - 1 });\n        else if (act === 'fs-inc') setPrefs({ fontSize: getPrefs().fontSize + 1 });\n        else if (act === 'av-dec') setPrefs({ avatarSize: getPrefs().avatarSize - 4 });\n        else if (act === 'av-inc') setPrefs({ avatarSize: getPrefs().avatarSize + 4 });\n        return;\n      }\n      if (t.closest('.dlp-ctrl')) return;\n      closeAllPopovers(null);\n    };\n    const onRange = (e) => {\n      const t = targetEl(e);\n      if (!t || !t.matches) return;\n      if (t.matches('.dlp-ctrl-pop input[data-dlp-act=\"fs-range\"]')) setPrefs({ fontSize: Number(t.value) });\n      else if (t.matches('.dlp-ctrl-pop input[data-dlp-act=\"av-range\"]')) setPrefs({ avatarSize: Number(t.value) });\n    };\n    const onKey = (e) => { if (e.key === 'Escape') closeAllPopovers(null); };\n    // 捕获阶段监听 click：即使原生酒馆开了 .TH-streaming 克隆或外挂拦截气泡点击，Aa 控件照样 100% 响应\n    document.addEventListener('click', onClick, true);\n    document.addEventListener('input', onRange, true);\n    document.addEventListener('change', onRange, true);\n    document.addEventListener('keydown', onKey);\n    window.__DL_PROSE_CLOSE__ = {\n      owner: OWNER_TOKEN,\n      off() {\n        document.removeEventListener('click', onClick, true);\n        document.removeEventListener('input', onRange, true);\n        document.removeEventListener('change', onRange, true);\n        document.removeEventListener('keydown', onKey);\n        if (window.__DL_PROSE_CLOSE__ && window.__DL_PROSE_CLOSE__.owner === OWNER_TOKEN) delete window.__DL_PROSE_CLOSE__;\n      },\n    };\n  }\n  bindDocEvents();\n\n  function createToolbar() {\n    bindDocEvents();\n    // 默认只放轻量 Aa 按钮（文字直落 <button> 内部，不被 st-chatu8 等文本扫描插件误当正文；点开时再挂载浮层）\n    return h('div', { class: 'dlp-ctrl' },\n      h('button', {\n        type: 'button', class: 'dlp-ctrl-btn', 'data-dlp-act': 'toggle', 'aria-haspopup': 'dialog', 'aria-expanded': 'false',\n        title: '正文外观设置（主题 · 背景 · 字号 · 头像 · 字体 · 动效）',\n      }, h('i', { class: 'dlp-ctrl-dot', 'aria-hidden': 'true' }), 'Aa'));\n  }\n\n  // 给正文画卷容器挂载三主题属性、背景装饰与右上角 Aa 控件；传 null 摘除\n  function look(el, o) {\n    if (!el) return;\n    if (!o) {\n      delete el.dataset.dlpTheme; delete el.dataset.dlpMotion; delete el.dataset.dlpSurface; delete el.dataset.dlpHost; delete el.dataset.dlpFont; delete el.dataset.dlpBg; delete el.dataset.dlpOpen; delete el.dataset.dlpQuote; delete el.dataset.dlpHero; delete el.dataset.dlpSay; delete el.dataset.dlpFb;\n      el.style.removeProperty('--dlp-fs');\n      el.style.removeProperty('--dlp-av');\n      const orn = el.querySelector(':scope > .dlp-orn'); if (orn) orn.remove();\n      const ctrl = el.querySelector(':scope > .dlp-ctrl'); if (ctrl) ctrl.remove();\n      return;\n    }\n    const p = normPrefs(Object.assign(getPrefs(), o));\n    const hostSurf = (o.hostSurface === 'dark' || o.hostSurface === 'light') ? o.hostSurface : detectNativeSurface();\n    const surf = p.nativeBg\n      ? ((o.surface === 'dark' || o.surface === 'light') ? o.surface : hostSurf)\n      : (p.theme === 'prism' ? 'dark' : 'light');\n    if (el.dataset.dlpTheme !== p.theme) el.dataset.dlpTheme = p.theme;\n    if (el.dataset.dlpFont !== p.font) el.dataset.dlpFont = p.font;\n    if (el.dataset.dlpMotion !== p.motion) el.dataset.dlpMotion = p.motion;\n    if (el.dataset.dlpQuote !== p.quote) el.dataset.dlpQuote = p.quote;\n    if (el.dataset.dlpHero !== p.heroAlign) el.dataset.dlpHero = p.heroAlign;\n    if (el.dataset.dlpSay !== p.sayStyle) el.dataset.dlpSay = p.sayStyle;\n    if (o.fbTheme && el.dataset.dlpFb !== o.fbTheme) el.dataset.dlpFb = o.fbTheme;\n    if (el.dataset.dlpSurface !== surf) el.dataset.dlpSurface = surf;\n    if (el.dataset.dlpHost !== hostSurf) el.dataset.dlpHost = hostSurf;\n    if (p.nativeBg) { if (el.dataset.dlpBg !== 'native') el.dataset.dlpBg = 'native'; }\n    else if (el.dataset.dlpBg != null) delete el.dataset.dlpBg;\n    const fsVal = p.fontSize + 'px', avVal = p.avatarSize + 'px';\n    if (el.style.getPropertyValue('--dlp-fs') !== fsVal) el.style.setProperty('--dlp-fs', fsVal);\n    if (el.style.getPropertyValue('--dlp-av') !== avVal) el.style.setProperty('--dlp-av', avVal);\n    if (typeof document !== 'undefined') {\n      if (document.documentElement.dataset.dlpRoot !== p.theme) document.documentElement.dataset.dlpRoot = p.theme;\n      if (document.documentElement.dataset.dlpHost !== hostSurf) document.documentElement.dataset.dlpHost = hostSurf;\n      if (p.nativeBg) { if (document.documentElement.dataset.dlpBg !== 'native') document.documentElement.dataset.dlpBg = 'native'; }\n      else if (document.documentElement.dataset.dlpBg != null) delete document.documentElement.dataset.dlpBg;\n      if (!el.querySelector(':scope > .dlp-orn')) el.prepend(createOrnaments());\n      let ctrl = el.querySelector(':scope > .dlp-ctrl');\n      if (!ctrl) {\n        ctrl = createToolbar();\n        el.append(ctrl);\n        if (openKey && el.dataset.dlpKey === openKey) openToolbar(ctrl, p);\n      } else if (ctrl.classList.contains('open')) syncToolbarDom(ctrl, p);\n    }\n  }\n  const themeOf = () => getPrefs().theme;\n  function detach() {\n    if (typeof window !== 'undefined' && window.__DL_PROSE_CLOSE__ && typeof window.__DL_PROSE_CLOSE__.off === 'function') {\n      window.__DL_PROSE_CLOSE__.off();\n    }\n    openKey = null;\n  }\n\n  window.DLProse = {\n    build, has, look, getPrefs, setPrefs, detach, THEMES, SAY_STYLES, BUB_THEMES, fallbackBubbleTheme, themeOf,\n    pure: { parse, nameGlyphs, cnNumber, yearsOf, fmtYears, ringLook, skillKind, resolveSkill, context, storyFields, normPrefs, fallbackBubbleTheme },\n  };\n})();";
const DL_ACTS = [["斗1","圣魂村篇",["绝崖转生风雨入世","教皇易位四族流离","封号旧怨与皇室暗毒","幼子试炼双魂初醒"]],["斗1","诺丁篇",["拜师结伴同入魂途","父亲托孤兄妹相认","六年学业与各方伏流"]],["斗1","怪物学院篇",["索托交锋闯关入学","骄傲碰壁首战斗魂"]],["斗1","星斗森林篇",["香肠晋阶争取蛇环","追妹猎蛛外骨初生"]],["斗1","索托斗魂篇",["负重同担共历苦训","面具七怪迎战皇斗","师门重逢筹谋远行"]],["斗1","天斗学院篇",["别院远行皇城受逐","毒谷求生师长来援","半年疗毒携草归来","九宝惊宗力王败阵","黑锤认主暗器订约","月夜寄情猎魂启程","毒阵诱兽万年入环"]],["斗1","精英大赛篇",["开幕扬威结识太子","团控破甲残梦设伏","魂骨守密再胜炽火","识破幻阵预赛出线","柔技启悟晋级初战","凤凰扬威雷霆鏖战","黑锤破风赴城遇袭"]],["斗1","武魂城决赛篇",["星罗死局七怪共破","三强争先真身破局","逆转夺冠身份惊变"]],["斗1","杀戮之都篇",["离别入谷封魂锤炼","瀑断皇醒踏入杀都","百胜结盟再闯血路","血湖归来月轩洗心","猎魂再启返谷知亲"]],["斗1","昊天归来篇",["还骨归宗铁索立约","五年重聚宗门惊变","埋骨立誓孤身寻舞","双王受困血祭救爱","复生有望归校见师"]],["斗1","异界唐门篇",["重认恋人唐门立志","远赴四族御族入唐","舅爷认亲破枪合流","旧友争院整备采购","神匠入唐带宝返城","病帝垂危识破太子","护帝破围乱军覆灭","同赴海岛托付宗门","母前订婚拜师受宝","西行遇狼抵达海城"]],["斗1","海神岛篇",["试水备航海盗引鲸","失散获救海岛重聚","辞别吉祥登岛受考","九考降临初探神阶","苦修神环冲阶将至","合力登顶再迎环海","鲨海练战凤凰七首","破海通关怒浪锻体","鲨鲸血战海光初成","蓄力备战七柱开局","七柱连战人鱼设局","锤龙定约祭司杀局","借力脱身神戟认主"]],["斗1","复生归来篇",["帝国变局杀王认亲","双王献祭小舞归魂","两地诀别父母复生","重归宗门为父正名"]],["斗1","嘉陵关圣战篇",["帝师归军筹守粮道","截粮破敌大军初胜","负伤退敌再谋攻关","破门遇援父锤救军","休兵求神天使传承","祖祭成神林中猎环","吞蛛猎蚁天使截途","炸环赌战观音破神","日剑追杀海边重聚","鏖战魔鲸完成八考","悼祖辞祭跨入神殿","七情历尽海神再现","海岸神战双辅蒙选","九环归齐天使守关","海神临军七怪破关","神战破敌海雨纳降","罗刹反扑海神殒身","神魂闭修双神共存","四约止战故村留名"]],["斗2","灵眸少年篇",["离府少年入唐门"]],["斗2","史莱克新生篇",["入学合寝初斗魂","洗髓组队闯考核","魂力互通结浩冬","黄金初现争魂骨","师门争才备决赛","夺冠分骨入魂导","魂导初学越旧怨","魂导成器与假期"]],["斗2","极北之行篇",["冰帝换骨成双魂","迟归再拜双师","模拟红环惊考场","极冰满分争归属"]],["斗2","史莱克预备队篇",["双系共育逢截杀","聚宝淬体成预备","混编对抗掌主控","监察出征遇生父","尸爆折翼赴星罗"]],["斗2","初代大赛篇",["残阵首战扬唐门","个人连胜购魂器","生灵凶刀与强敌","正天逆战亮昊天","险后护短备斗灵","顶拍重宝引争锋","重宝换器胜斗灵","生灵开眼战星罗","冰金护姐退本体","决赛揭局战日月","玄武血战破冰蟾","黑凰霓裳夺桂冠","冠军归途暗流起"]],["斗2","星斗历练篇",["终身七怪唐雅变","拜师退毒邀红尘","冰爆猎熊融恐爪","人兽相逢拓命运","封环启眼单兵试","长修别师承遗命","闭关惜别赴交流"]],["斗2","明都交流篇",["体测立约师徒初逢","烤肉旧情狼围初起","银狼取环舍身护伴","皇室私刑与橘辞行","地袭明德夺巨人","封雪本源百战立威","鏖战剑痴入深冥","净魂救娜入海神","冬归重逢援橘营","伤复携冬闯昊天","燃识留魂雪婴生","雪域试泰制器百日","奇作换鳞别明德"]],["斗2","海神缘篇",["龙皇截途惊见秋影","灯下摘笠述少年","缘定冬儿霓裳归","魂契入阁备猎环"]],["斗2","唐门壮大篇",["七怪再聚磨战阵","双王取环逢猎熊","枪断三邪命运融","救伤育幼各取环","剑师入门双队成","金枪破阵留手情","天梦为灵拆封囊","冰火险途试真心","雪剑夺书血摘红","两女护爱熬昏伤","引寒复魂坐椅出征"]],["斗2","明都大赛篇",["轮椅赴明初逢雅","采购双约摄政开赛","雪灵连胜收秋秋","七盾逆时换组晋","地下立威遇宿敌","冰雪破日月旧队","换阵封龙再取胜","金属黑赛添新友","金龙枪决红尘恋","晨露授法灰环醒","贝归试界分双赛","骄阳借日擂台胜","双生龙合败雪魔","仓谋封城争出线","唤雅弃胜团破邪","退邪会盟宫变起","分神赴赛暗潜仓","取金盗库压线成甲","灾爆夺冠出西山"]],["斗2","乾坤问情篇",["湖锁问情剖旧念","生死问爱同闯关","舍关救父再救兄","真心各明死生炼","舍命救冬梦暂沉"]],["斗2","日升营救篇",["辞冬复腿再谋援囚","领队换翼海陆迂回","租船混城夜识囚影","净怨救友唤回小桃","配药开牢南阵夺路","救母遇伏燃念诛邪","瑞兽献祭载运诀别"]],["斗2","兽神传灵篇",["孤寻邪眼兽潮压城","联炮杀虎爆盾护妻","亡灵退兽平生存争","平等契约首成魂灵","立塔三月逆鳞留身"]],["斗2","白虎军旅篇",["八角成灵冬醒失忆","易名入伍虎弟开血","西疆崩线幻军救父","滴血认弟误中牵制","死神白光催建新军"]],["斗2","魂核明斗篇",["通灵弃猎金盾回刃","溪畔误认故味旧情","寒空触悟盗高探","联杀狂牛夜抚旧伤","虎牙别弟潜明斗","死神压顶兽影退敌","险凝魂核被责独行","情绪结核筹北行"]],["斗2","冰原奇袭篇",["龙城采髓雪帝醒","试温变巧脱火凤","帅营拒战踏冰原","传位聚兽雪袭矿","毁矿潜都冰爆报复","龙皇截路擒同伴"]],["斗2","龙丹救雅篇",["九刀尽受借龙丹","制炮获准赴天灵","扮邪寻雅炸二团","舍肩迎枪带雅还"]],["斗2","冬忆归一篇",["悬赏药源白熊渡劫","四技重融认归人","共修连情神谷留念","神刀成炉炼七丹"]],["斗2","分丹蓄势篇",["分丹长修三团待发","十七强者潜明都","毒燃殒命掳子生争","不索代价送子归宫"]],["斗2","北海奇兵篇",["三团蛙跳北疆惊","净东阳怨同门试技","神影止杀人鱼为灵","海修南袭谋撼帝都","丽歌清天太阿爆宫","草木引路皇草愿随"]],["斗2","双核围城篇",["皇草醒雅六灵凝核","双核迎帝夜问橘诺"]],["斗2","斗灵救亡篇",["斩首惊城远炮耗敌","亡灵嫁祸徐摄斗灵","逼教十战魂灭乌云","救桃净龙冰爆斩廖","魔傀伤舞昊天求救","阴阳双核定斗灵"]],["斗2","灭圣灵篇",["逼红尘问军见谷袭","联血催军入火凤","龙叶传功终散尽","太阿灭教斩邪眼","刺帝暗海反控邪魂"]],["斗2","三核靖世篇",["三年三核战围星罗","换父灭军揭亲休战"]],["斗2","情绪神位篇",["墓前释恨败兽升神","七情破考团聚天斗"]],["神界","神枢暗涌篇",["委员争执麟儿喜讯","古堡密谋半年静默","原罪突袭诸神受困","白虎破封交钥护妻"]],["神界","神禁求援篇",["神枢扩张潜入禁地","冰火破障父女重逢","修罗醒神师尊出山","生命垂泪元素归心"]],["神界","古堡神战篇",["古堡对峙夫妻决裂","原罪神罚化铠死战","浩冬三绝燃魂一击","往事温存麟儿破封"]],["神界","七怪决胜篇",["七怪重聚生命祝福","修罗血剑食神惊世","海神镇敌破坏反水","灰点成劫众神同舟"]],["神界","创世送子篇",["双王归源创世护界","金龙破茧修罗诱敌","三界审判神核灌婴","十八血封神界远遁"]],["英雄","黑洞定神篇",["思子心悸泣血脱流","分神探墓竹院会帝","敛息藏锋引界入阵","折冲樽俎以一敌六"]],["英雄","跨界认子篇",["奇兵替补仙宫惧内","死神解结魔厨亮刃","狂天备战跨界认子","神眷云集古迹定规"]],["英雄","古迹争锋篇",["八指禁空七曜初鸣","死光拒敌圣剑救场","神识震场善恶同生","英魂对垒两极破阵"]],["英雄","七曜破局篇",["神爪控场双锤奇袭","七曜咏叹仁心救敌","神戟归手独战三王","舍利问心还戟麟儿"]],["英雄","混沌创圈篇",["七界交心诀别备战","诸界对撞同心挽枢","蛛矛锁枢众王创世","永恒开眸千载寻麟"]],["斗3","傲来童年篇",["银兽破湖率众出林","燃核殉妻封修保命","娜儿留坠离家兄遍寻"]],["斗3","东海入学篇",["独赴东海入五班","古月入班三友合练","拳破前锋首战胜四班","半时千锻借材迎龙关"]],["斗3","东海零班篇",["升班立零班签留校","鹰击惹鸟群率先退","三月合练磨成小队","古月诱矛破冰杖","两人选唐门古月辞邀","白剑破魔猿误取灵","赴天海睡醒破十七","不服饭输自创大吃","连胜磨功共立斗铠志","招刀入军屡败仍战","求留无果知须放手"]],["斗3","新生斗铠篇",["离海乘车初抵史城","金爪托刃背友过门","星锁落锤巧赢水晶","肯向蔡老认错","卖锻换饭结识原恩","暗镰追斩显四环敌","四业合课均衡分组","借药破开第三封印","赔铁示徽引来鉴银","破雪逐熊留敌休整","三融并练忙至满月","谢邂以伤换镰退敌","由内铸钛创生获胜"]],["斗3","十城历练篇",["搜尽资源各自出门","认得师伯求折现","负师责请饭明心","纸塞卸势立战阵","康复坚持返列车","隐私冲突伤恩谢"]],["斗3","跨级备甲篇",["闻蓝苏醒偿护恩","守护之愿入斗魂","圣匠相试激长弓","血锤镇恶灵赢赛","获许全材昼夜谋战","离行惜别月问喜欢"]],["斗3","星罗海行篇",["交班惜别赴海城","拜师苦海四十八日","访宗主话冷遣银球"]],["斗3","星罗天才篇",["问杀不信笑游逢殿下","装迟钝双击破兄妹","抽中狐王押万年灵物","秋千思兄仍求强自守","讲金银本源指压山龙","弃蓄闪背破影王终局","让赛留力连晋双龙决","压抑一周补齐星银甲","地狱魔影合泰坦摔虎"]],["斗3","龙谷葬骨篇",["龙谷结伴寻龙墓","银龙裂谷留人葬骨","葬龙毕受群魂回赠"]],["斗3","龙枪姻缘篇",["归校赶上海神缘","影分四摘仍未见原恩","两友求爱舞丝朵皆拒","两女告白皆拒娜儿开口"]],["斗3","北海魔岛篇",["血雾收全甲一字终成套","皇草通岛金老赐造化","重压缚蝠霸王炎焚尽","四日车行重议七怪合练","独闯碎气先入生命谷","渡海潜掘军团地道","老魔揭史说明规矩"]],["斗3","圣城陨落篇",["圣灵炸城墨武殉职","吼断怨流破骷髅","龙血酒破九封双循","古月震属拒绝合谋","地下守学一年无离","龙梦见灾醒谢遗赠","茶楼密会再访冰火","双龙护菊共分药力"]],["斗3","血神从军篇",["万里西行沙夜相依","破格授尉入职特勤","闻潮疾退血心接防"]],["斗3","战网破渊篇",["塔议新赛扩大声势","原地试枪破甲首捷","三镖困甲召龙取胜","许升上校试白金枪","借拳锻身连捷入围","咖啡明爱拒留错望","看片识强咖啡约敌","赔票停网加固换舱","三灵合阵夺双冠","九邪暴起袭血神","假刑雪缚逼声求救"]],["斗3","明都归聚篇",["龙月换车潜入明都","归见双师承诺继匠","刀魂醒金九环尊主","无情辞主共推舞麟","七十亿竞得冰心","心跳解围金银反控"]],["斗3","天海风暴篇",["海风卸责坦言盼家","惜才促议两军轮换"]],["斗3","斗灵救亲篇",["千灵潜海密赴斗灵","血龙失控镇狱毁塔","临别留方揭非亲生"]],["斗3","五神之决篇",["笑面迎主约夜试手","拒联姻难以爱易国","败者守约复盘赢敬","雅陪步行晶赌履约","圣灵越限一生祝子","履约交货入宫送别"]],["斗3","归海复院篇",["提前辞星罗潜艇归","父环封雷九环成真","议会定罪封门堵港","半月筑罩校友聚力"]],["斗3","银龙招亲篇",["借仪式授招亲之计","三锤示范渡劫差一","护猿震斧验台生死","黑甲复演获八级证","循环开战兽台收客","三日沉思七彩入海","神戟忆影证亲相认","末轮破牌龙皇伤敌","龙泪通灵受托复族"]],["斗3","泰坦魔灾篇",["筹设湖防分道离明","血种护灵预设诱杀","本源龙纹晋升超斗"]],["斗3","双院争锋篇",["厚奖招新暗设封压","阳木三叠斩胜嗜血","硬承准神古树护还"]],["斗3","战殿取炮篇",["决取天国联唐筹援","劫雷洗死戟控脱围","拳退兵痞借乱脱身","四甲对赌两百吨金","十八洞天塔敌设伏","万锤自然千锻生灵","女劝止戮魔皇掌掴"]],["斗3","极北鏖战篇",["威压开道两禁破东","圣舞覆阵三准退潮","王牌火侦尽殁蜂群","雷枪圣舞只换暂缓","银金相拥三核破极","环升获骨冰桥留约","三龙吞军破耗战计","魔剑弑姐双凤同陨"]],["斗3","群雄赌战篇",["封口成约双龙携手","阳木刀传警智谋未消"]],["斗3","神王收网篇",["龙皇耀毁魔女挡刃","银王明言禁开末封","六怪研阵拟抗神敌"]],["斗3","金银永冻篇",["晨别老陈独赴求婚","墨蓝调军梓晨筑防","赌忆尽明仍言不悔"]],["斗4","天罗童年篇",["冰蛋破壳双亲失忆","童年暗线与远星旧战","双生武魂守秘入学","期末龙威与初次远航","博物重逢求作家师","双血初险娜娜授法","父赴远星枭龙设局","商厦惊变银龙救子"]],["斗4","高能少年篇",["送师候父高能初考","昏儿获救新歌护生","迁城入班三友初识","召来千秋双草定辅","迷宫反败三友夺首","星战拜师极训迎考","守擂越阶双师共授","三年成长星途各异","同窗旧事与远行前缘","少年驾机金龙破舰","天斗重逢双黄破关"]],["斗4","史莱克海选篇",["返校初测攀壁寻机","海选夺魁魂骨让友","结伴魔猿反杀追敌","末日混战彩爆保分","加考问心同赴险途","结盟入塔共退树妖"]],["斗4","史莱克考核篇",["远航母星生命亲和","体测真擂三环逆胜","分科拼命携友入围","双阳试炼九人合猎","猿王破围九人归营"]],["斗4","稀奇战队篇",["正式入院三友择师","首课明责初争生命徒","怪队初登越阶斗魂","一箭惊场双武获诊","九彩入手各逢异变","晶核化龙异兽成灵","分职习锻金兽吞湖","重逢唐乐凡铁通灵"]],["斗4","资源星历练篇",["穷修再赌联手争奖","雾分强敌神戟定胜","双莲入湖积锻攒甲","千锻成材备考聚队","联队采矿冰屋护身","土灵助关舍身断后","亲师相见五日整技","拍场夺枪银龙退敌"]],["斗4","全班争额篇",["全班联名争兽神礼","强控胜雷真戟退骨","巨款购宝备战刀客","三控断刀连胜还贷","燃甲融箭强破二铠","全班撑时比蒙觉醒"]],["斗4","精灵星篇",["长航观礼虎王认妹","安乐双选群兽择人","潜湖食果虎化人形","帝天认主双凶成灵"]],["斗4","星战实验篇",["星班立约生命环择主","合练备航天堂星考试","黑角受困强闯大黑牙","毁店脱围押师夺舰","隐舰返家双龙定渊","师护约战赢舰归院"]],["斗4","龙源星篇",["积学成甲假归修家缘","双凶化形再探斗天路","毒星登陆初救友军","城头守阵狂战险局","均功猎炼湖边托后事","天翼成名神殿识血"]],["斗4","天翼初航篇",["伏击海盗隐舰售金","暗探无功归校争额","逐场争锋八比一定"]],["斗4","森罗星篇",["赴森罗双泉识祖缘","五人轮战全胜主场","斗兽接力末关压轴","龙威破纪录骨洞择伴","树精催药双泉炼身"]],["斗4","生命学派篇",["长修将毕各家藏忧","三草护关五红成核","生态舰认主守底牌","新甲传情共担母病","火助魂锻旧情复动","星战预练巡演寻忆","高级灵台风暴破甲","逃涡脱塔备考全班","毕业夺舰天翼显威","圣渊认子隐情渐释"]],["斗4","神王核心篇",["返龙源星深探灰雾","神识锁舰娜娜护生","四方争援再赴恒星","三探火海救回银蛋","大悲定志归家认养恩","全班录内院独闯血门","血海试炼父枪认亲"]],["斗4","第七舰队篇",["授衔远航全翼入军","舰队对垒奉令自由侦","潜入矿星盗走空之虫","初潜天龙赌石立身份","拍晶探库嫁祸脱身"]],["斗4","潜龙双姝篇",["归院交晶洗礼破六","搬灵获准神雷初成","殊功授勋再潜天龙","皇家认女暗咒锁身","金龙公主获骑士保","同伴炼血全翼淬体"]],["斗4","升龙逐魁篇",["神甲龙枪共赴升龙","双吼夺首先凝神识","认主晋位三胜入围","血契换髓炼体候赛","循环初战仙气润众","龙枪杀敌双姝连胜","六翼血战圣台赐彩","组合决赛携手入八","晶骨双奖诸骑议血","燃血苦战瞬移夺魁"]],["斗4","内院七怪篇",["重奖定席植物归乡","亲子团聚彩链赠儿","湖上留灯旧情互答","银龙苏醒万年相逢","七怪正名轮战内院","箭斩红莲渡劫成神","平剑定号亲情相守"]],["斗4","龙厅雷淬篇",["双亲护雷接收银鹏","独线报军带监潜星","首座召见七彩择主","龙厅潮涌帝天识墓","光暗淬体磨应变鳞"]],["斗4","天马会盟篇",["龙舍遇天养跨门赴会","招亲开擂双姝连胜","神魔苦斗创毁入身","议政合盟擂战未休","雷退神魔拒绝求婚","深红临会联邦成立","私信出星百日压境"]],["斗4","龙神之路篇",["七彩劫起帝天献祭","十年约定双龙成神","返城助友再获界令","龙骨问志得力归来","领军制案神甲成器","助老返青张认干女"]],["斗4","龙马竞宝篇",["龙蛋精金竞得神剑","神器落定暗议护身","登临神果天养核竞拍","分宝聚友整装蓝海军"]],["斗4","天和烽火篇",["天和认局血域降星","四族整军待令潜侦","试枪破返援舰撞盾","暗吸龙髓双亲护险","巨虫追战魅皇逼关","地战守钱双友成神","主从定契援至域遁"]],["斗4","天马血战篇",["天养守星七老赴死约","神火遗命群骨护王","银龙破域母舰合甲","承遗命领使联邦"]],["斗4","联邦出使篇",["舰拒使团生态炮碎星","归院候谈银龙重掌塔","国会陈危清风辞部","联防签约空虫助晋升"]],["斗4","双星守御篇",["逼皇交舰龙界迎主","血域再袭四强并战","金银赴援舰炮退母","残圣夺舍秀秀献祭","新王即位三月备劫"]],["斗4","龙神终考篇",["龙神闭考神王压境","考内救子再寻神星路","天养舍识无双赴绝境","神界归返诸王炼龙","归还金银执法过考","诀别证婚蓝焰追妻"]]];
/* 斗罗变量 · 共用规则（纯函数，不碰 z、不碰宿主）
 * 构建时原样拼进 ZOD 脚本；测试时用 vm 载入。
 * 数值依据：设计决定.md §4、§5、§9；考据 A、B、C。改规则先改设计决定，再改这里。
 */

// ───────── 小工具 ─────────
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const entriesOf = (o) => (isObj(o) ? Object.entries(o) : []);

const CN_DIGIT = '零一二三四五六七八九';
// 0–9999 的中文数字（够年限、点数显示用）
function cnSmall(n) {
  n = Math.floor(n);
  if (n === 0) return '零';
  const units = [['千', 1000], ['百', 100], ['十', 10]];
  let out = '', zero = false;
  for (const [u, base] of units) {
    const d = Math.floor(n / base) % 10;
    if (d) { if (zero) out += '零'; out += (d === 1 && u === '十' && !out ? '' : CN_DIGIT[d]) + u; zero = false; }
    else if (out) zero = true;
  }
  const last = n % 10;
  if (last) out += (zero ? '零' : '') + CN_DIGIT[last];
  return out;
}
function cnNumber(n) {
  n = Math.round(n);
  if (n < 10000) return cnSmall(n);
  const wan = Math.floor(n / 10000), rest = n % 10000;
  if (wan >= 10000) return cnNumber(Math.floor(wan / 10000)) + '亿' + (wan % 10000 ? cnSmall(wan % 10000) + '万' : '');
  return cnSmall(wan) + '万' + (rest ? (rest < 1000 ? '零' : '') + cnSmall(rest) : '');
}

// “3.2万”“十万年”“32000”“二十万” → 数字；认不出返回 null
const CN_VAL = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function parseCnInt(s) {
  let total = 0, section = 0, num = 0, seen = false;
  for (const ch of s) {
    if (ch in CN_VAL) { num = CN_VAL[ch]; seen = true; }
    else if (ch === '十' || ch === '百' || ch === '千') {
      const m = ch === '十' ? 10 : ch === '百' ? 100 : 1000;
      section += (num || (ch === '十' ? 1 : 0)) * m; num = 0; seen = true;
    } else if (ch === '万' || ch === '亿') {
      const m = ch === '万' ? 1e4 : 1e8;
      total += (section + num) * m; section = 0; num = 0; seen = true;
    } else return null;
  }
  return seen ? total + section + num : null;
}
function parseAmount(v) {
  if (isNum(v)) return v;
  if (typeof v !== 'string') return null;
  const s = v.replace(/[\s,，]/g, '').replace(/(?:字斗铠|年|级|点|字|%|％)$/u, '').replace(/^约/u, '');
  if (!s) return null;
  let m = s.match(/^(-?\d+(?:\.\d+)?)(万|亿)?$/u);
  if (m) return Number(m[1]) * (m[2] === '万' ? 1e4 : m[2] === '亿' ? 1e8 : 1);
  m = s.match(/^(-?\d+(?:\.\d+)?)万(\d+)$/u);
  if (m) return Number(m[1]) * 1e4 + Number(m[2]);
  return parseCnInt(s);
}

// ───────── 斗罗历日期 ─────────
// 日期键 = 年×10000 + 月×100 + 日；“前N年”为负年。只用来比先后。
function dateKey(text) {
  if (isNum(text)) return Math.trunc(text);
  if (typeof text !== 'string') return null;
  const s = text.replace(/\s/g, '').replace(/^斗罗历/u, '');
  const m = s.match(/^(前)?(\d{1,9})年(?:(\d{1,2})月(?:(\d{1,2})日)?)?/u);
  if (!m) return null;
  const y = (m[1] ? -1 : 1) * Number(m[2]), mo = m[3] ? Number(m[3]) : 1, d = m[4] ? Number(m[4]) : 1;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return y * 10000 + mo * 100 + d;
}
function splitKey(k) {
  const y = Math.floor(k / 10000), md = k - y * 10000;
  return [y, Math.floor(md / 100), md % 100];
}
const pad2 = (n) => String(n).padStart(2, '0');
function fmtKey(k) {
  const [y, m, d] = splitKey(k);
  return (y < 0 ? '前' + -y : String(y)) + '年' + pad2(m) + '月' + pad2(d) + '日';
}
const fmtDate = (k) => '斗罗历' + fmtKey(k);
const fmtRange = (a, b) => (a === b ? fmtDate(a) : fmtDate(a) + '至' + fmtKey(b));
// 日期键 ↔ 日序（按公历大小月、闰年算，只用来数天数：气运死劫倒计时、开局后 N 天的期限）
function dayNo(k) {
  const [y0, m, d] = splitKey(k);
  const y = y0 - (m <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * ((m + 9) % 12) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
}
function keyOfDay(n) {
  const era = Math.floor(n / 146097), doe = n - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
  return (yoe + era * 400 + (m <= 2 ? 1 : 0)) * 10000 + m * 100 + d;
}
const addDays = (k, n) => keyOfDay(dayNo(k) + n);

const PARTS = Object.freeze(['斗1', '斗2', '神界', '英雄', '斗3', '斗4']);
const PART_START = Object.freeze({ 斗1: 26310101, 斗2: 126310101, 神界: 224450101, 英雄: 226461001, 斗3: 226310101, 斗4: 326310101 });
const NEXT_PART = Object.freeze({ 斗1: '斗2', 斗2: '神界', 神界: '斗3', 英雄: '斗4', 斗3: '斗4', 斗4: null });
// 日历默认部（凡间主线）：斗1 部起点之前也算斗1（前史）；与斗3同期的神界支线《唐门英雄传》由 wantsHeroTrack 粘性识别
function partOf(key) {
  if (!isNum(key)) return null;
  if (key >= PART_START.斗4) return '斗4';
  if (key >= PART_START.斗3) return '斗3';
  if (key >= PART_START.神界) return '神界';
  if (key >= PART_START.斗2) return '斗2';
  return '斗1';
}
const partNo = (p) => PARTS.indexOf(p);

/** 一部正篇的最后结束日（幕索引里没有这一部时为 null） */
function partEnd(index, part) {
  const b = ((index && index.部) || []).find((x) => x.名 === part);
  return b && b.正篇.length ? Math.max(...b.正篇.map((a) => a[2])) : null;
}
function explicitHeroTrack(index, hint) {
  if (!hint) return false;
  if (hint === '英雄') return true;
  if (!isObj(hint)) return false;
  if (hint.当前部 === '英雄') return true;
  if (typeof hint.幕 === 'string' && hint.幕) {
    const hb = ((index && index.部) || []).find((b) => b.名 === '英雄');
    if (hb) {
      if (hb.前史篇 && hint.幕.startsWith(hb.前史篇)) return true;
      if (hb.前史.some((a) => a[0] === hint.幕) || hb.正篇.some((a) => a[0] === hint.幕)) return true;
    }
  }
  return false;
}
function wantsHeroTrack(index, hint) {
  if (explicitHeroTrack(index, hint)) return true;
  return isObj(hint) && hint.当前部 === '神界' && hint.时层 === '神界';
}
function inHeroSpan(index, key, explicit) {
  const yxEnd = partEnd(index, '英雄');
  if (yxEnd == null) return false;
  if (explicit) return key <= yxEnd;
  const sjEnd = partEnd(index, '神界');
  const lo = sjEnd != null ? sjEnd : PART_START.神界;
  return key > lo && key <= yxEnd;
}
// 斗3《龙王传说前史篇》第 4–14 幕（16346–22625 年凡间历史）与《神界传说》时间重叠：
// 当玩家开局选斗3 或当前已在斗3 凡间线（未显式切入神界时层）且未越过斗3 正篇终局时，粘性保持归属“斗3”
function explicitDou3Track(index, hint) {
  if (!hint) return false;
  if (hint === '斗3') return true;
  if (!isObj(hint)) return false;
  if (hint.时层 === '神界') return false;
  if (hint.当前部 === '斗3') return true;
  if (typeof hint.幕 === 'string' && hint.幕) {
    const d3 = ((index && index.部) || []).find((b) => b.名 === '斗3');
    if (d3) {
      if (d3.前史篇 && hint.幕.startsWith(d3.前史篇)) return true;
      if (d3.前史.some((a) => a[0] === hint.幕) || d3.正篇.some((a) => a[0] === hint.幕)) return true;
    }
  }
  return false;
}
function inDou3MortalSpan(index, key) {
  const d3End = partEnd(index, '斗3');
  if (d3End == null) return false;
  const d2End = partEnd(index, '斗2');
  const lo = d2End != null ? d2End : PART_START.斗2;
  return key > lo && key <= d3End;
}
/** 剧情归哪一部管（= 当前部）：先按部起点落到日历上的部；过了这一部正篇的结尾，就归下一部（下一部的前史）。
 *  若明确在《唐门英雄传》支线（或从神界传说在神界时层延续下来），在英雄传尾声前都保持为“英雄”，之后并入“斗4”；
 *  若明确在《龙王传说》凡间线（含 16346–22625 年与神界传说重叠的凡间前史）且未入神界时层，在斗3 终局前保持为“斗3”。 */
function contentPart(index, key, hint) {
  if (!isNum(key)) return null;
  if (wantsHeroTrack(index, hint) && inHeroSpan(index, key, explicitHeroTrack(index, hint))) return '英雄';
  if (explicitDou3Track(index, hint) && inDou3MortalSpan(index, key)) return '斗3';
  const p = partOf(key);
  if (!p) return null;
  const end = partEnd(index, p);
  const next = NEXT_PART[p];
  return end != null && key > end && next ? next : p;
}

// ───────── 原作指导：按外界日期定位当前幕 ─────────
// 索引格式（build.py 生成）：{ 部: [{ 名, 前史篇, 前史: [[幕名, 起, 止, 事]], 正篇: [[幕名, 起, 止, 事]] }] }
// 事 = [[事件号, 起, 止, 标题]]
const EMPTY_LOC = Object.freeze({ 来源: '无', 篇: null, 幕: null, 下一幕: null, 指导名: null, 事件: [] });
const actPian = (name) => (name ? String(name).split('·')[0] : null);

function pickPrehistory(book, key) {
  const all = [];
  book.前史.forEach((act, i) => act[3].forEach(([no, a, b, title]) => all.push({ id: `第${i + 1}幕事件${no}`, a, b, title })));
  all.sort((x, y) => x.a - y.a || x.b - y.b);
  const ongoing = all.filter((e) => e.a <= key && key <= e.b);
  const past = all.filter((e) => e.b < key).sort((x, y) => x.b - y.b).slice(-2);
  const next = all.filter((e) => e.a > key).slice(0, Math.max(3, 6 - ongoing.length));
  const picked = [...past, ...ongoing.slice(-4), ...next];
  const seen = new Set();
  return picked.filter((e) => !seen.has(e.id) && seen.add(e.id)).sort((x, y) => x.a - y.a).map((e) => [e.id, e.a, e.b, e.title]);
}
function prehistoryLoc(book, key) {
  const first = book.正篇[0];
  return {
    来源: '前史篇', 篇: book.前史篇, 幕: null, 下一幕: first ? first[0] : null,
    指导名: book.前史篇 + '（按日期取）', 事件: pickPrehistory(book, key),
  };
}

/**
 * @param index  幕索引
 * @param key    外界日期键
 * @param prev   { 幕: 上一次的指导名, 事件: {id: {状态}} }，用于同一天开始的几幕依次推进
 * @param hint   可选：当前部名或 { 当前部, 幕, 时层 }，用于识别与斗3同期的《唐门英雄传》支线
 */
function locateAct(index, key, prev, hint, opts) {
  if (!index || !isNum(key)) return { ...EMPTY_LOC };
  const explicitHero = explicitHeroTrack(index, hint) || explicitHeroTrack(index, prev);
  const useHero = explicitHero || wantsHeroTrack(index, hint) || wantsHeroTrack(index, prev);
  const hintBlocksDou3 = hint === '神界' || hint === '英雄' || (isObj(hint) && (hint.时层 === '神界' || (hint.当前部 && hint.当前部 !== '斗3')));
  const useDou3 = !useHero && !hintBlocksDou3 && (explicitDou3Track(index, hint) || explicitDou3Track(index, prev)) && inDou3MortalSpan(index, key);
  const part = useHero && inHeroSpan(index, key, explicitHero) ? '英雄' : useDou3 ? '斗3' : partOf(key);
  const books = index.部 || [];
  const book = books.find((b) => b.名 === part);
  const heroBook = books.find((b) => b.名 === '英雄');
  const nextName = part === '神界' && useHero && heroBook && heroBook.正篇.length ? '英雄' : NEXT_PART[part];
  const nextBook = nextName ? books.find((b) => b.名 === nextName) : null;
  if (!book || !book.正篇.length) return { ...EMPTY_LOC };
  const acts = book.正篇;
  if (key < acts[0][1]) return prehistoryLoc(book, key);
  let last = 0;
  for (let lo = 0, hi = acts.length - 1; lo <= hi;) {
    const mid = (lo + hi) >> 1;
    if (acts[mid][1] <= key) { last = mid; lo = mid + 1; } else hi = mid - 1;
  }
  // 幕的时间跨度彼此重叠（长事件把“本幕时间”拉长）。推进规则：
  // 从上一轮所在的幕出发（没有就从“开始日 ≤ 外界日期的最后一幕”所在的同日组第一幕出发），
  // 这一幕已经整段过去，或它到期的事件都有了结果，才推进到下一幕；最远推进到开始日 ≤ 外界日期的最后一幕。
  // 批处理中（opts.lockAct）：整轮 <JSONPatch> 尚未执行完毕前锁在当前幕，防止第 1 条补丁提前跳幕导致后续同编号事件串台写入下一幕。
  let g0 = last;
  while (g0 > 0 && acts[g0 - 1][1] === acts[last][1]) g0 -= 1;
  const pi = prev && prev.幕 ? acts.findIndex((a) => a[0] === prev.幕) : -1;
  const lockAct = !!(opts && opts.lockAct && pi >= 0);
  let cur = lockAct ? pi : (pi >= 0 && pi <= last ? pi : g0);
  if (!lockAct) {
    while (cur < last) {
      const [, , end, evs] = acts[cur];
      if (key > end) { cur += 1; continue; }
      const st = cur === pi ? (prev && prev.事件) || {} : {};
      const due = evs.filter((e) => e[1] <= key);
      if (due.every(([no]) => st['事件' + no] && st['事件' + no].状态 && st['事件' + no].状态 !== '未发生')) cur += 1;
      else break;
    }
  }
  if (!lockAct && cur === last) {
    const lastEnd = Math.max(...acts.map((a) => a[2]));
    if (last === acts.length - 1 && key > lastEnd) {
      // 两部之间：用下一部的前史篇
      return nextBook && nextBook.正篇.length ? prehistoryLoc(nextBook, key) : { ...EMPTY_LOC };
    }
    if (key > acts[last][2] && last + 1 < acts.length && key < acts[last + 1][1]) {
      return { 来源: '幕间', 篇: actPian(acts[last + 1][0]), 幕: null, 下一幕: acts[last + 1][0], 指导名: null, 事件: [] };
    }
  }
  const act = acts[cur];
  return {
    来源: '当前幕', 篇: actPian(act[0]), 幕: act[0], 下一幕: acts[cur + 1] ? acts[cur + 1][0] : (nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null),
    指导名: act[0], 事件: act[3].map(([no, a, b, title]) => ['事件' + no, a, b, title]),
  };
}

// 篇级时间表（外界日期未设定时给 AI 定日期用）
function pianTable(index) {
  const rows = [];
  for (const book of (index && index.部) || []) {
    const by = new Map();
    for (const [name, a] of book.正篇) {
      const p = actPian(name);
      if (!by.has(p)) by.set(p, { 篇: p, 起: a, 幕数: 0 });
      by.get(p).幕数 += 1;
    }
    rows.push(...[...by.values()].map((r) => ({ 部: book.名, ...r })));
  }
  return rows;
}

// ───────── 力量辅助（3.0.0 综合战力与对抗骰详见 共用/战力.js，ADR 0016）─────────
const GOD_LEVEL = Object.freeze({ 神官: 99, 三级神: 100, 二级神: 110, 一级神: 120, 准神王: 135, 神王: 150 });
const BEAST_POINTS = [[10, 10], [100, 24], [1e3, 44], [1e4, 70], [5e4, 86], [1e5, 95], [1e6, 109]];
const FIERCE_POINTS = [[2e5, 98], [3e5, 100], [4e5, 101], [5e5, 103], [7e5, 105], [8e5, 108], [9e5, 108], [9.9e5, 109], [1e6, 109]];
const NON_COMBAT_BEAST = /天梦冰蚕|非战斗魂兽|不擅战斗|无战斗力|无攻击力/u;
function isNonCombatBeast(p) {
  if (!p) return false;
  const text = [p.姓名, p.种族, p.身份, p.说明].filter(Boolean).join(' ');
  return NON_COMBAT_BEAST.test(text);
}
function logInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (Math.log10(x) - Math.log10(x0)) / (Math.log10(x1) - Math.log10(x0)) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
function linInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (x - x0) / (x1 - x0) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
// 魂兽修为年限 → 魂力池容量参考阶（供 maxSoulPower 派生蓝条上限用）
function beastLevel(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 1e6) return 109;
  if (fierce || years >= 2e5) return Math.round(logInterp(FIERCE_POINTS, Math.max(years, 2e5)));
  if (years < 10) return Math.max(1, Math.round(years));
  return Math.round(logInterp(BEAST_POINTS, years));
}
function activeSoul(p) {
  const list = entriesOf(p && p.武魂).filter(([, w]) => w && w.形态 !== '血脉');
  const on = list.find(([, w]) => w.使用中);
  return on ? on[1] : list[0] ? list[0][1] : null;
}
const hasSeat = (p) => !!(p && p.神途 && p.神途.神位);
const isTrueGod = (p) => hasSeat(p) || !!(p && p.神阶 && GOD_LEVEL[p.神阶] >= 100);
const PEAK_TIERS = Object.freeze(['准半神', '半神', '准神']);
// 极限阶位的显示：斗3（及神界、英雄）用原名；斗4 准神叫半步神级、另两层不另标；斗1、斗2 不出现这三个词
function peakLabel(tier, part) {
  if (!PEAK_TIERS.includes(tier)) return null;
  if (part === '斗1' || part === '斗2') return null;
  if (part === '斗4') return tier === '准神' ? '半步神级' : null;
  return tier;
}

// ───────── 称号、下一道坎、精神力境界 ─────────
const TITLES = ['魂士', '魂师', '大魂师', '魂尊', '魂宗', '魂王', '魂帝', '魂圣', '魂斗罗', '封号斗罗'];
function beastTitle(years, fierce) {
  if (!isNum(years)) return '魂兽';
  if (years >= 1e6) return '百万年魂兽';
  if (fierce) return '凶兽';
  if (years >= 1e5) return '十万年魂兽';
  if (years >= 1e4) return '万年魂兽';
  if (years >= 1e3) return '千年魂兽';
  if (years >= 100) return '百年魂兽';
  return '十年魂兽';
}
function titleOf(p, part) {
  const seat = p.神途 && p.神途.神位;
  if (seat && seat.神阶) return seat.神阶;
  if (p.神阶 && GOD_LEVEL[p.神阶]) return p.神阶;
  const L = p.魂力等级;
  if (!isNum(L)) return p.出身 === '魂兽' || isNum(p.修为年限) ? beastTitle(p.修为年限, p.凶兽) : '';
  if (L >= 100 && part === '斗4') return L >= 120 ? '超神' : L >= 110 ? '真神' : '神级';
  if (L >= 99) return part === '斗1' ? '绝世斗罗' : '极限斗罗';
  if (L >= 95) return part === '斗1' ? '巅峰斗罗' : '超级斗罗';
  // 卡在整十级时，已经拿到下一个魂环就算进了下一档（30 级三环＝魂尊）
  const idx = Math.max(Math.ceil(L / 10) - 1, Math.min(ringCount(p), Math.floor(L / 10)));
  return TITLES[clampN(idx, 0, 9)];
}
const RING_ORD = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
function ringCount(p) {
  let n = 0;
  for (const [, w] of entriesOf(p.武魂)) {
    if (!w || w.形态 === '血脉') continue;
    n = Math.max(n, (w.魂环 || []).filter((r) => r && !r.神级).length);
  }
  return n;
}
// 魂核（§27.5）：第一颗斗1、斗2、神界、英雄 90 级，斗3、斗4 70 级；99 级要第二颗。凝成、开裂、受损、封印都算有；只提醒，不拦升级
const CORE_HELD = Object.freeze(['凝成', '开裂', '受损', '封印']);
const coreGate = (part) => (part === '斗3' || part === '斗4' ? 70 : 90);
const coresHeld = (p) => (Array.isArray(p && p.魂核) ? p.魂核.filter((c) => c && CORE_HELD.includes(c.阶段)).length : 0);
const coresNeeded = (level, part) => (!isNum(level) ? 0 : level >= 99 ? 2 : level >= coreGate(part) ? 1 : 0);
function nextHurdle(p, part, isHero) {
  const res = ringHurdle(p, part, isHero);
  const L = p.魂力等级;
  if (!res || !isNum(L) || (p.神途 && p.神途.神位) || (p.神阶 && GOD_LEVEL[p.神阶]) || L > 99) return res;
  // NPC 没记过魂核时当资料不全，不提醒（同魂环）
  if (!isHero && !(Array.isArray(p.魂核) && p.魂核.length)) return res;
  const held = coresHeld(p), nowNeed = coresNeeded(L, part);
  const ord = (n) => RING_ORD[n] || n;
  // 魂核的话插在“；再往上需……”前面
  const put = (txt) => ({ ...res, 说明: res.说明.includes('；再往上') ? res.说明.replace('；再往上', txt + '；再往上') : res.说明 + txt });
  if (nowNeed > held) {
    const why = held === 0 ? `${coreGate(part)} 级起要有魂核` : '99 级要第二魂核';
    return put(`；缺第${ord(held + 1)}魂核（${why}，现有 ${held} 颗；不拦升级）`);
  }
  const T = res.等级;
  if (isNum(T) && T <= 99 && coresNeeded(T, part) > held) return put(`，并凝第${ord(held + 1)}魂核`);
  return res;
}
function ringHurdle(p, part, isHero) {
  const L = p.魂力等级;
  const peak = part === '斗1' ? '绝世斗罗' : '极限斗罗';
  const seat = p.神途 && p.神途.神位;
  if (!isNum(L)) {
    const y = p.修为年限;
    if (!isNum(y)) return null;
    if (y < 1e5) return { 等级: null, 说明: `十万年天劫 · 尚余${cnNumber(1e5 - y)}年` };
    if (y < 1e6) return { 等级: null, 说明: p.凶兽 ? '下一次天劫 · 迈向百万年' : '十万年天劫已至 · 渡过即为凶兽' };
    return { 等级: null, 说明: '百万年 · 近神' };
  }
  if (seat && part !== '斗4') return { 等级: null, 说明: '已成神 · 神阶晋升随剧情' };
  if (part === '斗4') {
    if (L >= 120) return { 等级: 150, 说明: '神王（推定 150 级以上）' };
    if (L >= 110) return { 等级: 120, 说明: '120 级 · 超神' };
    if (L >= 100) return { 等级: 110, 说明: '110 级 · 真神' };
    if (L >= 99) return { 等级: 100, 说明: '100 级 · 神级（第十阶）' };
  } else if (L >= 99) return { 等级: null, 说明: `99 级 · ${peak}；再往上需继承神位` };
  if (L >= 90) return { 等级: 99, 说明: part === '斗4' ? `99 级 · ${peak}` : `99 级 · ${peak}；再往上需神位` };
  const rings = ringCount(p);
  // 等级已经越过了魂环数撑得住的瓶颈（不硬压，只提醒）。NPC 一个魂环都没记时当资料不全，不提醒。
  const owed = Math.min(9, Math.ceil(L / 10) - 1);
  if (rings < owed && (isHero || rings > 0)) {
    return { 等级: (rings + 1) * 10, 说明: `${L} 级应有 ${owed} 个魂环，现记 ${rings} 个 · 缺第${RING_ORD[rings + 1] || rings + 1}魂环` };
  }
  let T = Math.max(10, Math.ceil(L / 10) * 10);
  while (rings >= T / 10 && T < 90) T += 10;
  const need = T / 10;
  return { 等级: T, 说明: `${T} 级瓶颈 · 需第${RING_ORD[need] || need}魂环` };
}
const SPIRIT_REALMS = ['灵元境', '灵通境', '灵海境', '灵渊境', '灵域境', '神元境'];
function spiritRealm(points, part) {
  if (!isNum(points)) return null;
  const cut = part === '斗4' ? [50, 500, 5000, 20000, 50000] : [100, 500, 5000, 20000, 50000];
  let i = 0;
  while (i < cut.length && points >= cut[i]) i += 1;
  return SPIRIT_REALMS[i];
}

// ───────── 魂环颜色 ─────────
function ringColor(r) {
  if (r.神级) return '神金';
  if (r.凶兽) return '橙金';
  const y = r.年限;
  if (!isNum(y)) return '特殊'; // 血脉魂环等不按年限计的，显示看特殊色
  if (y >= 1e6) return '金';
  if (y >= 1e5) return '红';
  if (y >= 1e4) return '黑';
  if (y >= 1e3) return '紫';
  if (y >= 100) return '黄';
  return '白';
}
const goldLines = (r, color) => (color === '红' && isNum(r.年限) ? Math.floor(r.年限 / 1e5) : 0);

// ───────── 好感 ─────────
const AFFECTION_STAGES = Object.freeze([
  [-151, '不共戴天'], [-101, '仇视'], [-51, '敌意'], [-21, '戒备'], [20, '陌路'],
  [50, '友善'], [100, '信任'], [150, '亲近'], [Infinity, '生死之交'],
]);
function affectionStage(v) {
  if (!isNum(v)) return '陌路';
  if (v <= -151) return '不共戴天';
  for (const [hi, name] of AFFECTION_STAGES.slice(1)) if (v <= hi) return name;
  return '生死之交';
}

// ───────── 时层 ─────────
const LAYERS = Object.freeze(['实际历史', '神界', '小世界', '幻境', '虚拟世界']);
const DAMAGE_MODE = Object.freeze({ 实际历史: '真实', 神界: '真实', 小世界: '真实', 幻境: '只扣精神', 虚拟世界: '投影气血' });

// ───────── 真实魂力容量池（ADR 0007）─────────
const SOUL_POOL_PTS = Object.freeze([
  [0, 20], [10, 100], [20, 240], [30, 500], [40, 1000], [50, 2000], [60, 4000],
  [70, 8000], [80, 15000], [90, 30000], [95, 50000], [99, 80000],
  [100, 150000], [108, 280000], [110, 350000], [120, 800000], [135, 1500000], [150, 2500000], [160, 3500000],
]);
function nicePool(n) {
  const v = Math.max(20, n);
  const step = v < 200 ? 5 : v < 2000 ? 10 : v < 20000 ? 100 : v < 200000 ? 1000 : 5000;
  return Math.round(v / step) * step;
}
function maxSoulPower(p, part) {
  let lv = 0;
  if (p && isNum(p.魂力等级)) lv = p.魂力等级;
  else if (p && isNum(p.修为年限)) lv = isNonCombatBeast(p) && p.修为年限 >= 1e5 ? 100 : beastLevel(p.修为年限, p.凶兽);
  const seat = p && p.神途 && p.神途.神位;
  if (seat && part !== '斗4' && GOD_LEVEL[seat.神阶]) lv = Math.max(lv, GOD_LEVEL[seat.神阶]);
  if (!seat && p && part !== '斗4' && GOD_LEVEL[p.神阶]) lv = Math.max(lv, GOD_LEVEL[p.神阶]);
  return nicePool(linInterp(SOUL_POOL_PTS, Math.max(0, lv)));
}

// ───────── 明文三币钱包与币种校验（ADR 0007）─────────
const SOUL_COIN_UNIT = Object.freeze({
  金魂币: 100, 金币: 100, 金: 100,
  银魂币: 10, 银币: 10, 银: 10,
  铜魂币: 1, 铜币: 1, 铜: 1, 魂币: 1, 铜魂币总计: 1,
});
const PART_CURRENCIES = Object.freeze({
  斗3: new Set(['联邦币', '星罗币', '斗灵币']),
  斗4: new Set(['联邦币', '斗罗币', '龙马币']),
  神界: new Set(),
  英雄: new Set(),
});
function parseSoulCoinValue(val, defaultCopper = 100) {
  if (isNum(val)) return val * defaultCopper;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[\s,，]/g, '').replace(/^约/u, '');
  if (!s) return null;
  const segRe = /(-?\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)(?:枚|个)?(金魂币|银魂币|铜魂币|金币|银币|铜币|金|银|铜)/gu;
  let sum = 0, matched = '', m;
  while ((m = segRe.exec(s)) !== null) {
    const n = parseAmount(m[1]);
    if (n == null) return null;
    const u = m[2].startsWith('金') ? 100 : m[2].startsWith('银') ? 10 : 1;
    sum += n * u;
    matched += m[0];
  }
  if (matched && s.replace(segRe, '') === '') return sum;
  const plain = s.replace(/(?:枚|个)?(?:魂币|币)$/u, '');
  const n = parseAmount(plain);
  return n == null ? null : n * defaultCopper;
}
function splitCopper(totalCopper) {
  const c = Math.max(0, Math.round(totalCopper || 0));
  return { 金魂币: Math.floor(c / 100), 银魂币: Math.floor((c % 100) / 10), 铜魂币: c % 10 };
}
function parseModernCoinValue(val) {
  if (isNum(val)) return val;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[\s,，]/g, '').replace(/^约/u, '').replace(/(?:联邦币|星罗币|斗灵币|斗罗币|龙马币|币|元)$/u, '');
  return parseAmount(s);
}
function normalizeWallet(raw, part) {
  if (!isObj(raw)) return {};
  const keys = Object.keys(raw);
  if (!keys.length) return {};
  const hasSoulCoin = keys.some((k) => Object.prototype.hasOwnProperty.call(SOUL_COIN_UNIT, k));
  if (part === '斗1' || part === '斗2' || (!part && hasSoulCoin)) {
    let copper = 0, seen = false;
    for (const [k, v] of Object.entries(raw)) {
      const unit = SOUL_COIN_UNIT[String(k).trim()];
      if (!unit) continue;
      const c = parseSoulCoinValue(v, unit);
      if (c != null) { copper += c; seen = true; }
    }
    return seen ? splitCopper(copper) : { 金魂币: 0, 银魂币: 0, 铜魂币: 0 };
  }
  if (part && Object.prototype.hasOwnProperty.call(PART_CURRENCIES, part)) {
    const allow = PART_CURRENCIES[part];
    if (!allow.size) return {};
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      const key = String(k).trim();
      if (!allow.has(key)) continue;
      const n = parseModernCoinValue(v);
      if (n != null) out[key] = Math.max(0, Math.round(n));
    }
    return out;
  }
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    const n = parseModernCoinValue(v);
    if (n != null) out[String(k).trim()] = Math.max(0, Math.round(n));
  }
  return out;
}
/** 从玩家开场想法/背景文字中识别显式初始钱数（如“一开始只有1000铜魂币”“身无分文”“500联邦币”）；未提及时返回 null */
function parseWalletHint(text, part) {
  const s = String(text || '');
  if (!s.trim()) return null;
  if (/身无分文|分文皆无|一文不名|分文未带|兜比脸干净/u.test(s)) {
    if (part === '斗1' || part === '斗2') return { 金魂币: 0, 银魂币: 0, 铜魂币: 0 };
    if (part === '斗3' || part === '斗4') return { 联邦币: 0 };
    return {};
  }
  if (part === '斗1' || part === '斗2') {
    const re = /(\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)\s*(?:枚|个)?\s*(金魂币|银魂币|铜魂币|金币|银币|铜币)/gu;
    let copper = 0, hit = false, m;
    while ((m = re.exec(s)) !== null) {
      const n = parseAmount(m[1]);
      if (n == null) continue;
      const u = m[2].startsWith('金') ? 100 : m[2].startsWith('银') ? 10 : 1;
      copper += n * u;
      hit = true;
    }
    return hit ? splitCopper(copper) : null;
  }
  if (part === '斗3' || part === '斗4') {
    const re = /(\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)\s*(联邦币|星罗币|斗灵币|斗罗币|龙马币)/gu;
    const out = {};
    let hit = false, m;
    const allow = PART_CURRENCIES[part];
    while ((m = re.exec(s)) !== null) {
      if (!allow.has(m[2])) continue;
      const n = parseAmount(m[1]);
      if (n == null) continue;
      out[m[2]] = (out[m[2]] || 0) + Math.max(0, Math.round(n));
      hit = true;
    }
    return hit ? out : null;
  }
  return null;
}

/* 斗罗变量 · 3.1.0 全维度综合战力与真战斗 2d10 对抗骰引擎（纯函数，不碰 DOM / z / 宿主）
 * 依赖（同一作用域）：共用/规则.js；宗门血脉加载后可读 bloodTier / bloodLine / BLOOD_TIERS。
 * 设计依据：ADR 0016、ADR 0018（全维度乘算战力、五槽同源统合血脉、凡神平滑收敛与纯交战 2d10 对抗骰参考）。
 */

// ───────── 1. 基准修为战力标尺与双向折算 ─────────
// 裸装 + 同级标准最佳配环下的修为基准锚点（对数线性插值，严格单调递增）
const BASE_POWER_PTS = Object.freeze([
  [0, 8], [1, 15], [10, 100], [20, 300], [30, 1000], [40, 3200],
  [50, 10000], [60, 32000], [70, 120000], [80, 400000], [89, 1100000],
  [90, 1500000], [91, 2200000], [92, 3300000], [93, 5000000], [94, 7500000],
  [95, 16000000], [96, 24000000], [97, 36000000], [98, 55000000], [99, 90000000],
  [100, 800000000], [110, 3000000000], [120, 12000000000], [135, 50000000000],
  [150, 200000000000], [160, 500000000000],
]);

// 99 级极限斗罗三阶基准（准半神 9,000万 / 半神 1.5亿 / 准神 2.6亿；神元境再拔高 18%）
const PEAK_BASE_POWER = Object.freeze({ 准半神: 90000000, 半神: 150000000, 准神: 260000000 });

// 神位神阶基准（斗1–斗3 及神界/英雄；斗4 100+ 级与神阶取高）
const GOD_BASE_POWER = Object.freeze({
  神官: 90000000,
  三级神: 800000000,
  二级神: 3000000000,
  一级神: 12000000000,
  准神王: 50000000000,
  神王: 200000000000,
});

// 魂兽与凶兽修为年限基准（已内含该年限魂兽常规体魄与本族基础血脉；帝天 80 万年常态约 3.8 亿）
const BEAST_POWER_PTS = Object.freeze([
  [1, 15], [10, 100], [100, 250], [1000, 4500], [10000, 120000],
  [50000, 650000], [99999, 9500000], [100000, 18000000], [199999, 48000000],
]);
const FIERCE_POWER_PTS = Object.freeze([
  [200000, 65000000], [300000, 100000000], [400000, 135000000],
  [500000, 190000000], [700000, 280000000], [800000, 380000000],
  [900000, 430000000], [990000, 480000000], [1000000, 520000000],
]);

// 对数空间的线性插值（y 取对数，保证指数曲线平滑）
function expInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  const [x0, y0] = points[points.length - 2], [x1, y1] = points[points.length - 1];
  const slope = (Math.log(y1) - Math.log(y0)) / Math.max(1, x1 - x0);
  return Math.exp(Math.log(y1) + Math.min(30, x - x1) * slope);
}

// x 与 y 均取对数插值（用于魂兽年限）
function logLogInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = (Math.log10(Math.max(1, x)) - Math.log10(Math.max(1, x0))) / Math.max(1e-9, Math.log10(x1) - Math.log10(x0));
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  return points[points.length - 1][1];
}

/** 任意修为参考等级（0–160）对应的标准基准战力 */
function basePowerAtLv(lv) {
  if (!isNum(lv) || lv <= 0) return 8;
  return Math.round(expInterp(BASE_POWER_PTS, clampN(lv, 0, 165)));
}

/** 由战力数值反推连续参考阶数（0–160，保留 1 位小数；供折算境界、宗门实力与旧成就条件无损映射） */
function realmLvOfPower(power) {
  const p = isNum(power) ? Math.max(8, power) : 8;
  if (p <= BASE_POWER_PTS[0][1]) return 0;
  for (let i = 1; i < BASE_POWER_PTS.length; i += 1) {
    const [x0, y0] = BASE_POWER_PTS[i - 1], [x1, y1] = BASE_POWER_PTS[i];
    if (p <= y1) {
      // 99 级（9000万）与 100 级神级（8亿）之间是准神/高阶凶兽战力带（映射为 99.0–99.9，满 8 亿才算破百入神级）
      if (x0 === 99 && x1 === 100) {
        if (p < y1) {
          const r = (Math.log(p) - Math.log(y0)) / (Math.log(y1) - Math.log(y0));
          return Math.round((99 + r * 0.9) * 10) / 10;
        }
        return 100;
      }
      const t = (Math.log(p) - Math.log(y0)) / Math.max(1e-9, Math.log(y1) - Math.log(y0));
      return Math.round((x0 + t * (x1 - x0)) * 10) / 10;
    }
  }
  return 160;
}

/** 战力大数字可读化：850 / 3,200 / 12.5万 / 1,850万 / 3.80亿 / 2,000亿 */
function fmtPower(n) {
  if (!isNum(n) || n <= 0) return '0';
  const v = Math.round(n);
  if (v < 10000) return v.toLocaleString('en-US');
  if (v < 100000000) {
    const w = v / 10000;
    const s = w >= 100 ? Math.round(w).toLocaleString('en-US') : w >= 10 ? w.toFixed(1).replace(/\.0$/, '') : w.toFixed(2).replace(/\.?0+$/, '');
    return s + '万';
  }
  const y = v / 100000000;
  if (y >= 10000) {
    const wy = y / 10000;
    return (wy >= 100 ? Math.round(wy).toLocaleString('en-US') : wy.toFixed(1).replace(/\.0$/, '')) + '万亿';
  }
  const s = y >= 100 ? Math.round(y).toLocaleString('en-US') : y >= 10 ? y.toFixed(1).replace(/\.0$/, '') : y.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  return s + '亿';
}

/** 战力数值 → 直观折算境界评语（只读辅助显示，不参与判定） */
function realmTextOfPower(power, part) {
  if (!isNum(power) || power <= 0) return '凡俗未入流';
  const p1 = part === '斗1';
  if (power >= 150000000000) return '神王境战力';
  if (power >= 40000000000) return part === '斗4' ? '约当准神王（135级+）' : '半步神王战力';
  if (power >= 9500000000) return part === '斗4' ? '约当超神级（120级+）' : '约当一级神祇';
  if (power >= 2400000000) return part === '斗4' ? '约当真神级（110级+）' : '约当二级神祇';
  if (power >= 720000000) return part === '斗4' ? '约当神级（100级+）' : '约当三级神祇';
  if (power >= 450000000) return '半步真神极境';
  if (power >= 230000000) return part === '斗4' ? '约当半步神级' : '约当99级准神';
  if (power >= 135000000) return p1 ? '约当99级绝世斗罗高段' : '约当99级半神';
  if (power >= 80000000) return p1 ? '约当99级绝世斗罗' : '约当99级极限斗罗';
  const lv = Math.max(1, Math.min(98, Math.round(realmLvOfPower(power))));
  if (lv >= 95) return `约当 ${lv} 级${p1 ? '巅峰斗罗' : '超级斗罗'}`;
  if (lv >= 91) return `约当 ${lv} 级封号斗罗`;
  if (lv === 90) return '约当 90 级准封号';
  const idx = clampN(Math.ceil(lv / 10) - 1, 0, 8);
  const titles = ['魂士', '魂师', '大魂师', '魂尊', '魂宗', '魂王', '魂帝', '魂圣', '魂斗罗'];
  return `约当 ${lv} 级${titles[idx]}`;
}

/** 魂兽修为年限 → 基准战力 */
function beastBasePower(years, fierce) {
  if (!isNum(years) || years <= 0) return 10;
  if (years >= 1000000) return Math.round(520000000 * Math.pow(years / 1000000, 0.6));
  if (fierce || years >= 200000) return Math.round(logLogInterp(FIERCE_POWER_PTS, Math.max(years, 200000)));
  return Math.round(logLogInterp(BEAST_POWER_PTS, years));
}

// ───────── 2. 三大乘区全维度战力拆解与凡神平滑收敛 ─────────
// 温和递减压缩：防止极端叠加失控，同时保留高配神脉断层优势
function softGain(x, knee = 0.8, tail = 0.45) {
  if (!isNum(x) || x <= 0) return x || 0;
  return x <= knee ? x : knee + (x - knee) * tail;
}

// 凡神平滑收敛：凡间中低阶（≤75级）神脉与越限魂环全额释放跨大阶潜力；高阶凡俗至百级神阶后基准已内含神躯与神环质变，超额配置增幅平滑收窄防破神王线
function divineScale(lv) {
  if (!isNum(lv) || lv <= 75) return 1.0;
  if (lv <= 95) return 1.0 - 0.35 * ((lv - 75) / 20);
  if (lv <= 100) return 0.65 - 0.41 * ((lv - 95) / 5);
  if (lv <= 120) return 0.24 - 0.08 * ((lv - 100) / 20);
  return 0.14;
}

const SOUL_QUALITY_GAIN = Object.freeze({
  废: -0.30, 普通: 0, 优秀: 0.12, 顶级: 0.30, 神级: 0.80, 超神级: 1.65,
});
// 双生/三生次强非血脉武魂品质阶梯（ADR 0020）：消除“顶级+超神”与“废+超神”同分断层
const SUB_SOUL_QUALITY_BONUS = Object.freeze({
  废: 0, 普通: 0, 优秀: 0.04, 顶级: 0.08, 神级: 0.15, 超神级: 0.22,
});
// 极致属性本源乘区（ADR 0020）：非战斗生活类折半、多极致强递减封顶、按最高武魂品质本源重叠折算
const NON_COMBAT_ULT_ATTR_RE = /^(?:食|食物|炼丹|炼器|知识|厨艺|烹饪|锻造|医药|医术|农耕|种植|书画|经商|理财|鉴定|制符|生活|杂艺|工艺|织造|垂钓)$/u;
const ULT_QUALITY_FACTOR = Object.freeze({
  废: 1.0, 普通: 1.0, 优秀: 1.0, 顶级: 1.0, 神级: 0.60, 超神级: 0.40,
});
const ULT_ATTR_BASE_GAIN = 0.20;
const ULT_ATTR_CAP_MULT = 1.65;

function normalizeAttrName(raw) {
  return String(raw || '').trim().replace(/^极致(?:之)?/u, '').trim();
}

function collectUltimateAttrs(p) {
  const seen = new Map();
  for (const [, w] of entriesOf(p && p.武魂)) {
    for (const a of (w && w.属性) || []) {
      if (!a || !a.极致 || !a.名称) continue;
      const name = normalizeAttrName(a.名称);
      if (!name || seen.has(name)) continue;
      const weight = NON_COMBAT_ULT_ATTR_RE.test(name) ? 0.5 : 1.0;
      seen.set(name, { name, weight });
    }
  }
  return [...seen.values()].sort((a, b) => b.weight - a.weight);
}

function calcUltimateAttrGain(p, bestQuality, lvScale) {
  const list = collectUltimateAttrs(p);
  if (!list.length) return { gain: 0, names: [] };
  let weighted = 0;
  for (let i = 0; i < list.length; i += 1) {
    const decay = i === 0 ? 1.0 : i === 1 ? 0.45 : 0.15;
    weighted += list[i].weight * decay;
  }
  const qFactor = ULT_QUALITY_FACTOR[bestQuality] ?? 1.0;
  const gain = Math.min(ULT_ATTR_CAP_MULT, weighted) * ULT_ATTR_BASE_GAIN * qFactor * lvScale;
  return { gain, names: list.map((x) => x.name) };
}
const BLOOD_TIER_GAIN = Object.freeze({
  凡血: 0.06, 灵血: 0.14, 真灵: 0.35, 帝皇: 1.05, 至尊: 3.10, 太初: 5.20,
});
// 血脉气血魂环阶梯威能（如金龙王十八封每两封一环：前4环各+12%，5-7环各+20%，8-9环各+28%）
function calcBloodRingGain(count) {
  let g = 0;
  const n = clampN(Math.round(count || 0), 0, 10);
  for (let i = 1; i <= n; i += 1) g += i <= 4 ? 0.12 : i <= 7 ? 0.20 : 0.28;
  return Math.min(2.0, g);
}
// 魂兽本体基准已含自身年限对应的常规血脉，仅超出年限预期的上位血脉计额外本源增幅
function beastExpectedBloodGain(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 700000) return 0.55;
  if (fierce || years >= 200000) return 0.35;
  if (years >= 100000) return 0.22;
  if (years >= 10000) return 0.10;
  return 0.05;
}

const LUCK_COMBAT_RE = /战力|交战|对敌|杀伐|破防|攻伐|强攻|暴击|锋芒|霸体|不败|越阶|越级|死战|血战|神威|剑意|枪意|拳意|锤意|无敌|护体|减伤|压制对手/u;
const LUCK_COMBAT_TIER = Object.freeze({ 白: 0.03, 黄: 0.06, 紫: 0.10, 红: 0.16, 金: 0.25, 彩: 0.38, 厄: -0.08, 绝: -0.12 });

// 标准最佳配环各环参考年限（两黄两紫五黑）
const STD_RING_YEARS = Object.freeze([400, 700, 1500, 4500, 10000, 20000, 40000, 65000, 90000]);
const BONE_SLOT_WEIGHT = Object.freeze({ 躯干: 1.5, 外附: 1.35, 头: 1.3, 右臂: 1.1, 左臂: 1.0, 左腿: 0.9, 右腿: 0.9 });
const CORE_FORM_GAIN = Object.freeze({ 魂核: 0.12, 精神魂核: 0.14, 同位共振: 0.18, 阴阳互补: 0.24, 龙核: 0.26, 三魂核: 0.30 });
const SELF_SKILL_GAIN = Object.freeze({ 初成: 0.04, 小成: 0.08, 大成: 0.14, 圆满: 0.22 });

// 斗铠 1–6 字穿戴乘数（在宿主修为阶数上平滑衰减：低阶跨大阶，高阶稳步增幅且不虚胖）
const ARMOR_MUL_PTS = Object.freeze({
  1: [[10, 2.20], [50, 1.85], [70, 1.45], [80, 1.28], [90, 1.15], [99, 1.05], [120, 1.02]],
  2: [[10, 3.20], [60, 2.40], [70, 1.85], [80, 1.52], [90, 1.28], [95, 1.15], [99, 1.08], [120, 1.03]],
  3: [[10, 4.50], [60, 3.40], [70, 2.50], [80, 1.90], [90, 1.52], [95, 1.32], [99, 1.18], [120, 1.06]],
  4: [[10, 6.50], [70, 4.50], [80, 3.20], [90, 2.45], [95, 2.15], [99, 1.95], [100, 1.55], [110, 1.32], [120, 1.18], [150, 1.08]],
  5: [[70, 5.50], [90, 3.10], [99, 2.40], [100, 1.95], [110, 1.62], [120, 1.38], [135, 1.22], [150, 1.12]],
  6: [[70, 7.00], [90, 3.80], [99, 2.95], [100, 2.45], [110, 2.05], [120, 1.75], [135, 1.48], [150, 1.25]],
});

const MECH_POWER_FLOOR = Object.freeze({ 白: 300, 黄: 3500, 紫: 25000, 黑: 250000, 红: 2500000 });
const ARTIFACT_SUPER_RE = /龙神枪|龙神战甲|升龙柱|海神三叉戟|三叉戟|修罗剑|修罗魔剑|修罗血剑|黄金龙枪|白银龙枪|银龙枪|天圣裂渊戟|龙神核心|龙神之心|永恒之眼|三界审判之剑|混沌之剑|恨地无环|审判天平|超神器/u;
const ARTIFACT_HALF_RE = /半神器|伪神器|神器雏形|残片|仿品/u;
const ARTIFACT_GAIN = Object.freeze({ 半神器: 0.25, 神器: 0.75, 超神器: 1.85 });

const FUSION_SUPER_RE = /龙神变|九彩神龙|双神龙变|神王融合/u;
const FUSION_GOD_RE = /双神共存|复活之光|璀璨中的凋零|黄金之路|极冻中的炽烈|天帝之锤|紫金蝶龙变|冰霜中的独舞|女神蝶/u;
const FUSION_TOP_RE = /幽冥白虎|妖魅|冰雪飘零|黄金圣龙|天罗地网/u;
const FUSION_TIER_MUL = Object.freeze({ 普通: 1.8, 顶级: 2.8, 神级: 4.5, 超神级: 8.0 });

// 一次性杀器：定装魂导炮弹（1–12级）单发威能峰值 & 绝世唐门暗器表
const SHELL_PEAK_POWER = Object.freeze({
  1: 250, 2: 800, 3: 2800, 4: 9000, 5: 35000, 6: 150000,
  7: 800000, 8: 6000000, 9: 180000000, 10: 700000000, 11: 2500000000, 12: 8500000000,
});
const HIDDEN_WEAPONS = Object.freeze([
  { 名: '观音有泪', 匹配: /观音有泪/u, 峰值: 450000000, 法则破防: true, 耗空魂力: true, 需四绝: true, 说明: '无视防御一点穿透，命中可跨阶重创真神（受神躯不死性约束不秒满血真神），用后魂力归零' },
  { 名: '佛怒唐莲', 匹配: /佛怒唐莲/u, 峰值: 35000000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '唐门绝顶机括范围轰炸，足以重创或轰杀寻常封号斗罗' },
  { 名: '菩提血', 匹配: /菩提血/u, 峰值: 22000000, 法则破防: true, 耗空魂力: false, 需四绝: true, 说明: '凝血化晶破防奇袭' },
  { 名: '阎王帖', 匹配: /阎王帖/u, 峰值: 12000000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '极致剧毒附骨针，无护体神光或极致净化者中则重创' },
  { 名: '暴雨梨花针', 匹配: /暴雨梨花针/u, 峰值: 9000000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '二十七枚连珠攒射破护体罡气' },
  { 名: '孔雀翎', 匹配: /孔雀翎/u, 峰值: 1800000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '三百六十五枚扇面暗器覆盖中低阶强者' },
  { 名: '子母追魂夺命胆', 匹配: /追魂夺命胆/u, 峰值: 450000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '毒雾双球奇袭' },
  { 名: '诸葛神弩', 匹配: /诸葛神弩/u, 峰值: 35000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '机括劲弩齐射威胁魂宗以下' },
]);

function inferArtifactTier(name, rawTier, desc) {
  if (rawTier === '半神器' || rawTier === '神器' || rawTier === '超神器') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (ARTIFACT_SUPER_RE.test(text)) return '超神器';
  if (ARTIFACT_HALF_RE.test(text)) return '半神器';
  return '神器';
}

function inferFusionTier(name, rawTier, desc) {
  if (rawTier === '普通' || rawTier === '顶级' || rawTier === '神级' || rawTier === '超神级') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (FUSION_SUPER_RE.test(text)) return '超神级';
  if (FUSION_GOD_RE.test(text)) return '神级';
  if (FUSION_TOP_RE.test(text)) return '顶级';
  return '普通';
}

/** 生命大层次编号：斗4 以前 0=凡俗, 1=持神位真神, 2=神王；斗4 0=非神, 1=神级, 2=真神, 3=超神, 4=神王 */
function lifeTierOf(p, part) {
  const seat = p && p.神途 && p.神途.神位;
  const rank = (seat && seat.神阶) || (p && p.神阶) || '';
  const L = p && isNum(p.魂力等级) ? p.魂力等级 : 0;
  if (part === '斗4') {
    if (rank === '神王' || L >= 150) return 4;
    if (rank === '准神王' || rank === '一级神' || L >= 120) return 3;
    if (rank === '二级神' || L >= 110) return 2;
    if (rank === '三级神' || L >= 100) return 1;
    return 0;
  }
  if (rank === '神王') return 2;
  if (seat || (rank && GOD_BASE_POWER[rank] >= 800000000)) return 1;
  return 0;
}

/** 计算人物修为基准战力（尚未乘三大配置乘区） */
function calcBasePower(p, part) {
  if (!p) return 10;
  let base = 10;
  const isBeast = !isNum(p.魂力等级) && isNum(p.修为年限);
  if (isNum(p.魂力等级)) {
    base = basePowerAtLv(p.魂力等级);
    if (p.魂力等级 === 99 && !isTrueGod(p)) {
      if (PEAK_BASE_POWER[p.极限阶位]) base = Math.max(base, PEAK_BASE_POWER[p.极限阶位]);
      const sp = p.精神力 || {};
      if (!sp.神识 && spiritRealm(sp.点数, part) === '神元境') base = Math.round(base * 1.18);
    }
  } else if (isBeast) {
    base = beastBasePower(p.修为年限, p.凶兽);
    if (isNonCombatBeast(p)) base = Math.min(base, 45000);
  }
  const seat = p.神途 && p.神途.神位;
  if (seat && GOD_BASE_POWER[seat.神阶]) base = Math.max(base, GOD_BASE_POWER[seat.神阶]);
  if (!seat && p.神阶 && GOD_BASE_POWER[p.神阶]) base = Math.max(base, GOD_BASE_POWER[p.神阶]);
  // 斗4 无神位野神同阶底蕴弱于持神位正神约 25%
  if (part === '斗4' && p.神途 && p.神途.野神 && !seat && isNum(p.魂力等级) && p.魂力等级 >= 100) {
    base = Math.round(base * 0.75);
  }
  return Math.max(8, Math.round(base));
}

/** 计算乘区一：天赋本源区（武魂子乘区 × 血脉气运子乘区；支持血脉形态超神武魂、幼年期渐进释放、五槽跨系血脉与凡神收敛） */
function calcOriginMultiplier(p, baseLv, details) {
  let soulSum = 0;
  let bloodSum = 0;
  const isBeastOnly = !isNum(p && p.魂力等级) && isNum(p && p.修为年限);
  const souls = entriesOf(p && p.武魂).filter(([, w]) => w && w.形态 !== '血脉');
  const bloodRings = entriesOf(p && p.武魂).filter(([, w]) => w && w.形态 === '血脉');
  const lvScale = isNum(baseLv) && baseLv < 30 ? (0.35 + 0.65 * clampN(baseLv / 30, 0, 1)) : 1;

  let bestQuality = null;
  if (souls.length || bloodRings.length) {
    // 遍历全部武魂（含非血脉多武魂与血脉形态武魂），恒取最高品质（ADR 0020）
    let bestQg = -Infinity;
    for (const [, sw] of [...souls, ...bloodRings]) {
      const q = sw && sw.品质;
      if (q == null || !(q in SOUL_QUALITY_GAIN)) continue;
      const qg = SOUL_QUALITY_GAIN[q];
      if (qg > bestQg) { bestQg = qg; bestQuality = q; }
    }
    if (!Number.isFinite(bestQg)) bestQg = 0;
    if (bestQg !== 0) {
      const effQg = bestQg > 0 ? bestQg * lvScale : bestQg;
      soulSum += effQg;
      details.push(`${bestQuality}武魂 ${effQg > 0 ? '+' : ''}${Math.round(effQg * 100)}%`);
    }
    if (souls.length >= 2) {
      const ranked = [...souls].sort((a, b) => (SOUL_QUALITY_GAIN[b[1] && b[1].品质] ?? 0) - (SOUL_QUALITY_GAIN[a[1] && a[1].品质] ?? 0));
      const subQuality = ranked[1] && ranked[1][1] ? ranked[1][1].品质 : null;
      const subBonus = SUB_SOUL_QUALITY_BONUS[subQuality] ?? 0;
      const extra = ((souls.length >= 3 ? 0.32 : 0.20) + subBonus) * lvScale;
      soulSum += extra;
      details.push(`${souls.length >= 3 ? '三生' : '双生'}武魂底蕴 +${Math.round(extra * 100)}%`);
    } else if (souls.length === 1 && bloodRings.length >= 1) {
      const extra = 0.18 * lvScale;
      soulSum += extra;
      details.push(`武魂气血双修 +${Math.round(extra * 100)}%`);
    }
    const ult = calcUltimateAttrGain(p, bestQuality, lvScale);
    if (ult.gain >= 0.01) {
      soulSum += ult.gain;
      const label = ult.names.slice(0, 3).join('、') + (ult.names.length > 3 ? `等${ult.names.length}项` : '');
      details.push(`极致属性（${label}） +${Math.round(ult.gain * 100)}%`);
    }
  }
  if (isNum(p && p.先天魂力) && p.先天魂力 >= 10) {
    const inn = p.先天魂力 >= 20 ? 0.12 : 0.05;
    soulSum += inn;
  }

  // 五槽血脉（主血脉全额，其余跨系次脉按 48% 叠加；同源龙神统合已在 finishBloods 去重；觉醒层渐进释放防幼年爆表）
  let sealRings = 0;
  const bList = entriesOf(p && p.血脉).map(([bn, b]) => {
    const pur = clampN(isNum(b && b.浓度) ? b.浓度 : 60, 0, 100);
    const tier = (b && b.品阶) || (typeof bloodTier === 'function' && b ? bloodTier(b.源位, pur) : '凡血');
    const baseG = BLOOD_TIER_GAIN[tier] || 0.06;
    const cap = Math.max(1, isNum(b && b.觉醒上限) && b.觉醒上限 > 0 ? b.觉醒上限 : 9);
    const wake = clampN(isNum(b && b.觉醒层) ? b.觉醒层 : 0, 0, cap);
    if (cap === 18 && wake >= 2) sealRings = Math.max(sealRings, Math.min(9, Math.floor(wake / 2)));
    const pK = 0.42 + 0.58 * (pur / 100);
    const wK = 0.28 + 0.72 * Math.pow(wake / cap, 1.15);
    const g = baseG * pK * wK * lvScale;
    return { bn, tier, g };
  }).sort((a, b) => b.g - a.g);

  if (bList.length) {
    let bg = bList[0].g + bList.slice(1).reduce((acc, x) => acc + x.g * 0.48, 0);
    if (isBeastOnly) bg = Math.max(0, bg - beastExpectedBloodGain(p.修为年限, p.凶兽));
    if (bg >= 0.02) {
      bloodSum += bg;
      const subCnt = bList.length - 1;
      details.push(`${bList[0].bn}（${bList[0].tier}${subCnt > 0 ? `＋${subCnt}次脉` : ''}）+${Math.round(bg * 100)}%`);
    }
  }

  // 金龙王/血脉气血魂环威能（显式气血魂环数与十八封破封环数取高，不重算也不漏算）
  let brCount = 0;
  for (const [, bw] of bloodRings) brCount += ((bw && bw.魂环) || []).length;
  const effBrCount = Math.max(brCount, sealRings);
  if (effBrCount > 0) {
    const brg = calcBloodRingGain(effBrCount) * lvScale;
    bloodSum += brg;
    details.push(`气血魂环×${effBrCount} +${Math.round(brg * 100)}%`);
  }

  // 战斗相关气运词条（仅主角有，受控上限）
  if (p && p.气运 && isObj(p.气运.词条)) {
    let lg = 0;
    for (const [, e] of entriesOf(p.气运.词条)) {
      if (!e || e.状态 !== '生效') continue;
      if (e.品阶 === '厄' || e.品阶 === '绝') {
        if (/虚弱|重伤|反噬|体弱|折损/u.test(e.代价 || e.效果 || '')) lg += LUCK_COMBAT_TIER[e.品阶] || -0.08;
      } else if (e.类别 === '体质' || e.类别 === '血脉' || LUCK_COMBAT_RE.test(e.效果 || '')) {
        lg += LUCK_COMBAT_TIER[e.品阶] || 0.04;
      }
    }
    lg = clampN(lg, -0.25, 0.55);
    if (Math.abs(lg) >= 0.02) {
      bloodSum += lg;
      details.push(`气运命格 ${lg > 0 ? '+' : ''}${Math.round(lg * 100)}%`);
    }
  }

  const dScale = divineScale(baseLv);
  const sScaled = soulSum > 0 ? soulSum * dScale : soulSum;
  const bScaled = bloodSum > 0 ? bloodSum * dScale : bloodSum;
  const mSoul = Math.max(0.55, 1 + softGain(sScaled, 2.2, 0.60));
  const mBlood = Math.max(0.70, 1 + softGain(bScaled, 4.2, 0.62));
  return Math.max(0.55, Math.round((mSoul * mBlood) * 1000) / 1000);
}

function calcSingleSoulRingGain(rings) {
  if (!Array.isArray(rings) || !rings.length) return 0;
  let rg = 0;
  rings.forEach((r, idx) => {
    if (!r) return;
    if (r.神级) { rg += 0.24; return; }
    const y = isNum(r.年限) ? r.年限 : null;
    if (y != null && y >= 1000000) { rg += 0.44 + (idx < 6 ? 0.14 : 0); return; }
    if (r.凶兽 || (y != null && y >= 200000)) {
      const yy = Math.max(200000, y || 200000);
      rg += 0.26 + 0.09 * Math.log10(yy / 100000) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y >= 100000) {
      const gl = Math.max(1, Math.floor(y / 100000));
      rg += 0.20 + 0.03 * (gl - 1) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y > 0 && idx < STD_RING_YEARS.length) {
      const std = STD_RING_YEARS[idx];
      const ratio = Math.max(10, y) / std;
      if (ratio <= 2.0) {
        rg += clampN(0.055 * Math.log10(ratio), -0.05, 0.03);
      } else {
        rg += clampN(0.055 * Math.log10(2.0) + 0.24 * Math.log10(ratio / 2.0), 0, 0.34);
      }
    }
  });
  return rg;
}

/** 计算乘区二：修为构筑区（主武魂与双生副武魂魂环年限偏离［未填环NPC按标准配环兜底］、六部位+外附魂骨、魂核形态、有意识魂灵、精神力越阶、功法与自创魂技） */
function calcBuildMultiplier(p, part, baseLv, details) {
  let sum = 0;
  const isBeastOnly = !isNum(p && p.魂力等级) && isNum(p && p.修为年限);
  const souls = entriesOf(p && p.武魂).filter(([, sw]) => sw && sw.形态 !== '血脉');

  // 2.1 魂环配置偏离（常态战力脱离“使用中”切换：取有环武魂中配置分最高者全额 + 其余副武魂正向魂环按 50% 协同；ADR 0020）
  const ringedSouls = souls
    .filter(([, sw]) => Array.isArray(sw.魂环) && sw.魂环.length > 0)
    .map(([, sw]) => ({ sw, g: calcSingleSoulRingGain(sw.魂环), q: SOUL_QUALITY_GAIN[sw.品质] ?? 0 }))
    .sort((a, b) => (b.g - a.g) || (b.sw.魂环.length - a.sw.魂环.length) || (b.q - a.q));
  if (ringedSouls.length) {
    let rg = ringedSouls[0].g;
    let subRg = 0;
    for (let i = 1; i < ringedSouls.length; i += 1) {
      subRg += Math.max(0, ringedSouls[i].g) * 0.50;
    }
    rg += subRg;
    if (Math.abs(rg) >= 0.03) {
      sum += rg;
      details.push(`魂环配置${subRg >= 0.05 ? '（含副武魂环）' : ''} ${rg > 0 ? '+' : ''}${Math.round(rg * 100)}%`);
    }
  }

  // 2.2 魂骨总成（躯干 > 外附 > 头 > 右臂 > 左臂 > 双腿 + 六件套共鸣）
  const bones = entriesOf(p && p.魂骨);
  if (bones.length) {
    let bg = 0, mainSlots = 0;
    for (const [slot, b] of bones) {
      if (!b) continue;
      const wt = BONE_SLOT_WEIGHT[slot] || 1.0;
      if (slot !== '外附' && BONE_SLOT_WEIGHT[slot]) mainSlots += 1;
      const y = isNum(b.年限) ? b.年限 : 10000;
      let unit = 0.055;
      if (y >= 1000000) unit = 0.26;
      else if (y >= 200000) unit = 0.18 + 0.04 * Math.log10(y / 200000);
      else if (y >= 100000) unit = 0.13;
      else if (y >= 50000) unit = 0.085;
      else if (y >= 10000) unit = 0.055;
      else unit = 0.03;
      bg += unit * wt;
    }
    if (mainSlots >= 6) bg += 0.30; // 全身六魂骨共鸣
    bg = softGain(bg, 0.80, 0.5);
    if (bg >= 0.02) {
      sum += bg;
      details.push(`魂骨×${bones.length}${mainSlots >= 6 ? '（满套共鸣）' : ''} +${Math.round(bg * 100)}%`);
    }
  }

  // 2.3 魂核形态（开裂/受损/封印反扣；高阶凶兽基准已含 1 颗本命兽核）
  const cores = Array.isArray(p && p.魂核) ? p.魂核 : [];
  if (cores.length) {
    let cg = 0;
    for (const c of cores) {
      if (!c) continue;
      if (c.阶段 === '凝成') cg += CORE_FORM_GAIN[c.形态] || 0.12;
      else if (c.阶段 === '雏形') cg += 0.04;
      else if (c.阶段 === '开裂') cg -= 0.16;
      else if (c.阶段 === '受损') cg -= 0.10;
      else if (c.阶段 === '封印') cg -= 0.06;
    }
    if (isBeastOnly && p.修为年限 >= 100000 && cg > 0) cg = Math.max(0, cg - 0.16);
    cg = clampN(cg, -0.35, 0.72);
    if (Math.abs(cg) >= 0.03) {
      sum += cg;
      details.push(`魂核×${cores.length} ${cg > 0 ? '+' : ''}${Math.round(cg * 100)}%`);
    }
  }

  // 2.4 有意识高阶魂灵助战
  let spg = 0;
  for (const [, sw] of entriesOf(p && p.武魂)) {
    for (const [, sp] of entriesOf(sw && sw.魂灵)) {
      if (!sp || sp.状态 !== '正常' || sp.有意识 === false) continue;
      const y = isNum(sp.年限) ? sp.年限 : 0;
      if (y >= 1000000) spg += 0.14;
      else if (sp.凶兽 || y >= 200000) spg += 0.10;
      else if (y >= 100000) spg += 0.06;
      else if (y >= 10000) spg += 0.025;
    }
  }
  spg = Math.min(0.38, spg);
  if (spg >= 0.03) {
    sum += spg;
    details.push(`魂灵协同 +${Math.round(spg * 100)}%`);
  }

  // 2.5 精神力境界越阶与提前修出神识
  const sp = (p && p.精神力) || {};
  const L = isNum(p && p.魂力等级) ? p.魂力等级 : isBeastOnly ? Math.min(99, realmLvOfPower(beastBasePower(p.修为年限, p.凶兽))) : 0;
  if (sp.神识 && !isTrueGod(p) && L < 100) {
    sum += 0.45;
    details.push('凡身修出神识 +45%');
  } else if (isNum(sp.点数) && L > 0 && L < 100) {
    const curRealm = SPIRIT_REALMS.indexOf(spiritRealm(sp.点数, part));
    const expRealm = L < 20 ? 0 : L < 45 ? 1 : L < 70 ? 2 : L < 88 ? 3 : L < 98 ? 4 : 5;
    const diff = curRealm - expRealm;
    if (diff > 0) {
      const sg = Math.min(0.32, diff * 0.11);
      sum += sg;
      details.push(`精神越阶（${SPIRIT_REALMS[curRealm]}）+${Math.round(sg * 100)}%`);
    }
  }

  // 2.6 功法与自创魂技（取最高前 3 招熟练度 + 运转功法）
  let artG = 0;
  for (const [, a] of entriesOf(p && p.功法)) {
    if (!a || (a.功法标签 && a.功法标签.运转中 === false)) continue;
    const txt = `${a.熟练度 || ''} ${a.层数 || ''}`;
    if (/圆满|浩瀚|大成|入微|第九|第八|第七|极境/u.test(txt)) artG += 0.08;
    else if (/精通|小成|第六|第五|第四|芥子/u.test(txt)) artG += 0.05;
    else artG += 0.025;
  }
  artG = Math.min(0.24, artG);

  const moveScores = entriesOf(p && p.自创魂技).map(([, m]) => {
    const prof = String((m && m.熟练度) || '');
    for (const [k, v] of Object.entries(SELF_SKILL_GAIN)) if (prof.includes(k)) return v;
    return 0.05;
  }).sort((a, b) => b - a);
  const moveG = Math.min(0.42, moveScores.slice(0, 3).reduce((a, b) => a + b, 0));
  if (artG + moveG >= 0.03) {
    sum += artG + moveG;
    details.push(`功法与自创绝学 +${Math.round((artG + moveG) * 100)}%`);
  }

  const dScale = divineScale(baseLv);
  const scaledSum = sum > 0 ? sum * dScale : sum;
  return Math.max(0.60, Math.round((1 + softGain(scaledSum, 2.6, 0.62)) * 1000) / 1000);
}

/** 穿戴斗铠独立乘数（含字数衰减、核心部件与契合度） */
function calcArmorMul(armor, refLv) {
  if (!armor || armor.状态 !== '穿戴中') return 1;
  const w = clampN(Math.round(Number(armor.字数) || 1), 1, 6);
  const fullMul = linInterp(ARMOR_MUL_PTS[w], Math.max(10, refLv));
  const gain = Math.max(0, fullMul - 1);
  const coreK = /核心/u.test(armor.形态 || '') ? 0.6 : 1;
  const fitK = isNum(armor.契合度) ? clampN(0.5 + 0.5 * (clampN(armor.契合度, 0, 100) / 100), 0.5, 1) : 1;
  return 1 + gain * coreK * fitK;
}

/** 整理枚举化与自动生效状态（封死 AI 手写 +999 超模加成） */
const MANUAL_BUFF_MAP = Object.freeze({
  小幅增幅: 0.15, 辅助增幅: 0.30, 秘法爆发: 0.35, 炸环死战: 0.75,
});
const MANUAL_DEBUFF_MAP = Object.freeze({
  小幅受制: 0.15, 重创受制: 0.35, 法则封禁: 0.60,
});

function manualEffectRate(name, e) {
  if (!e || e.自动) return 0;
  const label = `${name || ''} ${e.档位 || ''} ${e.来源 || ''}`;
  if (e.类型 === '限制') {
    if (e.档位 && MANUAL_DEBUFF_MAP[e.档位]) return -MANUAL_DEBUFF_MAP[e.档位];
    if (/封禁|封印|禁锢/u.test(label)) return -0.55;
    if (/重伤|重创|反噬/u.test(label)) return -0.35;
    const raw = Math.abs(Number(e.数值) || 0);
    return -clampN(raw > 1 ? raw / 100 : raw || 0.15, 0.05, 0.65);
  }
  if (e.类型 === '加成') {
    if (/炸环/u.test(label)) return 0.75;
    if (e.档位 && MANUAL_BUFF_MAP[e.档位]) return Math.min(0.35, MANUAL_BUFF_MAP[e.档位]);
    const raw = Number(e.数值) || 0;
    // 旧式写 +5/+10 转为温和比例，严禁超过 +35%
    const rate = raw > 1 ? Math.min(0.35, raw * 0.025) : raw;
    return clampN(rate, 0, 0.35);
  }
  return 0;
}

/** 计算单人完整战力面板（常态战力、实战战力、折算境界、乘区拆解与超神器凡人负荷；双人融合技在 finishRoot 二次合算） */
function calcPersonPower(p, part) {
  const details = [];
  const base = calcBasePower(p, part);
  const baseLv = Math.max(isNum(p && p.魂力等级) ? p.魂力等级 : 0, realmLvOfPower(base));
  const mOrigin = calcOriginMultiplier(p, baseLv, details);
  const mBuild = calcBuildMultiplier(p, part, baseLv, details);
  const normal = Math.max(5, Math.round(base * mOrigin * mBuild));
  const refLv = realmLvOfPower(normal);

  // 乘区三：临场武装与状态折损
  let stateAdd = 0;
  let armorMul = 1;
  let mechFloor = 0;
  const g = (p && p.装备) || {};

  // 武魂真身展开
  for (const [wn, w] of entriesOf(p && p.武魂)) {
    if (w && w.武魂真身 === '展开中') {
      const avatarG = w.品质 === '超神级' ? 0.48 : w.品质 === '神级' ? 0.40 : 0.32;
      stateAdd += avatarG;
      details.push(`${wn}真身展开 +${Math.round(avatarG * 100)}%`);
      break;
    }
  }

  // 领域展开
  for (const [dn, d] of entriesOf(p && p.领域)) {
    if (!d || d.状态 !== '展开中') continue;
    const pct = clampN(Number(d.加成百分比) || 0, 0, 200);
    const dg = (d.层次 === '神级' ? 0.60 : 0.22) + (pct / 100) * 0.35;
    stateAdd += dg;
    details.push(`${dn}展开 +${Math.round(dg * 100)}%`);
  }

  // 斗铠与机甲（支持双甲流协同）
  if (g.斗铠 && g.斗铠.状态 === '穿戴中') {
    armorMul = calcArmorMul(g.斗铠, refLv);
    if (armorMul > 1.01) details.push(`穿戴${cnSmall(g.斗铠.字数)}字斗铠 ×${armorMul.toFixed(2)}`);
  }
  if (g.机甲 && /驾驶|出战|启动|启用|作战/u.test(g.机甲.状态 || '')) {
    mechFloor = MECH_POWER_FLOOR[g.机甲.颜色] || 0;
  }

  // 神器与超神器（主武器全额 + 其余已装备神器/超神器最多 2 件各按 32% 计协同威能；龙神枪统合黄金/白银双枪不重算）
  const rawArts = entriesOf(p && p.神途 && p.神途.神器).filter(([, art]) => art && art.装备中 !== false);
  const hasDragonGodSpear = rawArts.some(([an]) => /龙神枪/u.test(an));
  const eqArts = [];
  let superBacklash = null;
  const mortalArtK = baseLv < 60 ? 1.85 : baseLv < 95 ? (1.85 - 0.85 * ((baseLv - 60) / 35)) : 1.0;
  for (const [an, art] of rawArts) {
    if (hasDragonGodSpear && /黄金龙枪|白银龙枪|银龙枪/u.test(an) && !/龙神枪/u.test(an)) continue;
    const tier = inferArtifactTier(an, art.品级, art.说明);
    const aff = clampN(isNum(art.亲和度) ? art.亲和度 : 50, 0, 100);
    const affK = 0.35 + 0.65 * (aff / 100);
    const baseAg = /龙神枪|三界审判之剑/u.test(an) ? 2.25 : (ARTIFACT_GAIN[tier] || 0.5);
    const ag = baseAg * affK * (tier === '超神器' ? mortalArtK : 1.0);
    eqArts.push({ an, tier, aff, ag });
  }
  eqArts.sort((a, b) => b.ag - a.ag);
  if (eqArts.length) {
    const bestArt = eqArts[0];
    const extraArts = eqArts.slice(1, 3);
    const extraAg = extraArts.reduce((acc, x) => acc + x.ag * 0.32, 0);
    const totalAg = bestArt.ag + extraAg;
    stateAdd += totalAg;
    const extraTxt = extraArts.length ? `（协同${extraArts.map((x) => x.an).join('、')}）` : '';
    details.push(`手持${bestArt.tier}「${bestArt.an}」${extraTxt} +${Math.round(totalAg * 100)}%`);
    if (bestArt.tier === '超神器' && lifeTierOf(p, part) === 0 && bestArt.aff < 80) {
      const hpCost = Math.max(5, Math.round((80 - bestArt.aff) * 0.35));
      superBacklash = { 神器: bestArt.an, 亲和度: bestArt.aff, 每轮扣气血: hpCost, 说明: `凡身低亲和（${bestArt.aff}%）强催超神器，每回合反噬气血约 ${hpCost}%` };
    }
  }

  // 手写临场生效状态（严格受控）
  let manualBuff = 0, manualDebuff = 0;
  for (const [en, ef] of entriesOf(p && p.生效状态)) {
    const r = manualEffectRate(en, ef);
    if (r > 0) manualBuff = Math.max(manualBuff, r);
    else if (r < 0) manualDebuff += -r;
  }
  stateAdd += manualBuff;

  let combat = normal * armorMul * (1 + stateAdd);
  if (mechFloor > 0) {
    if (armorMul > 1.01) combat = Math.max(combat, mechFloor) * 1.18; // 双甲流协同
    else combat = Math.max(combat, mechFloor);
  }

  // 伤势、气血、魂力枯竭与受限折损
  let penaltyMul = Math.max(0.25, 1 - Math.min(0.75, manualDebuff));
  const res = (p && p.资源) || {};
  const hp = isNum(res.投影气血) ? res.投影气血 : isNum(res.气血) ? res.气血 : 100;
  const wounds = Array.isArray(p && p.伤势) ? p.伤势.join(' ') : '';
  if (hp <= 0 || /濒死/u.test(wounds)) penaltyMul *= 0.25;
  else if (hp <= 20 || /重伤|经脉寸断|本源重创/u.test(wounds)) penaltyMul *= 0.58;
  else if (hp < 50) penaltyMul *= 0.85;

  if (isNum(res.魂力) && res.魂力 <= 0) {
    penaltyMul *= 0.24; // 魂力枯竭无法动用魂技与领域
    details.push('魂力枯竭 ×0.24');
  }
  combat = Math.max(1, Math.round(combat * penaltyMul));

  return {
    常态: normal,
    实战: combat,
    常态文本: fmtPower(normal),
    实战文本: fmtPower(combat),
    折算阶数: realmLvOfPower(combat),
    折算境界: realmTextOfPower(combat, part),
    乘区: {
      基准: base,
      本源: mOrigin,
      构筑: mBuild,
      状态: Math.round((combat / Math.max(1, normal)) * 100) / 100,
      明细: details.slice(0, 8),
    },
    超神器负荷: superBacklash,
  };
}

/** 武魂融合技施展合算：双人（或自体双神王血脉）合并实战战力 × 融合倍率（如九彩神龙变直入百亿级） */
function applyActiveFusions(root, part) {
  if (!root || !root.主角) return;
  const allPeople = { [root.主角.姓名 || '主角']: root.主角, ...(root.人物 || {}) };
  const applyOne = (who) => {
    if (!who || !who.战力) return;
    for (const [fn, fu] of entriesOf(who.融合技)) {
      if (!fu || fu.状态 !== '施展中') continue;
      const tier = inferFusionTier(fn, fu.品级, fu.效果);
      const fit = clampN(isNum(fu.契合度) ? fu.契合度 : 80, 0, 100);
      const mul = (FUSION_TIER_MUL[tier] || 1.8) * (0.6 + 0.4 * (fit / 100));
      let partnerSum = 0;
      const partners = Array.isArray(fu.搭档) ? fu.搭档 : [];
      for (const pn of partners) {
        const partner = allPeople[pn];
        if (partner && partner !== who && partner.战力) partnerSum += partner.战力.实战;
      }
      const fused = partnerSum > 0
        ? Math.round((who.战力.实战 + partnerSum) * mul)
        : Math.round(who.战力.实战 * (1 + (mul - 1) * 0.72));
      const shownMul = partnerSum > 0 ? mul : (1 + (mul - 1) * 0.72);
      if (fused > who.战力.实战) {
        who.战力.实战 = fused;
        who.战力.实战文本 = fmtPower(fused);
        who.战力.折算阶数 = realmLvOfPower(fused);
        who.战力.折算境界 = realmTextOfPower(fused, part);
        who.战力.乘区.状态 = Math.round((fused / Math.max(1, who.战力.常态)) * 100) / 100;
        who.战力.乘区.明细 = [`${partnerSum > 0 ? '武魂融合技' : '自体武魂融合'}「${fn}」（${tier}·×${shownMul.toFixed(1)}）`, ...who.战力.乘区.明细].slice(0, 8);
      }
      break;
    }
  };
  applyOne(root.主角);
  for (const [, npc] of entriesOf(root.人物)) applyOne(npc);
}

// ───────── 3. 战力比值对比与 2d10 对抗骰检定引擎 ─────────
function comparePower(heroPower, foePower) {
  const hp = Math.max(1, Number(heroPower) || 1);
  const fp = Math.max(1, Number(foePower) || 1);
  const ratio = hp / fp;
  const logR = Math.log10(ratio);
  const deltaP = clampN(Math.round(8 * logR), -24, 24);
  const fmtRatio = ratio >= 100 ? Math.round(ratio) + 'x' : ratio >= 10 ? ratio.toFixed(1) + 'x' : ratio.toFixed(2) + 'x';
  let 局面;
  if (ratio >= 30) 局面 = '绝对碾压';
  else if (ratio >= 10) 局面 = '碾压';
  else if (ratio >= 3.2) 局面 = '稳压';
  else if (ratio >= 1.5) 局面 = '占优';
  else if (ratio > 0.66) 局面 = '旗鼓相当';
  else if (ratio > 0.31) 局面 = '略处下风';
  else if (ratio > 0.10) 局面 = '遭敌压制';
  else if (ratio > 0.033) 局面 = '遭敌碾压';
  else 局面 = '绝境天堑';

  const 强方 = ratio > 1.25 ? '主角' : ratio < 0.8 ? '对方' : '相当';
  const 脱身模式 = deltaP <= -12;
  const invText = ratio >= 1 ? `主角实战约为对方的 ${fmtRatio}` : `对方实战约为主角的 ${(1 / ratio >= 100 ? Math.round(1 / ratio) : (1 / ratio).toFixed(1))} 倍`;
  return {
    倍率: Math.round(ratio * 100) / 100,
    倍率文本: fmtRatio,
    局面,
    强方,
    骰点修正: deltaP,
    脱身模式,
    说明: `${invText}（对抗骰战力修正 ${deltaP >= 0 ? '+' + deltaP : deltaP}）`,
  };
}

// 属性克制与极致属性压制（纯代码核查，不靠 AI 自报）
const COUNTER_PAIRS = Object.freeze([
  [/光明|神圣|太阳|圣光/u, /黑暗|邪恶|死灵|怨灵|深渊|鬼/u],
  [/冰|寒|雪/u, /火|炎|炽/u],
  [/至阳|纯阳|烈阳/u, /至阴|极阴|幽冥/u],
  [/生命|创生/u, /死亡|寂灭|毁灭/u],
  [/雷|雷霆|天雷/u, /邪|阴魂|死灵/u],
]);

function extractSoulAttrs(p) {
  const normal = [], ultimate = [];
  for (const [, w] of entriesOf(p && p.武魂)) {
    for (const a of (w && w.属性) || []) {
      if (!a || !a.名称) continue;
      const name = normalizeAttrName(a.名称);
      if (!name) continue;
      if (!normal.includes(name)) normal.push(name);
      if (a.极致 && !ultimate.includes(name)) ultimate.push(name);
    }
  }
  return { normal, ultimate };
}

function calcAttrMod(hero, foe) {
  const ha = extractSoulAttrs(hero), fa = extractSoulAttrs(foe);
  let mod = 0;
  const notes = [];
  // 极致属性对同属性非极致压制 (+2 / -2)
  for (const u of ha.ultimate) {
    if (fa.normal.includes(u) && !fa.ultimate.includes(u)) { mod += 2; notes.push(`极致之${u}压制同属性 +2`); break; }
  }
  for (const u of fa.ultimate) {
    if (ha.normal.includes(u) && !ha.ultimate.includes(u)) { mod -= 2; notes.push(`受敌极致之${u}压制 -2`); break; }
  }
  // 属性相克（极致克普通得 +2，普通互克不白赚除非单向高纯度）
  for (const [rA, rB] of COUNTER_PAIRS) {
    const hUltA = ha.ultimate.some((x) => rA.test(x)), fHasB = fa.normal.some((x) => rB.test(x)), fUltB = fa.ultimate.some((x) => rB.test(x));
    const hUltB = ha.ultimate.some((x) => rB.test(x)), fHasA = fa.normal.some((x) => rA.test(x)), fUltA = fa.ultimate.some((x) => rA.test(x));
    if ((hUltA && fHasB && !fUltB) || (hUltB && fHasA && !fUltA)) { mod += 2; notes.push('极致属性克制 +2'); break; }
    if ((fUltA && ha.normal.some((x) => rB.test(x)) && !hUltB) || (fUltB && ha.normal.some((x) => rA.test(x)) && !hUltA)) { mod -= 2; notes.push('遭敌极致属性克制 -2'); break; }
  }
  // 基础极致压制（ADR 0020）：未命中同名/克制对时，战斗/元素/法则类极致面对无任何极致对手获 +1 / -1
  if (mod === 0) {
    const haCombat = ha.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    const faCombat = fa.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    if (haCombat.length && !fa.ultimate.length) {
      mod += 1;
      notes.push(`极致之${haCombat[0]}压制常规对手 +1`);
    } else if (faCombat.length && !ha.ultimate.length) {
      mod -= 1;
      notes.push(`受敌极致之${faCombat[0]}压制 -1`);
    }
  }
  return { mod: clampN(mod, -3, 3), notes };
}

/** 检查主角是否满足唐门四绝（观音有泪满威能前置） */
function hasTangFourArts(hero) {
  const arts = Object.keys((hero && hero.功法) || {}).join(' ');
  let hit = 0;
  for (const re of [/玄天功/u, /紫极魔瞳/u, /鬼影迷踪/u, /玄玉手|控鹤擒龙/u]) if (re.test(arts)) hit += 1;
  return hit >= 3;
}

/** 识别主角本轮是否可用并动用了定装炮弹或绝世暗器（必须核验库存真实存在！） */
function resolveDisposableWeapon(stat, tacticWeaponName, userText) {
  const h = (stat && stat.主角) || {};
  const shells = (h.装备 && h.装备.定装炮弹) || {};
  const bag = (stat && stat.行囊) || {};
  const query = `${tacticWeaponName || ''} ${userText || ''}`.trim();
  if (!query) return null;

  // 1. 先核对定装魂导炮弹库存
  for (const [sn, sh] of entriesOf(shells)) {
    if (!sh || !(sh.数量 > 0)) continue;
    if ((tacticWeaponName && tacticWeaponName === sn) || (sn.length >= 2 && query.includes(sn))) {
      const lv = clampN(Math.round(Number(sh.等级) || 1), 1, 12);
      return {
        类别: '定装炮弹', 名称: sn, 等级: lv, 峰值: SHELL_PEAK_POWER[lv] || 1000,
        法则破防: lv >= 12, 耗空魂力: false, 库存路径: '定装炮弹', 说明: `${lv}级定装魂导炮弹单发峰值 ${fmtPower(SHELL_PEAK_POWER[lv] || 1000)}`,
      };
    }
  }
  // 2. 再核对行囊里的唐门绝世暗器/一次性重宝
  for (const hw of HIDDEN_WEAPONS) {
    if (!hw.匹配.test(query)) continue;
    const bagHit = entriesOf(bag).find(([bn, it]) => it && it.数量 > 0 && hw.匹配.test(bn));
    if (!bagHit) continue;
    let peak = hw.峰值;
    let canPierce = hw.法则破防;
    if (hw.需四绝 && !hasTangFourArts(h)) {
      peak = Math.round(peak * 0.15);
      canPierce = false;
    }
    return {
      类别: '绝世暗器', 名称: bagHit[0], 峰值: peak, 法则破防: canPierce, 耗空魂力: hw.耗空魂力,
      库存路径: '行囊', 说明: hw.说明 + (hw.需四绝 && !canPierce ? '（未修成唐门四绝，未能触发无视防御极境）' : ''),
    };
  }
  return null;
}

const TERRAIN_MOD = Object.freeze({ 主场大优: 2, 小有地利: 1, 中立: 0, 地形不利: -1, 绝地受制: -2 });
const INIT_MOD = Object.freeze({ 偷袭得手: 2, 抢占先机: 1, 正常交锋: 0, 仓促遇袭: -2, 中伏受制: -3 });
const FOE_STATE_MOD = Object.freeze({ 正常: 0, 轻敌大意: 2, 分心受制: 2, 死战狂暴: -1 });
const TACTIC_META = Object.freeze({
  常规交锋: { mod: 0, atkScale: 1, defScale: 1, label: '常规交锋' },
  全力强攻: { mod: 1, atkScale: 1.25, defScale: 1.25, label: '全力强攻（敌我伤损放大，魂力消耗加倍）' },
  游斗蓄势: { mod: 0, atkScale: 0.5, defScale: 0.55, poiseNext: 2, label: '游斗蓄势（本回合伤损减半，下回合蓄势 +2）' },
  死守硬抗: { mod: 1, atkScale: 0.2, defScale: 0.45, label: '死守硬抗（放弃强攻，大幅压低自身伤损）' },
  底牌杀器: { mod: 1, atkScale: 1.35, defScale: 1.1, label: '底牌杀器（倾力一击）' },
  强行突围: { mod: 0, atkScale: 0, defScale: 0.7, escape: true, label: '强行突围（专掷脱离战场检定）' },
});

function roll2d10(rand = Math.random) {
  const d1 = 1 + Math.floor(rand() * 10);
  const d2 = 1 + Math.floor(rand() * 10);
  const crit = d1 === 10 && d2 === 10 ? 2 : d1 === 1 && d2 === 1 ? -2 : 0;
  return { d1, d2, sum: d1 + d2, crit, total: d1 + d2 + crit };
}

/** 真随机生成《本轮对抗骰检定》（仅在交战中或主动下达战术时提供 2d10 交锋档位与伤损参考，无防口胡硬回滚） */
function rollBattleVerdict(stat, opts = {}) {
  const rand = typeof opts.rand === 'function' ? opts.rand : Math.random;
  const userText = String(opts.userText || '');
  const part = (stat && stat.时空 && stat.时空.当前部) || '斗1';
  const H = (stat && stat.主角) || {};
  const B = (stat && stat.战斗) || {};
  const heroP = (H.战力 && H.战力.实战) || calcPersonPower(H, part).实战;

  // 确定主目标对手（仅从 战斗.对手 或明确指定的 战斗.战术.目标 取，绝不扫聊天关键词猜敌）
  let oppName = opts.targetName || null;
  let oppObj = null;
  let linkedNpc = null;
  const oppEntries = entriesOf(B.对手);
  if (oppEntries.length) {
    const picked = (B.战术 && B.战术.目标 && B.对手[B.战术.目标]) ? [B.战术.目标, B.对手[B.战术.目标]]
      : oppEntries.slice().sort((a, b) => ((b[1].战力 && b[1].战力.实战) || 0) - ((a[1].战力 && a[1].战力.实战) || 0))[0];
    [oppName, oppObj] = picked;
    linkedNpc = oppObj && oppObj.档案 && stat.人物 ? stat.人物[oppObj.档案] : null;
  } else if (B.战术 && B.战术.目标 && stat && stat.人物 && stat.人物[B.战术.目标]) {
    oppName = B.战术.目标;
    linkedNpc = stat.人物[oppName];
  } else if (opts.ambushNpc && stat && stat.人物 && stat.人物[opts.ambushNpc]) {
    oppName = opts.ambushNpc;
    linkedNpc = stat.人物[oppName];
  }

  if (!oppObj && !linkedNpc) return null;

  const foeProfile = linkedNpc || oppObj;
  const foeP = (oppObj && oppObj.战力 && oppObj.战力.实战)
    || (linkedNpc && linkedNpc.战力 && linkedNpc.战力.实战)
    || calcPersonPower(foeProfile, part).实战;
  const manualKiller = !!(B.战术 && B.战术.指令 === '底牌杀器');

  // 碾压低两阶以上的对手（>= 50 倍且非神级对手）：免掷骰直接给出摧枯拉朽参考
  if (heroP / Math.max(1, foeP) >= 50 && lifeTierOf(foeProfile, part) === 0) {
    return {
      模式: '碾压清场',
      回合: (Number(B.回合) || 0) + 1,
      我方名: H.姓名 || '主角',
      敌方名: oppName,
      我方战力: heroP,
      敌方战力: foeP,
      倍率文本: comparePower(heroP, foeP).倍率文本,
      战术: '碾压出手',
      我方骰: null,
      敌方骰: null,
      修正明细: [`实战战力碾压超 50 倍（${fmtPower(heroP)} vs ${fmtPower(foeP)}），免检定一合制敌`],
      净胜点: 20,
      档位: '摧枯拉朽',
      敌方扣血: [50, 100],
      我方扣血: [0, 0],
      使用杀器: null,
      主动杀器: false,
    };
  }

  const tacKey = (B.战术 && TACTIC_META[B.战术.指令]) ? B.战术.指令 : (opts.forceEscape ? '强行突围' : '常规交锋');
  const tac = TACTIC_META[tacKey];
  const weapon = resolveDisposableWeapon(stat, B.战术 && B.战术.杀器, userText);
  const effHeroP = weapon ? Math.max(heroP, weapon.峰值) : heroP;

  const cmp = comparePower(effHeroP, foeP);
  const mods = [];
  let myMod = 0;

  // 1. 战力对数修正 ΔP
  mods.push(`战力比 ${cmp.倍率文本}（ΔP ${cmp.骰点修正 >= 0 ? '+' + cmp.骰点修正 : cmp.骰点修正}）`);
  if (weapon) mods.push(`动用${weapon.类别}「${weapon.名称}」（峰值 ${fmtPower(weapon.峰值)}）`);

  // 2. 脚本确定性态势：血脉压制/威压、属性/极致克制、参战人数围攻、做减求空空度、游斗蓄势、战术修正
  const press = oppObj && oppObj.血脉压制;
  if (press && press.方向) {
    const pm = press.威压 ? 1 : Math.min(3, Math.max(1, press.阶差 || 1));
    if (press.方向 === '我压彼') { myMod += pm; mods.push(`血脉${press.威压 ? '威压' : '压制'} +${pm}`); }
    else { myMod -= pm; mods.push(`受敌血脉${press.威压 ? '威压' : '压制'} -${pm}`); }
  }
  const attr = calcAttrMod(H, foeProfile);
  if (attr.mod !== 0) { myMod += attr.mod; mods.push(...attr.notes); }

  const allyCnt = 1 + (Array.isArray(B.我方) ? B.我方.filter((n) => n && n !== H.姓名).length : 0);
  const foeCnt = Math.max(1, oppEntries.length);
  if (allyCnt > foeCnt) { const m = Math.min(3, allyCnt - foeCnt); myMod += m; mods.push(`我方${allyCnt}打${foeCnt}合击 +${m}`); }
  else if (foeCnt > allyCnt) { const m = Math.min(3, foeCnt - allyCnt); myMod -= m; mods.push(`以${allyCnt}敌${foeCnt}受围 -${m}`); }

  if (stat && stat.叙事核心 && stat.叙事核心.核心 === '做减求空' && isNum(stat.叙事核心.空度) && stat.叙事核心.空度 >= 25) {
    const km = Math.min(3, Math.floor(stat.叙事核心.空度 / 30));
    if (km > 0) { myMod += km; mods.push(`做减求空·澄明破绽 +${km}`); }
  }
  if (isNum(B.蓄势) && B.蓄势 > 0) {
    const poise = clampN(B.蓄势, 0, 4);
    myMod += poise;
    mods.push(`上回合游斗蓄势 +${poise}`);
  }
  if (tac.mod !== 0) { myMod += tac.mod; mods.push(`${tacKey} +${tac.mod}`); }

  // 3. 受控剧情态势枚举（先手仅第 1 回合有效）
  const sit = B.态势 || {};
  const roundNo = (Number(B.回合) || 0) + 1;
  const terM = TERRAIN_MOD[sit.地利] || 0;
  if (terM !== 0) { myMod += terM; mods.push(`地利·${sit.地利} ${terM > 0 ? '+' + terM : terM}`); }
  if (roundNo === 1) {
    const iniM = INIT_MOD[sit.先手] || 0;
    if (iniM !== 0) { myMod += iniM; mods.push(`首合先手·${sit.先手} ${iniM > 0 ? '+' + iniM : iniM}`); }
  }
  const fsM = FOE_STATE_MOD[sit.敌方状态] || 0;
  if (fsM !== 0) { myMod += fsM; mods.push(`敌方${sit.敌方状态} ${fsM > 0 ? '+' + fsM : fsM}`); }

  const myRoll = roll2d10(rand);
  const foeRoll = roll2d10(rand);

  // 分支 A：法则破防绝世暗器（如观音有泪奇袭一级神千仞雪）
  if (weapon && weapon.法则破防 && cmp.骰点修正 <= -6) {
    const spiritLv = SPIRIT_REALMS.indexOf((H.精神力 && H.精神力.境界) || '');
    const eyeMod = (H.精神力 && H.精神力.神识 ? 4 : Math.max(0, spiritLv - 2)) + (FOE_STATE_MOD[sit.敌方状态] || 0) + (roundNo === 1 ? 2 : 0);
    const foeGuard = lifeTierOf(foeProfile, part) >= 2 ? 6 : lifeTierOf(foeProfile, part) >= 1 ? 3 : 1;
    const pierceNet = (myRoll.total + eyeMod) - (foeRoll.total + foeGuard);
    mods.push(`法则破防穿透检定（精神瞳术修正 +${eyeMod} vs 敌护体警觉 +${foeGuard}）`);
    const foeIsGod = lifeTierOf(foeProfile, part) >= 1;
    const hit = pierceNet >= 0;
    return {
      模式: '法则破防',
      回合: roundNo,
      我方名: H.姓名 || '主角',
      敌方名: oppName,
      我方战力: heroP,
      敌方战力: foeP,
      倍率文本: cmp.倍率文本,
      战术: `${tacKey}·${weapon.名称}`,
      我方骰: myRoll,
      敌方骰: foeRoll,
      修正明细: mods,
      净胜点: pierceNet,
      档位: hit ? '破防重创' : '破防偏斜',
      敌方扣血: hit ? [15, 32] : [0, 5],
      敌方最低气血: foeIsGod ? 50 : 1,
      我方扣血: hit ? [0, 20] : [15, 45],
      使用杀器: weapon,
      主动杀器: manualKiller,
      下轮蓄势: 0,
    };
  }

  // 分支 B：强行突围 或 战力悬殊超 30 倍（净差距 <= -12）→ 转为「生机/脱身检定」
  const totalAdv = cmp.骰点修正 + myMod;
  if (tac.escape || totalAdv <= -12) {
    let escMod = clampN(Math.round(totalAdv * 0.25), -6, 4);
    const activeW = activeSoul(H);
    if (activeW && /敏攻|空间|飞行/u.test(`${activeW.系别 || ''} ${(activeW.属性 || []).map((a) => a.名称).join(' ')}`)) {
      escMod += 2;
      mods.push('敏攻/空间机动突围 +2');
    }
    if (/鬼影迷踪|瞬移|空间传送|瀚海乾坤罩|隐身/u.test(Object.keys(H.功法 || {}).join(' ') + ' ' + userText)) {
      escMod += 2;
      mods.push('身法秘宝掩护 +2');
    }
    const escNet = (myRoll.total + escMod) - foeRoll.total;
    let tier, myLoss;
    if (escNet >= 2) { tier = '脱身成功'; myLoss = [0, 18]; }
    else if (escNet >= -4) { tier = '苦撑周旋'; myLoss = [12, 35]; }
    else { tier = '突围受创'; myLoss = [30, 75]; }
    if (!tac.escape) mods.push('实力悬殊超 30 倍：自动转为生机脱身检定');
    return {
      模式: '脱身检定',
      回合: roundNo,
      我方名: H.姓名 || '主角',
      敌方名: oppName,
      我方战力: effHeroP,
      敌方战力: foeP,
      倍率文本: cmp.倍率文本,
      战术: tac.escape ? '强行突围' : '绝境周旋',
      我方骰: myRoll,
      敌方骰: foeRoll,
      修正明细: mods,
      净胜点: escNet,
      档位: tier,
      敌方扣血: [0, 3],
      我方扣血: myLoss,
      使用杀器: weapon,
      主动杀器: manualKiller,
      下轮蓄势: 0,
    };
  }

  // 分支 C：常规 2d10 正面对抗检定
  let net = (myRoll.total + totalAdv) - foeRoll.total;
  if (cmp.骰点修正 <= -6) net = Math.min(net, 3);
  else if (cmp.骰点修正 <= -4) net = Math.min(net, 8);

  let tier, foeLoss, myLoss;
  if (net >= 9) {
    tier = '摧枯拉朽'; foeLoss = [35, 100]; myLoss = [0, 5];
  } else if (net >= 4) {
    tier = '占优破防'; foeLoss = [15, 35]; myLoss = [0, 10];
  } else if (net >= -3) {
    tier = '均势互换'; foeLoss = [5, 18]; myLoss = [5, 18];
  } else if (net >= -8) {
    tier = '受挫挂彩'; foeLoss = [0, 10]; myLoss = [15, 35];
  } else {
    tier = '溃败重创'; foeLoss = [0, 5]; myLoss = [35, 85];
  }

  const scaleRange = ([lo, hi], k) => [Math.round(lo * k), Math.min(100, Math.round(hi * k))];
  foeLoss = scaleRange(foeLoss, tac.atkScale);
  myLoss = scaleRange(myLoss, tac.defScale);

  return {
    模式: '正面对抗',
    回合: roundNo,
    我方名: H.姓名 || '主角',
    敌方名: oppName,
    我方战力: effHeroP,
    敌方战力: foeP,
    倍率文本: cmp.倍率文本,
    战术: tacKey,
    我方骰: myRoll,
    敌方骰: foeRoll,
    修正明细: mods,
    净胜点: net,
    档位: tier,
    敌方扣血: foeLoss,
    我方扣血: myLoss,
    使用杀器: weapon,
    主动杀器: manualKiller,
    下轮蓄势: tac.poiseNext ? clampN((Number(B.蓄势) || 0) + tac.poiseNext, 0, 4) : 0,
  };
}

/** 构造注入发前系统提示词的《本轮对抗骰检定》叙事参考文本（无锁血、无禁杀、无禁收战、无战斗审查） */
function formatVerdictPrompt(v) {
  if (!v) return '';
  const diceLine = v.我方骰 && v.敌方骰
    ? `我方 2d10 [${v.我方骰.d1}+${v.我方骰.d2}${v.我方骰.crit ? (v.我方骰.crit > 0 ? ' 双十大运+2' : ' 双一失手-2') : ''}] vs 敌方 2d10 [${v.敌方骰.d1}+${v.敌方骰.d2}${v.敌方骰.crit ? (v.敌方骰.crit > 0 ? ' +2' : ' -2') : ''}]｜净胜点 ${v.净胜点 >= 0 ? '+' + v.净胜点 : v.净胜点}`
    : '战力悬殊免检定';
  const lines = [
    '<本轮对抗骰检定>',
    `【2d10 交锋对抗骰 · 第 ${v.回合} 回合 · ${v.模式}】`,
    `- 对阵：${v.我方名}（实战战力 ${fmtPower(v.我方战力)}） vs ${v.敌方名}（实战战力 ${fmtPower(v.敌方战力)}，战力比 ${v.倍率文本}）｜战术：${v.战术}`,
    `- 掷骰：${diceLine}`,
    `- 修正：${(v.修正明细 || []).join('；')}`,
    `- 本合交锋档位：【${v.档位}】（参考伤损幅度：敌方气血约 −${v.敌方扣血[0]}%～${v.敌方扣血[1]}%${v.敌方最低气血 ? `［真神神躯建议保底 ${v.敌方最低气血}%］` : ''}，我方气血约 −${v.我方扣血[0]}%～${v.我方扣血[1]}%）。`,
    '- 叙事与收战说明：若本轮剧情双方确实继续交手，请参考上述对抗骰档位与战力比描写攻防起伏及资源伤势变化；若本轮剧情双方已分出胜负、突围脱身、停手罢战、议和或转入日常赶路，直接将 /战斗/交战中 设为 false 并清空 /战斗/对手 即可，非交手场景无需扣减气血。',
  ];
  if (v.使用杀器) {
    lines.push(`- 底牌消耗提醒：若本轮实际激发了「${v.使用杀器.名称}」，请同步扣减其库存数量${v.使用杀器.耗空魂力 ? '并将主角魂力清零' : ''}。`);
  }
  lines.push('</本轮对抗骰检定>');
  return lines.join('\n');
}

// ───────── 4. settleBattleDice：对抗骰纯记账（推进回合/蓄势、主动杀器弹药核销；零气血回滚、零禁杀、零禁收战） ─────────
function settleBattleDice(prev, next, verdict) {
  if (!next || !isObj(next.主角) || !isObj(next.战斗)) return null;
  const H = next.主角;
  const prevH = (prev && prev.主角) || {};
  const B = next.战斗;
  const prevB = (prev && prev.战斗) || {};
  if (!verdict) {
    B.裁决 = null;
    return null;
  }

  const hpField = (next.时空 && next.时空.时层 === '虚拟世界') ? '投影气血' : '气血';
  const getHp = (p) => {
    const r = (p && p.资源) || {};
    return isNum(r[hpField]) ? r[hpField] : isNum(r.气血) ? r.气血 : 100;
  };

  // 判断本轮是否实际发生了交手（仍处于交战中，或收战当轮有人受损/被击败离场）；若是日常赶路/和平停手收战则不挂骰点卡、不扣弹药
  let fought = !!B.交战中;
  if (!fought) {
    const oppName = verdict.敌方名;
    const heroHurt = getHp(H) < getHp(prevH);
    const prevOpp = (prevB.对手 && prevB.对手[oppName]) || (prev && prev.人物 && prev.人物[oppName]) || null;
    const curOpp = (B.对手 && B.对手[oppName]) || (next.人物 && next.人物[oppName]) || null;
    const foeHurt = prevOpp && curOpp && getHp(curOpp) < getHp(prevOpp);
    const foeDefeated = !!(oppName && prev && prev.人物 && (oppName in prev.人物) && !(oppName in (next.人物 || {})));
    fought = !!(heroHurt || foeHurt || foeDefeated);
  }

  B.战术 = null;
  if (!fought) {
    B.回合 = 0;
    B.蓄势 = 0;
    B.裁决 = null;
    return null;
  }

  // 玩家主动在战术面板选定「底牌杀器」且本轮确实开打时，若 AI 漏扣库存则顺手核销 1 枚
  const wp = verdict.主动杀器 ? verdict.使用杀器 : null;
  if (wp) {
    if (wp.库存路径 === '定装炮弹') {
      const prevCnt = (prevH.装备 && prevH.装备.定装炮弹 && prevH.装备.定装炮弹[wp.名称] && prevH.装备.定装炮弹[wp.名称].数量) || 0;
      const curSh = H.装备 && H.装备.定装炮弹 && H.装备.定装炮弹[wp.名称];
      if (curSh && curSh.数量 >= prevCnt && prevCnt > 0) {
        curSh.数量 = prevCnt - 1;
        if (curSh.数量 <= 0) delete H.装备.定装炮弹[wp.名称];
      }
    } else if (wp.库存路径 === '行囊') {
      const prevCnt = (prev && prev.行囊 && prev.行囊[wp.名称] && prev.行囊[wp.名称].数量) || 0;
      const curIt = next.行囊 && next.行囊[wp.名称];
      if (curIt && curIt.数量 >= prevCnt && prevCnt > 0) {
        curIt.数量 = prevCnt - 1;
        if (curIt.数量 <= 0) delete next.行囊[wp.名称];
      }
    }
    if (wp.耗空魂力 && H.资源 && H.资源.魂力 > 0) {
      H.资源.魂力 = 0;
    }
  }

  if (B.交战中) {
    B.回合 = verdict.回合;
    B.蓄势 = verdict.下轮蓄势 || 0;
  } else {
    B.回合 = 0;
    B.蓄势 = 0;
  }
  B.裁决 = JSON.parse(JSON.stringify(verdict));
  return null;
}

// 楼层显示前的文字清理（只影响显示，不改聊天原文，也不改发给 AI 的内容）。做法照参考的道诡楼层。
// 1 excludeFloorText：玩家在“排除渲染”里填的起止标签，把包着的内容藏起来
// 2 cleanPresetTags：拆开包着协议标签的代码块，去掉预设常见的 <thinking>/<think>、<Interleaving>、<type>；别的代码块原样留着

function unwrapProtocolFences(raw) {
  const text = String(raw == null ? '' : raw);
  const opening = /(^|\n)[ \t]{0,3}(`{3,}|~{3,})[^\n]*\n/gu;
  let out = '';
  let cursor = 0;
  let match;
  while ((match = opening.exec(text))) {
    const bodyStart = opening.lastIndex;
    const protocol = /^\s*<(content|UpdateVariable|Interleaving)\b[^>]*>/iu.exec(text.slice(bodyStart));
    const closeFence = new RegExp(`^[ \\t]{0,3}${match[2][0]}{${match[2].length},}[ \\t]*$`, 'gmu');
    if (protocol) {
      // 代码块里包的是协议标签：去掉围栏，标签里的内容整段保留，直到配对的收尾围栏
      const element = new RegExp(`<(content|UpdateVariable|Interleaving|thinking|think|type)\\b[^>]*>|^[ \\t]{0,3}${match[2][0]}{${match[2].length},}[ \\t]*$`, 'gimu');
      element.lastIndex = bodyStart;
      let item;
      let fence = null;
      while ((item = element.exec(text))) {
        if (!item[1]) { fence = item; break; }
        const closeTag = new RegExp(`<\\/${item[1]}\\s*>`, 'giu');
        closeTag.lastIndex = element.lastIndex;
        if (!closeTag.exec(text)) break;
        element.lastIndex = closeTag.lastIndex;
      }
      out += text.slice(cursor, match.index) + match[1] + text.slice(bodyStart, fence ? fence.index : text.length);
      cursor = fence ? fence.index + fence[0].length : text.length;
      opening.lastIndex = cursor;
      continue;
    }
    closeFence.lastIndex = bodyStart;
    const fence = closeFence.exec(text);
    const from = cursor;
    cursor = fence ? fence.index + fence[0].length : text.length;
    out += text.slice(from, cursor);
    opening.lastIndex = cursor;
  }
  return out + text.slice(cursor);
}

function cleanPresetTags(raw, keep) {
  const text = unwrapProtocolFences(raw);
  const token = /^[ \t]{0,3}(`{3,}|~{3,})[^\n]*$|<(think(?:ing)?)\b[^>]*>|<\/?Interleaving\b[^>]*>|<type\b[^>]*>/gimu;
  let out = '';
  let cursor = 0;
  let protectedTail = false;
  let match;
  while ((match = token.exec(text))) {
    out += text.slice(cursor, match.index);
    if (match[1]) {
      // 普通代码块：整块跳过，里面的标签不算
      const endFence = new RegExp(`^[ \\t]{0,3}${match[1][0]}{${match[1].length},}[ \\t]*$`, 'gmu');
      endFence.lastIndex = token.lastIndex + 1;
      const close = endFence.exec(text);
      cursor = close ? close.index + close[0].length : text.length;
      out += text.slice(match.index, cursor);
      protectedTail = !close;
    } else if (match[2]) {
      const close = new RegExp(`<\\/${match[2]}\\s*>`, 'giu');
      close.lastIndex = token.lastIndex;
      const end = close.exec(text);
      cursor = end ? close.lastIndex : text.length;
      if (keep && keep.think) out += text.slice(match.index, cursor);
    } else if (/^<type\b/iu.test(match[0])) {
      const close = /<\/type\s*>/giu;
      close.lastIndex = token.lastIndex;
      const end = close.exec(text);
      cursor = end ? close.lastIndex : text.length;
      const value = text.slice(token.lastIndex, end ? end.index : text.length).trim();
      if ((keep && keep.type) || !/^(?:non|none|normal)$/iu.test(value)) out += text.slice(match.index, cursor);
    } else {
      cursor = token.lastIndex;
      if (keep && keep.interleave) out += match[0];
    }
    token.lastIndex = cursor;
  }
  out += text.slice(cursor);
  if (!protectedTail) {
    // AI 正写到一半的预设标签（如 "<thin"）先藏起来；若外部显示正则接管对应标签则留给它
    const tags = [];
    if (!(keep && keep.think)) tags.push('<thinking>', '<think>');
    if (!(keep && keep.interleave)) tags.push('<interleaving>', '</interleaving>');
    if (!(keep && keep.type)) tags.push('<type>');
    const at = tags.length ? out.lastIndexOf('<') : -1;
    if (at >= 0) {
      const tail = out.slice(at).toLowerCase();
      if (tail.length >= 3 && tags.some((tag) => tag.startsWith(tail))) out = out.slice(0, at);
    }
  }
  return out;
}

// 玩家填的是原样文本，不当成正则
function excludeFloorText(raw, range) {
  const text = String(raw == null ? '' : raw);
  const start = (range && range.start) || '';
  const end = (range && range.end) || '';
  if (!end) return text;
  if (!start) {
    const at = text.indexOf(end);
    if (at !== -1) return text.slice(at + end.length);
    // 只填 </标签> 时，流式输出已出现配对开头、尚未写到结尾，也先藏住
    const opening = end.startsWith('</') && end.endsWith('>') ? `<${end.slice(2)}` : '';
    return opening && text.includes(opening) ? '' : text;
  }
  let out = '';
  let cursor = 0;
  let at;
  while ((at = text.indexOf(start, cursor)) !== -1) {
    out += text.slice(cursor, at);
    const close = text.indexOf(end, at + start.length);
    if (close === -1) return out;
    cursor = close + end.length;
  }
  const tail = text.slice(cursor);
  // 流式正写到开头标签的一半时不露出半截标签
  for (let size = Math.min(start.length - 1, tail.length); size >= 2; size -= 1) {
    if (tail.endsWith(start.slice(0, size))) return out + tail.slice(0, -size);
  }
  return out + tail;
}

/* 结局锁（设计决定 §22、§24.3）：结局写下以后，这个聊天不再推进。
 * 几个脚本各管自己的结局、共用页面上同一把锁：七个叙事核心脚本看 叙事核心.结局，斗罗楼层看气运死劫的 主角.气运.结局。
 * 每个脚本按最新一层变量登记或撤下自己这一份（锁主），还有一份在就锁着，全撤下才解锁。
 * 锁着时：藏起发送、继续、重新生成、代写和最后一层的右滑，输入框只读；
 *   Enter / Ctrl+Enter / Alt+Enter 和这些按钮的点击在捕获阶段拦下（酒馆的“重新生成”会先删掉最后一层再生成，生成开始后才拦就晚了）；
 *   兜底：真有一次主聊天生成漏进来，生成前（GENERATION_AFTER_COMMANDS）用酒馆的 stopGeneration 停掉。
 * 想重来只能删掉结局那一层；删了以后最新一层不再是结局，自动解锁。
 * html 上的 data-dlc-ended 写最早登记、仍在的那一份的名字（核心名，或“气运”）。
 * 用法：const lock = createEndingLock(主页面 window, 锁主名, 提示用的脚本名)；lock.set(结局 | null)；lock.attach(listen) 接上按键、点击、生成兜底；lock.detach()。 */
const LOCK_ATTR = 'data-dlc-ended';
const LOCK_BTNS = ['#send_but', '#mes_continue', '#mes_impersonate', '#option_regenerate', '#option_continue', '#option_impersonate', '#chat .last_mes .swipe_right'];
const LOCK_TIP = '此局已终。要重来，先删掉结局那一层。';
const LOCK_STYLE = 'dl-end-lock';

function createEndingLock(W, owner, label) {
  const D = W.document;
  let mine = null; // 锁着时是 { 死因 }
  const table = () => {
    const m = W.__DL_END_LOCK__;
    if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
    return (W.__DL_END_LOCK__ = new W.Map());
  };
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };

  // 页面跟着锁主表走：有锁主就锁（属性写最早那一份），一个都没有就复原
  function paint() {
    const m = table(), root = D.documentElement, ta = D.getElementById('send_textarea');
    const first = m.size ? m.keys().next().value : null;
    if (first) {
      if (root.getAttribute(LOCK_ATTR) !== first) root.setAttribute(LOCK_ATTR, first);
      let st = D.getElementById(LOCK_STYLE);
      if (!st) { st = D.createElement('style'); st.id = LOCK_STYLE; D.head.appendChild(st); }
      const css = `html[${LOCK_ATTR}] :is(${LOCK_BTNS.join(',')}){display:none !important}`;
      if (st.textContent !== css) st.textContent = css;
      if (ta && !('dlcPlaceholder' in ta.dataset)) { ta.dataset.dlcPlaceholder = ta.placeholder || ''; ta.placeholder = LOCK_TIP; ta.readOnly = true; }
      return;
    }
    root.removeAttribute(LOCK_ATTR);
    const st = D.getElementById(LOCK_STYLE);
    if (st) st.remove();
    if (ta && 'dlcPlaceholder' in ta.dataset) { ta.placeholder = ta.dataset.dlcPlaceholder; delete ta.dataset.dlcPlaceholder; ta.readOnly = false; }
  }
  function set(ending) {
    const m = table();
    if (ending) { mine = { 死因: ending.死因 || '' }; m.set(owner, mine); }
    else { mine = null; m.delete(owner); }
    paint();
  }
  function note() {
    try {
      const why = mine && mine.死因 ? `（${String(mine.死因).slice(0, 40)}）` : '';
      if (W.toastr && W.toastr.warning) W.toastr.warning(`这一局已经结束${why}，聊天不再往下推进。要重来，先删掉结局那一层。`, label, { preventDuplicates: true, timeOut: 6000 });
    } catch (_) { /* 没有 toastr */ }
  }
  function blockKeys(e) {
    if (!mine || e.key !== 'Enter' || e.isComposing) return;
    const ta = D.getElementById('send_textarea');
    if (e.ctrlKey && D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done')) {
      const btn = D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done');
      if (btn && btn.offsetParent) return; // 正在改某一层：Ctrl+Enter 是确认修改，放行
    }
    if (e.ctrlKey || e.altKey || (D.activeElement === ta && !e.shiftKey)) { e.preventDefault(); e.stopImmediatePropagation(); note(); }
  }
  function blockClicks(e) {
    if (!mine || !e.target || !e.target.closest) return;
    if (e.target.closest(LOCK_BTNS.join(','))) { e.preventDefault(); e.stopImmediatePropagation(); note(); }
  }
  // 生成前兜底：isEnded() 现查最新一层（锁表可能还没跟上刚发生的变化）
  const stopper = (isEnded) => (type, _opt, dry) => {
    if (dry || type === 'quiet' || !isEnded()) return;
    try { const c = ctx(); if (c && typeof c.stopGeneration === 'function') c.stopGeneration(); } catch (e) { console.warn(`[${label}] 停不下这次生成`, e); }
    note();
  };
  let attached = false;
  // listen(事件名, 处理函数)：调用方自己的监听（随脚本收走）；isEnded 给生成兜底用
  function attach(listen, isEnded) {
    listen((window.tavern_events || W.tavern_events || {}).GENERATION_AFTER_COMMANDS || 'GENERATION_AFTER_COMMANDS', stopper(isEnded));
    W.addEventListener('keydown', blockKeys, true);
    D.addEventListener('click', blockClicks, true);
    attached = true;
  }
  function detach() {
    if (attached) { W.removeEventListener('keydown', blockKeys, true); D.removeEventListener('click', blockClicks, true); attached = false; }
    try { set(null); } catch (_) { /* 主页面已关 */ }
  }
  return { set, attach, detach, locked: () => !!mine };
}

/* 斗罗楼层（酒馆助手脚本）
 * build.py 在本段之前注入：
 *   PROSE_CSS / PROSE_CODE  样稿/正文样稿.html 的 <style id="dlp-style"> 与“正文本体”脚本（定义 window.DLProse）
 *   DL_ACTS                 [[部, 篇, [幕名…]]…]，核对幕签用
 *   以及 楼层/清理.js 的 excludeFloorText、cleanPresetTags，共用/结局锁.js 的 createEndingLock
 * 1 AI 回复里的 <UpdateVariable> 块显示成一张可折叠的“变量更新”卡片；块还没写完时显示“变量更新中”。
 * 2 正文格式：幕签 <story>、对白 {全名}「」、转场 <scene>、技能签 <skill> 交给正文本体画；外观全在本体里，不在这里改。
 * 3 发给 AI 之前，只保留最近 N 层的更新块（N = 脚本变量“保留更新块层数”，默认 3），更早的删掉省篇幅。
 * 4 去掉 MVU 的 <StatusPlaceHolderImpl/> 占位符；在每层 AI 回复末尾留一个快照徽章位 [data-dl-snap]，由状态栏脚本填。
 * 5 脚本按钮“排除渲染”：隐藏预设输出的思维链等标签；另外自动去掉 <thinking>、<think> 等常见预设标签。只影响显示。
 * 6 气运死劫的结局锁（设计决定 §24.3）：最新一层 主角.气运.结局 写下了，这个聊天不再推进；不选叙事核心也锁。叙事核心自己的结局由核心脚本锁，两边共用一把锁。
 * 运行环境：酒馆助手脚本 iframe；操作的是酒馆主页面（window.parent）的聊天区。
 */
(function () {
  'use strict';
  const NAME = '斗罗楼层';
  const GLOBAL = '__DL_FLOOR__';
  const KEEP_KEY = '保留更新块层数';
  const DEFAULT_KEEP = 3;
  const OPEN = '<UpdateVariable>', CLOSE = '</UpdateVariable>';
  const BLOCKS = /<UpdateVariable>[\s\S]*?<\/UpdateVariable>/gu;
  const HAS_BLOCK = /<UpdateVariable>[\s\S]*?<\/UpdateVariable>/u; // 不带 g，避免 lastIndex 残留
  const UNCLOSED = /<UpdateVariable>(?:(?!<\/UpdateVariable>)[\s\S])*$/u; // 写到一半的块（MVU 不认，发给 AI 时一律删）
  // 正文区（ADR 0022）：只认行首第 0 列单独成行的 <content>…</content>，绝不吞思维链里的行内/缩进提及，也不对无 <content> 的普通楼层整层改写。
  // 卡里的“斗罗正文区”显示正则（build.py 5b）用同一写法，两边切出来的段数完全一致，同层外部前端与预设正则节点一个都不动。
  const CONTENT_ALL = /^<content>[ \t]*(?:\r?\n|$)((?:(?!^<content>[ \t]*(?:\r?\n|$))[\s\S])*?)(?:(<\/content>[ \t]*(?=\r?\n|$))|(?=^<UpdateVariable>[ \t]*(?:\r?\n|$))|(?![\s\S]))/gimu;
  const HAS_CONTENT = /^<content>[ \t]*(?:\r?\n|$)/imu;
  const UPD_ALL = /^[ \t]*<UpdateVariable>((?:(?!^[ \t]*<UpdateVariable>)[\s\S])*?)(<\/UpdateVariable>|(?![\s\S]))/gimu;
  const SLOT_CONTENT = '[data-dl-content]', SLOT_UPD = '[data-dl-upd]';
  // 外部活组件（酒馆助手 .TH-render、st-chatu8 智绘姬按钮/图片容器及任意第三方前端按钮/iframe）：同文仅变量或外观刷新时原位保留，绝不擦除
  const EXT_LIVE_SEL = '.TH-render, .image-tag-button, .st-chatu8-image-button, .st-chatu8-image-span, .st-chatu8-image-container, .st-chatu8-collapse-wrapper, [data-chatu8-managed], button, iframe';
  const EXT_WIDGET_SEL = '.TH-render, .TH-streaming, .dlp-ctrl, .dlp-orn, .dl-first-guard, .image-tag-button, .st-chatu8-image-button, .st-chatu8-image-span, .st-chatu8-image-container, .st-chatu8-collapse-wrapper, [data-chatu8-managed]';
  const OWN_REGEX = /^斗罗正文区/u;
  const FMT_HOOK = '__DL_FMT_HOOK__';
  const IS_FRONTEND = /html>|<head>|<body/u;
  const PLACEHOLDER = /<StatusPlaceHolderImpl\s*\/?>/giu;
  const HAS_PLACEHOLDER = /<StatusPlaceHolderImpl\s*\/?>/iu;
  const STORE_KEY = 'dl-statusbar:v1'; // 状态栏的本浏览器设置，头像的选择存在这里
  const PROSE_KEY = 'dl-prose:v1'; // 正文画卷独立本浏览器设置（与状态栏彻底解耦）
  const EX_START = '排除渲染起始标签', EX_END = '排除渲染结束标签';
  const ITEMS = ['时空', '原作指导', '蝴蝶效应', '人物在场', '修为', '生效状态', '资源与伤势', '战斗', '物品与钱包', '关系', '势力', '叙事核心', '气运', '金手指'];
  // 核心审查与战斗审查：卡里的“斗罗核心审查（隐藏）”正则在显示和发给 AI 时都删掉它们；脚本变量“显示核心审查”为 true 时，
  // 这里从原文里取出来画成折叠卡片放在正文区前面，方便调试。没写结束标签时取到 <content> 之前
  const REVIEW_KEY = '显示核心审查';
  const REVIEW = /<(核心审查|战斗审查)>([\s\S]*?)(?:<\/\1>|(?=^[ \t]*<content>)|(?![\s\S]))/mu;
  const REVIEW_ALL = /<(?:核心审查|战斗审查)>([\s\S]*?)(?:<\/(?:核心审查|战斗审查)>|(?=^[ \t]*<content>)|(?![\s\S]))/gmu;

  const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* 跨域时退回本窗口 */ } return window; })();
  const D = W.document;
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
  const chat = () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; };

  // ───────── 拆块与解析（纯函数） ─────────
  function splitBlocks(text) {
    const s = String(text || '');
    const parts = [];
    let pos = 0;
    for (;;) {
      const i = s.indexOf(OPEN, pos);
      if (i < 0) { parts.push({ text: s.slice(pos) }); break; }
      parts.push({ text: s.slice(pos, i) });
      const j = s.indexOf(CLOSE, i);
      if (j < 0) { parts.push({ block: s.slice(i + OPEN.length), closed: false }); break; }
      parts.push({ block: s.slice(i + OPEN.length, j), closed: true });
      pos = j + CLOSE.length;
    }
    return parts;
  }
  function pickTag(body, tag) {
    const m = body.match(new RegExp(`<${tag}>([\\s\\S]*?)(?:</${tag}>|$)`, 'u'));
    return m ? m[1].trim() : '';
  }
  function parseBlock(body) {
    const analysis = pickTag(body, 'analysis');
    const patchText = pickTag(body, 'JSONPatch');
    const rows = analysis.split(/\r?\n/u).map((l) => l.trim()).filter(Boolean).map((l) => {
      const k = l.indexOf('｜');
      return k > 0 ? [l.slice(0, k).trim(), l.slice(k + 1).trim()] : ['', l];
    });
    let ops = null, error = '';
    if (patchText) {
      try {
        const v = JSON.parse(patchText);
        if (Array.isArray(v)) ops = v; else error = 'JSONPatch 不是数组';
      } catch (e) { error = 'JSONPatch 不是合法 JSON：' + e.message; }
    } else error = '没有 JSONPatch';
    return { rows, ops, error };
  }
  const short = (v, n = 90) => { let s; try { s = typeof v === 'string' ? v : JSON.stringify(v); } catch (_) { s = String(v); } return s && s.length > n ? s.slice(0, n) + '…' : s; };
  const decodePath = (p) => String(p || '').split('/').slice(1).map((x) => x.replace(/~1/gu, '/').replace(/~0/gu, '~')).join(' › ');
  const OP_NAME = { add: '新增', replace: '改为', remove: '删除', move: '移动' };

  // ───────── 卡片 ─────────
  function el(tag, attrs, ...kids) {
    const n = D.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v; else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : D.createTextNode(String(c)));
    return n;
  }
  function card(part) {
    if (!part.closed) {
      return el('div', { class: 'dl-upd', 'data-pending': true, role: 'status' },
        el('span', { class: 'dl-upd-dot', 'aria-hidden': 'true' }), '变量更新中…',
        el('small', { text: '生成结束后仍停在这里，说明更新块没写完整（缺 </UpdateVariable>），这一轮变量不会更新。' }));
    }
    const r = parseBlock(part.block);
    const changes = r.ops ? r.ops.length : 0;
    const kept = r.rows.filter(([, v]) => /^保持/u.test(v)).length;
    const sum = el('summary', null,
      el('b', { text: '变量更新' }),
      el('span', { class: 'dl-upd-n', text: r.error ? r.error : changes ? `改动 ${changes} 处` : '无改动' }),
      r.rows.length ? el('span', { class: 'dl-upd-n', text: `${r.rows.length - kept} 项有变化` }) : null);
    const rows = r.rows.map(([k, v]) => el('div', { class: 'dl-upd-r', 'data-keep': /^保持/u.test(v) ? 'true' : null, 'data-unknown': k && !ITEMS.includes(k) ? 'true' : null },
      el('span', { class: 'dl-upd-k', text: k || '—' }), el('span', { text: v })));
    const ops = (r.ops || []).map((o) => el('li', null,
      el('code', { text: OP_NAME[o && o.op] || String(o && o.op) }), ' ', el('span', { class: 'dl-upd-p', text: decodePath(o && (o.path || o.from)) }),
      o && o.op === 'move' ? el('span', { text: ' → ' + decodePath(o.to || o.path) }) : null,
      o && 'value' in o ? el('span', { class: 'dl-upd-v', text: ' ＝ ' + short(o.value) }) : null));
    return el('details', { class: 'dl-upd', 'data-error': r.error ? 'true' : null }, sum,
      el('div', { class: 'dl-upd-b' }, rows.length ? el('div', { class: 'dl-upd-rows' }, rows) : null, ops.length ? el('ol', { class: 'dl-upd-ops' }, ops) : null));
  }

  const CSS = `
:is(.mes_text,.TH-streaming) .dl-upd{margin:.6em 0;border:1px solid var(--SmartThemeBorderColor,#5557);border-left-width:3px;padding:0;font-size:.92em;line-height:1.55;background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#000) 35%,transparent)}
:is(.mes_text,.TH-streaming) .dl-upd>summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:.3em .9em;align-items:baseline;padding:.35em .7em;list-style:none}
:is(.mes_text,.TH-streaming) .dl-upd>summary::-webkit-details-marker{display:none}
:is(.mes_text,.TH-streaming) .dl-upd>summary::before{content:"▸";opacity:.7}
:is(.mes_text,.TH-streaming) .dl-upd[open]>summary::before{content:"▾"}
:is(.mes_text,.TH-streaming) .dl-upd-n{opacity:.75;font-size:.92em}
:is(.mes_text,.TH-streaming) .dl-upd[data-error] .dl-upd-n:first-of-type{color:var(--warning,#d98b3a);opacity:1}
:is(.mes_text,.TH-streaming) .dl-upd-b{padding:.2em .7em .6em;border-top:1px dashed var(--SmartThemeBorderColor,#5557)}
:is(.mes_text,.TH-streaming) .dl-upd-r{display:grid;grid-template-columns:6.5em minmax(0,1fr);gap:.6em;padding:.12em 0}
:is(.mes_text,.TH-streaming) .dl-upd-r[data-keep]{opacity:.55}
:is(.mes_text,.TH-streaming) .dl-upd-k{font-weight:600}
:is(.mes_text,.TH-streaming) .dl-upd-r[data-unknown] .dl-upd-k{text-decoration:underline dotted}
:is(.mes_text,.TH-streaming) .dl-upd-ops{margin:.4em 0 0;padding-left:1.6em;font-size:.92em}
:is(.mes_text,.TH-streaming) .dl-upd-ops code{font-size:.92em}
:is(.mes_text,.TH-streaming) .dl-upd-v{opacity:.8;word-break:break-all}
:is(.mes_text,.TH-streaming) .dl-review-b{white-space:pre-wrap;font-size:.92em;opacity:.85}
:is(.mes_text,.TH-streaming) .dl-upd[data-pending]{display:flex;flex-wrap:wrap;align-items:center;gap:.5em;padding:.35em .7em}
:is(.mes_text,.TH-streaming) .dl-upd[data-pending] small{flex-basis:100%;opacity:.6}
:is(.mes_text,.TH-streaming) .dl-upd-dot{width:.55em;height:.55em;border-radius:50%;background:currentColor;opacity:.6;animation:dl-upd-pulse 1.2s ease-in-out infinite}
@keyframes dl-upd-pulse{50%{opacity:.15}}
@media (prefers-reduced-motion:reduce){:is(.mes_text,.TH-streaming) .dl-upd-dot{animation:none}}
:is(.mes_text,.TH-streaming) .dl-snap-slot:empty{display:none}
:is(.mes_text,.TH-streaming) .dl-first-guard{display:none!important}
:is(.mes_text,.TH-streaming) .dl-verdict{margin:.55em 0;border:1px solid color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 48%,#5557);border-left:3px solid var(--SmartThemeQuoteColor,#d4af37);background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#000) 42%,transparent);font-size:.9em;line-height:1.55;border-radius:4px}
:is(.mes_text,.TH-streaming) .dl-verdict>summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:.3em .75em;align-items:center;padding:.38em .75em;list-style:none}
:is(.mes_text,.TH-streaming) .dl-verdict>summary::-webkit-details-marker{display:none}
:is(.mes_text,.TH-streaming) .dl-verdict-tag{padding:1px 7px;border-radius:2px;font-weight:700;font-size:.88em;background:color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 22%,transparent);border:1px solid color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 55%,transparent)}
:is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"]{border-left-color:#d9534f}
:is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"] .dl-verdict-tag{background:rgba(217,83,79,.2);border-color:rgba(217,83,79,.6);color:#ffb3b0}
:is(.mes_text,.TH-streaming) .dl-verdict-b{padding:.35em .8em .65em;border-top:1px dashed var(--SmartThemeBorderColor,#5557);font-size:.92em;display:grid;gap:.25em}
/* 区外折叠条（变量更新 / 审查 / 2d10 交锋）跟随正文画卷三主题视觉和谐（ADR 0022）；关闭正文背景切原生模式时自动退回酒馆原生样式 */
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-upd{background:#F6F1E6;color:#28221B;border-color:rgba(184,151,98,.42);border-left-color:#B89352;border-radius:4px}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-upd-b{border-top-color:rgba(184,151,98,.35)}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-verdict{background:#F8F2E7;color:#28221B;border-color:rgba(184,151,98,.46);border-left-color:#C66E4B}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-verdict-tag{background:rgba(198,110,75,.12);border-color:rgba(198,110,75,.48);color:#9B4527}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"] .dl-verdict-tag{background:rgba(192,46,46,.12);border-color:rgba(192,46,46,.5);color:#A82424}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-verdict-b{border-top-color:rgba(184,151,98,.35)}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-upd{background:#FAF9F5;color:#181818;border-color:rgba(24,24,24,.18);border-left-color:#181818;border-radius:2px}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-upd-b{border-top-color:rgba(24,24,24,.16)}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-verdict{background:#FAF9F5;color:#181818;border-color:rgba(24,24,24,.22);border-left-color:#C02E2E;border-radius:2px}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-verdict-tag{background:rgba(192,46,46,.08);border-color:rgba(192,46,46,.42);color:#A31F1F}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-verdict-b{border-top-color:rgba(24,24,24,.16)}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-upd{background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#0e131f) 72%,rgba(255,255,255,.04));color:var(--SmartThemeBodyColor,#E4E9F5);border-color:rgba(128,176,255,.26);border-left-color:#72B6FF;border-radius:5px}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-upd-b{border-top-color:rgba(128,176,255,.2)}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict{background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#101624) 74%,rgba(255,255,255,.04));color:var(--SmartThemeBodyColor,#E4E9F5);border-color:rgba(166,130,255,.32);border-left-color:#A682FF;border-radius:5px}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict-tag{background:rgba(114,182,255,.16);border-color:rgba(114,182,255,.48);color:#AEE0FF}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"]{border-left-color:#FF6E8A}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"] .dl-verdict-tag{background:rgba(255,110,138,.18);border-color:rgba(255,110,138,.55);color:#FFB3C1}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict-b{border-top-color:rgba(166,130,255,.22)}
#dl-ex{box-sizing:border-box;width:min(32rem,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:20px;overflow:auto;border:1px solid #6c6658;border-radius:2px;background:#191b1d;color:#e4dfd3;font:14px/1.65 system-ui,"Microsoft YaHei",sans-serif;text-align:left}
#dl-ex::backdrop{background:rgba(0,0,0,.65)}
#dl-ex form{display:grid;gap:10px;margin:0}
#dl-ex h2{margin:0;color:inherit;font-size:18px}
#dl-ex p{margin:0;color:#c1bbaf;overflow-wrap:anywhere}
#dl-ex label{color:inherit;font-weight:600}
#dl-ex input{box-sizing:border-box;width:100%;min-width:0;min-height:44px;margin:0;padding:8px;border:1px solid #6c6658;border-radius:2px;background:#111315;color:#eee9df;font:14px/1.5 ui-monospace,Consolas,monospace}
#dl-ex footer{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}
#dl-ex button{min-height:40px;padding:6px 14px;border:1px solid #6c6658;border-radius:2px;background:#24272a;color:#eee9df;font:inherit;cursor:pointer}
#dl-ex button[type="submit"]{background:#e4dfd3;color:#191b1d;border-color:#e4dfd3}`;

  // ───────── 正文本体与它要的资料 ─────────
  let Prose = null;
  function loadProse() {
    try { new W.Function(PROSE_CODE)(); Prose = W.DLProse || null; } catch (e) { console.error(`[${NAME}] 正文本体加载失败，正文按酒馆原样显示`, e); Prose = null; }
  }
  // 幕签核对：先按“篇＋第几幕”找，篇对不上再按幕名找；都找不到返回 null，幕签照 AI 写的显示
  const ACTS = (() => {
    const byArc = new Map(), byTitle = new Map();
    for (const [part, arc, titles] of DL_ACTS) {
      byArc.set(arc, { part, titles });
      titles.forEach((t, i) => { if (!byTitle.has(t)) byTitle.set(t, [arc, i + 1]); });
    }
    return {
      resolve(q) {
        const arcName = String((q && q.arc) || '').replace(/\s+/gu, '');
        let hit = byArc.has(arcName) && q.no >= 1 && q.no <= byArc.get(arcName).titles.length ? [arcName, q.no] : null;
        if (!hit && q && q.title && byTitle.has(q.title)) hit = byTitle.get(q.title);
        if (!hit) return null;
        const a = byArc.get(hit[0]);
        return { known: true, part: a.part, arc: hit[0], no: hit[1], title: a.titles[hit[1] - 1], at: hit[1], of: a.titles.length };
      },
    };
  })();
  // 这一层的变量；AI 正在写的那层还没有，就往前找最近的一层
  const statCache = new Map();
  function statAt(id) {
    try {
      const v = getVariables({ type: 'message', message_id: id });
      const st = v && v.stat_data;
      return st && typeof st === 'object' && st.主角 && st.时空 ? st : null;
    } catch (_) { return null; }
  }
  function statFor(id) {
    if (statCache.has(id)) return statCache.get(id);
    let found = null;
    for (let i = id, n = 0; i >= 0 && n < 8 && !found; i -= 1, n += 1) found = statAt(i);
    statCache.set(id, found);
    return found;
  }
  let chosenCache = null;
  function chosen() {
    if (chosenCache) return chosenCache;
    try { chosenCache = (JSON.parse(W.localStorage.getItem(STORE_KEY) || '{}').avatars) || {}; } catch (_) { chosenCache = {}; }
    return chosenCache;
  }
  const persona = () => { try { return (typeof getPersonaAvatarPath === 'function' && getPersonaAvatarPath('current')) || null; } catch (_) { return null; } };
  // 检测酒馆原生聊天区底色深浅（关闭正文背景切原生模式时自动适配高对比文字与人名色）
  function surface() {
    try {
      const m = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/u.exec(W.getComputedStyle(D.querySelector('#chat .mes_text') || D.getElementById('chat') || D.body).color || '');
      if (!m) return 'dark';
      return (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255 > 0.5 ? 'dark' : 'light';
    } catch (_) { return 'dark'; }
  }
  // 正文外观（主题 / 背景 / 字号 / 头像大小 / 字体 / 动效）由 dl-prose:v1 统一管理（右上角 Aa 浮层与状态栏设置页实时同步）
  let version = 0; // 头像、扩展、排除设置变了就加一，已画过的正文区据此重画
  let statVersion = 0; // 变量更新了就加一，只重画最后几层
  function currentLook() {
    const p = Prose && typeof Prose.getPrefs === 'function'
      ? Prose.getPrefs()
      : { theme: 'ivory', fontSize: 15, font: 'serif', motion: 'full', nativeBg: false, avatarSize: 64, quote: 'single', heroAlign: 'left', sayStyle: 'editorial' };
    let motion = p.motion;
    if (motion === 'full') {
      try { if (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) motion = 'reduced'; } catch (_) { /* 无 matchMedia */ }
    }
    const nativeBg = !!p.nativeBg;
    const hostSurf = surface();
    const look = {
      theme: p.theme,
      fontSize: p.fontSize,
      font: p.font,
      motion,
      nativeBg,
      avatarSize: p.avatarSize || 64,
      quote: p.quote || 'single',
      heroAlign: p.heroAlign || 'left',
      sayStyle: p.sayStyle || 'editorial',
      hostSurface: hostSurf,
      surface: nativeBg ? hostSurf : (p.theme === 'prism' ? 'dark' : 'light'),
    };
    // 主题/背景/字号/头像大小/引号/对齐/字体/动效全靠 CSS 变量与属性即时生效，不进内容重绘键，避免调节时重建正文 DOM 或关掉 Aa 浮层
    look.key = String(version);
    return look;
  }
  // 技能卡动画：只有这次生成刚写出来的最新一层才播，而且只播一次；3 秒内的重画接着播
  const played = new Map();
  let generating = false, generatedAt = -1e9, streamGuardUntil = 0;
  const isHostGenerating = () => generating || !!(D.body && D.body.dataset && D.body.dataset.generating === 'true');
  const isStreamActive = () => isHostGenerating() || W.performance.now() < streamGuardUntil;
  const chatKey = () => { try { const c = ctx(); return String(c && c.getCurrentChatId ? c.getCurrentChatId() : ''); } catch (_) { return ''; } };
  function playAt(key, id) {
    const now = W.performance.now();
    if (played.has(key)) { const t = (now - played.get(key)) / 1000; return t < 3 ? t : null; }
    const live = (isHostGenerating() || now - generatedAt < 2500) && id === chat().length - 1;
    played.set(key, live ? now : -1e9);
    return live ? 0 : null;
  }

  // ───────── 排除渲染（脚本变量，只影响显示） ─────────
  function readExclusion() {
    try {
      const v = getVariables({ type: 'script' }) || {};
      return { start: typeof v[EX_START] === 'string' ? v[EX_START].trim() : '', end: typeof v[EX_END] === 'string' ? v[EX_END].trim() : '' };
    } catch (_) { return { start: '', end: '' }; }
  }
  let exclusion = { start: '', end: '' };
  let showReview = false;
  function readReview() {
    try { const v = (getVariables({ type: 'script' }) || {})[REVIEW_KEY]; return v === true || v === 'true'; } catch (_) { return false; }
  }
  function syncReview(textEl, raw) {
    const old = textEl.querySelector('.dl-review');
    const all = showReview ? [...raw.matchAll( new RegExp(REVIEW.source, 'gmu'))] : [];
    const body = all.map((m) => `【${m[1]}】\n${m[2].trim()}`).filter(Boolean).join('\n\n');
    if (!body) { if (old) old.remove(); return; }
    if (old && old.__dlSrc === body) return;
    const node = el('details', { class: 'dl-upd dl-review' },
      el('summary', null, el('b', { text: '审查记录（核心 / 战斗）' }), el('span', { class: 'dl-upd-n', text: '调试显示（脚本变量“显示核心审查”）；AI 看不到这段' })),
      el('div', { class: 'dl-upd-b dl-review-b', text: body }));
    node.__dlSrc = body;
    if (old) { old.replaceWith(node); return; }
    const slot = textEl.querySelector(SLOT_CONTENT);
    if (slot && slot.parentNode) slot.parentNode.insertBefore(node, slot); else textEl.prepend(node);
  }

  // ───────── 真战斗 2d10 对抗骰与「天机战鼓 · 交锋骰点卡」（仅交战中或主动下达战斗战术时生效，无猜词与防口胡回滚） ─────────
  const ESCAPE_INTENT_RE = /(?:逃跑|撤退|突围|遁走|逃命|转身就跑|拉开距离逃)/u;

  function latestUserMessage() {
    const c = chat();
    for (let i = c.length - 1; i >= 0; i -= 1) {
      const m = c[i];
      if (!m || m.is_system) continue;
      if (m.is_user) return String(m.mes || '');
      break; // 最新一层已经是 AI（重生成场景：继续往前找紧邻的那条用户消息）
    }
    for (let i = c.length - 1; i >= 0; i -= 1) {
      const m = c[i];
      if (m && m.is_user && !m.is_system) return String(m.mes || '');
    }
    return '';
  }

  function prepareBattleVerdict(stat, userText, rand = Math.random) {
    if (!stat || !stat.主角 || typeof rollBattleVerdict !== 'function') return null;
    const B = stat.战斗 || {};
    const hasOpps = Object.keys(B.对手 || {}).length > 0;
    const hasTactic = !!(B.战术 && B.战术.指令);
    if (!B.交战中 && !hasTactic) return null;
    if (!hasOpps && !(B.战术 && B.战术.目标 && stat.人物 && stat.人物[B.战术.目标])) return null;
    const txt = String(userText || '');
    const forceEscape = !hasTactic && ESCAPE_INTENT_RE.test(txt);
    return rollBattleVerdict(stat, { userText: txt, forceEscape, rand });
  }

  function syncBattleWidgets(mes, textEl, raw, id) {
    const oldCard = textEl.querySelector('.dl-verdict');
    const ownStat = statAt(id);
    const v = ownStat && ownStat.战斗 && ownStat.战斗.裁决;
    if (!v || typeof v !== 'object') {
      if (oldCard) oldCard.remove();
      return;
    }
    const bad = /^(?:受挫挂彩|溃败重创|突围受创|破防偏斜)$/u.test(v.档位 || '');

    const diceTxt = v.我方骰 && v.敌方骰
      ? `2d10 [${v.我方骰.d1}+${v.我方骰.d2}] vs [${v.敌方骰.d1}+${v.敌方骰.d2}]（净 ${v.净胜点 >= 0 ? '+' + v.净胜点 : v.净胜点}）`
      : v.模式;
    const sumText = `${v.我方名 || '主角'} ${typeof fmtPower === 'function' ? fmtPower(v.我方战力) : v.我方战力}${v.敌方战力 ? ` vs ${v.敌方名} ${typeof fmtPower === 'function' ? fmtPower(v.敌方战力) : v.敌方战力}（${v.倍率文本}）` : ` vs ${v.敌方名}`}`;
    const vKey = JSON.stringify([v.回合, v.档位, v.净胜点]);

    if (!oldCard || oldCard.__dlKey !== vKey) {
      const cardNode = el('details', { class: 'dl-verdict', 'data-bad': bad ? '1' : null },
        el('summary', null,
          el('b', { text: `⚔️ 第 ${v.回合 || 1} 回合交锋` }),
          el('span', { class: 'dl-verdict-tag', text: v.档位 || '对峙' }),
          el('span', { class: 'dl-upd-n', text: `${sumText} ｜ ${diceTxt}` })),
        el('div', { class: 'dl-verdict-b' },
          el('div', { text: `战术：${v.战术 || '常规交锋'} ｜ 模式：${v.模式}` }),
          (v.修正明细 && v.修正明细.length) ? el('div', { text: `修正明细：${v.修正明细.join('；')}` }) : null,
          el('div', { text: `参考伤损：敌方约 ${v.敌方扣血 ? v.敌方扣血.join('%～') + '%' : '—'} ｜ 我方约 ${v.我方扣血 ? v.我方扣血.join('%～') + '%' : '—'}` })));
      cardNode.__dlKey = vKey;
      if (oldCard) oldCard.replaceWith(cardNode);
      else {
        const anchor = textEl.querySelector(SLOT_CONTENT) || textEl.firstChild;
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(cardNode, anchor);
        else textEl.prepend(cardNode);
      }
    }
  }

  // ───────── 与酒馆正则及外部前端协同 ─────────
  let inInnerFormat = false;
  let keepsCache;
  let selfEmitDepth = 0;
  const pendingNotify = new Map();

  // 酒馆正则按 全局 → 预设 → 角色卡 顺序跑（engine.js）。若预设正则先把 <content> 或 <UpdateVariable> 拆了，
  // 卡里的“斗罗正文区”正则就造不出占位，退回整层重画时会把同层别的前端清掉。
  // 这里在所有正则之前（MessageFormatter.BEFORE_REGEX）先把 <content> 和 <UpdateVariable> 换成空占位。
  function beforeRegex(mes, info) {
    if (inInnerFormat || typeof mes !== 'string' || !mes) return mes;
    if (info && (info.isSystem || info.isUser || info.isReasoning)) return mes;
    if (info && Number(info.messageId) === 0 && mes.includes('<开局创建角色>')) return mes;
    const s = typeof unwrapProtocolFences === 'function' && /(`{3,}|~{3,})/u.test(mes) ? unwrapProtocolFences(mes) : mes;
    if (!HAS_CONTENT.test(s)) return mes;
    return s
      .replace(REVIEW_ALL, '')
      .replace(CONTENT_ALL, '<div data-dl-content="1"></div>')
      .replace(UPD_ALL, '<div data-dl-upd="1"></div>');
  }
  function ensureFormatHook() {
    const c = ctx(), mf = c && c.messageFormatter;
    if (!mf || typeof mf.addHook !== 'function' || W[FMT_HOOK]) return;
    const stage = (mf.stage && mf.stage.BEFORE_REGEX) || 'beforeRegex';
    const order = mf.order && typeof mf.order.EARLIEST === 'number' ? mf.order.EARLIEST : 0;
    try {
      mf.addHook((mes, info) => {
        const cur = W[GLOBAL];
        return cur && typeof cur._beforeRegex === 'function' ? cur._beforeRegex(mes, info) : mes;
      }, { stage, order });
      W[FMT_HOOK] = true;
    } catch (_) { /* 旧版酒馆无此接口时仍靠角色显示正则 */ }
  }
  function activeDisplayRegexes() {
    if (typeof getTavernRegexes !== 'function') return [];
    const all = [];
    let ok = false;
    for (const opt of [{ type: 'global' }, { type: 'preset', name: 'in_use' }, { type: 'character', name: 'current' }]) {
      try {
        const res = getTavernRegexes(opt);
        if (Array.isArray(res)) { ok = true; all.push(...res); }
      } catch (_) { /* 旧版酒馆助手退回 scope 写法 */ }
    }
    if (!ok) {
      try { const res = getTavernRegexes({ scope: 'all', enable_state: 'enabled' }); if (Array.isArray(res)) all.push(...res); } catch (_) { return []; }
    }
    return all.filter((r) => r && r.enabled !== false && !OWN_REGEX.test(String(r.script_name || '')) && !/^斗罗核心审查/u.test(String(r.script_name || ''))
      && (!r.destination || r.destination.display !== false) && (!r.source || r.source.ai_output !== false));
  }
  function currentKeeps() {
    if (keepsCache !== undefined) return keepsCache;
    const list = activeDisplayRegexes();
    if (!list.length) { keepsCache = null; return null; }
    let think = false, interleave = false, type = false;
    for (const r of list) {
      const f = String(r.find_regex || '');
      if (!think && /think/iu.test(f)) think = true;
      if (!interleave && /interleaving/iu.test(f)) interleave = true;
      if (!type && /<\\?\/?type\b/iu.test(f)) type = true;
    }
    keepsCache = think || interleave || type ? { think, interleave, type } : null;
    return keepsCache;
  }
  function hasUnrenderedFrontend(root) {
    if (!root) return false;
    for (const pre of root.querySelectorAll('pre')) {
      if (!pre.closest('.TH-render') && IS_FRONTEND.test(pre.textContent || '')) return true;
    }
    return false;
  }
  // 流式期间实时同步酒馆助手 .TH-streaming 镜像容器：避免开启「流式渲染前端界面」的玩家在生成过程中看到未水合空占位闪烁
  function syncStreamingMirror(mes, textEl, now) {
    if (!mes || !textEl || !Prose) return;
    const streamEl = mes.querySelector('.TH-streaming');
    if (!streamEl) return;
    const srcSlots = [...textEl.querySelectorAll(SLOT_CONTENT)];
    const dstSlots = [...streamEl.querySelectorAll(SLOT_CONTENT)];
    dstSlots.forEach((mSlot, i) => {
      const sSlot = srcSlots[i];
      if (!sSlot) return;
      if (sSlot.dataset.dlpKey && mSlot.dataset.dlpKey !== sSlot.dataset.dlpKey) mSlot.dataset.dlpKey = sSlot.dataset.dlpKey;
      const sFlow = sSlot.querySelector(':scope > .dlp-flow');
      if (sFlow) {
        let mFlow = mSlot.querySelector(':scope > .dlp-flow');
        if (!mFlow) {
          mFlow = D.createElement('div');
          mFlow.className = 'dlp-flow';
          mSlot.append(mFlow);
        }
        const clones = [...sFlow.childNodes].map((n) => n.cloneNode(true));
        patchFlow(mFlow, clones, true);
      }
      Prose.look(mSlot, sSlot.dataset.dlpFb ? Object.assign({}, now, { fbTheme: sSlot.dataset.dlpFb }) : now);
    });
    const srcUpds = [...textEl.querySelectorAll(SLOT_UPD)];
    const dstUpds = [...streamEl.querySelectorAll(SLOT_UPD)];
    dstUpds.forEach((mUpd, i) => {
      const sUpd = srcUpds[i];
      if (!sUpd || mUpd.__dlSrc === sUpd.__dlSrc) return;
      mUpd.replaceChildren(...[...sUpd.childNodes].map((n) => n.cloneNode(true)));
      mUpd.__dlSrc = sUpd.__dlSrc;
    });
  }
  // 正文区异步填入后，若里面有预设正则变出来的 HTML 代码块（或酒馆助手开了流式镜像 .TH-streaming），
  // 通知酒馆助手重新扫描这一层把前端 iframe 挂起来（MVU 不监听这两个渲染事件，不会重复跑变量更新）
  function notifyFrontend(mes, textEl, id, notifyKey) {
    if (generating || !mes || !Number.isInteger(id) || id < 0) return;
    if (mes.__dlNotifiedSrc === notifyKey) return;
    const unrendered = hasUnrenderedFrontend(textEl);
    const streamingHost = !!mes.querySelector('.TH-streaming');
    if (!unrendered && !streamingHost) return;
    if (pendingNotify.has(id)) return;
    const E = typeof tavern_events === 'object' && tavern_events ? tavern_events : {};
    const tid = W.setTimeout(async () => {
      pendingNotify.delete(id);
      if (!W[GLOBAL] || !mes.isConnected) return;
      const needPre = hasUnrenderedFrontend(textEl);
      const needStream = !!mes.querySelector('.TH-streaming');
      mes.__dlNotifiedSrc = notifyKey;
      if (!needPre && !needStream) return;
      const c = ctx(), es = c && c.eventSource;
      if (!es || typeof es.emit !== 'function') return;
      selfEmitDepth += 1;
      try {
        if (needPre) await es.emit(E.MESSAGE_UPDATED || 'message_updated', id);
        await es.emit(E.CHARACTER_MESSAGE_RENDERED || 'character_message_rendered', id);
      } catch (_) { /* 外部监听报错不连累楼层 */ } finally {
        selfEmitDepth -= 1;
      }
    }, 0);
    pendingNotify.set(id, tid);
  }

  // ───────── 显示与流式防回顶（适配 TT 酒馆 block-content morphdom + bounded ChatSurface） ─────────
  const seen = new WeakMap(); // .mes_text → 上次处理时的原文与外观
  const streamCache = new WeakMap(); // .mes → Map<slotKey, { flow, orn, ctrl }>，防止 TT 酒馆 morphdom 每 token 清空重造节点
  let streamFloor = { textEl: null, maxH: 0, timer: 0 };
  function releaseStreamFloor(immediate) {
    if (streamFloor.timer) { W.clearTimeout(streamFloor.timer); streamFloor.timer = 0; }
    const clear = () => {
      if (streamFloor.textEl) {
        try { streamFloor.textEl.style.removeProperty('min-height'); delete streamFloor.textEl.dataset.dlStreamLock; } catch (_) { /* 已移走 */ }
      }
      streamFloor.textEl = null;
      streamFloor.maxH = 0;
      streamFloor.timer = 0;
    };
    if (immediate || !streamFloor.textEl) { clear(); return; }
    streamFloor.timer = W.setTimeout(clear, 260);
  }
  // 流式期间在 .mes_text 上维护单调不减的高度底线：TT 酒馆 block-content.js 的 morphdom 只清 .mes_text 子节点、不碰 .mes_text 自身样式，
  // 从而彻底避免每收到一个 token 时楼层瞬间塌成 0px 引发滚动条归零回顶或虚拟列表重测跳顶
  function pinStreamHeight(textEl) {
    if (!textEl || !textEl.isConnected) return;
    if (streamFloor.timer) { W.clearTimeout(streamFloor.timer); streamFloor.timer = 0; }
    if (streamFloor.textEl && streamFloor.textEl !== textEl) releaseStreamFloor(true);
    const h = Math.ceil(Math.max(textEl.offsetHeight || 0, (textEl.getBoundingClientRect && textEl.getBoundingClientRect().height) || 0));
    if (h <= 0) return;
    if (streamFloor.textEl !== textEl) { streamFloor.textEl = textEl; streamFloor.maxH = h; }
    else if (h > streamFloor.maxH) streamFloor.maxH = h;
    const px = streamFloor.maxH + 'px';
    if (textEl.style.minHeight !== px) textEl.style.minHeight = px;
    if (textEl.dataset.dlStreamLock !== '1') textEl.dataset.dlStreamLock = '1';
  }
  function nodeSig(n) {
    if (!n) return '';
    if (n.nodeType === 3) return '#t:' + n.nodeValue;
    if (n.nodeType === 1) return n.outerHTML;
    return '#o:' + n.nodeType;
  }
  function hasExtLive(n) {
    return !!(n && n.nodeType === 1 && ((n.matches && n.matches(EXT_LIVE_SEL)) || (n.querySelector && n.querySelector(EXT_LIVE_SEL))));
  }
  // st-chatu8（智绘姬）会把 .mes_text > div:first-of-type 误当思维链整段跳过；
  // 当首个直接 <div> 正好是斗罗正文画卷时，前置一个 0 字隐藏哨兵，保证正文 100% 对插图插件可见。
  function ensureFirstDivGuard(textEl) {
    if (!textEl) return;
    const firstDiv = textEl.querySelector(':scope > div');
    if (!firstDiv || firstDiv.classList.contains('dl-first-guard')) return;
    if (firstDiv.matches(SLOT_CONTENT + ', [data-dl-zone]') || firstDiv.querySelector(SLOT_CONTENT + ', [data-dl-zone]')) {
      const guard = textEl.querySelector(':scope > .dl-first-guard') || el('div', { class: 'dl-first-guard', hidden: true, 'aria-hidden': 'true' });
      textEl.prepend(guard);
    }
  }
  function resetStaleChatu8Markers(textEl) {
    if (!textEl || textEl.querySelector('.image-tag-button, .st-chatu8-image-button, .st-chatu8-image-container')) return;
    if (textEl.dataset) {
      if ('chatu8Processed' in textEl.dataset) delete textEl.dataset.chatu8Processed;
      if ('chatu8ContentLength' in textEl.dataset) delete textEl.dataset.chatu8ContentLength;
    }
    for (const attr of [...(textEl.attributes || [])]) {
      if (attr.name && attr.name.startsWith('data-tag-inserted-')) textEl.removeAttribute(attr.name);
    }
  }
  function syncSayPreservingBubble(a, b) {
    let changed = false;
    if (a.dataset.side !== b.dataset.side) { a.dataset.side = b.dataset.side; changed = true; }
    if (a.dataset.dlpTone !== b.dataset.dlpTone) { a.dataset.dlpTone = b.dataset.dlpTone; changed = true; }
    const fa = a.querySelector(':scope > .dlp-face'), fb = b.querySelector(':scope > .dlp-face');
    if (fa && fb && fa.outerHTML !== fb.outerHTML) { fa.replaceWith(fb); changed = true; }
    const na = a.querySelector(':scope > .dlp-col > .dlp-name'), nb = b.querySelector(':scope > .dlp-col > .dlp-name');
    if (na && nb && na.outerHTML !== nb.outerHTML) { na.replaceWith(nb); changed = true; }
    return changed;
  }
  // 增量补丁 .dlp-flow：已定型的前置段落、幕签、技能卡与带图头像行原位保留，绝不整块 replaceChildren 抹掉滚动锚点或重复解码头像；
  // preserveExt=true 时（同文仅 MVU 变量/头像刷新），保留含第三方活组件（如 st-chatu8 生图按钮/成图、.TH-render iframe）的节点不动；返回是否实际改动了 DOM。
  function patchFlow(flow, nextNodes, preserveExt) {
    const cur = [...flow.childNodes];
    if (preserveExt && flow.querySelector(EXT_LIVE_SEL)) {
      let changed = false;
      if (cur.length === nextNodes.length) {
        for (let i = 0; i < cur.length; i += 1) {
          const a = cur[i], b = nextNodes[i];
          if (a.nodeType === b.nodeType && nodeSig(a) === nodeSig(b)) continue;
          if (hasExtLive(a)) {
            if (a.nodeType === 1 && b.nodeType === 1 && a.classList.contains('dlp-say') && b.classList.contains('dlp-say')) {
              if (syncSayPreservingBubble(a, b)) changed = true;
            }
            continue;
          }
          a.replaceWith(b);
          changed = true;
        }
        return changed;
      }
      for (const cls of ['dlp-story', 'dlp-skill', 'dlp-qy', 'dlp-voice', 'dlp-say']) {
        const curList = cur.filter((n) => n.nodeType === 1 && n.classList.contains(cls));
        const nextList = nextNodes.filter((n) => n.nodeType === 1 && n.classList.contains(cls));
        if (curList.length !== nextList.length) continue;
        for (let i = 0; i < curList.length; i += 1) {
          const a = curList[i], b = nextList[i];
          if (nodeSig(a) === nodeSig(b)) continue;
          if (hasExtLive(a)) {
            if (cls === 'dlp-say' && syncSayPreservingBubble(a, b)) changed = true;
            continue;
          }
          a.replaceWith(b);
          changed = true;
        }
      }
      return changed;
    }
    let i = 0;
    const min = Math.min(cur.length, nextNodes.length);
    let sayPatched = false;
    while (i < min) {
      const a = cur[i], b = nextNodes[i];
      if (a.nodeType === b.nodeType && nodeSig(a) === nodeSig(b)) { i += 1; continue; }
      // 同一位角色正在流式吐字的对白行：只原地更新 .dlp-bubble，保留 .dlp-face 头像 DOM 零闪烁
      if (a.nodeType === 1 && b.nodeType === 1 && a.classList.contains('dlp-say') && b.classList.contains('dlp-say')
        && a.dataset.side === b.dataset.side && a.hasAttribute('data-cont') === b.hasAttribute('data-cont')) {
        const na = a.querySelector(':scope > .dlp-col > .dlp-name'), nb = b.querySelector(':scope > .dlp-col > .dlp-name');
        const ba = a.querySelector(':scope > .dlp-col > .dlp-bubble'), bb = b.querySelector(':scope > .dlp-col > .dlp-bubble');
        if (ba && bb && ((na && nb && na.textContent === nb.textContent) || (!na && !nb))) {
          if (ba.outerHTML !== bb.outerHTML) { ba.replaceWith(bb); sayPatched = true; }
          i += 1;
          continue;
        }
      }
      break;
    }
    if (i === cur.length && i === nextNodes.length) return sayPatched;
    while (flow.childNodes.length > i) flow.lastChild.remove();
    if (i < nextNodes.length) flow.append(...nextNodes.slice(i));
    return true;
  }
  function slotBucket(mes) {
    let m = streamCache.get(mes);
    if (!m) { m = new Map(); streamCache.set(mes, m); }
    return m;
  }
  function formatted(text, msg, id) {
    const t = String(text || '').replace(PLACEHOLDER, '');
    if (!t.trim()) return '';
    const c = ctx();
    inInnerFormat = true;
    try {
      try { if (c && typeof c.messageFormatting === 'function') return c.messageFormatting(t, msg.name, !!msg.is_system, !!msg.is_user, id); } catch (_) { /* 退回酒馆助手的格式化 */ }
      try { if (typeof formatAsDisplayedMessage === 'function') return formatAsDisplayedMessage(t, { message_id: id }); } catch (_) { /* 退回纯文本 */ }
      const p = D.createElement('p'); p.textContent = t; return p.outerHTML;
    } finally {
      inInnerFormat = false;
    }
  }
  function ensureSlot(textEl, id) {
    if (textEl.querySelector(':scope > [data-dl-snap]')) return;
    textEl.append(el('div', { class: 'dl-snap-slot', 'data-dl-snap': String(id) }));
  }
  // 一段正文 → 节点。有正文本体就交给它（幕签、对白、转场、技能签、人名上色），没有就按酒馆原样排版
  function proseNodes(text, msg, id, partNo, look, streaming) {
    const clean = String(text || '').replace(PLACEHOLDER, '');
    if (!clean.trim()) return [];
    if (Prose) {
      try {
        const base = `${chatKey()}:${id}:${msg.swipe_id || 0}:${partNo}`;
        return Prose.build(clean, {
          format: (src) => formatted(src, msg, id), stat: statFor(id), acts: ACTS, avatars: W.DLAvatars || null, chosen: chosen(), persona: persona(),
          floor: base, playAt: (key) => playAt(key, id), streaming: !!streaming,
        });
      } catch (e) { console.error(`[${NAME}] 第 ${id} 层正文没画出来，按酒馆原样显示`, e); }
    }
    const box = D.createElement('div');
    box.innerHTML = formatted(clean, msg, id);
    return [...box.childNodes];
  }
  // 正文区模式：只填占位。占位不在（显示正则没开）返回 false，交给严格切片回退模式
  let warnedNoSlot = false;
  function fillSlots(mes, textEl, raw, msg, id, look) {
    let slots = [...textEl.querySelectorAll(SLOT_CONTENT)];
    if (!slots.length && W[FMT_HOOK] && textEl.__dlReformatted !== raw) {
      const c = ctx();
      if (c && typeof c.messageFormatting === 'function') {
        try {
          textEl.__dlReformatted = raw;
          textEl.innerHTML = c.messageFormatting(raw, msg.name, !!msg.is_system, !!msg.is_user, id);
          mes.__dlNotifiedSrc = '';
          slots = [...textEl.querySelectorAll(SLOT_CONTENT)];
        } catch (_) { /* 退回原逻辑 */ }
      }
    }
    if (!slots.length) {
      if (!warnedNoSlot) {
        warnedNoSlot = true;
        const text = `回复里有 <content>，但卡里的“斗罗正文区”显示正则没有生效（角色正则没被允许，或被关掉了）。这一层先只切分 <content> 区显示，同层别的前端可能被重画；请在正则设置里允许本角色的正则。`;
        console.warn(`[${NAME}]`, text);
        try { if (W.toastr && W.toastr.warning) W.toastr.warning(text, NAME, { timeOut: 12000 }); } catch (_) { /* 没有 toastr */ }
      }
      return false;
    }
    const now = look || currentLook();
    const keeps = currentKeeps();
    const keepsKey = keeps ? `${+!!keeps.think}${+!!keeps.interleave}${+!!keeps.type}` : '';
    const inners = [...raw.matchAll(CONTENT_ALL)].map((m) => ({ body: m[1], closed: !!m[2] }));
    const live = id >= chat().length - 2 ? statVersion : 0;
    const isLast = id === chat().length - 1;
    const genNow = isHostGenerating();
    const bucket = isLast ? slotBucket(mes) : null;
    const srcParts = [];
    let textRebuilt = false;
    let domChanged = false;
    slots.forEach((slot, i) => {
      const seg = inners[i] || { body: '', closed: true };
      const inner = cleanPresetTags(excludeFloorText(seg.body, exclusion), keeps);
      const isStreaming = genNow && isLast && !seg.closed;
      const textKey = [inner, msg.swipe_id || 0, keepsKey, isStreaming ? 1 : 0].join('\u0000');
      const src = [textKey, now.key, live].join('\u0000');
      srcParts.push(src);
      const sKey = `${id}:${i}`;
      if (slot.dataset.dlpKey !== sKey) slot.dataset.dlpKey = sKey;
      const cached = bucket && bucket.get(sKey);
      let flow = slot.querySelector(':scope > .dlp-flow');
      const restored = !flow && cached && cached.flow;
      if (restored) {
        // TT 酒馆 morphdom 把 slot 清空后，立即把缓存的 orn / flow / ctrl 整组挂回，零重建闪烁
        if (cached.orn && !slot.querySelector(':scope > .dlp-orn')) slot.append(cached.orn);
        flow = cached.flow;
        slot.append(flow);
        if (cached.ctrl && !slot.querySelector(':scope > .dlp-ctrl')) slot.append(cached.ctrl);
        domChanged = true;
      }
      if (slot.__dlSrc !== src || !flow) {
        const sameText = slot.__dlTextKey === textKey && !!flow && flow.childNodes.length > 0;
        if (!flow) {
          flow = D.createElement('div');
          flow.className = 'dlp-flow';
          slot.append(flow);
          domChanged = true;
        }
        const nextNodes = proseNodes(inner, msg, id, i, now, isStreaming);
        if (sameText && flow.querySelector(EXT_LIVE_SEL)) {
          if (patchFlow(flow, nextNodes, true)) domChanged = true;
        } else if (isLast && (genNow || restored || flow.childNodes.length)) {
          if (patchFlow(flow, nextNodes, false)) domChanged = true;
        } else {
          flow.replaceChildren(...nextNodes);
          domChanged = true;
        }
        if (!sameText) textRebuilt = true;
        slot.__dlTextKey = textKey;
        slot.__dlSrc = src;
      }
      if (Prose) {
        const fbTheme = typeof Prose.fallbackBubbleTheme === 'function' ? Prose.fallbackBubbleTheme(statFor(id)) : 'shouzha';
        Prose.look(slot, Object.assign({}, now, { fbTheme }));
      }
      if (bucket) {
        bucket.set(sKey, {
          flow,
          orn: slot.querySelector(':scope > .dlp-orn'),
          ctrl: slot.querySelector(':scope > .dlp-ctrl'),
        });
      }
    });
    const blocks = [...raw.matchAll(UPD_ALL)].map((m) => ({ block: m[1], closed: !!m[2] }));
    [...textEl.querySelectorAll(SLOT_UPD)].forEach((slot, i) => {
      const part = blocks[i];
      const src = part ? `${part.closed}\u0000${part.block}` : '';
      srcParts.push(src);
      if (slot.__dlSrc === src) return;
      slot.replaceChildren(...(part ? [card(part)] : []));
      slot.__dlSrc = src;
      domChanged = true;
    });
    if (domChanged) mes.__dlNotifiedSrc = '';
    if (textEl.dataset.dlpTheme && Prose) Prose.look(textEl, null); // 只让正文区带画卷外观，绝不污染整层
    ensureFirstDivGuard(textEl);
    if (textRebuilt) resetStaleChatu8Markers(textEl);
    syncReview(textEl, raw);
    syncBattleWidgets(mes, textEl, raw, id);
    if (!genNow || !isLast) ensureSlot(textEl, id);
    if (isLast && genNow) pinStreamHeight(textEl);
    else if (streamFloor.textEl === textEl && !isStreamActive()) releaseStreamFloor(true);
    syncStreamingMirror(mes, textEl, now);
    const notifyKey = domChanged || !mes.__dlNotifiedSrc ? srcParts.join('\u0001') : mes.__dlNotifiedSrc;
    notifyFrontend(mes, textEl, id, notifyKey);
    return true;
  }
  function plainNodes(text, msg, id) {
    const clean = String(text || '').replace(PLACEHOLDER, '');
    if (!clean.trim()) return [];
    const box = D.createElement('div');
    box.innerHTML = formatted(clean, msg, id);
    return [...box.childNodes];
  }
  function process(mes, look) {
    if (!mes || !mes.isConnected) return;
    const id = Number(mes.getAttribute('mesid'));
    if (!Number.isInteger(id) || mes.getAttribute('is_user') === 'true' || mes.getAttribute('is_system') === 'true') return;
    const textEl = mes.querySelector('.mes_text');
    if (!textEl || textEl.querySelector('textarea')) return; // 正在编辑
    const msg = chat()[id];
    if (!msg || msg.is_user || msg.is_system) return;
    // 有翻译等显示用文本时按显示文本来
    const raw = String(msg.extra && typeof msg.extra.display_text === 'string' ? msg.extra.display_text : msg.mes == null ? '' : msg.mes);
    if (id === 0 && raw.includes('<开局创建角色>')) return; // 开局封面归斗罗开局脚本画
    if (HAS_CONTENT.test(raw) && fillSlots(mes, textEl, raw, msg, id, look)) return;
    const keeps = currentKeeps();
    const keepsKey = keeps ? `${+!!keeps.think}${+!!keeps.interleave}${+!!keeps.type}` : '';
    const shown = cleanPresetTags(excludeFloorText(raw, exclusion), keeps);
    const zoned = HAS_CONTENT.test(shown); // ADR 0022：严格只渲染行首独行 <content>，不再对无 <content> 的整层触发正文美化
    if (zoned || shown !== raw || shown.includes(OPEN) || HAS_PLACEHOLDER.test(shown) || seen.has(textEl)) {
      const now = look || currentLook();
      const isLast = id === chat().length - 1;
      const genNow = isHostGenerating();
      const zoneTextKey = [shown, msg.swipe_id || 0, keepsKey, zoned && genNow && isLast ? 1 : 0].join('\u0000');
      const src = [zoneTextKey, zoned ? now.key : '', zoned && id >= chat().length - 2 ? statVersion : 0].join('\u0000');
      if (seen.get(textEl) !== src || ((!genNow || !isLast) && !textEl.querySelector(':scope > [data-dl-snap]'))) {
        const sameZoneText = zoned && textEl.__dlZoneTextKey === zoneTextKey;
        const liveZones = sameZoneText ? [...textEl.querySelectorAll('[data-dl-zone]')] : [];
        if (sameZoneText && liveZones.length && liveZones.some((z) => hasExtLive(z))) {
          let zi = 0;
          splitBlocks(shown).forEach((part, i) => {
            if (part.block != null) return;
            let k = 0;
            for (const m of part.text.matchAll(CONTENT_ALL)) {
              const box = liveZones[zi++];
              const flow = box && box.querySelector(':scope > .dlp-flow');
              if (box && flow) {
                const isStreaming = genNow && isLast && !m[2];
                const nextNodes = proseNodes(m[1], msg, id, `${i}.${k}`, now, isStreaming);
                patchFlow(flow, nextNodes, true);
                if (Prose) Prose.look(box, Object.assign({}, now, { fbTheme: typeof Prose.fallbackBubbleTheme === 'function' ? Prose.fallbackBubbleTheme(statFor(id)) : 'shouzha' }));
              }
              k += 1;
            }
          });
          seen.set(textEl, src);
          mes.__dlNotifiedSrc = '';
        } else {
          const bucket = zoned && isLast ? slotBucket(mes) : null;
          const nodes = [];
          splitBlocks(shown).forEach((part, i) => {
            if (part.block != null) nodes.push(card(part));
            else if (!zoned) nodes.push(...plainNodes(part.text, msg, id));
            else {
              let pos = 0, k = 0;
              for (const m of part.text.matchAll(CONTENT_ALL)) {
                nodes.push(...plainNodes(part.text.slice(pos, m.index), msg, id));
                const isStreaming = genNow && isLast && !m[2];
                const zKey = `${id}:z${i}.${k}`;
                const cached = bucket && bucket.get(zKey);
                let flow, box;
                const nextNodes = proseNodes(m[1], msg, id, `${i}.${k}`, now, isStreaming);
                if (cached && cached.box && cached.flow) {
                  box = cached.box;
                  flow = cached.flow;
                  patchFlow(flow, nextNodes, false);
                } else {
                  flow = el('div', { class: 'dlp-flow' }, ...nextNodes);
                  box = el('div', { 'data-dl-zone': '', 'data-dlp-key': zKey }, flow);
                }
                k += 1;
                if (Prose) Prose.look(box, Object.assign({}, now, { fbTheme: typeof Prose.fallbackBubbleTheme === 'function' ? Prose.fallbackBubbleTheme(statFor(id)) : 'shouzha' }));
                if (bucket) bucket.set(zKey, { box, flow });
                nodes.push(box);
                pos = m.index + m[0].length;
              }
              nodes.push(...plainNodes(part.text.slice(pos), msg, id));
            }
          });
          textEl.replaceChildren(...nodes);
          textEl.__dlZoneTextKey = zoneTextKey;
          if (!sameZoneText) resetStaleChatu8Markers(textEl);
          seen.set(textEl, src);
          mes.__dlNotifiedSrc = '';
        }
      } else if (zoned && Prose) {
        const fbTheme = typeof Prose.fallbackBubbleTheme === 'function' ? Prose.fallbackBubbleTheme(statFor(id)) : 'shouzha';
        textEl.querySelectorAll('[data-dl-zone]').forEach((box) => Prose.look(box, Object.assign({}, now, { fbTheme })));
      }
      if (textEl.dataset.dlpTheme && Prose) Prose.look(textEl, null);
      if (zoned) ensureFirstDivGuard(textEl);
      syncReview(textEl, raw);
      syncBattleWidgets(mes, textEl, raw, id);
      if (!genNow || !isLast) ensureSlot(textEl, id);
      if (zoned && isLast && genNow) pinStreamHeight(textEl);
      else if (streamFloor.textEl === textEl && (!zoned || !isStreamActive())) releaseStreamFloor(true);
      notifyFrontend(mes, textEl, id, src);
      return;
    } else if (textEl.dataset.dlpTheme && Prose) Prose.look(textEl, null);
    if (streamFloor.textEl === textEl && !isStreamActive()) releaseStreamFloor(true);
    syncReview(textEl, raw);
    syncBattleWidgets(mes, textEl, raw, id);
    ensureSlot(textEl, id);
  }
  function rescan() { keepsCache = undefined; showReview = readReview(); const look = currentLook(); for (const mes of D.querySelectorAll('#chat .mes')) process(mes, look); }

  // ───────── 气运死劫的结局锁 ─────────
  const luckEnding = (st) => {
    const q = st && st.主角 && st.主角.气运;
    return q && q.结局 && typeof q.结局 === 'object' && q.结局.已终结 === true ? q.结局 : null;
  };
  function latestStat() {
    for (let i = chat().length - 1; i >= 0; i -= 1) { const st = statAt(i); if (st) return st; }
    return null;
  }
  const luckLock = createEndingLock(W, '气运', NAME);
  function relock() { try { luckLock.set(luckEnding(latestStat())); } catch (e) { console.warn(`[${NAME}] 结局锁没更新`, e); } }

  // ───────── 发给 AI 前裁剪 ─────────
  function keepCount() {
    try {
      const v = getVariables({ type: 'script' })[KEEP_KEY];
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_KEEP;
    } catch (_) { return DEFAULT_KEEP; }
  }
  const textOf = (m) => (typeof m.content === 'string' ? m.content : Array.isArray(m.content) ? m.content.filter((p) => p && p.type === 'text').map((p) => p.text).join('\n') : '');
  function mapText(m, fn) {
    if (typeof m.content === 'string') m.content = fn(m.content);
    else if (Array.isArray(m.content)) m.content.forEach((p) => { if (p && p.type === 'text' && typeof p.text === 'string') p.text = fn(p.text); });
  }
  // 聊天记录里“最近 N 层以外”的更新块原文（按原文精确删除，避免碰到格式说明里的示例块）
  function oldBlocks(n) {
    const floors = [], unclosed = [];
    const c = chat();
    for (let i = c.length - 1; i >= 0; i -= 1) {
      const m = c[i];
      if (!m || m.is_user || m.is_system) continue;
      const text = String(m.mes || '');
      const found = text.match(BLOCKS);
      if (found) floors.push(found);
      const cut = text.match(UNCLOSED);
      if (cut) unclosed.push(cut[0]);
    }
    return floors.slice(n).flat().concat(unclosed);
  }
  const dropExact = (text, blocks, blockSet) => {
    if (!blocks || !blocks.length || typeof text !== 'string' || !text.includes(OPEN)) return text;
    const set = blockSet || new Set(blocks);
    let out = text.replace(BLOCKS, (m) => (set.has(m) ? '' : m));
    if (out.includes(OPEN)) out = out.replace(UNCLOSED, (m) => (set.has(m) ? '' : m));
    return out;
  };
  function trimChat(list, n) {
    let removed = 0;
    const withBlock = [];
    // 只数有完整更新块的回复；写到一半的块不占“保留层数”
    list.forEach((m, i) => { if (m && m.role === 'assistant' && HAS_BLOCK.test(textOf(m))) withBlock.push(i); });
    const keep = new Set(withBlock.slice(Math.max(0, withBlock.length - n)));
    for (const i of withBlock) {
      if (keep.has(i)) continue;
      mapText(list[i], (t) => t.replace(BLOCKS, () => { removed += 1; return ''; }));
    }
    list.forEach((m) => { if (m && m.role === 'assistant') mapText(m, (t) => t.replace(UNCLOSED, () => { removed += 1; return ''; })); });
    const old = oldBlocks(n);
    const oldSet = old.length ? new Set(old) : null;
    for (const m of list) {
      if (!m) continue;
      mapText(m, (t) => {
        let out = oldSet ? dropExact(t, old, oldSet) : t;
        if (out !== t) removed += 1;
        if (m.role === 'assistant') out = out.replace(PLACEHOLDER, '');
        return out;
      });
    }
    return removed;
  }
  function trimText(prompt, n) {
    const old = oldBlocks(n);
    const oldSet = old.length ? new Set(old) : null;
    let removed = 0;
    let out = prompt;
    if (oldSet && typeof prompt === 'string' && prompt.includes(OPEN)) {
      out = out.replace(BLOCKS, (m) => (oldSet.has(m) ? (removed += 1, '') : m));
      if (out.includes(OPEN)) out = out.replace(UNCLOSED, (m) => (oldSet.has(m) ? (removed += 1, '') : m));
    }
    out = out.replace(PLACEHOLDER, '');
    return { out, removed };
  }

  // ───────── “排除渲染”设置框 ─────────
  let exDialog = null;
  function closeExclusion() { if (exDialog) { try { if (exDialog.open) exDialog.close(); } catch (_) { /* 已关 */ } exDialog.remove(); exDialog = null; } }
  function openExclusion(onSaved) {
    if (exDialog && exDialog.isConnected) { const first = exDialog.querySelector('input'); if (first) first.focus(); return; }
    const saved = readExclusion();
    const input = (id, value, hint) => el('input', { id, type: 'text', value, maxlength: '200', autocomplete: 'off', spellcheck: 'false', placeholder: hint });
    const start = input('dl-ex-start', saved.start, '<thinking>'), end = input('dl-ex-end', saved.end, '</thinking>');
    const status = el('p', { role: 'status', 'aria-live': 'polite' });
    const button = (text, type) => el('button', { type: type || 'button', text });
    const save = button('保存并应用', 'submit'), clear = button('清空停用'), cancel = button('取消');
    const form = el('form', null,
      el('h2', { id: 'dl-ex-title', text: '排除渲染' }),
      el('p', { text: '填两个标签，隐藏它们包着的内容和标签本身。只填结束标签时，隐藏这一层从开头到结束标签的全部文字。' }),
      el('label', { for: 'dl-ex-start', text: '起始标签（可留空）' }), start,
      el('label', { for: 'dl-ex-end', text: '结束标签' }), end,
      el('p', { text: '只影响楼层显示，不改聊天记录，也不改发给 AI 的内容。保存后对已有和以后的楼层都生效。' }),
      status, el('footer', null, clear, cancel, save));
    const dialog = el('dialog', { id: 'dl-ex', 'aria-labelledby': 'dl-ex-title' }, form);
    let busy = false;
    async function apply(disable) {
      if (busy) return;
      const next = disable ? { start: '', end: '' } : { start: start.value.trim(), end: end.value.trim() };
      if (next.start && !next.end) { status.textContent = '请填写结束标签；只按结束标签排除时，把起始标签留空。'; end.focus(); return; }
      if (next.start && next.start === next.end) { status.textContent = '起始和结束标签要不一样。'; end.focus(); return; }
      busy = true;
      status.textContent = '正在保存…';
      try {
        if (typeof insertOrAssignVariables !== 'function') throw new Error('找不到脚本变量的保存接口，请确认酒馆助手已启用');
        await insertOrAssignVariables({ [EX_START]: next.start, [EX_END]: next.end }, { type: 'script' });
        closeExclusion();
        onSaved();
      } catch (e) { status.textContent = '保存失败：' + ((e && e.message) || '请重试'); } finally { busy = false; }
    }
    form.addEventListener('submit', (e) => { e.preventDefault(); apply(false); });
    clear.addEventListener('click', () => apply(true));
    cancel.addEventListener('click', closeExclusion);
    dialog.addEventListener('close', closeExclusion);
    exDialog = dialog;
    D.body.append(dialog);
    try { dialog.showModal(); } catch (_) { dialog.setAttribute('open', ''); }
    start.focus();
  }
  // 开着的正则也在处理同样的东西时提醒一次：两边一起做会重复或互相打架
  function warnRegexes() {
    const list = activeDisplayRegexes();
    const hit = list.filter((r) => {
      const find = String(r.find_regex || '');
      if (!W[FMT_HOOK] && /UpdateVariable/iu.test(find)) return true;
      return /StatusPlaceHolder|<\\?\/?(?:story|scene|skill)\b/iu.test(find) || (/\\\{|\{\(/u.test(find) && /[「“]/u.test(find));
    }).map((r) => `「${r.script_name || '未命名'}」`);
    if (!hit.length) return;
    const text = `这些开着的正则也在处理变量更新块、幕签、转场、技能签或对白：${hit.join('、')}。这些现在由“${NAME}”脚本显示，两边一起做会重复或互相打架，建议关掉它们。`;
    console.warn(`[${NAME}]`, text);
    try { if (W.toastr && W.toastr.warning) W.toastr.warning(text, NAME, { timeOut: 15000 }); } catch (_) { /* 没有 toastr */ }
  }

  // ───────── 生命周期 ─────────
  function start() {
    try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* 旧实例已失效 */ }
    const style = D.createElement('style');
    style.id = 'dl-floor-style';
    style.textContent = CSS;
    const old = D.getElementById(style.id);
    if (old) old.remove();
    D.head.append(style);
    const proseStyle = D.createElement('style');
    proseStyle.id = 'dlp-style';
    proseStyle.textContent = PROSE_CSS;
    const oldProse = D.getElementById(proseStyle.id);
    if (oldProse) oldProse.remove();
    D.head.append(proseStyle);
    loadProse();
    exclusion = readExclusion();

    const stops = [];
    const on = (name, fn) => { if (!name) return; try { const r = eventOn(name, fn); if (r && typeof r.stop === 'function') stops.push(() => r.stop()); } catch (e) { console.warn(`[${NAME}] 监听 ${name} 失败`, e); } };
    let timer = 0;
    const later = () => { if (selfEmitDepth > 0) return; statCache.clear(); keepsCache = undefined; if (!timer) timer = W.setTimeout(() => { timer = 0; rescan(); relock(); }, 40); };
    // 头像、设置、主题变了：已画过的楼层都重画一遍
    const restyle = () => { version += 1; chosenCache = null; later(); };
    const E = typeof tavern_events === 'object' && tavern_events ? tavern_events : {};
    ['CHARACTER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED', 'MESSAGE_SWIPED', 'MESSAGE_DELETED', 'MORE_MESSAGES_LOADED', 'CHAT_CHANGED', 'GENERATION_ENDED'].forEach((k) => on(E[k], later));
    let activeMainGen = null;
    on(E.GENERATION_STARTED, (_type, _opt, dryRun) => {
      if (dryRun) return;
      generating = true;
      streamGuardUntil = W.performance.now() + 600;
      if (_type !== 'quiet') {
        activeMainGen = { at: Date.now(), injected: false, promptText: '' };
      }
    });
    const ended = () => {
      if (generating) { generating = false; generatedAt = W.performance.now(); }
      streamGuardUntil = W.performance.now() + 300;
      releaseStreamFloor(false);
      activeMainGen = null;
      later();
    };
    on(E.GENERATION_ENDED, ended);
    on(E.GENERATION_STOPPED, ended);
    on(E.CHAT_CHANGED, () => {
      generating = false; generatedAt = -1e9; streamGuardUntil = 0; activeMainGen = null; played.clear();
      releaseStreamFloor(true);
      resetScrollTrack();
    });
    // 变量更新完：技能卡要用到新写进去的魂环，最后几层重画
    (async () => {
      try {
        await waitGlobalInitialized('Mvu');
        const bump = () => { statVersion += 1; later(); };
        on(Mvu.events.VARIABLE_INITIALIZED, bump);
        on(Mvu.events.VARIABLE_UPDATE_ENDED, () => { bump(); W.setTimeout(bump, 900); });
      } catch (_) { /* 没有 MVU 时技能卡只用正文补写的资料 */ }
    })();
    const syncProseLook = () => {
      if (!Prose) return;
      const now = currentLook();
      D.documentElement.dataset.dlpRoot = now.theme;
      D.documentElement.dataset.dlpHost = now.hostSurface;
      if (now.nativeBg) D.documentElement.dataset.dlpBg = 'native';
      else delete D.documentElement.dataset.dlpBg;
      D.querySelectorAll('#chat [data-dlp-theme]').forEach((s) => Prose.look(s, now));
    };
    syncProseLook();
    W.addEventListener('dl-avatars-ready', restyle);
    W.addEventListener('dl-settings-changed', restyle);
    W.addEventListener('dl-ext-changed', restyle); // 叙事核心登记、撤下块标签时重画
    W.addEventListener('dl-ext-registry-changed', restyle);
    W.addEventListener('dl-luck-changed', restyle);
    W.addEventListener('dl-prose-prefs-changed', syncProseLook);
    W.addEventListener('dlp-prefs-changed', syncProseLook);
    const onStorage = (e) => {
      if (!e || e.key === STORE_KEY) restyle();
      else if (e.key === PROSE_KEY) syncProseLook();
    };
    W.addEventListener('storage', onStorage);
    try { if (typeof getButtonEvent === 'function') on(getButtonEvent('排除渲染'), () => openExclusion(() => { exclusion = readExclusion(); restyle(); })); } catch (e) { console.warn(`[${NAME}] “排除渲染”按钮没接上`, e); }
    function ensureGenVerdict() {
      if (!activeMainGen || Date.now() - activeMainGen.at > 45000) return '';
      if (activeMainGen.promptText) return activeMainGen.promptText;
      const st = latestStat();
      const uText = latestUserMessage();
      const v = prepareBattleVerdict(st, uText);
      if (!v) return '';
      W.__DL_BATTLE_VERDICT__ = { at: Date.now(), verdict: v };
      const out = formatVerdictPrompt(v);
      activeMainGen.promptText = out;
      return out;
    }
    on(E.CHAT_COMPLETION_PROMPT_READY, (data) => {
      if (!data || !Array.isArray(data.chat)) return;
      const removed = trimChat(data.chat, keepCount());
      if (removed && !data.dryRun) console.info(`[${NAME}] 发给 AI 前删去 ${removed} 处旧的变量更新块，保留最近 ${keepCount()} 层`);
      if (!data.dryRun) {
        const vp = ensureGenVerdict();
        if (vp && !activeMainGen.injected) {
          activeMainGen.injected = true;
          const insertAt = Math.max(0, data.chat.length - 1);
          data.chat.splice(insertAt, 0, { role: 'system', content: vp });
          console.info(`[${NAME}] 已注入本轮 2d10 对抗骰参考`);
        }
      }
    });
    on(E.GENERATE_AFTER_COMBINE_PROMPTS, (data) => {
      if (!data || typeof data.prompt !== 'string') return;
      const r = trimText(data.prompt, keepCount());
      data.prompt = r.out;
      if (r.removed && !data.dryRun) console.info(`[${NAME}] 发给 AI 前删去 ${r.removed} 处旧的变量更新块`);
      if (!data.dryRun && activeMainGen && !activeMainGen.injected) {
        const vp = ensureGenVerdict();
        if (vp) {
          activeMainGen.injected = true;
          data.prompt = data.prompt + '\n' + vp + '\n';
        }
      }
    });

    // 历史楼层离屏暂停无限 CSS 动效（保留最新 2 楼与视口内楼层流畅播放，大幅降低长对话 GPU 负担）
    let io = null;
    const observedMes = new WeakSet();
    function watchOffscreen(mes) {
      if (!io || !mes || observedMes.has(mes)) return;
      observedMes.add(mes);
      io.observe(mes);
    }
    if (W.IntersectionObserver) {
      io = new W.IntersectionObserver((entries) => {
        const lastIdx = chat().length - 1;
        for (const ent of entries) {
          const mes = ent.target;
          const id = Number(mes.getAttribute('mesid'));
          const recent = Number.isInteger(id) && lastIdx >= 0 && id >= lastIdx - 1;
          if (ent.isIntersecting || recent) mes.removeAttribute('data-dl-offscreen');
          else mes.setAttribute('data-dl-offscreen', '1');
        }
      }, { rootMargin: '200px 0px' });
    }
    const baseRescan = rescan;
    rescan = () => {
      baseRescan();
      if (io) D.querySelectorAll('#chat .mes').forEach(watchOffscreen);
    };

    // 流式生成时酒馆每次重写 .mes_text（原生 innerHTML / TT 酒馆 block-content.js morphdom），beforeRegex 会把 <content> 与 <UpdateVariable> 换成 0px 空占位；
    // 1) 在当前 MutationObserver 微任务内立即恢复缓存并增量补丁正文；
    // 2) 对无用户滚动意图却被 TT 酒馆虚拟列表 / morphdom 意外拉回顶部的 scrollTop 做非侵入式保护（绝不干扰用户手动滚回顶部）。
    const queue = new Set();
    let mo = null;
    const root = D.getElementById('chat');
    let lastUserInputAt = -1e9;
    let scrollGuardRaf = 0;
    const scrollTrack = { top: 0, atBottom: true, valid: false };
    function resetScrollTrack() {
      scrollTrack.top = 0; scrollTrack.atBottom = true; scrollTrack.valid = false;
      if (scrollGuardRaf && W.cancelAnimationFrame) { W.cancelAnimationFrame(scrollGuardRaf); scrollGuardRaf = 0; }
    }
    const onUserInput = () => {
      lastUserInputAt = W.performance.now();
      if (scrollGuardRaf && W.cancelAnimationFrame) { W.cancelAnimationFrame(scrollGuardRaf); scrollGuardRaf = 0; }
    };
    const USER_EVENTS = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'];
    USER_EVENTS.forEach((ev) => D.addEventListener(ev, onUserInput, { capture: true, passive: true }));
    const onChatScroll = () => {
      if (!root) return;
      const nowT = W.performance.now();
      const top = root.scrollTop;
      const maxTop = Math.max(0, root.scrollHeight - root.clientHeight);
      const userRecent = nowT - lastUserInputAt < 400;
      if (!userRecent && isStreamActive() && scrollTrack.valid && scrollTrack.top > 80 && top < scrollTrack.top - 60 && maxTop > 80) {
        const target = scrollTrack.atBottom ? maxTop : Math.min(scrollTrack.top, maxTop);
        if (target > top + 40) {
          root.scrollTop = target;
          return;
        }
      }
      scrollTrack.top = top;
      scrollTrack.atBottom = maxTop - top < 28;
      scrollTrack.valid = true;
    };
    if (root) {
      root.addEventListener('scroll', onChatScroll, { passive: true });
      const initMax = Math.max(0, root.scrollHeight - root.clientHeight);
      scrollTrack.top = root.scrollTop;
      scrollTrack.atBottom = initMax - root.scrollTop < 28;
      scrollTrack.valid = true;
    }
    if (root && W.MutationObserver) {
      mo = new W.MutationObserver((records) => {
        for (const r of records) {
          const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
          const thStream = t && t.closest ? t.closest('.TH-streaming') : null;
          if (thStream) {
            if (thStream.querySelector('[data-dl-content]:not([data-dlp-theme])')) {
              const m = thStream.closest('.mes');
              if (m) queue.add(m);
            }
            continue;
          }
          if (t && t.closest && t.closest(EXT_WIDGET_SEL)) continue;
          const changed = [...(r.addedNodes || []), ...(r.removedNodes || [])];
          if (r.type === 'childList' && changed.length && changed.every((n) => n.nodeType === 1 && n.matches && n.matches(EXT_WIDGET_SEL))) {
            for (const n of r.addedNodes || []) {
              if (n.nodeType === 1 && n.matches && n.matches('.TH-streaming') && n.querySelector('[data-dl-content]:not([data-dlp-theme])')) {
                const m = n.closest('.mes');
                if (m) queue.add(m);
              }
            }
            continue;
          }
          const mes = t && t.closest ? t.closest('.mes') : null;
          if (mes) queue.add(mes);
          for (const n of r.addedNodes || []) if (n.nodeType === 1) { if (n.matches && n.matches('.mes')) queue.add(n); else if (n.querySelectorAll) n.querySelectorAll('.mes').forEach((m) => queue.add(m)); }
        }
        const batch = [...queue];
        queue.clear();
        if (!batch.length || dead) return;
        const nowT = W.performance.now();
        const streamGuard = isStreamActive() && (nowT - lastUserInputAt >= 400);
        const beforeTop = root.scrollTop;
        const beforeMax = Math.max(0, root.scrollHeight - root.clientHeight);
        const jumpedBefore = streamGuard && scrollTrack.valid && scrollTrack.top > 80 && beforeTop < scrollTrack.top - 60;
        const anchorTop = jumpedBefore ? scrollTrack.top : beforeTop;
        const anchorBottom = jumpedBefore ? scrollTrack.atBottom : (beforeMax - beforeTop < 28);
        const look = currentLook();
        batch.forEach((mes) => { if (mes.isConnected) { process(mes, look); watchOffscreen(mes); } });
        if (streamGuard && anchorTop > 40) {
          const restore = () => {
            if (dead || !root.isConnected || W.performance.now() - lastUserInputAt < 400) return;
            const curMax = Math.max(0, root.scrollHeight - root.clientHeight);
            if (curMax <= 40) return;
            const curTop = root.scrollTop;
            if (anchorBottom) {
              if (curTop < Math.max(0, anchorTop - 40)) root.scrollTop = Math.max(anchorTop, curMax);
            } else if (curTop < anchorTop - 40) {
              root.scrollTop = Math.min(anchorTop, curMax);
            }
          };
          restore();
          if (W.requestAnimationFrame) {
            if (scrollGuardRaf && W.cancelAnimationFrame) W.cancelAnimationFrame(scrollGuardRaf);
            scrollGuardRaf = W.requestAnimationFrame(() => { scrollGuardRaf = 0; restore(); });
          }
        }
      });
      mo.observe(root, { childList: true, subtree: true, characterData: true });
    }

    let dead = false;
    const api = {
      rescan,
      _beforeRegex: beforeRegex,
      destroy() {
        if (dead) return;
        dead = true;
        stops.splice(0).forEach((f) => { try { f(); } catch (_) { /* 已停 */ } });
        if (mo) mo.disconnect();
        if (io) io.disconnect();
        if (timer) W.clearTimeout(timer);
        releaseStreamFloor(true);
        resetScrollTrack();
        USER_EVENTS.forEach((ev) => D.removeEventListener(ev, onUserInput, { capture: true }));
        if (root) root.removeEventListener('scroll', onChatScroll);
        pendingNotify.forEach((tid) => W.clearTimeout(tid));
        pendingNotify.clear();
        luckLock.detach();
        W.removeEventListener('dl-avatars-ready', restyle);
        W.removeEventListener('dl-settings-changed', restyle);
        W.removeEventListener('dl-ext-changed', restyle);
        W.removeEventListener('dl-ext-registry-changed', restyle);
        W.removeEventListener('dl-luck-changed', restyle);
        W.removeEventListener('dl-prose-prefs-changed', syncProseLook);
        W.removeEventListener('dlp-prefs-changed', syncProseLook);
        W.removeEventListener('storage', onStorage);
        closeExclusion();
        style.remove();
        proseStyle.remove();
        D.querySelectorAll('#chat .dl-first-guard').forEach((g) => g.remove());
        D.querySelectorAll('#chat [data-dlp-theme]').forEach((t) => {
          if (Prose && typeof Prose.look === 'function') Prose.look(t, null);
          else { delete t.dataset.dlpTheme; delete t.dataset.dlpMotion; delete t.dataset.dlpSurface; delete t.dataset.dlpHost; delete t.dataset.dlpFont; delete t.dataset.dlpBg; delete t.dataset.dlpOpen; delete t.dataset.dlpQuote; delete t.dataset.dlpHero; delete t.dataset.dlpSay; delete t.dataset.dlpFb; t.style.removeProperty('--dlp-fs'); t.style.removeProperty('--dlp-av'); }
        });
        delete D.documentElement.dataset.dlpRoot;
        delete D.documentElement.dataset.dlpHost;
        delete D.documentElement.dataset.dlpBg;
        try { if (Prose && typeof Prose.detach === 'function') Prose.detach(); } catch (_) { /* ignore */ }
        try { if (Prose && W.DLProse === Prose) delete W.DLProse; } catch (_) { /* 主页面已关 */ }
        if (W[GLOBAL] === api) delete W[GLOBAL];
      },
      // 测试用
      pure: { splitBlocks, parseBlock, trimChat, trimText, acts: ACTS, playAt, prepareBattleVerdict },
    };
    W[GLOBAL] = api;
    ensureFormatHook();
    rescan();
    warnRegexes();
    // 结局锁的接线单独兜住：出错不能连累正文显示
    try { luckLock.attach(on, () => !!luckEnding(latestStat())); relock(); } catch (e) { console.warn(`[${NAME}] 结局锁没接上，气运结局后不会拦发送`, e); }
    window.addEventListener('pagehide', () => api.destroy(), { once: true });
  }

  try { start(); } catch (e) { console.error(`[${NAME}] 启动失败`, e); }
})();

// 斗罗远程正文结束
