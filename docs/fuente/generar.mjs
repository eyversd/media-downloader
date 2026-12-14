// Genera los HTML de docs/fuente/ y las imágenes de docs/imagenes/ (portada, pantallas, paleta, anuncios) y marca/logo.svg.
// Uso: node docs/fuente/generar.mjs   (necesita Playwright con Chrome instalado; ajusta PLAYWRIGHT_DIR si hace falta)
import { writeFile, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const AQUI = dirname(fileURLToPath(import.meta.url))
const RAIZ = join(AQUI, '..', '..')
const IMG = join(RAIZ, 'docs', 'imagenes')
const PW = (process.env.PLAYWRIGHT_DIR || join(RAIZ, '..', 'monad')).replace(/[\\/]?$/, '/')
const { chromium } = createRequire(PW + 'x.js')('playwright')

const SIMBOLO = `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg"><rect width="128" height="128" rx="28" fill="#14161f"/><path d="M14 64 C34 30 94 30 114 64 C94 98 34 98 14 64 Z" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><circle cx="64" cy="64" r="22" fill="#19b3a6"/><circle cx="64" cy="64" r="10" fill="#14161f"/><circle cx="71" cy="57" r="4" fill="#fff"/></svg>`

const CAPS = {
  wikipedia: { url: 'en.wikipedia.org/wiki/Indian_peafowl', x: 50 },
  youtube: { url: 'youtube.com/watch?v=aqz-KE-bpKQ', x: 0 },
  gifs: { url: 'commons.wikimedia.org/wiki/Category:Animated_GIF_files', x: 50 },
}

const T = {
  en: {
    lang: 'en', eyebrow: 'Chrome extension · side panel',
    h: ['Everything', 'you see,', 'downloaded.'], sub: 'Images, GIFs and videos from any web page, starting with what is open on screen.',
    chips: ['On screen', 'No account', 'No analytics'],
    casos: [
      ['01 · Wikipedia', 'Photo viewer', 'With the viewer open, its photo comes first under “Lo que estás viendo” (what you are viewing), already ticked.'],
      ['02 · YouTube', 'Open video', '“Bajar vídeo” gets it in the best quality, in parallel parts. The cover and thumbnails download directly.'],
      ['03 · Commons', 'Animated GIFs', 'The page’s GIF is marked as what you are viewing: 250×250, ready to download.'],
    ],
    pal: ['Night', 'Ink', 'Peacock', 'Iris', 'Gray', 'Line', 'Panel'],
  },
  es: {
    lang: 'es', eyebrow: 'Extensión de Chrome · panel lateral',
    h: ['Todo lo', 'que ves,', 'descargado.'], sub: 'Imágenes, GIF y vídeos de cualquier web, empezando por lo que tienes abierto en pantalla.',
    chips: ['En pantalla', 'Sin cuenta', 'Sin analítica'],
    casos: [
      ['01 · Wikipedia', 'Visor de fotos', 'Con el visor abierto, su foto sale arriba en «Lo que estás viendo» y ya viene marcada.'],
      ['02 · YouTube', 'Vídeo abierto', '«Bajar vídeo» lo baja en la mejor calidad, por trozos en paralelo. La portada y las miniaturas se bajan directas.'],
      ['03 · Commons', 'GIF animados', 'El GIF de la página queda marcado como lo que estás viendo: 250×250, listo para bajar.'],
    ],
    pal: ['Noche', 'Tinta', 'Pavo real', 'Iris', 'Gris', 'Filete', 'Panel'],
  },
  zh: {
    lang: 'zh', eyebrow: 'Chrome 扩展 · 侧边栏',
    h: ['看到的一切，', '直接下载。'], sub: '任意网页上的图片、GIF 和视频，先从屏幕上打开的内容开始。',
    chips: ['屏幕上', '无需账号', '无统计'],
    casos: [
      ['01 · Wikipedia', '图片查看器', '打开查看器后，它的照片会排在「Lo que estás viendo」（你正在看的）最前面，并已勾选。'],
      ['02 · YouTube', '已打开的视频', '「Bajar vídeo」以最高画质分段并行下载。封面和缩略图直接下载。'],
      ['03 · Commons', 'GIF 动图', '页面上的 GIF 会被标为你正在看的内容：250×250，可直接下载。'],
    ],
    pal: ['夜', '墨', '孔雀', '虹膜', '灰', '线', '面板'],
  },
}

const CSS = `
@font-face{font-family:Archivo;src:url(../../fonts/archivo-800.woff2) format("woff2");font-weight:800;font-stretch:62% 125%}
@font-face{font-family:"Chivo Mono";src:url(../../fonts/chivo-mono.woff2) format("woff2");font-weight:100 900}
:root{--ink:#2e2e30;--logo:#1d1d1f;--accent:#0b7a75;--muted:#8a8a8e;--panel:#f5f5f5;--line:#e6e6e6;--mono:"Chivo Mono","Microsoft YaHei",monospace;--display:Archivo,"Arial Narrow",sans-serif}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#fff;color:var(--ink);font:400 26px/1.5 var(--mono);-webkit-font-smoothing:antialiased;overflow:hidden}
.display{font-family:var(--display);font-weight:800;font-stretch:62%;font-variation-settings:"wdth" 62;line-height:.84;letter-spacing:-.035em;word-spacing:.14em;text-transform:uppercase;color:var(--logo)}
.zh .h{font-family:"Microsoft YaHei",sans-serif;font-stretch:normal;font-variation-settings:normal;letter-spacing:0;line-height:1.15;text-transform:none}
.brand{display:flex;align-items:center;gap:var(--g,24px)}
.brand svg{width:var(--s,120px);height:var(--s,120px);flex:none}
.brand b{font-size:var(--s,120px);line-height:.8;padding-top:.06em}
.eyebrow{color:var(--accent);font-weight:700;text-transform:uppercase;letter-spacing:.02em}
.eyebrow::before{content:"";display:inline-block;width:.34em;height:.34em;border-radius:50%;background:var(--accent);margin-right:.6em;vertical-align:.08em}
.chips{display:flex;gap:14px;flex-wrap:wrap}
.chips span{border:2px solid var(--ink);border-radius:3px;padding:.3em .8em;text-transform:uppercase;font-weight:500;line-height:1.3}
.win{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 28px 60px rgba(20,22,31,.14)}
.bar{height:36px;background:var(--panel);border-bottom:1px solid var(--line);display:flex;align-items:center;gap:7px;padding:0 14px}
.bar i{width:11px;height:11px;border-radius:50%;background:#d4d4d6}
.bar span{margin-left:12px;flex:1;background:#fff;border:1px solid var(--line);border-radius:6px;padding:0 12px;font-size:13px;line-height:22px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cuerpo{display:flex;overflow:hidden}
.cuerpo .pg{flex:1;min-width:0}
.cuerpo .pg img,.pn img{display:block;width:100%;height:100%}
.cuerpo .pg img{object-fit:cover}
.pn{flex:none;overflow:hidden;border-left:1px solid var(--line)}
.pn img{height:auto}
`

/** Ventana de navegador con la captura de la página y, si hay, el panel acoplado a la derecha (recortado por abajo). */
function ventana(cap, W, H, { ps = 0.8, panel = true } = {}) {
  const c = CAPS[cap], pw = Math.round(420 * ps)
  return `<div class="win" style="width:${W}px"><div class="bar"><i></i><i></i><i></i><span>${c.url}</span></div>
<div class="cuerpo" style="height:${H}px"><div class="pg"><img src="capturas/${cap}-pagina.png" style="object-position:${c.x}% 0"></div>${panel ? `<div class="pn" style="width:${pw}px"><img src="capturas/${cap}-panel.png"></div>` : ''}</div></div>`
}

const pagina = (clase, w, h, css, cuerpo) => `<!DOCTYPE html><html lang="${clase}"><head><meta charset="utf-8"><style>${CSS}${css}</style></head><body class="${clase}" style="width:${w}px;height:${h}px;position:relative">${cuerpo}</body></html>`
const marca = (s, g) => `<div class="brand" style="--s:${s}px;--g:${g}px">${SIMBOLO}<b class="display">Media Downloader</b></div>`

function portada(l) {
  const t = T[l], n = t.h.length
  return pagina(l, 2400, 1260, `
.der{position:absolute;left:1100px;top:0;right:0;bottom:0;background:var(--panel);border-left:1px solid var(--line)}
.izq{position:absolute;left:110px;top:0;bottom:0;width:900px;display:flex;flex-direction:column;justify-content:center;gap:44px}
.eyebrow{font-size:24px}.h{font-size:${l === 'zh' ? 150 : 176}px}.sub{font-size:30px;line-height:1.55;max-width:860px}.chips{font-size:24px}
.v{position:absolute;left:1198px;width:1104px}
`, `<div class="der"></div>
<div class="izq">${marca(112, 24)}<div class="eyebrow">${t.eyebrow}</div>
<h1 class="display h">${t.h.join('<br>')}</h1><p class="sub">${t.sub}</p><div class="chips">${t.chips.map((c) => `<span>${c}</span>`).join('')}</div></div>
<div class="v" style="top:86px">${ventana('wikipedia', 1104, 480)}</div>
<div class="v" style="top:${86 + 520 + 48}px">${ventana('youtube', 1104, 480)}</div>`)
}

function pantallas(l) {
  const t = T[l], W = 700, PS = 0.8
  const col = (cap, i) => {
    const [eb, ti, tx] = t.casos[i]
    return `<div class="col"><div class="win" style="width:${W}px"><div class="bar"><i></i><i></i><i></i><span>${CAPS[cap].url}</span></div><img class="pag" src="capturas/${cap}-pagina.png"></div>
<div class="fila"><div class="pan"><img src="capturas/${cap}-panel.png"></div><div class="cap"><div class="eyebrow">${eb}</div><div class="display h">${ti}</div><p>${tx}</p></div></div></div>`
  }
  return pagina(l, 2400, 1260, `
body{background:var(--panel)}
.fila{display:flex;gap:28px;margin-top:28px}
.col{width:${W}px}
.pag{display:block;width:100%;height:auto}
.pan{width:${420 * PS}px;height:640px;flex:none;border:1px solid var(--line);border-radius:6px;overflow:hidden;background:#fff;box-shadow:0 18px 40px rgba(20,22,31,.12)}
.pan img{display:block;width:100%}
.cap{flex:1;min-width:0}.cap .eyebrow{font-size:19px}.cap .h{font-size:${l === 'zh' ? 48 : 60}px;margin:16px 0 20px}.cap p{font-size:21px;line-height:1.5}
.zh .cap .h{line-height:1.2}
`, ['wikipedia', 'youtube', 'gifs'].map((c, i) => `<div style="position:absolute;left:${90 + i * (W + 60)}px;top:70px">${col(c, i)}</div>`).join(''))
}

function paleta(l) {
  const t = T[l]
  const cols = [['#14161f', '#fff'], ['#2e2e30', '#fff'], ['#0b7a75', '#fff'], ['#19b3a6', '#14161f'], ['#8a8a8e', '#14161f'], ['#e6e6e6', '#2e2e30'], ['#f5f5f5', '#2e2e30']]
  return pagina(l, 1520, 440, `
body{display:flex}.c{flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:0 0 28px 22px}
.c b{font-size:${l === 'zh' ? 40 : 46}px;line-height:1;margin-bottom:12px}.c span{font-size:22px;letter-spacing:.02em}
.zh .c b{font-family:"Microsoft YaHei",sans-serif;font-weight:700;letter-spacing:0;text-transform:none}.c b{color:inherit}
`, cols.map(([bg, fg], i) => `<div class="c" style="background:${bg};color:${fg}"><b class="display">${t.pal[i]}</b><span>${bg.toUpperCase()}</span></div>`).join(''))
}

/** Anuncios en español: logo, titular, subtítulo y ventanas con capturas reales. */
function anuncio(nombre, w, h, ventanas, { chipsArriba = true, pie = false, titulo = 128, topPad = 72, sep = 28 } = {}) {
  const t = T.es, P = 72, W = w - 2 * P
  const chips = `<div class="chips" style="font-size:20px">${t.chips.map((c) => `<span>${c}</span>`).join('')}</div>`
  return pagina('es', w, h, `
.ad{position:absolute;left:${P}px;right:${P}px;top:${topPad}px;display:flex;flex-direction:column}
.fila1{display:flex;justify-content:space-between;align-items:center}
.h{font-size:${titulo}px;margin-top:${h > 1500 ? 56 : 44}px}.sub{font-size:28px;line-height:1.5;margin-top:28px;max-width:900px}
.vs{display:flex;flex-direction:column;gap:${sep}px;margin-top:${h > 1500 ? 40 : 44}px}.pie{margin-top:28px;font-size:20px;color:var(--accent);font-weight:700;display:flex;justify-content:space-between;text-transform:uppercase}
`, `<div class="ad"><div class="fila1">${marca(64, 16)}${chipsArriba ? chips : ''}</div>
${chipsArriba ? '' : ''}<h1 class="display h">${t.h[0]} ${t.h[1]}<br>${t.h[2]}</h1><p class="sub">${t.sub}</p>
${h > 1500 ? `<div style="margin-top:36px">${chips}</div>` : ''}
<div class="vs">${ventanas.map(([c, H]) => ventana(c, W, H, { ps: 0.8 })).join('')}</div>
${pie ? `<div class="pie"><span>Extensión de Chrome · Alt+Shift+A</span><span>github.com/eyversd/media-downloader</span></div>` : ''}</div>`)
}

const SALIDAS = []
const nombre = (base, l) => (l === 'en' ? base : `${base}-${l}`)
for (const l of ['en', 'es', 'zh']) {
  SALIDAS.push([nombre('portada', l), 2400, 1260, portada(l), 'imagenes'])
  SALIDAS.push([nombre('pantallas', l), 2400, 1260, pantallas(l), 'imagenes'])
  SALIDAS.push([nombre('paleta', l), 1520, 440, paleta(l), 'imagenes'])
}
SALIDAS.push(['cuadrado-1080', 1080, 1080, anuncio('cuadrado', 1080, 1080, [['wikipedia', 400]], { pie: true, titulo: 124 }), 'imagenes/anuncios'])
SALIDAS.push(['vertical-1080x1350', 1080, 1350, anuncio('vertical', 1080, 1350, [['wikipedia', 315], ['youtube', 315]], { titulo: 124 }), 'imagenes/anuncios'])
SALIDAS.push(['historia-1080x1920', 1080, 1920, anuncio('historia', 1080, 1920, [['wikipedia', 420], ['youtube', 420]], { chipsArriba: false, titulo: 140, topPad: 200 }), 'imagenes/anuncios'])

// logo.svg: símbolo + MEDIA DOWNLOADER en Archivo 800 condensada (fuente incrustada para que se vea igual en cualquier visor).
const fuente = (await readFile(join(RAIZ, 'fonts', 'archivo-800.woff2'))).toString('base64')
await writeFile(join(RAIZ, 'marca', 'logo.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="LOGO_W" height="128" viewBox="0 0 LOGO_W 128" role="img" aria-label="Media Downloader">
  <style>@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${fuente}) format("woff2");font-weight:800;font-stretch:62% 125%}
  text{font-family:Archivo,"Arial Narrow",Impact,sans-serif;font-weight:800;font-stretch:62%;font-variation-settings:"wdth" 62;letter-spacing:-4px}</style>
  <rect width="128" height="128" rx="28" fill="#14161f"/>
  <path d="M14 64 C34 30 94 30 114 64 C94 98 34 98 14 64 Z" fill="none" stroke="#ffffff" stroke-width="9" stroke-linejoin="round"/>
  <circle cx="64" cy="64" r="22" fill="#19b3a6"/><circle cx="64" cy="64" r="10" fill="#14161f"/><circle cx="71" cy="57" r="4" fill="#ffffff"/>
  <text x="160" y="104" font-size="128" fill="#1d1d1d">MEDIA DOWNLOADER</text>
</svg>
`)

const nav = await chromium.launch({ channel: 'chrome' })
const ctx = await nav.newContext({ deviceScaleFactor: 1 })
for (const [n, w, h, html, dir] of SALIDAS) {
  const f = join(AQUI, `${n}.html`)
  await writeFile(f, html)
  const p = await ctx.newPage()
  await p.setViewportSize({ width: w, height: h })
  await p.goto(pathToFileURL(f).href)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(300)
  await p.screenshot({ path: join(RAIZ, 'docs', dir, `${n}.png`) })
  await p.close()
}
// Mide el texto del logo para ajustar su ancho.
const p = await ctx.newPage()
await p.goto(pathToFileURL(join(RAIZ, 'marca', 'logo.svg')).href)
const ancho = await p.evaluate(() => Math.ceil(document.querySelector('text').getBBox().x + document.querySelector('text').getBBox().width))
let svg = await readFile(join(RAIZ, 'marca', 'logo.svg'), 'utf8')
await writeFile(join(RAIZ, 'marca', 'logo.svg'), svg.replaceAll('LOGO_W', String(ancho + 8)))
await nav.close()
console.log('listo · logo ancho', ancho + 8)
