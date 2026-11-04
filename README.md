# Míster

Simulador de manager de fútbol en un único `index.html`, con la base de jugadores reales en `players-db.json`.

## Jugar

Abre `index.html` en el navegador. No necesita build ni servidor.

## Comprobaciones

```bash
npm install
npm test
```

`npm test` ejecuta `tests/smoke.js` y `tests/live.js` con jsdom: crea una partida ficticia, juega una jornada, comprueba el informe, el calendario, Finanzas/Noticias, las caritas y el cajón, y prueba el modo **Jugar** (pausa, táctica en directo y cierre).

El modo **Jugar** está disponible en los partidos de liga; las copas y los playoffs siguen usando **Simular** por ahora.

La base `players-db.json` (11 MB) está fuera de git para no engordar el historial con cada actualización de plantillas. El código y los tests sí se versionan.
