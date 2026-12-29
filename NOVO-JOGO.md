# Como fazer um jogo novo no Rolê

Um jogo são dois arquivos (mais um de dados, se tiver palavras ou perguntas):

| Arquivo | O que tem |
|---|---|
| `js/g-<id>.js` | Regras puras. Roda no Node (servidor, simulador) e no navegador. Não toca em DOM, `Date` nem `Math.random` (exceto em `botMs`) |
| `js/w-<id>.js` | Banco de palavras, se precisar. Mesmo formato UMD |
| `js/v-<id>.js` | Tela: cena 3D, painel e `HOWTO`. Só navegador |

Depois: `<script>` no `index.html` (dados, regras, `host.js`, telas, `ui.js` por último), `require` na lista do `js/host.js` (o simulador usa a mesma lista), categoria em `SEC` no `js/ui.js`, passos da demonstração em `DEMO`, formato de opção novo em `FM`, partida curta em `cupGame` no `host.js`.

## Regras (`define`)

```js
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, pick, shuffle, ev, alive, win, next, COMMON } = C;
  const E = define({
    id: 'xis', n: 'Nome', ic: 'icone', min: 2, max: 8, tag: 'Frase curta', col: '#1f7ae0',     // par: 1 = só número par
    modes: [{ k: 'normal', n: 'Normal', d: 'O que muda.', ic: 'star' }],                        // o primeiro é o padrão
    schema: [['Grupo', [{ k: 'rod', l: 'Rodadas', o: [3, 5], d: 3, f: 'n' }, { k: 'x', l: 'Liga', b: 1, d: 1, h: 'Explica.' }, ...COMMON(20)]]],  // COMMON = timer, clock, speed
    presets: { padrao: { n: 'Padrão', d: '...', c: {} } },
    dur: { carta: 600, mostra: e => 900 + e[3].length * 200, win: 1300, last: 1300 },           // ms de cada evento; o servidor espera isso antes de pedir a próxima jogada
    create(S) { S.pl.forEach(q => { q.pt = 0; }); S.ph = { k: 'jg' }; },
    actors: S => [S.turn],                                                                       // opcional; o padrão serve para vez única e para fases sim
    act(S, p, a) { /* valida TUDO; return false se a jogada não vale; muda S e chama ev() */ },
    bot(S, p, lv) { /* devolve uma ação válida; lv 1, 2 ou 3 */ },
    auto(S, p) { /* ação neutra quando o tempo acaba; sem isso usa bot nível 1 */ },
    score: (S, p) => S.pl[p].pt, think: S => 5000,                                                // think = tempo médio de gente, só para o simulador
  });
  Object.assign(E, { HOW: { pontos: 'Fez mais pontos' }, hide: S => ({ h: S.hands }), unhide: (S, x) => { S.hands = x.h; }, peek: (S, p) => S.hands[p] });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
```

- `S.pl[p]` é público, `S.turn` a vez, `S.round` a rodada, `S.ph.k` a fase, `S.cfg` as opções, `S.H` só existe no servidor (semente, segredos).
- **Segredo:** `S.hands` (por pessoa) e `S.stock` (de ninguém) não vão para as telas. `hide` devolve o que esconder, sempre com `h: S.hands`; `unhide` recoloca; `peek(S, p)` é o que cada um vê. Nunca ponha segredo em `S`, `S.pl`, `S.ph` nem num evento antes da hora.
- **Fase simultânea:** `S.ph = { k: 'vt', sim: 1, got: {}, lim: 30 }`. Quem agiu entra em `S.ph.got[p]` (público: guarde só `1` se a escolha é secreta). `lim` = segundos; sem `lim` vale `cfg.timer`.
- **Nomes proibidos no topo de `S`:** `n, l, tl, ck, em, x, y, _r, _f, resta` (usados no transporte; na tela, `S.tl` é o tempo da vez e `S.resta` quanto falta de verdade, ou `null`) e `mm`. **Fases com sentido próprio:** `ch, bid, br, over, debt, pick, mg`. **Campo proibido na ação:** `p`.
- Um objeto novo em `S.ph` reinicia o relógio da jogada. Evento com `dur` maior que 0 também.
- Fim: `win(S, p, how)`, `p = -1` é empate. `S.last` vira 1 quando o relógio geral zera: na próxima virada de rodada, encerre com quem está na frente.
- Pessoa pode sair no meio: o servidor joga por ela com `bot`/`auto`. Toda fase precisa ter saída.
- `botMs(S, p)` (opcional) = demora do bot em ms.

Conferir: `node tools/simular.js <id> 300 <pessoas> '{"mode":"..."}' [níveis 1,3,2]`. Tem que dar `stuck: 0`, sem "recusou" nem "pack difere", vitória equilibrada por posição e bot nível 3 ganhando mais que nível 1.

## Tela (`VW[id] = A => ({...})`)

`build(S)` monta a cena, `sync(S)` acerta tudo sem animar (também é chamado ao voltar para a aba e no fundo do menu, sem partida), `play(e)` anima um evento (`e = [n, tipo, ...dados]`, devolve Promise), `ask(S, h, p)` mostra o painel de decisão de `p`, `idle(S, h)` completa "Fulano ...", `idlePanel(S)` HTML embaixo do aviso de espera, `score/unit/res/hold/info/roundName/outT/bob` textos do placar. Durante o `play` a tela guarda a própria cópia em `V`: aplique em `V` o que o evento mudou. Eventos `turn`, `win`, `last` já são tratados pela `ui.js`.

- `A.panel(html)` + `A.head(p, título, texto)`, `A.you(p)`, `A.act({t, ...})` (em fase `sim` mande `p` junto: `A.act({ t, p })`), `A.done('texto')` depois de agir, `A.fit()` se o painel mudou de altura, `A.tick()` depois de redesenhar o painel.
- `A.hand(p)` = o que `peek` devolve. **Várias pessoas no mesmo aparelho:** se há segredo, `if (A.mine().length > 1) { await A.handoff(p, 'motivo'); A.hide(); if (!A.still(S)) return; }` antes de mostrar.
- `keep: 1` + `prog(S, h)`: em fase `sim`, não refaz o painel enquanto os outros respondem (para quem está digitando ou arrumando peças).
- `A.isMine(p)`, `A.me()`, `A.nm(p)`, `A.av(p)`, `A.ic(nome)`, `A.esc(texto)` (sempre em texto de gente), `A.cols()[p]`, `A.look(p)`, `A.ban(ícone, título, texto, ms)`, `A.flash(html, ms)`, `A.status(texto, p)`, `A.toast`, `A.wait(ms)`, `A.X.play(som)`.
- Palco `st = A.st`: `setTable(cfg, A.light(), largura, fundo)` devolve o grupo onde adicionar tudo; `st.board(w, d, px, c => {...})` superfície desenhada em canvas (`.redraw(fn)`; unidades de 100 por metro; ponha `y` 0.04 ou mais, a borda da mesa está em 0.02); `st.token(look, cor, escala, 0|1)` boneco; `st.anim(ms, u => {})`, `st.hop`, `st.puff({v})`, `st.float({v}, texto, 'up'|'dn')`, `st.spots([{x, z, y, w}], 0|1)` casas acesas (até 48), `st.onRay = r => { const q = st.hit(r, altura); }` toque na mesa, `st.onDrag = (r, 'start'|'move'|'end')`, `st.tv = { t: [x, y, z], az: 0, pit: 1, w, d, h }` enquadramento, `st.shadow()`.
- Peças: `new Sc.Kit().box(l,a,p,cor,x,y,z).cyl(r1,r2,a,cor,x,y,z,lados).beam(de,até,raio,cor).add(geometria,cor,x,y,z,rx,ry,rz).mesh()`. Reaproveitar: `RMViews2.senta/roda` (gente em volta da mesa), `RMViews.U` (`rr, disc, txt, ico, pl, mix, V3, PAL`).
- Geometria ou material guardado entre partidas precisa de `mesh.userData.keep = 1`.
- CSS do jogo: no próprio `v-<id>.js`, um `<style>` só, com classes de prefixo próprio. Classes prontas: `.btn .p .s .r .g`, `.row`, `.ops .k2 .k3 .k4` (grade de opções), `.tg` (escolher pessoa), `.cts/.ct` (cartas), `.its`, `.lv`, `.seg0`, `.in` (campo), `.ln`, `.rk` (placar), `.rv` (revelação), `.note`, `.card gm fz` (cartão central), `.big`.
- `HOWTO[id] = [[ícone, título, texto] x 4]`. Ícones: só os que existem em `js/icons.js`.

## Celular é a tela principal

- Tudo se joga com um dedo, sem passar o mouse por cima, sem teclado (a não ser que o jogo seja de escrever). Alvo de toque com 40 px ou mais.
- 390x844, 375x553 (iPhone pequeno com as barras), 320x568, deitado 780x360, 800x300 e 667x320: nada cortado, nada coberto, sem rolagem lateral. O painel ocupa no máximo 60% da altura em pé, e a cena que importa fica visível acima dele.
- Com campo de texto: o campo fica no alto do painel, fonte de 16 px ou mais, `enterkeyhint`, sem foco automático no celular.
- Em pé a mesa é mais funda que larga: `const pt = st.w < st.h`.

## Texto

Português do Brasil, simples e direto. Frase curta. Nada de travessão nem de termo técnico. Botão diz o que faz.

## Nome, arte e conteúdo

Nome, visual, textos e perguntas são nossos. Jogo clássico de domínio público pode usar o nome dele. Não copie nome, cartas, telas nem personagens de jogo comercial. Nada sexual; conteúdo para qualquer idade.

## Desenho e rascunho

- `js/lapis.js` (`RMLapis`) junta tudo que é de desenhar: `pena(canvas, {tr, fundo, cor(), lg(), max, mudou(), cheio(), preso})` captura o dedo, `tudo(ctx, escala, traços)` pinta, `anima(canvas, fundo, traços, ms)` mostra o desenho aparecendo. O traço é um texto curto (`traco`/`dec`, no `g-fala.js`). Rabisco e Disse me Disse usam os dois.
- `E.mudo(a)` devolvendo `true` faz o servidor guardar a ação sem avisar a sala. Serve para rascunho enviado de tempos em tempos (o Disse me Disse manda o desenho em andamento, para o tempo esgotado entregar o que já existe). Cada mensagem do cliente tem limite de 8 KB: divida o que for maior.
- Na vista, `A.act(...)` responde na hora quando a partida é no mesmo aparelho. Mexa na tela **antes** de chamar `A.act`, nunca depois: a tela da próxima pessoa já pode estar aberta.

## Baralho comum

- `js/baralho.js` (`RMBaralho`, regras): carta = `v * 4 + n`; `VAL`, `NAIPE`, `v(c)`, `n(c)`, `curinga(c)`, `nome(c)`, `curto(c)`, `vermelha(c)`, `novo(baralhos, curingas)`. No Node: `require('./baralho.js')`.
- `js/v-baralho.js` (`RMCartas`, tela): `carta(st, c, y, tam)` devolve a carta 3D deitada (`.vira(c)` troca a face, `c < 0` é o verso; quem chama posiciona e faz `tb.add`), `bt(A.ic, c, {i, at, cls, sel, peq})` devolve o botão da carta para o painel, dentro de `<div class="cts bar">` (ou `cts mini bar`), `frente(ctx, c)`, `verso(ctx)`, `CW`, `CH`.

## Celular: o que já quebrou e não pode voltar

- Teste com toque de verdade (`toque.js`), não só com `.click()`: um botão com id repetido passava no `.click()` e não funcionava no dedo. Não use os ids `me`, `c`, `sc`, `se`, `sm`, `net`, `info`, `side`, `pan`, `ov`, `home`, `games`, `cats`, `maps`.
- Deitado (altura até 520 px), o painel vai para a direita e o placar para a esquerda; `st.inL`, `st.inR` e `st.panel` já dizem à câmera o que está ocupado. Não calcule isso de novo na vista.
- Mesa vista de cima em que cada canto importa: `st.tv = {up: 1, …}` leva os botões laterais para o topo da tela, em pé.
- Item escolhível: 44 px ou mais; nada importante atrás dos botões do canto de baixo à direita.
- Em tela baixa (até 700 px, em pé) os botões do canto sobem para baixo do placar sozinhos; deitado, eles ficam à esquerda, embaixo do placar (`cantos()`, no `ui.js`). Não prenda `#side` por CSS na vista: `top` e `bottom` juntos esticam a barra e a câmera acha que não sobrou espaço.
- Tabuleiro de tocar nas casas: `RMEnquadra.cheio(st, geral, r => ({x0, x1, z0, z1, hz}), inclinação)` faz as casas ocuparem toda a área livre no celular. `r` é altura dividida por largura do espaço.
- Casa pequena no celular: depois do `st.setTable`, declare `st.lupa = { c, x0, x1, z0, z1 }` (tamanho da casa e limites do tabuleiro). Se a casa medir menos de 40 px, o primeiro toque só aproxima o tabuleiro e o segundo escolhe; a pinça também aproxima e volta, arrastar anda pelo tabuleiro e o botão do mapa vira "ver tudo". Exemplos em `v-naval.js`, `v-pontos.js` e `views2.js`.
- Mirar deslizando o dedo (`st.onDrag`): no `'start'`, devolva 0 quando `st.zo` existir, para o dedo andar pelo tabuleiro aproximado.
- `st.onDrag(null, "solta")` quer dizer que o arrasto foi interrompido (segundo dedo, ligação): desfaça e não confirme a jogada. Só `"end"` confirma.
- Som no iPhone só destrava no fim do toque (`pointerup`, `touchend`, `click`). O `celular.js` já cuida disso.
