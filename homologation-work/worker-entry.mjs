import assetIndex from "./asset-index.json" with { type: "json" };

const SESSION_COOKIE = "tod_homologacao";
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function response(body, status = 200, extraHeaders = {}) {
  const headers = new Headers({
    "content-type": "text/html; charset=utf-8",
    "cache-control": "private, no-store, max-age=0",
    "x-content-type-options": "nosniff",
    "referrer-policy": "same-origin",
    "x-frame-options": "SAMEORIGIN",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
    "content-security-policy": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-src 'self'; object-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'",
    ...extraHeaders,
  });
  return new Response(body, { status, headers });
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function base64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

function fromBase64Url(value) {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(normalized + "=".repeat((4 - (normalized.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function signingKey(secret) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function issueSession(secret) {
  const payload = base64Url(encoder.encode(JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000 })));
  const signature = await crypto.subtle.sign("HMAC", await signingKey(secret), encoder.encode(payload));
  return `${payload}.${base64Url(new Uint8Array(signature))}`;
}

async function hasSession(request, secret) {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  if (!match) return false;
  const value = match.slice(SESSION_COOKIE.length + 1);
  const dot = value.lastIndexOf(".");
  if (dot < 1) return false;
  const payload = value.slice(0, dot);
  let payloadBytes;
  let signatureBytes;
  try {
    payloadBytes = fromBase64Url(payload);
    signatureBytes = fromBase64Url(value.slice(dot + 1));
  } catch {
    return false;
  }
  const valid = await crypto.subtle.verify("HMAC", await signingKey(secret), signatureBytes, encoder.encode(payload));
  if (!valid) return false;
  try {
    const data = JSON.parse(decoder.decode(payloadBytes));
    return Number.isFinite(data.exp) && data.exp > Date.now();
  } catch {
    return false;
  }
}

async function passwordMatches(candidate, expected) {
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(candidate)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  let difference = left.length ^ right.length;
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    difference |= (left[i] ?? 0) ^ (right[i] ?? 0);
  }
  return difference === 0;
}

function documentForRef(ref) {
  const resource = assetIndex.resources.find((item) => item.resourceRef === ref || item.guideRef === ref);
  if (resource) {
    const isGuide = resource.guideRef === ref;
    return {
      key: isGuide ? resource.guideKey : resource.resourceKey,
      title: `${resource.id} ${resource.name} — ${isGuide ? "Guia profissional" : "Material"}`,
      filename: `${resource.id}-${isGuide ? "guia" : "recurso"}.pdf`,
    };
  }
  for (const bonus of assetIndex.bonuses) {
    const file = bonus.files.find((item) => item.ref === ref);
    if (file) return { key: file.key, title: `${bonus.id} ${bonus.name} — ${file.label}`, filename: `${bonus.id}-${ref.split("/").at(-1)}.pdf` };
  }
  return null;
}

function loginPage(message = "") {
  const content = '<main class="login login-layout"><section class="login-story" aria-label="Atendimento terapêutico ilustrado"><img class="login-scene" src="/interface-art/homologation-therapy-scene.png" alt="Psicóloga e criança exploram materiais terapêuticos juntos" fetchpriority="high" width="1024" height="1536"></section><section class="login-main"><a class="brand login-brand" href="/" aria-label="Caixa de Ferramentas Terapêuticas TOD"><img src="/interface-art/brand-toolbox.webp" alt=""><span>Caixa de Ferramentas<br><small>TERAPÊUTICAS TOD</small></span></a><section class="panel" aria-labelledby="login-title"><p class="eyebrow">AMBIENTE DE HOMOLOGAÇÃO</p><h1 id="login-title">Vamos abrir a biblioteca.</h1><p>Este acesso temporário permite testar os materiais protegidos do Plano Completo.</p>' + (message ? '<p class="error" role="alert">' + escapeHtml(message) + '</p>' : '') + '<form method="post" action="/homologacao"><label for="password">Senha de acesso</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256"><button class="primary" type="submit">Entrar na biblioteca</button></form><p class="quiet">A senha é temporária. Nenhuma informação clínica é solicitada ou salva.</p></section><div class="login-decoration" aria-hidden="true"><span class="decor-card decor-smile"><svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="14" stroke="currentColor" stroke-width="2.5"/><path d="M18 27c1.6 3 4 4.5 6 4.5s4.4-1.5 6-4.5M19 20h.1M29 20h.1" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></span><span class="decor-card decor-puzzle"><svg viewBox="0 0 48 48" fill="none"><path d="M19 9h7.2a4.8 4.8 0 1 1 9.6 0H43v8.2a4.8 4.8 0 1 0 0 9.6V35h-8.2a4.8 4.8 0 1 1-9.6 0H17v-8.2a4.8 4.8 0 1 0 0-9.6V9h2Z" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg></span><span class="decor-card decor-sprout"><svg viewBox="0 0 48 48" fill="none"><path d="M24 39V22m0 7c-8 0-13-4.7-13-12 8.6 0 13 4.5 13 12Zm0-5c0-8.7 5.1-14 14-14 0 8.8-5.1 14-14 14Z" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></section></main>';
  return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Acesso de homologação | Caixa TOD</title>' + styles + '</head><body>' + content + '</body></html>';
}

const styles = `<style>
:root{color-scheme:light;--paper:#f7f4ec;--surface:#fffdf8;--navy:#20384b;--muted:#647689;--coral:#d77b69;--line:#e5dfd4;--mint:#ddf0df;--aqua:#d6ebf6;--lav:#e9dcf5;--yellow:#fcebc0;--radius:22px}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--navy);font:16px/1.5 "DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif}a{color:inherit}button,input{font:inherit}.shell{max-width:1240px;margin:auto;padding:24px 28px 48px}.top{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:28px}.brand{display:flex;align-items:center;gap:12px;text-decoration:none;font-weight:700;line-height:1.15}.brand img{width:52px;height:52px;object-fit:contain}.brand small{font-size:11px;letter-spacing:.16em;color:var(--muted)}.top-actions{display:flex;gap:10px;align-items:center}.quiet-link,.button{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:9px 14px;border:1px solid var(--line);border-radius:999px;text-decoration:none;background:var(--surface);font-weight:650;font-size:14px}.primary{border:0;border-radius:999px;padding:13px 20px;background:var(--coral);color:white;font-weight:750;cursor:pointer}.hero{padding:28px 32px;background:var(--surface);border:1px solid var(--line);border-radius:28px;box-shadow:0 8px 28px #20384b0a;margin-bottom:22px}.eyebrow{margin:0 0 8px;color:#b85d4d;font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}.hero h1,.panel h1,.viewer h1{font:500 clamp(30px,4vw,44px)/1.08 Georgia,"Times New Roman",serif;margin:0 0 12px}.hero p{margin:0;color:var(--muted);max-width:760px}.summary{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.pill{background:var(--paper);border:1px solid var(--line);border-radius:999px;padding:7px 12px;font-size:13px;color:var(--muted)}.tabs{display:flex;gap:8px;overflow:auto;padding:4px 0 12px;margin:18px 0 12px}.tab{border:1px solid var(--line);border-radius:999px;background:#fffdf8;padding:10px 16px;color:var(--navy);white-space:nowrap;font-weight:700;cursor:pointer}.tab[aria-selected=true]{background:var(--navy);color:white}.toolbar{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:10px 0 18px}.search{width:min(100%,440px);min-height:46px;border-radius:14px;border:1px solid var(--line);background:var(--surface);padding:10px 14px;color:var(--navy)}.results{font-size:13px;color:var(--muted)}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;min-width:0}.art{height:140px;background:var(--aqua);display:flex;align-items:center;justify-content:center;overflow:hidden}.art img{width:100%;height:100%;object-fit:cover}.card-body{padding:16px}.meta{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}.meta span{font-size:11px;color:#586d7d}.card h2{font:500 22px/1.14 Georgia,"Times New Roman",serif;margin:0 0 8px}.card p{color:var(--muted);font-size:13px;margin:0 0 12px}.card-actions{display:flex;gap:8px;flex-wrap:wrap}.card-actions .button{font-size:12px;min-height:37px;padding:7px 11px}.fillable-note{margin:10px 0 0!important;font-size:11px!important}.section-title{margin:28px 0 12px;font:500 26px Georgia,"Times New Roman",serif}.bonus-list{display:grid;gap:12px}.bonus{display:flex;gap:16px;align-items:center;background:var(--surface);border:1px solid var(--line);padding:14px;border-radius:18px}.bonus img{width:76px;height:60px;object-fit:contain}.bonus h3{margin:0 0 4px;font:500 20px Georgia,serif}.bonus p{margin:0;color:var(--muted);font-size:13px}.bonus-actions{margin-left:auto;display:flex;gap:8px}.empty{padding:32px;text-align:center;background:var(--surface);border-radius:20px;border:1px solid var(--line);color:var(--muted)}.notice{border:1px solid var(--line);background:#f2efe8;border-radius:16px;padding:14px 16px;color:var(--muted);font-size:13px}.footer-note{margin:28px 0 0;color:var(--muted);font-size:12px}.login-layout{min-height:100svh;width:min(1280px,100%);margin:0 auto;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(420px,.92fr);align-items:center;gap:clamp(28px,5vw,72px);padding:clamp(28px,5vw,72px)}.login-story{min-height:min(760px,calc(100svh - 56px));display:flex;flex-direction:column;justify-content:space-between;gap:20px;padding:4px}.login .brand{align-self:flex-start}.login-story-art{display:grid;flex:1;min-height:280px;max-height:600px;place-items:center;overflow:hidden}.login-story-art img{display:block;width:100%;height:100%;max-height:600px;object-fit:contain}.login-story-caption{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:13px}.login-dot{width:10px;height:10px;border-radius:999px;flex:none}.login-dot-aqua{background:#b9ddeb}.login-dot-coral{background:#e6a394}.login-dot-lavender{background:#cdbbe1}.panel{width:min(100%,490px);justify-self:end;padding:clamp(26px,4vw,42px);background:var(--surface);border:1px solid var(--line);border-radius:28px;box-shadow:0 18px 56px #20384b12}.panel h1{font-size:clamp(36px,4vw,52px);max-width:10ch}.panel p:not(.eyebrow){color:var(--muted)}.panel form{display:grid;gap:10px;margin-top:26px}.panel label{font-size:13px;font-weight:700}.panel input{min-height:52px;border:1px solid var(--line);border-radius:13px;padding:11px 13px;background:#fff;color:var(--navy)}.panel input:focus-visible{outline:3px solid #d77b6940;outline-offset:2px;border-color:var(--coral)}.panel .primary{min-height:52px;margin-top:3px;transition:filter .16s ease,transform .16s ease}.panel .primary:hover{filter:brightness(.96);transform:translateY(-1px)}.panel .quiet{margin-top:16px;font-size:12px;line-height:1.55}.error{padding:10px 12px;background:#fce5e1;border-radius:12px;color:#923f33!important;font-size:13px}@media(max-width:760px){.login-layout{width:min(620px,100%);grid-template-columns:minmax(0,1fr);gap:10px;padding:20px 16px 28px}.login-story{min-height:0;gap:8px;padding:0}.login-story-art{min-height:170px;max-height:250px}.login-story-art img{max-height:250px}.login-story-caption{display:none}.panel{justify-self:stretch;width:100%;padding:25px 22px;border-radius:24px}.panel h1{font-size:38px}.panel form{margin-top:20px}}@media(prefers-reduced-motion:reduce){.panel .primary{transition:none}}.viewer{max-width:1200px;margin:auto;padding:20px 24px}.viewer-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px}.viewer h1{font-size:30px}.pdf{display:block;width:100%;height:calc(100vh - 180px);min-height:500px;border:1px solid var(--line);border-radius:18px;background:white}.viewer-note{font-size:13px;color:var(--muted)}.guide-row{display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px;padding:11px 0;border-bottom:1px solid var(--line)}.favorite{border:0;background:transparent;color:var(--coral);font-weight:700;cursor:pointer;padding:8px}.hidden{display:none!important}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.shell{padding:18px 18px 36px}}
@media(max-width:600px){.shell{padding:14px 12px 28px}.top{margin-bottom:18px}.brand img{width:42px;height:42px}.hero{padding:21px 19px;border-radius:22px}.grid{grid-template-columns:1fr;gap:10px}.art{height:160px}.card-body{padding:14px}.top-actions .quiet-link{padding:8px 10px;font-size:12px}.bonus{align-items:flex-start;flex-wrap:wrap}.bonus img{width:62px;height:50px}.bonus-actions{width:100%;margin-left:0}.viewer{padding:14px 10px}.viewer-head{align-items:flex-start;flex-direction:column}.pdf{height:calc(100vh - 230px);min-height:420px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}}

/* Acesso de homologação: composição baseada na prévia aprovada */
.login-layout{position:relative;isolation:isolate;min-height:100vh;min-height:100svh;width:100%;max-width:none;margin:0;display:grid;grid-template-columns:minmax(0,54%) minmax(0,46%);align-items:stretch;gap:0;padding:0;overflow:hidden;background:#fbf6ed}
.login-story{position:relative;min-height:100vh;min-height:100svh;padding:0;overflow:hidden;background:#f4e8d7}
.login-scene{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;object-position:center 46%}
.login-main{position:relative;z-index:1;min-width:0;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:38px clamp(26px,4.3vw,72px) 36px;background:#fbf8f2}
.login .login-brand{align-self:center;justify-self:auto;display:flex;gap:18px;margin:0 0 clamp(24px,3vw,42px);font-size:clamp(18px,1.6vw,24px);color:#142f4e}
.login-brand img{width:76px;height:68px;object-fit:contain}
.login-brand small{display:inline-block;margin-top:6px;font-size:clamp(12px,1vw,16px);letter-spacing:.16em;color:#4d6782}
.login .panel{position:relative;z-index:1;justify-self:auto;width:min(100%,650px);padding:clamp(30px,3vw,48px);background:rgba(255,253,248,.78);border:2px solid #f0dfc6;border-radius:34px;box-shadow:none}
.login .panel .eyebrow{margin-bottom:12px;font-size:clamp(12px,1.15vw,16px);letter-spacing:.16em;color:#d85e4e}
.login .panel h1{max-width:none;margin:0 0 20px;color:#132f50;font-size:clamp(42px,4.3vw,66px);line-height:.99;font-weight:600}
.login .panel p:not(.eyebrow){margin:0 0 24px;color:#4f6d90;font-size:clamp(16px,1.45vw,22px);line-height:1.45}
.login .panel form{gap:12px;margin-top:28px}
.login .panel label{font-size:clamp(15px,1.25vw,20px);color:#153657}
.login .panel input{min-height:64px;padding:12px 16px;border:2px solid #ded6cc;border-radius:16px;background:#fff}
.login .panel input:focus-visible{outline:3px solid #d77b6940;outline-offset:2px;border-color:var(--coral)}
.login .panel .primary{min-height:74px;margin-top:8px;border-radius:999px;background:#dc7867;font-size:clamp(17px,1.45vw,23px);font-weight:750}
.login .panel .quiet{margin:18px 0 0!important;font-size:clamp(12px,.95vw,16px)!important;line-height:1.5}
.login-decoration{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:18px;margin-top:clamp(20px,2.5vw,34px);padding:0 34px}
.decor-card{width:88px;height:82px;display:grid;place-items:center;border:2px solid #f3d9bd;border-radius:18px;background:#fff5e3;color:#e9ae47;box-shadow:0 6px 14px #20384b0d}
.decor-card svg{width:54px;height:54px}
.decor-smile{transform:rotate(-8deg);background:#fff3d8;color:#e4a63c}
.decor-puzzle{transform:rotate(7deg);background:#f4e8f6;color:#9c75b6}
.decor-sprout{transform:rotate(8deg);background:#edf2dc;color:#7d9c60}
.login-decoration::before,.login-decoration::after{content:"";width:18px;height:3px;border-radius:9px;background:#f4c15e;position:absolute}
.login-decoration::before{left:0;transform:rotate(55deg)}
.login-decoration::after{right:0;transform:rotate(-55deg)}
.login-main::after{content:"";position:absolute;z-index:0;left:-8%;right:-10%;bottom:-112px;height:205px;border-radius:48% 52% 0 0/35% 34% 0 0;background:linear-gradient(180deg,#fbe6df 0%,#f8e8db 100%);transform:rotate(-1deg);pointer-events:none}
@media(max-width:980px) and (min-width:721px){.login-layout{grid-template-columns:minmax(0,47%) minmax(0,53%)}.login-main{padding:30px 30px 28px}.login .panel{padding:30px}.login .panel h1{font-size:clamp(38px,4.8vw,52px)}.decor-card{width:72px;height:68px}.decor-card svg{width:44px;height:44px}}
@media(max-width:720px){.login-layout{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(230px,36svh) auto;min-height:100svh;overflow:hidden}.login-story{min-height:0;height:36svh;max-height:360px}.login-scene{object-position:center 42%}.login-main{min-height:0;justify-content:flex-start;padding:18px 18px 34px}.login .login-brand{gap:12px;margin:0 0 18px;font-size:18px}.login-brand img{width:58px;height:52px}.login-brand small{font-size:11px}.login .panel{width:100%;padding:25px 22px;border-radius:26px}.login .panel .eyebrow{font-size:11px}.login .panel h1{font-size:clamp(36px,10vw,48px);max-width:11ch}.login .panel p:not(.eyebrow){font-size:16px;margin-bottom:18px}.login .panel form{gap:10px;margin-top:20px}.login .panel label{font-size:14px}.login .panel input{min-height:54px}.login .panel .primary{min-height:58px;font-size:17px}.login .panel .quiet{font-size:11px!important;margin-top:13px!important}.login-decoration{gap:12px;margin-top:20px}.decor-card{width:62px;height:58px;border-radius:14px}.decor-card svg{width:38px;height:38px}.login-main::after{bottom:-120px;height:170px}}
@media(max-height:760px) and (min-width:721px){.login-main{padding-top:20px;padding-bottom:20px}.login .login-brand{margin-bottom:18px}.login .panel{padding:26px 34px}.login .panel h1{font-size:clamp(38px,4vw,54px)}.login .panel form{margin-top:18px}.login .panel input{min-height:54px}.login .panel .primary{min-height:60px}.login-decoration{margin-top:18px}.decor-card{width:68px;height:64px}.decor-card svg{width:42px;height:42px}}
@media(prefers-reduced-motion:reduce){.login .panel .primary{transition:none;transform:none}}
</style>`;

function libraryPage() {
  const data = JSON.stringify({ resources: assetIndex.resources, bonuses: assetIndex.bonuses })
    .replaceAll("<", "\\u003c")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Homologação | Caixa TOD</title>${styles}</head><body><main class="shell"><header class="top"><a class="brand" href="/"><img src="/interface-art/brand-toolbox.webp" alt=""><span>Caixa de Ferramentas<br><small>TERAPÊUTICAS TOD</small></span></a><nav class="top-actions"><a class="quiet-link" href="/recursos">Catálogo</a><a class="quiet-link" href="/homologacao/sair">Sair</a></nav></header><section class="hero"><p class="eyebrow">HOMOLOGAÇÃO · ACESSO TEMPORÁRIO</p><h1>Biblioteca para testar.</h1><p>Acesse os materiais reais do ambiente de homologação. A escolha e a aplicação de cada recurso continuam sob responsabilidade da profissional.</p><div class="summary"><span class="pill">40 recursos e 40 guias</span><span class="pill">5 coleções com arquivos conectados</span><span class="pill">Arquivos servidos pelo armazenamento privado</span></div></section><div class="tabs" role="tablist" aria-label="Coleções"><button class="tab" role="tab" aria-selected="true" data-tab="resources">Recursos</button><button class="tab" role="tab" aria-selected="false" data-tab="guides">Guias profissionais</button><button class="tab" role="tab" aria-selected="false" data-tab="bonuses">Bônus</button><button class="tab" role="tab" aria-selected="false" data-tab="demos">Demonstrações</button></div><div class="toolbar"><input class="search" id="search" type="search" placeholder="Buscar por nome, código ou frente" aria-label="Buscar materiais"><span class="results" id="count"></span></div><section id="content" class="grid" aria-live="polite"></section><p class="footer-note">Acesso de homologação protegido. Os arquivos completos não estão no bundle público. Não insira dados de pacientes; esta plataforma não é um prontuário.</p></main><script>const data=${data};const content=document.getElementById('content');const search=document.getElementById('search');const count=document.getElementById('count');let tab='resources';const favoritesKey='tod-favorite-resource-ids';function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function url(ref,download=false){return '/homologacao/arquivo?ref='+encodeURIComponent(ref)+(download?'&download=1':'')}function favoriteIds(){try{const v=JSON.parse(localStorage.getItem(favoritesKey)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return []}}function renderResources(kind){const q=search.value.trim().toLocaleLowerCase('pt-BR');const list=data.resources.filter(r=>(r.name+' '+r.id+' '+r.front+' '+r.objective).toLocaleLowerCase('pt-BR').includes(q));count.textContent=list.length+' recursos';if(!list.length){content.innerHTML='<div class="empty">Nenhum recurso neste recorte.</div>';return}content.innerHTML=list.map(r=>{const ref=kind==='guides'?r.guideRef:r.resourceRef;const key=kind==='guides'?r.guideKey:r.resourceKey;const title=kind==='guides'?'Guia profissional':'Material em PDF';const fav=favoriteIds().includes(r.id);const thumb='/interface-art/resources/'+r.id+'.webp';return '<article class="card"><div class="art"><img loading="lazy" src="'+thumb+'" alt="Prévia reduzida de '+esc(r.name)+'"></div><div class="card-body"><div class="meta"><span>'+esc(r.id)+'</span><span>'+esc(r.front)+'</span></div><h2>'+esc(r.name)+'</h2><p>'+esc(r.format)+' · Prioridade: '+esc((r.agePriority||[]).join(', ')||'sem classificação')+' anos</p><div class="card-actions"><a class="button" target="_blank" rel="noreferrer" href="/homologacao/visualizar?ref='+encodeURIComponent(ref)+'">'+title+'</a><a class="button" href="'+url(ref,true)+'">Baixar PDF</a><button class="favorite" type="button" data-favorite="'+esc(r.id)+'" aria-pressed="'+fav+'">'+(fav?'♥ Favorito':'♡ Favoritar')+'</button></div>'+(kind==='resources'?'<p class="fillable-note">'+esc((r.useModes||[]).map(x=>({'impresso':'Impresso','apoio_visual_tela':'Apoio visual na tela','digital_interativo':'Digital interativo','preenchimento_digital':'Preenchimento digital','hibrido_impresso_ou_digital':'Híbrido'}[x]||x)).join(' · '))+'</p>':'')+'</div></article>'}).join('');content.querySelectorAll('[data-favorite]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.favorite;const ids=favoriteIds();const next=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];try{localStorage.setItem(favoritesKey,JSON.stringify(next))}catch{}renderResources(kind)}))}function renderBonuses(){const q=search.value.trim().toLocaleLowerCase('pt-BR');const list=data.bonuses.filter(b=>(b.name+' '+b.id+' '+b.files.map(f=>f.label).join(' ')).toLocaleLowerCase('pt-BR').includes(q));count.textContent=list.reduce((n,b)=>n+b.files.length,0)+' arquivos em '+list.length+' coleções';if(!list.length){content.innerHTML='<div class="empty">Nenhum bônus neste recorte.</div>';return}content.className='bonus-list';content.innerHTML=list.map(b=>'<article class="bonus"><img loading="lazy" src="/interface-art/bonus-'+b.id.toLowerCase()+'.webp" alt=""><div><p class="eyebrow">'+esc(b.id)+' · PLANO COMPLETO</p><h3>'+esc(b.name)+'</h3><p>'+b.files.length+' arquivos no pacote privado</p></div><div class="bonus-actions">'+b.files.map(f=>'<a class="button" target="_blank" rel="noreferrer" href="/homologacao/visualizar?ref='+encodeURIComponent(f.ref)+'">'+esc(f.label)+'</a>').join('')+'</div></article>').join('')+'<div class="notice">B06 — Central de Demonstrações Visuais permanece fora do pacote porque aguarda aprovação. Demonstrações em vídeo não constam no manifesto de arquivos aprovado.</div>'}function render(){content.className=tab==='bonuses'?'bonus-list':'grid';if(tab==='resources'||tab==='guides')renderResources(tab);else if(tab==='bonuses')renderBonuses();else{count.textContent='';content.innerHTML='<div class="notice">Não há demonstrações em vídeo aprovadas no manifesto de homologação atual. A Central de Demonstrações Visuais (B06) continua pendente de aprovação.</div>'}}document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.tab;document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));search.placeholder=tab==='bonuses'?'Buscar bônus ou arquivo':'Buscar por nome, código ou frente';render()}));search.addEventListener('input',render);render();</script></body></html>`;
}

function viewerPage(doc, ref) {
  const src = `/homologacao/arquivo?ref=${encodeURIComponent(ref)}`;
  const download = `${src}&download=1`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(doc.title)} | Homologação</title>${styles}</head><body><main class="viewer"><div class="viewer-head"><div><p class="eyebrow">BIBLIOTECA PROTEGIDA</p><h1>${escapeHtml(doc.title)}</h1><p class="viewer-note">Use a barra do visualizador de PDF para navegar, ampliar e imprimir.</p></div><div class="top-actions"><a class="button" href="/homologacao">Voltar à biblioteca</a><a class="primary" href="${download}">Baixar PDF</a></div></div><iframe class="pdf" title="${escapeHtml(doc.title)}" src="${src}"></iframe></main></body></html>`;
}

function parseRange(value, size) {
  if (!value) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if (!match) return { invalid: true };
  let start = match[1] ? Number(match[1]) : null;
  let end = match[2] ? Number(match[2]) : null;
  if (start === null) {
    const suffix = end;
    if (!suffix || suffix < 1) return { invalid: true };
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else if (end === null || end >= size) {
    end = size - 1;
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) return { invalid: true };
  return { start, end };
}

// Internal helper. Both entry points authenticate the caller before invoking it.
export async function handlePrivateFile(request, env, url) {
  const ref = url.searchParams.get("ref") ?? "";
  const doc = documentForRef(ref);
  if (!doc?.key) return response("Material não encontrado.", 404);
  const object = await env.PRIVATE_FILES.get(doc.key);
  if (!object) return response("Arquivo não encontrado no armazenamento privado.", 404);
  const actualRange = parseRange(request.headers.get("range"), object.size);
  if (actualRange?.invalid) return response("Intervalo não suportado.", 416, { "content-range": `bytes */${object.size}` });
  const selected = actualRange ? await env.PRIVATE_FILES.get(doc.key, { range: { offset: actualRange.start, length: actualRange.end - actualRange.start + 1 } }) : object;
  const headers = new Headers();
  selected.writeHttpMetadata(headers);
  headers.set("content-type", "application/pdf");
  headers.set("content-disposition", `${url.searchParams.get("download") === "1" ? "attachment" : "inline"}; filename="${doc.filename}"`);
  headers.set("cache-control", "private, no-store, max-age=0");
  headers.set("x-content-type-options", "nosniff");
  headers.set("accept-ranges", "bytes");
  headers.set("content-length", String(actualRange ? actualRange.end - actualRange.start + 1 : object.size));
  if (actualRange) headers.set("content-range", `bytes ${actualRange.start}-${actualRange.end}/${object.size}`);
  return new Response(request.method === "HEAD" ? null : selected.body, { status: actualRange ? 206 : 200, headers });
}

async function handleHomologation(request, env, url) {
  let phase = "verificação de configuração";
  try {
    if (!env || typeof env !== "object") {
      return response("O Worker não encaminhou as configurações para a homologação.", 503);
    }
    if (!env.HOMOLOGATION_PASSWORD || !env.HOMOLOGATION_SIGNING_KEY || !env.PRIVATE_FILES) {
      return response("A homologação ainda não foi configurada por completo.", 503);
    }

    phase = "verificação da sessão";
    const authenticated = await hasSession(request, env.HOMOLOGATION_SIGNING_KEY);
    if (authenticated && request.method === "GET" && url.pathname === "/homologacao") {
      return new Response(null, { status: 303, headers: { location: "/", "cache-control": "no-store" } });
    }
    if (url.pathname === "/homologacao/sair") {
      return new Response(null, { status: 303, headers: { location: "/homologacao", "set-cookie": `${SESSION_COOKIE}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict`, "cache-control": "no-store" } });
    }
    if (request.method === "POST" && url.pathname === "/homologacao") {
      phase = "validação do formulário";
      const origin = request.headers.get("origin");
      if (!origin || new URL(origin).host !== url.host) return response("Origem não autorizada.", 403);
      const length = Number(request.headers.get("content-length") ?? 0);
      if (length > 4096) return response("Requisição muito grande.", 413);
      const body = new URLSearchParams(await request.text());
      const password = body.get("password") ?? "";
      if (password.length > 256 || !(await passwordMatches(password, env.HOMOLOGATION_PASSWORD))) {
        return response(loginPage("A senha não confere. Tente novamente."), 401);
      }
      phase = "criação da sessão";
      const token = await issueSession(env.HOMOLOGATION_SIGNING_KEY);
      return new Response(null, { status: 303, headers: { location: "/", "set-cookie": `${SESSION_COOKIE}=${token}; Path=/; Max-Age=28800; Secure; HttpOnly; SameSite=Strict`, "cache-control": "no-store" } });
    }
    if (!authenticated) {
      phase = "exibição da tela de acesso";
      return response(loginPage(), 200);
    }
    if ((url.pathname === "/homologacao" || url.pathname === "/homologacao/") && request.method === "GET") {
      phase = "retorno à biblioteca principal";
      return new Response(null, { status: 303, headers: { location: "/", "cache-control": "no-store" } });
    }
    if (url.pathname === "/homologacao/arquivo") {
      phase = "leitura do arquivo protegido";
      return handlePrivateFile(request, env, url);
    }
    if (url.pathname === "/homologacao/visualizar") {
      phase = "montagem do visualizador";
      const ref = url.searchParams.get("ref") ?? "";
      const doc = documentForRef(ref);
      return doc ? response(viewerPage(doc, ref)) : response("Material não encontrado.", 404);
    }
    phase = "montagem da biblioteca";
    return response(libraryPage());
  } catch (error) {
    // Expose only the failing stage, never credentials, request content, or a stack trace.
    console.error("[homologacao] falha interna", phase, error);
    return response(`Não foi possível abrir a homologação. Etapa com falha: ${phase}.`, 500);
  }
}

export default {
  async isAuthenticated(request, env) {
    if (!env || typeof env.HOMOLOGATION_SIGNING_KEY !== "string" || !env.HOMOLOGATION_SIGNING_KEY) return false;
    try {
      return await hasSession(request, env.HOMOLOGATION_SIGNING_KEY);
    } catch {
      return false;
    }
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/homologacao" || url.pathname.startsWith("/homologacao/")) {
      return handleHomologation(request, env, url);
    }
    return response("Rota não encontrada.", 404);
  },
};

