// 斗罗远程正文 floor.js 3.0.0
// 斗罗楼层：由 源码/build.py 生成，勿手改。正文外观取自 样稿/正文样稿.html，接线见 源码/楼层/。
const PROSE_CSS = "/* ═══════════════ 斗罗正文：幕签、转场、对白、名字、技能卡。全部挂在带 data-dlp-theme 的正文容器下，类名和 keyframes 都带 dlp- 前缀 ═══════════════ */\n[data-dlp-theme]{\n  container-type:inline-size;container-name:dlp;\n  --dlp-serif:\"Noto Serif SC\",\"Source Han Serif SC\",\"Songti SC\",\"STSong\",\"SimSun\",serif;\n  --dlp-sans:\"Noto Sans SC\",\"Source Han Sans SC\",\"PingFang SC\",\"Microsoft YaHei\",sans-serif;\n  --dlp-mono:\"JetBrains Mono\",\"Cascadia Mono\",\"Consolas\",monospace;\n  --dlp-on:#D9DDE1;--dlp-on2:#9AA5AE;--dlp-on-line:rgba(255,255,255,.24);\n}\n[data-dlp-theme][data-dlp-surface=\"light\"]{--dlp-on:#24262A;--dlp-on2:#5F656D;--dlp-on-line:rgba(0,0,0,.3)}\n[data-dlp-theme=\"shouzha\"]{\n  --dlp-bg:#F2EDE1;--dlp-bg2:#EBE4D3;--dlp-ink:#1E1C19;--dlp-ink2:#4C473D;--dlp-ink3:#6B6558;\n  --dlp-line:#B8AD95;--dlp-line2:#2B2924;--dlp-acc:#1F4E79;--dlp-acc-ink:#F4EFE3;--dlp-gold:#B88A1E;\n  --dlp-title:var(--dlp-serif);--dlp-num:inherit;--dlp-ring-edge:rgba(30,28,25,.5);\n}\n[data-dlp-theme=\"zhongduan\"]{\n  --dlp-bg:#14181B;--dlp-bg2:#1A2025;--dlp-ink:#D5DDE2;--dlp-ink2:#9BA9B3;--dlp-ink3:#7C8A94;\n  --dlp-line:#2F3C46;--dlp-line2:#4B5C68;--dlp-acc:#55C7DC;--dlp-acc-ink:#0C1114;--dlp-gold:#E8C25A;\n  --dlp-title:var(--dlp-sans);--dlp-num:var(--dlp-mono);--dlp-ring-edge:#8FA3B0;\n  --dlp-cut:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px));\n}\n[data-dlp-theme=\"senlin\"]{\n  --dlp-bg:#0F1A15;--dlp-bg2:#15231C;--dlp-ink:#E6E0CF;--dlp-ink2:#AAB09A;--dlp-ink3:#8A957F;\n  --dlp-line:#2B3D31;--dlp-line2:#4E6A4B;--dlp-acc:#6FE3C4;--dlp-acc-ink:#0A130F;--dlp-gold:#E8C25A;\n  --dlp-title:var(--dlp-serif);--dlp-num:inherit;--dlp-ring-edge:#9DB3A0;\n}\n[data-dlp-theme] .dlp{box-sizing:border-box;position:relative;margin:.85em 0;font-family:var(--dlp-sans);font-style:normal;text-align:left;letter-spacing:0;line-height:1.6;font-variant-numeric:tabular-nums}\n[data-dlp-theme] .dlp *,[data-dlp-theme] .dlp *::before,[data-dlp-theme] .dlp *::after{box-sizing:border-box}\n[data-dlp-theme] .dlp p{margin:0}\n[data-dlp-theme] .dlp strong,[data-dlp-theme] .dlp small,[data-dlp-theme] .dlp b,[data-dlp-theme] .dlp i{font-style:normal;text-decoration:none}\n[data-dlp-theme] .dlp:first-child{margin-top:0}\n.dlp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n\n/* ── 名字：8 个色号加主角色。d 用在深底，l 用在浅底。只有标记的字（两字三字的第 1 字，四字五字的第 1、3 字）上色，其余字跟周围文字一个颜色 ── */\n[data-dlp-tone=\"0\"]{--d:#7CC7D9;--l:#1D6A80}\n[data-dlp-tone=\"1\"]{--d:#BFCB6A;--l:#5E6A12}\n[data-dlp-tone=\"2\"]{--d:#E28A9A;--l:#A23A52}\n[data-dlp-tone=\"3\"]{--d:#7FCB96;--l:#2A6E45}\n[data-dlp-tone=\"4\"]{--d:#B39BE6;--l:#5C3F9E}\n[data-dlp-tone=\"5\"]{--d:#E5A070;--l:#9A4E1C}\n[data-dlp-tone=\"6\"]{--d:#86A9EA;--l:#2C4F9E}\n[data-dlp-tone=\"7\"]{--d:#A9B8B0;--l:#4C5F56}\n[data-dlp-tone=\"hero\"]{--d:#F0CE6A;--l:#7A4B00}\n/* 正文里的名字：不放大、不加粗，只给标记的字上色 */\n.dlp-name{color:inherit;font-style:normal;white-space:nowrap}\n.dlp-name b{font-weight:600;color:var(--d)}\n[data-dlp-surface=\"light\"] .dlp-name b{color:var(--l)}\n/* 气泡和卡片里的名字：跟主题的底色走 */\n[data-dlp-theme=\"shouzha\"] .dlp .dlp-name b{color:var(--l)}\n[data-dlp-theme=\"zhongduan\"] .dlp .dlp-name b,[data-dlp-theme=\"senlin\"] .dlp .dlp-name b{color:var(--d)}\n/* 头像旁的名字：整体放大，标记的字再大一号；它落在酒馆底色上，颜色跟底色深浅走 */\n[data-dlp-theme] .dlp-say > .dlp-col > .dlp-name{font:500 1.12em/1.3 var(--dlp-title);letter-spacing:.04em;color:var(--dlp-on)}\n[data-dlp-theme] .dlp-say > .dlp-col > .dlp-name b{font-size:1.32em;font-weight:700;color:var(--d)}\n[data-dlp-theme][data-dlp-surface=\"light\"] .dlp-say > .dlp-col > .dlp-name b{color:var(--l)}\n\n/* ── 幕签 ── */\n.dlp-story{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.2em .9em;padding:.65em .95em;background:var(--dlp-bg);color:var(--dlp-ink)}\n.dlp-st-mark{display:grid;place-items:center;color:var(--dlp-acc)}\n.dlp-st-mark .dlp-st-m{display:none}\n.dlp-st-mark svg.dlp-st-m{width:2.4em;height:2.4em}\n[data-dlp-theme=\"shouzha\"] .dlp-st-mark .dlp-st-m--seal,[data-dlp-theme=\"zhongduan\"] .dlp-st-mark .dlp-st-m--code,[data-dlp-theme=\"senlin\"] .dlp-st-mark .dlp-st-m--tree{display:block}\n.dlp-st-top{display:flex;flex-wrap:wrap;gap:0 .85em;font-size:.8em;color:var(--dlp-ink2)}\n.dlp-st-date{font-family:var(--dlp-num)}\n.dlp-st-title{display:block;font:700 1.22em/1.4 var(--dlp-title);letter-spacing:.09em;color:var(--dlp-ink);overflow-wrap:anywhere}\n.dlp-st-no{text-align:right;white-space:nowrap}\n.dlp-st-no b{display:block;font:600 .98em/1.4 var(--dlp-title);color:var(--dlp-ink)}\n.dlp-st-no small{display:block;font-size:.74em;color:var(--dlp-ink3);font-family:var(--dlp-num)}\n[data-dlp-theme=\"shouzha\"] .dlp-story{border-top:3px double var(--dlp-line2);border-bottom:3px double var(--dlp-line2)}\n[data-dlp-theme=\"shouzha\"] .dlp-st-mark{width:2.1em;height:2.1em;background:var(--dlp-acc);color:var(--dlp-acc-ink);font:700 1.15em/1 var(--dlp-serif);box-shadow:inset 0 0 0 2px var(--dlp-acc),inset 0 0 0 3px rgba(244,239,227,.7)}\n[data-dlp-theme=\"zhongduan\"] .dlp-story{background:var(--dlp-line2);clip-path:var(--dlp-cut);padding-left:1.1em}\n[data-dlp-theme=\"zhongduan\"] .dlp-story::before{content:\"\";position:absolute;inset:1px;z-index:0;clip-path:var(--dlp-cut);background:var(--dlp-bg) linear-gradient(rgba(85,199,220,.05) 1px,transparent 1px) 0 0/100% 4px}\n[data-dlp-theme=\"zhongduan\"] .dlp-story::after{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--dlp-acc)}\n[data-dlp-theme=\"zhongduan\"] .dlp-story > *{position:relative;z-index:1}\n[data-dlp-theme=\"zhongduan\"] .dlp-st-mark{font:600 .8em/1 var(--dlp-mono);letter-spacing:.08em;padding:.45em .5em;border:1px solid var(--dlp-acc)}\n[data-dlp-theme=\"zhongduan\"] .dlp-st-title{letter-spacing:.05em}\n[data-dlp-theme=\"senlin\"] .dlp-story{border:1px solid var(--dlp-line);border-radius:2px;box-shadow:0 0 22px -10px var(--dlp-acc);background:var(--dlp-bg) radial-gradient(circle at 1.9em 50%,rgba(111,227,196,.12),transparent 4.5em)}\n.dlp-story[data-known=\"false\"] .dlp-st-no small{display:none}\n\n/* ── 块标签的素框：登记它的叙事核心脚本没在工作时，块里的正文照常显示在这里 ── */\n.dlp-block{margin:1em 0;padding:.2em 0 .2em 1em;border-left:2px solid var(--dlp-on-line)}\n\n/* ── 转场：落在酒馆底色上，文字颜色跟着底色深浅走 ── */\n.dlp-scene{display:flex;align-items:center;gap:.85em;margin:1.15em 0;color:var(--dlp-on)}\n.dlp-sc-rule{flex:1 1 0;height:1px;background:var(--dlp-on-line)}\n.dlp-sc-tag{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:0 .7em;max-width:76%;text-align:center}\n.dlp-sc-tag b{font:600 .95em/1.5 var(--dlp-title)}\n.dlp-sc-tag small{font-size:.8em;color:var(--dlp-on2);font-family:var(--dlp-num)}\n[data-dlp-theme=\"shouzha\"] .dlp-sc-rule{height:3px;background:var(--dlp-on);opacity:.55;clip-path:polygon(0 45%,6% 10%,24% 30%,52% 0,81% 34%,100% 18%,97% 80%,70% 100%,38% 72%,9% 100%)}\n[data-dlp-theme=\"shouzha\"] .dlp-sc-tag b::before{content:\"〔\"}\n[data-dlp-theme=\"shouzha\"] .dlp-sc-tag b::after{content:\"〕\"}\n[data-dlp-theme=\"zhongduan\"] .dlp-sc-rule:first-child{background:linear-gradient(90deg,transparent,var(--dlp-acc))}\n[data-dlp-theme=\"zhongduan\"] .dlp-sc-rule:last-child{background:linear-gradient(90deg,var(--dlp-acc),transparent)}\n[data-dlp-theme=\"zhongduan\"] .dlp-sc-tag b::before{content:\"// \";font-family:var(--dlp-mono);opacity:.6}\n[data-dlp-theme=\"senlin\"] .dlp-sc-rule{position:relative}\n[data-dlp-theme=\"senlin\"] .dlp-sc-rule:first-child{background:linear-gradient(90deg,transparent,var(--dlp-on-line))}\n[data-dlp-theme=\"senlin\"] .dlp-sc-rule:last-child{background:linear-gradient(90deg,var(--dlp-on-line),transparent)}\n[data-dlp-theme=\"senlin\"] .dlp-sc-rule::after{content:\"\";position:absolute;top:-2px;width:5px;height:5px;border-radius:50%;background:var(--dlp-acc);box-shadow:0 0 8px 1px var(--dlp-acc)}\n[data-dlp-theme=\"senlin\"] .dlp-sc-rule:first-child::after{right:0}\n[data-dlp-theme=\"senlin\"] .dlp-sc-rule:last-child::after{left:0}\n\n/* ── 对白：圆头像（外圈是这个人最高魂环的颜色）、名字、气泡；主角在右边镜像排 ── */\n.dlp-say{display:flex;align-items:flex-start;gap:.75em;--dlp-face:64px;--dlp-tone:var(--d)}\n[data-dlp-theme=\"shouzha\"] .dlp-say{--dlp-tone:var(--l)}\n.dlp-say[data-side=\"me\"]{flex-direction:row-reverse}\n[data-dlp-theme] .dlp-say[data-cont]{margin-top:-.45em}\n.dlp-face,.dlp-gap{flex:none;width:var(--dlp-face)}\n.dlp-face{position:relative;display:grid;place-items:center;height:var(--dlp-face);border-radius:50%;background:var(--dlp-bg2);border:3px solid var(--dlp-rim,var(--dlp-line2));box-shadow:0 0 0 1px var(--dlp-ring-edge);overflow:hidden}\n.dlp-face img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}\n.dlp-face b{font:700 calc(var(--dlp-face) * .42)/1 var(--dlp-title);color:var(--dlp-tone)}\n[data-dlp-theme=\"senlin\"] .dlp-face{box-shadow:0 0 0 1px var(--dlp-ring-edge),0 0 14px -3px var(--dlp-rim,transparent)}\n.dlp-col{display:flex;flex-direction:column;align-items:flex-start;gap:.34em;min-width:0;max-width:min(34em,calc(100% - var(--dlp-face) - .75em))}\n/* 心声（<inner_voice>，表情差分收编）：折起来的小卡，点开看独白 */\n[data-dlp-theme] .dlp-voice{--dlp-face:34px;margin:.5em 0;max-width:36em;background:var(--dlp-bg);color:var(--dlp-ink2);border:1px dashed var(--dlp-line)}\n[data-dlp-theme] .dlp-voice>summary{display:flex;align-items:center;gap:.6em;padding:.4em .75em;cursor:pointer;list-style:none;color:var(--dlp-ink)}\n[data-dlp-theme] .dlp-voice>summary::-webkit-details-marker{display:none}\n[data-dlp-theme] .dlp-voice .dlp-face{border-width:2px}\n[data-dlp-theme] .dlp-vo-dots{display:inline-flex;gap:3px;align-items:center}\n[data-dlp-theme] .dlp-vo-dots i{width:5px;height:5px;border-radius:50%;background:var(--dlp-acc);opacity:.5}\n[data-dlp-theme] .dlp-vo-t small{color:var(--dlp-ink3)}\n[data-dlp-theme] .dlp-vo-b{padding:.1em 1em .75em calc(34px + 1.35em);font-style:italic;line-height:1.8;overflow-wrap:anywhere}\n[data-dlp-theme] .dlp-vo-b p{margin:.25em 0}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-voice:not([open]) .dlp-vo-dots i{animation:dlp-vo 1.5s ease-in-out infinite}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-voice .dlp-vo-dots i:nth-child(2){animation-delay:.2s}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-voice .dlp-vo-dots i:nth-child(3){animation-delay:.4s}\n@keyframes dlp-vo{50%{opacity:1;transform:translateY(-2px)}}\n[data-dlp-theme=\"zhongduan\"] .dlp-voice{border-style:solid;border-color:var(--dlp-line2);clip-path:var(--dlp-cut)}\n.dlp-say[data-side=\"me\"] .dlp-col{align-items:flex-end}\n[data-dlp-theme] .dlp-bubble{position:relative;padding:.55em .9em;background:var(--dlp-bg);color:var(--dlp-ink);line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere}\n[data-dlp-theme=\"shouzha\"] .dlp-bubble{border:1px solid var(--dlp-line2);box-shadow:inset 0 0 0 3px var(--dlp-bg),inset 0 0 0 4px var(--dlp-line);padding:.65em 1em}\n[data-dlp-theme=\"shouzha\"] .dlp-bubble::before{content:\"\";position:absolute;top:-1px;left:-1px;width:9px;height:9px;background:var(--dlp-tone)}\n[data-dlp-theme=\"shouzha\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{left:auto;right:-1px}\n[data-dlp-theme=\"zhongduan\"] .dlp-bubble{background:var(--dlp-line2);clip-path:var(--dlp-cut);padding-left:1.1em}\n[data-dlp-theme=\"zhongduan\"] .dlp-bubble::before{content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-cut);background:var(--dlp-bg) linear-gradient(rgba(85,199,220,.045) 1px,transparent 1px) 0 0/100% 4px}\n[data-dlp-theme=\"zhongduan\"] .dlp-bubble{z-index:0}\n[data-dlp-theme=\"zhongduan\"] .dlp-bubble::after{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--dlp-tone)}\n[data-dlp-theme=\"zhongduan\"] .dlp-say[data-side=\"me\"] .dlp-bubble{padding-left:.9em;padding-right:1.1em}\n[data-dlp-theme=\"zhongduan\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{left:auto;right:0}\n[data-dlp-theme=\"senlin\"] .dlp-bubble{background:var(--dlp-bg2);border:1px solid var(--dlp-line);border-radius:2px;box-shadow:0 8px 20px -14px var(--dlp-tone)}\n[data-dlp-theme=\"senlin\"] .dlp-bubble::before{content:\"\";position:absolute;top:-3px;left:12px;width:5px;height:5px;border-radius:50%;background:var(--dlp-tone);box-shadow:0 0 8px 1px var(--dlp-tone)}\n[data-dlp-theme=\"senlin\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{left:auto;right:12px}\n.dlp-caret{display:inline-block;width:.45em;height:1em;margin-left:.15em;vertical-align:-.12em;background:currentColor;opacity:.6;animation:dlp-blink 1s steps(2,jump-none) infinite}\n\n/* ── 技能卡 ── */\n.dlp-skill{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:.2em 1em;padding:.75em 1em;background:var(--dlp-bg);color:var(--dlp-ink);overflow:hidden;--dlp-rc:var(--dlp-line2);--dlp-rcv:var(--dlp-rc)}\n.dlp-skill[data-dark]{--dlp-rcv:var(--dlp-ring-edge)}\n.dlp-sk-em{width:5.4em;height:5.4em}\n.dlp-sk-em svg{display:block;width:100%;height:100%;overflow:visible}\n.dlp-sk-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 .6em;font-size:.82em;color:var(--dlp-ink2)}\n.dlp-sk-top .dlp-name{font-weight:600;color:var(--dlp-ink)}\n.dlp-sk-kind{margin-left:auto;padding:0 .6em;font-weight:600;color:var(--dlp-ink);border:1px solid var(--dlp-line2);white-space:nowrap}\n.dlp-sk-name{display:block;font:700 1.32em/1.35 var(--dlp-title);letter-spacing:.07em;color:var(--dlp-ink);overflow-wrap:anywhere}\n.dlp-sk-meta{display:flex;flex-wrap:wrap;align-items:center;gap:0 .6em;font-size:.82em;color:var(--dlp-ink2)}\n.dlp-sk-dot{flex:none;width:.72em;height:.72em;border-radius:50%;background:var(--dlp-rc);box-shadow:0 0 0 1px var(--dlp-ring-edge)}\n.dlp-sk-meta b{font-weight:600;color:var(--dlp-ink)}\n.dlp-sk-loose{padding:0 .45em;font-size:.9em;color:var(--dlp-ink3);border:1px dashed var(--dlp-line2)}\n[data-dlp-theme] .dlp-sk-fx{margin-top:.3em;font-size:.9em;line-height:1.7;color:var(--dlp-ink2)}\n.dlp-sk-em text{font-family:var(--dlp-title);font-weight:700;fill:var(--dlp-ink);text-anchor:middle;dominant-baseline:central}\n.dlp-rg-c,.dlp-rg-e,.dlp-rg-g,.dlp-em-line{fill:none}\n.dlp-rg-e{stroke:var(--dlp-ring-edge);opacity:.55}\n.dlp-rg-g{stroke:var(--dlp-gold)}\n.dlp-rg{opacity:.42}\n.dlp-rg--on,.dlp-rg--all{opacity:1}\n.dlp-rg-halo{fill:none;stroke:var(--dlp-rcv);opacity:0}\n.dlp-em-fill{fill:var(--dlp-rcv);opacity:.14}\n.dlp-em-line{stroke:var(--dlp-rcv)}\n.dlp-em-ink{fill:var(--dlp-ink)}\n.dlp-rg,.dlp-rg-halo,.dlp-em-rip,.dlp-em-a,.dlp-em-b,.dlp-sk-em text{transform-box:fill-box;transform-origin:center}\n[data-dlp-theme=\"shouzha\"] .dlp-skill{border:1px solid var(--dlp-line2);box-shadow:inset 0 0 0 3px var(--dlp-bg),inset 0 0 0 4px var(--dlp-line);padding:.9em 1.1em}\n[data-dlp-theme=\"shouzha\"] .dlp-sk-name{border-bottom:2px solid var(--dlp-rcv);display:inline-block;padding-bottom:.05em}\n[data-dlp-theme=\"zhongduan\"] .dlp-skill{background:var(--dlp-line2);clip-path:var(--dlp-cut);padding-left:1.25em}\n[data-dlp-theme=\"zhongduan\"] .dlp-skill::before{content:\"\";position:absolute;inset:1px;z-index:0;clip-path:var(--dlp-cut);background:var(--dlp-bg) linear-gradient(rgba(85,199,220,.05) 1px,transparent 1px) 0 0/100% 4px}\n[data-dlp-theme=\"zhongduan\"] .dlp-skill::after{content:\"\";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--dlp-rcv)}\n[data-dlp-theme=\"zhongduan\"] .dlp-skill > *{position:relative;z-index:1}\n[data-dlp-theme=\"zhongduan\"] .dlp-sk-kind{border-color:var(--dlp-acc);color:var(--dlp-acc);font-family:var(--dlp-mono)}\n[data-dlp-theme=\"senlin\"] .dlp-skill{border:1px solid var(--dlp-line);border-radius:2px;box-shadow:0 0 26px -12px var(--dlp-rcv);background:var(--dlp-bg) radial-gradient(circle at 3.7em 50%,color-mix(in srgb,var(--dlp-rcv) 16%,transparent),transparent 6.5em)}\n[data-dlp-theme=\"senlin\"] .dlp-sk-kind{border-radius:2px;border-color:var(--dlp-line2)}\n\n/* ═══════════════ 六套新主题（跟状态栏同名同色）：海神、星穹走环柱的潮光与星野；琉璃、冰晶走魂卡的彩窗与冰棱；雷霆、六翼圣辉走锋势的斜切 ═══════════════ */\n[data-dlp-theme=\"hai\"]{\n  --dlp-bg:#082d38;--dlp-bg2:#0b3c48;--dlp-ink:#E4F4F1;--dlp-ink2:#A4C8C4;--dlp-ink3:#80A6A3;\n  --dlp-line:rgba(88,222,211,.24);--dlp-line2:#1F6A73;--dlp-acc:#58DED3;--dlp-acc-ink:#04212A;--dlp-gold:#F1CB6C;\n  --dlp-title:var(--dlp-serif);--dlp-num:inherit;--dlp-ring-edge:#9FD9D2;\n  --dlp-wave:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='5'%3E%3Cpath d='M0 3Q4 0 8 3T16 3' fill='none' stroke='%23000' stroke-width='1.3'/%3E%3C/svg%3E\");\n}\n[data-dlp-theme=\"xing\"]{\n  --dlp-bg:#080A14;--dlp-bg2:#0E1222;--dlp-ink:#EEF1FB;--dlp-ink2:#A9B2CA;--dlp-ink3:#7F88A2;\n  --dlp-line:rgba(164,234,255,.18);--dlp-line2:#2C3A5A;--dlp-acc:#A4EAFF;--dlp-acc-ink:#05060D;--dlp-gold:#FFD08F;\n  --dlp-title:var(--dlp-sans);--dlp-num:var(--dlp-sans);--dlp-ring-edge:#A2B6D2;\n  --dlp-star:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);\n}\n[data-dlp-theme=\"liu\"]{\n  --dlp-bg:#17121F;--dlp-bg2:#1F1929;--dlp-ink:#F1EAD9;--dlp-ink2:#B6AC92;--dlp-ink3:#8E866F;\n  --dlp-line:rgba(214,190,130,.26);--dlp-line2:#6B5A35;--dlp-acc:#E3B04B;--dlp-acc-ink:#1A1408;--dlp-gold:#E3B04B;\n  --dlp-title:var(--dlp-serif);--dlp-num:\"Constantia\",\"Palatino Linotype\",\"Book Antiqua\",Georgia,serif;--dlp-ring-edge:#C8B98E;\n  --dlp-glass:conic-gradient(from 210deg at 50% 62%,#8f2d74,#1f63ad,#1f8f5e,#c98a1e,#b0486a,#5b3aa6,#8f2d74);\n  --dlp-arch:polygon(0 100%,0 34%,14% 14%,50% 0,86% 14%,100% 34%,100% 100%);\n}\n[data-dlp-theme=\"bing\"]{\n  --dlp-bg:#F7FBFE;--dlp-bg2:#E4F1F9;--dlp-ink:#0F2C44;--dlp-ink2:#49677D;--dlp-ink3:#6A8599;\n  --dlp-line:rgba(26,92,134,.24);--dlp-line2:rgba(26,92,134,.5);--dlp-acc:#0F7EA8;--dlp-acc-ink:#FFFFFF;--dlp-gold:#B8862B;\n  --dlp-title:var(--dlp-sans);--dlp-num:var(--dlp-sans);--dlp-ring-edge:rgba(15,44,68,.45);\n  --dlp-cut:polygon(0 8px,8px 0,calc(100% - 16px) 0,100% 16px,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%);\n  --dlp-fill:linear-gradient(155deg,#ffffff 0 34%,#eef7fc 34% 61%,#f7fbfe 61% 78%,#e6f2f9 78%);\n  --dlp-aurora:linear-gradient(90deg,#46e6b4,#5abeff,#a06eff,#ff82c8);\n  --dlp-hex:polygon(50% 0,93.3% 25%,93.3% 75%,50% 100%,6.7% 75%,6.7% 25%);\n}\n[data-dlp-theme=\"lei\"]{\n  --dlp-bg:#0E0C20;--dlp-bg2:#15122E;--dlp-ink:#EEF4FF;--dlp-ink2:#A8ADCD;--dlp-ink3:#7C81A5;\n  --dlp-line:rgba(170,192,255,.22);--dlp-line2:#3B3C78;--dlp-acc:#F4FF58;--dlp-acc-ink:#0A0912;--dlp-gold:#F4FF58;\n  --dlp-title:var(--dlp-sans);--dlp-num:\"Impact\",\"Haettenschweiler\",\"Bahnschrift\",\"Arial Narrow\",sans-serif;--dlp-ring-edge:#AAB8E8;\n  --dlp-cut:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%);\n  --dlp-fill:linear-gradient(100deg,#15122e,#0e0c20 60%) ;\n  --dlp-hex:polygon(50% 0,93.3% 25%,93.3% 75%,50% 100%,6.7% 75%,6.7% 25%);\n}\n[data-dlp-theme=\"sheng\"]{\n  --dlp-bg:#FFFDF4;--dlp-bg2:#F6ECD0;--dlp-ink:#2A2110;--dlp-ink2:#6C5E40;--dlp-ink3:#8C7C58;\n  --dlp-line:rgba(150,112,34,.32);--dlp-line2:#B8923A;--dlp-acc:#9A6F12;--dlp-acc-ink:#FFFDF4;--dlp-gold:#D3A640;\n  --dlp-title:var(--dlp-serif);--dlp-num:\"Constantia\",\"Palatino Linotype\",Georgia,serif;--dlp-ring-edge:rgba(42,33,16,.45);\n  --dlp-cut:polygon(0 0,100% 0,calc(100% - 12px) 100%,0 100%);\n  --dlp-fill:linear-gradient(180deg,#fffdf4,#fbf4df);\n  --dlp-hex:polygon(50% 0,93.3% 25%,93.3% 75%,50% 100%,6.7% 75%,6.7% 25%);\n}\n/* 名字与气泡色：浅底主题（冰晶、圣辉）用深一号的色 */\n[data-dlp-theme=\"bing\"] .dlp-say,[data-dlp-theme=\"sheng\"] .dlp-say{--dlp-tone:var(--l)}\n[data-dlp-theme=\"bing\"] .dlp .dlp-name b,[data-dlp-theme=\"sheng\"] .dlp .dlp-name b{color:var(--l)}\n[data-dlp-theme=\"hai\"] .dlp .dlp-name b,[data-dlp-theme=\"xing\"] .dlp .dlp-name b,[data-dlp-theme=\"liu\"] .dlp .dlp-name b,[data-dlp-theme=\"lei\"] .dlp .dlp-name b{color:var(--d)}\n[data-dlp-theme=\"lei\"] .dlp-say > .dlp-col > .dlp-name,[data-dlp-theme=\"sheng\"] .dlp-say > .dlp-col > .dlp-name{font-style:italic}\n[data-dlp-theme=\"xing\"] .dlp-say > .dlp-col > .dlp-name{letter-spacing:.18em}\n/* 幕签角标：海神舷窗、星穹四芒星、琉璃尖拱彩窗、冰晶六角、雷霆斜块、圣辉金六角 */\n[data-dlp-theme=\"hai\"] .dlp-st-mark .dlp-st-m--seal,[data-dlp-theme=\"liu\"] .dlp-st-mark .dlp-st-m--seal,[data-dlp-theme=\"bing\"] .dlp-st-mark .dlp-st-m--seal,[data-dlp-theme=\"sheng\"] .dlp-st-mark .dlp-st-m--seal,[data-dlp-theme=\"xing\"] .dlp-st-mark .dlp-st-m--star,[data-dlp-theme=\"lei\"] .dlp-st-mark .dlp-st-m--code{display:block}\n[data-dlp-theme=\"hai\"] .dlp-st-mark .dlp-st-m--seal{display:grid;place-items:center;width:2.3em;height:2.3em;border-radius:50%;border:1.5px solid var(--dlp-gold);box-shadow:inset 0 0 0 3px var(--dlp-bg),inset 0 0 0 4px rgba(241,203,108,.45),0 0 14px -4px var(--dlp-acc);color:var(--dlp-gold);font:700 1.05em/1 var(--dlp-serif)}\n[data-dlp-theme=\"xing\"] .dlp-st-mark{color:var(--dlp-acc);filter:drop-shadow(0 0 6px rgba(164,234,255,.55))}\n[data-dlp-theme=\"liu\"] .dlp-st-mark .dlp-st-m--seal{display:grid;place-items:end center;width:2.2em;height:2.7em;padding-bottom:.3em;clip-path:var(--dlp-arch);background:radial-gradient(circle at 50% 70%,rgba(255,240,200,.35),transparent 60%),var(--dlp-glass);color:#FFF7E0;font:700 1.05em/1 var(--dlp-serif);text-shadow:0 0 3px #17121F,0 0 1px #17121F}\n[data-dlp-theme=\"bing\"] .dlp-st-mark .dlp-st-m--seal{display:grid;place-items:center;width:2.3em;height:2.55em;clip-path:var(--dlp-hex);background:linear-gradient(135deg,#1d5a86,#0f2c44 55%,#4a3aa0);color:#fff;font:500 1em/1 var(--dlp-sans)}\n[data-dlp-theme=\"lei\"] .dlp-st-mark .dlp-st-m--code{padding:.4em .9em .4em .7em;font:italic 700 .82em/1 var(--dlp-num);letter-spacing:.06em;color:var(--dlp-acc-ink);background:var(--dlp-acc);clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%);box-shadow:0 0 18px -4px var(--dlp-acc)}\n[data-dlp-theme=\"sheng\"] .dlp-st-mark .dlp-st-m--seal{display:grid;place-items:center;width:2.3em;height:2.55em;clip-path:var(--dlp-hex);background:linear-gradient(150deg,#f6dc8a,#d3a640 50%,#9a6f12);color:#2A2110;font:700 1.05em/1 var(--dlp-serif)}\n\n/* ── 海神：潮光 ── */\n[data-dlp-theme=\"hai\"] .dlp-story{position:relative;background:radial-gradient(60% 140% at 12% 0,rgba(88,222,211,.16),transparent 70%),linear-gradient(180deg,#0b3c48,#072a35);box-shadow:inset 0 1px 0 rgba(88,222,211,.45);padding-bottom:.95em}\n[data-dlp-theme=\"hai\"] .dlp-story::after{content:\"\";position:absolute;left:0;right:0;bottom:0;height:5px;background:var(--dlp-gold);opacity:.7;-webkit-mask:var(--dlp-wave) 0 0/16px 5px repeat-x;mask:var(--dlp-wave) 0 0/16px 5px repeat-x}\n[data-dlp-theme=\"hai\"] .dlp-sc-rule{height:5px;background:var(--dlp-on-line);-webkit-mask:var(--dlp-wave) 0 0/16px 5px repeat-x;mask:var(--dlp-wave) 0 0/16px 5px repeat-x}\n[data-dlp-theme=\"hai\"] .dlp-face{border-color:var(--dlp-rim,var(--dlp-line2));box-shadow:0 0 0 1px var(--dlp-ring-edge),0 0 16px -4px var(--dlp-rim,var(--dlp-acc))}\n[data-dlp-theme=\"hai\"] .dlp-bubble{background:radial-gradient(80% 120% at 0 0,rgba(88,222,211,.12),transparent 60%),linear-gradient(180deg,#0c4250,#082e3a);border:1px solid var(--dlp-line);box-shadow:inset 3px 0 0 var(--dlp-tone)}\n[data-dlp-theme=\"hai\"] .dlp-say[data-side=\"me\"] .dlp-bubble{box-shadow:inset -3px 0 0 var(--dlp-tone)}\n[data-dlp-theme=\"hai\"] .dlp-skill{position:relative;border:1px solid var(--dlp-line);background:radial-gradient(circle at 3.7em 50%,color-mix(in srgb,var(--dlp-rcv) 20%,transparent),transparent 6.5em),linear-gradient(180deg,#0b3c48,#072a35);box-shadow:inset 0 1px 0 rgba(88,222,211,.4);padding-bottom:1em}\n[data-dlp-theme=\"hai\"] .dlp-skill::after{content:\"\";position:absolute;left:0;right:0;bottom:0;height:5px;background:var(--dlp-rcv);opacity:.75;-webkit-mask:var(--dlp-wave) 0 0/16px 5px repeat-x;mask:var(--dlp-wave) 0 0/16px 5px repeat-x}\n[data-dlp-theme=\"hai\"] .dlp-sk-kind{border-color:var(--dlp-gold);color:var(--dlp-gold)}\n\n/* ── 星穹：星野、角标、四芒星 ── */\n[data-dlp-theme=\"xing\"] .dlp-story,[data-dlp-theme=\"xing\"] .dlp-skill{position:relative;background:radial-gradient(70% 160% at 0 0,rgba(18,104,128,.32),transparent 60%),radial-gradient(60% 140% at 100% 100%,rgba(150,44,92,.26),transparent 60%),var(--dlp-bg)}\n[data-dlp-theme=\"xing\"] .dlp-story::before,[data-dlp-theme=\"xing\"] .dlp-story::after,[data-dlp-theme=\"xing\"] .dlp-skill::before,[data-dlp-theme=\"xing\"] .dlp-skill::after,[data-dlp-theme=\"xing\"] .dlp-bubble::before,[data-dlp-theme=\"xing\"] .dlp-bubble::after{content:\"\";position:absolute;width:10px;height:10px;pointer-events:none}\n[data-dlp-theme=\"xing\"] .dlp-story::before,[data-dlp-theme=\"xing\"] .dlp-skill::before,[data-dlp-theme=\"xing\"] .dlp-bubble::before{left:0;top:0;border-left:1px solid var(--dlp-acc);border-top:1px solid var(--dlp-acc)}\n[data-dlp-theme=\"xing\"] .dlp-story::after,[data-dlp-theme=\"xing\"] .dlp-skill::after,[data-dlp-theme=\"xing\"] .dlp-bubble::after{right:0;bottom:0;border-right:1px solid var(--dlp-acc);border-bottom:1px solid var(--dlp-acc)}\n[data-dlp-theme=\"xing\"] .dlp-skill::after{border-color:var(--dlp-rcv)}\n[data-dlp-theme=\"xing\"] .dlp-skill{background:radial-gradient(circle at 3.7em 50%,color-mix(in srgb,var(--dlp-rcv) 22%,transparent),transparent 6.5em),radial-gradient(60% 140% at 100% 100%,rgba(150,44,92,.22),transparent 60%),var(--dlp-bg)}\n[data-dlp-theme=\"xing\"] .dlp-st-title,[data-dlp-theme=\"xing\"] .dlp-sk-name{font-weight:300;letter-spacing:.2em}\n[data-dlp-theme=\"xing\"] .dlp-sk-kind{border:0;padding:0;color:var(--dlp-acc)}\n[data-dlp-theme=\"xing\"] .dlp-sk-kind::before{content:\"[ \";opacity:.6}\n[data-dlp-theme=\"xing\"] .dlp-sk-kind::after{content:\" ]\";opacity:.6}\n[data-dlp-theme=\"xing\"] .dlp-sc-rule{position:relative}\n[data-dlp-theme=\"xing\"] .dlp-sc-rule:first-child{background:linear-gradient(90deg,transparent,var(--dlp-on-line))}\n[data-dlp-theme=\"xing\"] .dlp-sc-rule:last-child{background:linear-gradient(90deg,var(--dlp-on-line),transparent)}\n[data-dlp-theme=\"xing\"] .dlp-sc-rule::after{content:\"\";position:absolute;top:-4px;width:9px;height:9px;background:var(--dlp-acc);clip-path:var(--dlp-star);filter:drop-shadow(0 0 4px var(--dlp-acc))}\n[data-dlp-theme=\"xing\"] .dlp-sc-rule:first-child::after{right:-2px}\n[data-dlp-theme=\"xing\"] .dlp-sc-rule:last-child::after{left:-2px}\n[data-dlp-theme=\"xing\"] .dlp-sc-tag b{font-weight:400;letter-spacing:.3em}\n[data-dlp-theme=\"xing\"] .dlp-face{border-width:1px;box-shadow:0 0 0 3px var(--dlp-bg),0 0 0 4px var(--dlp-rim,var(--dlp-line2)),0 0 18px -4px var(--dlp-rim,var(--dlp-acc))}\n[data-dlp-theme=\"xing\"] .dlp-bubble{position:relative;background:linear-gradient(180deg,#0e1222,#080a14);border:1px solid var(--dlp-line)}\n[data-dlp-theme=\"xing\"] .dlp-bubble::after{border-color:var(--dlp-tone)}\n\n/* ── 琉璃：彩窗、铅条、尖拱 ── */\n[data-dlp-theme=\"liu\"] .dlp-story,[data-dlp-theme=\"liu\"] .dlp-skill{background:radial-gradient(120% 160% at 100% 0,rgba(35,28,51,.9),transparent 70%),var(--dlp-bg);box-shadow:inset 0 0 0 1px var(--dlp-line2),inset 0 0 0 3px var(--dlp-bg),inset 0 0 0 4px rgba(227,176,75,.38)}\n[data-dlp-theme=\"liu\"] .dlp-story{padding:.75em 1.05em}\n[data-dlp-theme=\"liu\"] .dlp-st-title,[data-dlp-theme=\"liu\"] .dlp-sk-name{color:#F3D58A}\n[data-dlp-theme=\"liu\"] .dlp-skill{background:radial-gradient(circle at 3.7em 50%,color-mix(in srgb,var(--dlp-rcv) 24%,transparent),transparent 6.5em),var(--dlp-bg);padding:.9em 1.1em}\n[data-dlp-theme=\"liu\"] .dlp-sk-kind{border-color:var(--dlp-line2);color:var(--dlp-acc)}\n[data-dlp-theme=\"liu\"] .dlp-bubble{background:var(--dlp-bg2);box-shadow:inset 0 0 0 1px var(--dlp-line2),inset 0 0 0 3px var(--dlp-bg2),inset 0 0 0 4px rgba(227,176,75,.3);padding:.7em 1em}\n[data-dlp-theme=\"liu\"] .dlp-bubble::before{content:\"\";position:absolute;top:-5px;left:10px;width:12px;height:9px;background:var(--dlp-tone);clip-path:var(--dlp-arch);box-shadow:none}\n[data-dlp-theme=\"liu\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{left:auto;right:10px}\n[data-dlp-theme=\"liu\"] .dlp-face{border-color:var(--dlp-rim,var(--dlp-line2));box-shadow:0 0 0 2px var(--dlp-bg),0 0 0 3px rgba(227,176,75,.55)}\n[data-dlp-theme=\"liu\"] .dlp-sc-rule{position:relative;height:1px;background:linear-gradient(90deg,transparent,var(--dlp-acc),transparent)}\n[data-dlp-theme=\"liu\"] .dlp-sc-rule::after{content:\"\";position:absolute;top:-4px;width:9px;height:9px;background:var(--dlp-glass);transform:rotate(45deg);box-shadow:0 0 0 1px var(--dlp-acc)}\n[data-dlp-theme=\"liu\"] .dlp-sc-rule:first-child::after{right:0}\n[data-dlp-theme=\"liu\"] .dlp-sc-rule:last-child::after{left:0}\n\n/* ── 冰晶（浅底）：冰棱切角、极光边 ── */\n[data-dlp-theme=\"bing\"] .dlp-story,[data-dlp-theme=\"bing\"] .dlp-skill,[data-dlp-theme=\"lei\"] .dlp-story,[data-dlp-theme=\"lei\"] .dlp-skill,[data-dlp-theme=\"sheng\"] .dlp-story,[data-dlp-theme=\"sheng\"] .dlp-skill{position:relative;background:var(--dlp-line2);clip-path:var(--dlp-cut)}\n[data-dlp-theme=\"bing\"] .dlp-story::before,[data-dlp-theme=\"bing\"] .dlp-skill::before,[data-dlp-theme=\"lei\"] .dlp-story::before,[data-dlp-theme=\"lei\"] .dlp-skill::before,[data-dlp-theme=\"sheng\"] .dlp-story::before,[data-dlp-theme=\"sheng\"] .dlp-skill::before{content:\"\";position:absolute;inset:1px;z-index:0;clip-path:var(--dlp-cut);background:var(--dlp-fill)}\n[data-dlp-theme=\"bing\"] .dlp-story > :not(.dlp-sk-sweep),[data-dlp-theme=\"bing\"] .dlp-skill > :not(.dlp-sk-sweep),[data-dlp-theme=\"lei\"] .dlp-story > :not(.dlp-sk-sweep),[data-dlp-theme=\"lei\"] .dlp-skill > :not(.dlp-sk-sweep),[data-dlp-theme=\"sheng\"] .dlp-story > :not(.dlp-sk-sweep),[data-dlp-theme=\"sheng\"] .dlp-skill > :not(.dlp-sk-sweep){position:relative;z-index:1}\n[data-dlp-theme=\"bing\"] .dlp-story::after,[data-dlp-theme=\"bing\"] .dlp-skill::after{content:\"\";position:absolute;left:8px;right:16px;top:1px;height:3px;z-index:1;background:var(--dlp-aurora);filter:blur(.6px)}\n[data-dlp-theme=\"bing\"] .dlp-skill::before{background:radial-gradient(circle at 3.7em 50%,color-mix(in srgb,var(--dlp-rcv) 18%,transparent),transparent 6.5em),var(--dlp-fill)}\n[data-dlp-theme=\"bing\"] .dlp-st-title,[data-dlp-theme=\"bing\"] .dlp-sk-name{font-weight:500;letter-spacing:.14em}\n[data-dlp-theme=\"bing\"] .dlp-sk-kind{border-color:var(--dlp-acc);color:var(--dlp-acc)}\n[data-dlp-theme=\"bing\"] .dlp-bubble{z-index:0;background:var(--dlp-line2);clip-path:var(--dlp-cut);padding:.6em 1.25em .6em 1.05em}\n[data-dlp-theme=\"bing\"] .dlp-bubble::before{content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-cut);background:var(--dlp-fill)}\n[data-dlp-theme=\"bing\"] .dlp-bubble::after{content:\"\";position:absolute;left:0;top:8px;bottom:0;width:3px;background:var(--dlp-tone)}\n[data-dlp-theme=\"bing\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{left:auto;right:0;top:16px}\n[data-dlp-theme=\"bing\"] .dlp-face{border-color:var(--dlp-rim,#7fc4e6);box-shadow:0 0 0 1px var(--dlp-ring-edge),0 4px 12px -6px rgba(15,44,68,.5);background:#e4f1f9}\n[data-dlp-theme=\"bing\"] .dlp-sc-rule{position:relative;height:1px}\n[data-dlp-theme=\"bing\"] .dlp-sc-rule:first-child{background:linear-gradient(90deg,transparent,var(--dlp-on-line))}\n[data-dlp-theme=\"bing\"] .dlp-sc-rule:last-child{background:linear-gradient(90deg,var(--dlp-on-line),transparent)}\n[data-dlp-theme=\"bing\"] .dlp-sc-rule::after{content:\"\";position:absolute;top:-4px;width:8px;height:9px;clip-path:var(--dlp-hex);background:var(--dlp-aurora)}\n[data-dlp-theme=\"bing\"] .dlp-sc-rule:first-child::after{right:0}\n[data-dlp-theme=\"bing\"] .dlp-sc-rule:last-child::after{left:0}\n\n/* ── 雷霆：斜切、电光、斜纹 ── */\n[data-dlp-theme=\"lei\"] .dlp-story,[data-dlp-theme=\"lei\"] .dlp-skill{padding-left:1.4em;padding-right:1.5em}\n[data-dlp-theme=\"lei\"] .dlp-story::after,[data-dlp-theme=\"lei\"] .dlp-skill::after{content:\"\";position:absolute;left:4px;top:0;bottom:0;width:10px;z-index:1;background:var(--dlp-acc);clip-path:polygon(60% 0,100% 0,40% 100%,0 100%)}\n[data-dlp-theme=\"lei\"] .dlp-skill::after{background:var(--dlp-rcv)}\n[data-dlp-theme=\"lei\"] .dlp-skill::before{background:radial-gradient(circle at 3.9em 50%,color-mix(in srgb,var(--dlp-rcv) 22%,transparent),transparent 6.5em),repeating-linear-gradient(115deg,rgba(255,255,255,.028) 0 6px,transparent 6px 12px),var(--dlp-fill)}\n[data-dlp-theme=\"lei\"] .dlp-st-title,[data-dlp-theme=\"lei\"] .dlp-sk-name,[data-dlp-theme=\"lei\"] .dlp-st-no b{font-style:italic;letter-spacing:.06em}\n[data-dlp-theme=\"lei\"] .dlp-st-title{text-shadow:2px 0 0 rgba(143,233,255,.45),-1px 0 0 rgba(255,93,138,.4)}\n[data-dlp-theme=\"lei\"] .dlp-sk-kind{border:0;color:var(--dlp-acc-ink);background:var(--dlp-acc);clip-path:polygon(5px 0,100% 0,calc(100% - 5px) 100%,0 100%);padding:0 .9em;font-style:italic}\n[data-dlp-theme=\"lei\"] .dlp-bubble{z-index:0;background:var(--dlp-line2);clip-path:var(--dlp-cut);padding:.55em 1.5em .55em 1.35em}\n[data-dlp-theme=\"lei\"] .dlp-bubble::before{content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-cut);background:var(--dlp-fill)}\n[data-dlp-theme=\"lei\"] .dlp-bubble::after{content:\"\";position:absolute;left:3px;top:0;bottom:0;width:9px;background:var(--dlp-tone);clip-path:polygon(66% 0,100% 0,34% 100%,0 100%)}\n[data-dlp-theme=\"lei\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{left:auto;right:3px}\n[data-dlp-theme=\"lei\"] .dlp-face,[data-dlp-theme=\"sheng\"] .dlp-face{border:0;border-radius:0;padding:3px;background:var(--dlp-rim,var(--dlp-line2));clip-path:var(--dlp-hex);box-shadow:none}\n[data-dlp-theme=\"lei\"] .dlp-face::before,[data-dlp-theme=\"sheng\"] .dlp-face::before{content:\"\";position:absolute;inset:3px;clip-path:var(--dlp-hex);background:var(--dlp-bg2)}\n[data-dlp-theme=\"lei\"] .dlp-face img,[data-dlp-theme=\"sheng\"] .dlp-face img{position:relative;z-index:1;border-radius:0;clip-path:var(--dlp-hex)}\n[data-dlp-theme=\"lei\"] .dlp-face b,[data-dlp-theme=\"sheng\"] .dlp-face b{position:relative;z-index:1}\n[data-dlp-theme=\"lei\"] .dlp-sc-rule{height:6px;background:repeating-linear-gradient(115deg,var(--dlp-on-line) 0 3px,transparent 3px 8px)}\n[data-dlp-theme=\"lei\"] .dlp-sc-tag b{font-style:italic;letter-spacing:.12em}\n[data-dlp-theme=\"lei\"] .dlp-sc-tag b::before{content:\"⚡\";font-style:normal;margin-right:.3em;color:var(--dlp-acc)}\n\n/* ── 六翼圣辉（浅底）：金边、斜切、圣光 ── */\n[data-dlp-theme=\"sheng\"] .dlp-story,[data-dlp-theme=\"sheng\"] .dlp-skill{padding-right:1.6em;background:linear-gradient(120deg,#e6c873,#b8923a 50%,#f1dc9a)}\n[data-dlp-theme=\"sheng\"] .dlp-story::before{background:repeating-conic-gradient(from 0deg at 1.9em 50%,rgba(211,166,64,.09) 0 4deg,transparent 4deg 12deg),var(--dlp-fill)}\n[data-dlp-theme=\"sheng\"] .dlp-skill::before{background:radial-gradient(circle at 3.7em 50%,color-mix(in srgb,var(--dlp-rcv) 16%,transparent),transparent 6.5em),repeating-conic-gradient(from 0deg at 3.7em 50%,rgba(211,166,64,.08) 0 4deg,transparent 4deg 12deg),var(--dlp-fill)}\n[data-dlp-theme=\"sheng\"] .dlp-st-title,[data-dlp-theme=\"sheng\"] .dlp-sk-name{font-style:italic;color:#6B4A08;letter-spacing:.1em}\n[data-dlp-theme=\"sheng\"] .dlp-sk-kind{border-color:var(--dlp-line2);color:var(--dlp-acc);font-style:italic}\n[data-dlp-theme=\"sheng\"] .dlp-bubble{z-index:0;background:linear-gradient(120deg,#e6c873,#b8923a 50%,#f1dc9a);clip-path:var(--dlp-cut);padding:.55em 1.6em .55em 1.1em}\n[data-dlp-theme=\"sheng\"] .dlp-bubble::before{content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-cut);background:var(--dlp-fill)}\n[data-dlp-theme=\"sheng\"] .dlp-bubble::after{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--dlp-tone)}\n[data-dlp-theme=\"sheng\"] .dlp-say[data-side=\"me\"] .dlp-bubble{clip-path:polygon(12px 0,100% 0,100% 100%,0 100%);padding:.55em 1.1em .55em 1.6em}\n[data-dlp-theme=\"sheng\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{clip-path:polygon(12px 0,100% 0,100% 100%,0 100%)}\n[data-dlp-theme=\"sheng\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{left:auto;right:0}\n[data-dlp-theme=\"sheng\"] .dlp-sc-rule{height:1px;background:linear-gradient(90deg,transparent,#d3a640,transparent);position:relative}\n[data-dlp-theme=\"sheng\"] .dlp-sc-rule::after{content:\"\";position:absolute;top:-4px;width:9px;height:9px;background:#d3a640;transform:rotate(45deg)}\n[data-dlp-theme=\"sheng\"] .dlp-sc-rule:first-child::after{right:0}\n[data-dlp-theme=\"sheng\"] .dlp-sc-rule:last-child::after{left:0}\n[data-dlp-theme=\"sheng\"] .dlp-sc-tag b{font-style:italic;letter-spacing:.14em}\n\n/* 动画：只在这一层第一次出现时播一次（元素带 data-play），--dlp-t 是已经播过的时间，重画时接着播 */\n@keyframes dlp-blink{50%{opacity:0}}\n@keyframes dlp-in{from{opacity:0;transform:translateY(6px)}}\n@keyframes dlp-fade{from{opacity:0}}\n@keyframes dlp-draw{from{stroke-dashoffset:100}}\n@keyframes dlp-halo{0%{opacity:.75;transform:scale(.86)}100%{opacity:0;transform:scale(1.5)}}\n@keyframes dlp-pop{0%{opacity:0;transform:scale(.4)}70%{transform:scale(1.12)}}\n@keyframes dlp-grow{from{opacity:0;transform:scale(.25)}}\n@keyframes dlp-left{from{opacity:0;transform:translateX(-16px)}}\n@keyframes dlp-right{from{opacity:0;transform:translateX(16px)}}\n@keyframes dlp-sweep{0%{opacity:0;transform:translateX(-120%)}30%{opacity:.5}100%{opacity:0;transform:translateX(320%)}}\n@keyframes dlp-rb-hue{to{filter:hue-rotate(360deg)}}\n[data-dlp-motion=\"full\"] .dlp-rg--rb .dlp-rg-c{animation:dlp-rb-hue 6s linear infinite}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play]{animation:dlp-in .42s cubic-bezier(.2,.7,.2,1) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-rg{animation:dlp-fade .5s ease-out both;animation-delay:calc(var(--dlp-t,0s) + .25s + var(--i,0) * .07s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-rg--on{animation:none}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-rg--on .dlp-rg-c{animation:dlp-draw .85s cubic-bezier(.3,.6,.2,1) both;animation-delay:calc(var(--dlp-t,0s) + .2s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-rg--on .dlp-rg-g{animation:dlp-fade .5s ease-out both;animation-delay:calc(var(--dlp-t,0s) + 1s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-rg--all{animation:dlp-grow .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--dlp-t,0s) + .15s + var(--i,0) * .08s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-rg-halo{animation:dlp-halo .9s ease-out both;animation-delay:calc(var(--dlp-t,0s) + .95s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-sk-em text{animation:dlp-pop .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--dlp-t,0s) + .75s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-em-rip{animation:dlp-grow .8s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--dlp-t,0s) + .15s + var(--i,0) * .16s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-em-a{animation:dlp-left .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--dlp-t,0s) + .2s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-em-b{animation:dlp-right .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--dlp-t,0s) + .2s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-sk-name,[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-sk-meta,[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-sk-fx{animation:dlp-fade .5s ease-out both;animation-delay:calc(var(--dlp-t,0s) + .45s)}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-sk-fx{animation-delay:calc(var(--dlp-t,0s) + .7s)}\n.dlp-sk-sweep{display:none}\n[data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-sk-sweep{display:block;position:absolute;z-index:2;top:0;bottom:0;left:0;width:34%;pointer-events:none;background:linear-gradient(100deg,transparent,var(--dlp-rcv),transparent);opacity:0;animation:dlp-sweep 1s ease-out both;animation-delay:calc(var(--dlp-t,0s) + .55s)}\n[data-dlp-motion=\"reduced\"] .dlp-skill[data-play]{animation:dlp-fade .3s ease-out both}\n[data-dlp-motion=\"off\"] .dlp-caret,[data-dlp-motion=\"reduced\"] .dlp-caret{animation:none}\n@media (prefers-reduced-motion:reduce){[data-dlp-theme] .dlp-skill[data-play],[data-dlp-theme] .dlp-skill[data-play] *{animation:none !important}.dlp-caret{animation:none}}\n\n/* ═══════════════ 气运（设计决定 §24.3、§24.8；定稿见 样稿/气运金手指/正文标签.html）：<气运> 命牌与晋阶、化解、劫兆大块，死劫应验的 <结局>。\n * 固定风格、不随主题换色：自带深底，浅色聊天底上也一样。静止时就是终态，[data-play] 时从头播一次入场；循环动效只在“完整”档 ═══════════════ */\n@property --dlp-qa{syntax:'<angle>';inherits:false;initial-value:0deg}\n[data-dlp-theme] .dlp-qy{--qy-ease:cubic-bezier(.2,.7,.2,1);--qy-snap:cubic-bezier(.7,0,.2,1);color:#E8E4DA;font-family:var(--dlp-serif)}\n[data-dlp-theme] :is(.dlp-qy,.dlp-qy *)[data-tier=\"白\"]{--c1:#F4F1EA;--c2:#A9A291;--cg:rgba(244,241,234,.28)}\n[data-dlp-theme] :is(.dlp-qy,.dlp-qy *)[data-tier=\"黄\"]{--c1:#F2D46B;--c2:#C08A17;--cg:rgba(242,212,107,.36)}\n[data-dlp-theme] :is(.dlp-qy,.dlp-qy *)[data-tier=\"紫\"]{--c1:#C3A2F2;--c2:#4E2585;--cg:rgba(176,138,224,.44)}\n[data-dlp-theme] :is(.dlp-qy,.dlp-qy *)[data-tier=\"红\"]{--c1:#F0565E;--c2:#7A111B;--cg:rgba(224,71,79,.5)}\n[data-dlp-theme] :is(.dlp-qy,.dlp-qy *)[data-tier=\"金\"]{--c1:#F6D877;--c2:#B8891F;--cg:rgba(240,207,106,.55)}\n[data-dlp-theme] :is(.dlp-qy,.dlp-qy *)[data-tier=\"彩\"]{--c1:#FFE45C;--c2:#6C7BFF;--cg:rgba(255,228,92,.45)}\n[data-dlp-theme] :is(.dlp-qy,.dlp-qy *)[data-tier=\"厄\"]{--c1:#A49FB1;--c2:#0A090D;--cg:rgba(0,0,0,.9)}\n[data-dlp-theme] :is(.dlp-qy,.dlp-qy *)[data-tier=\"绝\"]{--c1:#E0263B;--c2:#060509;--cg:rgba(150,10,26,.6)}\n/* 单行命牌 */\n[data-dlp-theme] .dlp-qy-line{display:flex;align-items:baseline;gap:.7em;padding:.42em .9em .42em .8em;line-height:1.8;background:linear-gradient(90deg,color-mix(in srgb,var(--c1) 17%,#0c0c11),rgba(12,12,17,.92) 72%,rgba(12,12,17,.8));border-left:2px solid var(--c1);overflow:hidden}\n[data-dlp-theme] .dlp-qy-gl{flex:none;align-self:center;width:.6em;height:.6em;background:var(--c1);box-shadow:0 0 8px var(--c1);transform:rotate(45deg)}\n[data-dlp-theme] .dlp-qy-line b{flex:none;color:var(--c1);font-weight:700;letter-spacing:.14em;text-shadow:0 0 10px var(--cg)}\n[data-dlp-theme] .dlp-qy-line span{min-width:0;color:#d6d2c8}\n[data-dlp-theme] .dlp-qy-line[data-tier=\"彩\"]{border-image:linear-gradient(180deg,#FF5A5F,#FFE45C,#3FC1F0,#D96BFF) 1;background:linear-gradient(90deg,#221f14,#111020 45%,rgba(12,12,17,.85))}\n[data-dlp-theme] .dlp-qy-line[data-tier=\"彩\"] .dlp-qy-gl{background:conic-gradient(from var(--dlp-qa),#FF5A5F,#FFE45C,#3FC1F0,#D96BFF,#FF5A5F)}\n[data-dlp-theme] .dlp-qy-line[data-tier=\"彩\"] b{background:linear-gradient(90deg,#FFB341,#FFE45C,#7CF5C8,#9FB4FF,#D96BFF,#FFB341);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none}\n[data-dlp-theme] .dlp-qy-line[data-tier=\"金\"]::after{content:\"\";position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,rgba(255,241,184,.16) 50%,transparent 60%);background-size:260% 100%;background-position:130% 0;pointer-events:none}\n[data-dlp-theme] .dlp-qy-line[data-tier=\"厄\"]{background:linear-gradient(90deg,#0a080e,rgba(40,34,50,.92) 62%,rgba(20,18,26,.85))}\n[data-dlp-theme] .dlp-qy-line[data-tier=\"厄\"] b{color:#c9c2d6;text-shadow:none}\n[data-dlp-theme] .dlp-qy-line[data-tier=\"绝\"]{background:linear-gradient(90deg,#3c040c,rgba(20,4,8,.94) 62%,rgba(14,4,7,.86))}\n[data-dlp-theme] .dlp-qy-line[data-tier=\"绝\"] b{color:#FF5A6E}\n/* 大块共用 */\n[data-dlp-theme] .dlp-qy-blk{isolation:isolate;margin:1.2em 0;padding:1.1em 1.35em 1em;overflow:hidden}\n[data-dlp-theme] .dlp-qy-blk>header{display:flex;flex-wrap:wrap;align-items:center;gap:.4em .7em;margin-bottom:.5em}\n[data-dlp-theme] .dlp-qy-k{font:700 10.5px/1 var(--dlp-mono);letter-spacing:.34em}\n[data-dlp-theme] .dlp-qy-t{margin:.2em 0;font:900 1.7em/1.2 var(--dlp-serif);letter-spacing:.16em;color:#fff}\n[data-dlp-theme] .dlp-qy-eff{margin:0 0 .5em;font-size:.86em;line-height:1.7;color:#b8b3a8}\n[data-dlp-theme] .dlp-qy-body{color:#dcd8cf}\n[data-dlp-theme] .dlp-qy-body p{margin:.5em 0 0}\n[data-dlp-theme] .dlp-qy-body .dlp{margin:.6em 0}\n[data-dlp-theme] .dlp-qy-blk[data-writing] .dlp-qy-t::after{content:'▍';margin-left:.2em;letter-spacing:0;color:var(--c1)}\n/* 晋阶：光柱上涌，品阶片翻面 */\n[data-dlp-theme] .dlp-qy-up{border:1px solid color-mix(in srgb,var(--c1) 45%,transparent);background:radial-gradient(70% 120% at 50% 110%,color-mix(in srgb,var(--c1) 30%,transparent),transparent 70%),linear-gradient(180deg,#0d0c10,#08070b)}\n[data-dlp-theme] .dlp-qy-up .dlp-qy-k{color:var(--c1)}\n[data-dlp-theme] .dlp-qy-col{position:absolute;inset:0;z-index:-1;pointer-events:none}\n[data-dlp-theme] .dlp-qy-col s{position:absolute;left:var(--x);bottom:-10px;width:2px;height:26px;background:linear-gradient(0deg,transparent,var(--c1));opacity:0}\n[data-dlp-theme] .dlp-qy-tr{display:flex;align-items:center;gap:.6em}\n[data-dlp-theme] .dlp-qy-chip{padding:3px 9px;font:800 12px/1.4 var(--dlp-mono);letter-spacing:.14em;color:#0b0b10;background:var(--c1)}\n[data-dlp-theme] .dlp-qy-chip:first-child{opacity:.55;filter:grayscale(.4)}\n[data-dlp-theme] .dlp-qy-chip[data-tier=\"彩\"]{background:linear-gradient(90deg,#FF5A5F,#FFE45C,#3FC1F0,#D96BFF)}\n[data-dlp-theme] .dlp-qy-arr{position:relative;width:46px;height:2px;background:linear-gradient(90deg,transparent,var(--c1))}\n[data-dlp-theme] .dlp-qy-arr::after{content:\"\";position:absolute;right:-2px;top:-4px;border:5px solid transparent;border-left-color:var(--c1)}\n[data-dlp-theme] .dlp-qy-up .dlp-qy-t{text-shadow:0 0 22px var(--cg)}\n/* 化解 / 压制：锁链从中间断开（压制时只松开一截），黑底透出天光 */\n[data-dlp-theme] .dlp-qy-fix{border:1px solid #3b3644;background:linear-gradient(180deg,#0c0a10,#07060a)}\n[data-dlp-theme] .dlp-qy-fix::before{content:\"\";position:absolute;inset:0;z-index:-1;background:radial-gradient(60% 80% at 50% 0%,rgba(160,240,210,.22),transparent 70%)}\n[data-dlp-theme] .dlp-qy-fix .dlp-qy-k{color:#7BE0A6}\n[data-dlp-theme] .dlp-qy-fix[data-kind=\"press\"]::before{background:radial-gradient(60% 80% at 50% 0%,rgba(164,159,177,.16),transparent 70%)}\n[data-dlp-theme] .dlp-qy-fix[data-kind=\"press\"] .dlp-qy-k{color:#C9C2D6}\n[data-dlp-theme] .dlp-qy-fix .dlp-qy-t s{text-decoration-color:rgba(123,224,166,.8);text-decoration-thickness:2px;color:#b9b3c4}\n[data-dlp-theme] .dlp-qy-chain{display:block;width:min(320px,70%);height:auto;margin:0 0 .4em;overflow:visible}\n[data-dlp-theme] .dlp-qy-chain rect{fill:none;stroke:#8e88a0;stroke-width:2.2}\n[data-dlp-theme] .dlp-qy-chain g{transform-box:fill-box;transform-origin:center}\n[data-dlp-theme] .dlp-qy-fix[data-kind=\"free\"] .dlp-qy-chain .l{transform:translate(-40px,6px) rotate(-6deg);opacity:.16}\n[data-dlp-theme] .dlp-qy-fix[data-kind=\"free\"] .dlp-qy-chain .r{transform:translate(40px,-4px) rotate(5deg);opacity:.16}\n[data-dlp-theme] .dlp-qy-fix[data-kind=\"press\"] .dlp-qy-chain .r{transform:translate(14px,2px) rotate(3deg);opacity:.5}\n/* 劫兆：心跳、裂纹、红黑压上来 */\n[data-dlp-theme] .dlp-qy-omen{border:1px solid #5a0f19;background:radial-gradient(80% 100% at 50% 0%,rgba(224,38,59,.22),transparent 70%),linear-gradient(180deg,#120307,#060204)}\n[data-dlp-theme] .dlp-qy-omen::before{content:\"\";position:absolute;inset:0;z-index:-1;box-shadow:inset 0 0 60px rgba(224,38,59,.45);opacity:.6}\n[data-dlp-theme] .dlp-qy-omen[data-stage=\"2\"]::before{box-shadow:inset 0 0 90px rgba(224,38,59,.7)}\n[data-dlp-theme] .dlp-qy-omen .dlp-qy-k{color:#FF5A6E}\n[data-dlp-theme] .dlp-qy-st{display:inline-flex;gap:2px;margin-left:auto}\n[data-dlp-theme] .dlp-qy-st i{padding:2px 8px;font:700 10.5px/1.4 var(--dlp-serif);font-style:normal;letter-spacing:.2em;color:#6c5a5e;background:rgba(255,255,255,.04)}\n[data-dlp-theme] .dlp-qy-st i.on{color:#fff;background:#7a1322}\n[data-dlp-theme] .dlp-qy-st i.cur{background:#E0263B}\n[data-dlp-theme] .dlp-qy-omen .dlp-qy-t{position:relative;font-size:2.1em;letter-spacing:.4em;color:#FF4D63;text-shadow:0 0 20px rgba(224,38,59,.8)}\n[data-dlp-theme] .dlp-qy-omen[data-stage=\"2\"] .dlp-qy-t::before,[data-dlp-theme] .dlp-qy-omen[data-stage=\"2\"] .dlp-qy-t::after{content:attr(data-text);position:absolute;left:0;top:0;width:100%;overflow:hidden;opacity:0}\n[data-dlp-theme] .dlp-qy-omen[data-stage=\"2\"] .dlp-qy-t::before{color:#5FE3F0;clip-path:inset(0 0 60% 0)}\n[data-dlp-theme] .dlp-qy-omen[data-stage=\"2\"] .dlp-qy-t::after{color:#fff;clip-path:inset(55% 0 0 0)}\n[data-dlp-theme] .dlp-qy-crack{position:absolute;inset:0;z-index:-1;width:100%;height:100%}\n[data-dlp-theme] .dlp-qy-crack path{fill:none;stroke:rgba(255,90,110,.45);stroke-width:1.2;stroke-dasharray:600;vector-effect:non-scaling-stroke}\n[data-dlp-theme] .dlp-qy-who{margin:0;font:600 13px/1.6 var(--dlp-mono);color:#c07a84;letter-spacing:.1em}\n[data-dlp-theme] .dlp-qy-who b{font-size:18px;color:#FF5A6E}\n[data-dlp-theme] .dlp-qy-warn{margin:.5em 0 0;padding-left:.8em;border-left:2px solid #E0263B;font-style:italic;line-height:1.8;color:#FF8A98}\n[data-dlp-theme] .dlp-qy-omen .dlp-qy-body{color:#e2c9cd}\n[data-dlp-theme] .dlp-qy-hint{margin:.8em 0 0;padding:.5em .8em;font-size:.86em;line-height:1.6;color:#a8d8bc;background:rgba(123,224,166,.06);border:1px dashed rgba(123,224,166,.35)}\n/* 结局（气运版） */\n[data-dlp-theme] .dlp-qy-end{padding:1.6em 1.6em 1.2em;text-align:center;background:radial-gradient(80% 60% at 50% 0%,rgba(224,38,59,.18),transparent 70%),#050304;border:1px solid #3a0a12}\n[data-dlp-theme] .dlp-qy-endc{position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,transparent,#E0263B 20%,#fff 50%,#E0263B 80%,transparent);box-shadow:0 0 20px #E0263B}\n[data-dlp-theme] .dlp-qy-end>header{justify-content:center}\n[data-dlp-theme] .dlp-qy-end .dlp-qy-k{color:#E0263B;letter-spacing:.6em}\n[data-dlp-theme] .dlp-qy-end .dlp-qy-t{font-size:1.9em;letter-spacing:.3em;color:#F4E8EA}\n[data-dlp-theme] .dlp-qy-end .dlp-qy-t small{margin-left:.6em;font-size:.45em;letter-spacing:.3em;color:#E0263B}\n[data-dlp-theme] .dlp-qy-end dl{display:flex;justify-content:center;flex-wrap:wrap;gap:6px 26px;margin:.6em 0 .4em}\n[data-dlp-theme] .dlp-qy-end dt{font:600 10px/1.6 var(--dlp-mono);letter-spacing:.3em;color:#8a5a62}\n[data-dlp-theme] .dlp-qy-end dd{margin:0;font-weight:700;line-height:1.5;color:#fff}\n[data-dlp-theme] .dlp-qy-end .dlp-qy-body{text-align:left;color:#cdbfc2}\n[data-dlp-theme] .dlp-qy-endf{margin:.9em 0 0;font:600 11px/1 var(--dlp-mono);letter-spacing:.3em;color:#6b4a50}\n/* 动效：循环只在“完整”档；入场跟技能卡一样只在新生成的那一层播一次（--dlp-t 是负的已播时长，重画时接着播） */\n@keyframes dlp-qy-hue{to{--dlp-qa:360deg}}\n@keyframes dlp-qy-flow{to{background-position:200% 0}}\n@keyframes dlp-qy-shine{0%{background-position:130% 0}55%,100%{background-position:-130% 0}}\n@keyframes dlp-qy-flick{0%,86%,100%{opacity:1}87%{opacity:.2}89%{opacity:1}91%{opacity:.4}}\n@keyframes dlp-qy-rise{0%{transform:translateY(0);opacity:0}20%{opacity:.9}100%{transform:translateY(-220px);opacity:0}}\n@keyframes dlp-qy-beat{0%,100%{opacity:.3}12%{opacity:1}24%{opacity:.45}36%{opacity:.85}}\n@keyframes dlp-qy-gl{0%,80%,100%{transform:none;opacity:0}82%{transform:translateX(-4px);opacity:.6}86%{transform:translateX(3px);opacity:.5}}\n@keyframes dlp-qy-flip{0%{transform:rotateX(90deg);filter:brightness(3)}100%{transform:none}}\n@keyframes dlp-qy-glow{0%{letter-spacing:.4em;opacity:0}100%{opacity:1}}\n@keyframes dlp-qy-snapL{0%{transform:none;opacity:1}30%{transform:translateX(-2px);opacity:1}}\n@keyframes dlp-qy-snapR{0%{transform:none;opacity:1}30%{transform:translateX(2px);opacity:1}}\n@keyframes dlp-qy-dawn{0%,40%{opacity:0}}\n@keyframes dlp-qy-crack{from{stroke-dashoffset:600}}\n@keyframes dlp-qy-end{0%,30%{filter:brightness(0)}34%{filter:brightness(2.5)}40%{filter:brightness(.4)}100%{filter:none}}\n@keyframes dlp-qy-sweep{from{clip-path:inset(0 100% 0 0)}}\n[data-dlp-motion=\"full\"] .dlp-qy-line[data-tier=\"彩\"] .dlp-qy-gl{animation:dlp-qy-hue 3s linear infinite}\n[data-dlp-motion=\"full\"] .dlp-qy-line[data-tier=\"彩\"] b{animation:dlp-qy-flow 4s linear infinite}\n[data-dlp-motion=\"full\"] .dlp-qy-line[data-tier=\"金\"]::after{animation:dlp-qy-shine 4.4s var(--qy-ease) infinite}\n[data-dlp-motion=\"full\"] .dlp-qy-line[data-tier=\"绝\"] b{animation:dlp-qy-flick 3.4s steps(1) infinite}\n[data-dlp-motion=\"full\"] .dlp-qy-line[data-play]{animation:dlp-qy-sweep .7s var(--qy-ease) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-motion=\"full\"] .dlp-qy-col s{animation:dlp-qy-rise 2.6s var(--d) linear infinite}\n[data-dlp-motion=\"full\"] .dlp-qy-up[data-play] .dlp-qy-chip.to{animation:dlp-qy-flip .9s var(--qy-snap) both;animation-delay:calc(var(--dlp-t,0s) + .3s)}\n[data-dlp-motion=\"full\"] .dlp-qy-up[data-play] .dlp-qy-t{animation:dlp-qy-glow 1.4s ease-out both;animation-delay:calc(var(--dlp-t,0s) + .6s)}\n[data-dlp-motion=\"full\"] .dlp-qy-fix[data-play] .dlp-qy-chain .l{animation:dlp-qy-snapL 1.2s var(--qy-snap) both;animation-delay:calc(var(--dlp-t,0s) + .3s)}\n[data-dlp-motion=\"full\"] .dlp-qy-fix[data-play] .dlp-qy-chain .r{animation:dlp-qy-snapR 1.2s var(--qy-snap) both;animation-delay:calc(var(--dlp-t,0s) + .3s)}\n[data-dlp-motion=\"full\"] .dlp-qy-fix[data-play]::before{animation:dlp-qy-dawn 2.4s ease-out both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-motion=\"full\"] .dlp-qy-omen::before{animation:dlp-qy-beat 1.8s ease-in-out infinite}\n[data-dlp-motion=\"full\"] .dlp-qy-omen[data-stage=\"2\"]::before{animation-duration:.85s}\n[data-dlp-motion=\"full\"] .dlp-qy-omen[data-stage=\"2\"] .dlp-qy-t::before{animation:dlp-qy-gl 2.6s steps(1) infinite}\n[data-dlp-motion=\"full\"] .dlp-qy-omen[data-stage=\"2\"] .dlp-qy-t::after{animation:dlp-qy-gl 2.2s steps(1) infinite reverse}\n[data-dlp-motion=\"full\"] .dlp-qy-omen[data-play] .dlp-qy-crack path{animation:dlp-qy-crack 1.2s var(--qy-snap) both;animation-delay:calc(var(--dlp-t,0s) + .2s)}\n[data-dlp-motion=\"full\"] .dlp-qy-end[data-play]{animation:dlp-qy-end 1.6s ease-out both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-motion=\"reduced\"] .dlp-qy[data-play]{animation:dlp-fade .3s ease-out both}\n@media (prefers-reduced-motion:reduce){[data-dlp-theme] .dlp-qy,[data-dlp-theme] .dlp-qy *,[data-dlp-theme] .dlp-qy::before,[data-dlp-theme] .dlp-qy::after,[data-dlp-theme] .dlp-qy *::before,[data-dlp-theme] .dlp-qy *::after{animation:none !important}}\n@container dlp (max-width:520px){\n  .dlp-qy-blk{padding:.9em .9em .8em}\n  .dlp-qy-t{font-size:1.4em}\n  .dlp-qy-omen .dlp-qy-t{font-size:1.6em;letter-spacing:.3em}\n  .dlp-qy-st i{padding:2px 5px}\n  .dlp-qy-end{padding:1.2em 1em 1em}\n}\n\n/* 窄屏（手机）：头像 56，幕签把幕号挪到下面，技能卡的徽记缩小 */\n@container dlp (max-width:520px){\n  .dlp-say{--dlp-face:56px;gap:.6em}\n  .dlp-story{grid-template-columns:auto minmax(0,1fr);padding:.6em .8em}\n  .dlp-st-no{grid-column:2;text-align:left;display:flex;gap:.6em;align-items:baseline}\n  .dlp-skill{gap:.2em .75em;padding:.65em .8em}\n  .dlp-sk-em{width:4.2em;height:4.2em}\n  .dlp-sc-tag{max-width:84%}\n}";
const PROSE_CODE = "// 斗罗魂环色板：魂环颜色（变量里的 魂环颜色）→ 实际画出来的颜色。ZOD、状态栏、正文、小手机共用这一份。\n// 规则：\n//   1 变量里写了 魂环颜色 就按它画；没写（null）按年限：十年白、百年黄、千年紫、万年黑、十万年红（金纹）、百万年金。\n//   2 按年限画时，带内越往上颜色越深；越接近下一档，越透出下一档的颜色（九万九千年＝黑里发红）。\n//   3 颜色是开放的：先查命名色（含别名），查不到就按字拆（“暗紫金”＝暗紫＋金），也认 #RRGGBB 和 #A>#B 渐变；\n//      实在认不出就按名字算一个固定颜色，同一个名字永远是同一种色。\n// 没有任何依赖；构建时原样拼进各脚本，样稿页直接 <script src> 引它。\n// eslint-disable-next-line no-unused-vars\nfunction createRingPalette() {\n  'use strict';\n  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n  const hex2rgb = (x) => { const n = parseInt(String(x).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };\n  const rgb2hex = (a) => '#' + a.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();\n  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };\n  const lighten = (c, t) => mix(c, '#FFFFFF', t);\n  const darken = (c, t) => mix(c, '#000000', t);\n  function luminance(x) {\n    const [r, g, b] = hex2rgb(x).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });\n    return 0.2126 * r + 0.7152 * g + 0.0722 * b;\n  }\n  function hsl(h, s, l) {\n    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;\n    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);\n    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));\n    return rgb2hex([f(0) * 255, f(8) * 255, f(4) * 255]);\n  }\n  const hash = (s) => { let x = 2166136261; for (const ch of String(s)) { x ^= ch.codePointAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };\n\n  // 年限色带：[名, 下限, 带内最浅, 带内最深]\n  const BANDS = [['白', 10, '#F4F1EA', '#CFC8B8'], ['黄', 100, '#F2D46B', '#C08A17'], ['紫', 1000, '#B08AE0', '#4E2585'], ['黑', 1e4, '#45434B', '#0D0C10'], ['红', 1e5, '#C8323A', '#6E0F16'], ['金', 1e6, '#F0CF6A', '#B8891F']];\n  const BAND_NAMES = BANDS.map((b) => b[0]);\n  const bandIndex = (y) => { let i = 0; while (i < BANDS.length - 1 && y >= BANDS[i + 1][1]) i += 1; return i; };\n  const bandOf = (y) => BANDS[bandIndex(y)][0];\n\n  // 命名色：s 色组（第一个是主色）；gold 金纹道数；rainbow 彩色流转；shimmer 神光；note 谁用（写进提示词）\n  const NAMED = {\n    彩色: { s: ['#FF5A5F', '#FFB341', '#FFE45C', '#5FD88A', '#3FC1F0', '#6C7BFF', '#D96BFF'], rainbow: true, note: '龙神（五彩斑斓、流转）' },\n    淡金: { s: ['#F3E7BE', '#D9DEE6', '#EAD9A0'], note: '银龙王（淡金带银）' },\n    红金: { s: ['#C21F2E', '#E8B04A'], gold: 3, note: '修罗神' },\n    蓝金: { s: ['#2B74C9', '#E8C25A'], gold: 3, note: '海神' },\n    紫金: { s: ['#6A34A8', '#E2B84E'], gold: 3, note: '罗刹神' },\n    绿: { s: ['#5ACB75', '#2C9A55'], note: '生命魂环' },\n    玫瑰金: { s: ['#E8A090', '#C97668', '#F0C98A'], note: '三眼金猊' },\n    灰: { s: ['#A3A6AC', '#5E6168'], note: '伊莱克斯（死灵）' },\n    冰蓝: { s: ['#C4EEFF', '#5BB4E5'], note: '冰属性' },\n    绿金: { s: ['#5E9E3A', '#E2C35A'], gold: 3, note: '' },\n    蓝银: { s: ['#3576C8', '#D3DDE8'], note: '蓝银皇' },\n    金银: { s: ['#E8C25A', '#DCE1E8'], note: '金银双龙' },\n    冰火: { s: ['#7FD3FF', '#FF6A3D'], note: '冰火两仪' },\n    琉璃: { s: ['#A6EBFF', '#E9B8FF', '#FFE5A6', '#B8FFD9'], note: '七宝琉璃' },\n    极光: { s: ['#3BF0C0', '#47A6FF', '#9A6BFF'], note: '' },\n    星空: { s: ['#232870', '#6A5CE0', '#D6D8FF'], note: '' },\n    神金: { s: ['#FFF3C8', '#E8C25A', '#FFF3C8'], shimmer: true, note: '神级魂环' },\n    橙金: { s: ['#F0A030', '#E8C25A'], note: '凶兽魂环' },\n    白金: { s: ['#FAF6EA', '#E6CF8C'], note: '' },\n    黑金: { s: ['#1A171D', '#D4AB4C'], gold: 3, note: '' },\n    黑红: { s: ['#141116', '#A3121F'], note: '' },\n    暗金: { s: ['#A9852F', '#6E5418'], note: '' },\n    暗赤金: { s: ['#7A2A1C', '#C9953E'], gold: 3, note: '' },\n    银: { s: ['#E6EAEF', '#A9B1BC'], note: '' },\n    血红: { s: ['#A3101F', '#5C0710'], note: '' },\n    青: { s: ['#3CC4B3', '#1C7F75'], note: '' },\n    碧: { s: ['#4FCB9F', '#1F8F78'], note: '' },\n    粉: { s: ['#F9BCD5', '#E07AA6'], note: '' },\n    蓝: { s: ['#4A8BE0', '#2456A6'], note: '' },\n    橙: { s: ['#F7A445', '#D06A16'], note: '' },\n    紫红: { s: ['#9A2E86', '#D84A72'], note: '' },\n    幽蓝: { s: ['#21407F', '#5584E0'], note: '' },\n    雷紫: { s: ['#7C5CFF', '#CBBDFF'], note: '' },\n    墨: { s: ['#1D1C22', '#3E3C47'], note: '' },\n  };\n  // 别名 → 命名色或年限色\n  const ALIAS = {\n    龙神: '彩色', 七彩: '彩色', 五彩: '彩色', 彩虹: '彩色', 五彩斑斓: '彩色', 斑斓: '彩色', 炫彩: '彩色', 幻彩: '彩色', 虹: '彩色', 彩: '彩色',\n    银龙王: '淡金', 浅金: '淡金', 修罗: '红金', 修罗神: '红金', 金红: '红金', 海神: '蓝金', 金蓝: '蓝金', 罗刹: '紫金', 罗刹神: '紫金', 金紫: '紫金',\n    生命: '绿', 生命魂环: '绿', 三眼金猊: '玫瑰金', 伊莱克斯: '灰', 死灵: '灰', 死灵圣法神: '灰', 蓝银皇: '蓝银', 金绿: '绿金', 冰: '冰蓝',\n    七宝琉璃: '琉璃', 冰火两仪: '冰火', 金龙王: '金', 金银龙: '金银', 神级: '神金', 凶兽: '橙金', 红黑: '黑红', 赤金: '红金',\n    十年: '白', 百年: '黄', 千年: '紫', 万年: '黑', 十万年: '红', 百万年: '金',\n  };\n  const NULLISH = /^(无|没有|暂无|默认|按年限|年限色|正常|普通|null|undefined|none|—|-)?$/iu;\n  // 按字拆用的单色字（长的先认）；修饰字：淡浅亮明嫩 变浅，深暗沉浓重 变深\n  const TOKENS = Object.entries({\n    玫瑰: '#D9677F', 天青: '#7FC4C8', 琥珀: '#D9902A', 翡翠: '#2FA36B', 珊瑚: '#F07B6B', 胭脂: '#C2335A', 天蓝: '#6FB7F2', 海蓝: '#2A6FBF', 湖蓝: '#2F8FB8', 宝蓝: '#2747B8',\n    藏青: '#1F2E5A', 月白: '#E6EEF7', 象牙: '#F3EBD6', 薄荷: '#8FE3C0', 柠檬: '#F2E35A', 橄榄: '#7D8A2E', 酒红: '#7A1730', 樱: '#F5A3B8', 桃: '#F59AA0',\n    金: '#E8C25A', 银: '#CDD3DB', 红: '#C8323A', 赤: '#D93A2B', 朱: '#D4452E', 丹: '#D23A2A', 橙: '#F08A30', 黄: '#F2D46B', 绿: '#4FB05E', 翠: '#2FAF6A',\n    碧: '#2E9E86', 青: '#2FAFA0', 蓝: '#3F7FD9', 靛: '#3B3F9E', 紫: '#8A5BC4', 粉: '#F29CC0', 黑: '#1A191E', 墨: '#17161B', 玄: '#1C1A24', 白: '#F4F1EA',\n    雪: '#F7FBFF', 灰: '#8A8D93', 褐: '#8A5A3A', 棕: '#8A5A3A', 冰: '#A8E0F5', 霜: '#DCEFF7', 火: '#F26A2E', 炎: '#F2552E', 焰: '#FF7A30', 血: '#9E1020',\n    雷: '#9C8CFF', 电: '#B5A8FF', 光: '#FFF2B8', 星: '#7C7FE6', 月: '#E9E6D6', 日: '#F7B733', 夜: '#1E2140',\n  }).sort((a, b) => b[0].length - a[0].length);\n  const LIGHT_MOD = '淡浅亮明嫩', DARK_MOD = '深暗沉浓重';\n\n  // 写法归一：去空白、去“魂环”、去结尾的“色”，别名换成正名；空、“无”“默认”“按年限”返回 null\n  function normalize(v) {\n    if (v == null) return null;\n    let s = String(v).replace(/\\s+/gu, '');\n    if (NULLISH.test(s)) return null;\n    s = s.replace(/^魂环/u, '').replace(/魂环$/u, '');\n    const known = (x) => (NAMED[x] || BAND_NAMES.includes(x) ? x : ALIAS[x] || null);\n    if (known(s)) return known(s);\n    if (s.length > 1 && s.endsWith('色')) { const t = s.slice(0, -1); if (known(t)) return known(t); if (!/#/u.test(t)) s = t; }\n    return s || null;\n  }\n  function parse(name) {\n    const hex = String(name).match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/giu);\n    if (hex) return { s: hex.slice(0, 7).map((h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).toUpperCase()) };\n    if (/彩|虹|斑斓/u.test(name)) return { s: NAMED.彩色.s, rainbow: true };\n    const out = [];\n    let mod = 0;\n    for (let i = 0; i < name.length;) {\n      const ch = name[i];\n      if (LIGHT_MOD.includes(ch)) { mod = 1; i += 1; continue; }\n      if (DARK_MOD.includes(ch)) { mod = -1; i += 1; continue; }\n      const hit = TOKENS.find(([t]) => name.startsWith(t, i));\n      if (!hit) { i += 1; continue; }\n      out.push(mod > 0 ? lighten(hit[1], 0.38) : mod < 0 ? darken(hit[1], 0.38) : hit[1]);\n      mod = 0; i += hit[0].length;\n    }\n    if (out.length) return { s: out.slice(0, 7), gold: out.length > 1 && /金/u.test(name) ? 3 : 0 };\n    const h = hash(name) % 360;\n    return { s: [hsl(h, 62, 60), hsl(h + 38, 58, 40)] };\n  }\n\n  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);\n  // 一个魂环的完整外观\n  //   name 显示名；custom 是否来自变量里的魂环颜色；main 主色；stops 色组（≥1，按环一圈排）；second 第二色；\n  //   glow 光晕色（按年限时就是下一档的颜色）；hint 0–1，透出下一档的程度；gold 金纹道数；rainbow 彩色流转；shimmer 神光；dark/light 主色很深/很浅\n  function look(r) {\n    const ring = r || {};\n    const y = num(ring.年限);\n    const want = normalize(ring.魂环颜色 != null ? ring.魂环颜色 : ring.特殊色);\n    const band = y != null ? bandOf(Math.max(y, 10)) : null;\n    let o;\n    if (want && want !== band) {\n      const spec = NAMED[want] || (BAND_NAMES.includes(want) ? bandSpec(want) : parse(want));\n      const s = spec.s.slice();\n      let gold = spec.gold || 0;\n      if (gold && y != null && y >= 1e5) gold = Math.max(gold, Math.min(9, Math.floor(y / 1e5)));\n      o = { name: want, custom: true, main: s[0], stops: s, second: s[1] || s[0], glow: spec.glow || s[0], hint: 0, gold, rainbow: !!spec.rainbow, shimmer: !!spec.shimmer || !!ring.神级 };\n    } else if (!want && ring.神级) {\n      const s = NAMED.神金.s;\n      o = { name: '神级', custom: false, main: '#F3E2A6', stops: s, second: s[1], glow: '#FFE9A8', hint: 0, gold: 0, rainbow: false, shimmer: true };\n    } else if (!want && ring.凶兽) {\n      const c = mix('#F0A030', '#C8781A', y ? clamp(Math.log10(y) - 5, 0, 1) : 0.5);\n      o = { name: '橙金', custom: false, main: c, stops: [c, '#E8C25A'], second: '#E8C25A', glow: c, hint: 0, gold: 0, rainbow: false, shimmer: false };\n    } else {\n      o = yearLook(y);\n      if (o.name === '红') o.gold = num(ring.金纹) != null ? ring.金纹 : Math.floor((y || 0) / 1e5);\n    }\n    const L = luminance(o.main);\n    o.dark = L < 0.06; o.light = L > 0.7;\n    return o;\n  }\n  function bandSpec(name) {\n    const b = BANDS[BAND_NAMES.indexOf(name)];\n    return { s: [mix(b[2], b[3], 0.35)] };\n  }\n  function yearLook(y0) {\n    const y = Math.max(y0 == null ? 10 : y0, 10);\n    const i = bandIndex(y), [name, lo, light, deep] = BANDS[i];\n    const main = mix(light, deep, clamp(Math.log10(y / lo), 0, 1));\n    const o = { name, custom: false, main, stops: [main], second: main, glow: main, hint: 0, gold: 0, rainbow: false, shimmer: false };\n    if (i < BANDS.length - 1 && y0 != null) {\n      const k = Math.pow(clamp((y - lo) / (lo * 9), 0, 1), 1.6);\n      const next = BANDS[i + 1], nc = mix(next[2], next[3], 0.25);\n      if (k > 0.04) {\n        o.hint = k;\n        o.second = mix(main, nc, 0.15 + 0.7 * k);\n        o.glow = mix(main, nc, Math.min(1, 0.3 + k));\n        o.stops = [main, o.second];\n      }\n    }\n    return o;\n  }\n  // 名字的颜色（不看年限），给设置页、提示词色卡用\n  const swatch = (name) => look({ 魂环颜色: name, 年限: null });\n\n  // CSS 片段：linear 色带、conic 一圈、border4 四边（圆形边框上四段）\n  function linear(o, deg = 135) { const s = o.stops.length > 1 ? o.stops : [o.main, o.main]; return `linear-gradient(${deg}deg,${s.join(',')})`; }\n  function conic(o) { const s = o.stops.length > 1 ? o.stops : [o.main, o.main]; return `conic-gradient(from 0deg,${[...s, s[0]].join(',')})`; }\n  function border4(o) { const s = o.stops, n = s.length; return [0, 1, 2, 3].map((i) => (n === 2 ? s[i % 2] : s[Math.floor((i * n) / 4) % n])).join(' '); }\n  // SVG 渐变的停点：[[位置 0–1, 颜色]…]，首尾同色好让环上接缝不明显\n  function svgStops(o) {\n    const s = o.stops.length > 1 ? [...o.stops, o.stops[0]] : [o.main, o.main];\n    return s.map((c, i) => [i / (s.length - 1), c]);\n  }\n  const key = (o) => 'r' + hash(o.stops.join('') + (o.rainbow ? '~' : '')).toString(36);\n  const list = () => Object.entries(NAMED).map(([n, v]) => ({ name: n, note: v.note || '', stops: v.s.slice(), gold: v.gold || 0, rainbow: !!v.rainbow }));\n  const aliases = () => Object.assign({}, ALIAS);\n\n  return { BANDS: BANDS.map((b) => b.slice()), bandOf, normalize, look, swatch, linear, conic, border4, svgStops, key, list, aliases, mix, luminance };\n}\n\n/* 气运词条摘要：由 源码/build.py 从 词条库.json 与 气运扩充.json 摘出来，勿手改。\n * 变量里只存词条的效果、代价和各种条件；状态栏和正文要显示的简介、死劫三段预警（未显 / 将至 / 临头）按词条名在这里查。 */\nconst LUCK_NOTES = {\n \"位面钟灵\": {\"简介\":\"天地垂青，险局自有位面气数暗护\"},\n \"瑞兽临世\": {\"简介\":\"祥瑞汇身，滋养百兽且引动气数接引\"},\n \"众念归宗\": {\"简介\":\"亿兆香火念力回流，稳固神位根基\"},\n \"万劫不磨\": {\"简介\":\"筋骨百炼不崩，承受极限反噬而不毁\"},\n \"机缘天成\": {\"简介\":\"险地必逢奇遇，先人一步截得秘藏\"},\n \"逆命争锋\": {\"简介\":\"战意压服绝境，越级死斗每能破限\"},\n \"鸿运齐天\": {\"简介\":\"绝路常转奇遇，择宝探秘总占先机\"},\n \"绝处逢生\": {\"简介\":\"死局必留生门，每部危机关头险死还生\"},\n \"天命归心\": {\"简介\":\"自带领袖气象，易揽当世豪杰与势力拥戴\"},\n \"武魂通玄\": {\"简介\":\"武魂深藏蜕变潜能，易引二次觉醒与共鸣\"},\n \"双核天成\": {\"简介\":\"魂力自成气旋，凝聚双魂核反噬大减\"},\n \"凶兽真身\": {\"简介\":\"体藏远古凶兽霸血，渡劫与化形皆具奇威\"},\n \"神降无碍\": {\"简介\":\"深谙下界秩序，行走凡尘少受位面排斥\"},\n \"神考垂青\": {\"简介\":\"气息契合古神残意，极易引动高阶神考\"},\n \"以战养道\": {\"简介\":\"越战越勇，在棋逢对手的血斗中迅猛破境\"},\n \"器道神匠\": {\"简介\":\"锻造暗器与魂导器一点即通，成器易生灵性\"},\n \"灵台明镜\": {\"简介\":\"识海澄澈如镜，诸般幻魅难侵且洞穿虚妄\"},\n \"仙草圣体\": {\"简介\":\"百草相亲，服食天材地宝药力尽化底蕴\"},\n \"越限承环\": {\"简介\":\"经脉坚韧超常，吸收魂环年限上限大增\"},\n \"魂骨缘深\": {\"简介\":\"猎魂探秘易遇奇骨，融合顺遂成长更快\"},\n \"领域先觉\": {\"简介\":\"洞悉领域韵律，早年可触领域门槛\"},\n \"血脉压制\": {\"简介\":\"体蕴上位血脉威压，震慑同源兽武魂与魂兽\"},\n \"大器晚成\": {\"简介\":\"前半程厚积薄发，跨入高阶后破境如潮\"},\n \"以杀证道\": {\"简介\":\"杀气凝而不散，百战血火淬炼冰冷杀意\"},\n \"桃花照命\": {\"简介\":\"风仪出众红尘缘深，易与当世俊杰结宿缘\"},\n \"万兽共尊\": {\"简介\":\"天生林野王者威仪，百兽听调不犯领地\"},\n \"劫雷锻骨\": {\"简介\":\"引天劫雷霆洗炼筋骨，化生死劫为大造化\"},\n \"权柄余韵\": {\"简介\":\"神位权柄留痕绵长，所立赐福与封印难散\"},\n \"神装自孕\": {\"简介\":\"神装神器与神识相融，受损自愈并渐生妙用\"},\n \"燃血焚躯\": {\"简介\":\"绝境主动焚血换力，短时爆发惊世战力\"},\n \"名师引路\": {\"简介\":\"贵人缘深，歧路常逢隐世高人倾囊指点\"},\n \"精神海阔\": {\"简介\":\"识海辽阔浑厚，承载魂灵与神识蜕变极快\"},\n \"机关算尽\": {\"简介\":\"城府谋略深沉，擅设暗局借势制衡群雄\"},\n \"商海通神\": {\"简介\":\"鉴宝生财无往不利，以雄厚财力撬动资源\"},\n \"借势化力\": {\"简介\":\"招式圆转如水，善卸蛮力并引敌招反噬\"},\n \"潜影无踪\": {\"简介\":\"敛息藏形天成，潜伏刺探与遁逃堪称一绝\"},\n \"化形隐息\": {\"简介\":\"化形重修兽气尽敛，难被封号斗罗一眼看破\"},\n \"兽域天成\": {\"简介\":\"身契原生山海地利，主场作战威势大增\"},\n \"神识洞微\": {\"简介\":\"神识凝丝隐蔽探查，不易触怒同阶强者\"},\n \"百毒不侵\": {\"简介\":\"经脉奇异，凡俗剧毒迷烟难以伤及肺腑\"},\n \"天生神力\": {\"简介\":\"筋骨沉雄，未动魂力亦有裂石崩山之伟力\"},\n \"魂技精微\": {\"简介\":\"魂技收放极细，省力增效且擅分心变化\"},\n \"锻体如钢\": {\"简介\":\"皮膜筋骨如玄铁，最擅硬抗重击与持久血战\"},\n \"器阵奇才\": {\"简介\":\"精通机括阵纹，研习暗器魂导与斗铠事半功倍\"},\n \"巧舌如簧\": {\"简介\":\"辞令锋锐圆融，谈判离间与脱身皆凭口才\"},\n \"临危不乱\": {\"简介\":\"崩山于前色不变，死局之中思绪反更清明\"},\n \"丹药良相\": {\"简介\":\"辨草知性，服药食补皆能祛杂增效\"},\n \"疾风掠影\": {\"简介\":\"身法灵动迅疾，抢占先机与万里奔袭出众\"},\n \"世家底蕴\": {\"简介\":\"承古族隐脉遗泽，通晓秘闻并留旧日暗线\"},\n \"灵眸洞察\": {\"简介\":\"目力清明敏锐，善观魂力轨迹与伪装破绽\"},\n \"元素亲和\": {\"简介\":\"深受天地元素眷顾，同属性攻防如鱼得水\"},\n \"众星捧月\": {\"简介\":\"风采耀眼亲和力佳，公开场合极易脱颖而出\"},\n \"借花献佛\": {\"简介\":\"善观强敌相争，混战之中总能巧手渔利\"},\n \"逆境淬魂\": {\"简介\":\"身处高压绝地越挫越勇，苦修效率反胜寻常\"},\n \"灵药寻踪\": {\"简介\":\"嗅觉灵通，密林深谷易觅奇花异草与灵泉\"},\n \"香火常续\": {\"简介\":\"下界留有残庙遗民，细微香火绵延不断\"},\n \"冥想静心\": {\"简介\":\"入定极快，闹市荒野皆可安稳修习魂力\"},\n \"刀头舔血\": {\"简介\":\"久惯江湖凶险，对杀意暗算嗅觉极为敏锐\"},\n \"精打细算\": {\"简介\":\"理财经商眼光独到，买卖筹资绝不吃暗亏\"},\n \"体健如牛\": {\"简介\":\"精力充沛耐力悠长，长途奔走久战难倦\"},\n \"长辈偏爱\": {\"简介\":\"懂礼合眼缘，在宗门学院极易得前辈关照\"},\n \"魂兽亲和\": {\"简介\":\"气息温和纯净，非暴戾魂兽不易主动敌视\"},\n \"手巧心细\": {\"简介\":\"十指极稳，锻造铭刻与修配精密器物少失误\"},\n \"顺藤摸瓜\": {\"简介\":\"查案追凶直觉敏锐，总能揪出隐秘蛛丝马迹\"},\n \"义薄云天\": {\"简介\":\"重诺守信，结交豪客战友多肯两肋插刀\"},\n \"兵法通晓\": {\"简介\":\"善察战局地形，带队团战与布阵游刃有余\"},\n \"百步穿杨\": {\"简介\":\"手眼配合奇准，远程魂技与暗器指哪打哪\"},\n \"火候老辣\": {\"简介\":\"临阵稳守底牌、善抓空隙，极少冒进犯错\"},\n \"夜瞳遗脉\": {\"简介\":\"双瞳含微弱夜行血韵，入夜暗战视听清明\"},\n \"血气充盈\": {\"简介\":\"血脉气血炙热浑厚，抗寒抗邪且伤愈迅速\"},\n \"逢赌必赢\": {\"简介\":\"偏财手气极佳，抽签博弈险押常占上风\"},\n \"名门风范\": {\"简介\":\"举止贵气从容，初入权贵圈子便自得体面\"},\n \"兽语通心\": {\"简介\":\"辨懂百兽嘶鸣情绪，与异族交涉少生误会\"},\n \"神威敛尘\": {\"简介\":\"收尽九天神仪，混迹市井毫不显山露水\"},\n \"厨艺绝佳\": {\"简介\":\"灶台手艺一绝，一顿好饭便能拉近人心\"},\n \"酒量惊人\": {\"简介\":\"千杯不醉，酒桌最易套出豪客与守卫真言\"},\n \"市井百晓\": {\"简介\":\"混迹茶楼巷陌如鱼得水，风声传闻总先入耳\"},\n \"辨识矿石\": {\"简介\":\"懂金石成色纹理，买铁淘矿不易看走眼\"},\n \"早起精神\": {\"简介\":\"破晓醒来神清气爽，晨间修行格外专心\"},\n \"路痴克星\": {\"简介\":\"方向感奇准，密林暗道走过一次便不忘\"},\n \"面善无害\": {\"简介\":\"眉眼温和显憨厚，初见极易让人卸下防备\"},\n \"讨价还价\": {\"简介\":\"嘴甜善磨价，市集采买总能省币拿添头\"},\n \"笔墨传神\": {\"简介\":\"字迹清峻绘图工整，书信拜帖颇得体面\"},\n \"耳聪目明\": {\"简介\":\"五感微敏，隔墙轻语与林间细响易入耳中\"},\n \"皮糙肉厚\": {\"简介\":\"从小耐摔打，切磋擦撞多只留皮外青紫\"},\n \"小财常临\": {\"简介\":\"常撞零碎小便宜，钱包总不至彻底空空\"},\n \"水性极佳\": {\"简介\":\"入水如鱼，渡江涉海闭气潜行胜过常人\"},\n \"血脉温顺\": {\"简介\":\"血气魂力平和顺畅，极少与外力生排异\"},\n \"包扎利落\": {\"简介\":\"通晓外伤急救，危急时能先保伤员一口气\"},\n \"猫狗亲近\": {\"简介\":\"寻常鸟兽宠物见之欢喜，常能带路报些巧信\"},\n \"天煞孤星\": {\"简介\":\"克亲克友克良缘，亲近之人接连横祸不断\"},\n \"环噬之躯\": {\"简介\":\"每纳新环必生怨念反噬，修为愈高痛楚愈烈\"},\n \"毒脉反噬\": {\"简介\":\"剧毒倒灌肺腑，每逢阴雨子午钻心蚀骨\"},\n \"众叛亲离\": {\"简介\":\"天生招忌易遭背刺，难得大势力长久信任\"},\n \"位面厌弃\": {\"简介\":\"天地魂力排斥此身，苦修极慢且易惹天威\"},\n \"兽血招狩\": {\"简介\":\"周身隐散极品魂骨异香，沦为天下魂师活靶\"},\n \"神位生裂\": {\"简介\":\"神位暗藏旧伤裂隙，动用权柄即漏力反噬\"},\n \"心魔噬魂\": {\"简介\":\"识海暗蛰执念心魔，破境血战随时乱神\"},\n \"病骨支离\": {\"简介\":\"气血亏虚体魄极脆，畏重击且忌久战强攻\"},\n \"霉运缠身\": {\"简介\":\"百事横生枝节，好事多磨险事必撞正着\"},\n \"魂力漏斗\": {\"简介\":\"经脉蓄气不住，施技耗力暴增极易枯竭\"},\n \"煞气外露\": {\"简介\":\"眉宇透出凶煞之气，行至何处皆易惹大祸\"},\n \"血脉排斥\": {\"简介\":\"体内血脉孤傲排外，难容异源魂环与辅助\"},\n \"情劫噬心\": {\"简介\":\"动情即召惨变，挚爱必成立场死敌或反目\"},\n \"散财童子\": {\"简介\":\"财不聚手，资财奇珍到手必逢横祸破耗\"},\n \"残躯早夭\": {\"简介\":\"先天寿元断绝，二十四岁生辰气血枯竭\",\"预警\":[\"偶感胸口闷塞，晨起指尖冰凉，似有沉疴暗伏心脉深处。\",\"面色渐泛病态惨白，运功过剧偶咳血丝，生辰渐近寒意彻骨。\",\"二十四岁生辰钟响之际，丹田魂力倒卷枯竭，心脉如游丝将断，唯余一息抢救生机。\"]},\n \"早慧早折\": {\"简介\":\"锋芒过盛遭天忌，三十岁未登封号则魂海崩\",\"预警\":[\"深夜冥想偶闻颅内细微碎裂异响，次日醒来额角隐隐抽痛。\",\"识海裂痕时隐时现，催动高阶魂技易引一阵剧烈眩晕与耳鸣。\",\"三十岁生辰子夜，魂海如瓷龟裂倾塌，狂暴魂力即将撑碎识海夺命。\"]},\n \"宿敌索命\": {\"简介\":\"命中招惹绝世大敌，三载期满遭必杀围猎\",\"预警\":[\"暗中偶觉冰冷目光窥伺，黑市隐约流传针对主角的暗花悬赏。\",\"宿敌麾下精锐开始频频截杀试探，一封染血索命信已送至门前。\",\"三载劫期届满，宿敌亲身现身封死四面退路，必杀绝招直取主角首级。\"]},\n \"血债难偿\": {\"简介\":\"身背宗门级旧日血债，两年期满遭死士绝杀\",\"预警\":[\"街头偶遇神色怨毒的陌生人盯梢，陈年血案流言开始在坊间蔓延。\",\"接连两拨死士自爆截杀，血仇同盟已锁定主角常驻落脚之城。\",\"两年劫期已至，数名死士隐于人群骤然引爆必杀绝阵，烈火杀机四面合围。\"]},\n \"武魂崩解\": {\"简介\":\"武魂本源暗藏死裂，冲破大关随时反噬爆体\",\"预警\":[\"释放武魂时虚影偶有细颤，魂力输出忽强忽弱似藏隐滞。\",\"武魂表层浮现细密裂纹，逼近大关瓶颈时经脉灼痛宛若刀割。\",\"冲击大关最后一息，武魂轰然剧震倒卷全部魂力，肉身即将炸裂崩解。\"]},\n \"天劫倍至\": {\"简介\":\"魂兽大限提前且雷劫倍增，寻常渡劫必成飞灰\",\"预警\":[\"晴空无故响起沉闷雷鸣，体内修为年限偶生莫名躁动与窒息威压。\",\"栖身领地终日乌云压顶、紫电游走，周边魂兽惊恐逃离不敢近身。\",\"九霄劫云轰然合拢，灭世紫金劫雷撕裂天幕直劈天灵，唯留一线渡劫生路。\"]},\n \"神陨天罚\": {\"简介\":\"触神界忌讳或遭位面强排，一年半内降灭神罚\",\"预警\":[\"神位深处浮现一丝暗黑裂印，偶有冰冷杀意自虚空极高处扫过。\",\"神力流转屡遭无形锁链拉扯，苍穹隐现裁决异象死死锁定真身。\",\"五百四十日劫期已满，虚空裂开降下灭神血雷，神位剧震即将彻底崩碎。\"]},\n \"邪念夺舍\": {\"简介\":\"识海潜伏远古凶残残魂，一年期满强夺肉身\",\"预警\":[\"梦境频现陌生血腥记忆残片，醒来偶觉手脚片刻不听自己使唤。\",\"耳畔阴冷低语日夜不绝，重伤疲惫时眼底竟一闪而过诡异凶芒。\",\"一年劫期将满，残魂冲破识海壁垒化黑雾吞天，本我意识即将被彻底抹除。\"]},\n \"绝命死契\": {\"简介\":\"身缚古老违禁血契，逃避或违约即焚魂抹杀\",\"预警\":[\"胸口暗红契纹时隐时烫，宛若有一道冰冷视线昼夜盯紧一言一行。\",\"契纹蔓延至颈侧开始暗抽生机，警示严苛试炼与最后期限迫在眉睫。\",\"死契血光冲天引爆，血链贯穿经脉绞杀生机，唯有一搏破契或赴约方能活命。\"]},\n \"众怒公敌\": {\"简介\":\"因果招祸举世皆敌，大势交汇遭正邪合围必杀\",\"预警\":[\"坊间渐起抹黑主角的恶毒流言，原本中立的势力态度骤冷暗藏杀意。\",\"多方通缉令与高额悬赏贴满大城，四面眼线已开始封锁出城要道。\",\"风云突变之夜，正邪数位封号强敌齐至合围，绝杀大阵升空断绝一切退路。\"]},\n \"先天道胎\": {\"简介\":\"百脉自通契合天地至理，万法一触即融\"},\n \"紫气东来\": {\"简介\":\"鸿蒙紫气萦绕命宫，逢凶化吉且大势归心\"},\n \"太初龙髓\": {\"简介\":\"骨髓深藏一缕太古祖龙神韵，气血镇压万灵\"},\n \"万古兽祖\": {\"简介\":\"背负魂兽一族复兴气数，万兽共奉如神明\"},\n \"创世余泽\": {\"简介\":\"神魂沾染创世本源微光，神力生生不息\"},\n \"诸界道标\": {\"简介\":\"神识映照星海坐标，跨位面巡游无往不利\"},\n \"一剑破万法\": {\"简介\":\"锋芒纯粹无匹，以绝对锐意斩破繁复法则\"},\n \"轮回宿慧\": {\"简介\":\"灵魂深蕴百世磨砺底蕴，悟道破局超凡入圣\"},\n \"因果不沾\": {\"简介\":\"命数超脱尘网之外，推演诅咒与株连皆落空\"},\n \"混沌神魔躯\": {\"简介\":\"肉身兼容狂暴异种能量，吞吐百气皆化己用\"},\n \"生生造化体\": {\"简介\":\"体内暗涌无尽生命源泉，断骨重创顷刻回春\"},\n \"阴阳造化脉\": {\"简介\":\"血脉自成阴阳二气循环，极寒炽烈完美共济\"},\n \"神庭执律\": {\"简介\":\"言出隐合天宪威严，裁决邪祟与叛逆势如破竹\"},\n \"诸天奇缘客\": {\"简介\":\"命格偶通域外气数，易得跨界奇珍与异法点拨\"},\n \"无垢琉璃心\": {\"简介\":\"道心澄明纤尘不染，万般心魔邪祟触之自焚\"},\n \"帝皇祥云\": {\"简介\":\"气血交织命运祥云，趋吉避凶且血脉返祖不息\"},\n \"星海霸主命\": {\"简介\":\"气魄吞吐星河万里，统舰征伐与开疆无往不利\"},\n \"太虚古神体\": {\"简介\":\"体魄契合宇宙虚空本源，横渡绝域肉身不朽\"},\n \"剑心通明\": {\"简介\":\"心意澄澈如百炼青锋，兵刃攻伐感悟一日千里\"},\n \"九转玄功体\": {\"简介\":\"每一次破境宛若重锻筋骨，体魄气血层层暴涨\"},\n \"丹道宗师\": {\"简介\":\"深谙药理火候玄机，炼丹制药成色冠绝当世\"},\n \"阵锁乾坤\": {\"简介\":\"胸罗奇门阵道枢机，破禁困敌皆在谈笑之间\"},\n \"古兽返祖\": {\"简介\":\"体藏稀薄远古神兽遗脉，修为愈深真血愈醒\"},\n \"山海共主\": {\"简介\":\"兼具山林与瀚海霸主气度，水陆百族皆愿归心\"},\n \"伴生灵宝\": {\"简介\":\"降生或成道时伴生奇物胚胎，随主同修共长\"},\n \"神火铸魂\": {\"简介\":\"神魂经纯粹神火千锤百炼，凝练坚韧远胜同阶\"},\n \"神界星枢\": {\"简介\":\"命数与神界中枢隐隐呼应，最擅统筹大局调配元力\"},\n \"跨界神游\": {\"简介\":\"擅借虚空缝隙投射神念，洞察万界风起云涌\"},\n \"雷火金身\": {\"简介\":\"筋骨亲和狂暴雷火，越是酷烈轰击越能淬炼真身\"},\n \"天机一线\": {\"简介\":\"危局迷雾之中总现灵光，直指唯一破局生路\"},\n \"斗铠天成\": {\"简介\":\"血脉气机与有灵合金天然交融，斗铠温养神速\"},\n \"魂灵共主\": {\"简介\":\"识海温厚极具感召，高阶魂兽甘愿化灵生死相随\"},\n \"吞天噬元\": {\"简介\":\"血脉暗蕴归墟鲸吞之性，可化敌方散逸能量补己\"},\n \"浩然正气\": {\"简介\":\"胸养天地至刚浩然之气，诸邪辟易万鬼莫侵\"},\n \"太阴冰魄\": {\"简介\":\"血脉流淌太阴清冷本源，冰寒控场臻至极致门槛\"},\n \"大日金乌脉\": {\"简介\":\"体内奔涌煌煌大日真火，焚邪破障霸烈无双\"},\n \"国士无双\": {\"简介\":\"才略气度折服庙堂，极易获一国或联邦倾力托举\"},\n \"虚空行者\": {\"简介\":\"体魄亲和空间涟漪，瞬移闪避与破空潜行天成\"},\n \"血海不枯\": {\"简介\":\"脏腑造血生机磅礴如海，持久鏖战越打越盛\"},\n \"星舰统帅\": {\"简介\":\"天生的立体星战大脑，驾舰统群洞察全局死角\"},\n \"音律入圣\": {\"简介\":\"琴箫歌咏皆载神韵，既能抚平道心亦可乱敌神魂\"},\n \"万法归宗眼\": {\"简介\":\"双瞳直窥能量流转本质，拆招破技快人一步\"},\n \"气吞万里\": {\"简介\":\"王者霸气浑然天成，正面对决先夺敌方三分胆魄\"},\n \"福地洞天主\": {\"简介\":\"命数易掌一方秘境宝地，坐拥源源不断修行资粮\"},\n \"法言天宪\": {\"简介\":\"神念吐字暗引天地律令，一言既出法则随行\"},\n \"不屈战魂\": {\"简介\":\"伤势愈重斗志愈炽，绝不向任何强权威压跪伏\"},\n \"天锻雷感\": {\"简介\":\"落锤深合金属脉搏，沟通元素法则事半功倍\"},\n \"深海霸血\": {\"简介\":\"流淌远洋顶级霸主血统，瀚海深渊皆为主场\"},\n \"净渊圣芒\": {\"简介\":\"气血魂力自带涤秽微芒，专克异界吞噬魔物\"},\n \"御剑乘风\": {\"简介\":\"深得蜀山修真御器之妙，千里飞剑取敌要害\"},\n \"双甲奇才\": {\"简介\":\"精擅斗铠与重型机甲联动，双甲流操控出神入化\"},\n \"暗器百解\": {\"简介\":\"手法暗器与机括拆装炉火纯青，诡道奇袭防不胜防\"},\n \"古树亲眷\": {\"简介\":\"气息深得神木古树喜爱，沐浴生命本源厚赐\"},\n \"龙威凛然\": {\"简介\":\"血脉透出纯正真龙威严，龙族秘境与大比占尽先机\"},\n \"神官巡天\": {\"简介\":\"恪守天条巡狩星域，追缉叛神与整肃位面老练果决\"},\n \"神厨百味\": {\"简介\":\"以厨入道融七情于刀火，珍馐一席可动封号诸神\"},\n \"紫极神瞳\": {\"简介\":\"双目朝纳紫气凝练神光，堪破迷妄兼修瞳术绝杀\"},\n \"玄玉百毒手\": {\"简介\":\"双掌温润如玄玉坚不可摧，隔绝剧毒寒热侵袭\"},\n \"赌石天眼\": {\"简介\":\"神识触石即感内蕴宝光，原石盲盒切涨十拿九稳\"},\n \"泰坦巨力脉\": {\"简介\":\"承袭大地泰坦神猿血韵，掌控重力且拳碎山岳\"},\n \"凤凰涅槃血\": {\"简介\":\"血脉深藏浴火重生灵性，绝境重创反引真火蜕变\"},\n \"幽冥鬼影步\": {\"简介\":\"踝骨奇轻身形飘忽如鬼魅，贴身游斗难觅真身\"},\n \"星相占卜师\": {\"简介\":\"仰观星象俯察气机，善引星光之力辅助控场\"},\n \"魂导炮神\": {\"简介\":\"精通重型魂导火炮阵列，火力倾泻精准而狂暴\"},\n \"皇族贵胄\": {\"简介\":\"天生帝王将相龙虎气派，统御臣属与联姻结盟极顺\"},\n \"百战宿将\": {\"简介\":\"尸山血海磨出铁血统帅命，治军守城稳若泰山\"},\n \"兽神赐印\": {\"简介\":\"身怀顶级凶兽善意烙印，出入兽域获大佬照拂\"},\n \"符箓奇门\": {\"简介\":\"通晓封存能量于玉符灵纸之术，临敌底牌层出不穷\"},\n \"冰肌玉骨\": {\"简介\":\"肌骨莹润无垢不留疤痕，驻颜抗毒且经脉通透\"},\n \"狂战血怒\": {\"简介\":\"战血一沸痛感顿消，攻速与撕裂力随血气节节攀升\"},\n \"灵植催生\": {\"简介\":\"指尖流溢温和生机，培育灵草仙植年份增长飞快\"},\n \"海魂亲眷\": {\"简介\":\"深获海洋气数眷顾，远航渡海风平浪静奇遇频生\"},\n \"神念分身\": {\"简介\":\"识海精擅一念二分之术，双线行事探险稳妥无比\"},\n \"古墓寻幽\": {\"简介\":\"专通上古遗迹秘窟门道，避开绝杀禁制满载而归\"},\n \"重瞳破障\": {\"简介\":\"天生双瞳叠影异相，自带精神威慑与慢放视界\"},\n \"龙骑合契\": {\"简介\":\"与巨龙或顶级坐骑心灵相通，合体冲锋威震星海\"},\n \"星辰锻骨\": {\"简介\":\"骨骼暗合周天星斗节律，接引星光淬体坚韧非凡\"},\n \"七情入道\": {\"简介\":\"喜怒哀惧皆化精神锋芒，善引对手情绪失控破防\"},\n \"化腐为奇\": {\"简介\":\"擅从残篇废器中悟出妙用，冷门旧物到手即放异彩\"},\n \"凶威震煞\": {\"简介\":\"眸藏太古凶兽戾煞，一声怒吼震溃猎魂敌胆\"},\n \"信仰金身\": {\"简介\":\"体魄可聚万民敬仰愿力，化作金辉护盾抵御重创\"},\n \"隐宗少主\": {\"简介\":\"身承隐世秘宗衣钵气数，绝学护道底牌深厚\"},\n \"雷霆极速\": {\"简介\":\"神经反应快若奔雷掣电，先手突袭无人能及\"},\n \"元素剥离\": {\"简介\":\"天生掌控元素排斥律动，善瓦解敌方属性凝聚\"},\n \"机甲通灵\": {\"简介\":\"驾驭魂导机甲如使臂指，过载微操得心应手\"},\n \"辟谷清修\": {\"简介\":\"餐风饮露即可维持生机，绝境闭关不虑断粮\"},\n \"观气辨人\": {\"简介\":\"善察生灵气血善恶虚实，邪修伪装一眼看穿\"},\n \"敛魂假死\": {\"简介\":\"危急关头可锁死心脉生机，瞒过强敌借尸脱困\"},\n \"寒暑不侵\": {\"简介\":\"体温恒定气血自调，酷寒火山皆如履春郊\"},\n \"拟态亲和\": {\"简介\":\"极擅借拟态修炼场参悟，学院进修效率傲视同辈\"},\n \"星际领航\": {\"简介\":\"深通太空跃迁与乱流航道，星海远航稳避陨石暗涡\"},\n \"兽潮统御\": {\"简介\":\"咆哮号令极具威慑调度力，驱策群兽进退有度\"},\n \"蜕鳞换羽\": {\"简介\":\"每隔数载可褪旧甲生新鳞，祛除沉疴暗伤再添防御\"},\n \"神域园丁\": {\"简介\":\"打理神域仙植灵泉井井有条，自家洞府元力浓郁\"},\n \"神念织网\": {\"简介\":\"神识细密交织如天罗，防备潜入与隔空传音极佳\"},\n \"雷音叱咤\": {\"简介\":\"中气浑厚声若奔雷，吐气开声可震破幻术敌胆\"},\n \"剑丸暗藏\": {\"简介\":\"丹田温养一枚浓缩奇金剑丸，关键时刻暴起穿心\"},\n \"暗拍行家\": {\"简介\":\"熟稔各大拍场黑市规矩，匿名竞宝与销赃滴水不漏\"},\n \"龙血沸脉\": {\"简介\":\"体内流淌一缕躁动亚龙精血，爆发冲锋势如破竹\"},\n \"清风羽骨\": {\"简介\":\"骨骼中空轻韧似神禽，御风滑翔与高空变向极灵\"},\n \"百草医心\": {\"简介\":\"仁心精湛通晓经络医理，调理武魂暗伤妙手回春\"},\n \"铁壁守御\": {\"简介\":\"守势沉稳滴水不漏，护佑同伴时防御潜能倍增\"},\n \"福泽同袍\": {\"简介\":\"自带旺队祥和气场，与人组队历练伤亡少收获丰\"},\n \"宗门柱石\": {\"简介\":\"天生的宗门中流砥柱，处理宗务与传功育徒井然有序\"},\n \"破禁灵指\": {\"简介\":\"指尖触感敏锐绝伦，开锁破阵拆解机关弹指可成\"},\n \"血契共生\": {\"简介\":\"极擅缔结平等共生血契，人兽搭档休戚与共互哺修为\"},\n \"阴影亲和\": {\"简介\":\"血脉亲近幽暗角落，阴影之中疗伤隐匿俱得加成\"},\n \"雷霆淬脉\": {\"简介\":\"经脉内壁覆有微弱电弧，魂力奔涌迅猛且抗麻痹\"},\n \"古卷通译\": {\"简介\":\"博古通今善辨残碑密文，冷门秘辛一读即懂\"},\n \"军团荣耀\": {\"简介\":\"军旅气数亨通，投身边军舰队极易立功授勋\"},\n \"食铁奇胃\": {\"简介\":\"胃囊能熔炼稀有矿石金属，化金石精华为鳞爪锋芒\"},\n \"海渊潜行\": {\"简介\":\"适应深海幽暗水压，水下敛息猎杀无声无迹\"},\n \"清心寡欲\": {\"简介\":\"不为财色虚名所动，魅惑利诱与贪念陷阱皆无效\"},\n \"绝路奇兵\": {\"简介\":\"思维跳脱常规套路，逆境总出神鬼莫测奇招\"},\n \"斗天猎手\": {\"简介\":\"外勤任务嗅觉精准，清剿高危目标总获丰厚战利\"},\n \"风灵亲眷\": {\"简介\":\"周身常伴轻灵微风，听风辨位且箭术身法俱增\"},\n \"古器共鸣\": {\"简介\":\"易得蒙尘古器认主，激发前人遗留器魂余威\"},\n \"红颜知己\": {\"简介\":\"待人真挚温和，易得才女佳人或俊彦倾心相助\"},\n \"百脉俱通\": {\"简介\":\"奇经八脉天生宽阔顺畅，修习玄天功等内功极快\"},\n \"巡猎神卫\": {\"简介\":\"久经神界战阵操演，结阵攻防与追踪缉拿扎实老练\"},\n \"大地脉动\": {\"简介\":\"双足踏地即连山岳厚势，下盘稳固且借地回气\"},\n \"幻雾迷踪\": {\"简介\":\"善借云雾水汽布设迷障，困敌隐退皆有奇效\"},\n \"千锻好手\": {\"简介\":\"锤感扎实稳健，百锻千锻提纯稀有金属很少失手\"},\n \"军阵先锋\": {\"简介\":\"沙场冲锋悍勇果敢，率小队破阵极易振奋士气\"},\n \"星网高手\": {\"简介\":\"虚拟战网对战意识一流，无伤磨炼实战经验极快\"},\n \"冬眠养元\": {\"简介\":\"擅借沉眠收敛消耗，疗愈重伤并稳步积攒年限\"},\n \"捕猎好手\": {\"简介\":\"深谙荒野追踪伏击之道，下风潜伏一击必中\"},\n \"神祠守庙人\": {\"简介\":\"与古老神祇庙宇有旧缘，虔诚驻留易得微弱神眷\"},\n \"筋骨柔韧\": {\"简介\":\"关节韧带柔若无骨，卸力挣脱束缚极为灵巧\"},\n \"药浴固本\": {\"简介\":\"懂得配伍强身药汤，日积月累夯实低中阶体魄\"},\n \"航海弄潮\": {\"简介\":\"识海图通洋流风向，远洋乘船不晕不迷颇得船家敬重\"},\n \"硬甲护背\": {\"简介\":\"脊背皮骨隐含坚甲血统，防备背后偷袭能力出众\"},\n \"急智善变\": {\"简介\":\"脑筋转得飞快，盘问露馅或突发尴尬总能圆场\"},\n \"重诺轻财\": {\"简介\":\"待友慷慨从不斤斤计较，危急时总有人肯还人情\"},\n \"魂导巧修\": {\"简介\":\"精于魂导器与机甲战地抢修，省钱耐用故障极少\"},\n \"烈血抗寒\": {\"简介\":\"北境耐寒血统遗传，风雪天作战手脚绝不僵硬\"},\n \"草木隐身\": {\"简介\":\"气息贴合林间花草，伏于丛林几与草木同色\"},\n \"耐毒胃腑\": {\"简介\":\"肠胃消化霸道强健，生冷杂食与微毒浆果皆可果腹\"},\n \"守口如瓶\": {\"简介\":\"嘴严心稳重密信，酷刑逼供与套话皆撬不开牙关\"},\n \"善结脚夫\": {\"简介\":\"车行船帮与驿站熟人多，赶路运货快捷又省心\"},\n \"苦修不辍\": {\"简介\":\"耐得住十年寒窗寂寞，日复一日打磨基本功\"},\n \"善识良驹\": {\"简介\":\"懂相马驯兽之道，代步骑乘与战宠调教得心应手\"},\n \"神界闲云\": {\"简介\":\"不慕神权派系倾轧，诸神政争中常能超然免祸\"},\n \"巡山灵觉\": {\"简介\":\"对领地陌生气味与金属寒气敏感，提前避开猎魂队\"},\n \"同门师兄缘\": {\"简介\":\"初入师门便讨师兄师姐欢心，切磋喂招倾囊相授\"},\n \"善藏私房\": {\"简介\":\"狡兔三窟惯留后手，遇劫被擒亦保得住核心底牌\"},\n \"呼吸绵长\": {\"简介\":\"肺活量惊人换气极缓，高原缺氧与毒烟环境耐受佳\"},\n \"审时度势\": {\"简介\":\"拿捏进退火候极准，见势不妙撤退果断绝不死撑\"},\n \"利爪破甲\": {\"简介\":\"指爪骨质锋利坚硬，近身撕扯轻甲盾牌颇具穿透\"},\n \"微光治愈\": {\"简介\":\"血脉带一丝柔和暖意，轻伤擦撞与魂力透支恢复快\"},\n \"官道通行\": {\"简介\":\"文书路引齐全合规，过关入城少遭税吏城卫故意刁难\"},\n \"猎环吉星\": {\"简介\":\"入林猎魂手气颇顺，易遇属性对口且落单的魂兽\"},\n \"沉稳下盘\": {\"简介\":\"腰马合一桩功极稳，硬接冲撞不易踉跄跌倒\"},\n \"记仇笃定\": {\"简介\":\"吃亏暗算牢记心底，再战旧敌招招专打对方痛处\"},\n \"市集淘金\": {\"简介\":\"爱逛旧货地摊杂铺，偶尔能以铜币淘到真玩意\"},\n \"善解人意\": {\"简介\":\"察言观色温和体贴，安抚受挫同伴颇有一套\"},\n \"步履轻健\": {\"简介\":\"脚力好不磨脚泡，日行百里山路依旧利索\"},\n \"睡眠香甜\": {\"简介\":\"沾枕即着少做恶梦，短睡两个时辰便满血复活\"},\n \"识草采菇\": {\"简介\":\"认得山野常见菌果草药，荒野露宿不愁鲜食伤药\"},\n \"嗓音洪亮\": {\"简介\":\"说话清亮穿透力强，嘈杂闹市与战场喊话字字入耳\"},\n \"针线修补\": {\"简介\":\"手巧善缝衣甲皮具，破损劲装披风转眼补得妥帖\"},\n \"善钓鱼虾\": {\"简介\":\"临水垂钓从不空军，静心养性兼得鲜美水产\"},\n \"记性极佳\": {\"简介\":\"见过的人脸与听过的名字过目不忘，极少认错失礼\"},\n \"生火露营\": {\"简介\":\"阴雨天亦能拢起干柴旺火，扎营选址避风又防虫\"},\n \"孩童缘佳\": {\"简介\":\"村镇孩童见之亲切不惧，常从童言里听得真消息\"},\n \"善吹口哨\": {\"简介\":\"哨音清脆多变，林间暗号联络与唤宠极为顺手\"},\n \"皮毛光亮\": {\"简介\":\"鳞羽皮毛顺滑洁净不沾泥垢，卖相极佳讨喜\"},\n \"储食习性\": {\"简介\":\"爱在领地树洞石缝藏灵果，饥荒养伤不缺口粮\"},\n \"神侍谨严\": {\"简介\":\"通晓神界典仪礼数，值守神殿与传宣法旨从无差池\"},\n \"云海拾星\": {\"简介\":\"漫步神界云海边缘，偶能拾得凝结的念力碎晶\"},\n \"善熬药粥\": {\"简介\":\"慢火熬煮药米羹粥极养脾胃，病后初愈调养最宜\"},\n \"字正腔圆\": {\"简介\":\"通晓各国方言官话与贵族口音，异乡行走不露生分\"},\n \"手稳善射\": {\"简介\":\"端弩持枪手臂不晃，制式诸葛神弩与射线枪准头佳\"},\n \"耐晒抗风\": {\"简介\":\"久经风吹日晒皮实耐造，烈日戈壁与海风不伤皮肤\"},\n \"善算账目\": {\"简介\":\"心算飞快账目分明，打理小队经费与工坊收支零差错\"},\n \"牙齿坚利\": {\"简介\":\"齿口咬合力强且坚硬耐磨，啃骨撕皮毫不费劲\"},\n \"夜宿警醒\": {\"简介\":\"浅眠留三分耳目，房门轻撬或帐外异响立刻睁眼\"},\n \"顺路捎带\": {\"简介\":\"远行常遇顺风车船或同行商队，省脚力又添照应\"},\n \"工读生韧劲\": {\"简介\":\"出身寒微手脚勤快，半工半读不卑不亢反惹师长惜才\"},\n \"毛发御寒\": {\"简介\":\"绒毛细密厚实锁温，冰水浸身甩干即暖\"},\n \"善辨真伪\": {\"简介\":\"对假银币、劣质药散与假徽章眼尖手准，不受小骗\"},\n \"邻里和睦\": {\"简介\":\"落脚安家极有人缘，街坊宿友乐意帮忙看门望风\"},\n \"攀援灵巧\": {\"简介\":\"十指抓握有力，攀树翻墙登悬崖敏捷稳当\"},\n \"茶道静神\": {\"简介\":\"懂烹茶品茗雅趣，一盏清茶助人宁神叙话\"},\n \"微末善缘\": {\"简介\":\"随手施恩不图回报，日后偶得意外善果回响\"},\n \"温润嗓音\": {\"简介\":\"声线清润悦耳极具感染力，歌咏劝慰令人如沐春风\"},\n \"经脉淤塞\": {\"简介\":\"数处正经天生滞涩狭窄，运功提速如逆水行舟\"},\n \"厄难随行\": {\"简介\":\"落脚之处易生祸乱，平静小城亦会突发灾劫\"},\n \"天机蒙蔽\": {\"简介\":\"灵觉灰暗如蒙迷雾，秘境择路与局势押注常走偏\"},\n \"血脉枯竭\": {\"简介\":\"祖脉稀薄且逐年衰退，气血恢复迟缓后劲不足\"},\n \"神识蒙尘\": {\"简介\":\"识海笼罩灰暗尘翳，精神感知迟钝且易遭幻术趁虚\"},\n \"道心微瑕\": {\"简介\":\"昔年惨败或亏心旧事留痕，遇同源威压易生怯意\"},\n \"因果缠身\": {\"简介\":\"欠下多桩沉重人情旧账，每逢紧要关头必被催讨\"},\n \"走火隐患\": {\"简介\":\"体内异种魂力暗流冲突，急怒强攻易引真气逆行\"},\n \"狂兽失智\": {\"简介\":\"兽性凶戾压过灵智，受伤流血极易陷入敌我不分狂暴\"},\n \"器毁人伤\": {\"简介\":\"命格克器，随身兵刃魂导器与斗铠极易过载崩裂\"},\n \"下界反噬\": {\"简介\":\"位面法则极端排斥真身，稍动神威即引天雷反震\"},\n \"寒毒入髓\": {\"简介\":\"骨髓深伏万年阴寒陈毒，风雪入夜则四肢僵冷刺骨\"},\n \"贪食暴饮\": {\"简介\":\"气血代谢异常亢进，半日不进厚食便头昏力乏\"},\n \"化形破绽\": {\"简介\":\"化形重修难掩兽瞳鳞痕，情绪激荡即露魂兽马脚\"},\n \"香火断绝\": {\"简介\":\"下界道统覆灭信徒凋零，再无半分凡间念力供养\"},\n \"怀璧招贼\": {\"简介\":\"随身宝光难掩风声易走，偶得奇珍必引饿狼觊觎\"},\n \"孤高招忌\": {\"简介\":\"锋芒清傲不善逢迎，在学院官场极易遭权贵穿小鞋\"},\n \"杀孽缠心\": {\"简介\":\"手下亡魂怨气郁结眉心，夜深冥想常闻凄厉哭嚎\"},\n \"领地招灾\": {\"简介\":\"栖息巢穴总撞天灾人祸，难守一处安生百年老窝\"},\n \"冤魂索债\": {\"简介\":\"家族传承武魂背负先辈血孽，遇特定仇族必遭死磕\"},\n \"睡眠梦魇\": {\"简介\":\"入睡必堕光怪陆离凶梦，醒来精神倦怠冷汗淋漓\"},\n \"兽核自毁\": {\"简介\":\"体内兽核狂暴失衡，四载之内必引能量坍缩爆体\",\"预警\":[\"静卧时胸腹兽核偶发灼热悸动，吐纳气流夹杂紊乱火星。\",\"兽核裂响日夜清晰可闻，体表鳞毛下隐现失控溢出的刺目血芒。\",\"四载大限届满，兽核轰然向内坍缩狂暴炸裂，毁灭洪流瞬间吞没全身。\"]},\n \"神格凋零\": {\"简介\":\"神格本源持续枯萎剥落，两年期满跌落凡尘魂飞魄散\",\"预警\":[\"背后神环光晕偶有暗淡闪烁，指尖萦绕的法则丝线悄然断裂两根。\",\"神装表面灵光大片剥落，神格深处传出腐木朽坏般的死寂寒意。\",\"两载期满之刻，背后神环寸寸崩碎成烟，枯竭神魂即将彻底消散天地。\"]},\n \"时空迷失\": {\"简介\":\"身缠错乱时空裂痕，大限一至将被乱流强行扯入虚无\",\"预警\":[\"身影在日光下偶有刹那虚幻重影，手边小物无故消失于空。\",\"周身不时裂开漆黑细缝传出恐怖吸力，双足离地时常觉失重飘移。\",\"三载期满，狂暴时空乱流当头撕开巨口，无匹吸力欲将此身绞成虚无齑粉。\"]},\n \"五衰临身\": {\"简介\":\"修仙大劫天人五衰缠体，三十五岁生辰精气神尽绝\",\"预警\":[\"鬓角无故添上数缕枯白霜发，清晨吐纳偶觉胸中暮气沉沉。\",\"五衰败象渐显，随身灵草佩花数日即枯，周身生机急速流逝。\",\"三十五岁生辰降临，五脏六腑生机同时熄灭，血肉急速干瘪将化枯骨。\"]},\n \"原罪反噬\": {\"简介\":\"神魂沾染狂暴原罪恶念，失控期满沦为毁灭疯魔\",\"预警\":[\"神念深处常泛起无名妒火与暴怒，眼角偶掠过一抹妖异暗紫。\",\"原罪低语震耳欲聋，神力染上毁灭戾气，几番险些对亲近之人痛下杀手。\",\"九百日大限一到，原罪黑火彻底焚尽神智，执法审判雷光已自九天劈落。\"]},\n \"血脉石化\": {\"简介\":\"远古灰岩诅咒潜伏血脉，四肢逐寸僵硬终化顽石\",\"预警\":[\"夜半醒来觉指尖冰硬麻木，皮肤表层隐约浮现细小灰白石纹。\",\"小腿与前臂半数覆上沉重石壳，弯曲关节时发出刺耳摩擦脆响。\",\"二十八岁生辰至，灰白石斑瞬间爬满胸膛锁死心跳，整具躯体即将彻底化石。\"]},\n \"黑洞噬神\": {\"简介\":\"神核烙上宇宙黑洞引力印，神力外泄不止终被吞没\",\"预警\":[\"神核周围光线微微弯曲，吐纳间总觉有一股阴冷吸力暗扯本源。\",\"胸前浮现漆黑旋涡印记，周遭天地元力尚未入体便被扯碎吞没。\",\"黑洞死印全面坍缩爆发，恐怖引力将神躯寸寸扯向无底黑暗深渊。\"]},\n \"深渊寄宿\": {\"简介\":\"心脉暗种深渊位面魔种，破入高阶即破膛夺躯\",\"预警\":[\"心口皮肤下偶有黑气游走，斩杀生灵时魔种传出贪婪欢愉悸动。\",\"血液渐染诡异灰黑，梦中频见一百零八层深渊魔域的猩红呼唤。\",\"破关刹那魔种长出利刺撕裂心房，狂暴深渊魔气直冲脑海欲彻底抹杀意识。\"]},\n \"深红同化\": {\"简介\":\"血肉混入不死深红粒子，五百日内将被母体强行回收\",\"预警\":[\"指尖流出的鲜血隐现诡异暗红晶芒，耳畔偶闻遥远星空的母体呼唤。\",\"半边肩背血肉渐趋能量化，神智时常陷入吞噬万物的冰冷漠然。\",\"五百日大限已至，全身血肉骤然沸腾分解成猩红光雾，即将被隔空抽走湮灭。\"]},\n \"丹田碎裂\": {\"简介\":\"气海丹田曾受致命重创濒碎，两年内不补必废亡\",\"预警\":[\"小腹丹田常感隐隐坠痛，收功吐气时偶有一丝血腥味涌上喉头。\",\"丹田内魂力旋涡歪斜欲散，稍一提气便痛得冷汗湿透重衣。\",\"两年期满，丹田壁障轰然寸断，毕生魂力化作乱刃瞬间绞碎五脏生机。\"]},\n \"冰族天残\": {\"简介\":\"传承凄美极寒血脉诅咒，二十六岁本源冻绝而逝\",\"预警\":[\"每次收起武魂后指尖结霜久久不化，体温比常人低上数分。\",\"双眸与长发渐染霜雪惨白，心脉跳动微弱如冬夜残烛。\",\"二十六岁生辰落雪之刻，心头最后一滴热血凝成玄冰，生机彻底封冻。\"]},\n \"血月献祭\": {\"简介\":\"生辰八字被邪教大阵锁作祭品，一年半血月夜抽魂\",\"预警\":[\"每逢十五月圆便心慌气短，影子里偶尔多出一道扭曲血影。\",\"邪教追捕小队四处出没紧逼，眉心浮现洗不掉的暗红祭祀咒文。\",\"血月悬空大限夜，万里邪阵隔空锁死魂海，凄厉鬼爪正将神魂硬生生扯出躯壳。\"]},\n \"天魔解体\": {\"简介\":\"先祖曾施禁术遗祸血脉，四十岁气血逆爆解体\",\"预警\":[\"剧烈交手后皮肤下偶现蛛网状细碎血丝，久久难以消退。\",\"周身大穴时常鼓胀欲裂，稍一发力毛孔便渗出细密血珠。\",\"四十岁大限临头，全身气血如脱缰狂龙逆冲炸裂，肉身即将寸寸解体。\"]},\n \"猎神必杀\": {\"简介\":\"名字登上传灵或武魂殿必猎榜首，大成之日强者合围\",\"预警\":[\"栖息林区外围频现高阶探测魂导波与精锐斥候潜伏窥探痕迹。\",\"多座大城密调重型锁魂网与弑神重武器，合围铁桶正悄然收紧。\",\"雷劫刚散气血见底刹那，四面锁空大阵骤起，数道绝世杀招同时当头轰落。\"]},\n \"龙怨蚀骨\": {\"简介\":\"误染万龙墓地滔天死怨，三载不化则骨融魂销\",\"预警\":[\"阴冷之夜关节隐隐酸痛，耳边仿佛回荡着远古巨龙悲怆低吟。\",\"全身骨骼日渐轻脆剧痛，体表浮现灰败死气，寻常药石毫无起色。\",\"三年期满，万龙死怨化作黑炎自骨髓深处燃起，欲将浑身骸骨连同魂魄蚀尽。\"]},\n \"神考抹杀\": {\"简介\":\"误触残缺古神严苛黑考，逾期未过即降神雷抹杀\",\"预警\":[\"眉心暗金烙印偶发滚烫刺痛，脑海中回响冷漠无情的倒计催促。\",\"神考死印转为刺目血红，每次歇息皆受法则鞭挞，神魂摇摇欲坠。\",\"大限最后一刻已到，眉心血印轰然炸开，无情古神裁决之力直贯灵台抹杀。\"]},\n \"邪塔锁魂\": {\"简介\":\"一缕分魂曾落死神塔底，大劫发作主魂被强扯入塔\",\"预警\":[\"午夜惊醒偶觉胸膛空落，仿佛魂魄深处被一根无形细线遥遥拽动。\",\"识海缺口剧痛加剧，远处天际隐现惨白怨灵哀嚎与邪塔森冷吸力。\",\"招魂邪阵全力发动，无形铁链自虚空探出锁死主魂，欲将其彻底拽出识海吞没。\"]}\n};\n\n/* 斗罗正文本体：把一条 AI 回复里的幕签、转场、对白、技能签画成节点，并给人名上色。\n * 只管“文字 → 节点”，不碰酒馆；宿主（楼层脚本）负责取文字、取变量、把节点放进楼层。\n * 用法：DLProse.build(text, env) → 节点数组；DLProse.look(容器, { theme, motion, surface }) 给容器挂主题。\n * env = {\n *   format(text) → html        酒馆的正文排版（段落、引号上色等）\n *   stat                       这一层的 stat_data，没有就传 null\n *   acts                       { resolve({ arc 篇名, no 第几幕, title 幕名 }) → { known, part, arc, no, title, at, of } | null }，可省\n *   avatars                    头像库（window.DLAvatars），可省\n *   chosen                     状态栏设置里存的头像 { 全名: { src } 或 { pick } }，可省\n *   persona                    酒馆人设头像地址，主角没有别的图时用，可省\n *   playAt(key) → 秒 | null    这张技能卡的动画已经播了几秒；不该播返回 null\n *   floor                      楼层号，只用来给技能卡编 key\n * }\n */\n(function () {\n  'use strict';\n  const SVGNS = 'http://www.w3.org/2000/svg';\n  function setAttrs(el, attrs) {\n    for (const k in attrs || {}) {\n      const v = attrs[k];\n      if (v == null || v === false) continue;\n      if (k === 'class') el.setAttribute('class', v);\n      else if (k === 'text') el.textContent = v;\n      else if (k === 'style') { for (const p in v) if (v[p] != null) el.style.setProperty(p, v[p]); }\n      else el.setAttribute(k, v === true ? '' : v);\n    }\n  }\n  function add(el, kids) {\n    for (const c of kids.flat(Infinity)) {\n      if (c == null || c === false || c === '') continue;\n      el.append(c.nodeType ? c : document.createTextNode(String(c)));\n    }\n    return el;\n  }\n  const h = (tag, attrs, ...kids) => { const el = document.createElement(tag); setAttrs(el, attrs); return add(el, kids); };\n  const sv = (tag, attrs, ...kids) => { const el = document.createElementNS(SVGNS, tag); setAttrs(el, attrs); return add(el, kids); };\n  const f1 = (v) => +v.toFixed(1);\n  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n  const entries = (o) => Object.entries(o && typeof o === 'object' ? o : {});\n  const SEP = /[\\s·•・.\\-_]/u;\n\n  /* ═══════════════ 1. 数字、年限、魂环取色 ═══════════════ */\n  const DIGIT = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };\n  const UNIT = { 十: 10, 百: 100, 千: 1000 };\n  const half = (t) => String(t == null ? '' : t).replace(/[０-９]/gu, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));\n  // “三”“十二”“一万三千”“4.3万”“13000” → 数；认不出返回 null\n  function cnNumber(text) {\n    const s = half(text).replace(/[,，\\s]/gu, '');\n    if (!s) return null;\n    const m = /^(\\d+(?:\\.\\d+)?)(十万|百万|千万|万|千|百|亿)?$/u.exec(s);\n    if (m) return Math.round(parseFloat(m[1]) * ({ 百: 100, 千: 1e3, 万: 1e4, 十万: 1e5, 百万: 1e6, 千万: 1e7, 亿: 1e8 }[m[2]] || 1));\n    let total = 0, section = 0, num = 0;\n    for (const ch of s) {\n      if (ch in DIGIT) num = DIGIT[ch];\n      else if (ch in UNIT) { section += (num || 1) * UNIT[ch]; num = 0; }\n      else if (ch === '万') { total += (section + num || 1) * 1e4; section = 0; num = 0; }\n      else if (ch === '亿') { total = (total + section + num || 1) * 1e8; section = 0; num = 0; }\n      else return null;\n    }\n    return total + section + num;\n  }\n  const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];\n  const cnOrdinal = (n) => (n >= 1 && n <= 10 ? CN[n] : n > 10 && n < 20 ? '十' + CN[n - 10] : String(n));\n  // AI 补写的年限：“千年”“一万三千年”“约五万年魂环”“神级” → { years, god }\n  function yearsOf(text) {\n    const s = half(text).replace(/\\s+/gu, '');\n    if (!s) return null;\n    if (/神级|神赐/u.test(s)) return { years: null, god: true };\n    const m = /^(?:约|近|逾|超过|将近|大约)?([0-9.,，零〇一二两三四五六七八九十百千万亿]+)(?:余|多)?年/u.exec(s);\n    const n = m ? cnNumber(m[1]) : null;\n    return n ? { years: n, god: false } : null;\n  }\n  function fmtYears(n) {\n    if (n == null) return '';\n    if (n >= 1e4) return String(+(n / 1e4).toFixed(n % 1e4 ? 1 : 0)) + ' 万年';\n    return n.toLocaleString('en-US') + ' 年';\n  }\n\n  const hex2rgb = (x) => { const n = parseInt(x.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };\n  const rgb2hex = (a) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');\n  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };\n  function luminance(x) {\n    const [r, g, b] = hex2rgb(x).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });\n    return 0.2126 * r + 0.7152 * g + 0.0722 * b;\n  }\n  // 取色交给 共用/魂环色.js（与状态栏同一份；构建时拼在本体前面，样稿页用 <script src> 引）：\n  // 变量里的 魂环颜色 优先（开放取值、可多色），没写按年限，带内越往上越深、越接近下一档越透出下一档的颜色\n  const RP = createRingPalette();\n  const BAND_WORD = { 白: '十年', 黄: '百年', 紫: '千年', 黑: '万年', 红: '十万年', 金: '百万年' };\n  function ringLook(r) {\n    const y = r && typeof r.年限 === 'number' ? r.年限 : null;\n    const want = r ? (r.魂环颜色 != null ? r.魂环颜色 : r.特殊色) : null;\n    if (!r || (y == null && !want && !r.神级 && !r.凶兽)) return { color: null, gold: 0, band: '', dark: false, years: y, stops: [], glow: null, rainbow: false };\n    const o = RP.look(r);\n    const band = o.custom ? (/^#/u.test(o.name) ? '异色' : o.name + (/色$/u.test(o.name) ? '' : '色')) : o.name === '神级' ? '神级' : o.name === '橙金' ? '凶兽' : BAND_WORD[o.name] || o.name;\n    return { color: o.main, gold: o.gold, band, dark: o.dark, years: y, stops: o.stops, glow: o.hint > 0.15 ? o.glow : null, rainbow: o.rainbow };\n  }\n  // 多色环的描边：在这张徽记自己的 svg 里放一条斜向渐变\n  let gradSeq = 0;\n  function lookPaint(look, svg) {\n    if (!look || !look.color) return 'var(--dlp-line2)';\n    if (!svg || !look.stops || look.stops.length < 2) return look.color;\n    const id = 'dlp-rg' + ++gradSeq;\n    const g = sv('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 1 });\n    RP.svgStops({ stops: look.stops, main: look.color }).forEach(([t, c]) => g.append(sv('stop', { offset: t.toFixed(3), 'stop-color': c })));\n    let defs = svg.querySelector('defs');\n    if (!defs) { defs = sv('defs'); svg.prepend(defs); }\n    defs.append(g);\n    return `url(#${id})`;\n  }\n  const topRing = (rings) => rings.reduce((best, r) => {\n    const rank = (x) => (x.神级 ? 1e12 : x.凶兽 ? 1e10 : typeof x.年限 === 'number' ? x.年限 : x.魂环颜色 || x.特殊色 ? 1e9 : 0);\n    return !best || rank(r) >= rank(best) ? r : best;\n  }, null);\n\n  /* ═══════════════ 2. 拆分：文字 → 一串段（正文、幕签、转场、技能签、对白）。只认文字，不碰节点 ═══════════════ */\n  const TAGS = ['story', 'scene', 'skill'];\n  const TAG_OPEN = /<(story|scene|skill)\\s*>/giu;\n  // 名字里不能有的字：花括号、换行、引号、冒号逗号句号问叹号、尖括号等号斜杠\n  const NAME_BODY = '[^{}\\\\n「」『』“”\"\\'：:，,。！？!?<>=;/\\\\\\\\]{1,16}?';\n  // 名字后面可以跟一对括号写表情（表情差分，设计决定 §27.6）：{名字}(表情)「…」、{名字}(装扮·表情)「…」，全角括号也认\n  const MOOD_BODY = '[^()（）\\\\n「」『』“”\"\\'{}]{1,20}?';\n  const SAY_START = new RegExp(`^[ \\\\t]*\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}[ \\\\t]*(?:[(（]\\\\s*(${MOOD_BODY})\\\\s*[)）])?[ \\\\t]*[：:]?[ \\\\t]*(?=[「“\"『])`, 'u');\n  const NAME_ONLY = new RegExp(`^[ \\\\t]*\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}[ \\\\t]*(?:[(（][^()（）\\\\n「」『』“”\"'{}]{0,20}[)）]?)?[ \\\\t]*[：:]?[ \\\\t]*$`, 'u');\n  // 心声：<inner_voice name=\"角色全名\" mood=\"表情\">第一人称独白</inner_voice>；正写到半截的开标签先藏起来\n  const VOICE_OPEN = /<inner_voice\\b([^<>]*)>/giu;\n  const VOICE_HALF = /^<\\/?(?:i(?:n(?:n(?:e(?:r(?:_(?:v(?:o(?:i(?:c(?:e)?)?)?)?)?)?)?)?)?)?)?$|^<inner_voice\\b[^>\\n]*$/u;\n  const INLINE_NAME = `(?<!\\\\{)\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}(?!\\\\})`;\n  const CLOSE_OF = { '「': '」', '『': '』', '“': '”', '\"': '\"' };\n  const TRAILING = /^[\\s。．.，,、！!？?…—\\-~～）)]*$/u;\n  const NAME_LIMIT = 17;\n  const isName = (name) => /\\p{L}/u.test(String(name == null ? '' : name));\n\n  /* 块标签（叙事核心用）：别的脚本往主页面的 window.__DL_PROSE_BLOCKS__（一个 Map）里登记 标签名 → { render(段, 工具) }，\n   * 再派发 window 事件 dl-ext-changed。本体每次拆分时现读这张表，所以谁先加载都行；表里没有的标签照普通文字处理。\n   * 块从行首的 <标签> 开始，到 </标签> 结束；还没写到结束标签时一直算到末尾（closed 为 false，正在写）。\n   * render 收到 { type:'block', tag, inner, closed }，工具里有 h / sv（建节点）、sub(文字)（把块里的正文照常画成节点）、env。 */\n  function blockTable() {\n    const m = window.__DL_PROSE_BLOCKS__;\n    if (!(m && typeof m.get === 'function' && m.size)) return OWN_BLOCKS;\n    const all = new Map(OWN_BLOCKS);\n    for (const [tag, spec] of m) {\n      if (tag === '气运') continue; // 气运是主卡自己的，核心不能顶掉\n      if (tag === '结局' && spec && typeof spec.render === 'function') all.set(tag, { render: (part, kit) => (qyEnded(kit.env && kit.env.stat) ? qyEnding(part, kit) : spec.render(part, kit)) });\n      else all.set(tag, spec);\n    }\n    return all;\n  }\n\n  /* 气运（设计决定 §24.3、§24.8）：<气运> 和死劫应验的 <结局> 是主卡自带的块标签（气运在主变量里），拆法、画法接口和登记来的块一样。\n   * <气运>词条名｜一句话</气运> 画成一条命牌；整块（开头几行“词条｜…”“事件｜晋阶 / 化解 / 劫兆”）画成大块。品阶、效果、条件、倒计时取这一层的变量，\n   * 简介和死劫三段预警不在变量里，按词条名查 LUCK_NOTES（共用/气运摘要.js，构建时拼在本体前面）。\n   * <结局>：这一层 主角.气运.结局 写下了（死劫应验）画气运版；否则交给当前叙事核心登记的 <结局>；没选核心时也画气运版。 */\n  const QY_TN = { 彩: '彩阶', 金: '金阶', 红: '红阶', 紫: '紫阶', 黄: '黄阶', 白: '白阶', 厄: '厄运', 绝: '绝命' };\n  const QY_DOWN = { 彩: '金', 金: '红', 红: '紫', 紫: '黄', 黄: '白' };\n  const QY_OMEN = ['未显', '将至', '临头'];\n  const QY_HEAD = ['词条', '事件', '死因', '下手'];\n  const qyNote = (n) => {\n    try {\n      const dyn = window.__DL_LUCK__ && typeof window.__DL_LUCK__.notes === 'function' ? window.__DL_LUCK__.notes() : null;\n      if (dyn && dyn[n]) return dyn[n];\n    } catch (_) { /* ignore */ }\n    return (typeof LUCK_NOTES === 'object' && LUCK_NOTES && LUCK_NOTES[n]) || {};\n  };\n  const qyOf = (stat) => (stat && stat.主角 && stat.主角.气运 && typeof stat.主角.气运 === 'object' ? stat.主角.气运 : null);\n  const qyEntry = (stat, n) => { const q = qyOf(stat); return (q && q.词条 && typeof q.词条 === 'object' && q.词条[n]) || null; };\n  const qyEnded = (stat) => { const q = qyOf(stat); return !!(q && q.结局 && q.结局.已终结 === true); };\n  function qyHead(inner) {\n    const lines = String(inner || '').replace(/^\\s*\\n|\\n\\s*$/gu, '').split('\\n');\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i++) {\n      const m = /^\\s*([^｜|\\s]{1,4})\\s*[｜|]\\s*(.*)$/u.exec(lines[i]);\n      if (!m || !QY_HEAD.includes(m[1])) break;\n      meta[m[1]] = m[2].trim();\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n  // 入场：正文给了“已播几秒”就带 data-play 和负的延迟（同技能卡、核心块）\n  const qyPlay = (kit) => { const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null; return t == null ? {} : { 'data-play': true, style: { '--dlp-t': `-${t.toFixed(2)}s` } }; };\n  function qyBlock(part, kit) {\n    const stat = kit.env && kit.env.stat, raw = String(part.inner || '').trim(), writing = part.closed ? null : true;\n    const shell = (cls, tier, more) => Object.assign({ class: 'dlp dlp-qy ' + cls, 'data-tier': tier, 'data-writing': writing }, qyPlay(kit), more || {});\n    if (!raw.includes('\\n')) {\n      const cut = raw.search(/[｜|]/u);\n      const name = (cut < 0 ? raw : raw.slice(0, cut)).trim(), line = cut < 0 ? '' : raw.slice(cut + 1).trim();\n      const e = qyEntry(stat, name);\n      return h('div', shell('dlp-qy-line', (e && e.品阶) || '白'), h('i', { class: 'dlp-qy-gl', 'aria-hidden': 'true' }), h('b', { text: name }), line ? h('span', { text: line }) : null);\n    }\n    const { meta, body } = qyHead(raw);\n    const name = meta.词条 || '', e = qyEntry(stat, name);\n    const ev = meta.事件 || (e && e.死劫 ? '劫兆' : '');\n    const text = body ? h('div', { class: 'dlp-qy-body' }, kit.sub(body)) : null;\n    if (ev === '晋阶') {\n      const to = e && QY_TN[e.品阶] ? e.品阶 : null, from = to && QY_DOWN[to];\n      return h('section', shell('dlp-qy-blk dlp-qy-up', to || '金'),\n        h('i', { class: 'dlp-qy-col', 'aria-hidden': 'true' }, Array.from({ length: 14 }, (_, i) => h('s', { style: { '--x': (i * 41) % 100 + '%', '--d': (i * 0.23).toFixed(2) + 's' } }))),\n        h('header', null, h('span', { class: 'dlp-qy-k', text: '气运 · 晋阶' })),\n        from ? h('div', { class: 'dlp-qy-tr' }, h('span', { class: 'dlp-qy-chip', 'data-tier': from, text: QY_TN[from] }), h('i', { class: 'dlp-qy-arr', 'aria-hidden': 'true' }), h('span', { class: 'dlp-qy-chip to', 'data-tier': to, text: QY_TN[to] })) : null,\n        h('h4', { class: 'dlp-qy-t', text: name }),\n        e && e.效果 ? h('p', { class: 'dlp-qy-eff', text: e.效果 }) : null, text);\n    }\n    if (ev === '化解' || ev === '压制') {\n      const press = ev === '压制' || !!(e && e.状态 === '压制');\n      const links = (x0, flip) => [0, 1, 2, 3].map((i) => { const odd = (i % 2 === 1) !== flip; return sv('rect', { x: x0 + i * 22, y: odd ? 11 : 7, width: 26, height: odd ? 8 : 16 }); });\n      return h('section', shell('dlp-qy-blk dlp-qy-fix', (e && e.品阶) || '厄', { 'data-kind': press ? 'press' : 'free' }),\n        sv('svg', { class: 'dlp-qy-chain', viewBox: '0 0 200 30', 'aria-hidden': 'true' }, sv('g', { class: 'l' }, links(8, false)), sv('g', { class: 'r' }, links(104, true))),\n        h('header', null, h('span', { class: 'dlp-qy-k', text: press ? '气运 · 压制' : '气运 · 化解' })),\n        h('h4', { class: 'dlp-qy-t' }, press ? name : h('s', { text: name })),\n        e && e.化解 && e.化解.条件 ? h('p', { class: 'dlp-qy-eff', text: e.化解.条件 }) : null, text);\n    }\n    if (ev === '劫兆') {\n      const stage = e && e.死劫 && QY_OMEN.includes(e.死劫.劫兆) ? e.死劫.劫兆 : '将至', idx = QY_OMEN.indexOf(stage);\n      const warn = (qyNote(name).预警 || [])[idx] || '';\n      return h('section', shell('dlp-qy-blk dlp-qy-omen', (e && e.品阶) || '绝', { 'data-stage': String(idx) }),\n        sv('svg', { class: 'dlp-qy-crack', viewBox: '0 0 400 120', preserveAspectRatio: 'none', 'aria-hidden': 'true' },\n          sv('path', { d: 'M0 64 L60 58 L84 70 L130 52 L160 66 L210 48 L236 62 L300 50 L330 66 L400 56' }), sv('path', { d: 'M130 52 L138 30 L150 22M236 62 L246 86 L262 96M300 50 L310 34' })),\n        h('header', null, h('span', { class: 'dlp-qy-k', text: '气运 · 劫兆' }),\n          h('span', { class: 'dlp-qy-st' }, QY_OMEN.map((s, i) => h('i', { class: (i <= idx ? 'on' : '') + (i === idx ? ' cur' : '') || null, text: s })))),\n        h('h4', { class: 'dlp-qy-t', 'data-text': '劫兆' + stage, text: '劫兆' + stage }),\n        h('p', { class: 'dlp-qy-who' }, name, e && e.倒计时 != null ? [' · ', h('b', { text: e.倒计时 }), ' 天'] : null),\n        warn ? h('p', { class: 'dlp-qy-warn', text: warn }) : null, text,\n        idx === 2 ? h('p', { class: 'dlp-qy-hint', text: '化解：' + ((e && e.化解 && e.化解.条件) || '条件不明') }) : null);\n    }\n    // 认不出事件：按单行命牌的样子把块里的话画出来，内容不丢\n    return h('section', shell('dlp-qy-line', (e && e.品阶) || '白', { style: { display: 'block' } }), h('b', { text: name || '气运' }), text);\n  }\n  function qyEnding(part, kit) {\n    const { meta, body } = qyHead(part.inner);\n    const E = (qyOf(kit.env && kit.env.stat) || {}).结局 || {};\n    const rows = [['死因', meta.死因 || E.死因], ['下手', meta.下手 || E.下手]].filter(([, v]) => v);\n    return h('section', Object.assign({ class: 'dlp dlp-qy dlp-qy-blk dlp-qy-end', 'data-tier': '绝', 'data-writing': part.closed ? null : true }, qyPlay(kit)),\n      h('i', { class: 'dlp-qy-endc', 'aria-hidden': 'true' }),\n      h('header', null, h('span', { class: 'dlp-qy-k', text: '气运已尽' })),\n      h('h4', { class: 'dlp-qy-t' }, E.词条 || '死劫', h('small', { text: '应验' })),\n      rows.length ? h('dl', null, rows.map(([k, v]) => h('div', null, h('dt', { text: k }), h('dd', { text: v })))) : null,\n      body ? h('div', { class: 'dlp-qy-body' }, kit.sub(body)) : null,\n      part.closed ? h('p', { class: 'dlp-qy-endf', text: '此局已终，之后不再推进。' }) : null);\n  }\n  const OWN_BLOCKS = new Map([['气运', { render: qyBlock }], ['结局', { render: qyEnding }]]);\n  // 代码块与配对的非斗罗容器标签里的字换成空格（换行保留），找斗罗标签和对白时不会拆坏预设正则要匹配的标签块\n  const INLINE_HTML = new Set(['a', 'b', 'strong', 'i', 'em', 'u', 's', 'del', 'ins', 'mark', 'small', 'sub', 'sup', 'span', 'font', 'ruby', 'rt', 'rp', 'q', 'cite', 'abbr', 'kbd']);\n  const VOID_HTML = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'wbr', 'col', 'area', 'base', 'embed', 'param', 'source', 'track']);\n  const FOREIGN_TOK = /<(\\/?)([A-Za-z][\\w:-]{0,31}|[\\u4e00-\\u9fa5][\\w\\u4e00-\\u9fa5:-]{0,15})(?:\\s[^<>]*?)?(\\/?)>/gu;\n  function ownTagSet() {\n    const set = new Set(['story', 'scene', 'skill', 'content', 'updatevariable', 'inner_voice']);\n    const table = blockTable();\n    if (table) for (const k of table.keys()) if (typeof k === 'string' && k) set.add(k.toLowerCase());\n    return set;\n  }\n  function maskCode(text) {\n    const coded = String(text).replace(/(`{3,}|~{3,})[\\s\\S]*?(?:\\1|$)|`[^`\\n]*`/gu, (m) => m.replace(/[^\\n]/gu, ' '));\n    if (!coded.includes('<')) return coded;\n    const own = ownTagSet(), stack = [], spans = [];\n    FOREIGN_TOK.lastIndex = 0;\n    for (let m = FOREIGN_TOK.exec(coded); m; m = FOREIGN_TOK.exec(coded)) {\n      const closing = m[1] === '/', name = m[2].toLowerCase(), self = m[3] === '/';\n      if (self || own.has(name) || INLINE_HTML.has(name) || VOID_HTML.has(name)) continue;\n      if (!closing) { stack.push({ name, start: m.index }); continue; }\n      for (let k = stack.length - 1; k >= 0; k -= 1) {\n        if (stack[k].name !== name) continue;\n        spans.push([stack[k].start, m.index + m[0].length]);\n        stack.length = k;\n        break;\n      }\n    }\n    if (!spans.length) return coded;\n    spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);\n    let out = '', pos = 0;\n    for (const [s, e] of spans) {\n      if (e <= pos) continue;\n      if (s > pos) out += coded.slice(pos, s);\n      const from = Math.max(s, pos);\n      out += coded.slice(from, e).replace(/[^\\n]/gu, ' ');\n      pos = e;\n    }\n    return out + coded.slice(pos);\n  }\n  const escRe = (s) => String(s).replace(/[.*+?^${}()|[\\]\\\\]/gu, '\\\\$&');\n  function blockRanges(masked) {\n    const table = blockTable();\n    if (!table) return [];\n    const names = [...table.keys()].filter((t) => typeof t === 'string' && t);\n    if (!names.length) return [];\n    const open = new RegExp(`^[ \\\\t]*<(${names.map(escRe).join('|')})\\\\s*>`, 'gmu');\n    const out = [];\n    for (let m = open.exec(masked); m; m = open.exec(masked)) {\n      const tag = m[1], from = m.index + m[0].length;\n      const close = new RegExp(`</${escRe(tag)}\\\\s*>`, 'u').exec(masked.slice(from));\n      const innerEnd = close ? from + close.index : masked.length, end = close ? innerEnd + close[0].length : masked.length;\n      out.push({ start: m.index, from, innerEnd, end, tag, closed: !!close });\n      open.lastIndex = end;\n    }\n    return out;\n  }\n\n  // 正在写的半截：<sto、<ski、行首的 {名字、写完名字还没写到引号；返回要藏起来的位置，没有返回 -1\n  function pendingCut(masked) {\n    let cut = -1;\n    const lt = masked.lastIndexOf('<');\n    if (lt !== -1) {\n      const tail = masked.slice(lt).toLowerCase();\n      const table = blockTable(), tags = table ? TAGS.concat([...table.keys()]) : TAGS;\n      if (!tail.includes('>') && !/\\n/u.test(tail) && (tail === '<' || tail === '</' || tags.some((t) => `<${t}>`.startsWith(tail) || `</${t}>`.startsWith(tail)) || VOICE_HALF.test(tail))) cut = lt;\n    }\n    const brace = masked.lastIndexOf('{');\n    if (brace !== -1 && !/[}\\n]/u.test(masked.slice(brace)) && masked.length - brace <= NAME_LIMIT) cut = cut === -1 ? brace : Math.min(cut, brace);\n    const lineStart = masked.lastIndexOf('\\n') + 1;\n    const only = NAME_ONLY.exec(masked.slice(lineStart));\n    if (only && isName(only[1])) cut = cut === -1 ? lineStart : Math.min(cut, lineStart);\n    return cut;\n  }\n  function closeQuote(line, at) {\n    const open = line[at], close = CLOSE_OF[open];\n    let depth = 0;\n    for (let i = at; i < line.length; i++) {\n      const ch = line[i];\n      if (open === close) { if (i > at && ch === close) return i; }\n      else if (ch === open) depth++;\n      else if (ch === close && --depth === 0) return i;\n    }\n    return -1;\n  }\n  // 一行里从头开始的对白，一行写了几句就拆几句；剩下不是对白的字原样当正文\n  function sayLine(line, masked) {\n    const items = [];\n    let rest = line, restMasked = masked;\n    for (;;) {\n      const m = SAY_START.exec(restMasked);\n      if (!m || !isName(m[1])) break;\n      const quoteAt = m[0].length, end = closeQuote(restMasked, quoteAt);\n      items.push({ type: 'say', name: m[1].trim(), mood: (m[2] || '').trim(), speech: rest.slice(quoteAt + 1, end === -1 ? rest.length : end).trim(), closed: end !== -1 });\n      const after = end === -1 ? rest.length : end + 1;\n      rest = rest.slice(after); restMasked = restMasked.slice(after);\n    }\n    if (!items.length) return null;\n    if (!TRAILING.test(rest)) items.push({ type: 'text', text: rest.trim() });\n    return items;\n  }\n  function textParts(text, masked, out) {\n    let offset = 0;\n    for (const line of text.split(/(?<=\\n)/u)) {\n      const body = line.replace(/\\r?\\n$/u, '');\n      const items = sayLine(body, masked.slice(offset, offset + body.length));\n      if (items) out.push(...items, { type: 'text', text: line.slice(body.length) });\n      else out.push({ type: 'text', text: line });\n      offset += line.length;\n    }\n  }\n  const cells = (inner) => String(inner).split(/[｜|]/u).map((c) => c.trim());\n\n  // <story> 里的三栏：日期｜篇｜第几幕 幕名。带“当前时间：”这类标签也认\n  function storyFields(inner) {\n    const out = { date: '', arc: '', no: null, title: '' };\n    const raw = String(inner).replace(/(当前(?:时间|日期)|当前篇章?|当前幕)\\s*[:：]\\s*/gu, '｜').replace(/\\s{2,}/gu, '｜');\n    for (const cell of cells(raw)) {\n      if (!cell) continue;\n      const act = /^第\\s*([0-9〇零一二两三四五六七八九十]{1,4})\\s*幕[\\s·:：、.\\-—]*(.*)$/u.exec(cell);\n      if (act) { out.no = cnNumber(act[1]); out.title = act[2].trim(); continue; }\n      if (!out.date && /\\d+\\s*年|^\\d{1,6}[-/.]\\d{1,2}[-/.]\\d{1,2}$/u.test(half(cell))) { out.date = cell; continue; }\n      const both = /^(.+?篇)[\\s·]*第\\s*([0-9〇零一二两三四五六七八九十]{1,4})\\s*幕[\\s·:：、.\\-—]*(.*)$/u.exec(cell);\n      if (both) { out.arc = both[1]; out.no = cnNumber(both[2]); out.title = both[3].trim(); continue; }\n      if (!out.arc && /篇$/u.test(cell)) { out.arc = cell; continue; }\n      if (!out.title) out.title = cell;\n    }\n    return out;\n  }\n  function storyDate(text) {\n    const m = /(前)?\\s*(\\d{1,6})\\s*[年\\-/.]\\s*(\\d{1,2})\\s*[月\\-/.]\\s*(\\d{1,2})/u.exec(half(text));\n    return m ? { bc: !!m[1], y: +m[2], m: +m[3], d: +m[4] } : null;\n  }\n  function skillFields(inner) {\n    const c = cells(inner);\n    if (c.length < 2 || !c[0]) return null;\n    return c.length === 2 ? { who: c[0], kind: '', name: c[1], years: '', effect: '' } : { who: c[0], kind: c[1], name: c[2] || '', years: c[3] || '', effect: c.slice(4).join('｜') };\n  }\n\n  // 拆成一串：text 正文、story 幕签、scene 转场、skill 技能签、say 对白；同一人连着说的几句，后面的 cont 为 true\n  // 拆分：先切出登记过的块标签（叙事核心），块外的文字再按单行标签和对白拆\n  function parse(raw) {\n    let text = String(raw == null ? '' : raw), masked = maskCode(text);\n    const cut = pendingCut(masked);\n    if (cut !== -1) { text = text.slice(0, cut); masked = masked.slice(0, cut); }\n    const parts = [];\n    let at = 0;\n    const ranges = blockRanges(masked).concat(voiceRanges(text, masked)).sort((a, b) => a.start - b.start);\n    for (const b of ranges) {\n      if (b.start < at) continue; // 块里的心声交给块自己画\n      flatParts(text.slice(at, b.start), masked.slice(at, b.start), parts);\n      const inner = text.slice(b.from, b.innerEnd).replace(/^[ \\t]*\\r?\\n/u, '').replace(/\\s+$/u, '');\n      if (!b.voice) parts.push({ type: 'block', tag: b.tag, inner, closed: b.closed });\n      else {\n        const body = inner.replace(/^\\$\\{\\s*/u, '').replace(/\\s*\\}$/u, '').trim();\n        if (b.name && (body || !b.closed)) parts.push({ type: 'voice', name: b.name, mood: b.mood, body, closed: b.closed });\n        else flatParts(inner, maskCode(inner), parts); // 没写名字：心声标签去掉，字照常显示\n      }\n      at = b.end;\n    }\n    flatParts(text.slice(at), masked.slice(at), parts);\n    // 相邻的正文并成一段；空白不打断“同一人连着说”\n    // 同一人连着说、但括号里的表情换了：这一句重新露头像（没写表情的句子沿用上一句的表情）\n    const merged = [];\n    let last = null, lastMood = '';\n    for (const part of parts) {\n      if (part.type === 'text') {\n        if (!part.text) continue;\n        const prev = merged[merged.length - 1];\n        if (prev && prev.type === 'text') prev.text += part.text; else merged.push({ ...part });\n        if (part.text.trim()) last = null;\n      } else if (part.type === 'say') {\n        const k = moodKey(part.mood), same = last === part.name;\n        merged.push({ ...part, cont: same && !(k && k !== lastMood) });\n        lastMood = k || (same ? lastMood : '');\n        last = part.name;\n      } else { merged.push(part); last = null; }\n    }\n    return { parts: merged, cut: cut !== -1 };\n  }\n  const moodKey = (m) => String(m == null ? '' : m).replace(/\\s+/gu, '');\n  function voiceRanges(text, masked) {\n    const out = [];\n    VOICE_OPEN.lastIndex = 0;\n    for (let m = VOICE_OPEN.exec(masked); m; m = VOICE_OPEN.exec(masked)) {\n      const open = text.slice(m.index, m.index + m[0].length);\n      const attr = (k) => { const r = new RegExp(`\\\\b${k}\\\\s*=\\\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\\\s\"'>]+))`, 'iu').exec(open); return r ? [r[1], r[2], r[3]].find((x) => x != null).trim() : ''; };\n      const from = m.index + m[0].length;\n      const close = /<\\/inner_voice\\s*>/iu.exec(masked.slice(from));\n      const innerEnd = close ? from + close.index : masked.length, end = close ? innerEnd + close[0].length : masked.length;\n      out.push({ start: m.index, from, innerEnd, end, voice: true, name: attr('name') || attr('role'), mood: attr('mood'), closed: !!close });\n      VOICE_OPEN.lastIndex = end;\n    }\n    return out;\n  }\n  function flatParts(text, masked, parts) {\n    const marks = [];\n    TAG_OPEN.lastIndex = 0;\n    for (let m = TAG_OPEN.exec(masked); m; m = TAG_OPEN.exec(masked)) {\n      const tag = m[1].toLowerCase(), from = m.index + m[0].length;\n      const nl = masked.indexOf('\\n', from), lineEnd = nl === -1 ? masked.length : nl;\n      const close = new RegExp(`</${tag}\\\\s*>`, 'iu').exec(masked.slice(from, lineEnd));\n      // 这一行还没写完、也没收尾：正在写，先藏起来\n      if (!close && nl === -1) { marks.push({ start: m.index, end: masked.length, part: null }); break; }\n      const innerEnd = close ? from + close.index : lineEnd, end = close ? innerEnd + close[0].length : lineEnd;\n      const inner = text.slice(from, innerEnd).trim();\n      let part = null;\n      if (tag === 'story') { const f = storyFields(inner); if (f.date || f.arc || f.no || f.title) part = { type: 'story', fields: f }; }\n      else if (tag === 'scene') { const c = cells(inner); if (c[0] || c[1]) part = { type: 'scene', place: c[0] || '', time: c.slice(1).join(' ') }; }\n      else { const f = skillFields(inner); if (f) part = { type: 'skill', ...f }; }\n      marks.push({ start: m.index, end, part });\n      TAG_OPEN.lastIndex = end;\n    }\n    let cursor = 0;\n    for (const mark of marks) {\n      textParts(text.slice(cursor, mark.start), masked.slice(cursor, mark.start), parts);\n      if (mark.part) parts.push(mark.part);\n      cursor = mark.end;\n    }\n    textParts(text.slice(cursor), masked.slice(cursor), parts);\n  }\n  // 要不要接手画这一层：有幕签、转场、技能签、登记过的块标签、{名字}，或者正写到半截\n  function has(text) {\n    const value = maskCode(String(text == null ? '' : text));\n    if (/<\\/?(?:story|scene|skill)\\s*>/iu.test(value)) return true;\n    if (blockRanges(value).length || /<inner_voice\\b/iu.test(value)) return true;\n    for (const m of value.matchAll(new RegExp(INLINE_NAME, 'gu'))) if (isName(m[1])) return true;\n    return pendingCut(value) !== -1;\n  }\n\n  /* ═══════════════ 3. 认人：名字 → 同一个人、颜色、头像、变量里的档案 ═══════════════ */\n  function context(env) {\n    const stat = env.stat || null, lib = env.avatars || null;\n    const part = (stat && stat.时空 && stat.时空.当前部) || null;\n    const hero = (stat && stat.主角) || null;\n    const idOf = (name) => (lib ? lib.identity(name, part) : String(name).trim());\n    const heroId = hero && hero.姓名 ? idOf(hero.姓名) : null;\n    // 变量里的档案：正文写全名，变量里可能记的是别名，两边都试\n    function person(name) {\n      if (!stat) return null;\n      const tries = [String(name).trim()].concat(lib ? lib.alsoKnownAs(name, part) : []);\n      for (const n of tries) {\n        if (hero && hero.姓名 === n) return hero;\n        if (stat.人物 && stat.人物[n]) return Object.assign({ 姓名: n }, stat.人物[n]);\n      }\n      return null;\n    }\n    function tone(name) {\n      const id = idOf(name);\n      if (heroId && id === heroId) return 'hero';\n      let hash = 2166136261;\n      for (const ch of id) { hash ^= ch.codePointAt(0); hash = Math.imul(hash, 16777619); }\n      return String((hash >>> 0) % 8);\n    }\n    const chosen = env.chosen || {};\n    function avatar(name) {\n      const n = String(name).trim(), p = person(n);\n      const canon = lib ? lib.canon(n, part) : null;\n      const mine = chosen[n] || (canon && chosen[canon]) || (p && chosen[p.姓名]) || null;\n      if (mine && mine.src) return mine.src;\n      const hit = lib ? lib.pick(n, { part, age: p ? p.年龄 : null, choice: mine && mine.pick }) || (p ? lib.pick(p.姓名, { part, age: p.年龄, choice: mine && mine.pick }) : null) : null;\n      if (hit) return hit.src;\n      return heroId && idOf(n) === heroId ? env.persona || null : null;\n    }\n    // 表情差分：对白括号里写了表情时挑表情图；同一条回复里，谁换上了某套装扮，后面没写装扮的句子也先在这套里找\n    const dress = new Map();\n    function look(name, mood, salt) {\n      if (!mood || !lib || typeof lib.expr !== 'function') return null;\n      const n = String(name).trim(), p = person(n), id = idOf(n);\n      const canonName = lib.canon(n, part);\n      const mine = chosen[n] || (canonName && chosen[canonName]) || (p && chosen[p.姓名]) || null;\n      const ask = { part, age: p ? p.年龄 : null, choice: mine && mine.pick, active: dress.has(id) ? dress.get(id) : undefined, mood, salt };\n      const hit = lib.expr(n, ask) || (p && p.姓名 !== n ? lib.expr(p.姓名, ask) : null);\n      if (hit && hit.outfit) dress.set(id, hit.outfit);\n      return hit;\n    }\n    // 头像外圈：这个人使用中武魂的最高魂环色；魂兽按修为年限\n    function rim(name) {\n      const p = person(name);\n      if (!p) return null;\n      const souls = entries(p.武魂).map(([, w]) => w);\n      const soul = souls.find((w) => w.使用中 && (w.魂环 || []).length) || souls.find((w) => (w.魂环 || []).length);\n      if (soul) return ringLook(topRing(soul.魂环)).color;\n      return p.修为年限 ? ringLook({ 年限: p.修为年限, 凶兽: p.凶兽 }).color : null;\n    }\n    // 此刻该显示的名字：变量里记全名、写了“称呼”或正处在别的阶段（斗3 的娜儿、古月）时换成那个叫法；正文明写别的叫法时照写的\n    const date = stat && stat.时空 ? stat.时空.外界日期 : null;\n    function shown(name) {\n      const n = String(name).trim(), p = person(n);\n      return lib && lib.persona ? lib.persona(n, { part, date, call: p && p.姓名 === n ? p.称呼 : null }) || n : n;\n    }\n    // 叙述里可以自动认的名字：主角、变量里的人物、头像库的全名和这一部有效的别名；撞词名不算\n    const known = new Set(lib ? lib.names(part) : []);\n    if (hero && hero.姓名) known.add(hero.姓名);\n    for (const [n] of entries(stat && stat.人物)) known.add(n);\n    const list = [...known].filter((n) => [...n].length >= 2 && !(lib && lib.ambiguous(n))).sort((a, b) => b.length - a.length);\n    const esc = (s) => s.replace(/[.*+?^${}()|[\\]\\\\]/gu, '\\\\$&');\n    const finder = new RegExp(INLINE_NAME + (list.length ? '|(' + list.map(esc).join('|') + ')' : ''), 'gu');\n    return { env, stat, lib, part, hero, heroId, idOf, person, tone, avatar, rim, finder, shown, look };\n  }\n\n  // 名字里标记哪几个字：奇数位、最后一字不标（两字三字标第 1 字，四字五字标第 1、3 字）；间隔号不算字；一字名标那个字；英文名标首字母\n  function nameGlyphs(name) {\n    const chars = [...String(name == null ? '' : name)];\n    let marked;\n    if (/^[A-Za-z]/u.test(chars[0] || '')) marked = [0];\n    else {\n      const counted = chars.map((ch, i) => (SEP.test(ch) ? -1 : i)).filter((i) => i !== -1);\n      marked = counted.length <= 1 ? counted : counted.filter((_, k) => k % 2 === 0 && k < counted.length - 1);\n    }\n    return chars.map((ch, i) => ({ ch, hi: marked.includes(i) }));\n  }\n  function nameTag(name, ctx) {\n    return h('span', { class: 'dlp-name', 'data-dlp-tone': ctx.tone(name), 'data-id': ctx.idOf(name) },\n      nameGlyphs(name).map(({ ch, hi }) => (hi ? h('b', { text: ch }) : ch)));\n  }\n\n  /* ═══════════════ 4. 技能签：先查变量，变量里没有再用正文补写的 ═══════════════ */\n  function skillKind(raw) {\n    const s = String(raw || '').replace(/\\s+/gu, '');\n    let m = /^(?:(.+?)[·・\\-—:：])?第([0-9〇零一二两三四五六七八九十]+)(?:魂技|魂环技?|环)$/u.exec(s);\n    if (m) { const n = cnNumber(m[2]); return { kind: 'ring', soul: m[1] || null, n, label: `第${cnOrdinal(n)}魂技` }; }\n    m = /^(?:(.+?)[·・\\-—:：])?(?:武魂)?真身$/u.exec(s);\n    if (m) return { kind: 'body', soul: m[1] || null, label: '武魂真身' };\n    if (/魂骨/u.test(s)) return { kind: 'bone', part: s.replace(/魂骨.*$/u, '').replace(/[·・]$/u, ''), label: s || '魂骨' };\n    if (/领域/u.test(s)) return { kind: 'domain', label: '领域' };\n    if (/融合/u.test(s)) return { kind: 'fusion', label: '武魂融合技' };\n    if (/魂兽|天赋/u.test(s)) return { kind: 'beast', label: '魂兽技' };\n    // 自创魂技（设计决定 §27.4）：要在“魂技”之前认，不然被当成魂环魂技\n    if (/自创|绝学|秘技/u.test(s)) return { kind: 'self', label: '自创魂技' };\n    if (/魂技/u.test(s)) return { kind: 'ring', soul: null, n: null, label: '魂技' };\n    return { kind: 'other', label: s || '技能' };\n  }\n  const sameName = (a, b) => !!a && !!b && (a === b || a.includes(b) || b.includes(a));\n  function findRing(p, k, name) {\n    const souls = entries(p.武魂).filter(([, w]) => w && Array.isArray(w.魂环));\n    const named = k.soul ? souls.filter(([n]) => sameName(n, k.soul)) : [];\n    const pool = named.length ? named : souls.slice().sort((a, b) => (b[1].使用中 ? 1 : 0) - (a[1].使用中 ? 1 : 0));\n    const hasSkill = (r, exact) => (r.魂技 || []).find((s) => (exact ? s.名称 === name : sameName(s.名称, name)));\n    // 先找“第 n 环上正好有这个魂技”，再找“哪一环上有这个魂技”，最后才只按第 n 环取\n    for (const exact of [true, false]) {\n      if (k.n) for (const [sn, w] of pool) { const r = w.魂环[k.n - 1]; if (r && hasSkill(r, exact)) return { soul: sn, rings: w.魂环, index: k.n - 1, skill: hasSkill(r, exact) }; }\n      if (name) for (const [sn, w] of pool) { const i = w.魂环.findIndex((r) => hasSkill(r, exact)); if (i !== -1) return { soul: sn, rings: w.魂环, index: i, skill: hasSkill(w.魂环[i], exact) }; }\n    }\n    if (k.n) for (const [sn, w] of pool) if (w.魂环[k.n - 1]) return { soul: sn, rings: w.魂环, index: k.n - 1, skill: null };\n    return null;\n  }\n  // 返回画卡片要的全部内容；loose 为 true 表示年限或效果不是从变量来的\n  function resolveSkill(tag, ctx) {\n    const k = skillKind(tag.kind), p = ctx.person(tag.who);\n    const said = yearsOf(tag.years);\n    const out = { who: tag.who, kind: k.kind, label: k.label, name: tag.name, sub: '', look: null, rings: null, index: -1, gold: 0, years: null, beast: '', cost: '', effect: '', extra: '', limit: '', loose: false, numeral: '' };\n    let hit = false;\n    if (p && k.kind === 'ring') {\n      const f = findRing(p, k, tag.name);\n      if (f) {\n        hit = true;\n        const r = f.rings[f.index];\n        Object.assign(out, { sub: f.soul, rings: f.rings.map(ringLook), index: f.index, look: ringLook(r), beast: r.来源魂兽 || (r.魂灵 && r.魂灵.名称) || '', label: `第${cnOrdinal(f.index + 1)}魂技`, numeral: cnOrdinal(f.index + 1) });\n        if (f.skill) { out.effect = f.skill.效果 || ''; out.cost = f.skill.消耗 || ''; if (!out.name) out.name = f.skill.名称; }\n      }\n    } else if (p && k.kind === 'body') {\n      const souls = entries(p.武魂).filter(([, w]) => w && (w.魂环 || []).length);\n      const f = souls.find(([n]) => k.soul && sameName(n, k.soul)) || souls.find(([n]) => sameName(n, tag.name)) || souls.find(([, w]) => w.使用中) || souls[0];\n      if (f) { hit = true; Object.assign(out, { sub: f[0], rings: f[1].魂环.map(ringLook), look: ringLook(topRing(f[1].魂环)) }); }\n    } else if (p && k.kind === 'bone') {\n      const f = entries(p.魂骨).find(([, b]) => b.名称 === tag.name || (b.技能 || []).some((s) => s.名称 === tag.name)) || entries(p.魂骨).find(([part]) => k.part && sameName(part, k.part));\n      if (f) {\n        hit = true;\n        const [part, b] = f, sk = (b.技能 || []).find((s) => s.名称 === tag.name) || (b.技能 || [])[0];\n        Object.assign(out, { sub: b.名称 === out.name ? '' : b.名称, label: (part === '外附' ? '外附魂骨' : part + '魂骨'), look: ringLook({ 年限: b.年限 }), beast: b.来源魂兽 || '', effect: sk ? sk.效果 || '' : '' });\n      }\n    } else if (p && k.kind === 'domain') {\n      const f = entries(p.领域).find(([n]) => sameName(n, tag.name));\n      if (f) { hit = true; Object.assign(out, { effect: f[1].效果 || '', extra: f[1].层次 === '神级' ? '神级领域' : '', look: f[1].层次 === '神级' ? ringLook({ 神级: true }) : null, sub: f[1].环境加成 || '' }); }\n    } else if (p && k.kind === 'fusion') {\n      const f = entries(p.融合技).find(([n]) => sameName(n, tag.name));\n      if (f) { hit = true; Object.assign(out, { effect: f[1].效果 || '', partners: f[1].搭档 || [], extra: f[1].契合度 != null ? `契合度 ${f[1].契合度}%` : '' }); }\n    } else if (p && k.kind === 'self') {\n      const list = entries(p.自创魂技), f = list.find(([n]) => n === tag.name) || list.find(([n]) => sameName(n, tag.name));\n      if (f) {\n        hit = true;\n        const x = f[1];\n        Object.assign(out, { effect: x.效果 || '', cost: x.消耗 || '', sub: x.依托 || '', limit: x.限制 || '', extra: [x.熟练度, x.创者 ? x.创者 + '所创' : ''].filter(Boolean).join(' · ') });\n        if (!out.name) out.name = f[0];\n      }\n    } else if (p && k.kind === 'beast') {\n      const f = entries(p.天赋能力).find(([n]) => sameName(n, tag.name));\n      if (f) { out.effect = f[1].效果 || ''; out.cost = f[1].消耗 || ''; }\n      if (p.修为年限) { hit = true; out.look = ringLook({ 年限: p.修为年限, 凶兽: p.凶兽 }); out.sub = p.种族 || ''; }\n    }\n    // 变量里没有的，用正文补写的年限和效果\n    if (!out.look && said) { out.look = ringLook({ 年限: said.years, 神级: said.god }); out.loose = true; }\n    if (!out.effect && tag.effect) { out.effect = tag.effect; out.loose = true; }\n    if (!hit && !out.loose && (tag.years || tag.effect)) out.loose = true;\n    if (out.kind === 'ring' && !out.numeral) { out.numeral = k.n ? cnOrdinal(k.n) : ''; if (!out.rings && out.look) { out.rings = [out.look]; out.index = 0; } }\n    if (out.look) { out.years = out.look.years; out.gold = out.look.gold; }\n    // 融合技的另一半：搭档使用中武魂的最高魂环色\n    if (out.kind === 'fusion') {\n      const mine = ctx.rim(tag.who), other = (out.partners || []).map((n) => ctx.rim(n)).find(Boolean);\n      out.pair = [mine, other || mine];\n    }\n    return out;\n  }\n\n  /* ═══════════════ 5. 画：幕签、转场、对白、技能卡 ═══════════════ */\n  const PART_MARK = { 斗1: ['壹', 'DL-01'], 斗2: ['贰', 'DL-02'], 神界: ['神', 'DL-SJ'], 英雄: ['英', 'DL-YX'], 斗3: ['叁', 'DL-03'], 斗4: ['肆', 'DL-04'] };\n  const two = (v) => String(v).padStart(2, '0');\n  function storyCard(fields, ctx) {\n    const act = ctx.env.acts && ctx.env.acts.resolve ? ctx.env.acts.resolve({ arc: fields.arc, no: fields.no, title: fields.title, part: ctx.part }) : null;\n    const known = !!(act && act.known);\n    const part = (act && act.part) || ctx.part;\n    const ymd = storyDate(fields.date);\n    const no = known ? act.no : fields.no;\n    const mark = PART_MARK[part] || ['幕', 'DL-00'];\n    return h('div', { class: 'dlp dlp-story', 'data-known': String(known) },\n      h('span', { class: 'dlp-st-mark', 'aria-hidden': 'true' },\n        h('span', { class: 'dlp-st-m dlp-st-m--seal', text: mark[0] }), h('span', { class: 'dlp-st-m dlp-st-m--code', text: mark[1] }),\n        sv('svg', { class: 'dlp-st-m dlp-st-m--tree', viewBox: '0 0 40 40' }, [6, 11, 16].map((r, i) => sv('circle', { cx: 20, cy: 20, r, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-dasharray': `${r * 3.6} ${r * 1.1}`, 'stroke-dashoffset': i * 9, opacity: 1 - i * 0.22 })), sv('circle', { cx: 20, cy: 20, r: 2, fill: 'currentColor' })),\n        sv('svg', { class: 'dlp-st-m dlp-st-m--star', viewBox: '0 0 40 40' }, sv('circle', { cx: 20, cy: 20, r: 15, fill: 'none', stroke: 'currentColor', 'stroke-width': 1, opacity: 0.55 }),\n          sv('path', { d: 'M31 3l1.7 5.6L38 10.3l-5.3 1.7L31 17.6l-1.7-5.6L24 10.3l5.3-1.7z', fill: 'currentColor' }),\n          sv('text', { x: 20, y: 21, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 13, fill: 'currentColor', text: mark[0] }))),\n      h('span', { class: 'dlp-st-main' },\n        h('span', { class: 'dlp-st-top' },\n          fields.date ? h('span', { class: 'dlp-st-date', text: ymd ? `斗罗历${ymd.bc ? '前 ' : ' '}${ymd.y} 年 ${two(ymd.m)} 月 ${two(ymd.d)} 日` : fields.date }) : null,\n          (known ? act.arc : fields.arc) ? h('span', { text: known ? act.arc : fields.arc }) : null),\n        h('strong', { class: 'dlp-st-title', text: (known ? act.title : fields.title) || (no ? `第${cnOrdinal(no)}幕` : '') })),\n      no ? h('span', { class: 'dlp-st-no' }, h('b', { text: `第${cnOrdinal(no)}幕` }), known ? h('small', { text: `本篇 ${act.at} / ${act.of}` }) : null) : null);\n  }\n  function sceneLine(part) {\n    return h('div', { class: 'dlp dlp-scene' },\n      h('i', { class: 'dlp-sc-rule', 'aria-hidden': 'true' }),\n      h('span', { class: 'dlp-sc-tag' }, h('span', { class: 'dlp-sr', text: '转场：' }), part.place ? h('b', { text: part.place }) : null, part.time ? h('small', { text: part.time }) : null),\n      h('i', { class: 'dlp-sc-rule', 'aria-hidden': 'true' }));\n  }\n  function face(name, ctx, expr) {\n    const src = (expr && expr.src) || ctx.avatar(name), rim = ctx.rim(name);\n    const glyph = () => h('b', { text: ([...name].find((ch) => !SEP.test(ch)) || '?').toUpperCase() });\n    const box = h('span', { class: 'dlp-face', 'aria-hidden': 'true', style: { '--dlp-rim': rim } });\n    if (!src) return add(box, [glyph()]);\n    const img = h('img', { src, alt: '', decoding: 'async', draggable: 'false' });\n    img.addEventListener('error', () => img.replaceWith(glyph()), { once: true });\n    return add(box, [img]);\n  }\n  function sayRow(part, ctx) {\n    const me = !!ctx.heroId && ctx.idOf(part.name) === ctx.heroId;\n    const name = ctx.shown(part.name);\n    const expr = part.mood ? ctx.look(part.name, part.mood, part.speech) : null;\n    return h('div', { class: 'dlp dlp-say', 'data-side': me ? 'me' : 'them', 'data-cont': part.cont || null, 'data-dlp-tone': ctx.tone(part.name), 'data-mood': part.mood || null },\n      part.cont ? h('span', { class: 'dlp-gap', 'aria-hidden': 'true' }) : face(name, ctx, expr),\n      h('div', { class: 'dlp-col' },\n        part.cont ? h('span', { class: 'dlp-sr', text: name + '：' }) : nameTag(name, ctx),\n        h('p', { class: 'dlp-bubble' }, part.speech, part.closed ? null : h('i', { class: 'dlp-caret', 'aria-hidden': 'true' }))));\n  }\n\n  // 心声：折起来的一张小卡，点开看第一人称独白（表情差分收编的 <inner_voice>）\n  function voiceCard(part, ctx) {\n    const name = ctx.shown(part.name), expr = part.mood ? ctx.look(part.name, part.mood, part.body) : null;\n    const paras = part.body.split(/\\n+/u).map((t) => t.trim()).filter(Boolean);\n    return h('details', { class: 'dlp dlp-voice', 'data-dlp-tone': ctx.tone(part.name), 'data-mood': part.mood || null },\n      h('summary', { class: 'dlp-vo-h' }, face(name, ctx, expr),\n        h('span', { class: 'dlp-vo-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),\n        h('span', { class: 'dlp-vo-t' }, nameTag(name, ctx), h('small', { text: ' 的心声' }))),\n      h('div', { class: 'dlp-vo-b' }, paras.map((t) => h('p', { text: t })), part.closed ? null : h('i', { class: 'dlp-caret', 'aria-hidden': 'true' })));\n  }\n\n  // 徽记：100×100 的小画，画法按技能类别分\n  function ringSet(looks, active, all, svg) {\n    const n = looks.length, inner = n > 1 ? 21 : 34, step = n > 1 ? (45 - inner) / (n - 1) : 0;\n    return looks.map((look, i) => {\n      const r = inner + step * i, C = 2 * Math.PI * r, on = i === active;\n      const w = all ? clamp(step * 0.6 || 5, 2, 5) : on ? clamp(step * 0.95 || 6, 3.6, 6) : clamp(step * 0.36 || 2, 1.1, 2.2);\n      const g = sv('g', { class: 'dlp-rg' + (all ? ' dlp-rg--all' : on ? ' dlp-rg--on' : '') + (look.rainbow ? ' dlp-rg--rb' : ''), style: { '--i': String(i) } },\n        sv('circle', { class: 'dlp-rg-e', cx: 50, cy: 50, r: f1(r), 'stroke-width': f1(w + 1.1) }),\n        look.glow ? sv('circle', { class: 'dlp-rg-c', cx: 50, cy: 50, r: f1(r), stroke: look.glow, 'stroke-opacity': 0.3, 'stroke-width': f1(w * 2.2) }) : null,\n        sv('circle', { class: 'dlp-rg-c', cx: 50, cy: 50, r: f1(r), stroke: lookPaint(look, svg), 'stroke-width': f1(w), pathLength: 100, 'stroke-dasharray': 100, transform: 'rotate(-90 50 50)' }));\n      if (look.gold && (on || all)) {\n        const k = Math.min(look.gold, 9), dl = Math.min(C * 0.05, (C / k) * 0.5);\n        g.append(sv('circle', { class: 'dlp-rg-g', cx: 50, cy: 50, r: f1(r), 'stroke-width': f1(Math.max(w * 0.6, 0.9)), 'stroke-dasharray': `${f1(dl)} ${f1(C / k - dl)}` }));\n      }\n      return g;\n    });\n  }\n  function emblem(info) {\n    const svg = sv('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' });\n    const glyph = (t, size) => sv('text', { x: 50, y: 50, 'font-size': size || 22, text: t });\n    if (info.kind === 'ring' && info.rings) {\n      const n = info.rings.length, r = n > 1 ? 21 + ((45 - 21) / (n - 1)) * info.index : 34;\n      add(svg, [ringSet(info.rings, info.index, false, svg), sv('circle', { class: 'dlp-rg-halo', cx: 50, cy: 50, r: f1(r), 'stroke-width': 3 }), info.numeral ? glyph(info.numeral, n > 6 ? 17 : 21) : null]);\n    } else if (info.kind === 'body' && info.rings) {\n      add(svg, [ringSet(info.rings, -1, true, svg), sv('circle', { class: 'dlp-rg-halo', cx: 50, cy: 50, r: 45, 'stroke-width': 3 }), glyph('真', info.rings.length > 6 ? 17 : 21)]);\n    } else if (info.kind === 'domain') {\n      add(svg, [[44, 31, 18].map((r, i) => sv('g', { class: 'dlp-em-rip', style: { '--i': String(2 - i) } }, sv('circle', { class: 'dlp-em-fill', cx: 50, cy: 50, r }), sv('circle', { class: 'dlp-em-line', cx: 50, cy: 50, r, 'stroke-width': i ? 1.2 : 2.4, 'stroke-dasharray': i === 1 ? '2 4' : null }))), glyph('域', 20)]);\n    } else if (info.kind === 'fusion') {\n      const [a, b] = info.pair || [];\n      add(svg, [sv('g', { class: 'dlp-em-a' }, sv('circle', { class: 'dlp-rg-e', cx: 37, cy: 50, r: 25, 'stroke-width': 6.6, fill: 'none' }), sv('circle', { cx: 37, cy: 50, r: 25, fill: 'none', stroke: a || 'var(--dlp-rcv)', 'stroke-width': 5.5 })),\n        sv('g', { class: 'dlp-em-b' }, sv('circle', { class: 'dlp-rg-e', cx: 63, cy: 50, r: 25, 'stroke-width': 6.6, fill: 'none' }), sv('circle', { cx: 63, cy: 50, r: 25, fill: 'none', stroke: b || 'var(--dlp-rcv)', 'stroke-width': 5.5 })),\n        sv('path', { class: 'dlp-em-ink', d: 'M50 28.6A25 25 0 0 1 50 71.4A25 25 0 0 1 50 28.6Z', opacity: 0.16 }), sv('circle', { class: 'dlp-rg-halo', cx: 50, cy: 50, r: 30, 'stroke-width': 3 })]);\n    } else if (info.kind === 'bone') {\n      add(svg, [sv('circle', { class: 'dlp-rg-e', cx: 50, cy: 50, r: 42, 'stroke-width': 4.6, fill: 'none' }), sv('g', { class: 'dlp-rg dlp-rg--on' }, sv('circle', { class: 'dlp-rg-c', cx: 50, cy: 50, r: 42, stroke: (info.look && info.look.color) || 'var(--dlp-line2)', 'stroke-width': 3.6, pathLength: 100, 'stroke-dasharray': 100, transform: 'rotate(-90 50 50)' })),\n        sv('circle', { class: 'dlp-rg-halo', cx: 50, cy: 50, r: 42, 'stroke-width': 3 }),\n        sv('g', { class: 'dlp-em-ink', transform: 'rotate(-45 50 50)' }, sv('rect', { x: 31, y: 45.5, width: 38, height: 9, rx: 3 }), [[31, 44], [31, 56], [69, 44], [69, 56]].map(([x, y]) => sv('circle', { cx: x, cy: y, r: 6.4 })))]);\n    } else if (info.kind === 'self') {\n      add(svg, [sv('circle', { class: 'dlp-em-line', cx: 50, cy: 50, r: 40, 'stroke-width': 2.4 }), sv('circle', { class: 'dlp-em-line', cx: 50, cy: 50, r: 31, 'stroke-width': 1.2, 'stroke-dasharray': '2 4' }),\n        sv('circle', { class: 'dlp-rg-halo', cx: 50, cy: 50, r: 40, 'stroke-width': 3 }), glyph('创', 24)]);\n    } else if (info.kind === 'beast') {\n      add(svg, [[44, 36, 28, 20, 12].map((r, i) => sv('g', { class: 'dlp-em-rip', style: { '--i': String(4 - i) } }, sv('circle', { class: 'dlp-em-line', cx: 50, cy: 50, r, 'stroke-width': i ? 1.3 : 2.6, 'stroke-dasharray': `${f1(r * (2.2 + i * 0.7))} ${f1(r * 0.5)}`, 'stroke-dashoffset': i * 17, opacity: f1(1 - i * 0.13) }))), sv('circle', { class: 'dlp-rg-halo', cx: 50, cy: 50, r: 44, 'stroke-width': 3 })]);\n    } else {\n      add(svg, [sv('circle', { class: 'dlp-em-line', cx: 50, cy: 50, r: 38, 'stroke-width': 2, 'stroke-dasharray': '3 5' }), sv('circle', { class: 'dlp-rg-halo', cx: 50, cy: 50, r: 38, 'stroke-width': 3 }), glyph('技', 22)]);\n    }\n    return svg;\n  }\n  function skillCard(part, ctx, key) {\n    const info = resolveSkill(part, ctx);\n    const look = info.look;\n    const color = look && look.color ? look.color : info.kind === 'fusion' && info.pair && info.pair[0] ? info.pair[0] : info.kind === 'self' ? ctx.rim(info.who) || null : null;\n    const t = ctx.env.playAt ? ctx.env.playAt(key) : null;\n    const meta = [];\n    if (info.kind === 'body' && info.rings) {\n      meta.push(h('span', { class: 'dlp-sk-dot', 'aria-hidden': 'true' }), h('b', { text: `${info.rings.length} 个魂环` }));\n      if (info.years != null) meta.push(h('span', { text: '最高 ' + fmtYears(info.years) }));\n    } else if (look && look.color) {\n      meta.push(h('span', { class: 'dlp-sk-dot', 'aria-hidden': 'true' }));\n      const what = info.kind === 'ring' ? '魂环' : info.kind === 'bone' ? '魂骨' : info.kind === 'beast' ? '修为' : '';\n      meta.push(h('b', { text: look.band + what }));\n      if (info.years != null) meta.push(h('span', { text: fmtYears(info.years) }));\n    }\n    if (info.beast) meta.push(h('span', { text: info.beast }));\n    if (info.gold && info.kind !== 'body') meta.push(h('span', { text: `金纹 ${info.gold} 道` }));\n    if (info.partners && info.partners.length) meta.push(h('span', {}, '搭档 ', info.partners.map((n, i) => [i ? '、' : '', nameTag(n, ctx)])));\n    if (info.extra) meta.push(h('span', { text: info.extra }));\n    if (info.cost) meta.push(h('span', { text: '消耗 ' + info.cost }));\n    if (info.limit) meta.push(h('span', { text: '限制 ' + info.limit }));\n    if (info.kind !== 'ring' && info.kind !== 'bone' && info.kind !== 'body' && info.sub && info.kind !== 'beast') meta.push(h('span', { text: (info.kind === 'domain' ? '环境加成：' : info.kind === 'self' ? '依托 ' : '') + info.sub }));\n    if (info.loose) meta.push(h('span', { class: 'dlp-sk-loose', title: '这张卡的年限或效果取自正文，变量里还没有记录', text: '未入档' }));\n    return h('div', { class: 'dlp dlp-skill', 'data-kind': info.kind, 'data-dark': look && look.dark ? true : null, 'data-play': t != null ? true : null, 'data-dlp-tone': ctx.tone(info.who),\n      style: { '--dlp-rc': color, '--dlp-t': t != null ? `-${t.toFixed(2)}s` : null } },\n      h('span', { class: 'dlp-sk-em' }, emblem(info)),\n      h('div', { class: 'dlp-sk-body' },\n        h('div', { class: 'dlp-sk-top' }, nameTag(ctx.shown(info.who), ctx),\n          (info.kind === 'ring' || info.kind === 'body' || info.kind === 'bone' || info.kind === 'beast') && info.sub ? h('span', { text: info.sub }) : null,\n          h('b', { class: 'dlp-sk-kind', text: info.label })),\n        h('strong', { class: 'dlp-sk-name', text: info.name || info.label }),\n        meta.length ? h('div', { class: 'dlp-sk-meta' }, meta) : null,\n        info.effect ? h('p', { class: 'dlp-sk-fx', text: info.effect }) : null),\n      h('i', { class: 'dlp-sk-sweep', 'aria-hidden': 'true' }));\n  }\n\n  // 给正文里的人名上色：写成 {名字} 的去掉花括号；已知的名字自动认。代码、折叠块、预设自定义卡片、幕签、转场、已经上过色的不碰\n  const NAME_SKIP = 'code, pre, textarea, script, style, details, summary, .TH-render, [class*=\"custom-\"], .dlp-story, .dlp-scene, .dlp-name, .dlp-face, .dlp-sk-meta, .dlp-sk-name, .dlp-sk-kind, .dlp-nodeco';\n  function decorateNames(root, ctx) {\n    const walker = document.createTreeWalker(root, 4);\n    const hits = [];\n    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.trim() && !(node.parentElement && node.parentElement.closest(NAME_SKIP))) hits.push(node);\n    for (const node of hits) {\n      const text = node.nodeValue, pieces = [];\n      let cursor = 0;\n      ctx.finder.lastIndex = 0;\n      for (const m of text.matchAll(ctx.finder)) {\n        const name = (m[1] != null ? m[1] : m[2] || '').trim();\n        if (!name || (m[1] != null && !isName(name))) continue;\n        pieces.push(text.slice(cursor, m.index), nameTag(name, ctx));\n        cursor = m.index + m[0].length;\n      }\n      if (!pieces.length) continue;\n      pieces.push(text.slice(cursor));\n      node.replaceWith(...pieces.filter((p) => p !== ''));\n    }\n  }\n  // 块标签交给登记它的脚本画；画不出来（没登记、出错）就把块里的正文照常画在一个素框里，内容不丢\n  function blockEl(part, env, key) {\n    const table = blockTable(), spec = table && table.get(part.tag);\n    const sub = (text) => build(String(text == null ? '' : text), env);\n    if (spec && typeof spec.render === 'function') {\n      try {\n        const out = spec.render(part, { h, sv, sub, env, key, playAt: env.playAt ? () => env.playAt(key) : () => null });\n        if (out && out.nodeType) return out;\n      } catch (e) { console.error(`[正文本体] 块标签 <${part.tag}> 没画出来，按普通正文显示`, e); }\n    }\n    return h('div', { class: 'dlp dlp-block', 'data-tag': part.tag }, sub(part.inner));\n  }\n  // 一条回复 → 一组节点。正文先把幕签、转场、对白、技能签、块标签换成占位字，整段交给酒馆排版一次，再把占位字换回做好的元素\n  const SLOT = /DLPSLOT(\\d+)Q/gu;\n  function build(text, env) {\n    const ctx = context(env || {});\n    const { parts } = parse(text);\n    const made = [];\n    let source = '', skills = 0, blocksSeen = 0;\n    for (const part of parts) {\n      if (part.type === 'text') { source += part.text; continue; }\n      const el = part.type === 'story' ? storyCard(part.fields, ctx) : part.type === 'scene' ? sceneLine(part) : part.type === 'skill' ? skillCard(part, ctx, `${env.floor == null ? '' : env.floor}:${skills++}:${part.who}:${part.name}`)\n        : part.type === 'block' ? blockEl(part, env, `${env.floor == null ? '' : env.floor}:b${blocksSeen++}:${part.tag}`) : part.type === 'voice' ? voiceCard(part, ctx) : sayRow(part, ctx);\n      source += `\\n\\nDLPSLOT${made.length}Q\\n\\n`;\n      made.push(el);\n    }\n    const holder = document.createElement('div');\n    if (source.trim()) holder.innerHTML = env.format ? env.format(source) : '';\n    const placed = new Set();\n    const take = (i) => { const el = made[+i]; if (!el || placed.has(el)) return null; placed.add(el); return el; };\n    const SLOT_SKIP = 'code, pre, textarea, script, style';\n    const walker = document.createTreeWalker(holder, 4), hits = [];\n    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.includes('DLPSLOT') && !(node.parentElement && node.parentElement.closest(SLOT_SKIP))) hits.push(node);\n    for (const node of hits) {\n      const tokens = [...node.nodeValue.matchAll(SLOT)], parent = node.parentElement;\n      // 排版后整段只剩一个占位字：整段换掉\n      if (tokens.length === 1 && parent && parent !== holder && parent.textContent.trim() === tokens[0][0]) { const el = take(tokens[0][1]); if (el) parent.replaceWith(el); else parent.remove(); continue; }\n      const out = [];\n      let cursor = 0;\n      for (const tk of tokens) { out.push(node.nodeValue.slice(cursor, tk.index)); const el = take(tk[1]); if (el) out.push(el); cursor = tk.index + tk[0].length; }\n      out.push(node.nodeValue.slice(cursor));\n      node.replaceWith(...out.filter((p) => p !== ''));\n    }\n    // 排版吞了占位字（没配对的反引号、没收尾的标签被显示正则一路删到底等）：改成一段一段排，坏一段不连累后面的叙述\n    if (placed.size < made.length && env.format) {\n      holder.replaceChildren();\n      let i = 0;\n      for (const part of parts) {\n        if (part.type !== 'text') { holder.append(made[i++]); continue; }\n        if (!part.text.trim()) continue;\n        const box = document.createElement('div');\n        box.innerHTML = env.format(part.text);\n        holder.append(...box.childNodes);\n      }\n    }\n    for (const el of made) if (!holder.contains(el)) holder.append(el);\n    decorateNames(holder, ctx);\n    return [...holder.childNodes];\n  }\n\n  const THEMES = ['shouzha', 'zhongduan', 'senlin', 'hai', 'xing', 'liu', 'bing', 'lei', 'sheng'];\n  // 给正文容器挂主题、动效、底色深浅；传 null 则摘掉\n  function look(el, o) {\n    if (!el) return;\n    if (!o) { delete el.dataset.dlpTheme; delete el.dataset.dlpMotion; delete el.dataset.dlpSurface; return; }\n    el.dataset.dlpTheme = THEMES.includes(o.theme) ? o.theme : 'shouzha';\n    el.dataset.dlpMotion = o.motion === 'reduced' || o.motion === 'off' ? o.motion : 'full';\n    el.dataset.dlpSurface = o.surface === 'light' ? 'light' : 'dark';\n  }\n  // 没有状态栏时自己按当前部挑主题：斗1、斗2 用魂师手札，斗3、斗4 用联邦终端\n  const themeOf = (stat) => { const p = stat && stat.时空 && stat.时空.当前部; return p === '斗3' || p === '斗4' ? 'zhongduan' : 'shouzha'; };\n\n  window.DLProse = { build, has, look, themeOf, pure: { parse, nameGlyphs, cnNumber, yearsOf, fmtYears, ringLook, skillKind, resolveSkill, context, storyFields } };\n})();";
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
  const s = v.replace(/[\s,，]/g, '').replace(/(年|级|点|%|％)$/u, '').replace(/^约/u, '');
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
/** 剧情归哪一部管（= 当前部）：先按部起点落到日历上的部；过了这一部正篇的结尾，就归下一部（下一部的前史）。
 *  若明确在《唐门英雄传》支线（或从神界传说在神界时层延续下来），在英雄传尾声前都保持为“英雄”，之后并入“斗4”。 */
function contentPart(index, key, hint) {
  if (!isNum(key)) return null;
  if (wantsHeroTrack(index, hint) && inHeroSpan(index, key, explicitHeroTrack(index, hint))) return '英雄';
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
function locateAct(index, key, prev, hint) {
  if (!index || !isNum(key)) return { ...EMPTY_LOC };
  const explicitHero = explicitHeroTrack(index, hint) || explicitHeroTrack(index, prev);
  const useHero = explicitHero || wantsHeroTrack(index, hint) || wantsHeroTrack(index, prev);
  const part = useHero && inHeroSpan(index, key, explicitHero) ? '英雄' : partOf(key);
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
  let g0 = last;
  while (g0 > 0 && acts[g0 - 1][1] === acts[last][1]) g0 -= 1;
  const pi = prev && prev.幕 ? acts.findIndex((a) => a[0] === prev.幕) : -1;
  let cur = pi >= 0 && pi <= last ? pi : g0;
  while (cur < last) {
    const [, , end, evs] = acts[cur];
    if (key > end) { cur += 1; continue; }
    const st = cur === pi ? (prev && prev.事件) || {} : {};
    const due = evs.filter((e) => e[1] <= key);
    if (due.every(([no]) => st['事件' + no] && st['事件' + no].状态 && st['事件' + no].状态 !== '未发生')) cur += 1;
    else break;
  }
  if (cur === last) {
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

/* 斗罗变量 · 3.0.0 全维度综合战力与 2d10 对抗骰裁决引擎（纯函数，不碰 DOM / z / 宿主）
 * 依赖（同一作用域）：共用/规则.js；宗门血脉加载后可读 bloodTier / BLOOD_TIERS。
 * 设计依据：ADR 0016（废除等效等级，改用全维度乘算战力、2d10 对抗骰与四闸防口胡裁决）。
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

// ───────── 2. 三大乘区全维度战力拆解 ─────────
// 温和递减压缩：防止单一子项叠到离谱，同时不设死板硬上限
function softGain(x, knee = 0.8, tail = 0.45) {
  if (!isNum(x) || x <= 0) return x || 0;
  return x <= knee ? x : knee + (x - knee) * tail;
}

const SOUL_QUALITY_GAIN = Object.freeze({
  废: -0.30, 普通: 0, 优秀: 0.12, 顶级: 0.28, 神级: 0.65, 超神级: 1.20,
});
const BLOOD_TIER_GAIN = Object.freeze({
  凡血: 0.04, 灵血: 0.10, 真灵: 0.22, 帝皇: 0.42, 至尊: 0.72, 太初: 1.25,
});
// 魂兽本体基准已含自身年限对应的常规血脉，仅超出年限预期的上位血脉计额外本源增幅
function beastExpectedBloodGain(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 700000) return 0.55;
  if (fierce || years >= 200000) return 0.35;
  if (years >= 100000) return 0.22;
  if (years >= 10000) return 0.10;
  return 0.04;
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
const ARTIFACT_SUPER_RE = /海神三叉戟|三叉戟|修罗剑|修罗魔剑|修罗血剑|黄金龙枪|白银龙枪|银龙枪|天圣裂渊戟|龙神核心|龙神之心|永恒之眼|三界审判之剑|混沌之剑|恨地无环|审判天平|超神器/u;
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

/** 计算乘区一：天赋本源区（武魂品质、双生三生底蕴、血脉品阶×浓度×觉醒、战斗气运词条） */
function calcOriginMultiplier(p, details) {
  let sum = 0;
  const isBeastOnly = !isNum(p && p.魂力等级) && isNum(p && p.修为年限);
  const souls = entriesOf(p && p.武魂).filter(([, w]) => w && w.形态 !== '血脉');
  const bloodRings = entriesOf(p && p.武魂).filter(([, w]) => w && w.形态 === '血脉');

  if (souls.length) {
    const cur = activeSoul(p) || souls[0][1];
    const qg = SOUL_QUALITY_GAIN[cur && cur.品质] ?? 0;
    if (qg !== 0) {
      sum += qg;
      details.push(`${cur.品质}武魂 ${qg > 0 ? '+' : ''}${Math.round(qg * 100)}%`);
    }
    if (souls.length >= 2) {
      let extra = souls.length >= 3 ? 0.22 : 0.12;
      const subRings = souls.filter(([, w]) => w !== cur).reduce((n, [, w]) => n + ((w && w.魂环 && w.魂环.length) || 0), 0);
      if (subRings > 0) extra += Math.min(0.14, subRings * 0.015);
      sum += extra;
      details.push(`${souls.length >= 3 ? '三生' : '双生'}武魂底蕴 +${Math.round(extra * 100)}%`);
    }
  }
  if (isNum(p && p.先天魂力) && p.先天魂力 >= 10) {
    const inn = p.先天魂力 >= 20 ? 0.12 : 0.05;
    sum += inn;
  }

  // 血脉（主血脉全额，其余副血脉折半；纯魂兽扣除自身年限已含的常规血脉底数防双算）
  const bList = entriesOf(p && p.血脉).map(([bn, b]) => {
    const tier = (b && b.品阶) || (typeof bloodTier === 'function' && b ? bloodTier(b.源位, b.浓度) : '凡血');
    const baseG = BLOOD_TIER_GAIN[tier] || 0.04;
    const pur = clampN(isNum(b && b.浓度) ? b.浓度 : 60, 0, 100);
    const cap = Math.max(1, isNum(b && b.觉醒上限) && b.觉醒上限 > 0 ? b.觉醒上限 : 9);
    const wake = clampN(isNum(b && b.觉醒层) ? b.觉醒层 : 0, 0, cap);
    const g = baseG * (0.55 + 0.45 * (pur / 100)) * (0.55 + 0.45 * (wake / cap));
    return { bn, tier, g };
  }).sort((a, b) => b.g - a.g);

  if (bList.length) {
    let bg = bList[0].g + bList.slice(1).reduce((acc, x) => acc + x.g * 0.45, 0);
    if (isBeastOnly) bg = Math.max(0, bg - beastExpectedBloodGain(p.修为年限, p.凶兽));
    bg = softGain(bg, 1.0, 0.5);
    if (bg >= 0.02) {
      sum += bg;
      details.push(`${bList[0].bn}（${bList[0].tier}）+${Math.round(bg * 100)}%`);
    }
  }
  // 金龙王/血脉魂环额外气血威能
  let brCount = 0;
  for (const [, bw] of bloodRings) brCount += ((bw && bw.魂环) || []).length;
  if (brCount > 0) {
    const brg = Math.min(0.64, brCount * 0.07);
    sum += brg;
    details.push(`血脉魂环×${brCount} +${Math.round(brg * 100)}%`);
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
      sum += lg;
      details.push(`气运命格 ${lg > 0 ? '+' : ''}${Math.round(lg * 100)}%`);
    }
  }

  return Math.max(0.55, Math.round((1 + softGain(sum, 0.85, 0.40)) * 1000) / 1000);
}

/** 计算乘区二：修为构筑区（魂环年限偏离［未填环NPC按标准配环兜底］、六部位+外附魂骨、魂核形态、有意识魂灵、精神力越阶、功法与自创魂技） */
function calcBuildMultiplier(p, part, details) {
  let sum = 0;
  const isBeastOnly = !isNum(p && p.魂力等级) && isNum(p && p.修为年限);
  const w = activeSoul(p);

  // 2.1 魂环配置偏离（未记魂环的环位偏离记 0 = 默认享受标准最佳配环，NPC 简档绝不亏模）
  if (w && Array.isArray(w.魂环) && w.魂环.length) {
    let rg = 0;
    w.魂环.forEach((r, idx) => {
      if (!r) return;
      if (r.神级) { rg += 0.20; return; }
      const y = isNum(r.年限) ? r.年限 : null;
      if (y != null && y >= 1000000) { rg += 0.34; return; }
      if (r.凶兽 || (y != null && y >= 200000)) {
        const yy = Math.max(200000, y || 200000);
        rg += 0.18 + 0.07 * Math.log10(yy / 100000);
        return;
      }
      if (y != null && y >= 100000) {
        const gl = Math.max(1, Math.floor(y / 100000));
        rg += 0.13 + 0.025 * (gl - 1);
        return;
      }
      if (y != null && y > 0 && idx < STD_RING_YEARS.length) {
        const std = STD_RING_YEARS[idx];
        rg += clampN(0.055 * Math.log10(Math.max(10, y) / std), -0.05, 0.13);
      }
    });
    rg = softGain(rg, 0.85, 0.5);
    if (Math.abs(rg) >= 0.03) {
      sum += rg;
      details.push(`魂环配置 ${rg > 0 ? '+' : ''}${Math.round(rg * 100)}%`);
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

  return Math.max(0.60, Math.round((1 + softGain(sum, 0.90, 0.32)) * 1000) / 1000);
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
  const mOrigin = calcOriginMultiplier(p, details);
  const mBuild = calcBuildMultiplier(p, part, details);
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

  // 神器与超神器（取当前装备中增幅最高的一件；凡人低亲和催动超神器产生反噬负荷）
  let bestArt = null;
  let superBacklash = null;
  for (const [an, art] of entriesOf(p && p.神途 && p.神途.神器)) {
    if (!art || art.装备中 === false) continue;
    const tier = inferArtifactTier(an, art.品级, art.说明);
    const aff = clampN(isNum(art.亲和度) ? art.亲和度 : 50, 0, 100);
    const affK = 0.35 + 0.65 * (aff / 100);
    const ag = (ARTIFACT_GAIN[tier] || 0.5) * affK;
    if (!bestArt || ag > bestArt.ag) bestArt = { an, tier, aff, ag };
  }
  if (bestArt) {
    stateAdd += bestArt.ag;
    details.push(`手持${bestArt.tier}「${bestArt.an}」+${Math.round(bestArt.ag * 100)}%`);
    if (bestArt.tier === '超神器' && lifeTierOf(p, part) === 0 && bestArt.aff < 80) {
      const hpCost = Math.max(5, Math.round((80 - bestArt.aff) * 0.35));
      superBacklash = { 神器: bestArt.an, 亲和度: bestArt.aff, 每轮扣气血: hpCost, 说明: `凡身低亲和（${bestArt.aff}%）强催超神器，每回合反噬气血 ${hpCost}%` };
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
      const fused = Math.round((who.战力.实战 + partnerSum) * mul);
      if (fused > who.战力.实战) {
        who.战力.实战 = fused;
        who.战力.实战文本 = fmtPower(fused);
        who.战力.折算阶数 = realmLvOfPower(fused);
        who.战力.折算境界 = realmTextOfPower(fused, part);
        who.战力.乘区.状态 = Math.round((fused / Math.max(1, who.战力.常态)) * 100) / 100;
        who.战力.乘区.明细 = [`武魂融合技「${fn}」（${tier}·×${mul.toFixed(1)}）`, ...who.战力.乘区.明细].slice(0, 8);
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
      normal.push(a.名称);
      if (a.极致) ultimate.push(a.名称);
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

/** 真随机生成《本轮战斗裁决单》（核心函数：发给 AI 前锁定，事后由 guardBattle 逐项执法） */
function rollBattleVerdict(stat, opts = {}) {
  const rand = typeof opts.rand === 'function' ? opts.rand : Math.random;
  const userText = String(opts.userText || '');
  const part = (stat && stat.时空 && stat.时空.当前部) || '斗1';
  const H = (stat && stat.主角) || {};
  const B = (stat && stat.战斗) || {};
  const heroP = (H.战力 && H.战力.实战) || calcPersonPower(H, part).实战;

  // 确定主目标对手（已在 战斗.对手 中，或突发袭击命中在场/已建档 NPC）
  let oppName = opts.targetName || null;
  let oppObj = null;
  let linkedNpc = null;
  const oppEntries = entriesOf(B.对手);
  if (B.交战中 && oppEntries.length) {
    const picked = (B.战术 && B.战术.目标 && B.对手[B.战术.目标]) ? [B.战术.目标, B.对手[B.战术.目标]]
      : oppEntries.slice().sort((a, b) => ((b[1].战力 && b[1].战力.实战) || 0) - ((a[1].战力 && a[1].战力.实战) || 0))[0];
    [oppName, oppObj] = picked;
    linkedNpc = oppObj && oppObj.档案 && stat.人物 ? stat.人物[oppObj.档案] : null;
  } else if (opts.ambushNpc && stat && stat.人物 && stat.人物[opts.ambushNpc]) {
    oppName = opts.ambushNpc;
    linkedNpc = stat.人物[oppName];
  }

  // 遭遇未知野怪/未建档对手：立档拦截门（严禁首轮无档案直接秒杀，除非明确为低阶杂鱼）
  if (!oppObj && !linkedNpc) {
    if (!opts.encounterUnknown) return null;
    return {
      模式: '遭遇立档',
      回合: 1,
      我方名: H.姓名 || '主角',
      敌方名: '新遭遇对手',
      我方战力: heroP,
      敌方战力: null,
      倍率文本: '待建档',
      战术: '遭遇试探',
      我方骰: null,
      敌方骰: null,
      修正明细: ['新敌尚未建档：首轮仅准亮出敌方配置并写入 /战斗/对手，严禁首轮直接击杀或分出终局胜负'],
      净胜点: 0,
      档位: '遭遇对峙',
      敌方扣血: [0, 12],
      我方扣血: [0, 12],
      允许击杀: false,
      允许收战: false,
      玩家越权降级: !!opts.godModding,
      使用杀器: null,
      拦截: [],
    };
  }

  const foeProfile = linkedNpc || oppObj;
  const foeP = (oppObj && oppObj.战力 && oppObj.战力.实战)
    || (linkedNpc && linkedNpc.战力 && linkedNpc.战力.实战)
    || calcPersonPower(foeProfile, part).实战;

  // 碾压低两阶以上的蝼蚁（>= 50 倍且非神级对手）：免掷骰直接放行摧枯拉朽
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
      允许击杀: true,
      允许收战: true,
      玩家越权降级: false,
      使用杀器: null,
      拦截: [],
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

  // 3. 受控剧情态势枚举（AI 仅能选档位，绝不能填数字；先手仅第 1 回合有效）
  const sit = B.态势 || {};
  const roundNo = (Number(B.回合) || 0) + 1;
  const terM = TERRAIN_MOD[sit.地利] || 0;
  if (terM !== 0) { myMod += terM; mods.push(`地利·${sit.地利} ${terM > 0 ? '+' + terM : terM}`); }
  if (roundNo === 1) {
    const iniKey = opts.ambushNpc && (!sit.先手 || sit.先手 === '正常交锋') ? '抢占先机' : sit.先手;
    const iniM = INIT_MOD[iniKey] || 0;
    if (iniM !== 0) { myMod += iniM; mods.push(`首合先手·${iniKey} ${iniM > 0 ? '+' + iniM : iniM}`); }
  }
  const fsM = FOE_STATE_MOD[sit.敌方状态] || 0;
  if (fsM !== 0) { myMod += fsM; mods.push(`敌方${sit.敌方状态} ${fsM > 0 ? '+' + fsM : fsM}`); }

  const myRoll = roll2d10(rand);
  const foeRoll = roll2d10(rand);

  // 分支 A：法则破防绝世暗器（如观音有泪奇袭一级神千仞雪！）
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
      敌方最低气血: foeIsGod ? 50 : 1, // 神躯不死性：观音有泪可洞穿重创真神，但不秒杀满血真神
      我方扣血: hit ? [0, 20] : [15, 45],
      允许击杀: hit && !foeIsGod,
      允许收战: false,
      玩家越权降级: !!opts.godModding,
      使用杀器: weapon,
      下轮蓄势: 0,
      拦截: [],
    };
  }

  // 分支 B：强行突围 或 战力悬殊超 30 倍（净差距 <= -12）锁死正面胜率 → 转为「生机/脱身检定」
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
    let tier, myLoss, canEnd;
    if (escNet >= 2) { tier = '脱身成功'; myLoss = [0, 18]; canEnd = true; }
    else if (escNet >= -4) { tier = '苦撑周旋'; myLoss = [12, 35]; canEnd = false; }
    else { tier = '突围受创'; myLoss = [30, 75]; canEnd = false; }
    if (!tac.escape) mods.push('实力悬殊超 30 倍：正面胜率锁死为 0，自动转为生机脱身检定');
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
      敌方扣血: [0, 3], // 悬殊局/逃跑局严禁反伤秒杀强敌
      我方扣血: myLoss,
      允许击杀: false,
      允许收战: canEnd,
      玩家越权降级: !!opts.godModding,
      使用杀器: weapon,
      下轮蓄势: 0,
      拦截: [],
    };
  }

  // 分支 C：常规 2d10 正面对抗裁决（受战力倍率差封顶：落后 5 倍以上就算双 10 也最多打到占优/平手，绝不越十倍秒人）
  let net = (myRoll.total + totalAdv) - foeRoll.total;
  if (cmp.骰点修正 <= -6) net = Math.min(net, 3);  // 差 5.6 倍以上最多均势周旋，禁止摧枯拉朽秒强敌
  else if (cmp.骰点修正 <= -4) net = Math.min(net, 8); // 差 3.2 倍以上最多占优破防，须多回合磨血或动用杀器

  let tier, foeLoss, myLoss, allowKill = false, allowEnd = false;
  if (net >= 9) {
    tier = '摧枯拉朽'; foeLoss = [35, 100]; myLoss = [0, 5]; allowKill = true; allowEnd = true;
  } else if (net >= 4) {
    tier = '占优破防'; foeLoss = [15, 35]; myLoss = [0, 10];
  } else if (net >= -3) {
    tier = '均势互换'; foeLoss = [5, 18]; myLoss = [5, 18];
  } else if (net >= -8) {
    tier = '受挫挂彩'; foeLoss = [0, 10]; myLoss = [15, 35];
  } else {
    tier = '溃败重创'; foeLoss = [0, 5]; myLoss = [35, 85]; allowEnd = true; // 可重伤昏迷/被俘/败退收战
  }

  const scaleRange = ([lo, hi], k) => [Math.round(lo * k), Math.min(100, Math.round(hi * k))];
  foeLoss = scaleRange(foeLoss, tac.atkScale);
  myLoss = scaleRange(myLoss, tac.defScale);

  // 若敌方当前剩余气血扣完已 <= 0，占优破防也允许终结战斗
  const curFoeHp = isNum(foeProfile && foeProfile.资源 && foeProfile.资源.气血) ? foeProfile.资源.气血 : 100;
  if (curFoeHp - foeLoss[1] <= 0 && net >= 4) {
    allowKill = lifeTierOf(foeProfile, part) <= lifeTierOf(H, part) || effHeroP >= foeP * 0.8;
    allowEnd = true;
  }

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
    允许击杀: allowKill,
    允许收战: allowEnd,
    玩家越权降级: !!opts.godModding,
    使用杀器: weapon,
    下轮蓄势: tac.poiseNext ? clampN((Number(B.蓄势) || 0) + tac.poiseNext, 0, 4) : 0,
    拦截: [],
  };
}

/** 构造注入发前系统提示词的《本轮战斗裁决单》硬指令文本 */
function formatVerdictPrompt(v) {
  if (!v) return '';
  if (v.模式 === '遭遇立档') {
    return [
      '<本轮战斗裁决单>',
      '【脚本硬性拦截 · 新敌遭遇立档门】',
      '- 检测到本轮触发了与未建档目标的冲突。由于敌方修为与配置尚未写入变量，本轮严禁直接分出胜负、严禁秒杀、严禁直接吸收魂环或魂骨！',
      '- 本轮必须执行：① 在正文亮出对手的魂环/年限/身份，双方仅做初次试探对峙（双方气血扣除均不得超过 12%）；② 在 JSONPatch 中将对手建入 /战斗/对手/<名称> 并将 /战斗/交战中 设为 true；③ 下一轮起由脚本真随机对抗骰正式裁决胜负。',
      '- 动笔写 <content> 前，必须先输出 <战斗审查> 复述本条限制。违反此令的扣血、击杀与收战将被脚本强行回滚！',
      '</本轮战斗裁决单>',
    ].join('\n');
  }
  const diceLine = v.我方骰 && v.敌方骰
    ? `我方 2d10 [${v.我方骰.d1}+${v.我方骰.d2}${v.我方骰.crit ? (v.我方骰.crit > 0 ? ' 双十大运+2' : ' 双一失手-2') : ''}] vs 敌方 2d10 [${v.敌方骰.d1}+${v.敌方骰.d2}${v.敌方骰.crit ? (v.敌方骰.crit > 0 ? ' +2' : ' -2') : ''}]｜净胜点 ${v.净胜点 >= 0 ? '+' + v.净胜点 : v.净胜点}`
    : '战力悬殊免检定';
  const lines = [
    '<本轮战斗裁决单>',
    `【脚本真随机已锁定 · 第 ${v.回合} 回合 · ${v.模式}】`,
    `- 对阵：${v.我方名}（实战战力 ${fmtPower(v.我方战力)}） vs ${v.敌方名}（实战战力 ${fmtPower(v.敌方战力)}，战力比 ${v.倍率文本}）｜战术：${v.战术}`,
    `- 掷骰：${diceLine}`,
    `- 修正：${(v.修正明细 || []).join('；')}`,
    `- 最终裁决档位：【${v.档位}】`,
    `- 气血变动硬锁：本轮敌方气血必须扣减 ${v.敌方扣血[0]}%～${v.敌方扣血[1]}%${v.敌方最低气血 ? `（神躯保底不低于 ${v.敌方最低气血}%）` : ''}；我方气血必须扣减 ${v.我方扣血[0]}%～${v.我方扣血[1]}%。`,
    `- 生死与收战红线：允许击杀敌方＝${v.允许击杀 ? '是（气血归零时可击杀）' : '【绝对禁止！严禁写死、抹杀、打爆或归档敌方】'}；允许结束战斗＝${v.允许收战 ? '是（满足败退/脱身/击溃时可收战）' : '【禁止收战！/战斗/交战中 必须保持 true】'}。`,
  ];
  if (v.玩家越权降级) {
    lines.push('- 【越权宣告降级】：玩家本轮输入中的必中/秒杀/无伤描述一律视为角色主观出招企图，实际交手结果必须 100% 服从本裁决单【' + v.档位 + '】！');
  }
  if (v.使用杀器 && v.使用杀器.耗空魂力) {
    lines.push(`- 【杀器代价】：「${v.使用杀器.名称}」激发后耗尽全身魂力，本轮主角魂力必须归 0 进入魂力枯竭，且库存减 1！`);
  }
  lines.push('- 动笔铁律：必须在 <content> 之前先写一段 <战斗审查>（复述本轮裁决档位、双方允许的剩余气血区间、不越界承诺），随后 <content> 正文描写与 <UpdateVariable> 变量修改必须与裁决单严丝合缝，严禁临阵顿悟口胡翻盘！越界数据将被 guardBattle 脚本强制回滚！');
  lines.push('</本轮战斗裁决单>');
  return lines.join('\n');
}

// ───────── 4. 第 3 道铁闸：guardBattle 事后变量硬回滚 ─────────
function guardBattle(prev, next, verdict) {
  if (!next || !isObj(next.主角) || !isObj(next.战斗)) return null;
  const log = [];
  const H = next.主角;
  const prevH = (prev && prev.主角) || {};
  const B = next.战斗;
  const prevB = (prev && prev.战斗) || {};
  const part = (next.时空 && next.时空.当前部) || '斗1';
  const hpField = (next.时空 && next.时空.时层 === '虚拟世界') ? '投影气血' : '气血';

  // 若无发前裁决单但本轮在战斗中，仍做基础防假账（禁无事由战中狂飙大境界、禁超神器漏扣负荷）
  if (!verdict) {
    B.裁决 = null;
    return null;
  }

  const copy = (x) => JSON.parse(JSON.stringify(x));
  const getHp = (p) => {
    const r = (p && p.资源) || {};
    return isNum(r[hpField]) ? r[hpField] : isNum(r.气血) ? r.气血 : 100;
  };
  const setHp = (p, val) => {
    if (!p || !isObj(p.资源)) return;
    const v = clampN(Math.round(val), 0, 100);
    if (hpField === '投影气血' && p.资源.投影气血 != null) p.资源.投影气血 = v;
    else p.资源.气血 = v;
  };

  // 1. 遭遇立档门执法：禁止首轮不立档就直接写死或收战
  if (verdict.模式 === '遭遇立档') {
    if (prev && isObj(prev.人物)) {
      for (const [nm, oldNpc] of entriesOf(prev.人物)) {
        if (!(nm in (next.人物 || {}))) {
          next.人物[nm] = copy(oldNpc);
          if (next.人物归档 && nm in next.人物归档) delete next.人物归档[nm];
          log.push(`遭遇首轮禁止击杀：已还原人物「${nm}」`);
        }
      }
    }
    for (const [on, o] of entriesOf(B.对手)) {
      if (getHp(o) < 88) { setHp(o, 90); log.push(`遭遇首轮试探上限：已将「${on}」气血回调至 90`); }
    }
    const recorded = copy(verdict);
    recorded.拦截 = log.slice();
    B.裁决 = recorded;
    B.回合 = Math.max(1, Number(B.回合) || 1);
    B.战术 = null;
    return log.length ? log : null;
  }

  // 2. 禁止非法击杀/删除人物归档
  const oppName = verdict.敌方名;
  if (!verdict.允许击杀 && prev && isObj(prev.人物)) {
    for (const [nm, oldNpc] of entriesOf(prev.人物)) {
      const isTarget = nm === oppName || (prevB.对手 && Object.values(prevB.对手).some((o) => o && o.档案 === nm));
      if (isTarget && !(nm in (next.人物 || {}))) {
        next.人物[nm] = copy(oldNpc);
        if (next.人物归档 && nm in next.人物归档) delete next.人物归档[nm];
        log.push(`裁决不允许击杀：已拦截并还原被越权抹杀的「${nm}」`);
      }
    }
  }

  // 3. 禁止未经许可擅自关闭 交战中
  if (!verdict.允许收战 && prevB.交战中 && !B.交战中) {
    B.交战中 = true;
    if (!Object.keys(B.对手 || {}).length && isObj(prevB.对手)) B.对手 = copy(prevB.对手);
    log.push(`本轮裁决【${verdict.档位}】未达终局或脱身条件：已拦截擅自收战，恢复交战中`);
  }

  // 4. 双方气血变动硬区间钳制
  const prevHeroHp = getHp(prevH);
  const wantHeroMin = Math.max(0, prevHeroHp - verdict.我方扣血[1]);
  const wantHeroMax = Math.max(0, prevHeroHp - verdict.我方扣血[0]);
  // 非气运死劫下主角濒死保底锁 1，避免单次烂骰坏档
  const doomDead = !!(H.气运 && H.气运.结局 && H.气运.结局.已终结);
  const heroFloor = doomDead ? 0 : Math.max(1, wantHeroMin);
  const curHeroHp = getHp(H);
  if (curHeroHp < heroFloor || curHeroHp > Math.max(heroFloor, wantHeroMax)) {
    const fixed = clampN(curHeroHp, heroFloor, Math.max(heroFloor, wantHeroMax));
    setHp(H, fixed);
    log.push(`主角气血越出裁决区间［${heroFloor}～${Math.max(heroFloor, wantHeroMax)}］：已从 ${curHeroHp} 修正为 ${fixed}`);
  }
  if (verdict.档位 === '溃败重创' && Array.isArray(H.伤势) && !H.伤势.some((s) => /重伤|重创|濒死/u.test(s))) {
    H.伤势.push('交战溃败重伤');
  }

  // 敌方气血钳制（同步对手表与关联 NPC 档案）
  const prevOpp = (prevB.对手 && prevB.对手[oppName]) || (prev && prev.人物 && prev.人物[oppName]) || null;
  const curOpp = (B.对手 && B.对手[oppName]) || null;
  const curLinked = (curOpp && curOpp.档案 && next.人物 && next.人物[curOpp.档案]) || (next.人物 && next.人物[oppName]) || null;
  if (curOpp || curLinked) {
    const prevFoeHp = prevOpp ? getHp(prevOpp) : 100;
    const minByRule = verdict.允许击杀 ? 0 : Math.max(1, verdict.敌方最低气血 || 1);
    const foeMin = Math.max(minByRule, prevFoeHp - verdict.敌方扣血[1]);
    const foeMax = Math.max(foeMin, prevFoeHp - verdict.敌方扣血[0]);
    const rawFoeHp = curOpp ? getHp(curOpp) : getHp(curLinked);
    if (rawFoeHp < foeMin || rawFoeHp > foeMax) {
      const fixedFoe = clampN(rawFoeHp, foeMin, foeMax);
      if (curOpp) setHp(curOpp, fixedFoe);
      if (curLinked) setHp(curLinked, fixedFoe);
      log.push(`敌方「${oppName}」气血越出裁决区间［${foeMin}～${foeMax}］：已从 ${rawFoeHp} 修正为 ${fixedFoe}`);
    }
  }

  // 5. 一次性杀器库存核销与耗空魂力代价、凡人超神器反噬
  const wp = verdict.使用杀器;
  if (wp) {
    if (wp.库存路径 === '定装炮弹') {
      const prevCnt = (prevH.装备 && prevH.装备.定装炮弹 && prevH.装备.定装炮弹[wp.名称] && prevH.装备.定装炮弹[wp.名称].数量) || 0;
      const curSh = H.装备 && H.装备.定装炮弹 && H.装备.定装炮弹[wp.名称];
      if (curSh && curSh.数量 >= prevCnt && prevCnt > 0) {
        curSh.数量 = prevCnt - 1;
        if (curSh.数量 <= 0) delete H.装备.定装炮弹[wp.名称];
        log.push(`自动核销本轮动用的定装炮弹「${wp.名称}」×1`);
      }
    } else if (wp.库存路径 === '行囊') {
      const prevCnt = (prev && prev.行囊 && prev.行囊[wp.名称] && prev.行囊[wp.名称].数量) || 0;
      const curIt = next.行囊 && next.行囊[wp.名称];
      if (curIt && curIt.数量 >= prevCnt && prevCnt > 0) {
        curIt.数量 = prevCnt - 1;
        if (curIt.数量 <= 0) delete next.行囊[wp.名称];
        log.push(`自动核销本轮动用的暗器「${wp.名称}」×1`);
      }
    }
    if (wp.耗空魂力 && H.资源 && H.资源.魂力 > 0) {
      H.资源.魂力 = 0;
      log.push(`「${wp.名称}」耗尽全身魂力：主角魂力已归零（魂力枯竭）`);
    }
  }
  const back = H.战力 && H.战力.超神器负荷;
  if (back && B.交战中) {
    const afterBack = Math.max(1, getHp(H) - back.每轮扣气血);
    if (getHp(H) > afterBack && curHeroHp >= prevHeroHp) {
      setHp(H, afterBack);
      log.push(`${back.说明}（气血 -${back.每轮扣气血}）`);
    }
  }

  // 6. 更新回合、蓄势与脱身成功自动收战，盖上不可伪造的脚本裁决章
  if (verdict.档位 === '脱身成功') {
    B.交战中 = false;
    B.对手 = {};
    B.回合 = 0;
    B.蓄势 = 0;
  } else if (B.交战中) {
    B.回合 = verdict.回合;
    B.蓄势 = verdict.下轮蓄势 || 0;
  } else {
    B.回合 = 0;
    B.蓄势 = 0;
  }
  B.战术 = null;
  const stamped = copy(verdict);
  stamped.拦截 = log.slice();
  B.裁决 = stamped;
  if (log.length && typeof sbcNote === 'function') {
    for (const item of log) sbcNote(`【战斗裁决把关】${item}，下一轮正文须按修正后的真实状态承接。`);
  }
  return log.length ? log : null;
}

/** 第 4 道铁闸辅助：检测 <content> 正文是否出现严重违背本轮裁决单的口胡字眼 */
function detectProseBattleViolation(proseText, verdict) {
  if (!verdict || !proseText) return [];
  const text = String(proseText);
  const issues = [];
  if (!verdict.允许击杀 && verdict.敌方名) {
    const esc = verdict.敌方名.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
    const killRe = new RegExp(`(?:${esc}[^。！？\\n]{0,18}(?:当场毙命|生机断绝|魂飞魄散|灰飞烟灭|轰杀成渣|尸骨无存|倒地气绝|陨落身死|彻底断气))|(?:(?:斩杀|击毙|轰杀|抹杀)了?[^。！？\\n]{0,8}${esc})`, 'u');
    if (killRe.test(text)) issues.push(`正文疑似写死「${verdict.敌方名}」（本轮裁决【${verdict.档位}】禁止击杀）`);
  }
  if (verdict.模式 === '遭遇立档' && /成功吸收了?.*魂环|魂环缓缓升起并融/u.test(text)) {
    issues.push('遭遇立档首轮疑似直接越过战斗吸收魂环');
  }
  if ((verdict.档位 === '受挫挂彩' || verdict.档位 === '溃败重创') && /毫发无伤地?击溃|一招秒杀|摧枯拉朽般击败/u.test(text)) {
    issues.push(`本轮裁决为【${verdict.档位}】，正文却出现单方面碾压获胜描写`);
  }
  return issues;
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
  // 正文区：<content>…</content>。卡里的“斗罗正文区”显示正则把它和更新块换成空占位（ADR 0005），
  // 这里只往占位里填，同一层里别的正则、酒馆助手画出来的前端一个节点都不动。
  // 开标签必须在行首：思维链里顺嘴提到“`<content>` 格式”的不算。行首的开标签有好几个时取离结束标签最近的那个。
  // 卡里的显示正则（build.py 5b）用同一个写法，两边切出来的段数才对得上。
  const CONTENT_ALL = /^[ \t]*<content>((?:(?!^[ \t]*<content>)[\s\S])*?)(?:<\/content>|(?![\s\S]))/gimu;
  const HAS_CONTENT = /^[ \t]*<content>/imu;
  const UPD_ALL = /^[ \t]*<UpdateVariable>((?:(?!^[ \t]*<UpdateVariable>)[\s\S])*?)(<\/UpdateVariable>|(?![\s\S]))/gimu;
  const SLOT_CONTENT = '[data-dl-content]', SLOT_UPD = '[data-dl-upd]';
  const OWN_REGEX = /^斗罗正文区/u;
  const FMT_HOOK = '__DL_FMT_HOOK__';
  const IS_FRONTEND = /html>|<head>|<body/u;
  const PLACEHOLDER = /<StatusPlaceHolderImpl\s*\/?>/giu;
  const HAS_PLACEHOLDER = /<StatusPlaceHolderImpl\s*\/?>/iu;
  const STORE_KEY = 'dl-statusbar:v1'; // 状态栏的本浏览器设置，头像的选择存在这里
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
:is(.mes_text,.TH-streaming) .dl-verdict{margin:.55em 0;border:1px solid color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 48%,#5557);border-left:3px solid var(--SmartThemeQuoteColor,#d4af37);background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#000) 42%,transparent);font-size:.9em;line-height:1.55}
:is(.mes_text,.TH-streaming) .dl-verdict>summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:.3em .75em;align-items:center;padding:.38em .75em;list-style:none}
:is(.mes_text,.TH-streaming) .dl-verdict>summary::-webkit-details-marker{display:none}
:is(.mes_text,.TH-streaming) .dl-verdict-tag{padding:1px 7px;border-radius:2px;font-weight:700;font-size:.88em;background:color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 22%,transparent);border:1px solid color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 55%,transparent)}
:is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"]{border-left-color:#d9534f}
:is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"] .dl-verdict-tag{background:rgba(217,83,79,.2);border-color:rgba(217,83,79,.6);color:#ffb3b0}
:is(.mes_text,.TH-streaming) .dl-verdict-b{padding:.35em .8em .65em;border-top:1px dashed var(--SmartThemeBorderColor,#5557);font-size:.92em;display:grid;gap:.25em}
:is(.mes_text,.TH-streaming) .dl-bguard{margin:.55em 0;padding:.55em .8em;border:1px solid rgba(220,76,70,.75);border-left:4px solid #e04842;background:rgba(120,22,22,.28);font-size:.9em;line-height:1.55;display:grid;gap:.35em}
:is(.mes_text,.TH-streaming) .dl-bguard-hd{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5em;font-weight:700;color:#ff9e9a}
:is(.mes_text,.TH-streaming) .dl-bguard-btn{padding:3px 10px;border:1px solid rgba(255,158,154,.7);border-radius:2px;background:rgba(180,38,34,.45);color:#fff;font:inherit;font-size:.9em;cursor:pointer}
:is(.mes_text,.TH-streaming) .dl-bguard-btn:hover{background:rgba(210,50,45,.7)}
:is(.mes_text,.TH-streaming) .dl-bguard ul{margin:0;padding-left:1.3em;opacity:.92}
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
  // 酒馆聊天底色的深浅：正文是浅色字，底色就是深的
  function surface() {
    try {
      const m = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/u.exec(W.getComputedStyle(D.querySelector('#chat .mes_text') || D.getElementById('chat') || D.body).color || '');
      if (!m) return 'dark';
      return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255 > 0.5 ? 'dark' : 'light';
    } catch (_) { return 'dark'; }
  }
  // 主题、动效跟状态栏走（它写在页面根元素上）；状态栏没开时按当前部挑主题、按系统设置定动效
  let version = 0; // 头像、设置、主题变了就加一，已画过的楼层据此重画
  let statVersion = 0; // 变量更新了就加一，只重画最后几层
  function currentLook() {
    const root = D.documentElement.dataset;
    const last = chat().length - 1;
    const theme = root.dlTheme || (Prose ? Prose.themeOf(statFor(last)) : 'shouzha');
    let reduced = false;
    try { reduced = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { /* 无 matchMedia */ }
    const look = { theme, motion: root.dlMotion || (reduced ? 'reduced' : 'full'), surface: surface() };
    look.key = `${look.theme}|${look.motion}|${look.surface}|${version}`;
    return look;
  }
  // 技能卡动画：只有这次生成刚写出来的最新一层才播，而且只播一次；3 秒内的重画接着播
  const played = new Map();
  let generating = false, generatedAt = -1e9;
  const chatKey = () => { try { const c = ctx(); return String(c && c.getCurrentChatId ? c.getCurrentChatId() : ''); } catch (_) { return ''; } };
  function playAt(key, id) {
    const now = W.performance.now();
    if (played.has(key)) { const t = (now - played.get(key)) / 1000; return t < 3 ? t : null; }
    const live = (generating || now - generatedAt < 2500) && id === chat().length - 1;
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

  // ───────── 战斗防口胡（第 1、2、4 道铁闸）与「天机战鼓 · 交锋裁决卡」 ─────────
  const ATTACK_INTENT_RE = /(?:攻击|出手|拔剑|挥锤|亮出武魂|亮出魂环|释放魂技|第[一二三四五六七八九十]魂技|自创魂技|偷袭|奇袭|斩向|轰向|杀向|刺向|砸向|扑向|一拳|一掌|一剑|一枪|一锤|开战|迎战|死战|猎杀|动手|宰了|拍死|秒杀|轰杀|击杀|发射.*炮弹|掷出.*观音有泪|佛怒唐莲)/u;
  const GOD_MOD_RE = /(?:直接秒杀|一招秒杀|一拳打爆|一巴掌拍死|瞬间轰杀|当场抹杀|无视一切防御直接杀|强行击杀|无伤秒杀|直接吸干|直接吸收.*魂环)/u;
  const TRIVIAL_FOE_RE = /(?:十年魂兽|百年魂兽|普通山贼|街头混混|寻常野兽|杂役|小喽啰)/u;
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

  function matchTargetNpc(stat, userText) {
    if (!stat || !stat.人物 || !userText) return null;
    const entries = Object.entries(stat.人物).filter(([, p]) => p && typeof p === 'object');
    // 优先匹配在场人物，其次匹配已建档人物（支持全名与阶段称呼）
    entries.sort((a, b) => Number(!!b[1].在场) - Number(!!a[1].在场));
    for (const [name, p] of entries) {
      if (name.length >= 2 && userText.includes(name)) return name;
      if (p.称呼 && p.称呼.length >= 2 && userText.includes(p.称呼)) return name;
    }
    return null;
  }

  function prepareBattleVerdict(stat, userText, rand = Math.random) {
    if (!stat || !stat.主角 || typeof rollBattleVerdict !== 'function') return null;
    const B = stat.战斗 || {};
    const txt = String(userText || '');
    const godModding = GOD_MOD_RE.test(txt);
    const forceEscape = ESCAPE_INTENT_RE.test(txt);
    if (B.交战中 && Object.keys(B.对手 || {}).length > 0) {
      return rollBattleVerdict(stat, { userText: txt, godModding, forceEscape, rand });
    }
    if (!ATTACK_INTENT_RE.test(txt)) return null;
    const ambushNpc = matchTargetNpc(stat, txt);
    if (ambushNpc) {
      return rollBattleVerdict(stat, { userText: txt, ambushNpc, godModding, forceEscape, rand });
    }
    // 未点名已建档人物、但明确发起战斗/猎杀：若主角战力已高且打的是明确低阶杂鱼则放行，否则进遭遇立档门
    const heroP = (stat.主角.战力 && stat.主角.战力.实战) || 100;
    if (TRIVIAL_FOE_RE.test(txt) && heroP >= 50000) return null;
    return rollBattleVerdict(stat, { userText: txt, encounterUnknown: true, godModding, rand });
  }

  function triggerCorrectionRegen(reasonText) {
    try {
      W.__DL_BATTLE_RETRY_HINT__ = { at: Date.now(), text: reasonText || '上一轮输出违反了本轮战斗裁决单，请严格按照新掷出的裁决单重写！' };
      const regenBtn = D.getElementById('option_regenerate');
      if (regenBtn) { regenBtn.click(); return; }
      if (typeof triggerSlash === 'function') { triggerSlash('/regenerate'); return; }
      const c = ctx();
      if (c && typeof c.regenerate === 'function') c.regenerate();
    } catch (e) { console.warn(`[${NAME}] 触发纠偏重刷失败`, e); }
  }

  function autoRetryEnabled() {
    try { return !!(JSON.parse(W.localStorage.getItem(STORE_KEY) || '{}').autoRetryViolation); } catch (_) { return false; }
  }

  function syncBattleWidgets(mes, textEl, raw, id) {
    const oldCard = textEl.querySelector('.dl-verdict');
    const oldAlert = textEl.querySelector('.dl-bguard');
    const ownStat = statAt(id);
    const v = ownStat && ownStat.战斗 && ownStat.战斗.裁决;
    if (!v || typeof v !== 'object') {
      if (oldCard) oldCard.remove();
      if (oldAlert) oldAlert.remove();
      return;
    }
    const contentText = [...String(raw || '').matchAll(CONTENT_ALL)].map((m) => m[1]).join('\n');
    const proseIssues = typeof detectProseBattleViolation === 'function' ? detectProseBattleViolation(contentText || raw, v) : [];
    const guardIssues = Array.isArray(v.拦截) ? v.拦截 : [];
    const allIssues = [...guardIssues, ...proseIssues];
    const bad = /^(?:受挫挂彩|溃败重创|突围受创|破防偏斜)$/u.test(v.档位 || '');

    const diceTxt = v.我方骰 && v.敌方骰
      ? `2d10 [${v.我方骰.d1}+${v.我方骰.d2}] vs [${v.敌方骰.d1}+${v.敌方骰.d2}]（净 ${v.净胜点 >= 0 ? '+' + v.净胜点 : v.净胜点}）`
      : v.模式;
    const sumText = `${v.我方名 || '主角'} ${typeof fmtPower === 'function' ? fmtPower(v.我方战力) : v.我方战力}${v.敌方战力 ? ` vs ${v.敌方名} ${typeof fmtPower === 'function' ? fmtPower(v.敌方战力) : v.敌方战力}（${v.倍率文本}）` : ` vs ${v.敌方名}`}`;
    const vKey = JSON.stringify([v.回合, v.档位, v.净胜点, allIssues]);

    if (!oldCard || oldCard.__dlKey !== vKey) {
      const cardNode = el('details', { class: 'dl-verdict', 'data-bad': bad ? '1' : null },
        el('summary', null,
          el('b', { text: `⚔️ 第 ${v.回合 || 1} 回合交锋` }),
          el('span', { class: 'dl-verdict-tag', text: v.档位 || '对峙' }),
          el('span', { class: 'dl-upd-n', text: `${sumText} ｜ ${diceTxt}` })),
        el('div', { class: 'dl-verdict-b' },
          el('div', { text: `战术：${v.战术 || '常规交锋'} ｜ 模式：${v.模式}` }),
          (v.修正明细 && v.修正明细.length) ? el('div', { text: `修正明细：${v.修正明细.join('；')}` }) : null,
          el('div', { text: `伤损锁：敌方扣气血 ${v.敌方扣血 ? v.敌方扣血.join('%～') + '%' : '—'} ｜ 我方扣气血 ${v.我方扣血 ? v.我方扣血.join('%～') + '%' : '—'} ｜ 允许击杀：${v.允许击杀 ? '是' : '否'}` })));
      cardNode.__dlKey = vKey;
      if (oldCard) oldCard.replaceWith(cardNode);
      else {
        const anchor = textEl.querySelector(SLOT_CONTENT) || textEl.firstChild;
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(cardNode, anchor);
        else textEl.prepend(cardNode);
      }
    }

    if (!allIssues.length) {
      if (oldAlert) oldAlert.remove();
      return;
    }
    const aKey = allIssues.join('|');
    if (!oldAlert || oldAlert.__dlKey !== aKey) {
      const regenBtn = el('button', { type: 'button', class: 'dl-bguard-btn', text: '按裁决单重刷本层' });
      regenBtn.addEventListener('click', () => triggerCorrectionRegen(`上一轮违背了《战斗裁决单》（${allIssues.join('；')}），严禁再次越权！`));
      const alertNode = el('div', { class: 'dl-bguard', role: 'alert' },
        el('div', { class: 'dl-bguard-hd' },
          el('span', { text: '⚠️ 战斗防口胡拦截（越权变量已由脚本强制回滚）' }),
          id === chat().length - 1 ? regenBtn : null),
        el('ul', null, allIssues.map((it) => el('li', { text: it }))));
      alertNode.__dlKey = aKey;
      if (oldAlert) oldAlert.replaceWith(alertNode);
      else {
        const vNode = textEl.querySelector('.dl-verdict') || textEl.firstChild;
        if (vNode && vNode.parentNode) vNode.parentNode.insertBefore(alertNode, vNode);
        else textEl.prepend(alertNode);
      }
    }

    // 第 4 道铁闸可选自动重刷（仅对最新层、生成已结束、且该层尚未自动重试过时最多重刷 1 次）
    if (!generating && id === chat().length - 1 && autoRetryEnabled()) {
      const retryId = `${chatKey()}:${id}`;
      if (W.__DL_BATTLE_AUTO_RETRIED__ !== retryId) {
        W.__DL_BATTLE_AUTO_RETRIED__ = retryId;
        W.setTimeout(() => triggerCorrectionRegen(`上一轮触发了战斗防口胡拦截（${allIssues.join('；')}），请严格服从本轮裁决单重写！`), 180);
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

  // ───────── 显示 ─────────
  const seen = new WeakMap(); // .mes_text → 上次处理时的原文与外观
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
  function proseNodes(text, msg, id, partNo, look) {
    const clean = String(text || '').replace(PLACEHOLDER, '');
    if (!clean.trim()) return [];
    if (Prose) {
      try {
        const base = `${chatKey()}:${id}:${msg.swipe_id || 0}:${partNo}`;
        return Prose.build(clean, {
          format: (src) => formatted(src, msg, id), stat: statFor(id), acts: ACTS, avatars: W.DLAvatars || null, chosen: chosen(), persona: persona(),
          floor: base, playAt: (key) => playAt(key, id),
        });
      } catch (e) { console.error(`[${NAME}] 第 ${id} 层正文没画出来，按酒馆原样显示`, e); }
    }
    const box = D.createElement('div');
    box.innerHTML = formatted(clean, msg, id);
    return [...box.childNodes];
  }
  // 正文区模式：只填占位。占位不在（显示正则没开）返回 false，交给整层模式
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
        const text = `回复里有 <content>，但卡里的“斗罗正文区”显示正则没有生效（角色正则没被允许，或被关掉了）。这一层先按整层显示，同层别的前端可能被重画；请在正则设置里允许本角色的正则。`;
        console.warn(`[${NAME}]`, text);
        try { if (W.toastr && W.toastr.warning) W.toastr.warning(text, NAME, { timeOut: 12000 }); } catch (_) { /* 没有 toastr */ }
      }
      return false;
    }
    const now = look || currentLook();
    const keeps = currentKeeps();
    const keepsKey = keeps ? `${+!!keeps.think}${+!!keeps.interleave}${+!!keeps.type}` : '';
    const inners = [...raw.matchAll(CONTENT_ALL)].map((m) => m[1]);
    const live = id >= chat().length - 2 ? statVersion : 0;
    const srcParts = [];
    slots.forEach((slot, i) => {
      const inner = cleanPresetTags(excludeFloorText(inners[i] || '', exclusion), keeps);
      const src = [inner, msg.swipe_id || 0, now.key, live, keepsKey].join('\u0000');
      srcParts.push(src);
      if (slot.__dlSrc !== src) {
        slot.replaceChildren(...proseNodes(inner, msg, id, i, now));
        slot.__dlSrc = src;
        mes.__dlNotifiedSrc = '';
      }
      if (Prose) Prose.look(slot, now);
    });
    const blocks = [...raw.matchAll(UPD_ALL)].map((m) => ({ block: m[1], closed: !!m[2] }));
    [...textEl.querySelectorAll(SLOT_UPD)].forEach((slot, i) => {
      const part = blocks[i];
      const src = part ? `${part.closed}\u0000${part.block}` : '';
      srcParts.push(src);
      if (slot.__dlSrc === src) return;
      slot.replaceChildren(...(part ? [card(part)] : []));
      slot.__dlSrc = src;
      mes.__dlNotifiedSrc = '';
    });
    if (textEl.dataset.dlpTheme && Prose) Prose.look(textEl, null); // 整层模式留下的主题标记撤掉，样式只罩住正文区
    syncReview(textEl, raw);
    syncBattleWidgets(mes, textEl, raw, id);
    ensureSlot(textEl, id);
    notifyFrontend(mes, textEl, id, srcParts.join('\u0001'));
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
    const prose = !!Prose && Prose.has(shown);
    // 画过的层也要重画：比如叙事核心撤下块标签后，这一层不再算“正文格式”，不重画就会留着旧的块
    if (shown !== raw || shown.includes(OPEN) || HAS_PLACEHOLDER.test(shown) || prose || seen.has(textEl)) {
      const now = look || currentLook();
      const src = [shown, msg.swipe_id || 0, prose ? now.key : '', prose && id >= chat().length - 2 ? statVersion : 0, keepsKey].join('\u0000');
      if (seen.get(textEl) !== src || !textEl.querySelector(':scope > [data-dl-snap]')) {
        const nodes = [];
        const zoned = HAS_CONTENT.test(shown); // 有正文区但显示正则没生效：只有区内画气泡，区外按酒馆原样
        splitBlocks(shown).forEach((part, i) => {
          if (part.block != null) nodes.push(card(part));
          else if (!zoned) nodes.push(...proseNodes(part.text, msg, id, i, now));
          else {
            let pos = 0, k = 0;
            for (const m of part.text.matchAll(CONTENT_ALL)) {
              nodes.push(...plainNodes(part.text.slice(pos, m.index), msg, id));
              const box = el('div', { 'data-dl-zone': '' }, ...proseNodes(m[1], msg, id, `${i}.${k++}`, now));
              if (Prose) Prose.look(box, now);
              nodes.push(box);
              pos = m.index + m[0].length;
            }
            nodes.push(...plainNodes(part.text.slice(pos), msg, id));
          }
        });
        textEl.replaceChildren(...nodes);
        seen.set(textEl, src);
        mes.__dlNotifiedSrc = '';
      }
      if (Prose) Prose.look(textEl, prose && !HAS_CONTENT.test(shown) ? now : null);
      syncBattleWidgets(mes, textEl, raw, id);
      ensureSlot(textEl, id);
      notifyFrontend(mes, textEl, id, src);
      return;
    } else if (textEl.dataset.dlpTheme && Prose) Prose.look(textEl, null);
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
  const dropExact = (text, blocks) => blocks.reduce((t, b) => (t.includes(b) ? t.split(b).join('') : t), text);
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
    for (const m of list) {
      if (!m) continue;
      mapText(m, (t) => {
        let out = dropExact(t, old);
        if (out !== t) removed += 1;
        if (m.role === 'assistant') out = out.replace(PLACEHOLDER, '');
        return out;
      });
    }
    return removed;
  }
  function trimText(prompt, n) {
    const old = oldBlocks(n);
    const out = dropExact(prompt, old).replace(PLACEHOLDER, '');
    return { out, removed: old.filter((b) => prompt.includes(b)).length };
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
      if (_type !== 'quiet') {
        activeMainGen = { at: Date.now(), injected: false, promptText: '' };
      }
    });
    const ended = () => { if (generating) { generating = false; generatedAt = W.performance.now(); } activeMainGen = null; };
    on(E.GENERATION_ENDED, ended);
    on(E.GENERATION_STOPPED, ended);
    on(E.CHAT_CHANGED, () => { generating = false; generatedAt = -1e9; activeMainGen = null; played.clear(); });
    // 变量更新完：技能卡要用到新写进去的魂环，最后几层重画
    (async () => {
      try {
        await waitGlobalInitialized('Mvu');
        const bump = () => { statVersion += 1; later(); };
        on(Mvu.events.VARIABLE_INITIALIZED, bump);
        on(Mvu.events.VARIABLE_UPDATE_ENDED, () => { bump(); W.setTimeout(bump, 900); });
      } catch (_) { /* 没有 MVU 时技能卡只用正文补写的资料 */ }
    })();
    W.addEventListener('dl-avatars-ready', restyle);
    W.addEventListener('dl-settings-changed', restyle);
    W.addEventListener('dl-ext-changed', restyle); // 叙事核心登记、撤下块标签时重画
    W.addEventListener('dl-ext-registry-changed', restyle);
    W.addEventListener('dl-luck-changed', restyle);
    const onStorage = (e) => { if (!e || e.key === STORE_KEY) restyle(); };
    W.addEventListener('storage', onStorage);
    let lookMo = null;
    if (W.MutationObserver) {
      lookMo = new W.MutationObserver(restyle);
      lookMo.observe(D.documentElement, { attributes: true, attributeFilter: ['data-dl-theme', 'data-dl-motion'] });
    }
    try { if (typeof getButtonEvent === 'function') on(getButtonEvent('排除渲染'), () => openExclusion(() => { exclusion = readExclusion(); restyle(); })); } catch (e) { console.warn(`[${NAME}] “排除渲染”按钮没接上`, e); }
    function ensureGenVerdict() {
      if (!activeMainGen || Date.now() - activeMainGen.at > 45000) return '';
      if (activeMainGen.promptText) return activeMainGen.promptText;
      const st = latestStat();
      const uText = latestUserMessage();
      const v = prepareBattleVerdict(st, uText);
      if (!v) return '';
      W.__DL_BATTLE_VERDICT__ = { at: Date.now(), verdict: v };
      let out = formatVerdictPrompt(v);
      const retry = W.__DL_BATTLE_RETRY_HINT__;
      if (retry && Date.now() - retry.at < 30000) {
        delete W.__DL_BATTLE_RETRY_HINT__;
        out += '\n【重刷纠偏警告】：' + retry.text;
      }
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
          console.info(`[${NAME}] 已注入本轮真随机战斗裁决单`);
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

    // 流式生成时酒馆会反复重写消息正文，用 MutationObserver 跟上；酒馆助手挂前端 iframe 的改动跳过
    const queue = new Set();
    let mo = null;
    const root = D.getElementById('chat');
    if (root && W.MutationObserver) {
      mo = new W.MutationObserver((records) => {
        for (const r of records) {
          const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
          if (t && t.closest && t.closest('.TH-render, .TH-streaming')) continue;
          const changed = [...(r.addedNodes || []), ...(r.removedNodes || [])];
          if (r.type === 'childList' && changed.length && changed.every((n) => n.nodeType === 1 && n.matches && n.matches('.TH-render, .TH-streaming'))) continue;
          const mes = t && t.closest ? t.closest('.mes') : null;
          if (mes) queue.add(mes);
          for (const n of r.addedNodes || []) if (n.nodeType === 1) { if (n.matches && n.matches('.mes')) queue.add(n); else if (n.querySelectorAll) n.querySelectorAll('.mes').forEach((m) => queue.add(m)); }
        }
        const batch = [...queue];
        queue.clear();
        if (!batch.length) return;
        const look = currentLook();
        batch.forEach((mes) => process(mes, look));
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
        if (lookMo) lookMo.disconnect();
        if (timer) W.clearTimeout(timer);
        pendingNotify.forEach((tid) => W.clearTimeout(tid));
        pendingNotify.clear();
        luckLock.detach();
        W.removeEventListener('dl-avatars-ready', restyle);
        W.removeEventListener('dl-settings-changed', restyle);
        W.removeEventListener('dl-ext-changed', restyle);
        W.removeEventListener('dl-ext-registry-changed', restyle);
        W.removeEventListener('dl-luck-changed', restyle);
        W.removeEventListener('storage', onStorage);
        closeExclusion();
        style.remove();
        proseStyle.remove();
        D.querySelectorAll('#chat .mes_text[data-dlp-theme]').forEach((t) => { delete t.dataset.dlpTheme; delete t.dataset.dlpMotion; delete t.dataset.dlpSurface; });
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
