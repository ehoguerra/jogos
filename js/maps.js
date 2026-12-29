/* Rolê — dados dos mapas (nomes, textos, perguntas).
   Usado no navegador e no servidor Node. */
(function (root) {
  'use strict';

  // Tabuleiros de 32, 40 e 48 casas. c = bairro/cidade (em grupos de cor), r = passeio, s = casa especial.
  // As casas de cada cor entram em ordem; no tabuleiro pequeno ficam as mais valiosas de cada grupo.
  const SIZES = {
    32: { sides: ['csccrsc', 'ccscrcc', 'csccrcc', 'cscrcsc'], order: [0, 1, 2, 3, 4, 5, 6, 7], cnt: [2, 2, 3, 2, 3, 2, 2, 2] },
    40: { sides: ['csccrcscc', 'ccscrcscc', 'csccrcscc', 'ccscrcscc'], order: [0, 1, 2, 3, 4, 5, 6, 7], cnt: [3, 3, 3, 3, 3, 3, 3, 3] },
    48: { sides: ['cscccrccscc', 'ccsccrsccsc', 'cscccrccscc', 'ccsccrsccsc'], order: [0, 1, 8, 2, 3, 4, 5, 9, 6, 7], cnt: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3] },
  };
  const GROUP_COLORS = ['#b98a5e', '#4fb7ad', '#f08fb0', '#f3a93c', '#b57bd6', '#86b93a', '#ea6a5e', '#4c74dc', '#c9b51f', '#b8286b'];
  // id de cada lugar: cidade = grupo*3+posição (0-29), passeio = 30-33. É a chave dos nomes personalizados.
  const boards = {};
  function board(n) {
    n = SIZES[n] ? +n : 40; if (boards[n]) return boards[n];
    const Z = SIZES[n], P = n / 4, L = [], PRICE = {}, seq = [], G = Z.order.length; let r = 0, s = 0, q = 0;
    Z.order.forEach((g, j) => { for (let k = 3 - Z.cnt[j]; k < 3; k++) { const u = j / (G - 1); seq.push({ g, id: g * 3 + k, p: Math.round((60 + 270 * Math.pow(u, 1.12) + (k - (3 - Z.cnt[j])) * (10 + 8 * u)) / 5) * 5 }); } });
    ['start', 'jail', 'fest', 'fly'].forEach((t, c) => { L.push({ t, c }); for (const ch of Z.sides[c]) { const i = L.length; if (ch === 'c') { const x = seq[q++]; L.push({ t: 'c', g: x.g, id: x.id }); PRICE[i] = x.p; } else if (ch === 'r') { L.push({ t: 'r', r, id: 30 + r++ }); PRICE[i] = 200; } else L.push({ t: 's', s: s++ }); } });
    const idx = f => L.map((t, i) => f(t, i) ? i : -1).filter(i => i >= 0), GROUPS = Array.from({ length: 10 }, (_, g) => idx(t => t.g === g));
    return boards[n] = { N: n, P, L, PRICE, GI: Z.order, GROUPS, RESORTS: idx(t => t.t === 'r'), SIDES: [0, 1, 2, 3].map(c => idx((t, i) => Math.floor(i / P) === c && (t.t === 'c' || t.t === 'r'))), PROPS: idx(t => t.t === 'c' || t.t === 'r'), nSpec: s };
  }

  const SPECIAL = {
    sorte: { n: 'Sorte', ic: 'cards', col: '#ff8a3c', d: 'Compra uma carta: dinheiro, defesa ou um golpe num rival.' },
    desafio: { n: 'Desafio', ic: 'lightning', col: '#e5383b', d: 'Todos disputam um minijogo ao mesmo tempo. Os melhores levam o prêmio.' },
    roda: { n: 'Roda da fortuna', ic: 'spinner-ball', col: '#8a4fd0', d: 'Gira e ganha: dinheiro, obra grátis, nova jogada ou um passe.' },
    leilao: { n: 'Leilão', ic: 'gavel', col: '#a0622d', d: 'Uma casa livre vai a lance fechado. Todos participam.' },
    atalho: { n: 'Atalho', ic: 'signpost', col: '#1f9d8f', d: 'Escolha avançar de 1 a 6 casas.' },
    imposto: { n: 'Imposto', ic: 'receipt', col: '#5b6478', d: 'Paga uma parte do dinheiro em caixa. Vai para o cofrinho.' },
    vazio: { n: 'Descanso', ic: 'coffee', col: '#9aa3ad', d: 'Nada acontece.' },
  };

  const MAPS = {
    friburgo: {
      n: 'Nova Friburgo', sub: 'Da Rodoviária ao alto da Caledônia', cur: 'R$',
      groups: [
        ['Zona norte', ['Jardim Ouro Preto', 'house-line'], ['Riograndina', 'train'], ['Conselheiro Paulino', 'bus']],
        ['Distritos rurais', ['Vargem Alta', 'flower'], ['Amparo', 'horse'], ['Campo do Coelho', 'plant']],
        ['Rumo ao Cônego', ['Olaria', 'storefront'], ['Cônego', 'house-line'], ['Cascatinha', 'drop']],
        ['Colados no Centro', ['Duas Pedras', 'bridge'], ['Ponte da Saudade', 't-shirt'], ['Perissê', 'smiley-wink']],
        ['Distritos da serra', ['Mury', 'fork-knife'], ['Lumiar', 'campfire'], ['São Pedro da Serra', 'guitar']],
        ['Fábricas', ['Fábrica Ypu', 'factory'], ['Fábrica Filó', 'dress'], ['Espaço Arp', 'mask-happy']],
        ['Compras', ['Alberto Braune', 'storefront'], ['Cadima Shopping', 'shopping-bag'], ['Friburgo Shopping', 'shopping-cart']],
        ['Coração da cidade', ['Paissandu', 'city'], ['Praça do Suspiro', 'cable-car'], ['Praça Getúlio Vargas', 'tree-evergreen']],
        ['Ladeiras', ['São Geraldo', 'church'], ['Braunes', 'tree'], ['Bela Vista', 'binoculars']],
        ['Verde', ['Catarcione', 'leaf'], ['Sans Souci', 'flower-tulip'], ['Country Clube', 'umbrella-simple']],
      ],
      spots: [['Cão Sentado', 'paw-print'], ['Pico da Caledônia', 'mountains'], ['Encontro dos Rios', 'waves'], ['Três Picos', 'mountains']],
      corners: [['Partida', 'flag-checkered'], ['Neblina na serra', 'cloud-fog'], ['Festival de Inverno', 'music-notes'], ['Teleférico', 'cable-car']],
      resort: 'Passeio', resorts: 'Passeios',
      jail: 'preso na neblina', fest: 'o festival', fly: 'teleférico',
      cards: {
        ganha: ['Dia de feira', 'As flores e a couve-flor saíram todas antes das 9h.'],
        perde: ['Aquecedor quebrou', 'Noite de 4 graus. O conserto não espera.'],
        aniver: ['Fondue na sua casa', 'Cada convidado racha a conta.'],
        start: ['Ônibus das 6h', 'Volta direto para a Partida.'],
        jail: ['Neblina fechou a RJ-116', 'Ninguém sobe, ninguém desce.'],
        fly: ['Bilhete do teleférico', 'Vai para o Teleférico e escolhe o destino na próxima.'],
        volta: ['Esqueceu o casaco', 'Volta 3 casas para buscar.'],
        obra: ['Mutirão no bairro', 'Uma casa sua sobe um nível, de graça.'],
        justica: ['Rateio da cidade', 'O líder divide parte do caixa com o último colocado.'],
        passe: ['Amigo do dono', 'Guarde: o próximo aluguel sai de graça.'],
        meia: ['Meia-entrada', 'Guarde: paga metade de um aluguel.'],
        livre: ['Farol de neblina', 'Guarde: sai da neblina na hora.'],
        apagao: ['Queda de energia', 'Escolha uma casa rival: 2 rodadas sem aluguel.'],
        rebaixa: ['Infiltração no telhado', 'Escolha uma casa rival para perder um nível.'],
      },
      events: {
        salario: ['Décimo terceiro', 'Passar pela Partida paga em dobro.'],
        feriado: ['Feriadão na serra', 'Passeios cobram o dobro.'],
        obras: ['Saldão de material', 'Comprar e construir com 40% de desconto.'],
        temporal: ['Temporal', 'Um lado do tabuleiro cobra só metade.'],
        boom: ['Bairro da moda', 'Uma cor inteira cobra o dobro.'],
        chuva: ['Chuva de dinheiro', 'Há sacos de dinheiro nas casas. Passou, pegou.'],
        rateio: ['Rateio da prefeitura', 'O líder ajuda o último colocado.'],
        relampago: ['Desafio relâmpago', 'Todo mundo joga agora.'],
      },
      quiz: [
        ['Nova Friburgo foi criada por decreto de D. João VI em que ano?', ['1818', '1822', '1808', '1889']],
        ['De que país vieram as primeiras famílias da colônia de Nova Friburgo?', ['Suíça', 'Itália', 'Japão', 'Polônia']],
        ['Nova Friburgo é conhecida como a capital nacional de quê?', ['Moda íntima', 'Cerâmica', 'Calçados', 'Vinho']],
        ['Em que dia se comemora o aniversário de Nova Friburgo?', ['16 de maio', '12 de outubro', '7 de setembro', '1º de março']],
        ['O teleférico da cidade parte de qual praça?', ['Praça do Suspiro', 'Praça Getúlio Vargas', 'Praça Paissandu', 'Praça Marcílio Dias']],
        ['Qual pedra famosa da cidade lembra um animal?', ['Cão Sentado', 'Gato Dormindo', 'Boi Deitado', 'Águia de Prata']],
        ['No Encontro dos Rios, em Lumiar, o rio Macaé se junta a qual rio?', ['Bonito', 'Bengalas', 'Paraíba do Sul', 'Grande']],
        ['O Pico da Caledônia passa de quantos metros de altitude?', ['2.200', '900', '3.500', '1.300']],
        ['Lumiar e São Pedro da Serra são…', ['distritos de Nova Friburgo', 'municípios vizinhos', 'bairros de Teresópolis', 'praias']],
        ['Nova Friburgo fica em qual região do estado do Rio?', ['Região Serrana', 'Costa Verde', 'Região dos Lagos', 'Baixada']],
        ['O nome "Friburgo" vem de…', ['um cantão suíço', 'um rio alemão', 'um general', 'uma flor']],
        ['O Espaço Arp ocupa uma antiga fábrica de quê?', ['Rendas', 'Cerveja', 'Papel', 'Móveis']],
        ['Qual destas NÃO foi uma fábrica friburguense?', ['Brahma', 'Ypu', 'Filó', 'Arp']],
        ['Quem chegou a Nova Friburgo em maio de 1824?', ['Alemães', 'Japoneses', 'Libaneses', 'Espanhóis']],
        ['O Pico Maior de Friburgo é o ponto mais alto de qual serra?', ['Serra do Mar', 'Mantiqueira', 'Serra Geral', 'Serra do Cipó']],
      ],
    },
    rio: {
      n: 'Rio de Janeiro', sub: 'Do subúrbio ao calçadão', cur: 'R$',
      groups: [
        ['Zona Norte', ['Penha', 'church'], ['Madureira', 'music-notes'], ['Méier', 'storefront']],
        ['Grande Tijuca', ['Vila Isabel', 'guitar'], ['Maracanã', 'soccer-ball'], ['Tijuca', 'tree']],
        ['Centro histórico', ['Centro', 'buildings'], ['Lapa', 'beer-bottle'], ['Santa Teresa', 'tram']],
        ['Zona Oeste', ['Jacarepaguá', 'house-line'], ['Recreio', 'person-simple-bike'], ['Barra da Tijuca', 'building-apartment']],
        ['Enseada', ['Flamengo', 'bicycle'], ['Botafogo', 'sailboat'], ['Urca', 'mountains']],
        ['Verde e lagoa', ['Jardim Botânico', 'flower-lotus'], ['Gávea', 'horse'], ['Lagoa', 'heart']],
        ['Orla leste', ['Leme', 'fish'], ['Copacabana', 'umbrella'], ['São Conrado', 'parachute']],
        ['Orla nobre', ['Joá', 'lighthouse'], ['Ipanema', 'sun-horizon'], ['Leblon', 'martini']],
        ['Extremo oeste', ['Santa Cruz', 'train'], ['Campo Grande', 'bus'], ['Bangu', 'sun']],
        ['Palácios', ['Glória', 'church'], ['Catete', 'bank'], ['Laranjeiras', 'orange']],
      ],
      spots: [['Praia de Grumari', 'waves'], ['Prainha', 'person-simple-swim'], ['Praia Vermelha', 'umbrella'], ['Arpoador', 'sun-horizon']],
      corners: [['Partida', 'flag-checkered'], ['Engarrafamento', 'traffic-signal'], ['Carnaval', 'mask-happy'], ['Bondinho', 'cable-car']],
      resort: 'Praia', resorts: 'Praias',
      jail: 'preso no trânsito', fest: 'o Carnaval', fly: 'bondinho',
      cards: {
        ganha: ['Mate e biscoito', 'Domingo de sol: vendeu tudo na areia.'],
        perde: ['Guincho', 'Estacionou onde não devia.'],
        aniver: ['Churrasco na laje', 'Cada convidado contribui.'],
        start: ['Metrô expresso', 'Volta direto para a Partida.'],
        jail: ['Avenida parada', 'Hora do rush. Boa sorte.'],
        fly: ['Bilhete do bondinho', 'Vai para o Bondinho e escolhe o destino na próxima.'],
        volta: ['Esqueceu o protetor', 'Volta 3 casas para buscar.'],
        obra: ['Revitalização', 'Uma casa sua sobe um nível, de graça.'],
        justica: ['Rateio da cidade', 'O líder divide parte do caixa com o último colocado.'],
        passe: ['Nome na lista', 'Guarde: o próximo aluguel sai de graça.'],
        meia: ['Meia-entrada', 'Guarde: paga metade de um aluguel.'],
        livre: ['Faixa liberada', 'Guarde: sai do trânsito na hora.'],
        apagao: ['Queda de energia', 'Escolha uma casa rival: 2 rodadas sem aluguel.'],
        rebaixa: ['Maresia', 'Escolha uma casa rival para perder um nível.'],
      },
      events: {
        salario: ['Décimo terceiro', 'Passar pela Partida paga em dobro.'],
        feriado: ['Sol de 40 graus', 'Praias cobram o dobro.'],
        obras: ['Saldão de material', 'Comprar e construir com 40% de desconto.'],
        temporal: ['Ressaca', 'Um lado do tabuleiro cobra só metade.'],
        boom: ['Bairro da moda', 'Uma cor inteira cobra o dobro.'],
        chuva: ['Chuva de dinheiro', 'Há sacos de dinheiro nas casas. Passou, pegou.'],
        rateio: ['Rateio da prefeitura', 'O líder ajuda o último colocado.'],
        relampago: ['Desafio relâmpago', 'Todo mundo joga agora.'],
      },
      quiz: [
        ['O Cristo Redentor foi inaugurado em que ano?', ['1931', '1912', '1950', '1960']],
        ['O Cristo Redentor fica no alto de qual morro?', ['Corcovado', 'Urca', 'Dois Irmãos', 'Babilônia']],
        ['O bondinho do Pão de Açúcar foi inaugurado em…', ['1912', '1888', '1945', '1971']],
        ['Qual destes bairros tem os Arcos?', ['Lapa', 'Leblon', 'Méier', 'Recreio']],
        ['O Maracanã foi inaugurado para qual Copa?', ['1950', '1930', '1970', '2014']],
        ['A estátua do Cristo é revestida de qual pedra?', ['Pedra-sabão', 'Mármore', 'Granito', 'Arenito']],
        ['O bonde amarelo sobe para qual bairro?', ['Santa Teresa', 'Barra da Tijuca', 'Urca', 'Madureira']],
        ['A Garota da canção famosa era de…', ['Ipanema', 'Copacabana', 'Tijuca', 'Leme']],
        ['O Rio foi capital do Brasil até a inauguração de…', ['Brasília', 'Goiânia', 'São Paulo', 'Salvador']],
        ['Qual baía banha a cidade?', ['Guanabara', 'Todos os Santos', 'Sepetuba do Sul', 'Paranaguá']],
        ['Noel Rosa é ligado a qual bairro?', ['Vila Isabel', 'Leblon', 'Lagoa', 'Recreio']],
        ['Onde as escolas de samba desfilam?', ['Sapucaí', 'Aterro', 'Lagoa', 'Arpoador']],
      ],
    },
    mundo: {
      n: 'Volta ao Mundo', sub: 'Do Cairo a Nova York', cur: '$',
      groups: [
        ['África', ['Marraquexe', 'door'], ['Nairóbi', 'paw-print'], ['Cairo', 'sun']],
        ['Andes', ['Quito', 'mountains'], ['Lima', 'fish'], ['Bogotá', 'coffee']],
        ['Ásia tropical', ['Jacarta', 'motorcycle'], ['Bangkok', 'boat'], ['Nova Délhi', 'flower-lotus']],
        ['América do Sul', ['Montevidéu', 'fire'], ['Buenos Aires', 'music-notes'], ['São Paulo', 'buildings']],
        ['Europa do sul', ['Lisboa', 'tram'], ['Madri', 'guitar'], ['Roma', 'bank']],
        ['Novos rumos', ['Toronto', 'leaf'], ['Dubai', 'building'], ['Sydney', 'sailboat']],
        ['Capitais clássicas', ['Berlim', 'beer-stein'], ['Londres', 'umbrella-simple'], ['Paris', 'wine']],
        ['Megacidades', ['Seul', 'robot'], ['Tóquio', 'train-simple'], ['Nova York', 'city']],
        ['Caribe e México', ['Havana', 'taxi'], ['Panamá', 'bridge'], ['Cidade do México', 'pepper']],
        ['Europa central', ['Praga', 'castle-turret'], ['Viena', 'music-notes-simple'], ['Amsterdã', 'bicycle']],
      ],
      spots: [['Bali', 'waves'], ['Fernando de Noronha', 'fish-simple'], ['Maldivas', 'umbrella'], ['Havaí', 'flower']],
      corners: [['Partida', 'flag-checkered'], ['Ilha deserta', 'island'], ['Grande Festival', 'trophy'], ['Aeroporto', 'airplane-tilt']],
      resort: 'Paraíso', resorts: 'Paraísos',
      jail: 'preso na ilha', fest: 'o festival', fly: 'avião',
      cards: {
        ganha: ['Milhas acumuladas', 'Trocou tudo por dinheiro.'],
        perde: ['Excesso de bagagem', 'Aquele casaco custou caro.'],
        aniver: ['Aniversário a bordo', 'Cada passageiro dá um presente.'],
        start: ['Voo de volta', 'Vai direto para a Partida.'],
        jail: ['Barco errado', 'Foi parar na ilha deserta.'],
        fly: ['Classe executiva', 'Vai para o Aeroporto e escolhe o destino na próxima.'],
        volta: ['Esqueceu o passaporte', 'Volta 3 casas para buscar.'],
        obra: ['Investidor-anjo', 'Uma casa sua sobe um nível, de graça.'],
        justica: ['Fundo solidário', 'O líder divide parte do caixa com o último colocado.'],
        passe: ['Convidado VIP', 'Guarde: o próximo aluguel sai de graça.'],
        meia: ['Cupom de 50%', 'Guarde: paga metade de um aluguel.'],
        livre: ['Bote salva-vidas', 'Guarde: sai da ilha na hora.'],
        apagao: ['Apagão geral', 'Escolha uma cidade rival: 2 rodadas sem aluguel.'],
        rebaixa: ['Nota baixa no guia', 'Escolha uma cidade rival para perder um nível.'],
      },
      events: {
        salario: ['Bônus anual', 'Passar pela Partida paga em dobro.'],
        feriado: ['Alta temporada', 'Paraísos cobram o dobro.'],
        obras: ['Crédito barato', 'Comprar e construir com 40% de desconto.'],
        temporal: ['Greve geral', 'Um lado do tabuleiro cobra só metade.'],
        boom: ['Destino do ano', 'Uma cor inteira cobra o dobro.'],
        chuva: ['Chuva de dinheiro', 'Há sacos de dinheiro nas casas. Passou, pegou.'],
        rateio: ['Fundo solidário', 'O líder ajuda o último colocado.'],
        relampago: ['Desafio relâmpago', 'Todo mundo joga agora.'],
      },
      quiz: [
        ['Qual é a capital da Austrália?', ['Camberra', 'Sydney', 'Melbourne', 'Perth']],
        ['Qual é a capital do Canadá?', ['Ottawa', 'Toronto', 'Vancouver', 'Montreal']],
        ['Machu Picchu fica em qual país?', ['Peru', 'Chile', 'Bolívia', 'Equador']],
        ['Qual rio passa por Paris?', ['Sena', 'Tâmisa', 'Danúbio', 'Reno']],
        ['O Coliseu fica em qual cidade?', ['Roma', 'Atenas', 'Istambul', 'Madri']],
        ['Fernando de Noronha pertence a qual estado?', ['Pernambuco', 'Bahia', 'Ceará', 'Alagoas']],
        ['Qual é a moeda do Japão?', ['Iene', 'Yuan', 'Won', 'Rúpia']],
        ['Qual destes países fica em dois continentes?', ['Turquia', 'Portugal', 'Peru', 'Quênia']],
        ['Qual é o maior oceano do mundo?', ['Pacífico', 'Atlântico', 'Índico', 'Ártico']],
        ['Nairóbi é a capital de…', ['Quênia', 'Egito', 'Nigéria', 'Gana']],
        ['O tango é típico de qual cidade?', ['Buenos Aires', 'Lima', 'Bogotá', 'Havana']],
        ['Bali faz parte de qual país?', ['Indonésia', 'Tailândia', 'Filipinas', 'Malásia']],
      ],
    },
  };
  MAPS.rio.quiz[9] = ['Qual baía banha a cidade?', ['Guanabara', 'Todos os Santos', 'Ilha Grande', 'Paranaguá']];

  // nome e ícone padrão de uma casa do tabuleiro (menos as especiais)
  function place(map, T) { const m = MAPS[map]; return T.t === 'c' ? m.groups[Math.floor(T.id / 3)][1 + T.id % 3] : T.t === 'r' ? m.spots[T.r] : m.corners[T.c]; }
  const M = { board, place, SIZES, GROUP_COLORS, SPECIAL, MAPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.RMMaps = M;
})(typeof self !== 'undefined' ? self : this);
