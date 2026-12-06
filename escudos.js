(() => {
  const namesByFile = {
    // Mineiro 2027, nomes de tabela da FMF e nomes usados nas transmissões.
    'cruzeiro.svg.png': ['Cruzeiro', 'Cruzeiro EC', 'Cruzeiro Esporte Clube'],
    'atletico-mineiro.svg.png': ['Atlético', 'Atlético Mineiro', 'Clube Atlético Mineiro', 'Atlético MG', 'CAM'],
    'america-mg.png': ['América', 'América MG', 'América Mineiro', 'América Futebol Clube MG', 'América Futebol Clube'],
    'betim.png': ['Betim', 'Betim Futebol', 'Betim Futebol AMDH', 'Betim MG'],
    'democrata-sl.png': ['Democrata', 'Democrata SL', 'Democrata Sete Lagoas', 'Democrata de Sete Lagoas', 'Democrata Futebol Clube'],
    'minas-do-sul.png': ['Minas do Sul', 'Minas do Sul EC', 'Minas do Sul Esporte Clube', 'Minas do Sul Sociedade Anônima do Futebol', 'Itabirito', 'Itabirito FC'],
    'north.png': ['North', 'North MG', 'North EC', 'North Esporte Clube', 'North de Montes Claros'],
    'pouso-alegre.png': ['Pouso Alegre', 'Pouso Alegre MG', 'Pouso Alegre FC'],
    'tombense.png': ['Tombense', 'Tombense MG', 'Tombense FC'],
    'uberlandia.png': ['Uberlândia', 'Uberlândia MG', 'Uberlândia Esporte Clube'],
    'urt.png': ['URT', 'URT MG', 'URT de Patos de Minas', 'União Recreativa dos Trabalhadores'],
    'villa-nova-mg.png': ['Villa Nova', 'Villa Nova MG', 'Villa Nova AC', 'Villa Nova Atlético Clube', 'Villa Nova de Nova Lima'],
    // Brasileirão
    'vila-nova-go.png': ['Vila Nova', 'Vila Nova GO', 'Vila Nova FC', 'Vila Nova Futebol Clube'],
    'novorizontino.png': ['Novorizontino', 'Grêmio Novorizontino', 'FURIA Novorizontino', 'Grêmio FURIA Novorizontino'],
    'juventude.svg.png': ['Juventude', 'EC Juventude', 'Esporte Clube Juventude', 'Juventude RS'],
    'fortaleza.png': ['Fortaleza', 'Fortaleza EC', 'Fortaleza Esporte Clube', 'Fortaleza CE'],
    'flamengo.svg.png': ['Flamengo', 'Clube de Regatas do Flamengo'],
    'palmeiras.svg.png': ['Palmeiras', 'Sociedade Esportiva Palmeiras'],
    'sao-paulo.svg.png': ['São Paulo', 'São Paulo FC', 'SPFC'],
    'corinthians.svg.png': ['Corinthians', 'Sport Club Corinthians Paulista'],
    'botafogo.svg.png': ['Botafogo', 'Botafogo RJ', 'Botafogo de Futebol e Regatas'],
    'fluminense.svg.png': ['Fluminense'],
    'gremio.svg.png': ['Grêmio', 'Grêmio FBPA', 'Grêmio Foot-Ball Porto Alegrense'],
    'internacional.svg.png': ['Internacional', 'Sport Club Internacional'],
    'santos.svg.png': ['Santos'],
    'vasco.svg.png': ['Vasco', 'Vasco da Gama', 'CR Vasco da Gama', 'Club de Regatas Vasco da Gama'],
    'bahia.svg.png': ['Bahia', 'Esporte Clube Bahia'],
    'vitoria.svg.png': ['Vitória', 'EC Vitória', 'Esporte Clube Vitória'],
    'athletico-pr.svg.png': ['Athletico PR', 'Athletico Paranaense', 'Club Athletico Paranaense', 'Atlético Paranaense'],
    'coritiba.svg.png': ['Coritiba', 'Coritiba Foot Ball Club'],
    'bragantino.svg.png': ['Bragantino', 'RB Bragantino', 'Red Bull Bragantino'],
    'chapecoense.svg.png': ['Chapecoense', 'Associação Chapecoense de Futebol'],
    'mirassol.svg.png': ['Mirassol'],
    'remo.svg.png': ['Remo', 'Clube do Remo'],
    'goias.svg.png': ['Goiás', 'Goiás Esporte Clube'],
    // Libertadores
    'boca-juniors.svg.png': ['Boca Juniors', 'Club Atlético Boca Juniors', 'CA Boca Juniors'],
    'universidad-catolica.svg.png': ['Universidad Católica', 'Universidade Católica', 'CD Universidad Católica', 'CD Universidad Católica del Ecuador'],
    'barcelona-sc.svg.png': ['Barcelona SC', 'Barcelona Sporting Club', 'Barcelona de Quito', 'Barcelona Quito', 'Barcelona de Guayaquil']
  };

  function crestNameKey(name) {
    return normalizeTeamName(name).replace(/[^a-z0-9]+/g, ' ').trim()
      .replace(/(?:^| )saf$/, '').trim();
  }

  const crestByName = new Map();
  for (const [file, names] of Object.entries(namesByFile)) {
    for (const name of names) crestByName.set(crestNameKey(name), 'Escudos/' + file);
  }

  function findCrest(teamName) {
    const name = crestNameKey(teamName || '');
    const shortName = name.replace(/^(?:ec|fc|se|sc|cr) /, '')
      .replace(/ (?:fc|ec|sc|ac|futebol clube|esporte clube)$/, '');
    return crestByName.get(name) || crestByName.get(shortName);
  }

  getLocalCrest = teamName => findCrest(teamName) || 'Escudos/default.svg';

  // Alguns provedores ainda enviam o escudo do clube antes da mudança de identidade.
  const renderImportedMatch = matchRowHTMLSportsDB;
  matchRowHTMLSportsDB = (match, finished) => renderImportedMatch({
    ...match,
    strHomeTeamBadge: findCrest(match.strHomeTeam) || match.strHomeTeamBadge,
    strAwayTeamBadge: findCrest(match.strAwayTeam) || match.strAwayTeamBadge
  }, finished);
})();
