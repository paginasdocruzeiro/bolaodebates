// As datas das rodadas pertencem ao calendário de Brasília.
const FIRST_SEASON = 2026;
const OPEN_SEASON = 2027;
const requestedSeason = Number(new URLSearchParams(location.search).get('temporada'));
const calendarYear = Number(new Intl.DateTimeFormat('pt-BR', {
  year: 'numeric', timeZone: 'America/Sao_Paulo'
}).format(new Date()));
const selectedSeason = [FIRST_SEASON, OPEN_SEASON].includes(requestedSeason)
  ? requestedSeason : Math.min(Math.max(calendarYear, FIRST_SEASON), OPEN_SEASON);
const isArchive = selectedSeason < OPEN_SEASON;
document.documentElement.dataset.seasonView = isArchive ? 'archive' : 'live';

function yearOfMatch(value) {
  if (!value) return FIRST_SEASON;
  if (/Z$|[+-]\d{2}:?\d{2}$/.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return Number(getZonedParts(date, APP_TIMEZONE).year);
  }
  return Number(String(value).slice(0, 4)) || FIRST_SEASON;
}

function seasonRounds() {
  return (state?.rounds || []).filter(round => round && yearOfMatch(round.matchTime) === selectedSeason);
}

function seasonUsers() {
  return (state?.users || []).filter(user =>
    (user.firstSeason ?? FIRST_SEASON) <= selectedSeason &&
    (user.lastSeason ?? Infinity) >= selectedSeason
  );
}

function seasonBase(user, field) {
  return (user.firstSeason ?? FIRST_SEASON) === selectedSeason ? Number(user[field] || 0) : 0;
}

function seasonParticipantActive(user) {
  return (isArchive ? user.activeIn2026 ?? user.active : user.active) !== false;
}

function seasonHasResult(round) {
  return Number.isInteger(round.resultCruzeiro) && Number.isInteger(round.resultOpponent);
}

function archiveTable(headers, rows) {
  const table = document.createElement('table');
  const head = table.createTHead().insertRow();
  for (const label of headers) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = label;
    head.append(cell);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    for (const value of row) tr.insertCell().textContent = value;
  }
  return table;
}

function renderSeasonArchive() {
  const rounds = seasonRounds().sort((a, b) => parseAppDateTime(b.matchTime) - parseAppDateTime(a.matchTime));
  const findBet = seasonBetLookup();
  const ranked = calculateRankings(findBet);
  const podium = Array.from(document.querySelectorAll('#archivePodium tbody tr'));
  const top = ranked.filter(row => row.position <= 3);
  const agreesWithPodium = top.length === podium.length && podium.every(tr => {
    const [position, name, points, exact, partial] = Array.from(tr.cells, cell => cell.textContent);
    return top.some(row => row.name === name && row.position + 'º' === position &&
      row.totalPoints === Number(points) && row.exact === Number(exact) && row.partial === Number(partial));
  });
  const standings = document.getElementById('archiveStandings');
  standings.hidden = !(agreesWithPodium && ranked.length > podium.length && rounds.every(seasonHasResult));
  const ranking = document.getElementById('archiveRanking');
  ranking.replaceChildren();
  if (!standings.hidden) {
    ranking.append(archiveTable(['Pos.', 'Participante', 'Pontos', 'Exatos', 'Parciais'],
      ranked.map(row => [row.position + 'º', row.name, row.totalPoints, row.exact, row.partial])));
  }
  const status = document.getElementById('archiveStatus');
  status.textContent = rounds.length ? '' : 'Nenhuma rodada disponível.';
  status.hidden = rounds.length > 0;
  const list = document.getElementById('archiveRounds');
  const expanded = new Set(Array.from(list.querySelectorAll('details[open]'), item => item.dataset.id));
  const items = rounds.map(round => {
    const item = document.createElement('details');
    item.dataset.id = round.id;
    item.open = expanded.has(round.id);
    const heading = document.createElement('summary');
    const score = seasonHasResult(round) ? round.resultCruzeiro + ' × ' + round.resultOpponent : 'sem resultado';
    heading.textContent = round.title + ' · Cruzeiro × ' + round.opponent + ' · ' + score;
    item.append(heading);
    if (seasonHasResult(round)) {
      item.append(archiveTable(['Participante', 'Palpite', 'Pontos'], getRoundRanking(round, findBet).map(
        row => [row.name, row.bet, row.points]
      )));
    }
    return item;
  });
  list.replaceChildren(...items);
}
