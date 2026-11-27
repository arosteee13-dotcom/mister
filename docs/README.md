# Míster

Simulador de manager de fútbol en un único `index.html`, con la base de jugadores reales en `players-db.json`.

## Jugar

Abre `index.html` en el navegador. No necesita build.

Para que el juego cargue automáticamente la base real del repositorio (`players-db.json`), sírvelo con:

```bash
npm start
```

y abre `http://localhost:8080`. Si abres el archivo con doble clic (`file://`), el navegador no puede leer `players-db.json` solo: usa **Importar base de datos** en la pantalla de inicio.

## Comprobaciones

```bash
npm install
npm test
```

`npm test` ejecuta `tests/smoke.js`, `tests/live.js` y `tests/livecup.js` con jsdom: crea una partida ficticia, juega una jornada, comprueba el informe, el calendario, Finanzas/Noticias, las caritas y el cajón, y prueba el modo **Jugar** (pausa, táctica en directo y cierre).

El modo **Jugar** está disponible en liga, copas y playoffs.

La base `players-db.json` (11 MB) está fuera de git para no engordar el historial con cada actualización de plantillas. El código y los tests sí se versionan.
