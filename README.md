# Míster

Simulador de manager de fútbol en un único `index.html`, con la base de jugadores reales en `players-db.json`.

## Jugar

Abre `index.html` en el navegador. No necesita build ni servidor.

## Comprobaciones

```bash
npm install
npm test
```

`npm test` ejecuta `tests/smoke.js` con jsdom: crea una partida ficticia, juega una jornada, comprueba el informe del partido, el calendario, los apartados de Finanzas y Noticias, las caritas de moral y el cajón inferior.

La base `players-db.json` (11 MB) está fuera de git para no engordar el historial con cada actualización de plantillas. El código y los tests sí se versionan.
