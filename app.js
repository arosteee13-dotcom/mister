/* ============================================================
   SuperManager · Menú principal
   Datos de ejemplo, escudos de clubes y lógica del carrusel.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Autoguardado local ---------- */
  const AUTOSAVE_KEY = "supermanager.autosave.v1";

  // Nombres anteriores que pueden seguir presentes en partidas guardadas.
  const LEGACY_TEAM_NAMES = {
    "Celta": "Celta de Vigo",
    "Racing": "Racing de Santander",
    "Alavés": "Deportivo Alavés",
    "Atl. Madrid": "Atlético de Madrid"
  };

  function migrateTeamNamesDeep(value) {
    if (typeof value === "string") return LEGACY_TEAM_NAMES[value] || value;
    if (Array.isArray(value)) return value.map(migrateTeamNamesDeep);
    if (value && typeof value === "object") {
      const migrated = {};
      Object.entries(value).forEach(([key, child]) => {
        migrated[LEGACY_TEAM_NAMES[key] || key] = migrateTeamNamesDeep(child);
      });
      return migrated;
    }
    return value;
  }

  function readAutosave() {
    try {
      const raw = window.localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.version === 1 ? parsed : null;
    } catch (error) {
      return null;
    }
  }

  const savedState = readAutosave();
  const lineupStates = savedState && savedState.lineups && typeof savedState.lineups === "object"
    ? savedState.lineups
    : {};
  // Preferencias y gestos del jugador (preselección de mercado, contrato, rol, cesión…).
  const playerStates = savedState && savedState.players && typeof savedState.players === "object"
    ? savedState.players
    : {};
  // Temporada en curso de cada partida (liga, Copa del Rey y Supercopa).
  const seasonStates = savedState && savedState.seasons && typeof savedState.seasons === "object"
    ? savedState.seasons
    : {};
  // Datos de clubes, jugadores, competiciones y cesiones.
  const playerDatabase = window.SUPERMANAGER_PLAYERS && typeof window.SUPERMANAGER_PLAYERS === "object"
    ? window.SUPERMANAGER_PLAYERS
    : {};
  const squadDatabase = window.SUPERMANAGER_SQUADS && typeof window.SUPERMANAGER_SQUADS === "object"
    ? window.SUPERMANAGER_SQUADS
    : {};
  const clubDatabase = window.SUPERMANAGER_CLUBS && typeof window.SUPERMANAGER_CLUBS === "object"
    ? window.SUPERMANAGER_CLUBS
    : {};
  const competitionDatabase = window.SUPERMANAGER_COMPETITIONS && typeof window.SUPERMANAGER_COMPETITIONS === "object"
    ? window.SUPERMANAGER_COMPETITIONS
    : {};
  // Cesiones 2026/27: jugador, club de origen y club de destino (datos de players.js).
  const loanDatabase = {
  "VAL": [
    {"playerId":"342170","toKey":"RAC","toName":"Racing de Santander","fromName":"Valencia"},
    {"playerId":"3314353","toKey":"EIB","toName":"Eibar","fromName":"Valencia"},
    {"playerId":"1002314","toKey":"EXC","toName":"Excelsior","fromName":"Valencia"},
    {"playerId":"3354910","toKey":"VLL","toName":"Real Valladolid","fromName":"Valencia"},
  ],
  "MAL": [
    {"playerId":"992956","toKey":"EST","toName":"CD Estepona","fromName":"Málaga"},
  ],
  "CEL": [
    {"playerId":"3346249","toKey":"AROS","toName":"Arosa SC","fromName":"Celta de Vigo"},
    {"playerId":"950939","toKey":"OVI","toName":"Real Oviedo","fromName":"Celta de Vigo"},
    {"playerId":"950945","toKey":"CAD","toName":"Cádiz","fromName":"Celta de Vigo"},
    {"playerId":"776278","toKey":"MAL","toName":"Málaga","fromName":"Celta de Vigo"},
    {"playerId":"950972","toKey":"LEV","toName":"Levante","fromName":"Celta de Vigo"},
    {"playerId":"xfn","toKey":"LEV","toName":"Levante","fromName":"Celta de Vigo"},
    {"playerId":"186124","toKey":"ESP","toName":"Espanyol","fromName":"Celta de Vigo"},
  ],
  "GET": [
    {"playerId":"338275","toKey":"LEG","toName":"Leganés","fromName":"Getafe"},
    {"playerId":"362863","toKey":"VLOS","toName":"Volos NFC","fromName":"Getafe"},
  ],
  "COM": [
    {"playerId":"194436","toKey":"RAY","toName":"Rayo Vallecano","fromName":"Como"},
    {"playerId":"887406","toKey":"GET","toName":"Getafe","fromName":"Como"},
  ],
  "OL": [
    {"playerId":"148626","toKey":"GET","toName":"Getafe","fromName":"Olympique Lyonnais"},
  ],
  "RMA": [
    {"playerId":"3433580","toKey":"CRI","toName":"CD Coria","fromName":"Real Madrid"},
    {"playerId":"3323705","toKey":"FIO","toName":"Fiorentina","fromName":"Real Madrid"},
  ],
  "ATM": [
    {"playerId":"x1ov","toKey":"HAJ","toName":"Hajduk Split","fromName":"Atlético de Madrid"},
    {"playerId":"200996","toKey":"SLB","toName":"Benfica","fromName":"Atlético de Madrid"},
    {"playerId":"xbe","toKey":"EYU","toName":"Eyüpspor","fromName":"Atlético de Madrid"},
    {"playerId":"150773","toKey":"DEP","toName":"RC Deportivo","fromName":"Atlético de Madrid"},
    {"playerId":"200193","toKey":"ELC","toName":"Elche","fromName":"Atlético de Madrid"},
  ],
  "FCB": [
    {"playerId":"940493","toKey":"ALM","toName":"Almería","fromName":"FC Barcelona"},
    {"playerId":"879165","toKey":"DEP","toName":"RC Deportivo","fromName":"FC Barcelona"},
    {"playerId":"67849","toKey":"AJA","toName":"Ajax","fromName":"FC Barcelona"},
    {"playerId":"355710","toKey":"LIV","toName":"Liverpool","fromName":"FC Barcelona"},
    {"playerId":"3341870","toKey":"VEN","toName":"Venezia","fromName":"FC Barcelona"},
  ],
  "BAY": [
    {"playerId":"950490","toKey":"ESP","toName":"Espanyol","fromName":"Bayern München"},
  ],
  "ATH": [
    {"playerId":"951753","toKey":"WHU","toName":"West Ham United","fromName":"Athletic Club"},
    {"playerId":"3188124","toKey":"ELD","toName":"Eldense","fromName":"Athletic Club"},
    {"playerId":"194498","toKey":"ESP","toName":"Espanyol","fromName":"Athletic Club"},
    {"playerId":"3188012","toKey":"CORD","toName":"Córdoba CF","fromName":"Athletic Club"},
    {"playerId":"3302240","toKey":"EIB","toName":"Eibar","fromName":"Athletic Club"},
    {"playerId":"993497","toKey":"CORD","toName":"Córdoba CF","fromName":"Athletic Club"},
  ],
  "BUN": [
    {"playerId":"827638","toKey":"ESP","toName":"Espanyol","fromName":"Burnley"},
  ],
  "PSG": [
    {"playerId":"3155981","toKey":"ESP","toName":"Espanyol","fromName":"Paris Saint-Germain"},
  ],
  "ZEN": [
    {"playerId":"319043","toKey":"ESP","toName":"Espanyol","fromName":"Zenit"},
  ],
  "ESP": [
    {"playerId":"993032","toKey":"MLL","toName":"Mallorca","fromName":"Espanyol"},
    {"playerId":"393747","toKey":"BUR","toName":"Burgos CF","fromName":"Espanyol"},
    {"playerId":"922231","toKey":"CEU","toName":"AD Ceuta FC","fromName":"Espanyol"},
    {"playerId":"878369","toKey":"MAL","toName":"Málaga","fromName":"Espanyol"},
  ],
  "JUV": [
    {"playerId":"684738","toKey":"ATM","toName":"Atlético de Madrid","fromName":"Juventus"},
  ],
  "VIL": [
    {"playerId":"468129","toKey":"MLL","toName":"Mallorca","fromName":"Villarreal"},
    {"playerId":"3189508","toKey":"CORD","toName":"Córdoba CF","fromName":"Villarreal"},
    {"playerId":"1000293","toKey":"LEV","toName":"Levante","fromName":"Villarreal"},
    {"playerId":"341322","toKey":"BET","toName":"Real Betis","fromName":"Villarreal"},
    {"playerId":"xcn","toKey":"AND","toName":"FC Andorra","fromName":"Villarreal"},
    {"playerId":"3531810","toKey":"GET","toName":"Getafe","fromName":"Villarreal"},
    {"playerId":"xct","toKey":"LEV","toName":"Levante","fromName":"Villarreal"},
    {"playerId":"991500","toKey":"COM","toName":"Como","fromName":"Villarreal"},
  ],
  "LAZ": [
    {"playerId":"1030710","toKey":"LEV","toName":"Levante","fromName":"Lazio"},
  ],
  "B04": [
    {"playerId":"3329042","toKey":"LEV","toName":"Levante","fromName":"Bayer Leverkusen"},
    {"playerId":"3143455","toKey":"RAC","toName":"Racing de Santander","fromName":"Bayer Leverkusen"},
  ],
  "LIV": [
    {"playerId":"631181","toKey":"VAL","toName":"Valencia","fromName":"Liverpool"},
    {"playerId":"3309652","toKey":"LEV","toName":"Levante","fromName":"Liverpool"},
  ],
  "LEV": [
    {"playerId":"xgn","toKey":"VLL","toName":"Real Valladolid","fromName":"Levante"},
    {"playerId":"3212927","toKey":"VLL","toName":"Real Valladolid","fromName":"Levante"},
  ],
  "BHA": [
    {"playerId":"3140009","toKey":"ELC","toName":"Elche","fromName":"Brighton & Hove Albion"},
  ],
  "ELC": [
    {"playerId":"165979","toKey":"ROS","toName":"Rosario Central","fromName":"Elche"},
    {"playerId":"858283","toKey":"MLL","toName":"Mallorca","fromName":"Elche"},
    {"playerId":"3621893","toKey":"DYJ","toName":"Defensa y Justicia","fromName":"Elche"},
    {"playerId":"3506078","toKey":"CEU","toName":"AD Ceuta FC","fromName":"Elche"},
  ],
  "ALA": [
    {"playerId":"xga","toKey":"PEN","toName":"Penafiel","fromName":"Deportivo Alavés"},
    {"playerId":"1026046","toKey":"CORD","toName":"Córdoba CF","fromName":"Deportivo Alavés"},
    {"playerId":"3293757","toKey":"IST","toName":"NK Istra 1961","fromName":"Deportivo Alavés"},
    {"playerId":"919337","toKey":"FER","toName":"Racing Ferrol","fromName":"Deportivo Alavés"},
  ],
  "LEG": [
    {"playerId":"496864","toKey":"MAL","toName":"Málaga","fromName":"Leganés"},
  ],
  "NAP": [
    {"playerId":"346475","toKey":"MAL","toName":"Málaga","fromName":"Napoli"},
  ],
  "EVE": [
    {"playerId":"3218251","toKey":"MAL","toName":"Málaga","fromName":"Everton"},
  ],
  "REN": [
    {"playerId":"3502693","toKey":"RAC","toName":"Racing de Santander","fromName":"Stade Rennais"},
  ],
  "CAG": [
    {"playerId":"3239602","toKey":"RAC","toName":"Racing de Santander","fromName":"Cagliari"},
  ],
  "RAC": [
    {"playerId":"528355","toKey":"OVI","toName":"Real Oviedo","fromName":"Racing de Santander"},
    {"playerId":"xhn","toKey":"AND","toName":"FC Andorra","fromName":"Racing de Santander"},
    {"playerId":"240766","toKey":"CAD","toName":"Cádiz","fromName":"Racing de Santander"},
  ],
  "SEV": [
    {"playerId":"326936","toKey":"RAY","toName":"Rayo Vallecano","fromName":"Sevilla"},
    {"playerId":"xc2","toKey":"ARI","toName":"Aris Thessaloniki","fromName":"Sevilla"},
  ],
  "GNK": [
    {"playerId":"374257","toKey":"RAY","toName":"Rayo Vallecano","fromName":"KRC Genk"},
  ],
  "ROM": [
    {"playerId":"206978","toKey":"DEP","toName":"RC Deportivo","fromName":"AS Roma"},
    {"playerId":"347675","toKey":"RAY","toName":"Rayo Vallecano","fromName":"AS Roma"},
  ],
  "RAY": [
    {"playerId":"994034","toKey":"FER","toName":"Racing Ferrol","fromName":"Rayo Vallecano"},
  ],
  "DEP": [
    {"playerId":"681139","toKey":"BOC","toName":"VfL Bochum","fromName":"RC Deportivo"},
    {"playerId":"xix","toKey":"HUE","toName":"Huesca","fromName":"RC Deportivo"},
    {"playerId":"xif","toKey":"PEN","toName":"Penafiel","fromName":"RC Deportivo"},
    {"playerId":"951549","toKey":"AROS","toName":"Arosa SC","fromName":"RC Deportivo"},
    {"playerId":"xio","toKey":"AIN","toName":"Al-Ain","fromName":"RC Deportivo"},
  ],
  "BET": [
    {"playerId":"3256604","toKey":"CAD","toName":"Cádiz","fromName":"Real Betis"},
  ],
  "CHE": [
    {"playerId":"3143446","toKey":"RSO","toName":"Real Sociedad","fromName":"Chelsea"},
  ],
  "RSO": [
    {"playerId":"3315396","toKey":"AMO","toName":"SD Amorebieta","fromName":"Real Sociedad"},
    {"playerId":"xbp","toKey":"FEY","toName":"Feyenoord","fromName":"Real Sociedad"},
    {"playerId":"951500","toKey":"OVI","toName":"Real Oviedo","fromName":"Real Sociedad"},
    {"playerId":"3363018","toKey":"AMO","toName":"SD Amorebieta","fromName":"Real Sociedad"},
  ],
  "AVL": [
    {"playerId":"1017780","toKey":"GET","toName":"Getafe","fromName":"Aston Villa"},
  ],
  "MUN": [
    {"playerId":"251267","toKey":"CEL","toName":"Celta de Vigo","fromName":"Manchester United"},
  ],
  "STE": [
    {"playerId":"908462","toKey":"SEV","toName":"Sevilla","fromName":"Saint-Étienne"},
  ],
  "LIL": [
    {"playerId":"652878","toKey":"SEV","toName":"Sevilla","fromName":"Lille"},
  ],
  "MIL": [
    {"playerId":"465836","toKey":"SEV","toName":"Sevilla","fromName":"AC Milan"},
  ],
  "OLY": [
    {"playerId":"182105","toKey":"VAL","toName":"Valencia","fromName":"Olympiacos"},
  ],
  "IPS": [
    {"playerId":"3148040","toKey":"VAL","toName":"Valencia","fromName":"Ipswich Town"},
  ],
};
  const laLigaTeamOrder = Array.isArray(window.SUPERMANAGER_LALIGA_TEAM_ORDER)
    ? window.SUPERMANAGER_LALIGA_TEAM_ORDER
    : [];

  const laLigaPlayerData = {};
  Object.entries(squadDatabase).forEach(([teamKey, ids]) => {
    if (!Array.isArray(ids)) return;
    laLigaPlayerData[teamKey] = ids
      .map((id) => playerDatabase[id])
      .filter(Boolean);
  });

  const laLigaLoanData = {};
  Object.entries(loanDatabase).forEach(([fromKey, records]) => {
    if (!Array.isArray(records)) return;
    laLigaLoanData[fromKey] = records
      .map((record) => {
        const player = record && playerDatabase[record.playerId];
        return player ? { ...record, player } : null;
      })
      .filter(Boolean);
  });

  const laLigaIncomingByTeam = {};
  Object.entries(laLigaLoanData).forEach(([fromKey, records]) => {
    records.forEach((record) => {
      if (!record || !record.player || !record.toKey) return;
      if (!Array.isArray(laLigaPlayerData[record.toKey])) return;
      const incoming = {
        ...record.player,
        loanedInFrom: record.fromName || ""
      };
      (laLigaIncomingByTeam[record.toKey] || (laLigaIncomingByTeam[record.toKey] = [])).push(incoming);
    });
  });

  // Club que dirige el usuario (se necesita antes de que exista currentGameData).
  let userClub = "";

  /* ---------- Entrenamiento y progresión ---------- */
  const TRAIN_MAX = 20;

  // Años transcurridos desde la primera temporada (2026/27): los jugadores cumplen años.
  function seasonsElapsed() {
    const year = parseInt(String((seasonStates[userClub] || {}).season || ""), 10);
    return Number.isFinite(year) ? Math.max(0, year - 2026) : 0;
  }

  // Desarrollo de los rivales y retiradas de la partida en curso.
  function careerWorld(season = seasonStates[userClub]) {
    if (!season) return { dev: {}, retiring: {}, retired: {} };
    return season.world || (season.world = { dev: {}, retiring: {}, retired: {} });
  }

  function withDevelopment(player, dev, years) {
    const delta = Number(dev && dev.delta) || 0;
    const copy = { ...player };
    if (years && Number(copy.birthYear)) copy.birthYear = Number(copy.birthYear) - years;
    if (delta) {
      copy.rating = Math.max(40, Math.min(99, (Number(player.rating) || 50) + delta));
      if (Number(player.potential)) copy.potential = Math.max(Number(player.potential), copy.rating);
      if (Number(player.value)) copy.value = Math.round(player.value * Math.pow(1.12, delta) / 10000) * 10000;
    }
    copy.trend = Number(dev && dev.net) || 0;
    copy.retiring = Boolean(careerWorld().retiring[player.id]);
    return copy;
  }

  const worldPlayer = (player) => (
    player.movedIn ? player : withDevelopment(player, careerWorld().dev[player.id], seasonsElapsed())
  );

  // Jugador del usuario con su edad y nivel de la temporada actual (la base de datos no se modifica).
  function developedPlayer(player) {
    return withDevelopment(player, (playerStates[`${userClub}|${player.name}`] || {}).dev, seasonsElapsed());
  }

  // Jugadores del usuario vendidos o cedidos al club indicado.
  function movedInPlayers(teamKey) {
    const own = clubDatabase[userClub] && clubDatabase[userClub].key;
    if (!own || own === teamKey) return [];
    const prefix = `${userClub}|`;
    return [...(laLigaPlayerData[own] || []), ...(laLigaIncomingByTeam[own] || [])].flatMap((player) => {
      const state = playerStates[prefix + player.name];
      if (!state || !(state.loanedByUser || state.sold)) return [];
      const destination = state.loanedByUser ? state.loanedOutTo : state.soldTo || soldDestination(player.name);
      if (!clubDatabase[destination] || clubDatabase[destination].key !== teamKey) return [];
      return [{ ...developedPlayer(player), movedIn: true, loanedInFrom: state.loanedByUser ? userClub : "" }];
    });
  }

  // Ventas de partidas anteriores: el destino solo consta en el buzón.
  function soldDestination(name) {
    for (const season of Object.values(seasonStates)) {
      const offer = ((season && season.inbox) || []).find((item) => (
        item.player === name && item.kind === "transfer" && item.status === "accepted"
      ));
      if (offer) return offer.from;
    }
    return "";
  }

  function getLaLigaLoanRecords(teamKey) {
    return teamKey && Array.isArray(laLigaLoanData[teamKey]) ? laLigaLoanData[teamKey] : [];
  }

  function getLaLigaSquadByKey(teamKey) {
    const baseSquad = teamKey && laLigaPlayerData[teamKey];
    if (!Array.isArray(baseSquad) || !baseSquad.length) return null;
    const outgoingIds = new Set(
      getLaLigaLoanRecords(teamKey)
        .map((record) => record && record.player ? record.player.id : "")
        .filter(Boolean)
    );
    const players = baseSquad
      .filter((player) => !outgoingIds.has(player.id))
      .map((player) => ({ ...player }));
    (laLigaIncomingByTeam[teamKey] || []).forEach((incoming) => {
      const existing = players.find((player) => player.id === incoming.id);
      if (existing) {
        if (!existing.loanedInFrom) existing.loanedInFrom = incoming.loanedInFrom;
        return;
      }
      players.push({ ...incoming });
    });
    movedInPlayers(teamKey).forEach((incoming) => {
      if (!players.some((player) => player.id === incoming.id)) players.push(incoming);
    });
    const own = clubDatabase[userClub] && clubDatabase[userClub].key;
    const squad = players;
    // El desarrollo solo cambia a los jugadores del usuario; la edad avanza para todos.
    const retired = careerWorld().retired;
    return squad.filter((player) => !retired[player.id])
      .map((player) => (teamKey === own && !player.movedIn ? developedPlayer(player) : worldPlayer(player)));
  }

  function migrateSavedTeamNames() {
    if (!savedState) return;
    if (Array.isArray(savedState.saves)) {
      savedState.saves.forEach((save) => {
        if (save && LEGACY_TEAM_NAMES[save.club]) {
          save.club = LEGACY_TEAM_NAMES[save.club];
        }
      });
    }
    Object.keys(seasonStates).forEach((key) => {
      const nextKey = LEGACY_TEAM_NAMES[key] || key;
      const migrated = migrateTeamNamesDeep(seasonStates[key]);
      if (nextKey === key) {
        seasonStates[key] = migrated;
        return;
      }
      if (!seasonStates[nextKey]) seasonStates[nextKey] = migrated;
      delete seasonStates[key];
    });
    Object.keys(lineupStates).forEach((key) => {
      const nextKey = LEGACY_TEAM_NAMES[key] || key;
      if (nextKey === key) return;
      if (!lineupStates[nextKey]) lineupStates[nextKey] = lineupStates[key];
      delete lineupStates[key];
    });
    Object.keys(playerStates).forEach((key) => {
      const separator = key.indexOf("|");
      if (separator <= 0) return;
      const mappedClub = LEGACY_TEAM_NAMES[key.slice(0, separator)];
      if (!mappedClub) return;
      const nextKey = `${mappedClub}${key.slice(separator)}`;
      if (!playerStates[nextKey]) playerStates[nextKey] = playerStates[key];
      delete playerStates[key];
    });
  }

  migrateSavedTeamNames();

  /* ---------- Partidas guardadas ---------- */
  const saves = [];

  if (savedState && Array.isArray(savedState.saves)) {
    const restoredSaves = savedState.saves.filter((save) => (
      save
      && typeof save.club === "string"
      // La partida de ejemplo antigua de Pogoń no debe reaparecer en una instalación nueva.
      && !(save.club === "Pogoń Siedlce" && save.crest === "pogon" && !save.source)
    ));
    saves.splice(0, saves.length, ...restoredSaves);
  }
  saves.forEach((save) => {
    const club = save && save.club ? clubDatabase[save.club] : null;
    if (!club || !save.crest || typeof save.crest !== "object") return;
    if (club.crest) save.crest.logo = club.crest;
  });

  /* ---------- Datos de cada club (tabla del usuario) ---------- */
  // [entrenamiento 1-20, cantera 1-20 (aún sin uso), presupuesto de fichajes en millones, formación]
  const CLUB_PLAN = {
    "Real Madrid": [20, 17, 130, "4-2-3-1"],
    "Atlético de Madrid": [19, 15, 85, "4-4-2"],
    "FC Barcelona": [19, 20, 40, "4-2-3-1"],
    "Villarreal": [18, 18, 35, "4-4-2"],
    "Real Sociedad": [17, 19, 30, "4-2-3-1"],
    "Athletic Club": [17, 20, 28, "4-2-3-1"],
    "Real Betis": [16, 15, 18, "4-2-3-1"],
    "Sevilla": [16, 15, 14, "4-2-3-1"],
    "Celta de Vigo": [14, 18, 12, "3-4-3"],
    "Valencia": [15, 17, 10, "4-4-2"],
    "Osasuna": [14, 17, 9, "4-2-3-1"],
    "Getafe": [14, 11, 9, "4-4-2"],
    "Espanyol": [14, 18, 7, "4-4-2"],
    "Deportivo Alavés": [13, 13, 6, "4-2-3-1"],
    "Rayo Vallecano": [11, 13, 6, "4-2-3-1"],
    "RC Deportivo": [14, 16, 5.5, "4-2-3-1"],
    "Levante": [13, 15, 4.5, "4-2-3-1"],
    "Málaga": [13, 16, 4, "4-2-3-1"],
    "Elche": [13, 12, 4, "4-2-3-1"],
    "Racing de Santander": [12, 15, 3.5, "4-2-3-1"]
  };
  const clubPlan = (name) => CLUB_PLAN[name] || [10, 10, 5, "4-3-3"];
  const transferBudget = (name) => clubPlan(name)[2] * 1000000;

  /* ---------- Equipos de LaLiga ( Paso 3 ) ---------- */
  const teams = laLigaTeamOrder.map((name) => {
    const club = clubDatabase[name] || {};
    return {
      name,
      logo: club.crest || "",
      media: 0,
      players: 0,
      cost: Number(club.cost) || 0,
      dbKey: club.key || ""
    };
  });

  // El recuento y la media salen de la plantilla real; el coste y el escudo se mantienen.
  function refreshTeamMedia() {
    teams.forEach((team) => {
      const squad = getLaLigaSquadByKey(team.dbKey);
      if (!Array.isArray(squad) || squad.length === 0) return;
      team.players = squad.length;
      const topRatings = squad
        .map((player) => Number(player.rating) || 0)
        .sort((first, second) => second - first)
        .slice(0, 11);
      team.media = Math.round(topRatings.reduce((total, rating) => total + rating, 0) / topRatings.length);
    });
  }
  refreshTeamMedia();

  /* ---------- Ligas jugables ( Paso 4 ) ---------- */
  const leagues = [
    { code: "ES", country: "España", competition: "LaLiga EA Sports", note: "Principal", required: true, active: true },
    { code: "EN", country: "Inglaterra", competition: "Premier League", required: false, active: true },
    { code: "IT", country: "Italia", competition: "Serie A", required: false, active: true },
    { code: "DE", country: "Alemania", competition: "Bundesliga", required: false, active: true },
    { code: "FR", country: "Francia", competition: "Ligue 1", required: false, active: true },
    { code: "PT", country: "Portugal", competition: "Liga Portugal", required: false, active: false },
    { code: "NL", country: "Países Bajos", competition: "Eredivisie", required: false, active: false }
  ];

  if (savedState && savedState.leagues && typeof savedState.leagues === "object") {
    leagues.forEach((league) => {
      if (typeof savedState.leagues[league.code] === "boolean") league.active = savedState.leagues[league.code];
    });
  }

  /* ---------- Crestas ---------- */
  const SHIELD_PATH = "M60 5C45 13 28 16 12 16V62C12 95 32 117 60 132C88 117 108 95 108 62V16C92 16 75 13 60 5Z";

  function pogonCrest(uid) {
    return `
      <svg viewBox="0 0 120 136" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Escudo del Pogoń Siedlce">
        <defs>
          <clipPath id="shield-${uid}"><path d="${SHIELD_PATH}" /></clipPath>
        </defs>
        <path d="${SHIELD_PATH}" fill="#c20e27" stroke="#e6b545" stroke-width="5" />
        <g clip-path="url(#shield-${uid})">
          <text x="60" y="29" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="16.5" font-weight="800" letter-spacing="-0.4" fill="#f4cd62">POGOŃ</text>
          <g fill="#ffffff" transform="translate(26 31) scale(0.85)">
            <path d="M18 55C5 51 2 35 9 22C12 30 15 36 23 41Z" />
            <path d="M9 22C4 17 4 9 8 5C12 10 15 15 17 21Z" />
            <path d="M18 46C12 55 12 67 18 77L30 77L28 58Z" />
            <path d="M38 49L36 75L48 77L50 51Z" />
            <path d="M20 29C28 19 46 19 56 29L58 51C50 59 30 59 22 51Z" />
            <path d="M54 31C64 25 72 25 78 29L84 39L76 45C70 39 64 39 58 43Z" />
            <path d="M56 41C62 47 66 55 64 64L56 66C56 55 52 49 48 45Z" />
            <path d="M67 2L71 9L78 7L77 15L84 18L77 22L79 30L71 28L67 34L63 28L55 30L57 22L50 18L57 14L56 7L63 9Z" />
            <circle cx="67" cy="18" r="9.5" />
            <path d="M75 20L88 18L82 28L75 28Z" />
          </g>
          <rect x="0" y="101" width="120" height="27" fill="#e6b545" />
          <text x="60" y="118" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="9.5" font-weight="800" letter-spacing="0.4" fill="#a70d24">SIEDLCE</text>
        </g>
      </svg>`;
  }

  function genericCrest(crest, uid) {
    return `
      <svg viewBox="0 0 120 136" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Escudo del club">
        <defs>
          <clipPath id="shield-${uid}"><path d="${SHIELD_PATH}" /></clipPath>
        </defs>
        <path d="${SHIELD_PATH}" fill="${crest.primary}" stroke="${crest.secondary}" stroke-width="5" />
        <g clip-path="url(#shield-${uid})">
          <rect x="0" y="0" width="120" height="31" fill="${crest.secondary}" />
          <text x="60" y="22" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="800" letter-spacing="1" fill="${crest.primary}">${crest.initials}</text>
          <path d="M0 136L120 46V78L0 136Z" fill="${crest.secondary}" opacity=".18" />
          <rect x="0" y="113" width="120" height="23" fill="${crest.secondary}" />
          <path d="M46 124.5 60 119l14 5.5-14 5.5Z" fill="${crest.primary}" opacity=".7" />
        </g>
      </svg>`;
  }

  /* ---------- Render ---------- */
  const cardsEl = document.getElementById("cards");
  const dotsEl = document.getElementById("pagerDots");
  const pageNow = document.getElementById("pageNow");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const toastEl = document.getElementById("toast");
  const deleteModal = document.getElementById("deleteModal");
  const deleteClubName = document.getElementById("deleteClubName");
  const newGameScreen = document.getElementById("newGameScreen");
  const leagueScreen = document.getElementById("leagueScreen");
  const clubScreen = document.getElementById("clubScreen");
  const playableScreen = document.getElementById("playableScreen");
  const leagueListEl = document.getElementById("leagueList");
  const selectAllLeaguesBtn = document.getElementById("selectAllLeagues");
  const selectAllLeaguesLabel = document.getElementById("selectAllLeaguesLabel");
  const simSummaryEl = document.getElementById("simSummary");
  const simSpeedEl = document.getElementById("simSpeed");
  const simBarFill = document.getElementById("simBarFill");
  const simBarTrack = document.getElementById("simBarTrack");
  const teamSummaryCrest = document.getElementById("teamSummaryCrest");
  const teamSummaryName = document.getElementById("teamSummaryName");
  const teamSummaryFlag = document.getElementById("teamSummaryFlag");
  const teamListEl = document.getElementById("teamList");
  const teamEmpty = document.getElementById("teamEmpty");
  const teamSearch = document.getElementById("teamSearch");
  const gameScreen = document.getElementById("gameScreen");
  const gamePlayButton = document.getElementById("gamePlay");
  const gamePlayDefaultMarkup = gamePlayButton ? gamePlayButton.innerHTML : "";
  const gameCalendarButton = document.getElementById("gameCalendarButton");
  const calendarModal = document.getElementById("calendarModal");
  const calendarBackdrop = document.getElementById("calendarBackdrop");
  const calendarClose = document.getElementById("calendarClose");
  const calendarPrev = document.getElementById("calendarPrev");
  const calendarNext = document.getElementById("calendarNext");
  const calendarMonth = document.getElementById("calendarMonth");
  const calendarGrid = document.getElementById("calendarGrid");
  const calendarDetail = document.getElementById("calendarDetail");
  const lineupScreen = document.getElementById("lineupScreen");
  const gameMenuModal = document.getElementById("gameMenuModal");
  const gameMenuStay = document.getElementById("gameMenuStay");
  const gameMenuExit = document.getElementById("gameMenuExit");
  const gameMenuBackdrop = document.getElementById("gameMenuBackdrop");
  const h2hModal = document.getElementById("h2hModal");
  const h2hBackdrop = document.getElementById("h2hBackdrop");
  const h2hClose = document.getElementById("h2hClose");
  const h2hTitle = document.getElementById("h2hTitle");
  const h2hSummary = document.getElementById("h2hSummary");
  const h2hList = document.getElementById("h2hList");
  const h2hListWrap = document.getElementById("h2hListWrap");
  const h2hTotal = document.getElementById("h2hTotal");
  const lineupMatchInfo = document.getElementById("lineupMatchInfo");
  const captainModal = document.getElementById("captainModal");
  const captainBackdrop = document.getElementById("captainBackdrop");
  const captainClose = document.getElementById("captainClose");
  const captainList = document.getElementById("captainList");
  const formationModal = document.getElementById("formationModal");
  const formationList = document.getElementById("formationList");
  document.getElementById("formationClose")?.addEventListener("click", closeFormationPicker);
  document.getElementById("formationBackdrop")?.addEventListener("click", closeFormationPicker);
  formationList?.addEventListener("click", (event) => {
    const option = event.target.closest("[data-formation]");
    if (option) selectFormation(option.dataset.formation);
  });
  const playerModal = document.getElementById("playerModal");
  const playerBackdrop = document.getElementById("playerBackdrop");
  const playerSheet = document.getElementById("playerSheet");
  const playerBack = document.getElementById("playerBack");
  const playerPreselect = document.getElementById("playerPreselect");
  const playerScroll = document.getElementById("playerScroll");
  const playerContent = document.getElementById("playerContent");
  const playerActions = document.getElementById("playerActions");
  const contractSheet = document.getElementById("contractSheet");
  const contractBack = document.getElementById("contractBack");
  const contractBudget = document.getElementById("contractBudget");
  const contractContent = document.getElementById("contractContent");
  const contractFooter = document.getElementById("contractFooter");
  const contractScroll = document.getElementById("contractScroll");
  const bonusBackdrop = document.getElementById("bonusBackdrop");
  const bonusSheet = document.getElementById("bonusSheet");
  const bonusClose = document.getElementById("bonusClose");
  const bonusContent = document.getElementById("bonusContent");
  const bonusScroll = document.getElementById("bonusScroll");
  const bonusModeTag = document.getElementById("bonusModeTag");
  const bonusAccept = document.getElementById("bonusAccept");
  const matchModal = document.getElementById("matchModal");
  const matchBackdrop = document.getElementById("matchBackdrop");
  const matchSheet = document.getElementById("matchSheet");
  const matchClose = document.getElementById("matchClose");
  const matchTitle = document.getElementById("matchTitle");
  const matchClock = document.getElementById("matchClock");
  const matchBoard = document.getElementById("matchBoard");
  const matchFeedWrap = document.getElementById("matchFeedWrap");
  const matchFeed = document.getElementById("matchFeed");
  const matchPause = document.getElementById("matchPause");
  const matchSkip = document.getElementById("matchSkip");
  const [matchDay, matchLive, matchDots, matchBall, matchGoal, matchDominance, matchSubs, matchSpeed] =
    ["matchDay", "matchLive", "matchDots", "matchBall", "matchGoal", "matchDominance", "matchSubs", "matchSpeed"]
      .map((id) => document.getElementById(id));
  const leagueCountryModal = document.getElementById("leagueCountryModal");
  const leagueCountryBackdrop = document.getElementById("leagueCountryBackdrop");
  const leagueCountryClose = document.getElementById("leagueCountryClose");
  const leagueCountryButton = document.getElementById("leagueCountryButton");
  const leagueCountryList = document.getElementById("leagueCountryList");
  const leagueRankModal = document.getElementById("leagueRankModal");
  const leagueRankBackdrop = document.getElementById("leagueRankBackdrop");
  const leagueRankClose = document.getElementById("leagueRankClose");
  const leagueRankTitle = document.getElementById("leagueRankTitle");
  const leagueRankCards = document.getElementById("leagueRankCards");
  const leagueRankList = document.getElementById("leagueRankList");
  const leagueRankScroll = document.getElementById("leagueRankScroll");
  const traitTooltip = document.getElementById("traitTooltip");
  const traitTooltipName = document.getElementById("traitTooltipName");
  const traitTooltipDesc = document.getElementById("traitTooltipDesc");
  const screenEl = document.getElementById("screen");
  const menuParts = [
    document.querySelector(".profile"),
    document.querySelector(".content"),
    document.querySelector(".bottom-nav")
  ];
  let newGameReturnFocus = null;
  const restoredTeamIndex = savedState && Number.isInteger(savedState.selectedTeamIndex) ? savedState.selectedTeamIndex : 0;
  let selectedTeamIndex = restoredTeamIndex >= 0 && restoredTeamIndex < teams.length ? restoredTeamIndex : 0;
  let currentGameData = null;
  let gameReturnFocus = null;
  let gameMenuReturnFocus = null;
  let calendarReturnFocus = null;
  let calendarState = null;
  let lineupReturnFocus = null;
  let h2hReturnFocus = null;
  let currentLineupData = null;
  let lineupDrag = null;
  let lineupCloseTimer = null;
  let captainReturnFocus = null;
  let suppressLineupClickUntil = 0;
  let currentPlayerDetail = null;
  let playerReturnFocus = null;
  let playerActiveTab = "resumen";
  let contractDraft = null;
  let contractBonusDraft = null;
  let bonusReturnFocus = null;
  let contractSheetAnimationTimer = null;
  let playerSheetAnimationTimer = null;
  let activeTraitTrigger = null;
  let matchReturnFocus = null;
  let matchState = null;
  let matchTimer = null;
  // Por defecto, la plantilla se ordena por posición de portero a delantero.
  let squadSort = { key: "position", direction: "desc" };
  let squadListView = "squad";
  let currentGameSection = "Inicio";
  let leagueTab = "standings";
  let leagueTeamFilter = "";
  let leagueCountryCode = "";
  let leagueCompetitionId = "";
  let leagueCupRound = null;
  let leagueRoundView = null;
  let leagueRankingMode = "scorers";
  let currentLeagueContext = null;
  let worldRankingCache = null;
  let leagueCountryReturnFocus = null;
  let leagueRankReturnFocus = null;
  let sectionTransitionTimer = null;
  let squadViewTransitionTimer = null;
  let valueChartPress = null;

  // Banderas SVG del proyecto (lienzo 30 x 20, sin imágenes externas)
  const countryFlag = document.getElementById("countryFlag");
  const mapTooltipFlag = document.getElementById("mapTooltipFlag");
  const clubCountryFlag = document.getElementById("clubCountryFlag");
  if (typeof flagSVG === "function") {
    if (countryFlag) countryFlag.innerHTML = flagSVG("ES", 24);
    if (mapTooltipFlag) mapTooltipFlag.innerHTML = flagSVG("ES", 16);
    if (clubCountryFlag) clubCountryFlag.innerHTML = flagSVG("ES", 18);
  }

  const exportIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" /></svg>`;
  const importIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" /></svg>`;
  const arrowRightIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>`;
  const transferListIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15" /><path d="m15 4 4 4-4 4" /><path d="M20 16H5" /><path d="m9 12-4 4 4 4" /></svg>`;
  const cedibleListIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 6 6v4" /></svg>`;
  const loanOutIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>`;
  const loanInIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5" /><path d="m11 6-6 6 6 6" /></svg>`;
  const plusIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>`;
  const lockIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>`;
  const eyeIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 12S5.8 5 12 5s9.8 7 9.8 7-3.6 7-9.8 7-9.8-7-9.8-7Z" /><circle cx="12" cy="12" r="3" /></svg>`;
  const trashIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>`;
  const teamCoinIcon = `<svg class="team-cost-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f3bf3b" /><circle cx="12" cy="12" r="7.6" fill="#f8d264" /><path d="m12 7.2 1.35 2.85 3.1.45-2.25 2.2.54 3.1L12 14.35 9.26 15.8l.54-3.1-2.25-2.2 3.1-.45Z" fill="#e0a619" /></svg>`;
  const injuryNoticeIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>`;
  const squadNoticeIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>`;
  const ballIcon = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.93 17.12L16.13 15.76L17.59 11.39L19 10.92L20 11.67C20 11.7 20 11.75 20 11.81C20 11.88 20.03 11.94 20.03 12C20.03 13.97 19.37 15.71 18.06 17.21L16.93 17.12M9.75 15L8.38 10.97L12 8.43L15.62 10.97L14.25 15H9.75M12 20.03C11.12 20.03 10.29 19.89 9.5 19.61L8.81 18.1L9.47 17H14.58L15.19 18.1L14.5 19.61C13.71 19.89 12.88 20.03 12 20.03M5.94 17.21C5.41 16.59 4.95 15.76 4.56 14.75C4.17 13.73 3.97 12.81 3.97 12C3.97 11.94 4 11.88 4 11.81C4 11.75 4 11.7 4 11.67L5 10.92L6.41 11.39L7.87 15.76L7.07 17.12L5.94 17.21M11 5.29V6.69L7 9.46L5.66 9.04L5.24 7.68C5.68 7 6.33 6.32 7.19 5.66S8.87 4.57 9.65 4.35L11 5.29M14.35 4.35C15.13 4.57 15.95 5 16.81 5.66C17.67 6.32 18.32 7 18.76 7.68L18.34 9.04L17 9.47L13 6.7V5.29L14.35 4.35M4.93 4.93C3 6.89 2 9.25 2 12S3 17.11 4.93 19.07 9.25 22 12 22 17.11 21 19.07 19.07 22 14.75 22 12 21 6.89 19.07 4.93 14.75 2 12 2 6.89 3 4.93 4.93Z" /></svg>`;
  const bootIcon = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 8C20.76 8 20.53 8 20.3 8L20.25 7.97C18.14 7.84 16.38 7.17 15.53 6.23L14 7C13.95 7.1 13.89 7.19 13.84 7.28C14.55 7.89 15 8.65 15 9.5C15 9.83 14.91 10.14 14.79 10.45L12.92 8.58C12.7 8.83 12.47 9.07 12.22 9.29L14.25 11.32C14.04 11.57 13.8 11.79 13.5 12L11.43 9.91C11.14 10.11 10.85 10.28 10.55 10.45L12.58 12.5C12.25 12.63 11.89 12.74 11.5 12.82L9.59 10.91C9.25 11.05 8.91 11.18 8.56 11.29L10.26 13C10.17 13 10.09 13 10 13C8.5 13 7.2 12.54 6.28 11.82C5.46 11.95 4.68 12 4 12C2 12 2 15 2 15V15C2 16.11 2.89 17 4 17H4V18C4 18.55 4.45 19 5 19S6 18.55 6 18V17H7V18C7 18.55 7.45 19 8 19S9 18.55 9 18V17H10V18C10 18.55 10.45 19 11 19S12 18.55 12 18V17H15V18C15 18.55 15.45 19 16 19S17 18.55 17 18V17H18V18C18 18.55 18.45 19 19 19S20 18.55 20 18V17H21C21 17 22 17 22 12.5C22 9 21 8 21 8Z" /></svg>`;

  const trophyIcon = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.2 3h9.6v5.8a4.8 4.8 0 0 1-3.8 4.7v2h2.8c.7 0 1.2.5 1.2 1.1v1.6c0 .6-.5 1.1-1.2 1.1H8.2c-.7 0-1.2-.5-1.2-1.1v-1.6c0-.6.5-1.1 1.2-1.1H11v-2a4.8 4.8 0 0 1-3.8-4.7V3Zm-2.9 1.4h1.8v4.1A3.3 3.3 0 0 1 4.3 5.7V4.4Zm15.4 0H21v1.3a3.3 3.3 0 0 1-2.8 2.8V4.4Z" /><path d="M9 20h6v1.6H9z" /></svg>`;
  const stadiumIcon = `<svg class="stadium-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 2h1.4v9H3zM19.6 2H21v9h-1.4zM4.4 2l4.6 1.8-4.6 1.8zM19.6 2 15 3.8l4.6 1.8z"/><path fill-rule="evenodd" d="M12 7.5c6.1 0 11 1.9 11 4.3v6.4c0 2.4-4.9 4.3-11 4.3S1 20.6 1 18.2v-6.4c0-2.4 4.9-4.3 11-4.3Zm0 1.8c-4.8 0-8.6 1.2-8.6 2.6s3.8 2.6 8.6 2.6 8.6-1.2 8.6-2.6-3.8-2.6-8.6-2.6ZM3.5 15v3.2l2 .8V16zm4 1.5v3.1l2.2.4v-3.1zm6.8.4V20l2.2-.4v-3.1zm4.2-.9v3l2-.8V15z"/></svg>`;
  const medalIcon = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m7.2 2 3.3 5.2h3L10.2 2H7.2Zm7 0h3l-2.5 4.1h-3L14.2 2Z" opacity=".7" /><circle cx="12" cy="15" r="5.6" /><path d="m12 11.5 1.05 2.15 2.35.34-1.7 1.66.4 2.35L12 16.9l-2.1 1.1.4-2.35-1.7-1.66 2.35-.34L12 11.5Z" fill="#ffffff" /></svg>`;
  const newGameCardHtml = `
    <article class="save-card new-game-card" aria-label="Nueva partida">
      <div class="new-game-icon">${plusIcon}</div>
      <h2 class="new-game-title">Nueva partida</h2>
      <p class="new-game-desc">Elige un club y comienza tu carrera como mánager</p>
      <span class="new-game-mode">Modo carrera</span>
      <div class="save-actions new-game-actions">
        <button class="btn-primary" type="button" data-action="start">
          Empezar partida ${arrowRightIcon}
        </button>
        <button class="btn-secondary" type="button" data-action="import">
          ${importIcon} Importar partida
        </button>
      </div>
    </article>`;

  function buildPogonGameData() {
    return {
      club: "Pogoń Siedlce",
      crestHtml: pogonCrest("game-header"),
      media: 56,
      standing: "15º",
      league: "I Liga",
      matchday: "Jornada 9",
      stageLabel: "Jornada 9",
      awayStanding: "3º",
      awayMedia: 57,
      date: "17 Oct 2026",
      homeName: "Pogoń",
      homeCrestHtml: pogonCrest("game-home"),
      awayName: "Chrobry Głogów",
      awayShort: "Chrobry",
      awayCrestHtml: clubCrestMarkup("Chrobry Głogów"),
      matchdayShort: "J9",
      matchLeague: "I Liga",
      venue: "Local",
      time: "18:00",
      homeForm: [],
      awayForm: [],
      trust: 84,
      objective: "Permanencia",
      budget: "€12,923,063",
      budgetNote: "Salarios al día · €215K libres",
      notices: [
        { kind: "injury", title: "Nikodem Zielonka lesionado · 3 días", subtitle: "Baja médica (Esguince)" },
        { kind: "squad", title: "Plantilla: 29/30 jugadores · Mercado abierto", subtitle: "Inscripciones permitidas" }
      ]
    };
  }

  function buildNewGameData(team, teamIndex) {
    const index = Number.isInteger(teamIndex) && teamIndex >= 0 ? teamIndex : Math.max(0, teams.indexOf(team));
    const opponent = teams[(index + 1) % teams.length] || teams[0];
    const trust = Math.min(94, Math.max(58, Math.round(58 + team.media * 0.3)));
    const budget = Math.round(transferBudget(team.name) / 0.75) + Object.entries(playerStates)
      .filter(([key]) => key.startsWith(`${team.name}|`))
      .reduce((sum, [, state]) => sum + (Number(state && state.loanIncome) || 0), 0)
      + (seasonStates[team.name]?.stadium?.net || 0)
      - (seasonStates[team.name]?.finance?.shift || 0);
    const free = Math.round(team.cost * 0.55);
    return {
      club: team.name,
      dbKey: team.dbKey || "",
      usesRealSquad: Boolean(team.dbKey && getLaLigaSquadByKey(team.dbKey) && getLaLigaSquadByKey(team.dbKey).length),
      crestHtml: `<img src="${team.logo}" alt="">`,
      media: team.media,
      standing: "1º",
      league: "LaLiga EA Sports",
      matchday: "Jornada 1",
      stageLabel: "Jornada 1",
      awayStanding: `${Math.min(20, Math.max(2, index + 3))}º`,
      awayMedia: opponent.media,
      date: "17 Oct 2026",
      homeName: team.name,
      homeCrestHtml: `<img src="${team.logo}" alt="">`,
      awayName: opponent.name,
      awayShort: opponent.name,
      awayCrestHtml: `<img src="${opponent.logo}" alt="">`,
      matchdayShort: "J1",
      matchLeague: "LaLiga EA Sports",
      venue: "Local",
      time: "18:00",
      homeForm: [],
      awayForm: [],
      trust,
      objective: team.media >= 82 ? "Clasificar a Europa" : "Permanencia",
      budget: `€${budget.toLocaleString("en-US")}`,
      budgetNote: `Salarios al día · €${free}K libres`,
      notices: [
        { kind: "injury", title: "Parte médico: 1 jugador en duda", subtitle: "Baja médica (Molestias)" },
        { kind: "squad", title: `Plantilla: ${team.players}/${team.players + 1} jugadores · Mercado abierto`, subtitle: "Inscripciones permitidas" }
      ]
    };
  }

  const lineupSurnames = [
    "García", "Martínez", "López", "Sánchez", "Pérez", "Gómez",
    "Ruiz", "Torres", "Navarro", "Moreno", "Jiménez", "Díaz",
    "Álvarez", "Romero", "Alonso", "Gutiérrez", "Domínguez", "Vázquez",
    "Serrano", "Blanco", "Molina", "Morales", "Ortega", "Delgado",
    "Castro", "Ortiz", "Rubio", "Marín", "Sanz", "Iglesias", "Medina"
  ];
  const pogonReserveSurnames = [
    "M. Olszewski", "P. Cieślak", "A. Wrona", "K. Bednarek", "T. Grabowski",
    "J. Sroka", "D. Woźniak", "R. Pawlik", "S. Wilk", "P. Sobczak", "M. Kaczmarek"
  ];
  // 4-3-3: portero, cuatro defensas en línea, un pivote y dos mediocentros,
  // y tres delanteros (dos extremos y un referente). Las y son el centro
  // del avatar, que es la referencia que se alinea con el centro del campo
  // y con la portería.
  const lineupSlots = [
    { x: 10.5, y: 50, position: "P" },
    { x: 31.5, y: 15, position: "LI" }, { x: 28.5, y: 38, position: "DFC" }, { x: 28.5, y: 62, position: "DFC" }, { x: 31.5, y: 85, position: "LD" },
    { x: 54, y: 30, position: "MC" }, { x: 45.5, y: 50, position: "MCD" }, { x: 54, y: 70, position: "MC" },
    { x: 77, y: 20, position: "EI" }, { x: 84, y: 50, position: "DC" }, { x: 77, y: 80, position: "ED" }
  ];
  // Todas las formaciones. El orden de los huecos es portero, defensas, medios y delanteros.
  const spots = (list) => list.map(([x, y, position]) => ({ x, y, position }));
  const backFour = [[10.5, 50, "P"], [31.5, 15, "LI"], [28.5, 38, "DFC"], [28.5, 62, "DFC"], [31.5, 85, "LD"]];
  const backThree = [[10.5, 50, "P"], [29, 26, "DFC"], [27.5, 50, "DFC"], [29, 74, "DFC"]];
  const FORMATIONS = {
    "4-3-3": lineupSlots,
    "4-4-2": spots([...backFour, [57, 15, "MI"], [52, 38, "MC"], [52, 62, "MC"], [57, 85, "MD"], [81, 36, "DC"], [81, 64, "DC"]]),
    "4-2-3-1": spots([...backFour, [47, 36, "MCD"], [47, 64, "MCD"], [66, 17, "MI"], [65, 50, "MCO"], [66, 83, "MD"], [85, 50, "DC"]]),
    "4-1-4-1": spots([...backFour, [45.5, 50, "MCD"], [64, 14, "MI"], [63, 35, "MC"], [63, 65, "MC"], [64, 86, "MD"], [84, 50, "DC"]]),
    "3-5-2": spots([...backThree, [56, 11, "MI"], [56, 33, "MC"], [45, 50, "MCD"], [56, 67, "MC"], [56, 89, "MD"], [81, 36, "DC"], [81, 64, "DC"]]),
    "3-4-3": spots([...backThree, [54, 13, "MI"], [50, 38, "MC"], [50, 62, "MC"], [54, 87, "MD"], [77, 20, "EI"], [84, 50, "DC"], [77, 80, "ED"]]),
    "5-3-2": spots([[10.5, 50, "P"], [38, 11, "LI"], [29, 30, "DFC"], [27, 50, "DFC"], [29, 70, "DFC"], [38, 89, "LD"],
      [56, 28, "MC"], [50, 50, "MCD"], [56, 72, "MC"], [81, 36, "DC"], [81, 64, "DC"]])
  };
  const formationSlots = (name) => FORMATIONS[name] || lineupSlots;
  const benchPositions = ["P", "DFC", "DFC", "LI", "LD", "MCD", "MC", "EI", "DC", "MC", "ED", "P"];
  const reservePositions = ["P", "DFC", "LI", "LD", "MCD", "MC", "MI", "MD", "EI", "ED", "DC"];
  // Formas guardadas en versiones anteriores para recolocarlas al cargar.
  const previousLineupSlots = [
    { x: 10.5, y: 50 },
    { x: 27, y: 6 }, { x: 24, y: 30 }, { x: 24, y: 55 }, { x: 27, y: 79 },
    { x: 52, y: 22 }, { x: 43.5, y: 50 }, { x: 52, y: 78 },
    { x: 77, y: 20 }, { x: 84, y: 50 }, { x: 77, y: 76 }
  ];
  // Forma previa a mover la línea defensiva para separarla del portero.
  const previousLineupSlotsV2 = [
    { x: 10.5, y: 50 },
    { x: 27, y: 15 }, { x: 24, y: 38 }, { x: 24, y: 62 }, { x: 27, y: 85 },
    { x: 52, y: 24 }, { x: 43.5, y: 50 }, { x: 52, y: 76 },
    { x: 77, y: 20 }, { x: 84, y: 50 }, { x: 77, y: 80 }
  ];
  const previousLineupSlotsV3 = [
    { x: 10.5, y: 50 },
    { x: 31.5, y: 15 }, { x: 28.5, y: 38 }, { x: 28.5, y: 62 }, { x: 31.5, y: 85 },
    { x: 52, y: 24 }, { x: 43.5, y: 50 }, { x: 52, y: 76 },
    { x: 77, y: 20 }, { x: 84, y: 50 }, { x: 77, y: 80 }
  ];
  const legacyLineupSlots = [
    { x: 10.5, y: 50 },
    { x: 27, y: 3 }, { x: 27, y: 28 }, { x: 27, y: 53 }, { x: 27, y: 78 },
    { x: 52, y: 15 }, { x: 52, y: 50 }, { x: 52, y: 78 },
    { x: 76, y: 15 }, { x: 76, y: 50 }, { x: 76, y: 78 }
  ];
  const lineupSkin = ["#e7b78d", "#d8a071", "#f0c6a0", "#c78757", "#e3ad81"];
  const lineupHair = ["#2c2420", "#3d2a1e", "#1b1a18", "#6b4a31", "#c2a276"];
  const lineupBackground = ["#e5f2eb", "#dceaf4", "#f2eadf", "#e7f0e4", "#f0e7ef", "#e8eef1"];
  const lineupJersey = ["#b5122a", "#b5122a", "#ffffff", "#b5122a", "#ffffff"];

  function buildPogonReserves() {
    return pogonReserveSurnames.map((name, index) => ({
      name,
      position: reservePositions[index] || "MC",
      rating: Math.max(40, 52 - index),
      stamina: 76 + ((index * 4) % 12)
    }));
  }

  function buildGenericReserves(base) {
    return lineupSurnames.slice(20, 31).map((name, index) => ({
      name,
      position: reservePositions[index] || "MC",
      rating: Math.min(95, Math.max(40, base - 7 - index)),
      stamina: 74 + ((index * 5) % 16)
    }));
  }

  function benchCapacityForGame(gameData) {
    return gameData && gameData.league === "LaLiga EA Sports" ? 12 : 7;
  }

  function getLaLigaSquad(gameData) {
    const key = gameData && gameData.dbKey;
    const squad = key && getLaLigaSquadByKey(key);
    return Array.isArray(squad) && squad.length ? squad : null;
  }

  function normalizeRealPlayer(raw) {
    const position = normalizePositionCode(raw.position || "MC");
    const rating = Number(raw.rating) || 50;
    const birthYear = Number(raw.birthYear);
    const age = Number.isFinite(birthYear) ? Math.max(16, 2026 - birthYear) : 25;
    const foot = raw.foot || (["LI", "EI", "MI"].includes(position) ? "Izq" : "Der");
    const positions = Array.from(new Set(
      (Array.isArray(raw.positions) && raw.positions.length ? raw.positions : [position])
        .map(normalizePositionCode)
        .filter(Boolean)
    ));
    return {
      name: raw.name,
      number: raw.number === "S/D"
        ? "S/D"
        : (Number.isInteger(raw.number) ? raw.number : undefined),
      traits: Array.isArray(raw.traits) ? raw.traits.slice() : undefined,
      position,
      positions: positions.length ? positions : [position],
      rating,
      potential: Number(raw.potential) || null,
      age,
      country: raw.country || "ES",
      countryName: playerCountryName(raw.country || "ES"),
      value: Number(raw.value) || 0,
      salary: Number(raw.salary) || 0,
      foot,
      trend: Number(raw.trend) || 0,
      retiring: Boolean(raw.retiring),
      photo: raw.photo || "",
      sourceId: raw.id || "",
      loanedInFrom: typeof raw.loanedInFrom === "string" ? raw.loanedInFrom : "",
      stamina: Math.max(65, Math.min(95, Math.round(72 + (rating - 60) * 0.55)))
    };
  }

  const AUTO_BENCH_NEEDS = [
    ["DFC"],
    ["LI", "LD"],
    ["MCD", "MC"],
    ["DC"],
    ["ED", "EI", "MI", "MD"],
    ["MCO", "MC"],
    ["DFC"],
    ["LD", "LI"],
    ["MC", "MCD"],
    ["DC", "ED", "EI"]
  ];

  function autoPlayerPositions(player) {
    const positions = Array.isArray(player.positions) && player.positions.length
      ? player.positions
      : [player.position];
    return Array.from(new Set(positions.filter(Boolean)));
  }

  function autoPlayerGroup(player) {
    const positions = autoPlayerPositions(player);
    return positionTagGroup(player.position || positions[0] || "");
  }

  function autoGroupRank(player) {
    const group = autoPlayerGroup(player);
    if (group === "goalkeeper") return 0;
    if (group === "defender") return 1;
    if (group === "midfielder") return 2;
    return 3;
  }

  const AUTO_POSITION_SIM = {
    "LD|LI": 0.86, "LD|MD": 0.9, "LI|MI": 0.9,
    "MD|ED": 0.91, "MI|EI": 0.91, "MD|MC": 0.9, "MI|MC": 0.9,
    "MC|MCD": 0.94, "MCO|MC": 0.94, "MCD|DFC": 0.88, "DC|EI": 0.9, "DC|ED": 0.9,
    "EI|ED": 0.88, "DFC|LD": 0.86, "DFC|LI": 0.86,
    "LD|MCD": 0.82, "LI|MCD": 0.82, "MI|MD": 0.86, "MD|EI": 0.86
  };

  function autoPositionCompatibility(playerPosition, slotPosition) {
    if (playerPosition === slotPosition) return 1;
    const direct = AUTO_POSITION_SIM[`${playerPosition}|${slotPosition}`];
    if (direct) return direct;
    const playerGroup = positionTagGroup(playerPosition);
    const slotGroup = positionTagGroup(slotPosition);
    if (playerGroup === "goalkeeper" || slotGroup === "goalkeeper") return 0.25;
    if (playerGroup === slotGroup) return 0.82;
    const order = { defender: 0, midfielder: 1, forward: 2 };
    return Math.abs(order[playerGroup] - order[slotGroup]) === 1 ? 0.68 : 0.55;
  }

  function autoFitFactor(player, slotPosition) {
    const positions = autoPlayerPositions(player);
    const primary = player.position || positions[0] || "";
    if (primary === slotPosition) return 1;
    if (positions.includes(slotPosition)) return 0.91;
    // De mediapunta encaja mejor un mediocentro que también juega en banda que uno de contención.
    if (slotPosition === "MCO" && positions.includes("MC")
      && positions.some((code) => ["MI", "MD", "EI", "ED"].includes(code))) return 0.89;
    let compatibility = 0;
    for (const position of positions) {
      compatibility = Math.max(compatibility, autoPositionCompatibility(position, slotPosition));
    }
    // Un puesto que no domina siempre puntúa menos que uno que sí tiene como secundario (0.91).
    return (compatibility || 0.25) * 0.9;
  }

  function autoEnergyFactor(stamina) {
    const energy = Number.isFinite(Number(stamina)) ? Number(stamina) : 100;
    if (energy >= 75) return 1;
    if (energy >= 50) return 1 - (75 - energy) * 0.0016;
    return 0.96 - (50 - energy) * 0.003;
  }

  function autoMoraleFactor(player) {
    const roleMap = {
      "Crucial": "Jugador clave",
      "Importante": "Titular",
      "Rotación": "Rotación",
      "Jugador clave": "Jugador clave",
      "Titular": "Titular",
      "Joven promesa": "Joven promesa",
      "Suplente": "Suplente",
      "Reserva": "Reserva",
      "No necesario": "No necesario"
    };
    const role = roleMap[player.role] || player.role || "";
    let morale = 62;
    if (role === "Jugador clave") morale += 5;
    else if (role === "Titular") morale += 3;
    else if (role === "Suplente") morale -= 2;
    else if (role === "Reserva" || role === "No necesario") morale -= 4;
    if (Number(player.age) <= 23) morale += 2;
    morale = Math.max(35, Math.min(82, morale));
    return Math.max(0.96, Math.min(1.04, 1 + (morale - 62) * 0.0015));
  }

  function autoSlotValue(player, slotPosition) {
    const rating = Number(player.rating) || 50;
    const stamina = Number.isFinite(Number(player.stamina)) ? Number(player.stamina) : 100;
    const positions = autoPlayerPositions(player);
    const primary = player.position || positions[0] || "";
    const freshness = 1 - Math.max(0, 82 - stamina) * 0.0032;
    return rating
      * autoFitFactor(player, slotPosition)
      * autoEnergyFactor(stamina)
      * autoMoraleFactor(player)
      * freshness
      + (primary === slotPosition ? 0.2 : 0);
  }

  function autoBenchScore(player) {
    const rating = Number(player.rating) || 50;
    const stamina = Number.isFinite(Number(player.stamina)) ? Number(player.stamina) : 100;
    return rating * autoEnergyFactor(stamina);
  }

  function autoRatingCompare(first, second) {
    return (Number(second.rating) || 0) - (Number(first.rating) || 0)
      || first.name.localeCompare(second.name, "es");
  }

  function autoBenchCompare(first, second) {
    return autoGroupRank(first) - autoGroupRank(second)
      || autoRatingCompare(first, second);
  }

  function autoReserveCompare(first, second) {
    return autoGroupRank(first) - autoGroupRank(second)
      || autoRatingCompare(first, second);
  }

  function hungarian(cost) {
    const rows = cost.length;
    const columns = rows ? cost[0].length : 0;
    if (!rows || rows > columns) return null;
    const inf = 1e15;
    const u = Array(rows + 1).fill(0);
    const v = Array(columns + 1).fill(0);
    const p = Array(columns + 1).fill(0);
    const way = Array(columns + 1).fill(0);
    for (let row = 1; row <= rows; row += 1) {
      p[0] = row;
      let column0 = 0;
      const minValue = Array(columns + 1).fill(inf);
      const used = Array(columns + 1).fill(false);
      do {
        used[column0] = true;
        const row0 = p[column0];
        let delta = inf;
        let column1 = 0;
        for (let column = 1; column <= columns; column += 1) {
          if (used[column]) continue;
          const current = cost[row0 - 1][column - 1] - u[row0] - v[column];
          if (current < minValue[column]) {
            minValue[column] = current;
            way[column] = column0;
          }
          if (minValue[column] < delta) {
            delta = minValue[column];
            column1 = column;
          }
        }
        for (let column = 0; column <= columns; column += 1) {
          if (used[column]) {
            u[p[column]] += delta;
            v[column] -= delta;
          } else {
            minValue[column] -= delta;
          }
        }
        column0 = column1;
      } while (p[column0] !== 0);
      do {
        const previous = way[column0];
        p[column0] = p[previous];
        column0 = previous;
      } while (column0);
    }
    const assignment = Array(rows).fill(-1);
    for (let column = 1; column <= columns; column += 1) {
      if (p[column]) assignment[p[column] - 1] = column - 1;
    }
    return assignment;
  }

  function autoPickStarters(pool, slots = lineupSlots) {
    const available = pool.slice();
    let picked = [];
    if (available.length >= slots.length) {
      const assignment = hungarian(slots.map((slot) => (
        available.map((player) => -autoSlotValue(player, slot.position))
      )));
      if (assignment && assignment.length === slots.length) {
        const used = new Set();
        picked = assignment.map((column) => {
          const player = available[column];
          if (!player || used.has(player.name)) return null;
          used.add(player.name);
          return player;
        });
        if (picked.some((player) => !player)) picked = [];
      }
    }
    if (!picked.length) {
      const used = new Set();
      picked = slots.map((slot) => {
        const best = available
          .filter((player) => !used.has(player.name))
          .sort((first, second) => autoSlotValue(second, slot.position) - autoSlotValue(first, slot.position))[0];
        if (best) used.add(best.name);
        return best || null;
      });
    }
    return picked.filter(Boolean);
  }

  function autoPickBench(pool, starterNames, capacity, slots = lineupSlots) {
    const used = new Set(starterNames);
    const available = pool.filter((player) => !used.has(player.name));
    const bench = [];
    const goalkeeperCount = capacity >= 12 ? 2 : 1;
    const goalkeepers = available
      .filter((player) => autoPlayerGroup(player) === "goalkeeper")
      .sort(autoRatingCompare);
    for (const player of goalkeepers.slice(0, goalkeeperCount)) {
      bench.push(player);
      used.add(player.name);
    }
    const rest = available
      .filter((player) => !used.has(player.name) && autoPlayerGroup(player) !== "goalkeeper")
      .sort((first, second) => autoBenchScore(second) - autoBenchScore(first) || autoRatingCompare(first, second));
    const formationCodes = slots.map((slot) => slot.position);
    const needs = AUTO_BENCH_NEEDS.filter((row) => row.some((code) => formationCodes.includes(code)));
    for (const row of needs) {
      if (bench.length >= capacity) break;
      const candidate = rest.find((player) => (
        !used.has(player.name)
        && autoPlayerPositions(player).some((position) => row.includes(position))
      ));
      if (candidate) {
        bench.push(candidate);
        used.add(candidate.name);
      }
    }
    for (const player of rest) {
      if (bench.length >= capacity) break;
      if (used.has(player.name)) continue;
      bench.push(player);
      used.add(player.name);
    }
    if (bench.length < capacity) {
      for (const player of available.slice().sort(autoRatingCompare)) {
        if (bench.length >= capacity) break;
        if (used.has(player.name)) continue;
        bench.push(player);
        used.add(player.name);
      }
    }
    bench.sort(autoBenchCompare);
    return { bench, used };
  }

  function buildAutoLineupSelection(pool, capacity, slots = lineupSlots) {
    const starters = autoPickStarters(pool, slots);
    const starterNames = new Set(starters.map((player) => player.name));
    const { bench, used } = autoPickBench(pool, starterNames, capacity, slots);
    const reservePlayers = pool
      .filter((player) => !used.has(player.name))
      .sort(autoReserveCompare);
    return { starters, bench, reservePlayers };
  }

  function buildRealLineupData(gameData) {
    const rawSquad = getLaLigaSquad(gameData);
    if (!rawSquad) return null;
    const squad = rawSquad.map(normalizeRealPlayer);
    const formation = clubPlan(gameData.club)[3];
    const slots = formationSlots(formation);
    const selection = buildAutoLineupSelection(squad, benchCapacityForGame(gameData), slots);
    const starters = selection.starters
      .map((player, index) => {
        const slot = slots[index];
        if (!slot) return null;
        return {
          ...player,
          x: slot.x,
          y: slot.y,
          captain: index === 0
        };
      })
      .filter(Boolean);
    const captain = starters[0] || null;

    return {
      clubName: gameData.club,
      media: gameData.media,
      crestHtml: gameData.crestHtml,
      miniCrestHtml: gameData.crestHtml,
      formation,
      pressure: "Alta",
      passing: "Corto",
      captainName: captain ? captain.name : "",
      opponentLabel: `vs ${gameData.awayShort || gameData.awayName} · ${gameData.matchdayShort || "J1"}`,
      reserves: selection.reservePlayers.length,
      starters,
      bench: selection.bench,
      reservePlayers: selection.reservePlayers,
      usesRealSquad: true
    };
  }

  function buildPogonLineupData(gameData) {
    const reservePlayers = buildPogonReserves();
    return {
      clubName: gameData.club,
      media: gameData.media,
      crestHtml: pogonCrest("lineup-header"),
      miniCrestHtml: pogonCrest("lineup-footer"),
      formation: "4-3-3",
      pressure: "Alta",
      passing: "Corto",
      captainName: "Lemahowic",
      opponentLabel: `vs ${gameData.awayShort || gameData.awayName} · ${gameData.matchdayShort || "J9"}`,
      reserves: reservePlayers.length,
      starters: [
        { name: "Lemahowic", rating: 57, stamina: 89, captain: true },
        { name: "Danielewicz", rating: 44, stamina: 78 },
        { name: "Kolodziejsk", rating: 60, stamina: 86 },
        { name: "Dembek", rating: 42, stamina: 81 },
        { name: "Zbróg", rating: 39, stamina: 76 },
        { name: "Misiak", rating: 59, stamina: 90 },
        { name: "Drag", rating: 58, stamina: 86 },
        { name: "Szuprytow", rating: 54, stamina: 82 },
        { name: "Zielonka", rating: 52, stamina: 92 },
        { name: "Rosolek", rating: 66, stamina: 88 },
        { name: "Podlinski", rating: 60, stamina: 84 }
      ].map((player, index) => ({ ...player, ...lineupSlots[index] })),
      bench: [
        { name: "Poczobut", position: "P", rating: 64, stamina: 84 },
        { name: "M. Flis", position: "DFC", rating: 62, stamina: 82 },
        { name: "Demianiuk", position: "DFC", rating: 59, stamina: 85 },
        { name: "Krystian", position: "LI", rating: 57, stamina: 81 },
        { name: "Jakubik", position: "LD", rating: 56, stamina: 83 },
        { name: "S. Nowak", position: "MCD", rating: 54, stamina: 79 },
        { name: "K. Wójcik", position: "MC", rating: 53, stamina: 80 }
      ],
      reservePlayers
    };
  }

  function buildNewLineupData(gameData) {
    const base = gameData.media || 70;
    const offsets = [1, -2, -1, 0, -3, -1, -2, -4, -3, -2, -5];
    const starters = lineupSlots.map((slot, index) => ({
      name: lineupSurnames[index],
      rating: Math.min(95, Math.max(42, base + offsets[index])),
      position: slot.position,
      x: slot.x,
      y: slot.y,
      stamina: 78 + ((index * 7) % 15),
      captain: index === 0
    }));
    const bench = lineupSurnames.slice(11, 20).map((name, index) => ({
      name,
      position: benchPositions[index] || "MC",
      rating: Math.min(95, Math.max(40, base - 4 - index)),
      stamina: 77 + ((index * 5) % 14)
    }));
    const reservePlayers = buildGenericReserves(base);
    return {
      clubName: gameData.club,
      media: base,
      crestHtml: gameData.crestHtml,
      miniCrestHtml: gameData.crestHtml,
      formation: "4-3-3",
      pressure: "Alta",
      passing: "Corto",
      captainName: starters[0].name,
      opponentLabel: `vs ${gameData.awayShort || gameData.awayName} · ${gameData.matchdayShort || "J1"}`,
      reserves: reservePlayers.length,
      starters,
      bench,
      reservePlayers
    };
  }

  function hasSquadNumber(number) {
    return number === "S/D" || (Number.isInteger(number) && number > 0);
  }

  function ensureSquadNumbers(lineup) {
    if (!lineup) return lineup;
    const used = new Set();
    [...(lineup.starters || []), ...(lineup.bench || []), ...(lineup.reservePlayers || [])].forEach((player) => {
      if (player && hasSquadNumber(player.number) && player.number !== "S/D") used.add(player.number);
    });
    const assign = (players, start) => {
      let candidate = start;
      (players || []).forEach((player) => {
        if (!player || hasSquadNumber(player.number)) return;
        while (used.has(candidate)) candidate += 1;
        player.number = candidate;
        used.add(candidate);
        candidate += 1;
      });
    };
    assign(lineup.starters, 1);
    assign(lineup.bench, 12);
    assign(lineup.reservePlayers, 12 + (lineup.bench || []).length);
    return lineup;
  }

  function ensureLineupDepth(lineup, gameData) {
    if (!lineup) return lineup;
    const capacity = benchCapacityForGame(gameData);
    const base = gameData.media || 70;
    const hasRealSquad = Boolean(gameData && gameData.usesRealSquad);
    if (!Array.isArray(lineup.bench)) lineup.bench = [];
    const usedNames = new Set(
      [...(lineup.starters || []), ...lineup.bench, ...(lineup.reservePlayers || [])]
        .map((player) => player && player.name)
        .filter(Boolean)
    );
    if (!hasRealSquad && lineup.bench.length < capacity) {
      const benchPool = lineupSurnames.slice(11, 20);
      for (const name of benchPool) {
        if (lineup.bench.length >= capacity) break;
        if (usedNames.has(name)) continue;
        const index = lineup.bench.length;
        lineup.bench.push({
          name,
          position: benchPositions[index] || "MC",
          rating: Math.min(95, Math.max(40, base - 4 - index)),
          stamina: 77 + ((index * 5) % 14)
        });
        usedNames.add(name);
      }
    }
    if (!hasRealSquad && (!Array.isArray(lineup.reservePlayers) || lineup.reservePlayers.length === 0)) {
      lineup.reservePlayers = gameData.club === "Pogoń Siedlce"
        ? buildPogonReserves()
        : buildGenericReserves(base);
    }
    lineup.starters.forEach((player, index) => {
      if (player && !player.position) {
        const slot = formationSlots(lineup.formation)[index];
        player.position = slot ? slot.position : "MC";
      }
    });
    lineup.bench.forEach((player, index) => {
      if (player && !player.position) player.position = benchPositions[index] || "MC";
    });
    lineup.reservePlayers.forEach((player, index) => {
      if (player && !player.position) player.position = reservePositions[index] || "MC";
    });
    if (hasRealSquad) {
      lineup.crestHtml = gameData.crestHtml;
      lineup.miniCrestHtml = gameData.crestHtml;
      const squad = getLaLigaSquadByKey(gameData.dbKey) || [];
      const byName = new Map(squad.map((player) => [player.name, player]));
      [...(lineup.starters || []), ...lineup.bench, ...lineup.reservePlayers].forEach((player) => {
        const current = player && byName.get(player.name);
        if (!current) return;
        player.number = current.number === "S/D"
          ? "S/D"
          : (Number.isInteger(current.number) ? current.number : player.number);
        if (current.photo) player.photo = current.photo;
        const fresh = normalizeRealPlayer(current);
        ["rating", "potential", "value", "age", "power", "trend", "retiring", "positions"].forEach((field) => {
          if (fresh[field] !== undefined) player[field] = fresh[field];
        });
        if (Array.isArray(current.traits)) player.traits = current.traits.slice();
        if (current.loanedInFrom) player.loanedInFrom = current.loanedInFrom;
      });
    }
    const isAway = (player) => {
      const state = (player && playerStates[`${gameData.club}|${player.name}`]) || {};
      return Boolean(state.loanedByUser || state.sold || state.retired);
    };
    lineup.bench = lineup.bench.filter((player) => !isAway(player));
    lineup.reservePlayers = lineup.reservePlayers.filter((player) => !isAway(player));
    lineup.starters = lineup.starters.map((player) => {
      if (!isAway(player)) return player;
      const pool = lineup.bench.length ? lineup.bench : lineup.reservePlayers;
      const found = pool.findIndex((item) => item.position === player.position);
      const [replacement] = pool.splice(Math.max(0, found), 1);
      return replacement ? { ...replacement, x: player.x, y: player.y, position: player.position } : player;
    });
    [...(lineup.starters || []), ...lineup.bench, ...lineup.reservePlayers].forEach((player) => {
      if (!player) return;
      const availability = playerStates[`${gameData.club}|${player.name}`] || {};
      player.injuryMatches = Math.max(0, Number(availability.injuryMatches) || 0);
      player.suspensionMatches = Math.max(0, Number(availability.suspensionMatches) || 0);
    });
    if (isSeasonStart(gameData)) {
      [...(lineup.starters || []), ...lineup.bench, ...lineup.reservePlayers].forEach((player) => {
        if (player) player.stamina = 100;
      });
    }
    lineup.reserves = lineup.reservePlayers.length;
    ensureSquadNumbers(lineup);
    return lineup;
  }

  function normalizeStoredLineupShape(lineup) {
    if (!lineup || lineup.formation !== "4-3-3" || !Array.isArray(lineup.starters)) return lineup;
    const matchesShape = (shape) => lineup.starters.length === shape.length
      && lineup.starters.every((player, index) => {
        const slot = shape[index];
        return player && slot && Math.abs(player.x - slot.x) < 0.1 && Math.abs(player.y - slot.y) < 0.1;
      });
    if (matchesShape(legacyLineupSlots) || matchesShape(previousLineupSlots) || matchesShape(previousLineupSlotsV2) || matchesShape(previousLineupSlotsV3)) {
      lineup.starters.forEach((player, index) => {
        const slot = lineupSlots[index];
        if (slot) {
          player.x = slot.x;
          player.y = slot.y;
        }
      });
    }
    return lineup;
  }

  function storedLineupMatchesGame(lineup, gameData) {
    if (!gameData || !gameData.usesRealSquad) return true;
    const squad = getLaLigaSquad(gameData);
    if (!squad) return true;
    const names = new Set(squad.map((player) => player.name));
    return [
      ...(lineup.starters || []),
      ...(lineup.bench || []),
      ...(lineup.reservePlayers || [])
    ].every((player) => !player || names.has(player.name));
  }

  function buildLineupData(gameData) {
    const storedLineup = lineupStates[gameData.club];
    if (storedLineup && Array.isArray(storedLineup.starters) && Array.isArray(storedLineup.bench)) {
      try {
        const normalized = normalizeStoredLineupShape(JSON.parse(JSON.stringify(storedLineup)));
        if (storedLineupMatchesGame(normalized, gameData)) {
          return ensureLineupDepth(normalized, gameData);
        }
      } catch (error) {
        // Si el guardado estuviera corrupto, se regenera la alineación.
      }
    }
    const realLineup = gameData.usesRealSquad ? buildRealLineupData(gameData) : null;
    const generated = realLineup || (gameData.club === "Pogoń Siedlce"
      ? buildPogonLineupData(gameData)
      : buildNewLineupData(gameData));
    return ensureLineupDepth(generated, gameData);
  }

  let slideCount = 0;
  let cards = [];
  let dots = [];
  let active = 0;
  let scrollRaf = null;
  let toastTimer = null;

  function renderSaveCrest(save, index) {
    if (save && save.crest === "pogon") return pogonCrest(index);
    if (save && save.crest && typeof save.crest === "object" && save.crest.logo) {
      return `<img src="${save.crest.logo}" alt="">`;
    }
    return genericCrest(
      save && save.crest && typeof save.crest === "object"
        ? save.crest
        : { primary: "#0f7c58", secondary: "#ffffff", initials: "SM" },
      index
    );
  }

  function buildGameDataForSave(save) {
    if (!save || save.club === "Pogoń Siedlce") return buildPogonGameData();
    const index = Number.isInteger(save.teamIndex)
      ? save.teamIndex
      : teams.findIndex((team) => team.name === save.club);
    const team = teams[index];
    return team ? buildNewGameData(team, index) : buildPogonGameData();
  }

  function createSaveForTeam(team, teamIndex) {
    const activeLeagueCount = leagues.filter((league) => league.active).length;
    const size = 12.6 + Math.max(0, activeLeagueCount - 1) * 0.4;
    const save = {
      club: team.name,
      crest: {
        logo: team.logo,
        primary: "#0f7c58",
        secondary: "#ffffff",
        initials: team.name.slice(0, 2).toUpperCase()
      },
      size: `${size.toFixed(1)} MB`,
      season: "Temporada 2026",
      date: "17 Oct 2026",
      position: "1º en Liga (LaLiga)",
      stats: "0 PJ · 0V - 0E - 0D",
      teamIndex,
      source: "new"
    };
    delete seasonStates[team.name];
    Object.keys(playerStates).forEach((key) => {
      if (!key.startsWith(`${team.name}|`) || !playerStates[key]) return;
      delete playerStates[key].injuryMatches;
      delete playerStates[key].suspensionMatches;
      delete playerStates[key].stats;
      delete playerStates[key].loanOffer;
      delete playerStates[key].loanIncome;
      delete playerStates[key].log;
      delete playerStates[key].history;
      delete playerStates[key].titles;
      if (playerStates[key].loanedByUser) delete playerStates[key].loanedOutTo;
      delete playerStates[key].loanedByUser;
      delete playerStates[key].sold;
      delete playerStates[key].soldTo;
      delete playerStates[key].dev;
      delete playerStates[key].retired;
    });
    let index = saves.findIndex((item) => item.club === team.name && item.source === "new");
    if (index >= 0) {
      saves[index] = { ...saves[index], ...save };
    } else {
      saves.push(save);
      index = saves.length - 1;
    }
    saveAutosave();
    renderCarousel();
    setActive(index);
    requestAnimationFrame(() => goTo(index, "auto"));
    return index;
  }

  function renderCarousel() {
    cardsEl.innerHTML = saves
      .map((save, i) => {
        const crest = renderSaveCrest(save, i);
        return `
          <article class="save-card" data-index="${i}" aria-label="${save.club}">
            <div class="save-top">
              <div class="save-top-text">
                <span class="save-season">${save.season}</span>
                <span class="save-sep">·</span>
                <span class="save-size">${save.size}</span>
              </div>
              <button class="delete-btn" type="button" data-action="delete" data-index="${i}" aria-label="Borrar partida de ${save.club}">
                ${trashIcon}
              </button>
            </div>
            <div class="save-crest">${crest}</div>
            <h2 class="save-club">${save.club}</h2>
            <div class="save-sub">${save.date} · ${save.position}</div>
            <div class="save-stats">${save.stats}</div>
            <div class="save-actions">
              <button class="btn-primary" type="button" data-action="continue" data-index="${i}">
                Continuar partida ${arrowRightIcon}
              </button>
              <button class="btn-secondary" type="button" data-action="export" data-index="${i}" aria-label="Exportar partida de ${save.club}">
                ${exportIcon} Exportar
              </button>
            </div>
          </article>`;
      })
      .join("") + newGameCardHtml;

    slideCount = saves.length + 1;
    dotsEl.innerHTML = Array.from({ length: slideCount }, (_, i) => `<i data-dot="${i}"></i>`).join("");
    cards = Array.from(cardsEl.querySelectorAll(".save-card"));
    dots = Array.from(dotsEl.querySelectorAll("i"));
    document.getElementById("pageTotal").textContent = slideCount;
  }

  function normalizeTeamText(text) {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function renderTeams() {
    teamListEl.innerHTML = teams
      .map((team, i) => {
        return `
          <div class="team-row${i === selectedTeamIndex ? " is-selected" : ""}" data-index="${i}" data-name="${normalizeTeamText(team.name)}">
            <button class="team-select" type="button" data-select-team="${i}" aria-label="Seleccionar ${team.name}" aria-pressed="${i === selectedTeamIndex}"></button>
            <span class="team-main">
              <span class="team-crest"><img src="${team.logo}" alt="" width="36" height="36" loading="lazy" decoding="async" /></span>
              <span class="team-info">
                <strong>${team.name}</strong>
                <span>${team.players} jugadores</span>
              </span>
            </span>
            <button class="team-view" type="button" data-view-team="${i}" aria-label="Ver equipo ${team.name}" title="Ver equipo">${eyeIcon}</button>
            <span class="team-rating">${team.media}</span>
            <span class="team-cost">${teamCoinIcon}<span>${team.cost}</span></span>
          </div>`;
      })
      .join("");
  }

  function filterTeams() {
    const query = normalizeTeamText(teamSearch.value.trim());
    let visible = 0;
    teamListEl.querySelectorAll(".team-row").forEach((row) => {
      const matches = !query || row.dataset.name.includes(query);
      row.hidden = !matches;
      if (matches) visible += 1;
    });
    teamEmpty.hidden = visible !== 0;
  }

  function renderLeagues() {
    leagueListEl.innerHTML = leagues
      .map((league, i) => {
        const flag = typeof flagSVG === "function" ? flagSVG(league.code, 28) : "";
        const subtitle = league.note ? `${league.competition} · ${league.note}` : league.competition;
        return `
          <label class="league-option${league.required ? " is-locked" : ""}">
            <span class="league-flag">${flag}</span>
            <span class="league-info">
              <strong>${league.country}</strong>
              <span>${subtitle}</span>
            </span>
            ${league.required ? `<span class="league-lock">${lockIcon}Obligatoria</span>` : ""}
            <span class="league-toggle">
              <input class="league-input" type="checkbox" data-league="${i}" aria-label="Liga de ${league.country}"${league.active ? " checked" : ""}${league.required ? " disabled" : ""} />
              <span class="league-switch" aria-hidden="true"></span>
            </span>
          </label>`;
      })
      .join("");
  }

  function updateTeamSummary() {
    const team = teams[selectedTeamIndex] || teams[0];
    if (!team) return;
    teamSummaryCrest.src = team.logo;
    teamSummaryName.textContent = team.name;
    if (teamSummaryFlag && typeof flagSVG === "function") {
      teamSummaryFlag.innerHTML = flagSVG("ES", 14);
    }
  }

  function updateCompetitionBranding() {
    const logo = competitionDatabase["LaLiga EA Sports"] && competitionDatabase["LaLiga EA Sports"].logo;
    if (!logo) return;
    ["leagueLogo", "competitionStripLogo"].forEach((id) => {
      const image = document.getElementById(id);
      if (image) image.src = logo;
    });
  }

  function updateLeagueSummary() {
    const inputs = Array.from(leagueListEl.querySelectorAll(".league-input"));
    const activeLeagues = inputs.filter((input) => input.checked).length;
    const size = 12.6 + Math.max(0, activeLeagues - 1) * 0.4;
    // Más ligas = más carga: el peso sube y la fluidez baja.
    const speed = activeLeagues <= 5 ? "RÁPIDA" : activeLeagues === 6 ? "MEDIA" : "LENTA";
    const detail = activeLeagues <= 5 ? "Fluidez alta" : activeLeagues === 6 ? "Fluidez media" : "Fluidez baja";
    simSummaryEl.textContent = `${activeLeagues} ${activeLeagues === 1 ? "liga activa" : "ligas activas"} · ~${size.toFixed(1)} MB · ${detail}`;
    simSpeedEl.textContent = speed;
    const fill = Math.max(30, 100 - (activeLeagues - 1) * 3 - Math.max(0, activeLeagues - 5) * 14);
    simBarFill.style.width = `${fill}%`;
    simBarTrack.setAttribute("aria-valuenow", String(fill));

    const optional = inputs.filter((input) => !input.disabled);
    const allSelected = optional.length > 0 && optional.every((input) => input.checked);
    selectAllLeaguesLabel.textContent = allSelected ? "Deseleccionar todas" : "Seleccionar todas";
    selectAllLeaguesBtn.setAttribute("aria-label", allSelected ? "Deseleccionar todas las ligas opcionales" : "Seleccionar todas las ligas opcionales");
  }

  function toggleAllLeagues() {
    const optional = Array.from(leagueListEl.querySelectorAll(".league-input")).filter((input) => !input.disabled);
    const allSelected = optional.length > 0 && optional.every((input) => input.checked);
    optional.forEach((input) => {
      input.checked = !allSelected;
      const league = leagues[Number(input.dataset.league)];
      if (league) league.active = input.checked;
    });
    updateLeagueSummary();
    saveAutosave();
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function addButtonRipple(button, clientX, clientY) {
    if (!button || button.disabled || button.getAttribute("aria-disabled") === "true") return;
    if (button.matches("[data-lineup-player]")) return;
    if (reduceMotion.matches) return;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const ripple = document.createElement("span");
    ripple.className = "btn-ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${clientX - rect.left - size / 2}px`;
    ripple.style.top = `${clientY - rect.top - size / 2}px`;
    if (getComputedStyle(button).position === "static") button.style.position = "relative";
    button.style.overflow = "hidden";
    button.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    setTimeout(() => ripple.remove(), 800);
  }

  function renderGameForm(form) {
    return form
      .map((result) => `<span class="form-dot form-${result.toLowerCase()}">${{ W: "G", D: "E", L: "P" }[result] || result}</span>`)
      .join("");
  }

  function describeGameForm(form) {
    const labels = { W: "victoria", D: "empate", L: "derrota" };
    return form.map((result) => labels[result] || result).join(", ");
  }

  function renderGameNotice(notice) {
    const isInjury = notice.kind === "injury";
    return `
      <div class="game-notice"${isInjury ? ' data-medical="" role="button" tabindex="0"' : ""}>
        <span class="game-notice-icon ${isInjury ? "is-injury" : "is-squad"}" aria-hidden="true">${isInjury ? injuryNoticeIcon : squadNoticeIcon}</span>
        <span class="game-notice-copy">
          <strong>${notice.title}</strong>
          <span>${notice.subtitle}</span>
        </span>
      </div>`;
  }

  // Cuanto mayor es el rango, más atrás juega el jugador. Así "descendente"
  // coloca a los porteros arriba y a los delanteros abajo.
  const squadPositionRank = { P: 11, DFC: 10, LI: 9, LD: 8, MCD: 7, MC: 6, MCO: 5.5, MI: 5, MD: 4, EI: 3, ED: 2, DC: 1 };

  function hashText(value) {
    let hash = 0;
    for (let index = 0; index < value.length; index += 1) {
      hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
    }
    return hash;
  }

  const playerForeignCountries = [
    "AR", "BR", "UY", "FR", "PT", "DE", "IT", "NL", "MA", "SN",
    "NG", "CM", "MX", "CO", "CL", "JP", "KR", "US", "PL", "HR"
  ];
  const TRAIT_CATALOG = {
    goalkeeper: [
      {
        id: "mano-a-mano",
        name: "Mano a mano",
        abbr: "MAM",
        tone: "blue",
        description: "Aumenta un +15% la probabilidad de parada en contraataques y situaciones de 1vs1 fuera del área chica."
      },
      {
        id: "reflejos",
        name: "Reflejos",
        abbr: "REF",
        tone: "blue",
        description: "Aumenta un +15% la probabilidad de parada en disparos cercanos y remates a bocajarro dentro del área."
      },
      {
        id: "juego-aereo-portero",
        name: "Juego aéreo",
        abbr: "JAE",
        tone: "green",
        description: "Reduce un -20% la probabilidad de gol rival en córners y centros laterales."
      },
      {
        id: "parapenaltis",
        name: "Parapenaltis",
        abbr: "PAR",
        tone: "purple",
        description: "Aumenta un +25% la probabilidad de detener penaltis en tiempo reglamentario y tandas."
      },
      {
        id: "juego-con-los-pies",
        name: "Juego con los pies",
        abbr: "JCP",
        tone: "green",
        description: "Reduce las pérdidas en salida de balón y otorga un bono de rendimiento (+2 media efectiva) si la táctica usa estilo de pase «Posesión / Toque»."
      }
    ],
    field: [
      {
        id: "anticipacion",
        name: "Anticipación",
        abbr: "ANT",
        tone: "green",
        description: "Aumenta la intercepción de pases filtrados y reduce las ocasiones claras del rival."
      },
      {
        id: "agresividad",
        name: "Agresividad",
        abbr: "AGR",
        tone: "green",
        description: "Aumenta un +15% la recuperación de balón cuando la táctica usa «Presión alta», pero incrementa ligeramente (+10%) el riesgo de recibir tarjeta amarilla."
      },
      {
        id: "resistencia",
        name: "Resistencia",
        abbr: "RES",
        tone: "green",
        description: "Reduce en un 25% el desgaste de energía/condición física por minuto jugado."
      },
      {
        id: "propenso-a-lesiones",
        name: "Propenso a lesiones",
        abbr: "LES",
        tone: "coral",
        negative: true,
        description: "Duplica (x2) la probabilidad de sufrir lesiones durante los partidos o entrenamientos si el jugador baja del 70% de energía."
      },
      {
        id: "vision-de-juego",
        name: "Visión de juego",
        abbr: "VIS",
        tone: "purple",
        description: "Aumenta un +15% la generación de ocasiones claras de gol y asistencias, especialmente con estilo de pase «Posesión / Toque»."
      },
      {
        id: "serenidad",
        name: "Serenidad",
        abbr: "SER",
        tone: "purple",
        description: "Elimina la penalización por presión en los últimos 15 minutos (min. 75+) en partidos ajustados y aumenta un +15% el acierto en penaltis."
      },
      {
        id: "balon-parado",
        name: "Balón parado",
        abbr: "BAL",
        tone: "purple",
        description: "Aumenta la eficacia directa en tiros libres y la precisión en lanzamientos de córner (prioridad automática como lanzador)."
      },
      {
        id: "liderazgo",
        name: "Liderazgo",
        abbr: "LID",
        tone: "purple",
        description: "Si este jugador está asignado como Capitán del equipo, otorga un bono de +1 punto de media efectiva a todos los titulares y evita bajones de moral tras encajar un gol."
      },
      {
        id: "velocidad",
        name: "Velocidad",
        abbr: "VEL",
        tone: "blue",
        description: "Aumenta un +20% el éxito en contraataques y desmarques ante defensas adelantadas."
      },
      {
        id: "regate",
        name: "Regate",
        abbr: "REG",
        tone: "blue",
        description: "Aumenta el éxito en duelos individuales 1vs1 en banda/frontal y la probabilidad de provocar faltas peligrosas o penaltis."
      },
      {
        id: "juego-aereo",
        name: "Juego aéreo",
        abbr: "JAE",
        tone: "blue",
        description: "Aumenta un +20% el remate de cabeza ofensivo en centros/córners y el despeje defensivo por alto."
      },
      {
        id: "instinto-goleador",
        name: "Instinto goleador",
        abbr: "INS",
        tone: "blue",
        description: "Aumenta un +15% la conversión de ocasiones claras dentro del área en gol."
      },
      {
        id: "tiro-lejano",
        name: "Tiro lejano",
        abbr: "TIR",
        tone: "blue",
        description: "Aumenta un +20% la probabilidad de intentar y marcar disparos desde fuera del área, especialmente útil ante rivales con defensa cerrada / bloque bajo."
      }
    ]
  };
  const TRAIT_BY_ID = Object.fromEntries(
    [...TRAIT_CATALOG.goalkeeper, ...TRAIT_CATALOG.field].map((trait) => [trait.id, trait])
  );
  const playerPositionGroupNames = {
    goalkeeper: "Portero",
    defender: "Defensa",
    midfielder: "Centrocampista",
    forward: "Delantero"
  };

  function playerCountryName(code) {
    const names = window.PAISES || {};
    return names[code] || code;
  }

  function pickPlayerCountry(seed, gameData) {
    const isLaLiga = gameData.league === "LaLiga EA Sports";
    const homeCountry = isLaLiga ? "ES" : "PL";
    if (seed % 100 < 70) return homeCountry;
    const foreign = playerForeignCountries[(seed >>> 7) % playerForeignCountries.length];
    return foreign === homeCountry
      ? playerForeignCountries[(seed >>> 13) % playerForeignCountries.length]
      : foreign;
  }

  function getPlayerTrait(traitId) {
    return TRAIT_BY_ID[traitId] || null;
  }

  function getPlayerTraits(traitIds) {
    return (traitIds || []).map(getPlayerTrait).filter(Boolean);
  }

  function hideTraitTooltip() {
    if (!traitTooltip) return;
    traitTooltip.classList.remove("is-visible", "is-above", "is-below");
    traitTooltip.setAttribute("aria-hidden", "true");
    activeTraitTrigger = null;
  }

  function showTraitTooltip(trigger) {
    if (!traitTooltip || !trigger || !screenEl) return;
    const trait = getPlayerTrait(trigger.dataset.trait);
    if (!trait) return;
    traitTooltipName.textContent = trait.name;
    traitTooltipDesc.textContent = trait.description;
    traitTooltip.classList.add("is-visible");
    traitTooltip.setAttribute("aria-hidden", "false");
    const screenRect = screenEl.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    const tooltipWidth = traitTooltip.offsetWidth;
    const tooltipHeight = traitTooltip.offsetHeight;
    const triggerCenter = triggerRect.left - screenRect.left + triggerRect.width / 2;
    let left = triggerCenter - tooltipWidth / 2;
    left = Math.max(8, Math.min(screenRect.width - tooltipWidth - 8, left));
    let top = triggerRect.top - screenRect.top - tooltipHeight - 9;
    let placement = "is-above";
    if (top < 8) {
      top = triggerRect.bottom - screenRect.top + 9;
      placement = "is-below";
      if (top + tooltipHeight > screenRect.height - 8) {
        top = Math.max(8, screenRect.height - tooltipHeight - 8);
      }
    }
    traitTooltip.style.left = `${left}px`;
    traitTooltip.style.top = `${top}px`;
    traitTooltip.classList.toggle("is-above", placement === "is-above");
    traitTooltip.classList.toggle("is-below", placement === "is-below");
    const arrowX = Math.max(14, Math.min(tooltipWidth - 14, triggerCenter - left));
    traitTooltip.style.setProperty("--arrow-x", `${arrowX}px`);
    activeTraitTrigger = trigger;
  }

  function toggleTraitTooltip(trigger) {
    if (!traitTooltip || !trigger) return;
    if (activeTraitTrigger === trigger && traitTooltip.classList.contains("is-visible")) {
      hideTraitTooltip();
    } else {
      showTraitTooltip(trigger);
    }
  }

  function buildPlayerTraits(seed, positionGroup, rating) {
    const isGoalkeeper = positionGroup === "goalkeeper";
    const pool = isGoalkeeper ? TRAIT_CATALOG.goalkeeper : TRAIT_CATALOG.field;
    const roll = (seed >>> 8) % 100;
    const count = roll < 50 ? 0 : roll < 85 ? 1 : 2;
    if (count === 0 || !pool.length) return [];
    const firstIndex = (seed >>> 3) % pool.length;
    if (count === 1) return [pool[firstIndex].id];
    const secondIndex = (firstIndex + 1 + ((seed >>> 12) % (pool.length - 1))) % pool.length;
    return [pool[firstIndex].id, pool[secondIndex].id];
  }

  function buildGeneratedPlayerTraits(name, rating, position) {
    const numericRating = Number(rating) || 50;
    const seed = hashText(`${name}|${numericRating}`);
    const positionGroup = positionGroupFromCode(normalizePositionCode(position || "MC"));
    return buildPlayerTraits(seed, positionGroup, numericRating);
  }

  function buildPlayerWorldRank(score) {
    const safeScore = Math.max(35, Math.min(110, Number(score) || 50));
    const rank = Math.round(60000 * Math.exp(-0.215 * (safeScore - 50)));
    return Math.max(1, Math.min(999999, rank));
  }

  function playerWorldRankingPerformance(profile, season) {
    const matches = Math.max(0, Number(season && season.matches) || 0);
    if (!matches) return 0;
    const group = profile.positionGroup || positionGroupFromCode(profile.position);
    const expectedInvolvement = group === "goalkeeper"
      ? 0.02
      : group === "defender"
        ? 0.14
        : group === "midfielder"
          ? 0.38
          : 0.65;
    const involvement = (Number(season.goals) || 0) + (Number(season.assists) || 0) * 0.75;
    const involvementBonus = Math.max(-2, Math.min(5.5, (involvement / matches - expectedInvolvement) * 2.4));
    const averageRating = Number(season.rating) || 6.5;
    const ratingBonus = Math.max(-2.5, Math.min(4, (averageRating - 6.8) * 1.6));
    const mvpRate = (Number(season.mvp) || 0) / matches;
    const mvpBonus = Math.max(-0.5, Math.min(2, (mvpRate - 0.08) * 4));
    return involvementBonus + ratingBonus + mvpBonus;
  }

  // El GRL es la base del ranking. El rendimiento de la temporada solo desempata
  // y puede mover la nota como máximo 0,35 puntos, sin adelantar a un GRL superior.
  function playerWorldRankingScore(profile, season) {
    const base = Math.max(35, Math.min(110, Number(profile.rating) || 50));
    const performanceAdjustment = Math.max(-0.35, Math.min(0.35, playerWorldRankingPerformance(profile, season) * 0.035));
    return base + performanceAdjustment;
  }

  function playerWorldRankingTiebreak(profile, season) {
    const rating = Number(profile.rating) || 50;
    const potential = Number(profile.potential) || rating;
    const age = Number(profile.age) || 30;
    const value = Number(profile.value) || 0;
    const performance = playerWorldRankingPerformance(profile, season);
    const potentialBonus = Math.max(0, potential - rating) * 0.2;
    const youthBonus = Math.max(0, 25 - age) * 0.05;
    const agePenalty = Math.max(0, age - 31) * 0.08;
    const valueBonus = value > 0 ? Math.log10(value) * 0.25 : 0;
    return performance + potentialBonus + youthBonus - agePenalty + valueBonus;
  }

  function isSeasonStart(gameData) {
    if (!gameData) return false;
    return gameData.seasonStart === true
      || gameData.matchdayShort === "J1"
      || gameData.matchday === "Jornada 1"
      || gameData.stageLabel === "Jornada 1";
  }

  function buildSquadProfile(player, gameData) {
    const rating = Number(player.rating) || 50;
    const sourcePotential = Number(player.potential);
    const potential = Number.isFinite(sourcePotential) && sourcePotential > 0
      ? Math.max(rating, Math.round(sourcePotential))
      : rating;
    const position = normalizePositionCode(player.position || "MC");
    const seed = hashText(`${player.name}|${rating}`);
    const isLaLiga = gameData.league === "LaLiga EA Sports";
    const generatedSalary = Math.round(rating * (isLaLiga ? 2200 : 280) + (seed % 900));
    const generatedValue = Math.round(
      Math.pow(rating, 3) * (isLaLiga ? 90 : 21) * (0.82 + (seed % 37) / 100)
    );
    const generatedAge = 19 + (seed % 17);
    const sourceValue = Number(player.value);
    const sourceSalary = Number(player.salary);
    const sourceAge = Number(player.age);
    const value = Number.isFinite(sourceValue) && sourceValue > 0
      ? Math.round(sourceValue)
      : generatedValue;
    const age = Number.isFinite(sourceAge) && sourceAge > 0
      ? Math.round(sourceAge)
      : generatedAge;
    const contractMonth = 1 + (seed % 12);
    const contractYear = 2027 + (seed % 4);
    const positionGroup = ["P"].includes(position)
      ? "goalkeeper"
      : ["DFC", "LI", "LD"].includes(position)
        ? "defender"
        : ["MCD", "MC", "MCO", "MI", "MD"].includes(position)
          ? "midfielder"
          : "forward";
    const override = playerStates[`${gameData.club}|${player.name}`] || {};
    const salary = Number.isFinite(override.salary) && override.salary > 0
      ? override.salary
      : Number.isFinite(sourceSalary) && sourceSalary > 0
        ? Math.round(sourceSalary)
        : generatedSalary;
    const contract = typeof override.contract === "string" && /^\d{2}\/\d{4}$/.test(override.contract)
      ? override.contract
      : `${String(contractMonth).padStart(2, "0")}/${contractYear}`;
    const sourceFoot = typeof player.foot === "string" && player.foot ? player.foot : "";
    let foot = sourceFoot || (seed % 3 === 0 ? "Izq" : "Der");
    if (!sourceFoot) {
      if (["LI", "EI", "MI"].includes(position)) foot = "Izq";
      if (["LD", "ED", "MD"].includes(position)) foot = "Der";
    }
    const seasonStats = playerSeasonStats({ name: player.name, rating, position }, gameData);
    const { goals, assists } = seasonStats;
    const country = typeof player.country === "string" && player.country
      ? player.country
      : pickPlayerCountry(seed, gameData);
    return {
      name: player.name,
      seasonStats,
      number: player.number,
      position,
      positionGroup,
      positions: Array.from(new Set(
        (Array.isArray(player.positions) && player.positions.length ? player.positions : [position])
          .map(normalizePositionCode)
          .filter(Boolean)
      )),
      foot,
      trend: Number(player.trend) || 0,
      retiring: Boolean(player.retiring),
      photo: player.photo || "",
      rating,
      potential,
      stamina: Math.max(0, Math.min(100, Number.isFinite(Number(player.stamina)) ? Number(player.stamina) : 80)),
      power: rating,
      goals,
      assists,
      age,
      salary,
      value,
      contract,
      captain: Boolean(player.captain),
      portraitIndex: seed % 17,
      country,
      countryName: playerCountryName(country),
      traits: Array.isArray(player.traits)
        ? player.traits.slice()
        : buildPlayerTraits(seed, positionGroup, rating),
      worldRank: buildPlayerWorldRank(rating),
      preselected: Boolean(override.preselected ?? override.favorite),
      transferListed: Boolean(override.transferListed),
      // "listed" era el estado antiguo de «Prestable»; ahora se llama «Cedible».
      cedible: Boolean(override.cedible ?? override.listed),
      loanedOutTo: typeof override.loanedOutTo === "string"
        ? override.loanedOutTo
        : (typeof player.loanedOutTo === "string" ? player.loanedOutTo : ""),
      loanedInFrom: typeof override.loanedInFrom === "string"
        ? override.loanedInFrom
        : (typeof player.loanedInFrom === "string" ? player.loanedInFrom : ""),
      role: typeof override.role === "string" ? override.role : "",
      bonuses: Array.isArray(override.bonuses)
        ? override.bonuses.map((bonus) => ({ ...bonus }))
        : null
    };
  }

  const squadSortValues = {
    name: (player) => formatSquadDisplayName(player.name),
    country: (player) => player.countryName || player.country,
    position: (player) => squadPositionRank[player.position] ?? 0,
    salary: (player) => player.salary,
    age: (player) => player.age,
    value: (player) => player.value,
    rating: (player) => player.rating
  };
  const squadSortDefaultDirections = {
    name: "asc",
    country: "asc",
    position: "desc",
    salary: "desc",
    age: "desc",
    value: "desc",
    rating: "desc"
  };
  const squadSortLabels = {
    name: "nombre",
    country: "nacionalidad",
    position: "posición",
    salary: "salario",
    age: "edad",
    value: "valor",
    rating: "GRL"
  };

  function compareSquadEntries(first, second) {
    const key = squadSortValues[squadSort.key] ? squadSort.key : "position";
    const getValue = squadSortValues[key];
    const firstValue = getValue(first);
    const secondValue = getValue(second);
    const comparison = typeof firstValue === "string"
      ? String(firstValue).localeCompare(String(secondValue), "es", { sensitivity: "base" })
      : (Number(firstValue) || 0) - (Number(secondValue) || 0);
    if (comparison !== 0) return squadSort.direction === "asc" ? comparison : -comparison;

    // Desempate estable: misma posición, mejor GRL y nombre.
    const positionDifference = (squadPositionRank[second.position] ?? 0) - (squadPositionRank[first.position] ?? 0);
    if (positionDifference !== 0) return positionDifference;
    if (second.rating !== first.rating) return second.rating - first.rating;
    return first.name.localeCompare(second.name, "es");
  }

  function buildSquadEntries(gameData) {
    const lineup = buildLineupData(gameData);
    const players = [];
    const add = (player) => {
      if (player) players.push(buildSquadProfile(player, gameData));
    };
    (lineup.starters || []).forEach(add);
    (lineup.bench || []).forEach(add);
    (lineup.reservePlayers || []).forEach(add);
    return players.sort(compareSquadEntries);
  }

  function buildLoanedOutEntries(gameData) {
    if (!gameData) return [];
    const squad = getLaLigaSquadByKey(gameData.dbKey) || [];
    const ownLoans = squad
      .filter((player) => (playerStates[`${gameData.club}|${player.name}`] || {}).loanedByUser)
      .map((player) => ({ player, toName: playerStates[`${gameData.club}|${player.name}`].loanedOutTo }));
    const retired = careerWorld().retired;
    const records = [...getLaLigaLoanRecords(gameData.dbKey)
      .filter((record) => record && record.player && !retired[record.player.id])
      .map((record) => ({ ...record, player: worldPlayer(record.player) })), ...ownLoans];
    return records
      .map((record, index) => {
        if (!record || !record.player) return null;
        return buildSquadProfile({
          ...record.player,
          number: record.player.number === undefined ? index + 1 : record.player.number,
          loanedOutTo: record.toName || ""
        }, gameData);
      })
      .filter(Boolean)
      .sort(compareSquadEntries);
  }

  function getCurrentSquadEntries(gameData) {
    return squadListView === "loans"
      ? buildLoanedOutEntries(gameData)
      : squadListView === "absences"
        ? [...absenceEntries(gameData, "injury"), ...absenceEntries(gameData, "suspension")]
        : buildSquadEntries(gameData);
  }

  function formatCompactValue(value) {
    const amount = Number(value) || 0;
    const formatNumber = (number) => number.toLocaleString("es-ES", { maximumFractionDigits: 2 });
    const absolute = Math.abs(amount);
    if (absolute >= 1000000) {
      const millions = amount / 1000000;
      if (Math.abs(Math.round(millions * 100) / 100) >= 1000) {
        return `${formatNumber(amount / 1000000000)}B`;
      }
      return `${formatNumber(millions)}M`;
    }
    if (absolute >= 1000) {
      const thousands = amount / 1000;
      if (Math.abs(Math.round(thousands * 100) / 100) >= 1000) {
        return `${formatNumber(amount / 1000000)}M`;
      }
      return `${formatNumber(thousands)}K`;
    }
    return `${formatNumber(amount)}€`;
  }

  function formatEuroCompact(value) {
    const compact = formatCompactValue(value);
    return compact.includes("€") ? compact : `€${compact}`;
  }

  function playerFlagHtml(country, size) {
    return typeof flagSVG === "function" ? flagSVG(country, size || 14) : "";
  }

  function playerInitials(name) {
    const words = String(name || "").split(/\s+/).filter(Boolean);
    if (!words.length) return "SM";
    return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  }

  function clubCrestMarkup(name) {
    const club = name && clubDatabase[name];
    const logo = club && club.crest;
    if (logo) return `<img src="${logo}" alt="" loading="lazy">`;
    const initials = playerInitials(name || "Club").slice(0, 3);
    return genericCrest({ primary: "#0c855c", secondary: "#ffffff", initials }, `club-${hashText(name || "club")}`);
  }

  function playerPositionLabel(position) {
    const labels = {
      P: "Portero",
      DFC: "Defensa central",
      LI: "Lateral izquierdo",
      LD: "Lateral derecho",
      MCD: "Mediocentro defensivo",
      MC: "Mediocentro",
      MCO: "Mediapunta",
      MI: "Interior izquierdo",
      MD: "Interior derecho",
      EI: "Extremo izquierdo",
      ED: "Extremo derecho",
      DC: "Delantero centro"
    };
    return labels[position] || position;
  }

  function playerMatchRatingClass(rating) {
    return rating >= 7.6 ? "is-high" : rating >= 7 ? "is-mid" : "is-low";
  }

  function contractRemainingLabel(contract) {
    const parts = String(contract || "").split("/");
    const month = Number(parts[0]);
    const year = Number(parts[1]);
    if (!month || !year) return "";
    const from = new Date(Date.UTC(2026, 9, 1));
    const to = new Date(Date.UTC(year, month - 1, 1));
    let months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
    if (months < 0) months = 0;
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    if (years && remainingMonths) return `${years}a ${remainingMonths}m`;
    if (years) return `${years}a`;
    return `${remainingMonths}m`;
  }

  function calculateContractEnd(contract, years, seed) {
    const month = String(contract || "").split("/")[0] || String(1 + (seed % 12)).padStart(2, "0");
    return `${month.padStart(2, "0")}/${2026 + years}`;
  }

  function playerCompetitionMark(competition) {
    const logo = competitionDatabase[competition] && competitionDatabase[competition].logo;
    if (logo) return `<img src="${logo}" alt="">`;
    if (competition === "Copa de Polonia") {
      return `<span class="player-comp-cup">${trophyIcon}</span>`;
    }
    if (competition === "I Liga") return '<span class="player-comp-ileague">1</span>';
    return `<span class="player-comp-ileague">${playerInitials(competition)}</span>`;
  }

  function buildClubCrestMarkup(clubName, gameData, seed, index) {
    if (clubName === gameData.club) return gameData.crestHtml || "";
    const team = teams.find((item) => item.name === clubName);
    if (team) return `<img src="${team.logo}" alt="">`;
    const club = clubDatabase[clubName];
    if (club && club.crest) return `<img src="${club.crest}" alt="">`;
    if (SPANISH_LOWER_CRESTS[clubName]) return `<img src="${SPANISH_LOWER_CRESTS[clubName]}" alt="">`;
    const palette = [
      ["#0c855c", "#ffffff"], ["#1f4e8c", "#ffffff"], ["#b5122a", "#ffffff"],
      ["#c99a1d", "#1c2320"], ["#2f6b3e", "#ffffff"], ["#5c3b8e", "#ffffff"],
      ["#8a4a2a", "#ffffff"], ["#214d58", "#ffffff"]
    ];
    const colors = palette[Math.abs(seed + index * 13) % palette.length];
    return genericCrest(
      { primary: colors[0], secondary: colors[1], initials: playerInitials(clubName) },
      `player-club-history-${seed}-${index}`
    );
  }

  // Solo los partidos disputados en tu partida.
  function buildPlayerMatches(profile, gameData) {
    const log = playerStates[`${gameData.club}|${profile.name}`]?.log || [];
    return log.map((match) => ({
      ...match,
      homeCrest: clubCrestMarkup(match.homeName),
      awayCrest: clubCrestMarkup(match.awayName)
    })).reverse();
  }

  // Títulos que tu club ha ganado de verdad en una temporada de la partida.
  function seasonTrophies(season, gameData) {
    if (!season || season.club !== gameData.club) return [];
    const won = [];
    if (season.finished) {
      const rows = seasonTableRows(season, leagueTeamsFor(gameData, leagueMetaFor(gameData)));
      if (rows[0] && rows[0].name === season.club) won.push(season.league);
    }
    Object.entries(season.cups || {}).forEach(([cupId, cup]) => {
      const finalRound = cup && Array.isArray(cup.rounds) ? cup.rounds[cup.rounds.length - 1] : null;
      const champion = cup && (cup.champ || finalRound?.ties?.[0]?.w);
      if (champion === season.club) won.push(cupId);
    });
    return won.map((name) => ({ name, season: season.season, club: season.club, count: 1, icon: "trophy" }));
  }

  function emptyPlayerSeason() {
    return {
      matches: 0,
      starts: 0,
      substitute: 0,
      unused: 0,
      goals: 0,
      assists: 0,
      mvp: 0,
      yellow: 0,
      red: 0,
      rating: 0
    };
  }

  function buildPlayerSeasonSummary(profile) {
    const stats = profile.seasonStats;
    if (!stats?.matches) return emptyPlayerSeason();
    return { ...emptyPlayerSeason(), ...stats };
  }

  function buildPlayerDetail(profile, gameData, market) {
    const seed = hashText(`${gameData.club}|${profile.name}|detail`);
    const state = playerStates[`${gameData.club}|${profile.name}`] || {};
    const season = buildPlayerSeasonSummary(profile);
    const engine = seasonStates[seasonStateKey(gameData)] || null;
    const seasonLabel = (engine && engine.season) || "2026/27";
    const crest = gameData.crestHtml || "";
    const past = Array.isArray(state.history) ? state.history : [];
    const current = {
      season: seasonLabel,
      year: Number(seasonLabel.slice(0, 4)) || 2026,
      competition: gameData.league,
      club: gameData.club,
      clubCrest: crest,
      matches: season.matches,
      goals: season.goals,
      assists: season.assists,
      current: true
    };
    const seasons = [current, ...past.slice().reverse().map((entry) => ({
      ...entry, clubCrest: clubCrestMarkup(entry.club), current: false
    }))];
    const career = seasons.reduce((total, row) => ({
      matches: total.matches + (row.matches || 0),
      goals: total.goals + (row.goals || 0),
      assists: total.assists + (row.assists || 0)
    }), { matches: 0, goals: 0, assists: 0 });
    const clubTitles = [
      ...(season.matches && !market ? seasonTrophies(engine, gameData) : []),
      ...(Array.isArray(state.titles) ? state.titles : [])
    ];
    career.titles = clubTitles.length;
    const valueHistory = [
      ...past.filter((entry) => entry.value > 0).map((entry) => ({
        year: entry.year, club: entry.club, clubCrest: clubCrestMarkup(entry.club), value: entry.value
      })),
      { year: current.year, club: gameData.club, clubCrest: crest, value: profile.value, current: true }
    ];
    const defaultRole = playerRoleInSquad(profile, market ? market.squad : buildSquadEntries(gameData));
    const currentRole = normalizePlayerRole(profile.role) || defaultRole;
    const worldRank = worldRankForPlayer(profile, gameData, season);
    return {
      ...profile,
      marketData: market ? gameData : null,
      defaultRole,
      currentRole,
      worldRank,
      season,
      seasonLabel,
      career,
      clubTitles,
      individualAwards: [],
      valueHistory,
      seasons,
      matches: buildPlayerMatches(profile, gameData),
      contractRemaining: contractRemainingLabel(profile.contract),
      seed
    };
  }

  function buildWorldRanking(gameData) {
    const seasonStart = isSeasonStart(gameData);
    const cacheKey = `${gameData.club}|${gameData.league}|${seasonStart ? "start" : "live"}`;
    if (worldRankingCache && worldRankingCache.key === cacheKey) return worldRankingCache;

    const teamByPlayer = new Map();
    teams.forEach((team) => {
      const squad = getLaLigaSquadByKey(team.dbKey) || [];
      squad.forEach((player) => {
        if (player && player.name && !teamByPlayer.has(player.name)) teamByPlayer.set(player.name, team);
      });
    });

    const entries = new Map();
    const addEntry = (profile, club) => {
      if (!profile || !profile.name) return;
      const seed = hashText(`${club}|${profile.name}|detail`);
      const season = buildPlayerSeasonSummary(profile);
      entries.set(profile.name, {
        name: profile.name,
        rating: Number(profile.rating) || 50,
        tiebreak: playerWorldRankingTiebreak(profile, season),
        hash: hashText(profile.name)
      });
    };

    Object.values(playerDatabase).forEach((raw) => {
      if (!raw) return;
      const player = normalizeRealPlayer(raw);
      const team = teamByPlayer.get(player.name) || { name: gameData.club, dbKey: gameData.dbKey || "" };
      const profile = buildSquadProfile(player, { ...gameData, club: team.name, dbKey: team.dbKey || "" });
      addEntry(profile, team.name);
    });

    // Cubre plantillas generadas (Pogoń y ligas de ejemplo) que no están en la base LaLiga.
    buildSquadEntries(gameData).forEach((profile) => addEntry(profile, gameData.club));

    const groups = new Map();
    entries.forEach((entry) => {
      const rating = Math.round(entry.rating);
      if (!groups.has(rating)) groups.set(rating, []);
      groups.get(rating).push(entry);
    });
    const ranked = new Map();
    let previousEnd = 0;
    Array.from(groups.keys()).sort((first, second) => second - first).forEach((rating) => {
      const group = groups.get(rating).sort((first, second) => (
        second.tiebreak - first.tiebreak
        || first.hash - second.hash
        || first.name.localeCompare(second.name, "es")
      ));
      const start = Math.max(buildPlayerWorldRank(rating), previousEnd + 1);
      group.forEach((entry, index) => ranked.set(entry.name, start + index));
      previousEnd = start + group.length - 1;
    });

    worldRankingCache = { key: cacheKey, ranked };
    return worldRankingCache;
  }

  function worldRankForPlayer(profile, gameData, season) {
    const ranking = buildWorldRanking(gameData);
    const rank = ranking.ranked.get(profile.name);
    if (Number.isFinite(rank)) return rank;
    return buildPlayerWorldRank(playerWorldRankingScore(profile, season));
  }

  function buildPlayerDonut(starts, substitute, unused) {
    const segments = [
      { value: starts, color: "#0c855c" },
      { value: substitute, color: "#e4ebe7" },
      { value: unused, color: "#f0ced0" }
    ];
    const total = Math.max(1, starts + substitute + unused);
    const circumference = 2 * Math.PI * 27;
    let offset = 0;
    const circles = segments
      .map((segment) => {
        const length = (segment.value / total) * circumference;
        const dash = `${length} ${circumference - length}`;
        const circle = `<circle cx="38" cy="38" r="27" fill="none" stroke="${segment.color}" stroke-width="9" stroke-dasharray="${dash}" stroke-dashoffset="${-offset}" />`;
        offset += length;
        return circle;
      })
      .join("");
    return `<svg viewBox="0 0 76 76" role="img" aria-label="${starts} titular, ${substitute} suplente, ${unused} sin convocar"><g transform="rotate(-90 38 38)">${circles}</g></svg>`;
  }

  function playerCareerLine(count, singular, plural) {
    return `${count} ${count === 1 ? singular : plural}`;
  }

  const SQUAD_NAME_MAX_NON_SPACE = 16;
  const SQUAD_NAME_MAX_TOTAL = 16;
  const LINEUP_NAME_MAX_NON_SPACE = 11;
  const LINEUP_NAME_MAX_TOTAL = 11;
  const SQUAD_NAME_PARTICLES = new Set([
    "de", "del", "da", "das", "do", "dos", "la", "las", "los", "le", "les", "lo",
    "van", "von", "ter", "ten", "der", "den", "di", "du", "el", "al", "bin", "ben",
    "y", "i", "e"
  ]);
  const SQUAD_NAME_SUFFIXES = new Set(["jr", "jr.", "júnior", "junior", "filho", "sobrinho"]);
  const SQUAD_NAME_OVERRIDES = {
    "Eric Puerto Huerta": "Puerto Huerta",
    "Lee Kang In": "Lee Kang In"
  };

  function countSquadNameNonSpace(value) {
    return Array.from(String(value)).filter((character) => !/\s/.test(character)).length;
  }

  function squadNameFits(value, maxTotal = SQUAD_NAME_MAX_TOTAL, maxNonSpace = SQUAD_NAME_MAX_NON_SPACE) {
    return Array.from(value).length <= maxTotal
      && countSquadNameNonSpace(value) <= maxNonSpace;
  }

  function clampSquadName(value, maxTotal = SQUAD_NAME_MAX_TOTAL, maxNonSpace = SQUAD_NAME_MAX_NON_SPACE) {
    const characters = Array.from(String(value).trim());
    let end = characters.length;
    while (end > 0) {
      const base = characters.slice(0, end).join("").trimEnd();
      const candidate = end < characters.length ? `${base}…` : base;
      if (squadNameFits(candidate, maxTotal, maxNonSpace)) return candidate;
      end -= 1;
    }
    return "…";
  }

  function getSquadSurname(name, maxTotal = SQUAD_NAME_MAX_TOTAL, maxNonSpace = SQUAD_NAME_MAX_NON_SPACE) {
    const tokens = String(name).trim().split(/\s+/).filter(Boolean);
    if (tokens.length <= 1) return tokens[0] || "";
    const last = tokens[tokens.length - 1];
    if (SQUAD_NAME_SUFFIXES.has(last.toLowerCase())) {
      if (tokens.length === 2) return `${tokens[0]} ${last}`;
      if (tokens.length > 2) return `${tokens[tokens.length - 2]} ${last}`;
    }
    let start = tokens.length - 1;
    while (start > 0 && SQUAD_NAME_PARTICLES.has(tokens[start - 1].toLowerCase())) {
      start -= 1;
    }
    let candidate = tokens.slice(start).join(" ");
    if (start === tokens.length - 1 && tokens.length >= 4) {
      const twoTokens = tokens.slice(-2).join(" ");
      if (squadNameFits(twoTokens, maxTotal, maxNonSpace)) candidate = twoTokens;
    }
    return candidate;
  }

  function formatSquadDisplayName(name, maxTotal = SQUAD_NAME_MAX_TOTAL, maxNonSpace = SQUAD_NAME_MAX_NON_SPACE) {
    const original = String(name || "").trim();
    if (!original) return "";
    const candidate = SQUAD_NAME_OVERRIDES[original] || original;
    if (squadNameFits(candidate, maxTotal, maxNonSpace)) return candidate;
    return clampSquadName(getSquadSurname(candidate, maxTotal, maxNonSpace), maxTotal, maxNonSpace);
  }

  function buildPlayerListingChips(detail) {
    const chips = [];
    if (detail.transferListed) {
      chips.push(`<span class="player-listing-chip is-transfer">${transferListIcon}<span>Transferible</span></span>`);
    }
    if (detail.cedible) {
      chips.push(`<span class="player-listing-chip is-cedible">${cedibleListIcon}<span>Cedible</span></span>`);
    }
    return chips.join("");
  }

  function buildSquadListingTags(player, options = {}) {
    const tags = [];
    if (player.transferListed) {
      tags.push('<span class="squad-listing-tag is-transfer" title="En la lista de transferibles" aria-label="En la lista de transferibles">LT</span>');
    }
    if (player.cedible) {
      tags.push('<span class="squad-listing-tag is-cedible" title="En la lista de cedibles" aria-label="En la lista de cedibles">LC</span>');
    }
    if (player.loanedOutTo && !options.hideLoanOut) {
      tags.push(`<span class="squad-listing-tag is-loan-out" title="Cedido a ${player.loanedOutTo}" aria-label="Cedido a ${player.loanedOutTo}">CED<span class="squad-listing-tag-arrow" aria-hidden="true">→</span></span>`);
    }
    if (player.loanedInFrom) {
      tags.push(`<span class="squad-listing-tag is-loan-in" title="Cedido por ${player.loanedInFrom}" aria-label="Cedido por ${player.loanedInFrom}"><span class="squad-listing-tag-arrow" aria-hidden="true">←</span>CED</span>`);
    }
    return `<span class="squad-listing-tags" data-squad-listing-tags${tags.length ? "" : " hidden"}>${tags.join("")}</span>`;
  }

  function playerListingStatusLabel(player) {
    return [
      player.transferListed ? "transferible" : "",
      player.cedible ? "cedible" : "",
      player.loanedOutTo ? `cedido a ${player.loanedOutTo}` : "",
      player.loanedInFrom ? `cedido por ${player.loanedInFrom}` : ""
    ].filter(Boolean).join(" y ");
  }

  function renderPlayerHero(detail, gameData) {
    const flag = playerFlagHtml(detail.country, 16);
    const crest = gameData.crestHtml || "";
    const ratingClass = lineupRatingClass(detail.rating);
    const potentialShown = detail.age >= 33 ? detail.rating : Math.max(detail.rating, Number(detail.potential) || 0);
    const role = currentPlayerRole(detail);
    const traitTags = getPlayerTraits(detail.traits)
      .map((trait) => `<button class="player-tag player-trait-pill is-tone-${trait.tone || "blue"}${trait.negative ? " is-negative" : ""}" type="button" data-trait="${trait.id}" aria-label="${trait.name}. ${trait.description}">${trait.name}</button>`)
      .join("");
    const listingChips = buildPlayerListingChips(detail);
    const loanOut = detail.loanedOutTo || "";
    const loanIn = detail.loanedInFrom || "";
    const loanClubName = loanOut || loanIn;
    const loanClubLabel = loanOut ? `Cedido a ${loanOut}` : loanIn ? `Cedido por ${loanIn}` : "";
    const loanClubRow = loanClubName
      ? `<p class="player-loan-club is-${loanOut ? "loan-out" : "loan-in"}"><span class="player-club-crest">${clubCrestMarkup(loanClubName)}</span><span>${loanClubLabel}</span></p>`
      : "";
    const secondaryPositions = Array.from(new Set(
      (Array.isArray(detail.positions) && detail.positions.length ? detail.positions : [detail.position])
        .filter((position) => position && position !== detail.position)
    ));
    const secondaryMarkup = secondaryPositions.length
      ? `<span class="player-secondary-positions" aria-label="Posiciones secundarias: ${secondaryPositions.join(", ")}">${secondaryPositions
          .map((position) => `<span class="player-secondary-position is-${positionTagGroup(position)}">${position}</span>`)
          .join("")}</span>`
      : "";
    return `
      <section class="player-hero" aria-label="${detail.name}">
        <div class="player-hero-top">
          <span class="player-avatar-wrap">
            <span class="player-avatar">${playerAvatarMarkup(detail)}</span>
            <span class="player-number" aria-label="Dorsal ${detail.number}">${detail.number}</span>
            ${detail.captain ? '<span class="player-captain">C</span>' : ""}
          </span>
          <div class="player-identity">
            <h3>${detail.name}</h3>
            <p><span class="player-club-crest">${crest}</span><span>${gameData.club}</span></p>
            ${loanClubRow}
            ${detail.retiring ? '<p class="retiring-note">Se retira a final de temporada</p>' : ""}
            <p><span class="player-flag">${flag}</span><span>${detail.countryName}</span></p>
          </div>
          <div class="player-hero-side">
            <div class="player-scores">
              <span class="player-score">
                <span class="player-rating ${ratingClass}">${detail.rating}</span>
                <small>GRL</small>
                ${trendMarkup(detail)}
              </span>
              <span class="player-score">
                <span class="player-rating ${lineupRatingClass(potentialShown)}">${potentialShown}</span>
                <small>POT</small>
              </span>
            </div>
            <span class="squad-pos-box player-position-tag is-${positionTagGroup(detail.position)}">
              <strong>${detail.position}</strong>
            </span>
          </div>
        </div>
        ${secondaryMarkup}
        <div class="player-hero-tags">
          <span class="player-role-pill is-${playerRoleTone(role)}" title="Rol actual en la plantilla">${role}</span>
          ${traitTags}
          <span class="player-listing-chips" data-player-listing-chips${listingChips ? "" : " hidden"}>${listingChips}</span>
          <button class="player-contract-chip" type="button" data-player-contract>
            Contrato: ${detail.contract}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        </div>
        <div class="player-hero-stats">
          <span class="player-hero-stat"><small>Pie</small><strong>${detail.foot}</strong></span>
          <span class="player-hero-stat"><small>Edad</small><strong>${detail.age}</strong></span>
          <span class="player-hero-stat"><small>Salario</small><strong>${formatEuroCompact(detail.salary)}</strong></span>
          <span class="player-hero-stat"><small>Valor</small><strong>${formatEuroCompact(detail.value)}</strong></span>
        </div>
      </section>`;
  }

  function renderPlayerResumen(detail) {
    const season = detail.season;
    const rank = detail.worldRank.toLocaleString("es-ES");
    const rankTrend = `<span class="player-rank-trend is-flat" title="Desempate: rendimiento, potencial, edad y valor de mercado">GRL ${detail.rating} · desempate por rendimiento</span>`;
    const donut = buildPlayerDonut(season.starts, season.substitute, season.unused);
    return `
      <section class="player-panel" data-player-panel="resumen" id="player-panel-resumen" role="tabpanel" aria-labelledby="player-tab-resumen">
        <article class="player-card player-rank-card">
          <div class="player-rank-copy">
            <span class="player-card-title">Ranking mundial</span>
            <strong class="player-rank-number">#${rank}</strong>
            ${rankTrend}
          </div>
          <div class="player-rank-visual">
            <div class="player-donut">${donut}</div>
            <span class="player-rank-caption">
              <span class="player-rank-key is-starter"><i class="is-starter" aria-hidden="true"></i>${season.starts} Titular</span>
              <span class="player-rank-key is-substitute"><i class="is-substitute" aria-hidden="true"></i>${season.substitute} Suplente</span>
              <span class="player-rank-key is-unused"><i class="is-unused" aria-hidden="true"></i>${season.unused} No conv.</span>
            </span>
          </div>
        </article>
        <article class="player-card">
          <h3>Estadísticas Temporada Actual</h3>
          <div class="player-season-stats">
            <span class="player-season-stat">
              <span class="player-nota">-</span>
              <small>Nota media</small>
            </span>
            <span class="player-season-stat">
              <strong>${season.goals}${ballIcon}</strong>
              <small>Goles</small>
            </span>
            <span class="player-season-stat">
              <strong>${season.assists}${bootIcon}</strong>
              <small>Asistencias</small>
            </span>
            <span class="player-season-stat">
              <strong>-<span class="player-award-icon">${trophyIcon}</span></strong>
              <small>MVP</small>
            </span>
          </div>
          <div class="player-season-meta">
            <span><strong>${season.matches}</strong> Partidos</span>
            <span><i class="player-card-shape is-yellow"></i>${season.yellow} Amarilla${season.yellow === 1 ? "" : "s"}</span>
            <span><i class="player-card-shape is-red"></i>${season.red} Roja${season.red === 1 ? "" : "s"}</span>
          </div>
        </article>
        <article class="player-card">
          <h3>Histórico en tu partida</h3>
          ${detail.career.matches
            ? `<p class="player-career-line">${playerCareerLine(detail.career.matches, "Partido", "Partidos")} · ${playerCareerLine(detail.career.goals, "Gol", "Goles")} · ${playerCareerLine(detail.career.assists, "Asistencia", "Asistencias")} · ${playerCareerLine(detail.career.titles, "Título", "Títulos")}</p>`
            : '<p class="player-empty">Sin datos</p>'}
        </article>
      </section>`;
  }

  function renderPlayerPartidos(detail) {
    const rows = detail.matches
      .map((match) => {
        const events = [];
        if (match.goals) events.push(`<span class="player-match-event" aria-label="${match.goals} gol${match.goals === 1 ? "" : "es"}">${match.goals > 1 ? match.goals : ""}${ballIcon}</span>`);
        if (match.assists) events.push(`<span class="player-match-event" aria-label="${match.assists} asistencia${match.assists === 1 ? "" : "s"}">${match.assists > 1 ? match.assists : ""}${bootIcon}</span>`);
        if (match.yellow) events.push(`<span class="player-card-shape is-yellow" aria-label="Tarjeta amarilla"></span>`);
        if (match.red) events.push(`<span class="player-card-shape is-red" aria-label="Tarjeta roja"></span>`);
        return `
          <div class="player-match-row">
            <span class="player-match-comp">${playerCompetitionMark(match.competition)}</span>
            <div class="player-match-main">
              <div class="player-match-teams">
                <span class="player-match-crest">${match.homeCrest}</span>
                <strong>${match.homeName}</strong>
                <span class="player-match-score">${match.homeScore} - ${match.awayScore}</span>
                <strong>${match.awayName}</strong>
                <span class="player-match-crest">${match.awayCrest}</span>
              </div>
              <span class="player-match-meta">${match.competition} · ${match.stage} · ${match.dateLabel}</span>
            </div>
            <span class="player-match-side">
              <span class="player-match-check" aria-label="Jugado">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 6.5" /></svg>
              </span>
                            <span class="player-match-events">${events.join("")}</span>
                          </span>
          </div>`;
      })
      .join("");
    return `
      <section class="player-panel" data-player-panel="partidos" id="player-panel-partidos" role="tabpanel" aria-labelledby="player-tab-partidos" hidden>
        <article class="player-card player-match-card">
          <header class="player-panel-head">
            <h3>Partidos · Temporada ${detail.seasonLabel}</h3>
            <button class="player-filter" type="button" data-player-filter>
              Todos (${detail.season.matches})
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </header>
          <div class="player-match-list">${rows || '<p class="player-empty">Sin partidos registrados.</p>'}</div>
        </article>
      </section>`;
  }

  function buildPlayerValueChart(history) {
    const width = 340;
    const height = 152;
    const left = 36;
    const right = 12;
    const top = 40;
    const bottom = 28;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const values = history.map((point) => point.value);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const span = Math.max(1, max - min);
    const pad = span * 0.16;
    const singlePoint = history.length === 1;
    const yMax = singlePoint ? Math.max(1, max * 1.12) : max + pad;
    const yMin = singlePoint ? 0 : Math.max(0, min - pad);
    const coords = history.map((point, index) => ({
      x: left + (plotWidth * index) / Math.max(1, history.length - 1),
      y: top + plotHeight - ((point.value - yMin) / (yMax - yMin)) * plotHeight,
      point
    }));
    let line = "";
    coords.forEach((coord, index) => {
      if (index === 0) {
        line += `M ${coord.x.toFixed(1)} ${coord.y.toFixed(1)}`;
        return;
      }
      const previous = coords[index - 1];
      const midX = (previous.x + coord.x) / 2;
      line += ` C ${midX.toFixed(1)} ${previous.y.toFixed(1)}, ${midX.toFixed(1)} ${coord.y.toFixed(1)}, ${coord.x.toFixed(1)} ${coord.y.toFixed(1)}`;
    });
    const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${(top + plotHeight).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(top + plotHeight).toFixed(1)} Z`;
    const gridLines = [0, 0.5, 1]
      .map((ratio) => {
        const y = top + plotHeight * ratio;
        const value = yMax - (yMax - yMin) * ratio;
        return `
          <line x1="${left}" y1="${y.toFixed(1)}" x2="${width - right}" y2="${y.toFixed(1)}" stroke="#e8eeea" stroke-width="1" stroke-dasharray="3 4" />
          <text x="0" y="${(y + 3).toFixed(1)}" class="player-chart-label">${formatCompactValue(value)}</text>`;
      })
      .join("");
    const yearLabels = coords
      .map((coord) => `<text x="${coord.x.toFixed(1)}" y="${height - 6}" text-anchor="middle" class="player-chart-year">${coord.point.year}</text>`)
      .join("");
    const dots = coords
      .map((coord, index) => `<circle cx="${coord.x.toFixed(1)}" cy="${coord.y.toFixed(1)}" r="2.6" fill="#ffffff" stroke="#0c855c" stroke-width="1.7" data-value-point="${index}" data-value="${coord.point.value}" data-season="${coord.point.season}" data-club="${coord.point.club}" />`)
      .join("");
    const clubLogos = coords
      .map((coord) => {
        const logoY = Math.max(10, coord.y - 17);
        return `<span class="player-value-club" style="left:${((coord.x / width) * 100).toFixed(2)}%; top:${((logoY / height) * 100).toFixed(2)}%" title="${coord.point.club} · ${coord.point.year}">${coord.point.clubCrest || ""}</span>`;
      })
      .join("");
    return `
      <div class="player-value-chart-wrap" data-value-chart data-width="${width}" data-height="${height}">
        <svg class="player-value-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Evolución del valor del jugador">
          <defs>
            <linearGradient id="playerValueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0c855c" stop-opacity=".22" />
              <stop offset="100%" stop-color="#0c855c" stop-opacity="0" />
            </linearGradient>
          </defs>
          ${gridLines}
          <path d="${area}" fill="url(#playerValueFill)" />
          <path d="${line}" fill="none" stroke="#0c855c" stroke-width="2.1" stroke-linecap="round" />
          <line class="player-value-guide" data-value-guide x1="0" y1="${top}" x2="0" y2="${(top + plotHeight).toFixed(1)}" stroke="#0c855c" stroke-width="1.4" stroke-dasharray="3 3" opacity="0" />
          <circle class="player-value-active-dot" data-value-active-dot cx="0" cy="0" r="6" fill="#0c855c" opacity="0" pointer-events="none" />
          ${dots}
          ${yearLabels}
        </svg>
        <div class="player-value-clubs">${clubLogos}</div>
        <div class="player-value-tooltip" data-value-tooltip hidden></div>
      </div>`;
  }

  function hideValueChartPress() {
    if (!valueChartPress) return;
    const wrap = valueChartPress.wrap;
    const guide = wrap.querySelector("[data-value-guide]");
    const activeDot = wrap.querySelector("[data-value-active-dot]");
    const tooltip = wrap.querySelector("[data-value-tooltip]");
    if (guide) guide.setAttribute("opacity", "0");
    if (activeDot) {
      activeDot.setAttribute("opacity", "0");
      activeDot.setAttribute("cx", "0");
      activeDot.setAttribute("cy", "0");
    }
    if (tooltip) tooltip.hidden = true;
  }

  function updateValueChartPress(wrap, clientX) {
    const svg = wrap.querySelector(".player-value-chart");
    const points = svg ? Array.from(svg.querySelectorAll("[data-value-point]")) : [];
    const guide = wrap.querySelector("[data-value-guide]");
    const activeDot = wrap.querySelector("[data-value-active-dot]");
    const tooltip = wrap.querySelector("[data-value-tooltip]");
    if (!svg || !points.length || !guide || !activeDot || !tooltip) return;
    const width = Number(wrap.dataset.width) || 340;
    const height = Number(wrap.dataset.height) || 152;
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const chartX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) * width;
    let nearest = points[0];
    let bestDistance = Infinity;
    points.forEach((point) => {
      const x = Number(point.getAttribute("cx")) || 0;
      const distance = Math.abs(x - chartX);
      if (distance < bestDistance) {
        bestDistance = distance;
        nearest = point;
      }
    });
    const x = Number(nearest.getAttribute("cx")) || 0;
    const y = Number(nearest.getAttribute("cy")) || 0;
    const value = Number(nearest.dataset.value) || 0;
    const season = nearest.dataset.season || "";
    const club = nearest.dataset.club || "";
    guide.setAttribute("x1", x.toFixed(1));
    guide.setAttribute("x2", x.toFixed(1));
    guide.setAttribute("opacity", "1");
    activeDot.setAttribute("cx", x.toFixed(1));
    activeDot.setAttribute("cy", y.toFixed(1));
    activeDot.setAttribute("opacity", "0.16");
    tooltip.innerHTML = `<strong>${value.toLocaleString("es-ES")} €</strong><small>${season}${club ? ` · ${club}` : ""}</small>`;
    tooltip.style.left = `${(x / width) * 100}%`;
    tooltip.style.top = `${(y / height) * 100}%`;
    tooltip.classList.toggle("is-left", x > width * 0.55);
    tooltip.hidden = false;
  }

  function moveValueChartPress(event) {
    if (!valueChartPress) return;
    updateValueChartPress(valueChartPress.wrap, event.clientX);
  }

  function endValueChartPress() {
    hideValueChartPress();
    valueChartPress = null;
    window.removeEventListener("pointermove", moveValueChartPress);
    window.removeEventListener("pointerup", endValueChartPress);
    window.removeEventListener("pointercancel", endValueChartPress);
  }

  function beginValueChartPress(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const wrap = event.target.closest ? event.target.closest(".player-value-chart-wrap") : null;
    if (!wrap) return;
    valueChartPress = { wrap };
    updateValueChartPress(wrap, event.clientX);
    window.addEventListener("pointermove", moveValueChartPress, { passive: true });
    window.addEventListener("pointerup", endValueChartPress);
    window.addEventListener("pointercancel", endValueChartPress);
  }

  function renderPlayerHistorial(detail) {
    const history = detail.valueHistory;
    const maximum = Math.max(...history.map((point) => point.value));
    const rows = detail.seasons
      .map((row) => `
        <div class="player-season-row${row.current ? " is-current" : ""}">
          <div class="player-season-copy">
            <strong>${row.season} · ${row.competition}</strong>
            <small>${row.club}</small>
          </div>
          <div class="player-season-numbers">
            <span>${row.matches} PJ</span>
            <span>${row.goals}${ballIcon}</span>
            <span>${row.assists}${bootIcon}</span>
          </div>
        </div>`)
      .join("");
    return `
      <section class="player-panel" data-player-panel="historial" id="player-panel-historial" role="tabpanel" aria-labelledby="player-tab-historial" hidden>
        <article class="player-card">
          <header class="player-panel-head">
            <h3>Evolución de valor</h3>
            <span class="player-mini-pill">Máx: ${formatEuroCompact(maximum)}</span>
          </header>
          ${buildPlayerValueChart(history)}
        </article>
        <article class="player-card">
          <h3>Trayectoria por temporada</h3>
          <div class="player-season-list">${rows}</div>
        </article>
      </section>`;
  }

  function renderPlayerPalmares(detail, gameData) {
    const clubRows = detail.clubTitles
      .map((title) => `
        <div class="player-honor-row">
          <span class="player-honor-icon">${trophyIcon}</span>
          <span class="player-honor-crest">${gameData.crestHtml || ""}</span>
          <span class="player-honor-copy">
            <strong>${title.name}</strong>
            <small>${title.season} · ${title.club}</small>
          </span>
          <span class="player-honor-count">x${title.count}</span>
        </div>`)
      .join("");
    const awardRows = detail.individualAwards
      .map((award) => {
        const icon = award.icon === "boot" ? bootIcon : award.icon === "medal" ? medalIcon : trophyIcon;
        return `
          <div class="player-honor-row">
            <span class="player-honor-icon">${icon}</span>
            <span class="player-honor-crest is-empty"></span>
            <span class="player-honor-copy">
              <strong>${award.title}</strong>
              <small>${award.meta}</small>
            </span>
            <span class="player-honor-count is-soft">x${award.count}</span>
          </div>`;
      })
      .join("");
    const clubTotal = detail.clubTitles.reduce((total, title) => total + title.count, 0);
    const awardTotal = detail.individualAwards.reduce((total, award) => total + award.count, 0);
    return `
      <section class="player-panel" data-player-panel="palmares" id="player-panel-palmares" role="tabpanel" aria-labelledby="player-tab-palmares" hidden>
        <article class="player-card">
          <header class="player-panel-head">
            <h3>Títulos de Club</h3>
            <span class="player-mini-pill is-soft">${playerCareerLine(clubTotal, "Título", "Títulos")}</span>
          </header>
          ${clubRows || '<p class="player-empty">Sin datos</p>'}
        </article>
        <article class="player-card">
          <header class="player-panel-head">
            <h3>Premios Individuales</h3>
            <span class="player-mini-pill">${playerCareerLine(awardTotal, "Premio", "Premios")}</span>
          </header>
          ${awardRows || '<p class="player-empty">Sin datos</p>'}
        </article>
      </section>`;
  }

  function renderPlayerDetail(detail) {
    const gameData = detail.marketData || currentGameData;
    if (!gameData) return;
    const tabs = [
      { key: "resumen", label: "Resumen" },
      { key: "partidos", label: "Partidos" },
      { key: "historial", label: "Historial" },
      { key: "palmares", label: "Palmarés" }
    ];
    const tabHtml = tabs
      .map((tab) => {
        const isActive = tab.key === playerActiveTab;
        return `<button class="player-tab${isActive ? " is-active" : ""}" type="button" role="tab" id="player-tab-${tab.key}" aria-selected="${isActive}" aria-controls="player-panel-${tab.key}" data-player-tab="${tab.key}">${tab.label}</button>`;
      })
      .join("");
    playerContent.innerHTML = `
      ${renderPlayerHero(detail, gameData)}
      <nav class="player-tabs" role="tablist" aria-label="Secciones de la ficha del jugador">${tabHtml}</nav>
      <div class="player-panels">
        ${renderPlayerResumen(detail)}
        ${renderPlayerPartidos(detail)}
        ${renderPlayerHistorial(detail)}
        ${renderPlayerPalmares(detail, gameData)}
      </div>`;
    renderPlayerActions(detail);
    updatePlayerPreselectButton(detail);
    setPlayerTab(playerActiveTab);
  }

  function renderPlayerActions(detail) {
    if (!playerActions) return;
    // Jugador de otro club: sin acciones de plantilla (fichar aún no existe)
    playerActions.hidden = Boolean(detail.marketData);
    playerSheet.classList.toggle("is-market-player", Boolean(detail.marketData));
    if (detail.marketData) { playerActions.innerHTML = ""; return; }
    const transferTitle = detail.transferListed
      ? "Quitar de la lista de transferibles"
      : "Añadir a la lista de transferibles";
    const cedibleTitle = detail.cedible
      ? "Quitar de la lista de cedibles"
      : "Añadir a la lista de cedibles";
    playerActions.innerHTML = `
      <button class="player-listing-btn is-transfer${detail.transferListed ? " is-active" : ""}" id="playerTransferToggle" type="button" aria-pressed="${detail.transferListed}" aria-label="${transferTitle}" title="${transferTitle}">
        ${transferListIcon}
        <span>Transferible</span>
      </button>
      <button class="player-listing-btn is-cedible${detail.cedible ? " is-active" : ""}" id="playerCedibleToggle" type="button" aria-pressed="${detail.cedible}" aria-label="${cedibleTitle}" title="${cedibleTitle}">
        ${cedibleListIcon}
        <span>Cedible</span>
      </button>`;
  }

  function updatePlayerPreselectButton(detail) {
    if (!playerPreselect) return;
    playerPreselect.classList.toggle("is-active", Boolean(detail.preselected));
    playerPreselect.setAttribute("aria-pressed", String(Boolean(detail.preselected)));
    playerPreselect.setAttribute("aria-label", detail.preselected ? "Quitar de la preselección del mercado" : "Añadir a la preselección del mercado");
    playerPreselect.title = detail.preselected ? "Quitar de la preselección del mercado" : "Añadir a la preselección del mercado";
  }

  let playerReturnScroll = 0;
  function setPlayerTab(tab) {
    if (!playerContent) return;
    hideTraitTooltip();
    const nextTab = ["resumen", "partidos", "historial", "palmares"].includes(tab) ? tab : "resumen";
    playerActiveTab = nextTab;
    playerContent.querySelectorAll("[data-player-tab]").forEach((button) => {
      const isActive = button.dataset.playerTab === nextTab;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-selected", String(isActive));
    });
    const panels = playerContent.querySelector(".player-panels");
    const keep = playerScroll ? playerScroll.scrollTop : 0;
    playerContent.querySelectorAll("[data-player-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.playerPanel !== nextTab;
    });
    if (!panels || !playerScroll) return;
    // Solo se rellena lo justo para no mover el scroll al pasar a una pestaña más corta
    panels.style.minHeight = "";
    if (keep > 0) {
      const top = panels.getBoundingClientRect().top - playerScroll.getBoundingClientRect().top + playerScroll.scrollTop;
      const bottom = parseFloat(getComputedStyle(playerScroll).paddingBottom) || 0;
      panels.style.minHeight = `${Math.max(0, keep + playerScroll.clientHeight - top - bottom)}px`;
      playerScroll.scrollTop = keep;
    }
  }

  const PLAYER_ROLES = [
    "Jugador clave",
    "Titular",
    "Rotación",
    "Suplente",
    "Joven promesa",
    "Reserva",
    "No necesario"
  ];
  const LEGACY_ROLE_LABELS = {
    Crucial: "Jugador clave",
    Importante: "Titular"
  };
  const PLAYER_ROLE_SLOTS = {
    goalkeeper: 1,
    defender: 4,
    midfielder: 4,
    forward: 3
  };
  const PLAYER_ROLE_TONES = {
    "Jugador clave": "key",
    "Titular": "starter",
    "Rotación": "rotation",
    "Suplente": "backup",
    "Joven promesa": "prospect",
    "Reserva": "reserve",
    "No necesario": "unneeded"
  };
  const CONTRACT_DURATION_FACTORS = {
    1: 0.97,
    2: 0.985,
    3: 1,
    4: 1.03
  };
  const bonusCalendarIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /><path d="m9 15 2 2 4-4" /></svg>`;
  const BONUS_TYPES = [
    { id: "goals", label: "Goles", title: "Prima por gol", suffix: "/ gol", icon: ballIcon },
    { id: "assists", label: "Asistencia", title: "Prima por asistencia", suffix: "/ asist.", icon: bootIcon },
    { id: "matches", label: "Partidos", title: "Prima por partido jugado", suffix: "/ partido", icon: bonusCalendarIcon },
    { id: "titles", label: "Campeón", title: "Prima por título", suffix: "/ título", icon: trophyIcon }
  ];

  function bonusTypeDefinition(type) {
    return BONUS_TYPES.find((bonus) => bonus.id === type) || BONUS_TYPES[0];
  }

  function normalizeContractBonuses(bonuses) {
    const byType = new Map();
    (Array.isArray(bonuses) ? bonuses : []).forEach((bonus) => {
      const definition = BONUS_TYPES.find((candidate) => candidate.id === (bonus && bonus.type));
      if (!definition) return;
      const amount = Math.max(0, Math.round(Number(bonus.amount) || 0));
      if (!amount || byType.has(definition.id)) return;
      byType.set(definition.id, { type: definition.id, amount });
    });
    return BONUS_TYPES.map((definition) => byType.get(definition.id)).filter(Boolean);
  }

  function buildContractBonusMarkup(draft) {
    const bonuses = Array.isArray(draft.bonuses) ? draft.bonuses : [];
    const rows = bonuses.map((bonus, index) => {
      const definition = bonusTypeDefinition(bonus.type);
      return `
        <button class="contract-bonus-row" type="button" data-contract-bonus-edit="${index}">
          <span class="contract-bonus-icon">${definition.icon}</span>
          <span class="contract-bonus-copy"><strong>${definition.title}</strong><small>+ €${formatThousands(bonus.amount)} ${definition.suffix}</small></span>
          <span class="contract-bonus-pencil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" /><path d="m13.5 7.5 3 3" /></svg></span>
        </button>`;
    }).join("");
    const canAdd = bonuses.length < BONUS_TYPES.length;
    const addRow = canAdd
      ? `<button class="contract-bonus-row is-dashed" type="button" data-contract-bonus-add>
          <span class="contract-bonus-icon is-plus">+</span>
          <span class="contract-bonus-copy"><strong>Añadir bonus</strong><small>Goles, asistencias, partidos o título</small></span>
        </button>`
      : "";
    return {
      className: bonuses.length ? "" : " is-empty",
      markup: rows + addRow
    };
  }

  function normalizePlayerRole(role) {
    const mapped = LEGACY_ROLE_LABELS[role] || role;
    return PLAYER_ROLES.includes(mapped) ? mapped : "";
  }

  function inferPlayerRole(detail) {
    const rating = Number(detail && detail.rating) || 0;
    const age = Number(detail && detail.age) || 30;
    if (rating >= 78) return "Jugador clave";
    if (rating >= 68) return "Titular";
    if (age <= 23) return "Joven promesa";
    if (rating >= 58) return "Rotación";
    if (rating >= 50) return "Suplente";
    if (rating >= 40) return "Reserva";
    return "No necesario";
  }

  function playerRoleInSquad(player, squad) {
    const pool = Array.isArray(squad) ? squad : [];
    const group = player.positionGroup || positionGroupFromCode(player.position);
    const slots = PLAYER_ROLE_SLOTS[group] || 4;
    const others = pool.filter((item) => item && item.name !== player.name);
    const groupOf = (item) => item.positionGroup || positionGroupFromCode(item.position);
    const better = others.filter((item) => groupOf(item) === group && Number(item.rating) >= Number(player.rating)).length;
    const overall = others.filter((item) => Number(item.rating) > Number(player.rating)).length;
    const top = others.map((item) => Number(item.rating) || 0).sort((first, second) => second - first).slice(0, 11);
    const topAverage = top.length ? top.reduce((total, value) => total + value, 0) / top.length : Number(player.rating) || 0;
    const gap = topAverage - (Number(player.rating) || 0);
    const age = Number(player.age) || 30;
    const potential = Number(player.potential) || Number(player.rating) || 0;
    if (better < slots) return overall < 3 ? "Jugador clave" : "Titular";
    if (age <= 23 && potential >= (Number(player.rating) || 0) + 5) return "Joven promesa";
    if (better < slots + 2) return "Rotación";
    if (age >= 31 && better >= slots + 3) return "No necesario";
    if (better < slots + 4 && gap <= 14) return "Suplente";
    if (gap <= 22 && better < slots + 7) return "Reserva";
    return "No necesario";
  }

  function currentPlayerRole(detail) {
    return normalizePlayerRole(detail && detail.currentRole)
      || normalizePlayerRole(detail && detail.role)
      || normalizePlayerRole(detail && detail.defaultRole)
      || inferPlayerRole(detail);
  }

  function playerRoleTone(role) {
    return PLAYER_ROLE_TONES[role] || "backup";
  }

  function contractDefaultRole(detail) {
    return currentPlayerRole(detail);
  }

  function roundContractSalary(value) {
    return Math.max(500, Math.round(Number(value) / 500) * 500);
  }

  function formatThousands(value) {
    const safe = Math.max(0, Math.round(Number(value) || 0));
    return String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function formatEditableNumberInput(input, value) {
    if (!input) return;
    const formatted = formatThousands(value);
    if (input.value === formatted) return;
    input.value = formatted;
    try {
      const end = formatted.length;
      input.setSelectionRange(end, end);
    } catch (error) {
      // El input puede no estar enfocado; en ese caso no hace falta caret.
    }
  }

  function contractDurationFactor(years) {
    return CONTRACT_DURATION_FACTORS[Number(years)] || 1;
  }

  function refreshContractDraftForDuration(draft) {
    if (!draft) return;
    const factor = contractDurationFactor(draft.years);
    draft.expected = roundContractSalary(draft.baseExpected * factor);
    draft.low = roundContractSalary(draft.baseLow * factor);
    draft.high = Math.max(draft.low + 500, roundContractSalary(draft.baseHigh * factor));
  }

  function contractMinimumSalary(draft) {
    if (!draft) return 500;
    return Math.max(500, roundContractSalary(draft.expected * 0.835));
  }

  function buildContractDraft(detail) {
    const current = detail.salary;
    const low = roundContractSalary(current * 1.02);
    const high = Math.max(low + 500, roundContractSalary(current * 1.18));
    const min = Math.max(500, roundContractSalary(current * 0.9));
    const max = Math.max(high + 500, roundContractSalary(current * 1.38));
    const baseExpected = Math.max(min, Math.min(max, roundContractSalary(current * 1.06)));
    const years = 3;
    const role = contractDefaultRole(detail);
    const bonuses = Array.isArray(detail.bonuses)
      ? normalizeContractBonuses(detail.bonuses)
      : [];
    const draft = {
      current,
      min,
      max,
      baseLow: low,
      baseHigh: high,
      baseExpected,
      low,
      high,
      expected: baseExpected,
      salary: baseExpected,
      years,
      role,
      bonuses
    };
    refreshContractDraftForDuration(draft);
    draft.salary = draft.expected;
    return draft;
  }

  function contractProbabilityInfo(draft) {
    const percent = Math.max(
      25,
      Math.min(99, Math.round(88 + ((draft.salary - draft.expected) / Math.max(500, draft.expected)) * 170))
    );
    const label = percent >= 80 ? "Alta" : percent >= 60 ? "Media" : "Baja";
    const tone = percent >= 80 ? "high" : percent >= 60 ? "mid" : "low";
    return { percent, label, tone };
  }

  function renderContractView() {
    if (!currentPlayerDetail || !currentGameData) return;
    const detail = currentPlayerDetail;
    const draft = contractDraft;
    if (!draft) return;
    const flag = playerFlagHtml(detail.country, 16);
    const budgetAmount = Number(String(currentGameData.budget || "").replace(/[^\d]/g, "")) || 0;
    contractBudget.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 7H5a2 2 0 0 1 0-4h13v4" /><path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H5" /><path d="M16 13h2" /></svg><span>Presupuesto: ${budgetAmount ? formatEuroCompact(budgetAmount) : "—"}</span>`;
    const durationPills = [1, 2, 3, 4]
      .map((years) => `<button class="contract-pill" type="button" data-contract-years="${years}" aria-pressed="${draft.years === years}">${years} año${years === 1 ? "" : "s"}</button>`)
      .join("");
    const rolePills = PLAYER_ROLES
      .map((role) => `<button class="contract-pill" type="button" data-contract-role="${role}" aria-pressed="${draft.role === role}">${role}</button>`)
      .join("");
    const remaining = detail.contractRemaining ? ` (${detail.contractRemaining})` : "";
    const currentRole = currentPlayerRole(detail);
    contractContent.innerHTML = `
      <article class="player-card contract-hero">
        <div class="contract-hero-top">
          <span class="player-avatar contract-avatar">${playerAvatarMarkup(detail)}</span>
          <div class="contract-identity">
            <div class="contract-name-row">
              <h3>${detail.name}</h3>
              <span class="contract-probability" id="contractProbability"></span>
            </div>
            <p><span class="player-flag">${flag}</span><span>· ${playerPositionLabel(detail.position)} ${detail.number === "S/D" ? "S/D" : `#${detail.number}`} · Media ${detail.rating}</span></p>
            <p class="contract-current">Actual: ${formatEuroCompact(detail.salary)}/sem${remaining}</p>
            <p class="contract-current">Rol actual: ${currentRole}</p>
          </div>
        </div>
      </article>
      <article class="player-card">
        <h3>Salario semanal</h3>
        <p class="contract-suggested" id="contractSuggested"></p>
        <div class="contract-salary-view">
          <span class="contract-salary-currency" aria-hidden="true">€</span>
          <input class="contract-salary-input" id="contractSalaryInput" type="text" inputmode="numeric" autocomplete="off" value="${formatThousands(draft.salary)}" aria-label="Salario semanal exacto" />
          <span>/ sem</span>
        </div>
        <p class="contract-required" id="contractRequired"></p>
        <div class="contract-slider-row">
          <button class="contract-step" type="button" data-contract-step="-500" aria-label="Bajar salario">−</button>
          <input class="player-salary-slider" id="contractSalary" type="range" min="${draft.min}" max="${draft.max}" step="500" value="${draft.salary}" aria-label="Salario semanal ofrecido" />
          <button class="contract-step" type="button" data-contract-step="500" aria-label="Subir salario">+</button>
        </div>
        <h4 class="contract-subtitle">Duración del contrato</h4>
        <div class="contract-pills">${durationPills}</div>
        <h4 class="contract-subtitle">Rol ofrecido</h4>
        <div class="contract-pills is-roles">${rolePills}</div>
      </article>
      <article class="player-card">
        <header class="contract-bonus-head">
          <h3>Bonus</h3>
          <span>Opcional</span>
        </header>
        <div class="contract-bonus-grid${buildContractBonusMarkup(draft).className}">${buildContractBonusMarkup(draft).markup}</div>
      </article>`;
    contractFooter.innerHTML = `
      <div class="contract-impact">
        <span>Impacto salarial</span>
        <strong id="contractImpact"></strong>
      </div>
      <button class="contract-submit" id="contractSubmit" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" /><path d="M14 3v6h6" /><path d="M8 13h8M8 17h5" /></svg>
        Enviar oferta
      </button>`;
    syncContractUI();
  }

  function syncContractUI(options = {}) {
    if (!contractDraft) return;
    refreshContractDraftForDuration(contractDraft);
    const draft = contractDraft;
    const salaryInput = document.getElementById("contractSalaryInput");
    const slider = document.getElementById("contractSalary");
    const probability = document.getElementById("contractProbability");
    const impact = document.getElementById("contractImpact");
    const suggested = document.getElementById("contractSuggested");
    const required = document.getElementById("contractRequired");
    if (salaryInput && !options.skipSalaryInput) salaryInput.value = formatThousands(draft.salary);
    if (suggested) suggested.textContent = `Sugerido: ${formatEuroCompact(draft.low)} - ${formatEuroCompact(draft.high)}`;
    if (required) required.textContent = `Aceptará desde ~${formatEuroCompact(contractMinimumSalary(draft))}/sem`;
    if (slider) {
      slider.value = String(draft.salary);
      const fill = draft.max === draft.min ? 0 : ((draft.salary - draft.min) / (draft.max - draft.min)) * 100;
      slider.style.setProperty("--fill", `${Math.max(0, Math.min(100, fill))}%`);
    }
    if (probability) {
      const info = contractProbabilityInfo(draft);
      probability.className = `contract-probability is-${info.tone}`;
      probability.textContent = `Probabilidad: ${info.label} (${info.percent}%)`;
    }
    if (impact) {
      const difference = draft.salary - draft.current;
      impact.textContent = `${difference > 0 ? "+" : difference < 0 ? "-" : ""}${formatEuroCompact(Math.abs(difference))} / sem`;
      impact.classList.toggle("is-negative", difference < 0);
      impact.classList.toggle("is-neutral", difference === 0);
    }
    contractContent.querySelectorAll("[data-contract-years]").forEach((button) => {
      const active = Number(button.dataset.contractYears) === draft.years;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    contractContent.querySelectorAll("[data-contract-role]").forEach((button) => {
      const active = button.dataset.contractRole === draft.role;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function playSheetEnter(sheet, direction) {
    if (!sheet) return;
    sheet.classList.remove("view-enter-left", "view-enter-right");
    void sheet.offsetWidth;
    sheet.classList.add(direction === "left" ? "view-enter-left" : "view-enter-right");
  }

  function renderContractBonusModal() {
    if (!contractBonusDraft || !contractDraft || !bonusContent) return;
    const draft = contractBonusDraft;
    const definition = bonusTypeDefinition(draft.type);
    const tiles = BONUS_TYPES.map((bonus) => {
      const active = bonus.id === draft.type;
      return `<button class="bonus-type${active ? " is-active" : ""}" type="button" data-bonus-type="${bonus.id}" aria-pressed="${active}">
        <span class="bonus-type-icon">${bonus.icon}</span>
        <span class="bonus-type-label">${bonus.label}</span>
      </button>`;
    }).join("");
    if (bonusModeTag) bonusModeTag.textContent = draft.editIndex >= 0 ? "Editando" : "Nuevo";
    bonusContent.innerHTML = `
      <div class="bonus-type-grid">${tiles}</div>
      <div class="bonus-amount-card">
        <span class="bonus-amount-label">Bonus</span>
        <div class="bonus-amount-field">
          <span class="bonus-amount-currency" aria-hidden="true">€</span>
          <input class="bonus-amount-input" id="bonusAmount" type="text" inputmode="numeric" autocomplete="off" value="${formatThousands(draft.amount)}" aria-label="Importe del bonus" />
          <span class="bonus-amount-suffix">${definition.suffix}</span>
        </div>
        <span class="bonus-amount-pencil" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" /><path d="m13.5 7.5 3 3" /></svg></span>
      </div>`;
  }

  function openContractBonusModal(editIndex = -1) {
    if (!contractDraft || !bonusSheet) return;
    const existing = editIndex >= 0 ? contractDraft.bonuses[editIndex] : null;
    if (existing) {
      contractBonusDraft = { editIndex, type: existing.type, amount: existing.amount };
    } else {
      const available = BONUS_TYPES.find((definition) => (
        !contractDraft.bonuses.some((bonus) => bonus.type === definition.id)
      ));
      if (!available) {
        showToast("Ya tienes todos los bonus posibles");
        return;
      }
      contractBonusDraft = { editIndex: -1, type: available.id, amount: 0 };
    }
    bonusReturnFocus = document.activeElement;
    renderContractBonusModal();
    if (contractSheet) contractSheet.inert = true;
    if (bonusBackdrop) bonusBackdrop.hidden = false;
    bonusSheet.hidden = false;
    if (bonusScroll) bonusScroll.scrollTop = 0;
    setTimeout(() => {
      if (bonusClose) bonusClose.focus({ preventScroll: true });
    }, 30);
  }

  function closeContractBonusModal(restoreFocus = true) {
    if (!bonusSheet || bonusSheet.hidden) return;
    bonusSheet.hidden = true;
    if (bonusBackdrop) bonusBackdrop.hidden = true;
    if (contractSheet) contractSheet.inert = false;
    contractBonusDraft = null;
    const target = bonusReturnFocus;
    bonusReturnFocus = null;
    if (restoreFocus && target && target.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
    }
  }

  function saveContractBonusDraft() {
    if (!contractDraft || !contractBonusDraft) return;
    const draft = contractBonusDraft;
    const amount = Math.max(0, Math.round(Number(draft.amount) || 0));
    if (!amount) {
      if (draft.editIndex >= 0) {
        contractDraft.bonuses.splice(draft.editIndex, 1);
      } else {
        showToast("Introduce un importe para el bonus");
        const amountInput = document.getElementById("bonusAmount");
        if (amountInput) amountInput.focus({ preventScroll: true });
        return;
      }
    } else {
      const duplicateIndex = contractDraft.bonuses.findIndex((bonus, index) => (
        bonus.type === draft.type && index !== draft.editIndex
      ));
      if (draft.editIndex >= 0) {
        if (duplicateIndex >= 0) {
          contractDraft.bonuses[duplicateIndex].amount = amount;
          contractDraft.bonuses.splice(draft.editIndex, 1);
        } else {
          contractDraft.bonuses[draft.editIndex] = { type: draft.type, amount };
        }
      } else if (duplicateIndex >= 0) {
        contractDraft.bonuses[duplicateIndex].amount = amount;
      } else {
        contractDraft.bonuses.push({ type: draft.type, amount });
      }
    }
    contractDraft.bonuses = normalizeContractBonuses(contractDraft.bonuses);
    const scrollTop = contractScroll ? contractScroll.scrollTop : 0;
    closeContractBonusModal(false);
    renderContractView();
    if (contractScroll) contractScroll.scrollTop = scrollTop;
    setTimeout(() => {
      const target = contractContent.querySelector("[data-contract-bonus-add]") || contractBack;
      if (target) target.focus({ preventScroll: true });
    }, 30);
  }

  function openContractView() {
    if (!currentPlayerDetail || !currentGameData || currentPlayerDetail.marketData) return;
    hideTraitTooltip();
    playerReturnScroll = playerScroll ? playerScroll.scrollTop : 0;
    contractDraft = buildContractDraft(currentPlayerDetail);
    renderContractView();
    if (contractScroll) contractScroll.scrollTop = 0;
    clearTimeout(playerSheetAnimationTimer);
    playerSheet.classList.remove("view-enter-left", "view-enter-right");
    playerSheet.hidden = true;
    contractSheet.hidden = false;
    playSheetEnter(contractSheet, "right");
    clearTimeout(contractSheetAnimationTimer);
    contractSheetAnimationTimer = setTimeout(() => {
      contractSheet.classList.remove("view-enter-left", "view-enter-right");
    }, 320);
    setTimeout(() => {
      if (contractBack) contractBack.focus({ preventScroll: true });
    }, 30);
  }

  function closeContractView(restoreFocus = true) {
    if (bonusSheet && !bonusSheet.hidden) closeContractBonusModal(false);
    clearTimeout(contractSheetAnimationTimer);
    contractSheet.classList.remove("view-enter-left", "view-enter-right");
    contractSheet.hidden = true;
    playerSheet.hidden = false;
    if (playerScroll) playerScroll.scrollTop = playerReturnScroll;
    playSheetEnter(playerSheet, "left");
    clearTimeout(playerSheetAnimationTimer);
    playerSheetAnimationTimer = setTimeout(() => {
      playerSheet.classList.remove("view-enter-left", "view-enter-right");
    }, 320);
    contractDraft = null;
    if (restoreFocus) {
      setTimeout(() => {
        if (playerBack) playerBack.focus({ preventScroll: true });
      }, 30);
    }
  }

  function openPlayerModal(index, opener) {
    if (!currentGameData || !playerModal) return;
    const profile = getCurrentSquadEntries(currentGameData)[index];
    if (profile) showPlayerDetail(buildPlayerDetail(profile, currentGameData), opener);
  }

  function showPlayerDetail(detail, opener) {
    hideTraitTooltip();
    const active = document.activeElement;
    playerReturnFocus = opener || (active && active !== document.body ? active : null);
    playerActiveTab = "resumen";
    currentPlayerDetail = detail;
    renderPlayerDetail(currentPlayerDetail);
    if (playerScroll) playerScroll.scrollTop = 0;
    clearTimeout(playerSheetAnimationTimer);
    playerSheet.classList.remove("view-enter-left", "view-enter-right");
    playerSheet.hidden = false;
    contractSheet.hidden = true;
    const openedPanels = playerContent.querySelector(".player-panels");
    if (openedPanels) openedPanels.style.minHeight = "";
    if (playerScroll) playerScroll.scrollTop = 0;
    if (gameScreen.classList.contains("is-open")) gameScreen.inert = true;
    playerModal.classList.add("is-visible");
    playerModal.setAttribute("aria-hidden", "false");
    setTimeout(() => {
      if (playerBack) playerBack.focus({ preventScroll: true });
    }, 30);
  }

  function closePlayerModal(restoreFocus = true) {
    if (!playerModal) return;
    if (bonusSheet && !bonusSheet.hidden) closeContractBonusModal(false);
    hideTraitTooltip();
    playerModal.classList.remove("is-visible");
    playerModal.setAttribute("aria-hidden", "true");
    clearTimeout(playerSheetAnimationTimer);
    playerSheet.classList.remove("view-enter-left", "view-enter-right");
    contractSheet.hidden = true;
    playerSheet.hidden = false;
    if (gameScreen.classList.contains("is-open")) gameScreen.inert = false;
    contractDraft = null;
    currentPlayerDetail = null;
    const target = playerReturnFocus;
    playerReturnFocus = null;
    if (restoreFocus && target && target.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
    }
  }

  function togglePlayerPreselect() {
    if (!currentPlayerDetail || !currentGameData) return;
    const key = `${(currentPlayerDetail.marketData || currentGameData).club}|${currentPlayerDetail.name}`;
    const state = playerStates[key] || (playerStates[key] = {});
    state.preselected = !currentPlayerDetail.preselected;
    delete state.favorite;
    currentPlayerDetail.preselected = state.preselected;
    saveAutosave();
    updatePlayerPreselectButton(currentPlayerDetail);
  }

  function updateSquadListingTags(detail) {
    const list = document.getElementById("squadList");
    if (!list) return;
    const row = Array.from(list.querySelectorAll(".squad-row")).find((candidate) => (
      candidate.dataset.squadPlayerName === detail.name
    ));
    if (!row) return;
    const tags = row.querySelector("[data-squad-listing-tags]");
    if (tags) tags.outerHTML = buildSquadListingTags(detail, { hideLoanOut: squadListView === "loans" });
    const link = row.querySelector(".squad-row-link");
    if (link) {
      const status = playerListingStatusLabel(detail);
      link.setAttribute(
        "aria-label",
        `Ver ficha de ${detail.name}${status ? `. ${status}` : ""}`
      );
      link.title = `Ver ficha de ${detail.name}`;
    }
  }

  function updatePlayerListingUi(detail) {
    const chips = playerContent ? playerContent.querySelector("[data-player-listing-chips]") : null;
    if (chips) {
      const markup = buildPlayerListingChips(detail);
      chips.innerHTML = markup;
      chips.hidden = !markup;
    }
    renderPlayerActions(detail);
    updateSquadListingTags(detail);
  }

  function togglePlayerListing(kind) {
    if (!currentPlayerDetail || !currentGameData) return;
    const key = `${currentGameData.club}|${currentPlayerDetail.name}`;
    const state = playerStates[key] || (playerStates[key] = {});
    if (kind === "transfer") {
      state.transferListed = !currentPlayerDetail.transferListed;
      currentPlayerDetail.transferListed = state.transferListed;
    } else {
      state.cedible = !currentPlayerDetail.cedible;
      delete state.listed;
      currentPlayerDetail.cedible = state.cedible;
    }
    saveAutosave();
    updatePlayerListingUi(currentPlayerDetail);
    const focusId = kind === "transfer" ? "playerTransferToggle" : "playerCedibleToggle";
    const nextButton = document.getElementById(focusId);
    if (nextButton) nextButton.focus({ preventScroll: true });
  }

  function refreshPlayerAfterContract(detailName) {
    if (!currentGameData) return;
    const entries = getCurrentSquadEntries(currentGameData);
    const fresh = entries.find((player) => player.name === detailName);
    if (!fresh) return;
    currentPlayerDetail = buildPlayerDetail(fresh, currentGameData);
    renderPlayerDetail(currentPlayerDetail);
    if (playerScroll) playerScroll.scrollTop = playerReturnScroll;
    renderSquadScreen(currentGameData);
  }

  function submitContractOffer() {
    if (!contractDraft || !currentPlayerDetail || !currentGameData) return;
    const detail = currentPlayerDetail;
    const draft = contractDraft;
    refreshContractDraftForDuration(draft);
    const probability = contractProbabilityInfo(draft);
    if (probability.percent < 60) {
      showToast(`Oferta rechazada · pide al menos ${formatEuroCompact(contractMinimumSalary(draft))}/sem`);
      return;
    }
    const key = `${currentGameData.club}|${detail.name}`;
    const state = playerStates[key] || (playerStates[key] = {});
    const month = String(detail.contract.split("/")[0] || "06").padStart(2, "0");
    state.salary = draft.salary;
    state.contract = `${month}/${2026 + draft.years}`;
    state.contractYears = draft.years;
    state.role = draft.role;
    state.bonuses = draft.bonuses.map((bonus) => ({ type: bonus.type, amount: bonus.amount }));
    saveAutosave();
    const message = `Contrato renovado · ${draft.years} ${draft.years === 1 ? "año" : "años"} · ${formatEuroCompact(draft.salary)}/sem`;
    closeContractView(false);
    refreshPlayerAfterContract(detail.name);
    showToast(message);
    setTimeout(() => {
      if (playerBack) playerBack.focus({ preventScroll: true });
    }, 30);
  }

  const MATCH_SCENARIO_TRAITS = {
    build: "vision-de-juego",
    counter: "velocidad",
    header: "juego-aereo",
    setpiece: "balon-parado",
    dribble: "regate",
    clear: "instinto-goleador",
    long: "tiro-lejano"
  };
  const MATCH_SCENARIOS = [
    { id: "build", weight: 22 },
    { id: "counter", weight: 16 },
    { id: "header", weight: 14 },
    { id: "setpiece", weight: 13 },
    { id: "dribble", weight: 14 },
    { id: "clear", weight: 21 },
    { id: "long", weight: 9 }
  ];

  function normalizePositionCode(position) {
    return position === "POR" ? "P" : (position || "MC");
  }

  function positionGroupFromCode(position) {
    if (position === "P" || position === "POR") return "goalkeeper";
    if (["DFC", "LI", "LD"].includes(position)) return "defender";
    if (["MCD", "MC", "MCO", "MI", "MD"].includes(position)) return "midfielder";
    return "forward";
  }

  function positionTagGroup(position) {
    if (position === "P" || position === "POR") return "goalkeeper";
    if (["DFC", "LI", "LD"].includes(position)) return "defender";
    if (["MCD", "MC", "MI", "MD", "MCO"].includes(position)) return "midfielder";
    return "forward";
  }

  function createMatchRng(seed) {
    let state = (Number(seed) || 1) >>> 0;
    return function next() {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function matchPick(list, rng) {
    if (!list || !list.length) return null;
    return list[Math.floor(rng() * list.length)] || list[0];
  }

  function matchWeightedPick(options, rng) {
    const total = options.reduce((sum, option) => sum + option.weight, 0);
    let roll = rng() * total;
    for (const option of options) {
      roll -= option.weight;
      if (roll <= 0) return option;
    }
    return options[options.length - 1];
  }

  function buildOpponentProfiles(gameData, ourIsHome) {
    const opponentName = ourIsHome ? gameData.awayName : gameData.homeName;
    // Si el rival está en la base de datos, juega con sus futbolistas de verdad.
    const rivalSquad = getLaLigaSquadByKey((clubDatabase[opponentName] || {}).key);
    if (rivalSquad && rivalSquad.length >= lineupSlots.length) {
      const slots = formationSlots(clubPlan(opponentName)[3]);
      return autoPickStarters(rivalSquad.map(normalizeRealPlayer), slots).map((player, index) => ({
        name: player.name,
        number: player.number,
        photo: player.photo,
        position: slots[index].position,
        positionGroup: positionGroupFromCode(slots[index].position),
        x: slots[index].x,
        y: slots[index].y,
        rating: player.rating,
        traits: []
      }));
    }
    const baseRating = Number(gameData.opponentMedia) || Number(gameData.awayMedia) || Number(gameData.media) || 62;
    const seed = hashText(`${opponentName}|${baseRating}|opponent`);
    const names = gameData.league === "I Liga" ? pogonReserveSurnames : lineupSurnames;
    const offsets = [1, -2, -1, 0, -3, -1, -2, -4, -3, -2, -5];
    return lineupSlots.map((slot, index) => ({
      name: names[(seed + index * 3) % names.length],
      number: index + 1,
      position: slot.position,
      positionGroup: positionGroupFromCode(slot.position),
      rating: Math.max(40, Math.min(95, Math.round(baseRating + offsets[index] + ((seed + index) % 3) - 1))),
      traits: []
    }));
  }

  // Con uno menos: [ocasiones propias, ocasiones del rival] según el hueco que quede.
  const MATCH_GAP_FACTORS = {
    goalkeeper: [0.95, 1.6], defender: [0.92, 1.35], midfielder: [0.85, 1.2], forward: [0.75, 1.05]
  };

  function simulateMatch(gameData, lineup, seed, prior) {
    if (!gameData || !lineup || !Array.isArray(lineup.starters)) return null;
    const rng = createMatchRng(seed || (Date.now() ^ hashText(`${gameData.homeName}|${gameData.awayName}`)));
    const ourIsHome = gameData.venue !== "Visitante";
    const homeName = gameData.homeName || gameData.club || "Local";
    const awayName = gameData.awayName || "Visitante";
    const ourName = gameData.club || (ourIsHome ? homeName : awayName);
    const opponentName = ourIsHome ? awayName : homeName;
    const homeCrest = gameData.homeCrestHtml || "";
    const awayCrest = gameData.awayCrestHtml || "";
    const ourCrest = ourIsHome ? homeCrest : awayCrest;
    const opponentCrest = ourIsHome ? awayCrest : homeCrest;
    const profiles = lineup.starters.map((player) => buildSquadProfile(player, gameData));
    const opponentProfiles = buildOpponentProfiles(gameData, ourIsHome);
    const ourRating = Number(lineup.media) || Number(gameData.media) || 60;
    const opponentRating = Number(gameData.opponentMedia) || Number(gameData.awayMedia) || ourRating;
    const pressure = String(lineup.pressure || "").toLowerCase();
    const passing = String(lineup.passing || "").toLowerCase();
    const highPress = pressure.includes("alta");
    const possessionStyle = passing.includes("corto") || passing.includes("poses") || passing.includes("toque");
    const ourGk = profiles.find((player) => player.positionGroup === "goalkeeper") || profiles[0];
    const opponentGk = opponentProfiles.find((player) => player.positionGroup === "goalkeeper") || opponentProfiles[0];
    const ourAttackers = profiles.filter((player) => player.positionGroup !== "goalkeeper");
    const ourForwards = profiles.filter((player) => player.positionGroup === "forward");
    const ourMids = profiles.filter((player) => player.positionGroup === "midfielder");
    const ourDefenders = profiles.filter((player) => player.positionGroup === "defender");
    const opponentAttackers = opponentProfiles.filter((player) => player.positionGroup !== "goalkeeper");
    const opponentForwardList = opponentProfiles.filter((player) => player.positionGroup === "forward");
    const events = [];
    let ourScore = prior ? prior.ourScore : 0;
    let opponentScore = prior ? prior.opponentScore : 0;
    let ourMoraleUntil = 0;
    let attacking = "";
    const firstMinute = prior ? prior.minute + 1 : 1;
    const hasTrait = (player, traitId) => Boolean(player && Array.isArray(player.traits) && player.traits.includes(traitId));
    const findHolder = (traitId) => profiles.find((player) => !player.injured && !player.sentOff && hasTrait(player, traitId)) || null;
    const captain = profiles.find((player) => player.captain) || profiles[0] || null;
    const leadershipActive = () => Boolean(captain && !captain.injured && !captain.sentOff && hasTrait(captain, "liderazgo"));
    const activeProfiles = (pool) => {
      const active = (pool || []).filter((player) => player && !player.injured && !player.sentOff);
      return active.length ? active : (pool || []).filter((player) => player && !player.sentOff);
    };
    const longShotHolder = findHolder("tiro-lejano");
    const gkHasPies = ourGk && hasTrait(ourGk, "juego-con-los-pies");
    const effectiveOurRating = ourRating
      + (possessionStyle && gkHasPies ? 2 : 0)
      + (leadershipActive() ? 1 : 0);
    const ratingDifference = effectiveOurRating - opponentRating;
    const ourChanceRate = Math.max(0.045, Math.min(0.12, 0.075 + ratingDifference * 0.0025));
    const opponentChanceRate = Math.max(0.045, Math.min(0.12, 0.075 - ratingDifference * 0.0025));
    profiles.forEach((player) => {
      player.energy = 100;
      player.injured = false;
      player.sentOff = false;
      player.injuryMatches = 0;
      player.suspensionMatches = 0;
      player.booked = false;
      if (!prior) return;
      player.booked = prior.events.some((event) => event.kind === "card" && event.player === player.name);
      player.injuryMatches = prior.events.find((event) => event.kind === "injury" && event.player === player.name)?.matches || 0;
      player.energy = 100 - 0.45 * (prior.minute - (prior.entered[player.name] || 0));
      player.injured = prior.events.some((event) => event.kind === "injury" && event.player === player.name);
      player.sentOff = prior.events.some((event) => event.kind === "red-card" && event.player === player.name);
    });
    const addEvent = (minute, kind, side, text, extra = {}) => {
      events.push({ minute, kind, side, text, attack: attacking, ...extra });
    };
    const noteOpponentGoal = (minute) => {
      if (leadershipActive()) {
        if (rng() < 0.6) {
          addEvent(minute, "info", "our", `El liderazgo de <strong>${captain.name}</strong> mantiene al equipo en pie tras el gol.`, { traitId: "liderazgo" });
        }
        return;
      }
      ourMoraleUntil = minute + 8;
    };
    const energyFactor = (player) => {
      if (!player) return 1;
      return Math.max(0.85, Math.min(1, (Number(player.energy) || 70) / 70));
    };
    const chooseDifferent = (pool, exclude) => {
      const options = activeProfiles(pool).filter((player) => player !== exclude);
      if (options.length) return options[Math.floor(rng() * options.length)];
      const fallback = activeProfiles(profiles);
      return fallback.length ? fallback[Math.floor(rng() * fallback.length)] : null;
    };
    const pickOurShooter = (scenario) => {
      let pool = ourAttackers;
      if (scenario === "header") pool = [...ourForwards, ...ourDefenders];
      if (scenario === "clear") pool = ourForwards.length ? ourForwards : ourAttackers;
      if (scenario === "long") pool = ourAttackers;
      return matchPick(activeProfiles(pool.length ? pool : profiles), rng);
    };
    const goalPhrase = (scenario, creator) => {
      if (scenario === "build") {
        return creator ? `tras una asistencia de <strong>${creator.name}</strong>` : "tras una jugada elaborada";
      }
      if (scenario === "counter") return "en una contra fulminante";
      if (scenario === "header") return "de cabeza tras un centro";
      if (scenario === "setpiece") return "de balón parado";
      if (scenario === "dribble") return "tras un regate dentro del área";
      if (scenario === "long") return "con un disparo desde fuera del área";
      return "definiendo una ocasión clara";
    };

    function resolveOurPenalty(minute) {
      const best = [...activeProfiles(ourAttackers)].sort((first, second) => second.rating - first.rating)[0] || profiles[0];
      const taker = findHolder("serenidad") || best;
      if (!taker) return;
      const goalChance = 0.76 + (hasTrait(taker, "serenidad") ? 0.15 : 0);
      if (rng() < goalChance) {
        ourScore += 1;
        addEvent(minute, "goal", "our", `Penalti transformado por <strong>${taker.name}</strong>.`, {
          scorer: taker.name,
          goal: true,
          penalty: true,
          traitId: hasTrait(taker, "serenidad") ? "serenidad" : null
        });
      } else {
        addEvent(minute, "save", "our", `Penalti detenido al lanzamiento de <strong>${taker.name}</strong>.`, { penalty: true });
      }
    }

    function resolveOpponentPenalty(minute) {
      const taker = matchPick(opponentForwardList.length ? opponentForwardList : opponentAttackers, rng);
      if (!taker) return;
      const goalChance = 0.76 * (ourGk && hasTrait(ourGk, "parapenaltis") ? 0.75 : 1);
      if (rng() < goalChance) {
        opponentScore += 1;
        addEvent(minute, "goal", "opponent", `Penalti transformado por <strong>${taker.name}</strong>.`, { goal: true, penalty: true });
        noteOpponentGoal(minute);
      } else {
        addEvent(minute, "save", "our", `<strong>${ourGk.name}</strong> adivina el penalti y detiene el lanzamiento de <strong>${taker.name}</strong>.`, {
          penalty: true,
          traitId: ourGk && hasTrait(ourGk, "parapenaltis") ? "parapenaltis" : null
        });
      }
    }

    function ourAttack(minute) {
      const regateHolder = findHolder("regate");
      if (rng() < (regateHolder ? 0.07 : 0.05)) {
        resolveOurPenalty(minute);
        return;
      }
      const attackScenarios = MATCH_SCENARIOS.map((option) => (
        option.id === "long" && longShotHolder && !longShotHolder.injured
          ? { ...option, weight: option.weight * 1.2 }
          : option
      ));
      const scenario = matchWeightedPick(attackScenarios, rng).id;
      const mappedTrait = MATCH_SCENARIO_TRAITS[scenario] || null;
      const traitPlayer = mappedTrait ? findHolder(mappedTrait) : null;
      let creator = null;
      let shooter = null;
      let traitId = null;
      if (scenario === "build") {
        creator = traitPlayer || matchPick(activeProfiles(ourMids.length ? ourMids : ourAttackers), rng);
        shooter = chooseDifferent(ourForwards.length ? ourForwards : ourAttackers, creator);
        traitId = traitPlayer ? mappedTrait : null;
      } else if (traitPlayer) {
        shooter = traitPlayer;
        traitId = mappedTrait;
      } else {
        shooter = pickOurShooter(scenario);
      }
      if (!shooter) return;
      let goalChance = scenario === "long"
        ? 0.075 + ratingDifference * 0.004
        : 0.20 + ratingDifference * 0.006;
      if (scenario !== "long") {
        goalChance += scenario === "clear" ? 0.06 : scenario === "counter" ? 0.03 : scenario === "header" ? 0.02 : scenario === "setpiece" ? 0.015 : scenario === "dribble" ? 0.02 : 0.02;
      }
      if (traitId === "instinto-goleador") goalChance *= 1.15;
      if (traitId === "juego-aereo") goalChance *= 1.2;
      if (traitId === "velocidad") goalChance *= 1.2;
      if (traitId === "balon-parado") goalChance *= 1.2;
      if (traitId === "regate") goalChance *= 1.1;
      if (traitId === "tiro-lejano") goalChance *= 1.2;
      if (traitId === "vision-de-juego") {
        goalChance *= 1.15;
        if (possessionStyle) goalChance *= 1.1;
      }
      if (minute < ourMoraleUntil) goalChance *= 0.94;
      let pressureTrait = null;
      if (minute >= 75 && Math.abs(ourScore - opponentScore) <= 1) {
        if (hasTrait(shooter, "serenidad") || (creator && hasTrait(creator, "serenidad"))) {
          pressureTrait = "serenidad";
        } else {
          goalChance *= 0.93;
        }
      }
      goalChance *= energyFactor(shooter);
      goalChance = Math.max(0.06, Math.min(0.62, goalChance));
      const eventTraitId = traitId || pressureTrait || null;
      if (rng() < goalChance) {
        ourScore += 1;
        addEvent(minute, "goal", "our", `Gol de <strong>${shooter.name}</strong> ${goalPhrase(scenario, creator)}.`, {
          scorer: shooter.name,
          assist: creator && creator !== shooter ? creator.name : "",
          goal: true,
          traitId: eventTraitId
        });
        return;
      }
      const outcome = rng();
      if (outcome < 0.52) {
        addEvent(minute, "save", "our", `Remate de <strong>${shooter.name}</strong> que detiene el portero rival.`);
      } else if (outcome < 0.82) {
        addEvent(minute, "chance", "our", `<strong>${shooter.name}</strong> finaliza fuera.`);
      } else {
        addEvent(minute, "block", "our", `La defensa bloquea el disparo de <strong>${shooter.name}</strong>.`);
      }
    }

    function opponentAttack(minute) {
      if (rng() < 0.05) {
        resolveOpponentPenalty(minute);
        return;
      }
      const scenario = matchWeightedPick(MATCH_SCENARIOS, rng).id;
      const anticipacionHolder = findHolder("anticipacion");
      const agresividadHolder = findHolder("agresividad");
      const aerialDefender = profiles.find((player) => (
        !player.injured && !player.sentOff && player.positionGroup !== "goalkeeper" && hasTrait(player, "juego-aereo")
      ));
      if (scenario === "build" && anticipacionHolder && rng() < 0.32) {
        addEvent(minute, "steal", "our", `<strong>${anticipacionHolder.name}</strong> se anticipa y corta un pase filtrado.`, { traitId: "anticipacion" });
        return;
      }
      if (highPress && agresividadHolder && rng() < 0.28) {
        addEvent(minute, "steal", "our", `<strong>${agresividadHolder.name}</strong> recupera el balón con la presión alta.`, { traitId: "agresividad" });
        return;
      }
      if ((scenario === "header" || scenario === "setpiece") && aerialDefender && rng() < 0.28) {
        addEvent(minute, "clearance", "our", `<strong>${aerialDefender.name}</strong> despeja el centro de cabeza.`, { traitId: "juego-aereo" });
        return;
      }
      if ((scenario === "header" || scenario === "setpiece") && ourGk && hasTrait(ourGk, "juego-aereo-portero") && rng() < 0.35) {
        addEvent(minute, "save", "our", `<strong>${ourGk.name}</strong> sale a por el centro y atrapa el balón.`, { traitId: "juego-aereo-portero" });
        return;
      }
      const shooter = matchPick(opponentAttackers.length ? opponentAttackers : opponentProfiles, rng);
      if (!shooter) return;
      let goalChance = 0.18 - ratingDifference * 0.006;
      goalChance += scenario === "clear" ? 0.06 : scenario === "counter" ? 0.03 : scenario === "header" ? 0.02 : scenario === "setpiece" ? 0.015 : scenario === "dribble" ? 0.02 : 0.02;
      if ((scenario === "counter" || scenario === "clear") && ourGk && hasTrait(ourGk, "mano-a-mano")) goalChance *= 0.85;
      if ((scenario === "header" || scenario === "setpiece") && ourGk && hasTrait(ourGk, "juego-aereo-portero")) goalChance *= 0.8;
      if (["clear", "dribble", "header"].includes(scenario) && ourGk && hasTrait(ourGk, "reflejos")) goalChance *= 0.85;
      if (scenario === "header" && aerialDefender) goalChance *= 0.9;
      goalChance = Math.max(0.05, Math.min(0.58, goalChance));
      if (rng() < goalChance) {
        opponentScore += 1;
        const mates = opponentAttackers.filter((player) => player.name !== shooter.name);
        const creator = scenario === "build" && mates.length ? mates[(minute * 7) % mates.length] : null;
        addEvent(minute, "goal", "opponent", `Gol de <strong>${shooter.name}</strong> ${goalPhrase(scenario, creator)}.`, { goal: true, rivalAssist: creator ? creator.name : "" });
        noteOpponentGoal(minute);
        return;
      }
      const outcome = rng();
      if (outcome < 0.55) {
        let traitId = null;
        if ((scenario === "counter" || scenario === "clear") && ourGk && hasTrait(ourGk, "mano-a-mano")) traitId = "mano-a-mano";
        if ((scenario === "header" || scenario === "setpiece") && ourGk && hasTrait(ourGk, "juego-aereo-portero")) traitId = "juego-aereo-portero";
        if (!traitId && ["clear", "dribble", "header"].includes(scenario) && ourGk && hasTrait(ourGk, "reflejos")) traitId = "reflejos";
        addEvent(minute, "save", "our", `Parada de <strong>${ourGk.name}</strong> a remate de <strong>${shooter.name}</strong>.`, traitId ? { traitId } : {});
      } else if (outcome < 0.85) {
        addEvent(minute, "chance", "opponent", `<strong>${shooter.name}</strong> finaliza fuera.`);
      } else {
        addEvent(minute, "block", "our", `La defensa bloquea el disparo de <strong>${shooter.name}</strong>.`);
      }
    }

    if (!prior) addEvent(0, "info", "neutral", "Comienza el partido.");
    for (let minute = firstMinute; minute <= 90; minute += 1) {
      profiles.forEach((player) => {
        player.energy -= hasTrait(player, "resistencia") ? 0.3375 : 0.45;
        if (!player.injured && !player.sentOff && player.energy < 70) {
          const injuryChance = 0.0012 * (hasTrait(player, "propenso-a-lesiones") ? 2 : 1);
          if (rng() < injuryChance) {
            player.injured = true;
            player.injuryMatches = 1 + Math.floor(rng() * 3);
            player.energy = Math.min(player.energy, 35);
            const injuryTrait = hasTrait(player, "propenso-a-lesiones") ? "propenso-a-lesiones" : null;
            addEvent(minute, "injury", "our", `<strong>${player.name}</strong> sufre una lesión por fatiga y no puede rendir al mismo nivel.`, { player: player.name, matches: player.injuryMatches, traitId: injuryTrait });
          }
        }
      });
      let ourFactor = 1;
      let opponentFactor = 1;
      profiles.forEach((player, index) => {
        if (!player.sentOff) return;
        const [ours, theirs] = MATCH_GAP_FACTORS[positionGroupFromCode(lineupPositionInfo(lineup.starters[index]).position)] || [1, 1];
        ourFactor *= ours;
        opponentFactor *= theirs;
      });
      attacking = "our";
      if (rng() < ourChanceRate * ourFactor) ourAttack(minute);
      attacking = "opponent";
      if (rng() < opponentChanceRate * opponentFactor) opponentAttack(minute);
      attacking = "";
      if (rng() < 0.012) {
        const fouler = matchPick(activeProfiles(ourAttackers.length ? ourAttackers : profiles), rng);
        const cardChance = fouler && hasTrait(fouler, "agresividad") ? 0.11 : 0.1;
        if (fouler && rng() < 0.025) {
          fouler.sentOff = true;
          fouler.suspensionMatches = 1;
          addEvent(minute, "red-card", "our", `Falta de <strong>${fouler.name}</strong>: tarjeta roja.`, {
            player: fouler.name,
            traitId: hasTrait(fouler, "agresividad") ? "agresividad" : null
          });
        } else if (fouler && rng() < cardChance) {
          addEvent(minute, "card", "our", `Falta de <strong>${fouler.name}</strong>: tarjeta amarilla.`, {
            player: fouler.name,
            traitId: hasTrait(fouler, "agresividad") ? "agresividad" : null
          });
          if (fouler.booked) {
            fouler.sentOff = true;
            fouler.suspensionMatches = 1;
            addEvent(minute, "red-card", "our", `Segunda amarilla: <strong>${fouler.name}</strong> expulsado.`, { player: fouler.name });
          }
          fouler.booked = true;
        }
      }
      if (minute === 45) addEvent(45, "info", "neutral", "Descanso.");
    }
    if (!prior && !events.some((event) => event.traitId)) {
      const holders = profiles.filter((player) => Array.isArray(player.traits) && player.traits.length);
      if (holders.length) {
        const player = matchPick(holders, rng);
        const traitId = matchPick(player.traits, rng);
        const name = `<strong>${player.name}</strong>`;
        const fallback = {
          "mano-a-mano": { kind: "save", text: `${name} se impone en el mano a mano y evita el gol rival.` },
          "reflejos": { kind: "save", text: `${name} reacciona con reflejos a un remate cercano.` },
          "juego-aereo-portero": { kind: "save", text: `${name} sale a por el centro y despeja el peligro.` },
          "parapenaltis": { kind: "save", text: `${name} detiene un penalti con seguridad.` },
          "juego-con-los-pies": { kind: "info", text: `${name} inicia la salida en corto con seguridad.` },
          "anticipacion": { kind: "steal", text: `${name} se anticipa y corta un pase filtrado.` },
          "agresividad": { kind: "steal", text: `${name} recupera el balón en la presión alta.` },
          "resistencia": { kind: "info", text: `${name} sigue con piernas frescas en el tramo final.` },
          "propenso-a-lesiones": { kind: "injury", text: `${name} nota molestias y sigue con dificultades.` },
          "vision-de-juego": { kind: "chance", text: `${name} genera una ocasión clara con su visión de juego.` },
          "serenidad": { kind: "info", text: `${name} mantiene la calma en los últimos minutos.` },
          "balon-parado": { kind: "chance", text: `${name} lanza un córner que roza el palo.` },
          "liderazgo": { kind: "info", text: `${name} ordena al equipo y mantiene la calma.` },
          "velocidad": { kind: "chance", text: `${name} se marcha en velocidad y su centro acaba en córner.` },
          "regate": { kind: "chance", text: `${name} regatea en el área y provoca una falta peligrosa.` },
          "juego-aereo": { kind: "chance", text: `${name} remata de cabeza fuera por poco.` },
          "instinto-goleador": { kind: "chance", text: `${name} remata dentro del área y el portero evita el gol.` },
          "tiro-lejano": { kind: "chance", text: `${name} prueba desde fuera del área y el balón se marcha por poco.` }
        }[traitId] || { kind: "info", text: `${name} deja su sello en una acción del partido.` };
        events.push({
          minute: 12 + Math.floor(rng() * 72),
          kind: fallback.kind,
          side: "our",
          text: fallback.text,
          traitId
        });
      }
    }
    addEvent(90, "final", "neutral", "Final del partido.");
    events.sort((first, second) => first.minute - second.minute);
    return {
      homeName,
      awayName,
      homeCrest,
      awayCrest,
      ourIsHome,
      ourName,
      opponentName,
      ourCrest,
      opponentCrest,
      competition: gameData.matchLeague || gameData.league || "",
      venue: gameData.venue || "",
      date: gameData.date || "",
      ourRating: effectiveOurRating,
      opponentRating,
      events,
      playedPlayers: profiles.map((player) => player.name),
      injuredPlayers: profiles
        .filter((player) => player.injured)
        .map((player) => ({ name: player.name, matches: player.injuryMatches || 1 })),
      suspendedPlayers: profiles
        .filter((player) => player.sentOff)
        .map((player) => ({ name: player.name, matches: 1 })),
      ourScore,
      opponentScore,
      homeScore: ourIsHome ? ourScore : opponentScore,
      awayScore: ourIsHome ? opponentScore : ourScore
    };
  }

  const MATCH_EVENT_BADGES = {
    sub: "CAM",
    goal: "GOL",
    save: "PAR",
    chance: "OCA",
    block: "BLO",
    steal: "ROB",
    clearance: "DES",
    card: "TAR",
    "red-card": "ROJ",
    injury: "LES",
    info: "···",
    final: "FIN"
  };
  const MATCH_TICK_MS = 600; // un minuto de partido a velocidad x1
  const MATCH_MAX_SUBS = 5;

  function matchHash(text) {
    return createMatchRng(hashText(text) || 1);
  }

  // Los demás partidos salen de una copia de la temporada: mismo resultado que luego se guarda.
  function matchDayFixtures() {
    if (!currentGameData.seasonEngine) return [];
    const season = ensureLeagueSeason(currentGameData);
    const preview = JSON.parse(JSON.stringify(season));
    let list = [];
    if (currentGameData.matchKind === "league") {
      recordUserLeagueMatch(preview, currentGameData, 0, 0);
      list = preview.fixtures[season.week] || [];
    } else if (currentGameData.matchKind === "cup") {
      recordUserCupMatch(preview, currentGameData, 0, 0);
      const cup = preview.cups && preview.cups[currentGameData.cupId];
      const round = cup && cup.rounds[Number(currentGameData.cupRoundIndex)];
      list = ((round && round.ties) || []).map((tie) => (
        tie.legs ? tie.legs[Number(currentGameData.cupLeg) || 0] : tie
      ));
    }
    const meta = leagueMetaFor(currentGameData);
    const teams = new Map([...cupTeamEntriesFor(currentGameData, meta), ...leagueTeamsFor(currentGameData, meta)]
      .map((team) => [team.name, team]));
    return list
      .filter((match) => match && match.hg !== undefined
        && match.home !== currentGameData.homeName && match.away !== currentGameData.homeName
        && match.home !== currentGameData.awayName && match.away !== currentGameData.awayName)
      .map((match) => {
        const rng = matchHash(`${match.home}|${match.away}|${season.week}`);
        const events = [];
        const add = (side, kind) => {
          const name = side === "home" ? match.home : match.away;
          const squad = (getLaLigaSquadByKey(name) || []).filter((player) => player.position !== "P");
          const player = squad.length ? matchPick(squad, rng).name : matchPick(lineupSurnames, rng);
          events.push({ minute: 1 + Math.floor(rng() * 90), side, kind, player });
        };
        for (let goal = 0; goal < match.hg; goal += 1) add("home", "goal");
        for (let goal = 0; goal < match.ag; goal += 1) add("away", "goal");
        for (let card = Math.floor(rng() * 4); card > 0; card -= 1) add(rng() < 0.5 ? "home" : "away", "card");
        events.sort((first, second) => first.minute - second.minute);
        const team = (name) => teams.get(name) || { shortName: name, crestHtml: "" };
        return {
          home: team(match.home),
          away: team(match.away),
          stadium: CLUB_STADIUMS[match.home] || "",
          fans: Math.round((CLUB_CAPACITY[match.home] || 6000) * (0.6 + rng() * 0.35)),
          events
        };
      });
  }

  function matchRowMarkup(match, own) {
    const last = match.last;
    const icon = last ? (last.kind === "goal" ? ballIcon : `<span class="player-card-shape is-${last.kind === "card" ? "yellow" : "red"}"></span>`) : "";
    const team = (side) => `<span class="match-day-team is-${side}">${side === "home" ? "" : `<i>${match[side].crestHtml}</i>`}<b>${match[side].shortName}</b>${side === "home" ? `<i>${match[side].crestHtml}</i>` : ""}</span>`;
    const content = `
      <small>${match.fans ? `<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M1 21c0-5 4-7 8-7s8 2 8 7zM16 4a4 4 0 0 1 0 8 6 6 0 0 0 0-8zM18 14c3 1 5 3 5 7h-4c0-3 0-5-1-7z"/></svg> ${match.fans.toLocaleString("es-ES")}` : ""}${match.stadium ? ` · ${match.stadium}` : ""}</small>
      <span class="match-day-line">${team("home")}<strong>${match.homeScore} - ${match.awayScore}</strong>${team("away")}</span>
      <span class="match-day-last">${last ? `${icon} ${last.player} ${last.minute}'` : ""}${own ? '<em><svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg> Ver partido</em>' : ""}</span>
    `;
    return own ? content : `<div class="match-day-row">${content}</div>`;
  }

  function renderMatchDay() {
    if (!matchState || matchState.view !== "day") return;
    const { simulation, minute, others } = matchState;
    const lastEvent = simulation.events.slice(0, matchState.eventIndex)
      .filter((event) => event.goal || event.kind === "card" || event.kind === "red-card").pop();
    const own = {
      home: { shortName: simulation.homeName, crestHtml: simulation.homeCrest },
      away: { shortName: simulation.awayName, crestHtml: simulation.awayCrest },
      homeScore: matchState.homeScore,
      awayScore: matchState.awayScore,
      stadium: CLUB_STADIUMS[simulation.homeName] || "",
      fans: matchState.fans,
      last: lastEvent && {
        kind: lastEvent.goal ? "goal" : lastEvent.kind,
        player: ((lastEvent.text.match(/<strong>(.*?)<\/strong>/) || [])[1]) || "",
        minute: lastEvent.minute
      }
    };
    const rows = others.map((match) => {
      const seen = match.events.filter((event) => event.minute <= minute);
      return matchRowMarkup({
        ...match,
        homeScore: seen.filter((event) => event.kind === "goal" && event.side === "home").length,
        awayScore: seen.filter((event) => event.kind === "goal" && event.side === "away").length,
        last: seen[seen.length - 1]
      }, false);
    }).join("");
    if (!matchDay.querySelector("#matchDayRows")) {
      matchDay.innerHTML = `
        <div class="match-progress"><i></i></div>
        <p class="match-day-meta"><strong>${simulation.competition}</strong><span>${simulation.date}</span></p>
        <button type="button" data-match-open class="match-day-row is-own"></button>
        <div id="matchDayRows"></div>`;
    }
    const bar = matchDay.querySelector(".match-progress i");
    bar.style.width = `${Math.max(8, minute / 90 * 100)}%`;
    bar.textContent = `${minute}'`;
    const ownRow = matchDay.querySelector("[data-match-open]");
    const ownMarkup = matchRowMarkup(own, true);
    if (ownMarkup !== matchState.dayOwn) {
      matchState.dayOwn = ownMarkup;
      ownRow.innerHTML = ownMarkup;
    }
    if (rows !== matchState.dayRows) {
      matchState.dayRows = rows;
      matchDay.querySelector("#matchDayRows").innerHTML = rows;
    }
  }

  function showMatchView(view) {
    if (!matchState) return;
    matchState.view = view;
    matchDay.hidden = view !== "day";
    matchLive.hidden = view !== "live";
    matchTitle.textContent = matchState.finished ? "Final del partido" : view === "day" ? "Jornada en directo" : "Tu partido";
    matchSubs.hidden = view !== "live" || matchState.finished;
    renderMatchDay();
    if (view === "live" && matchFeedWrap) matchFeedWrap.scrollTop = matchFeedWrap.scrollHeight;
  }

  function renderMatchBoard() {
    if (!matchBoard || !matchState) return;
    const simulation = matchState.simulation;
    const team = (side) => `<div class="match-board-team${(side === "home") === simulation.ourIsHome ? " is-ours" : ""}">
      <span class="match-board-crest">${simulation[`${side}Crest`]}</span>
      <strong>${simulation[`${side}Name`]}</strong>
    </div>`;
    matchBoard.innerHTML = `
      <div class="match-board-meta"><span>${simulation.competition}</span><span>${simulation.date}</span></div>
      <div class="match-board-teams">
        ${team("home")}
        <div class="match-board-score">
          <strong id="matchHomeScore">0</strong><span>-</span><strong id="matchAwayScore">0</strong>
        </div>
        ${team("away")}
      </div>`;
    updateMatchBoard();
  }

  function updateMatchBoard() {
    if (!matchState || !matchClock) return;
    const homeScore = document.getElementById("matchHomeScore");
    const awayScore = document.getElementById("matchAwayScore");
    if (homeScore) homeScore.textContent = String(matchState.homeScore);
    if (awayScore) awayScore.textContent = String(matchState.awayScore);
    matchClock.textContent = `${matchState.minute}'`;
  }

  // Campo: fichas de ambos equipos (nuestras desde la alineación) y balón.
  function renderMatchPitch() {
    const { simulation, lineup } = matchState;
    const short = (name) => String(name).trim().split(/\s+/).pop();
    const ours = lineup.starters.map((player, index) => ({
      name: player.name, x: player.x, y: player.y, ours: true, photo: playerAvatarMarkup(player, index)
    }));
    const theirs = buildOpponentProfiles(currentGameData, simulation.ourIsHome).map((player, index) => ({
      name: player.name, x: (player.x ?? lineupSlots[index].x), y: (player.y ?? lineupSlots[index].y), ours: false, photo: playerAvatarMarkup(player, index + 12)
    }));
    matchState.dots = [...ours, ...theirs].map((dot) => ({ ...dot, home: dot.ours === simulation.ourIsHome }));
    matchDots.innerHTML = matchState.dots.map((dot) => `<span class="match-dot ${dot.ours ? "is-ours" : "is-theirs"}"><i>${dot.photo}</i><b>${short(dot.name)}</b></span>`).join("");
    moveMatchPitch(null);
  }

  function moveMatchPitch(event) {
    if (!matchState || !matchState.dots) return;
    const { minute, simulation } = matchState;
    const attack = event && event.attack
      ? event.attack
      : Math.sin(minute * 0.9) + (simulation.ourRating - simulation.opponentRating) / 20 > 0 ? "our" : "opponent";
    const homeAttacks = (attack === "our") === simulation.ourIsHome;
    const points = matchState.dots.map((dot, index) => {
      const keeper = dot.x < 15;
      let x = 4 + (dot.x - 10.5) * 0.82 + (homeAttacks === dot.home ? 16 : 2) * (keeper ? 0.15 : 1);
      if (!dot.home) x = 100 - x;
      const y = dot.y * 0.84 + 6 + (keeper ? 0 : Math.sin(minute * 1.7 + index * 2.3) * 4);
      return { x: x + (keeper ? 0 : Math.cos(minute * 1.3 + index) * 3), y };
    });
    // Separa las fichas que se pisan, por el eje en el que menos cueste.
    for (let pass = 0; pass < 20; pass += 1) {
      points.forEach((a, i) => points.slice(i + 1).forEach((b) => {
        const overX = 10 - Math.abs(b.x - a.x);
        const overY = 15 - Math.abs(b.y - a.y);
        if (overX <= 0 || overY <= 0) return;
        const axis = overX / 10 < overY / 15 ? "x" : "y";
        const push = (axis === "x" ? overX : overY) / 2 * (b[axis] < a[axis] ? -1 : 1);
        a[axis] -= push;
        b[axis] += push;
      }));
      points.forEach((point) => {
        point.x = Math.max(5, Math.min(95, point.x));
        point.y = Math.max(8, Math.min(89, point.y));
      });
    }
    points.forEach((point, index) => {
      const node = matchDots.children[index];
      node.style.left = `${point.x}%`;
      node.style.top = `${point.y}%`;
    });
    const sentOff = simulation.events.slice(0, matchState.eventIndex).filter((item) => item.kind === "red-card").map((item) => item.player);
    matchState.dots.forEach((dot, index) => { matchDots.children[index].hidden = dot.ours && sentOff.includes(dot.name); });
    const attackers = matchState.dots.map((dot, index) => index).filter((index) => matchState.dots[index].ours === (attack === "our") && matchState.dots[index].x > 20);
    const named = event ? matchState.dots.findIndex((dot) => event.text.includes(`<strong>${dot.name}</strong>`)) : -1;
    const holder = named >= 0 ? named : attackers[(minute * 7) % attackers.length];
    let ball = points[holder] || { x: 50, y: 50 };
    if (event && event.goal) ball = { x: homeAttacks ? 97 : 3, y: 50 };
    matchBall.style.left = `${Math.max(3, Math.min(97, ball.x + (event && event.goal ? 0 : 3)))}%`;
    matchBall.style.top = `${ball.y + (event && event.goal ? 0 : 4)}%`;

    const recent = simulation.events.slice(0, matchState.eventIndex).filter((item) => item.attack && item.minute > minute - 15);
    const balance = recent.filter((item) => item.attack === "our").length * 2 - recent.length;
    const share = Math.round(Math.max(25, Math.min(75, 50 + (simulation.ourRating - simulation.opponentRating) * 0.8 + balance * 4)));
    const homeShare = simulation.ourIsHome ? share : 100 - share;
    matchDominance.innerHTML = `<b>${homeShare}%</b><span><i style="width:${homeShare}%"></i></span><b>${100 - homeShare}%</b>`;
  }

  function appendMatchEvent(event) {
    if (!matchFeed) return;
    const badge = MATCH_EVENT_BADGES[event.kind] || "···";
    const sideClass = event.side === "our" ? "is-our" : event.side === "opponent" ? "is-opponent" : "is-neutral";
    const trait = event.traitId ? getPlayerTrait(event.traitId) : null;
    const row = document.createElement("div");
    row.className = `match-event is-${event.kind} ${sideClass}`;
    row.innerHTML = `
      <span class="match-event-minute">${event.minute}'</span>
      <span class="match-event-badge">${badge}</span>
      <div class="match-event-copy">
        <p>${event.text}</p>
        ${trait ? `<span class="match-event-trait${trait.negative ? " is-negative" : ""}">${trait.name}</span>` : ""}
      </div>`;
    matchFeed.prepend(row); // lo último arriba
  }

  function revealMatchEventsUpTo(maxMinute) {
    if (!matchState) return null;
    const simulation = matchState.simulation;
    let shown = null;
    while (
      matchState.eventIndex < simulation.events.length
      && simulation.events[matchState.eventIndex].minute <= maxMinute
    ) {
      const event = simulation.events[matchState.eventIndex];
      matchState.eventIndex += 1;
      if (event.goal) {
        if ((event.side === "our") === simulation.ourIsHome) matchState.homeScore += 1;
        else matchState.awayScore += 1;
      }
      if (matchMomentRank(event) && matchMomentRank(event) >= matchMomentRank(shown)) shown = event;
      else if (!matchMomentRank(shown)) shown = event;
      if (event.side === "our" && event.player && (event.kind === "injury" || event.kind === "red-card")) matchState.forced = event;
      appendMatchEvent(event);
      if (event.goal || event.penalty || event.kind === "card" || event.kind === "red-card" || (event.kind === "injury" && event.player)) {
        matchState.moments.push(event);
        if (event.kind === "red-card") matchState.moments.push({ ...event, kind: "suspension" });
      }
    }
    updateMatchBoard();
    return shown;
  }

  function matchMomentRank(event) {
    if (!event) return 0;
    if (event.goal) return 3;
    if (event.penalty) return 2;
    return event.kind === "card" || event.kind === "red-card" ? 1 : 0;
  }

  // [fondo, texto, detalle] de cada club.
  const MATCH_CLUB_COLORS = {
    "FC Barcelona": ["#a50044", "#ffffff", "#004d98"],
    "Real Madrid": ["#ffffff", "#00529f", "#febe10"],
    "Atlético de Madrid": ["#cb3524", "#ffffff", "#262e61"],
    "Athletic Club": ["#d8201e", "#ffffff", "#111111"],
    "Villarreal": ["#ffe667", "#004a8f", "#004a8f"],
    "Real Betis": ["#00874a", "#ffffff", "#e9b900"],
    "Real Sociedad": ["#0067b1", "#ffffff", "#ffffff"],
    "Sevilla": ["#ffffff", "#c4001f", "#c4001f"],
    "Valencia": ["#ffffff", "#111111", "#ee7203"],
    "Osasuna": ["#b10a2e", "#ffffff", "#0a1e5a"],
    "Celta de Vigo": ["#8ac3ee", "#0b2350", "#e5254e"],
    "Rayo Vallecano": ["#ffffff", "#c80b17", "#c80b17"],
    "Elche": ["#ffffff", "#05642c", "#05642c"],
    "RC Deportivo": ["#1058b0", "#ffffff", "#ffffff"],
    "Racing de Santander": ["#ffffff", "#046b39", "#111111"],
    "Getafe": ["#005999", "#ffffff", "#d50000"],
    "Levante": ["#004b93", "#ffffff", "#b4053f"],
    "Deportivo Alavés": ["#0761af", "#ffffff", "#ffffff"],
    "Espanyol": ["#0072b5", "#ffffff", "#ffffff"],
    "Málaga": ["#0077c0", "#ffffff", "#ffffff"]
  };
  const MATCH_FALLBACK_COLORS = [
    ["#1f4e8c", "#ffffff", "#ffffff"], ["#b5122a", "#ffffff", "#ffffff"], ["#c99a1d", "#1c2320", "#1c2320"],
    ["#2f6b3e", "#ffffff", "#ffffff"], ["#5c3b8e", "#ffffff", "#ffffff"], ["#214d58", "#ffffff", "#ffffff"]
  ];
  const MATCH_CROSS_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>';
  const MATCH_GLOVE_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 11V5a1.5 1.5 0 0 1 3 0v5h1V3a1.5 1.5 0 0 1 3 0v7h1V4a1.5 1.5 0 0 1 3 0v8l2-2a1.6 1.6 0 0 1 2 2l-5 7v3H8v-3l-2-4z"/></svg>';

  // Avatar: el mismo que lleva su ficha en el campo (o el de la plantilla si ya no está).
  function matchMomentPlayer(name, ours, role, extraClass) {
    const dot = (matchState.dots || []).find((item) => item.name === name && item.ours === ours);
    let photo = dot ? dot.photo : "";
    if (!photo) {
      const squad = ours ? [...matchState.lineup.starters, ...(matchState.lineup.bench || [])] : [];
      photo = playerAvatarMarkup(squad.find((player) => player.name === name), 0);
    }
    return `<div class="moment-player ${extraClass || ""}">
      <i class="moment-avatar">${photo}</i>
      <b class="moment-name">${name}</b>
      ${role ? `<small>${role}</small>` : ""}
    </div>`;
  }

  function showMatchMoment(event) {
    const { simulation } = matchState;
    const name = event.scorer || event.player || (event.text.match(/<strong>(.*?)<\/strong>/) || [])[1] || "";
    // Paradas de penalti, tarjetas y lesiones son siempre de tu equipo; el gol, de quien lo marca.
    const ours = event.goal ? event.side === "our" : true;
    const club = ours ? simulation.ourName : simulation.opponentName;
    const crest = ours ? simulation.ourCrest : simulation.opponentCrest;
    const [bg, ink, accent] = MATCH_CLUB_COLORS[club]
      || MATCH_FALLBACK_COLORS[Math.abs(hashText(club)) % MATCH_FALLBACK_COLORS.length];
    const head = (mark, title, small) => `<div class="moment-head">${mark}<strong${small ? ' class="is-small"' : ""}>${title}</strong></div>`;
    const foot = `<span class="moment-club"><i>${crest}</i>${club} · ${event.minute}'</span>`;
    let type;
    let ms = 2600;
    let body;
    if (event.kind === "injury") {
      type = "injury";
      const matches = Number(event.matches) || 0;
      body = head(`<i class="moment-cross">${MATCH_CROSS_ICON}</i>`, "¡Lesión!", true)
        + `<div class="moment-row">${matchMomentPlayer(name, ours, matches ? `Baja: ${matches} partido${matches === 1 ? "" : "s"}` : "")}</div>`;
    } else if (event.kind === "suspension") {
      type = "suspension";
      body = head("", "Sancionado", true)
        + `<div class="moment-row">${matchMomentPlayer(name, ours, "Se pierde 1 partido", "is-out")}</div>`;
    } else if (event.kind === "card" || event.kind === "red-card") {
      type = event.kind;
      ms = 2400;
      body = head('<i class="moment-card"></i>', `Tarjeta ${event.kind === "card" ? "amarilla" : "roja"}`, true)
        + `<div class="moment-row">${matchMomentPlayer(name, ours, "")}</div>`;
    } else if (event.goal) {
      type = "goal";
      ms = 3200;
      const assist = event.assist || event.rivalAssist;
      body = head(`<i class="moment-ball">${ballIcon}</i>`, "¡GOL!")
        + `<div class="moment-row">${matchMomentPlayer(name, ours, "Gol")}${assist ? matchMomentPlayer(assist, ours, "Asistencia", "is-assist") : ""}</div>`;
    } else {
      type = "miss";
      body = head(`<i class="moment-glove">${MATCH_GLOVE_ICON}</i>`, "¡Parado!", true)
        + `<div class="moment-row">${matchMomentPlayer(name, ours, "")}</div>`;
    }
    const intro = event.penalty ? '<div class="moment-intro"><i class="moment-spot"></i><strong class="is-small">¡Penalti!</strong></div>' : "";
    if (event.penalty) ms += 1400;
    matchGoal.style.setProperty("--club-bg", bg);
    matchGoal.style.setProperty("--club-ink", ink);
    matchGoal.style.setProperty("--club-accent", accent);
    matchGoal.hidden = true;
    matchGoal.className = `match-moment is-${type}${event.penalty ? " is-penalty" : ""}`;
    matchGoal.innerHTML = `${intro}<div class="moment-main">${body}${foot}</div>`;
    void matchGoal.offsetWidth; // reinicia la animación si hay dos seguidas
    matchGoal.hidden = false;
    matchState.hold = Math.ceil(ms / (MATCH_TICK_MS / matchState.speed));
  }

  // Las animaciones van en cola: si coinciden varias en un minuto, salen una tras otra.
  function playNextMatchMoment() {
    while (matchState.moments.length) {
      const event = matchState.moments.shift();
      if (matchState.view !== "live") {
        if (!matchState.openLineup) continue;
        showMatchView("live");
      }
      showMatchMoment(event);
      return true;
    }
    return false;
  }

  function endMatchMoments() {
    matchGoal.hidden = true;
    if (matchState.minute >= 90) {
      finishMatchSimulation();
    } else if (matchState.openLineup) {
      matchState.openLineup = false;
      openMatchLineup();
    }
  }

  // La alineación en partido es la de siempre, sin reservas; nada se guarda fuera del partido.
  function openMatchLineup() {
    if (!matchState || matchState.finished) return;
    const past = matchState.simulation.events.slice(0, matchState.eventIndex);
    const copy = JSON.parse(JSON.stringify(matchState.lineup));
    copy.reservePlayers = [];
    [...copy.starters, ...copy.bench].forEach((player) => {
      const injury = past.find((event) => event.kind === "injury" && event.player === player.name);
      if (injury) player.injuryMatches = injury.matches || 1;
      if (past.some((event) => event.kind === "red-card" && event.player === player.name)) player.suspensionMatches = 1;
    });
    matchState.wasPaused = matchState.paused;
    matchState.paused = true;
    lineupScreen.classList.add("is-match");
    openLineupScreen(copy);
  }

  function matchSubsPending() {
    const names = matchState.lineup.starters.map((player) => player.name);
    return currentLineupData.starters.filter((player) => !names.includes(player.name)).length;
  }

  function matchSwapError(selected, target) {
    if (selected.kind === "starter" && target.kind === "starter") return "";
    if (selected.kind !== "starter" && target.kind !== "starter") return "Arrastra un suplente sobre un titular";
    const bench = selected.kind === "starter" ? target : selected;
    const starter = selected.kind === "starter" ? selected : target;
    const entering = currentLineupData.bench[bench.index];
    const leaving = currentLineupData.starters[starter.index];
    if (matchState.gone.includes(entering.name)) return "Ese jugador ya fue sustituido";
    if (lineupPlayerStatus(entering)) return `${entering.name} no puede entrar`;
    if (Number(leaving.suspensionMatches) > 0) return "Un expulsado no se puede sustituir";
    const names = matchState.lineup.starters.map((player) => player.name);
    const extra = (names.includes(leaving.name) ? 1 : 0) - (names.includes(entering.name) ? 0 : 1);
    return names.includes(entering.name) || matchState.subs + matchSubsPending() + (extra >= 0 ? 1 : 0) <= MATCH_MAX_SUBS
      ? "" : `Solo hay ${MATCH_MAX_SUBS} cambios`;
  }

  function applyMatchLineup() {
    const { lineup, simulation, minute } = matchState;
    const before = lineup.starters.map((player) => player.name);
    const after = currentLineupData.starters.map((player) => player.name);
    const outs = before.filter((name) => !after.includes(name));
    const ins = after.filter((name) => !before.includes(name));
    const rating = (name) => Number([...currentLineupData.starters, ...currentLineupData.bench].find((player) => player.name === name).rating) || 0;
    const past = simulation.events.slice(0, matchState.eventIndex);
    const places = (list) => list.map((player) => `${player.name}@${player.x},${player.y}`).sort().join("|");
    const moved = places(lineup.starters) !== places(currentLineupData.starters);
    lineup.formation = currentLineupData.formation;
    lineup.starters = currentLineupData.starters;
    lineup.bench = currentLineupData.bench;
    if (ins.length || moved) {
      lineup.media = (Number(lineup.media) || Number(currentGameData.media) || 60)
        + ins.reduce((total, name, index) => total + rating(name) - rating(outs[index]), 0) / 11;
      ins.forEach((name) => { matchState.entered[name] = minute; });
      matchState.gone.push(...outs);
      matchState.subs += ins.length;
      const next = simulateMatch(currentGameData, lineup, matchState.seed + matchState.subs + (++matchState.reruns), {
        minute,
        ourScore: simulation.ourIsHome ? matchState.homeScore : matchState.awayScore,
        opponentScore: simulation.ourIsHome ? matchState.awayScore : matchState.homeScore,
        events: past,
        entered: matchState.entered
      });
      const changes = ins.map((name, index) => ({ minute, kind: "sub", side: "our", text: `Sustitución: sale <strong>${outs[index]}</strong>, entra <strong>${name}</strong>.` }));
      matchState.simulation = { ...next, starters: simulation.starters, events: [...past, ...changes, ...next.events], playedPlayers: [...new Set([...simulation.playedPlayers, ...ins])] };
      revealMatchEventsUpTo(minute);
    }
    renderMatchPitch();
  }

  function applyMatchAvailability(simulation) {
    if (!simulation || !currentGameData) return;
    const club = currentGameData.club;
    const prefix = `${club}|`;
    Object.keys(playerStates).forEach((key) => {
      if (!key.startsWith(prefix)) return;
      const state = playerStates[key];
      if (!state) return;
      if (Number(state.injuryMatches) > 0) {
        state.injuryMatches = Math.max(0, Number(state.injuryMatches) - 1);
      }
      if (Number(state.suspensionMatches) > 0) {
        state.suspensionMatches = Math.max(0, Number(state.suspensionMatches) - 1);
      }
    });
    const applyStatuses = (players, field) => {
      (players || []).forEach((entry) => {
        const name = entry && typeof entry === "object" ? entry.name : entry;
        if (!name) return;
        const matches = entry && typeof entry === "object" ? Number(entry.matches) || 1 : 1;
        const key = `${club}|${name}`;
        const state = playerStates[key] || {};
        if (matches > (Number(state[field]) || 0)) {
          const kind = field.replace("Matches", "");
          state[field] = matches;
          state[`${kind}Total`] = matches;
          state[`${kind}Competition`] = simulation.competition;
        }
        playerStates[key] = state;
      });
    };
    applyStatuses(simulation.injuredPlayers, "injuryMatches");
    applyStatuses(simulation.suspendedPlayers, "suspensionMatches");
    saveAutosave();
  }

  // Cifras reales de tu plantilla: solo cuenta lo ocurrido en tus partidos.
  function recordPlayerStats(simulation) {
    if (!simulation || !currentGameData) return;
    const statsFor = (name) => {
      const key = `${currentGameData.club}|${name}`;
      const state = playerStates[key] || (playerStates[key] = {});
      return state.stats || (state.stats = { matches: 0, starts: 0, goals: 0, assists: 0, yellow: 0, red: 0 });
    };
    (simulation.playedPlayers || []).forEach((name) => {
      const stats = statsFor(name);
      stats.matches += 1;
      if (!simulation.starters || simulation.starters.includes(name)) stats.starts += 1;
    });
    const fixture = {
      homeName: currentGameData.homeName,
      awayName: currentGameData.awayName,
      homeScore: matchState.homeScore,
      awayScore: matchState.awayScore,
      competition: simulation.competition || currentGameData.matchLeague || currentGameData.league,
      stage: currentGameData.stageLabel || currentGameData.matchday || "",
      dateLabel: currentGameData.date || ""
    };
    (simulation.events || []).forEach((event) => {
      if (event.scorer) statsFor(event.scorer).goals += 1;
      if (event.assist) statsFor(event.assist).assists += 1;
      if (event.player && event.kind === "card") statsFor(event.player).yellow += 1;
      if (event.player && event.kind === "red-card") statsFor(event.player).red += 1;
      if (event.player && event.kind === "injury") {
        const stats = statsFor(event.player);
        stats.injuries = (stats.injuries || 0) + 1;
      }
    });
    const events = simulation.events || [];
    (simulation.playedPlayers || []).forEach((name) => {
      const state = playerStates[`${currentGameData.club}|${name}`];
      const count = (test) => events.filter(test).length;
      state.log = [...(state.log || []), {
        ...fixture,
        goals: count((event) => event.scorer === name),
        assists: count((event) => event.assist === name),
        yellow: count((event) => event.kind === "card" && event.player === name),
        red: count((event) => event.kind === "red-card" && event.player === name)
      }].slice(-70);
    });
    if (currentGameData.seasonEngine) {
      const season = ensureLeagueSeason(currentGameData);
      season.matchLog = [...(season.matchLog || []), fixture];
    }
  }

  function playedRounds(gameData) {
    const round = String(gameData.matchday || gameData.matchdayShort || "").match(/\d+/);
    return isSeasonStart(gameData) || !round ? 0 : Math.max(0, Number(round[0]) - 1);
  }

  // Tu club usa lo jugado de verdad; los rivales, las mismas cifras que la tabla de líderes.
  function playerSeasonStats(player, gameData) {
    const zero = { matches: 0, starts: 0, goals: 0, assists: 0, yellow: 0, red: 0, mvp: 0 };
    if (gameData.club === currentGameData?.club) {
      return { ...zero, ...playerStates[`${gameData.club}|${player.name}`]?.stats };
    }
    const rounds = playedRounds(gameData);
    if (!rounds) return zero;
    const numbers = leagueLeaderNumbers({ ...player, teamName: gameData.club }, rounds, leagueMetaFor(gameData));
    return { ...zero, ...numbers, matches: rounds, starts: rounds };
  }

  function finishMatchSimulation() {
    if (!matchState || matchState.finished) return;
    matchState.finished = true;
    const byKind = (kind) => matchState.simulation.events.filter((event) => event.kind === kind && event.player);
    matchState.simulation.injuredPlayers = byKind("injury").map((event) => ({ name: event.player, matches: event.matches || 1 }));
    matchState.simulation.suspendedPlayers = byKind("red-card").map((event) => ({ name: event.player, matches: 1 }));
    matchState.minute = 90;
    matchState.paused = false;
    clearInterval(matchTimer);
    matchTimer = null;
    updateMatchBoard();
    recordPlayerStats(matchState.simulation);
    trainingAfterMatch();
    applyMatchAvailability(matchState.simulation);
    recordSeasonMatchResult(matchState.homeScore, matchState.awayScore);
    notifyAfterMatch(matchState.simulation);
    maybeCreateOffer(currentGameData);
    if (gameScreen.classList.contains("is-open")) renderGameScreen(currentGameData);
    if (matchPause) matchPause.hidden = true;
    matchSpeed.hidden = true;
    matchSubs.hidden = true;
    matchGoal.hidden = true;
    if (matchSkip) matchSkip.textContent = "Cerrar";
    if (matchTitle) matchTitle.textContent = "Final del partido";
    renderMatchDay();
  }

  function advanceMatchMinute() {
    if (!matchState || matchState.finished || matchState.paused) return;
    if (matchState.hold > 0) {
      matchState.hold -= 1;
      if (!matchState.hold && !playNextMatchMoment()) endMatchMoments();
      return;
    }
    matchState.minute = Math.min(90, matchState.minute + 1);
    const event = revealMatchEventsUpTo(matchState.minute);
    moveMatchPitch(event);
    matchState.openLineup = Boolean(matchState.forced) && matchState.minute < 90;
    matchState.forced = null;
    const playing = playNextMatchMoment();
    renderMatchDay();
    if (!playing) endMatchMoments();
  }

  function startMatchClock() {
    clearInterval(matchTimer);
    const tick = MATCH_TICK_MS / matchState.speed;
    matchSheet.style.setProperty("--match-tick", `${tick}ms`);
    matchTimer = setInterval(advanceMatchMinute, tick);
  }

  function openMatchSimulation() {
    if (!currentGameData || !matchModal) return;
    hideTraitTooltip();
    const lineup = JSON.parse(JSON.stringify(buildLineupData(currentGameData)));
    const seed = (Date.now() ^ hashText(`${currentGameData.homeName}|${currentGameData.awayName}|${currentGameData.date}`)) >>> 0;
    const simulation = simulateMatch(currentGameData, lineup, seed);
    if (!simulation) return;
    matchReturnFocus = document.activeElement;
    let fans = Math.round((CLUB_CAPACITY[currentGameData.homeName] || 6000) * 0.75);
    if (currentGameData.seasonEngine && currentGameData.homeName === currentGameData.club) {
      const stadium = stadiumFor(ensureLeagueSeason(currentGameData), currentGameData.club);
      fans = matchTakings(stadium, Number(currentGameData.trust) || 0).fans;
    }
    matchState = {
      simulation: { ...simulation, starters: simulation.playedPlayers },
      lineup, seed, fans,
      others: matchDayFixtures(),
      minute: 0, eventIndex: 0, homeScore: 0, awayScore: 0,
      subs: 0, reruns: 0, gone: [], entered: {}, speed: 1, hold: 0, view: "day", moments: [], openLineup: false,
      finished: false, paused: false
    };
    matchFeed.innerHTML = "";
    matchDay.innerHTML = "";
    matchGoal.hidden = true;
    matchPause.hidden = false;
    matchPause.textContent = "Pausar";
    matchSpeed.hidden = false;
    matchSpeed.textContent = "x1";
    matchSkip.textContent = "Saltar al final";
    renderMatchBoard();
    renderMatchPitch();
    showMatchView("day");
    if (gameScreen.classList.contains("is-open")) gameScreen.inert = true;
    matchModal.classList.add("is-visible");
    matchModal.setAttribute("aria-hidden", "false");
    revealMatchEventsUpTo(0);
    startMatchClock();
    setTimeout(() => {
      if (matchClose) matchClose.focus({ preventScroll: true });
    }, 30);
  }

  function closeMatchModal(restoreFocus = true) {
    if (!matchModal) return;
    clearInterval(matchTimer);
    matchTimer = null;
    matchState = null;
    matchModal.classList.remove("is-visible");
    matchModal.setAttribute("aria-hidden", "true");
    if (gameScreen.classList.contains("is-open")) gameScreen.inert = false;
    const target = matchReturnFocus;
    matchReturnFocus = null;
    if (restoreFocus && target && target.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
    }
  }

  function toggleMatchPause() {
    if (!matchState || matchState.finished) return;
    matchState.paused = !matchState.paused;
    if (matchPause) matchPause.textContent = matchState.paused ? "Reanudar" : "Pausar";
  }

  function skipMatchSimulation() {
    if (!matchState) return;
    if (matchState.finished) {
      closeMatchModal();
      return;
    }
    matchState.minute = 90;
    moveMatchPitch(revealMatchEventsUpTo(90));
    finishMatchSimulation();
  }

  function renderSquadSortHeaders() {
    document.querySelectorAll("[data-squad-sort]").forEach((button) => {
      const key = button.dataset.squadSort;
      const active = key === squadSort.key;
      const label = squadSortLabels[key] || key;
      const direction = squadSort.direction === "asc" ? "ascendente" : "descendente";
      button.classList.toggle("is-active", active);
      button.dataset.direction = active ? squadSort.direction : "";
      button.setAttribute("aria-pressed", active ? "true" : "false");
      button.setAttribute(
        "aria-label",
        active
          ? `Ordenado por ${label} ${direction}. Pulsa para invertir el orden`
          : `Ordenar por ${label}`
      );
      button.title = active ? `Orden ${direction}` : `Ordenar por ${label}`;
    });
  }

  function setSquadSort(key) {
    if (!squadSortValues[key]) return;
    if (squadSort.key === key) {
      squadSort.direction = squadSort.direction === "asc" ? "desc" : "asc";
    } else {
      squadSort = { key, direction: squadSortDefaultDirections[key] || "asc" };
    }
    if (currentGameData) renderSquadScreen(currentGameData);
  }

  function setSquadView(view) {
    const next = view === "loans" || view === "absences" ? view : "squad";
    if (squadListView === next) return;
    const direction = next === "loans" ? "right" : "left";
    squadListView = next;
    if (currentGameData) renderSquadScreen(currentGameData);
    const list = document.getElementById("squadList");
    if (!list) return;
    list.classList.remove("view-enter-left", "view-enter-right");
    void list.offsetWidth;
    list.classList.add(direction === "right" ? "view-enter-right" : "view-enter-left");
    clearTimeout(squadViewTransitionTimer);
    squadViewTransitionTimer = setTimeout(() => {
      list.classList.remove("view-enter-left", "view-enter-right");
    }, 320);
  }

  function clubStatsMarkup(players) {
    const average = (key) => players.length
      ? Math.round(players.reduce((sum, player) => sum + Number(player[key] || 0), 0) / players.length)
      : "-";
    const total = (key) => players.length
      ? `€${formatCompactValue(players.reduce((sum, player) => sum + Number(player[key] || 0), 0))}`
      : "-";
    const stats = [["Media", average("power")], ["Edad", average("age")], ["Valor", total("value")], ["Salarios/sem", total("salary")]];
    return stats.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("");
  }

  function buildClubHeaderMarkup(clubName, players, gameData) {
    const meta = leagueMetaFor(gameData);
    const teamEntries = leagueTeamsFor(gameData, meta);
    const team = teamEntries.find((item) => item.name === clubName);
    const season = ensureLeagueSeason(gameData);
    const position = seasonTableRows(season, teamEntries).findIndex((row) => row.name === clubName) + 1;
    const crest = clubName === gameData.club ? gameData.crestHtml || "" : team ? team.crestHtml : "";
    const stadium = CLUB_STADIUMS[clubName];
    return `
      <div class="club-card-top">
        <span class="club-card-crest" aria-hidden="true">${crest}</span>
        <span class="club-card-title">
          <strong>${clubName}</strong>
          <small>${position ? `${position}º · ` : ""}${meta.id}</small>
          ${stadium ? `<small>${stadiumIcon} ${stadium}</small>` : ""}
        </span>
      </div>
      <dl class="club-card-stats">${clubStatsMarkup(players)}</dl>`;
  }

  let teamPage = null;

  function renderTeamPageList() {
    if (!teamPage) return;
    const { data, view } = teamPage;
    const loansView = view === "loans";
    const loans = buildLoanedOutEntries(data);
    const entries = [...(loansView ? loans : teamPage.players)].sort(compareSquadEntries);
    const today = parseShortSpanishDate(data.date) || new Date(Date.UTC(2026, 7, 15));
    document.getElementById("teamPageCount").textContent = `${entries.length} ${loansView ? "cedidos" : "jugadores"}`;
    document.getElementById("teamPageLoanCount").textContent = loans.length;
    document.querySelectorAll("[data-team-view]").forEach((button) => {
      const active = button.dataset.teamView === view;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    renderSquadSortHeaders();
    document.getElementById("teamPageColumns").hidden = view === "absences";
    if (view === "absences") {
      const count = absenceEntries(data, "injury").length + absenceEntries(data, "suspension").length;
      document.getElementById("teamPageCount").textContent = `${count} bajas`;
      document.getElementById("teamPageList").innerHTML = absencesMarkup(data, today, false);
      return;
    }
    document.getElementById("teamPageList").innerHTML = entries.length
      ? entries.map((player, index) => buildSquadRowMarkup(player, index, today, loansView, false)).join("")
      : `<div class="squad-empty">${loansView ? "Este club no tiene jugadores cedidos." : "Plantilla no disponible para este club."}</div>`;
  }

  function openTeamPage(teamName) {
    const modal = document.getElementById("teamPageModal");
    if (!modal || !currentGameData) return;
    const gameData = currentGameData;
    const team = leagueTeamsFor(gameData, leagueMetaFor(gameData)).find((item) => item.name === teamName);
    if (!team) return;
    let players = [];
    if (teamName === gameData.club) {
      players = buildSquadEntries(gameData);
    } else {
      const squad = team.dbKey ? getLaLigaSquadByKey(team.dbKey) : [];
      players = (squad || [])
        .map((player) => buildSquadProfile(normalizeRealPlayer(player), { ...gameData, club: teamName }))
        .sort(compareSquadEntries);
    }
    document.getElementById("teamPageCard").innerHTML = buildClubHeaderMarkup(teamName, players, gameData);
    teamPage = { data: { ...gameData, club: teamName, dbKey: team.dbKey }, players, view: "squad" };
    document.getElementById("teamPageColumns").innerHTML = document.getElementById("squadColumns").innerHTML;
    renderTeamPageList();
    modal.classList.add("is-visible");
    modal.setAttribute("aria-hidden", "false");
    setTimeout(() => document.getElementById("teamPageClose").focus({ preventScroll: true }), 30);
  }

  function closeTeamPage() {
    const modal = document.getElementById("teamPageModal");
    modal.classList.remove("is-visible");
    modal.setAttribute("aria-hidden", "true");
    if (gameScreen.classList.contains("is-open")) gameScreen.inert = false;
    if (teamReturnFocus && teamReturnFocus.isConnected) teamReturnFocus.focus({ preventScroll: true });
    teamReturnFocus = null;
  }

  let teamReturnFocus = null;

  function renderSquadScreen(gameData) {
    const loansView = squadListView === "loans";
    const entries = getCurrentSquadEntries(gameData);
    const loanCount = buildLoanedOutEntries(gameData).length;
    const count = document.getElementById("squadCount");
    const countLabel = document.getElementById("squadCountLabel");
    const loanCountEl = document.getElementById("squadLoanCount");
    const list = document.getElementById("squadList");
    if (count) count.textContent = String(entries.length);
    if (countLabel) countLabel.textContent = loansView ? "cedidos" : squadListView === "absences" ? "bajas" : "jugadores";
    if (loanCountEl) loanCountEl.textContent = String(loanCount);
    document.querySelectorAll("[data-squad-view]").forEach((button) => {
      const active = button.dataset.squadView === squadListView;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    renderSquadSortHeaders();
    document.getElementById("squadColumns").hidden = squadListView === "absences";
    const stats = document.getElementById("gameClubStats");
    if (stats) stats.innerHTML = clubStatsMarkup(buildSquadEntries(gameData));
    if (!list) return;
    list.classList.toggle("is-loans-view", loansView);
    const today = parseShortSpanishDate(gameData.date) || new Date(Date.UTC(2026, 7, 15));
    if (squadListView === "absences") {
      list.innerHTML = absencesMarkup(gameData, today, true);
      return;
    }
    if (!entries.length) {
      list.innerHTML = `<div class="squad-empty">${loansView
        ? "No tienes jugadores cedidos en este momento."
        : "No hay jugadores disponibles en la plantilla."}</div>`;
      return;
    }
    list.innerHTML = entries
      .map((player, index) => buildSquadRowMarkup(player, index, today, loansView, true))
      .join("");
  }

  // Rojo: vence en 6 meses o menos. Naranja: en un año o menos.
  function squadContractClass(contract, today) {
    const [month, year] = String(contract || "").split("/").map(Number);
    const months = (year - today.getUTCFullYear()) * 12 + month - 1 - today.getUTCMonth();
    return !month || !year || months > 12 ? "" : months <= 6 ? "is-expiring" : "is-ending";
  }

  // Flecha con lo que ha subido o bajado esta temporada.
  function trendMarkup(player) {
    const trend = Number(player.trend) || 0;
    if (!trend) return "";
    const path = trend > 0 ? "M5 1 9 8H1z" : "M5 9 1 2h8z";
    return `<small class="rating-trend ${trend > 0 ? "is-up" : "is-down"}" aria-label="${trend > 0 ? "Ha subido" : "Ha bajado"} ${Math.abs(trend)} esta temporada"><svg viewBox="0 0 10 10" width="7" height="7" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>${Math.abs(trend)}</small>`;
  }

  function buildSquadRowMarkup(player, index, today, loansView, clickable, clubLine = "") {
        const ratingClass = lineupRatingClass(player.rating);
        const flag = typeof flagSVG === "function" ? flagSVG(player.country, 14) : "";
        const traitPills = getPlayerTraits(player.traits)
          .map((trait) => `<button class="squad-trait is-tone-${trait.tone || "blue"}${trait.negative ? " is-negative" : ""}" type="button" data-trait="${trait.id}" aria-label="${trait.name}. ${trait.description}">${trait.abbr}</button>`)
          .join("");
        const listingStatus = playerListingStatusLabel(player);
        const loanDestination = loansView && player.loanedOutTo
          ? `<span class="squad-loan-destination">Cedido a ${player.loanedOutTo}</span>`
          : "";
        return `
          <div class="squad-row" data-squad-player-name="${player.name}">
            ${clickable ? `<button class="squad-row-link" type="button" data-squad-player="${index}" aria-label="Ver ficha de ${player.name}${listingStatus ? `. ${listingStatus}` : ""}" title="Ver ficha de ${player.name}"></button>` : ""}
            <span class="squad-player">
              <span class="lineup-avatar-wrap squad-avatar-wrap">
                <span class="lineup-avatar">${playerAvatarMarkup(player)}</span>
                <span class="squad-number" aria-label="Dorsal ${player.number}">${player.number}</span>
                ${player.captain ? '<span class="lineup-captain">C</span>' : ""}
              </span>
              <span class="squad-name-wrap">
                <span class="squad-name-line"><strong>${formatSquadDisplayName(player.name)}</strong></span>
                <span class="squad-name-meta">
                  <span class="squad-stamina" role="progressbar" aria-label="Estamina de ${player.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${player.stamina}"><i style="width: ${player.stamina}%"></i></span>
                  <span class="squad-traits">${traitPills}</span>
                </span>
                ${loanDestination}
                ${player.retiring ? '<span class="retiring-note">Se retira a final de temporada</span>' : ""}
                ${clubLine}
                ${buildSquadListingTags(player, { hideLoanOut: loansView })}
              </span>
            </span>
            <span class="squad-nationality">
              <span class="squad-flag">${flag}</span>
              <span class="squad-mini-stat" aria-label="${player.goals} goles">${player.goals}${ballIcon}</span>
              <span class="squad-mini-stat" aria-label="${player.assists} asistencias">${player.assists}${bootIcon}</span>
            </span>
            <span class="squad-cell squad-pos">
              <span class="squad-pos-box is-${player.positionGroup}">
                <strong>${player.position}</strong>
                <small>${player.foot}</small>
              </span>
            </span>
            <span class="squad-cell squad-salary" title="${player.salary.toLocaleString("es-ES")} €/sem"><strong>${formatCompactValue(player.salary)}</strong><small class="${squadContractClass(player.contract, today)}">${player.contract}</small></span>
            <span class="squad-cell squad-age">${player.age}</span>
            <span class="squad-cell squad-value" title="${player.value.toLocaleString("es-ES")} €" aria-label="${player.value.toLocaleString("es-ES")} euros">${formatCompactValue(player.value)}</span>
            <span class="squad-power-wrap"><span class="squad-power ${ratingClass}">${player.power}</span>${trendMarkup(player)}</span>
          </div>`;
  }

  const leagueCountryOptions = [
    { code: "DE", name: "Alemania", available: false },
    { code: "ES", name: "España", available: true },
    { code: "FR", name: "Francia", available: false },
    { code: "EN", name: "Inglaterra", available: false },
    { code: "IT", name: "Italia", available: false },
    { code: "NL", name: "Países Bajos", available: false },
    { code: "PL", name: "Polonia", available: true },
    { code: "PT", name: "Portugal", available: false }
  ];

  const leagueCompetitionOptions = {
    ES: ["LaLiga EA Sports", "Copa del Rey", "Supercopa de España"],
    PL: ["I Liga", "Copa de Polonia"]
  };

  const leagueCompetitionShortLabels = {
    "LaLiga EA Sports": "LaLiga",
    "Copa del Rey": "Copa del Rey",
    "I Liga": "I Liga",
    "Copa de Polonia": "Copa de Polonia"
  };

  const leagueFormIcons = {
    W: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.5 6.1 2.3 2.3 4.7-5" /></svg>',
    D: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 6h6" /></svg>',
    L: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="m3.2 3.2 5.6 5.6M8.8 3.2 3.2 8.8" /></svg>'
  };

  const leagueYellowCardIcon = '<svg class="league-card-icon" viewBox="0 0 12 16" aria-hidden="true"><rect x="1.5" y="1" width="9" height="14" rx="1.4" fill="#e6b325" /></svg>';
  const leagueRedCardIcon = '<svg class="league-card-icon" viewBox="0 0 12 16" aria-hidden="true"><rect x="1.5" y="1" width="9" height="14" rx="1.4" fill="#e5484d" /></svg>';
  const leagueMvpIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.6 2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.16l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93Z" /></svg>';

  function leagueMetaFor(gameData) {
    const isLaLiga = gameData.league === "LaLiga EA Sports";
    return {
      id: gameData.league || "Liga",
      label: isLaLiga ? "LaLiga" : (gameData.league || "Liga"),
      country: isLaLiga ? "España" : "Polonia",
      countryCode: isLaLiga ? "ES" : "PL",
      totalTeams: isLaLiga ? 20 : 18,
      baseRound: 0,
      zones: isLaLiga
        ? [
            { label: "Champions", className: "champions", from: 1, to: 4, color: "#0c855c" },
            { label: "Europa", className: "europa", from: 5, to: 5, color: "#7c6cc4" },
            { label: "Conf.", className: "conference", from: 6, to: 6, color: "#dfa13d" },
            { label: "Descenso", className: "relegation", from: 18, to: 20, color: "#e5484d" }
          ]
        : [
            { label: "Ascenso", className: "champions", from: 1, to: 2, color: "#0c855c" },
            { label: "Playoff", className: "europa", from: 3, to: 6, color: "#7c6cc4" },
            { label: "Descenso", className: "relegation", from: 16, to: 18, color: "#e5484d" }
          ]
    };
  }

  function leagueCountryForGame(gameData) {
    return gameData.league === "I Liga" ? "PL" : "ES";
  }

  function leagueViewDataForCountry(gameData, countryCode) {
    const requestedLeague = countryCode === "PL" ? "I Liga" : "LaLiga EA Sports";
    if (gameData.league === requestedLeague) return gameData;
    if (countryCode === "PL") {
      return { ...buildPogonGameData(), leagueShowUser: false };
    }
    return { ...buildNewGameData(teams[0], 0), leagueShowUser: false };
  }

  function leagueRoundForGame(gameData, meta) {
    const match = String(gameData.matchday || "").match(/\d+/);
    const currentRound = match ? Number(match[0]) : 1;
    const totalRounds = meta.totalTeams * 2 - 2;
    return Math.min(totalRounds, Math.max(meta.baseRound, currentRound));
  }

  function leagueZoneFor(position, meta) {
    return meta.zones.find((zone) => position >= zone.from && position <= zone.to) || null;
  }

  function leagueTeamsFor(gameData, meta) {
    if (meta.id === "LaLiga EA Sports") {
      return teams.map((team, index) => ({
        name: team.name,
        shortName: team.name,
        crestHtml: `<img src="${team.logo}" alt="">`,
        media: Number(team.media) || 70,
        dbKey: team.dbKey || "",
        index
      }));
    }
    const ileagueNames = [
      "Chrobry Głogów", "Wisła Płock", "Arka Gdynia", "Miedź Legnica",
      "GKS Tychy", "Znicz Pruszków", "Stal Rzeszów", "Wisła Kraków",
      "Polonia Warszawa", "GKS Katowice", "Odra Opole", "Warta Poznań",
      "Stal Mielec", "Korona Kielce", "Ruch Chorzów", "Zagłębie Sosnowiec",
      "Resovia", "Górnik Łęczna"
    ];
    const names = ["Pogoń Siedlce", gameData.club, ...ileagueNames]
      .filter((name, index, list) => name && list.indexOf(name) === index)
      .slice(0, meta.totalTeams);
    return names.map((name, index) => ({
      name,
      shortName: name,
      crestHtml: buildClubCrestMarkup(name, gameData, hashText(name), index),
      media: name === gameData.club ? (Number(gameData.media) || 56) : 52 + (hashText(name) % 12),
      dbKey: "",
      index
    }));
  }

  function buildLeagueSchedule(teamNames) {
    const rotation = teamNames.slice();
    if (rotation.length % 2) rotation.push(null);
    const count = rotation.length;
    const rounds = [];
    for (let round = 0; round < count - 1; round += 1) {
      const matches = [];
      for (let index = 0; index < count / 2; index += 1) {
        const first = rotation[index];
        const second = rotation[count - 1 - index];
        if (!first || !second) continue;
        const swapHome = (round + index) % 2 === 1;
        matches.push(swapHome ? { home: second, away: first } : { home: first, away: second });
      }
      rounds.push(matches);
      rotation.splice(1, 0, rotation.pop());
    }
    const firstHalfRounds = rounds.length;
    for (let index = 0; index < firstHalfRounds; index += 1) {
      rounds.push(rounds[index].map((match) => ({ home: match.away, away: match.home })));
    }
    return rounds;
  }

  function makeLeagueRandom(seed) {
    let state = (seed || 1) >>> 0;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function sampleLeagueGoals(expected, random) {
    const limit = Math.exp(-expected);
    let product = 1;
    let goals = 0;
    do {
      goals += 1;
      product *= random();
    } while (product > limit && goals < 8);
    return goals - 1;
  }

  function compareLeagueRows(first, second) {
    return second.pts - first.pts
      || second.gd - first.gd
      || second.gf - first.gf
      || first.name.localeCompare(second.name, "es");
  }

  function simulateLeagueTable(gameData, meta, teamEntries, schedule, round) {
    const rows = new Map(teamEntries.map((team) => [team.name, {
      ...team,
      pj: 0,
      w: 0,
      d: 0,
      l: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      pts: 0,
      form: []
    }]));

    schedule.slice(0, round).forEach((matches, roundIndex) => {
      matches.forEach((match) => {
        const home = rows.get(match.home);
        const away = rows.get(match.away);
        if (!home || !away) return;
        const random = makeLeagueRandom(hashText(`${meta.id}|${roundIndex + 1}|${home.name}|${away.name}`));
        const homeExpected = Math.max(0.25, Math.min(3.2, 1.32 + (home.media - away.media) * 0.042 + 0.1));
        const awayExpected = Math.max(0.25, Math.min(3, 1.05 + (away.media - home.media) * 0.042));
        const homeGoals = sampleLeagueGoals(homeExpected, random);
        const awayGoals = sampleLeagueGoals(awayExpected, random);
        match.homeGoals = homeGoals;
        match.awayGoals = awayGoals;
        home.pj += 1;
        away.pj += 1;
        home.gf += homeGoals;
        home.ga += awayGoals;
        away.gf += awayGoals;
        away.ga += homeGoals;
        home.gd = home.gf - home.ga;
        away.gd = away.gf - away.ga;
        if (homeGoals > awayGoals) {
          home.w += 1;
          home.pts += 3;
          away.l += 1;
          home.form.push("W");
          away.form.push("L");
        } else if (homeGoals < awayGoals) {
          away.w += 1;
          away.pts += 3;
          home.l += 1;
          home.form.push("L");
          away.form.push("W");
        } else {
          home.d += 1;
          away.d += 1;
          home.pts += 1;
          away.pts += 1;
          home.form.push("D");
          away.form.push("D");
        }
      });
    });

    const userRow = rows.get(gameData.club);
    if (round > 0 && userRow && gameData.leagueShowUser !== false) {
      const desiredPosition = Math.min(
        meta.totalTeams,
        Math.max(1, parseInt(String(gameData.standing || "1").replace(/[^\d]/g, ""), 10) || 1)
      );
      const others = Array.from(rows.values()).filter((row) => row !== userRow).sort(compareLeagueRows);
      const targetIndex = Math.min(others.length - 1, Math.max(0, desiredPosition - 1));
      const target = others[targetIndex];
      if (target) {
        userRow.pj = round;
        userRow.w = target.w;
        userRow.d = target.d;
        userRow.l = target.l;
        userRow.pts = target.pts;
        userRow.gf = target.gf + (desiredPosition >= meta.totalTeams ? 0 : 1);
        userRow.ga = target.ga + (desiredPosition >= meta.totalTeams ? 1 : 0);
        userRow.gd = userRow.gf - userRow.ga;
        userRow.form = target.form.slice(-5);
      }
    }

    return Array.from(rows.values()).sort(compareLeagueRows);
  }

  function leaguePlayersFor(gameData, teamEntries) {
    const entries = [];
    teamEntries.forEach((team, teamIndex) => {
      let squad = [];
      if (team.dbKey) squad = getLaLigaSquadByKey(team.dbKey) || [];
      else if (team.name === gameData.club) squad = buildSquadEntries(gameData);
      squad.forEach((player, index) => {
        entries.push({
          name: player.name,
          photo: player.photo || "",
          rating: Number(player.rating) || 60,
          position: normalizePositionCode(player.position || "MC"),
          teamName: team.name,
          teamShortName: team.shortName,
          teamCrest: team.crestHtml,
          country: player.country || "",
          portraitIndex: (hashText(`${team.name}|${player.name}`) + teamIndex + index) % 17
        });
      });
    });
    return entries;
  }

  function leagueLeaderNumbers(player, round, meta) {
    const group = positionGroupFromCode(player.position);
    const seed = hashText(`${meta.id}|${player.teamName}|${player.name}|${round}`);
    const random = (seed % 1000) / 1000;
    const ratingBonus = Math.max(0, player.rating - 60);
    let goals = 0;
    let assists = 0;
    if (group === "goalkeeper") {
      assists = Math.round(random * 0.8);
    } else if (group === "defender") {
      goals = Math.round(round * 0.035 + random * 1.2);
      assists = Math.round(round * (0.08 + ratingBonus * 0.002) + random * 1.1);
    } else if (group === "midfielder") {
      goals = Math.round(round * (0.11 + ratingBonus * 0.008) + random * 2);
      assists = Math.round(round * (0.23 + ratingBonus * 0.01) + random * 2.4);
    } else {
      goals = Math.round(round * (0.3 + ratingBonus * 0.011) + random * 2.5);
      assists = Math.round(round * (0.12 + ratingBonus * 0.006) + random * 1.8);
    }
    const finalGoals = Math.min(round, Math.max(0, goals));
    const finalAssists = Math.min(round, Math.max(0, assists));
    const disciplineRandom = ((seed >>> 8) % 1000) / 1000;
    const redRandom = ((seed >>> 14) % 1000) / 1000;
    const mvpRandom = ((seed >>> 20) % 1000) / 1000;
    let yellow = 0;
    if (group === "goalkeeper") {
      yellow = Math.round(round * 0.02 + disciplineRandom * 0.6);
    } else if (group === "defender") {
      yellow = Math.round(round * (0.24 + ratingBonus * 0.0015) + disciplineRandom * 1.7);
    } else if (group === "midfielder") {
      yellow = Math.round(round * (0.19 + ratingBonus * 0.0015) + disciplineRandom * 1.6);
    } else {
      yellow = Math.round(round * (0.12 + ratingBonus * 0.001) + disciplineRandom * 1.3);
    }
    const redThreshold = group === "goalkeeper" ? 0.97 : 0.88;
    const red = redRandom > redThreshold ? (redRandom > 0.985 ? 2 : 1) : 0;
    const mvp = Math.min(round, Math.max(0, Math.round(
      finalGoals * 0.45 + finalAssists * 0.3 + ratingBonus * 0.08 + mvpRandom * 1.8 - 1
    )));
    return {
      goals: finalGoals,
      assists: finalAssists,
      yellow: Math.min(round, Math.max(0, yellow)),
      red: Math.min(round, red),
      mvp
    };
  }

  function buildLeagueLeaders(gameData, meta, teamEntries, round) {
    if (!round || round <= 0) {
      return {
        scorers: [],
        assisters: [],
        yellowCards: [],
        redCards: [],
        mvps: [],
        scorerRanking: [],
        assisterRanking: [],
        yellowRanking: [],
        redRanking: [],
        mvpRanking: []
      };
    }
    const players = leaguePlayersFor(gameData, teamEntries).map((player) => {
      const numbers = player.teamName === gameData.club
        ? playerSeasonStats(player, gameData)
        : leagueLeaderNumbers(player, round, meta);
      return { ...player, ...numbers };
    });
    const scorerRanking = players
      .filter((player) => player.goals > 0)
      .sort((first, second) => second.goals - first.goals
        || second.assists - first.assists
        || first.name.localeCompare(second.name, "es"))
      .slice(0, 50);
    const assisterRanking = players
      .filter((player) => player.assists > 0)
      .sort((first, second) => second.assists - first.assists
        || second.goals - first.goals
        || first.name.localeCompare(second.name, "es"))
      .slice(0, 50);
    const yellowRanking = players
      .filter((player) => player.yellow > 0)
      .sort((first, second) => second.yellow - first.yellow
        || second.red - first.red
        || second.rating - first.rating
        || first.name.localeCompare(second.name, "es"))
      .slice(0, 50);
    const redRanking = players
      .filter((player) => player.red > 0)
      .sort((first, second) => second.red - first.red
        || second.yellow - first.yellow
        || second.rating - first.rating
        || first.name.localeCompare(second.name, "es"))
      .slice(0, 50);
    const mvpRanking = players
      .filter((player) => player.mvp > 0)
      .sort((first, second) => second.mvp - first.mvp
        || second.goals - first.goals
        || second.assists - first.assists
        || first.name.localeCompare(second.name, "es"))
      .slice(0, 50);
    return {
      scorers: scorerRanking.slice(0, 10),
      assisters: assisterRanking.slice(0, 10),
      yellowCards: yellowRanking.slice(0, 10),
      redCards: redRanking.slice(0, 10),
      mvps: mvpRanking.slice(0, 10),
      scorerRanking,
      assisterRanking,
      yellowRanking,
      redRanking,
      mvpRanking
    };
  }

  function buildLeagueContext(gameData, roundOverride) {
    const meta = leagueMetaFor(gameData);
    const teamEntries = leagueTeamsFor(gameData, meta);
    const totalRounds = meta.totalTeams * 2 - 2;
    const round = leagueRoundForGame(gameData, meta);
    const viewRound = Math.min(
      totalRounds,
      Math.max(1, Number.isInteger(roundOverride) ? roundOverride : round)
    );
    const schedule = buildLeagueSchedule(teamEntries.map((team) => team.name));
    const table = simulateLeagueTable(gameData, meta, teamEntries, schedule, round);
    const leaders = buildLeagueLeaders(gameData, meta, teamEntries, round);
    return {
      meta,
      teamEntries,
      teamByName: new Map(teamEntries.map((team) => [team.name, team])),
      totalRounds,
      round,
      viewRound,
      schedule,
      fixtures: schedule[viewRound - 1] || [],
      table,
      leaders,
      competitionId: meta.id,
      competitionKind: "league",
      statsLabel: `Jornada ${round}`
    };
  }

  const LEAGUE_CUP_WEEKS = {
    "Supercopa de España": [24, 25]
  };
  // Calendario oficial 2026/27. week = semanas completas desde el 15 de agosto.
  const COPA_CALENDAR_2026_27 = {
    "Primera eliminatoria": { week: 10, date: "28 Oct 2026", dateLabel: "27-29 Oct 2026" },
    "Segunda eliminatoria": { week: 15, date: "2 Dic 2026", dateLabel: "1-3 Dic 2026" },
    "Dieciseisavos de final": { week: 17, date: "16 Dic 2026", dateLabel: "15-17 Dic 2026" },
    "Octavos de final": { week: 20, date: "6 Ene 2027", dateLabel: "5-7 Ene 2027" },
    "Cuartos de final": { week: 21, date: "13 Ene 2027", dateLabel: "12-14 Ene 2027" },
    // La ida va en la semana 26 para no chocar con la final de la Supercopa.
    "Semifinales": { week: 26, date: "10 Feb 2027", secondLegWeek: 28, secondLegDate: "3 Mar 2027", dateLabel: "9-10 Feb · 2-3 Mar 2027" },
    "Final": { week: 36, date: "24 Abr 2027", dateLabel: "24 Abr 2027" }
  };
  const FIRST_SEASON_SUPERCOPA_SEEDS = [
    "FC Barcelona",
    "Atlético de Madrid",
    "Real Sociedad",
    "Real Madrid"
  ];
  const FIRST_SEASON_SUPERCOPA_TIES = [
    { home: "FC Barcelona", away: "Atlético de Madrid", date: "2 Feb 2027" },
    { home: "Real Sociedad", away: "Real Madrid", date: "3 Feb 2027" }
  ];
  // 86 clubes de categorías inferiores para completar los 106 participantes de la Copa.
  const SPANISH_CUP_DIVISIONS = {
    segunda: [
      "Albacete", "Almería", "FC Andorra", "Burgos", "Cádiz", "Castellón", "AD Ceuta",
      "Córdoba", "Eibar", "Eldense", "Girona", "Granada", "Las Palmas", "Leganés", "Mallorca",
      "Real Oviedo", "CE Sabadell", "Sporting de Gijón", "Tenerife", "Real Valladolid"
    ],
    primeraFederacion: [
      "Real Zaragoza", "SD Huesca", "CD Mirandés", "Cultural Leonesa", "SD Ponferradina",
      "Zamora CF", "Pontevedra CF", "Barakaldo CF", "Unionistas de Salamanca", "CD Lugo",
      "AD Mérida", "Arenas Club", "Racing de Ferrol", "Real Avilés Industrial", "CP Cacereño",
      "CE Europa", "FC Cartagena", "Antequera CF", "Algeciras CF", "Hércules CF", "Real Murcia"
    ],
    segundaFederacion: [
      "UD Logroñés", "UD Ourense", "CD Coria", "CD Extremadura", "Real Unión",
      "Rayo Majadahonda", "UE Sant Andreu", "Real Jaén", "Águilas FC",
      "Juventud de Torremolinos", "CD Teruel", "Numancia", "Coruxo", "Gimnástica Segoviana",
      "Real Ávila", "Utebo", "Tudelano", "Amorebieta", "Atlético Baleares", "Poblense",
      "Reus FC Reddis", "Alcoyano", "Deportiva Minera", "Xerez CD", "Atlético Paso", "Arosa SC",
      "RSD Alcalá", "UB Conquense", "UD Castellonense", "UD Llanera", "CD Badajoz", "CD Don Benito"
    ],
    terceraFederacion: [
      "CD Covadonga", "CD Cuarte", "CD Guijuelo", "CD Laredo", "CD Manacor",
      "CD Pamplona", "CD Tarancón", "CD Varea", "CF Trival Valderas Alcorcón"
    ],
    copaFederacion: [
      "CDA Navalcarnero", "RC Recreativo de Huelva", "Salamanca CF UDS", "Sestao River Club"
    ]
  };
  // Escudos de categorías inferiores, tomados de Mister (cdn.resfu.com y futbolme.com).
  const SPANISH_LOWER_CRESTS = {
    "Burgos": "https://cdn.resfu.com/img_data/equipos/565.png?size=120x&lossy=1",
    "Castellón": "https://cdn.resfu.com/img_data/equipos/673.png?size=120x&lossy=1",
    "AD Ceuta": "https://cdn.resfu.com/img_data/equipos/665.png?size=120x&lossy=1",
    "Córdoba": "https://cdn.resfu.com/img_data/equipos/831.png?size=120x&lossy=1",
    "Girona": "https://cdn.resfu.com/img_data/equipos/1236.png?size=120x&lossy=1",
    "Las Palmas": "https://cdn.resfu.com/img_data/equipos/2563.png?size=120x&lossy=1",
    "Sporting de Gijón": "https://cdn.resfu.com/img_data/equipos/2125.png?size=120x&lossy=1",
    "SD Huesca": "https://cdn.resfu.com/img_data/equipos/1339.png?size=120x&lossy=1",
    "CD Mirandés": "https://cdn.resfu.com/img_data/equipos/1699.png?size=120x&lossy=1",
    "SD Ponferradina": "https://cdn.resfu.com/img_data/equipos/3287.png?size=120x&lossy=1",
    "Unionistas de Salamanca": "https://cdn.resfu.com/img_data/equipos/54657.png?size=120x&lossy=1",
    "Arenas Club": "https://cdn.resfu.com/img_data/equipos/4657.png?size=120x&lossy=1",
    "Racing de Ferrol": "https://cdn.resfu.com/img_data/equipos/2055.png?size=120x&lossy=1",
    "Hércules CF": "https://cdn.resfu.com/img_data/equipos/1311.png?size=120x&lossy=1",
    "Real Unión": "https://cdn.resfu.com/img_data/equipos/2130.png?size=120x&lossy=1",
    "Juventud de Torremolinos": "https://cdn.resfu.com/img_data/equipos/4770.png?size=120x&lossy=1",
    "Numancia": "https://cdn.resfu.com/img_data/equipos/1832.png?size=120x&lossy=1",
    "Coruxo": "https://cdn.resfu.com/img_data/equipos/842.png?size=120x&lossy=1",
    "Amorebieta": "https://cdn.resfu.com/img_data/equipos/213.png?size=120x&lossy=1",
    "Alcoyano": "https://cdn.resfu.com/img_data/equipos/157.png?size=120x&lossy=1",
    "Atlético Paso": "https://cdn.resfu.com/img_data/equipos/9629.png?size=120x&lossy=1",
    "RC Recreativo de Huelva": "https://cdn.resfu.com/img_data/equipos/2141.png?size=120x&lossy=1",
    "Salamanca CF UDS": "https://cdn.resfu.com/img_data/equipos/2212.png?size=120x&lossy=1",
    "Sestao River Club": "https://cdn.resfu.com/img_data/equipos/2309.png?size=120x&lossy=1",
    "CF Trival Valderas Alcorcón": "https://futbolme.com/static/img/club/escudo4165.png",
    "Albacete": "https://cdn.resfu.com/img_data/equipos/140.png?size=120x&lossy=1",
    "Granada": "https://cdn.resfu.com/img_data/equipos/4235.png?size=120x&lossy=1",
    "CE Sabadell": "https://cdn.resfu.com/img_data/equipos/2198.png?size=120x&lossy=1",
    "Tenerife": "https://cdn.resfu.com/img_data/equipos/2477.png?size=120x&lossy=1",
    "Real Zaragoza": "https://cdn.resfu.com/img_data/equipos/2136.png?size=120x&lossy=1",
    "Cultural Leonesa": "https://cdn.resfu.com/img_data/equipos/877.png?size=120x&lossy=1",
    "Zamora CF": "https://cdn.resfu.com/img_data/equipos/2785.png?size=120x&lossy=1",
    "Pontevedra CF": "https://cdn.resfu.com/img_data/equipos/1997.png?size=120x&lossy=1",
    "Barakaldo CF": "https://cdn.resfu.com/img_data/equipos/425.png?size=120x&lossy=1",
    "CD Lugo": "https://cdn.resfu.com/img_data/equipos/1598.png?size=120x&lossy=1",
    "AD Mérida": "https://cdn.resfu.com/img_data/equipos/11989.png?size=120x&lossy=1",
    "Real Avilés Industrial": "https://cdn.resfu.com/img_data/equipos/2096.png?size=120x&lossy=1",
    "CP Cacereño": "https://cdn.resfu.com/img_data/equipos/602.png?size=120x&lossy=1",
    "CE Europa": "https://cdn.resfu.com/img_data/equipos/8760.png?size=120x&lossy=1",
    "FC Cartagena": "https://cdn.resfu.com/img_data/equipos/643.png?size=120x&lossy=1",
    "Antequera CF": "https://cdn.resfu.com/img_data/equipos/227.png?size=120x&lossy=1",
    "Algeciras CF": "https://cdn.resfu.com/img_data/equipos/166.png?size=120x&lossy=1",
    "Real Murcia": "https://cdn.resfu.com/img_data/equipos/2113.png?size=120x&lossy=1",
    "UD Logroñés": "https://cdn.resfu.com/img_data/equipos/1578.png?size=120x&lossy=1",
    "UD Ourense": "https://cdn.resfu.com/img_data/equipos/27634.png?size=120x&lossy=1",
    "CD Extremadura": "https://cdn.resfu.com/img_data/equipos/152505.png?size=120x&lossy=1",
    "Rayo Majadahonda": "https://cdn.resfu.com/img_data/equipos/2078.png?size=120x&lossy=1",
    "UE Sant Andreu": "https://cdn.resfu.com/img_data/equipos/2247.png?size=120x&lossy=1",
    "Real Jaén": "https://cdn.resfu.com/img_data/equipos/2104.png?size=120x&lossy=1",
    "Águilas FC": "https://cdn.resfu.com/img_data/equipos/90.png?size=120x&lossy=1",
    "CD Teruel": "https://cdn.resfu.com/img_data/equipos/2485.png?size=120x&lossy=1",
    "Gimnástica Segoviana": "https://cdn.resfu.com/img_data/equipos/5715.png?size=120x&lossy=1",
    "Real Ávila": "https://cdn.resfu.com/img_data/equipos/2094.png?size=120x&lossy=1",
    "Utebo": "https://cdn.resfu.com/img_data/equipos/2637.png?size=120x&lossy=1",
    "Tudelano": "https://cdn.resfu.com/img_data/equipos/2545.png?size=120x&lossy=1",
    "Atlético Baleares": "https://cdn.resfu.com/img_data/equipos/5465.png?size=120x&lossy=1",
    "Poblense": "https://cdn.resfu.com/img_data/equipos/1981.png?size=120x&lossy=1",
    "Reus FC Reddis": "https://cdn.resfu.com/img_data/equipos/6215.png?size=120x&lossy=1",
    "Deportiva Minera": "https://cdn.resfu.com/img_data/equipos/5184.png?size=120x&lossy=1",
    "Xerez CD": "https://cdn.resfu.com/img_data/equipos/2767.png?size=120x&lossy=1",
    "RSD Alcalá": "https://cdn.resfu.com/img_data/equipos/150.png?size=120x&lossy=1",
    "UB Conquense": "https://cdn.resfu.com/img_data/equipos/2554.png?size=120x&lossy=1",
    "UD Castellonense": "https://cdn.resfu.com/img_data/equipos/10195.png?size=120x&lossy=1",
    "UD Llanera": "https://cdn.resfu.com/img_data/equipos/4689.png?size=120x&lossy=1",
    "CD Badajoz": "https://cdn.resfu.com/img_data/equipos/12219.png?size=120x&lossy=1",
    "CD Don Benito": "https://cdn.resfu.com/img_data/equipos/10095.png?size=120x&lossy=1",
    "CD Covadonga": "https://futbolme.com/static/img/club/escudo4301.png",
    "CD Cuarte": "https://futbolme.com/static/img/club/escudo4639.png",
    "CD Guijuelo": "https://futbolme.com/static/img/club/escudo4391.png",
    "CD Laredo": "https://futbolme.com/static/img/club/escudo4381.png",
    "CD Manacor": "https://futbolme.com/static/img/club/escudo4739.png",
    "CD Pamplona": "https://futbolme.com/static/img/club/escudo4155.png",
    "CD Tarancón": "https://futbolme.com/static/img/club/escudo6419.png",
    "CD Varea": "https://futbolme.com/static/img/club/escudo4835.png",
    "CDA Navalcarnero": "https://cdn.resfu.com/img_data/equipos/268.png?size=120x&lossy=1"
  };
  // Estadios tomados de Mister.
  const CLUB_STADIUMS = {
    "Burgos": "El Plantío",
    "Castellón": "Castalia",
    "AD Ceuta": "Alfonso Murube",
    "Córdoba": "El Arcángel",
    "Girona": "Montilivi",
    "Las Palmas": "Estadio de Gran Canaria",
    "Sporting de Gijón": "El Molinón",
    "SD Huesca": "Estadio El Alcoraz",
    "CD Mirandés": "Estadio Municipal de Anduva",
    "SD Ponferradina": "Municipal El Toralín",
    "Unionistas de Salamanca": "Estadio Municipal Reina Sofía",
    "Arenas Club": "Municipal de Fadura",
    "Racing de Ferrol": "Estadio de A Malata",
    "Hércules CF": "José Rico Pérez",
    "Real Unión": "Stadium Gal",
    "Juventud de Torremolinos": "Municipal El Pozuelo",
    "Numancia": "Nuevo Estadio Los Pajaritos",
    "Coruxo": "Campo de O Vao",
    "Amorebieta": "Campo Municipal de Urritxe",
    "Alcoyano": "Estadio El Collao",
    "Atlético Paso": "Estadio Municipal El Paso",
    "RC Recreativo de Huelva": "Estadio Nuevo Colombino",
    "Salamanca CF UDS": "Estadio Helmántico",
    "Sestao River Club": "Estadio Las Llanas",
    "CF Trival Valderas Alcorcón": "La Estación",
    "Albacete": "Carlos Belmonte",
    "Granada": "Nuevo Los Cármenes",
    "CE Sabadell": "Nova Creu Alta",
    "Tenerife": "Heliodoro Rodríguez López",
    "Real Zaragoza": "Ibercaja Estadio",
    "Cultural Leonesa": "Estadio Reino de León",
    "Zamora CF": "Estadio Ruta de la Plata",
    "Pontevedra CF": "Estadio Municipal de Pasarón",
    "Barakaldo CF": "Nuevo Lasesarre",
    "CD Lugo": "Estadio Anxo Carro",
    "AD Mérida": "Estadio Romano José Fouto",
    "Real Avilés Industrial": "Román Suárez Puerta",
    "CP Cacereño": "Estadio Príncipe Felipe",
    "CE Europa": "Can Dragó",
    "FC Cartagena": "Estadio Cartagonova",
    "Antequera CF": "Estadio El Maulí",
    "Algeciras CF": "Nuevo Mirador",
    "Real Murcia": "Estadio Heredia 21 La Condomina",
    "UD Logroñés": "Estadio Las Gaunas",
    "UD Ourense": "Estadio Municipal de O Couto",
    "CD Extremadura": "Francisco de la Hera",
    "Rayo Majadahonda": "Cerro del Espino",
    "UE Sant Andreu": "Can Dragó",
    "Real Jaén": "Estadio Municipal La Victoria",
    "Águilas FC": "Estadio El Rubial",
    "CD Teruel": "Estadio de Pinilla",
    "Gimnástica Segoviana": "Estadio Municipal de La Albuera",
    "Real Ávila": "Estadio Adolfo Suárez",
    "Utebo": "Estadio Santa Ana",
    "Tudelano": "Estadio Ciudad de Tudela",
    "Atlético Baleares": "Estadi Balear",
    "Poblense": "Nou Camp de Sa Pobla",
    "Reus FC Reddis": "Estadi Municipal de Reus",
    "Deportiva Minera": "Estadio Ángel Celdrán",
    "Xerez CD": "Estadio Municipal de Chapín",
    "RSD Alcalá": "Estadio Municipal El Val",
    "UB Conquense": "Estadio Municipal La Fuensanta",
    "UD Castellonense": "Camp de Futbol L'Almena",
    "UD Llanera": "Estadio Pepe Quimarán",
    "CD Badajoz": "Estadio Cívitas Nuevo Vivero",
    "CD Don Benito": "Estadio Vicente Sanz",
    "CD Covadonga": "Rabearte",
    "CD Cuarte": "Municipal de Cuarte",
    "CD Guijuelo": "Municipal de Guijuelo",
    "CD Laredo": "San Lorenzo",
    "CD Manacor": "Na Capellera",
    "CD Pamplona": "Lizarraga",
    "CD Tarancón": "Municipal de Tarancón",
    "CD Varea": "Municipal de Varea",
    "CDA Navalcarnero": "Estadio Mariano González",
    "FC Barcelona": "Spotify Camp Nou",
    "Real Madrid": "Bernabéu",
    "Atlético de Madrid": "Riyadh Air Metropolitano",
    "Athletic Club": "San Mamés",
    "Villarreal": "Estadio de la Cerámica",
    "Real Betis": "La Cartuja",
    "Real Sociedad": "Reale Arena",
    "Sevilla": "Ramón Sánchez-Pizjuán",
    "Valencia": "Mestalla",
    "Osasuna": "El Sadar",
    "Celta de Vigo": "Abanca Balaídos",
    "Rayo Vallecano": "Vallecas",
    "Elche": "Manuel Martínez Valero",
    "RC Deportivo": "Abanca-Riazor",
    "Racing de Santander": "El Sardinero",
    "Getafe": "Coliseum",
    "Levante": "Ciutat de València",
    "Deportivo Alavés": "Mendizorroza",
    "Espanyol": "RCDE Stadium",
    "Málaga": "La Rosaleda",
    "AC Milan": "Giuseppe Meazza",
    "AD Ceuta FC": "Alfonso Murube",
    "AS Roma": "Stadio Olimpico di Roma",
    "Ajax": "Johan Cruyff Arena",
    "Almería": "Power Horse Stadium",
    "Arosa SC": "Estadio Municipal A Lomba",
    "Aston Villa": "Villa Park",
    "Bayer Leverkusen": "BayArena",
    "Bayern München": "Allianz Arena",
    "Benfica": "Estádio da Luz",
    "Brighton & Hove Albion": "The American Express Community Stadium",
    "Burgos CF": "El Plantío",
    "Burnley": "Turf Moor",
    "CD Coria": "Estadio La Isla",
    "CD Estepona": "Estadio Muñoz Pérez",
    "Cagliari": "Unipol Domus",
    "Chelsea": "Stamford Bridge",
    "Como": "Stadio Giuseppe Sinigaglia",
    "Cádiz": "Nuevo Mirandilla",
    "Córdoba CF": "Stadionul Municipal Michael Klein",
    "Defensa y Justicia": "Estadio Norberto Tomaghello",
    "Eibar": "Ipurúa",
    "Eldense": "Nuevo Pepico Amat",
    "Everton": "Hill Dickinson Stadium",
    "Excelsior": "Van Donge & De Roo Stadion",
    "Eyüpspor": "Eyüp Stadyumu",
    "FC Andorra": "Estadi Nacional",
    "Feyenoord": "Stadion Feijenoord",
    "Fiorentina": "Stadio Artemio Franchi",
    "Hajduk Split": "Stadion Poljud",
    "Huesca": "Estadio El Alcoraz",
    "Ipswich Town": "Portman Road",
    "Juventus": "Allianz Stadium",
    "KRC Genk": "Cegeka Arena",
    "Lazio": "Stadio Olimpico",
    "Leganés": "Butarque",
    "Lille": "Decathlon Arena – Stade Pierre-Mauroy",
    "Liverpool": "Anfield",
    "Mallorca": "Son Moix",
    "Manchester United": "Old Trafford",
    "Napoli": "Stadio Diego Armando Maradona",
    "Olympiacos": "Stadio Georgios Karaiskakis",
    "Olympique Lyonnais": "Groupama Stadium",
    "Paris Saint-Germain": "Parc des Princes",
    "Penafiel": "Estádio Municipal 25 de Abril",
    "Racing Ferrol": "Estadio de A Malata",
    "Real Oviedo": "Carlos Tartiere",
    "Real Valladolid": "José Zorrilla",
    "Rosario Central": "Gigante de Arroyito",
    "SD Amorebieta": "Campo Municipal de Urritxe",
    "Saint-Étienne": "Stade Geoffroy-Guichard",
    "Stade Rennais": "Roazhon Park",
    "Venezia": "Stadio Pier Luigi Penzo",
    "VfL Bochum": "Vonovia Ruhrstadion",
    "Volos NFC": "Estadio Anghel Iordănescu",
    "West Ham United": "London Stadium",
    "Zenit": "Gazprom Arena"
  };
  const SPANISH_LOWER_CLUB_NAMES = [
    ...SPANISH_CUP_DIVISIONS.segunda,
    ...SPANISH_CUP_DIVISIONS.primeraFederacion,
    ...SPANISH_CUP_DIVISIONS.segundaFederacion,
    ...SPANISH_CUP_DIVISIONS.terceraFederacion,
    ...SPANISH_CUP_DIVISIONS.copaFederacion
  ];

  function seasonStateKey(gameData) {
    return gameData.club || "local";
  }

  const CALENDAR_MONTH_NAMES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  const CALENDAR_MONTH_SHORT = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

  function seasonDateForWeekValue(week, season) {
    const seasonYear = String(season && season.season || "").match(/(\d{4})/);
    const start = Date.UTC(seasonYear ? Number(seasonYear[1]) : 2026, 7, 15);
    return new Date(start + Math.max(0, Number(week) || 0) * 7 * 86400000);
  }

  function formatShortSpanishDate(date) {
    return `${date.getUTCDate()} ${CALENDAR_MONTH_SHORT[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  }

  function parseShortSpanishDate(label) {
    const match = String(label || "").trim().match(/^(\d{1,2})\s+([A-Za-zÁÉÍÓÚáéíóú.]+)\s+(\d{4})$/);
    if (!match) return null;
    const month = match[2].replace(".", "").toLowerCase();
    const monthIndex = CALENDAR_MONTH_SHORT.findIndex((name) => name.toLowerCase() === month);
    if (monthIndex < 0) return null;
    return new Date(Date.UTC(Number(match[3]), monthIndex, Number(match[1])));
  }

  function calendarDateKey(date) {
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
  }

  function seasonDateForWeek(week, season) {
    return formatShortSpanishDate(seasonDateForWeekValue(week, season));
  }

  function spanishLowerTeamEntries(gameData) {
    return SPANISH_LOWER_CLUB_NAMES.map((name, index) => ({
      name,
      shortName: name,
      crestHtml: buildClubCrestMarkup(name, gameData, hashText(`lower|${name}`), index),
      media: 48 + (hashText(`lower|${name}`) % 15),
      dbKey: "",
      index: index + 20,
      lowerDivision: true
    }));
  }

  function cupTeamEntriesFor(gameData, meta) {
    return leagueTeamsFor(gameData, meta).concat(spanishLowerTeamEntries(gameData));
  }

  function leagueCupRoundName(teamCount, preliminary) {
    if (preliminary) return "Ronda previa";
    return {
      2: "Final",
      4: "Semifinales",
      8: "Cuartos de final",
      16: "Octavos de final",
      32: "Dieciseisavos de final",
      64: "Treintaidosavos de final"
    }[teamCount] || `Ronda de ${teamCount}`;
  }

  function leagueCupShortRound(name) {
    return {
      "Ronda previa": "Previa",
      "Primera eliminatoria": "1ª elim.",
      "Segunda eliminatoria": "2ª elim.",
      "Dieciseisavos de final": "16avos",
      "Octavos de final": "Octavos",
      "Cuartos de final": "Cuartos",
      "Semifinales": "Semis",
      "Final": "Final"
    }[name] || name;
  }

  function leagueShuffle(list, random) {
    const copy = list.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const target = Math.floor(random() * (index + 1));
      [copy[index], copy[target]] = [copy[target], copy[index]];
    }
    return copy;
  }

  function leaguePairUp(list) {
    const pairs = [];
    for (let index = 0; index + 1 < list.length; index += 2) {
      pairs.push({ home: list[index], away: list[index + 1] });
    }
    return pairs;
  }

  function buildLeagueCup(name, teamEntries, weeks, gameData) {
    const seeds = teamEntries.slice().sort((first, second) => (
      (Number(second.media) || 0) - (Number(first.media) || 0)
      || first.name.localeCompare(second.name, "es")
    ));
    const count = seeds.length;
    let bracketSize = 1;
    while (bracketSize < count) bracketSize *= 2;
    const byesCount = bracketSize - count;
    const byeTeams = seeds.slice(0, byesCount);
    const playTeams = seeds.slice(byesCount);
    const roundCounts = [];
    if (byesCount > 0) roundCounts.push(playTeams.length);
    for (let teams = byesCount > 0 ? bracketSize / 2 : bracketSize; teams >= 2; teams /= 2) {
      roundCounts.push(teams);
    }
    const roundWeeks = weeks.slice(-roundCounts.length);
    const random = makeLeagueRandom(hashText(`${name}|${gameData.club}|${gameData.league}|cup`));
    const rounds = roundCounts.map((teams, index) => ({
      name: leagueCupRoundName(teams, byesCount > 0 && index === 0),
      week: roundWeeks[index],
      ties: null,
      done: false
    }));
    const firstTeams = (byesCount > 0 ? playTeams : seeds).map((team) => team.name);
    rounds[0].ties = leaguePairUp(leagueShuffle(firstTeams, random)).map((tie) => ({
      ...tie,
      hg: undefined,
      ag: undefined,
      done: false
    }));
    return {
      id: name,
      name,
      seeds: seeds.map((team) => team.name),
      bye: byeTeams.map((team) => team.name),
      rounds,
      champ: null
    };
  }

  function createCupTie(home, away, twoLegged) {
    const tie = { home, away, hg: undefined, ag: undefined, done: false };
    if (twoLegged) {
      tie.legs = [
        { home, away, hg: undefined, ag: undefined, done: false },
        { home: away, away: home, hg: undefined, ag: undefined, done: false }
      ];
    }
    return tie;
  }

  function buildFirstSeasonSupercopa(teamEntries) {
    const available = new Set(teamEntries.map((team) => team.name));
    if (!FIRST_SEASON_SUPERCOPA_SEEDS.every((name) => available.has(name))) return null;
    const weeks = LEAGUE_CUP_WEEKS["Supercopa de España"];
    const semifinalTies = FIRST_SEASON_SUPERCOPA_TIES.map((pair) => {
      const tie = createCupTie(pair.home, pair.away, false);
      tie.date = pair.date;
      return tie;
    });
    return {
      id: "Supercopa de España",
      name: "Supercopa de España",
      seeds: FIRST_SEASON_SUPERCOPA_SEEDS.slice(),
      bye: [],
      rounds: [
        {
          name: "Semifinales",
          week: weeks[0],
          ties: semifinalTies,
          done: false,
          dateLabel: "2-3 Feb 2027"
        },
        {
          name: "Final",
          week: weeks[1],
          ties: null,
          done: false,
          date: "7 Feb 2027",
          dateLabel: "7 Feb 2027"
        }
      ],
      champ: null
    };
  }

  function supercopaHasStarted(cup) {
    if (!cup || cup.champ) return true;
    return (cup.rounds || []).some((round) => (
      round.done
      || (Array.isArray(round.ties) && round.ties.some((tie) => (
        tie.done
        || tie.hg !== undefined
        || (Array.isArray(tie.legs) && tie.legs.some((leg) => leg.done || leg.hg !== undefined))
      )))
    ));
  }

  function previousLeagueStandings(teamEntries, gameData) {
    const meta = leagueMetaFor(gameData);
    const schedule = buildLeagueSchedule(teamEntries.map((team) => team.name));
    return simulateLeagueTable(
      { ...gameData, leagueShowUser: false },
      meta,
      teamEntries,
      schedule,
      meta.totalTeams * 2 - 2
    );
  }

  function previousCupFinalists(teamEntries, gameData) {
    const cup = buildLeagueCup("Copa del Rey", teamEntries, [7, 10, 13, 16, 19], gameData);
    const teamByName = new Map(teamEntries.map((team) => [team.name, team]));
    const temporarySeason = {
      club: gameData.club,
      league: gameData.league,
      cups: { "Copa del Rey": cup }
    };
    cup.rounds.forEach((round, roundIndex) => {
      if (!ensureCupRoundTies(cup, roundIndex, temporarySeason)) return;
      simulateCupRound(temporarySeason, "Copa del Rey", roundIndex, teamByName);
    });
    const finalRound = cup.rounds[cup.rounds.length - 1];
    const finalTie = finalRound && Array.isArray(finalRound.ties) ? finalRound.ties[0] : null;
    if (!finalTie) return [];
    const winner = cup.champ || finalTie.w;
    const runnerUp = winner === finalTie.home ? finalTie.away : finalTie.home;
    return [winner, runnerUp].filter(Boolean);
  }

  function supercopaSeedEntries(teamEntries, gameData) {
    const previousTable = previousLeagueStandings(teamEntries, gameData);
    const previousCup = previousCupFinalists(teamEntries, gameData);
    const teamByName = new Map(teamEntries.map((team) => [team.name, team]));
    const names = [];
    const add = (name) => {
      if (name && !names.includes(name) && teamByName.has(name)) names.push(name);
    };
    const tableNames = previousTable.map((row) => row.name);
    add(tableNames[0]);
    add(tableNames[1]);
    previousCup.forEach(add);
    tableNames.forEach(add);
    return names.slice(0, 4).map((name) => teamByName.get(name)).filter(Boolean);
  }

  function buildCopaDelRey(teamEntries, lowerTeams, supercopaSeeds, gameData) {
    const allTeams = teamEntries.concat(lowerTeams);
    const supercopaNames = new Set(supercopaSeeds.map((team) => team.name));
    const laLigaNonSuper = teamEntries
      .filter((team) => !supercopaNames.has(team.name))
      .map((team) => team.name);
    // 106 equipos: la previa la juegan 9 de Tercera y 11 de Segunda Federación;
    // 21 de Primera Federación, 4 de Copa Federación y 21 de Segunda Federación
    // entran en la primera; los 20 de Segunda esperan a la segunda.
    const previousRoundTeams = [
      ...SPANISH_CUP_DIVISIONS.terceraFederacion,
      ...SPANISH_CUP_DIVISIONS.segundaFederacion.slice(0, 11)
    ];
    const firstRoundTeams = [
      ...SPANISH_CUP_DIVISIONS.primeraFederacion,
      ...SPANISH_CUP_DIVISIONS.copaFederacion,
      ...SPANISH_CUP_DIVISIONS.segundaFederacion.slice(11)
    ];
    const secondRoundTeams = SPANISH_CUP_DIVISIONS.segunda.slice();
    const rounds = [
      { name: "Ronda previa", week: 7, entrants: previousRoundTeams, ties: null, done: false },
      { name: "Primera eliminatoria", week: 10, entrants: laLigaNonSuper.concat(firstRoundTeams), ties: null, done: false },
      { name: "Segunda eliminatoria", week: 17, entrants: secondRoundTeams, ties: null, done: false },
      { name: "Dieciseisavos de final", week: 19, entrants: supercopaSeeds.map((team) => team.name), ties: null, done: false },
      { name: "Octavos de final", week: 22, ties: null, done: false },
      { name: "Cuartos de final", week: 25, ties: null, done: false },
      { name: "Semifinales", week: 28, secondLegWeek: 31, twoLegged: true, ties: null, done: false },
      { name: "Final", week: 35, ties: null, done: false }
    ];
    return {
      id: "Copa del Rey",
      name: "Copa del Rey",
      seeds: allTeams.map((team) => team.name),
      rounds,
      champ: null
    };
  }

  function resolveSupercopaSeedEntries(teamEntries, gameData, seedNames) {
    if (!Array.isArray(seedNames)) return supercopaSeedEntries(teamEntries, gameData);
    const teamByName = new Map(teamEntries.map((team) => [team.name, team]));
    const entries = [];
    seedNames.forEach((name) => {
      const team = teamByName.get(name);
      if (team && !entries.includes(team)) entries.push(team);
    });
    teamEntries
      .slice()
      .sort((first, second) => (
        (Number(second.media) || 0) - (Number(first.media) || 0)
        || first.name.localeCompare(second.name, "es")
      ))
      .forEach((team) => {
        if (entries.length < 4 && !entries.includes(team)) entries.push(team);
      });
    return entries.slice(0, 4);
  }

  function createSpanishCups(teamEntries, gameData, supercopaSeedNames, options = {}) {
    const lowerTeams = spanishLowerTeamEntries(gameData);
    const firstSeasonCup = options.firstSeasonSupercopa ? buildFirstSeasonSupercopa(teamEntries) : null;
    const supercopaSeeds = resolveSupercopaSeedEntries(
      teamEntries,
      gameData,
      firstSeasonCup ? firstSeasonCup.seeds : supercopaSeedNames
    );
    return {
      "Copa del Rey": buildCopaDelRey(teamEntries, lowerTeams, supercopaSeeds, gameData),
      "Supercopa de España": firstSeasonCup
        || buildLeagueCup("Supercopa de España", supercopaSeeds, LEAGUE_CUP_WEEKS["Supercopa de España"], gameData)
    };
  }

  function dateCupTie(tie, round) {
    if (!round.date) return;
    if (!Array.isArray(tie.legs)) {
      tie.date = round.date;
      return;
    }
    tie.legs[0].date = round.date;
    tie.legs[1].date = round.secondLegDate;
  }

  // Idempotente: también actualiza partidas guardadas sin rehacer sorteos ni resultados.
  function applyCopaCalendar(season) {
    const cup = season.cups && season.cups["Copa del Rey"];
    if (!cup || season.season !== "2026/27") return;
    cup.rounds.forEach((round) => {
      const official = COPA_CALENDAR_2026_27[round.name];
      // Una ronda empezada o que caería en el pasado conserva su calendario.
      const started = round.done || (round.ties || []).some((tie) => tie.done || (tie.legs && tie.legs[0].done));
      if (!official || started || official.week < season.week) return;
      Object.assign(round, official);
      (round.ties || []).forEach((tie) => dateCupTie(tie, round));
    });
  }

  function ensureCupRoundTies(cup, roundIndex, season) {
    const round = cup.rounds[roundIndex];
    if (!round) return false;
    if (Array.isArray(round.ties)) return true;
    let teams;
    if (roundIndex === 0) {
      teams = Array.isArray(round.entrants) ? round.entrants.slice() : [];
    } else {
      const previous = cup.rounds[roundIndex - 1];
      if (!previous || !previous.done || !Array.isArray(previous.ties)) return false;
      teams = previous.ties.map((tie) => tie.w).filter(Boolean);
      if (Array.isArray(round.entrants)) teams = teams.concat(round.entrants);
      if (roundIndex === 1 && Array.isArray(cup.bye)) teams = teams.concat(cup.bye);
    }
    if (teams.length < 2 || teams.length % 2 !== 0) return false;
    const random = makeLeagueRandom(hashText(`${cup.id}|${season.club}|${season.league}|r${roundIndex}|${teams.length}`));
    round.ties = leaguePairUp(leagueShuffle(teams, random)).map((pair) => {
      const tie = createCupTie(pair.home, pair.away, Boolean(round.twoLegged));
      dateCupTie(tie, round);
      return tie;
    });
    return true;
  }

  function leagueCupPenalties(homeTeam, awayTeam, seed) {
    const random = makeLeagueRandom(seed ^ 0x5bd1e995);
    let home = 3 + Math.floor(random() * 3);
    let away = 3 + Math.floor(random() * 3);
    if (home === away) {
      const homeEdge = 0.5 + ((Number(homeTeam.media) || 70) - (Number(awayTeam.media) || 70)) * 0.005;
      if (random() < homeEdge) home += 1;
      else away += 1;
    }
    return [home, away];
  }

  function finishCupTie(tie, homeScore, awayScore, teamByName, seed, neutral = false) {
    tie.hg = Math.max(0, Number(homeScore) || 0);
    tie.ag = Math.max(0, Number(awayScore) || 0);
    const homeTeam = teamByName.get(tie.home) || { media: 70 };
    const awayTeam = teamByName.get(tie.away) || { media: 70 };
    if (tie.hg === tie.ag) {
      tie.pen = leagueCupPenalties(homeTeam, awayTeam, seed);
      tie.w = tie.pen[0] > tie.pen[1] ? tie.home : tie.away;
    } else {
      delete tie.pen;
      tie.w = tie.hg > tie.ag ? tie.home : tie.away;
    }
    tie.done = true;
    return tie;
  }

  function cupLegScore(homeTeam, awayTeam, seed, neutral = false) {
    const random = makeLeagueRandom(seed);
    const homeExpected = Math.max(0.2, Math.min(3.2, 1.2 + ((Number(homeTeam.media) || 70) - (Number(awayTeam.media) || 70)) * 0.042 + (neutral ? 0 : 0.12)));
    const awayExpected = Math.max(0.2, Math.min(3, 1.08 + ((Number(awayTeam.media) || 70) - (Number(homeTeam.media) || 70)) * 0.042));
    return {
      homeGoals: sampleLeagueGoals(homeExpected, random),
      awayGoals: sampleLeagueGoals(awayExpected, random)
    };
  }

  function simulateCupTie(tie, teamByName, seed, neutral = false) {
    if (tie.done || tie.hg !== undefined) return tie;
    const homeTeam = teamByName.get(tie.home) || { media: 70 };
    const awayTeam = teamByName.get(tie.away) || { media: 70 };
    const score = cupLegScore(homeTeam, awayTeam, seed, neutral);
    return finishCupTie(tie, score.homeGoals, score.awayGoals, teamByName, seed, neutral);
  }

  function finishCupLeg(leg, homeScore, awayScore) {
    leg.hg = Math.max(0, Number(homeScore) || 0);
    leg.ag = Math.max(0, Number(awayScore) || 0);
    leg.done = true;
    return leg;
  }

  function resolveTwoLegTie(tie, teamByName, seed) {
    if (!tie.legs || tie.legs.length < 2 || tie.legs.some((leg) => !leg.done)) return tie;
    const firstLeg = tie.legs[0];
    const secondLeg = tie.legs[1];
    tie.hg = firstLeg.hg + secondLeg.ag;
    tie.ag = firstLeg.ag + secondLeg.hg;
    const homeTeam = teamByName.get(tie.home) || { media: 70 };
    const awayTeam = teamByName.get(tie.away) || { media: 70 };
    if (tie.hg === tie.ag) {
      tie.pen = leagueCupPenalties(homeTeam, awayTeam, seed);
      tie.w = tie.pen[0] > tie.pen[1] ? tie.home : tie.away;
    } else {
      delete tie.pen;
      tie.w = tie.hg > tie.ag ? tie.home : tie.away;
    }
    tie.done = true;
    return tie;
  }

  function simulateCupLeg(leg, teamByName, seed, neutral = false) {
    if (!leg || leg.done || leg.hg !== undefined) return leg;
    const homeTeam = teamByName.get(leg.home) || { media: 70 };
    const awayTeam = teamByName.get(leg.away) || { media: 70 };
    const score = cupLegScore(homeTeam, awayTeam, seed, neutral);
    return finishCupLeg(leg, score.homeGoals, score.awayGoals);
  }

  function simulateCupRound(season, cupId, roundIndex, teamByName, options = {}) {
    const cup = season.cups && season.cups[cupId];
    if (!cup) return;
    const round = cup.rounds[roundIndex];
    if (!round) return;
    if (!ensureCupRoundTies(cup, roundIndex, season)) return;
    if (!Array.isArray(round.ties)) return;
    const isFinal = roundIndex === cup.rounds.length - 1;
    const twoLegged = Boolean(round.twoLegged);
    const legIndex = Number.isInteger(options.legIndex)
      ? options.legIndex
      : twoLegged && season.week >= round.secondLegWeek
        ? 1
        : 0;
    round.ties.forEach((tie) => {
      if (twoLegged) {
        if (tie.done || !Array.isArray(tie.legs)) return;
        const leg = tie.legs[legIndex];
        if (!leg || leg.done || leg.hg !== undefined) return;
        const userTie = tie.home === season.club || tie.away === season.club;
        const seed = hashText(`${cup.id}|${season.club}|${season.league}|${roundIndex}|${tie.home}|${tie.away}`);
        const legSeed = hashText(`${seed}|leg${legIndex + 1}`);
        if (options.userTie === tie && (Number.isFinite(options.homeScore) || Number.isFinite(options.awayScore))) {
          finishCupLeg(leg, options.homeScore, options.awayScore);
          if (legIndex === 1) resolveTwoLegTie(tie, teamByName, seed);
          return;
        }
        if (options.skipUser && userTie) return;
        simulateCupLeg(leg, teamByName, legSeed, false);
        if (legIndex === 1) resolveTwoLegTie(tie, teamByName, seed);
        return;
      }
      if (tie.done || tie.hg !== undefined) return;
      const userTie = tie.home === season.club || tie.away === season.club;
      const seed = hashText(`${cup.id}|${season.club}|${season.league}|${roundIndex}|${tie.home}|${tie.away}`);
      if (options.userTie === tie && (Number.isFinite(options.homeScore) || Number.isFinite(options.awayScore))) {
        finishCupTie(tie, options.homeScore, options.awayScore, teamByName, seed, isFinal);
        return;
      }
      if (options.skipUser && userTie) return;
      simulateCupTie(tie, teamByName, seed, isFinal);
    });
    if (twoLegged) {
      if (legIndex === 1) {
        round.ties.forEach((tie) => {
          if (tie.done) return;
          resolveTwoLegTie(tie, teamByName, hashText(`${cup.id}|${season.club}|${season.league}|${roundIndex}|${tie.home}|${tie.away}`));
        });
        round.done = round.ties.every((tie) => tie.done);
      } else {
        round.done = false;
      }
      return;
    }
    round.done = round.ties.every((tie) => tie.done || tie.hg !== undefined);
    if (round.done && isFinal && round.ties.length) {
      cup.champ = round.ties[0].w || null;
    }
  }

  function updateSeasonTableRow(table, teamName, goalsFor, goalsAgainst) {
    if (!table[teamName]) {
      table[teamName] = { pj: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, form: [] };
    }
    const row = table[teamName];
    row.pj += 1;
    row.gf += goalsFor;
    row.ga += goalsAgainst;
    row.gd = row.gf - row.ga;
    if (goalsFor > goalsAgainst) {
      row.w += 1;
      row.pts += 3;
      row.form.push("W");
    } else if (goalsFor < goalsAgainst) {
      row.l += 1;
      row.form.push("L");
    } else {
      row.d += 1;
      row.pts += 1;
      row.form.push("D");
    }
    row.form = row.form.slice(-5);
  }

  function simulateSeasonLeagueFixture(meta, homeTeam, awayTeam, seed) {
    const random = makeLeagueRandom(seed);
    const homeExpected = Math.max(0.25, Math.min(3.2, 1.32 + ((Number(homeTeam.media) || 70) - (Number(awayTeam.media) || 70)) * 0.042 + 0.1));
    const awayExpected = Math.max(0.25, Math.min(3, 1.05 + ((Number(awayTeam.media) || 70) - (Number(homeTeam.media) || 70)) * 0.042));
    return {
      hg: sampleLeagueGoals(homeExpected, random),
      ag: sampleLeagueGoals(awayExpected, random)
    };
  }

  function simulateSpanishCupsBeforeWeek(season, gameData) {
    if (!season.cups) return;
    const meta = leagueMetaFor(gameData);
    const teamByName = new Map(cupTeamEntriesFor(gameData, meta).map((team) => [team.name, team]));
    Object.keys(season.cups).forEach((cupId) => {
      const cup = season.cups[cupId];
      cup.rounds.forEach((round, roundIndex) => {
        const isTwoLegged = Boolean(round.twoLegged);
        if (round.week < season.week) {
          if (!ensureCupRoundTies(cup, roundIndex, season)) return;
          simulateCupRound(season, cupId, roundIndex, teamByName, { legIndex: 0 });
        }
        if (isTwoLegged && round.secondLegWeek < season.week) {
          if (!ensureCupRoundTies(cup, roundIndex, season)) return;
          simulateCupRound(season, cupId, roundIndex, teamByName, { legIndex: 1 });
        }
      });
    });
  }

  function createLeagueSeason(gameData, supercopaSeedNames) {
    const meta = leagueMetaFor(gameData);
    const teamEntries = leagueTeamsFor(gameData, meta);
    const baseRound = Math.min(meta.totalTeams * 2 - 2, meta.baseRound);
    const schedule = buildLeagueSchedule(teamEntries.map((team) => team.name));
    const tableRows = simulateLeagueTable(gameData, meta, teamEntries, schedule, baseRound);
    const table = {};
    tableRows.forEach((row) => {
      table[row.name] = {
        pj: row.pj,
        w: row.w,
        d: row.d,
        l: row.l,
        gf: row.gf,
        ga: row.ga,
        gd: row.gd,
        pts: row.pts,
        form: (row.form || []).slice(-5)
      };
    });
    const season = {
      version: 1,
      cupVersion: 2,
      supercopaVersion: 2,
      startWeek: 0,
      club: gameData.club,
      league: meta.id,
      season: "2026/27",
      week: baseRound,
      fixtures: schedule,
      table,
      userStarted: false,
      finished: false
    };
    if (meta.id === "LaLiga EA Sports") {
      season.cups = createSpanishCups(teamEntries, gameData, supercopaSeedNames, {
        firstSeasonSupercopa: !Array.isArray(supercopaSeedNames)
      });
      simulateSpanishCupsBeforeWeek(season, gameData);
    }
    return season;
  }

  function ensureLeagueSeason(gameData) {
    const key = seasonStateKey(gameData);
    let season = seasonStates[key];
    if (
      !season
      || season.version !== 1
      || season.league !== gameData.league
      || !Array.isArray(season.fixtures)
      || !season.table
      || (gameData.league === "LaLiga EA Sports" && !season.cups)
    ) {
      season = createLeagueSeason(gameData);
      seasonStates[key] = season;
    }
    if (season.startWeek !== 0 && !season.userStarted) {
      season = createLeagueSeason(gameData);
      seasonStates[key] = season;
    }
    if (gameData.league === "LaLiga EA Sports" && season.cupVersion !== 2) {
      const meta = leagueMetaFor(gameData);
      season.cups = createSpanishCups(leagueTeamsFor(gameData, meta), gameData, undefined, {
        firstSeasonSupercopa: season.season === "2026/27"
      });
      season.cupVersion = 2;
      simulateSpanishCupsBeforeWeek(season, gameData);
    }
    if (gameData.league === "LaLiga EA Sports" && season.supercopaVersion !== 2) {
      const meta = leagueMetaFor(gameData);
      const teamEntries = leagueTeamsFor(gameData, meta);
      const currentCup = season.cups["Supercopa de España"];
      if (!currentCup || !supercopaHasStarted(currentCup)) {
        const firstSeasonCup = season.season === "2026/27"
          ? buildFirstSeasonSupercopa(teamEntries)
          : null;
        if (firstSeasonCup) {
          season.cups["Supercopa de España"] = firstSeasonCup;
        } else {
          const seeds = resolveSupercopaSeedEntries(
            teamEntries,
            gameData,
            currentCup && Array.isArray(currentCup.seeds) ? currentCup.seeds : undefined
          );
          season.cups["Supercopa de España"] = buildLeagueCup(
            "Supercopa de España",
            seeds,
            LEAGUE_CUP_WEEKS["Supercopa de España"],
            gameData
          );
        }
      }
      season.supercopaVersion = 2;
    }
    applyCopaCalendar(season);
    return season;
  }

  function seasonTableRows(season, teamEntries) {
    const teamByName = new Map(teamEntries.map((team) => [team.name, team]));
    const rows = Object.entries(season.table || {}).map(([name, row]) => {
      const team = teamByName.get(name) || {
        name,
        shortName: name,
        crestHtml: buildClubCrestMarkup(name, { club: season.club, crestHtml: "" }, hashText(name), 0),
        media: 70
      };
      return { ...team, ...row, gd: (Number(row.gf) || 0) - (Number(row.ga) || 0) };
    });
    if (rows.length && rows.every((row) => (Number(row.pj) || 0) === 0)) {
      return rows.sort((first, second) => (
        (Number(second.media) || 0) - (Number(first.media) || 0)
        || first.name.localeCompare(second.name, "es")
      ));
    }
    return rows.sort(compareLeagueRows);
  }

  function buildSeasonLeagueContext(gameData, season, roundOverride) {
    const meta = leagueMetaFor(gameData);
    const teamEntries = leagueTeamsFor(gameData, meta);
    const totalRounds = meta.totalTeams * 2 - 2;
    const playedRound = Math.min(totalRounds, Math.max(0, season.week));
    const round = Math.max(1, playedRound);
    const viewRound = Math.min(
      totalRounds,
      Math.max(1, Number.isInteger(roundOverride) ? roundOverride : round)
    );
    const table = seasonTableRows(season, teamEntries);
    const leaders = buildLeagueLeaders(gameData, meta, teamEntries, playedRound);
    return {
      meta,
      teamEntries,
      teamByName: new Map(teamEntries.map((team) => [team.name, team])),
      totalRounds,
      round,
      viewRound,
      schedule: season.fixtures,
      fixtures: season.fixtures[viewRound - 1] || [],
      table,
      leaders,
      season,
      competitionId: meta.id,
      competitionKind: "league",
      statsLabel: `Jornada ${round}`
    };
  }

  function buildSeasonCupContext(gameData, season, cupId) {
    const meta = leagueMetaFor(gameData);
    const teamEntries = cupTeamEntriesFor(gameData, meta);
    const cup = season.cups[cupId];
    const completedRounds = cup.rounds.filter((round) => round.done).length;
    const leaderTeams = teamEntries.filter((team) => cup.seeds.includes(team.name));
    const leaders = buildLeagueLeaders(gameData, meta, leaderTeams, completedRounds);
    return {
      meta,
      teamEntries,
      teamByName: new Map(teamEntries.map((team) => [team.name, team])),
      totalRounds: meta.totalTeams * 2 - 2,
      round: season.week,
      season,
      cup,
      cupId,
      competitionId: cupId,
      competitionKind: "cup",
      statsLabel: `Temporada ${season.season || "2026/27"}`,
      currentCupRound: cup.rounds.findIndex((round) => !round.done),
      table: [],
      fixtures: [],
      leaders
    };
  }

  function findUserCupTie(season, week) {
    if (!season.cups) return null;
    for (const [cupId, cup] of Object.entries(season.cups)) {
      for (let roundIndex = 0; roundIndex < cup.rounds.length; roundIndex += 1) {
        const round = cup.rounds[roundIndex];
        let legIndex = -1;
        if (round.twoLegged) {
          if (week === round.week) legIndex = 0;
          else if (week === round.secondLegWeek) legIndex = 1;
          else continue;
        } else if (round.week !== week) {
          continue;
        }
        if (!ensureCupRoundTies(cup, roundIndex, season)) continue;
        const tie = (round.ties || []).find((item) => {
          if (item.done || (item.home !== season.club && item.away !== season.club)) return false;
          if (!round.twoLegged) return item.hg === undefined;
          if (!Array.isArray(item.legs) || !item.legs[legIndex]) return false;
          if (legIndex === 1 && !item.legs[0].done) return false;
          return !item.legs[legIndex].done && item.legs[legIndex].hg === undefined;
        });
        if (tie) {
          return round.twoLegged
            ? { cupId, cup, roundIndex, round, tie, legIndex, leg: tie.legs[legIndex] }
            : { cupId, cup, roundIndex, round, tie };
        }
      }
    }
    return null;
  }

  function findUserLeagueFixture(season, week) {
    const round = season.fixtures[week];
    if (!Array.isArray(round)) return null;
    return round.find((match) => match.home === season.club || match.away === season.club) || null;
  }

  function userNextSeasonFixture(season) {
    const cupTie = findUserCupTie(season, season.week);
    if (cupTie) return { kind: "cup", ...cupTie };
    const fixture = findUserLeagueFixture(season, season.week);
    if (fixture) return { kind: "league", fixture, roundIndex: season.week };
    return null;
  }

  function seasonTeamForm(season, teamName) {
    const row = season.table && season.table[teamName];
    return row && Array.isArray(row.form) ? row.form.slice(-5) : [];
  }

  function seasonCompetitionLogo(name) {
    const competition = competitionDatabase[name];
    if (competition && competition.logo) return `<img src="${competition.logo}" alt="">`;
    if (typeof leagueCompetitionLogo === "function") return leagueCompetitionLogo({ league: name });
    return "";
  }

  function syncSeasonGameData(gameData, season) {
    refreshTeamMedia();
    const meta = leagueMetaFor(gameData);
    const teamEntries = leagueTeamsFor(gameData, meta);
    const teamByName = new Map(teamEntries.map((team) => [team.name, team]));
    const cupTeamByName = new Map(cupTeamEntriesFor(gameData, meta).map((team) => [team.name, team]));
    const table = seasonTableRows(season, teamEntries);
    const userPosition = table.findIndex((row) => row.name === gameData.club) + 1;
    const userTeam = teamByName.get(gameData.club) || { media: gameData.media };
    const next = userNextSeasonFixture(season);
    gameData.seasonEngine = true;
    gameData.seasonStart = !season.userStarted;
    gameData.seasonFinished = false;
    gameData.seasonWeek = season.week;
    gameData.standing = userPosition ? `${userPosition}º` : "—";
    gameData.media = Number(userTeam.media) || gameData.media;
    gameData.date = seasonDateForWeek(season.week, season);
    gameData.weekLabel = `Semana ${season.week + 1}`;
    gameData.competitionLogoHtml = "";
    gameData.matchKind = "end";
    gameData.cupId = "";
    gameData.cupRoundIndex = null;
    gameData.cupLeg = null;

    if (!next) {
      season.finished = true;
      gameData.seasonFinished = true;
      gameData.matchKind = "end";
      gameData.matchday = "Temporada finalizada";
      gameData.matchdayShort = "FIN";
      gameData.stageLabel = "Temporada finalizada";
      gameData.matchLeague = meta.id;
      gameData.homeName = gameData.club;
      gameData.awayName = "—";
      gameData.homeCrestHtml = seasonCompetitionLogo(meta.id);
      gameData.awayCrestHtml = "";
      gameData.awayShort = "—";
      gameData.awayMedia = 70;
      gameData.awayStanding = "—";
      gameData.venue = "Local";
      gameData.homeForm = seasonTeamForm(season, gameData.club);
      gameData.awayForm = [];
      return;
    }

    let homeName;
    let awayName;
    let competitionName;
    let stageLabel;
    let shortLabel;
    if (next.kind === "cup") {
      const activeFixture = next.leg || next.tie;
      homeName = activeFixture.home;
      awayName = activeFixture.away;
      competitionName = next.cup.name;
      const legLabel = next.round.twoLegged
        ? next.legIndex === 1 ? " · Vuelta" : " · Ida"
        : "";
      stageLabel = `${next.cup.name} · ${next.round.name}${legLabel}`;
      shortLabel = "Copa";
      gameData.matchKind = "cup";
      gameData.cupId = next.cupId;
      gameData.cupRoundIndex = next.roundIndex;
      gameData.cupLeg = Number.isInteger(next.legIndex) ? next.legIndex : null;
      gameData.matchday = stageLabel;
      gameData.matchdayShort = shortLabel;
      gameData.stageLabel = stageLabel;
      gameData.matchLeague = competitionName;
      gameData.competitionLogoHtml = seasonCompetitionLogo(competitionName);
      if (activeFixture.date || next.round.date) {
        gameData.date = activeFixture.date || next.round.date;
      }
    } else {
      homeName = next.fixture.home;
      awayName = next.fixture.away;
      competitionName = meta.id;
      stageLabel = `Jornada ${season.week + 1}`;
      shortLabel = `J${season.week + 1}`;
      gameData.matchKind = "league";
      gameData.matchday = stageLabel;
      gameData.matchdayShort = shortLabel;
      gameData.stageLabel = stageLabel;
      gameData.matchLeague = competitionName;
      gameData.competitionLogoHtml = seasonCompetitionLogo(competitionName);
    }

    const detailTeams = next.kind === "cup" ? cupTeamByName : teamByName;
    const homeTeam = detailTeams.get(homeName) || { name: homeName, media: 70, crestHtml: "", standing: "—" };
    const awayTeam = detailTeams.get(awayName) || { name: awayName, media: 70, crestHtml: "", standing: "—" };
    const isHome = homeName === gameData.club;
    const homePosition = table.findIndex((row) => row.name === homeName) + 1;
    const awayPosition = table.findIndex((row) => row.name === awayName) + 1;
    gameData.homeName = homeName;
    gameData.awayName = awayName;
    gameData.homeCrestHtml = homeTeam.crestHtml || "";
    gameData.awayCrestHtml = awayTeam.crestHtml || "";
    gameData.homeMedia = Number(homeTeam.media) || 70;
    gameData.awayMedia = Number(awayTeam.media) || 70;
    gameData.opponentMedia = Number(isHome ? awayTeam.media : homeTeam.media) || 70;
    gameData.homeStanding = homePosition ? `${homePosition}º` : "—";
    gameData.awayStanding = awayPosition ? `${awayPosition}º` : "—";
    gameData.venue = isHome ? "Local" : "Visitante";
    gameData.homeForm = seasonTeamForm(season, homeName);
    gameData.awayForm = seasonTeamForm(season, awayName);
    gameData.homeShort = homeTeam.shortName || homeName;
    gameData.awayShort = awayTeam.shortName || awayName;
  }

  function recordUserLeagueMatch(season, gameData, homeScore, awayScore) {
    const meta = leagueMetaFor(gameData);
    const teamEntries = leagueTeamsFor(gameData, meta);
    const teamByName = new Map(teamEntries.map((team) => [team.name, team]));
    const cupTeamByName = new Map(cupTeamEntriesFor(gameData, meta).map((team) => [team.name, team]));
    const round = season.fixtures[season.week];
    if (!Array.isArray(round)) return;
    const userFixture = round.find((match) => match.home === gameData.homeName && match.away === gameData.awayName);
    if (!userFixture) return;
    userFixture.hg = Math.max(0, Number(homeScore) || 0);
    userFixture.ag = Math.max(0, Number(awayScore) || 0);
    round.forEach((match) => {
      const homeTeam = teamByName.get(match.home) || { media: 70 };
      const awayTeam = teamByName.get(match.away) || { media: 70 };
      if (match.hg === undefined) {
        const simulated = simulateSeasonLeagueFixture(meta, homeTeam, awayTeam, hashText(`${meta.id}|${season.week}|${match.home}|${match.away}|${season.club}`));
        match.hg = simulated.hg;
        match.ag = simulated.ag;
      }
      updateSeasonTableRow(season.table, match.home, match.hg, match.ag);
      updateSeasonTableRow(season.table, match.away, match.ag, match.hg);
    });
    advanceCupsForWeek(season, season.week, cupTeamByName, true);
    season.week += 1;
    season.userStarted = true;
    if (season.week >= season.fixtures.length) season.finished = true;
  }

  function recordUserCupMatch(season, gameData, homeScore, awayScore) {
    const cupId = gameData.cupId;
    const roundIndex = Number(gameData.cupRoundIndex);
    if (!cupId || !season.cups || !season.cups[cupId]) return;
    const teamByName = new Map(cupTeamEntriesFor(gameData, leagueMetaFor(gameData)).map((team) => [team.name, team]));
    const cup = season.cups[cupId];
    const round = cup.rounds[roundIndex];
    if (!round) return;
    if (!ensureCupRoundTies(cup, roundIndex, season)) return;
    const tie = (round.ties || []).find((item) => item.home === season.club || item.away === season.club);
    if (!tie) return;
    simulateCupRound(season, cupId, roundIndex, teamByName, {
      userTie: tie,
      homeScore,
      awayScore,
      legIndex: Number.isInteger(gameData.cupLeg) ? gameData.cupLeg : undefined
    });
    season.userStarted = true;
  }

  function advanceCupsForWeek(season, week, teamByName, skipUser = true) {
    if (!season.cups) return;
    Object.keys(season.cups).forEach((cupId) => {
      const cup = season.cups[cupId];
      cup.rounds.forEach((round, roundIndex) => {
        const isFirstLeg = round.week === week;
        const isSecondLeg = round.twoLegged && round.secondLegWeek === week;
        if (!isFirstLeg && !isSecondLeg) return;
        if (!ensureCupRoundTies(cup, roundIndex, season)) return;
        simulateCupRound(season, cupId, roundIndex, teamByName, {
          skipUser,
          legIndex: isSecondLeg ? 1 : 0
        });
      });
    });
  }

  function recordSeasonMatchResult(homeScore, awayScore) {
    if (!currentGameData || !currentGameData.seasonEngine) return;
    const season = ensureLeagueSeason(currentGameData);
    const cup = currentGameData.matchKind === "cup" && season.cups && season.cups[currentGameData.cupId];
    const neutral = cup && (currentGameData.cupId === "Supercopa de España" || Number(currentGameData.cupRoundIndex) === cup.rounds.length - 1);
    if (currentGameData.homeName === currentGameData.club && !neutral && ["cup", "league"].includes(currentGameData.matchKind)) {
      const stadium = stadiumFor(season, currentGameData.club);
      stadium.last = matchTakings(stadium, Number(currentGameData.trust) || 0);
      addToBudget(stadium.last.income);
      addLedger(season, currentGameData, "stadium", stadium.last.income, `vs ${currentGameData.awayName}`, { fans: stadium.last.fans });
    }
    if (currentGameData.matchKind === "cup") {
      recordUserCupMatch(season, currentGameData, homeScore, awayScore);
      leagueCupRound = null;
    } else if (currentGameData.matchKind === "league") {
      recordUserLeagueMatch(season, currentGameData, homeScore, awayScore);
    } else {
      return;
    }
    syncSeasonGameData(currentGameData, season);
    returnFinishedLoans(currentGameData, season.week);
    updateSaveSummaryFromSeason(season, currentGameData);
    saveAutosave();
    if (gameScreen.classList.contains("is-open")) {
      renderGameScreen(currentGameData);
      if (currentGameSection === "Liga") renderLeagueScreen(currentGameData);
    }
  }

  function updateSaveSummaryFromSeason(season, gameData) {
    const save = saves.find((item) => item.club === gameData.club && item.source === "new");
    if (!save) return;
    const table = seasonTableRows(season, leagueTeamsFor(gameData, leagueMetaFor(gameData)));
    const position = table.findIndex((row) => row.name === gameData.club) + 1;
    const row = season.table[gameData.club];
    if (position) save.position = `${position}º en Liga (${gameData.league})`;
    if (row) save.stats = `${row.pj} PJ · ${row.w}V - ${row.d}E - ${row.l}D`;
    save.date = gameData.date || seasonDateForWeek(season.week, season);
    const saveIndex = saves.indexOf(save);
    const card = saveIndex >= 0 ? document.querySelector(`.save-card[data-index="${saveIndex}"]`) : null;
    if (card) {
      const sub = card.querySelector(".save-sub");
      const stats = card.querySelector(".save-stats");
      if (sub) sub.textContent = `${save.date} · ${save.position}`;
      if (stats) stats.textContent = save.stats;
    }
  }

  function leagueFormLabel(result) {
    return result === "W" ? "victoria" : result === "L" ? "derrota" : "empate";
  }

  function renderLeagueForm(form) {
    const results = (form || []).slice(-5);
    if (!results.length) return "";
    const label = results.map(leagueFormLabel).join(", ");
    return `<span class="league-form" aria-label="Últimos resultados: ${label}">${results
      .map((result) => `<span class="league-form-dot is-${result.toLowerCase()}" title="${leagueFormLabel(result)}">${leagueFormIcons[result] || ""}</span>`)
      .join("")}</span>`;
  }

  function renderLeagueRoundRow(context, meta, tab) {
    const legend = meta.zones
      .map((zone) => `<span class="league-legend-item"><i style="background: ${zone.color}" aria-hidden="true"></i>${zone.label}</span>`)
      .join("");
    const viewRound = tab === "fixtures" && Number.isInteger(context.viewRound)
      ? context.viewRound
      : context.round;
    const nav = `<div class="league-round-nav" role="group" aria-label="Cambiar de jornada">
      <button class="league-round-arrow" type="button" data-league-round-step="-1" aria-label="Jornada anterior"${viewRound <= 1 ? " disabled" : ""}>
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.4 2.6 4 6l3.4 3.4" /></svg>
      </button>
      <button class="league-round-arrow" type="button" data-league-round-step="1" aria-label="Jornada siguiente"${viewRound >= context.totalRounds ? " disabled" : ""}>
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 2.6 8 6l-3.4 3.4" /></svg>
      </button>
    </div>`;
    const aside = tab === "standings"
      ? `<div class="league-legend">${legend}</div>`
      : tab === "fixtures"
        ? nav
        : `<span class="league-round-note">Temporada ${context.season ? context.season.season : "2026/27"}</span>`;
    return `<div class="league-round-row">
      <strong>Jornada ${viewRound} <span>de ${context.totalRounds}</span></strong>
      ${aside}
    </div>`;
  }

  function leagueCompetitionLogo(name) {
    const competition = competitionDatabase[name];
    if (competition && competition.logo) {
      return `<img src="${competition.logo}" alt="">`;
    }
    if (name === "I Liga") {
      return '<span class="league-comp-generic is-ileague"><strong>1</strong><small>LIGA</small></span>';
    }
    if (name === "Copa de Polonia") {
      return `<span class="league-comp-generic is-cup">${trophyIcon}</span>`;
    }
    return `<span class="league-comp-generic">${playerInitials(name)}</span>`;
  }

  function renderLeagueCompetitions(context) {
    const names = leagueCompetitionOptions[context.meta.countryCode] || [context.meta.id];
    const activeId = context.competitionId || context.meta.id;
    return names.map((name) => {
      const active = name === activeId;
      const label = leagueCompetitionShortLabels[name] || name;
      return `<button class="league-comp-card${active ? " is-active is-featured" : ""}" type="button" data-league-competition="${name}" aria-label="${name}${active ? ". Competición seleccionada" : ". Ver competición"}"${active ? ' aria-current="true"' : ""} title="${name}">
        <span class="league-comp-logo">${leagueCompetitionLogo(name)}</span>
        <span class="league-comp-name">${label}</span>
      </button>`;
    }).join("");
  }

  function updateLeagueCompetitions(context) {
    const container = document.getElementById("leagueCompetitions");
    if (!container) return;
    const names = leagueCompetitionOptions[context.meta.countryCode] || [context.meta.id];
    const activeId = context.competitionId || context.meta.id;
    const cards = Array.from(container.querySelectorAll("[data-league-competition]"));
    const sameCompetitions = cards.length === names.length
      && cards.every((card, index) => card.dataset.leagueCompetition === names[index]);
    if (!sameCompetitions) {
      container.innerHTML = renderLeagueCompetitions(context);
      return;
    }
    cards.forEach((card) => {
      const name = card.dataset.leagueCompetition;
      const active = name === activeId;
      card.classList.toggle("is-active", active);
      card.classList.toggle("is-featured", active);
      card.setAttribute("aria-label", `${name}${active ? ". Competición seleccionada" : ". Ver competición"}`);
      if (active) card.setAttribute("aria-current", "true");
      else card.removeAttribute("aria-current");
    });
  }

  function leagueLeadersMarkup(leaders, activeMode = "") {
    const topScorer = leaders.scorers[0];
    const topAssister = leaders.assisters[0];
    const card = (label, player, value, isAssist) => {
      if (!player) return "";
      const mode = isAssist ? "assisters" : "scorers";
      const active = activeMode === mode;
      return `<button class="league-leader-card${active ? " is-active" : ""}" type="button" data-league-leader="${mode}" aria-label="${label}: ${player.name}, ${value} ${isAssist ? "asistencias" : "goles"}. Ver clasificación completa"${activeMode ? ` aria-pressed="${active}"` : ""}>
        <span class="league-leader-label">${label}</span>
        <span class="league-leader-main">
          <span class="league-leader-avatar">
            <span class="lineup-avatar">${playerAvatarMarkup(player, player.portraitIndex)}</span>
            <span class="league-leader-crest" aria-hidden="true">${player.teamCrest}</span>
          </span>
          <span class="league-leader-copy">
            <strong>${player.name}</strong>
            <small>${player.teamShortName}</small>
          </span>
          <span class="league-leader-value${isAssist ? " is-assists" : ""}" aria-label="${value} ${isAssist ? "asistencias" : "goles"}">${value}${isAssist ? bootIcon : ballIcon}</span>
        </span>
      </button>`;
    };
    if (!topScorer && !topAssister) return "";
    return `<div class="league-leaders">
      ${card("Máximo goleador", topScorer, topScorer ? topScorer.goals : 0, false)}
      ${card("Máximo asistente", topAssister, topAssister ? topAssister.assists : 0, true)}
    </div>`;
  }

  function renderLeagueStandings(context, gameData) {
    const { meta, table } = context;
    const query = normalizeTeamText(leagueTeamFilter.trim());
    const rows = table
      .map((row, index) => ({ row, position: index + 1 }))
      .filter(({ row }) => !query
        || normalizeTeamText(row.name).includes(query)
        || normalizeTeamText(row.shortName).includes(query));
    const markup = rows.length
      ? rows.map(({ row, position }) => {
        const isCurrent = gameData.leagueShowUser !== false && row.name === gameData.club;
        const zone = leagueZoneFor(position, meta);
        return `<div class="league-standing-row${isCurrent ? " is-current" : ""}">
          <span class="league-pos">
            <i class="league-pos-bar${zone ? " is-visible" : ""}"${zone ? ` style="background: ${zone.color}" title="${zone.label}"` : ""} aria-hidden="true"></i>
            <span>${position}</span>
          </span>
          <span class="league-team" role="button" tabindex="0" data-team-page="${row.name}" aria-label="Ver ficha de ${row.shortName}">
            <span class="league-crest" aria-hidden="true">${row.crestHtml}</span>
            <span class="league-team-copy">
              <span class="league-team-name-line">
                <strong>${row.shortName}</strong>
              </span>
              ${renderLeagueForm(row.form)}
            </span>
          </span>
          <span class="league-stat">${row.pj}</span>
          <span class="league-stat">${row.w}</span>
          <span class="league-stat">${row.d}</span>
          <span class="league-stat league-stat-losses">${row.l}</span>
          <span class="league-stat league-stat-dg">${row.gd > 0 ? `+${row.gd}` : row.gd}</span>
          <span class="league-points">${row.pts}</span>
        </div>`;
      }).join("")
      : `<div class="league-empty">${query ? "No hay equipos que coincidan con la búsqueda." : "No hay clasificación disponible."}</div>`;
    return `<div class="league-table-card">
      <div class="league-table-head">
        <span>#</span>
        <span>Equipo</span>
        <span>PJ</span>
        <span>G</span>
        <span>E</span>
        <span>P</span>
        <span>DG</span>
        <span>PTS</span>
      </div>
      <div class="league-table-body">${markup}</div>
    </div>${leagueLeadersMarkup(context.leaders)}`;
  }

  function renderLeagueFixtures(context, gameData) {
    if (!context.fixtures.length) {
      return '<div class="league-empty">No hay jornadas disponibles.</div>';
    }
    const rows = context.fixtures.map((fixture) => {
      const home = context.teamByName.get(fixture.home);
      const away = context.teamByName.get(fixture.away);
      if (!home || !away) return "";
      const isCurrent = gameData.leagueShowUser !== false
        && (home.name === gameData.club || away.name === gameData.club);
      const homeScore = Number.isFinite(fixture.homeGoals)
        ? fixture.homeGoals
        : Number.isFinite(fixture.hg) ? fixture.hg : "-";
      const awayScore = Number.isFinite(fixture.awayGoals)
        ? fixture.awayGoals
        : Number.isFinite(fixture.ag) ? fixture.ag : "-";
      return `<div class="league-fixture${isCurrent ? " is-current" : ""}">
        <span class="league-fixture-team is-home">
          <span class="league-fixture-name">${home.shortName}</span>
          <span class="league-fixture-crest" aria-hidden="true">${home.crestHtml}</span>
        </span>
        <span class="league-fixture-score" aria-label="${home.shortName} ${homeScore}, ${away.shortName} ${awayScore}">
          <strong>${homeScore}</strong><i>-</i><strong>${awayScore}</strong>
        </span>
        <span class="league-fixture-team is-away">
          <span class="league-fixture-crest" aria-hidden="true">${away.crestHtml}</span>
          <span class="league-fixture-name">${away.shortName}</span>
        </span>
      </div>`;
    }).join("");
    return `<section class="league-fixtures-card">
      <header class="league-section-head">
        <strong>Jornada ${context.viewRound || context.round}</strong>
      </header>
      ${rows}
    </section>`;
  }

  function renderLeagueStats(context) {
    const list = (players, valueKey, icon, empty) => {
      if (!players.length) return `<div class="league-empty">${empty}</div>`;
      return `<div class="league-stat-list">${players.map((player, index) => `<div class="league-stat-row">
        <span class="league-stat-rank">${index + 1}</span>
        <span class="league-stat-avatar">
          <span class="lineup-avatar">${playerAvatarMarkup(player, player.portraitIndex)}</span>
          <span class="league-stat-crest" aria-hidden="true">${player.teamCrest}</span>
        </span>
        <span class="league-stat-copy">
          <strong>${player.name}</strong>
          <small>${player.teamShortName}</small>
        </span>
        <span class="league-stat-total">${player[valueKey]}${icon}</span>
      </div>`).join("")}</div>`;
    };
    return `<section class="league-stats-card">
      <header class="league-section-head">
        <strong>Máximos goleadores</strong>
        <span>${context.statsLabel || `Jornada ${context.round}`}</span>
      </header>
      ${list(context.leaders.scorers, "goals", ballIcon, "Todavía no hay goleadores.")}
    </section>
    <section class="league-stats-card">
      <header class="league-section-head">
        <strong>Máximos asistentes</strong>
        <span>${context.statsLabel || `Jornada ${context.round}`}</span>
      </header>
      ${list(context.leaders.assisters, "assists", bootIcon, "Todavía no hay asistentes.")}
    </section>
    <section class="league-stats-card">
      <header class="league-section-head">
        <strong>Más tarjetas amarillas</strong>
        <span>${context.statsLabel || `Jornada ${context.round}`}</span>
      </header>
      ${list(context.leaders.yellowCards, "yellow", leagueYellowCardIcon, "Todavía no hay tarjetas amarillas.")}
    </section>
    <section class="league-stats-card">
      <header class="league-section-head">
        <strong>Más tarjetas rojas</strong>
        <span>${context.statsLabel || `Jornada ${context.round}`}</span>
      </header>
      ${list(context.leaders.redCards, "red", leagueRedCardIcon, "Todavía no hay tarjetas rojas.")}
    </section>
    <section class="league-stats-card">
      <header class="league-section-head">
        <strong>Más MVP</strong>
        <span>${context.statsLabel || `Jornada ${context.round}`}</span>
      </header>
      ${list(context.leaders.mvps, "mvp", leagueMvpIcon, "Todavía no hay MVP.")}
    </section>`;
  }

  function renderCupFixtureMarkup(home, away, homeScore, awayScore, done, homeWon, awayWon, isCurrent) {
    return `<div class="league-fixture league-cup-tie${isCurrent ? " is-current" : ""}">
      <span class="league-fixture-team is-home${homeWon ? " is-winner" : ""}">
        <span class="league-fixture-name">${home.shortName || home.name}</span>
        <span class="league-fixture-crest" aria-hidden="true">${home.crestHtml}</span>
      </span>
      <span class="league-fixture-score" aria-label="${home.name} ${done ? `${homeScore}, ${away.name} ${awayScore}` : "contra " + away.name}">
        ${done ? `<strong>${homeScore}</strong><i>-</i><strong>${awayScore}</strong>` : "<strong>vs</strong>"}
      </span>
      <span class="league-fixture-team is-away${awayWon ? " is-winner" : ""}">
        <span class="league-fixture-crest" aria-hidden="true">${away.crestHtml}</span>
        <span class="league-fixture-name">${away.shortName || away.name}</span>
      </span>
    </div>`;
  }

  function renderCupTieRow(tie, context) {
    const isCurrent = tie.home === context.season.club || tie.away === context.season.club;
    if (Array.isArray(tie.legs)) {
      const legs = tie.legs.map((leg, index) => {
        const home = context.teamByName.get(leg.home) || { name: leg.home, shortName: leg.home, crestHtml: "" };
        const away = context.teamByName.get(leg.away) || { name: leg.away, shortName: leg.away, crestHtml: "" };
        const done = leg.done || leg.hg !== undefined;
        const homeWon = tie.done && tie.w === leg.home;
        const awayWon = tie.done && tie.w === leg.away;
        return `<div class="league-cup-leg-label">${index === 0 ? "Ida" : "Vuelta"}</div>
          ${renderCupFixtureMarkup(home, away, leg.hg, leg.ag, done, homeWon, awayWon, isCurrent)}`;
      }).join("");
      const aggregate = tie.done
        ? `<div class="league-cup-aggregate">Global ${tie.hg} - ${tie.ag}</div>`
        : "";
      const penalties = tie.pen
        ? `<div class="league-cup-pen">Penaltis ${tie.pen[0]} - ${tie.pen[1]}</div>`
        : "";
      return `<div class="league-cup-tie-box">${legs}${aggregate}${penalties}</div>`;
    }
    const home = context.teamByName.get(tie.home) || { name: tie.home, shortName: tie.home, crestHtml: "" };
    const away = context.teamByName.get(tie.away) || { name: tie.away, shortName: tie.away, crestHtml: "" };
    const done = tie.done || tie.hg !== undefined;
    const homeWon = done && tie.w === tie.home;
    const awayWon = done && tie.w === tie.away;
    return `<div class="league-cup-tie-box">
      ${renderCupFixtureMarkup(home, away, tie.hg, tie.ag, done, homeWon, awayWon, isCurrent)}
      ${tie.pen ? `<div class="league-cup-pen">Penaltis ${tie.pen[0]} - ${tie.pen[1]}</div>` : ""}
    </div>`;
  }

  function cupRoundStatus(round, season, doneLabel) {
    if (round.done) return doneLabel;
    if (round.dateLabel) return round.dateLabel;
    if (round.twoLegged) {
      const firstLegsDone = Array.isArray(round.ties)
        && round.ties.length > 0
        && round.ties.every((tie) => tie.legs && tie.legs[0] && tie.legs[0].done);
      if (!firstLegsDone) {
        if (round.week === season.week) return "Ida · Próxima";
        return round.week > season.week ? `Semana ${round.week + 1}` : "Pendiente";
      }
      if (season.week === round.secondLegWeek) return "Vuelta · Próxima";
      return season.week > round.secondLegWeek ? "Vuelta pendiente" : `Vuelta · Semana ${round.secondLegWeek + 1}`;
    }
    return round.week === season.week
      ? "Próxima"
      : round.week > season.week
        ? `Semana ${round.week + 1}`
        : "Pendiente";
  }

  function renderCupBracket(context) {
    const cup = context.cup;
    const currentRound = context.currentCupRound < 0 ? cup.rounds.length - 1 : context.currentCupRound;
    let selected = leagueCupRound;
    if (!Number.isInteger(selected) || selected < 0 || selected >= cup.rounds.length) selected = currentRound;
    leagueCupRound = selected;
    const round = cup.rounds[selected];
    ensureCupRoundTies(cup, selected, context.season);
    const champion = cup.champ ? context.teamByName.get(cup.champ) : null;
    const buttons = cup.rounds.map((item, index) => `<button class="league-cup-round-btn${index === selected ? " is-active" : ""}${index === currentRound && !cup.champ ? " is-current" : ""}" type="button" data-cup-round="${index}" aria-pressed="${index === selected}">${leagueCupShortRound(item.name)}</button>`).join("");
    const status = cupRoundStatus(round, context.season, "Ronda jugada");
    const ties = Array.isArray(round.ties)
      ? round.ties.map((tie) => renderCupTieRow(tie, context)).join("")
      : '<p class="league-cup-note">El sorteo se hace al terminar la ronda anterior.</p>';
    return `${champion ? `<div class="league-cup-champ"><small>Campeón</small><strong>${champion.name}</strong></div>` : ""}
      <div class="league-cup-rounds" role="tablist" aria-label="Rondas de ${cup.name}">${buttons}</div>
      <section class="league-cup-card">
        <header class="league-section-head">
          <strong>${round.name}</strong>
          <span>${status}</span>
        </header>
        <div class="league-cup-ties">${ties}</div>
      </section>`;
  }

  function renderCupCalendar(context) {
    const cup = context.cup;
    const rows = cup.rounds.map((round, index) => {
      ensureCupRoundTies(cup, index, context.season);
      const tie = (round.ties || []).find((item) => item.home === context.season.club || item.away === context.season.club);
      const bye = !tie && index === 0 && Array.isArray(cup.bye) && cup.bye.includes(context.season.club);
      const status = cupRoundStatus(round, context.season, "Jugada");
      return `<section class="league-cup-progress">
        <header class="league-section-head">
          <strong>${round.name}</strong>
          <span>${status}</span>
        </header>
        <div class="league-cup-progress-body">
          ${tie ? renderCupTieRow(tie, context) : `<p class="league-cup-note">${bye ? "Tu club descansa en esta ronda." : "Tu club no juega esta ronda."}</p>`}
        </div>
      </section>`;
    }).join("");
    return `<div class="league-cup-progress-list">${rows}</div>`;
  }

  function selectLeagueTab(tab) {
    leagueTab = ["standings", "fixtures", "stats"].includes(tab) ? tab : "standings";
    leagueRoundView = null;
    if (currentGameData) renderLeagueScreen(currentGameData);
    const scroll = gameScreen.querySelector(".game-scroll");
    if (scroll) scroll.scrollTop = 0;
  }

  function renderLeagueScreen(gameData) {
    if (!gameData) return;
    if (!leagueCountryCode) leagueCountryCode = leagueCountryForGame(gameData);
    const activeSeason = leagueCountryCode === "ES" && gameData.league === "LaLiga EA Sports";
    const roundOverride = leagueTab === "fixtures" && Number.isInteger(leagueRoundView)
      ? leagueRoundView
      : null;
    let viewData = null;
    let context;
    if (activeSeason) {
      const season = ensureLeagueSeason(gameData);
      const allowedCompetitions = leagueCompetitionOptions.ES;
      if (!leagueCompetitionId || !allowedCompetitions.includes(leagueCompetitionId)) {
        leagueCompetitionId = "LaLiga EA Sports";
      }
      if (leagueCompetitionId === "LaLiga EA Sports") {
        context = buildSeasonLeagueContext(gameData, season, roundOverride);
      } else {
        context = buildSeasonCupContext(gameData, season, leagueCompetitionId);
      }
    } else {
      viewData = leagueViewDataForCountry(gameData, leagueCountryCode);
      context = buildLeagueContext(viewData, roundOverride);
      leagueCompetitionId = context.meta.id;
      leagueCupRound = null;
    }
    currentLeagueContext = context;
    const meta = context.meta;
    const isCup = context.competitionKind === "cup";
    const flag = document.getElementById("leagueTopFlag");
    const title = document.getElementById("leagueTopName");
    if (flag) {
      flag.innerHTML = typeof flagSVG === "function" ? flagSVG(meta.countryCode, 22) : "";
    }
    if (title) title.textContent = meta.country;
    updateLeagueCompetitions(context);
    const tabLabels = isCup
      ? { standings: "Cuadro", fixtures: "Calendario", stats: "Estadísticas" }
      : { standings: "Clasificación", fixtures: "Jornadas", stats: "Estadísticas" };
    document.querySelectorAll("[data-league-tab]").forEach((button) => {
      const active = button.dataset.leagueTab === leagueTab;
      button.textContent = tabLabels[button.dataset.leagueTab] || button.textContent;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", active ? "true" : "false");
      button.tabIndex = active ? 0 : -1;
    });
    const searchToggle = document.getElementById("leagueSearchToggle");
    const search = document.getElementById("leagueSearch");
    if (searchToggle) searchToggle.hidden = isCup;
    if (isCup && search && !search.hidden) {
      search.hidden = true;
      leagueTeamFilter = "";
      const searchInput = document.getElementById("leagueSearchInput");
      if (searchInput) searchInput.value = "";
      if (searchToggle) searchToggle.setAttribute("aria-expanded", "false");
      if (currentGameData) renderLeagueScreen(currentGameData);
      return;
    }
    if (searchToggle && search) {
      searchToggle.setAttribute("aria-expanded", search.hidden ? "false" : "true");
    }
    const body = document.getElementById("leagueBody");
    if (!body) return;
    if (isCup) {
      const content = leagueTab === "fixtures"
        ? renderCupCalendar(context)
        : leagueTab === "stats"
          ? renderLeagueStats(context)
          : renderCupBracket(context);
      body.innerHTML = content;
      return;
    }
    const content = leagueTab === "fixtures"
      ? renderLeagueFixtures(context, activeSeason ? gameData : viewData)
      : leagueTab === "stats"
        ? renderLeagueStats(context)
        : renderLeagueStandings(context, activeSeason ? gameData : viewData);
    body.innerHTML = `${renderLeagueRoundRow(context, meta, leagueTab)}${content}`;
  }

  function renderLeagueCountryList() {
    if (!leagueCountryList) return;
    leagueCountryList.innerHTML = leagueCountryOptions.map((country) => {
      const selected = country.code === leagueCountryCode;
      const unavailable = !country.available;
      return `<button class="league-country-option${selected ? " is-selected" : ""}${unavailable ? " is-unavailable" : ""}" type="button" data-league-country="${country.code}"${unavailable ? " disabled" : ""} aria-pressed="${selected}">
        <span class="league-country-flag" aria-hidden="true">${typeof flagSVG === "function" ? flagSVG(country.code, 25) : ""}</span>
        <span class="league-country-name">${country.name}</span>
        ${unavailable ? '<span class="league-country-status">Próximamente</span>' : ""}
      </button>`;
    }).join("");
  }

  function openLeagueCountryModal() {
    if (!currentGameData || !leagueCountryModal) return;
    leagueCountryReturnFocus = document.activeElement;
    renderLeagueCountryList();
    gameScreen.inert = true;
    leagueCountryModal.classList.add("is-visible");
    leagueCountryModal.setAttribute("aria-hidden", "false");
    if (leagueCountryButton) leagueCountryButton.setAttribute("aria-expanded", "true");
    setTimeout(() => {
      if (leagueCountryClose) leagueCountryClose.focus({ preventScroll: true });
    }, 30);
  }

  function closeLeagueCountryModal(restoreFocus = true) {
    if (!leagueCountryModal) return;
    leagueCountryModal.classList.remove("is-visible");
    leagueCountryModal.setAttribute("aria-hidden", "true");
    if (gameScreen.classList.contains("is-open")) gameScreen.inert = false;
    if (leagueCountryButton) leagueCountryButton.setAttribute("aria-expanded", "false");
    const target = leagueCountryReturnFocus;
    leagueCountryReturnFocus = null;
    if (restoreFocus && target && target.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
    }
  }

  function selectLeagueCountry(countryCode) {
    const country = leagueCountryOptions.find((item) => item.code === countryCode);
    if (!country || !country.available) return;
    leagueCountryCode = country.code;
    leagueCompetitionId = "";
    leagueCupRound = null;
    leagueRoundView = null;
    leagueTab = "standings";
    leagueTeamFilter = "";
    const search = document.getElementById("leagueSearch");
    const searchInput = document.getElementById("leagueSearchInput");
    const searchToggle = document.getElementById("leagueSearchToggle");
    if (search) search.hidden = true;
    if (searchInput) searchInput.value = "";
    if (searchToggle) searchToggle.setAttribute("aria-expanded", "false");
    closeLeagueCountryModal(false);
    if (currentGameData) renderLeagueScreen(currentGameData);
    const scroll = gameScreen.querySelector(".game-scroll");
    if (scroll) scroll.scrollTop = 0;
    if (leagueCountryButton) leagueCountryButton.focus({ preventScroll: true });
  }

  function leagueRankingListFor(mode) {
    if (!currentLeagueContext) return [];
    return mode === "assisters"
      ? currentLeagueContext.leaders.assisterRanking
      : currentLeagueContext.leaders.scorerRanking;
  }

  function renderLeagueRankingModal() {
    if (!currentLeagueContext || !leagueRankModal) return;
    const isAssists = leagueRankingMode === "assisters";
    const ranking = leagueRankingListFor(leagueRankingMode);
    if (leagueRankTitle) leagueRankTitle.textContent = isAssists ? "Máximo asistente" : "Máximo goleador";
    if (leagueRankCards) {
      leagueRankCards.innerHTML = leagueLeadersMarkup(currentLeagueContext.leaders, leagueRankingMode);
    }
    if (!leagueRankList) return;
    const rows = ranking.slice(1);
    if (!rows.length) {
      leagueRankList.innerHTML = '<div class="league-empty">No hay más jugadores en esta clasificación.</div>';
      return;
    }
    const valueKey = isAssists ? "assists" : "goals";
    const icon = isAssists ? bootIcon : ballIcon;
    leagueRankList.innerHTML = `<div class="league-rank-list">${rows.map((player, index) => {
      const rank = index + 2;
      const flag = player.country && typeof flagSVG === "function" ? flagSVG(player.country, 18) : "";
      return `<div class="league-rank-row">
        <span class="league-rank-number">${rank}</span>
        <span class="league-rank-avatar"><span class="lineup-avatar">${playerAvatarMarkup(player, player.portraitIndex)}</span></span>
        <span class="league-rank-flag" aria-hidden="true">${flag}</span>
        <span class="league-rank-copy">
          <strong>${player.name}</strong>
          <small>${player.teamShortName}</small>
        </span>
        <span class="league-rank-team-crest" aria-hidden="true">${player.teamCrest}</span>
        <span class="league-rank-value">${player[valueKey]}${icon}</span>
      </div>`;
    }).join("")}</div>`;
  }

  function setLeagueRankingMode(mode) {
    leagueRankingMode = mode === "assisters" ? "assisters" : "scorers";
    renderLeagueRankingModal();
    if (leagueRankScroll) leagueRankScroll.scrollTop = 0;
  }

  function openLeagueRankingModal(mode) {
    if (!currentLeagueContext || !leagueRankModal) return;
    leagueRankingMode = mode === "assisters" ? "assisters" : "scorers";
    leagueRankReturnFocus = document.activeElement;
    renderLeagueRankingModal();
    if (leagueRankScroll) leagueRankScroll.scrollTop = 0;
    gameScreen.inert = true;
    leagueRankModal.classList.add("is-visible");
    leagueRankModal.setAttribute("aria-hidden", "false");
    setTimeout(() => {
      if (leagueRankClose) leagueRankClose.focus({ preventScroll: true });
    }, 30);
  }

  function closeLeagueRankingModal(restoreFocus = true) {
    if (!leagueRankModal) return;
    leagueRankModal.classList.remove("is-visible");
    leagueRankModal.setAttribute("aria-hidden", "true");
    if (gameScreen.classList.contains("is-open")) gameScreen.inert = false;
    const target = leagueRankReturnFocus;
    leagueRankReturnFocus = null;
    if (restoreFocus && target && target.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
    }
  }

  // Aforos aproximados; el resto de clubes usa el valor por defecto.
  const CLUB_CAPACITY = { "Burgos": 12000, "Castellón": 15500, "AD Ceuta": 6500, "Córdoba": 21000, "Girona": 14500, "Las Palmas": 32500, "Sporting de Gijón": 29500, "SD Huesca": 9000, "CD Mirandés": 5800, "SD Ponferradina": 8800, "Unionistas de Salamanca": 5000, "Arenas Club": 2000, "Racing de Ferrol": 12000, "Hércules CF": 29000, "Real Unión": 5000, "Juventud de Torremolinos": 3000, "Numancia": 8200, "Coruxo": 2000, "Amorebieta": 3000, "Alcoyano": 4800, "Atlético Paso": 3000, "RC Recreativo de Huelva": 21000, "Salamanca CF UDS": 17000, "Sestao River Club": 4500, "CF Trival Valderas Alcorcón": 3000, "Albacete": 17500, "Granada": 19000, "CE Sabadell": 12000, "Tenerife": 22800, "Real Zaragoza": 20000, "Cultural Leonesa": 13500, "Zamora CF": 7800, "Pontevedra CF": 12000, "Barakaldo CF": 7900, "CD Lugo": 7800, "AD Mérida": 14600, "Real Avilés Industrial": 5400, "CP Cacereño": 7000, "CE Europa": 4000, "FC Cartagena": 15000, "Antequera CF": 6000, "Algeciras CF": 7000, "Real Murcia": 31000, "UD Logroñés": 16000, "UD Ourense": 5600, "CD Extremadura": 11600, "Rayo Majadahonda": 3800, "UE Sant Andreu": 4000, "Real Jaén": 12500, "Águilas FC": 4000, "CD Teruel": 5000, "Gimnástica Segoviana": 6000, "Real Ávila": 6000, "Utebo": 3000, "Tudelano": 11000, "Atlético Baleares": 6000, "Poblense": 4000, "Reus FC Reddis": 4700, "Deportiva Minera": 2500, "Xerez CD": 20000, "RSD Alcalá": 3000, "UB Conquense": 6000, "FC Barcelona": 62657, "Real Madrid": 83186, "Atlético de Madrid": 70813, "Athletic Club": 53289, "Villarreal": 23500, "Real Betis": 71374, "Real Sociedad": 40000, "Sevilla": 43883, "Valencia": 49430, "Osasuna": 23576, "Celta de Vigo": 23432, "Rayo Vallecano": 14708, "Elche": 31388, "RC Deportivo": 32912, "Racing de Santander": 22514, "Getafe": 16800, "Levante": 26354, "Deportivo Alavés": 19840, "Espanyol": 37776, "Málaga": 30044 };

  // [zona, parte del aforo, precio base, coste por asiento nuevo, asientos por ampliación]
  const STADIUM_ZONES = [
    ["Palcos", 0.05, 70, 6000, 50],
    ["Tribuna", 0.15, 30, 2500, 250],
    ["Preferencia", 0.25, 18, 1500, 500],
    ["General", 0.55, 12, 900, 1000]
  ];

  function stadiumFor(season, club) {
    const capacity = CLUB_CAPACITY[club] || 6000;
    if (!season.stadium) season.stadium = { net: 0, last: null };
    const stadium = season.stadium;
    if (!stadium.basePrices) {
      const media = (teams.find((team) => team.name === club) || {}).media || 70;
      const tier = Math.max(0.35, Math.min(1.5, (media - 60) / 18));
      stadium.basePrices = STADIUM_ZONES.map((zone) => Math.max(1, Math.round(zone[2] * tier)));
      stadium.prices = [...stadium.basePrices];
    }
    // Si cambia el aforo real del club, se rehacen los asientos conservando lo ampliado.
    if (stadium.base !== capacity) {
      stadium.seats = STADIUM_ZONES.map((zone, i) =>
        Math.round(capacity * zone[1]) + (stadium.base ? stadium.seats[i] - Math.round(stadium.base * zone[1]) : 0));
      stadium.base = capacity;
    }
    return stadium;
  }

  // Al doble del precio base no va nadie: la recaudación toca techo cerca del precio base.
  function zoneAttendance(seats, price, basePrice, trust) {
    const demand = (1.6 - 0.8 * (price / basePrice)) * (0.8 + trust / 250);
    return Math.round(seats * Math.max(0, Math.min(1, demand)));
  }

  function matchTakings(stadium, trust) {
    return STADIUM_ZONES.reduce((total, zone, i) => {
      const fans = zoneAttendance(stadium.seats[i], stadium.prices[i], stadium.basePrices[i], trust);
      return { fans: total.fans + fans, income: total.income + fans * stadium.prices[i] };
    }, { fans: 0, income: 0 });
  }

  function addToBudget(amount) {
    const season = ensureLeagueSeason(currentGameData);
    stadiumFor(season, currentGameData.club).net += amount;
    const budget = Number(String(currentGameData.budget).replace(/[^\d]/g, "")) + amount;
    currentGameData.budget = `€${budget.toLocaleString("en-US")}`;
  }

  function stadiumPanelHtml(data) {
    const stadium = stadiumFor(ensureLeagueSeason(data), data.club);
    const number = (value) => value.toLocaleString("es-ES");
    const max = stadium.seats.reduce((sum, seats, i) => sum + seats * stadium.prices[i], 0);
    const expected = matchTakings(stadium, Number(data.trust) || 0);
    const zones = STADIUM_ZONES.map((zone, i) => `
      <li class="stadium-zone">
        <span><b>${zone[0]}</b><small>${number(stadium.seats[i])} asientos</small></span>
        <button type="button" class="stadium-expand" data-expand="${i}" aria-label="Ampliar ${zone[0]}">Ampliar</button>
        <span class="stadium-price">
          <button type="button" data-price="${i}" data-step="-1" aria-label="Bajar precio de ${zone[0]}">−</button>
          <strong>€${stadium.prices[i]}</strong>
          <button type="button" data-price="${i}" data-step="1" aria-label="Subir precio de ${zone[0]}">+</button>
        </span>
      </li>`).join("");
    return `
      <div class="stadium-pitch" aria-hidden="true"><i></i></div>
      <div class="club-figures">
        <div><small>Aforo</small><strong>${number(stadium.seats.reduce((a, b) => a + b, 0))}</strong><small>Máximo €${number(max)}</small></div>
        <div><small>Taquilla prevista</small><strong>€${number(expected.income)}</strong><small>${number(expected.fans)} espectadores</small></div>
      </div>
      ${stadium.last ? `<p class="stadium-last">Último partido en casa: ${number(stadium.last.fans)} espectadores, +€${number(stadium.last.income)}</p>` : ""}
      <ul>${zones}</ul>`;
  }

  function openExpansion(index, blocks = 1) {
    const stadium = stadiumFor(ensureLeagueSeason(currentGameData), currentGameData.club);
    const [name, , , seatCost, step] = STADIUM_ZONES[index];
    const budget = Number(String(currentGameData.budget).replace(/[^\d]/g, ""));
    const seats = step * blocks;
    const cost = seats * seatCost;
    openInfoModal(`Ampliar ${name}`, `
      <div class="club-figures">
        <div><small>Asientos actuales</small><strong>${stadium.seats[index].toLocaleString("es-ES")}</strong></div>
        <div><small>Presupuesto</small><strong>€${budget.toLocaleString("es-ES")}</strong></div>
        <div><small>Coste</small><strong class="is-cost">€${cost.toLocaleString("es-ES")}</strong></div>
        <div><small>Nuevos asientos</small><strong>${seats.toLocaleString("es-ES")}</strong></div>
      </div>
      <div class="expand-steps">
        <button type="button" data-expand="${index}" data-blocks="${Math.max(1, blocks - 1)}" aria-label="Menos asientos">−</button>
        <button type="button" data-expand="${index}" data-blocks="${blocks + 1}" aria-label="Más asientos">+</button>
      </div>
      <button type="button" class="expand-confirm" data-confirm-expand="${index}" data-blocks="${blocks}" ${cost > budget ? "disabled" : ""}>${cost > budget ? "Presupuesto insuficiente" : "Confirmar ampliación"}</button>`);
  }

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-training-upgrade]") && currentGameData) {
      upgradeTraining();
      return;
    }
    const button = event.target.closest("[data-price], [data-expand], [data-confirm-expand]");
    if (!button || !currentGameData) return;
    const stadium = stadiumFor(ensureLeagueSeason(currentGameData), currentGameData.club);
    const blocks = Number(button.dataset.blocks) || 1;
    if (button.dataset.price !== undefined) {
      const i = Number(button.dataset.price);
      stadium.prices[i] = Math.max(1, Math.min(300, stadium.prices[i] + Number(button.dataset.step)));
    } else if (button.dataset.expand !== undefined) {
      openExpansion(Number(button.dataset.expand), blocks);
      return;
    } else {
      const i = Number(button.dataset.confirmExpand);
      const seats = STADIUM_ZONES[i][4] * blocks;
      const cost = seats * STADIUM_ZONES[i][3];
      if (cost > Number(String(currentGameData.budget).replace(/[^\d]/g, ""))) return;
      stadium.seats[i] += seats;
      addToBudget(-cost);
      addLedger(ensureLeagueSeason(currentGameData), currentGameData, "otherOut", cost, `Ampliación de ${STADIUM_ZONES[i][0]}`);
      document.getElementById("gameBudget").textContent = currentGameData.budget;
      closeInfoModal();
      showToast(`${seats.toLocaleString("es-ES")} asientos nuevos en ${STADIUM_ZONES[i][0]}`);
    }
    saveAutosave();
    renderClubScreen(currentGameData);
  });

    // Competiciones europeas 2026/27: el juego aún no las simula, solo se muestra el objetivo.
  const EUROPE_2026 = {
    "Champions League": ["FC Barcelona", "Real Madrid", "Villarreal", "Atlético de Madrid", "Real Betis"],
    "Europa League": ["Real Sociedad", "Celta de Vigo"],
    "Conference League": ["Getafe"]
  };

  // Puesto del club por media dentro de la liga: fija lo que pide la directiva.
  function clubStrengthRank(data) {
    const teamsByMedia = [...leagueTeamsFor(data, leagueMetaFor(data))].sort((first, second) => second.media - first.media);
    return { rank: teamsByMedia.findIndex((team) => team.name === data.club) + 1, size: teamsByMedia.length };
  }

  function leagueObjective(data) {
    const { rank, size } = clubStrengthRank(data);
    if (!rank) return data.objective;
    if (rank <= 2) return "Ganar el título";
    if (rank <= 5) return "Clasificar a Champions";
    if (rank <= 8) return "Clasificar a Europa";
    return rank > size - 6 ? "Evitar el descenso" : "Terminar a mitad de tabla";
  }

  function clubGoals(data, events) {
    const { rank } = clubStrengthRank(data);
    const meta = leagueMetaFor(data);
    const goals = [{ competition: meta.id, target: leagueObjective(data), status: `Vas ${data.standing}` }];
    const season = data.seasonEngine ? ensureLeagueSeason(data) : null;
    Object.values(season?.cups || {}).forEach((cup) => {
      const next = events.find((event) => event.competition === cup.name && !event.played);
      if (!next && !cup.seeds?.includes(data.club)) return;
      const target = cup.name === "Supercopa de España" ? "Ganar el título"
        : rank && rank <= 3 ? "Ganar el título"
          : rank && rank <= 8 ? "Llegar a semifinales" : "Superar dos rondas";
      goals.push({ competition: cup.name, target, status: next ? next.stage : "Pendiente" });
    });
    if (!season || season.season === "2026/27") {
      Object.entries(EUROPE_2026).forEach(([competition, clubs]) => {
        if (!clubs.includes(data.club)) return;
        const target = competition === "Champions League" && rank <= 2 ? "Ganar el título" : "Llegar a cuartos";
        goals.push({ competition, target, status: "Sin simular" });
      });
    }
    return goals;
  }

  // Techo salarial anual = base + shift; "shift" es lo pasado de fichajes a sueldos
  // (1 € por semana = 52 € de fichajes). Por defecto, 25% del presupuesto es margen salarial.
  function financeFor(season, data) {
    if (!season.finance) season.finance = { shift: 0, ledger: [] };
    const finance = season.finance;
    if (finance.version !== 4) {
      const pot = budgetValue(data) + finance.shift;
      finance.base = buildSquadEntries(data).reduce((sum, player) => sum + player.salary, 0) * 52;
      finance.shift = Math.round(pot * 0.25);
      finance.version = 4;
      delete finance.rate;
      data.budget = `€${(pot - finance.shift).toLocaleString("en-US")}`;
    }
    return finance;
  }

  function addLedger(season, data, category, amount, label, extra = {}) {
    financeFor(season, data).ledger.push({ category, amount, label, date: data.date || "", ...extra });
  }

  function budgetValue(data) {
    return Number(String(data.budget || "").replace(/[^\d]/g, "")) || 0;
  }

  const fullEuros = (value) => `${value < 0 ? "−" : ""}€${Math.abs(Math.round(value)).toLocaleString("es-ES")}`;

  // fichajes: valor elegido; budget y free (margen anual libre): los de antes de mover la barra.
  function wageSplitHtml(fichajes, budget, free, wages) {
    const pot = budget + Math.max(0, free);
    const margin = Math.round((free + budget - fichajes) / 52);
    const share = pot ? Math.round((fichajes / pot) * 100) : 0;
    return `
      <div><small>Fichajes · ${share}%</small><strong>${fullEuros(fichajes)}</strong></div>
      <div><small>Techo salarial semanal</small><strong>${fullEuros(wages + margin)}</strong></div>
      <p class="${margin < 0 ? "is-cost" : ""}">${margin < 0
        ? `Superas el techo salarial en ${fullEuros(-margin)} a la semana.`
        : `Pagas ${fullEuros(wages)} a la semana. Margen libre: ${fullEuros(margin)}.`}</p>`;
  }

  function financeTotals(data) {
    const season = ensureLeagueSeason(data);
    const finance = financeFor(season, data);
    const squad = buildSquadEntries(data);
    const wages = squad.reduce((sum, player) => sum + player.salary, 0) + loanWageCost(data);
    const of = (category) => finance.ledger.filter((item) => item.category === category);
    const sum = (list) => list.reduce((total, item) => total + item.amount, 0);
    return {
      season, finance, squad, wages,
      income: [["stadium", "Estadio", sum(of("stadium"))], ["sales", "Ventas y cesiones", sum(of("sales"))], ["otherIn", "Otros", sum(of("otherIn"))]],
      expense: [["wages", "Salarios", wages * (season.week || 0)], ["purchases", "Compras", sum(of("purchases"))], ["otherOut", "Otros", sum(of("otherOut"))]]
    };
  }

  function donutHtml(title, rows) {
    const colors = ["var(--green)", "#7cc9a6", "#cfd9d4"];
    const total = rows.reduce((sum, row) => sum + row[2], 0);
    let from = 0;
    const slices = rows.map((row, i) => {
      const to = from + (total ? (row[2] / total) * 100 : 0);
      const slice = `${colors[i]} ${from}% ${to}%`;
      from = to;
      return slice;
    }).join(", ");
    return `
      <h4>${title}</h4>
      <div class="finance-block">
        <div class="finance-donut" style="background:${total ? `conic-gradient(${slices})` : "#e3e9e6"}" aria-hidden="true"><span>€${formatCompactValue(total)}</span></div>
        <ul>${rows.map((row, i) => `<li><button type="button" data-finance="${row[0]}"><i style="background:${colors[i]}"></i><span>${row[1]}</span><strong>${fullEuros(row[2])}</strong></button></li>`).join("")}</ul>
      </div>`;
  }

  function financePanelHtml(data) {
    const { season, finance, wages, income, expense } = financeTotals(data);
    const budget = budgetValue(data);
    const free = finance.base + finance.shift - wages * 52;
    const pot = budget + Math.max(0, free);
    return `
      <header><h3>Finanzas</h3><em>Temporada ${season.season || "2026/27"}</em></header>
      <div class="finance-split" id="financeSplit">${wageSplitHtml(budget, budget, free, wages)}</div>
      <input type="range" class="finance-slider" id="financeSlider" min="0" max="${pot}" step="any" value="${budget}" data-budget="${budget}" data-free="${free}" data-wages="${wages}" aria-label="Reparto del presupuesto: a la derecha, más para fichajes; a la izquierda, más para sueldos">
      <div class="finance-ends"><span>← Más sueldos</span><span>Más fichajes →</span></div>
      ${donutHtml("Ingresos", income)}
      ${donutHtml("Gastos", expense)}`;
  }

  // Posición, avatar, nombre con la nacionalidad debajo y salario
  function wageLineMarkup(player) {
    const flag = typeof flagSVG === "function" ? flagSVG(player.country, 14) : "";
    return `<li class="wage-line">
      <span class="squad-pos-box is-${player.positionGroup}"><strong>${player.position}</strong></span>
      <span class="lineup-avatar wage-avatar">${playerAvatarMarkup(player)}</span>
      <span class="wage-name"><b>${player.name}</b><small>${flag}${player.countryName}</small></span>
      <strong>${fullEuros(player.salary)}</strong></li>`;
  }

  function openFinanceDetail(key) {
    const { finance, squad, season, wages, income, expense } = financeTotals(currentGameData);
    const row = [...income, ...expense].find((item) => item[0] === key);
    if (!row) return;
    const line = (title, note, amount) => `<li><span><b>${title}</b><small>${note}</small></span><strong>${fullEuros(amount)}</strong></li>`;
    const lines = key === "wages"
      ? [...squad].sort((a, b) => b.salary - a.salary).map(wageLineMarkup)
      : finance.ledger.filter((item) => item.category === key).reverse()
        .map((item) => line(item.label, [item.date, item.fans ? `${item.fans.toLocaleString("es-ES")} espectadores` : ""].filter(Boolean).join(" · "), item.amount));
    openInfoModal(row[1], `
      <p class="finance-total"><strong>${fullEuros(row[2])}</strong><small>${key === "wages" ? `${season.week || 0} semanas a ${fullEuros(wages)}` : "Total de la temporada"}</small></p>
      <ul class="finance-lines">${lines.join("") || "<li><small>Sin movimientos todavía.</small></li>"}</ul>`);
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-finance]");
    if (button && currentGameData) openFinanceDetail(button.dataset.finance);
  });

  document.addEventListener("input", (event) => {
    const slider = event.target.closest("#financeSlider");
    if (!slider) return;
    document.getElementById("financeSplit").innerHTML = wageSplitHtml(Math.round(Number(slider.value)), Number(slider.dataset.budget), Number(slider.dataset.free), Number(slider.dataset.wages));
  });

  document.addEventListener("change", (event) => {
    const slider = event.target.closest("#financeSlider");
    if (!slider || !currentGameData) return;
    const finance = financeFor(ensureLeagueSeason(currentGameData), currentGameData);
    const budget = Math.max(0, Math.round(Number(slider.value)));
    finance.shift += budgetValue(currentGameData) - budget;
    currentGameData.budget = `€${budget.toLocaleString("en-US")}`;
    document.getElementById("gameBudget").textContent = currentGameData.budget;
    saveAutosave();
    renderClubScreen(currentGameData);
  });

  const initialTrainingLevel = (club) => clubPlan(club)[0];

  function trainingFor(season, club) {
    if (!season.training) season.training = { level: initialTrainingLevel(club), work: null, matches: 0 };
    return season.training;
  }

  function trainingCost(club, level) {
    const base = transferBudget(club);
    return Math.round(base * (0.03 + 0.17 * Math.pow((level - 1) / 18, 2)) / 10000) * 10000;
  }

  const trainingDuration = (level) => Math.round(9 + (level - 1) * 17 / 18);

  // Probabilidad de subir o bajar un punto en cada revisión, según la edad.
  const growthChance = (age) => age <= 19 ? 0.22 : ({ 20: 0.19, 21: 0.17, 22: 0.12, 23: 0.09, 24: 0.07, 25: 0.05, 26: 0.035, 27: 0.015 })[age] || 0;
  const declineChance = (age) => age <= 28 ? 0 : ({ 29: 0.04, 30: 0.08, 31: 0.13, 32: 0.18, 33: 0.24, 34: 0.3, 35: 0.36 })[age] || 0.45;

  // Un paso de progresión: -1, 0 o +1 según edad, potencial, rendimiento y entrenamiento.
  function developmentStep(dev, { age, rating, potential, level, played = true, shining = false }) {
    const bonus = (level - 1) / (TRAIN_MAX - 1);
    let up = growthChance(age) + (age <= 24 ? bonus * 0.1 : age <= 29 ? bonus * 0.03 : 0);
    let down = declineChance(age) * (1 - bonus * 0.35);
    if (age <= 24 && potential - rating >= 4) up *= 1.3;
    if (!played) up *= 0.6;
    if (shining && age < 33) {
      up += age <= 24 ? 0.1 : 0.06;
      down *= 0.6;
    }
    if (age >= 33 || rating >= potential) up = 0;
    const roll = Math.random();
    let step = 0;
    if (roll < up && dev.net < 5) step = 1;
    else if (roll > 1 - down && rating > 40 && dev.net > -4) step = -1;
    dev.delta += step;
    dev.net += step;
    return step;
  }

  const ownSquadRaw = () => (getLaLigaSquad(currentGameData) || []).filter((raw) => !raw.movedIn);
  const rivalSquads = () => teams
    .filter((team) => team.dbKey && team.dbKey !== currentGameData.dbKey)
    .map((team) => ({ team, squad: getLaLigaSquadByKey(team.dbKey) || [] }));

  // Cada 3 partidos. Devuelve solo los cambios de la plantilla del usuario.
  function progressSquad(level) {
    const club = currentGameData.club;
    const changes = [];
    ownSquadRaw().forEach((raw) => {
      const key = `${club}|${raw.name}`;
      const state = playerStates[key] || {};
      const player = normalizeRealPlayer(raw);
      const dev = state.dev || { delta: 0, net: 0, matches: 0, goals: 0 };
      const matches = (state.stats || {}).matches || 0;
      const goals = ((state.stats || {}).goals || 0) + ((state.stats || {}).assists || 0);
      const step = developmentStep(dev, {
        age: player.age,
        rating: player.rating,
        potential: Math.max(player.rating, Number(raw.potential) || 0),
        level,
        played: state.loanedByUser || state.sold || matches - dev.matches >= 2,
        shining: goals - dev.goals >= 2
      });
      dev.matches = matches;
      dev.goals = goals;
      playerStates[key] = { ...state, dev };
      if (step && !state.sold) changes.push(`${raw.name} ${step > 0 ? "sube" : "baja"} a ${player.rating + step}`);
    });
    const world = careerWorld();
    rivalSquads().forEach(({ team, squad }) => {
      const teamLevel = initialTrainingLevel(team.name);
      squad.filter((raw) => !raw.movedIn).forEach((raw) => {
        const player = normalizeRealPlayer(raw);
        const dev = world.dev[raw.id] || { delta: 0, net: 0 };
        developmentStep(dev, {
          age: player.age,
          rating: player.rating,
          potential: Math.max(player.rating, Number(raw.potential) || 0),
          level: teamLevel
        });
        world.dev[raw.id] = dev;
      });
    });
    return changes;
  }

  /* ----- Retiradas ----- */
  const RETIRE_CHANCE = { 33: 0.04, 34: 0.1, 35: 0.2, 36: 0.32, 37: 0.46, 38: 0.62, 39: 0.78, 40: 0.9 };

  // Nadie se retira antes de los 33; porteros y estrellas aguantan más.
  function retirementChance(player, { dropped = false, fewMinutes = false, injuries = 0 } = {}) {
    if (player.age < 33) return 0;
    const age = player.age - (player.position === "P" ? 3 : 0) - (player.rating >= 85 ? 1 : 0);
    if (age < 33) return 0;
    if (age >= 41) return 1;
    return Math.min(1, RETIRE_CHANCE[age]
      * (dropped ? 1.4 : 1) * (fewMinutes ? 1.4 : 1) * (injuries >= 2 ? 1.3 : 1));
  }

  // Sin fichajes ni cantera todavía: ninguna plantilla baja de 16 jugadores ni de 2 porteros.
  function pickRetirements(squad, context) {
    let total = squad.length;
    let keepers = squad.filter((raw) => normalizeRealPlayer(raw).position === "P").length;
    return squad
      .map((raw) => ({ raw, player: normalizeRealPlayer(raw) }))
      .sort((first, second) => second.player.age - first.player.age)
      .filter(({ raw, player }) => {
        if (Math.random() >= retirementChance(player, context(raw, player))) return false;
        const keeper = player.position === "P";
        if (total <= LOAN_MIN_SQUAD || (keeper && keepers <= 2)) return false;
        total -= 1;
        if (keeper) keepers -= 1;
        return true;
      })
      .map(({ raw }) => raw);
  }

  // A mitad de temporada se anuncian las retiradas; se hacen efectivas al terminar.
  function announceRetirements(season, played, add) {
    const world = careerWorld(season);
    const club = currentGameData.club;
    const stateOf = (raw) => playerStates[`${club}|${raw.name}`] || {};
    const mine = pickRetirements(ownSquadRaw(), (raw) => {
      const state = stateOf(raw);
      const stats = state.stats || {};
      return {
        dropped: ((state.dev || {}).net || 0) < 0,
        fewMinutes: !state.loanedByUser && !state.sold && played >= 8 && (stats.matches || 0) < played * 0.25,
        injuries: stats.injuries || 0
      };
    });
    mine.forEach((raw) => { world.retiring[raw.id] = true; });
    const others = [];
    rivalSquads().forEach(({ team, squad }) => {
      pickRetirements(squad.filter((raw) => !raw.movedIn), (raw) => ({
        dropped: ((world.dev[raw.id] || {}).net || 0) < 0
      })).forEach((raw) => {
        world.retiring[raw.id] = true;
        others.push(`${raw.name} (${team.name})`);
      });
    });
    season.retirementsDone = true;
    const ownNames = mine.filter((raw) => !stateOf(raw).sold).map((raw) => raw.name);
    if (ownNames.length) add("Retirada anunciada", `Dejarán el fútbol al terminar la temporada: ${ownNames.join(", ")}.`);
    if (others.length) add("Retiradas en otros equipos", `Lo dejan a final de temporada: ${others.join(", ")}.`);
  }

  // Fin de temporada: se van los que lo anunciaron y las flechas vuelven a cero.
  function closeSeasonWorld(season) {
    const world = careerWorld(season);
    ownSquadRaw().forEach((raw) => {
      if (!world.retiring[raw.id]) return;
      const key = `${currentGameData.club}|${raw.name}`;
      playerStates[key] = { ...playerStates[key], retired: true };
    });
    Object.assign(world.retired, world.retiring);
    world.retiring = {};
    Object.values(world.dev).forEach((dev) => { dev.net = 0; });
    return world;
  }

  function trainingAfterMatch() {
    if (!currentGameData || !currentGameData.seasonEngine) return;
    const season = ensureLeagueSeason(currentGameData);
    const training = trainingFor(season, currentGameData.club);
    const add = (title, text) => addMessage(inboxFor(currentGameData), currentGameData, { kind: "training", title, from: "Cuerpo técnico", text });
    if (training.work) {
      training.work.left -= 1;
      if (training.work.left <= 0) {
        training.level = training.work.to;
        training.work = null;
        add("Obras terminadas", `Las instalaciones de entrenamiento suben al nivel ${training.level}.`);
      }
    }
    training.matches += 1;
    if (training.matches % 3 === 0) {
      const changes = progressSquad(training.level);
      if (changes.length) add("Informe de entrenamiento", `${changes.join(". ")}.`);
      marketPool = { club: "", list: [] };
      refreshTeamMedia();
    }
    if (!season.retirementsDone && season.week >= Math.floor(season.fixtures.length / 2)) {
      announceRetirements(season, season.week, add);
      marketPool = { club: "", list: [] };
    }
  }

  function trainingPanelHtml(data) {
    const { level, work } = trainingFor(ensureLeagueSeason(data), data.club);
    const cost = trainingCost(data.club, level);
    const pending = work ? `En obras: nivel ${work.to} en ${work.left} partido${work.left === 1 ? "" : "s"}` : "";
    const action = level >= TRAIN_MAX
      ? `<p class="training-note">Nivel máximo alcanzado.</p>`
      : work
        ? `<p class="training-note">${pending}</p>`
        : `<button type="button" class="training-upgrade" data-training-upgrade ${cost > budgetValue(data) ? "disabled" : ""}>Mejorar a nivel ${level + 1} · ${fullEuros(cost)}</button>
          <p class="training-note">${cost > budgetValue(data) ? "No hay presupuesto suficiente. " : ""}Las obras duran ${trainingDuration(level)} partidos.</p>`;
    return `
      <header><h3>Entrenamiento</h3><em>Nivel ${level}/${TRAIN_MAX}</em></header>
      <div class="club-bar" role="progressbar" aria-label="Nivel de entrenamiento" aria-valuemin="1" aria-valuemax="${TRAIN_MAX}" aria-valuenow="${level}"><i style="width:${level / TRAIN_MAX * 100}%"></i></div>
      <p class="training-note">Cuanto más nivel, más progresan los jóvenes y menos bajan los veteranos. La plantilla se revisa cada 3 partidos.</p>
      ${action}`;
  }

  function upgradeTraining() {
    const season = ensureLeagueSeason(currentGameData);
    const training = trainingFor(season, currentGameData.club);
    const cost = trainingCost(currentGameData.club, training.level);
    if (training.work || training.level >= TRAIN_MAX || cost > budgetValue(currentGameData)) return;
    training.work = { to: training.level + 1, left: trainingDuration(training.level) };
    addToBudget(-cost);
    addLedger(season, currentGameData, "otherOut", cost, "Instalaciones de entrenamiento");
    document.getElementById("gameBudget").textContent = currentGameData.budget;
    saveAutosave();
    renderClubScreen(currentGameData);
    showToast("Obras iniciadas");
  }

  function renderClubScreen(data) {
    const events = buildCalendarEvents(data);
    const trust = Math.max(0, Math.min(100, Number(data.trust) || 0));
    const trustLabel = trust >= 80 ? "Muy alta" : trust >= 65 ? "Alta" : trust >= 45 ? "Media" : "Baja";
    const goal = (title, status) => `<li><span>${title}</span><em>${status}</em></li>`;
    document.getElementById("clubContent").innerHTML = `
      <article class="club-panel">
        <header><h3>Directiva y objetivos</h3><em class="is-good">Confianza ${trust}% · ${trustLabel}</em></header>
        <div class="club-bar" role="progressbar" aria-label="Confianza de la directiva" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${trust}"><i style="width:${trust}%"></i></div>
        <ul>
          ${clubGoals(data, events).map((item) => goal(`<i class="club-goal-logo">${competitionDatabase[item.competition] ? seasonCompetitionLogo(item.competition) : trophyIcon}</i>${item.competition}: ${item.target}`, item.status)).join("")}
        </ul>
      </article>
      <article class="club-panel">${financePanelHtml(data)}
      </article>
      <article class="club-panel">
        <header><h3>Estadio</h3></header>
        <ul>
          ${goal(`<i class="club-goal-logo">${stadiumIcon}</i>Campo`, CLUB_STADIUMS[data.club] || "Sin nombre")}
        </ul>
        ${stadiumPanelHtml(data)}
      </article>
      <article class="club-panel">${trainingPanelHtml(data)}
      </article>`;
  }

  // ---- Mercado: los mejores jugadores de la base de datos, 20 por página ----
  const MARKET_PAGE_SIZE = 20;
  let marketPage = 0;
  let marketQuery = "";
  // El valor se mueve por saltos (en millones) para afinar en los precios bajos
  const MARKET_VALUES = [0, 0.5, 1, 2, 5, 10, 15, 20, 30, 50, 75, 100, 150, 200];
  const MARKET_RANGES = {
    rating: { title: "Media", min: 40, max: 99, label: (a, b) => `${a} - ${b}` },
    value: { title: "Valor", min: 0, max: MARKET_VALUES.length - 1, label: (a, b) => `€${MARKET_VALUES[a]}M - €${MARKET_VALUES[b]}M` },
    age: { title: "Edad", min: 16, max: 40, label: (a, b) => `${a} - ${b}` }
  };
  const MARKET_POSITIONS = ["P", "DFC", "LI", "LD", "MCD", "MC", "MCO", "MI", "MD", "EI", "ED", "DC"];
  const MARKET_NO_FILTERS = { group: "", foot: "", ratingMin: 40, ratingMax: 99, ageMin: 16, ageMax: 40, valueMin: 0, valueMax: MARKET_VALUES.length - 1, country: "", traits: [], followed: false };
  let marketFilters = { ...MARKET_NO_FILTERS };
  let marketDraft = { ...MARKET_NO_FILTERS };
  let marketShown = [];
  const MARKET_GLOBE = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';

  function marketActiveCount() {
    const f = marketFilters;
    return [f.group, f.foot, f.country, f.traits.length, f.followed,
      ...Object.keys(MARKET_RANGES).map((key) => f[`${key}Min`] > MARKET_RANGES[key].min || f[`${key}Max`] < MARKET_RANGES[key].max)].filter(Boolean).length;
  }

  function marketFlag(code, size) {
    return typeof flagSVG === "function" ? flagSVG(code, size) : "";
  }

  function renderMarketFilters() {
    const d = marketDraft;
    const segment = (key, options, extra = "") => `<div class="market-segment ${extra}">${options.map(([value, label]) => `<button type="button" data-filter="${key}" data-value="${value}" aria-pressed="${d[key] === value}">${label}</button>`).join("")}</div>`;
    const range = (key) => {
      const r = MARKET_RANGES[key];
      const input = (end) => `<input type="range" min="${r.min}" max="${r.max}" step="1" value="${d[key + end]}" data-range="${key}" data-end="${end}" aria-label="${r.title} ${end === "Min" ? "mínima" : "máxima"}">`;
      return `<div class="market-slider"><p><span>${r.title}</span><small id="marketLabel-${key}"></small></p>
        <div class="market-track"><i id="marketFill-${key}"></i>${input("Min")}${input("Max")}</div></div>`;
    };
    const chosen = d.traits.map(getPlayerTrait).filter(Boolean).map((trait) => trait.name).join(", ");
    document.getElementById("marketFilterBody").innerHTML = `
      <h3>Posición</h3>${segment("group", [["", "Todos"], ...MARKET_POSITIONS.map((code) => [code, code])], "is-grid")}
      <div class="market-row3">
        <div><h3>Perfil</h3>${segment("foot", [["Izq", "I"], ["", "Ambos"], ["Der", "D"]])}</div>
        <div><h3>País</h3><button type="button" class="market-globe" id="marketCountryOpen" aria-label="${d.country ? playerCountryName(d.country) : "Todos los países"}">${d.country ? marketFlag(d.country, 28) : MARKET_GLOBE}</button></div>
        <div><h3>Estrella</h3><button type="button" class="market-switch" role="switch" aria-checked="${d.followed}" aria-label="Solo preseleccionados" id="marketStar"><i></i></button></div>
      </div>
      ${range("rating")}${range("value")}${range("age")}
      <button type="button" class="market-trait-open" id="marketTraitOpen"><span>Filtrar por habilidad${chosen ? `<small>${chosen}</small>` : ""}</span><b>+</b></button>`;
    Object.keys(MARKET_RANGES).forEach(paintMarketRange);
  }

  function paintMarketRange(key) {
    const r = MARKET_RANGES[key];
    const low = marketDraft[`${key}Min`];
    const high = marketDraft[`${key}Max`];
    const percent = (n) => ((n - r.min) / (r.max - r.min)) * 100;
    document.getElementById(`marketLabel-${key}`).textContent = r.label(low, high);
    const fill = document.getElementById(`marketFill-${key}`);
    fill.style.left = `${percent(low)}%`;
    fill.style.right = `${100 - percent(high)}%`;
    // Con las dos bolas pegadas al final, que se pueda coger la de la izquierda
    fill.parentElement.querySelector('[data-end="Min"]').style.zIndex = percent(low) > 50 ? 3 : 1;
  }

  function renderMarketTraits() {
    const traits = [...new Set(buildMarketPool(currentGameData).flatMap((player) => player.traits || []))]
      .map(getPlayerTrait).filter(Boolean)
      .sort((first, second) => first.name.localeCompare(second.name, "es"));
    document.getElementById("marketTraitList").innerHTML = traits
      .map((trait) => `<button type="button" data-trait-filter="${trait.id}" aria-pressed="${marketDraft.traits.includes(trait.id)}">${trait.name}${trait.id === "juego-aereo-portero" ? " (portero)" : ""}</button>`)
      .join("");
  }

  function renderMarketCountries() {
    const query = marketText(document.getElementById("marketCountrySearch").value.trim());
    const codes = [...new Set(buildMarketPool(currentGameData).map((player) => player.country))]
      .map((code) => [code, playerCountryName(code)])
      .sort((first, second) => first[1].localeCompare(second[1], "es"))
      .filter(([, name]) => !query || marketText(name).includes(query));
    document.getElementById("marketCountryList").innerHTML = [["", "Todos los países"], ...(codes)]
      .map(([code, name]) => `<button type="button" data-country="${code}" aria-pressed="${marketDraft.country === code}">${code ? marketFlag(code, 24) : ""}<span>${name}</span></button>`)
      .join("");
  }

  // Hojas inferiores sobre el panel: "country", "trait" o ninguna
  function showMarketSheet(name) {
    document.getElementById("marketCountryView").hidden = name !== "country";
    document.getElementById("marketTraitView").hidden = name !== "trait";
    if (name === "country") renderMarketCountries();
    if (name === "trait") renderMarketTraits();
  }

  function setMarketFilters(open) {
    const modal = document.getElementById("marketFilterModal");
    if (open) {
      marketDraft = { ...marketFilters };
      showMarketSheet("");
      renderMarketFilters();
    }
    modal.classList.toggle("is-visible", open);
    modal.setAttribute("aria-hidden", String(!open));
  }
  let marketPool = { club: "", list: [] };

  // Ventanas del juego: verano (1 jul - 31 ago) e invierno (enero)
  function marketStatus(gameData) {
    const today = parseShortSpanishDate(gameData && gameData.date) || new Date(Date.UTC(2026, 7, 15));
    const year = today.getUTCFullYear();
    const month = today.getUTCMonth();
    const open = month === 0 || month === 6 || month === 7;
    const limit = open
      ? Date.UTC(year, month === 0 ? 1 : 8, 1)
      : month < 6 ? Date.UTC(year, 6, 1) : Date.UTC(year + 1, 0, 1);
    return { open, days: Math.max(1, Math.round((limit - today.getTime()) / 86400000)) };
  }

  function updateMarketBadge(gameData) {
    const badge = document.getElementById("marketBadge");
    if (!badge || !gameData) return;
    const status = marketStatus(gameData);
    badge.textContent = `${status.days}d`;
    badge.classList.toggle("is-closed", !status.open);
  }

  const marketText = (value) => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function buildMarketPool(gameData) {
    if (marketPool.club === gameData.club) return marketPool.list;
    const ownKey = clubDatabase[gameData.club] && clubDatabase[gameData.club].key;
    const own = new Set((laLigaPlayerData[ownKey] || []).filter((player) => {
      const state = playerStates[`${gameData.club}|${player.name}`];
      return !(state && (state.loanedByUser || state.sold));
    }).map((player) => player.id));
    const seen = new Set();
    const list = [];
    Object.entries(clubDatabase).forEach(([clubName, club]) => {
      if (clubName === gameData.club) return;
      (getLaLigaSquadByKey(club.key) || []).forEach((raw) => {
        if (own.has(raw.id) || seen.has(raw.id)) return;
        seen.add(raw.id);
        // El pie solo se muestra si consta en los datos
        list.push({ ...normalizeRealPlayer(raw), foot: raw.foot || "", club: clubName, key: club.key, crest: club.crest });
      });
    });
    list.sort((first, second) => second.rating - first.rating || second.value - first.value);
    marketPool = { club: gameData.club, list };
    return list;
  }

  const marketGameData = (player) => ({ ...currentGameData, club: player.club, crestHtml: `<img src="${player.crest}" alt="">` });

  function marketProfile(player) {
    const profile = buildSquadProfile(player, marketGameData(player));
    profile.number = profile.number ?? "S/D";
    return profile;
  }

  function marketRowMarkup(player, index, today) {
    const club = `<span class="market-club"><img src="${player.crest}" alt="" loading="lazy">${player.club}</span>`;
    return buildSquadRowMarkup(marketProfile(player), index, today, false, true, club);
  }

  function openMarketPlayer(index, opener) {
    const player = marketShown[index];
    if (!player || !playerModal) return;
    const data = marketGameData(player);
    const squad = (getLaLigaSquadByKey(player.key) || []).map((raw) => buildSquadProfile(normalizeRealPlayer(raw), data));
    showPlayerDetail(buildPlayerDetail(marketProfile(player), data, { squad }), opener);
  }

  function marketMatches(player, filters) {
    // Posición principal, la misma que se ve en la lista
    const inGroup = !filters.group || normalizePositionCode(player.position) === filters.group;
    // En los extremos de la barra no hay límite
    const within = (key, amount, scale = (n) => n) => {
      const range = MARKET_RANGES[key];
      return (filters[`${key}Min`] <= range.min || amount >= scale(filters[`${key}Min`]))
        && (filters[`${key}Max`] >= range.max || amount <= scale(filters[`${key}Max`]));
    };
    return inGroup
      && (!filters.foot || player.foot === filters.foot || player.foot === "Amb")
      && within("rating", player.rating) && within("age", player.age)
      && within("value", player.value / 1000000, (n) => MARKET_VALUES[n])
      && (!filters.country || player.country === filters.country)
      && (!filters.traits.length || filters.traits.some((id) => (player.traits || []).includes(id)))
      && (!filters.followed || Boolean(playerStates[`${player.club}|${player.name}`]?.preselected));
  }

  function renderMarketList(gameData) {
    const list = document.getElementById("marketList");
    const pager = document.getElementById("marketPager");
    if (!list || !pager) return;
    const query = marketText(marketQuery.trim());
    const found = buildMarketPool(gameData).filter((player) => marketMatches(player, marketFilters) && (!query || marketText(player.name).includes(query)));
    const pages = Math.max(1, Math.ceil(found.length / MARKET_PAGE_SIZE));
    marketPage = Math.min(marketPage, pages - 1);
    const start = marketPage * MARKET_PAGE_SIZE;
    const today = parseShortSpanishDate(gameData.date) || new Date(Date.UTC(2026, 7, 15));
    marketShown = found.slice(start, start + MARKET_PAGE_SIZE);
    // La última página, más corta, conserva el alto para que la pantalla no suba
    const keep = marketPage > 0 && marketPage === pages - 1 ? list.offsetHeight : 0;
    list.style.minHeight = keep ? `${keep}px` : "";
    list.innerHTML = found.length
      ? marketShown.map((player, index) => marketRowMarkup(player, index, today)).join("")
      : '<div class="squad-empty">Sin jugadores para mostrar.</div>';
    pager.hidden = pages < 2;
    document.getElementById("marketPageLabel").textContent = `Página ${marketPage + 1} de ${pages}`;
    document.getElementById("marketPrev").disabled = marketPage === 0;
    document.getElementById("marketNext").disabled = marketPage >= pages - 1;
    document.getElementById("marketCount").textContent = String(found.length);
    const active = marketActiveCount();
    document.getElementById("marketFilterCount").textContent = active ? ` (${active})` : "";
  }

  function renderMarketScreen(gameData) {
    const status = marketStatus(gameData);
    const banner = document.getElementById("marketBanner");
    banner.textContent = status.open
      ? `Mercado abierto: cierra en ${status.days} ${status.days === 1 ? "día" : "días"}`
      : `Mercado cerrado: abre en ${status.days} ${status.days === 1 ? "día" : "días"}. Puedes mirar, pero no fichar.`;
    banner.classList.toggle("is-closed", !status.open);
    renderMarketList(gameData);
  }

  function showGameSection(section, options = {}) {
    const isSquad = section === "Plantilla";
    const isLeague = section === "Liga";
    const isClub = section === "Club";
    const club = document.getElementById("clubContent");
    const dashboard = document.getElementById("gameContent");
    const squad = document.getElementById("squadContent");
    const league = document.getElementById("leagueContent");
    const previousSection = currentGameSection;
    const animate = options.animate !== false && previousSection !== section;
    const sectionOrder = ["Inicio", "Plantilla", "Mercado", "Liga", "Club"];
    if (dashboard) dashboard.hidden = isSquad || isLeague || isClub;
    if (club) club.hidden = !isClub;
    if (isClub && currentGameData) renderClubScreen(currentGameData);
    if (squad) squad.hidden = !isSquad;
    const market = document.getElementById("marketContent");
    const isMarket = section === "Mercado";
    if (market) market.hidden = !isMarket;
    if (isMarket && dashboard) dashboard.hidden = true;
    if (isMarket && currentGameData) renderMarketScreen(currentGameData);
    if (league) league.hidden = !isLeague;
    gameScreen.classList.toggle("is-league-section", isLeague);
    gameScreen.classList.toggle("is-squad-section", isSquad);
    if (isSquad && currentGameData) renderSquadScreen(currentGameData);
    if (isLeague && currentGameData) renderLeagueScreen(currentGameData);
    document.querySelectorAll(".game-nav-item").forEach((item) => {
      const isActive = item.dataset.gameNav === section;
      item.classList.toggle("is-active", isActive);
      if (isActive) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    [dashboard, squad, market, league, club].forEach((element) => {
      if (element) element.classList.remove("section-enter-left", "section-enter-right");
    });
    if (animate) {
      const incoming = isMarket ? market : isSquad ? squad : isLeague ? league : isClub ? club : dashboard;
      if (incoming) {
        const direction = sectionOrder.indexOf(section) > sectionOrder.indexOf(previousSection)
          ? "right"
          : "left";
        void incoming.offsetWidth;
        incoming.classList.add(direction === "right" ? "section-enter-right" : "section-enter-left");
        clearTimeout(sectionTransitionTimer);
        sectionTransitionTimer = setTimeout(() => {
          incoming.classList.remove("section-enter-left", "section-enter-right");
        }, 340);
      }
    }
    currentGameSection = section;
    const scroll = gameScreen.querySelector(".game-scroll");
    if (scroll) scroll.scrollTop = 0;
  }

  function renderGameScreen(data) {
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    const setHtml = (id, html) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };

    setHtml("gameClubCrest", data.crestHtml);
    setText("gameClubName", data.club);
    setText("gameClubMeta", `${data.standing} · ${data.league} · ${data.matchday}`);
    setText("gameDate", data.date);
    setHtml("gameClubStadium", CLUB_STADIUMS[data.club] ? `${stadiumIcon} ${CLUB_STADIUMS[data.club]}` : "");
    setHtml("gameHomeCrest", data.homeCrestHtml);
    setText("gameHomeName", data.homeName);
    setHtml("gameAwayCrest", data.awayCrestHtml);
    setText("gameAwayName", data.awayName);
    setText("gameMatchCompetition", data.matchLeague);
    setText("gameMatchMeta", `${data.venue} · ${data.time}`);
    setText("gameTrust", `${data.trust}%`);
    setText("gameObjective", leagueObjective(data));
    setText("gameBudget", data.budget);
    setText("gameBudgetNote", data.budgetNote);

    // El aviso de plantilla usa el mismo recuento real que la pantalla Plantilla.
    const squadCount = buildSquadEntries(data).length;
    updateMarketBadge(data);
    const marketLabel = marketStatus(data).open ? "Mercado abierto" : "Mercado cerrado";
    data.notices = (data.notices || []).map((notice) => (
      notice && notice.kind === "squad"
        ? { ...notice, title: `Plantilla: ${squadCount} jugadores · ${marketLabel}` }
        : notice
    ));
    const injuredCount = absenceEntries(data, "injury").length;
    const suspendedCount = absenceEntries(data, "suspension").length;
    data.notices = data.notices.map((notice) => (
      notice && notice.kind === "injury"
        ? { ...notice, title: `Parte médico: ${injuredCount} lesionado${injuredCount === 1 ? "" : "s"} · ${suspendedCount} sancionado${suspendedCount === 1 ? "" : "s"}`, subtitle: "Ver informe médico y sanciones" }
        : notice
    ));
    const trustBar = document.getElementById("gameTrustBar");
    if (trustBar) trustBar.style.width = `${data.trust}%`;
    const trustTrack = document.getElementById("gameTrustTrack");
    if (trustTrack) trustTrack.setAttribute("aria-valuenow", String(data.trust));

    const homeForm = document.getElementById("gameHomeForm");
    if (homeForm) {
      homeForm.innerHTML = renderGameForm(data.homeForm);
      homeForm.setAttribute("aria-label", `Últimos resultados del equipo local: ${describeGameForm(data.homeForm)}`);
    }
    const awayForm = document.getElementById("gameAwayForm");
    if (awayForm) {
      awayForm.innerHTML = renderGameForm(data.awayForm);
      awayForm.setAttribute("aria-label", `Últimos resultados del equipo visitante: ${describeGameForm(data.awayForm)}`);
    }

    const notices = document.getElementById("gameNoticeList");
    if (notices) notices.innerHTML = inboxPreview(data) + data.notices.filter((notice) => notice.kind === "injury").map(renderGameNotice).join("");
    if (gamePlayButton) {
      if (data.seasonFinished) {
        gamePlayButton.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z" /></svg>
          Nueva temporada
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>`;
      } else {
        gamePlayButton.innerHTML = gamePlayDefaultMarkup;
      }
    }
  }

  function closeWizardScreens() {
    [newGameScreen, leagueScreen, clubScreen, playableScreen].forEach((screen) => {
      screen.classList.remove("is-open");
      screen.setAttribute("aria-hidden", "true");
    });
  }

  function openGameScreen(data, opener) {
    currentGameData = data;
    userClub = data.club;
    squadListView = "squad";
    currentGameSection = "Inicio";
    leagueTab = "standings";
    leagueTeamFilter = "";
    leagueCountryCode = "";
    leagueCompetitionId = "";
    leagueCupRound = null;
    leagueRoundView = null;
    leagueRankingMode = "scorers";
    currentLeagueContext = null;
    if (data.league === "LaLiga EA Sports") {
      const season = ensureLeagueSeason(data);
      syncSeasonGameData(data, season);
      financeFor(season, data);
      updateSaveSummaryFromSeason(season, data);
      saveAutosave();
    }
    const leagueSearchBox = document.getElementById("leagueSearch");
    const leagueSearchField = document.getElementById("leagueSearchInput");
    const leagueSearchButton = document.getElementById("leagueSearchToggle");
    if (leagueSearchBox) leagueSearchBox.hidden = true;
    if (leagueSearchField) leagueSearchField.value = "";
    if (leagueSearchButton) leagueSearchButton.setAttribute("aria-expanded", "false");
    gameReturnFocus = opener || document.activeElement;
    renderGameScreen(data);
    showGameSection("Inicio", { animate: false });
    closeWizardScreens();
    if (gameMenuModal.classList.contains("is-visible")) closeGameMenuModal(false);
    gameScreen.inert = false;
    menuParts.forEach((part) => {
      if (part) part.inert = true;
    });
    gameScreen.classList.add("is-open");
    gameScreen.setAttribute("aria-hidden", "false");
    const scroll = gameScreen.querySelector(".game-scroll");
    if (scroll) scroll.scrollTop = 0;
    setTimeout(() => gameScreen.focus({ preventScroll: true }), 30);
  }

  function closeGameScreen() {
    if (lineupScreen.classList.contains("is-open")) closeLineupScreen(false);
    if (gameMenuModal.classList.contains("is-visible")) closeGameMenuModal(false);
    if (leagueCountryModal && leagueCountryModal.classList.contains("is-visible")) closeLeagueCountryModal(false);
    if (leagueRankModal && leagueRankModal.classList.contains("is-visible")) closeLeagueRankingModal(false);
    gameScreen.classList.remove("is-open");
    gameScreen.setAttribute("aria-hidden", "true");
    gameScreen.inert = false;
    menuParts.forEach((part) => {
      if (part) part.inert = false;
    });
    const target = gameReturnFocus;
    gameReturnFocus = null;
    if (target && target.isConnected && target.getClientRects().length) {
      target.focus();
    } else {
      const fallback = document.getElementById("newGameQuick");
      if (fallback) fallback.focus();
    }
  }

  function openGameMenuModal() {
    if (!gameScreen.classList.contains("is-open")) return;
    gameMenuReturnFocus = document.activeElement;
    gameScreen.inert = true;
    gameMenuModal.classList.add("is-visible");
    gameMenuModal.setAttribute("aria-hidden", "false");
    setTimeout(() => gameMenuStay.focus(), 30);
  }

  function closeGameMenuModal(restoreFocus = true) {
    gameMenuModal.classList.remove("is-visible");
    gameMenuModal.setAttribute("aria-hidden", "true");
    gameScreen.inert = false;
    const target = gameMenuReturnFocus;
    gameMenuReturnFocus = null;
    if (restoreFocus && target && target.isConnected && target.getClientRects().length) {
      target.focus();
    }
  }

  function calendarLongDate(date) {
    const weekdays = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    return `${weekdays[date.getUTCDay()]} ${date.getUTCDate()} de ${CALENDAR_MONTH_NAMES[date.getUTCMonth()].toLowerCase()} de ${date.getUTCFullYear()}`;
  }

  function formatCalendarDetailDate(date) {
    return `${date.getUTCDate()} ${CALENDAR_MONTH_NAMES[date.getUTCMonth()].toLowerCase()} ${date.getUTCFullYear()}`;
  }

  function calendarMonthOrdinal(date) {
    return date.getUTCFullYear() * 12 + date.getUTCMonth();
  }

  function calendarDateFromKey(key) {
    const parts = String(key || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return new Date();
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  }

  function buildCalendarEvents(gameData) {
    const events = [];
    const club = gameData.club;
    const teamByName = new Map();
    const addMatch = (options) => {
      const homeTeam = teamByName.get(options.home) || { name: options.home, shortName: options.home, crestHtml: "" };
      const awayTeam = teamByName.get(options.away) || { name: options.away, shortName: options.away, crestHtml: "" };
      const homeGoals = Number.isFinite(Number(options.homeGoals)) && options.homeGoals !== null ? Number(options.homeGoals) : null;
      const awayGoals = Number.isFinite(Number(options.awayGoals)) && options.awayGoals !== null ? Number(options.awayGoals) : null;
      const played = Boolean(options.played) && homeGoals !== null && awayGoals !== null;
      const userIsHome = options.home === club;
      const userGoals = userIsHome ? homeGoals : awayGoals;
      const opponentGoals = userIsHome ? awayGoals : homeGoals;
      const resultClass = !played
        ? "is-upcoming"
        : userGoals > opponentGoals
          ? "is-win"
          : userGoals === opponentGoals
            ? "is-draw"
            : "is-loss";
      const opponent = userIsHome ? awayTeam : homeTeam;
      events.push({
        date: options.date,
        dateKey: calendarDateKey(options.date),
        dateLabel: formatShortSpanishDate(options.date),
        competition: options.competition,
        stage: options.stage,
        home: options.home,
        away: options.away,
        homeShort: homeTeam.shortName || homeTeam.name,
        awayShort: awayTeam.shortName || awayTeam.name,
        homeCrestHtml: homeTeam.crestHtml || "",
        awayCrestHtml: awayTeam.crestHtml || "",
        homeGoals,
        awayGoals,
        played,
        venue: userIsHome ? "Local" : "Visitante",
        opponentCrestHtml: opponent.crestHtml || "",
        opponentName: opponent.shortName || opponent.name,
        resultClass,
        resultLabel: played ? `${homeGoals}-${awayGoals}` : "vs",
        kind: options.kind
      });
    };

    if (gameData.league === "LaLiga EA Sports") {
      const season = ensureLeagueSeason(gameData);
      const meta = leagueMetaFor(gameData);
      [...leagueTeamsFor(gameData, meta), ...cupTeamEntriesFor(gameData, meta)]
        .forEach((team) => teamByName.set(team.name, team));
      season.fixtures.forEach((round, week) => {
        if (!Array.isArray(round)) return;
        const fixture = round.find((match) => match.home === club || match.away === club);
        if (!fixture) return;
        const homeGoals = fixture.homeGoals !== undefined ? fixture.homeGoals : fixture.hg;
        const awayGoals = fixture.awayGoals !== undefined ? fixture.awayGoals : fixture.ag;
        addMatch({
          date: seasonDateForWeekValue(week, season),
          competition: meta.id,
          stage: `Jornada ${week + 1}`,
          home: fixture.home,
          away: fixture.away,
          homeGoals,
          awayGoals,
          played: homeGoals !== undefined && awayGoals !== undefined,
          kind: "league"
        });
      });
      Object.values(season.cups || {}).forEach((cup) => {
        cup.rounds.forEach((round, roundIndex) => {
          if (!ensureCupRoundTies(cup, roundIndex, season)) return;
          const tie = (round.ties || []).find((item) => item.home === club || item.away === club);
          if (!tie) return;
          const legs = Array.isArray(tie.legs)
            ? tie.legs.map((leg, legIndex) => ({ leg, legIndex }))
            : [{ leg: tie, legIndex: null }];
          legs.forEach(({ leg, legIndex }) => {
            if (!leg) return;
            const week = legIndex === 1 ? round.secondLegWeek : round.week;
            if (!Number.isInteger(week)) return;
            const legLabel = round.twoLegged ? (legIndex === 1 ? "Vuelta" : "Ida") : "";
            const exactDate = leg.date || tie.date || round.date;
            addMatch({
              date: parseShortSpanishDate(exactDate) || seasonDateForWeekValue(week, season),
              competition: cup.name,
              stage: `${round.name}${legLabel ? ` · ${legLabel}` : ""}`,
              home: leg.home,
              away: leg.away,
              homeGoals: leg.hg,
              awayGoals: leg.ag,
              played: leg.hg !== undefined && leg.ag !== undefined,
              kind: "cup"
            });
          });
        });
      });
    } else {
      const context = buildLeagueContext(gameData);
      context.teamEntries.forEach((team) => teamByName.set(team.name, team));
      const anchor = parseShortSpanishDate(gameData.date) || new Date(Date.UTC(2026, 9, 17));
      context.schedule.forEach((round, index) => {
        if (!Array.isArray(round)) return;
        const fixture = round.find((match) => match.home === club || match.away === club);
        if (!fixture) return;
        const homeGoals = fixture.homeGoals !== undefined ? fixture.homeGoals : fixture.hg;
        const awayGoals = fixture.awayGoals !== undefined ? fixture.awayGoals : fixture.ag;
        addMatch({
          date: new Date(anchor.getTime() + (index + 1 - context.round) * 7 * 86400000),
          competition: context.meta.id,
          stage: `Jornada ${index + 1}`,
          home: fixture.home,
          away: fixture.away,
          homeGoals,
          awayGoals,
          played: homeGoals !== undefined && awayGoals !== undefined,
          kind: "league"
        });
      });
    }

    return events.sort((first, second) => (
      first.date - second.date
      || (first.kind === second.kind ? 0 : first.kind === "cup" ? -1 : 1)
      || first.stage.localeCompare(second.stage, "es")
    ));
  }

  // Verano: 1 jul - 1 sep. Invierno: enero.
  function isTransferWindowDay(date) {
    const month = date.getUTCMonth();
    return month === 0 || month === 6 || month === 7 || (month === 8 && date.getUTCDate() === 1);
  }

  function renderCalendarMonth() {
    if (!calendarState) return;
    const { monthDate, eventsByDate, selectedDateKey, currentDate } = calendarState;
    const year = monthDate.getUTCFullYear();
    const month = monthDate.getUTCMonth();
    if (calendarMonth) calendarMonth.textContent = `${CALENDAR_MONTH_NAMES[month]} ${year}`;
    const monthIndex = calendarMonthOrdinal(monthDate);
    if (calendarPrev) calendarPrev.disabled = monthIndex <= calendarState.minMonth;
    if (calendarNext) calendarNext.disabled = monthIndex >= calendarState.maxMonth;

    const first = new Date(Date.UTC(year, month, 1));
    const startDay = first.getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const cells = Math.ceil((startDay + daysInMonth) / 7) * 7;
    // Con 6 semanas las celdas son cuadradas, para que todos los meses midan igual.
    if (calendarGrid) calendarGrid.classList.toggle("is-six-weeks", cells > 35);
    let markup = "";
    for (let index = 0; index < cells; index += 1) {
      const dayNumber = index - startDay + 1;
      if (dayNumber < 1 || dayNumber > daysInMonth) {
        markup += '<span class="calendar-day is-outside" aria-hidden="true"></span>';
        continue;
      }
      const date = new Date(Date.UTC(year, month, dayNumber));
      const dateKey = calendarDateKey(date);
      const dayEvents = eventsByDate.get(dateKey) || [];
      const isSelected = dateKey === selectedDateKey;
      const isPast = date < currentDate;
      const classes = [
        "calendar-day",
        dayEvents.length ? "has-match" : "",
        isSelected ? "is-selected" : "",
        isPast ? "is-past" : ""
      ].filter(Boolean).join(" ");
      if (!dayEvents.length) {
        const market = isTransferWindowDay(date);
        markup += `<button class="${classes}${market ? " is-market" : ""}" type="button" data-calendar-date="${dateKey}" aria-label="${calendarLongDate(date)}. Sin eventos${market ? ", mercado abierto" : ""}." aria-pressed="${isSelected ? "true" : "false"}"><span class="calendar-day-number">${dayNumber}</span>${market ? `<span class="calendar-day-market" aria-hidden="true"><svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4 2 9l5 5v-3.500h9v-3H7zM17 10v3.500H8v3h9V20l5-5z"/></svg></span>` : ""}</button>`;
        continue;
      }
      const match = dayEvents[0];
      const isHome = match.venue === "Local";
      const countBadge = dayEvents.length > 1 ? `<span class="calendar-day-count">${dayEvents.length}</span>` : "";
      markup += `
        <button class="${classes} ${match.resultClass}" type="button" data-calendar-date="${dateKey}" aria-label="${calendarLongDate(date)}. ${match.competition}, ${match.venue.toLowerCase()} contra ${match.opponentName}${match.played ? `, ${match.resultLabel}` : ""}.${dayEvents.length > 1 ? ` ${dayEvents.length} partidos.` : ""}" aria-pressed="${isSelected ? "true" : "false"}">
          ${countBadge}
          <span class="calendar-day-venue">${isHome ? "L" : "V"}</span>
          <span class="calendar-event-crest">${match.opponentCrestHtml}</span>
          ${match.played ? `<strong class="calendar-day-score">${match.resultLabel}</strong>` : ""}
          <span class="calendar-day-competition">${seasonCompetitionLogo(match.competition)}</span>
        </button>`;
    }
    if (calendarGrid) calendarGrid.innerHTML = markup;
  }

  function renderCalendarMatchDetail(event) {
    const score = event.played ? `${event.homeGoals} - ${event.awayGoals}` : "VS";
    return `<article class="calendar-match-detail">
      <div class="calendar-match-detail-top">
        <span class="calendar-detail-date">${formatCalendarDetailDate(event.date)}</span>
        <span class="calendar-detail-meta"><strong>${event.competition}</strong><span>${event.stage}</span></span>
      </div>
      <div class="calendar-detail-teams">
        <span class="calendar-detail-team is-home">
          <span class="calendar-detail-crest">${event.homeCrestHtml}</span>
          <strong>${event.homeShort}</strong>
        </span>
        <span class="calendar-detail-score">${score}${event.played ? "<small>Final</small>" : ""}</span>
        <span class="calendar-detail-team is-away">
          <span class="calendar-detail-crest">${event.awayCrestHtml}</span>
          <strong>${event.awayShort}</strong>
        </span>
      </div>
      ${CLUB_STADIUMS[event.home] ? `<div class="calendar-detail-foot">${CLUB_STADIUMS[event.home]}</div>` : ""}
    </article>`;
  }

  function renderCalendarDetail() {
    if (!calendarDetail) return;
    if (!calendarState || !calendarState.selectedDateKey) {
      calendarDetail.innerHTML = '<div class="calendar-detail-empty">Selecciona un día con partido para ver los detalles.</div>';
      return;
    }
    const events = calendarState.eventsByDate.get(calendarState.selectedDateKey) || [];
    if (!events.length) {
      calendarDetail.innerHTML = `<article class="calendar-match-detail">
        <span class="calendar-detail-date">${formatCalendarDetailDate(new Date(calendarState.selectedDateKey))}</span>
        <div class="calendar-detail-none">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M10 13.5l4 4M14 13.5l-4 4"/></svg>
          <strong>Sin eventos</strong>
        </div>
      </article>`;
      return;
    }
    calendarDetail.innerHTML = events.map(renderCalendarMatchDetail).join("");
  }

  function selectCalendarDate(dateKey) {
    if (!calendarState) return;
    calendarState.selectedDateKey = dateKey;
    if (calendarGrid) {
      calendarGrid.querySelectorAll("[data-calendar-date]").forEach((button) => {
        const selected = button.dataset.calendarDate === dateKey;
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", selected ? "true" : "false");
      });
    }
    renderCalendarDetail();
  }

  function changeCalendarMonth(delta) {
    if (!calendarState) return;
    const monthIndex = calendarMonthOrdinal(calendarState.monthDate) + delta;
    if (monthIndex < calendarState.minMonth || monthIndex > calendarState.maxMonth) return;
    calendarState.monthDate = new Date(Date.UTC(Math.floor(monthIndex / 12), monthIndex % 12, 1));
    renderCalendarMonth();
    renderCalendarDetail();
  }

  function openCalendarModal() {
    if (!currentGameData || !calendarModal) return;
    calendarReturnFocus = document.activeElement && document.activeElement !== document.body
      ? document.activeElement
      : gameCalendarButton;
    const events = buildCalendarEvents(currentGameData);
    const eventsByDate = new Map();
    events.forEach((event) => {
      const list = eventsByDate.get(event.dateKey) || [];
      list.push(event);
      eventsByDate.set(event.dateKey, list);
    });
    const currentDate = parseShortSpanishDate(currentGameData.date) || new Date();
    let selectedDateKey = null;
    if (events.length) {
      const currentKey = calendarDateKey(currentDate);
      const upcoming = events.find((event) => event.date >= currentDate) || events[events.length - 1];
      selectedDateKey = eventsByDate.has(currentKey) ? currentKey : upcoming.dateKey;
    }
    const anchorDate = selectedDateKey ? calendarDateFromKey(selectedDateKey) : currentDate;
    const monthOrdinals = events.map((event) => calendarMonthOrdinal(event.date));
    const anchorMonth = calendarMonthOrdinal(anchorDate);
    calendarState = {
      events,
      eventsByDate,
      selectedDateKey,
      monthDate: new Date(Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth(), 1)),
      currentDate,
      minMonth: monthOrdinals.length ? Math.min(...monthOrdinals) : anchorMonth,
      maxMonth: monthOrdinals.length ? Math.max(...monthOrdinals) : anchorMonth
    };
    renderCalendarMonth();
    renderCalendarDetail();
    gameScreen.inert = true;
    calendarModal.classList.add("is-visible");
    calendarModal.setAttribute("aria-hidden", "false");
    if (gameCalendarButton) gameCalendarButton.setAttribute("aria-expanded", "true");
    setTimeout(() => {
      if (calendarClose) calendarClose.focus({ preventScroll: true });
    }, 30);
  }

  function closeCalendarModal(restoreFocus = true) {
    if (!calendarModal) return;
    calendarModal.classList.remove("is-visible");
    calendarModal.setAttribute("aria-hidden", "true");
    if (gameCalendarButton) gameCalendarButton.setAttribute("aria-expanded", "false");
    if (gameScreen.classList.contains("is-open")) gameScreen.inert = false;
    calendarState = null;
    const target = calendarReturnFocus;
    calendarReturnFocus = null;
    if (restoreFocus && target && target.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
    }
  }

  function lineupRatingClass(rating) {
    // Escala de colores por GRL (la del HTML de referencia del usuario).
    return `grl-${rating >= 91 ? 91 : rating >= 81 ? 81 : rating >= 71 ? 71 : rating >= 61 ? 61 : rating >= 41 ? 41 : 0}`;
  }

  function lineupPortrait(index) {
    const safeIndex = Number.isInteger(index) ? Math.abs(index) : 0;
    const jersey = lineupJersey[safeIndex % lineupJersey.length];
    return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${lineupBackground[safeIndex % lineupBackground.length]}" /><path d="M5 48c0-10.5 8-15 19-15s19 4.5 19 15Z" fill="${jersey}" /><path d="M18.5 34 24 43l5.5-9Z" fill="${jersey === "#ffffff" ? "#b5122a" : "#ffffff"}" opacity=".9" /><circle cx="24" cy="21" r="9" fill="${lineupSkin[safeIndex % lineupSkin.length]}" /><path d="M14.5 20c0-7 4-10.5 9.5-10.5s9.5 3.5 9.5 10.5c-2-3.5-5-5-9.5-5s-7.5 1.5-9.5 5Z" fill="${lineupHair[safeIndex % lineupHair.length]}" /><path d="M18 26.5c1.5 2.8 3.5 4.1 6 4.1s4.5-1.3 6-4.1l-1.5 4.2c-1.1 1.9-2.4 2.8-4.5 2.8s-3.4-.9-4.5-2.8Z" fill="#c88f63" opacity=".5" /></svg>`;
  }

  function playerAvatarMarkup(player, fallbackIndex) {
    const photo = player && typeof player.photo === "string" ? player.photo : "";
    if (photo) return `<img src="${photo}" alt="" loading="lazy">`;
    const index = player && Number.isInteger(player.portraitIndex) ? player.portraitIndex : fallbackIndex;
    return lineupPortrait(index);
  }

  function lineupCompetitionLogo(gameData) {
    if (gameData && gameData.competitionLogoHtml) return gameData.competitionLogoHtml;
    if (gameData && gameData.league === "LaLiga EA Sports") {
      const logo = competitionDatabase["LaLiga EA Sports"] && competitionDatabase["LaLiga EA Sports"].logo;
      if (logo) return `<img src="${logo}" alt="LaLiga EA Sports">`;
    }
    if (gameData && gameData.league === "I Liga") {
      return '<span class="lineup-competition-badge" aria-label="I Liga"><strong>1</strong><small>LIGA</small></span>';
    }
    return `<span class="lineup-competition-badge lineup-competition-badge-text">${gameData && gameData.league ? gameData.league : ""}</span>`;
  }

  function lineupStaminaBattery(stamina) {
    const value = Math.max(0, Math.min(100, Number(stamina) || 0));
    return `<span class="lineup-stamina-battery" aria-hidden="true"><i style="height: ${value}%"></i></span>`;
  }

  function lineupPlayerStatus(player) {
    if (!player) return null;
    const suspensionMatches = Math.max(0, Number(player.suspensionMatches) || 0);
    const injuryMatches = Math.max(0, Number(player.injuryMatches) || 0);
    const makeStatus = (kind, label, remaining) => {
      const detail = remaining > 0
        ? ` · ${remaining} partido${remaining === 1 ? "" : "s"}`
        : "";
      return { kind, label, title: `${label}${detail}` };
    };
    if (player.suspended || suspensionMatches > 0) {
      return makeStatus("suspension", "Sancionado", suspensionMatches);
    }
    if (player.injured || injuryMatches > 0) {
      return makeStatus("injury", "Lesionado", injuryMatches);
    }
    return null;
  }

  // En el campo manda la posición del hueco (x, y); en banquillo y reservas, la principal.
  function lineupPositionInfo(player) {
    const slot = formationSlots(currentLineupData && currentLineupData.formation)
      .find((item) => item.x === player.x && item.y === player.y);
    const position = slot ? slot.position : player.position || "MC";
    const known = [player.position, ...(player.positions || [])];
    return { position, outOfPosition: Boolean(slot && player.position && !known.includes(position)) };
  }

  function lineupPlayerAriaLabel(player) {
    const status = lineupPlayerStatus(player);
    const { position, outOfPosition } = lineupPositionInfo(player);
    return `${player.name}, ${position}${outOfPosition ? " (fuera de su posición)" : ""}, media ${player.rating}${status ? `, ${status.label.toLowerCase()}` : ""}`;
  }

  function lineupStatusIcon(kind) {
    if (kind === "suspension") {
      return '<svg viewBox="0 0 12 16" aria-hidden="true"><rect x="2" y="1" width="8" height="14" rx="1.2" fill="currentColor" /></svg>';
    }
    return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>';
  }

  function lineupPositionGroup(position) {
    return positionTagGroup(position);
  }

  function lineupPlayerInner(player, index) {
    const status = lineupPlayerStatus(player);
    const { position, outOfPosition } = lineupPositionInfo(player);
    return `
      <span class="lineup-avatar-wrap${status ? " has-status" : ""}">
        <span class="lineup-avatar">${playerAvatarMarkup(player, index)}</span>
        ${lineupStaminaBattery(player.stamina)}
        <span class="lineup-rating ${lineupRatingClass(player.rating)}">${player.rating}</span>
        ${status ? `<span class="lineup-status is-${status.kind}" title="${status.title}" aria-label="${status.title}">${lineupStatusIcon(status.kind)}</span>` : ""}
        ${player.captain ? '<span class="lineup-captain">C</span>' : ""}
        <span class="lineup-position is-${lineupPositionGroup(position)}">${position}</span>
      </span>
      <span class="lineup-player-name">${outOfPosition ? `<i class="lineup-warning" title="No sabe jugar de ${position}"><svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 1 21h22zm-1 7h2v5h-2zm0 7h2v2h-2z" fill-rule="evenodd"/></svg></i>` : ""}${formatSquadDisplayName(player.name, LINEUP_NAME_MAX_TOTAL, LINEUP_NAME_MAX_NON_SPACE)}</span>`;
  }

  function renderLineupScreen(data) {
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    const setHtml = (id, html) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };
    const scrollEl = lineupScreen.querySelector(".lineup-scroll");
    const reservesEl = document.getElementById("lineupReservesList");
    const previousScroll = scrollEl ? scrollEl.scrollTop : 0;
    const previousReservesScroll = reservesEl ? reservesEl.scrollTop : 0;

    setHtml("lineupClubCrest", data.crestHtml);
    setText("lineupClubMeta", lineupScreen.classList.contains("is-match") && matchState
      ? `Cambios ${matchState.subs + matchSubsPending()}/${MATCH_MAX_SUBS}${data.starters.some((player) => player.suspensionMatches > 0) ? " · Mueve al expulsado para elegir el hueco" : ""}`
      : `${data.clubName} · Media ${data.media}`);
    setText("lineupFormation", data.formation);
    setText("lineupPressure", data.pressure);
    setText("lineupPassing", data.passing);
    setText("lineupCaptain", data.captainName);
    setText("lineupBenchCount", String(data.bench.length));
    setText("lineupReservesCount", String((data.reservePlayers || []).length));
    const game = currentGameData;
    if (game) {
      setText("lineupHomeRank", game.homeStanding || game.standing || "—");
      setText("lineupAwayRank", game.awayStanding || "—");
      setHtml("lineupHomeCrest", game.homeCrestHtml);
      setHtml("lineupAwayCrest", game.awayCrestHtml);
      setText("lineupHomePower", String(game.homeMedia ?? game.media ?? "—"));
      setText("lineupAwayPower", String(game.awayMedia ?? game.media ?? "—"));
      setText("lineupMatchStage", game.stageLabel || game.matchday || "");
      setHtml("lineupCompetitionLogo", lineupCompetitionLogo(game));
    }

    setHtml(
      "lineupPitchPlayers",
      data.starters
        .map((player, index) => {
          // Portero, pivote y delantero centro van 2 px por encima de la
          // referencia central del campo.
          const isRaisedCenter = player.y === 50
            && [10.5, 43.5, 84].some((x) => Math.abs(player.x - x) < 0.05);
          return `<button class="lineup-player${isRaisedCenter ? " is-raised-center" : ""}" type="button" data-lineup-player="${player.name}" data-rating="${player.rating}" data-lineup-kind="starter" data-lineup-index="${index}" aria-label="${lineupPlayerAriaLabel(player)}" style="left: ${player.x}%; top: ${player.y}%">${lineupPlayerInner(player, index)}</button>`;
        })
        .join("")
    );
    setHtml(
      "lineupBenchRow",
      data.bench
        .map((player, index) => {
          return `<button class="lineup-bench-player" type="button" data-lineup-player="${player.name}" data-rating="${player.rating}" data-lineup-kind="bench" data-lineup-index="${index}" aria-label="${lineupPlayerAriaLabel(player)}">${lineupPlayerInner(player, index + 4)}</button>`;
        })
        .join("")
    );
    setHtml(
      "lineupReservesList",
      (data.reservePlayers || [])
        .map((player, index) => {
          return `<button class="lineup-bench-player lineup-reserve-player" type="button" data-lineup-player="${player.name}" data-rating="${player.rating}" data-lineup-kind="reserve" data-lineup-index="${index}" aria-label="${lineupPlayerAriaLabel(player)}">${lineupPlayerInner(player, index + 18)}</button>`;
        })
        .join("")
    );

    if (scrollEl) scrollEl.scrollTop = previousScroll;
    if (reservesEl) reservesEl.scrollTop = previousReservesScroll;
  }

  function renderCaptainPicker() {
    if (!currentLineupData || !captainList) return;
    captainList.innerHTML = currentLineupData.starters
      .map((player, index) => {
        const traits = buildGeneratedPlayerTraits(player.name, player.rating, player.position);
        const isLeader = traits.includes("liderazgo");
        return `<button class="captain-option${player.captain ? " is-active" : ""}" type="button" data-captain-index="${index}" aria-pressed="${Boolean(player.captain)}">
          <span class="captain-option-avatar">${playerAvatarMarkup(player, index)}</span>
          <span class="captain-option-copy">
            <strong>${player.name}</strong>
            <small>${player.position || "MC"} · Media ${player.rating}</small>
            ${isLeader ? '<span class="captain-option-trait">Liderazgo</span>' : ""}
          </span>
          <span class="captain-option-check" aria-hidden="true"><svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.5 17.5 4 12l2-2 3.500 3.500L18 5l2 2z"/></svg></span>
        </button>`;
      })
      .join("");
  }

  function openCaptainPicker() {
    if (!currentLineupData || !captainModal) return;
    captainReturnFocus = document.activeElement;
    renderCaptainPicker();
    captainModal.classList.add("is-visible");
    captainModal.setAttribute("aria-hidden", "false");
    setTimeout(() => {
      if (captainClose) captainClose.focus({ preventScroll: true });
    }, 30);
  }

  function closeCaptainPicker(restoreFocus = true) {
    if (!captainModal) return;
    captainModal.classList.remove("is-visible");
    captainModal.setAttribute("aria-hidden", "true");
    const target = captainReturnFocus;
    captainReturnFocus = null;
    if (restoreFocus && target && target.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
    }
  }

  function openFormationPicker() {
    if (!currentLineupData || !formationModal) return;
    formationList.innerHTML = Object.entries(FORMATIONS).map(([name, slots]) => {
      const active = currentLineupData.formation === name;
      return `<button class="captain-option${active ? " is-active" : ""}" type="button" data-formation="${name}" aria-pressed="${active}">
        <span class="captain-option-copy">
          <strong>${name}</strong>
          <small>${slots.slice(1).map((slot) => slot.position).join(" · ")}</small>
        </span>
        <span class="captain-option-check" aria-hidden="true"><svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.5 17.5 4 12l2-2 3.500 3.500L18 5l2 2z"/></svg></span>
      </button>`;
    }).join("");
    formationModal.classList.add("is-visible");
    formationModal.setAttribute("aria-hidden", "false");
  }

  function closeFormationPicker() {
    if (!formationModal) return;
    formationModal.classList.remove("is-visible");
    formationModal.setAttribute("aria-hidden", "true");
  }

  // Los mismos once, repartidos en los huecos de la nueva formación.
  function selectFormation(name) {
    const data = currentLineupData;
    if (!data || !FORMATIONS[name]) return;
    const slots = formationSlots(name);
    const picked = autoPickStarters(data.starters, slots);
    if (picked.length === data.starters.length) {
      data.formation = name;
      data.starters = picked.map((player, index) => ({ ...player, x: slots[index].x, y: slots[index].y }));
      saveCurrentLineup();
      renderLineupScreen(data);
    }
    closeFormationPicker();
  }

  function selectCaptain(index) {
    if (!currentLineupData) return;
    const player = currentLineupData.starters[index];
    if (!player) return;
    currentLineupData.starters.forEach((candidate, candidateIndex) => {
      candidate.captain = candidateIndex === index;
    });
    currentLineupData.captainName = player.name;
    saveCurrentLineup();
    renderLineupScreen(currentLineupData);
    closeCaptainPicker();
  }

  function saveCurrentLineup() {
    if (!currentGameData || !currentLineupData || lineupScreen.classList.contains("is-match")) return;
    lineupStates[currentGameData.club] = JSON.parse(JSON.stringify(currentLineupData));
    saveAutosave();
  }

  function autoSelectLineup() {
    if (!currentGameData || !currentLineupData) return;
    const data = currentLineupData;
    const pool = [...data.starters, ...data.bench, ...(data.reservePlayers || [])].filter(Boolean);
    if (!pool.length) return;
    const autoButton = document.getElementById("lineupAuto");
    const pitch = lineupScreen.querySelector(".lineup-pitch");
    [autoButton, pitch].forEach((element) => {
      if (!element) return;
      element.classList.remove("is-recalculating");
      void element.offsetWidth;
      element.classList.add("is-recalculating");
    });
    clearTimeout(autoSelectLineup.timer);
    autoSelectLineup.timer = setTimeout(() => {
      if (autoButton) autoButton.classList.remove("is-recalculating");
      if (pitch) pitch.classList.remove("is-recalculating");
    }, 700);
    const previousCaptain = data.captainName
      || (data.starters.find((player) => player.captain) || {}).name
      || "";
    // Lesionados y sancionados no se eligen: quedan en reservas.
    const selection = buildAutoLineupSelection(pool.filter((player) => !lineupPlayerStatus(player)), benchCapacityForGame(currentGameData), formationSlots(data.formation));
    selection.reservePlayers.push(...pool.filter((player) => lineupPlayerStatus(player)));
    const starters = selection.starters
      .map((player, index) => {
        const slot = formationSlots(data.formation)[index];
        if (!slot) return null;
        return { ...player, x: slot.x, y: slot.y, captain: false };
      })
      .filter(Boolean);
    selection.bench.forEach((player) => {
      delete player.x;
      delete player.y;
      player.captain = false;
    });
    selection.reservePlayers.forEach((player) => {
      delete player.x;
      delete player.y;
      player.captain = false;
    });
    const captain = starters.find((player) => player.name === previousCaptain) || starters[0] || null;
    starters.forEach((player) => {
      player.captain = Boolean(captain && player.name === captain.name);
    });
    data.starters = starters;
    data.bench = selection.bench;
    data.reservePlayers = selection.reservePlayers;
    data.reserves = selection.reservePlayers.length;
    data.captainName = captain ? captain.name : "";
    ensureSquadNumbers(data);
    saveCurrentLineup();
    renderLineupScreen(data);
  }

  function lineupPlayersByKind(kind) {
    if (!currentLineupData) return null;
    if (kind === "starter") return currentLineupData.starters;
    if (kind === "bench") return currentLineupData.bench;
    if (kind === "reserve") {
      if (!Array.isArray(currentLineupData.reservePlayers)) currentLineupData.reservePlayers = [];
      return currentLineupData.reservePlayers;
    }
    return null;
  }

  function swapLineupPlayers(selected, target) {
    if (!currentLineupData) return;
    const data = currentLineupData;
    const selectedList = lineupPlayersByKind(selected.kind);
    const targetList = lineupPlayersByKind(target.kind);
    if (!selectedList || !targetList) return;
    if (lineupScreen.classList.contains("is-match")) {
      const error = matchSwapError(selected, target);
      if (error) {
        showToast(error);
        return;
      }
    }
    const first = selectedList[selected.index];
    const second = targetList[target.index];
    if (!first || !second) return;

    if (selected.kind === "starter" && target.kind === "starter") {
      [first.x, second.x] = [second.x, first.x];
      [first.y, second.y] = [second.y, first.y];
    } else if (selected.kind !== "starter" && target.kind !== "starter") {
      selectedList[selected.index] = second;
      targetList[target.index] = first;
      [first, second].forEach((player) => {
        player.captain = false;
        delete player.x;
        delete player.y;
      });
    } else {
      const starterIndex = selected.kind === "starter" ? selected.index : target.index;
      const otherList = selected.kind === "starter" ? targetList : selectedList;
      const otherIndex = selected.kind === "starter" ? target.index : selected.index;
      const starter = data.starters[starterIndex];
      const otherPlayer = otherList[otherIndex];
      if (!starter || !otherPlayer) return;

      otherPlayer.x = starter.x;
      otherPlayer.y = starter.y;
      if (starter.captain) {
        starter.captain = false;
        otherPlayer.captain = true;
        data.captainName = otherPlayer.name;
      } else {
        otherPlayer.captain = false;
      }
      delete starter.x;
      delete starter.y;
      starter.captain = false;
      data.starters[starterIndex] = otherPlayer;
      otherList[otherIndex] = starter;
    }

    saveCurrentLineup();
    renderLineupScreen(data);
  }

  function lineupPlayerFromEvent(event) {
    const eventTarget = event.target;
    if (!eventTarget || !eventTarget.closest) return null;
    const player = eventTarget.closest("[data-lineup-player]");
    if (!player || !player.closest("#lineupPitchPlayers, #lineupBenchRow, #lineupReservesList")) return null;
    return player;
  }

  function setLineupDropTarget(target) {
    if (!lineupDrag || lineupDrag.target === target) return;
    if (lineupDrag.target) lineupDrag.target.classList.remove("is-drop-target");
    lineupDrag.target = target;
    if (target) target.classList.add("is-drop-target");
  }

  function updateLineupDropTarget(event) {
    if (!lineupDrag) return;
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    const target = hit && hit.closest ? hit.closest("[data-lineup-player]") : null;
    if (!target || target === lineupDrag.source || !target.closest("#lineupPitchPlayers, #lineupBenchRow, #lineupReservesList")) {
      setLineupDropTarget(null);
      return;
    }
    setLineupDropTarget(target);
  }

  function cleanupLineupDrag() {
    if (!lineupDrag) return;
    const state = lineupDrag;
    lineupDrag = null;
    if (state.ghost) state.ghost.remove();
    if (state.source) {
      state.source.classList.remove("is-dragging");
      state.source.removeAttribute("aria-grabbed");
    }
    if (state.target) state.target.classList.remove("is-drop-target");
    document.body.classList.remove("is-dragging-lineup");
    window.removeEventListener("pointermove", moveLineupDrag);
    window.removeEventListener("pointerup", endLineupDrag);
    window.removeEventListener("pointercancel", cancelLineupDrag);
  }

  function startLineupDragVisual() {
    if (!lineupDrag || lineupDrag.started) return;
    lineupDrag.started = true;
    const source = lineupDrag.source;
    const rect = source.getBoundingClientRect();
    source.classList.add("is-dragging");
    source.setAttribute("aria-grabbed", "true");
    document.body.classList.add("is-dragging-lineup");
    const ghost = document.createElement("div");
    ghost.className = "lineup-drag-ghost";
    ghost.innerHTML = source.innerHTML;
    ghost.style.width = `${rect.width}px`;
    document.body.appendChild(ghost);
    lineupDrag.ghost = ghost;
  }

  function moveLineupDrag(event) {
    if (!lineupDrag || event.pointerId !== lineupDrag.pointerId) return;
    const dx = event.clientX - lineupDrag.startX;
    const dy = event.clientY - lineupDrag.startY;
    if (!lineupDrag.started && Math.hypot(dx, dy) < 6) return;
    if (!lineupDrag.started) startLineupDragVisual();
    event.preventDefault();
    lineupDrag.ghost.style.left = `${event.clientX}px`;
    lineupDrag.ghost.style.top = `${event.clientY}px`;
    updateLineupDropTarget(event);
  }

  function endLineupDrag(event) {
    if (!lineupDrag || event.pointerId !== lineupDrag.pointerId) return;
    const state = lineupDrag;
    if (!state.started) {
      cleanupLineupDrag();
      return;
    }
    event.preventDefault();
    updateLineupDropTarget(event);
    const target = state.target;
    const targetKind = target ? target.dataset.lineupKind : null;
    const targetIndex = target ? Number(target.dataset.lineupIndex) : NaN;
    suppressLineupClickUntil = performance.now() + 350;
    cleanupLineupDrag();
    if (target && targetKind && Number.isInteger(targetIndex)) {
      swapLineupPlayers(
        { kind: state.kind, index: state.index },
        { kind: targetKind, index: targetIndex }
      );
    }
  }

  function cancelLineupDrag(event) {
    if (!lineupDrag || event.pointerId !== lineupDrag.pointerId) return;
    cleanupLineupDrag();
  }

  function beginLineupDrag(event) {
    if (lineupDrag) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const source = lineupPlayerFromEvent(event);
    if (!source) return;
    lineupDrag = {
      pointerId: event.pointerId,
      source,
      startX: event.clientX,
      startY: event.clientY,
      kind: source.dataset.lineupKind,
      index: Number(source.dataset.lineupIndex),
      started: false,
      ghost: null,
      target: null
    };
    window.addEventListener("pointermove", moveLineupDrag, { passive: false });
    window.addEventListener("pointerup", endLineupDrag);
    window.addEventListener("pointercancel", cancelLineupDrag);
  }

  function openLineupScreen(matchLineup) {
    if (!currentGameData) return;
    clearTimeout(lineupCloseTimer);
    lineupCloseTimer = null;
    lineupScreen.classList.remove("is-closing");
    lineupReturnFocus = document.activeElement;
    currentLineupData = lineupScreen.classList.contains("is-match") ? matchLineup : buildLineupData(currentGameData);
    renderLineupScreen(currentLineupData);
    gameScreen.inert = true;
    lineupScreen.classList.add("is-open");
    lineupScreen.setAttribute("aria-hidden", "false");
    const scroll = lineupScreen.querySelector(".lineup-scroll");
    if (scroll) scroll.scrollTop = 0;
    const reserves = document.getElementById("lineupReservesList");
    if (reserves) reserves.scrollTop = 0;
    setTimeout(() => lineupScreen.focus({ preventScroll: true }), 30);
  }

  function closeLineupScreen(animate = true) {
    if (lineupScreen.classList.contains("is-match")) {
      if (matchState && currentLineupData) {
        applyMatchLineup();
        matchState.paused = matchState.wasPaused;
      }
      lineupScreen.classList.remove("is-open", "is-match");
      lineupScreen.setAttribute("aria-hidden", "true");
      currentLineupData = null;
      cleanupLineupDrag();
      return;
    }
    if (!lineupScreen.classList.contains("is-open")) return;
    if (lineupCloseTimer) {
      if (animate) return;
      clearTimeout(lineupCloseTimer);
      lineupCloseTimer = null;
    }
    if (captainModal && captainModal.classList.contains("is-visible")) closeCaptainPicker(false);
    closeFormationPicker();
    const target = lineupReturnFocus;
    lineupReturnFocus = null;
    currentLineupData = null;
    const finish = () => {
      lineupScreen.classList.remove("is-open", "is-closing");
      lineupScreen.setAttribute("aria-hidden", "true");
      gameScreen.inert = false;
      if (target && target.isConnected && target.getClientRects().length) target.focus();
    };
    clearTimeout(lineupCloseTimer);
    lineupCloseTimer = null;
    if (!animate) {
      finish();
      return;
    }
    lineupScreen.classList.add("is-closing");
    lineupScreen.setAttribute("aria-hidden", "true");
    lineupCloseTimer = setTimeout(() => {
      lineupCloseTimer = null;
      finish();
    }, 280);
  }

  function buildHeadToHead(game) {
    if (!game) return null;
    const ourIsHome = game.venue !== "Visitante";
    const ourName = game.club || (ourIsHome ? game.homeName : game.awayName);
    const opponentName = ourIsHome ? game.awayName : game.homeName;
    const season = game.seasonEngine ? ensureLeagueSeason(game) : null;
    const ourCrest = (ourIsHome ? game.homeCrestHtml : game.awayCrestHtml) || game.crestHtml || "";
    const opponentCrest = (ourIsHome ? game.awayCrestHtml : game.homeCrestHtml) || "";
    const matches = ((season && season.matchLog) || [])
      .filter((match) => [match.homeName, match.awayName].includes(opponentName))
      .map((match) => {
        const ourHome = match.homeName === ourName;
        const ourGoals = ourHome ? match.homeScore : match.awayScore;
        const opponentGoals = ourHome ? match.awayScore : match.homeScore;
        return {
          outcome: ourGoals > opponentGoals ? "W" : ourGoals < opponentGoals ? "L" : "D",
          ourGoals,
          opponentGoals,
          homeGoals: match.homeScore,
          awayGoals: match.awayScore,
          homeName: match.homeName,
          awayName: match.awayName,
          homeCrest: ourHome ? ourCrest : opponentCrest,
          awayCrest: ourHome ? opponentCrest : ourCrest,
          meta: [match.competition, match.stage, match.dateLabel].filter(Boolean).join(" · ")
        };
      })
      .reverse();
    return {
      ourName,
      opponentName,
      ourCrest,
      opponentCrest,
      matches,
      wins: matches.filter((match) => match.outcome === "W").length,
      draws: matches.filter((match) => match.outcome === "D").length,
      losses: matches.filter((match) => match.outcome === "L").length,
      goalsFor: matches.reduce((total, match) => total + match.ourGoals, 0),
      goalsAgainst: matches.reduce((total, match) => total + match.opponentGoals, 0)
    };
  }

  function renderHeadToHead(game) {
    const data = buildHeadToHead(game);
    if (!data) return;
    if (h2hTitle) h2hTitle.textContent = `${data.ourName} vs ${data.opponentName}`;
    if (h2hTotal) h2hTotal.textContent = String(data.matches.length);
    if (h2hSummary) {
      const recordLabels = {
        wins: data.wins === 1 ? "Victoria" : "Victorias",
        draws: data.draws === 1 ? "Empate" : "Empates",
        losses: data.losses === 1 ? "Derrota" : "Derrotas",
        goalsFor: data.goalsFor === 1 ? "Gol a favor" : "Goles a favor",
        goalsAgainst: data.goalsAgainst === 1 ? "Gol en contra" : "Goles en contra",
        matches: data.matches.length === 1 ? "Partido" : "Partidos"
      };
      h2hSummary.innerHTML = `
        <div class="h2h-summary-teams">
          <div class="h2h-summary-team">
            <span class="h2h-summary-crest">${data.ourCrest}</span>
            <strong>${data.ourName}</strong>
          </div>
          <span class="h2h-summary-vs">VS</span>
          <div class="h2h-summary-team">
            <span class="h2h-summary-crest">${data.opponentCrest}</span>
            <strong>${data.opponentName}</strong>
          </div>
        </div>
        <div class="h2h-balance" aria-hidden="true">
          <span class="is-win" style="flex: ${data.wins}"></span>
          <span class="is-draw" style="flex: ${data.draws}"></span>
          <span class="is-loss" style="flex: ${data.losses}"></span>
        </div>
        <div class="h2h-record">
          <div class="h2h-record-item is-win"><strong>${data.wins}</strong><small>${recordLabels.wins}</small></div>
          <div class="h2h-record-item is-draw"><strong>${data.draws}</strong><small>${recordLabels.draws}</small></div>
          <div class="h2h-record-item is-loss"><strong>${data.losses}</strong><small>${recordLabels.losses}</small></div>
        </div>
        <div class="h2h-goals">
          <div class="h2h-goal-stat"><strong>${data.goalsFor}</strong><small>${recordLabels.goalsFor}</small></div>
          <div class="h2h-goal-stat"><strong>${data.goalsAgainst}</strong><small>${recordLabels.goalsAgainst}</small></div>
          <div class="h2h-goal-stat"><strong>${data.matches.length}</strong><small>${recordLabels.matches}</small></div>
        </div>`;
    }
    if (h2hList) {
      const outcomeInfo = {
        W: { letter: "G", label: "Victoria", className: "is-win" },
        D: { letter: "E", label: "Empate", className: "is-draw" },
        L: { letter: "P", label: "Derrota", className: "is-loss" }
      };
      h2hList.innerHTML = data.matches
        .map((match) => {
          const info = outcomeInfo[match.outcome];
          return `
            <div class="h2h-match">
              <span class="h2h-outcome ${info.className}" aria-label="${info.label}">${info.letter}</span>
              <div class="h2h-match-main">
                <div class="h2h-match-teams">
                  <span class="h2h-mini-crest">${match.homeCrest}</span>
                  <strong class="h2h-match-team">${match.homeName}</strong>
                  <span class="h2h-match-score">${match.homeGoals} - ${match.awayGoals}</span>
                  <strong class="h2h-match-team">${match.awayName}</strong>
                  <span class="h2h-mini-crest">${match.awayCrest}</span>
                </div>
                <span class="h2h-match-meta">${match.meta}</span>
              </div>
            </div>`;
        })
        .join("");
      if (!data.matches.length) h2hList.innerHTML = '<p class="player-empty">Sin datos: aún no os habéis enfrentado en tu partida.</p>';
    }
  }

  function openHeadToHead() {
    if (!currentGameData) return;
    h2hReturnFocus = document.activeElement;
    renderHeadToHead(currentGameData);
    if (h2hListWrap) h2hListWrap.scrollTop = 0;
    if (lineupScreen.classList.contains("is-open")) lineupScreen.inert = true;
    h2hModal.classList.add("is-visible");
    h2hModal.setAttribute("aria-hidden", "false");
    setTimeout(() => h2hClose.focus({ preventScroll: true }), 30);
  }

  function closeHeadToHead(restoreFocus = true) {
    h2hModal.classList.remove("is-visible");
    h2hModal.setAttribute("aria-hidden", "true");
    if (lineupScreen.classList.contains("is-open")) lineupScreen.inert = false;
    const target = h2hReturnFocus;
    h2hReturnFocus = null;
    if (restoreFocus && target && target.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
    }
  }

  function startNextSeason() {
    if (!currentGameData) return;
    const previousSeason = ensureLeagueSeason(currentGameData);
    if (!previousSeason.finished) return;
    if (lineupScreen.classList.contains("is-open")) closeLineupScreen(false);
    const meta = leagueMetaFor(currentGameData);
    const teamEntries = leagueTeamsFor(currentGameData, meta);
    const previousTable = seasonTableRows(previousSeason, teamEntries);
    const seedNames = [];
    const addSeed = (name) => {
      if (name && !seedNames.includes(name)) seedNames.push(name);
    };
    previousTable.slice(0, 2).forEach((row) => addSeed(row.name));
    const cup = previousSeason.cups && previousSeason.cups["Copa del Rey"];
    const finalRound = cup && cup.rounds[cup.rounds.length - 1];
    const finalTie = finalRound && Array.isArray(finalRound.ties) ? finalRound.ties[0] : null;
    if (finalTie) {
      const champion = cup.champ || finalTie.w;
      const runnerUp = champion === finalTie.home ? finalTie.away : finalTie.home;
      addSeed(champion);
      addSeed(runnerUp);
    }
    previousTable.forEach((row) => addSeed(row.name));
    const nextSeason = createLeagueSeason(currentGameData, seedNames.slice(0, 4));
    const seasonYear = String(previousSeason.season || "").match(/(\d{4})\/(\d{2})/);
    if (seasonYear) {
      const startYear = Number(seasonYear[1]) + 1;
      nextSeason.season = `${startYear}/${String((startYear + 1) % 100).padStart(2, "0")}`;
    }
    const training = trainingFor(ensureLeagueSeason(currentGameData), currentGameData.club);
    nextSeason.training = training;
    nextSeason.world = closeSeasonWorld(ensureLeagueSeason(currentGameData));
    marketPool = { club: "", list: [] };
    nextSeason.stadium = stadiumFor(ensureLeagueSeason(currentGameData), currentGameData.club);
    const finance = financeFor(ensureLeagueSeason(currentGameData), currentGameData);
    nextSeason.finance = { base: finance.base, shift: finance.shift, version: finance.version, ledger: [] };
    const inbox = ensureLeagueSeason(currentGameData);
    nextSeason.inbox = (inbox.inbox || []).filter((item) => item.status !== "pending");
    nextSeason.inboxSeq = inbox.inboxSeq || 0;
    nextSeason.matchLog = previousSeason.matchLog || [];
    const trophies = seasonTrophies(previousSeason, currentGameData);
    const squadValues = new Map((getLaLigaSquad(currentGameData) || []).map((player) => [player.name, Number(player.value) || 0]));
    Object.entries(playerStates).forEach(([key, state]) => {
      if (!key.startsWith(`${currentGameData.club}|`) || !state?.stats?.matches) return;
      const name = key.slice(currentGameData.club.length + 1);
      state.history = [...(state.history || []), {
        season: previousSeason.season,
        year: Number(String(previousSeason.season).slice(0, 4)) || 2026,
        competition: currentGameData.league,
        club: currentGameData.club,
        matches: state.stats.matches,
        goals: state.stats.goals,
        assists: state.stats.assists,
        value: squadValues.get(name) || 0
      }];
      state.titles = [...trophies, ...(state.titles || [])];
      delete state.log;
    });
    seasonStates[seasonStateKey(currentGameData)] = nextSeason;
    Object.keys(playerStates).forEach((key) => {
      if (!key.startsWith(`${currentGameData.club}|`) || !playerStates[key]) return;
      delete playerStates[key].injuryMatches;
      delete playerStates[key].suspensionMatches;
      delete playerStates[key].stats;
      delete playerStates[key].loanOffer;
      if (playerStates[key].dev) Object.assign(playerStates[key].dev, { net: 0, matches: 0, goals: 0 });
      if (!playerStates[key].loanedByUser) return;
      if (playerStates[key].loanSeasons > 1) playerStates[key].loanSeasons -= 1;
      else returnLoanedPlayer(currentGameData, key.slice(currentGameData.club.length + 1));
    });
    leagueTab = "standings";
    leagueCompetitionId = "LaLiga EA Sports";
    leagueCupRound = null;
    leagueRoundView = null;
    syncSeasonGameData(currentGameData, nextSeason);
    updateSaveSummaryFromSeason(nextSeason, currentGameData);
    const save = saves.find((item) => item.club === currentGameData.club && item.source === "new");
    if (save) save.season = `Temporada ${Number(nextSeason.season.slice(0, 4))}`;
    saveAutosave();
    if (gameScreen.classList.contains("is-open")) {
      renderGameScreen(currentGameData);
      if (currentGameSection === "Liga") renderLeagueScreen(currentGameData);
    }
    showToast(`Nueva temporada ${nextSeason.season} · Clasificación a cero`);
  }

  function startMatch() {
    if (!currentGameData) return;
    if (currentGameData.seasonFinished) {
      startNextSeason();
      return;
    }
    if (matchModal && matchModal.classList.contains("is-visible")) return;
    const lineup = buildLineupData(currentGameData);
    const unavailable = (lineup.starters || []).find((player) => lineupPlayerStatus(player));
    if (unavailable) {
      // Se abre la alineación, donde se ve quién está lesionado o sancionado.
      if (!lineupScreen.classList.contains("is-open")) openLineupScreen();
      return;
    }
    if (lineupScreen.classList.contains("is-open")) closeLineupScreen(false);
    openMatchSimulation();
  }

  // Los avisos flotantes están desactivados a petición del usuario.
  function showToast() {}

  function openNewGameScreen(opener) {
    const active = document.activeElement;
    newGameReturnFocus = active && active !== document.body
      ? active
      : (opener || document.getElementById("newGameQuick"));
    newGameScreen.classList.add("is-open");
    newGameScreen.setAttribute("aria-hidden", "false");
    leagueScreen.classList.remove("is-open");
    leagueScreen.setAttribute("aria-hidden", "true");
    clubScreen.classList.remove("is-open");
    clubScreen.setAttribute("aria-hidden", "true");
    playableScreen.classList.remove("is-open");
    playableScreen.setAttribute("aria-hidden", "true");
    menuParts.forEach((part) => {
      if (part) part.inert = true;
    });
    const subContent = newGameScreen.querySelector(".sub-content");
    if (subContent) subContent.scrollTop = 0;
    setTimeout(() => document.getElementById("newGameBackTop").focus(), 30);
  }

  function closeNewGameScreen() {
    newGameScreen.classList.remove("is-open");
    newGameScreen.setAttribute("aria-hidden", "true");
    leagueScreen.classList.remove("is-open");
    leagueScreen.setAttribute("aria-hidden", "true");
    clubScreen.classList.remove("is-open");
    clubScreen.setAttribute("aria-hidden", "true");
    playableScreen.classList.remove("is-open");
    playableScreen.setAttribute("aria-hidden", "true");
    menuParts.forEach((part) => {
      if (part) part.inert = false;
    });
    if (newGameReturnFocus && newGameReturnFocus.isConnected) {
      newGameReturnFocus.focus();
    }
  }

  function openLeagueScreen() {
    newGameScreen.classList.remove("is-open");
    newGameScreen.setAttribute("aria-hidden", "true");
    leagueScreen.classList.add("is-open");
    leagueScreen.setAttribute("aria-hidden", "false");
    clubScreen.classList.remove("is-open");
    clubScreen.setAttribute("aria-hidden", "true");
    playableScreen.classList.remove("is-open");
    playableScreen.setAttribute("aria-hidden", "true");
    const subContent = leagueScreen.querySelector(".sub-content");
    if (subContent) subContent.scrollTop = 0;
    setTimeout(() => document.getElementById("leagueBackTop").focus(), 30);
  }

  function backToDatabaseStep() {
    leagueScreen.classList.remove("is-open");
    leagueScreen.setAttribute("aria-hidden", "true");
    newGameScreen.classList.add("is-open");
    newGameScreen.setAttribute("aria-hidden", "false");
    clubScreen.classList.remove("is-open");
    clubScreen.setAttribute("aria-hidden", "true");
    playableScreen.classList.remove("is-open");
    playableScreen.setAttribute("aria-hidden", "true");
    setTimeout(() => document.getElementById("newGameContinue").focus(), 30);
  }

  function openClubScreen() {
    leagueScreen.classList.remove("is-open");
    leagueScreen.setAttribute("aria-hidden", "true");
    clubScreen.classList.add("is-open");
    clubScreen.setAttribute("aria-hidden", "false");
    playableScreen.classList.remove("is-open");
    playableScreen.setAttribute("aria-hidden", "true");
    const subContent = clubScreen.querySelector(".sub-content");
    if (subContent) subContent.scrollTop = 0;
    setTimeout(() => document.getElementById("clubBackTop").focus(), 30);
  }

  function backToLeagueStep() {
    clubScreen.classList.remove("is-open");
    clubScreen.setAttribute("aria-hidden", "true");
    leagueScreen.classList.add("is-open");
    leagueScreen.setAttribute("aria-hidden", "false");
    setTimeout(() => document.getElementById("leagueContinue").focus(), 30);
  }

  function openPlayableScreen() {
    clubScreen.classList.remove("is-open");
    clubScreen.setAttribute("aria-hidden", "true");
    playableScreen.classList.add("is-open");
    playableScreen.setAttribute("aria-hidden", "false");
    updateTeamSummary();
    updateLeagueSummary();
    const listWrap = playableScreen.querySelector(".leagues-list-wrap");
    if (listWrap) listWrap.scrollTop = 0;
    setTimeout(() => document.getElementById("playableBackTop").focus(), 30);
  }

  function backToClubStep() {
    playableScreen.classList.remove("is-open");
    playableScreen.setAttribute("aria-hidden", "true");
    clubScreen.classList.add("is-open");
    clubScreen.setAttribute("aria-hidden", "false");
    setTimeout(() => document.getElementById("clubContinue").focus(), 30);
  }

  function goTo(index, behavior) {
    const target = Math.max(0, Math.min(slideCount - 1, index));
    const card = cards[target];
    const left = card.offsetLeft - (cardsEl.clientWidth - card.offsetWidth) / 2;
    cardsEl.scrollTo({ left, behavior: behavior || "smooth" });
    setActive(target);
  }

  function setActive(index) {
    active = index;
    pageNow.textContent = index + 1;
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === slideCount - 1;
  }

  function detectActive() {
    const center = cardsEl.scrollLeft + cardsEl.clientWidth / 2;
    let closest = 0;
    let min = Infinity;
    cards.forEach((card, i) => {
      const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
      if (d < min) {
        min = d;
        closest = i;
      }
    });
    if (closest !== active) setActive(closest);
  }

  cardsEl.addEventListener("scroll", () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = null;
      detectActive();
    });
  }, { passive: true });

  cardsEl.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(active - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(active + 1);
    }
  });

  prevBtn.addEventListener("click", () => goTo(active - 1));
  nextBtn.addEventListener("click", () => goTo(active + 1));
  dotsEl.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-dot]");
    if (dot) goTo(Number(dot.dataset.dot));
  });
  /* ---------- Borrar partida ---------- */
  let pendingDeleteIndex = null;

  function openDeleteModal(index) {
    const save = saves[index];
    if (!save) return;
    pendingDeleteIndex = index;
    deleteClubName.textContent = save.club;
    deleteModal.classList.add("is-visible");
    deleteModal.setAttribute("aria-hidden", "false");
    setTimeout(() => document.getElementById("deleteCancel").focus(), 30);
  }

  function closeDeleteModal() {
    pendingDeleteIndex = null;
    deleteModal.classList.remove("is-visible");
    deleteModal.setAttribute("aria-hidden", "true");
  }

  function deletePendingSave() {
    if (pendingDeleteIndex === null) return;
    const index = pendingDeleteIndex;
    const removed = saves[index];
    if (!removed) {
      closeDeleteModal();
      return;
    }
    if (index < active) active -= 1;
    saves.splice(index, 1);
    delete lineupStates[removed.club];
    Object.keys(playerStates).forEach((key) => {
      if (key.startsWith(`${removed.club}|`)) delete playerStates[key];
    });
    closeDeleteModal();
    renderCarousel();
    const nextIndex = Math.min(active, slideCount - 1);
    setActive(nextIndex);
    requestAnimationFrame(() => goTo(nextIndex, "auto"));
    saveAutosave();
    showToast(`Partida eliminada: ${removed.club}`);
  }

  document.getElementById("deleteCancel").addEventListener("click", closeDeleteModal);
  document.getElementById("deleteConfirm").addEventListener("click", deletePendingSave);
  document.getElementById("deleteBackdrop").addEventListener("click", closeDeleteModal);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (infoModal.classList.contains("is-visible")) {
      closeInfoModal();
      event.stopImmediatePropagation();
      return;
    }
    if (traitTooltip && traitTooltip.classList.contains("is-visible")) {
      hideTraitTooltip();
      event.stopImmediatePropagation();
      return;
    }
    if (calendarModal && calendarModal.classList.contains("is-visible")) {
      closeCalendarModal();
      event.stopImmediatePropagation();
      return;
    }
    if (leagueCountryModal && leagueCountryModal.classList.contains("is-visible")) {
      closeLeagueCountryModal();
      event.stopImmediatePropagation();
      return;
    }
    if (leagueRankModal && leagueRankModal.classList.contains("is-visible")) {
      closeLeagueRankingModal();
      event.stopImmediatePropagation();
      return;
    }
    if (matchModal && matchModal.classList.contains("is-visible")) {
      closeMatchModal();
      event.stopImmediatePropagation();
      return;
    }
    if (playerModal && playerModal.classList.contains("is-visible")) {
      if (bonusSheet && !bonusSheet.hidden) closeContractBonusModal();
      else if (contractSheet && !contractSheet.hidden) closeContractView();
      else closePlayerModal();
      event.stopImmediatePropagation();
      return;
    }
    if (h2hModal.classList.contains("is-visible")) {
      closeHeadToHead();
      event.stopImmediatePropagation();
      return;
    }
    if (gameMenuModal.classList.contains("is-visible")) {
      closeGameMenuModal();
      event.stopImmediatePropagation();
      return;
    }
    if (deleteModal.classList.contains("is-visible")) closeDeleteModal();
  });

  /* ---------- Acciones ---------- */
  cardsEl.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "start") {
      openNewGameScreen(button);
      return;
    }
    if (action === "import") {
      pickImportFile();
      return;
    }
    if (action === "delete") {
      openDeleteModal(Number(button.dataset.index));
      return;
    }

    const save = saves[Number(button.dataset.index)];
    if (action === "continue") {
      openGameScreen(buildGameDataForSave(save), button);
    } else if (action === "export") {
      exportSave(save);
    }
  });

  /* ---------- Importar y exportar partidas ---------- */
  function exportSave(save) {
    const prefix = `${save.club}|`;
    const data = {
      app: "supermanager",
      version: 1,
      save,
      lineup: lineupStates[save.club] || null,
      season: seasonStates[save.club] || null,
      players: Object.fromEntries(Object.entries(playerStates).filter(([key]) => key.startsWith(prefix)))
    };
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    link.download = `supermanager-${save.club.replace(/\s+/g, "-").toLowerCase()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    showToast(`Partida exportada: ${save.club}`);
  }

  function importSaveText(text) {
    let data = null;
    try {
      // El archivo acaba pintado con innerHTML: ningún texto puede traer marcado.
      data = JSON.parse(text, (key, value) => {
        if (/[<>"]/.test(key) || (typeof value === "string" && /[<>"]/.test(value))) throw new Error("marcado");
        return value;
      });
    } catch (error) {
      data = null;
    }
    const club = data && data.app === "supermanager" && data.version === 1 && data.save && data.save.club;
    const teamIndex = teams.findIndex((team) => team.name === club);
    if (teamIndex < 0) {
      showToast("El archivo no es una partida válida de SuperManager");
      return;
    }
    const existing = saves.findIndex((item) => item.club === club);
    if (existing >= 0 && !window.confirm(`Ya tienes una partida con el ${club}. ¿Sustituirla por la del archivo?`)) return;
    const team = teams[teamIndex];
    const save = {
      ...data.save,
      club,
      teamIndex,
      source: "new",
      crest: { logo: team.logo, primary: "#0f7c58", secondary: "#ffffff", initials: club.slice(0, 2).toUpperCase() }
    };
    const index = existing >= 0 ? existing : saves.length;
    saves[index] = save;
    delete lineupStates[club];
    delete seasonStates[club];
    Object.keys(playerStates).forEach((key) => {
      if (key.startsWith(`${club}|`)) delete playerStates[key];
    });
    if (data.lineup) lineupStates[club] = data.lineup;
    if (data.season) seasonStates[club] = data.season;
    Object.entries(data.players || {}).forEach(([key, state]) => {
      if (key.startsWith(`${club}|`)) playerStates[key] = state;
    });
    saveAutosave();
    renderCarousel();
    setActive(index);
    requestAnimationFrame(() => goTo(index, "auto"));
    showToast(`Partida importada: ${club}`);
  }

  function pickImportFile() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (file) file.text().then(importSaveText, () => showToast("No se pudo leer el archivo"));
    });
    input.click();
  }

  /* ---------- Hojas emergentes: cesiones e informe médico ---------- */
  const infoModal = document.getElementById("infoModal");
  const infoTitle = document.getElementById("infoTitle");
  const infoBody = document.getElementById("infoBody");

  function openInfoModal(title, html) {
    if (title !== "Bandeja de entrada") infoModal.classList.remove("is-inbox");
    infoTitle.textContent = title;
    infoBody.innerHTML = html;
    infoModal.classList.add("is-visible");
    infoModal.setAttribute("aria-hidden", "false");
  }

  function closeInfoModal() {
    infoModal.classList.remove("is-visible");
    infoModal.setAttribute("aria-hidden", "true");
  }

  const INJURY_REASONS = [
    ["Sobrecarga muscular", "Molestias por fatiga que aconsejan descanso."],
    ["Esguince de tobillo", "Torcedura con daño leve en los ligamentos."],
    ["Rotura fibrilar", "Lesión muscular que requiere recuperación progresiva."]
  ];
  const SUSPENSION_REASONS = [
    ["Juego brusco grave", "Entrada o disputa del balón con fuerza excesiva que pone en peligro al rival."],
    ["Doble amonestación", "Segunda tarjeta amarilla en el mismo partido."],
    ["Ocasión manifiesta de gol", "Falta que impide una ocasión clara del rival."]
  ];
  const CROSS_ICON = '<svg class="medical-icon is-cross" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>';
  const RED_CARD_ICON = '<svg class="medical-icon is-red" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2"/></svg>';
  const YELLOW_CARDS_ICON = '<svg class="medical-icon is-yellow" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="11" height="16" rx="2" opacity=".6"/><rect x="9" y="6" width="11" height="16" rx="2"/></svg>';

  function absenceEntries(gameData, kind) {
    return buildSquadEntries(gameData)
      .map((player) => {
        const state = playerStates[`${gameData.club}|${player.name}`] || {};
        const left = Number(state[`${kind}Matches`]) || 0;
        return left > 0 ? { ...player, absenceLeft: left, absenceTotal: Math.max(left, Number(state[`${kind}Total`]) || left) } : null;
      })
      .filter(Boolean)
      .sort(compareSquadEntries);
  }

  function formatAbsenceDays(days) {
    const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
    const months = Math.floor(days / 30);
    const weeks = Math.floor((days % 30) / 7);
    const rest = (days % 30) % 7;
    const parts = [
      months && plural(months, "mes", "meses"),
      weeks && plural(weeks, "semana", "semanas"),
      rest && plural(rest, "día", "días")
    ].filter(Boolean);
    const last = parts.pop();
    const text = parts.length ? `${parts.join(", ")} y ${last}` : last;
    return months || weeks ? `${text} (${plural(days, "día", "días")})` : text;
  }

  function absencesMarkup(gameData, today, clickable) {
    const upcoming = buildCalendarEvents(gameData).filter((event) => !event.played && event.date >= today);
    let index = 0;
    return [["injury", "Lesionados", CROSS_ICON], ["suspension", "Sancionados", RED_CARD_ICON]].map(([kind, label, icon]) => {
      const reasons = kind === "injury" ? INJURY_REASONS : SUSPENSION_REASONS;
      const cards = absenceEntries(gameData, kind).map((player) => {
        const { absenceLeft: left, absenceTotal: total } = player;
        const [reason, text] = reasons[hashText(player.name) % reasons.length];
        const reasonIcon = kind === "injury" ? CROSS_ICON : reason === "Doble amonestación" ? YELLOW_CARDS_ICON : RED_CARD_ICON;
        // Alta: el primer partido que ya no se pierde.
        const comeback = upcoming[left];
        const days = comeback ? Math.round((comeback.date - today) / 86400000) : left * 7;
        const remaining = kind === "injury"
          ? `Baja: ${formatAbsenceDays(days)}`
          : `${left} partido${left === 1 ? "" : "s"} de sanción`;
        return `
          <article class="absence-card">
            ${clickable ? `<button class="squad-row-link" type="button" data-squad-player="${index++}" aria-label="Ver ficha de ${player.name}"></button>` : ""}
            <header>
              <span class="lineup-avatar-wrap squad-avatar-wrap">
                <span class="lineup-avatar">${playerAvatarMarkup(player)}</span>
                <span class="squad-number" aria-label="Dorsal ${player.number}">${player.number}</span>
              </span>
              <strong>${player.name}</strong>
            </header>
            <h5>${reasonIcon}${reason}</h5>
            <p>${text}</p>
            <span class="absence-time">${remaining}</span>
            <progress value="${total - left}" max="${total}" aria-label="Recuperación"></progress>
          </article>`;
      }).join("");
      return `<h4 class="squad-group">${icon}${label}</h4>${cards || `<div class="squad-empty">Sin jugadores ${label.toLowerCase()}</div>`}`;
    }).join("");
  }

  const LOAN_MIN_SQUAD = 16;
  const OFFER_MAX_TRIES = 3;
  const LOAN_DURATIONS = { half: ["Media temporada", 0.5], season: ["Hasta final de temporada", 1], two: ["2 temporadas", 2] };
  const inboxOpen = new Set();
  const lineIcon = (path) => `<svg class="inbox-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const INBOX_ICONS = {
    welcome: lineIcon('<path d="M3 9l9-6 9 6v11H3z"/><path d="M3 9l9 6 9-6"/>'),
    loan: lineIcon('<path d="M7 4 3 8l4 4M3 8h13M17 12l4 4-4 4M21 16H8"/>'),
    transfer: lineIcon('<path d="M3 7h18v12H3z"/><circle cx="12" cy="13" r="3"/>'),
    injury: lineIcon('<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'),
    training: lineIcon('<path d="M2 10v4M22 10v4M5 8v8M19 8v8M5 12h14"/>'),
    suspension: lineIcon('<rect x="6" y="3" width="12" height="18" rx="2"/>'),
    board: lineIcon('<path d="M4 21V5h10v16M14 10h6v11M2 21h20M8 9h2M8 13h2"/>'),
    trash: lineIcon('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')
  };
  const euros = (value) => `€${Math.round(value).toLocaleString("en-US")}`;

  function addMessage(season, data, message) {
    season.inboxSeq = (season.inboxSeq || 0) + 1;
    season.inbox.unshift({ id: season.inboxSeq, date: data.date || "", read: false, ...message });
  }

  function inboxFor(data) {
    if (!data || !data.seasonEngine) return null;
    const season = ensureLeagueSeason(data);
    if (!season.inbox) {
      season.inbox = [];
      addMessage(season, data, {
        kind: "welcome",
        title: "Bienvenido",
        from: `Directiva ${data.club}`,
        text: `Te damos la bienvenida al ${data.club}. Aquí te llegarán las ofertas, el parte médico, las sanciones y nuestros mensajes.`
      });
    }
    // Ofertas guardadas antes de que existiera la bandeja.
    Object.keys(playerStates).forEach((key) => {
      const offer = key.startsWith(`${data.club}|`) && playerStates[key] && playerStates[key].loanOffer;
      if (!offer) return;
      addOffer(season, data, "loan", key.slice(data.club.length + 1), offer.from, offer.fee);
      delete playerStates[key].loanOffer;
    });
    return season;
  }

  function addOffer(season, data, kind, player, from, fee) {
    addMessage(season, data, {
      kind, player, from, fee, duration: "season", share: 0, tries: 0, status: "pending",
      title: kind === "loan" ? "Oferta de cesión" : "Oferta de traspaso"
    });
  }

  const pendingOffers = (season) => season.inbox.filter((item) => item.status === "pending");

  /* ----- Qué clubes pueden pedir a un jugador ----- */
  // Rivales directos: entre ellos no hay ofertas.
  const RIVALRIES = [["Real Madrid", "FC Barcelona"], ["Real Madrid", "Atlético de Madrid"], ["Sevilla", "Real Betis"],
    ["Athletic Club", "Real Sociedad"], ["FC Barcelona", "Espanyol"], ["Valencia", "Levante"], ["RC Deportivo", "Celta de Vigo"]];
  const areRivals = (first, second) => RIVALRIES.some((pair) => pair.includes(first) && pair.includes(second));
  // Posiciones sin hueco propio en la formación pasan a la más parecida.
  const OFFER_SLOT = { MCO: ["MC"], MC: ["MCD"], MCD: ["MC"], MI: ["EI"], MD: ["ED"], EI: ["MI"], ED: ["MD"], LI: ["MI"], LD: ["MD"] };
  const offerSlot = (position, slots) => [position, ...(OFFER_SLOT[position] || [])]
    .find((code) => slots.some((item) => item.position === code)) || position;
  const LOWER_CLUB_MAX_RATING = 72;
  const LOWER_CLUB_MAX_SALARY = 20000;

  function buyerProfiles(gameData) {
    // El Athletic queda fuera: solo ficha futbolistas vascos y los datos no lo indican.
    return teams.filter((team) => team.name !== gameData.club && team.name !== "Athletic Club" && !areRivals(team.name, gameData.club)).map((team) => {
      const data = { ...gameData, club: team.name, dbKey: team.dbKey };
      const squad = (getLaLigaSquadByKey(team.dbKey) || []).map((raw) => buildSquadProfile(normalizeRealPlayer(raw), data));
      return {
        name: team.name,
        media: team.media,
        // Tope de traspaso: su presupuesto de fichajes
        maxFee: transferBudget(team.name),
        maxSalary: Math.max(0, ...squad.map((player) => Number(player.salary) || 0)) * 1.25,
        squad
      };
    });
  }

  // Nivel del peor titular en esa posición (0 si no tiene suficientes).
  function starterLevel(buyer, position) {
    const slots = formationSlots(clubPlan(buyer.name)[3]);
    const slot = offerSlot(position, slots);
    const needed = slots.filter((item) => item.position === slot).length;
    const ratings = buyer.squad.filter((player) => offerSlot(player.position, slots) === slot)
      .map((player) => player.rating).sort((first, second) => second - first);
    return ratings[needed - 1] || 0;
  }

  // Traspaso: le mejora el once, no le queda grande y puede pagarlo.
  const transferBuyers = (buyers, player) => buyers.filter((buyer) => (
    player.rating > starterLevel(buyer, player.position)
    && player.rating <= buyer.media + 8
    && player.value * 0.85 <= buyer.maxFee
    && player.salary <= buyer.maxSalary
  ));

  // Cesión: va a jugar y es de su nivel; los de categorías inferiores, solo para jugadores modestos.
  function loanBuyers(buyers, player) {
    const league = buyers.filter((buyer) => (
      player.rating >= starterLevel(buyer, player.position) - 2
      && player.rating <= buyer.media + 5
      && player.salary <= buyer.maxSalary
    )).map((buyer) => buyer.name);
    const lower = player.rating <= LOWER_CLUB_MAX_RATING && player.salary <= LOWER_CLUB_MAX_SALARY
      ? Object.keys(SPANISH_LOWER_CRESTS).filter((name) => !teams.some((team) => team.name === name))
      : [];
    return [...league, ...lower];
  }

  function maybeCreateOffer(gameData) {
    if (!gameData || !gameData.usesRealSquad) return;
    const season = inboxFor(gameData);
    const date = parseShortSpanishDate(gameData.date);
    if (!season || !date || !isTransferWindowDay(date) || pendingOffers(season).length >= 2) return;
    const squad = buildSquadEntries(gameData);
    if (squad.length <= LOAN_MIN_SQUAD) return;
    const busy = new Set(pendingOffers(season).map((item) => item.player));
    const free = squad.filter((player) => !player.loanedInFrom && !busy.has(player.name));
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const buyers = buyerProfiles(gameData);
    const wanted = (list, find) => list.map((player) => ({ player, clubs: find(buyers, player) })).filter((item) => item.clubs.length);
    const sellable = wanted(free.filter((player) => player.transferListed), transferBuyers);
    if (Math.random() < (sellable.length ? 0.5 : 0.1)) {
      const found = pick(sellable.length ? sellable : wanted(free, transferBuyers));
      if (!found) return;
      const buyer = pick(found.clubs);
      const amount = Math.min(buyer.maxFee, found.player.value * (0.85 + Math.random() * 0.35));
      addOffer(season, gameData, "transfer", found.player.name, buyer.name, Math.max(50000, Math.floor(amount / 10000) * 10000));
    } else {
      const listed = wanted(free.filter((player) => player.cedible), loanBuyers);
      const pool = listed.length ? listed : wanted(free.filter((player) => player.age <= 21), loanBuyers);
      if (!pool.length || Math.random() >= (listed.length ? 0.6 : 0.2)) return;
      const found = pick(pool);
      addOffer(season, gameData, "loan", found.player.name, pick(found.clubs), Math.max(10000, Math.round(found.player.value * (0.02 + Math.random() * 0.03) / 1000) * 1000));
    }
    saveAutosave();
  }

  // Parte médico, sanciones y, cada 5 jornadas, la directiva.
  function notifyAfterMatch(simulation) {
    const season = inboxFor(currentGameData);
    if (!season) return;
    const add = (kind, title, from, text) => addMessage(season, currentGameData, { kind, title, from, text });
    (simulation.injuredPlayers || []).forEach((item) => add("injury", "Parte médico", "Servicios médicos",
      `${item.name} se ha lesionado y estará de baja ${item.matches} partido${item.matches === 1 ? "" : "s"}.`));
    (simulation.suspendedPlayers || []).forEach((item) => add("suspension", "Sanción", "Comité de competición",
      `${item.name} queda sancionado ${item.matches} partido${item.matches === 1 ? "" : "s"}.`));
    if (season.week && season.week % 5 === 0 && season.boardWeek !== season.week) {
      season.boardWeek = season.week;
      const trust = Number(currentGameData.trust) || 0;
      add("board", "Mensaje de la directiva", `Directiva ${currentGameData.club}`,
        `${trust >= 75 ? "Estamos muy satisfechos con tu trabajo." : trust >= 60 ? "Vas por buen camino, pero esperamos más." : "Nos preocupa la marcha del equipo."} Confianza actual: ${trust}%.`);
    }
    saveAutosave();
  }

  function loanWageCost(data) {
    const prefix = `${data.club}|`;
    return Math.round(buildLoanedOutEntries(data).reduce((sum, player) => (
      sum + player.salary * (Number((playerStates[prefix + player.name] || {}).wageShare) || 0) / 100
    ), 0));
  }

  // Al volver de una cesión, recupera su sitio en reservas si la alineación guardada ya no lo tiene.
  function returnLoanedPlayer(data, name) {
    const state = playerStates[`${data.club}|${name}`];
    if (!state) return;
    ["loanedByUser", "loanedOutTo", "wageShare", "loanUntilWeek", "loanSeasons"].forEach((field) => delete state[field]);
    marketPool = { club: "", list: [] };
    const stored = lineupStates[data.club];
    const raw = (getLaLigaSquad(data) || []).find((player) => player.name === name);
    if (!stored || !raw) return;
    const all = [...(stored.starters || []), ...(stored.bench || []), ...(stored.reservePlayers || [])];
    if (!all.some((player) => player && player.name === name)) (stored.reservePlayers || (stored.reservePlayers = [])).push(normalizeRealPlayer(raw));
  }

  function returnFinishedLoans(data, week) {
    Object.keys(playerStates).forEach((key) => {
      const state = playerStates[key];
      if (key.startsWith(`${data.club}|`) && state && state.loanedByUser && state.loanUntilWeek && week >= state.loanUntilWeek) {
        returnLoanedPlayer(data, key.slice(data.club.length + 1));
      }
    });
  }

  function offerText(item) {
    return item.kind === "loan"
      ? `Queremos incorporar a ${item.player} cedido (${LOAN_DURATIONS[item.duration][0].toLowerCase()}) por ${euros(item.fee)}. Nosotros pagamos el ${100 - item.share}% de su sueldo.`
      : `Nos complace comunicar nuestra propuesta formal para adquirir a ${item.player} por ${euros(item.fee)}.`;
  }

  function offerMarkup(item) {
    const player = buildSquadEntries(currentGameData).find((entry) => entry.name === item.player);
    const card = player ? `<div class="inbox-player">
      <span class="medical-avatar">${playerAvatarMarkup(player, 0)}</span>
      <span><strong>${player.name}</strong><small>${player.position} · ${player.age} años · Media ${player.rating}</small>
      <small>Valor ${euros(player.value)} · ${euros(player.salary)}/sem</small></span>
    </div>` : "";
    const done = item.status !== "pending";
    const field = (label, control) => `<label>${label}${control}</label>`;
    const select = (label, name, options, current) => {
      const chosen = options.find(([value]) => String(value) === String(current)) || options[0];
      return `<div class="inbox-field"><span>${label}</span><div class="inbox-select">
        <input type="hidden" name="${name}" value="${chosen[0]}">
        <button type="button" class="inbox-select-toggle" data-inbox-act="dropdown" aria-expanded="false"><span>${chosen[1]}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
        <div class="inbox-fold"><div class="inbox-options">${options.map(([value, text]) => `<button type="button" data-inbox-act="option" data-value="${value}" aria-pressed="${String(value) === String(chosen[0])}">${text}</button>`).join("")}</div></div>
      </div></div>`;
    };
    const form = `<div class="inbox-fold inbox-counter-fold"><form class="inbox-counter">
      ${field(item.kind === "loan" ? "Precio de la cesión (€)" : "Precio de venta (€)", `<input name="fee" type="number" min="0" step="1000" inputmode="numeric" value="${item.fee}">`)}
      ${item.kind === "loan" ? select("Duración", "duration", Object.entries(LOAN_DURATIONS).map(([key, value]) => [key, value[0]]), item.duration)
        + select("Sueldo que pagas tú", "share", [0, 25, 50, 75, 100].map((n) => [n, `${n}% (el club paga ${100 - n}%)`]), item.share) : ""}
      <button type="button" class="is-counter" data-inbox-act="send">Enviar propuesta</button>
    </form></div>`;
    return `${card}
      ${item.reply ? `<p class="inbox-reply">${item.reply}</p>` : ""}
      ${done ? `<p class="inbox-result is-${item.status}">${item.status === "accepted" ? "Propuesta aceptada" : "Propuesta rechazada"}</p>` : `
      <div class="inbox-actions">
        <button type="button" class="is-reject" data-inbox-act="reject">Rechazar</button>
        <button type="button" class="is-counter" data-inbox-act="counter"${item.tries >= OFFER_MAX_TRIES ? " disabled" : ""}>Contraofertar</button>
        <button type="button" class="is-accept" data-inbox-act="accept">Aceptar</button>
      </div>${form}`}`;
  }

  function inboxMarkup(season) {
    const rows = season.inbox.map((item) => `
      <div class="inbox-item${item.read ? "" : " is-unread"}${inboxOpen.has(item.id) ? " is-open" : ""}" data-inbox-id="${item.id}">
        <div class="inbox-head" role="button" tabindex="0" data-inbox-act="open" aria-expanded="${inboxOpen.has(item.id)}">
          ${INBOX_ICONS[item.kind]}
          <span class="inbox-title"><strong>${item.title}</strong><small>${item.date}</small></span>
          ${item.player ? `<span class="inbox-from"><i>${buildClubCrestMarkup(item.from, currentGameData, hashText(item.from), 0)}</i>${item.from}</span>` : ""}
          <button type="button" class="inbox-delete" data-inbox-act="delete" aria-label="Borrar mensaje">${INBOX_ICONS.trash}</button>
        </div>
        <div class="inbox-fold"><div><div class="inbox-body">
          <p class="inbox-sender">${item.player ? `Gerencia ${item.from}` : item.from}</p>
          <p>${item.player ? offerText(item) : item.text}</p>
          ${item.player ? offerMarkup(item) : ""}
        </div></div></div>
      </div>`).join("");
    return `<div class="inbox">
      ${season.inbox.length ? `<button type="button" class="inbox-clear" data-inbox-act="clear">${INBOX_ICONS.trash} Borrar todo</button>` : ""}
      ${rows || '<p class="inbox-empty">No tienes mensajes.</p>'}
    </div>`;
  }

  function openInbox(id) {
    const season = currentGameData && inboxFor(currentGameData);
    if (!season) return;
    inboxOpen.clear();
    const item = season.inbox.find((entry) => entry.id === id);
    if (item) {
      inboxOpen.add(id);
      item.read = true;
    }
    infoModal.classList.add("is-inbox");
    openInfoModal("Bandeja de entrada", inboxMarkup(season));
    if (item) renderGameScreen(currentGameData);
    saveAutosave();
  }

  function inboxPreview(data) {
    const season = inboxFor(data);
    const unread = season ? season.inbox.filter((item) => !item.read).length : 0;
    const badge = document.getElementById("gameNoticeCount");
    if (badge) {
      badge.textContent = String(unread);
      badge.hidden = !unread;
    }
    if (!season) return "";
    if (!season.inbox.length) return '<p class="inbox-empty">No tienes mensajes.</p>';
    return season.inbox.slice(0, 3).map((item) => `
      <button type="button" class="game-notice inbox-preview${item.read ? "" : " is-unread"}" data-inbox-open="${item.id}">
        <span class="game-notice-icon is-squad">${INBOX_ICONS[item.kind]}</span>
        <span class="game-notice-copy"><strong>${item.title}</strong><span>${item.player ? `${item.player} · ${item.from}` : item.from} · ${item.date}</span></span>
      </button>`).join("");
  }

  function acceptOffer(season, item) {
    const squad = buildSquadEntries(currentGameData);
    if (!squad.some((player) => player.name === item.player)) {
      item.status = "rejected";
      item.reply = "El jugador ya no está disponible.";
      return;
    }
    if (squad.length <= LOAN_MIN_SQUAD) {
      item.reply = `No puedes quedarte con menos de ${LOAN_MIN_SQUAD} jugadores.`;
      return;
    }
    const key = `${currentGameData.club}|${item.player}`;
    const state = playerStates[key] || (playerStates[key] = {});
    state.cedible = false;
    state.transferListed = false;
    delete state.listed;
    state.loanIncome = (Number(state.loanIncome) || 0) + item.fee;
    if (item.kind === "loan") {
      state.loanedByUser = true;
      state.loanedOutTo = item.from;
      state.wageShare = item.share;
      if (item.duration === "half") state.loanUntilWeek = season.week + Math.ceil(season.fixtures.length / 2);
      if (item.duration === "two") state.loanSeasons = 2;
    } else {
      state.sold = true;
      state.soldTo = item.from;
    }
    const budget = budgetValue(currentGameData) + item.fee;
    currentGameData.budget = `€${budget.toLocaleString("en-US")}`;
    addLedger(season, currentGameData, "sales", item.fee, `${item.player}, ${item.kind === "loan" ? "cedido" : "vendido"} al ${item.from}`);
    item.status = "accepted";
    item.reply = "";
    marketPool = { club: "", list: [] };
    // Las demás ofertas por el mismo jugador dejan de valer.
    pendingOffers(season).filter((other) => other.player === item.player).forEach((other) => { other.status = "rejected"; });
    showToast(`${item.player} se marcha ${item.kind === "loan" ? "cedido " : ""}al ${item.from}`);
  }

  // El club responde al momento: acepta, rechaza o propone otra cifra.
  function sendCounter(season, item, form) {
    const fee = Math.max(0, Math.round(Number(form.elements.fee.value) || 0));
    const player = buildSquadEntries(currentGameData).find((entry) => entry.name === item.player);
    if (!player) return;
    item.tries += 1;
    // Margen que está dispuesto a subir este club (fijo para cada oferta).
    const stretch = 1.05 + (hashText(`${item.from}|${item.player}|${item.id}`) % 31) / 100;
    const loan = item.kind === "loan";
    const duration = loan ? form.elements.duration.value : "season";
    const share = loan ? Number(form.elements.share.value) : 0;
    const years = LOAN_DURATIONS[duration][1];
    const wagesFor = (percent) => player.salary * 52 * years * (1 - percent / 100);
    item.base = item.base || { fee: item.fee, wages: loan ? player.salary * 52 : 0 };
    let limit = (item.base.fee + item.base.wages) * stretch * (loan ? years * (duration === "two" ? 0.9 : 1) : 1);
    const club = teams.find((team) => team.name === item.from);
    if (!loan && club) limit = Math.min(limit, Math.max(item.base.fee, transferBudget(item.from)));
    const cost = fee + (loan ? wagesFor(share) : 0);
    if (cost <= limit) {
      Object.assign(item, { fee, duration, share });
      acceptOffer(season, item);
      if (item.status === "accepted") item.reply = `El ${item.from} acepta tu propuesta.`;
    } else if (cost <= limit * 1.3) {
      let newShare = share;
      while (loan && newShare < 100 && wagesFor(newShare) > limit) newShare += 25;
      const newFee = Math.max(0, Math.floor((limit - (loan ? wagesFor(newShare) : 0)) / 1000) * 1000);
      Object.assign(item, { fee: newFee, duration, share: newShare });
      item.reply = `El ${item.from} propone otras condiciones: ${euros(newFee)}${loan ? `, ${LOAN_DURATIONS[duration][0].toLowerCase()} y pagas tú el ${newShare}% del sueldo` : ""}.`;
    } else {
      item.reply = `El ${item.from} rechaza tu propuesta. Mantiene su oferta inicial.`;
    }
    if (item.status === "pending" && item.tries >= OFFER_MAX_TRIES) item.reply += " Es su última palabra.";
  }

  function handleInbox(button) {
    const season = inboxFor(currentGameData);
    if (!season) return;
    const action = button.dataset.inboxAct;
    if (action === "clear") {
      if (!window.confirm("¿Borrar todos los mensajes? Las ofertas sin responder quedarán rechazadas.")) return;
      season.inbox = [];
    } else {
      const row = button.closest("[data-inbox-id]");
      const item = season.inbox.find((entry) => entry.id === Number(row.dataset.inboxId));
      if (!item) return;
      if (action === "open") {
        const open = !row.classList.contains("is-open");
        row.classList.toggle("is-open", open);
        button.setAttribute("aria-expanded", String(open));
        if (open) inboxOpen.add(item.id);
        else inboxOpen.delete(item.id);
        if (open && !item.read) {
          item.read = true;
          row.classList.remove("is-unread");
          saveAutosave();
          renderGameScreen(currentGameData);
        }
        return;
      }
      if (action === "dropdown" || action === "option") {
        const box = button.closest(".inbox-select");
        const open = action === "dropdown" && !box.classList.contains("is-open");
        row.querySelectorAll(".inbox-select").forEach((other) => other.classList.remove("is-open"));
        box.classList.toggle("is-open", open);
        box.querySelector(".inbox-select-toggle").setAttribute("aria-expanded", String(open));
        if (action === "option") {
          box.querySelector("input").value = button.dataset.value;
          box.querySelector(".inbox-select-toggle span").textContent = button.textContent;
          box.querySelectorAll("[data-value]").forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
        }
        return;
      }
      if (action === "delete") season.inbox = season.inbox.filter((entry) => entry !== item);
      else if (action === "counter") {
        const fold = row.querySelector(".inbox-counter-fold");
        const open = fold.classList.toggle("is-open");
        if (open) setTimeout(() => fold.scrollIntoView({ block: "nearest", behavior: "smooth" }), 260);
        return;
      } else if (action === "reject") {
        item.status = "rejected";
        item.reply = "";
      } else if (action === "accept") acceptOffer(season, item);
      else if (action === "send") sendCounter(season, item, row.querySelector(".inbox-counter"));
    }
    const scroll = infoBody.querySelector(".inbox").scrollTop;
    infoBody.innerHTML = inboxMarkup(season);
    infoBody.querySelector(".inbox").scrollTop = scroll;
    saveAutosave();
    renderGameScreen(currentGameData);
    renderSquadScreen(currentGameData);
  }

  function openAbsences() {
    showGameSection("Plantilla");
    setSquadView("absences");
  }

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-medical]")) openAbsences();
    const opener = event.target.closest("[data-inbox-open]");
    if (opener) openInbox(Number(opener.dataset.inboxOpen));
    const action = event.target.closest("[data-inbox-act]");
    if (action) {
      event.preventDefault();
      handleInbox(action);
    }
  });
  document.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches("div[data-medical]")) {
      event.preventDefault();
      openAbsences();
    }
  });
  infoBody.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".inbox-head")) {
      event.preventDefault();
      handleInbox(event.target);
    }
  });
  document.getElementById("infoClose").addEventListener("click", closeInfoModal);
  document.getElementById("infoBackdrop").addEventListener("click", closeInfoModal);

  // Acciones rápidas
  document.getElementById("newGameQuick").addEventListener("click", (event) => {
    openNewGameScreen(event.currentTarget);
  });
  document.getElementById("importQuick").addEventListener("click", pickImportFile);

  // Pantalla de nueva partida
  document.getElementById("newGameBackTop").addEventListener("click", closeNewGameScreen);
  document.getElementById("newGameBack").addEventListener("click", closeNewGameScreen);
  document.getElementById("newGameContinue").addEventListener("click", openLeagueScreen);
  document.getElementById("customDb").addEventListener("click", () => {
    showToast("Crear o importar base de datos…");
  });
  document.getElementById("officialDb").addEventListener("click", () => {
    showToast("Base de datos seleccionada: Temporada Actual 2026/27");
  });

  // Paso 2: país y liga
  document.getElementById("leagueBackTop").addEventListener("click", backToDatabaseStep);
  document.getElementById("leagueBack").addEventListener("click", backToDatabaseStep);
  document.getElementById("leagueContinue").addEventListener("click", openClubScreen);

  const competitionPills = Array.from(document.querySelectorAll(".competition-pill"));
  competitionPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      competitionPills.forEach((item) => item.classList.toggle("is-active", item === pill));
      document.getElementById("competitionDesc").textContent = pill.dataset.desc;
    });
  });

  // Paso 3: club y perfil
  document.getElementById("clubBackTop").addEventListener("click", backToLeagueStep);
  document.getElementById("clubBack").addEventListener("click", backToLeagueStep);
  document.getElementById("clubContinue").addEventListener("click", openPlayableScreen);
  document.getElementById("playableBackTop").addEventListener("click", backToClubStep);
  document.getElementById("playableBack").addEventListener("click", backToClubStep);
  document.getElementById("startCareer").addEventListener("click", (event) => {
    const team = teams[selectedTeamIndex] || teams[0];
    const saveIndex = createSaveForTeam(team, selectedTeamIndex);
    const save = saves[saveIndex];
    openGameScreen(buildGameDataForSave(save), event.currentTarget);
  });
  document.getElementById("gameLineup").addEventListener("click", openLineupScreen);
  document.getElementById("gamePlay").addEventListener("click", startMatch);
  lineupMatchInfo.addEventListener("click", openHeadToHead);
  h2hBackdrop.addEventListener("click", () => closeHeadToHead());
  h2hClose.addEventListener("click", () => closeHeadToHead());
  document.getElementById("lineupBack").addEventListener("click", closeLineupScreen);
  document.getElementById("lineupPlay").addEventListener("click", startMatch);
  document.getElementById("lineupAuto").addEventListener("click", autoSelectLineup);
  document.querySelectorAll("[data-lineup-chip]").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (chip.dataset.lineupChip === "Formación") {
        openFormationPicker();
        return;
      }
      if (chip.dataset.lineupChip === "Capitán") {
        openCaptainPicker();
        return;
      }
      showToast(`${chip.dataset.lineupChip} · selector próximamente`);
    });
  });
  if (captainClose) captainClose.addEventListener("click", () => closeCaptainPicker());
  if (captainBackdrop) captainBackdrop.addEventListener("click", () => closeCaptainPicker());
  if (captainList) {
    captainList.addEventListener("click", (event) => {
      const option = event.target.closest("[data-captain-index]");
      if (!option) return;
      selectCaptain(Number(option.dataset.captainIndex));
    });
  }
  lineupScreen.addEventListener("pointerdown", beginLineupDrag);
  // Sin esto el navegador arrastra la foto (arrastre nativo) y cancela el del jugador.
  lineupScreen.addEventListener("dragstart", (event) => event.preventDefault());
  ["lineupPitchPlayers", "lineupBenchRow", "lineupReservesList"].forEach((id) => {
    document.getElementById(id).addEventListener("click", (event) => {
      if (performance.now() < suppressLineupClickUntil) return;
      const player = event.target.closest("[data-lineup-player]");
      if (!player) return;
      const index = getCurrentSquadEntries(currentGameData).findIndex((entry) => entry.name === player.dataset.lineupPlayer);
      if (index >= 0) openPlayerModal(index, player);
    });
  });
  if (gameCalendarButton) gameCalendarButton.addEventListener("click", openCalendarModal);
  if (calendarClose) calendarClose.addEventListener("click", () => closeCalendarModal());
  if (calendarBackdrop) calendarBackdrop.addEventListener("click", () => closeCalendarModal());
  document.getElementById("teamPageClose").addEventListener("click", closeTeamPage);
  document.getElementById("teamPageToggle").addEventListener("click", (event) => {
    const button = event.target.closest("[data-team-view]");
    if (!button) return;
    teamPage.view = button.dataset.teamView;
    renderTeamPageList();
  });
  document.getElementById("teamPageColumns").addEventListener("click", (event) => {
    const button = event.target.closest("[data-squad-sort]");
    if (!button) return;
    setSquadSort(button.dataset.squadSort);
    renderTeamPageList();
  });
  document.getElementById("teamPageBackdrop").addEventListener("click", closeTeamPage);
  document.addEventListener("click", (event) => {
    const target = event.target.closest ? event.target.closest("[data-team-page]") : null;
    if (target) openTeamPage(target.dataset.teamPage);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.getElementById("teamPageModal").classList.contains("is-visible")) closeTeamPage();
    else if ((event.key === "Enter" || event.key === " ") && event.target.dataset && event.target.dataset.teamPage) {
      event.preventDefault();
      openTeamPage(event.target.dataset.teamPage);
    }
  });
  if (calendarPrev) calendarPrev.addEventListener("click", () => changeCalendarMonth(-1));
  if (calendarNext) calendarNext.addEventListener("click", () => changeCalendarMonth(1));
  if (calendarGrid) {
    calendarGrid.addEventListener("click", (event) => {
      const dayButton = event.target.closest ? event.target.closest("[data-calendar-date]") : null;
      if (!dayButton) return;
      selectCalendarDate(dayButton.dataset.calendarDate);
    });
  }
  document.getElementById("gameOptions").addEventListener("click", openGameMenuModal);
  gameMenuStay.addEventListener("click", () => closeGameMenuModal());
  gameMenuBackdrop.addEventListener("click", () => closeGameMenuModal());
  gameMenuExit.addEventListener("click", () => {
    closeGameMenuModal(false);
    closeGameScreen();
  });
  document.querySelectorAll(".game-nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      const section = item.dataset.gameNav;
      showGameSection(section);
    });
  });

  const marketSearch = document.getElementById("marketSearch");
  if (marketSearch) {
    marketSearch.addEventListener("input", () => {
      marketQuery = marketSearch.value;
      marketPage = 0;
      if (currentGameData) renderMarketList(currentGameData);
    });
  }
  const marketListEl = document.getElementById("marketList");
  if (marketListEl) marketListEl.addEventListener("click", (event) => {
    const row = event.target.closest("[data-squad-player]");
    if (row) openMarketPlayer(Number(row.dataset.squadPlayer), row);
  });
  const marketFilterModal = document.getElementById("marketFilterModal");
  if (marketFilterModal) {
    marketFilterModal.addEventListener("click", (event) => {
      const target = event.target.closest("button, .captain-backdrop, .market-sheet");
      if (!target) return;
      if (target.matches(".market-sheet")) {
        if (event.target === target) { showMarketSheet(""); renderMarketFilters(); }
      } else if (target.matches(".captain-backdrop") || target.id === "marketFilterClose") setMarketFilters(false);
      else if (target.id === "marketCountryOpen") showMarketSheet("country");
      else if (target.id === "marketTraitOpen") showMarketSheet("trait");
      else if (target.hasAttribute("data-sheet-close")) { showMarketSheet(""); renderMarketFilters(); }
      else if (target.hasAttribute("data-country")) {
        marketDraft.country = target.dataset.country;
        showMarketSheet("");
        renderMarketFilters();
      } else if (target.hasAttribute("data-trait-filter")) {
        const id = target.dataset.traitFilter;
        const on = !marketDraft.traits.includes(id);
        marketDraft.traits = on ? [...marketDraft.traits, id] : marketDraft.traits.filter((item) => item !== id);
        target.setAttribute("aria-pressed", String(on));
      } else if (target.id === "marketStar") {
        marketDraft.followed = !marketDraft.followed;
        target.setAttribute("aria-checked", String(marketDraft.followed));
      } else if (target.id === "marketFilterReset") {
        marketDraft = { ...MARKET_NO_FILTERS };
        renderMarketFilters();
      } else if (target.id === "marketFilterApply") {
        marketFilters = { ...marketDraft };
        marketPage = 0;
        setMarketFilters(false);
        renderMarketList(currentGameData);
      } else if (target.dataset.filter) {
        marketDraft[target.dataset.filter] = target.dataset.value;
        target.parentElement.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button === target)));
      }
    });
    marketFilterModal.addEventListener("input", (event) => {
      const { range, end } = event.target.dataset;
      if (!range) return;
      const other = marketDraft[range + (end === "Min" ? "Max" : "Min")];
      const value = end === "Min" ? Math.min(Number(event.target.value), other) : Math.max(Number(event.target.value), other);
      event.target.value = value;
      marketDraft[range + end] = value;
      paintMarketRange(range);
    });
    document.getElementById("marketCountrySearch").addEventListener("input", renderMarketCountries);
  }
  const marketFilterOpen = document.getElementById("marketFilterOpen");
  if (marketFilterOpen) marketFilterOpen.addEventListener("click", () => setMarketFilters(true));
  [["marketPrev", -1], ["marketNext", 1]].forEach(([id, step]) => {
    const button = document.getElementById(id);
    if (button) button.addEventListener("click", () => {
      marketPage = Math.max(0, marketPage + step);
      if (currentGameData) renderMarketList(currentGameData);
    });
  });

  const leagueTabsEl = document.getElementById("leagueTabs");
  if (leagueTabsEl) {
    leagueTabsEl.addEventListener("click", (event) => {
      const tab = event.target.closest ? event.target.closest("[data-league-tab]") : null;
      if (!tab) return;
      selectLeagueTab(tab.dataset.leagueTab);
    });
  }

  const leagueMenuBtn = document.getElementById("leagueMenu");
  if (leagueMenuBtn) leagueMenuBtn.addEventListener("click", openGameMenuModal);

  const leagueStatsShortcut = document.getElementById("leagueStatsShortcut");
  if (leagueStatsShortcut) {
    leagueStatsShortcut.addEventListener("click", () => selectLeagueTab("stats"));
  }

  const leagueSearchToggle = document.getElementById("leagueSearchToggle");
  const leagueSearchBox = document.getElementById("leagueSearch");
  const leagueSearchInput = document.getElementById("leagueSearchInput");
  const leagueSearchClear = document.getElementById("leagueSearchClear");
  const setLeagueSearchOpen = (open) => {
    if (!leagueSearchBox || !leagueSearchToggle) return;
    leagueSearchBox.hidden = !open;
    leagueSearchToggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && leagueSearchInput) {
      leagueSearchInput.focus({ preventScroll: true });
      return;
    }
    leagueTeamFilter = "";
    if (leagueSearchInput) leagueSearchInput.value = "";
    if (currentGameData) renderLeagueScreen(currentGameData);
  };
  if (leagueSearchToggle) {
    leagueSearchToggle.addEventListener("click", () => {
      setLeagueSearchOpen(Boolean(leagueSearchBox && leagueSearchBox.hidden));
    });
  }
  if (leagueSearchInput) {
    leagueSearchInput.addEventListener("input", () => {
      leagueTeamFilter = leagueSearchInput.value;
      if (leagueTab !== "standings") leagueTab = "standings";
      if (currentGameData) renderLeagueScreen(currentGameData);
    });
  }
  if (leagueSearchClear) {
    leagueSearchClear.addEventListener("click", () => {
      leagueTeamFilter = "";
      if (leagueSearchInput) {
        leagueSearchInput.value = "";
        leagueSearchInput.focus({ preventScroll: true });
      }
      if (currentGameData) renderLeagueScreen(currentGameData);
    });
  }

  if (leagueCountryButton) {
    leagueCountryButton.addEventListener("click", openLeagueCountryModal);
  }
  if (leagueCountryClose) {
    leagueCountryClose.addEventListener("click", () => closeLeagueCountryModal());
  }
  if (leagueCountryBackdrop) {
    leagueCountryBackdrop.addEventListener("click", () => closeLeagueCountryModal());
  }
  if (leagueCountryList) {
    leagueCountryList.addEventListener("click", (event) => {
      const option = event.target.closest ? event.target.closest("[data-league-country]") : null;
      if (!option || option.disabled) return;
      selectLeagueCountry(option.dataset.leagueCountry);
    });
  }
  if (leagueRankClose) {
    leagueRankClose.addEventListener("click", () => closeLeagueRankingModal());
  }
  if (leagueRankBackdrop) {
    leagueRankBackdrop.addEventListener("click", () => closeLeagueRankingModal());
  }
  if (leagueRankCards) {
    leagueRankCards.addEventListener("click", (event) => {
      const option = event.target.closest ? event.target.closest("[data-league-leader]") : null;
      if (!option) return;
      setLeagueRankingMode(option.dataset.leagueLeader);
    });
  }
  const leagueBodyEl = document.getElementById("leagueBody");
  if (leagueBodyEl) {
    leagueBodyEl.addEventListener("click", (event) => {
      const roundButton = event.target.closest ? event.target.closest("[data-cup-round]") : null;
      if (roundButton) {
        const scroller = roundButton.closest ? roundButton.closest(".league-cup-rounds") : null;
        const previousScrollLeft = scroller ? scroller.scrollLeft : 0;
        leagueCupRound = Number(roundButton.dataset.cupRound);
        if (currentGameData) renderLeagueScreen(currentGameData);
        const nextScroller = document.querySelector(".league-cup-rounds");
        if (nextScroller) {
          nextScroller.scrollLeft = previousScrollLeft;
          if (previousScrollLeft) {
            requestAnimationFrame(() => {
              nextScroller.scrollLeft = previousScrollLeft;
            });
          }
        }
        return;
      }
      const roundStep = event.target.closest ? event.target.closest("[data-league-round-step]") : null;
      if (roundStep) {
        if (roundStep.disabled) return;
        const step = Number(roundStep.dataset.leagueRoundStep);
        const context = currentLeagueContext;
        if (!context || context.competitionKind !== "league") return;
        const current = Number.isInteger(context.viewRound) ? context.viewRound : context.round;
        const next = Math.min(context.totalRounds, Math.max(1, current + step));
        if (next === current) return;
        leagueRoundView = next;
        if (currentGameData) renderLeagueScreen(currentGameData);
        const nextButton = document.querySelector(`[data-league-round-step="${step}"]`);
        if (nextButton && !nextButton.disabled) nextButton.focus({ preventScroll: true });
        return;
      }
      const option = event.target.closest ? event.target.closest("[data-league-leader]") : null;
      if (!option) return;
      openLeagueRankingModal(option.dataset.leagueLeader);
    });
  }
  const leagueCompetitionsEl = document.getElementById("leagueCompetitions");
  if (leagueCompetitionsEl) {
    leagueCompetitionsEl.addEventListener("click", (event) => {
      const card = event.target.closest ? event.target.closest("[data-league-competition]") : null;
      if (!card) return;
      const competitionName = card.dataset.leagueCompetition;
      if (card.classList.contains("is-active")) return;
      const activeSeason = leagueCountryCode === "ES"
        && currentGameData
        && currentGameData.league === "LaLiga EA Sports";
      const allowed = leagueCompetitionOptions[leagueCountryCode] || [];
      if (!activeSeason || !allowed.includes(competitionName)) {
        showToast(`${competitionName} · próximamente`);
        return;
      }
      leagueCompetitionId = competitionName;
      leagueTab = "standings";
      leagueCupRound = null;
      leagueRoundView = null;
      if (currentGameData) renderLeagueScreen(currentGameData);
      const scroll = gameScreen.querySelector(".game-scroll");
      if (scroll) scroll.scrollTop = 0;
    });
  }

  const squadViewEl = document.getElementById("squadViewToggle");
  if (squadViewEl) {
    squadViewEl.addEventListener("click", (event) => {
      const button = event.target.closest ? event.target.closest("[data-squad-view]") : null;
      if (!button) return;
      setSquadView(button.dataset.squadView);
    });
  }

  const squadColumnsEl = document.getElementById("squadColumns");
  if (squadColumnsEl) {
    squadColumnsEl.addEventListener("click", (event) => {
      const button = event.target.closest ? event.target.closest("[data-squad-sort]") : null;
      if (!button) return;
      setSquadSort(button.dataset.squadSort);
    });
  }

  const squadListEl = document.getElementById("squadList");
  if (squadListEl) {
    squadListEl.addEventListener("click", (event) => {
      const row = event.target.closest("[data-squad-player]");
      if (!row) return;
      openPlayerModal(Number(row.dataset.squadPlayer), row);
    });
  }
  document.addEventListener("click", (event) => {
    const traitTrigger = event.target.closest ? event.target.closest("[data-trait]") : null;
    if (traitTrigger) {
      toggleTraitTooltip(traitTrigger);
      return;
    }
    hideTraitTooltip();
  });
  document.addEventListener("scroll", hideTraitTooltip, true);
  window.addEventListener("resize", hideTraitTooltip);
  if (playerModal) {
    playerModal.addEventListener("click", (event) => {
      if (event.target === playerModal || event.target === playerBackdrop) closePlayerModal();
    });
  }
  if (matchModal) {
    matchModal.addEventListener("click", (event) => {
      if (event.target === matchModal || event.target === matchBackdrop) closeMatchModal();
    });
  }
  if (matchClose) matchClose.addEventListener("click", () => {
    if (matchState && matchState.view === "live") showMatchView("day");
    else closeMatchModal();
  });
  matchDay.addEventListener("click", (event) => {
    if (event.target.closest("[data-match-open]")) showMatchView("live");
  });
  matchSubs.addEventListener("click", openMatchLineup);
  matchSpeed.addEventListener("click", () => {
    if (!matchState) return;
    matchState.speed = matchState.speed === 4 ? 1 : matchState.speed * 2;
    matchSpeed.textContent = `x${matchState.speed}`;
    startMatchClock();
  });
  if (matchPause) matchPause.addEventListener("click", toggleMatchPause);
  if (matchSkip) matchSkip.addEventListener("click", skipMatchSimulation);
  if (playerBack) playerBack.addEventListener("click", () => closePlayerModal());
  if (playerPreselect) playerPreselect.addEventListener("click", togglePlayerPreselect);
  if (playerContent) {
    playerContent.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-player-tab]");
      if (tab) {
        setPlayerTab(tab.dataset.playerTab);
        return;
      }
      if (event.target.closest("[data-player-contract]")) {
        openContractView();
        return;
      }
      if (event.target.closest("[data-player-filter]")) {
        showToast("Filtro de partidos · próximamente");
      }
    });
    playerContent.addEventListener("pointerdown", beginValueChartPress);
  }
  if (playerActions) {
    playerActions.addEventListener("click", (event) => {
      if (event.target.closest("#playerTransferToggle")) {
        togglePlayerListing("transfer");
        return;
      }
      if (event.target.closest("#playerCedibleToggle")) {
        togglePlayerListing("cedible");
        return;
      }
    });
  }
  if (contractBack) contractBack.addEventListener("click", () => closeContractView());
  if (contractSheet) {
    contractSheet.addEventListener("click", (event) => {
      if (!contractDraft) return;
      const stepButton = event.target.closest("[data-contract-step]");
      if (stepButton) {
        const step = Number(stepButton.dataset.contractStep);
        contractDraft.salary = Math.max(1, Math.round(contractDraft.salary + step));
        syncContractUI();
        return;
      }
      const yearsButton = event.target.closest("[data-contract-years]");
      if (yearsButton) {
        contractDraft.years = Number(yearsButton.dataset.contractYears);
        syncContractUI();
        return;
      }
      const roleButton = event.target.closest("[data-contract-role]");
      if (roleButton) {
        contractDraft.role = roleButton.dataset.contractRole;
        syncContractUI();
        return;
      }
      if (event.target.closest("#contractSubmit")) {
        submitContractOffer();
        return;
      }
      const editBonusButton = event.target.closest("[data-contract-bonus-edit]");
      if (editBonusButton) {
        openContractBonusModal(Number(editBonusButton.dataset.contractBonusEdit));
        return;
      }
      if (event.target.closest("[data-contract-bonus-add]")) {
        openContractBonusModal(-1);
      }
    });
    contractSheet.addEventListener("input", (event) => {
      if (!contractDraft) return;
      if (event.target.matches("#contractSalary")) {
        contractDraft.salary = Number(event.target.value);
        syncContractUI();
        return;
      }
      if (event.target.matches("#contractSalaryInput")) {
        if (event.target.value === "") return;
        const value = Number(event.target.value.replace(/\D/g, ""));
        if (!Number.isFinite(value) || value < 1) return;
        contractDraft.salary = Math.round(value);
        formatEditableNumberInput(event.target, contractDraft.salary);
        syncContractUI({ skipSalaryInput: true });
      }
    });
    contractSheet.addEventListener("focusin", (event) => {
      if (event.target.matches("#contractSalaryInput")) event.target.select();
    });
    contractSheet.addEventListener("focusout", (event) => {
      if (!contractDraft || !event.target.matches("#contractSalaryInput")) return;
      const value = Number(event.target.value.replace(/\D/g, ""));
      if (Number.isFinite(value) && value >= 1) contractDraft.salary = Math.round(value);
      syncContractUI();
    });
  }
  if (bonusClose) bonusClose.addEventListener("click", () => closeContractBonusModal());
  if (bonusBackdrop) bonusBackdrop.addEventListener("click", () => closeContractBonusModal());
  if (bonusSheet) {
    bonusSheet.addEventListener("click", (event) => {
      if (!contractBonusDraft || !contractDraft) return;
      const typeButton = event.target.closest("[data-bonus-type]");
      if (typeButton) {
        contractBonusDraft.type = typeButton.dataset.bonusType;
        if (contractBonusDraft.editIndex < 0) {
          const existing = contractDraft.bonuses.find((bonus) => bonus.type === contractBonusDraft.type);
          if (existing) contractBonusDraft.amount = existing.amount;
        }
        renderContractBonusModal();
        const selected = bonusSheet.querySelector(`[data-bonus-type="${contractBonusDraft.type}"]`);
        if (selected) selected.focus({ preventScroll: true });
        return;
      }
      if (event.target.closest("#bonusAccept")) {
        saveContractBonusDraft();
      }
    });
    bonusSheet.addEventListener("input", (event) => {
      if (!contractBonusDraft || !event.target.matches("#bonusAmount")) return;
      const digits = event.target.value.replace(/\D/g, "");
      if (!digits) {
        contractBonusDraft.amount = 0;
        return;
      }
      const value = Math.min(Number(digits) || 0, 999999999);
      contractBonusDraft.amount = value;
      formatEditableNumberInput(event.target, value);
    });
    bonusSheet.addEventListener("focusin", (event) => {
      if (event.target.matches("#bonusAmount")) event.target.select();
    });
    bonusSheet.addEventListener("focusout", (event) => {
      if (!contractBonusDraft || !event.target.matches("#bonusAmount")) return;
      formatEditableNumberInput(event.target, contractBonusDraft.amount);
    });
  }

  document.getElementById("customClub").addEventListener("click", () => {
    showToast("Crear club personalizado · próximamente");
  });
  document.getElementById("managerEdit").addEventListener("click", () => {
    showToast("Editar perfil · próximamente");
  });
  document.getElementById("teamFilter").addEventListener("click", () => {
    showToast("Filtros · próximamente");
  });

  leagueListEl.addEventListener("change", (event) => {
    const input = event.target.closest(".league-input");
    if (!input) return;
    const league = leagues[Number(input.dataset.league)];
    if (league) league.active = input.checked;
    updateLeagueSummary();
    saveAutosave();
  });
  selectAllLeaguesBtn.addEventListener("click", toggleAllLeagues);

  teamListEl.addEventListener("click", (event) => {
    const viewButton = event.target.closest("[data-view-team]");
    if (viewButton) {
      const team = teams[Number(viewButton.dataset.viewTeam)];
      if (team) showToast(`Ficha de ${team.name} · próximamente`);
      return;
    }
    const row = event.target.closest(".team-row");
    if (!row) return;
    selectedTeamIndex = Number(row.dataset.index);
    teamListEl.querySelectorAll(".team-row").forEach((item) => {
      const isSelected = Number(item.dataset.index) === selectedTeamIndex;
      item.classList.toggle("is-selected", isSelected);
      const select = item.querySelector(".team-select");
      if (select) select.setAttribute("aria-pressed", String(isSelected));
    });
    saveAutosave();
  });
  teamSearch.addEventListener("input", filterTeams);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (formationModal && formationModal.classList.contains("is-visible")) {
      closeFormationPicker();
      return;
    }
    if (captainModal && captainModal.classList.contains("is-visible")) {
      closeCaptainPicker();
      return;
    }
    if (lineupScreen.classList.contains("is-open")) {
      closeLineupScreen();
      return;
    }
    if (gameScreen.classList.contains("is-open")) {
      closeGameScreen();
      return;
    }
    if (playableScreen.classList.contains("is-open")) {
      backToClubStep();
    } else if (clubScreen.classList.contains("is-open")) {
      backToLeagueStep();
    } else if (leagueScreen.classList.contains("is-open")) {
      backToDatabaseStep();
    } else if (newGameScreen.classList.contains("is-open")) {
      closeNewGameScreen();
    }
  });

  // Monedas
  const coinCount = document.getElementById("coinCount");
  let coins = savedState && Number.isFinite(savedState.coins) ? savedState.coins : 3094;
  function paintCoins() {
    coinCount.textContent = String(coins).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  const coinsChip = document.querySelector(".coins");
  document.getElementById("dailyBtn").addEventListener("click", () => {
    coins += 10;
    paintCoins();
    if (coinsChip) {
      coinsChip.classList.remove("is-bumping");
      void coinsChip.offsetWidth;
      coinsChip.classList.add("is-bumping");
    }
    saveAutosave();
    showToast("¡Recompensa reclamada! +10 monedas");
  });

  // Cabecera
  document.querySelector('[aria-label="Idioma y región"]').addEventListener("click", () => {
    showToast("Idioma: Español (España)");
  });
  document.querySelector('[aria-label="Ajustes"]').addEventListener("click", () => {
    showToast("Ajustes · próximamente");
  });

  // Navegación inferior
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      const section = item.dataset.screen;
      if (section === "Jugar") {
        showToast("Ya estás en el menú principal");
      } else {
        showToast(`${section} · próximamente`);
      }
    });
  });

  document.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const target = event.target;
    const button = target && target.closest ? target.closest("button") : null;
    if (button) addButtonRipple(button, event.clientX, event.clientY);
  });
  document.addEventListener("keydown", (event) => {
    if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
    const target = event.target;
    const button = target && target.closest ? target.closest("button") : null;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    addButtonRipple(button, rect.left + rect.width / 2, rect.top + rect.height / 2);
  });

  function saveAutosave() {
    try {
      window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({
        version: 1,
        coins,
        selectedTeamIndex,
        saves: saves.map((save) => ({ ...save })),
        leagues: Object.fromEntries(leagues.map((league) => [league.code, league.active])),
        lineups: lineupStates,
        players: playerStates,
        seasons: seasonStates,
        savedAt: new Date().toISOString()
      }));
    } catch (error) {
      // El navegador puede bloquear el almacenamiento local; la app sigue funcionando.
    }
  }

  /* ---------- Arranque ---------- */
  paintCoins();
  renderCarousel();
  renderLeagues();
  renderTeams();
  updateCompetitionBranding();
  updateTeamSummary();
  updateLeagueSummary();
  setActive(0);
  // Asegura que la primera tarjeta queda centrada tras cargar fuentes/estilos.
  requestAnimationFrame(() => goTo(0, "auto"));
  window.addEventListener("resize", () => goTo(active, "auto"));
  window.addEventListener("pagehide", saveAutosave);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveAutosave();
  });
})();
