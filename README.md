# Rolê de Tabuleiro

Quarenta jogos 3D no navegador, para 2 a 8 pessoas, com bots, mesmo aparelho e salas online. A sala é a mesma para todos: dá para trocar de jogo sem ninguém sair, ou montar uma "Noite de jogos" com placar.

| Jogo | Pessoas | Modos |
|---|---|---|
| Arena Neon | 2 a 8 | Circuito, Ricochete, Órbita, Sem chão |
| Mira Relâmpago | 2 a 8 | Circuito, Precisão, Turbo |
| Pane na Fábrica | 2 a 8 | Turno, Turbo |
| Reinos de Bolso | 2 | Terras fixas, Terras em giro |
| Rolê Party | 2 a 8 | Festa completa, Equipes, Pancadaria, Corrida maluca, Copa dos minijogos, Último de pé |
| Cobaias (estilo party de laboratório: 13 provas em tempo real) | 2 a 8 | Turno completo, Último vivo, Vingança, Equipes |
| Magnata | 2 a 8 | Clássico, Duplas, Eliminação, Corrida do milhão, Caos, Contra o chefão |
| Caça-Estrelas | 2 a 8 | Caça-Estrelas, Equipes, Gincana |
| Ludo | 2 a 4 | Cada um por si, Duplas, Caçada |
| Sobe e Desce | 2 a 8 | Até o topo, Ida e volta, Equipes |
| Conquista | 2 a 8 | Dominação, Capitais, Equipes |
| Dominó | 2 a 4 | Cada um por si, Duplas |
| Damas | 2 | Damas, Perde-ganha |
| Quatro em Linha | 2 a 4 | Clássico, Bomba, Gira-mundo, Duplas |
| Jogo da Velha | 2 a 4 | Clássico, Grandona, Ao contrário |
| Velha Turbinada | 2 | Super velha, Sumiço, Comilona |
| Bar do Mentiroso (estilo Liar's Bar) | 2 a 8 | Baralho, Diabo, Caos, Dados |
| Cartas Desumanas (cartas oficiais de Cartas Contra a Humanidade) | 3 a 8 | Com juiz, Votação, Escreva a sua |
| Foi Sem Querer (estilo Foi de Propósito) | 3 a 8 | Com juiz, Flagrante, Votação |
| Stop | 2 a 8 | Clássico, Zoeira, Relâmpago |
| Sinuca | 2 a 6 | Bola 8, Brasileira, Bola 9, Mata-mata |
| Bola 9 Roleta (estilo Nine-Ball Roulette) | 2 a 8 | Clássica, Sem perdão, Times |
| Cano Duplo (blefe com espingarda de festa) | 2 a 6 | Com itens, No seco, Times |
| Botão Vermelho | 2 a 8 | Mortal, Por pontos, Pânico |
| Truco | 2 a 6 | Paulista, Mineiro, Baralho limpo |
| Última Carta | 2 a 8 | Clássico, Acumula, Sete e zero |
| Impostor | 3 a 8 | Clássico, Infiltrado, Paranoia |
| Rabisco (desenhar e adivinhar) | 2 a 8 | Clássico, Relâmpago, Um traço só |
| Batalha Naval | 2 a 4 | Clássico, Rajada, Arsenal |
| Disse me Disse (telefone sem fio de desenho) | 3 a 8 | Clássico, Relâmpago, Puxadinho, De memória |
| Xadrez | 2 | Clássico, Embaralhado, Rei do morro, Relâmpago |
| Bozó (cinco dados) | 2 a 8 | Clássico, Rápido, Duelo |
| Pontinhos | 2 a 6 | Clássico, Tesouro, Bomba |
| Sabe-Tudo (perguntas e respostas) | 2 a 8 | Clássico, Aposta, Eliminação |
| Boca Fechada (dicas com palavras proibidas) | 3 a 8 | Clássico, Dois times, Quase mudo |
| Blackjack (todos contra a banca, fichas de brincadeira) | 2 a 7 | Clássico, Torneio, Cartas abertas |
| Roleta do Rolê (roleta de um zero, fichas de brincadeira) | 2 a 8 | Clássico, Eliminação, Relâmpago |
| Pôquer (Texas Hold'em com fichas de brincadeira) | 2 a 8 | Torneio, Rápido, Omaha |
| Pife (também chamado cacheta) | 2 a 6 | Clássico, Cacheta, Rápido |
| Bingo | 2 a 8 | Linha, Cartela cheia, Festa |

Sobrou gente além do limite do jogo? Assiste e entra na próxima.

## Novos jogos

O filtro **Novos** reúne os quatro jogos. Também dá para abrir cada um pelo endereço da página com o parâmetro `jogo`. Todos têm bots e entram na Noite de Jogos.

- **Arena Neon** (`/?jogo=neon`) reúne duelos e partidas de até oito pessoas em tempo real. Segure **Atirar** para disparar contra o rival mais próximo e pule para desviar. No teclado, use WASD, E e Espaço. A segunda pessoa usa as setas, Shift direito e Enter. No Ricochete, acertar depois de quicar vale o dobro. Em Órbita, dispute o círculo dourado. Em Sem chão, fique na ilha que encolhe. As três provas também entram no Rolê Party.
- **Mira Relâmpago** (`/?jogo=mira`) é um desafio de tiro em primeira pessoa por turnos. Toque ou clique nos alvos móveis. O centro e os discos dourados dão bônus. A cada seis tiros, o lançador recarrega. Todos enfrentam o mesmo percurso na série.
- **Pane na Fábrica** (`/?jogo=pane`) tem quatro provas contra o relógio. Controle a pressão, ligue os fios, confira as peças da esteira e acenda as luzes do robô. Na sala online, todos jogam ao mesmo tempo. No mesmo aparelho, cada pessoa tem seu próprio tempo.
- **Reinos de Bolso** (`/?jogo=reinos`) é um duelo com 12 criaturas originais. Cada pessoa escolhe em segredo uma carta e uma das três rotas. Combinar o terreno e a criatura dá um ponto extra de ataque. O ataque de uma rota livre atinge o castelo.

## Subir

```bash
npm install && npm start        # http://localhost:8080
# ou
docker compose up -d --build
```

Quem abrir o endereço cria uma sala, manda o link de convite (`/?sala=abcde`) ou o código de 5 letras e joga. As salas vivem na memória do processo e somem depois de 10 minutos vazias.

Atrás de proxy, libere o upgrade de WebSocket em `/ws`. No Nginx:

```nginx
location / {
  proxy_pass http://127.0.0.1:8080;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_read_timeout 75s;
}
```

Rode **um processo só** (ou use sessão fixa por sala no balanceador). Em ambiente sem servidor, cada função teria a própria memória e os jogadores cairiam em salas diferentes.

## Contas e ranking

A conta é opcional e pede só apelido e senha. Quem não tem conta joga tudo igual, como visitante.

- Vale partida online entre pessoas com conta: 3 pontos por pessoa vencida e 1 por jogar até o fim. Robôs e visitantes não dão ponto. Contra a mesma pessoa, contam até 20 vitórias por dia.
- O ranking é por semana (começa na segunda, horário de Brasília) ou desde sempre, geral ou por jogo.
- Quem pontua é o servidor. Partida contra bots ou no mesmo aparelho não entra.
- Senha guardada com scrypt; a sessão dura 180 dias sem uso.

Os dados ficam em um arquivo SQLite na pasta `DADOS` (`/dados` no contêiner, volume `contas` do compose), com uma cópia por dia da semana ao lado. **Não apague esse volume**: `docker compose down -v` apaga. Para guardar uma cópia fora:

```bash
docker compose cp role-magnata:/dados ./copia-das-contas
```

Alguém esqueceu a senha:

```bash
docker compose exec role-magnata node contas.js senha "Apelido da pessoa"   # mostra uma senha nova
```

## Como está dividido

| Arquivo | O que faz |
|---|---|
| `js/core.js` | Base comum dos jogos: sorteio, configuração, transporte do estado e registro. |
| `js/engine.js` | Regras, modos e bots do Magnata. Puro: sem tela e sem relógio. |
| `js/g-race.js`, `g-war.js`, `g-table.js`, `g-party.js` | Regras e bots dos outros sete jogos, no mesmo formato. |
| `js/g-velha.js`, `g-bar.js`, `g-words.js`, `g-pool.js` | Regras e bots dos oito jogos novos. A física da sinuca está em `g-pool.js` e roda igual no servidor e na tela. |
| `js/f-core.js`, `js/f-arena.js`, `js/g-cobaia.js` | As 13 provas da fábrica (física, sem tela), os cenários delas e as regras do Cobaias. As provas também entram no Rolê Party. |
| `js/g-cano.js`, `g-truco.js`, `g-fala.js`, `g-naval.js`, `g-disse.js`, `g-xadrez.js`, `g-bozo.js`, `g-pontos.js`, `g-quiz.js`, `g-boca.js` | Regras e bots da terceira leva. A vista de cada um é o `v-` de mesmo nome. |
| `js/baralho.js`, `g-poquer.js`, `g-vinteum.js`, `g-giro.js`, `g-pife.js`, `g-bingo.js` | Baralho comum e regras dos jogos de cartas e fichas. O desenho das cartas está em `v-baralho.js`. |
| `contas.js`, `js/conta.js` | Contas e ranking: o banco e a pontuação no servidor, e as telas no navegador. |
| `js/w-draw.js`, `w-imp.js`, `w-disse.js`, `w-quiz.js`, `w-boca.js` | Palavras, desenhos dos bots, frases, perguntas e cartas dessa leva. Tudo escrito para este projeto. |
| `js/lapis.js` | Desenhar com o dedo e repetir o desenho traço a traço (Rabisco e Disse me Disse). |
| `js/w-cah.js` | Baralho oficial de Cartas Contra a Humanidade em português, © Cards Against Humanity, LLC, licença CC BY-NC-SA 4.0. Exige crédito e proíbe uso comercial: não cobre pelo jogo nem ponha anúncio com este baralho ligado. |
| `js/w-data.js` | Frases e respostas dos dois baralhos, categorias e dicionário dos bots do Stop. É aqui que se acrescentam cartas. |
| `js/p-core.js`, `js/f-core.js`, `js/n-core.js` | Motor e regras dos 44 minijogos em tempo real do Rolê Party. |
| `js/g-neon.js`, `js/g-mira.js`, `js/g-pane.js`, `js/g-reinos.js` | Regras das partidas dos quatro jogos novos. Cada arquivo tem uma vista correspondente com o prefixo `v-`. |
| `js/p-maps.js`, `js/p-board.js` | Rolê Party: os seis tabuleiros e as regras, itens, obras e bots. |
| `js/p-scene.js`, `js/p-arena.js`, `js/p-view.js` | Rolê Party: cenários, arenas, controles e telas. |
| `js/views2.js`, `js/v-pool.js` | O mesmo para os jogos novos; `v-pool.js` cuida da sinuca. |
| `js/views.js` | Tabuleiro 3D, animações e jogadas na tela de cada um dos sete. |
| `js/host.js` | Dono da sala: lugares, tempo, bots, validação. Roda no servidor ou no navegador. |
| `js/net.js` | Transporte: local, sala do Claude ou WebSocket. |
| `js/maps.js` | Tabuleiros de 32, 40 e 48 casas, nomes, cartas, eventos e perguntas. |
| `js/chars.js` | Bonecos, skins e acessórios. |
| `js/scenery.js`, `js/scene.js` | Maquetes, câmera, dados e efeitos. |
| `js/ui.js`, `js/games.js`, `js/sfx.js` | Interface, minijogos e som. |
| `js/celular.js` | Cuidados de celular: tela acesa na partida, som que volta depois de uma ligação, página no lugar quando o teclado fecha. |
| `manifest.webmanifest`, `icones/` | Para pôr o jogo na tela de início do celular e abrir sem as barras do navegador. |
| `server.js` | Página + WebSocket. No servidor próprio é ele quem sorteia os dados e valida as jogadas. |

## Minijogos em tempo real

Cada aparelho simula o próprio boneco e manda a posição 12 vezes por segundo; o servidor repassa. Um dos aparelhos é o líder: simula os bots, a bola e o relógio, e manda o placar final. Se ele cair, outro assume no meio do minijogo. O que cai, gira ou aparece sai do mesmo sorteio em todo mundo, então não precisa trafegar.

## Mudar coisas

- **Minijogo novo:** acrescente um `def('nome', {...})` em `p-core.js` (regras e bot) e um cenário de mesmo nome em `VIS`, no `p-arena.js`. Ele entra sozinho no sorteio e na tela de configuração.
- **Mapa novo do Rolê Party:** acrescente uma entrada em `RAW`, no `p-maps.js`, e o visual em `SK` e `board()`, no `p-scene.js`.
- **Jogo novo:** siga o `NOVO-JOGO.md`. São dois arquivos (`g-<id>.js` com regras e bot, `v-<id>.js` com a tela) e uma linha em `host.js`, `ui.js` e `index.html`. Sala, online, bots, relógio e placar já funcionam.
- **Regra nova na tela de configuração:** acrescente um item no `schema` do jogo (`SCHEMA`, no `engine.js`, para o Magnata). O formulário e a validação saem dali.
- **Bairro, carta ou pergunta:** edite `maps.js`. Cada mapa tem 10 cores com 3 lugares; o tabuleiro de 40 usa as 8 primeiras.
- **Boneco:** acrescente uma linha em `CH`, no `chars.js`, e aumente o número correspondente em `LOOKS`, no `host.js`.
- **Conferir o equilíbrio:** `node tools/simular.js magnata 1000 4 '{"mode":"caos"}'` mostra a taxa de vitória por posição. Troque o nome para testar os outros. Para o Rolê Party: `node tools/minijogos.js '*' 60 4,8` (cada minijogo só com bots), `node tools/party.js festa 60 4` (partidas inteiras) e `node tools/atraso.js '*' 90` (três aparelhos com 90 ms de atraso).

## Testes dos novos jogos

Rode `npm test` para conferir regras, bots, limites de tempo, restauração e sigilo das mãos. Para simular as arenas com três aparelhos e 90 ms de atraso, rode `node tools/atraso.js rebote,orbita,borda 90`.

## Limites conhecidos

- Nos minijogos a pontuação é medida no aparelho de cada um. Entre amigos é o que basta; para ranking valendo algo, a pontuação precisaria ser validada no servidor.
- Na Arena Neon, o aparelho líder calcula os acertos e envia o resultado ao servidor. Em Mira Relâmpago, o servidor refaz a trajetória dos alvos com a posição e o instante que o navegador envia. Esses jogos são para partidas entre amigos e não impedem a automação dos controles.
- Reiniciar o processo encerra as partidas em andamento.
- No dominó, o servidor próprio só manda a cada um a sua mão. Na sala do Claude a mão viaja embaralhada, mas alguém com conhecimento técnico conseguiria ler.

Usa three.js (MIT), ícones Phosphor (MIT), contornos Natural Earth (domínio público) e as fontes Lilita One e Nunito Sans (OFL).
