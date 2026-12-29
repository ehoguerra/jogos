/* Rolê — perguntas do Sabe-Tudo: 6 categorias com 100 cada.
   Uma por linha: dificuldade|pergunta|certa|errada|errada|errada. A certa vem sempre primeiro; o jogo embaralha. */
(function (root) {
  'use strict';
  // chave da opção, nome, cor, ícone
  const CATS = [['br', 'Brasil', '#14804a', 'tree-palm'], ['mu', 'Mundo', '#1c68c9', 'globe-hemisphere-west'], ['ci', 'Ciência e natureza', '#0b7f8c', 'flask'], ['es', 'Esporte', '#c9501a', 'soccer-ball'], ['ar', 'Arte e cultura pop', '#b8307a', 'palette'], ['di', 'Dia a dia e curiosidades', '#8a5a00', 'coffee']];
  const TXT = [
    // ---------- Brasil ----------
    `1|Qual é a capital do Brasil?|Brasília|Rio de Janeiro|São Paulo|Salvador
2|Qual foi a primeira capital do Brasil?|Salvador|Rio de Janeiro|Brasília|Recife
1|Em que ano os portugueses chegaram ao Brasil?|1500|1492|1530|1549
1|Quem comandava a esquadra portuguesa que chegou ao Brasil em 1500?|Pedro Álvares Cabral|Vasco da Gama|Cristóvão Colombo|Américo Vespúcio
1|Em que dia se comemora a Independência do Brasil?|7 de setembro|15 de novembro|21 de abril|12 de outubro
1|Quem proclamou a Independência do Brasil?|Dom Pedro I|Dom Pedro II|Dom João VI|Deodoro da Fonseca
2|Qual é o maior estado do Brasil em área?|Amazonas|Pará|Mato Grosso|Minas Gerais
2|Qual é o menor estado do Brasil em área?|Sergipe|Alagoas|Espírito Santo|Rio de Janeiro
1|Em que cidade fica o Cristo Redentor?|Rio de Janeiro|Salvador|Niterói|Vitória
1|Qual é o maior bioma do Brasil?|Amazônia|Cerrado|Caatinga|Pampa
2|Qual destes biomas só existe no Brasil?|Caatinga|Pampa|Amazônia|Pantanal
1|Que árvore deu nome ao Brasil?|Pau-brasil|Ipê|Jacarandá|Seringueira
1|Qual é a moeda do Brasil?|Real|Peso|Cruzeiro|Guarani
2|Em que ano o Real começou a circular?|1994|1989|1990|1999
1|O acarajé é um prato típico de qual estado?|Bahia|Goiás|Paraná|Acre
1|De que planta é feito o chimarrão?|Erva-mate|Camomila|Boldo|Hortelã
1|O pão de queijo é símbolo da cozinha de qual estado?|Minas Gerais|Pará|Ceará|Santa Catarina
2|O tacacá é um caldo típico de qual região?|Norte|Sul|Sudeste|Centro-Oeste
1|Qual é a capital de Minas Gerais?|Belo Horizonte|Ouro Preto|Uberlândia|Juiz de Fora
1|Qual é a capital do Ceará?|Fortaleza|Natal|Teresina|São Luís
2|Qual é a capital do Piauí?|Teresina|Parnaíba|São Luís|Imperatriz
2|Qual é a capital do Acre?|Rio Branco|Porto Velho|Macapá|Boa Vista
3|Qual é a capital de Roraima?|Boa Vista|Rio Branco|Macapá|Porto Velho
2|Qual é a capital do Tocantins?|Palmas|Araguaína|Goiânia|Gurupi
2|Qual é a capital do Amapá?|Macapá|Belém|Manaus|Boa Vista
2|Qual é a capital do Espírito Santo?|Vitória|Vila Velha|Guarapari|Cariacica
1|Qual é a capital do Rio Grande do Sul?|Porto Alegre|Florianópolis|Curitiba|Caxias do Sul
3|Que capital fica na ilha de Upaon-Açu?|São Luís|Vitória|Florianópolis|Natal
1|Qual rio é chamado carinhosamente de Velho Chico?|São Francisco|Tietê|Paraná|Tocantins
2|Em que estado nasce o rio São Francisco?|Minas Gerais|Bahia|Goiás|Pernambuco
1|Em que oceano deságua o rio Amazonas?|Atlântico|Pacífico|Índico|Ártico
2|Perto de Manaus, o rio Solimões se encontra com qual rio?|Negro|Madeira|Tapajós|Xingu
1|As Cataratas do Iguaçu, no lado brasileiro, ficam em qual estado?|Paraná|Santa Catarina|Rio Grande do Sul|Mato Grosso do Sul
2|Qual é o pico mais alto do Brasil?|Pico da Neblina|Pico da Bandeira|Dedo de Deus|Pico das Agulhas Negras
3|Em que estado fica o Pico da Neblina?|Amazonas|Roraima|Acre|Pará
1|Os Lençóis, parque de dunas com lagoas de água doce, ficam em qual estado?|Maranhão|Piauí|Ceará|Sergipe
2|Fernando de Noronha pertence a qual estado?|Pernambuco|Rio Grande do Norte|Paraíba|Ceará
2|O Pantanal brasileiro fica em quais estados?|Mato Grosso e Mato Grosso do Sul|Goiás e Tocantins|Bahia e Sergipe|Acre e Rondônia
2|Qual cidade mineira se chamava Vila Rica?|Ouro Preto|Mariana|Diamantina|São João del-Rei
1|Tiradentes foi executado por participar de qual movimento?|Inconfidência Mineira|Conjuração Baiana|Cabanagem|Balaiada
3|Qual era o nome completo de Tiradentes?|Joaquim José da Silva Xavier|José Bonifácio de Andrada|Tomás Antônio Gonzaga|Cláudio Manuel da Costa
1|Quem assinou a Lei Áurea?|Princesa Isabel|Dom Pedro II|Maria Leopoldina|Carlota Joaquina
2|Em que ano foi assinada a Lei Áurea?|1888|1822|1889|1871
1|Quem proclamou a República em 1889?|Deodoro da Fonseca|Dom Pedro II|Rui Barbosa|Getúlio Vargas
3|Quem foi o primeiro presidente civil do Brasil?|Prudente de Morais|Campos Sales|Floriano Peixoto|Afonso Pena
1|Qual presidente mandou construir Brasília?|Juscelino Kubitschek|Getúlio Vargas|Jânio Quadros|João Goulart
2|Em que ano Brasília foi inaugurada?|1960|1950|1955|1964
2|Quem fez o plano urbanístico de Brasília?|Lúcio Costa|Oscar Niemeyer|Burle Marx|Athos Bulcão
1|Visto do alto, o plano de Brasília costuma ser comparado a quê?|Um avião|Uma estrela|Um coração|Um navio
1|Qual quilombo foi liderado por Zumbi?|Palmares|Jabaquara|Campo Grande|Ambrósio
2|Em que dia se comemora a Consciência Negra?|20 de novembro|13 de maio|19 de abril|2 de julho
3|Em que serra de Alagoas ficava o Quilombo dos Palmares?|Serra da Barriga|Serra da Canastra|Serra do Mar|Serra dos Órgãos
2|Quem foi o líder religioso do arraial de Canudos?|Antônio Conselheiro|Padre Cícero|Frei Caneca|Lampião
2|A Revolução Farroupilha aconteceu em qual estado de hoje?|Rio Grande do Sul|Paraná|Bahia|Pará
3|A Cabanagem foi uma revolta de qual província?|Grão-Pará|Pernambuco|São Paulo|Bahia
1|Qual era o apelido do cangaceiro Virgulino Ferreira da Silva?|Lampião|Corisco|Besouro|Volta Seca
2|Que imperador governou o Brasil por quase meio século?|Dom Pedro II|Dom Pedro I|Dom João VI|Dom José I
3|Qual capital brasileira fica mais a leste?|João Pessoa|Recife|Natal|Maceió
3|Qual é o ponto mais ao sul do Brasil?|Arroio Chuí|Ponta do Seixas|Monte Caburaí|Serra da Contamana
3|O Monte Caburaí, ponto mais ao norte do Brasil, fica em qual estado?|Roraima|Amapá|Amazonas|Pará
2|Quais países da América do Sul não fazem fronteira com o Brasil?|Chile e Equador|Peru e Bolívia|Uruguai e Paraguai|Colômbia e Venezuela
2|Quantas estrelas há na bandeira do Brasil?|27|26|25|21
1|O que está escrito na faixa da bandeira do Brasil?|Ordem e Progresso|Independência ou Morte|Paz e Liberdade|União e Trabalho
3|Quem compôs a música do Hino Nacional Brasileiro?|Francisco Manuel da Silva|Joaquim Osório Duque-Estrada|Carlos Gomes|Heitor Villa-Lobos
1|O frevo é uma dança típica de qual estado?|Pernambuco|Amazonas|Goiás|Paraná
2|O Círio de Nazaré mais famoso acontece em qual capital?|Belém|Manaus|Recife|São Luís
2|A festa dos bois Garantido e Caprichoso acontece em qual cidade?|Parintins|Santarém|Olinda|Caruaru
1|O Elevador Lacerda fica em qual cidade?|Salvador|Recife|Rio de Janeiro|Fortaleza
2|O mercado Ver-o-Peso fica em qual cidade?|Belém|Manaus|Salvador|Fortaleza
2|Em qual avenida de São Paulo fica o MASP?|Avenida Paulista|Avenida São João|Avenida Ipiranga|Avenida Tiradentes
2|O Teatro Amazonas foi construído durante qual ciclo econômico?|Borracha|Café|Ouro|Cana-de-açúcar
2|Quem esculpiu os profetas de pedra-sabão de Congonhas?|Aleijadinho|Mestre Valentim|Victor Meirelles|Mestre Ataíde
2|Que produto dominava as exportações do Brasil por volta de 1900?|Café|Soja|Algodão|Cacau
3|Qual é a ave símbolo do Brasil?|Sabiá-laranjeira|Arara-azul|Tucano|Bem-te-vi
1|Que animal aparece na nota de 50 reais?|Onça-pintada|Garoupa|Arara|Mico-leão-dourado
2|Que animal aparece na nota de 100 reais?|Garoupa|Onça-pintada|Tartaruga-marinha|Lobo-guará
2|Que animal aparece na nota de 200 reais?|Lobo-guará|Tamanduá-bandeira|Garoupa|Tatu-bola
2|A usina de Itaipu fica na fronteira do Brasil com qual país?|Paraguai|Argentina|Uruguai|Bolívia
3|A usina de Itaipu foi construída em qual rio?|Paraná|Iguaçu|Uruguai|São Francisco
2|O navio Kasato Maru trouxe ao Brasil os primeiros imigrantes de qual país?|Japão|Itália|Alemanha|Líbano
2|Blumenau, em Santa Catarina, foi fundada por imigrantes de qual origem?|Alemã|Italiana|Japonesa|Polonesa
3|Que tratado incorporou o Acre ao Brasil em 1903?|Petrópolis|Tordesilhas|Madri|Assunção
2|Que tratado dividiu novas terras entre Portugal e Espanha em 1494?|Tordesilhas|Madri|Petrópolis|Utrecht
2|Como se chamavam as faixas de terra em que Portugal dividiu o Brasil?|Capitanias hereditárias|Sesmarias|Comarcas|Freguesias
3|Quem foi o primeiro governador-geral do Brasil?|Tomé de Sousa|Mem de Sá|Duarte da Costa|Martim Afonso de Sousa
2|Quem escreveu a carta que contou ao rei a chegada ao Brasil?|Pero Vaz de Caminha|Padre Anchieta|Hans Staden|Padre Antônio Vieira
3|Quem governou o Brasil holandês, com sede no Recife?|Maurício de Nassau|Duarte Coelho|Villegagnon|Mem de Sá
2|Em que ano a família real portuguesa chegou ao Brasil?|1808|1822|1789|1815
1|Que prato leva feijão-preto, carnes e costuma ter laranja ao lado?|Feijoada|Moqueca|Barreado|Vatapá
3|O barreado é um prato típico de qual estado?|Paraná|Bahia|Pernambuco|Pará
2|Qual árvore é símbolo do Paraná?|Araucária|Ipê-amarelo|Seringueira|Carnaúba
2|Como se chamava o avião de Santos Dumont que voou em Paris em 1906?|14-Bis|Demoiselle|Flyer|Balão Brasil
2|Santos Dumont contornou qual monumento com um dirigível em 1901?|Torre Eiffel|Arco do Triunfo|Big Ben|Coliseu
3|A Revolta da Vacina, de 1904, foi contra a vacina de qual doença?|Varíola|Febre amarela|Sarampo|Gripe
2|Qual instituto de São Paulo é famoso pelo soro contra picada de cobra?|Butantan|Manguinhos|Biológico|Adolfo Lutz
3|O Morro do Pai Inácio fica em qual chapada?|Chapada Diamantina|Chapada dos Veadeiros|Chapada dos Guimarães|Chapada do Araripe
2|Qual cidade gaúcha é famosa pelo festival de cinema?|Gramado|Pelotas|Rio Grande|Bento Gonçalves
1|Em qual cidade serrana Dom Pedro II passava o verão?|Petrópolis|Teresópolis|Nova Friburgo|Campos do Jordão
3|Nova Friburgo foi fundada por imigrantes de qual país?|Suíça|Portugal|Áustria|Holanda
3|Qual lei de 1871 declarou livres os filhos de mulheres escravizadas?|Lei do Ventre Livre|Lei Áurea|Lei dos Sexagenários|Lei Eusébio de Queirós`,
    // ---------- Mundo ----------
    `1|Qual é a capital da França?|Paris|Lyon|Marselha|Nice
1|Qual é a capital da Itália?|Roma|Milão|Veneza|Nápoles
1|Qual é a capital da Argentina?|Buenos Aires|Córdoba|Rosário|Mendoza
1|Qual é a capital do Japão?|Tóquio|Quioto|Osaka|Hiroshima
1|Qual é a capital da Espanha?|Madri|Barcelona|Sevilha|Valência
1|Qual é a capital da Alemanha?|Berlim|Munique|Hamburgo|Frankfurt
2|Qual é a capital do Canadá?|Ottawa|Toronto|Montreal|Vancouver
2|Qual é a capital da Austrália?|Camberra|Sydney|Melbourne|Perth
2|Qual é a capital da Turquia?|Ancara|Istambul|Esmirna|Antália
3|Qual é a capital da Nova Zelândia?|Wellington|Auckland|Christchurch|Queenstown
1|Qual é a capital de Portugal?|Lisboa|Porto|Coimbra|Braga
1|Qual é a capital da Rússia?|Moscou|São Petersburgo|Kiev|Kazan
1|Qual é a capital da Grécia?|Atenas|Esparta|Tessalônica|Olímpia
2|Qual é a capital da Índia?|Nova Délhi|Mumbai|Calcutá|Bangalore
3|Qual é a capital do Vietnã?|Hanói|Ho Chi Minh|Bangcoc|Phnom Penh
3|Qual é a capital do Quênia?|Nairóbi|Mombaça|Kampala|Acra
3|Qual é a capital da Islândia?|Reykjavik|Oslo|Helsinque|Tallinn
2|Qual é a capital da Noruega?|Oslo|Bergen|Estocolmo|Copenhague
2|Qual é a capital da Hungria?|Budapeste|Bucareste|Praga|Belgrado
3|Qual é a capital da Romênia?|Bucareste|Budapeste|Sófia|Varsóvia
1|Qual é a capital do Peru?|Lima|Cusco|Quito|Arequipa
1|Qual é a capital do Uruguai?|Montevidéu|Punta del Este|Assunção|Salto
2|Qual é a capital da Colômbia?|Bogotá|Medellín|Cali|Cartagena
2|Qual é a capital de Cuba?|Havana|Varadero|San Juan|Kingston
2|Qual é a capital de Angola?|Luanda|Maputo|Benguela|Bissau
2|Qual é a capital de Moçambique?|Maputo|Luanda|Beira|Praia
1|Qual é o maior país do mundo em área?|Rússia|China|Canadá|Estados Unidos
1|Qual é o menor país do mundo em área?|Vaticano|Mônaco|San Marino|Malta
1|Qual é o maior oceano do mundo?|Pacífico|Atlântico|Índico|Ártico
1|Em que continente fica o Marrocos?|África|Ásia|Europa|Oceania
1|Qual é a montanha mais alta do mundo acima do nível do mar?|Everest|K2|Aconcágua|Kilimanjaro
2|Qual é a montanha mais alta da América do Sul?|Aconcágua|Chimborazo|Pico da Neblina|Huascarán
2|Qual é a montanha mais alta da África?|Kilimanjaro|Monte Quênia|Monte Meru|Toubkal
1|Qual é o maior deserto quente do mundo?|Saara|Atacama|Gobi|Kalahari
2|Em que país fica a maior parte do deserto do Atacama?|Chile|Peru|Bolívia|Argentina
1|Em que país ficam as pirâmides de Gizé?|Egito|México|Sudão|Iraque
1|Em que país fica Machu Picchu?|Peru|Bolívia|Equador|México
2|Que povo construiu Machu Picchu?|Incas|Maias|Astecas|Olmecas
3|Em que país fica o templo de Angkor Wat?|Camboja|Tailândia|Índia|Vietnã
1|Em que país fica o Taj Mahal?|Índia|Paquistão|Irã|Turquia
2|Que país deu a Estátua da Liberdade aos Estados Unidos?|França|Inglaterra|Espanha|Holanda
2|Em que cidade italiana fica a torre inclinada mais famosa?|Pisa|Siena|Gênova|Verona
2|A cidade de Petra, esculpida em rocha rosada, fica em qual país?|Jordânia|Egito|Líbano|Omã
2|As ilhas Galápagos pertencem a qual país?|Equador|Chile|Peru|Colômbia
2|A Ilha de Páscoa pertence a qual país?|Chile|Peru|Austrália|Equador
3|Como se chamam as grandes estátuas da Ilha de Páscoa?|Moais|Totens|Menires|Esfinges
3|Qual é a língua oficial da Áustria?|Alemão|Húngaro|Italiano|Tcheco
2|Qual destes países africanos tem o português como língua oficial?|Angola|Senegal|Nigéria|Gana
2|Qual destes países da Ásia tem o português como língua oficial?|Timor-Leste|Filipinas|Malásia|Camboja
2|Qual canal liga o Mar Mediterrâneo ao Mar Vermelho?|Suez|Panamá|Corinto|Kiel
1|Qual canal liga os oceanos Atlântico e Pacífico?|Panamá|Suez|Corinto|Kiel
2|Que estreito separa a Europa da África?|Gibraltar|Bering|Magalhães|Dardanelos
2|Que estreito separa a Ásia da América do Norte?|Bering|Gibraltar|Ormuz|Málaca
3|Que estreito fica no sul do Chile e liga dois oceanos?|Magalhães|Bering|Bósforo|Ormuz
2|Que rio passa por Paris?|Sena|Tâmisa|Reno|Danúbio
2|Que rio passa por Londres?|Tâmisa|Sena|Volga|Tejo
3|Que rio passa por Viena, Budapeste e Belgrado?|Danúbio|Reno|Volga|Elba
3|Qual é o lago mais profundo do mundo?|Baikal|Titicaca|Vitória|Superior
2|Que lago fica na fronteira entre Peru e Bolívia?|Titicaca|Maracaibo|Baikal|Nicarágua
1|Em qual destes mares é fácil boiar, de tanto sal na água?|Mar Morto|Mar Negro|Mar Báltico|Mar do Norte
1|Em que continente fica a Nova Zelândia?|Oceania|Ásia|Europa|África
1|Qual país tem formato parecido com o de uma bota?|Itália|Grécia|Portugal|Chile
1|De que país é a bandeira branca com um círculo vermelho?|Japão|Bangladesh|Coreia do Sul|China
2|Que folha aparece na bandeira do Canadá?|Bordo|Carvalho|Videira|Oliveira
3|Qual é o único país com bandeira que não tem quatro lados?|Nepal|Butão|Suíça|Catar
3|Que árvore aparece na bandeira do Líbano?|Cedro|Oliveira|Palmeira|Figueira
2|Em que ano o ser humano pisou na Lua pela primeira vez?|1969|1959|1972|1965
2|Em que ano caiu o Muro de Berlim?|1989|1979|1991|1961
2|Em que ano começou a Segunda Guerra Mundial?|1939|1914|1941|1945
2|Em que ano terminou a Segunda Guerra Mundial?|1945|1939|1918|1950
3|Em que ano começou a Primeira Guerra Mundial?|1914|1918|1905|1939
2|Em que ano começou a Revolução Francesa?|1789|1776|1815|1848
3|Em que ano os Estados Unidos declararam independência?|1776|1789|1812|1865
1|Que navio afundou em 1912 depois de bater num iceberg?|Titanic|Lusitania|Santa Maria|Endurance
2|Quem foi o primeiro presidente dos Estados Unidos?|George Washington|Abraham Lincoln|Thomas Jefferson|Benjamin Franklin
1|Que navegador chegou às Américas em 1492?|Cristóvão Colombo|Pedro Álvares Cabral|Vasco da Gama|Marco Polo
2|Quem chegou à Índia pelo mar, contornando a África, em 1498?|Vasco da Gama|Bartolomeu Dias|Cristóvão Colombo|Diogo Cão
2|Quem comandou a partida da primeira volta ao mundo de navio?|Fernão de Magalhães|James Cook|Francis Drake|Marco Polo
2|Qual imperador francês foi derrotado em Waterloo?|Napoleão Bonaparte|Luís XIV|Carlos Magno|Luís XVI
2|Que rainha do Egito se aliou a Júlio César?|Cleópatra|Nefertiti|Hatshepsut|Nefertari
1|Que líder ficou preso 27 anos e depois presidiu a África do Sul?|Nelson Mandela|Desmond Tutu|Samora Machel|Patrice Lumumba
1|Que líder da Índia ficou famoso pela luta sem violência?|Mahatma Gandhi|Rabindranath Tagore|Indira Gandhi|Dalai Lama
3|Que pedra ajudou a decifrar os hieróglifos egípcios?|Pedra de Roseta|Pedra do Sol|Pedra de Ingá|Pedra da Gávea
2|A cidade de Pompeia foi soterrada por qual vulcão?|Vesúvio|Etna|Stromboli|Santorini
3|Que povo tinha a capital em Tenochtitlán?|Astecas|Incas|Maias|Toltecas
1|A Grande Muralha fica em qual país?|China|Mongólia|Japão|Coreia do Sul
2|Qual é a moeda do Japão?|Iene|Yuan|Won|Rupia
2|Qual é a moeda do Reino Unido?|Libra|Euro|Dólar|Coroa
3|Qual é a moeda da Suíça?|Franco|Euro|Coroa|Marco
3|Qual é a moeda da Índia?|Rupia|Iene|Rial|Baht
1|De que país vem a paella?|Espanha|Itália|México|Grécia
2|O kimchi é típico de qual país?|Coreia do Sul|Japão|Índia|Tailândia
3|Que país tem três capitais: Pretória, Cidade do Cabo e Bloemfontein?|África do Sul|Namíbia|Nigéria|Botsuana
3|A Transilvânia é uma região de qual país?|Romênia|Áustria|Bulgária|Polônia
2|Qual é a maior ilha do mundo, sem contar os continentes?|Groenlândia|Madagascar|Nova Guiné|Bornéu
2|Qual cidade fica em dois continentes, Europa e Ásia?|Istambul|Moscou|Atenas|Cairo
1|Qual cidade italiana é famosa pelos canais e gôndolas?|Veneza|Florença|Nápoles|Turim
2|Que nome Istambul tinha no Império Bizantino?|Constantinopla|Cartago|Troia|Alexandria
2|Que organização mundial nasceu em 1945 e tem sede em Nova York?|ONU|OTAN|Cruz Vermelha|FIFA
3|Quantas pontas tem a coroa da Estátua da Liberdade?|7|5|9|12`,
    // ---------- Ciência e natureza ----------
    `1|Qual é o Planeta Vermelho?|Marte|Vênus|Júpiter|Mercúrio
1|Qual é o maior planeta do Sistema Solar?|Júpiter|Saturno|Netuno|Terra
2|Qual é o planeta mais próximo do Sol?|Mercúrio|Vênus|Terra|Marte
1|Quantos planetas tem o Sistema Solar?|8|7|10|12
1|Qual planeta é famoso pelos anéis?|Saturno|Marte|Vênus|Mercúrio
3|Qual é o planeta mais quente do Sistema Solar?|Vênus|Mercúrio|Marte|Júpiter
1|O que é o Sol?|Uma estrela|Um planeta|Um cometa|Uma galáxia
1|Em que galáxia fica a Terra?|Via Láctea|Andrômeda|Galáxia do Triângulo|Galáxia do Sombreiro
3|Quanto tempo a luz do Sol leva para chegar à Terra, mais ou menos?|8 minutos|8 segundos|1 hora|1 dia
1|Qual é a fórmula química da água?|H2O|CO2|O2|NaCl
2|Qual gás é mais abundante no ar que respiramos?|Nitrogênio|Oxigênio|Gás carbônico|Argônio
1|Qual gás faz o balão de festa flutuar e deixa a voz fina?|Hélio|Oxigênio|Nitrogênio|Gás carbônico
2|Qual é o símbolo químico do ouro?|Au|Ag|Ou|Or
3|Qual é o símbolo químico da prata?|Ag|Au|Pt|Pr
2|Qual é o símbolo químico do ferro?|Fe|Fr|F|Ir
3|Qual é o símbolo químico do sódio?|Na|So|S|Sd
2|Qual metal é líquido à temperatura ambiente?|Mercúrio|Chumbo|Estanho|Zinco
1|A que temperatura a água ferve ao nível do mar?|100 °C|90 °C|120 °C|80 °C
2|De que elemento é feito o diamante?|Carbono|Silício|Ferro|Cálcio
2|Qual é o nome químico do sal de cozinha?|Cloreto de sódio|Bicarbonato de sódio|Nitrato de potássio|Carbonato de cálcio
1|Qual é o maior animal do mundo?|Baleia-azul|Elefante-africano|Tubarão-baleia|Lula-gigante
1|Qual é o animal mais alto do mundo?|Girafa|Elefante|Camelo|Avestruz
1|Qual é o animal mais rápido em corrida no chão?|Guepardo|Leão|Cavalo|Lebre
1|Qual é a maior ave do mundo?|Avestruz|Ema|Condor|Albatroz
1|Qual ave consegue voar para trás?|Beija-flor|Falcão|Andorinha|Coruja
1|Quantas patas tem uma aranha?|8|6|10|12
1|Quantas patas tem um inseto adulto?|6|8|4|10
3|Quantos corações tem um polvo?|3|1|2|8
1|A baleia pertence a qual grupo de animais?|Mamíferos|Peixes|Répteis|Anfíbios
1|O sapo pertence a qual grupo de animais?|Anfíbios|Répteis|Mamíferos|Peixes
1|O morcego pertence a qual grupo de animais?|Mamíferos|Aves|Répteis|Insetos
2|Qual destes mamíferos bota ovos?|Ornitorrinco|Canguru|Golfinho|Bicho-preguiça
3|Qual destes animais é um marsupial?|Gambá|Capivara|Tatu|Quati
1|Em que animal o girino se transforma?|Sapo|Peixe|Lagarto|Cobra
1|Em que animal a lagarta se transforma?|Borboleta|Minhoca|Grilo|Libélula
1|Qual é o maior roedor do mundo?|Capivara|Castor|Paca|Ratazana
2|Qual é o maior felino das Américas?|Onça-pintada|Puma|Jaguatirica|Lince
2|Qual é o maior felino do mundo?|Tigre|Leão|Onça-pintada|Leopardo
1|Como a planta produz seu alimento com a luz do sol?|Fotossíntese|Digestão|Fermentação|Germinação
2|Que pigmento deixa as folhas verdes?|Clorofila|Melanina|Caroteno|Hemoglobina
1|Que parte da planta puxa a água do solo?|Raiz|Folha|Flor|Fruto
2|Qual é o maior órgão do corpo humano?|Pele|Fígado|Pulmão|Coração
2|Quantos ossos tem o corpo de um adulto?|206|106|306|156
3|Qual é o menor osso do corpo humano?|Estribo|Martelo|Falange|Patela
2|Qual é o maior osso do corpo humano?|Fêmur|Tíbia|Úmero|Rádio
1|Que órgão bombeia o sangue?|Coração|Pulmão|Fígado|Rim
1|Que órgão filtra o sangue e produz a urina?|Rim|Fígado|Baço|Pâncreas
2|Que órgão produz a insulina?|Pâncreas|Fígado|Estômago|Rim
2|Que célula do sangue carrega o oxigênio?|Glóbulo vermelho|Glóbulo branco|Plaqueta|Neurônio
2|Qual é a principal célula do sistema nervoso?|Neurônio|Hemácia|Plaqueta|Osteócito
2|Quantos dentes tem um adulto com todos os sisos?|32|28|30|36
2|Que vitamina o corpo produz com a ajuda do sol?|Vitamina D|Vitamina C|Vitamina K|Vitamina B12
3|A falta de qual vitamina causa o escorbuto?|Vitamina C|Vitamina D|Vitamina K|Vitamina A
1|Quem criou a teoria da relatividade?|Albert Einstein|Isaac Newton|Galileu Galilei|Niels Bohr
2|Quem formulou a lei da gravitação universal?|Isaac Newton|Albert Einstein|Arquimedes|Copérnico
2|Quem ficou famoso por explicar a evolução pela seleção natural?|Charles Darwin|Gregor Mendel|Louis Pasteur|Lineu
3|Quem estudou ervilhas e abriu caminho para a genética?|Gregor Mendel|Charles Darwin|Robert Hooke|Lineu
2|Que cientista descobriu a penicilina?|Alexander Fleming|Louis Pasteur|Robert Koch|Edward Jenner
3|Quem ganhou o Nobel de Física e também o de Química?|Marie Curie|Albert Einstein|Linus Pauling|Niels Bohr
3|Quem criou a primeira vacina, contra a varíola?|Edward Jenner|Louis Pasteur|Albert Sabin|Alexander Fleming
3|Quem criou a vacina em gotas contra a poliomielite?|Albert Sabin|Jonas Salk|Louis Pasteur|Vital Brazil
3|Quem publicou uma tabela periódica famosa em 1869?|Dmitri Mendeleev|Antoine Lavoisier|John Dalton|Niels Bohr
2|Quem defendeu, em livro de 1543, que a Terra gira em torno do Sol?|Copérnico|Ptolomeu|Newton|Aristóteles
1|Quanto tempo a Terra leva para dar uma volta em si mesma?|1 dia|1 hora|1 mês|1 ano
2|O que mais causa as marés?|A atração da Lua|O vento forte|O gelo derretendo|Os terremotos
2|Que aparelho registra terremotos?|Sismógrafo|Barômetro|Termômetro|Altímetro
3|Que aparelho mede a pressão do ar?|Barômetro|Higrômetro|Anemômetro|Sismógrafo
3|Que aparelho mede a velocidade do vento?|Anemômetro|Barômetro|Higrômetro|Pluviômetro
2|Que gás da atmosfera filtra os raios ultravioleta do Sol?|Ozônio|Hidrogênio|Metano|Neônio
1|Como se chama a rocha derretida que sai do vulcão?|Lava|Basalto|Granito|Areia
2|Como se chama a rocha derretida que ainda está debaixo da terra?|Magma|Lava|Mármore|Argila
3|A que grupo pertence a estrela-do-mar?|Equinodermos|Moluscos|Crustáceos|Peixes
2|A que grupo pertence o camarão?|Crustáceos|Moluscos|Peixes|Insetos
3|A que grupo pertencem a lula e o polvo?|Moluscos|Crustáceos|Peixes|Répteis
3|Que unidade mede a força?|Newton|Watt|Volt|Hertz
2|Que unidade mede a potência de uma lâmpada?|Watt|Volt|Ampère|Hertz
3|Que unidade mede a frequência de uma onda?|Hertz|Joule|Pascal|Kelvin
2|Onde o som não consegue se propagar?|No vácuo|Na água|No ar|No ferro
1|O que viaja mais rápido?|A luz|O som|Um foguete|Um avião a jato
3|Como se chama a passagem direta do sólido para o gás?|Sublimação|Fusão|Evaporação|Condensação
2|Como se chama a passagem do líquido para o sólido?|Solidificação|Fusão|Sublimação|Vaporização
2|O que a escala de pH mede?|A acidez|A temperatura|O peso|A dureza
2|O DNA tem o formato de quê?|Dupla hélice|Esfera|Cubo|Pirâmide
3|Quantos cromossomos tem normalmente uma célula do corpo humano?|46|23|48|64
1|Qual dinossauro tinha três chifres no rosto?|Triceratops|Estegossauro|Braquiossauro|Velociraptor
3|Em que era geológica viveram os dinossauros gigantes?|Mesozoica|Cenozoica|Paleozoica|Arqueozoica
1|Qual réptil é famoso por mudar de cor?|Camaleão|Jacaré|Jabuti|Cascavel
2|Como se chama o estudo dos fósseis?|Paleontologia|Astronomia|Geografia|Meteorologia
3|Como se chama o estudo dos insetos?|Entomologia|Ornitologia|Botânica|Herpetologia
3|Como se chama o estudo das aves?|Ornitologia|Entomologia|Ictiologia|Oftalmologia
1|Como se chama o estudo das plantas?|Botânica|Zoologia|Geologia|Astronomia
2|No eclipse do Sol, o que fica entre o Sol e a Terra?|A Lua|Marte|Uma nuvem|Vênus
2|Qual cometa volta a cada 76 anos, mais ou menos?|Halley|Hale-Bopp|Encke|Hyakutake
2|O primeiro animal a dar a volta na Terra pelo espaço foi de qual espécie?|Cachorro|Macaco|Gato|Coelho
2|Quem foi o primeiro ser humano a viajar ao espaço?|Yuri Gagarin|Neil Armstrong|John Glenn|Buzz Aldrin
1|Quem foi a primeira pessoa a pisar na Lua?|Neil Armstrong|Yuri Gagarin|Buzz Aldrin|Michael Collins
3|Titã é a maior lua de qual planeta?|Saturno|Júpiter|Marte|Netuno
2|De que é feita a teia da aranha?|Proteína|Açúcar|Gordura|Celulose
1|O que a abelha recolhe nas flores para fazer mel?|Néctar|Orvalho|Resina|Seiva
2|Quantas câmaras tem o coração humano?|4|2|3|6`,
    // ---------- Esporte ----------
    `1|Com quantos jogadores um time de futebol começa a partida?|11|10|9|12
1|Quantos minutos tem um jogo de futebol, sem os acréscimos?|90|80|100|60
1|Em que esporte se arremessa a bola na cesta?|Basquete|Vôlei|Handebol|Tênis
1|Quantos jogadores de vôlei cada time tem em quadra?|6|5|7|11
1|Quantos jogadores de basquete cada time tem em quadra?|5|6|7|4
2|Quantos jogadores de handebol cada time tem em quadra, com o goleiro?|7|6|5|11
2|Quantos jogadores de futsal cada time tem em quadra, com o goleiro?|5|6|7|4
1|Que cor de cartão expulsa o jogador no futebol?|Vermelho|Amarelo|Azul|Verde
1|De quantos em quantos anos costuma acontecer a Copa do Mundo masculina?|4 anos|2 anos|3 anos|5 anos
1|Quantos anéis tem o símbolo olímpico?|5|4|6|7
2|Qual destas cores não está nos anéis olímpicos?|Roxo|Verde|Preto|Amarelo
1|Quem venceu a Copa do Mundo de 2014, no Brasil?|Alemanha|Argentina|Brasil|Espanha
2|Quem venceu a Copa do Mundo de 2010?|Espanha|Holanda|Alemanha|Itália
2|Quem venceu a Copa do Mundo de 2018?|França|Croácia|Bélgica|Alemanha
1|Quem venceu a Copa do Mundo de 2022?|Argentina|França|Marrocos|Croácia
3|Quem venceu a Copa do Mundo de 2006?|Itália|França|Brasil|Alemanha
2|Em que país o Brasil ganhou a Copa de 1970?|México|Chile|Suécia|Espanha
2|Em que ano o Brasil ganhou sua primeira Copa do Mundo?|1958|1950|1962|1970
3|Em que país o Brasil ganhou a Copa de 1958?|Suécia|Suíça|Chile|Inglaterra
1|Em que ano o Brasil ganhou o pentacampeonato mundial?|2002|1998|1994|2006
2|Quem o Brasil venceu na final da Copa de 2002?|Alemanha|Turquia|Inglaterra|França
2|Quem o Brasil venceu na final da Copa de 1994?|Itália|Suécia|Holanda|Alemanha
2|Que seleção venceu o Brasil no Maracanã na Copa de 1950?|Uruguai|Argentina|Itália|Espanha
2|Em que país aconteceu a primeira Copa do Mundo, em 1930?|Uruguai|Itália|Brasil|França
1|Qual era o apelido de Edson Arantes do Nascimento?|Pelé|Garrincha|Zico|Didi
1|Que número de camisa Pelé tornou famoso?|10|7|9|11
2|Qual jogador era chamado de Anjo das Pernas Tortas?|Garrincha|Tostão|Rivellino|Sócrates
1|Que brasileira foi eleita seis vezes a melhor jogadora do mundo?|Marta|Formiga|Cristiane|Sissi
1|Em que posição jogava Taffarel?|Goleiro|Zagueiro|Atacante|Lateral
1|Em que categoria Ayrton Senna foi campeão mundial?|Fórmula 1|Motovelocidade|Rali|Fórmula Indy
2|Quantos títulos mundiais de Fórmula 1 Ayrton Senna ganhou?|3|2|4|5
3|Quantos títulos mundiais de Fórmula 1 Nelson Piquet ganhou?|3|1|2|4
3|Quem foi o primeiro brasileiro campeão da Fórmula 1?|Emerson Fittipaldi|Nelson Piquet|Ayrton Senna|José Carlos Pace
1|Em que esporte Gustavo Kuerten, o Guga, foi número 1 do mundo?|Tênis|Natação|Vôlei|Golfe
2|Que torneio Guga venceu três vezes?|Roland Garros|Wimbledon|US Open|Aberto da Austrália
2|Em que piso se joga o torneio de Wimbledon?|Grama|Saibro|Cimento|Areia
2|Em que piso se joga o torneio de Roland Garros?|Saibro|Grama|Cimento|Carpete
1|Em que esporte Daiane dos Santos ficou famosa?|Ginástica artística|Natação|Judô|Vôlei
3|Em que esporte Maria Esther Bueno brilhou?|Tênis|Basquete|Atletismo|Natação
2|Em que esporte Hortência e Magic Paula ficaram famosas?|Basquete|Vôlei|Handebol|Tênis
2|Em que esporte Oscar Schmidt ganhou o apelido de Mão Santa?|Basquete|Handebol|Vôlei|Boxe
3|Em que prova Adhemar Ferreira da Silva foi bicampeão olímpico?|Salto triplo|Maratona|Salto com vara|100 metros rasos
3|Em que prova Joaquim Cruz foi ouro na Olimpíada de 1984?|800 metros|Maratona|100 metros|Salto em distância
2|Em que esporte César Cielo foi campeão olímpico?|Natação|Remo|Vela|Judô
3|Em que esporte Robert Scheidt e Torben Grael foram campeões olímpicos?|Vela|Natação|Hipismo|Remo
2|Em que prova Vanderlei Cordeiro de Lima foi agarrado em Atenas, em 2004?|Maratona|Marcha atlética|Ciclismo|Triatlo
1|Em que cidade aconteceu a Olimpíada de 2016?|Rio de Janeiro|Londres|Tóquio|Pequim
2|Em que cidade aconteceu a Olimpíada de 2012?|Londres|Pequim|Atenas|Paris
2|Em que cidade aconteceu a Olimpíada de 2008?|Pequim|Atenas|Sydney|Londres
2|Em que cidade aconteceu a primeira Olimpíada moderna, em 1896?|Atenas|Paris|Londres|Roma
3|Quem idealizou os Jogos Olímpicos modernos?|Barão de Coubertin|Jules Rimet|João Havelange|Henri Delaunay
3|Que nome tinha a taça que o Brasil ganhou de vez em 1970?|Jules Rimet|Coubertin|Libertadores|Henri Delaunay
1|Em que país surgiu o judô?|Japão|China|Coreia do Sul|Brasil
2|Em que país surgiu o taekwondo?|Coreia do Sul|Japão|China|Tailândia
1|Que instrumento comanda a roda de capoeira?|Berimbau|Violão|Flauta|Zabumba
1|Qual é a primeira cor de faixa no judô?|Branca|Preta|Amarela|Azul
1|Quantos metros tem uma piscina olímpica?|50|25|100|75
3|Qual é a distância oficial da maratona?|42,195 km|40 km|21,097 km|50 km
2|Quantos metros tem uma volta na raia 1 da pista de atletismo?|400|200|500|800
1|Quanto vale a cesta de longe, de fora do arco, no basquete?|3 pontos|2 pontos|4 pontos|1 ponto
1|Quanto vale o lance livre no basquete?|1 ponto|2 pontos|3 pontos|Meio ponto
2|Quantos sets um time precisa ganhar para vencer no vôlei de quadra?|3|2|4|5
2|No vôlei de quadra, o quinto set vai até quantos pontos?|15|25|20|21
2|No vôlei, quem joga com camisa de cor diferente?|Líbero|Levantador|Ponteiro|Central
2|De que distância se cobra o pênalti no futebol?|11 metros|9 metros|12 metros|15 metros
1|Que peça do xadrez anda em L?|Cavalo|Torre|Bispo|Peão
1|Quantas casas tem um tabuleiro de xadrez?|64|100|81|49
1|Que peça do xadrez só anda na diagonal?|Bispo|Torre|Cavalo|Rei
2|Que jogada do xadrez move o rei e a torre ao mesmo tempo?|Roque|Gambito|Promoção|En passant
2|Quantos pinos são derrubados num strike de boliche?|10|9|12|8
2|Quantos buracos tem um campo de golfe completo?|18|9|12|20
2|Em que esporte se marca touchdown?|Futebol americano|Rúgbi|Beisebol|Críquete
1|Que formato tem a bola de rúgbi?|Oval|Redonda|Cilíndrica|Achatada como um disco
3|Quantos jogadores cada time tem em campo no rúgbi union?|15|11|13|10
2|No beisebol, qual é o nome da rebatida para fora do campo que vale a volta toda?|Home run|Strike|Touchdown|Bunt
2|Que boxeador se chamava Cassius Clay antes de mudar de nome?|Muhammad Ali|Mike Tyson|Joe Frazier|George Foreman
3|Que boxeador brasileiro era chamado de Galo de Ouro?|Éder Jofre|Popó|Maguila|Servílio de Oliveira
1|Que jamaicano ganhou os 100 metros em três Olimpíadas seguidas?|Usain Bolt|Yohan Blake|Asafa Powell|Donovan Bailey
2|Quem ganhou 8 ouros na natação da Olimpíada de 2008?|Michael Phelps|Ian Thorpe|Mark Spitz|César Cielo
3|Quem tirou a primeira nota 10 da ginástica nas Olimpíadas, em 1976?|Nadia Comaneci|Olga Korbut|Simone Biles|Nellie Kim
1|Que argentino fez o gol da "mão de Deus"?|Maradona|Messi|Batistuta|Kempes
2|O gol da "mão de Deus" foi contra qual seleção?|Inglaterra|Brasil|Itália|Bélgica
1|Por qual clube brasileiro Pelé jogou quase toda a carreira?|Santos|Palmeiras|Corinthians|Botafogo
2|Garrincha é ídolo histórico de qual clube carioca?|Botafogo|Vasco|Fluminense|Bangu
2|Que estádio tem o nome oficial de Mário Filho?|Maracanã|Morumbi|Mineirão|Pacaembu
2|O clássico Ba-Vi é entre o Bahia e qual time?|Vitória|Vila Nova|Vasco|Volta Redonda
1|Em que luta os atletas enormes se empurram dentro de um círculo?|Sumô|Judô|Kendô|Esgrima
3|Qual destas armas não existe na esgrima olímpica?|Katana|Florete|Espada|Sabre
3|Quantas provas tem o decatlo?|10|7|5|12
2|Quais esportes formam o triatlo?|Natação, ciclismo e corrida|Corrida, salto e arremesso|Remo, vela e natação|Tiro, esgrima e corrida
3|O que veste o líder geral da Volta da França?|Camisa amarela|Camisa verde|Capacete dourado|Luvas brancas
1|Que bandeira marca o fim de uma corrida de Fórmula 1?|Quadriculada|Vermelha|Amarela|Azul
3|O Autódromo José Carlos Pace, em São Paulo, é mais conhecido como?|Interlagos|Jacarepaguá|Tarumã|Velo Città
3|Em que esporte se varre o gelo com uma vassoura?|Curling|Hóquei|Patinação|Bobsled
2|O que o hóquei no gelo usa no lugar da bola?|Disco|Peteca|Argola|Dardo
3|No biatlo de inverno, o esqui se junta a qual prova?|Tiro|Natação|Salto|Patinação
3|Quem foi o primeiro brasileiro campeão mundial de surfe, em 2014?|Gabriel Medina|Ítalo Ferreira|Filipe Toledo|Adriano de Souza
3|Quem ganhou o primeiro ouro olímpico masculino do surfe, em Tóquio?|Ítalo Ferreira|Gabriel Medina|Kanoa Igarashi|Kelly Slater
2|Que skatista brasileira foi prata em Tóquio aos 13 anos?|Rayssa Leal|Pâmela Rosa|Letícia Bufoni|Dora Varella
3|Em que aparelho Rebeca Andrade foi ouro em Tóquio?|Salto|Trave|Solo|Barras assimétricas`,
    // ---------- Arte e cultura pop ----------
    `1|Quem pintou a Mona Lisa?|Leonardo da Vinci|Michelangelo|Van Gogh|Picasso
2|Em que museu está a Mona Lisa?|Louvre|Prado|Museu Britânico|Uffizi
2|Quem pintou o teto da Capela Sistina?|Michelangelo|Rafael|Leonardo da Vinci|Botticelli
1|Quem pintou A Noite Estrelada?|Van Gogh|Monet|Cézanne|Gauguin
2|Quem pintou Guernica?|Pablo Picasso|Salvador Dalí|Joan Miró|Francisco de Goya
3|Quem pintou O Nascimento de Vênus?|Botticelli|Ticiano|Rafael|Caravaggio
2|Quem pintou O Grito?|Edvard Munch|Gustav Klimt|Van Gogh|Kandinsky
2|Que artista pintou relógios que parecem derreter?|Salvador Dalí|René Magritte|Joan Miró|Pablo Picasso
3|Quem pintou Moça com Brinco de Pérola?|Vermeer|Rembrandt|Rubens|Van Eyck
3|Que flores Monet pintou dezenas de vezes no seu jardim?|Ninfeias|Girassóis|Rosas|Tulipas
1|Que flores aparecem numa série famosa de Van Gogh?|Girassóis|Orquídeas|Margaridas|Violetas
1|Quem pintou o Abaporu?|Tarsila do Amaral|Anita Malfatti|Di Cavalcanti|Candido Portinari
2|Quem pintou O Lavrador de Café?|Candido Portinari|Tarsila do Amaral|Lasar Segall|Alfredo Volpi
3|Que pintor ficou conhecido pelas bandeirinhas de festa junina?|Alfredo Volpi|Di Cavalcanti|Iberê Camargo|Candido Portinari
3|Quem pintou o famoso quadro do Grito do Ipiranga?|Pedro Américo|Victor Meirelles|Debret|Almeida Júnior
3|Quem pintou A Primeira Missa no Brasil, tela do século 19?|Victor Meirelles|Pedro Américo|Debret|Rugendas
1|Que pintora mexicana é famosa pelos autorretratos?|Frida Kahlo|Tarsila do Amaral|Anita Malfatti|Georgia O'Keeffe
2|Quem esculpiu o Davi de mármore com mais de 5 metros?|Michelangelo|Donatello|Bernini|Rodin
2|Quem esculpiu O Pensador?|Auguste Rodin|Michelangelo|Brancusi|Bernini
2|A Semana de Arte de 1922 é um marco de qual movimento no Brasil?|Modernismo|Barroco|Romantismo|Bossa nova
3|Onde aconteceu a Semana de Arte Moderna de 1922?|Theatro Municipal de São Paulo|Museu do Ipiranga|Theatro Municipal do Rio|Teatro Amazonas
1|Misturando tinta azul com amarela, que cor aparece?|Verde|Roxo|Laranja|Marrom
1|Misturando tinta vermelha com amarela, que cor aparece?|Laranja|Verde|Roxo|Cinza
1|Como se chama a arte japonesa de dobrar papel?|Origami|Ikebana|Bonsai|Haicai
3|Como se chama a arte japonesa dos arranjos de flores?|Ikebana|Origami|Kabuki|Haicai
3|Como se chama a pintura feita sobre o reboco ainda molhado?|Afresco|Aquarela|Têmpera|Gravura
2|Que arte é feita com pedacinhos de pedra, vidro ou azulejo?|Mosaico|Afresco|Xilogravura|Grafite
3|A xilogravura usa uma matriz de que material?|Madeira|Metal|Pedra|Borracha
1|Que livretos de versos do Nordeste costumam ter capa em xilogravura?|Cordel|Almanaque|Mangá|Haicai
1|Quem escreveu Dom Casmurro?|Machado de Assis|José de Alencar|Graciliano Ramos|Jorge Amado
2|Quem escreveu Iracema?|José de Alencar|Machado de Assis|Gonçalves Dias|Castro Alves
2|Quem escreveu Vidas Secas?|Graciliano Ramos|Rachel de Queiroz|José Lins do Rego|Euclides da Cunha
2|Quem escreveu Os Sertões?|Euclides da Cunha|Guimarães Rosa|Graciliano Ramos|Lima Barreto
2|Quem escreveu Grande Sertão: Veredas?|Guimarães Rosa|Euclides da Cunha|Ariano Suassuna|Érico Veríssimo
2|Quem escreveu a peça Auto da Compadecida?|Ariano Suassuna|Dias Gomes|Jorge Amado|Nelson Rodrigues
2|Quem escreveu A Hora da Estrela?|Clarice Lispector|Cecília Meireles|Lygia Fagundes Telles|Rachel de Queiroz
3|Quem escreveu O Quinze?|Rachel de Queiroz|Clarice Lispector|Graciliano Ramos|Cora Coralina
3|Quem escreveu O Cortiço?|Aluísio Azevedo|Machado de Assis|Raul Pompeia|Bernardo Guimarães
3|Quem escreveu Triste Fim de Policarpo Quaresma?|Lima Barreto|Monteiro Lobato|Machado de Assis|João do Rio
3|Quem escreveu Macunaíma?|Mário de Andrade|Oswald de Andrade|Drummond|Manuel Bandeira
2|Quem escreveu o poema O Navio Negreiro?|Castro Alves|Olavo Bilac|Gonçalves Dias|Álvares de Azevedo
3|Que poeta de Goiás também era doceira?|Cora Coralina|Cecília Meireles|Adélia Prado|Hilda Hilst
2|Que poeta mineiro nasceu em Itabira?|Carlos Drummond de Andrade|Vinicius de Moraes|Mario Quintana|Ferreira Gullar
1|Quem escreveu Romeu e Julieta?|William Shakespeare|Charles Dickens|Molière|Oscar Wilde
1|Quem escreveu Dom Quixote?|Miguel de Cervantes|Lope de Vega|García Lorca|Dante Alighieri
2|Quem escreveu Os Lusíadas?|Luís de Camões|Fernando Pessoa|Eça de Queirós|Gil Vicente
2|Que poeta português assinava com vários heterônimos?|Fernando Pessoa|Luís de Camões|Bocage|Antero de Quental
2|Quem escreveu A Divina Comédia?|Dante Alighieri|Petrarca|Boccaccio|Maquiavel
2|A tradição diz que a Odisseia é obra de quem?|Homero|Sófocles|Platão|Virgílio
3|Quem escreveu Os Miseráveis?|Victor Hugo|Émile Zola|Balzac|Alexandre Dumas
2|Quem escreveu Vinte Mil Léguas Submarinas?|Júlio Verne|H. G. Wells|Victor Hugo|Jack London
2|Quem escreveu Frankenstein?|Mary Shelley|Bram Stoker|Edgar Allan Poe|Jane Austen
3|Quem escreveu Guerra e Paz?|Liev Tolstói|Dostoiévski|Tchékhov|Gógol
2|Quem escreveu Cem Anos de Solidão?|Gabriel García Márquez|Pablo Neruda|Jorge Luis Borges|Julio Cortázar
3|Que escritor de Portugal ganhou o Nobel de Literatura em 1998?|José Saramago|Eça de Queirós|António Lobo Antunes|Miguel Torga
3|Quem escreveu o conto O Patinho Feio?|Hans Christian Andersen|Irmãos Grimm|Charles Perrault|La Fontaine
1|Quantas cordas tem um violão comum?|6|4|5|8
2|Quantas cordas tem um cavaquinho?|4|5|6|3
2|Quantas cordas tem um violino?|4|6|5|3
3|Quantas teclas tem um piano padrão?|88|76|100|66
1|Quantas notas há de dó a si, sem sustenidos nem bemóis?|7|5|8|12
2|Quantas linhas tem a pauta onde se escreve a música?|5|4|6|7
1|Subindo a escala, que nota vem logo depois do fá?|Sol|Mi|Lá|Si
3|O saxofone pertence a qual família de instrumentos?|Madeiras|Metais|Cordas|Percussão
2|Que compositor continuou criando mesmo depois de ficar surdo?|Beethoven|Mozart|Bach|Vivaldi
2|Quem compôs As Quatro Estações?|Vivaldi|Bach|Handel|Haydn
3|Quem compôs o balé O Lago dos Cisnes?|Tchaikovsky|Stravinsky|Chopin|Brahms
2|Quem compôs a ópera O Guarani?|Carlos Gomes|Villa-Lobos|Verdi|Chiquinha Gonzaga
3|Quem compôs as Bachianas Brasileiras?|Villa-Lobos|Carlos Gomes|Radamés Gnattali|Ernesto Nazareth
1|Quem é o Rei do Baião?|Luiz Gonzaga|Dominguinhos|Jackson do Pandeiro|Sivuca
1|Que instrumento Luiz Gonzaga tocava?|Sanfona|Violão|Pandeiro|Flauta
2|Que trio de instrumentos é a base do forró pé de serra?|Sanfona, zabumba e triângulo|Violão, flauta e piano|Baixo, guitarra e bateria|Cavaquinho, surdo e trompete
3|Quem compôs a marchinha Ó Abre Alas?|Chiquinha Gonzaga|Carmen Miranda|Dolores Duran|Dona Ivone Lara
1|Tom Jobim e João Gilberto são nomes de qual estilo?|Bossa nova|Axé|Sertanejo|Forró
1|Que cantora ficou famosa com turbantes enfeitados de frutas?|Carmen Miranda|Elis Regina|Nara Leão|Aracy de Almeida
3|Em que país nasceu Carmen Miranda?|Portugal|Brasil|Espanha|Argentina
3|Quem compôs Carinhoso?|Pixinguinha|Cartola|Noel Rosa|Ary Barroso
3|Quem compôs Aquarela do Brasil?|Ary Barroso|Dorival Caymmi|Noel Rosa|Lamartine Babo
2|De que cidade inglesa eram os Beatles?|Liverpool|Londres|Manchester|Birmingham
1|De que banda Freddie Mercury era o vocalista?|Queen|Pink Floyd|The Who|Led Zeppelin
1|Quem ficou conhecido como Rei do Pop?|Michael Jackson|Elvis Presley|Prince|Freddie Mercury
2|Quem ficou conhecido como Rei do Rock?|Elvis Presley|Chuck Berry|Michael Jackson|John Lennon
1|O reggae nasceu em qual país?|Jamaica|Cuba|Haiti|Nigéria
2|O tango nasceu perto de qual rio?|Rio da Prata|Rio Amazonas|Rio Orinoco|Rio São Francisco
1|O flamenco é uma arte tradicional de qual país?|Espanha|Grécia|Itália|México
1|O fado é um estilo musical de qual país?|Portugal|Espanha|Itália|França
2|Em que cidade dos Estados Unidos nasceu o jazz?|Nova Orleans|Nova York|Chicago|Detroit
1|O cinema também é chamado de quê?|Sétima arte|Primeira arte|Terceira arte|Décima arte
2|Que irmãos fizeram uma famosa sessão de cinema em Paris em 1895?|Lumière|Wright|Grimm|Montgolfier
1|Que comediante do cinema mudo usava chapéu-coco e bengala?|Charles Chaplin|Buster Keaton|Groucho Marx|Harold Lloyd
2|Que diretor ficou conhecido como mestre do suspense?|Alfred Hitchcock|Frank Capra|Orson Welles|Federico Fellini
3|Quem dirigiu o filme Central do Brasil?|Walter Salles|Fernando Meirelles|Glauber Rocha|Cacá Diegues
3|Quem dirigiu Deus e o Diabo na Terra do Sol?|Glauber Rocha|Nelson Pereira dos Santos|Walter Salles|Anselmo Duarte
3|Que filme brasileiro ganhou a Palma de Ouro em Cannes em 1962?|O Pagador de Promessas|Vidas Secas|Central do Brasil|O Cangaceiro
1|Que prêmio americano é o mais famoso do cinema?|Oscar|Grammy|Emmy|Tony
2|Que prêmio americano é dado aos destaques da música?|Grammy|Oscar|Tony|Emmy
1|Quem criou o Menino Maluquinho?|Ziraldo|Henfil|Angeli|Laerte
1|Como se chamam os quadrinhos japoneses?|Mangá|Anime|Origami|Karaokê
2|O kabuki é um teatro tradicional de qual país?|Japão|China|Tailândia|Índia
2|Quem projetou a Catedral de Brasília?|Oscar Niemeyer|Lúcio Costa|Lina Bo Bardi|Burle Marx`,
    // ---------- Dia a dia e curiosidades ----------
    `1|Quantos dias tem um ano bissexto?|366|365|364|367
1|Quantos minutos tem uma hora e meia?|90|80|100|75
2|Quantas horas tem uma semana?|168|148|124|186
2|Quantos segundos tem uma hora?|3600|360|6000|1800
2|Quantos meses do ano têm 31 dias?|7|6|5|8
1|Quantos lados tem um hexágono?|6|5|7|8
1|Quanto vale o número romano X?|10|5|50|100
2|Quanto vale o número romano L?|50|100|500|10
3|Quanto vale o número romano D?|500|50|1000|100
1|Quantos gramas tem um quilo?|1000|100|500|10000
1|Quantos mililitros tem um litro?|1000|100|500|10
2|Quanto é a metade de um quarto?|Um oitavo|Um meio|Um terço|Um sexto
2|Quanto é 15% de 200?|30|15|20|45
1|Quanto é 7 vezes 8?|56|54|48|63
2|Qual é a raiz quadrada de 144?|12|14|16|11
3|Qual é o único número primo que é par?|2|4|10|6
2|Qual destes números não é primo?|9|7|11|13
2|Quanto somam os ângulos internos de um triângulo?|180 graus|90 graus|360 graus|270 graus
1|O que faz a massa do pão crescer?|Fermento|Sal|Açúcar|Manteiga
1|De que fruta é feito o vinho tradicional?|Uva|Maçã|Ameixa|Cereja
1|De que fruto vem o chocolate?|Cacau|Café|Guaraná|Coco
2|De que é feito o tofu?|Soja|Arroz|Leite de vaca|Milho
1|Qual é o ingrediente principal do guacamole?|Abacate|Ervilha|Pepino|Limão
2|Qual é o ingrediente principal do homus?|Grão-de-bico|Lentilha|Feijão-branco|Berinjela
1|De que raiz é feita a tapioca?|Mandioca|Batata-doce|Inhame|Cenoura
1|De que é feito o fubá?|Milho|Mandioca|Trigo|Arroz
3|De que é feita a páprica?|Pimentão seco|Cenoura|Beterraba|Tomate seco
2|O colorau brasileiro vem da semente de qual planta?|Urucum|Mostarda|Gergelim|Coentro
3|Que tempero caro é tirado do miolo de uma flor roxa?|Açafrão|Cominho|Canela|Orégano
3|A baunilha vem de qual tipo de planta?|Orquídea|Palmeira|Cacto|Roseira
2|De que parte da árvore se tira a canela?|Casca|Raiz|Folha|Flor
1|O wasabi é um tempero típico de qual cozinha?|Japonesa|Mexicana|Italiana|Árabe
2|Para a botânica, o tomate é o quê?|Fruto|Raiz|Folha|Semente
3|A batata comum que comemos é que parte da planta?|Caule|Raiz|Fruto|Folha
3|O amendoim é da mesma família de qual alimento?|Feijão|Castanha-do-pará|Noz|Avelã
2|No Brasil, qual é o telefone de emergência dos bombeiros?|193|190|188|199
2|No Brasil, qual é o telefone do SAMU, a ambulância pública?|192|193|190|181
1|No Brasil, qual é o telefone de emergência da Polícia Militar?|190|192|193|188
1|Quantas cores tem o arco-íris na contagem mais comum?|7|6|5|8
3|Que cor fica na borda de fora do arco-íris?|Vermelho|Violeta|Azul|Verde
1|Em que dia se comemora o Dia das Crianças no Brasil?|12 de outubro|1º de junho|25 de março|5 de setembro
1|Em que dia se comemora o Dia do Trabalhador?|1º de maio|7 de setembro|21 de abril|2 de novembro
1|Em que mês começa a primavera no Brasil?|Setembro|Março|Junho|Dezembro
2|Em que mês começa o inverno no Brasil?|Junho|Agosto|Setembro|Março
1|Que signo é representado por um caranguejo?|Câncer|Escorpião|Peixes|Aquário
1|Que signo é representado por uma balança?|Libra|Virgem|Gêmeos|Capricórnio
2|As bodas de 25 anos de casamento são de quê?|Prata|Ouro|Diamante|Bronze
1|As bodas de 50 anos de casamento são de quê?|Ouro|Prata|Bronze|Cristal
1|Quantas cartas tem um baralho comum, sem os coringas?|52|48|54|40
2|Quantas peças tem um dominó comum?|28|24|21|32
2|Quanto somam as faces opostas de um dado comum?|7|6|8|9
3|Quanto somam todas as faces de um dado comum?|21|18|24|20
3|Em japonês, o que "karaokê" quer dizer?|Orquestra vazia|Voz feliz|Cantar junto|Noite de música
2|De que língua vem a palavra "abajur"?|Francês|Inglês|Árabe|Alemão
3|De que língua vem a palavra "azulejo"?|Árabe|Latim|Francês|Tupi
2|De que língua vem a palavra "pipoca"?|Tupi|Árabe|Latim|Francês
3|De que língua vem a palavra "piano"?|Italiano|Alemão|Francês|Grego
2|O que um filatelista coleciona?|Selos|Moedas|Borboletas|Chaveiros
3|O que um numismata estuda e coleciona?|Moedas|Selos|Relógios|Conchas
1|Como se chama o medo de lugares fechados?|Claustrofobia|Acrofobia|Aracnofobia|Hidrofobia
3|Como se chama o medo de altura?|Acrofobia|Claustrofobia|Agorafobia|Fotofobia
1|Como se chama o medo de aranhas?|Aracnofobia|Acrofobia|Claustrofobia|Fotofobia
2|Como se chama o profissional especialista em preparar café?|Barista|Sommelier|Confeiteiro|Garçom
2|Qual é o coletivo de lobos?|Alcateia|Enxame|Cardume|Rebanho
1|Qual é o coletivo de abelhas?|Enxame|Cardume|Alcateia|Rebanho
1|Qual é o coletivo de ilhas?|Arquipélago|Constelação|Cordilheira|Península
3|Qual é o coletivo de camelos?|Cáfila|Alcateia|Enxame|Vara
3|Qual é o coletivo de porcos?|Vara|Cáfila|Cardume|Alcateia
1|Qual é o plural de pão?|Pães|Pãos|Pões|Pãens
2|Qual é o plural de cidadão?|Cidadãos|Cidadões|Cidadães|Cidadans
3|O que é um palíndromo?|Palavra igual de trás para frente|Palavra sem nenhuma vogal|Palavra de outra língua|Palavra com muitos acentos
2|Qual destas palavras fica igual lida de trás para frente?|Arara|Banana|Macaco|Tomate
1|Quantas letras tem o nosso alfabeto?|26|23|24|28
2|Quem ficou famoso por tornar prática a lâmpada elétrica, em 1879?|Thomas Edison|Benjamin Franklin|Graham Bell|Alessandro Volta
2|Quem patenteou o telefone em 1876?|Graham Bell|Thomas Edison|Guglielmo Marconi|Samuel Morse
3|Quem criou a prensa de tipos móveis na Europa do século 15?|Johannes Gutenberg|Leonardo da Vinci|Galileu Galilei|Isaac Newton
2|Quem deu nome ao código de pontos e traços do telégrafo?|Samuel Morse|Louis Braille|Graham Bell|Guglielmo Marconi
1|Que sistema de leitura usa pontos em relevo?|Braille|Libras|Morse|Taquigrafia
1|O que quer dizer Libras?|Língua Brasileira de Sinais|Livro Brasileiro de Sons|Letras Básicas do Brasil|Lista Brasileira de Siglas
2|O que quer dizer a sigla CPF?|Cadastro de Pessoas Físicas|Carteira Pessoal Federal|Código Postal Fixo|Controle de Pagamento Fiscal
3|O que quer dizer a sigla CEP?|Código de Endereçamento Postal|Centro de Entrega Pública|Cadastro do Estado e País|Código do Estado e Prefeitura
1|O que Ctrl+C faz na maioria dos programas?|Copia|Cola|Recorta|Fecha
2|O que Ctrl+Z faz na maioria dos programas?|Desfaz|Salva|Imprime|Copia
2|Quantos bits tem um byte?|8|4|10|16
1|Para onde aponta a agulha da bússola?|Norte|Leste|Oeste|Centro
1|De que lado o Sol nasce?|Leste|Oeste|Norte|Sul
2|Qual destas pedras é a mais dura?|Diamante|Rubi|Esmeralda|Topázio
1|De que cor é a esmeralda?|Verde|Vermelha|Azul|Amarela
3|De que cor é a caixa-preta do avião?|Laranja|Preta|Cinza|Branca
2|Como se chama quem nasceu na cidade de Salvador?|Soteropolitano|Salvadorenho|Baianense|Salvadorino
1|Como se chama quem nasceu na cidade do Rio de Janeiro?|Carioca|Paulistano|Capixaba|Potiguar
3|Como se chama quem nasceu no Rio Grande do Norte?|Potiguar|Capixaba|Gaúcho|Barriga-verde
2|Como se chama quem nasceu no Espírito Santo?|Capixaba|Potiguar|Candango|Paulista
3|Barriga-verde é o apelido de quem nasceu em qual estado?|Santa Catarina|Paraná|Goiás|Acre
1|A filha do meu tio é o que minha?|Prima|Sobrinha|Irmã|Cunhada
1|Qual animal dorme de cabeça para baixo?|Morcego|Coruja|Esquilo|Tucano
3|O ano de 1900 pertence a qual século?|19|20|18|21
3|Quantos zeros tem o número 1 bilhão?|9|6|12|10
2|Quantos cubinhos aparecem em cada face do cubo mágico clássico?|9|6|12|16
3|Qual é o ângulo entre os ponteiros do relógio às 3 horas em ponto?|90 graus|45 graus|60 graus|120 graus`,
  ];
  const B = []; TXT.forEach((t, c) => t.split('\n').forEach(l => { const [d, q, ...a] = l.trim().split('|'); if (a.length === 4) B.push({ c, d: +d, q, a }); }));
  const X = { CATS, B };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.RMQuiz = X;
})(typeof self !== 'undefined' ? self : this);
