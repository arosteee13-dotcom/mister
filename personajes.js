/* personajes_vector.js - Golazo: motor de personajes VECTORIALES (busto, viewBox 100x100)
   Fase 1: cabeza, ojos, cejas y boca por animo, camiseta (lisa/rayas), peinados nativos
   (calvo, corto, despeinado, atras, afro) y las 8 barbas (bigote, candado, barba, abierta, larga,
   perilla y perillabigote). Los peinados sin dibujo propio se aproximan con el mas cercano hasta la fase 2.
   Misma configuracion que el motor pixel: PFPais.cfg(...) sigue sirviendo.
   PFV.svg(cfg, mood, size, bg)           -> SVG (string)
   PFVPais.svg(p, size, o)                -> igual que PFPais.svg, pero en vector (con cache) */
const PFV = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const h2r = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const r2h = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mul = (c, f) => r2h(h2r(c).map(v => v * f));
  const mix = (a, b, t) => { const A = h2r(a), B = h2r(b); return r2h(A.map((v, i) => v + (B[i] - v) * t)); };
  const lum = c => { const [r, g, b] = h2r(c); return 0.3 * r + 0.59 * g + 0.11 * b; };

  const KOL = '#141416', WHITE = '#f4f1ea';
  let uid = 0;

  /* o = y de la ceja por fuera, i = y por dentro, arch = curvatura, ry = apertura del ojo */
  const MOODS = {
    euforico: { o: 36, i: 33.5, arch: 3, ry: 4.7, mouth: 'euforico', blush: .30 },
    contento: { o: 38, i: 36.5, arch: 2.2, ry: 4.3, mouth: 'contento', blush: .22 },
    normal:   { o: 38, i: 38, arch: 1.6, ry: 4.3, mouth: 'normal', blush: 0 },
    serio:    { o: 36.5, i: 40.5, arch: .6, ry: 3.5, mouth: 'normal', blush: 0 },
    triste:   { o: 41, i: 36.5, arch: .6, ry: 3.9, mouth: 'triste', blush: 0 }
  };
  const MOOD_KEYS = ['euforico', 'contento', 'normal', 'serio', 'triste'];

  const DEF = {
    piel: '#e8b29c', pelo: 'corto', peloColor: '#654531', mechaColor: null,
    barba: 'ninguna', barbaColor: null, ojosColor: '#182c55', cejasColor: null,
    camiseta: '#c8312f', camiseta2: null
  };

  /* Peinados todavia sin dibujo propio -> el nativo mas parecido (fase 2 los sustituye) */
  const HAIR_NATIVE = { calvo: 1, afrovol: 1, rastas: 1, ondulado: 1, cinta: 1, cresta: 1, rizoscortos: 1, rabiot: 1, modric: 1, arriba: 1, lado: 1, volumen: 1, largo: 1, rizado: 1, twists: 1, caido: 1, degradado: 1, corto: 1, despeinado: 1, atras: 1, afro: 1, pulisic: 1 };
  const HAIR_MAP = {
    caido: 'corto', lado: 'corto', twists: 'afro', rizado: 'afro', largo: 'corto', volumen: 'atras',
    arriba: 'despeinado', modric: 'atras', rabiot: 'afro', pulisic: 'corto', rizoscortos: 'corto',
    cresta: 'despeinado', cortotenido: 'corto'
  };
  const BEARD_MAP = {};
  /* Barbas propias del vector (perillabigote es nueva: no existe en el motor pixel) */
  const BEARDS = ['ninguna', 'bigote', 'candado', 'barba', 'abierta', 'larga', 'perilla', 'perillabigote'];


  /* ---- Peinados TRAZADOS sobre la malla del pixel art ----
     Se escriben en coordenadas de celda (columna c, fila r) del motor pixel; el grupo CT las lleva al
     lienzo vectorial de 100x100 (3.65 unidades por celda). Asi el trazo encaja con la cuadricula del visor. */
  const CT = 'translate(4.1 -0.6) scale(3.65)';
  const HAIRV = {
    calvo: () => '',
    despeinado: k => {
      const S = 'M6.5 9.9 L6.5 6.8 C6.5 5.6 7.1 4.9 7.9 4.4 C8.7 3.9 9.5 3.5 10.6 3.5 L14.4 3.5 C15.5 3.5 16.3 3.9 17.1 4.4 ' +
        'C17.9 4.9 18.5 5.6 18.5 6.8 L18.5 9.9 L17.2 9.9 L17.2 8.1 L15.3 8.1 C15.1 8.1 14.9 8.4 14.8 8.8 C14.7 9.1 14.4 9.2 14 9.1 ' +
        'L11 9.1 C10.2 9.1 9.7 8.7 9.6 8.1 L8.2 8.1 L8.2 9.9 Z';
      return '<clipPath id="' + k.id + 'h"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'h)" fill="' + k.D + '">' +
          '<path d="M6 6.2 C7.5 6.4 8.5 6.3 9 6.7 C9.2 7.2 9.6 7.5 10.2 7.6 C9.6 8 9 8.3 8.2 8.2 L8.2 10 L6 10 Z"/>' +
          '<path d="M19 6.2 C17.6 6.4 16.4 6.4 15.9 6.8 L15.5 7.3 C16.2 7.6 16.8 7.7 17.2 8.1 L17.2 10 L19 10 Z"/>' +
          '<path d="M10 7.7 C10.6 7.1 10.8 6.5 11 6 L13 6 C13 6.6 13 7.2 13.4 7.7 L13.1 9.2 L10 9.2 Z"/>' +
          '<path d="M14 6 L15 6 L15 7.7 L14 7.7 Z"/>' +
          '<path d="M12 5 C12.7 4.8 13.3 4.8 14 5 L14 6 L12 6 Z"/>' +
        '</g>' +
        '<path d="M11.2 7.2 Q11.6 6.6 12.2 6.9" fill="none" stroke="' + k.L + '" stroke-width=".35" stroke-linecap="round"/>' +
        '<path d="M9.5 4.4 Q11.5 4.1 13 4.6 M8.6 5.2 Q10 5 11.4 5.5 M14 4.7 Q15.5 4.7 16.4 5.4" fill="none" stroke="' + k.D + '" stroke-width=".3" stroke-linecap="round" opacity=".7"/>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width=".62" stroke-linejoin="round"/>';
    }
  };

  /* ---- Peinados ADAPTADOS a la cabeza (coordenadas directas del lienzo 100x100) ----
     El pixel marca DONDE van las cosas (entradas, mechon, patillas); aqui se colocan siguiendo la curva de la cabeza. */
  const smooth = pts => {
    let d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(2) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(2) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(2) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(2) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d;
  };
  const topOuter = [[26.4, 26.4], [31.2, 19.1], [37.8, 14.2], [43.4, 12.2], [50, 10.6], [56.6, 12.2], [62.2, 14.2], [68.8, 19.1], [73.6, 26.4]];
  const mirror = R => R.concat(R.slice(0, -1).reverse().map(([x, y]) => [100 - x, y]));
  const cortoBase = (k, fade) => {
    let S, strokes, extra = '';
    const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
    if (fade) {
      const outer = [[25.8, 28.8]].concat(topOuter).concat([[74.2, 28.8]]);
      const H = [[66.8, 29.9], [62, 29.1], [56, 29.8], [50, 30.3], [44, 29.8], [38, 29.1], [33.2, 29.9]];
      S = smooth(outer) + ' L66.8 29.9 ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      strokes = '<path d="' + smooth(outer) + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linecap="round"/>' +
        '<path d="' + smooth(H) + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>';
      /* laterales: pelo que se desvanece hacia la piel */
      const gid = k.id + 'f';
      extra = '<linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="28" x2="0" y2="42"><stop offset="0" stop-color="' + k.B + '" stop-opacity=".95"/><stop offset=".5" stop-color="' + k.B + '" stop-opacity=".5"/><stop offset="1" stop-color="' + k.B + '" stop-opacity="0"/></linearGradient>' +
        '<path d="M25.9 28.2 C25.2 32 24.4 37 24.2 41.5 L30.6 41.5 C31 37.5 31.8 33 33.4 29.6 Z" fill="url(#' + gid + ')"/>' +
        '<path d="M74.1 28.2 C74.8 32 75.6 37 75.8 41.5 L69.4 41.5 C69 37.5 68.2 33 66.6 29.6 Z" fill="url(#' + gid + ')"/>' +
        [[27, 31], [29, 33], [26.6, 35], [28.6, 36.2], [27.6, 38.6], [30, 35.6], [31.4, 32.6]].map(([x, y]) =>
          '<circle cx="' + x + '" cy="' + y + '" r=".5" fill="' + k.D + '" opacity=".4"/><circle cx="' + (100 - x) + '" cy="' + y + '" r=".5" fill="' + k.D + '" opacity=".4"/>').join('');
    } else {
      const outer = [[23.9, 40.2], [24.2, 33.6]].concat(topOuter).concat([[75.8, 33.6], [76.1, 40.2]]);
      const R = [[70.2, 40.2], [69.7, 34], [67.8, 30.8], [64, 29.8], [58, 30.4], [50, 30.8]];
      const line = mirror(R);
      S = smooth(outer) + ' L70.2 40.2 ' + smooth(line).replace(/^M[^C]*/, '') + ' Z';
      strokes = '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
    }
    const shade = fade ? '' :
      '<path d="M18 22 L28 22 Q32.5 25 33 29 Q31.5 34 31 42 L18 42 Z" fill="' + k.D + '" opacity=".38"/>' +
      '<path d="M82 22 L72 22 Q67.5 25 67 29 Q68.5 34 69 42 L82 42 Z" fill="' + k.D + '" opacity=".38"/>';
    return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
      '<path d="' + S + '" fill="' + k.B + '"/>' + extra +
      '<g clip-path="url(#' + k.id + 'p)">' + shade +
        st('M38 17 Q40 20 39.5 24.5 M44 14.4 Q45.5 18.5 45 24 M50 13 Q50.5 18 50 25 M56 14.4 Q54.5 18.5 55 24 M62 17 Q60 20 60.5 24.5 M33 22 Q35.5 25 35 28 M67 22 Q64.5 25 65 28', k.S, .9, .6) +
        st('M41 13.6 Q47 11.4 53 12 M35.5 18.4 Q41 15 47 15 M53.5 15 Q59 15 64 18.4 M46 20 Q50 18.6 54 20', k.SL, 1.1, .6) +
      '</g>' + strokes;
  };
  const volBase = (k, big) => {
    /* big=true: con volumen (alto y ancho). big=false: despeinado (misma idea, mas bajo y recogido) */
    const top0 = [[24.4, 33], [23.6, 26], [25.6, 18.4], [30.4, 11.6], [37.6, 7], [45.4, 4.6], [50.4, 4], [56, 4.6], [63, 7], [69.6, 11.6], [74.4, 18.4], [76.4, 26], [75.6, 33]];
    const adj = ([x, y]) => big ? [x, y] : [50 + (x - 50) * .93, y < 31 ? 31 - (31 - y) * .72 : y];
    const top = top0.map(adj);
    const tips = [[72.8, 30.6], [70.6, 34.6], [68.2, 31.2], [65.6, 35.6], [63.6, 32.4], [61.2, 36.4], [58.2, 31.6], [56, 34.2], [53.4, 31.8], [51.2, 36.8], [48, 32.2], [45.6, 35.4], [43.2, 31.4], [40.2, 35.8], [38.4, 32.6], [35.4, 34.4], [33, 31.6], [30.6, 35.2], [27.8, 32.2]];
    const S = smooth(top) + ' ' + tips.map(([x, y]) => 'L' + x + ' ' + y).join(' ') + ' Z';
    const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
    const gid = k.id + 'f';
    const tr = big ? '' : ' transform="translate(50 31) scale(.93 .72) translate(-50 -31)"';
    const lines = 'M50 8 Q50 20 50 33 M44 8 Q42 20 43 32 M56 8 Q58 20 57 32 M37 10 Q34 22 36.4 33 M63 10 Q66 22 63.4 33 M30 16 Q29 24 30.4 32 M70 16 Q71 24 69.8 32';
    return '<linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="31" x2="0" y2="46"><stop offset="0" stop-color="' + k.B + '" stop-opacity=".92"/><stop offset=".5" stop-color="' + k.B + '" stop-opacity=".45"/><stop offset="1" stop-color="' + k.B + '" stop-opacity="0"/></linearGradient>' +
      '<path d="M25.4 31 C24.8 36 24.4 42 24.4 46.5 L30.4 46.5 C30.6 42 31.2 36 32.4 32 Z" fill="url(#' + gid + ')"/>' +
      '<path d="M74.6 31 C75.2 36 75.6 42 75.6 46.5 L69.6 46.5 C69.4 42 68.8 36 67.6 32 Z" fill="url(#' + gid + ')"/>' +
      '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
      '<path d="' + S + '" fill="' + k.B + '"/>' +
      '<g clip-path="url(#' + k.id + 'p)"><g' + tr + '>' +
        '<ellipse cx="47" cy="' + (big ? 9 : 14) + '" rx="15" ry="3" fill="' + k.L + '" opacity=".35"/>' +
        st(lines, k.S, 1.1, .65) +
        '<g transform="translate(1.9 0)">' + st(lines, k.SL, 1.3, .5) + '</g>' +
        st('M33 22 L38 25 M62 21 L67 25 M45 17 L49 21 M54 15 L58 19 M28 27 L33 29 M67 28 L72 27', k.S, 1.1, .6) +
      '</g><ellipse cx="50" cy="31" rx="26" ry="3.2" fill="' + k.D + '" opacity=".3"/></g>' +
      '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
  };
    /* pelo ondulado de longitud media, raya en medio, con ondas y puntas irregulares junto a la cara */
    const wavyBase = (k, band) => {
      const sc = (pts, b) => { let d = 'M' + pts[0].join(' '); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1; const bb = b * (i % 2 ? 1 : .55); d += ' Q' + ((a[0] + c[0]) / 2 + dy / L * bb).toFixed(1) + ' ' + ((a[1] + c[1]) / 2 - dx / L * bb).toFixed(1) + ' ' + c[0] + ' ' + c[1]; } return d; };
      const O = [[50, 4.6], [58.4, 5.4], [66.4, 8.8], [73.2, 15], [77.8, 23.4], [80, 33], [79.4, 42], [81.4, 49.4], [79, 54.6]];
      const H = [[74, 52], [72.8, 44], [71.6, 37.6], [69.4, 32], [65.4, 28.4], [60, 26.4], [55, 26], [50, 28]];
      const S = sc(O, 2.8) + ' Q76.6 58.4 74.6 53.4 L' + H[0].join(' ') + ' ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const dk = 'M51.6 27 C52 14 64 7 74 14 C78 18 79.4 24 79 32 q1.8 4 0 8 t1.2 8 M53 25.6 C57 14 68 11 75 21 C78 26 78 32 77 38 q1.8 4 0 8 M57 25.6 C64 18 72 20 76 29 C77.4 34 76.4 38 77 44 M62 27 C67 25 72 29 72.6 36 C73 42 72 46 73.4 50 M70 31 C71.6 38 71 44 72 48';
      const lt = 'M53.4 12 C60 8 68 10 73 15 M74.6 20 C77 26 77 34 77.6 42 M58 22 C64 17 70 19 73 25';
      const half = '<g><path d="' + S + '" fill="' + k.B + '"/><g clip-path="url(#' + k.id + 'p)">' + st(dk, k.S, 1.3, .75) + st(lt, k.SL, 1.6, .55) +
        '<path d="M70 40 L90 40 L90 62 L70 62 Z" fill="' + k.D + '" opacity=".14"/></g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/></g>';
      let o = '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' + half + '<g transform="translate(100 0) scale(-1 1)">' + half + '</g>' +
        '<path d="M50 4.8 L50 28" fill="none" stroke="' + k.D + '" stroke-width="1.6" opacity=".9"/>';
      if (band) o += '<path d="M25 35 Q50 13 75 35" fill="none" stroke="' + KOL + '" stroke-width="6.4" stroke-linecap="round"/><path d="M25 35 Q50 13 75 35" fill="none" stroke="#ece8da" stroke-width="3.6" stroke-linecap="round"/><path d="M27 33.6 Q50 15.6 73 33.6" fill="none" stroke="#fff" stroke-width=".9" opacity=".6"/>';
      return o;
    };
  const HAIRW = {


    /* flequillo caido: parte central recta sobre la frente y mechones en punta que caen hacia el lado derecho de la imagen (como el pixel) */
    caido: k => {
      const outer = [[24.3, 40.2], [24.2, 33.6], [25.6, 26.2], [30, 18.4], [36.8, 12.4], [44.4, 9.2], [52, 8.4], [59.4, 9.4], [66, 12.8], [71.4, 18.6], [75, 26], [76.4, 32.6], [75.6, 42.4]];
      const edge = [[62.8, 33.6], [58.5, 32.9], [54, 32.7], [46, 32.5], [38, 31.9], [32.6, 31.3], [30.8, 34.5], [30.2, 40.2]];
      const S = smooth(outer) + ' Q73.8 40.6 72.8 37.6 Q71.8 39.4 70.2 41 Q69 39 68 35.6 Q67.2 36.8 65.4 36.8 Q64.2 35 62.8 33.6 ' + smooth(edge).replace(/^M[^C]*/, '') + ' Z';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' +
          '<path d="M18 22 L28 22 Q32.5 25 33 29 Q31.5 34 31 42 L18 42 Z" fill="' + k.D + '" opacity=".4"/>' +
          '<path d="M82 24 L74 24 Q73 30 73.5 36 L82 36 Z" fill="' + k.D + '" opacity=".25"/>' +
          /* parte recta: mechas casi verticales que caen sobre la frente */
          st('M35 21 L36.2 31 M41 18.5 L42.2 32 M47 17 L47.8 32.2 M53 17.5 L53.6 32.4 M58.5 19 L59.4 33', k.S, .9, .55) +
          /* parte lateral: las mechas se inclinan y se separan en mechones */
          st('M61 24 Q65 29 65.4 36 M65.5 21 Q71 28 70.2 40.4 M70 19 Q76 28 75.2 41.6', k.S, 1, .65) +
          st('M31 24 Q36 18 46 15 M46 12.6 Q56 11.4 64 15.5 M60 22 Q64 26 64.2 33 M64.6 24 Q69.4 30 68.8 37', k.SL, 1.2, .55) +
          st('M33 16 Q40 12 48 10.6', k.SL, 1.1, .5) +
        '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
    },
    /* twists: 7 twists gruesos en abanico (vueltas de cuerda bien marcadas) sobre un gorro de pelo corto, laterales en degradado */
    twists: k => {
      const outer = [[25.8, 28.8]].concat(topOuter).concat([[74.2, 28.8]]);
      const H = [[66.8, 29.9], [62, 29.1], [56, 29.6], [50, 30], [44, 29.6], [38, 29.1], [33.2, 29.9]];
      const S = smooth(outer) + ' L66.8 29.9 ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      const yAt = x => { for (let i = 0; i < topOuter.length - 1; i++) { const a = topOuter[i], b = topOuter[i + 1]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return 20; };
      /* [x de la base, largo, inclinacion en grados]: el del centro vertical y el mas alto, los de fuera se abren */
      const T = [[34.2, 10.5, -40], [39.4, 12, -22], [44.6, 13, -8], [50, 14, 0], [55.4, 13, 8], [60.6, 12, 22], [65.8, 10.5, 40]];
      const tw = T.map(([x, L, ang], i) => {
        const r = ang * Math.PI / 180, x0 = x, y0 = yAt(x) + 3.5;
        let len = L; const ymin = 4.6;
        let x1 = x0 + len * Math.sin(r), y1 = y0 - len * Math.cos(r);
        if (y1 < ymin) { len = (y0 - ymin) / Math.cos(r); x1 = x0 + len * Math.sin(r); y1 = ymin; }
        const bend = (i % 2 ? 1 : -1) * 1.4, cx = (x0 + x1) / 2 + bend, cy = (y0 + y1) / 2;
        return { x0: x0, y0: y0, x1: x1, y1: y1, cx: cx, cy: cy, d: 'M' + x0 + ' ' + y0.toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1) };
      });
      const st = (d, c, w, op, extra) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"' + (extra || '') + '/>';
      let o = '';
      o += tw.map(t => st(t.d, KOL, 6.6, 1)).join('');
      o += tw.map(t => st(t.d, k.B, 4.4, 1)).join('');
      if (k.T) o += tw.map(t => st(t.d, k.T, 4.4, 1)).join('');
      /* vueltas de la cuerda: marcas inclinadas a lo largo de cada twist */
      tw.forEach(t => {
        const L = Math.hypot(t.x1 - t.x0, t.y1 - t.y0), n = Math.max(3, Math.floor(L / 2.3));
        for (let j = 1; j <= n; j++) {
          const f = (j - .35) / (n + .3), g = 1 - f;
          const px = g * g * t.x0 + 2 * g * f * t.cx + f * f * t.x1, py = g * g * t.y0 + 2 * g * f * t.cy + f * f * t.y1;
          const tx = 2 * g * (t.cx - t.x0) + 2 * f * (t.x1 - t.cx), ty = 2 * g * (t.cy - t.y0) + 2 * f * (t.y1 - t.cy), tl = Math.hypot(tx, ty) || 1;
          const ux = tx / tl, uy = ty / tl, nx = -uy, ny = ux;                /* tangente y normal */
          const ax = nx * 1.9 - ux * 0.9, ay = ny * 1.9 - uy * 0.9;            /* marca inclinada */
          o += st('M' + (px - ax).toFixed(1) + ' ' + (py - ay).toFixed(1) + ' L' + (px + ax).toFixed(1) + ' ' + (py + ay).toFixed(1), k.S, 1, .9);
          o += st('M' + (px - ax * .8 + ux * 1.1).toFixed(1) + ' ' + (py - ay * .8 + uy * 1.1).toFixed(1) + ' L' + (px + ax * .1 + ux * 1.1).toFixed(1) + ' ' + (py + ay * .1 + uy * 1.1).toFixed(1), k.SL, .6, .55);
        }
      });
      /* gorro de pelo corto con lineas de trenzado que nacen en cada twist */
      const gid = k.id + 'f';
      const rows = tw.map(t => { const xh = 50 + (t.x0 - 50) * .8; return 'M' + t.x0 + ' ' + (t.y0 + 1).toFixed(1) + ' Q' + ((t.x0 + xh) / 2).toFixed(1) + ' ' + ((t.y0 + 29.6) / 2).toFixed(1) + ' ' + xh.toFixed(1) + ' 29.8'; }).join(' ');
      o += '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' +
          st(rows, k.T || k.D, 1.5, k.T ? 1 : .85) +
          st(rows, k.SL, 1.2, .6, ' stroke-dasharray="1 1.4"') +
        '</g>' +
        '<path d="' + smooth(outer) + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linecap="round"/>' +
        '<path d="' + smooth(H) + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="28" x2="0" y2="42"><stop offset="0" stop-color="' + k.B + '" stop-opacity=".95"/><stop offset=".5" stop-color="' + k.B + '" stop-opacity=".45"/><stop offset="1" stop-color="' + k.B + '" stop-opacity="0"/></linearGradient>' +
        '<path d="M25.9 28.2 C25.2 32 24.4 37 24.2 41.5 L30.6 41.5 C31 37.5 31.8 33 33.4 29.6 Z" fill="url(#' + gid + ')"/>' +
        '<path d="M74.1 28.2 C74.8 32 75.6 37 75.8 41.5 L69.4 41.5 C69 37.5 68.2 33 66.6 29.6 Z" fill="url(#' + gid + ')"/>';
      return o;
    },
    /* rizado: gran masa de rizos (mas ancha que la cabeza) con rizos en espiral y flequillo de rizos con huecos; laterales cortos debajo */
    rizado: k => {
      const mass = [[50, 13, 10], [39, 15, 9], [61, 15, 9], [30, 21, 8.5], [70, 21, 8.5], [44, 21, 12], [56, 21, 12], [27, 27, 6], [73, 27, 6], [34, 27, 9], [66, 27, 9], [50, 22, 14]];
      const fringe = [[30, 31, 4.8], [37, 32.2, 3.4], [49.8, 31.2, 4.4], [61, 31.4, 3.8], [68, 30.4, 4.6]];
      const all = mass.concat(fringe);
      const curls = [[50, 9.5, 3.2], [41, 12, 3], [59, 12, 3], [33, 17, 3.4], [67, 17, 3.4], [46, 17, 3.6], [55, 18, 3.2], [26, 25, 3], [74, 25, 3], [38, 23, 3.6], [62, 23, 3.6], [50, 25, 3.8], [31, 30, 2.8], [69, 29.5, 2.8], [42, 29.4, 3], [58, 29.6, 3], [50, 30.4, 2.4]];
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const gid = k.id + 'f', cid = k.id + 'z';
      let o = '<linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="42"><stop offset="0" stop-color="' + k.B + '" stop-opacity=".95"/><stop offset=".5" stop-color="' + k.B + '" stop-opacity=".45"/><stop offset="1" stop-color="' + k.B + '" stop-opacity="0"/></linearGradient>' +
        '<path d="M26 29 C25 34 24.4 38 24.2 41.5 L30.2 41.5 C30.6 38 31 34 32.4 30 Z" fill="url(#' + gid + ')"/>' +
        '<path d="M74 29 C75 34 75.6 38 75.8 41.5 L69.8 41.5 C69.4 38 69 34 67.6 30 Z" fill="url(#' + gid + ')"/>';
      o += all.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 2.1) + '" fill="' + KOL + '"/>').join('');
      o += all.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + k.B + '"/>').join('');
      o += '<clipPath id="' + cid + '">' + all.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>').join('') + '</clipPath><g clip-path="url(#' + cid + ')">';
      o += '<ellipse cx="50" cy="35" rx="30" ry="5" fill="' + k.D + '" opacity=".3"/><ellipse cx="27" cy="29" rx="6" ry="7" fill="' + k.D + '" opacity=".3"/><ellipse cx="73" cy="29" rx="6" ry="7" fill="' + k.D + '" opacity=".3"/>';
      o += '<ellipse cx="46" cy="10" rx="14" ry="3.5" fill="' + k.L + '" opacity=".3"/>';
      if (k.T) all.forEach(([x, y, r]) => { if (Math.hypot(x - 50, y - 24) + r < 21) return; const a = Math.atan2(y - 24, x - 50), rr = r - .9, a1 = a - .5, a2 = a + .5; o += st('M' + (x + Math.cos(a1) * rr).toFixed(1) + ' ' + (y + Math.sin(a1) * rr).toFixed(1) + ' A' + rr.toFixed(1) + ' ' + rr.toFixed(1) + ' 0 0 1 ' + (x + Math.cos(a2) * rr).toFixed(1) + ' ' + (y + Math.sin(a2) * rr).toFixed(1), k.T, 1.6, .9); });
      curls.forEach(([x, y, r]) => {
        o += st('M' + (x + r) + ' ' + y + ' A' + r + ' ' + r + ' 0 1 0 ' + x + ' ' + (y - r), (k.T && (x < 36 || x > 64 || y < 13)) ? k.T : k.D, 1.3, .95);
        o += st('M' + (x + r * .5).toFixed(1) + ' ' + y + ' A' + (r * .5).toFixed(1) + ' ' + (r * .5).toFixed(1) + ' 0 1 0 ' + x + ' ' + (y - r * .5).toFixed(1), k.S, 1, .9);
        o += st('M' + (x - r * .8).toFixed(1) + ' ' + (y - r * .6).toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r * .1).toFixed(1) + ' ' + (y - r * 1.3).toFixed(1), k.SL, 1, .75);
      });
      o += '</g>';
      return o;
    },
    /* largo (estilo Cucurella): melena larga y rizada; masa de rizos arriba y dos cortinas de rizos que caen hasta los hombros */
    largo: k => {
      const top = [[50, 13, 10], [39, 15, 9], [61, 15, 9], [30, 21, 8.5], [70, 21, 8.5], [44, 20, 11], [56, 20, 11], [27, 28, 7], [73, 28, 7], [34, 26, 8], [66, 26, 8], [50, 19, 11]];
      const edge = [[41.5, 30, 4.4], [58.5, 30, 4.4]];
      const L = [[23.5, 30, 7.4], [21.7, 38, 7.6], [23, 47, 7.6], [21.2, 56, 7.4], [23, 65, 7.4], [21.2, 74, 7.3], [23.4, 82, 6.8]];
      const R = L.map(([x, y, r]) => [100 - x, y, r]);
      const all = top.concat(edge, L, R);
      const curls = [[50, 9.5, 3.2], [41, 12, 3], [59, 12, 3], [33, 17, 3.4], [67, 17, 3.4], [46, 17, 3.4], [55, 18, 3.2], [27, 26, 3], [73, 26, 3], [38, 23, 3.4], [62, 23, 3.4], [50, 24, 3.4], [42, 29.5, 2.4], [58, 29.5, 2.4],
        [22, 34, 3.2], [21, 42, 3.4], [23, 50, 3.2], [20.5, 58, 3.4], [23, 66, 3.2], [20.5, 74, 3.2], [23, 82, 2.8], [26.5, 40, 2.4], [26, 62, 2.4]];
      curls.slice(14).forEach(([x, y, r]) => curls.push([100 - x, y, r]));
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const cid = k.id + 'z';
      let o = all.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 2.1) + '" fill="' + KOL + '"/>').join('');
      o += all.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + k.B + '"/>').join('');
      o += '<clipPath id="' + cid + '">' + all.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>').join('') + '</clipPath><g clip-path="url(#' + cid + ')">';
      o += '<ellipse cx="50" cy="31" rx="22" ry="3.5" fill="' + k.D + '" opacity=".25"/><ellipse cx="22" cy="78" rx="9" ry="7" fill="' + k.D + '" opacity=".28"/><ellipse cx="78" cy="78" rx="9" ry="7" fill="' + k.D + '" opacity=".28"/>';
      o += '<ellipse cx="46" cy="10" rx="14" ry="3.5" fill="' + k.L + '" opacity=".3"/>';
      curls.forEach(([x, y, r]) => {
        o += st('M' + (x + r) + ' ' + y + ' A' + r + ' ' + r + ' 0 1 0 ' + x + ' ' + (y - r), k.S, 1.3, .95);
        o += st('M' + (x + r * .5).toFixed(1) + ' ' + y + ' A' + (r * .5).toFixed(1) + ' ' + (r * .5).toFixed(1) + ' 0 1 0 ' + x + ' ' + (y - r * .5).toFixed(1), k.S, 1, .9);
        o += st('M' + (x - r * .8).toFixed(1) + ' ' + (y - r * .6).toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r * .1).toFixed(1) + ' ' + (y - r * 1.3).toFixed(1), k.SL, 1, .75);
      });
      o += '</g>';
      return o;
    },
    /* hacia atras: volumen peinado hacia atras, entrada alta, mechas que convergen en la coronilla y laterales en degradado con borde marcado */
    atras: k => {
      const outer = [[26.6, 28], [26, 24.6], [27.8, 18.6], [32, 12.8], [38.4, 8.4], [45, 6], [50, 5.2], [55, 6], [61.6, 8.4], [68, 12.8], [72.2, 18.6], [74, 24.6], [73.4, 28]];
      const H = [[67.2, 28.2], [63, 26.8], [57, 26.2], [50, 26], [43, 26.2], [37, 26.8], [32.8, 28.2]];
      const S = smooth(outer) + ' L67.2 28.2 ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const gid = k.id + 'f';
      const lines = 'M43 26.2 Q40.6 17 46 8 M50 26 Q50.2 15 51 7 M57 26.2 Q59.4 17 56 8 M37 27 Q33.6 18 40 10 M63 27 Q66.4 18 60 10 M33.4 28 Q29 20 32.6 14 M66.6 28 Q71 20 67.4 14';
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' +
          '<ellipse cx="46" cy="9.6" rx="13" ry="2.8" fill="' + k.L + '" opacity=".38"/>' +
          st(lines, k.S, 1, .6) +
          '<g transform="translate(1.8 0)">' + st(lines, k.SL, 1.4, .5) + '</g>' +
          '<ellipse cx="36" cy="27.4" rx="6" ry="2" fill="' + k.D + '" opacity=".35"/><ellipse cx="64" cy="27.4" rx="6" ry="2" fill="' + k.D + '" opacity=".35"/>' +
        '</g>' +
        '<path d="' + smooth(outer) + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linecap="round"/>' +
        '<path d="' + smooth(H) + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
        /* laterales: degradado rapado con borde marcado desde la sien hasta la oreja */
        '<linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="27.5" x2="0" y2="42"><stop offset="0" stop-color="' + k.B + '" stop-opacity=".9"/><stop offset=".5" stop-color="' + k.B + '" stop-opacity=".42"/><stop offset="1" stop-color="' + k.B + '" stop-opacity="0"/></linearGradient>' +
        '<path d="M26.4 27.6 C25.6 32 24.6 37 24.4 41.5 L30.4 41.5 C30.6 37.5 31.4 32.5 33 28.6 Z" fill="url(#' + gid + ')"/>' +
        '<path d="M73.6 27.6 C74.4 32 75.4 37 75.6 41.5 L69.6 41.5 C69.4 37.5 68.6 32.5 67 28.6 Z" fill="url(#' + gid + ')"/>' +
        st('M32.8 28.6 Q31.4 33 30.6 38.4 M67.2 28.6 Q68.6 33 69.4 38.4', k.S, 1.1, .55) +
        [[27.4, 31], [29, 33.4], [26.8, 35.4], [28.6, 37], [30, 35]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r=".5" fill="' + k.D + '" opacity=".4"/><circle cx="' + (100 - x) + '" cy="' + y + '" r=".5" fill="' + k.D + '" opacity=".4"/>').join('');
    },
    /* con volumen / despeinado: masa con volumen echada hacia delante, flequillo grueso en puntas sobre la frente y laterales cortos */
    volumen: k => volBase(k, true),
    /* de lado con raya (raya en medio): pelo abierto como un libro, con mucho volumen que sobresale de la cabeza por los lados y ondas */
    lado: k => {
      // contorno exterior (mitad derecha), sobresale de la cabeza y ondula
      const R = [[50, 3.6], [60, 4.6], [69, 8.6], [76.6, 15.4], [81.4, 24], [83, 32], [82.4, 38], [79.6, 42.4]];
      const outer = R.slice().reverse().map(q => [100 - q[0], q[1]]).concat(R.slice(1));
      // linea de nacimiento del pelo en la frente (mitad derecha): arco abierto desde la raya
      const H = [[72.6, 42.4], [71.4, 38], [69.2, 32.4], [64.4, 27.4], [58, 25], [50, 27.6]];
      const hl = H.map(q => [100 - q[0], q[1]]);
      const S = smooth(outer) + ' L' + H[0][0] + ' ' + H[0][1] + ' ' + smooth(H.concat(hl.slice().reverse())).replace(/^M[^C]*/, '') + ' L' + hl[0][0] + ' ' + hl[0][1] + ' Z';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const strands = 'M51.4 26 C50 14 58 5.4 70 9.6 C77 12 81 18 82 26 M52.4 27 C55 15 68 9 77 17 C82 22 83 28 82.4 35 M56.4 26.4 C64 18 76 21 79 30 C80.4 34 79 38 80 41 M61 28 C68 25 74 29 75 35 C75.4 38 74 40 75.4 42 M53.4 21 C56 12 64 8 70 9';
      const half = st(strands, k.S, 1.5, .75) + '<g transform="translate(1.4 .9)">' + st(strands, k.SL, 1.4, .5) + '</g>';
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' +
          '<ellipse cx="33" cy="10" rx="15" ry="3.6" fill="' + k.L + '" opacity=".4" transform="rotate(-20 33 10)"/>' +
          '<ellipse cx="67" cy="10" rx="15" ry="3.6" fill="' + k.L + '" opacity=".4" transform="rotate(20 67 10)"/>' +
          half + '<g transform="translate(100 0) scale(-1 1)">' + half + '</g>' +
          '<path d="M10 36 L27 36 Q26 40 27 46 L10 46 Z" fill="' + k.D + '" opacity=".3"/>' +
          '<path d="M90 36 L73 36 Q74 40 73 46 L90 46 Z" fill="' + k.D + '" opacity=".3"/>' +
          st('M50 3.8 L50 27.6', k.S, 1.7, .9) +
        '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
    },
    /* afro corto (Bellingham): rizos cortos y apretados arriba, laterales en degradado, linea de frente marcada */
    afro: k => {
      const bump = (pts, a) => pts.map((q, i) => [q[0] + (i % 2 ? a : 0) * Math.sign(q[0] - 50), q[1] - (i % 2 ? a : 0) * (q[1] < 30 ? 1 : 0)]);
      const R = bump([[50, 6.6], [57, 7.2], [63.4, 8.8], [69, 12.2], [73.4, 17], [76.2, 23.4], [77.2, 30.4], [76, 37.6]], 1.1);
      const outer = R.slice().reverse().map(q => [100 - q[0], q[1]]).concat(R.slice(1));
      const H = [[71.2, 39], [70.8, 34.4], [68.6, 30.2], [64.2, 27.4], [57, 26.2], [50, 26.2]];
      const hl = H.map(q => [100 - q[0], q[1]]);
      const S = smooth(outer) + ' L' + H[0][0] + ' ' + H[0][1] + ' ' + smooth(H.concat(hl.slice().reverse())).replace(/^M[^C]*/, '') + ' L' + hl[0][0] + ' ' + hl[0][1] + ' Z';
      let curls = '', hi = '', cT = '';
      let n = 0;
      for (let y = 9; y < 36; y += 3.3) {
        for (let x = 25 + ((n++ % 2) ? 1.7 : 0); x < 76; x += 3.4) {
          const r = 1.35;
          const dye = k.T && ((Math.sin(x * 12.9 + y * 78.2) * 43758.5453) % 1 + 1) % 1 < .3;   /* mechas: varios rizos teñidos, no todos */
          if (dye) cT += 'M' + (x - r).toFixed(1) + ' ' + (y + .6).toFixed(1) + ' a' + r + ' ' + r + ' 0 1 1 ' + (2 * r) + ' 0 ';
          else curls += 'M' + (x - r).toFixed(1) + ' ' + (y + .6).toFixed(1) + ' a' + r + ' ' + r + ' 0 1 1 ' + (2 * r) + ' 0 ';
          if (!dye) hi += 'M' + (x - r + .5).toFixed(1) + ' ' + (y - .4).toFixed(1) + ' a' + (r - .5) + ' ' + (r - .5) + ' 0 0 1 ' + (2 * r - 1) + ' 0 ';
        }
      }
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<linearGradient id="' + k.id + 'f" gradientUnits="userSpaceOnUse" x1="0" y1="26" x2="0" y2="42"><stop offset="0" stop-color="' + k.D + '" stop-opacity="0"/><stop offset="1" stop-color="' + k.D + '" stop-opacity=".8"/></linearGradient>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' +
          '<path d="' + curls + '" fill="none" stroke="' + k.D + '" stroke-width="1.1" stroke-linecap="round" opacity=".85"/>' +
          '<path d="' + hi + '" fill="none" stroke="' + k.L + '" stroke-width=".9" stroke-linecap="round" opacity=".6"/>' +
          (cT ? '<path d="' + cT + '" fill="none" stroke="' + k.T + '" stroke-width="1.5" stroke-linecap="round"/>' : '') +
          '<rect x="10" y="26" width="26" height="16" fill="url(#' + k.id + 'f)"/>' +
          '<rect x="64" y="26" width="26" height="16" fill="url(#' + k.id + 'f)"/>' +
        '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
    },
    /* hacia arriba (Courtois): pelo peinado hacia arriba formando una gota/llama, con 3 mechones suaves y puntas redondeadas */
    arriba: k => {
      const top = 'M27.2 41 L26 31 Q25.4 24.6 28 19.6 Q27.2 14.6 29.8 11.6 Q32 9.6 35.2 12.2 Q36.8 6 43.6 4.4 Q49.6 3.2 53.6 1.4 Q57.6 4.6 59.6 8.2 Q63.6 4.8 67.8 5.2 Q72 8 73 14 Q76.2 17 74.6 22.4 Q74 26.4 74 31 L72.8 41';
      const H = [[70.4, 41], [70, 34.2], [67.4, 29.6], [62, 27.6], [56, 28.6], [50, 27], [44, 28.8], [38, 27.6], [32.6, 30], [30, 34.4], [29.6, 41]];
      const S = top + ' L' + H[0].join(' ') + ' ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const lines = 'M52.8 3.4 Q47 10 44 27 M53.6 4 Q54 14 52 27 M50 5.4 Q41 12 38 26 M44 5.6 Q35 11 33 26 M31 12.6 Q29 18 31 26 M59.8 9 Q60 18 57 27 M66.6 6.6 Q64 14 62 27 M71 10 Q70 18 66 27';
      const hl = 'M53 3.6 Q49 8 46.6 16 M60.6 8.6 Q61 14 60 19 M36.6 11 Q34.6 15 34.6 20';
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' +
          st(lines, k.S, 1.2, .8) + st(hl, k.SL, 1.3, .6) +
          '<path d="M18 28 L29.4 28 Q29 34 29.6 44 L18 44 Z" fill="' + k.D + '" opacity=".35"/>' +
          '<path d="M82 28 L70.6 28 Q71 34 70.4 44 L82 44 Z" fill="' + k.D + '" opacity=".35"/>' +
        '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
    },
    /* melena lisa (Modric): raya en medio, dos cortinas lisas que caen por los lados pasando la oreja y terminan en puntas abiertas hacia fuera */
    modric: k => {
      const O = [[50, 5.2], [59, 6], [67.6, 9.6], [74.4, 16.4], [78.6, 25.4], [80.2, 35], [79.8, 45], [81.6, 53.6], [85.2, 60.4]];
      const H = [[74.4, 60], [73.2, 50], [72, 41], [69.8, 33.4], [65.6, 28.4], [60, 26], [55, 25.6], [50, 27.6]];
      const S = smooth(O) + ' L82 64 L79.4 58.6 L77.4 65.4 L' + H[0].join(' ') + ' ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const dk = 'M51.6 27 C52 14 64 8 74 16 C78 20 79 28 79 38 M53 25.6 C56 14 68 11 75 22 C78 28 78 38 78.4 50 M57 25.6 C64 18 72 20 76 30 C77.4 36 77 46 79.4 56 M62 27 C68 25 73 30 73.6 40 C74 48 74 54 76.4 60 M70 31 C72 38 72.4 48 73 56';
      const lt = 'M53.4 12 C60 8 68 10 73 15 M74 20 C77 28 77 40 78 52 M58 22 C64 17 70 19 73 26';
      const half = '<g><path d="' + S + '" fill="' + k.B + '"/><g clip-path="url(#' + k.id + 'p)">' +
        st(dk, k.S, 1.2, .75) + st(lt, k.SL, 1.8, .55) +
        '<path d="M70 44 L90 44 L90 70 L70 70 Z" fill="' + k.D + '" opacity=".14"/>' +
        '</g><path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/></g>';
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        half + '<g transform="translate(100 0) scale(-1 1)">' + half + '</g>' +
        '<path d="M65.4 28.4 C70.4 31.4 73.2 39 72.6 47 C72.2 52.4 70 57 68.6 61.4 C66.8 55 67.2 47 66.4 40.4 C65.6 36 63.8 31.4 60 27 Z" fill="' + k.B + '"/>' +
        '<path d="M65.4 28.4 C70.4 31.4 73.2 39 72.6 47 C72.2 52.4 70 57 68.6 61.4 C66.8 55 67.2 47 66.4 40.4 C65.6 36 63.8 31.4 60 27" fill="none" stroke="' + KOL + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="M66.4 32 C68.8 37 69.4 44 69 52 M68.6 31 C70.8 36 71.2 44 71 50" fill="none" stroke="' + k.D + '" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M66.8 34 C68 39 68 43 67.6 48" fill="none" stroke="' + k.L + '" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>';
    },
    /* ondulado rizado (Rabiot): media melena suelta con ondas y rizos, raya algo descentrada, rizos que caen sobre la frente y puntas rizadas junto a la cara */
    rabiot: k => {
      const sc = (pts, b) => { let d = 'M' + pts[0].join(' '); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1; const bb = b * (i % 2 ? 1 : .7); d += ' Q' + ((a[0] + c[0]) / 2 + dy / L * bb).toFixed(1) + ' ' + ((a[1] + c[1]) / 2 - dx / L * bb).toFixed(1) + ' ' + c[0] + ' ' + c[1]; } return d; };
      const O = [[22, 58], [19.8, 50.6], [21, 42], [19.6, 32.4], [22.4, 22.4], [27.4, 14.4], [34, 8.6], [42, 5.2], [50, 4.4], [58, 5.2], [66, 8.2], [73, 13.8], [77.8, 21.6], [80, 31], [80.6, 40.4], [79, 48.6], [80.6, 55.4], [77.6, 60.6]];
      const H = [[74.4, 58], [73, 50], [72, 42], [70, 34], [66.4, 30.4], [62, 28.4], [57.4, 29.6], [53, 27.4], [48.4, 29.2], [44.4, 27.2], [40, 29.4], [35.6, 29.8], [31.4, 35], [28.2, 42], [26.4, 50], [25.4, 58]];
      const S = sc(O, 3.4) + ' L' + H[0].join(' ') + ' ' + smooth(H).replace(/^M[^C]*/, '') + ' L22 58 Z';
      let sp = '', hi = '';
      for (let j = 0; j < 14; j++) {
        for (let i = 0; i < 16; i++) {
          const x = 19 + i * 4.2 + ((j % 2) ? 2.1 : 0) + Math.sin(i * 3.1 + j * 1.7) * 1.1;
          const y = 7 + j * 4 + Math.cos(i * 2.3 + j * 2.9) * 1;
          const r = 1.5 + ((i + j) % 3) * .22;
          sp += 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + ' a' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 1 1 ' + (r * 2).toFixed(2) + ' 0 a' + (r * .55).toFixed(2) + ' ' + (r * .55).toFixed(2) + ' 0 0 1 ' + (-r * 1.1).toFixed(2) + ' 0 ';
          if ((i + j) % 3 === 0) hi += 'M' + (x - r + .6).toFixed(1) + ' ' + (y - .5).toFixed(1) + ' a' + (r - .6).toFixed(2) + ' ' + (r - .6).toFixed(2) + ' 0 0 1 ' + (2 * r - 1.2).toFixed(2) + ' 0 ';
        }
      }
      const waves = 'M22 44 q-2 4 1 7 t1 8 M27 36 q-2 4 1 8 t2 9 M78 44 q2 4 -1 7 t-1 8 M73 36 q2 4 -1 8 t-2 9';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' +
          st(sp, k.S, 1.15, .75) + st(hi, k.SL, 1, .55) + st(waves, k.S, 1.3, .8) +
        '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
    },
    /* rizado con volumen (Yamal): rizos sueltos y voluminosos, algo mas largos; las puntas teñidas son opcionales (cfg.puntas) */
    rizoscortos: k => {
      const GOLD = k.T || null;
      const sc = (pts, b) => { let d = 'M' + pts[0].join(' '); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1; const bb = b * (i % 2 ? 1 : .6); d += ' Q' + ((a[0] + c[0]) / 2 + dy / L * bb).toFixed(1) + ' ' + ((a[1] + c[1]) / 2 - dx / L * bb).toFixed(1) + ' ' + c[0] + ' ' + c[1]; } return d; };
      const O = [[26.4, 44], [23.4, 36], [22, 27], [23.4, 18], [27.4, 10.4], [34, 5], [42, 2.4], [50, 1.8], [58, 2.4], [66, 5], [72.6, 10.4], [76.6, 18], [78, 27], [76.6, 36], [73.6, 44]];
      const H = [[71.6, 44], [70.8, 36], [68.4, 30.4], [64, 28], [58, 28.8], [52, 27.4], [46, 28.8], [40, 28], [35, 30], [31.6, 34.6], [29.6, 40], [28.4, 44]];
      const S = sc(O, 3.2) + ' L' + H[0].join(' ') + ' ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      let sp = '', gd = '';
      for (let j = 0; j < 10; j++) {
        for (let i = 0; i < 14; i++) {
          const x = 21 + i * 4.3 + ((j % 2) ? 2.1 : 0) + Math.sin(i * 3.1 + j * 1.7) * 1.2;
          const y = 4 + j * 3.9 + Math.cos(i * 2.3 + j * 2.9) * 1;
          const r = 1.55 + ((i + j) % 3) * .25;
          const d = 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + ' a' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 1 1 ' + (2 * r).toFixed(2) + ' 0 a' + (r * .55).toFixed(2) + ' ' + (r * .55).toFixed(2) + ' 0 0 1 ' + (-r * 1.1).toFixed(2) + ' 0 ';
          if (GOLD && (i + j * 2) % 7 === 0 && (x < 32 || x > 68 || y < 14)) gd += d; else sp += d;
        }
      }
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      // puntas doradas que sobresalen por el contorno
      let fl = '';
      O.forEach((q, i) => {
        if (i === 0 || i === O.length - 1) return;
        const dx = q[0] - 50, dy = q[1] - 24, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        const x2 = q[0] + ux * 3.4, y2 = q[1] + uy * 3.4;
        fl += 'M' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ' Q' + (q[0] + ux * 1.8 - uy * 1.6).toFixed(1) + ' ' + (q[1] + uy * 1.8 + ux * 1.6).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' ';
      });
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' +
          st(sp, k.S, 1.15, .75) + (GOLD ? st(gd, GOLD, 1.2, .85) : '') +
          '<path d="M18 30 L29.6 30 Q29 38 29.6 46 L18 46 Z" fill="' + k.D + '" opacity=".28"/>' +
          '<path d="M82 30 L70.4 30 Q71 38 70.4 46 L82 46 Z" fill="' + k.D + '" opacity=".28"/>' +
        '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        (GOLD ? st(fl, GOLD, 1.6, .95) : '');
    },
    /* cresta (mohicana): franja central de pelo en puas, laterales rapados con la sombra de la barba de pelo */
    cresta: k => {
      const P = [[36.4, 28], [35.2, 19.6], [33.2, 11], [38.6, 14.2], [37.6, 4.8], [43.6, 11.2], [44.8, 1.8], [49.4, 10.2], [52, .8], [55.2, 10.2], [58.4, 2.6], [60.2, 12], [65.2, 5.4], [64.8, 15.8], [68.4, 11], [64.8, 21.4], [63.6, 28]];
      const F = [[63.6, 28], [57, 29.2], [50, 29.8], [43, 29.2], [36.4, 28]];
      const S = 'M' + P.map(q => q.join(' ')).join(' L') + ' ' + smooth(F).replace(/^M[^C]*/, '') + ' Z';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const side = 'M26.6 40 L26.2 30 Q27 23 32 18.2 Q34.6 16 36.8 15.2 L35.6 20 L36.4 28 Q32 31 30.6 35 L29.8 40 Z';
      const lines = 'M33.6 12 Q35 20 36 27 M37.8 5.6 Q39.6 16 40.6 27 M44.8 2.6 Q46 14 46.4 28 M52 1.6 Q51.4 14 51.4 28 M58.4 3.4 Q56.6 14 56.4 28 M65 6.2 Q61.6 16 60.6 27 M68 12 Q64.4 19 62.8 27';
      const hl = 'M38 6.4 Q39.2 12 39.4 18 M45 3 Q45.6 9 45.4 16 M52.2 2 Q52 9 52.2 17 M58.6 4 Q58 10 57.4 17';
      return '<path d="' + side + '" fill="' + k.B + '" opacity=".5"/>' +
        '<g transform="translate(100 0) scale(-1 1)"><path d="' + side + '" fill="' + k.B + '" opacity=".5"/></g>' +
        '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' + st(lines, k.S, 1.2, .8) + st(hl, k.SL, 1.3, .6) + '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
    },
    /* despeinado (textured crop): laterales en degradado alto, parte superior con ondas desordenadas y flequillo irregular que cae hacia delante */
    despeinado: k => {
      const O = [[30, 32], [27.8, 24.4], [28.6, 17], [33, 11.4], [40, 7.8], [48, 6.4], [56, 7], [63.4, 9.6], [69.4, 14], [72.8, 20.4], [72.4, 28], [70.4, 32]];
      const H = [[70.4, 32], [69, 30.6], [66.6, 34.2], [63.4, 29.8], [60.6, 35.6], [57.4, 30.4], [54, 34.8], [51.2, 30.2], [47.6, 36.4], [44.4, 30.6], [41, 35], [38, 30.4], [34.6, 33.6], [31.8, 31.8], [30, 32]];
      const S = smooth(O) + ' L' + H[0].join(' ') + ' ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      let w1 = '', w2 = '';
      [33, 38.4, 44, 49.6, 55, 60.6, 66].forEach((x, i) => {
        const y = 9 + (i % 3) * 2.2;
        w1 += 'M' + x + ' ' + y + ' q' + (i % 2 ? -2.6 : 2.6) + ' 3.6 0 7.4 t0 7.4 t0 6.6 ';
        w2 += 'M' + (x + 1.3) + ' ' + (y + .6) + ' q' + (i % 2 ? -2.6 : 2.6) + ' 3.6 0 7 ';
      });
      const side = 'M26.6 42 L26 30 Q27 22 31 17.4 L31.4 32 Q30.2 36 29.8 42 Z';
      return '<linearGradient id="' + k.id + 'f" gradientUnits="userSpaceOnUse" x1="0" y1="22" x2="0" y2="44"><stop offset="0" stop-color="' + k.B + '" stop-opacity=".85"/><stop offset="1" stop-color="' + k.B + '" stop-opacity="0"/></linearGradient>' +
        '<path d="' + side + '" fill="url(#' + k.id + 'f)"/>' +
        '<g transform="translate(100 0) scale(-1 1)"><path d="' + side + '" fill="url(#' + k.id + 'f)"/></g>' +
        '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' + st(w1, k.S, 1.3, .75) + st(w2, k.SL, 1.3, .6) +
          st('M31 22 q3 -3 6 -1 M62 18 q4 -2 7 1 M44 15 q3 -2 5 0 M56 22 q2 -2 5 0', k.S, 1.1, .7) + '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
    },
    /* ondulado medio con raya al medio: media melena ondulada que cae por los lados (cinta=true anade una cinta en la frente) */
    ondulado: k => wavyBase(k, false),
    /* largo hacia atras con cinta (Griezmann): pelo largo y ondulado peinado hacia atras, sujeto con una cinta fina; cae por detras de las orejas hasta los hombros */
    cinta: k => {
      const O = [[27, 36], [25.8, 25], [28.4, 16.4], [34, 10.4], [42, 7], [50, 5.8], [58, 7], [66, 10.4], [71.6, 16.4], [74.2, 25], [73, 36]];
      const H = [[72.6, 36], [70, 30.4], [64, 26.8], [57, 25.6], [50, 25.4], [43, 25.6], [36, 26.8], [30, 30.4], [27.4, 36]];
      const S = smooth(O) + ' L72.6 36 ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const lines = 'M50 24 Q50 14 50 7 M44 24.6 Q42 14 40 8.4 M56 24.6 Q58 14 60 8.4 M37 26 Q33 17 31 12 M63 26 Q67 17 69 12 M31 28 Q28.4 22 27.6 17 M69 28 Q71.6 22 72.4 17';
      const hl = 'M46.6 22 Q45 14 43.6 9 M53.4 22 Q55 14 56.4 9 M40 24 Q37 17 35 12.4 M60 24 Q63 17 65 12.4';
      const side = 'M26.4 30 L30.4 30 Q31.8 40 30.6 50 L27 52 Q24.8 42 26.4 30 Z';
      const band = 'M26 34.6 Q50 17.6 74 34.6';
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + side + '" fill="' + k.B + '" stroke="' + KOL + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<g transform="translate(100 0) scale(-1 1)"><path d="' + side + '" fill="' + k.B + '" stroke="' + KOL + '" stroke-width="1.8" stroke-linejoin="round"/></g>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' + st(lines, k.S, 1.2, .75) + st(hl, k.SL, 1.5, .6) + '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        st(band, KOL, 4.2, 1) + st(band, '#34364a', 2.4, 1) + st('M30 31 Q50 17.6 70 31', '#fff', .7, .35);
    },
    /* rastas cortas (afro con rastas): rastas gruesas y cortas que salen de la coronilla en todas direcciones, laterales rapados */
    rastas: k => {
      const O = [[28, 32], [27.4, 24], [30, 17], [36, 12.4], [43, 10], [50, 9.4], [57, 10], [64, 12.4], [70, 17], [72.6, 24], [72, 32]];
      const H = [[70.6, 34], [67, 30], [61, 27.6], [55, 26.6], [50, 27.2], [45, 26.6], [39, 27.6], [33, 30], [29.4, 34]];
      const S = smooth(O) + ' L70.6 34 ' + smooth(H).replace(/^M[^C]*/, '') + ' Z';
      const R = [[32, 24, 19.6, 19.4, 24, 26], [34, 18, 21.6, 10, 25, 17.6], [38, 14, 27.6, 5.2, 30, 11.2], [43, 11.4, 37.6, 3.4, 38, 8.4], [50, 10.4, 49.6, 2.8, 47.6, 6.6], [57, 11.4, 62.4, 3.4, 62, 8.4], [62, 14, 72.4, 5.2, 70, 11.2], [66, 18, 78.4, 10, 75, 17.6], [68, 24, 80.4, 19.4, 76, 26], [36, 20, 29.6, 14, 31.2, 20.4], [64, 20, 70.4, 14, 68.8, 20.4], [44, 25.4, 39.6, 31.6, 40.2, 27.6], [52, 25, 54.4, 30.8, 52.4, 27.4], [60, 26, 64.6, 31.4, 62.8, 27.8], [35.6, 26.6, 31.4, 31.4, 32, 28.2]];
      const d = R.map(r => 'M' + r[0] + ' ' + r[1] + ' Q' + r[4] + ' ' + r[5] + ' ' + r[2] + ' ' + r[3]).join(' ');
      const st = (dd, c, w, op, extra) => '<path d="' + dd + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"' + (extra || '') + '/>';
      const t0 = .6, lp = (a, b, t) => a + (b - a) * t;
      const tips = R.map(r => { const q0x = lp(r[0], r[4], t0), q0y = lp(r[1], r[5], t0), q1x = lp(r[4], r[2], t0), q1y = lp(r[5], r[3], t0); return 'M' + lp(q0x, q1x, t0).toFixed(1) + ' ' + lp(q0y, q1y, t0).toFixed(1) + ' Q' + q1x.toFixed(1) + ' ' + q1y.toFixed(1) + ' ' + r[2] + ' ' + r[3]; }).join(' ');
      const side = 'M26.6 42 L26 30 Q27 22 31 17.4 L31.4 32 Q30.2 36 29.8 42 Z';
      return '<linearGradient id="' + k.id + 'f" gradientUnits="userSpaceOnUse" x1="0" y1="22" x2="0" y2="44"><stop offset="0" stop-color="' + k.B + '" stop-opacity=".85"/><stop offset="1" stop-color="' + k.B + '" stop-opacity="0"/></linearGradient>' +
        '<path d="' + side + '" fill="url(#' + k.id + 'f)"/><g transform="translate(100 0) scale(-1 1)"><path d="' + side + '" fill="url(#' + k.id + 'f)"/></g>' +
        st(d, KOL, 5.6, 1) +
        '<path d="' + S + '" fill="' + k.B + '" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>' +
        st(d, k.B, 3.6, 1) + (k.T ? st(tips, k.T, 3.6, 1) : '') + st(d, k.S, 3.6, .55, ' stroke-dasharray=".8 1.5"') + st(d, k.SL, .9, .5, ' transform="translate(-.6 -.6)"');
    },
    /* afro con volumen (Marcelo): gran masa de rizos sueltos, mucho mas ancha que la cabeza, que cae sobre las orejas, con rizos sueltos en el contorno */
    afrovol: k => {
      const all = [[50, 16, 13], [36, 18, 12], [64, 18, 12], [26, 26, 11], [74, 26, 11], [19, 35, 8.6], [81, 35, 8.6], [44, 20, 10], [56, 20, 10], [20, 44, 7], [80, 44, 7], [23, 51, 5.6], [77, 51, 5.6], [32, 29.6, 4.6], [41, 30, 4.2], [50, 29.4, 4.6], [59, 30, 4.2], [68, 29.6, 4.6]];
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      const cid = k.id + 'z';
      let sp = '', hi = '';
      for (let j = 0; j < 11; j++) for (let i = 0; i < 17; i++) {
        const x = 12 + i * 4.8 + ((j % 2) ? 2.4 : 0) + Math.sin(i * 3.1 + j * 1.7) * 1.2, y = 3 + j * 4.6 + Math.cos(i * 2.3 + j * 2.9) * 1.1, r = 1.8 + ((i + j) % 3) * .3;
        sp += 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + ' a' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 1 1 ' + (2 * r).toFixed(2) + ' 0 a' + (r * .55).toFixed(2) + ' ' + (r * .55).toFixed(2) + ' 0 0 1 ' + (-r * 1.1).toFixed(2) + ' 0 ';
        if ((i + j) % 3 === 0) hi += 'M' + (x - r + .6).toFixed(1) + ' ' + (y - .5).toFixed(1) + ' a' + (r - .6).toFixed(2) + ' ' + (r - .6).toFixed(2) + ' 0 0 1 ' + (2 * r - 1.2).toFixed(2) + ' 0 ';
      }
      let w = '';
      all.slice(0, 13).forEach(([x, y, r], i) => {
        [-.5, .5].forEach((da, m) => {
          const a = Math.atan2(y - 28, x - 50) + da + (i % 2 ? .1 : -.1), px = x + Math.cos(a) * (r + 1.6), py = y + Math.sin(a) * (r + 1.6), q = 2.1 + (i + m) % 2 * .6;
          w += 'M' + px.toFixed(1) + ' ' + py.toFixed(1) + ' a' + q.toFixed(1) + ' ' + q.toFixed(1) + ' 0 1 ' + ((i + m) % 2) + ' ' + (Math.cos(a + 1.3) * q * 1.6).toFixed(1) + ' ' + (Math.sin(a + 1.3) * q * 1.6).toFixed(1) + ' ';
        });
      });
      let o = '<clipPath id="' + cid + '">' + all.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>').join('') + '</clipPath>';
      o += st(w, k.B, 1.7, 1);
      o += all.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 2.1) + '" fill="' + KOL + '"/>').join('');
      o += all.map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + k.B + '"/>').join('');
      o += '<g clip-path="url(#' + cid + ')">' + st(sp, k.S, 1.15, .8) + st(hi, k.SL, 1, .55) +
        '<ellipse cx="50" cy="31" rx="28" ry="4" fill="' + k.D + '" opacity=".25"/>' +
        '<ellipse cx="22" cy="46" rx="7" ry="9" fill="' + k.D + '" opacity=".3"/><ellipse cx="78" cy="46" rx="7" ry="9" fill="' + k.D + '" opacity=".3"/></g>';
      if (k.T) o += st(w, k.T, 1.7, .95);
      return o;
    },
    /* corto: misma base; fade=true -> laterales en degradado (se difuminan hacia la piel), fade=false -> laterales con pelo */
    corto: k => cortoBase(k, false),
    degradado: k => cortoBase(k, true),
    /* pelo corto ondulado y despeinado (Pulisic): volumen arriba con ondas, flequillo irregular con mechones sobre la frente y laterales cortos */
    pulisic: k => {
      const sc = (pts, b) => { let d = 'M' + pts[0].join(' '); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1; const bb = b * (i % 2 ? 1 : .6); d += ' Q' + ((a[0] + c[0]) / 2 + dy / L * bb).toFixed(1) + ' ' + ((a[1] + c[1]) / 2 - dx / L * bb).toFixed(1) + ' ' + c[0] + ' ' + c[1]; } return d; };
      const O = [[25.6, 42], [24, 34], [24.8, 25], [28, 16.6], [34, 10.4], [42, 7], [50, 6], [58, 7], [66, 10.4], [72, 16.6], [75.2, 25], [76, 34], [74.4, 42]];
      const H = [[71.6, 42], [70.4, 36], [68.4, 31], [65, 29.6], [61, 30.4], [57, 29.4], [53, 30.6], [49, 29.4], [45, 30.6], [41, 29.4], [37, 30.2], [33.4, 32.6], [30.6, 37.4], [28.4, 42]];
      const S = sc(O, 2.4) + ' L' + H[0].join(' ') + ' ' + sc(H, 2.6).replace(/^M[^Q]*/, '') + ' Z';
      let sp = '', hi = '';
      for (let j = 0; j < 6; j++) {
        for (let i = 0; i < 12; i++) {
          const x = 24.6 + i * 4.3 + ((j % 2) ? 2.1 : 0) + Math.sin(i * 2.7 + j * 1.9) * 1;
          const y = 9.6 + j * 3.6 + Math.cos(i * 2.1 + j * 2.3) * .8;
          const r = 1.35 + ((i + j) % 3) * .2;
          sp += 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + ' a' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 1 1 ' + (2 * r).toFixed(2) + ' 0 ';
          if ((i + j) % 3 === 0) hi += 'M' + (x - r + .6).toFixed(1) + ' ' + (y - .5).toFixed(1) + ' a' + (r - .6).toFixed(2) + ' ' + (r - .6).toFixed(2) + ' 0 0 1 ' + (2 * r - 1.2).toFixed(2) + ' 0 ';
        }
      }
      let fr = '', fh = '';
      for (let i = 0; i < 10; i++) { const x = 32 + i * 4.1, y = 27 + (i % 2 ? 1.2 : 0), r = 2.1; fr += 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + ' a' + r + ' ' + r + ' 0 1 1 ' + (2 * r) + ' 0 a1.1 1.1 0 0 1 -2.2 0 '; fh += 'M' + (x - r + .7).toFixed(1) + ' ' + (y - .6).toFixed(1) + ' a' + (r - .7).toFixed(1) + ' ' + (r - .7).toFixed(1) + ' 0 0 1 ' + (2 * r - 1.4).toFixed(1) + ' 0 '; }
      const st = (d, c, w, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
      return '<clipPath id="' + k.id + 'p"><path d="' + S + '"/></clipPath>' +
        '<path d="' + S + '" fill="' + k.B + '"/>' +
        '<g clip-path="url(#' + k.id + 'p)">' +
          '<path d="M18 26 L29 26 Q28.4 34 29 44 L18 44 Z" fill="' + k.D + '" opacity=".5"/>' +
          '<path d="M82 26 L71 26 Q71.6 34 71 44 L82 44 Z" fill="' + k.D + '" opacity=".5"/>' +
          st(sp, k.S, 1.1, .75) + st(hi, k.SL, 1, .55) + st(fr, k.S, 1.3, .9) + st(fh, k.SL, 1.2, .7) +
        '</g>' +
        '<path d="' + S + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>';
    }
  };
  /* estado de cada peinado: 'trazado' (sobre la malla), 'libre' (dibujo a ojo, por revisar) o pendiente */
  /* peinados que dibujan sus propias puntas teñidas (el resto usa mechas genericas) */
  const TIPS_NATIVE = { rastas: 1, rizado: 1, rizoscortos: 1, afrovol: 1, twists: 1 };
  const HAIR_ESTADO = { calvo: 'trazado', pulisic: 'adaptado', corto: 'adaptado', degradado: 'adaptado', caido: 'adaptado', twists: 'adaptado', rizado: 'adaptado', largo: 'adaptado', atras: 'adaptado', volumen: 'adaptado', lado: 'adaptado', despeinado: 'adaptado', afro: 'adaptado', arriba: 'adaptado', modric: 'adaptado', rabiot: 'adaptado', rizoscortos: 'adaptado', cresta: 'adaptado', ondulado: 'adaptado', rastas: 'adaptado', afrovol: 'adaptado', cinta: 'adaptado' };
  const HAIR_DESC = { calvo: 'calvo', despeinado: 'despeinado (textured crop, degradado en los lados)', corto: 'corto (laterales con pelo, sin degradado)', degradado: 'corto con degradado en los laterales', caido: 'flequillo caido', twists: 'twists (corona de trenzas cortas)', rizado: 'rizado (rizos grandes con flequillo)', largo: 'melena larga y rizada (Cucurella)', atras: 'hacia atras con degradado', volumen: 'con volumen, echado hacia delante', lado: 'de lado con raya (raya en medio, abierto como un libro)', afro: 'afro corto (Bellingham)', arriba: 'hacia arriba en punta (Courtois)', modric: 'melena lisa (Modric)', rabiot: 'ondulado rizado (Rabiot)', pulisic: 'corto ondulado despeinado (Pulisic)', rizoscortos: 'rizado con volumen (Yamal)', cresta: 'cresta (mohicana, laterales rapados)', ondulado: 'ondulado medio con raya (media melena)', rastas: 'rastas cortas (pelo afro con rastas)', afrovol: 'afro con volumen (Marcelo)', cinta: 'largo hacia atras con cinta (Griezmann)' };

  const HEAD = 'M26 42 C26 23 37 14 50 14 C63 14 74 23 74 42 C74 56 70 67 61 73 C57 75.5 43 75.5 39 73 C30 67 26 56 26 42 Z';
  const SHIRT = 'M5 100 C5 88 15 82 32 78 L38 78 Q50 91 62 78 L68 78 C85 82 95 88 95 100 Z';

  /* Rizos fijos para el afro (x, y, r) */
  const CURLS = [[40, 8, 2.6], [52, 6, 2.8], [62, 10, 2.4], [30, 18, 2.6], [70, 18, 2.6], [22, 30, 2.4], [78, 30, 2.4],
    [46, 17, 2.2], [58, 19, 2.4], [35, 27, 2], [66, 28, 2], [27, 40, 2], [74, 40, 2]];

  function render(cfgIn, moodKey) {
    const cfg = Object.assign({}, DEF, cfgIn || {});
    const m = MOODS[moodKey] || MOODS.normal;
    const id = 'v' + (++uid);
    const skin = cfg.piel, skinD = mul(skin, 0.82), skinDD = mul(skin, 0.62);
    /* color natural (cejas y barba) y color del pelo: un tinte solo cambia el pelo, nunca las cejas ni la barba */
    const natB = cfg.peloColor;
    const hairB = cfg.tinte || natB, hairD = mul(hairB, 0.66), hairL = mul(hairB, 1.35);
    const browC = cfg.cejasColor || mul(natB, 0.75);
    const beardC = cfg.barbaColor || natB;
    const tipC = cfg.puntas || cfg.mechaColor || null;
    const pelo = HAIR_NATIVE[cfg.pelo] ? cfg.pelo : (HAIR_MAP[cfg.pelo] || 'corto');
    const barba = BEARD_MAP[cfg.barba] || cfg.barba;
    const ol = (w) => 'stroke="' + KOL + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"';
    const o = [];

    /* ---- definiciones ---- */
    o.push('<defs>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + mul(skin, 1.05) + '"/><stop offset="1" stop-color="' + mul(skin, 0.9) + '"/></linearGradient>' +
      '<clipPath id="' + id + 's"><path d="' + SHIRT + '"/></clipPath>' +
      '<clipPath id="' + id + 'l"><ellipse cx="38.5" cy="47" rx="5.8" ry="' + m.ry + '"/></clipPath>' +
      '<clipPath id="' + id + 'r"><ellipse cx="61.5" cy="47" rx="5.8" ry="' + m.ry + '"/></clipPath></defs>');

    /* ---- orejas ---- */
    [25, 75].forEach(x => {
      o.push('<ellipse cx="' + x + '" cy="48" rx="4.2" ry="6.4" fill="' + skinD + '" ' + ol(2) + '/>');
      o.push('<path d="M' + (x < 50 ? x + 0.5 : x - 0.5) + ' 45 Q' + (x < 50 ? x - 2 : x + 2) + ' 48 ' + (x < 50 ? x + 0.5 : x - 0.5) + ' 52" fill="none" stroke="' + skinDD + '" stroke-width="1.1" stroke-linecap="round"/>');
    });

    /* ---- pelo trasero (afro) ---- */
    const curl = (x, y, r, i) => '<path d="M' + (x - r) + ' ' + y + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + '" fill="none" stroke="' + (i % 3 ? hairD : hairL) + '" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>';
    const afro = pelo === 'afro' && !HAIRW.afro;
    const afroC = [[50, 28, 25], [31, 33, 15], [69, 33, 15], [25, 46, 8], [75, 46, 8], [40, 16, 13], [60, 16, 13]];
    if (afro) {
      afroC.forEach(([x, y, r]) => o.push('<circle cx="' + x + '" cy="' + y + '" r="' + (r + 2.2) + '" fill="' + KOL + '"/>'));
      afroC.forEach(([x, y, r]) => o.push('<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + hairB + '"/>'));
      CURLS.forEach(([x, y, r], i) => o.push(curl(x, y, r + .6, i)));
    }

    if (pelo === 'modric') {
      const BK = 'M26 44 C23.6 56 23.6 66 27.6 74 L31.6 69.6 L36 76.4 L41.8 70.8 L47.6 77.4 L53.6 70.8 L59.6 76.4 L64.6 69.6 L70 75.2 L74.4 74 C77 66 76.4 56 74 44 Z';
      o.push('<path d="' + BK + '" fill="' + hairB + '"/><path d="' + BK + '" fill="' + hairD + '" opacity=".5"/>');
      o.push('<path d="M36 62 Q35 68 36.6 74 M48 64 Q47 70 47.8 76 M60 62 Q61 68 59.8 74" fill="none" stroke="' + hairD + '" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>');
      o.push('<path d="' + BK + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>');
    }

    if (pelo === 'cinta') {
      const BK = 'M24 38 C21 50 20.6 62 23.6 72 L27.4 67.6 L30.6 75.4 L35 69.4 L40 76 L45 70 L50 76.6 L55 70 L60 76 L65 69.4 L69.4 75.4 L72.6 67.6 L76.4 72 C79.4 62 79 50 76 38 Z';
      o.push('<path d="' + BK + '" fill="' + hairB + '"/><path d="' + BK + '" fill="' + hairD + '" opacity=".4"/>');
      o.push('<path d="M28 50 Q26 60 28.6 70 M33 54 Q31.4 64 33.4 73 M72 50 Q74 60 71.4 70 M67 54 Q68.6 64 66.6 73 M40 62 Q39 70 40.6 75 M60 62 Q61 70 59.4 75" fill="none" stroke="' + hairD + '" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>');
      o.push('<path d="M26 56 Q25 62 26.6 68 M74 56 Q75 62 73.4 68" fill="none" stroke="' + hairL + '" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>');
      o.push('<path d="' + BK + '" fill="none" stroke="' + KOL + '" stroke-width="2.1" stroke-linejoin="round"/>');
    }

    /* ---- camiseta (lisa o rayas) ---- */
    const sh1 = cfg.camiseta, sh2 = cfg.camiseta2;
    o.push('<path d="' + SHIRT + '" fill="' + sh1 + '"/>');
    if (sh2) {
      o.push('<g clip-path="url(#' + id + 's)">');
      for (let x = 5; x < 95; x += 14) o.push('<rect x="' + (x + 7) + '" y="76" width="7" height="26" fill="' + sh2 + '"/>');
      o.push('</g>');
    }
    o.push('<path d="M5 100 C5 88 15 82 32 78 L38 78 Q50 91 62 78 L68 78 C85 82 95 88 95 100" fill="none" ' + ol(2.4) + '/>');
    /* pliegue del hombro */
    o.push('<path d="M20 86 Q24 92 23 100 M80 86 Q76 92 77 100" fill="none" stroke="' + mul(sh1, 0.8) + '" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>');

    /* ---- cuello y cuello de camiseta ---- */
    o.push('<path d="M41.5 66 L41.5 79 Q50 87 58.5 79 L58.5 66 Z" fill="' + skinD + '" ' + ol(2) + '/>');
    o.push('<path d="M41.5 70 Q50 78 58.5 70 L58.5 66 L41.5 66 Z" fill="' + mul(skin, 0.7) + '" opacity=".55"/>');
    const collar = lum(sh1) > 150 ? mul(sh1, 0.7) : mix(sh1, '#ffffff', 0.8);
    o.push('<path d="M38 78 Q50 91 62 78 L59.5 76.3 Q50 85 40.5 76.3 Z" fill="' + collar + '" ' + ol(1.8) + '/>');

    /* ---- cabeza ---- */
    o.push('<path d="' + HEAD + '" fill="url(#' + id + 'g)" ' + ol(2.4) + '/>');
    o.push('<path d="M68 27 C73 31 74.5 37 74.5 43 C74.5 57 70 68 61 73 C66 64 68.5 50 68 27 Z" fill="' + skinD + '" opacity=".38"/>');
    o.push('<path d="M32 50 C31 58 34 66 40 71 C35 66 32 58 32 50 Z" fill="' + mul(skin, 1.12) + '" opacity=".35"/>');
    if (m.blush) {
      const bc = lum(skin) < 110 ? '#c0504a' : '#e05a5a';
      o.push('<ellipse cx="33.5" cy="58" rx="5" ry="2.6" fill="' + bc + '" opacity="' + m.blush + '"/><ellipse cx="66.5" cy="58" rx="5" ry="2.6" fill="' + bc + '" opacity="' + m.blush + '"/>');
    }

    /* ---- nariz ---- */
    o.push('<path d="M52.2 47 Q54 54 52 57.4" fill="none" stroke="' + skinDD + '" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>');
    o.push('<path d="M47 58 Q50 61 53 58" fill="none" stroke="' + skinDD + '" stroke-width="1.7" stroke-linecap="round"/>');

    /* ---- ojos ---- */
    [[38.5, 'l', -1], [61.5, 'r', 1]].forEach(([cx, k, sgn]) => {
      o.push('<ellipse cx="' + cx + '" cy="47" rx="5.8" ry="' + m.ry + '" fill="' + WHITE + '"/>');
      o.push('<g clip-path="url(#' + id + k + ')"><circle cx="' + cx + '" cy="47.3" r="3.4" fill="' + cfg.ojosColor + '"/>' +
        '<circle cx="' + cx + '" cy="47.3" r="1.7" fill="#0b0b0e"/><circle cx="' + (cx - 1.1) + '" cy="46" r="1" fill="#fff"/>' +
        '<ellipse cx="' + cx + '" cy="' + (47 - m.ry + 1.2) + '" rx="6" ry="1.6" fill="#000" opacity=".16"/></g>');
      o.push('<ellipse cx="' + cx + '" cy="47" rx="5.8" ry="' + m.ry + '" fill="none" stroke="' + KOL + '" stroke-width=".9" opacity=".55"/>');
      o.push('<path d="M' + (cx - 6.4) + ' 47.4 Q' + cx + ' ' + (47 - m.ry * 1.75) + ' ' + (cx + 6.4) + ' 47.4" fill="none" ' + ol(1.9) + '/>');
    });

    /* ---- cejas ---- */
    const bmid = (m.o + m.i) / 2 - m.arch * 2;
    o.push('<path d="M34.5 ' + m.o + ' Q40.3 ' + bmid + ' 46 ' + m.i + '" fill="none" stroke="' + browC + '" stroke-width="3" stroke-linecap="round"/>');
    o.push('<path d="M65.5 ' + m.o + ' Q59.7 ' + bmid + ' 54 ' + m.i + '" fill="none" stroke="' + browC + '" stroke-width="3" stroke-linecap="round"/>');

    /* ---- barba (antes de la boca) ---- */
    const bd = mul(beardC, 0.66), bl = mul(beardC, 1.3);
    const cut = (rx, ry) => '<ellipse cx="50" cy="66.5" rx="' + rx * .72 + '" ry="' + ry * .62 + '" fill="' + mul(skin, 0.7) + '"/>';
    if (barba === 'bigote') {
      o.push('<path d="M41.5 62 Q46 58.2 50 60.6 Q54 58.2 58.5 62 Q54 64.6 50 62.8 Q46 64.6 41.5 62 Z" fill="' + beardC + '" stroke="' + bd + '" stroke-width="1"/>');
    } else if (barba === 'candado') {
      o.push('<path d="M39.5 61 Q50 55.5 60.5 61 Q63 71 56.5 76 Q50 79 43.5 76 Q37 71 39.5 61 Z" fill="' + beardC + '" stroke="' + bd + '" stroke-width="1"/>');
      o.push(cut(7.4, 3.6));
      o.push('<path d="M43 71 Q50 73.5 57 71" fill="none" stroke="' + bd + '" stroke-width="1" opacity=".5"/>');
    } else if (barba === 'perilla') {
      o.push('<path d="M44.5 72 Q50 69.6 55.5 72 Q55 78.5 50 80 Q45 78.5 44.5 72 Z" fill="' + beardC + '" stroke="' + bd + '" stroke-width="1"/>');
    } else if (barba === 'perillabigote') {
      /* bigote y perilla SEPARADOS (el candado sin cerrar) */
      o.push('<path d="M40.5 62.4 Q45 57.6 50 60.4 Q55 57.6 59.5 62.4 Q55 64.8 50 62.8 Q45 64.8 40.5 62.4 Z" fill="' + beardC + '" stroke="' + bd + '" stroke-width="1"/>');
      o.push('<path d="M43.5 71.5 Q50 69 56.5 71.5 Q56.5 78.5 50 80.5 Q43.5 78.5 43.5 71.5 Z" fill="' + beardC + '" stroke="' + bd + '" stroke-width="1"/>');
      o.push('<path d="M47 74 L47 78 M50 73.5 L50 79 M53 74 L53 78" stroke="' + bl + '" stroke-width="1" stroke-linecap="round" opacity=".5"/>');
    } else if (barba === 'abierta') {
      /* patillas por todo el lateral hasta la barbilla + bigote suelto; la boca queda libre */
      o.push('<path d="M25.5 50 C25 64 32 74 42 77.5 Q50 80.5 58 77.5 C68 74 75 64 74.5 50 L71 50 C71 58 68 65 62.5 69.5 Q50 73.5 37.5 69.5 C32 65 29 58 29 50 Z" fill="' + beardC + '" stroke="' + bd + '" stroke-width="1.1"/>');
      o.push('<path d="M31 56 Q33 65 40 71 M69 56 Q67 65 60 71 M44 75 Q50 77.5 56 75" fill="none" stroke="' + bl + '" stroke-width="1.1" stroke-linecap="round" opacity=".5"/>');
      o.push('<path d="M40.5 62.4 Q45 57.6 50 60.4 Q55 57.6 59.5 62.4 Q55 64.8 50 62.8 Q45 64.8 40.5 62.4 Z" fill="' + beardC + '" stroke="' + bd + '" stroke-width="1"/>');
    } else if (barba === 'larga') {
      /* barba larga estilo vikingo: baja por el cuello hasta el pecho */
      o.push('<path d="M25.5 50 C24 66 30 78 37 86 C41 93 45.5 98 50 99 C54.5 98 59 93 63 86 C70 78 76 66 74.5 50 L71 50 C71 57 68.5 60.5 64 61.5 C58 59 42 59 36 61.5 C31.5 60.5 29 57 29 50 Z" fill="' + beardC + '" stroke="' + bd + '" stroke-width="1.2" stroke-linejoin="round"/>');
      o.push('<path d="M36 61.5 C42 59 58 59 64 61.5 Q57 64.5 50 63 Q43 64.5 36 61.5 Z" fill="' + bd + '" opacity=".65"/>');
      o.push(cut(7.6, 3.8));
      o.push('<path d="M31 58 Q33 72 40 82 M69 58 Q67 72 60 82 M43 76 Q45 88 50 96 M57 76 Q55 88 50 96 M50 74 L50 94 M36 74 Q39 86 44 93 M64 74 Q61 86 56 93" fill="none" stroke="' + bl + '" stroke-width="1.1" stroke-linecap="round" opacity=".5"/>');
      o.push('<path d="M34 78 Q41 90 49 97 M66 78 Q59 90 51 97" fill="none" stroke="' + bd + '" stroke-width="1" stroke-linecap="round" opacity=".5"/>');
    } else if (barba === 'barba') {
      o.push('<path d="M25.5 50 C25 64 32 74 42 77.5 Q50 80.5 58 77.5 C68 74 75 64 74.5 50 L71 50 C71 57 68.5 60.5 64 61.5 C58 59 42 59 36 61.5 C31.5 60.5 29 57 29 50 Z" fill="' + beardC + '" stroke="' + bd + '" stroke-width="1.1"/>');
      o.push('<path d="M36 61.5 C42 59 58 59 64 61.5 Q57 64.5 50 63 Q43 64.5 36 61.5 Z" fill="' + bd + '" opacity=".65"/>');
      o.push(cut(7.6, 3.8));
      o.push('<path d="M31 56 Q33 66 41 72 M69 56 Q67 66 59 72 M44 76 Q50 78 56 76" fill="none" stroke="' + bl + '" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>');
    }

    /* ---- boca ---- */
    const mc = barba === 'barba' || barba === 'candado' || barba === 'larga' ? mul(skin, 0.5) : mul(skin, 0.6);
    if (m.mouth === 'euforico') {
      o.push('<path d="M41.5 63.8 Q50 62.4 58.5 63.8 Q56.5 73.5 50 73.5 Q43.5 73.5 41.5 63.8 Z" fill="#7a2430" ' + ol(1.6) + '/>');
      o.push('<path d="M42.8 64.3 Q50 63 57.2 64.3 L56.4 67.2 Q50 66.2 43.6 67.2 Z" fill="#f7f4ee"/>');
      o.push('<ellipse cx="50" cy="71" rx="3.6" ry="1.6" fill="#c85a5a"/>');
    } else if (m.mouth === 'contento') {
      o.push('<path d="M42.5 64.5 Q50 71 57.5 64.5" fill="none" stroke="' + mc + '" stroke-width="2" stroke-linecap="round"/>');
    } else if (m.mouth === 'triste') {
      o.push('<path d="M43.5 68.6 Q50 63.8 56.5 68.6" fill="none" stroke="' + mc + '" stroke-width="2" stroke-linecap="round"/>');
    } else {
      o.push('<path d="M43.5 66.2 Q50 67.4 56.5 66.2" fill="none" stroke="' + mc + '" stroke-width="2" stroke-linecap="round"/>');
    }

    /* ---- pelo delantero ---- */
    const hl = (d, w) => '<path d="' + d + '" fill="none" stroke="' + hairL + '" stroke-width="' + (w || 1.6) + '" stroke-linecap="round" opacity=".55"/>';
    const hd = (d, w) => '<path d="' + d + '" fill="none" stroke="' + hairD + '" stroke-width="' + (w || 1.4) + '" stroke-linecap="round" opacity=".7"/>';
    if (HAIRW[pelo]) {
      /* mechas: en los peinados lisos las lineas de detalle (S/SL) toman el color de las mechas; los que dibujan sus propias puntas conservan su detalle */
      const nat = !!TIPS_NATIVE[pelo];
      o.push(HAIRW[pelo]({ id: id, B: hairB, D: hairD, L: hairL, S: nat ? hairD : (tipC || hairD), SL: nat ? hairL : (tipC || hairL), T: tipC }));
    } else if (HAIRV[pelo]) {
      o.push('<g transform="' + CT + '">' + HAIRV[pelo]({ id: id, B: hairB, D: hairD, L: hairL, S: hairD, SL: hairL }) + '</g>');
    } else if (pelo === 'corto') {
      o.push('<path d="M25 46 C21 24 34 9 50 9 C66 9 79 24 75 46 C74 38 71 31.5 66 29.5 C58 33.5 42 33.5 34 29.5 C29 31.5 26 38 25 46 Z" fill="' + hairB + '" ' + ol(2.2) + '/>');
      o.push(hl('M33 24 Q41 14 54 12.5') + hl('M58 13.5 Q67 17 71 26') + hd('M29 36 Q29.5 30 33 26') + hd('M71 36 Q70.5 30 67 26') + hd('M44 20 Q50 18 56 20', 1.2));
    } else if (pelo === 'atras') {
      o.push('<path d="M25 44 C20 21 34 6.5 52 7.5 C69 8.5 80 23 75 44 C73 33 68 25.5 61 22.5 C52 19.5 40 20.5 33 25.5 C28 29.5 26 37 25 44 Z" fill="' + hairB + '" ' + ol(2.2) + '/>');
      o.push(hl('M36 22 Q52 11 70 19') + hl('M32 27 Q50 15 73 27') + hd('M30 20 Q46 11 64 12', 1.3) + hd('M27 36 Q29 31 33 28') + hd('M73 36 Q71 31 67 28'));
    } else if (pelo === 'afro') {
      o.push('<path d="M23 46 C19 24 32 6 50 6 C68 6 81 24 77 46 C72 37 67 33.5 62 32.5 C54 35 46 35 38 32.5 C33 33.5 28 37 23 46 Z" fill="' + hairB + '"/>');
      CURLS.slice(0, 9).forEach(([x, y, r], i) => o.push(curl(x, y + 3, r + .6, i)));
      o.push('<path d="M25 46 C28 38 33 34 38 32.5 C46 35 54 35 62 32.5 C67 34 72 38 75 46" fill="none" ' + ol(2.2) + '/>');
    }

    return o.join('');
  }

  function svg(cfg, mood, size, bg) {
    return '<svg class="pv" xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' +
      (bg ? '<rect width="100" height="100" rx="14" fill="' + bg + '"/>' : '') + render(cfg, mood) + '</svg>';
  }

  return { render, svg, MOODS, MOOD_KEYS, DEF, HAIR_NATIVE, HAIR_MAP, BEARDS, HAIR_ESTADO, HAIR_DESC, CT };
})();

/* === PFVPais: misma interfaz que PFPais.svg pero devuelve el personaje en vector (requiere PF y PFPais) === */
const PFVPais = (() => {
  const cache = new Map();
  function moodOf(p) {
    const m = p.moral != null ? p.moral : p.mor != null ? p.mor : null;
    return m == null ? 'normal' : PF.moodFromMoral(m);
  }
  /* p: {nom,n,nac,edad,moral?}; o: {rng, piel, c1, c2, rayas, bg, key} */
  function svg(p, size, o) {
    const mood = moodOf(p);
    const key = [o.key, size, mood, p.edad, o.piel, o.c1, o.c2, o.bg, o.puntas, o.tinte].join('|');
    let s = cache.get(key);
    if (!s) {
      const c = PFPais.cfg(p.nac || 'ES', o.rng, { piel: o.piel, edad: p.edad, c1: o.c1, c2: o.c2, rayas: o.rayas });
      if (o.puntas) c.puntas = o.puntas;
      if (o.tinte) c.tinte = o.tinte;
      s = PFV.svg(c, mood, size, o.bg);
      if (cache.size > 4000) cache.clear();
      cache.set(key, s);
    }
    return s;
  }
  return { svg, cache };
})();
