/* Smoke test del juego: carga index.html en jsdom, crea una partida ficticia,
   juega una jornada y comprueba las vistas y el cajón inferior. */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  if (!/Not implemented|Could not parse CSS/i.test(e.message || '')) errors.push(e.message || String(e));
});
vc.on('error', (...args) => errors.push(args.join(' ')));

const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  url: 'http://localhost/',
  virtualConsole: vc
});
const w = dom.window;
w.addEventListener('error', e => errors.push(e.message || String(e)));
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  let checks = [];
  try {
    await wait(1200);
    checks = w.eval(`(() => {
      const out = [];
      const ok = (name, val) => out.push([name, !!val]);
      ui.modeChosen = true;
      ui.gmode = 'fict';
      ui.seed = 12345;
      newGame(1, 'MCI');
      ok('nueva partida', state && state.club === 'MCI' && Object.keys(state.teams).length > 0);
      const p0 = me().players[0];
      ok('altura y peso', heightOf(p0) >= 165 && heightOf(p0) <= 202 && weightOf(p0) >= 58 && weightOf(p0) <= 102);

      const res = playLeagueStage();
      ok('jornada de liga', res && res.mine && res.mine.rp);
      const rh = res && res.mine && res.mine.rp && res.mine.rp.rt ? res.mine.rp.rt.h : [];
      const ra = res && res.mine && res.mine.rp && res.mine.rp.rt ? res.mine.rp.rt.a : [];
      ok('cambios simulados en ambos', rh.some(x => (x.on || 0) > 0) && ra.some(x => (x.on || 0) > 0));

      ok('calendario con datos', calendarRows().length > 0);
      const cal = VIEWS.calendar();
      ok('apartado calendario', cal.includes('Calendario') && /S\\d+/.test(cal));
      ok('apartado finanzas', VIEWS.finance().includes('Finanzas'));
      ok('apartado noticias', VIEWS.news().includes('Noticias'));

      ui.tab = 'tactics';
      const tac = VIEWS.tactics();
      ok('ficha de táctica: pos, GRL, moral y energía', tac.includes('pp-tl')&&tac.includes('pp-grl')&&tac.includes('pp-tr')&&tac.includes('pp-en2'));

      const shell = document.querySelector('.gshell');
      const dock = document.getElementById('gnav-dock');
      openDrawer();
      ok('cajón abierto', shell.classList.contains('nav-open') && dock.classList.contains('open'));
      closeDrawer();
      ok('cajón cerrado', !shell.classList.contains('nav-open') && !dock.classList.contains('open'));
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
  console.log('\nSMOKE OK');
  process.exit(0);
})();
