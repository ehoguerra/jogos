/* Rolê — textos dos jogos de palavras: frases e respostas (originais) e o dicionário dos bots no Stop.
   Nas frases, ___ é a lacuna. Sem lacuna, a frase é uma pergunta. */
(function (root) {
  'use strict';
  const L = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);
  // ---------- Baralho geral ----------
  const A = {
    f: L(`Segundo a ciência, o segredo da felicidade é ___.
      O que me mantém acordado às três da manhã? ___.
      Meu terapeuta pediu demissão depois que eu falei sobre ___.
      Na autópsia encontraram ___ no meu estômago.
      O novo filme de super-herói: um homem comum ganha poderes graças a ___.
      Se eu fosse presidente, o primeiro decreto seria sobre ___.
      O amor acaba. ___ é para sempre.
      Descobriram vida em outro planeta. Eles vivem de ___.
      O que nunca pode faltar num velório? ___.
      Troquei meu diploma por ___.
      Meu currículo tem duas linhas: inglês básico e ___.
      Antes de morrer, meu avô segurou minha mão e sussurrou: "___".
      A reunião que podia ser um e-mail era sobre ___.
      O que arruinou o casamento? ___.
      Cancelaram o voo por causa de ___.
      Nada diz "eu te amo" como ___.
      O aplicativo novo que vale um bilhão: Uber, só que de ___.
      Meu superpoder é ___. Minha fraqueza é ___.
      Primeiro encontro perfeito: ___ e depois ___.
      O médico foi claro: ou eu largo ___, ou não passo do Natal.
      A inteligência artificial vai acabar com a humanidade usando ___.
      Eu não tenho medo da morte. Eu tenho medo de ___.
      O que tem dentro da caixa-preta do avião? ___.
      Meu coach disse que o sucesso é 1% talento e 99% ___.
      Os alienígenas vieram, viram ___ e foram embora.
      A última mensagem do náufrago dizia apenas: "___".
      O museu inaugurou uma ala inteira dedicada a ___.
      Meu testamento deixa tudo para ___.
      O cheiro do elevador só pode ser ___.
      O documentário de seis horas sobre ___ mudou a minha vida.
      A seita só pede três coisas: silêncio, dízimo e ___.
      Terminei por mensagem. O motivo: ___.
      Como eu perdi o emprego? ___.
      O segredo de um casamento longo é ___.
      A humanidade sobreviveu a guerras e pestes, mas não vai sobreviver a ___.
      Tenho 34 anos e ainda durmo abraçado com ___.
      No meu enterro, por favor, nada de choro. Só ___.
      Misture ___ com ___ e leve ao forno por 40 minutos.
      O sentido da vida, afinal, é ___.
      Eles me chamaram de louco quando eu investi tudo em ___.
      Atenção, passageiros: mantenham distância de ___.
      O cachorro voltou para casa trazendo ___ na boca.
      A nova modalidade olímpica: ___ sincronizado com ___.
      Meu perfil no aplicativo de namoro: "gosto de viajar, vinho e ___".
      O que a vovó esconde embaixo da cama? ___.`),
    r: L(`um pato de terno
      chorar no banheiro da firma
      a planilha do meu ex
      um abraço que demora demais
      gritar com um eletrodoméstico
      meia molhada
      um palhaço desempregado
      a senha do Wi-Fi do vizinho
      respirar pela boca bem perto de alguém
      uma tatuagem com erro de português
      um grupo de WhatsApp com 256 pessoas
      bater palma quando o avião pousa
      o áudio de sete minutos
      três guaxinins num sobretudo
      fingir demência
      uma dívida no cartão
      um rim, seminovo
      o fantasma da minha dignidade
      conversar com a planta
      um coach de coaches
      dormir na festa dos outros
      uma cadeira que faz barulho de pum
      a crise dos 30
      gelatina de carne
      um diploma de internet
      o silêncio constrangedor
      ghosting
      um casamento no cassino
      terapia em grupo com desconhecidos
      esquecer o nome da pessoa no meio do beijo
      uma pirâmide financeira
      um pombo com informações
      abrir a câmera sem querer na reunião
      ar-condicionado no 16
      o dedo mindinho na quina do sofá
      uma lhama emocionalmente instável
      um manual em chinês
      a minha criança interior, com fome
      cinco quilos de bicarbonato
      dançar sozinho no elevador
      um ovo olhando para mim
      aquela mensagem apagada
      um bigode falso
      a vingança de um ganso
      pedir desculpa para um poste
      comer o lanche do colega
      a fila do banco
      um exorcismo parcelado
      a coleção de unhas do titio
      um karaokê às sete da manhã
      responder "igualmente" para o garçom
      o dente do siso
      o meu advogado imaginário
      uma tese de 400 páginas que ninguém leu
      um beijo com gosto de atum
      um cavalo no apartamento
      a segunda via do boleto
      viver de luz
      um boneco de cera derretendo
      acordar do coma e perguntar o placar
      um chapéu feito de presunto
      o cunhado de sunga
      mandar print para a própria pessoa
      um terno alugado
      a mosca que pousou na minha comida
      um sequestro mal planejado
      um milhão em moedas de cinco centavos
      o plano B
      um bebê que fala como um senhor de 60 anos
      picles
      um tutorial de quarenta minutos
      uma promessa de Ano-Novo
      a pessoa que fala no cinema
      o meu histórico de busca
      um lençol de elástico
      sorrir só com a boca
      um clone meu, mas competente
      um rolê errado
      a última fatia de pizza
      fugir pela janela do banheiro
      areia onde não devia ter areia
      uma múmia passivo-agressiva
      um urso de patins
      o barulho que o joelho faz
      um pedido de casamento no telão
      fazer amizade no velório
      o som do modem discado
      um robô aspirador com faca
      uma sopa morna
      mentir a altura
      a camiseta que virou pano de chão
      um estagiário
      uma carta anônima, mas com a minha letra
      cochilar no semáforo
      o cheiro de livro velho
      um golpe de estado na minha própria casa
      passar o réveillon no pronto-socorro
      meu ídolo pedindo dinheiro emprestado
      um show de mágica que deu errado
      o botão que ninguém pode apertar
      a gaveta das sacolas
      um unicórnio com IPVA atrasado
      uma ligação sem avisar antes
      um travesseiro babado
      ser adulto`),
  };
  // ---------- Baralho brasileiro ----------
  const B = {
    f: L(`Churrasco sem ___ não é churrasco.
      O síndico convocou reunião de emergência por causa de ___.
      No grupo da família só se fala de ___.
      Minha tia jura que ___ cura tudo.
      Fila quilométrica no SUS: era distribuição de ___.
      O carro do ovo passou, mas dessa vez vendia ___.
      Fui assaltado e só levaram ___.
      O gerente do banco me ligou oferecendo ___.
      Novela das nove: ela volta rica, vingativa e com ___.
      O pastor avisou: ___ é a porta de entrada.
      No sítio não tem sinal, mas tem ___.
      A escola de samba foi rebaixada por causa de ___.
      Pix errado, amizade certa: recebi cem reais de ___.
      O motoboy chegou com o lanche e ___.
      Barraco no condomínio: a vizinha encontrou ___ na piscina.
      O que o tio do pavê trouxe este ano? ___.
      Em Brasília acaba tudo em ___.
      Simpatia para trazer a pessoa amada: sete velas e ___.
      A excursão para Aparecida parou por causa de ___.
      O que tem no pastel de feira de cinco reais? ___.
      Promoção imperdível: compre ___ e leve ___.
      No Carnaval eu perdi o celular, a dignidade e ___.
      Fiado só amanhã, mas eu aceito ___.
      Meu santo é forte, mas não aguenta ___.
      O técnico da internet encontrou ___ no poste.
      Aqui em casa, domingo é dia de ___.
      A plantinha da vó só cresce com ___.
      O bloco de Carnaval deste ano se chama "Unidos de ___".
      A blitz me parou e encontrou ___ no porta-malas.
      Festa junina: quem acertar a argola leva ___.
      O Enem deste ano: redação sobre ___.
      Meu chefe trocou o décimo terceiro por ___.
      O busão atrasou por causa de ___.
      "Não é o que você está pensando, amor, é só ___."
      O juiz foi no VAR conferir ___.
      A marmita de hoje: arroz, feijão e ___.
      O que fez o Brasil perder a Copa? ___.
      Cuidado: o golpe novo começa com ___.
      A herança da família virou briga por ___.
      O açaí completo vem com granola, leite em pó e ___.
      Quem foi que deixou ___ na geladeira do trabalho?
      A rifa da firma: o primeiro prêmio é ___ e o segundo é ___.
      Sogra boa é sogra com ___.
      O delegado perguntou o que eu fazia com ___ às quatro da manhã.
      Foi sem querer, mas eu quebrei ___.`),
    r: L(`a farofa da sogra
      um Gol bolinha rebaixado
      pão com mortadela
      a maionese que ficou no sol
      o carnê das Casas de Antigamente
      um pagode no elevador
      o boleto vencido
      o churrasqueiro sem camisa
      o tio do pavê
      um vira-lata caramelo fardado
      cachaça de alambique clandestino
      o pote de sorvete com feijão
      um chinelo voador
      caldo de cana com vidro
      um áudio do síndico chorando
      a sacola cheia de sacolas
      ficar em cima do muro
      um Pix de um centavo
      o gato de energia
      sertanejo às cinco da manhã
      o primo que é quase médico
      nome sujo na praça
      o despacho na encruzilhada
      um trio elétrico no velório
      a coxinha de rodoviária
      jogar no bicho
      o freezer do bar
      uma piscina de mil litros
      desfilar bêbado na avenida
      o cunhado folgado
      a laje
      o décimo terceiro, já gasto
      um rodízio de pizza doce
      a benzedeira do bairro
      um atestado falso
      a buzina do caminhão do gás
      o galo do vizinho
      um mototáxi sem freio
      a moela do boteco
      feijoada às onze da noite
      o amigo do amigo que resolve
      um cartão corporativo
      o ônibus lotado em janeiro
      a caixinha de som na praia
      um milho com areia
      fazer gambiarra com fita isolante
      a unha em gel que voou
      a conta do bar de sexta
      uma selfie com o defunto
      um tapete persa de Itu
      o papagaio que entrega todo mundo
      o vereador do bairro
      quarenta litros de quentão
      a dancinha da firma
      um banho de sal grosso
      a tornozeleira eletrônica
      o tupperware que nunca voltou
      a rinha de tias
      um queijo minas na mala
      a mulher do tempo
      o ventilador fazendo tec-tec
      um caju amigo da onça
      trocar o óleo no meio da rua
      o cafezinho requentado
      arrastar chinelo
      dois reais ou um presente misterioso
      a promoção de aniversário do mercado
      um caminhão de melancia tombado
      a camisa do time adversário
      o Uber que puxa assunto
      um espetinho de procedência duvidosa
      o cheque especial
      a catuaba quente
      um miojo com ovo
      uma procissão de moto
      o "já tô chegando" de quem nem saiu
      um jacaré no valão
      a dona do salão
      biscoito, não bolacha
      um tio de sunga branca
      subir no poste
      o pudim com furinho
      ventilador de teto na velocidade três
      a vizinha da janela
      chamar o garçom de campeão
      um churrasco na laje com goteira
      vender o almoço para comprar a janta
      uma ligação do presídio
      a galinha do vizinho, reaproveitada
      o hino tocado na sanfona
      um curso de drop shipping
      duas horas de fila por um pão
      a mesa de plástico quebrando
      um santinho de campanha
      o frentista bonito
      um abadá de 2009
      a bênção do padre pelo zap
      o papelzinho do estacionamento
      a multa do radar escondido
      a cerveja trincando
      mandar um "bom dia" com girassol
      o ralo do box
      três dias de Carnaval sem banho
      um Fusca com som de avião
      pedir a conta e fugir`),
  };
  // ---------- Pacote +18 (vale para os dois) ----------
  const P = {
    f: L(`O que eu grito na hora H? "___".
      O motel tem hidro, teto espelhado e ___.
      Meu fetiche secreto envolve ___.
      A despedida de solteiro acabou com ___.
      Minha vida sexual resumida: ___.
      Pior coisa para achar na cama: ___.
      Mandei um nude e recebi de volta ___.
      Depois da terceira dose, eu sempre termino com ___.
      O filme adulto de baixo orçamento: "O encanador e ___".
      O sex shop está em liquidação de ___.
      Bati as botas. No inferno, meu castigo é ___ por toda a eternidade.
      Na ressaca eu juro que nunca mais ___. No sábado, ___ de novo.
      Achei a gaveta de brinquedos dos meus pais. Tinha ___.
      Meu ex superou rápido. Já está com ___.
      O segredo do tantra é ___.`),
    r: L(`um nude do chefe
      uma algema sem chave
      sexo de reconciliação no estacionamento
      fazer amor de meia
      gemer o nome errado
      óleo de massagem sabor picanha
      um strip-tease com lombalgia
      uma camisinha vencida em 2012
      o vibrador na mala de mão
      uma suruba com ata e pauta
      transar ouvindo podcast
      um orgasmo fingido digno de prêmio
      o contatinho das duas da manhã
      a ressaca moral
      um dedo no lugar errado
      vomitar no Uber
      um poliamor com planilha
      a cueca furada da sorte
      a calcinha no lustre
      uma DST com nome bonito
      perder a hora no motel
      um tarado por planilhas
      dormir no meio
      lingerie comestível fora da validade
      ficar pelado na varanda errada
      cinquenta tons de cinza de cigarro
      um cadáver no freezer
      funk no enterro
      beber desinfetante achando que era gim
      vender foto do pé
      um pacto com o capeta, com carência
      três shots de tequila e um erro
      a cinta-liga do vovô
      uma mordida na bunda
      vinte brigadeiros e um arrependimento
      o banheiro químico no terceiro dia
      um gemido no microfone aberto
      um ménage com o ex e a dívida
      uma herança manchada de sangue
      a bunda do meu melhor amigo`),
  };

  // ---------- Stop: categorias e o que os bots sabem ----------
  const CAT = {
    nome: ['Nome', 'user', 'Ana,Alberto,Bruno,Beatriz,Bianca,Carlos,Camila,Cecília,Daniel,Débora,Diego,Eduardo,Elisa,Fábio,Fernanda,Gabriel,Gustavo,Giovana,Helena,Hugo,Heitor,Igor,Isabela,Ivan,João,Júlia,Joana,Lucas,Larissa,Leandro,Marcos,Mariana,Miguel,Natália,Nicolas,Nair,Otávio,Olívia,Osvaldo,Paula,Pedro,Priscila,Rafael,Renata,Rodrigo,Sandra,Sofia,Sérgio,Tatiana,Thiago,Tereza,Ubirajara,Úrsula,Ulisses,Vanessa,Vitor,Vera'],
    animal: ['Animal', 'paw-print', 'abelha,anta,arara,avestruz,baleia,bode,burro,cachorro,cavalo,capivara,dromedário,doninha,elefante,ema,égua,foca,formiga,flamingo,gato,girafa,gorila,hiena,hipopótamo,iguana,impala,jacaré,jiboia,jegue,leão,lagarto,lobo,macaco,morcego,mosca,naja,narval,onça,ovelha,ornitorrinco,pato,pinguim,porco,raposa,rato,rinoceronte,sapo,siri,serpente,tatu,tigre,tubarão,urso,urubu,vaca,veado,vaga-lume'],
    comida: ['Comida ou fruta', 'fork-knife', 'abacaxi,arroz,açaí,banana,brigadeiro,bife,coxinha,caju,cuscuz,damasco,dobradinha,empada,esfirra,ervilha,feijoada,farofa,figo,goiaba,gelatina,guacamole,hambúrguer,homus,inhame,iogurte,jaca,jabuticaba,jiló,lasanha,laranja,limão,manga,moqueca,melancia,nhoque,nectarina,omelete,ovo,pastel,pizza,pudim,rabada,risoto,romã,sushi,sorvete,salada,tapioca,torta,tomate,uva,umbu,vatapá,vinagrete'],
    cor: ['Cor', 'paint-roller', 'amarelo,azul,anil,branco,bege,bordô,cinza,creme,caramelo,dourado,damasco,esmeralda,escarlate,fúcsia,gelo,grená,índigo,jade,jambo,laranja,lilás,lavanda,marrom,magenta,mostarda,nude,neve,ocre,oliva,ouro,preto,prata,púrpura,roxo,rosa,rubi,salmão,safira,turquesa,terracota,telha,uva,urucum,verde,vermelho,vinho'],
    lugar: ['Cidade, estado ou país', 'globe', 'Alemanha,Aracaju,Argentina,Bahia,Belém,Brasil,Ceará,Curitiba,Canadá,Dinamarca,Diadema,Duque de Caxias,Espanha,Egito,Equador,França,Fortaleza,Florianópolis,Goiás,Goiânia,Grécia,Holanda,Haiti,Honduras,Itália,Índia,Ilhéus,Japão,Joinville,Jamaica,Londrina,Lisboa,Líbano,Manaus,México,Maceió,Natal,Nova Friburgo,Niterói,Olinda,Osasco,Omã,Pará,Portugal,Paraná,Recife,Rio de Janeiro,Roraima,Salvador,Santos,Suíça,Teresópolis,Tocantins,Turquia,Uruguai,Uberlândia,Ucrânia,Vitória,Venezuela,Volta Redonda'],
    objeto: ['Objeto', 'key', 'abajur,agulha,anel,balde,bola,bolsa,cadeira,copo,caneta,dado,dedal,despertador,espelho,escova,estojo,faca,fogão,fita,garfo,garrafa,gaveta,hidrante,harpa,halter,ímã,isqueiro,interruptor,janela,jarra,joia,lápis,lâmpada,livro,martelo,mesa,mochila,notebook,navalha,novelo,óculos,panela,porta,pente,relógio,régua,rádio,sofá,sapato,sabonete,tesoura,tapete,tijolo,urna,vassoura,vela,violão'],
    prof: ['Profissão', 't-shirt', 'advogado,arquiteta,ator,bombeiro,barbeiro,biólogo,cozinheira,carteiro,contador,dentista,designer,detetive,engenheira,enfermeiro,eletricista,farmacêutica,fotógrafo,faxineira,garçom,geólogo,guia,historiador,ilustrador,intérprete,jornalista,juiz,jardineiro,locutor,lutador,leiteiro,médica,motorista,músico,nutricionista,navegador,oculista,ourives,professora,pedreiro,piloto,repórter,recepcionista,relojoeiro,soldado,secretária,sapateiro,taxista,tradutora,torneiro,urologista,veterinária,vendedor,vigia'],
    corpo: ['Parte do corpo', 'person-simple-run', 'antebraço,abdômen,axila,barriga,braço,boca,cabeça,coxa,cotovelo,dedo,dente,estômago,esôfago,fígado,face,fêmur,garganta,gengiva,húmero,intestino,íris,joelho,junta,língua,lábio,mão,mandíbula,nariz,nuca,nádega,olho,ombro,orelha,perna,pé,pescoço,rosto,rim,sobrancelha,seio,tornozelo,testa,tórax,umbigo,unha,útero,veia,virilha,vértebra'],
    marca: ['Marca', 'storefront', 'Adidas,Apple,Arno,Bombril,Brahma,Bic,Coca-Cola,Consul,Casas Bahia,Dove,Danone,Dell,Elma Chips,Electrolux,Epson,Fiat,Ford,Faber-Castell,Garoto,Google,Gillette,Havaianas,Honda,Hering,Itaú,Intel,Ipiranga,Jeep,JBL,Lacta,Lego,Lojas Americanas,Mercado Livre,Motorola,Melissa,Nike,Nestlé,Natura,Omo,Olympikus,Perdigão,Petrobras,Philips,Renner,Rexona,Riachuelo,Sadia,Samsung,Skol,Tigre,Toyota,Tramontina,Uber,Volkswagen,Visa,Vigor'],
    filme: ['Filme, série ou desenho', 'slideshow', 'Avatar,Aladdin,Alien,Batman,Bambi,Breaking Bad,Carros,Central do Brasil,Cidade de Deus,Drácula,Dumbo,Dark,E.T.,Elite,Encanto,Frozen,Friends,Fantasia,Gladiador,Grease,Ghost,Harry Potter,Hércules,House,Interestelar,It,Indiana Jones,Jumanji,Jogos Vorazes,Jurassic Park,Lost,Lilo e Stitch,Lagoa Azul,Matrix,Madagascar,Moana,Narcos,Nemo,O Auto da Compadecida,Os Simpsons,Oppenheimer,Pantera Negra,Peter Pan,Psicose,Ratatouille,Rocky,Rei Leão,Shrek,Star Wars,Superman,Titanic,Toy Story,Tropa de Elite,Up,Velozes e Furiosos,Vingadores,Viva'],
    artista: ['Cantor, banda ou artista', 'music-notes', 'Alcione,Anitta,Adele,Beyoncé,Banda Eva,Belo,Caetano Veloso,Cazuza,Coldplay,Djavan,Daniela Mercury,Elis Regina,Elza Soares,Emicida,Fagner,Fábio Júnior,Foo Fighters,Gilberto Gil,Gal Costa,Gusttavo Lima,Harmonia do Samba,Ivete Sangalo,Iron Maiden,Iza,Jorge Ben,Jota Quest,Lulu Santos,Legião Urbana,Ludmilla,Marisa Monte,Madonna,Maiara e Maraisa,Nando Reis,Ney Matogrosso,Nirvana,Os Paralamas,O Rappa,Pitty,Péricles,Queen,Raul Seixas,Rita Lee,Roberto Carlos,Skank,Sandy,Seu Jorge,Tim Maia,Titãs,Thiaguinho,U2,Usher,Vanessa da Mata,Vinicius de Moraes'],
    desculpa: ['Desculpa para faltar', 'first-aid-kit', 'alergia,acabou a luz,avó doente,bati o carro,barriga ruim,chuva,cachorro sumiu,caí da escada,dor de barriga,dentista,dormi demais,engarrafamento,enxaqueca,febre,furou o pneu,gripe,greve,hospital,intoxicação,imprevisto,jogo do Brasil,luto,labirintite,médico,mudança,não ouvi o despertador,ônibus quebrou,perdi a chave,pneu furado,reunião na escola,ressaca,sogra chegou,sono,trânsito,tive um piriri,unha encravada,vazamento em casa,virose'],
    termino: ['Motivo do término', 'heart', 'amante,ausência,aliança perdida,bafo,briga,bebida,ciúme,chulé,conta conjunta,dívida,distância,DR demais,ex,egoísmo,falta de banho,futebol,família,ghosting,grude,horóscopo,hálito,incompatibilidade,Instagram,jogo,joguinho,louça suja,louca do signo,mentira,mãe dele,mensagem visualizada,nude,não é você sou eu,orgulho,ovo queimado,preguiça,pum,política,ronco,rotina,sogra,sumiço,traição,tédio,toalha molhada,último pedaço de pizza,videogame,visualizou e não respondeu'],
    geladeira: ['Coisa na geladeira', 'snowflake', 'água,alface,azeitona,batata,beterraba,cerveja,cebola,couve,doce de leite,danone,ervilha,esmalte,feijão,frango,geleia,gelo,gelatina,hambúrguer,iogurte,isca,jiló,jarra vazia,leite,limão murcho,linguiça,maionese,manteiga,mostarda,nata,nada,ovo,óleo,presunto,pimenta,pote misterioso,queijo,requeijão,resto de pizza,refrigerante,suco,salsicha,tomate,tupperware,uva,vinho,vela'],
    vo: ['Coisa de vó', 'cookie', 'agulha,avental,abraço,bolo,bênção,balinha,crochê,cafuné,chinelo,dentadura,doce,ervas,espanador,fogão a lenha,fofoca,filtro de barro,galinha,geleia,gemada,histórias,horta,igreja,ímã de geladeira,jardim,janta,lã,louça boa,leite morno,missa,manta,macarronada,naftalina,novela,oração,óculos na ponta do nariz,pano de prato,pão caseiro,planta,quintal,remédio,reza,rádio,sopa,santinho,sofá com capa,terço,toalhinha,tricô,uva passa,vaso,vela,vestido florido'],
    pet: ['Nome de pet', 'bird', 'Amora,Apolo,Bob,Belinha,Bidu,Caramelo,Chico,Costela,Duque,Dolly,Dora,Estrela,Ema,Farofa,Frida,Fred,Garfield,Gigi,Gordo,Hulk,Hanna,Ícaro,Iza,Jujuba,Jack,Julieta,Luna,Lola,Lupi,Mel,Mia,Marley,Nina,Nescau,Olívia,Ozzy,Paçoca,Pipoca,Pingo,Rex,Romeu,Rabicó,Simba,Scooby,Spike,Thor,Toby,Tapioca,Ursinho,Vilma,Valente'],
    presente: ['Presente ruim', 'gift', 'agenda velha,avental,abacaxi,brinde de farmácia,bloco de notas,caneca,cueca,calendário,dicionário,desodorante,enciclopédia,espremedor,fralda,fronha,guardanapo,garrafa vazia,horário no dentista,hidratante,ímã de geladeira,incenso,jogo americano,jornal,livro de autoajuda,lenço,luva única,meia,moldura vazia,niqueleira,nada,ovo de Páscoa em agosto,ovo,pano de prato,pente,panela,rifa,régua,sabonete,saca-rolha,toalha,tijolo,tupperware sem tampa,urna,vale-presente vencido,vassoura'],
  };
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const DIC = {}; for (const k in CAT) { const d = DIC[k] = {}; CAT[k][2].split(',').forEach(w => { const c = norm(w)[0].toUpperCase(); (d[c] = d[c] || []).push(w[0].toUpperCase() + w.slice(1)); }); }
  const W = { A, B, P, CAT, DIC, norm, SETS: { classico: ['nome', 'animal', 'comida', 'lugar', 'objeto', 'cor', 'prof', 'corpo', 'marca', 'filme', 'artista'], zoeira: ['desculpa', 'termino', 'geladeira', 'vo', 'pet', 'presente', 'comida', 'nome'] } };
  if (typeof module !== 'undefined' && module.exports) module.exports = W; else root.RMWords = W;
})(typeof self !== 'undefined' ? self : this);
