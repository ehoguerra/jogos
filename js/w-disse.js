/* Rolê — frases do Disse me Disse, 100 para cada modo. HIST: histórias para desenhar e descrever; CENA: cenários para o Puxadinho; COISA: desenhos simples para o De memória. Textos próprios. */
(function (root) {
  'use strict';
  const L = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);
  const HIST = L(`
Uma capivara dirigindo um ônibus lotado
O padeiro que assou um pão do tamanho da casa
Um polvo tocando bateria sozinho
A vovó ganhando uma corrida de patins
Um cachorro passeando com o dono na coleira
O elevador que só sobe até a lua
Uma galinha de óculos lendo jornal
Um pinguim vendendo sorvete na praia
O dentista com medo da escova de dentes
Uma vaca pulando de paraquedas
O astronauta que esqueceu a marmita
Um jacaré escovando os dentes com vassoura
O carteiro entregando carta para um peixe
Uma girafa presa na porta do banheiro
Um fantasma com medo do escuro
A formiga carregando uma melancia nas costas
Um urso fazendo aula de balé
O rei usando panela no lugar da coroa
Um caracol multado por excesso de velocidade
A chuva de brigadeiro na festa de aniversário
Um gato pilotando um avião de papel
O boneco de neve na fila do sol
Uma tartaruga ultrapassando uma moto
O médico examinando um relógio doente
Um macaco cortando o cabelo do leão
A nuvem que chora em cima de uma pessoa só
Um robô varrendo o deserto
O pescador que pescou um sofá
Uma coruja dormindo durante a aula
Um dinossauro tentando amarrar o sapato
O pirata que tem medo de água
Uma abelha pagando a conta de luz
O bombeiro apagando vela de bolo
Um elefante escondido atrás de um poste
A bruxa trocando a vassoura por aspirador
Um sapo cantando no chuveiro
O fazendeiro ordenhando uma nuvem
Uma baleia dentro de uma banheira
O semáforo dançando no meio da rua
Um camelo comprando garrafa de água
A minhoca usando dez pares de sapato
O goleiro defendendo um queijo gigante
Um vampiro tomando suco de tomate
A sereia andando de bicicleta
O mágico que tirou um hipopótamo da cartola
Um porco-espinho estourando balões na festa
A lua tomando café com o sol
Um papagaio contando segredo no microfone
O cozinheiro correndo atrás do almoço
Uma família morando dentro de um tênis
O rato que instalou alarme no queijo
Um tubarão com boia de patinho
A estátua que saiu para comprar pão
Um esquilo guardando nozes no banco
O ladrão que roubou a própria casa
Uma zebra procurando as listras perdidas
O carro que só anda de ré
Um peixe levando o aquário para passear
A professora dando aula para cadeiras
O gigante penteando uma formiga
Um bode comendo a lição de casa
O disco voador parado no lava-jato
Uma aranha fazendo tricô no inverno
O nadador atravessando um prato de sopa
Um leão na fila do cabeleireiro
A múmia desenrolando no vento
O jardineiro regando um guarda-chuva
Um canguru carregando compras na bolsa
A cama que fugiu de quem ronca
Um pato de terno indo trabalhar
O alpinista escalando um bolo de casamento
Uma lagosta cortando papel na escola
O cavaleiro lutando contra um ventilador
Um morcego dormindo no varal
A princesa consertando o motor do carro
O dragão acendendo a churrasqueira
Uma foca equilibrando a louça suja
O detetive seguindo as próprias pegadas
Um cavalo jogando xadrez com um cavaleiro
A melancia que virou piscina
O faxineiro limpando uma nuvem preta
Uma ovelha contando pessoas para dormir
O trem que parou para cheirar uma flor
Um hamster malhando na academia
A árvore que tem medo de passarinho
O garçom patinando com vinte pratos
Um tamanduá limpando o formigueiro
O violinista tocando para as vacas
Uma preguiça chegando atrasada na corrida
O extraterrestre comendo pastel na feira
Um guarda-chuva com medo de chuva
A geladeira usando cachecol
O burro ensinando matemática
Uma pizza fugindo do forno
Um coelho puxando o mágico da cartola
O sorvete que casou com a casquinha
Um avestruz procurando a própria cabeça
A escada rolante que virou tobogã
O despertador que dorme demais
Um peixe-boi flutuando com balões
`), CENA = L(`
Uma festa junina no meio do mar
O quarto mais bagunçado do mundo
Um zoológico onde os bichos visitam as pessoas
A cozinha de um gigante
Um dia de feira na lua
O ônibus mais cheio da cidade
Uma praia no inverno
O castelo construído pelo cachorro
Um piquenique que deu errado
A fábrica de monstros simpáticos
Uma rua onde tudo é de comer
O fundo do mar em dia de festa
Um circo dentro de um apartamento
A sala de aula dos animais
Um engarrafamento no céu
O jardim da bruxa boazinha
Uma ilha com um morador só
O supermercado depois da promoção
Um churrasco na chuva
A casa na árvore dos sonhos
Um show de rock no galinheiro
O laboratório do cientista distraído
Uma cidade debaixo da cama
O parque de diversões abandonado
Um casamento de robôs
A oficina que conserta brinquedos
Um campeonato de bolo
O navio pirata na piscina
Uma noite de acampamento com visitas
O salão de beleza dos leões
Um aeroporto para passarinhos
A torcida mais animada do estádio
Uma tempestade de coisas esquisitas
O museu de coisas inúteis
Um trem cruzando a floresta
A lavanderia mágica
Uma padaria no espaço
O deserto com uma única sombra
Um hospital de bonecas
A vila dentro de um cogumelo
Um desfile de carnaval de insetos
O sótão da vovó
Uma corrida de carrinhos de mercado
O restaurante servido por macacos
Um lago com um segredo no fundo
A mudança mais atrapalhada
Um prédio torto cheio de gente
O escritório dos gatos
Uma pescaria na nuvem
O camarim do palhaço
Um vulcão que solta confete
A biblioteca dos fantasmas
Uma fazenda ao contrário
O recreio na escola de magia
Um cinema para dinossauros
A garagem do inventor
Uma guerra de travesseiros
O ponto de ônibus no fim do mundo
Um spa para elefantes
A horta das verduras gigantes
Uma cachoeira de suco
O armário que leva para outro lugar
Um jogo de futebol na lama
A estação de esqui no Nordeste
Uma fila que não acaba nunca
O aniversário do caracol
Um submarino com vista para a rua
A cabana no meio da neve
Uma aula de natação para gatos
O telhado onde os vizinhos se encontram
Um mercado de poções
A redação de um jornal de fofoca animal
Uma ponte entre duas montanhas
O dia em que a gravidade acabou
Um concurso de chapéus estranhos
A caverna do dragão organizado
Uma viagem de família no carro pequeno
O banheiro do hotel de luxo
Um pomar com frutas inventadas
A praça num domingo de sol
Uma pista de dança no telhado
O quartel dos bombeiros sapecas
Um rio cheio de barcos de papel
A loja de óculos para bichos
Uma torre feita de cadeiras
O porão do cientista maluco
Um baile de máscaras na floresta
A estufa das plantas famintas
Uma manhã de neve na cidade grande
O correio dos pombos
Um parque aquático para formigas
A arquibancada dos vizinhos curiosos
Uma expedição ao centro da geladeira
O ateliê do pintor desastrado
Um farol cercado de sereias
A maior rede do Brasil
Uma quermesse cheia de surpresas
O planeta dos cachorros
Uma roda-gigante no quintal
A última loja aberta da cidade
`), COISA = L(`
Uma casa com chaminé torta
Um gato de chapéu
Uma bicicleta de três rodas
Um peixe com pernas
Uma xícara soltando fumaça
Um cacto com flor
Um foguete decolando
Um barco com duas velas
Um boneco com um braço só para cima
Uma pizza faltando um pedaço
Um caracol com janela na concha
Um relógio marcando três horas
Uma cobra enrolada num galho
Um avião com listras
Uma cadeira de balanço
Um bolo de três andares
Um guarda-chuva virado pelo vento
Um cachorro com osso
Uma lâmpada acesa
Um violão sem corda
Uma borboleta de asas diferentes
Um carro com escada em cima
Uma tartaruga de tênis
Um balão com cesto
Um sorvete de duas bolas caindo
Uma chave muito grande
Um pássaro na gaiola aberta
Um caranguejo sorrindo
Uma flor com cinco pétalas
Um robô quadrado
Um castelo com duas torres
Uma mala cheia de adesivos
Um ônibus de dois andares
Um elefante visto de frente
Uma árvore com um balanço
Um par de óculos de sol
Um polvo com seis braços
Uma garrafa com mensagem dentro
Um sino com laço
Uma aranha na teia
Um caminhão de melancia
Um pinguim de gravata
Uma ponte com três arcos
Um abacaxi de óculos
Um trem de dois vagões
Uma escada encostada na lua
Um tambor com duas baquetas
Uma galinha chocando ovos
Um moinho de vento
Um telefone com fio enrolado
Uma vela derretendo
Um coelho com uma orelha caída
Um submarino com periscópio
Uma pipa com rabo comprido
Um hambúrguer de quatro andares
Um pirata sem chapéu
Uma tesoura cortando papel
Um jacaré de boca aberta
Uma banheira cheia de espuma
Um dado mostrando o cinco
Uma mão fazendo joinha
Um cavalo de carrossel
Uma tenda de acampamento
Um vulcão soltando fumaça
Uma coroa com três pontas
Um esqueleto de peixe
Uma nuvem com raio
Um pato na lagoa
Um presente com laço enorme
Uma vaca com sino
Um farol listrado
Um tênis desamarrado
Uma joaninha com sete pintas
Um copo com canudo dobrado
Uma bruxa na vassoura
Um rosto de sobrancelha grossa
Uma torneira pingando
Um dinossauro de pescoço comprido
Uma bola em cima de um cubo
Um boneco de neve sem nariz
Uma mochila aberta
Um girassol inclinado
Uma porta entreaberta
Um cogumelo com pintas
Uma âncora com corda
Um leão penteado
Uma fogueira com três troncos
Um disco voador com antena
Uma meia furada
Um porco de asas
Uma banana descascada pela metade
Um semáforo com carinha
Uma montanha com bandeira no topo
Um regador molhando um vaso
Uma cama com pé quebrado
Um palhaço de cabelo espetado
Uma lupa em cima de uma formiga
Um helicóptero pequeno
Uma árvore de Natal torta
Um travesseiro com asas
`);
  const W = { HIST, CENA, COISA };
  if (typeof module !== 'undefined' && module.exports) module.exports = W; else root.RMDisse = W;
})(typeof self !== 'undefined' ? self : this);
