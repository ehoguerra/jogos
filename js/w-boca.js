/* Rolê — cartas do Boca Fechada (originais): 100 fáceis, 100 médias e 100 difíceis.
   Cada linha: palavra|5 proibidas|5 dicas que os bots falam. Pelo menos 3 dicas têm uma palavra só (modo Mudo).
   A linha com # diz o tipo das cartas de baixo: serve para o bot chutar algo parecido e para a dica de reserva. */
(function (root) {
  'use strict';
  const FACIL = `
#bicho
Cachorro|late,osso,gato,coleira,animal|fiel,focinho,quintal,abana o rabo,melhor amigo da gente
Gato|cachorro,miar,rato,unha,bigode|telhado,preguiça,ronrona,sete vidas,dorme o dia todo
Galinha|ovo,galo,pintinho,frango,pena|milho,poleiro,cacareja,acorda cedo,anda ciscando no terreiro
Vaca|leite,boi,queijo,chifre,fazenda|pasto,mugido,malhada,come capim,bezerro
Cavalo|montar,sela,corrida,égua,crina|galope,ferradura,relincha,puxa a carroça,cocheira
Macaco|banana,galho,rabo,gorila,imitar|selva,travesso,careta,faz graça no zoológico,esperto
Elefante|tromba,grande,orelha,África,marfim|pesado,memória,cinza,medo de ratinho,circo
Leão|juba,rei,selva,tigre,rugir|savana,feroz,felino,domador,manda nos outros bichos
Peixe|nadar,água,mar,pescar,aquário|escama,anzol,barbatana,sushi,vive com a boca abrindo e fechando
Borboleta|lagarta,asa,voar,flor,casulo|colorida,jardim,leve,muda de forma quando cresce,frio na barriga
Sapo|pular,lagoa,rã,verde,príncipe|brejo,girino,coaxar,engole mosca,língua comprida
Formiga|açúcar,inseto,trabalhar,pequena,formigueiro|fila,antena,piquenique,carrega mais que o próprio peso,rainha
Tartaruga|casco,lenta,devagar,lebre,mar|calma,centenária,praia,leva a casa nas costas,põe ovos na areia
Cobra|veneno,rastejar,picada,serpente,chocalho|bote,soro,escamas,troca de pele,não tem perna
Papagaio|falar,verde,ave,pirata,repetir|tagarela,poleiro,louro,imita a gente,piada
Abelha|mel,ferrão,colmeia,flor,picar|zumbido,cera,rainha,pólen,mora em casa de hexágonos
Tubarão|mar,dente,nadar,filme,morder|barbatana,predador,praia,susto do surfista,fareja sangue
Coelho|cenoura,orelha,páscoa,pular,toca|fofinho,cartola,ligeiro,tem muitos filhotes,pé da sorte
#comida
Pipoca|milho,cinema,panela,estourar,sal|manteiga,balde,filme,barulho na tampa,arraial
Sorvete|gelado,casquinha,picolé,verão,creme|sobremesa,derrete,calor,bola de chocolate,massa ou palito
Pizza|queijo,fatia,forno,massa,borda|redonda,italiana,entrega,oito pedaços,sábado à noite
Banana|macaco,casca,amarela,fruta,cacho|escorregão,vitamina,nanica,dá em penca,potássio
Melancia|vermelha,verde,semente,fruta,grande|refrescante,listrada,verão,pesada na feira,piquenique
Bolo|aniversário,vela,festa,fermento,confeiteiro|cobertura,recheio,farinha,fatia,hora do parabéns
Pão|padaria,manteiga,francês,trigo,forno|fatia,quentinho,sanduíche,café da manhã,miolo macio
Brigadeiro|chocolate,festa,doce,granulado,leite condensado|bolinha,panela,enrolar,aniversário,some antes do parabéns
Ovo|galinha,gema,frigideira,casca,clara|omelete,frágil,cozido,quebra na beirada,dúzia
Arroz|feijão,branco,grão,panela,japonês|almoço,soltinho,papa,acompanha quase tudo,jogam nos noivos
Café|xícara,acordar,preto,leite,pó|coador,quente,bule,visita sempre aceita,cheiro bom pela casa
Chocolate|doce,cacau,páscoa,barra,leite|bombom,derrete,tentação,presente,recheado
Suco|laranja,fruta,beber,copo,liquidificador|natural,caixinha,gelado,refresca,acompanha o lanche
Batata frita|sal,ketchup,óleo,hambúrguer,palito|crocante,porção,dourada,ninguém come uma só,sequinha
Macarrão|molho,espaguete,massa,Itália,queijo|domingo,garfo,tomate,enrola e suja a camisa,instantâneo
Queijo|leite,rato,mussarela,Minas,amarelo|furadinho,ralado,goiabada,derretido,fatiado
Salada|alface,tomate,verde,dieta,legume|tempero,saudável,leve,entrada do almoço,azeite
Água|beber,sede,rio,torneira,copo|transparente,filtro,hidratar,sem cheiro nem gosto,dois litros por dia
Morango|vermelho,fruta,chantilly,pequeno,semente|geleia,azedinho,delicado,combina com chocolate,cobertura de torta
Churrasco|carne,brasa,domingo,espeto,picanha|fumaça,farofa,quintal,carvão,reunião de família
Chiclete|mascar,bola,goma,grudar,hortelã|bolha,elástico,refrescante,sola do sapato,não se engole
Cenoura|coelho,laranja,legume,bolo,salada|vitamina,raiz,crocante,boa para a vista,ponta fina
#coisa
Bola|chutar,futebol,redonda,jogo,quicar|campinho,couro,gol,fura no prego,presente de criança
Bicicleta|pedal,roda,andar,capacete,corrente|guidão,ciclovia,equilíbrio,selim,cai no começo e depois não esquece
Relógio|hora,ponteiro,pulso,tempo,despertador|atraso,minuto,parede,tique-taque,bateria
Guarda-chuva|chuva,molhar,abrir,cabo,nublado|temporal,sombrinha,proteção,esquecido no ônibus,vira com o vento
Geladeira|fria,comida,cozinha,congelador,água|ímã,porta,eletrodoméstico,luzinha acesa,conserva os alimentos
Televisão|assistir,controle,canal,novela,tela|sofá,antena,propaganda,fica ligada sem ninguém olhar,sala
Cadeira|sentar,mesa,perna,madeira,encosto|almofada,balanço,descanso,escritório,dança na festa infantil
Cama|dormir,colchão,quarto,lençol,travesseiro|casal,beliche,preguiça,arrumar de manhã,sono
Telefone|ligar,celular,alô,número,falar|gancho,recado,orelhão,toca no meio do banho,fio
Óculos|enxergar,lente,olho,grau,sol|armação,nariz,míope,leitura,embaça no frio
Tesoura|cortar,papel,lâmina,cabelo,ponta|costureira,barbeiro,afiada,dois dedos nas argolas,escola
Escova de dente|pasta,boca,cárie,banheiro,limpar|cerdas,bochecho,manhã,três vezes ao dia,cada um tem a sua
Chave|porta,abrir,fechadura,trancar,molho|cópia,bolso,segredo,gira e entra,sempre perdida
Livro|ler,página,história,biblioteca,capa|autor,estante,capítulo,romance,marcador no meio
Lápis|escrever,ponta,borracha,caneta,grafite|estojo,desenho,rascunho,madeira,fica menor com o uso
Mochila|costas,escola,carregar,bolsa,zíper|viagem,alça,caderno,volta às aulas,pesada
Espelho|refletir,imagem,vidro,banheiro,olhar|vaidade,maquiagem,retrovisor,sete anos de azar,provador
Vassoura|varrer,bruxa,chão,limpar,poeira|piaçava,faxina,pá,cabo comprido,mora atrás da porta
Martelo|prego,bater,ferramenta,parede,juiz|marceneiro,oficina,pesado,dedo roxo,caixa do pedreiro
Travesseiro|cabeça,dormir,cama,fronha,macio|sono,abraço,penas,guerra na festa do pijama,ninho
Ventilador|vento,calor,girar,teto,hélice|brisa,verão,refresca,três velocidades,barulhinho a noite toda
Vela|fogo,bolo,acender,luz,cera|pavio,romântica,apagão,assopro,jantar especial
Carro|dirigir,roda,volante,motor,gasolina|garagem,trânsito,cinto,quatro portas,estacionar
Avião|voar,céu,asa,piloto,aeroporto|turbina,poltrona,nuvens,viagem longa,cinto apertado
Ônibus|passageiro,motorista,ponto,catraca,lotado|linha,corredor,terminal,janelinha,dar sinal
Barco|navegar,mar,remo,vela,água|casco,âncora,porto,pescaria,colete salva-vidas
Sabonete|banho,limpar,espuma,chuveiro,cheiroso|escorrega,pia,barra,perfume,lavar as mãos
Boneca|brinquedo,menina,vestido,pano,plástico|trancinha,casinha,mamadeira,olho que fecha,presente
Pipa|vento,linha,céu,rabiola,voar|papel,férias,laje,embola no fio,colorida
#lugar
Praia|areia,mar,sol,biquíni,onda|canga,quiosque,verão,água de coco,castelinho
Escola|professor,aula,estudar,aluno,recreio|mochila,boletim,merenda,uniforme,quadro
Hospital|médico,doente,enfermeira,ambulância,remédio|plantão,maca,silêncio,sala de espera,visita
Cozinha|fogão,comida,panela,geladeira,pia|avental,tempero,azulejo,cheiro bom,todo mundo se junta ali na festa
Banheiro|banho,privada,chuveiro,papel higiênico,xixi|toalha,descarga,espelho,porta trancada,azulejo
Padaria|pão,bolo,manhã,sonho,balcão|fornada,esquina,cheirinho,fila,mortadela na chapa
Supermercado|compras,carrinho,caixa,fila,comida|prateleira,promoção,lista,corredor,sacola
Circo|palhaço,lona,malabarista,picadeiro,trapézio|mágico,pipoca,itinerante,respeitável público,gargalhada
Parquinho|escorregador,balanço,criança,brincar,gangorra|areia,praça,tarde,joelho ralado,mais cinco minutos
Zoológico|animal,jaula,leão,girafa,visitar|passeio,excursão,tratador,domingo,placa com o nome da espécie
Igreja|padre,rezar,missa,Deus,casamento|sino,torre,altar,banco de madeira,silêncio
Cinema|filme,tela,pipoca,ingresso,escuro|sessão,trailer,poltrona,estreia,celular desligado
Fazenda|vaca,campo,trator,plantar,animais|porteira,curral,interior,colheita,galo de manhã
#natureza
Sol|quente,dia,amarelo,calor,lua|verão,estrela,bronzeado,nasce cedo,protetor na pele
Lua|noite,céu,sol,estrela,cheia|astronauta,maré,crateras,lobisomem,muda de fase
Chuva|molhar,água,nuvem,trovão,cair|goteira,poça,pingo,temporal,galocha
Arco-íris|cores,chuva,céu,sol,sete|duende,curva,raro,pote de ouro,todo mundo aponta e tira foto
Árvore|folha,galho,tronco,sombra,fruta|raiz,floresta,ninho,oxigênio,casinha lá no alto
Flor|jardim,rosa,cheiro,pétala,planta|primavera,buquê,vaso,margarida,presente de namorado
Fogo|quente,queimar,fogueira,bombeiro,vermelho|chama,fósforo,faísca,incêndio,assusta os bichos
Montanha|alta,subir,escalar,pico,neve|serra,trilha,friozinho,vista bonita,teleférico
Rio|água,nadar,peixe,ponte,mar|barranco,correnteza,canoa,jacaré,nasce pequeno e cresce
Neve|branca,frio,gelo,boneco,inverno|floco,esqui,luva,rara no Brasil,Natal de filme
#corpo
Nariz|cheirar,rosto,respirar,meleca,espirro|óculos,palhaço,gripe,fica no meio da cara,cresce com mentira
Mão|dedo,braço,unha,luva,segurar|aperto,palma,anel,aceno,cumprimento
Cabelo|pente,cabeça,cortar,loiro,careca|xampu,trança,salão,bagunçado ao acordar,franja
Sapato|pé,cadarço,meia,andar,chinelo|sola,salto,engraxate,par,lustrar
Meia|pé,sapato,calçar,par,chulé|frio,elástico,gaveta,some na máquina de lavar,furo no dedão
Chapéu|cabeça,sol,boné,aba,mágico|palha,caipira,elegante,o vento leva embora,cangaceiro
Camiseta|vestir,manga,roupa,algodão,gola|estampa,básica,gaveta,uniforme do time,varal
Dente|boca,morder,escovar,branco,siso|sorriso,fada,mastigar,cai na infância,aparelho
`;
  const MEDIO = `
#gente
Bombeiro|fogo,incêndio,mangueira,caminhão,resgate|sirene,herói,escada,corajoso,tira gato de árvore
Dentista|dente,boca,cárie,aparelho,doer|motorzinho,consultório,anestesia,cadeira que deita,máscara
Carteiro|carta,correio,entregar,bicicleta,cachorro|envelope,portão,endereço,uniforme,anda o bairro todo
Garçom|restaurante,bandeja,servir,mesa,gorjeta|cardápio,conta,pedido,anota no bloquinho,gravata
Cabeleireiro|cabelo,tesoura,salão,cortar,pentear|secador,franja,tintura,espelho grande,conversa fiada
Motorista|dirigir,carro,volante,ônibus,carteira|trânsito,buzina,aplicativo,conhece atalhos,atenção
Professor|aula,escola,ensinar,aluno,quadro|giz,paciência,prova,corrige no fim de semana,vocação
Palhaço|circo,nariz,rir,fantasia,peruca|trapalhada,careta,maquiagem,sapato enorme,alegria
Pedreiro|cimento,tijolo,obra,parede,construir|colher,andaime,reforma,capacete,massa
Juiz|tribunal,apito,martelo,julgar,advogado|toga,cartão,imparcial,leva a culpa quando o time perde,decisão
Astronauta|espaço,foguete,lua,capacete,estrela|gravidade,flutuar,traje,planeta,vê a Terra de longe
Detetive|crime,pista,investigar,lupa,mistério|suspeito,segredo,casaco,observador,quem foi?
Fotógrafo|câmera,foto,imagem,flash,clicar|pose,álbum,casamento,manda todo mundo sorrir,tripé
Vizinho|morar,lado,casa,muro,prédio|barulho,fofoca,síndico,pede açúcar emprestado,parede fina
Sogra|mãe,casamento,genro,nora,família|almoço,palpite,domingo,parente,visita surpresa
Bebê|chorar,fralda,mamadeira,berço,nascer|chupeta,colo,engatinhar,não deixa ninguém dormir,papinha
Avó|mãe,neto,velha,bolo,tricô|carinho,receita,colo,cabelo branco,almoço de domingo
Noiva|casamento,vestido,branco,igreja,marido|buquê,véu,grinalda,sempre atrasada,aliança
Goleiro|gol,defender,luva,trave,futebol|pênalti,salto,frango,camisa um,área
Cantor|música,voz,palco,microfone,show|afinado,plateia,banda,ensaio,refrão
#lugar
Aeroporto|avião,voo,mala,passageiro,embarque|despedida,atraso,esteira,pista,chamada no alto-falante
Shopping|loja,comprar,vitrine,cinema,passear|estacionamento,promoção,movimento,ar gelado,praça de alimentação
Academia|malhar,músculo,peso,esteira,treino|suor,espelho,mensalidade,promessa de janeiro,fôlego
Biblioteca|livro,ler,silêncio,estante,emprestar|estudo,ficha,prateleira,devolução,cochicho
Farmácia|remédio,comprar,receita,doente,comprimido|balança,plantão,curativo,uma em cada esquina,termômetro
Rodoviária|ônibus,viagem,passagem,mala,embarque|plataforma,guichê,feriado,despedida,interior
Museu|arte,quadro,antigo,exposição,visitar|guia,estátua,dinossauro,não pode tocar,silêncio
Cemitério|morto,enterrar,túmulo,caixão,cruz|coveiro,silêncio,flores,saudade,medo à noite
Estádio|futebol,torcida,jogo,campo,arquibancada|grama,placar,bandeira,ingresso,gritaria
Feira|fruta,barraca,verdura,rua,pastel|xepa,sacola,freguesa,legumes frescos,desconto no fim
Elevador|subir,andar,botão,prédio,porta|espelho,térreo,apertado,conversa sobre o tempo,escada
Ponte|rio,atravessar,carro,embaixo,ligar|vão,concreto,altura,une duas margens,pilar
Laje|casa,telhado,churrasco,concreto,cima|pipa,varal,puxadinho,festa no domingo,sol
Deserto|areia,camelo,calor,seco,água|oásis,miragem,duna,noite gelada,cacto
Ilha|mar,água,cercada,náufrago,deserta|coqueiro,tesouro,isolada,mapa com xis,barco
Caverna|escura,morcego,pedra,pré-história,buraco|lanterna,eco,urso,desenho na parede,estalactite
Acampamento|barraca,fogueira,mato,dormir,natureza|lanterna,mosquito,trilha,história de terror,mochila
Posto de gasolina|carro,combustível,abastecer,frentista,tanque|estrada,bomba,etanol,calibrar pneu,loja de conveniência
#jogo
Futebol|bola,gol,time,jogador,campo|torcida,juiz,chuteira,onze de cada lado,Copa
Natação|piscina,água,nadar,touca,mergulhar|raia,fôlego,óculos,borboleta,cloro
Capoeira|luta,berimbau,roda,dança,ginga|mestre,cordão,palmas,rasteira,Bahia
Xadrez|tabuleiro,rei,rainha,peão,cavalo|estratégia,torre,silêncio,mate,quadriculado
Esconde-esconde|procurar,achar,contar,brincadeira,criança|pique,armário,quietinho,atrás da cortina,lá vou eu
Amarelinha|pular,giz,céu,casa,número|calçada,pedrinha,infância,um pé só,quadrados
Pular corda|saltar,girar,ritmo,bater,academia|fôlego,recreio,tropeço,duas pessoas nas pontas,foguinho
Videogame|jogo,controle,fase,console,jogar|chefão,pausa,sofá,só mais uma partida,vício
Quebra-cabeça|peça,montar,encaixar,imagem,jogo|paciência,mil,borda,mesa da sala,sempre falta uma
Dominó|peça,pedra,bolinha,jogo,número|praça,aposentado,fileira,efeito em cadeia,carroça
Pega-pega|correr,fugir,encostar,brincadeira,criança|recreio,fôlego,suor,tá com você,ligeiro
Surfe|prancha,onda,mar,praia,areia|parafina,equilíbrio,manobra,acorda cedo para ver o vento,tubo
Corrida|correr,rápido,tênis,maratona,chegada|fôlego,medalha,largada,pista,suor
Skate|rodinha,manobra,pista,andar,prancha|rampa,joelheira,radical,tombo,calçada lisa
Dança|música,passo,ritmo,corpo,par|salão,ensaio,quadril,balé,pisão no dedo
Sinuca|taco,bola,mesa,caçapa,bar|giz,mira,feltro,oito,tabela
#festa
Carnaval|samba,fantasia,bloco,fevereiro,desfile|confete,glitter,marchinha,avenida,feriadão
Festa junina|quadrilha,fogueira,caipira,junho,balão|canjica,bandeirinha,santo,chapéu de palha,correio elegante
Natal|Papai Noel,presente,árvore,dezembro,Jesus|ceia,rabanada,peru,família reunida,pisca-pisca
Páscoa|ovo,coelho,chocolate,domingo,Jesus|cesta,pegadas,abril,bacalhau,embrulho brilhante
Réveillon|ano novo,fogos,branco,dezembro,meia-noite|contagem,lentilha,promessa,sete ondas,praia lotada
Aniversário|bolo,parabéns,idade,velinha,presente|convidado,balões,surpresa,uma vez por ano,salgadinho
Casamento|noiva,aliança,igreja,marido,festa|sim,padrinho,arroz,lua de mel,convite
Novela|televisão,capítulo,ator,vilã,beijo|intriga,drama,gêmeas,horário nobre,último episódio
Samba|carnaval,pandeiro,música,dançar,escola|roda,cuíca,cavaquinho,pé,feijoada de sábado
#comida
Feijoada|feijão,porco,couve,sábado,laranja|panela,farofa,pesada,sono depois,tradicional
Coxinha|frango,fritar,salgado,massa,requeijão|gota,lanchonete,festa,dourada,ponta crocante
Pastel|feira,fritar,queijo,carne,óleo|vento,crocante,quadrado,caldo de cana,massa fininha
Açaí|roxo,tigela,granola,fruta,Amazônia|gelado,palmeira,energia,banana em cima,pinta a língua
Chimarrão|cuia,erva,gaúcho,quente,água|bomba,amargo,Sul,roda de amigos,frio
Tapioca|mandioca,goma,coco,recheio,Nordeste|frigideira,branquinha,queijo,beiju,sem trigo
Pão de queijo|polvilho,Minas,mineiro,assar,bolinha|cafezinho,quentinho,lanche,crocante por fora,estica por dentro
Rapadura|cana,doce,açúcar,dura,Nordeste|engenho,tijolinho,energia,embrulho de palha,marrom
#coisa
Rede|balançar,deitar,dormir,varanda,pescar|gancho,preguiça,sesta,tarde de domingo,Ceará
Celular|ligar,tela,mensagem,aplicativo,telefone|bolso,bateria,capinha,carregador,todo mundo olha na mesa
Computador|teclado,mouse,tela,internet,digitar|escritório,arquivo,máquina,travou de novo,tarefa
Senha|segredo,digitar,banco,número,acesso|esqueci,maiúscula,cadeado,não passe para ninguém,caracteres
Selfie|foto,celular,rosto,tirar,câmera|pose,biquinho,espelho,braço esticado,sorriso
Internet|rede,computador,navegar,wi-fi,site|pesquisa,conexão,notícia,caiu bem na hora,mundo todo
Micro-ondas|esquentar,comida,cozinha,forno,pipoca|apito,minuto,marmita,prato que gira,rapidinho
Controle remoto|televisão,botão,canal,pilha,volume|sofá,sumido,distância,briga de irmãos,embaixo da almofada
Ar-condicionado|frio,calor,gelar,temperatura,quarto|parede,escritório,filtro,conta de luz alta,pinga na calçada
Máquina de lavar|roupa,sabão,suja,limpar,água|centrífuga,amaciante,varal,moeda esquecida no bolso,barulho
Paraquedas|pular,avião,cair,céu,abrir|coragem,adrenalina,mochila,flutuar,salto radical
Termômetro|febre,temperatura,grau,medir,mercúrio|axila,farmácia,número,avisa se está quente,espera um minutinho
Extintor|fogo,incêndio,vermelho,apagar,bombeiro|emergência,espuma,gás,fica na parede do prédio,lacre
Semáforo|trânsito,vermelho,verde,parar,sinal|cruzamento,faixa,atenção,três luzes,buzina atrás
Cofre|dinheiro,banco,segredo,guardar,porquinho|aço,ladrão,código,atrás do quadro,joia
Bússola|norte,direção,agulha,mapa,ímã|explorador,perdido,trilha,marinheiro,redondinha
Despertador|acordar,relógio,manhã,tocar,sono|alarme,barulho,soneca,cinco minutinhos,segunda-feira
Cinto de segurança|carro,acidente,prender,banco,proteger|multa,clique,faixa,atravessa o peito,obrigatório
Mala|viagem,roupa,rodinha,aeroporto,bagagem|cadeado,etiqueta,pesada,fecha sentando em cima,alça
Escada rolante|subir,degrau,shopping,descer,andar|corrimão,metrô,movimento,não precisa de esforço,esteira
Guarda-roupa|cabide,gaveta,porta,vestir,quarto|naftalina,espelho,bagunça,esconderijo de monstro,madeira
#natureza
Vulcão|lava,erupção,fogo,montanha,explodir|cinzas,cratera,magma,está adormecido,fumaça
Eclipse|sol,lua,sombra,céu,escuro|raro,astronomia,alinhamento,o dia vira noite,óculos especiais
Terremoto|tremer,terra,chão,abalo,placa|escala,rachadura,susto,prédio que balança,Japão
Enchente|chuva,água,rua,inundar,alagar|bueiro,lama,temporal,móveis para o alto,bote
#corpo
Pulmão|respirar,ar,fumar,peito,órgão|fôlego,oxigênio,tosse,são dois,raio X
Coração|amor,bater,sangue,peito,órgão|pulsação,emoção,vermelho,símbolo dos apaixonados,acelera
Soluço|susto,água,diafragma,parar,garganta|hic,incômodo,repetição,prender a respiração,comeu depressa
Insônia|dormir,noite,cama,sono,acordado|carneirinho,teto,madrugada,preocupação,chá de camomila
`;
  const DIFICIL = `
#ideia
Saudade|falta,distância,sentir,longe,lembrar|aperto,ausência,reencontro,palavra só nossa,carta
Ciúme|namorado,traição,desconfiar,possessivo,inveja|insegurança,briga,relacionamento,olha o celular escondido,cena
Inveja|querer,outro,olho,ciúme,pecado|cobiça,comparação,secar,grama do vizinho,sucesso alheio
Coragem|medo,enfrentar,bravo,herói,valente|leão,desafio,ousadia,dar o primeiro passo,peito
Preguiça|cansaço,dormir,trabalhar,animal,sofá|adiar,bocejo,só mais um pouquinho,deixa para depois,rede
Esperança|verde,esperar,última,morrer,fé|futuro,otimismo,confiança,luz no fim do túnel,inseto
Justiça|juiz,lei,direito,tribunal,balança|igualdade,espada,merecido,venda nos olhos,tarda
Liberdade|prisão,livre,voar,estátua,escolher|asas,independência,grito,sem corrente,autonomia
Paciência|esperar,calma,fila,santo,perder|monge,baralho,virtude,respirar fundo,ir até dez
Vergonha|vermelho,tímido,rosto,público,mico|bochecha,gafe,esconder,constrangimento,queria um buraco no chão
Sorte|azar,trevo,loteria,ganhar,jogo|figa,estrela,acaso,pé de coelho,destino
Azar|sorte,gato preto,sexta-feira,espelho,perder|treze,urucubaca,escada,maré ruim,pisei com o pé errado
Segredo|contar,guardar,sussurrar,esconder,ninguém|cofre,baú,confiança,diário com cadeado,ouvido
Mentira|verdade,nariz,falso,enganar,abril|desculpa,boato,inventada,tem perna curta,pescador
Fofoca|falar,vida,vizinha,contar,boato|cochicho,mexerico,portão,nem te digo quem foi,ouvido
Promessa|cumprir,prometer,santo,político,jurar|palavra,dedinho,compromisso,virada do ano,dívida
Traição|trair,amigo,confiança,Judas,enganar|lealdade,decepção,espião,mudar de lado,punhalada nas costas
Destino|futuro,acaso,escrito,final,viagem|cigana,inevitável,encontro,está nas estrelas,caminho
Tédio|nada,fazer,chato,domingo,aula|bocejo,rotina,repetitivo,relógio lento,tarde sem fim
Ansiedade|nervoso,respirar,preocupação,esperar,roer|véspera,unhas,terapia,coração acelerado,pensamento demais
Orgulho|peito,humilde,filho,vaidade,leão|diploma,teimosia,conquista,cabeça erguida,brasileiro
Perdão|desculpa,errar,pedir,mágoa,reconciliar|abraço,alívio,recomeço,esquecer,virtude nobre
Amizade|amigo,colega,confiança,gostar,turma|abraço,laço,parceria,dura a vida toda,apelido
Infância|criança,crescer,brincar,adulto,pequeno|lembrança,quintal,inocência,dente de leite,desenho animado
Velhice|idoso,idade,ruga,aposentadoria,avô|bengala,sabedoria,memória,muita história para contar,experiência
Silêncio|barulho,quieto,falar,ouvir,biblioteca|paz,ouro,psiu,madrugada,dá para escutar a mosca
Memória|lembrar,esquecer,cérebro,passado,computador|elefante,foto,recordação,deu branco na prova,nostalgia
Ironia|sarcasmo,contrário,dizer,humor,rir|deboche,entrelinhas,fina,parabéns pela demora,tom de voz
Coincidência|acaso,igual,encontrar,junto,destino|surpresa,raro,simultâneo,que mundo pequeno,mesma roupa
Superstição|azar,sorte,acreditar,gato,escada|crendice,madeira,sal,bater três vezes,folclore
Inspiração|ideia,artista,criar,musa,respirar|estalo,banho,poeta,vem do nada,lâmpada
Talento|dom,nascer,artista,habilidade,famoso|palco,esforço,jeito,concurso de calouros,aplauso
Fama|famoso,artista,conhecido,celebridade,autógrafo|holofote,revista,passageira,tapete vermelho,fotógrafos na porta
Herança|morrer,testamento,dinheiro,parente,deixar|inventário,briga,casarão,tio rico,advogado
Burocracia|papel,fila,carimbo,documento,cartório|repartição,protocolo,demora,volte amanhã,três vias
#frase
Pagar mico|vergonha,macaco,público,passar,ridículo|gafe,escorregão,plateia,todo mundo viu,bochecha quente
Engolir sapo|aguentar,calar,chefe,reclamar,raiva|brejo,garganta,trabalho,sorriso amarelo,paciência
Chutar o balde|desistir,raiva,largar,pé,água|explosão,limite,demissão,cansei de tudo,exagero
Dor de cotovelo|ciúme,inveja,amor,braço,ex|ressentimento,boteco,rejeição,coração partido,lenço
Cara de pau|sem-vergonha,rosto,madeira,descarado,coragem|folgado,atrevido,penetra,fura a fila sorrindo,espertinho
Pé na jaca|exagerar,fruta,festa,comer,enfiar|arrependimento,dieta,abuso,segunda eu recomeço,excesso
Mão na roda|ajudar,facilitar,útil,carro,dedo|socorro,favor,prático,veio na hora certa,quebra-galho
Puxar saco|chefe,elogiar,agradar,bajular,interesse|maçã,promoção,professor,sorriso falso,cafezinho na mesa
Chorar as pitangas|reclamar,lágrima,fruta,lamentar,triste|queixa,drama,coitado,ombro amigo,ladainha
Viajar na maionese|imaginar,distraído,mundo,lua,pão|delírio,absurdo,devaneio,cabeça nas nuvens,fala sem sentido
Tempestade em copo d'água|exagerar,chuva,problema,drama,pequeno|escândalo,alarde,bobagem,novela por pouca coisa,desproporção
Acordar com o pé esquerdo|mau humor,levantar,direito,cama,azar|rabugento,manhã,resmungo,dia ruim,carrancudo
Dar com a língua nos dentes|contar,segredo,boca,falar,fofoca|vazou,tagarela,escapou,estragar a surpresa,delator
Fazer vaquinha|dinheiro,juntar,animal,dividir,leite|contribuição,churrasco,amigos,cada um põe um pouco,presente coletivo
Segurar vela|casal,namorar,sozinho,acender,terceiro|sobrando,cinema,encontro,beijinho bem ao lado,constrangedor
Cair a ficha|perceber,entender,orelhão,telefone,moeda|estalo,demorou,finalmente,agora tudo faz sentido,compreensão
Jogo de cintura|flexível,improvisar,quadril,dança,jeitinho|rebolado,diplomacia,negociar,sai de situação difícil,esperteza
Olho gordo|inveja,mau-olhado,cobiça,visão,peso|arruda,figa,amuleto,sal grosso,a planta até murcha
Banho-maria|cozinhar,água,panela,derreter,pudim|enrolação,lento,chocolate,fogo baixo,espera
Papo furado|conversa,mentira,falar,enrolar,buraco|lorota,balela,boteco,enganação,sem fundamento
#saber
Inteligência artificial|robô,computador,máquina,humano,aprender|algoritmo,futuro,assistente,responde qualquer pergunta,automático
Algoritmo|computador,programa,código,rede,matemática|receita,passos,lógica,sabe do que você gosta,recomendação
Gravidade|cair,maçã,peso,Terra,atrair|planeta,puxão,flutuar,física,ninguém vê mas todo mundo obedece
Evolução|macaco,espécie,Darwin,mudar,homem|fóssil,adaptação,seleção,milhões de anos,melhora
Fotossíntese|planta,sol,folha,oxigênio,verde|clorofila,energia,biologia,gás carbônico,luz
Inflação|preço,dinheiro,subir,caro,economia|índice,mercado,reajuste,carrinho mais vazio,banco central
Democracia|voto,povo,eleição,governo,político|urna,maioria,liberdade,participação,Grécia antiga
Aposentadoria|trabalhar,idade,idoso,INSS,parar|descanso,benefício,pijama,dominó na praça,contribuição
Greve|parar,trabalhador,sindicato,salário,protesto|piquete,negociação,assembleia,braços cruzados,faixa
Horário de verão|relógio,hora,adiantar,sol,mudar|economia,energia,claridade,fim de tarde comprido,confusão
Imposto|pagar,governo,leão,dinheiro,renda|declaração,contribuinte,taxa,mordida,recibo
Reciclagem|lixo,plástico,separar,coleta,meio ambiente|latinha,reaproveitar,catador,garrafa vira outra coisa,azul
Aquecimento global|temperatura,planeta,calor,gelo,clima|poluição,derretimento,gases,preocupa o mundo todo,urso-polar
Vacina|agulha,doença,posto,braço,injeção|imunidade,campanha,gotinha,carteirinha,proteção
Alergia|espirro,coçar,reação,pó,camarão|vermelhidão,amendoim,rinite,pelo de gato,olhos lacrimejando
Sonambulismo|dormir,andar,noite,acordar,sono|pijama,corredor,inconsciente,não se lembra de nada,braços esticados
Miopia|enxergar,óculos,longe,visão,olho|embaçado,grau,lousa,apertar a vista,genética
Anestesia|dor,cirurgia,dormir,médico,dentista|formigamento,injeção,hospital,boca torta,contagem regressiva
Enxaqueca|dor,cabeça,remédio,forte,latejar|náusea,crise,luz,quarto escuro,todo barulho incomoda
#natureza
Maré|mar,lua,alta,baixa,onda|vazante,pescador,areia,vai e volta todo dia,tábua de horários
Horizonte|linha,longe,mar,céu,sol|paisagem,infinito,distante,encontro de azuis,Belo
Miragem|deserto,água,ilusão,calor,ver|oásis,engano,reflexo,asfalto na estrada quente,sede
Eco|repetir,som,voz,montanha,caverna|vale,grito,responde,vai e volta,devolve o que você disse
Sombra|sol,luz,escuro,seguir,árvore|silhueta,refresco,contorno,anda grudada na gente,boné
#lugar
Labirinto|perdido,saída,caminho,parede,minotauro|corredores,confusão,beco,jardim de castelo,fio
#gente
Arqueólogo|osso,escavar,antigo,história,dinossauro|pincel,ruína,tumba,múmia,muita paciência
Cartógrafo|mapa,desenhar,território,país,geografia|escala,fronteira,expedição,põe o mundo no papel,norte
Dublador|voz,filme,desenho,falar,idioma|estúdio,microfone,legenda,encaixa na boca dos outros,personagem
Tradutor|idioma,língua,inglês,palavra,livro|dicionário,intérprete,estrangeiro,passa de um jeito para outro,legenda
Equilibrista|circo,corda,cair,altura,vara|sombrinha,nervos,pratos,um passo de cada vez,rede
Ventríloquo|boneco,voz,barriga,boca,falar|colo,marionete,truque,lábios parados,plateia
Maestro|orquestra,música,batuta,reger,instrumento|gestos,partitura,fraque,de costas para o público,concerto
Cupido|amor,flecha,coração,arco,anjo|fralda,asinhas,mitologia,junta casais,pontaria
Lobisomem|lua,lobo,monstro,sexta-feira,uivar|peludo,lenda,prata,transformação,interior
Saci|perna,cachimbo,gorro,folclore,vermelho|travessura,redemoinho,peneira,dá nó na crina do cavalo,mata
#festa
Literatura de cordel|Nordeste,verso,livrinho,rima,poesia|xilogravura,repente,feira,pendurado no barbante,cangaço
Poesia|verso,rima,poeta,palavra,livro|estrofe,sentimento,sarau,declamar,caderno escondido
Caricatura|desenho,exagero,rosto,nariz,engraçado|traço,turista,queixo,artista de praça,jornal
Suspense|filme,medo,tensão,mistério,final|trilha,revelação,reviravolta,porta rangendo,ponta da cadeira
Plágio|copiar,autor,trabalho,original,roubar|processo,aspas,faculdade,igualzinho,sem dar o crédito
Metáfora|comparar,figura,linguagem,poesia,sentido|português,simbólico,imagem,ele é um leão,dizer uma coisa por outra
Antônimo|contrário,oposto,palavra,sinônimo,diferente|gramática,avesso,inverso,quente e frio,prova de português
Provérbio|ditado,popular,avó,sabedoria,frase|conselho,moral,tradição,mais vale um pássaro na mão,antigo
Sotaque|falar,região,mineiro,carioca,gaúcho|origem,chiado,estrangeiro,erre puxado,entrega de onde você veio
Gíria|palavra,jovem,falar,linguagem,informal|mano,moda,turma,não está no dicionário,rua
`;
  const TIPO = { bicho: 'É um bicho', comida: 'Vai para a barriga', coisa: 'É coisa do dia a dia', lugar: 'É um lugar', natureza: 'Vem da natureza', corpo: 'Está no corpo da gente', gente: 'É alguém', jogo: 'É esporte ou diversão', festa: 'Tem a ver com cultura', ideia: 'Não dá para pegar com os dedos', frase: 'É uma expressão popular', saber: 'Aparece no jornal ou na aula' };
  const C = []; Object.entries({ facil: FACIL, medio: MEDIO, dificil: DIFICIL }).forEach(([l, T]) => { let k = ''; T.trim().split('\n').forEach(x => { x = x.trim(); if (!x) return; if (x[0] === '#') { k = x.slice(1); return; } const [w, a, b] = x.split('|'); C.push({ w, x: a.split(','), d: b.split(','), k, l }); }); });
  const NIV = { mix: C.map((_, i) => i) }; C.forEach((c, i) => { (NIV[c.l] = NIV[c.l] || []).push(i); });
  const B = { C, NIV, TIPO };
  if (typeof module !== 'undefined' && module.exports) module.exports = B; else root.RMBoca = B;
})(typeof self !== 'undefined' ? self : this);
