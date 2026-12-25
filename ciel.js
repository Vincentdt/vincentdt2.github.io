{
const A = Astronomy, $ = i => document.getElementById(i), D2R = Math.PI / 180;
const {sin, cos, tan, asin, atan2, hypot, min, max, abs, floor, round, exp, PI} = Math;
const clamp = (x, a, b) => min(b, max(a, x));
const mod = (a, n) => ((a % n) + n) % n;
const LIEUX = [
  ['Windhoek', -22.56, 17.08], ['Sesriem et Sossusvlei', -24.49, 15.80], ['Swakopmund', -22.68, 14.53], ['Spitzkoppe', -21.83, 15.20],
  ['Twyfelfontein', -20.59, 14.37], ['Palmwag', -19.89, 13.94], ['Etosha, Okaukuejo', -19.18, 15.92], ['Etosha, Namutoni', -18.81, 16.94],
  ['Waterberg', -20.51, 17.24], ['Epupa', -17.00, 13.25], ['Divundu', -18.10, 21.55], ['Mariental et Kalahari', -24.62, 17.96],
  ['NamibRand', -25.00, 16.00], ['Lüderitz', -26.65, 15.16], ['Keetmanshoop', -26.58, 18.13], ['Fish River Canyon', -27.62, 17.71],
  ['Bruxelles', 50.85, 4.35, 'Europe/Brussels']].map(([nom, lat, lon, tz]) => ({nom, lat, lon, tz: tz || 'Africa/Windhoek'}));
const OBJETS = [
  ['Grand Nuage de Magellan', 80.89, -69.76, 'galaxie voisine'], ['Petit Nuage de Magellan', 13.19, -72.83, 'galaxie voisine'],
  ['47 Tucanae', 6.02, -72.08, 'amas globulaire'], ['Oméga du Centaure', 201.70, -47.48, 'amas globulaire'], ['Nébuleuse de la Carène', 161.26, -59.87, 'nébuleuse'],
  ['Nébuleuse d’Orion', 83.82, -5.39, 'nébuleuse'], ['Pléiades', 56.75, 24.12, 'amas d’étoiles'], ['Sac de Charbon', 192.5, -62.5, 'nuage sombre'],
  ['Galaxie d’Andromède', 10.68, 41.27, 'galaxie'], ['Centre de la Voie lactée', 266.42, -29.01, 'cœur de la galaxie'], ['Voie lactée', 131, -46, 'notre galaxie vue de l’intérieur']];
const PLANETES = [['Moon', 'Lune'], ['Venus', 'Vénus'], ['Jupiter', 'Jupiter'], ['Mars', 'Mars'], ['Saturn', 'Saturne'], ['Mercury', 'Mercure']];
const TEINTE = {Moon: '#fff6e6', Venus: '#fffbe9', Jupiter: '#ffe6c4', Mars: '#ff9d74', Saturn: '#ffe2a6', Mercury: '#e9ddd2'};
const DIRS = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'];
const dirTxt = az => DIRS[round(mod(az, 360) / 45) % 8];

/* ---------- état ---------- */
const mem = {get(k, d) { try { const v = localStorage.getItem('ciel.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('ciel.' + k, JSON.stringify(v)); } catch {} }};
const E = {i: clamp(mem.get('lieu', 0), 0, LIEUX.length), lat: mem.get('lat', -22.56), lon: mem.get('lon', 17.08), rouge: mem.get('rouge', false), L: mem.get('L', true), C: mem.get('C', true), E: mem.get('E', true), V: mem.get('V', true), A: mem.get('A', !!window.claude), Z: mem.get('Z', true)};
let lieu, obs, direct = true, tSim = Date.now(), nuits = null, nuitSel = 0;
let vue = {az: 146, alt: 25, fov: 98}, but = null, vers = null, capteurs = false;
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
function poserLieu() {
  lieu = E.i < LIEUX.length ? LIEUX[E.i] : {nom: `${abs(E.lat).toFixed(2)}° ${E.lat < 0 ? 'S' : 'N'} · ${abs(E.lon).toFixed(2)}° ${E.lon < 0 ? 'O' : 'E'}`.replace(/\./g, ','), lat: E.lat, lon: E.lon, tz: undefined};
  obs = new A.Observer(lieu.lat, lieu.lon, 1000); nuits = null; tMat = -1;
}
const fmt = o => new Intl.DateTimeFormat('fr-BE', {timeZone: lieu.tz, ...o});
const hm = t => fmt({hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(t);
const jour = t => fmt({weekday: 'short', day: 'numeric', month: 'short'}).format(t);
function heureLoc(t) { const p = {}; for (const x of fmt({hour: 'numeric', minute: 'numeric', hourCycle: 'h23'}).formatToParts(t)) p[x.type] = +x.value; return p.hour + p.minute / 60; }

/* ---------- données ---------- */
let etoiles = [], noms = [], cons = [], decl = null, parId = {};
const uni = (ra, de) => [cos(de * D2R) * cos(ra * D2R), cos(de * D2R) * sin(ra * D2R), sin(de * D2R)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norme = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function preparer(d) {
  etoiles = d.etoiles; decl = d.declinaison;
  noms = d.noms.map(([i, n, b, c]) => ({n, b, c, m: etoiles[i][2], v: uni(etoiles[i][0], etoiles[i][1])}));
  cons = d.constellations.map(([id, fr, la, rang, ra, de, ls]) => {
    const seg = [];
    for (const l of ls) for (let k = 0; k + 3 < l.length; k += 2) {
      const a = uni(l[k], l[k + 1]), b = uni(l[k + 2], l[k + 3]), n = max(1, Math.ceil(Math.acos(clamp(dot(a, b), -1, 1)) / D2R / 4)), pts = [];
      for (let q = 0; q <= n; q++) pts.push(norme([0, 1, 2].map(j => a[j] + (b[j] - a[j]) * q / n)));
      seg.push(pts);
    }
    return {id, fr, la, rang, v: uni(ra, de), seg};
  });
  for (const c of cons) parId[c.id] = c.fr;
}
function declinaison() { // écart entre nord magnétique et nord vrai
  if (!decl) return 0;
  const y = clamp((lieu.lat + 80) / 10, 0, 15.999), x = clamp((lieu.lon + 180) / 10, 0, 35.999), j = floor(y), i = floor(x), fy = y - j, fx = x - i;
  return (decl[j][i] * (1 - fx) + decl[j][i + 1] * fx) * (1 - fy) + (decl[j + 1][i] * (1 - fx) + decl[j + 1][i + 1] * fx) * fy;
}

/* ---------- mécanique céleste ---------- */
let M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], tMat = -1, astres = [], soleil = [0, 0, -1], altSoleil = -40, phase = {f: 0};
const hor = v => [dot(M[0], v), dot(M[1], v), dot(M[2], v)]; // équatorial J2000 vers est, nord, zénith
const altAz = h => [asin(clamp(h[2], -1, 1)) / D2R, mod(atan2(h[0], h[1]) / D2R, 360)];
function calculer(t) {
  if (abs(t - tMat) < 900) return;
  tMat = t;
  const at = A.MakeTime(new Date(t)), r = A.Rotation_EQJ_HOR(at, obs).rot;
  M = [[-r[0][1], -r[1][1], -r[2][1]], [r[0][0], r[1][0], r[2][0]], [r[0][2], r[1][2], r[2][2]]];
  const pos = b => { const e = A.Equator(b, at, obs, false, true); return uni(e.ra * 15, e.dec); };
  soleil = hor(pos('Sun')); altSoleil = altAz(soleil)[0];
  astres = PLANETES.map(([b, n]) => { const v = pos(b); return {b, n, v, m: b === 'Moon' ? -12 : A.Illumination(b, at).mag}; });
  phase = {f: A.Illumination('Moon', at).phase_fraction};
}
const cherche = (dir, t, lim) => { const r = A.SearchRiseSet('Sun', obs, dir, new Date(t), lim); return r && +r.date; };
function calculerNuits() {
  if (nuits) return nuits;
  nuits = [];
  const t0 = Date.now(), leve = A.Horizon(new Date(t0), obs, ...(() => { const e = A.Equator('Sun', new Date(t0), obs, true, true); return [e.ra, e.dec]; })(), 'normal').altitude > -0.8;
  let c = leve ? cherche(-1, t0, 1.2) : cherche(-1, t0, -1.2);
  for (let k = 0; k < 9 && c; k++) {
    const l = cherche(1, c + 6e4, 1.2); if (!l) break;
    const s = (d, de) => { const r = A.SearchAltitude('Sun', obs, d, new Date(de), 0.6, -18); return r && +r.date; };
    const n0 = s(-1, c), n1 = s(1, c + (l - c) / 2);
    const ev = []; let t = c;
    const lune = u => { const e = A.Equator('Moon', new Date(u), obs, true, true); return A.Horizon(new Date(u), obs, e.ra, e.dec, 'normal').altitude > -0.8; };
    let haut = lune(c + 6e4), deb = haut ? c : null, lever = null, coucher = null;
    for (let g = 0; g < 3; g++) {
      const r = A.SearchRiseSet('Moon', obs, haut ? -1 : 1, new Date(t + 6e4), 1.1), u = r && +r.date;
      if (!u || u > l) break;
      if (haut) { ev.push([deb, u]); coucher = u; deb = null; } else { deb = u; lever = u; }
      haut = !haut; t = u;
    }
    if (haut) ev.push([deb, l]);
    let noir = n0 && n1 ? [[n0, n1]] : [];
    for (const [a, b] of ev) noir = noir.flatMap(([x, y]) => b <= x || a >= y ? [[x, y]] : [[x, a], [b, y]].filter(([p, q]) => q - p > 6e5));
    noir.sort((p, q) => q[1] - q[0] - p[1] + p[0]);
    const il = A.Illumination('Moon', new Date((c + l) / 2)).phase_fraction, ph = A.MoonPhase(new Date((c + l) / 2));
    nuits.push({c, l, n0, n1, ev, noir, lever, coucher, il, ph});
    c = cherche(-1, c + 72e6, 1.5);
  }
  return nuits;
}
const debutIdeal = n => n.noir[0] ? min(n.noir[0][0] + 6e4 * 5, n.noir[0][1]) : (n.n0 || n.c + 36e5);

/* ---------- WebGL ---------- */
const cv = $('gl'), ov = $('ov'), cx = ov.getContext('2d');
const gl = cv.getContext('webgl', {antialias: false, alpha: false, powerPreference: 'low-power'});
let W = 1, H = 1, dpr = 1, pFond, pEt, bQuad, bEt, tex, texOk = false;
const DUNES = `
float cr(float x){float t=fract(x);return t<.62?smoothstep(0.,1.,t/.62)*.35+t/.62*.65:pow((1.-t)/.38,1.25);}
float hLoin(float a){return .010+.030*cr(a*7.+.21)*(.55+.45*sin(a*6.2831853*2.+1.))+.012*cr(a*13.+.6);}
float hPres(float a){return -.016+.062*cr(a*8.+.47)*(.62+.38*sin(a*6.2831853*3.+4.))+.010*cr(a*19.+.1);}
`;
const VF = `attribute vec2 a;varying vec2 q;uniform vec2 uE;uniform float uDy;void main(){q=a*uE-vec2(0.,uDy);gl_Position=vec4(a,0.,1.);}`;
const FF = `precision highp float;varying vec2 q;
uniform vec3 uR,uU,uF,uM0,uM1,uM2,uSun,uMoon;uniform float uAlt,uLune,uV,uRouge,uPix,uTex;uniform sampler2D uT;${DUNES}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 float n=dot(q,q);vec3 p=vec3(2.*q,1.-n)/(1.+n);vec3 d=normalize(uR*p.x+uU*p.y+uF*p.z);
 float al=asin(clamp(d.z,-1.,1.)),az=atan(d.x,d.y)/6.2831853;if(az<0.)az+=1.;
 float hz=exp(-max(al,0.)*4.2);
 vec3 c=mix(vec3(.010,.012,.034),vec3(.036,.030,.058),hz);
 c+=vec3(.010,.020,.013)*exp(-pow((al-.20)/.16,2.));
 float cr1=smoothstep(-18.,-2.,uAlt),jour=smoothstep(-7.,6.,uAlt);
 float prox=.5+.5*dot(normalize(vec3(d.xy,0.)+1e-5),normalize(vec3(uSun.xy,0.)+1e-5));
 c+=cr1*(vec3(.95,.36,.17)*exp(-max(al,0.)*7.)*pow(prox,3.)*.75+vec3(.30,.13,.30)*exp(-max(al,0.)*2.6)*(.3+.7*prox)*.55+vec3(.03,.05,.15)*.7);
 c+=jour*mix(vec3(.05,.17,.42),vec3(.32,.42,.55),hz)*.75;
 float lm=max(dot(d,uMoon),0.);
 c+=uLune*(vec3(.022,.032,.062)*(1.+hz)+vec3(.30,.31,.36)*pow(lm,260.)*.6+vec3(.10,.11,.15)*pow(lm,18.)*.5);
 vec3 e=uM0*d.x+uM1*d.y+uM2*d.z;
 vec3 g=vec3(dot(e,vec3(-.05487556,-.87343709,-.48383502)),dot(e,vec3(.49410943,-.44482963,.74698224)),dot(e,vec3(-.86766615,-.19807637,.45598378)));
 vec2 uv=vec2(fract(atan(g.y,g.x)/6.2831853),.5-asin(clamp(g.z,-1.,1.))/3.14159265);
 float ext=exp(-.13/max(sin(max(al,.0)),.03));
 if(uTex>.5)c+=texture2D(uT,uv).rgb*uV*ext*1.35;
 vec3 sr=mix(vec3(1.),vec3(1.25,.9,.75),cr1);float lum=1.05+1.3*cr1+4.*jour+2.0*uLune;
 float hl=hLoin(az),hp=hPres(az);
 vec3 sl=mix(vec3(.050,.026,.036),vec3(.030,.016,.028),smoothstep(0.,.05,hl-al));
 c=mix(c,sl*lum*sr,smoothstep(-uPix,uPix,hl-al));
 float prof=max(hp-al,0.),t=fract(az*8.+.47+.045*sin(prof*21.)*min(prof*7.,1.)-prof*.55);
 float face=1.-smoothstep(.605,.635,t);
 vec3 sp=mix(vec3(.030,.011,.014),vec3(.092,.034,.024),face)*(1.-.6*smoothstep(0.,.42,prof));
 sp+=vec3(.05,.022,.015)*exp(-prof*260.)*face;
 c=mix(c,sp*lum*sr,smoothstep(-uPix,uPix,hp-al));
 c+=(hash(gl_FragCoord.xy)-.5)/170.;
 if(uRouge>.5)c=vec3(dot(c,vec3(.42,.45,.38))*1.15,0.,0.);
 gl_FragColor=vec4(c,1.);}`;
const VE = `attribute vec3 p;attribute vec4 k;uniform vec3 uA,uB,uC,uR,uU,uF;uniform vec2 uS;uniform float uD,uLim,uT,uSc,uDy;varying vec3 c;varying float al,g;${DUNES}
void main(){vec3 h=vec3(dot(uA,p),dot(uB,p),dot(uC,p));vec3 v=vec3(dot(uR,h),dot(uU,h),dot(uF,h));float w=1.+v.z;
 float a=asin(clamp(h.z,-1.,1.)),az=atan(h.x,h.y)/6.2831853;if(az<0.)az+=1.;
 float sol=max(hLoin(az),hPres(az));float ext=.16/max(sin(max(a,.01)),.045);
 float m=k.x+ext-.16,b=uLim-m;
 float sc=.10+.35*exp(-a*3.5),tw=1.+sc*sin(uT*(5.+fract(k.x*91.7)*7.)+k.x*413.)*step(.001,uT);
 al=clamp((b*.45+.24)*tw,0.,1.)*smoothstep(sol-.002,sol+.004,a);
 float s=1.9+.80*max(b,0.)*(.62+.075*max(b,0.));g=s;
 c=vec3(k.y,k.z,k.w);
 gl_PointSize=clamp(s*uSc,2.,22.)*uD;
 gl_Position=(w<.25||al<=.004)?vec4(2.,2.,2.,1.):vec4(v.x*uS.x,v.y*uS.y+uDy*w,0.,w);}`;
const FE = `precision mediump float;varying vec3 c;varying float al,g;uniform float uRouge;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;
 float e=exp(-r*6.)*1.5+exp(-r*2.)*.2*(1.-r);vec3 k=mix(c,vec3(1.),exp(-r*9.)*.7);vec3 o=k*e*al;if(uRouge>.5)o=vec3(dot(o,vec3(.4,.45,.3)),0.,0.);gl_FragColor=vec4(o,1.);}`;
function prog(v, f) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const x = gl.getActiveUniform(p, i).name; u[x] = gl.getUniformLocation(p, x); }
  return {p, u, a: x => gl.getAttribLocation(p, x)};
}
const teinteBV = bv => { const t = clamp((bv + 0.3) / 2, 0, 1); return t < .2 ? [.66 + t * .9, .77 + t * .8, 1] : t < .45 ? [.86 + (t - .2) * .56, .92 + (t - .2) * .16, 1 - (t - .2) * .5] : [1, .96 - (t - .45) * .62, .875 - (t - .45) * .95]; };
function initGL() {
  pFond = prog(VF, FF); pEt = prog(VE, FE);
  bQuad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bQuad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const f = new Float32Array(etoiles.length * 7);
  etoiles.forEach((s, i) => { f.set(uni(s[0], s[1]), i * 7); f[i * 7 + 3] = s[2]; f.set(teinteBV(s[3]), i * 7 + 4); });
  bEt = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bEt); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
}
async function chargerTexture() {
  const b = await (await fetch('voie-lactee.jpg')).blob(), im = await createImageBitmap(b);
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  texOk = true; sale = true;
}
function taille() {
  W = innerWidth; H = innerHeight; dpr = min(devicePixelRatio || 1, 2);
  for (const c of [cv, ov]) { c.width = round(W * dpr); c.height = round(H * dpr); }
  basH = $('bas').offsetHeight - 40; sale = true;
}

/* ---------- caméra ---------- */
let R = [1, 0, 0], U = [0, 0, 1], F = [0, 1, 0], Sc = 400, sale = true;
function base(az, alt) { const a = az * D2R, h = alt * D2R; return [[cos(a), -sin(a), 0], [-sin(a) * sin(h), -cos(a) * sin(h), cos(h)], [sin(a) * cos(h), cos(a) * cos(h), sin(h)]]; }
function proj(h) { const w = 1 + dot(F, h); if (w < .3) return null; return [W / 2 + dot(R, h) / w * Sc, CY() - dot(U, h) / w * Sc]; }
let hautCentre = .44;
const CY = () => H * hautCentre; // centre optique un peu au-dessus du milieu : la légende occupe le bas
const lim = () => { const lune = max(0, sin(altLune() * D2R)) * phase.f; return 6.5 + max(0, 1.1 * Math.log2(80 / vue.fov)) * .5 - 1.7 * lune - 5.4 * clamp((altSoleil + 15) / 15, 0, 1); };
const altLune = () => astres[0] ? altAz(hor(astres[0].v))[0] : -90;

function dessinerGL(tw) {
  const lune = astres[0] ? hor(astres[0].v) : [0, 0, -1], fL = max(0, min(1, lune[2] * 5 + .1)) * phase.f, L = lim();
  gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND);
  let p = pFond; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, bQuad);
  let a = p.a('a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const dy = (H / 2 - CY()) * 2 / H; // décalage du centre optique
  gl.uniform2f(p.u.uE, W / 2 / Sc, H / 2 / Sc);
  gl.uniform1f(p.u.uDy, dy * H / 2 / Sc);
  gl.uniform3fv(p.u.uR, R); gl.uniform3fv(p.u.uU, U); gl.uniform3fv(p.u.uF, F);
  gl.uniform3fv(p.u.uM0, M[0]); gl.uniform3fv(p.u.uM1, M[1]); gl.uniform3fv(p.u.uM2, M[2]);
  gl.uniform3fv(p.u.uSun, soleil); gl.uniform3fv(p.u.uMoon, lune); gl.uniform1f(p.u.uAlt, altSoleil); gl.uniform1f(p.u.uLune, fL);
  gl.uniform1f(p.u.uV, E.V ? max(0, 1 - 1.15 * clamp((altSoleil + 18) / 11, 0, 1)) * (1 - .72 * fL) : 0); gl.uniform1f(p.u.uRouge, E.rouge ? 1 : 0); gl.uniform1f(p.u.uPix, 1.2 / dpr * 2 / Sc); gl.uniform1f(p.u.uTex, texOk ? 1 : 0);
  if (texOk) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(p.u.uT, 0); }
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(a);
  p = pEt; gl.useProgram(p.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindBuffer(gl.ARRAY_BUFFER, bEt);
  const q = p.a('p'), k = p.a('k'); gl.enableVertexAttribArray(q); gl.enableVertexAttribArray(k);
  gl.vertexAttribPointer(q, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 28, 12);
  gl.uniform3fv(p.u.uA, M[0]); gl.uniform3fv(p.u.uB, M[1]); gl.uniform3fv(p.u.uC, M[2]); gl.uniform3fv(p.u.uR, R); gl.uniform3fv(p.u.uU, U); gl.uniform3fv(p.u.uF, F);
  gl.uniform2f(p.u.uS, Sc / (W / 2), Sc / (H / 2)); gl.uniform1f(p.u.uDy, dy); gl.uniform1f(p.u.uD, dpr); gl.uniform1f(p.u.uLim, L); gl.uniform1f(p.u.uT, tw); gl.uniform1f(p.u.uSc, clamp(1 + (80 - vue.fov) / 160, .8, 1.35)); gl.uniform1f(p.u.uRouge, E.rouge ? 1 : 0);
  gl.drawArrays(gl.POINTS, 0, etoiles.length); gl.disableVertexAttribArray(q); gl.disableVertexAttribArray(k);
}

/* ---------- calque : lignes, noms, planètes ---------- */
const coul = (r, g, b, a) => E.rouge ? `rgba(${round(max(r, g, b) * .92)},${round(20 * a)},${round(12 * a)},${a})` : `rgba(${r},${g},${b},${a})`;
let boites = [], conVisee = '', basH = 170;
function texte(s, x, y, px, style, al = 'left', poids = 400, force = false) {
  cx.font = `${poids} ${px}px Jost, Futura, "Avenir Next", system-ui, sans-serif`;
  const w = cx.measureText(s).width, x0 = max(6, min(W - w - 6, al === 'center' ? x - w / 2 : x)), b = [x0 - 3, y - px * .62, x0 + w + 3, y + px * .62];
  if (!force && boites.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1])) return false;
  boites.push(b); cx.textAlign = 'left'; cx.textBaseline = 'middle';
  cx.lineWidth = 3; cx.strokeStyle = 'rgba(5,4,14,.55)'; cx.strokeText(s, x0, y); cx.fillStyle = style; cx.fillText(s, x0, y); return true;
}
const dedans = (p, m = 40) => p && p[0] > -m && p[0] < W + m && p[1] > -m && p[1] < H + m;
const cadre = p => dedans(p, -6);
function dessinerLune(p) {
  const v = astres[0].v, r = max(11, .26 * D2R * Sc / 2), h = hor(v), k = phase.f;
  const t = dot(soleil, h), dir = norme([0, 1, 2].map(i => soleil[i] - h[i] * t)), q = proj(norme([0, 1, 2].map(i => h[i] + dir[i] * .02)));
  const an = q ? atan2(q[1] - p[1], q[0] - p[0]) : 0;
  cx.save(); cx.translate(p[0], p[1]); cx.rotate(an);
  cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fillStyle = coul(52, 50, 66, 1); cx.fill();
  cx.beginPath(); cx.arc(0, 0, r, -PI / 2, PI / 2); cx.ellipse(0, 0, abs(2 * k - 1) * r, r, 0, PI / 2, -PI / 2, k < .5); cx.fillStyle = coul(255, 247, 232, 1); cx.fill();
  cx.clip(); cx.rotate(-an); cx.fillStyle = coul(200, 188, 176, .45);
  for (const [a, b, c, d] of [[-.3, -.3, .3, .24], [.22, -.34, .2, .16], [.38, .02, .17, .22], [-.42, .16, .2, .3], [.05, .5, .16, .1]]) { cx.beginPath(); cx.ellipse(a * r, b * r, c * r, d * r, .4, 0, 7); cx.fill(); }
  cx.restore(); return r;
}
function dessinerCalque() {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); boites = [];
  const cy = CY(), jourF = 1 - .75 * clamp((altSoleil + 8) / 12, 0, 1);
  if (E.L) {
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (const passe of [0, 1]) {
      cx.beginPath();
      for (const c of cons) {
        if ((c.id === conVisee) !== !!passe) continue;
        for (const s of c.seg) { let on = false; for (const v of s) { const h = hor(v), p = h[2] > .015 ? proj(h) : null; if (!p) { on = false; continue; } if (on) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]); on = true; } }
      }
      cx.lineWidth = passe ? 1.7 : 1; cx.strokeStyle = passe ? coul(255, 158, 128, .9 * jourF) : coul(186, 176, 214, .30 * jourF); cx.stroke();
    }
  }
  // cible
  let ob = null;
  if (but) { const v = but.v(), h = hor(v); ob = {h, p: proj(h)}; }
  // planètes et Lune
  for (const a of [...astres].reverse()) {
    const h = hor(a.v); if (h[2] < -.01) continue;
    const p = proj(h); if (!dedans(p)) continue;
    let r;
    if (a.b === 'Moon') r = dessinerLune(p);
    else { r = clamp(4.4 - a.m * .55, 2.4, 6.5); const g = cx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 2.6); const c = E.rouge ? '#ff3a30' : TEINTE[a.b]; g.addColorStop(0, c); g.addColorStop(.3, c); g.addColorStop(.42, c + '44'); g.addColorStop(1, c + '00'); cx.fillStyle = g; cx.beginPath(); cx.arc(p[0], p[1], r * 2.6, 0, 7); cx.fill(); }
    texte(a.n, p[0] + r + 7, p[1], 16, coul(255, 236, 214, .96), 'left', 500, true);
  }
  boites.push([0, H - basH, W, H]);
  // horizon
  for (let k = 0; k < 8; k++) { const [, , f] = base(k * 45, -4.2), p = proj(f); if (dedans(p)) texte(DIRS[k][0].toUpperCase() + DIRS[k].slice(1), p[0], p[1], k % 2 ? 14 : 18, coul(255, 200, 172, k % 2 ? .75 : 1), 'center', 500); }
  boites.push([W / 2 - 26, cy - 26, W / 2 + 26, cy + 26]);
  if (E.C) for (const c of cons) if (c.id === conVisee) { const h = hor(c.v), p = h[2] > .06 && proj(h); if (dedans(p)) texte(c.fr, p[0], p[1], 19, coul(255, 176, 148, 1), 'center', 500); }
  if (E.E) {
    for (const o of OBJETS) { const h = hor(o.v), p = h[2] > .07 && proj(h); if (!dedans(p)) continue; if (/Sac|47/.test(o[0]) && vue.fov > 62) continue; const r = /Nuage de|^Voie/.test(o[0]) ? 0 : 6; if (r) { cx.beginPath(); cx.setLineDash([2, 3]); cx.arc(p[0], p[1], r, 0, 7); cx.lineWidth = 1.2; cx.strokeStyle = coul(158, 214, 224, .8); cx.stroke(); cx.setLineDash([]); } const dec = r || o[0][0] === 'V' ? 0 : (o[0][0] === 'G' ? 5 : 3) * D2R * Sc / 2; texte(o[0], p[0] + (r ? 11 : 0), p[1] + dec, 14, coul(168, 220, 230, .92), r ? 'left' : 'center'); }
    const m = clamp(1.75 + (80 - vue.fov) / 14, 1.2, 4.2);
    for (const s of noms) { if (s.m > m) break; if (!s.n) continue; const h = hor(s.v), p = h[2] > .06 && proj(h); if (cadre(p)) texte(s.n.replace(/ \(.*/, ''), p[0] + 9, p[1] + 1, 14, coul(236, 226, 222, .82 * jourF)); }
  }
  if (E.C) for (const c of cons) { if (c.id === conVisee || (c.rang > 1 && vue.fov > 72) || (c.rang > 2 && vue.fov > 48)) continue; const h = hor(c.v), p = h[2] > .08 && proj(h); if (dedans(p)) texte(c.fr, p[0], p[1], 15, coul(184, 172, 214, .74 * jourF), 'center'); }
  // réticule
  cx.lineWidth = 1.4; cx.strokeStyle = coul(255, 236, 226, .55); cx.beginPath(); cx.arc(W / 2, cy, 17, 0, 7); cx.stroke();
  if (ob) {
    const ang = Math.acos(clamp(dot(F, ob.h), -1, 1)) / D2R;
    if (ang < 3.2 && !vers) { cx.lineWidth = 2.5; cx.strokeStyle = coul(255, 143, 107, 1); cx.beginPath(); cx.arc(W / 2, cy, 23, 0, 7); cx.stroke(); }
    else {
      if (dedans(ob.p, 0)) { cx.lineWidth = 2; cx.strokeStyle = coul(255, 143, 107, 1); cx.beginPath(); cx.arc(ob.p[0], ob.p[1], 20, 0, 7); cx.stroke(); }
      const a = atan2(-dot(U, ob.h), dot(R, ob.h)), x = W / 2 + cos(a) * 62, y = cy + sin(a) * 62;
      cx.save(); cx.translate(x, y); cx.rotate(a); cx.fillStyle = coul(255, 143, 107, 1); cx.beginPath(); cx.moveTo(17, 0); cx.lineTo(-9, -12); cx.lineTo(-3, 0); cx.lineTo(-9, 12); cx.fill(); cx.restore();
      texte(`${but.n}, ${round(ang)}°`, W / 2, cy + (sin(a) > .35 ? -44 : 44), 16, coul(255, 176, 148, 1), 'center', 500, true);
    }
  }
}

/* ---------- légende sous le cercle ---------- */
let tLeg = 0, visee = null;
const deci = x => x.toFixed(1).replace('.', ',').replace('-', '−');
function legende(t) {
  if (t - tLeg < 160) return; tLeg = t;
  const seuil = cos(clamp(vue.fov * .035, 1, 3.4) * D2R); let best = null, bs = -9;
  const voir = (v, n, s, w) => { const h = hor(v), c = dot(F, h); if (c > seuil && h[2] > 0) { const q = (c - seuil) / (1 - seuil) + w; if (q > bs) { bs = q; best = {n, s, h, v}; } } };
  for (const a of astres) voir(a.v, a.n, a.b === 'Moon' ? `éclairée à ${round(phase.f * 100)} %` : `planète, magnitude ${deci(a.m)}`, 1);
  for (const o of OBJETS) voir(o.v, o[0], o[3], .6);
  for (const s of noms) { if (s.m > lim() - .8) break; voir(s.v, s.n || `Étoile ${s.b}`, `${parId[s.c] || ''}, magnitude ${deci(s.m)}`, -s.m * .12); }
  const e = [0, 1, 2].map(j => M[0][j] * F[0] + M[1][j] * F[1] + M[2][j] * F[2]);
  const c = A.Constellation(mod(atan2(e[1], e[0]) / D2R / 15, 24), asin(clamp(e[2], -1, 1)) / D2R);
  const [alt, az] = altAz(best ? best.h : F); conVisee = F[2] > 0 ? c.symbol : '';
  const pos = `${round(alt)}° de haut, ${dirTxt(az)}`;
  if (F[2] < -.02 && !best) { $('lt').textContent = 'Le désert'; $('ls').textContent = 'Relève la vue vers le ciel'; return; }
  $('fiche').hidden = F[2] < 0;
  visee = best ? {n: best.n, s: best.s, v: best.v} : {n: parId[c.symbol] || c.name, s: 'constellation', v: norme(e), c: c.symbol};
  $('lt').textContent = best ? best.n : parId[c.symbol] || c.name; $('ls').textContent = best ? `${best.s} · ${pos}` : `constellation · ${pos}`;
}
function statut() {
  const auj = fmt({dateStyle: 'short'}), j = auj.format(tSim) === auj.format(Date.now());
  $('qh').textContent = direct ? `Maintenant, ${hm(tSim)}` : `${j ? 'Ce soir' : jour(tSim)}, ${hm(tSim)}`; $('ql').textContent = lieu.nom; $('now').hidden = direct;
}

/* ---------- boucle ---------- */
let tPrec = 0, tStat = 0, tRendu = 0;
function boucle(t) {
  requestAnimationFrame(boucle);
  if (document.hidden) return;
  const dt = min(100, t - tPrec); tPrec = t;
  if (direct) tSim = Date.now();
  if (abs(tSim - tMat) >= 900) { calculer(tSim); sale = true; }
  if (t - tStat > 900) { tStat = t; statut(); }
  if (capteurs && C.r) {
    const e = Math.acos(clamp(dot(F, C.f), -1, 1)) / D2R, tau = 190 - 150 * clamp(e / 3, 0, 1), k = 1 - exp(-dt / tau);
    F = norme([0, 1, 2].map(i => F[i] + (C.f[i] - F[i]) * k)); const u = [0, 1, 2].map(i => U[i] + (C.u[i] - U[i]) * k);
    R = norme(croix(F, u)); U = croix(R, F); sale = true;
  } else {
    if (vers) { const k = 1 - exp(-dt / 190); const da = mod(vers.az - vue.az + 180, 360) - 180, dh = vers.alt - vue.alt; vue.az += da * k; vue.alt += dh * k; if (abs(da) + abs(dh) < .05) vers = null; sale = true; }
    else if (elan && !doigts.size) { vue.az += elan[0] * dt; vue.alt = clamp(vue.alt + elan[1] * dt, -25, 89.5); elan = elan.map(x => x * exp(-dt / 260)); if (hypot(...elan) < .002) elan = null; sale = true; }
    if (sale) [R, U, F] = base(vue.az, vue.alt);
  }
  const hc = $('bas').style.visibility ? .19 : .44; if (abs(hc - hautCentre) > .0005) { hautCentre = calme ? hc : hautCentre + (hc - hautCentre) * (1 - exp(-dt / 110)); sale = true; }
  if (!sale && (calme || t - tRendu < 48)) return;
  Sc = H / 2 / tan(vue.fov * D2R / 4); legende(t); dessinerGL(calme ? 0 : t / 1000 % 1000); dessinerCalque(); sale = false; tRendu = t;
}

/* ---------- doigts ---------- */
const doigts = new Map(); let elan = null, ecart = 0;
ov.addEventListener('pointerdown', e => { if (!visite) fermer(); ov.setPointerCapture?.(e.pointerId); doigts.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]); elan = null; vers = null; ecart = 0; });
ov.addEventListener('pointermove', e => {
  const p = doigts.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1], dt = max(1, e.timeStamp - p[2]); doigts.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]);
  if (doigts.size === 1 && !capteurs) { const k = 2 / Sc / D2R, da = -dx * k / max(.22, cos(vue.alt * D2R)), dh = dy * k; vue.az = mod(vue.az + da, 360); vue.alt = clamp(vue.alt + dh, -25, 89.5); elan = calme ? null : [da / dt, dh / dt]; }
  else if (doigts.size === 2) { const [a, b] = [...doigts.values()], d = hypot(a[0] - b[0], a[1] - b[1]); if (ecart) vue.fov = clamp(vue.fov * ecart / d, 18, 130); ecart = d; elan = null; }
  sale = true;
});
for (const n of ['pointerup', 'pointercancel']) ov.addEventListener(n, e => { const p = doigts.get(e.pointerId); if (p && e.timeStamp - p[2] > 60) elan = null; doigts.delete(e.pointerId); ecart = 0; });
ov.addEventListener('wheel', e => { e.preventDefault(); vue.fov = clamp(vue.fov * exp(e.deltaY * .0015), 18, 130); sale = true; }, {passive: false});
addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName)) return; const s = vue.fov / 20, k = {ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s]}[e.key]; if (e.key === 'Escape') { but = null; fermer(); } if (k && !capteurs) { vers = {az: vue.az + k[0] * 2, alt: clamp(vue.alt + k[1] * 2, -25, 89.5)}; } });

/* ---------- capteurs ---------- */
const C = {r: null, u: null, f: null, off: null, n: 0, manuel: false, brut: 0, vu: false};
let perms = null, etatMvt = null, veille = null;
const tourner = (v, o) => { const c = cos(o * D2R), s = sin(o * D2R); return [v[0] * c + v[1] * s, v[1] * c - v[0] * s, v[2]]; };
function orientation(e) {
  if (e.alpha === null || e.beta === null) return;
  if (e.type === 'deviceorientation' && C.absolu) return;
  const a = e.alpha * D2R, b = e.beta * D2R, g = e.gamma * D2R, cA = cos(a), sA = sin(a), cB = cos(b), sB = sin(b), cG = cos(g), sG = sin(g);
  const x = [cA * cG - sA * sB * sG, cG * sA + cA * sB * sG, -cB * sG], y = [-cB * sA, cA * cB, sB], z = [cG * sA * sB + cA * sG, sA * sG - cA * cG * sB, cB * cG];
  const th = (screen.orientation?.angle ?? window.orientation ?? 0) * D2R, c = cos(th), s = sin(th);
  const u = [0, 1, 2].map(i => s * x[i] + c * y[i]), f = z.map(q => -q);
  C.brut = mod(atan2(y[0] - z[0], y[1] - z[1]) / D2R, 360); C.az = mod(atan2(f[0], f[1]) / D2R, 360);
  if (!C.manuel) {
    if (e.type === 'deviceorientationabsolute' || e.absolute === true && e.webkitCompassHeading === undefined) { C.absolu = e.type === 'deviceorientationabsolute'; C.off = declinaison(); C.n = 99; }
    else if (e.webkitCompassHeading >= 0 && !(e.webkitCompassAccuracy < 0)) {
      const bon = e.beta > 15 && e.beta < 82 && abs(e.gamma) < 40 && !th, o = e.webkitCompassHeading + declinaison() - C.brut;
      if (C.off === null) { C.off = o; C.n = 0; }
      if (bon) { C.n++; const k = max(.015, 1 / C.n), d = mod(o - C.off + 180, 360) - 180; C.off = mod(C.off + d * k, 360); }
    }
  }
  const o = C.off ?? 0; C.f = tourner(f, o); C.u = tourner(u, o);
  if (!C.vu) { C.vu = true; F = C.f; U = C.u; R = norme(croix(F, U)); }
  C.r = true;
}
async function suivre() {
  if (capteurs) { arreter(); return; }
  if (etatMvt === 'unavailable') { ouvrir('fS'); return; }
  try {
    if (perms && etatMvt !== 'granted') { mem.set('relance', true); await perms.request(['motion']); etatMvt = 'granted'; }
    const K = [self.DeviceMotionEvent, self.DeviceOrientationEvent].find(k => k && k.requestPermission);
    if (K && await K.requestPermission() !== 'granted') throw 0;
  } catch { mem.set('relance', false); ouvrir('fS'); return; }
  mem.set('relance', false); Object.assign(C, {vu: false, r: null, off: null, n: 0, manuel: false});
  addEventListener('deviceorientationabsolute', orientation); addEventListener('deviceorientation', orientation);
  setTimeout(() => {
    if (!C.vu) { arreter(); ouvrir('fS'); return; }
    capteurs = true; vers = null; vue.fov = min(vue.fov, 80); majSuivre(); navigator.wakeLock?.request('screen').then(w => veille = w, () => {});
    if (C.off === null) { dire('La boussole ne répond pas. Vise une étoile connue, puis recale le ciel.', 7000); }
    else if (C.n < 8) dire('Tiens l’iPhone droit devant toi quelques secondes pour caler la boussole.', 6000);
  }, 1100);
}
function arreter() {
  removeEventListener('deviceorientationabsolute', orientation); removeEventListener('deviceorientation', orientation);
  if (capteurs) { const [alt, az] = altAz(F); vue.az = az; vue.alt = clamp(alt, -25, 89.5); }
  capteurs = false; veille?.release?.(); veille = null; majSuivre(); sale = true;
}
function majSuivre() { $('suivre').setAttribute('aria-pressed', capteurs); $('sl').textContent = capteurs ? 'Recaler' : 'Suivre'; $('suivre').setAttribute('aria-label', capteurs ? 'Recaler ou arrêter le suivi' : 'Suivre l’iPhone'); }

/* ---------- interface ---------- */
let tDire;
function dire(s, ms = 4000) { $('toast').textContent = s; $('toast').hidden = false; clearTimeout(tDire); tDire = setTimeout(() => $('toast').hidden = true, ms); }
const feuilles = [...document.querySelectorAll('.feuille')];
function fermer() { visite = null; taire(); for (const f of feuilles) f.hidden = true; $('bas').style.visibility = ''; }
function ouvrir(id) { fermer(); $(id).hidden = false; $('bas').style.visibility = 'hidden'; if (id === 'fT') listeTrouver(); if (id === 'fN') listeNuits(); if (id === 'fC') listeRecaler(); $(id).querySelector('.corps').scrollTop = 0; }
for (const f of feuilles) f.querySelector('.x').onclick = fermer;
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
function cibles() {
  const st = n => { const s = noms.find(x => x.n === n); return s && {n, v: () => s.v, de: asin(s.v[2]) / D2R}; };
  const fx = (n, ra, de) => { const v = uni(ra, de); return {n, v: () => v, de}; };
  return [...PLANETES.slice(0, 5).map(([b, n]) => ({n, b, v: () => astres.find(a => a.b === b).v})), fx('Croix du Sud', 187.2, -59.9), ...OBJETS.map(o => fx(o[0], o[1], o[2])), fx('Orion', 83.8, -1), fx('Scorpion', 253, -30), ...['Sirius', 'Canopus', 'Achernar', 'Alpha du Centaure'].map(st)].filter(Boolean);
}
function lever(c) {
  let b = c.b; if (!b) { const v = c.v(); A.DefineStar('Star1', mod(atan2(v[1], v[0]) / D2R / 15, 24), asin(v[2]) / D2R, 1000); b = 'Star1'; }
  try { const r = A.SearchRiseSet(b, obs, 1, new Date(tSim), 1.1); return r && +r.date; } catch { return null; }
}
function listeTrouver() {
  calculer(tSim);
  const l = cibles().map(c => { const [alt, az] = altAz(hor(c.v())); return {c, alt, az}; }).sort((a, b) => b.alt - a.alt);
  $('listeT').replaceChildren(...l.map(({c, alt, az}) => {
    const b = el('button', 'li' + (alt > 0 ? '' : ' bas')); b.append(el('b', '', c.n));
    if (alt > 0) b.append(el('i', '', `${round(alt)}°, ${dirTxt(az)}`)); else { const t = lever(c); b.append(el('i', '', t ? `se lève à ${hm(t)}` : 'ne se lève pas ici')); }
    if (c.de < -39.2) b.append(el('small', '', 'Jamais visible depuis la Belgique'));
    b.onclick = () => { but = c; fermer(); const [h, z] = altAz(hor(c.v())); if (!capteurs) { vers = {az: z, alt: clamp(h, -25, 85)}; elan = null; if (vue.fov > 85) vue.fov = 78; } if (h < 0) dire(`${c.n} est sous l’horizon à cette heure.`); sale = true; };
    return b;
  }));
}
function listeRecaler() {
  calculer(tSim);
  const l = [...astres.map(a => ({n: a.n, v: a.v})), ...noms.filter(s => s.n && s.m < 2.1).map(s => ({n: s.n, v: s.v}))].map(o => { const h = hor(o.v), [alt, az] = altAz(h); return {...o, alt, az, d: Math.acos(clamp(dot(h, C.f || F), -1, 1)) / D2R}; }).filter(o => o.alt > 6 && o.alt < 72).sort((a, b) => a.d - b.d).slice(0, 8);
  $('listeC').replaceChildren(...l.map(o => { const b = el('button', 'li'); b.append(el('b', '', o.n), el('i', '', `${round(o.alt)}°, ${dirTxt(o.az)}`)); b.onclick = () => { C.off = mod(o.az - C.az, 360); C.manuel = true; fermer(); dire(`Ciel recalé sur ${o.n}.`); }; return b; }));
}
function svgLune(ph) { // ph : 0 nouvelle, 180 pleine ; vue depuis l'hémisphère sud, la partie éclairée est inversée
  const k = (1 - cos(ph * D2R)) / 2, s = (ph < 180 ? 1 : -1) * (lieu.lat < 0 ? -1 : 1), rx = abs(2 * k - 1) * 12;
  const d = `M0 -12A12 12 0 0 ${s > 0 ? 1 : 0} 0 12A${rx.toFixed(2)} 12 0 0 ${(k > .5) === (s > 0) ? 1 : 0} 0 -12Z`;
  const n = 'http://www.w3.org/2000/svg', g = document.createElementNS(n, 'svg'); g.setAttribute('viewBox', '-13 -13 26 26'); g.setAttribute('aria-hidden', 'true');
  for (const [t, a] of [['circle', {r: 12, fill: 'var(--field)', stroke: 'var(--line)'}], ['path', {d, fill: 'var(--ink)'}]]) { const e = document.createElementNS(n, t); for (const q in a) e.setAttribute(q, a[q]); g.append(e); }
  return g;
}
function listeNuits() {
  const N = calculerNuits(); if (!N.length) { $('listeN').replaceChildren(el('p', '', 'Le Soleil ne se couche pas ici en ce moment.')); return; }
  const hc = N.map(n => heureLoc(n.c)), hl = N.map(n => heureLoc(n.l) + 24), h0 = floor(min(...hc)), h1 = Math.ceil(max(...hl));
  const x = (n, t) => clamp((heureLoc(n.c) + (t - n.c) / 36e5 - h0) / (h1 - h0) * 100, 0, 100);
  $('axe').replaceChildren(...[20, 22, 24, 26, 28, 30].filter(h => h >= h0 + .8 && h <= h1 - .5).map(h => { const s = el('span', '', `${h % 24} h`); s.style.left = (h - h0) / (h1 - h0) * 100 + '%'; return s; }));
  const k = N.findIndex(n => tSim >= n.c - 6e4 && tSim <= n.l + 6e4); nuitSel = k < 0 ? 0 : k;
  $('listeN').replaceChildren(...N.map((n, i) => {
    const b = el('button', 'nuit'); if (i === nuitSel) b.setAttribute('aria-current', 'true'); b.append(svgLune(n.ph));
    const t = el('span', 't'); t.append(el('b', '', i ? jour(n.c) : 'Ce soir'));
    const s = el('span'), w = n.noir[0]; if (w) s.append('noir ', el('em', '', `${hm(w[0])} – ${hm(w[1])}`)); else s.textContent = 'pas de nuit noire'; t.append(s); b.append(t);
    const g = el('span', 'barre'); g.style.background = 'transparent';
    const seg = (a, z, c) => { const e = el('i', c); e.style.left = x(n, a) + '%'; e.style.width = x(n, z) - x(n, a) + '%'; g.append(e); return e; };
    seg(n.c, n.l).style.background = 'var(--dusk)'; if (n.n0 && n.n1) { for (const [a, z] of n.ev) { const p = max(a, n.n0), q = min(z, n.n1); if (q > p) seg(p, q, 'n'); } } for (const [a, z] of n.noir) seg(a, z, 'k');
    b.append(g); b.title = n.lever ? `Lever de lune à ${hm(n.lever)}` : ''; b.onclick = () => { aller(debutIdeal(n)); listeNuits(); }; return b;
  }));
  const n = N[nuitSel], r = $('heure'); r.max = round((n.l - n.c) / 6e4); r.value = clamp(round((tSim - n.c) / 6e4), 0, +r.max); $('ho').textContent = hm(tSim);
  const lv = n.lever ? `Lune levée à ${hm(n.lever)}` : n.coucher ? `Lune couchée à ${hm(n.coucher)}` : n.ev.length ? 'Lune toute la nuit' : 'Nuit sans lune';
  $('nT').textContent = `${nuitSel ? jour(n.c) : 'Ce soir'} : ${lv[0].toLowerCase()}${lv.slice(1)}`;
}
function aller(t) { direct = false; tSim = t; tMat = -1; calculer(t); statut(); sale = true; }
$('heure').oninput = e => { const n = calculerNuits()[nuitSel]; aller(n.c + e.target.value * 6e4); $('ho').textContent = hm(tSim); };
$('bT').onclick = () => ouvrir('fT'); $('bN').onclick = $('quand').onclick = () => ouvrir('fN'); $('bR').onclick = () => ouvrir('fR');
$('suivre').onclick = () => capteurs ? ouvrir('fC') : suivre();
$('auto').onclick = () => { Object.assign(C, {manuel: false, off: null, n: 0}); fermer(); dire('Boussole reprise. Tiens l’iPhone droit devant toi un instant.'); };
{ const b = el('button', 'plein', 'Arrêter le suivi'); b.style.cssText = 'background:var(--field);color:var(--ink);margin-top:10px'; b.onclick = () => { arreter(); fermer(); }; $('auto').after(b); }
$('now').onclick = () => { direct = true; tSim = Date.now(); tMat = -1; statut(); sale = true; if (altSoleil > -6) dire('Il fait encore jour : les étoiles sont là, mais noyées dans la lumière.'); };
function rouge() { document.documentElement.classList.toggle('rouge', E.rouge); $('rouge').setAttribute('aria-pressed', E.rouge); mem.set('rouge', E.rouge); sale = true; }
$('rouge').onclick = () => { E.rouge = !E.rouge; rouge(); };
for (const [id, k] of [['oL', 'L'], ['oC', 'C'], ['oE', 'E'], ['oV', 'V'], ['oA', 'A'], ['oZ', 'Z']]) { const m = () => { $(id).setAttribute('aria-pressed', E[k]); mem.set(k, E[k]); sale = true; }; $(id).onclick = () => { E[k] = !E[k]; m(); majMusique(); }; $(id).setAttribute('aria-pressed', E[k]); }
$('lieu').append(...[...LIEUX.map(l => l.nom), 'Autre lieu (coordonnées)'].map((n, i) => { const o = el('option', '', n); o.value = i; return o; }));
function majLieu() { mem.set('lieu', E.i); mem.set('lat', E.lat); mem.set('lon', E.lon); $('perso').hidden = E.i < LIEUX.length; const k = nuitSel, d = direct; poserLieu(); if (!d) { const N = calculerNuits(); aller(N.length ? debutIdeal(N[min(k, N.length - 1)]) : tSim); } statut(); sale = true; }
$('lieu').onchange = e => { E.i = +e.target.value; majLieu(); };
for (const [id, k, b] of [['lat', 'lat', 89], ['lon', 'lon', 180]]) $(id).onchange = e => { const v = parseFloat(e.target.value.replace(',', '.').replace('−', '-')); if (Number.isFinite(v) && abs(v) <= b) { E[k] = v; majLieu(); } else dire('Coordonnée non reconnue. Exemple : -24,49'); e.target.value = String(E[k]).replace('.', ','); };
self.direCiel = dire;

/* ---------- histoires et voix ---------- */
const RECITS = self.HISTOIRES || {};
const recit = c => { const h = RECITS[c.n] || RECITS[c.c], l = typeof h === 'string' ? RECITS[h] : h; return l && l.map(([t, v]) => [t.replace(/ ([:?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), v]); };
// Une seule voix : celle de Claude. Elle n'existe que dans Claude, avec du réseau. Il n'y a volontairement aucune voix de secours.
const CLAUDE_URL = 'https://claude.ai/artifact/9CbqZGSwqbT1682Y1EJ1k5', DANS_CLAUDE = !!window.claude?.use;
const ECOUTER = DANS_CLAUDE ? 'Écouter' : 'Écouter dans Claude';
const nomCourt = n => 'conte-' + n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let voixClaude = null, attenteVoix = null, etatVoix = 'idle', enLecture = null, boiteLue = null, jeton = 0;
if (DANS_CLAUDE) attenteVoix = window.claude.use('tts').then(t => { voixClaude = t; t?.onLine?.(({line, id}) => eclairer(+(id ?? line))); t?.onState?.(e => etatVoix = e.state); }).catch(() => {});
function ecrire(boite, lignes) { boite.replaceChildren(...(lignes || []).map(([t]) => el('p', '', t))); boite.classList.remove('lit'); }
function eclairer(n) { if (!boiteLue) return; [...boiteLue.children].forEach((p, k) => p.classList.toggle('on', k === n)); boiteLue.children[n]?.scrollIntoView({block: 'center', behavior: calme ? 'auto' : 'smooth'}); }
function repos() { if (enLecture) enLecture.textContent = ECOUTER; boiteLue?.classList.remove('lit'); enLecture = boiteLue = null; majMusique(); }
function taire() { jeton++; if (enLecture) voixClaude?.stop()?.catch?.(() => {}); repos(); }
const PANNES = {rate_limited: 'Trop d’écoutes d’affilée : attends un peu, puis réessaie.', busy: 'Une autre voix est en cours. Réessaie dans un instant.', not_granted: 'La lecture vocale est désactivée pour cette page.'};
const SON = 'Touche le bouton son qui apparaît dans un coin de l’écran pour entendre la voix.';
async function raconter(c, bouton, boite) {
  const lignes = recit(c), meme = enLecture === bouton; taire(); if (meme || !lignes) return;
  if (!DANS_CLAUDE) { if (navigator.onLine === false) dire('La voix a besoin de réseau. Hors ligne, tu as le texte et la musique.', 5000); else window.open(`${CLAUDE_URL}#${nomCourt(c.n)}`, '_blank'); return; }
  const j = jeton; enLecture = bouton; boiteLue = boite; bouton.textContent = 'Arrêter'; majMusique();
  let rappel = 0;
  try {
    if (!voixClaude) { bouton.textContent = 'La voix arrive…'; await Promise.race([attenteVoix, new Promise(f => setTimeout(f, 60000))]); if (j !== jeton) return; bouton.textContent = 'Arrêter'; }
    if (!voixClaude) { dire('La voix n’est pas disponible dans ce navigateur. Ouvre « Ciel de Namibie » dans l’app Claude.', 8000); repos(); return; }
    boite.classList.add('lit'); envol(); rappel = setTimeout(() => { if (j === jeton && etatVoix === 'starting') dire(SON, 9000); }, 3000);
    await voixClaude.speak(lignes.map(([text, rate], k) => ({text, rate, id: String(k), voice: 'buttery', language: 'fr'})));
    if (j === jeton) envol();
  } catch (e) { if (j === jeton && !(e?.code === 'stopped' && /viewer_stopped|hidden|interrupted/.test(e.reason))) dire(PANNES[e?.code] || (e?.code === 'stopped' ? SON : 'La voix s’est arrêtée. Vérifie le réseau et réessaie.'), 7000); }
  clearTimeout(rappel); if (j === jeton) repos();
}

/* ---------- musique d'étoiles : nappe et clochettes fabriquées dans la page ---------- */
let ac = null, sortie, echo, pas = 0, enMusique = false, minuteur = 0;
const NOTES = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51, 1479.98];
function preparerMusique() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); sortie = ac.createGain(); sortie.gain.value = 0; sortie.connect(ac.destination);
  const n = ac.sampleRate * 4, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6; }
  echo = ac.createConvolver(); echo.buffer = b; const g = ac.createGain(); g.gain.value = .5; echo.connect(g).connect(sortie);
  for (const [f, v] of [[146.83, .05], [220, .04], [293.66, .032], [369.99, .02], [440.6, .014]]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.frequency.value = f; g.gain.value = v; l.frequency.value = .05 + Math.random() * .08; lg.gain.value = v * .55; l.connect(lg).connect(g.gain); o.connect(g); g.connect(sortie); g.connect(echo); o.start(); l.start(); }
}
function clochette(f, t, v) { for (const [m, k, d] of [[1, 1, 2.2], [2.01, .35, 1.3], [4.1, .12, .5]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * k, t + .008); g.gain.exponentialRampToValueAtTime(1e-4, t + d); o.connect(g); g.connect(echo); g.connect(sortie); o.start(t); o.stop(t + d); } }
const envol = () => { if (enMusique) [0, 2, 4, 6].forEach((n, i) => clochette(NOTES[n], ac.currentTime + i * .09, .03)); };
function majMusique() {
  const on = !!(E.Z && (enLecture || visite)); if (on === enMusique) return;
  if (on && !ac) { try { preparerMusique(); } catch { return; } } enMusique = on; clearInterval(minuteur); if (on) ac.resume();
  const t = ac.currentTime, g = sortie.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(on ? .55 : 0, t + (on ? 1.8 : 2.8));
  if (on) minuteur = setInterval(() => { if (Math.random() < .62) { pas = clamp(pas + [-2, -1, 1, 1, 2, 3][floor(Math.random() * 6)], 0, 7); if (pas > 6 && Math.random() < .6) pas = 1; clochette(NOTES[pas], ac.currentTime + .03, .022 + Math.random() * .02); } }, 850);
  else setTimeout(() => { if (!enMusique) ac.suspend(); }, 3200);
}

/* ---------- photo : Panasonic GX80 ---------- */
const POSES = [60, 50, 40, 30, 25, 20, 15, 13, 10, 8, 6, 5, 4, 3.2, 2.5, 2, 1.6, 1.3, 1], ISOS = [200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400];
const FOCALES = [[12, 3.5], [40, 4], [100, 4], [300, 5.6]];
const proche = (l, x) => l.reduce((a, b) => abs(Math.log(b / x)) < abs(Math.log(a / x)) ? b : a);
const focaleIdeale = n => /^(Lune|Jupiter|Saturne|Vénus|Mars)$/.test(n) ? 300 : /Nuage de/.test(n) ? 40 : /Nébuleuse|Tucanae|Oméga|Pléiades|Andromède/.test(n) ? 100 : 12;
function expo(c, f) { // pose maximale sans filé : règle NPF, pixels de 3,77 µm, corrigée de la déclinaison
  const N = FOCALES.find(x => x[0] === f)[1], lune = max(0, sin(altLune() * D2R)) * phase.f;
  if (c.n === 'Lune' && f === 300) { const t = proche([1 / 30, 1 / 60, 1 / 125, 1 / 250, 1 / 400], 1 / (400 * clamp(phase.f ** 1.6, .08, 1))); return {t: `1/${round(1 / t)} s`, N: 8, iso: 200, note: 'Garde le stabilisateur si tu la prends à main levée. Vise le bord entre ombre et lumière, c’est là que les cratères ressortent.'}; }
  if (f === 300 && c.n === 'Jupiter') return {t: '1/8 s', N, iso: 800, note: 'La planète sera brûlée, mais ses quatre lunes apparaîtront. Pour le disque seul, descends à 1/125 s.'};
  if (f === 300 && /Saturne|Mars|Vénus/.test(c.n)) return {t: c.n === 'Vénus' ? '1/250 s' : '1/60 s', N: c.n === 'Vénus' ? 8 : N, iso: c.n === 'Vénus' ? 200 : 800, note: c.n === 'Saturne' ? 'Reste modeste : à 300 mm, elle ne fait qu’une quinzaine de pixels, un petit ovale.' : 'À 300 mm, cela reste un tout petit disque.'};
  const de = asin(clamp(c.v[2], -1, 1)), tm = (35 * N + 30 * 3.77) / (f * max(.17, cos(de))), t = POSES.find(x => x <= tm) || 1;
  const voulu = 3200 * (N / 2.8) ** 2 * 20 / t / (1 + 7 * lune), iso = proche(ISOS, clamp(voulu, 400, 6400));
  const note = altSoleil > -15 ? 'Le ciel n’est pas encore tout à fait noir : baisse les ISO si l’image est trop claire.' : lune > .08 ? 'La lune éclaire le ciel : les étoiles faibles et la Voie lactée ressortiront mal, mais le paysage sera beau.' : voulu > 7500 ? `Une seule pose sera sombre. Enchaînes-en une ${f > 60 ? 'trentaine' : 'vingtaine'} : tu pourras les additionner sur ton PC.` : f === 12 ? 'Mets un bout de dune ou un arbre en bas du cadre, le ciel paraîtra immense.' : 'Contrôle une étoile en zoomant sur l’image : si c’est un trait, raccourcis la pose.';
  return {t: `${String(t).replace('.', ',')} s`, N, iso, note};
}
let ficheC = null;
function montrerPhoto(f) {
  const x = expo(ficheC, f); for (const b of $('focales').children) b.setAttribute('aria-pressed', +b.dataset.f === f);
  $('xT').textContent = x.t; $('xF').textContent = `f/${String(x.N).replace('.', ',')}`; $('xI').textContent = x.iso; $('xN').textContent = x.note;
}
$('focales').append(...FOCALES.map(([f]) => { const b = el('button', '', `${f} mm`); b.dataset.f = f; b.onclick = () => montrerPhoto(f); return b; }));
function montrerFiche(c) {
  const [alt, az] = altAz(hor(c.v)), r = recit(c); ouvrir('fH'); ficheC = c;
  $('hT').textContent = c.n; $('hS').textContent = `${c.s} · ${round(alt)}° de haut, ${dirTxt(az)}`; ecrire($('hR'), r); $('hR').hidden = $('hB').hidden = !r; montrerPhoto(focaleIdeale(c.n));
}
$('fiche').onclick = () => { if (visee) montrerFiche(visee); };
$('lire').onclick = () => raconter(ficheC, $('lire'), $('hR'));

/* ---------- visite guidée ---------- */
let visite = null;
const ETAPES = ['Croix du Sud', 'Grand Nuage de Magellan', 'Pléiades', 'Orion', 'Canopus', 'Voie lactée', 'Lune', 'Jupiter', 'Saturne', 'Sirius', 'Alpha du Centaure', 'Nébuleuse de la Carène', 'Petit Nuage de Magellan', 'Achernar', 'Galaxie d’Andromède', 'Mars', 'Oméga du Centaure', 'Centre de la Voie lactée', 'Vénus'];
function lancerVisite() {
  calculer(tSim); const l = cibles();
  const e = ETAPES.map(n => l.find(c => c.n === n)).filter(Boolean).map(c => { const [alt, az] = altAz(hor(c.v())); return {...c, alt, az}; }).filter(c => c.alt > (c.b ? 8 : 13)).slice(0, 7);
  if (!e.length) { dire('Rien à montrer à cette heure. Choisis une nuit dans « Nuits ».'); return; }
  const a0 = altAz(F)[1]; e.sort((a, b) => mod(a.az - a0 + 30, 360) - mod(b.az - a0 + 30, 360));
  ouvrir('fV'); visite = {e, i: 0}; majMusique(); etape();
}
function etape() {
  const {e, i} = visite, c = e[i], [alt, az] = altAz(hor(c.v()));
  but = c; if (!capteurs) { vers = {az, alt: min(alt, 85)}; elan = null; vue.fov = c.n === 'Voie lactée' ? 110 : 88; }
  $('vT').textContent = c.n; $('vS').textContent = `Étape ${i + 1} sur ${e.length} · ${round(alt)}° de haut, ${dirTxt(az)}${capteurs ? '. Suis la flèche.' : ''}`; ecrire($('vR'), recit(c)); $('vN').textContent = i + 1 < e.length ? 'Suivant' : 'Terminer';
  $('fV').querySelector('.corps').scrollTop = 0; taire(); if (E.A && DANS_CLAUDE) raconter(c, $('vL'), $('vR')); sale = true;
}
$('bV').onclick = lancerVisite; $('vL').onclick = () => raconter(visite.e[visite.i], $('vL'), $('vR'));
$('vN').onclick = () => { if (++visite.i < visite.e.length) etape(); else { but = null; fermer(); sale = true; } };
$('fV').querySelector('.x').onclick = () => { but = null; fermer(); sale = true; };
addEventListener('pagehide', taire);
for (const b of [$('lire'), $('vL')]) b.textContent = ECOUTER;
if (!DANS_CLAUDE) $('oA').hidden = true;

/* ---------- lien direct vers un conte : #conte-pleiades ---------- */
function ouvrirConte() {
  const k = location.hash.slice(1); if (!k.startsWith('conte-') || !etoiles.length) return;
  const fixes = cibles().map(c => ({n: c.n, s: '', v: c.v()}));
  const c = [...astres.map(a => ({n: a.n, s: a.b === 'Moon' ? 'notre satellite' : 'planète', v: a.v})), ...OBJETS.map(o => ({n: o[0], s: o[3], v: o.v})), ...noms.filter(x => x.n).map(x => ({n: x.n, s: parId[x.c] || 'étoile', v: x.v})), ...cons.map(x => ({n: x.fr, s: 'constellation', v: x.v, c: x.id})), ...fixes].find(x => nomCourt(x.n) === k);
  if (!c) return; const [alt, az] = altAz(hor(c.v)); if (!capteurs) vers = {az, alt: clamp(alt, -25, 85)}; montrerFiche(c); sale = true;
}
addEventListener('hashchange', ouvrirConte);

/* ---------- position GPS (indisponible dans une page Claude) ---------- */
if (!window.claude && 'geolocation' in navigator) {
  $('gps').hidden = false;
  $('gps').onclick = () => { $('gps').textContent = 'Recherche en cours…'; const fin = () => $('gps').textContent = 'Utiliser ma position GPS';
    navigator.geolocation.getCurrentPosition(p => { fin(); E.lat = round(p.coords.latitude * 100) / 100; E.lon = round(p.coords.longitude * 100) / 100; E.i = LIEUX.length; $('lieu').value = E.i; $('lat').value = String(E.lat).replace('.', ','); $('lon').value = String(E.lon).replace('.', ','); majLieu(); dire('Position enregistrée. Elle reste dans ton iPhone.'); },
      e => { fin(); dire(e.code === 1 ? 'Accès à la position refusé. Choisis le lieu le plus proche dans la liste.' : 'Pas de signal GPS. Réessaie dehors, ou choisis le lieu le plus proche.', 6000); }, {enableHighAccuracy: false, timeout: 45000, maximumAge: 36e5}); };
}

/* ---------- départ ---------- */
OBJETS.forEach(o => o.v = uni(o[1], o[2]));
async function demarrer(garde) {
  poserLieu(); rouge(); $('lieu').value = E.i; $('perso').hidden = E.i < LIEUX.length; $('lat').value = String(E.lat).replace('.', ','); $('lon').value = String(E.lon).replace('.', ',');
  calculer(tSim);
  if (garde && garde.vue) { vue = garde.vue; if (garde.t) aller(garde.t); }
  else if (altSoleil > -8) { const n = calculerNuits()[0]; if (n) aller(debutIdeal(n)); }
  if (lieu.lat > 20 && !garde?.vue) vue.az = 180;
  statut();
  try {
    if (!gl) throw Error('webgl');
    preparer(await (await fetch('ciel.json')).json()); initGL();
  } catch (e) { console.error(e); $('attente').textContent = gl ? 'Le ciel n’a pas pu se charger. Vérifie le réseau et recharge la page.' : 'Ce navigateur ne sait pas afficher la 3D. Essaie avec Safari.'; return; }
  $('attente').remove(); taille(); addEventListener('resize', taille); chargerTexture().catch(console.error);
  document.fonts?.ready.then(() => sale = true);
  window.claude?.hot?.snapshot?.(() => ({vue, t: direct ? 0 : tSim}));
  requestAnimationFrame(boucle); ouvrirConte();
  if (mem.get('relance', false)) { mem.set('relance', false); dire('Accès au mouvement accordé. Touche encore une fois « Suivre l’iPhone ».', 8000); }
  try { perms = await window.claude?.use?.('permissions'); if (perms) etatMvt = await perms.state('motion'); } catch {}
}
if (window.claude?.hot?.ready) window.claude.hot.ready(demarrer); else demarrer(window.claude?.hot?.data);
}
