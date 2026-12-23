"use strict";
/* O'yinlar. index.html dagi osmon, shisha va karta ustida ishlaydi, faqat ochilganda yuklanadi.
   Fayl o'zgarsa, index.html dagi OYIN_FAYL ham o'zgaradi (qiymatini test aytadi). */
OYIN = (() => {
  const {gl, dastur, S, olcham} = Osmon.asos();
  const rgbM = {}, rang = h => rgbM[h] || (rgbM[h] = rgb(h)), tasodif = (a, b) => a + Math.random() * (b - a), oraliq = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- shakllar: hammasi bitta chaqiruvda, osmonni sindirib chiziladi ---------- */
  const VS = `#version 300 es
layout(location=0) in vec4 i0;layout(location=1) in vec4 i1;layout(location=2) in vec4 i2;layout(location=3) in vec4 i3;
uniform vec2 R;uniform float DP;out vec2 p;flat out vec4 a0,a1,a2,a3;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;p=c*(i0.zw+(i1.w<1.5?9.:0.))*DP;
 float cs=cos(i1.y),sn=sin(i1.y);vec2 q=vec2(cs*p.x-sn*p.y,sn*p.x+cs*p.y)+i0.xy*DP;
 gl_Position=vec4(q.x/R.x*2.-1.,1.-q.y/R.y*2.,0.,1.);a0=i0*DP;a1=vec4(i1.x*DP,i1.y,i1.z*DP,i1.w);a2=i2;a3=i3;}`;
  /* tur: 0 shisha quti, 1 shisha tomchi, 2 nur, 3 yorug' chiziq, 4 yumshoq bulutcha */
  const FS = `#version 300 es
precision highp float;uniform sampler2D S;uniform vec2 R,LT;uniform float DP,QO;in vec2 p;flat in vec4 a0,a1,a2,a3;out vec4 o;
const vec3 LW=vec3(.299,.587,.114);
float h1(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 aks(vec2 u){return 1.-abs(1.-abs(u));}
void main(){float al=a3.x*QO;vec2 h=a0.zw,v=p/h;int k=int(a1.w+.5);
 if(k==2){float d=length(v),g=exp(-d*d*5.)*smoothstep(1.,.6,d);o=vec4(a2.rgb*g*al,0.);return;}
 if(k==3){float y=v.y*v.y,u=v.x*.5+.5,f=a3.z>.5?u*u*smoothstep(1.,.97,u):smoothstep(0.,.04,u)*smoothstep(1.,.96,u);o=vec4((a2.rgb*exp(-y*8.)*.45+vec3(exp(-y*160.)))*f*smoothstep(1.,.7,abs(v.y))*al,0.);return;}
 if(k==4){float d=length(v),a=smoothstep(1.,0.,d);a*=a*al;o=vec4(a2.rgb*a,a);return;}
 vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),nl=normalize(LT);
 if(k==1){float l=length(v),r=min(h.x,h.y),d=(l-1.)*r,cv=clamp(.5-d,0.,1.),so=.26*exp(-max(d,0.)/(3.4*DP))*smoothstep(9.*DP,4.*DP,d)*(1.-cv);
  if(cv<=0.){o=vec4(0.,0.,0.,so*al);return;}
  float l2=min(l*l,1.),z=sqrt(1.-l2);
  vec2 u=aks(mix(a0.xy/R,vec2(.5,.42),.3)+v*(.5+.5*l2)*vec2(.30,.30*R.x/R.y));
  vec3 c=textureLod(S,vec2(u.x,1.-u.y),.6).rgb,t=a2.rgb;float lu=dot(c,LW);
  vec3 b=mix(c,t*(.26+1.05*lu),a2.a);float f=dot(v,nl);
  b*=.72+.34*z;b+=t*pow(max(-f,0.),2.2)*l2*.62;float fr=pow(1.-z,3.);b+=(vec3(.4)+.6*t)*fr*.26;
  float ln=smoothstep(1.3*DP,.1*DP,abs(d+.9*DP));b+=ln*(.14+.72*pow(abs(f),2.2)*(f>0.?1.:.6));
  vec2 q=v-nl*.56;q=vec2(dot(q,nl)/.12,dot(q,vec2(-nl.y,nl.x))/.27);b+=smoothstep(1.,.1,length(q))*.7;
  b+=a3.z*t;o=vec4(min(b,1.)*cv*al,(cv+so)*al);return;}
 vec2 q=abs(p)-h+a1.x;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-a1.x,cv=clamp(.5-d,0.,1.);
 if(cv<=0.){o=vec4(0.,0.,0.,.16*exp(-d/(4.*DP))*smoothstep(9.*DP,4.*DP,d)*al);return;}
 vec2 g=length(max(q,0.))>0.?normalize(max(q,0.)):(q.x>q.y?vec2(1,0):vec2(0,1));g*=sign(p+1e-4);
 float x=clamp(1.+d/a1.z,0.,1.),eg=1.-sqrt(max(0.,1.-x*x)),j=h1(gl_FragCoord.xy)*6.2832,lod=a3.y;vec2 off=-g*eg*a1.z*1.7;vec3 c=vec3(0.),w=vec3(0.);
 for(int i=0;i<6;i++){float s=float(i)/5.*2.-1.,a=j+float(i)*2.39996,rr=sqrt((float(i)+.5)/6.)*exp2(lod)*2.9*min(1.,lod);vec2 u=aks((px+off*(1.+.13*s)+vec2(cos(a),sin(a))*rr)/R);
  vec3 m=clamp(vec3(1.-abs(s-.6)*1.1,1.-abs(s)*1.1,1.-abs(s+.6)*1.1),.08,1.);c+=textureLod(S,vec2(u.x,1.-u.y),max(lod-.9,0.)).rgb*m;w+=m;}
 c/=w;float lu=dot(c,LW);c=max(mix(vec3(lu),c,1.18),0.);c=mix(c,a2.rgb*(.3+lu),a2.a);
 float f=dot(g,nl),li=pow(abs(f),2.2)*(f>0.?1.:.72),ln=smoothstep(1.15*DP,.1*DP,abs(d+.75*DP));
 c+=(ln*(.13+.87*li)+x*x*x*.16*li)*vec3(1.,.98,.95)*.85+a3.z*a2.rgb*x*x*x;o=vec4(min(c,1.)*cv*al,cv*al);}`;
  const D = dastur(FS, VS), KOP = 460, BUF = new Float32Array(16 * KOP), VB = gl.createBuffer(), VA = gl.createVertexArray();
  gl.bindVertexArray(VA); gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.bufferData(gl.ARRAY_BUFFER, BUF.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i, 1); }
  gl.bindVertexArray(null);
  const QUTI = 0, TOMCHI = 1, NUR = 2, CHIZIQ = 3, BULUT_ = 4, OQ = [1, 1, 1];
  let soni = 0, korinish = 0, maqsad = 0;
  const shakl = (tur, x, y, w, h, r, kuch = 0, al = 1, {burch = 0, aylan = 0, chuqur = 14, xira = 0, nur = 0} = {}) => { if (soni >= KOP || al <= .003) return; BUF.set([x, y, w, h, burch, aylan, chuqur, tur, r[0], r[1], r[2], kuch, al, xira, nur, 0], 16 * soni++); };
  const chiz = () => { if (!soni || korinish <= .002) return; const [W, H, dp] = olcham();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(D.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S);
    gl.uniform1i(D.u("S"), 0); gl.uniform2f(D.u("R"), W, H); gl.uniform1f(D.u("DP"), dp); gl.uniform1f(D.u("QO"), korinish); gl.uniform2f(D.u("LT"), -.62, -.78);
    gl.bindVertexArray(VA); gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BUF, 0, 16 * soni); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, soni); gl.bindVertexArray(null); gl.disable(gl.BLEND); };

  /* ---------- uchqunlar ---------- */
  let zarra = [];
  const sochil = (x, y, r, n, kuch, katta = 5) => { for (let i = 0; i < n; i++) { const a = tasodif(0, 6.283), v = tasodif(.25, 1) * kuch; zarra.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, u: 0, m: tasodif(.35, .8), k: tasodif(.6, 1.4) * katta, r}); } if (zarra.length > 150) zarra.splice(0, zarra.length - 150); };
  const zarralar = dt => { zarra = zarra.filter(z => (z.u += dt) < z.m); for (const z of zarra) { z.vx *= 1 - 2.4 * dt; z.vy = z.vy * (1 - 2.4 * dt) + 130 * dt; z.x += z.vx * dt; z.y += z.vy * dt; const q = 1 - z.u / z.m; shakl(NUR, z.x, z.y, z.k * 2.4, z.k * 2.4, z.r, 0, q * 1.3); } };

  /* ---------- maydon ---------- */
  document.head.append(el("style", "", `
#maydon{position:fixed;inset:0;touch-action:none;padding-bottom:env(safe-area-inset-bottom)}
#maydon[hidden]{display:none}
#ust_{position:absolute;left:0;right:0;top:calc(16px + env(safe-area-inset-top));max-width:480px;margin:auto;height:76px;text-shadow:0 2px 20px #0008,0 0 3px #0004}
#ust_ button{position:absolute;left:14px;top:4px;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;transition:opacity .3s}#ust_ svg{width:22px}
#ochko{position:absolute;left:84px;right:84px;text-align:center;pointer-events:none}
#ochko b{display:block;font-weight:250;font-size:58px;line-height:1;letter-spacing:-.045em}#ochko small{font-size:14px;color:#ffffffd0}
#ochko b.sakra{animation:sakra .3s}
#maslahat{position:absolute;left:24px;right:24px;top:36%;text-align:center;font-size:20px;font-weight:500;text-shadow:0 2px 18px #000a;pointer-events:none;transition:opacity .5s;text-wrap:balance}
#maslahat.ket{opacity:0}
.uchar{position:absolute;font-size:22px;font-weight:500;pointer-events:none;text-shadow:0 1px 10px #0009;transform:translate(-50%,-50%);animation:uchar .85s ease-out both}
@keyframes uchar{0%{opacity:0;margin-top:8px}20%{opacity:1}100%{opacity:0;margin-top:-46px}}
#qush{position:absolute;left:0;top:0;pointer-events:none;will-change:transform}
#dok{position:absolute;left:0;right:0;bottom:calc(18px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:12px;padding:0 14px;max-width:480px;margin:auto}
#dok button{width:78px;height:78px;border-radius:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:13px;text-shadow:0 1px 8px #0009}#dok svg{width:28px;height:28px}
.maydonda #tepa,.maydonda #harorat{opacity:0;pointer-events:none}
.katak{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:24px 12px 10px}
.katak button{min-width:0;height:148px;border-radius:38px;padding:18px 18px 16px;display:flex;flex-direction:column;justify-content:space-between;text-align:left}
.katak svg{width:38px;height:38px;stroke-width:1.4}.katak b{display:block;font-weight:500;font-size:18px;line-height:1.15;letter-spacing:-.01em}.katak small{display:block;margin-top:4px;font-size:14px;color:#ffffffcc}
.natija{font-weight:250!important;font-size:92px!important;letter-spacing:-.05em!important;line-height:.95!important}
.vaqt{flex:none;height:4px;margin:2px 14px 16px;border-radius:2px;background:#ffffff2e;overflow:hidden}.vaqt i{display:block;height:100%;border-radius:2px;background:#fff;transform-origin:0 50%;animation:vaqt 15s linear both}
@keyframes vaqt{to{transform:scaleX(0)}}
.savol .matn{min-height:150px;max-height:calc(100vh - 330px)}.savol .xulosa{font-size:19px;line-height:1.36;white-space:pre-line}
@media (max-height:640px){.katak button{height:116px;padding:14px 16px 13px;border-radius:32px}.katak svg{width:32px;height:32px}.katak{padding-top:16px}#dok button{height:68px}.savol .matn{min-height:110px;max-height:calc(100vh - 262px);padding:12px 10px 12px}.savol .xulosa{font-size:17px;line-height:1.3}.savol .fikr{margin-top:12px}}`));
  Object.assign(BELGI, {
    tomchi: "M15.200 9.300a5.400 5.400 0 1 1-10.800 0 5.400 5.400 0 0 1 10.800 0ZM20 17.200a3.300 3.300 0 1 1-6.600 0 3.300 3.300 0 0 1 6.600 0ZM7 9.200a2.800 2.800 0 0 1 2.700-2.700M9.500 19.500v.01",
    qush: "M3 13.500c3.500.6 5.300-.6 7-3.300 1.600-2.600 3.800-3.900 6.500-3.200 1.200.3 2 1 2.400 2l3 .900-3.200 1c-.6 4.600-4.200 7.600-9.200 7.100C6.500 17.700 4 16 3 13.500ZM10 13.500c2 .4 3.600-.2 4.800-1.700M14.500 6.800 12 3.500M17 6.900l-.8-3.600M16.300 9.500v.01",
    shamol: "M3 9h11.500a2.700 2.700 0 1 0-2.600-3.500M3 13h15.500a2.700 2.700 0 1 1-2.600 3.500M3 17h7",
    qalqon: "M12 3.500 19 6v5.500c0 4.300-2.800 7.500-7 9-4.200-1.500-7-4.700-7-9V6ZM9 12l2.200 2.200L15.200 10",
    yulduz: "M14.500 4.500l1.500 3.700 3.900.3-3 2.500 1 3.900-3.400-2.100-3.300 2.100.9-3.900-3-2.500 4-.3ZM9 13.500l-5.500 6M8 10.500 4.500 14M12.500 16.500 9.500 20",
    chaqmoq: "M13 3 6 13.500h5L10 21l7.500-11h-5Z",
    oy: "M19.500 14.300A8 8 0 0 1 9.700 4.500a8 8 0 1 0 9.800 9.800Z", qayta: "M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4h-4", orqa: "M14.500 5.500 8 12l6.500 6.500"});
  const maydon = el("section"), ust_ = el("div"), ochko_ = el("div"), ochkoB = el("b"), ochkoS = el("small"), maslahat = el("div"), dok = el("div"), yopT = shisha(el("button"), "tugma");
  maydon.id = "maydon"; ust_.id = "ust_"; ochko_.id = "ochko"; maslahat.id = "maslahat"; dok.id = "dok"; maydon.hidden = true;
  yopT.setAttribute("aria-label", "Закрыть игру"); yopT.append(belgi("yoq")); ochko_.append(ochkoB, ochkoS); ust_.append(yopT, ochko_); maydon.append(maslahat, ust_, dok); document.body.append(maydon);
  let M = {w: 0, h: 0, past: 0, keng: 0, chap: 0, tepa: 0}, shishalar = [];
  const olchov = () => { const r = maydon.getBoundingClientRect(); if (!r.width) return; M = {w: r.width, h: r.height, past: parseFloat(getComputedStyle(maydon).paddingBottom) || 0, keng: Math.min(r.width, 480), chap: (r.width - Math.min(r.width, 480)) / 2, tepa: ust_.offsetTop};
    shishalar = [...maydon.querySelectorAll("button")].map(e => { const q = e.getBoundingClientRect(); return {e, x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width / 2, h: q.height / 2, r: Math.min(q.width / 2, q.height / 2, parseFloat(getComputedStyle(e).borderRadius) || 40), b: 0}; }); };
  new ResizeObserver(olchov).observe(maydon);
  let bosilgan = null; maydon.addEventListener("pointerdown", e => { bosilgan = e.target.closest("button"); }); for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { bosilgan = null; });
  const uchar = (x, y, m) => { const u = el("i", "uchar", m); u.style.cssText = `left:${x}px;top:${y}px;font-style:normal`; maydon.append(u); setTimeout(() => u.remove(), 900); };
  const ochkoYoz = (v, sakra) => { ochkoB.textContent = v; if (sakra && !SOKIN) { ochkoB.classList.remove("sakra"); void ochkoB.offsetWidth; ochkoB.classList.add("sakra"); } };
  const ayt_ = m => { maslahat.textContent = m || ""; maslahat.classList.toggle("ket", !m); };

  /* ---------- rekordlar: telefonda va Telegram bulutida ---------- */
  const REK = {}, son = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  const oqi = m => { try { const j = JSON.parse(m); for (const i in j) if (Number.isFinite(j[i])) REK[i] = Math.max(REK[i] || 0, j[i]); } catch {} };
  try { oqi(localStorage.getItem("oyin")); } catch {}
  try { if (BULUT) BULUT.getItem("oyin", (e, v) => { if (!e && v) { oqi(v); if (ekran === "menyu") menyuYoz(); } }); } catch {}
  const rekord = (id, v) => { if (v <= (REK[id] || 0)) return false; REK[id] = v; const j = JSON.stringify(REK); try { localStorage.setItem("oyin", j); } catch {} try { if (BULUT) BULUT.setItem("oyin", j); } catch {} return true; };

  /* ---------- ekranlar ---------- */
  let ekran = "", faol = null, nomer = 0, oldin = 0;
  const OYINLAR = {
    t: {nom: "Капли", izoh: "Соединяйте до солнца", belgi: "tomchi", ish: tomchilar}, p: {nom: "Полёт Худхуда", izoh: "Летите сквозь погоду", belgi: "qush", ish: parvoz},
    o: {nom: "Живое небо", izoh: "Просто для души", belgi: "shamol", ish: osmonda}, f: {nom: "Обман или нет?", izoh: "10 сообщений", belgi: "qalqon"}};
  const orqaga = () => { if (band_) return; tebran("light"); ekran === "menyu" ? uyga() : menyu(); };
  try { TG.BackButton.onClick(orqaga); } catch {}
  yopT.onclick = orqaga;
  oyinQadam = hz => { const dt = oraliq((hz - oldin) / 1000, .001, .034); oldin = hz; if (!faol) return; soni = 0; korinish += (maqsad - korinish) * Math.min(1, dt * 9); faol.qadam(dt, hz); zarralar(dt);
    for (const g of shishalar) { g.b += ((bosilgan === g.e ? 1 : 0) - g.b) * .22; shakl(QUTI, g.x, g.y, g.w * (1 - .05 * g.b), g.h * (1 - .05 * g.b), [0, 0, 0], .22, 1, {burch: g.r, chuqur: 15, xira: 2.6, nur: 0}); } };
  function toza() { nomer++; const f = faol; faol = null; if (f && f.yop) f.yop(); soni = 0; korinish = maqsad = 0; zarra = []; Osmon.qatlam(null); maydon.hidden = true; dok.replaceChildren(); $("sahna").classList.remove("maydonda"); clearTimeout(savolV); }
  const REKMATN = id => id === "o" ? OYINLAR.o.izoh : REK[id] ? "Рекорд " + son(REK[id]) : OYINLAR[id].izoh;
  const menyuYoz = () => { for (const e of document.querySelectorAll("[data-oyin] small")) e.textContent = REKMATN(e.closest("[data-oyin]").dataset.oyin); };
  function menyu() {
    toza(); ekran = "menyu"; oyinda = true; joriy = -1; mavzu = -1; havoKatta(false); $("nuqta").hidden = true; try { TG.BackButton.show(); } catch {}
    const b = el("div", "bosh"), k = el("div", "katak"), p = el("div", "past tugma"); b.append(el("h1", "", "Поиграем?"));
    for (const id in OYINLAR) { const o = OYINLAR[id], t = shisha(el("button"), "tugma"), m = el("span"); t.dataset.oyin = id; m.append(el("b", "", o.nom), el("small", "", REKMATN(id))); t.append(belgi(o.belgi), m); t.onclick = () => { if (!band_) { tebran("medium"); boshla(id); } }; k.append(t); }
    p.append(tugma("kat", "", "orqa", () => orqaga(), "К сообщениям")); Osmon.ol(sof(), 0, 0); return kirit([b, k, p]);
  }
  function uyga() { toza(); ekran = ""; oyinda = false; try { TG.BackButton.hide(); } catch {} $("nuqta").hidden = !hamma.length; kirish(vaqt_); }
  async function boshla(id) {
    if (id === "f") return viktorina(); band_ = true; await harakat({y: -36, s: 1.04, o: 0}, 240);
    const k = $("karta"); k.replaceChildren(); delete k.dataset.g; SH.royxat = []; toza(); ekran = id; $("sahna").classList.add("maydonda"); maydon.hidden = false; ochkoYoz(0); ochkoS.textContent = REK[id] ? "рекорд " + son(REK[id]) : ""; ochko_.hidden = id === "o"; ayt_("");
    olchov(); maqsad = 1; zarra = []; faol = OYINLAR[id].ish(); olchov(); Osmon.qatlam(chiz, faol.siljish); band_ = false;
  }
  async function tugat(id, v) {
    const n = nomer, yangi = rekord(id, v); maqsad = 0; await kut(330); if (n !== nomer) return; toza(); ekran = "natija"; tebran(yangi ? "success" : "warning");
    natija(id, son(v), yangi ? "Новый рекорд!" : `Рекорд ${son(REK[id] || 0)}`, () => boshla(id));
  }
  function natija(id, katta, izoh, qayta) {
    const b = el("div", "bosh"), p = el("div", "past tugma"); b.style.paddingBottom = "26px"; b.append(el("p", "", OYINLAR[id].nom), el("h1", "natija", katta), el("p", "", izoh)); b.firstChild.style.marginTop = 0; b.children[1].style.marginTop = "10px";
    p.append(tugma("kat", "", "qayta", () => { if (!band_) { tebran("medium"); qayta(); } }, "Ещё раз"), tugma("dum", "Все игры", "oyin", orqaga)); return kirit([b, p]);
  }

  /* ---------- 1. Tomchilar: bir xillari qo'shilib, oxiri quyoshga aylanadi ---------- */
  function tomchilar() {
    const KENG = 340, RAD = [15, 21, 28, 36, 45, 55, 66, 78, 91, 104], OQISH = 1500, HOLAT = "oyin_t",
      RANG = ["#cfeaff", "#7cc8ff", "#4f86ff", "#7a5cff", "#c65cff", "#ff5fa6", "#ff5a4f", "#ff8f3f", "#ffc84a", "#fff0b0"].map(rang);
    const tanla = () => { const q = Math.random(); return q < .34 ? 0 : q < .62 ? 1 : q < .82 ? 2 : q < .94 ? 3 : 4; };
    let toplar = [], ochko = 0, hozir = tanla(), keyin = tanla(), x = KENG / 2, nishon = x, kutish = 0, ushlab = false, xavf = 0, tugadi = false, ketma = 0, ketmaV = 0, tomchiU = 0;
    try { const h = JSON.parse(localStorage.getItem(HOLAT)); if (h && h.t.length) { toplar = h.t.map(([l, x, y]) => ({l, x, y, px: x, py: y, vx: 0, vy: 0, u: 1, yosh: 9, q: 0, qv: 0})); ochko = h.o; hozir = h.h; keyin = h.k; ochkoYoz(son(ochko)); } } catch {}
    const saqla = () => { try { toplar.length && !tugadi ? localStorage.setItem(HOLAT, JSON.stringify({t: toplar.map(b => [b.l, Math.round(b.x), Math.round(b.y)]), o: ochko, h: hozir, k: keyin})) : localStorage.removeItem(HOLAT); } catch {} };
    if (!toplar.length) ayt_("Ведите пальцем и отпустите каплю. Одинаковые сливаются");
    const joy = () => { const w = Math.min(M.keng - 28, (M.h - 230) * .78), m = w / KENG, tepa = M.tepa + 156, past = M.h - M.past - 16; return {m, chap: (M.w - w) / 2, tepa, past, bal: (past - tepa) / m, w}; };
    const rad = b => RAD[b.l] * (.62 + .38 * Math.min(1, b.u / .18));
    const qosh = (l, x, y, vx = 0, vy = 0) => { const b = {l, x, y, px: x, py: y, vx, vy, u: 0, yosh: 0, q: .16, qv: 0}; toplar.push(b); return b; };
    const tashla = () => { if (tugadi || kutish > 0) return; const b = qosh(hozir, x, -34, 0, 60); b.u = 1; b.q = 0; hozir = keyin; keyin = tanla(); kutish = .42; tomchiU = 0; tebran("light"); ayt_(""); saqla(); };
    const birlash = (a, b, j) => {
      a.yoq = b.yoq = true; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, px = j.chap + mx * j.m, py = j.tepa + my * j.m, l = a.l + 1; ketma = ketmaV > 0 ? Math.min(5, ketma + 1) : 1; ketmaV = .7;
      let v = (l * (l + 1) / 2) * ketma; if (l < RAD.length) qosh(l, mx, my, (a.vx + b.vx) / 2, (a.vy + b.vy) / 2 - 40); else { v += 200; Osmon.chaqmoq(); tebran("success"); sochil(px, py, RANG[9], 40, 420, 8); }
      ochko += v; ochkoYoz(son(ochko), true); uchar(px, py, ketma > 1 ? `+${v} ×${ketma}` : "+" + v); sochil(px, py, RANG[Math.min(l, 9)], 7 + l * 2, 110 + l * 26, 3 + l * .5); tebran(l > 5 ? "heavy" : l > 2 ? "medium" : "light"); };
    const yur = (h, j) => {
      for (const b of toplar) { b.u += h; b.yosh += h; b.vy += OQISH * h; b.px = b.x; b.py = b.y; b.x += b.vx * h; b.y += b.vy * h; }
      for (let i = 0; i < toplar.length; i++) { const a = toplar[i]; if (a.yoq) continue; const ra = rad(a);
        for (let k = i + 1; k < toplar.length; k++) { const b = toplar[k]; if (b.yoq || a.yoq) continue; const rb = rad(b), rr = ra + rb, dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= rr * rr) continue;
          if (a.l === b.l && a.u > .1 && b.u > .1) { birlash(a, b, j); break; }
          const d = Math.sqrt(d2) || .01, nx = dx / d, ny = dy / d, p = rr - d, wa = rb * rb / (ra * ra + rb * rb), wb = 1 - wa; a.x -= nx * p * wa; a.y -= ny * p * wa; b.x += nx * p * wb; b.y += ny * p * wb;
          const t = ((b.x - b.px) - (a.x - a.px)) * -ny + ((b.y - b.py) - (a.y - a.py)) * nx, f = oraliq(t, -p * .5, p * .5); a.x += -ny * f * wa; a.y += nx * f * wa; b.x -= -ny * f * wb; b.y -= nx * f * wb; } }
      for (const b of toplar) { const r = rad(b); if (b.x < r) b.x = r; if (b.x > KENG - r) b.x = KENG - r; if (b.y > j.bal - r) { b.y = j.bal - r; b.x -= (b.x - b.px) * .06; }
        const vy = (b.y - b.py) / h, zarb = b.vy - vy; if (zarb > 260 && b.q < .05) b.q = Math.min(.16, zarb / 5200); b.vx = oraliq((b.x - b.px) / h, -900, 900) * .999; b.vy = oraliq(vy, -700, 1700); }
      if (toplar.some(b => b.yoq)) toplar = toplar.filter(b => !b.yoq); };
    const nishonga = e => { const j = joy(); nishon = (e.clientX - j.chap) / j.m; };
    maydon.onpointerdown = e => { if (e.target.closest("button") || tugadi) return; ushlab = true; nishonga(e); };
    maydon.onpointermove = e => { if (ushlab) nishonga(e); };
    maydon.onpointerup = () => { if (ushlab) { ushlab = false; const r = RAD[hozir] + 2; x = oraliq(nishon, r, KENG - r); tashla(); } }; maydon.onpointercancel = () => { ushlab = false; };
    return {
      sinov: {qosh, get toplar() { return toplar; }, get ochko() { return ochko; }, tashla: v => { x = nishon = v; kutish = 0; tashla(); }},
      qadam(dt, hz) {
        const j = joy(), r = RAD[hozir] + 2; nishon = oraliq(nishon, r, KENG - r); x += (nishon - x) * Math.min(1, dt * 22); kutish -= dt; ketmaV -= dt; tomchiU = Math.min(1, tomchiU + dt * 5);
        if (!tugadi) for (let i = 0; i < 8; i++) yur(dt / 8, j);
        const baland = Math.min(j.bal, ...toplar.filter(b => b.yosh > 1.1).map(b => b.y - rad(b)));
        xavf = baland < 0 ? xavf + dt : Math.max(0, xavf - dt * 2); if (xavf > 1.5 && !tugadi) { tugadi = true; saqla(); tebran("error"); (async n => { for (const b of [...toplar].sort((a, b) => a.y - b.y)) { if (n !== nomer) return; toplar = toplar.filter(q => q !== b); sochil(j.chap + b.x * j.m, j.tepa + b.y * j.m, RANG[b.l], 9, 170, 5); await kut(45); } if (n === nomer) tugat("t", ochko); })(nomer); }
        shakl(QUTI, M.w / 2, (j.tepa + j.past) / 2 - 4, j.w / 2 + 5, (j.past - j.tepa) / 2 + 9, [0, 0, 0], .16, 1, {burch: 34, chuqur: 22, xira: 1.6});
        const yaqin = oraliq(1 - baland / 70, 0, 1); if (yaqin > 0) shakl(CHIZIQ, M.w / 2, j.tepa, j.w / 2 - 8, 9, [1, .35, .25], 0, yaqin * (.45 + .25 * Math.sin(hz / 130)));
        if (!tugadi && kutish <= 0) { const px = j.chap + x * j.m; if (ushlab) for (let y = j.tepa - 6; y < j.past - 14; y += 17) shakl(NUR, px, y, 4.5, 4.5, OQ, 0, .5 * (1 - (y - j.tepa) / (j.past - j.tepa) * .7));
          const q = RAD[hozir] * j.m * (.4 + .6 * tomchiU); shakl(TOMCHI, px, j.tepa - 34 * j.m, q, q, RANG[hozir], .8, 1); }
        for (const b of toplar) { b.qv += (-b.q * 520 - b.qv * 13) * dt; b.q += b.qv * dt; const r = rad(b) * j.m; shakl(TOMCHI, j.chap + b.x * j.m, j.tepa + b.y * j.m, r * (1 + b.q), r * (1 - b.q), RANG[b.l], b.l === 9 ? .92 : .8, 1, {nur: b.l === 9 ? .35 : 0}); }
        const k = RAD[keyin] * .62; shakl(TOMCHI, M.chap + M.keng - 40, M.tepa + 29, k, k, RANG[keyin], .8, .92); },
      yop() { saqla(); maydon.onpointerdown = maydon.onpointermove = maydon.onpointerup = maydon.onpointercancel = null; }};
  }

  /* ---------- 2. Hudhud parvozi ---------- */
  function qushChiz(c, faza, ochiq) {
    /* Qanot: 1 tepada, -1 pastda. Tojcha qanot silkinganda yoyiladi */
    const qanot = Math.cos(faza), hid = "#f0a873", qora = "#241c22", oq = "#fff4e6";
    const patlar = (uzun, siqiq, xira) => { c.save(); c.translate(1, -3); c.rotate(-.42 - .10 * qanot); c.scale(1, siqiq); const yol = () => { c.beginPath(); c.moveTo(8, 0); c.bezierCurveTo(6, -16, -6, -uzun, -21, -uzun - 3); c.bezierCurveTo(-28, -uzun + 1, -30, -uzun * .62, -27, -14); c.bezierCurveTo(-24, -5, -12, 2, 8, 0); c.closePath(); };
      yol(); c.fillStyle = qora; c.fill(); c.clip(); c.strokeStyle = oq; c.lineWidth = 3.4; for (let i = 0; i < 4; i++) { const y = -9 - i * 7.4; c.beginPath(); c.moveTo(-34, y - 3); c.quadraticCurveTo(-14, y - 1, 10, y + 6); c.stroke(); }
      const g = c.createLinearGradient(0, -14, 0, 3); g.addColorStop(0, "#f0a87300"); g.addColorStop(.75, "#e99a64"); c.fillStyle = g; c.fillRect(-32, -14, 44, 20); if (xira) { c.fillStyle = "#2a1a2a66"; c.fillRect(-40, -60, 60, 70); } c.restore(); };
    c.save(); /* dum */ c.beginPath(); c.moveTo(-15, -3); c.lineTo(-41, 1 - qanot * 2); c.quadraticCurveTo(-46, 5, -41, 9 - qanot * 2); c.lineTo(-14, 6); c.closePath(); c.fillStyle = qora; c.fill(); c.clip(); c.strokeStyle = oq; c.lineWidth = 5; c.beginPath(); c.moveTo(-32, -8); c.lineTo(-32, 16); c.stroke(); c.restore();
    patlar(33, qanot * .86 || .01, true);
    for (let i = 0; i < 6; i++) { /* tojcha */ c.save(); c.translate(16, -14); c.rotate(-.30 - (i / 5) * (.55 + .75 * ochiq)); c.beginPath(); c.moveTo(-1, 2); c.quadraticCurveTo(-6, -10, -2.500, -21 + i * .9); c.quadraticCurveTo(4, -11, 3, 2); c.closePath(); c.fillStyle = i % 2 ? "#f6ad6c" : "#ea9150"; c.fill(); c.beginPath(); c.ellipse(-1.900, -18.500 + i * .9, 2.300, 3.700, -.12, 0, 7); c.fillStyle = qora; c.fill(); c.restore(); }
    const g = c.createLinearGradient(0, -16, 0, 15); g.addColorStop(0, "#f6b67f"); g.addColorStop(.55, hid); g.addColorStop(1, "#ffe6cc"); /* tana va bosh */
    c.beginPath(); c.moveTo(-19, 1); c.bezierCurveTo(-12, -10, 0, -11, 8, -14); c.bezierCurveTo(11, -22, 24, -23, 27, -14); c.bezierCurveTo(29, -7, 24, -2, 20, 2); c.bezierCurveTo(13, 13, -7, 15, -19, 6); c.closePath(); c.fillStyle = g; c.fill();
    c.beginPath(); c.moveTo(26.500, -15); c.quadraticCurveTo(39, -14.500, 49, -6); c.quadraticCurveTo(38, -10.500, 26, -10.500); c.closePath(); c.fillStyle = "#33272c"; c.fill();
    c.beginPath(); c.arc(20.500, -14.500, 2.500, 0, 7); c.fillStyle = "#1a1216"; c.fill(); c.beginPath(); c.arc(21.400, -15.400, .9, 0, 7); c.fillStyle = "#fff"; c.fill();
    patlar(36, qanot || .01, false);
  }
  function parvoz() {
    const yomgir = havo ? havo[3] : 0, qor = havo ? havo[4] : 0, OQISH = 1380 * (1 + .12 * yomgir - .08 * qor), SILK = -425, QX = 108, YARIM = 31, ORA = 238;
    let y = 0, vy = 0, faza = 0, silk = 0, ochko = 0, boshlandi = false, oldi = false, yol = 0, ustun = [], yulduz = [], puf = [], burilish = 0, bosqich = 0, shamol = 0, vaqt = 0, olgan = 0;
    const cv = el("canvas"), c = cv.getContext("2d"), ENI = 150, zich = Math.min(3, devicePixelRatio || 1); cv.id = "qush"; maydon.insertBefore(cv, ust_); let cm = 0;
    const joy = () => { const m = M.keng / 380; return {m, W: M.w / m, H: (M.h - M.past) / m, chap: M.chap / m}; };
    const j0 = joy(); y = j0.H * .44; ayt_("Касайтесь, чтобы взмахнуть крыльями");
    for (let i = 0; i < 9; i++) puf.push({x: tasodif(0, j0.W), y: tasodif(40, j0.H), r: tasodif(26, 90), k: tasodif(.35, 1.5)});
    const yangiUstun = (x, j) => { const t = Math.max(150, 214 - ochko * 1.7), o = ustun[ustun.length - 1], mn = 120 + t / 2, mx = j.H - 54 - t / 2, avval = o ? o.o : j.H * .46; const u = {x, t, o: oraliq(avval + tasodif(-170, 170), Math.min(mn, mx), Math.max(mn, mx)), s: ochko > 11 ? tasodif(10, Math.min(34, ochko)) : 0, f: tasodif(0, 6), oldi: false}; ustun.push(u); if (Math.random() < .55) yulduz.push({x: x + ORA / 2, y: oraliq((u.o + (o ? o.o : u.o)) / 2 + tasodif(-60, 60), 130, j.H - 80), u: tasodif(0, 6)}); };
    const osmonAlmash = i => { const v = VAQT[(VAQT.indexOf(HOZIR) + i) % 4]; Osmon.ol(havoda({...v, rang: v.rang.flatMap(rgb)}), i % 2, 0); };
    const bos = e => { if (e && e.target.closest("button") || oldi) return; if (!boshlandi) { boshlandi = true; ayt_(""); const j = joy(); for (let i = 0; i < 5; i++) yangiUstun(j.chap + QX + 330 + i * ORA, j); } vy = SILK; silk = 1; tebran("light"); };
    const tegdi = (px, py, j) => { if (py > j.H - 12 || py < 20) return true; for (const u of ustun) { const o = u.o + Math.sin(vaqt * 1.6 + u.f) * u.s; for (const [a, b] of [[-400, o - u.t / 2], [o + u.t / 2, j.H + 400]]) { const cx = u.x, cy = (a + b) / 2, q = Math.abs(px - cx) - YARIM + YARIM, w = Math.max(Math.abs(px - cx), 0), h = Math.max(Math.abs(py - cy) - ((b - a) / 2 - YARIM), 0); if (Math.hypot(w, h) < YARIM + 11.5) return true; } } return false; };
    const yiqil = j => { oldi = true; Osmon.chaqmoq(); tebran("error"); vy = -260; sochil((j.chap + QX) * j.m, y * j.m, rang("#ffb784"), 22, 260, 6); const n = nomer; setTimeout(() => { if (n === nomer) tugat("p", ochko); }, 1050); };
    maydon.onpointerdown = bos; const tugmacha = e => { if (e.code === "Space" && !e.repeat) bos(); }; addEventListener("keydown", tugmacha);
    return {
      sinov: {bos, get h() { return {y, vy, ochko, oldi, ustun, boshlandi}; }},
      qadam(dt) {
        const j = joy(), m = j.m, tez = oldi ? 0 : boshlandi ? 152 + Math.min(86, ochko * 2.3) : 70; vaqt += dt; yol += tez * dt; silk = Math.max(0, silk - dt * 2.6); faza += dt * (oldi ? 3 : 7 + silk * 19);
        for (const p of puf) { p.x -= (tez * .5 + 14) * p.k * dt; if (p.x < -p.r * 2) { p.x = j.W + p.r * 2; p.y = tasodif(60, j.H); } if (p.k < 1.05) { const a = .13 + .05 * p.k; for (const [dx, dy, q] of [[0, 0, 1], [-.8, .16, .7], [.85, .12, .75], [.2, -.3, .6]]) shakl(BULUT_, (p.x + dx * p.r) * m, (p.y + dy * p.r) * m, p.r * q * 1.5 * m, p.r * q * .8 * m, OQ, 0, a); } }
        if (boshlandi) { shamol = Math.sin(vaqt * .9) * 26 * yomgir; vy = Math.min(620, vy + (OQISH + shamol) * dt); y += vy * dt; } else y = j.H * .44 + Math.sin(vaqt * 3) * 9;
        const qx = j.chap + QX;
        for (const u of ustun) { u.x -= tez * dt; if (!u.oldi && u.x < qx - 8 && !oldi) { u.oldi = true; ochko++; ochkoYoz(ochko, true); tebran("light"); if (Math.floor(ochko / 10) > bosqich) { bosqich++; osmonAlmash(bosqich); uchar(M.w / 2, M.h * .19, ["Летим дальше!", "Красиво!", "Вот это полёт!"][bosqich % 3]); } } }
        while (ustun.length && ustun[0].x < -60) ustun.shift(); if (boshlandi && ustun.length && ustun[ustun.length - 1].x < j.W + 60) yangiUstun(ustun[ustun.length - 1].x + ORA, j);
        for (const s of yulduz) { s.x -= tez * dt; if (!oldi && Math.hypot(s.x - qx - 6, s.y - y) < 32) { s.yoq = true; olgan++; ochko += 2; ochkoYoz(ochko, true); uchar(s.x * m, s.y * m, "+2"); sochil(s.x * m, s.y * m, rang("#ffd98a"), 14, 190, 5); tebran("medium"); } } yulduz = yulduz.filter(s => !s.yoq && s.x > -40);
        if (boshlandi && !oldi && tegdi(qx, y, j)) yiqil(j);
        for (const u of ustun) { const o = u.o + Math.sin(vaqt * 1.6 + u.f) * u.s, t = o - u.t / 2, p = o + u.t / 2; shakl(QUTI, u.x * m, (t - 200) * m / 1, YARIM * m, 200 * m, OQ, .07, 1, {burch: YARIM * m, chuqur: 20 * m, xira: 1.7}); if (t > 390) shakl(QUTI, u.x * m, (t - 560) * m, YARIM * m, 200 * m, OQ, .07, 1, {burch: 1, chuqur: 20 * m, xira: 1.7}); const b = (j.H + M.past / m + 60 - p) / 2; shakl(QUTI, u.x * m, (p + b) * m, YARIM * m, b * m, OQ, .07, 1, {burch: YARIM * m, chuqur: 20 * m, xira: 1.7}); }
        for (const s of yulduz) { const q = 1 + .12 * Math.sin(vaqt * 5 + s.u); shakl(NUR, s.x * m, s.y * m, 30 * m * q, 30 * m * q, [1, .75, .35], 0, .75); shakl(TOMCHI, s.x * m, (s.y + Math.sin(vaqt * 2 + s.u) * 3) * m, 11 * m, 11 * m, rang("#ffcf5c"), .9, 1, {nur: .4}); }
        burilish += ((oldi ? 1.3 : oraliq(vy / 900, -.42, .75)) - burilish) * Math.min(1, dt * (vy < 0 ? 16 : 6));
        if (cm !== m) { cm = m; cv.width = cv.height = Math.round(ENI * m * zich); cv.style.width = cv.style.height = ENI * m + "px"; }
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(m * zich * 1.06, 0, 0, m * zich * 1.06, cv.width / 2, cv.height / 2); c.rotate(burilish); c.globalAlpha = korinish; c.shadowColor = "#0006"; c.shadowBlur = 10 * zich; c.shadowOffsetY = 3 * zich; qushChiz(c, oldi ? 1.2 : faza, Math.max(silk, oldi ? 1 : .15));
        cv.style.transform = `translate3d(${(qx - ENI / 2 - 4) * m}px,${(y - ENI / 2) * m}px,0)`;
        for (const p of puf) if (p.k >= 1.05) shakl(BULUT_, p.x * m, p.y * m, p.r * 2.2 * m, p.r * .9 * m, OQ, 0, .10); },
      yop() { cv.remove(); maydon.onpointerdown = null; removeEventListener("keydown", tugmacha); }};
  }

  /* ---------- 3. Jonli osmon: bulut barmoqqa ergashadi ---------- */
  function osmonda() {
    const GX = 36, GY = 64, N = GX * GY; let sx = new Float32Array(N), sy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), sx2 = new Float32Array(N), sy2 = new Float32Array(N), vx2 = new Float32Array(N), vy2 = new Float32Array(N); const UB = new Float32Array(N * 2);
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, GX, GY, 0, gl.RG, gl.FLOAT, UB); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    let barmoq = null, uchqur = [], chaqin = [], kun = VAQT.indexOf(HOZIR), ob = 0, yomgirli = 0, tinch = true, vaqt = 0;
    const OB = [null, HAVO[6], HAVO[9]];
    const osmonni = () => { const v = VAQT[kun]; Osmon.ol(havoda({...v, rang: v.rang.flatMap(rgb), manzara: ob === 1 && v.manzara !== 3 ? 2 : v.manzara}, 1, OB[ob]), kun % 2, 0); };
    const olish = (a, x, y) => { x = oraliq(x, 0, GX - 1.001); y = oraliq(y, 0, GY - 1.001); const i = x | 0, k = y | 0, f = x - i, g = y - k, n = k * GX + i; return (a[n] * (1 - f) + a[n + 1] * f) * (1 - g) + (a[n + GX] * (1 - f) + a[n + GX + 1] * f) * g; };
    const oqim = dt => { const s1 = Math.exp(-dt / .9), s2 = Math.exp(-dt / 9); let kuch = 0;
      for (let k = 0, n = 0; k < GY; k++) for (let i = 0; i < GX; i++, n++) { const x = i - vx[n] * dt * GX, y = k - vy[n] * dt * GY; vx2[n] = olish(vx, x, y) * s1; vy2[n] = olish(vy, x, y) * s1; sx2[n] = oraliq((olish(sx, x, y) - vx[n] * dt) * s2, -.4, .4); sy2[n] = oraliq((olish(sy, x, y) - vy[n] * dt) * s2, -.4, .4); kuch = Math.max(kuch, Math.abs(sx2[n]), Math.abs(sy2[n])); }
      [sx, sx2] = [sx2, sx]; [sy, sy2] = [sy2, sy]; [vx, vx2] = [vx2, vx]; [vy, vy2] = [vy2, vy];
      for (let n = 0; n < N; n++) { UB[n * 2] = sx[n]; UB[n * 2 + 1] = sy[n]; } gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GX, GY, gl.RG, gl.FLOAT, UB); return kuch; };
    const turt = (x, y, dx, dy, R = .15) => { const nis = M.h / M.w; for (let k = 0, n = 0; k < GY; k++) for (let i = 0; i < GX; i++, n++) { const a = i / (GX - 1) - x, b = (k / (GY - 1) - y) * nis, f = Math.exp(-(a * a + b * b) / (R * R)); if (f < .01) continue; vx[n] += (dx - vx[n]) * f * .4; vy[n] += (dy - vy[n]) * f * .4; } };
    const yulduzUch = (x, y, a, v) => { uchqur.push({x, y, a, v, u: 0, m: tasodif(.8, 1.3)}); };
    const chaqmoqUr = (x, y) => { const yol = [], navbat = [], shox = (x0, y0, x1, y1, q, d) => { let p = [[x0, y0], [x1, y1]]; for (let s = Math.hypot(x1 - x0, y1 - y0) * .17, i = 0; i < 5; i++, s *= .52) { const b = [p[0]]; for (let k = 1; k < p.length; k++) b.push([(p[k - 1][0] + p[k][0]) / 2 + tasodif(-s, s), (p[k - 1][1] + p[k][1]) / 2 + tasodif(-s, s) * .4], p[k]); p = b; }
        for (let k = 1; k < p.length; k++) { yol.push([p[k - 1], p[k], q]); if (d < 2 && Math.random() < .10) { const l = tasodif(50, 130) * (1 - d * .4); navbat.push([p[k][0], p[k][1], p[k][0] + tasodif(-l, l), p[k][1] + l * .8, q * .5, d + 1]); } } };
      shox(x + tasodif(-90, 90), -10, x, y, 1, 0); while (navbat.length && yol.length < 150) shox(...navbat.shift()); chaqin.push({yol: yol.slice(0, 170), u: 0, x, y}); Osmon.chaqmoq(); tebran("heavy"); sochil(x, y, rang("#bcd4ff"), 16, 260, 5); for (let i = 0; i < 6; i++) turt(x / M.w + tasodif(-.05, .05), y / M.h + tasodif(-.05, .05), tasodif(-.5, .5), tasodif(-.5, .5), .12); };
    const D_ = (nom, b, ish) => { const e = shisha(el("button"), "tugma"); e.append(belgi(b), el("span", "", nom)); e.onclick = () => { tebran("light"); ish(e); }; dok.append(e); return e; };
    const almash = (e, b, nom) => { e.replaceChildren(belgi(b), el("span", "", nom)); };
    D_("Время", "quyosh", e => { kun = (kun + 1) % 4; almash(e, kun === 3 ? "oy" : "quyosh", ["Утро", "День", "Вечер", "Ночь"][kun]); osmonni(); });
    D_("Погода", "yomgir", e => { ob = (ob + 1) % 3; almash(e, ["bulutli", "yomgir", "qor"][ob], ["Ясно", "Дождь", "Снег"][ob]); osmonni(); });
    D_("Звёзды", "yulduz", () => { for (let i = 0; i < 9; i++) setTimeout(() => { if (faol) yulduzUch(tasodif(-.1, .8) * M.w, tasodif(-.05, .4) * M.h, tasodif(.45, .75), tasodif(620, 980)); }, i * 170); });
    D_("Гроза", "chaqmoq", () => { for (const [i, ms] of [0, 330, 900].entries()) setTimeout(() => { if (faol) chaqmoqUr(tasodif(.15, .85) * M.w, tasodif(.35, .7) * M.h); }, ms); });
    ayt_("Ведите пальцем, и облака поплывут. Коснитесь, и ударит молния");
    maydon.onpointerdown = e => { if (!e.target.closest("button")) barmoq = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, bosh: e.timeStamp, vx: 0, vy: 0, yurdi: false}; };
    maydon.onpointermove = e => { const b = barmoq; if (!b) return; const dx = e.clientX - b.x, dy = e.clientY - b.y, dt = Math.max(4, e.timeStamp - b.t) / 1000; if (!b.yurdi && Math.hypot(e.clientX - b.x0, e.clientY - b.y0) < 9) return; if (!b.yurdi) { b.yurdi = true; ayt_(""); }
      b.vx = mix(b.vx, dx / dt, .5); b.vy = mix(b.vy, dy / dt, .5); const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 26)); for (let i = 1; i <= n; i++) turt((b.x + dx * i / n) / M.w, (b.y + dy * i / n) / M.h, oraliq(b.vx / M.w, -1.8, 1.8), oraliq(b.vy / M.h, -1.8, 1.8)); b.x = e.clientX; b.y = e.clientY; b.t = e.timeStamp; if (Math.random() < .5) sochil(b.x, b.y, [.9, .95, 1], 1, 40, 4); };
    maydon.onpointerup = e => { const b = barmoq; barmoq = null; if (!b) return; if (!b.yurdi) { if (e.timeStamp - b.bosh < 450) { ayt_(""); chaqmoqUr(b.x, b.y); } return; } const v = Math.hypot(b.vx, b.vy); if (v > 1150 && e.timeStamp - b.t < 60) { yulduzUch(b.x, b.y, Math.atan2(b.vy, b.vx), Math.min(1500, v)); tebran("medium"); } }; maydon.onpointercancel = () => { barmoq = null; };
    return {siljish: t, sinov: {turt, chaqmoqUr, get kuch() { return Math.max(...sx.map(Math.abs)); }},
      qadam(dt) { vaqt += dt; oqim(dt);
        uchqur = uchqur.filter(s => (s.u += dt) < s.m); for (const s of uchqur) { const c = Math.cos(s.a), q = Math.sin(s.a), k = Math.sin(Math.min(1, s.u / s.m) * Math.PI) ** .6, l = 95 * k; s.x += c * s.v * dt; s.y += q * s.v * dt; shakl(CHIZIQ, s.x - c * l, s.y - q * l, l, 6, [.65, .8, 1], 0, k, {aylan: s.a, nur: 1}); shakl(NUR, s.x, s.y, 17, 17, [.9, .95, 1], 0, k); if (Math.random() < .35) sochil(s.x - c * 20, s.y - q * 20, [.7, .85, 1], 1, 30, 3); }
        chaqin = chaqin.filter(c => (c.u += dt) < .5); for (const c of chaqin) { const a = c.u < .07 ? 1 : c.u < .12 ? .25 : c.u < .2 ? .95 : Math.max(0, 1 - (c.u - .2) / .3); shakl(BULUT_, M.w / 2, M.h / 2, M.w * 1.6, M.h * 1.3, [.02, .03, .10], 0, a * .5); for (const [p, q, k] of c.yol) { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); shakl(CHIZIQ, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, l / 2 + 2.5, 13 * (.45 + .55 * k), [.55, .68, 1], 0, a * (.4 + .6 * k), {aylan: Math.atan2(dy, dx)}); } shakl(NUR, c.x, c.y, 120, 120, [.5, .62, 1], 0, a * .8); } },
      yop() { maydon.onpointerdown = maydon.onpointermove = maydon.onpointerup = maydon.onpointercancel = null; gl.deleteTexture(t); }};
  }

  /* ---------- 4. Aldovmi yoki yo'qmi: [kim, xabar, aldov, Hudhudning izohi] ---------- */
  const SAVOLLAR = [
    ["Bank xavfsizligi", "Kartangizdan 2 400 000 so'm yechilmoqda! Bekor qilish uchun SMS orqali kelgan kodni shu yerga yuboring.", 1, "Bank hech qachon SMS kodni so'ramaydi. Kodni aytdingmi, pul ketdi."],
    ["Dilnoza", "Opa, ertaga soat 15:00 da kursga borasizmi? Men ham birga chiqaman, bekatda kutaman.", 0, "Oddiy suhbat: na pul, na havola, na shoshirish bor."],
    ["Yutuq markazi", "Tabriklaymiz! Raqamingiz iPhone yutdi. Yetkazib berish uchun 45 000 so'm to'lang va karta raqamingizni yozing.", 1, "Qatnashmagan o'yiningda yutib bo'lmaydi. Yutuq uchun pul so'rashdimi, demak aldov."],
    ["Kuryer", "Assalomu alaykum, buyurtmangiz bilan yetib keldim, podyezd oldidaman. To'lov naqdmi yoki terminaldami?", 0, "Buyurtma bergan bo'lsang, oddiy gap. Pulni ham o'z qo'ling bilan berasan."],
    ["Akmal (do'stingiz)", "Do'stim, zudlik bilan 800 ming kerak, kechqurun qaytaraman. Bu yangi kartam, shunga tashla. Hozir qo'ng'iroq qilolmayman.", 1, "Shoshiradi, yangi karta beradi, qo'ng'iroqqa chiqmaydi. Akmalning akkaunti o'g'irlangan bo'lishi mumkin."],
    ["To'yga taklif", "Hurmatli mehmon! Sizni to'yimizga taklif qilamiz. Taklifnomani oching: taklifnoma.apk", 1, "Taklifnoma .apk bo'lmaydi! Bu dastur, o'rnatsang, SMS va kartangni o'g'irlaydi."],
    ["Universitet kanali", "Diqqat: 3-kurs talabalari uchun dushanba kungi ma'ruza 204-xonaga ko'chirildi.", 0, "Oddiy e'lon. Hech narsa so'ramayapti."],
    ["Telegram Support", "Ваш аккаунт будет удалён через 24 часа. Подтвердите вход по ссылке: te1egram-verify.net", 1, "Manzilga qara: te1egram, harf o'rnida raqam. Telegram bunday xabar yozmaydi."],
    ["Bank", "Kirish kodi: 48•••2. Bu kodni hech kimga aytmang, hatto bank xodimiga ham.", 0, "O'zing kirayotgan bo'lsang, haqiqiy kod shunday keladi. Uni birovga aytma, xolos."],
    ["HR menejer", "Kuniga 2 soat ish, oyiga 1500 $. Tajriba shart emas! Boshlash uchun 100 ming so'm ro'yxatdan o'tish to'lovi.", 1, "Ish beruvchi senga pul to'laydi, sen unga emas. Oldindan to'lov so'ralsa, aldov."],
    ["Onam", "Bolam, kelayotganda non bilan sut olib kel. Kechqurun osh qilaman.", 0, "Bunga ishonmasang, kimga ishonasan? Sutni unutma!"],
    ["Ovoz bering", "Jiyanim rasm tanlovida qatnashyapti, iltimos ovoz bering! Havolaga kirib, telefon raqam va kodni kiriting.", 1, "Ovoz berish uchun kod kerak emas. Kodni kiritsang, akkaunting ularniki bo'ladi."],
    ["Mahalla guruhi", "Ertaga 9:00 dan 13:00 gacha elektr ta'mirlash ishlari bo'ladi. Oldindan tayyorlanib qo'ying.", 0, "Foydali e'lon. Zaryadlab qo'yish esdan chiqmasin."],
    ["Kripto ustoz", "Bugun 1 mln tik, ertaga 3 mln olasan! Kafolat 100%. Kecha 40 kishi foyda ko'rdi, joylar tugayapti.", 1, "100% kafolatli foyda faqat ertakda bo'ladi. \"Joylar tugayapti\" ham seni shoshirish uchun."],
    ["Stomatologiya", "Eslatma: ertaga soat 11:30 da qabulga yozilgansiz. Kelolmasangiz, shu raqamga qo'ng'iroq qiling.", 0, "O'zing yozilgan bo'lsang, oddiy eslatma. Tishni kechiktirma."],
    ["Soliq xizmati", "Sizda jarima bor! Bugun to'lamasangiz, 3 baravar oshadi. To'lash: soliq-tolov.xyz", 1, "Davlat saytlari .uz da bo'ladi, .xyz da emas. Qo'rqitib shoshirishi ham belgi."],
    ["Sardor", "Kecha bergan kitobingni o'qib bo'ldim, zo'r ekan. Ertaga universitetda qaytaraman.", 0, "Kitobni vaqtida qaytaradigan do'st, kamyob narsa."],
    ["Премиум в подарок", "Вам подарили Telegram Premium! Чтобы забрать, войдите через нашего бота и введите код.", 1, "Haqiqiy sovg'a Telegram ichida o'zi ochiladi. Kod so'ragan bot akkauntingni oladi."],
    ["Xaridor", "E'loningizni ko'rdim, olaman. Pulni o'tkazdim, faqat olish uchun mana shu havolada karta ma'lumotini kiriting.", 1, "Pul olish uchun karta raqami yetadi, na muddat, na CVV, na havola kerak."],
    ["Yetkazib berish", "Buyurtmangiz omborga yetib keldi. Olib ketish muddati: 7 kun. Kodni faqat punktda, o'zingiz olayotganda ayting.", 0, "Kodni xabarda emas, joyida so'rashadi. To'g'ri tartib."],
    ["Noma'lum raqam", "Bu sizning rasmingizmi?? 😱 Kim tarqatyapti buni: foto-siz.link", 1, "Qiziqishingga o'ynayapti. Notanish havolani ochma, rasm ham yo'q u yerda."],
    ["Guruh sardori", "Bolalar, kontrolnaya payshanbaga ko'chdi. 5 ta mavzu bo'ladi, ro'yxatni guruhga tashladim.", 0, "Afsuski, bu rost. Borib tayyorlan!"],
    ["Xayriya", "Og'ir kasal bolaga yordam bering! Karta: 8600 •••• (egasi: boshqa ism). Hujjat so'ragan odamning yuragi tosh!", 1, "Hujjat so'raganni uyaltirsa, demak hujjat yo'q. Yordamni tekshirilgan fondga ber."],
    ["Domofon ustasi", "Assalomu alaykum, ertaga 14:00 da domofonni tuzatgani boraman. Uyda bo'lasizmi?", 0, "Chaqirgan bo'lsang, hammasi joyida. Pul oldindan so'ralmayapti."],
    ["Direktor", "Salom, bu men, yangi raqamim. Majlisdaman, gaplasholmayman. Zudlik bilan mana shu hisobga pul o'tkazib yubor, keyin tushuntiraman.", 1, "\"Yangi raqam\" va \"gaplasholmayman\" birga keldimi, avval eski raqamga qo'ng'iroq qil."],
    ["Kutubxona", "Kitobingizni qaytarish muddati 28-dekabrda tugaydi. Uzaytirish uchun kutubxonaga keling yoki qo'ng'iroq qiling.", 0, "Oddiy eslatma. Havola ham, to'lov ham yo'q."],
    ["Bank xodimi", "Kartangiz bloklandi. Ochish uchun AnyDesk dasturini o'rnating, men sizga masofadan yordam beraman.", 1, "Ekraningni birovga ochib berding, demak kartangni ham berding. Bank bunday qilmaydi."],
    ["Aziza", "Tug'ilgan kuning bilan! 🎉 Kechqurun ko'ramizmi? Hamma yig'ilyapti.", 0, "Bunisi xavfsiz. Tortni unutishmasin."],
    ["Ekstra kredit", "Kredit tasdiqlandi: 50 mln, foizsiz! Sug'urta uchun 350 ming so'm o'tkazing, pul 10 daqiqada tushadi.", 1, "Kredit berishdan oldin sendan pul so'ralsa, kredit yo'q, faqat sening 350 minging bor."],
    ["Taksi", "Haydovchi yetib keldi: oq Cobalt. 5 daqiqa bepul kutadi.", 0, "Mashina chaqirgan bo'lsang, yugur!"]];
  let savollar = [], qaysi = 0, togri = 0, ball = 0, savolV = 0, javobKutar = false;
  const ARALASH = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [a[i], a[k]] = [a[k], a[i]]; } return a; };
  function viktorina() { toza(); ekran = "f"; const a = ARALASH(SAVOLLAR.filter(s => s[2])).slice(0, 5 + (Math.random() * 2 | 0)); savollar = ARALASH([...a, ...ARALASH(SAVOLLAR.filter(s => !s[2])).slice(0, 10 - a.length)]); qaysi = togri = ball = 0; savol(); }
  const savolKarta = (sarlavha, s, ...pastki) => { const u = el("div", "ust"), ich = shisha(el("div", "ich savol"), "ich"), kim = el("div", "kim"), o = el("div"), m = el("div", "matn"), bl = el("div", "belgi"); u.append(el("b", "", sarlavha), el("span", "", `${qaysi + 1} из ${savollar.length}`)); bl.append(shisha(el("span", "", `${togri} верно`), "yorliq")); o.append(el("h2", "", s[0]), bl);
    kim.append(shisha(el("div", "yuz", ([...s[0].replace(/[^\p{L}]/gu, "")][0] || "?").toUpperCase()), "munchoq"), o); m.append(el("p", "xulosa", s[1])); ich.append(kim, m, ...pastki); return {u, ich, m}; };
  function savol(ortga) {
    const s = savollar[qaysi], tg = el("div", "tugma"), v = el("div", "vaqt"); tg.append(tugma("kat", "", "yoq", () => javob(true), "Обман"), tugma("kat", "", "ha", () => javob(false), "Честно")); v.append(el("i"));
    const {u, ich} = savolKarta("Обман или нет?", s, v, tg), n = nomer, i = qaysi; Osmon.ol(sof(), qaysi % 2, 0); javobKutar = true; clearTimeout(savolV); savolV = setTimeout(() => { if (n === nomer && i === qaysi && javobKutar) javob(null); }, 15300); savolT = performance.now(); return kirit([u, ich], ortga);
  }
  let savolT = 0;
  function javob(aldov) {
    if (!javobKutar || band_) return; javobKutar = false; clearTimeout(savolV); const s = savollar[qaysi], ok = aldov !== null && aldov === !!s[2], tez = Math.max(0, 15 - (performance.now() - savolT) / 1000);
    if (ok) { togri++; ball += 10 + Math.round(tez / 3); } tebran(ok ? "success" : "error"); if (!ok) Osmon.chaqmoq();
    const f = el("div", "fikr"), tg = el("div", "tugma"); f.append(el("i", "", ok ? s[2] ? "😎" : "🤗" : aldov === null ? "⏳" : s[2] ? "😤" : "😅"), el("p", "", s[3])); tg.append(tugma("kat", "", "ha", () => keyingi(), qaysi + 1 < savollar.length ? "Дальше" : "Итог"));
    const {u, ich, m} = savolKarta(aldov === null ? "Время вышло" : ok ? "Верно!" : s[2] ? "Это обман" : "Всё честно", s, tg); m.append(f); Osmon.ol(havoda(qorish(s[2] ? TUR[0] : TUR[2])), qaysi % 2, 0); kirit([u, ich]);
  }
  function keyingi() { if (band_ || javobKutar) return; tebran("light"); if (++qaysi < savollar.length) return savol(); const yangi = rekord("f", ball); ekran = "natija"; tebran(yangi ? "success" : "light"); Osmon.ol(sof(), 0, 0);
    return natija("f", ball, `Верно ${togri} из ${savollar.length}. ${yangi ? "Новый рекорд!" : "Рекорд " + REK.f}`, () => viktorina()); }

  return {ochish: menyu, suriladi: () => ekran === "f", sur: ong => { if (javobKutar) harakat({x: (ong ? 1 : -1) * innerWidth * .9, o: 0}, 200).then(() => { K.o = 0; javob(!ong); }); else harakat({x: (ong ? 1 : -1) * innerWidth * .9, o: 0}, 200).then(() => { K.o = 0; keyingi(); }); },
    sinov: {boshla, menyu, uyga, SAVOLLAR, get faol() { return faol; }, get ekran() { return ekran; }, get soni() { return soni; }}};
})();
