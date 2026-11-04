/* Comprueba el modo Jugar: arranque, pausa, táctica en directo, descanso y cierre. */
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
w.addEventListener('error', e => errors.push(e.message || String(e)));

setTimeout(() => {
  let checks = [];
  try {
    checks = w.eval(`(() => {
      const out = [];
      const ok = (n, v) => out.push([n, !!v]);
      ui.modeChosen = true;
      ui.gmode = 'fict';
      ui.seed = 12345;
      newGame(1, 'MCI');
      let wk = -1;
      for (let i = 0; i < state.fixtures.length; i++) {
        const m = state.fixtures[i].find(x => x.h === state.club || x.a === state.club);
        if (m && !userCupTie(i)) { wk = i; break; }
      }
      state.week = wk;
      const m = state.fixtures[wk].find(x => x.h === state.club || x.a === state.club);
      const before = state.week;
      ok('arranca Jugar', startLiveMatch());
      ok('overlay abierto', document.getElementById('live').classList.contains('open'));
      LIVE.paused = true;
      ui.liveAct = 'shout';
      renderLive();
      ok('ocho gritos', LV_SHOUTS.length === 8 && document.getElementById('live').innerHTML.includes('Encourage') && document.getElementById('live').innerHTML.includes('Berate'));
      liveActPick(0);
      ok('grito aplicado', LIVE.fx && LIVE.fx.length > 0);
      ui.liveAct = null;
      openSheet(liveTacticsHTML());
      ok('táctica en directo', document.getElementById('sheet').classList.contains('open') && document.getElementById('sheet-body').innerHTML.includes('Táctica en directo'));
      closeSheet();
      LIVE.auto = true;
      LIVE.paused = false;
      while (LIVE && !LIVE.finished) liveMinute();
      ok('final en pantalla', LIVE && LIVE.finished && m.done);
      ok('informe del partido', !!m.rp);
      const subH = (m.rp.rt.h || []).some(x => (x.on || 0) > 0);
      const subA = (m.rp.rt.a || []).some(x => (x.on || 0) > 0);
      ok('cambios en ambos equipos', subH && subA);
      liveContinue();
      ok('partido cerrado', !LIVE && state.week === before + 1);
      const tabs = document.getElementById('resp') && document.getElementById('resp')._tabs || [];
      const notes = tabs.find(x => x[0] === 'notes');
      ok('notas por grupos', !!notes && notes[2].includes('Titulares') && notes[2].includes('Suplentes') && notes[2].includes('—'));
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
  console.log('\nLIVE OK');
  process.exit(0);
}, 1200);
