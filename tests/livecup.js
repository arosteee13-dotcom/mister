/* Comprueba que Jugar también funciona en copa: arranca, termina y abre el resultado. */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  if (!/Not implemented|Could not parse CSS/i.test(e.message || '')) errors.push(e.message || String(e));
});
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://localhost/', virtualConsole: vc });
const w = dom.window;

setTimeout(() => {
  let checks = [];
  try {
    checks = w.eval(`(() => {
      const out = [];
      const ok = (n, v) => out.push([n, !!v]);
      ui.modeChosen = true;
      ui.gmode = 'fict';
      ui.seed = 88;
      newGame(1, 'MCI');
      const ct = userCupTie(state.week);
      ok('hay partido de copa', !!ct);
      if (!ct) return out;
      ok('arranca Jugar en copa', startLiveMatch());
      ok('overlay de copa', LIVE && LIVE.mode === 'cup' && document.getElementById('live').classList.contains('open'));
      LIVE.paused = true;
      LIVE.auto = true;
      LIVE.paused = false;
      while (LIVE && !LIVE.finished) liveMinute();
      ok('final de copa', LIVE && LIVE.finished && ct.t.hg !== undefined);
      liveContinue();
      ok('resultado de copa', document.getElementById('resp') && document.getElementById('resp').classList.contains('open'));
      return out;
    })()`);
  } catch (e) {
    errors.push(e.stack || String(e));
  }
  for (const [name, pass] of checks) console.log(`${pass ? 'OK  ' : 'FAIL'}  ${name}`);
  if (errors.length) {
    console.error('\nErrores:');
    errors.forEach(e => console.error('- ' + e));
  }
  if (!checks.length || checks.some(([, pass]) => !pass) || errors.length) process.exit(1);
  console.log('\nLIVE CUP OK');
  process.exit(0);
}, 1200);
