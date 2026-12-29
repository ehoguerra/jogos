/* Rolê — palavras do Impostor e do Rabisco.
   Impostor: Categoria|palavra|parecida|dicas da primeira|dicas da segunda (as dicas são o que os bots falam). */
(function (root) {
  'use strict';
  const T = `Lugares|Praia|Piscina|areia,onda,maresia,guarda-sol,concha|azulejo,cloro,raia,trampolim,borda
Lugares|Shopping|Feira|vitrine,escada rolante,estacionamento,praça de alimentação,ar-condicionado|barraca,pastel,xepa,sacola,grito
Lugares|Hospital|Farmácia|maca,plantão,cirurgia,jaleco,sala de espera|receita,balcão,genérico,cruz verde,dipirona
Lugares|Escola|Faculdade|recreio,lousa,uniforme,merenda,boletim|TCC,trote,bandejão,calouro,diploma
Lugares|Aeroporto|Rodoviária|esteira,portão,passaporte,embarque,decolagem|guichê,poltrona,madrugada,plataforma,bagageiro
Lugares|Cinema|Teatro|pipoca,trailer,telona,óculos 3D,escuro|palco,cortina,aplauso,plateia,ensaio
Lugares|Igreja|Cartório|sino,vela,banco,altar,silêncio|carimbo,fila,firma,certidão,senha
Lugares|Elevador|Escada|botão,espelho,andar,porta,apertado|degrau,corrimão,cansaço,subir,tropeço
Lugares|Cemitério|Museu|flor,silêncio,estátua,lápide,visita|quadro,guia,antigo,não toque,ingresso
Lugares|Academia|Parque|esteira,suor,espelho,peso,mensalidade|banco,grama,corrida,cachorro,árvore
Lugares|Motel|Hotel|espelho,garagem,discreto,hora,neon|recepção,café da manhã,mala,camareira,diária
Lugares|Padaria|Lanchonete|balcão,cedo,forno,fila,cheirinho|chapa,cardápio,guardanapo,maionese,refrigerante
Comida|Pizza|Lasanha|fatia,borda,caixa,forno a lenha,delivery|camada,travessa,domingo,molho,garfo
Comida|Feijoada|Churrasco|sábado,panela,couve,preguiça,laranja|brasa,espeto,cerveja,sal grosso,fumaça
Comida|Brigadeiro|Beijinho|granulado,panela,festa,colher,enrolar|coco,cravo,branco,forminha,festa
Comida|Coxinha|Pastel|frango,massa,bico,festa,catupiry|feira,óleo,caldo de cana,vento,crocante
Comida|Sorvete|Açaí|casquinha,bola,derrete,calda,verão|roxo,granola,tigela,banana,academia
Comida|Café|Chá|manhã,coador,acordar,xícara,amargo|saquinho,vó,calma,ervas,gripe
Comida|Cerveja|Vinho|gelada,boteco,espuma,lata,garçom|taça,rolha,uva,jantar,safra
Comida|Miojo|Macarronada|três minutos,pacotinho,estudante,preguiça,tempero|domingo,molho,família,queijo ralado,garfo
Comida|Pão de queijo|Pão francês|mineiro,forno,café,polvilho,quentinho|padaria,manteiga,casca,manhã,saquinho
Comida|Hambúrguer|Cachorro-quente|chapa,queijo,duas mãos,bacon,guardanapo|salsicha,carrinho,purê,madrugada,batata palha
Comida|Tapioca|Crepe|goma,nordeste,frigideira,coco,branca|francês,dobrado,nutella,fino,recheio
Comida|Ovo|Queijo|casca,galinha,frito,gema,frágil|furo,rato,ralado,mineiro,fatia
Animais|Cachorro|Gato|coleira,latido,passeio,osso,fiel|areia,telhado,arranhão,janela,independente
Animais|Tubarão|Golfinho|barbatana,filme,medo,dente,surfista|esperto,salto,show,simpático,assobio
Animais|Barata|Aranha|chinelo,cozinha,grito,voadora,ralo|teia,canto,oito,veneno,parede
Animais|Galinha|Pato|ovo,granja,canja,milho,ciscar|lagoa,bico,nadar,amarelinho,tucupi
Animais|Cavalo|Burro|sela,corrida,crina,fazenda,galope|teimoso,carga,orelha,carroça,xingamento
Animais|Leão|Tigre|juba,rei,savana,imposto,rugido|listra,laranja,Ásia,feroz,sucrilhos
Animais|Pombo|Papagaio|praça,milho,sujeira,estátua,cidade|verde,repete,poleiro,louro,pirata
Animais|Mosquito|Mosca|picada,noite,zumbido,dengue,repelente|sopa,lixo,chata,varejeira,mesa
Animais|Sapo|Lagartixa|brejo,príncipe,pulo,verde,chuva|parede,rabo,teto,branca,inseto
Coisas|Guarda-chuva|Capa de chuva|perder,cabo,vento,ônibus,sombrinha|plástico,amarela,moto,capuz,molhado
Coisas|Celular|Controle remoto|bateria,senha,mensagem,tela,carregador|sofá,pilha,canal,perdido,botão
Coisas|Geladeira|Micro-ondas|ímã,frio,porta,madrugada,sobra|apito,girar,marmita,minuto,esquentar
Coisas|Ventilador|Ar-condicionado|hélice,barulho,verão,girar,poeira|controle,gelado,conta de luz,dezoito,briga
Coisas|Travesseiro|Cobertor|fronha,cabeça,macio,briga,sono|frio,pé,puxar,sofá,quentinho
Coisas|Escova de dentes|Fio dental|manhã,cerdas,pia,espuma,dentista|esquecer,fininho,dentista,sangue,rolo
Coisas|Bicicleta|Patinete|pedal,corrente,rodinha,ciclovia,capacete|elétrico,aplicativo,calçada,em pé,tombo
Coisas|Espelho|Janela|reflexo,azar,banheiro,vaidade,quebrado|vista,vento,cortina,vizinho,vidro
Coisas|Mochila|Mala|costas,escola,zíper,caderno,alça|rodinha,viagem,despacho,aeroporto,roupa
Coisas|Vela|Lanterna|aniversário,cera,apagão,sopro,pavio|pilha,acampamento,escuro,feixe,celular
Coisas|Chinelo|Tênis|dedo,praia,barata,mãe,tira|cadarço,corrida,chulé,academia,caro
Coisas|Boné|Chapéu|aba,sol,careca,torcida,para trás|palha,vaqueiro,elegante,fazenda,cabeça
Coisas|Óculos|Lente de contato|armação,grau,nariz,limpar,perder|dedo,soro,olho,arder,cair
Trabalho|Professor|Médico|lousa,prova,paciência,giz,aluno|jaleco,letra feia,plantão,receita,exame
Trabalho|Policial|Bombeiro|viatura,farda,multa,sirene,algema|mangueira,gato na árvore,coragem,fogo,calendário
Trabalho|Pedreiro|Pintor|cimento,tijolo,marmita,obra,colher|rolo,tinta,escada,parede,respingo
Trabalho|Motorista de aplicativo|Taxista|estrela,balinha,rota,celular,cancelar|ponto,taxímetro,placa,conversa,madrugada
Trabalho|Dentista|Cabeleireiro|motorzinho,medo,boca,cadeira,anestesia|tesoura,espelho,fofoca,cadeira,franja
Trabalho|Cantor|Ator|microfone,palco,show,refrão,fã|novela,texto,cena,choro,fama
Diversão|Futebol|Vôlei|gol,juiz,chuteira,torcida,domingo|rede,saque,praia,seis,manchete
Diversão|Carnaval|Festa junina|bloco,fantasia,glitter,fevereiro,samba|fogueira,quadrilha,milho,xadrez,junho
Diversão|Natal|Aniversário|presépio,ceia,dezembro,peru,uva-passa|bolo,vela,parabéns,idade,balão
Diversão|Karaokê|Balada|microfone,desafinar,letra,vergonha,sertanejo|fila,luz,pulseira,DJ,madrugada
Diversão|Videogame|Baralho|controle,fase,chefão,tela,sofá|mesa,rei,embaralhar,blefe,mão
Diversão|Novela|Reality show|vilã,capítulo,nove horas,gêmea,casamento|paredão,câmera,briga,líder,edredom
Diversão|Montanha-russa|Roda-gigante|grito,looping,frio na barriga,fila,trilho|vista,casal,lenta,cabine,alto
Diversão|Pescaria|Acampamento|vara,isca,silêncio,mentira,rio|barraca,mosquito,fogueira,lanterna,mato
Família|Sogra|Cunhado|visita,palpite,almoço,casamento,nora|dinheiro emprestado,churrasco,piada,irmã,cerveja
Família|Avó|Mãe|bolo,crochê,netos,mimar,dentadura|chinelo,casaco,bronca,colo,maio
Família|Bebê|Criança|fralda,choro,mamadeira,berço,colo|brinquedo,escola,birra,desenho,correr
Momentos|Casamento|Formatura|véu,aliança,padrinho,buquê,sim|beca,canudo,valsa,turma,chapéu
Momentos|Entrevista de emprego|Primeiro encontro|currículo,nervoso,camisa social,defeito,esperar|perfume,jantar,assunto,beijo,nervoso
Momentos|Ressaca|Gripe|água,arrependimento,domingo,escuro,sal de fruta|lenço,sopa,febre,espirro,cama
Momentos|Férias|Feriado|mala,viagem,trinta dias,descanso,aviso|ponte,estrada,calendário,engarrafamento,folga
Momentos|Engarrafamento|Fila do banco|buzina,volante,rádio,sexta-feira,parado|senha,boleto,idoso,parado,caixa`;
  const IMP = T.split('\n').map(l => { const [c, a, b, x, y] = l.split('|'); return { c, w: [a, b], d: [x.split(','), y.split(',')] }; });
  // Rabisco: palavras para desenhar, por dificuldade
  const PAL = {
    facil: 'casa,sol,lua,árvore,flor,gato,cachorro,peixe,barco,avião,carro,bola,estrela,coração,nuvem,chuva,óculos,chapéu,sorvete,pizza,bolo,maçã,banana,uva,cenoura,ovo,copo,garrafa,faca,garfo,colher,mesa,cadeira,cama,porta,janela,chave,livro,lápis,tesoura,relógio,celular,televisão,lâmpada,vela,escada,guarda-chuva,mochila,sapato,meia,camiseta,calça,boné,olho,boca,nariz,orelha,mão,pé,dente,cobra,borboleta,aranha,abelha,caracol,tartaruga,coelho,pato,porco,vaca,cavalo,elefante,girafa,leão,ilha,montanha,ponte,igreja,castelo,foguete,bicicleta,trem,ônibus,moto,balão,pipa,presente,fogueira,cacto,cogumelo,fantasma,robô,caveira,coroa,espada,martelo,sino,anel,guitarra,tambor,palhaço,pirata,sereia,dragão,bruxa,múmia,boneco de neve,arco-íris,pirulito,pipoca,cachorro-quente,hambúrguer,ventilador,geladeira,vaso sanitário,chuveiro,escova de dentes,pente'.split(','),
    medio: 'churrasco,feijoada,coxinha,brigadeiro,pastel,açaí,pão de queijo,caipirinha,boteco,feira,praia,piscina,futebol,goleiro,juiz,skate,surfe,pescaria,acampamento,barraca,rede,cachoeira,vulcão,terremoto,eclipse,astronauta,extraterrestre,vampiro,lobisomem,zumbi,casamento,aniversário,carnaval,festa junina,natal,semáforo,engarrafamento,lombada,pedágio,elevador,escada rolante,shopping,cinema,circo,zoológico,hospital,dentista,professor,bombeiro,policial,pedreiro,garçom,motorista,cabeleireiro,médico,karaokê,violão,sanfona,fone de ouvido,controle remoto,micro-ondas,liquidificador,batedeira,ferro de passar,máquina de lavar,varal,vassoura,ralo,torneira,mangueira,regador,cortador de grama,espantalho,galinheiro,formigueiro,colmeia,aquário,papagaio,tucano,capivara,jacaré,macaco,polvo,tubarão,baleia,pinguim,canguru,camelo,morcego,mosquito,barata,minhoca,ressaca,academia,ioga,massagem,tatuagem,selfie,videogame,xadrez,dominó,truco,sinuca,boliche,montanha-russa,roda-gigante,paraquedas,helicóptero,submarino,trator,caminhão de lixo,ambulância,patinete'.split(','),
    dificil: 'preguiça,saudade,ciúme,sogra,cunhado,fofoca,boleto,imposto,greve,eleição,reunião,home office,wi-fi,senha,spam,meme,influenciador,dieta,insônia,pesadelo,soluço,espirro,cócegas,arrepio,susto,mentira,segredo,vergonha,paquera,cupido,divórcio,mudança,faxina,vazamento,curto-circuito,apagão,enchente,ladeira,atalho,contramão,carona,mochilão,jet lag,alfândega,sonâmbulo,ventríloquo,mímica,dublê,figurante,paparazzi,detetive,espião,refém,resgate,naufrágio,ilha deserta,mapa do tesouro,máquina do tempo,viagem no tempo,buraco negro,gravidade,eco,miragem,labirinto,armadilha,areia movediça,cabo de guerra,dança das cadeiras,amarelinha,cabra-cega,telefone sem fio,pega-pega,esconde-esconde,batata quente,corrida de saco,pau de sebo,bola murcha,chute na trave,cartão vermelho,pênalti,torcida organizada,vizinho barulhento,fila do banco,troco errado,chá de cadeira,pé de moleque,olho de sogra,bicho de sete cabeças,vaca foi pro brejo,mão de vaca,cara de pau,pulga atrás da orelha,dor de cotovelo,fio dental,nó na garganta,lua de mel,olho gordo,pé de meia,pagar mico,chutar o balde'.split(','),
  };
  const X = { IMP, PAL }; if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.RMImp = X;
})(typeof self !== 'undefined' ? self : this);
