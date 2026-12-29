/* Briga de Mola — os cenários acompanham as dimensões e velocidades da partida. */
(function (root) {
  'use strict';
  const T = root.THREE, AR = root.RMArena, { kit, add, inst, glow } = AR.K;
  const tau = Math.PI * 2, lados = [-1, 1], branco = '#fffdf2', tinta = '#242341', ouro = '#ffcb32';
  function grupo(g) {
    const m = new T.Group();
    g.add(m);
    return m;
  }
  function estrela(c, x, y, r, cor, n = 5, recuo = .48) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = i * Math.PI / n, d = r * (i % 2 ? recuo : 1);
      c.lineTo(x + d * Math.sin(a), y - d * Math.cos(a));
    }
    c.closePath(); c.fillStyle = cor; c.fill();
  }
  function arco(c, r, cor, largura, inicio = 0, fim = tau) {
    c.beginPath(); c.arc(0, 0, r, inicio, fim);
    c.strokeStyle = cor; c.lineWidth = largura; c.stroke();
  }
  function disco(g, st, r, pintar, y = 0) {
    const m = st.board(2 * r, 2 * r, 90, c => {
      c.translate(r * 100, r * 100);
      c.beginPath(); c.arc(0, 0, 100 * r, 0, tau); c.clip();
      pintar(c);
    }, y);
    g.add(m);
    return m;
  }

  // O mesmo modelo recebe as luvas na prévia e no jogo, inclusive durante saltos.
  function vestir(tk, cor) {
    const bracos = grupo(tk.m);
    bracos.scale.setScalar(1 / 2.4);
    return lados.map(lado => {
      const ombro = grupo(bracos);
      ombro.position.set(lado * .27, .53, 0);
      const manga = kit(ombro, k => k.sph(.115, tinta, 0, 0, .5, 1, 1, 5, 8));
      const luva = kit(ombro, k => {
        k.add(new T.CylinderGeometry(.18, .155, .16, 12), branco, 0, 0, -.182, Math.PI / 2);
        k.add(new T.CylinderGeometry(.166, .163, .042, 12), tinta, 0, 0, -.249, Math.PI / 2);
        k.sph(.236, cor, 0, 0, .022, 1.04, .99, 1.05, 12);
        k.sph(.108, cor, -lado * .18, -.076, -.052, 1, .88, 1.48, 8);
        k.sph(.066, branco, lado * .074, .208, .085, 1.09, .32, .65, 7);
      });
      return { lado, ombro, manga, luva };
    });
  }
  function boxe(a) {
    const { w, cols } = a, maos = [];
    return t => {
      for (const i of w.L) {
        const tk = a.tk?.[i], p = w.P[i];
        if (!tk?.m || !p.al) continue;
        if (!maos[i]) maos[i] = vestir(tk, cols[i]);
        const alvo = w.K.preso[i], q = alvo >= 0 && w.P[alvo];
        const ritmo = Math.min(1, Math.hypot(p.vx, p.vz) / 4);
        const passo = Math.sin(t * 12 + i) * ritmo;
        const impulso = Math.min(1, Math.max(0, p.cd) * 1.6);
        const tempo = q ? Math.max(0, t - w.K.inicio[i]) : 0;
        for (const { lado, ombro, manga, luva } of maos[i]) {
          let x = lado * (.235 - .13 * impulso), y = .08 + .09 * lado * passo, z = .21 + .17 * lado * passo + .55 * impulso;
          if (q) {
            // As duas mãos abraçam o alvo enquanto ele está suspenso.
            const dx = q.x - p.x, dz = q.z - p.z, s = Math.sin(p.a), c = Math.cos(p.a);
            x = dx * c - dz * s + lado * .145;
            y = Math.max(.08, q.y - p.y - .16) + .035 * Math.sin(tempo * 19);
            z = dx * s + dz * c;
          }
          const d = Math.max(.25, Math.min(1.85, Math.hypot(x, y, z)));
          ombro.rotation.set(-Math.atan2(y, Math.hypot(x, z)), Math.atan2(x, z), 0, 'YXZ');
          manga.scale.z = d;
          luva.position.z = d;
          const f = q ? 1.12 : 1 + impulso * .12;
          luva.scale.set(f, f, 1 + .18 * impulso);
        }
      }
    };
  }

  // Gomos separados deixam as listras nítidas também nas laterais do inflável.
  function inflavel(k, r, tubo, cor, n, y) {
    const arco = tau / n;
    for (let j = 0; j < n; j++) {
      const geo = new T.TorusGeometry(r, tubo, 10, 6, arco).rotateZ(j * arco);
      k.add(geo, j % 2 ? branco : cor, 0, y, 0, -Math.PI / 2);
    }
  }
  function boia({ st, g, w }) {
    const ilha = grupo(g);
    kit(ilha, k => {
      k.cyl(4.99, 4.85, .68, '#127fb8', 0, -.69, 0, 80);
      inflavel(k, 4.95, .45, '#ff4847', 20, -.414);
    }, 0);
    disco(ilha, st, 4.81, c => {
      const b = c.createRadialGradient(0, 0, 0, 0, 0, 480);
      b.addColorStop(0, '#55e6c5'); b.addColorStop(.9, '#23bcb9'); b.addColorStop(1, '#0b829a');
      c.fillStyle = b; c.fillRect(-481, -481, 962, 962);
      arco(c, 438, branco, 9);
      c.setLineDash([32, 25]); arco(c, 405, '#15969e', 7); c.setLineDash([]);
      for (let i = 0; i < 12; i++) {
        c.rotate(tau / 12); arco(c, 315, '#a6ffdd', 6, -.12, .12);
      }
      // O sol de óculos marca o centro que sobra quando a boia encolhe.
      estrela(c, 0, 0, 174, '#ffc333', 12, .69);
      c.beginPath(); c.arc(0, 0, 111, 0, tau); c.fillStyle = '#ffe565'; c.fill();
      c.lineCap = 'round'; arco(c, 56, tinta, 10, .3 * Math.PI, .7 * Math.PI);
      c.fillStyle = tinta; c.fillRect(-101, -42, 202, 12);
      for (const lado of lados) {
        c.beginPath(); c.roundRect(lado * 47 - 38, -40, 76, 54, [5, 5, 28, 28]); c.fill();
      }
    });
    const agua = st.board(42, 42, 18, c => {
      c.fillStyle = '#208bcd'; c.fillRect(0, 0, 4200, 4200);
      c.strokeStyle = '#40a7de'; c.lineWidth = 5;
      for (let i = 0; i < 42; i++) {
        c.beginPath(); c.moveTo(i * 100, 0); c.lineTo(i * 100, 4200);
        c.moveTo(0, i * 100); c.lineTo(4200, i * 100); c.stroke();
      }
    }, -1.08);
    g.add(agua);
    const sombra = add(g, new T.CircleGeometry(5.42, 72).rotateX(-Math.PI / 2), glow('#034278', .38), 0, -1.04, .12);
    const ondas = inst(g, new T.CircleGeometry(1, 9).rotateX(-Math.PI / 2), 44, glow('#b8fbff', .65));
    const patos = ['#ff4992', '#6744c4', '#ff9244', '#8a5fff'].map((cor, i) =>
      kit(g, k => {
        inflavel(k, .64, .196, cor, 8, 0);
        if (i % 2) return;
        k.sph(.38, ouro, 0, .22, 0, 1, .93, 1.23);
        k.sph(.286, ouro, 0, .58, .2);
        k.sph(.17, '#ff701a', 0, .55, .46, .98, .38, 1);
        for (const lado of lados) k.sph(.046, tinta, lado * .14, .65, .425);
      }, 0));
    return t => {
      const r = w.def.raio(t) / 5.4;
      ilha.scale.set(r, 1, r);
      sombra.scale.set(r, 1, r);
      patos.forEach((m, i) => {
        const a = (i + .5) * tau / 4 + Math.sin(t * .31 + i) * .11;
        m.position.set(6.92 * Math.sin(a), -.98 + .069 * Math.sin(2 * t + i), 6.92 * Math.cos(a));
        m.rotation.set(.12 * Math.sin(i + t), a + Math.PI + Math.sin(.7 * t), .13 * Math.cos(i + t));
      });
      for (let j = 0; j < 44; j++) {
        const a = j * 2.4, d = 5.55 + j % 8, l = .21 + .14 * Math.sin(j + t * 1.6);
        ondas.at(j, d * Math.cos(a) + .24 * Math.sin(t + j), -1.05, d * Math.sin(a), l, .05, 0, 0, 1, .045);
      }
    };
  }

  function esteira({ st, g, w }) {
    const aco = '#405571', claro = '#beccdf';
    kit(g, k => {
      k.add(new T.RoundedBoxGeometry(10, .82, 10, 2, .19), tinta, 0, -.49, 0);
      k.box(.12, .13, 10, claro, 0, -.122, 0);
      for (const lado of lados) {
        k.box(.22, .68, 9.92, aco, lado * 4.91, -.68, 0);
        for (let i = 0; i < 16; i++) k.box(.21, .05, .3, ouro, lado * 4.91, -.04, i * .62 - 4.65);
        for (const x of [-4.86, 0, 4.86]) k.sph(.115, branco, x, -.01, 4.84 * lado, 1, .35, 1, 8);
        // Trilho de expedição e motor, sempre fora da superfície jogável.
        k.box(1.5, .32, 17, aco, lado * 6.75, -2.2, 0);
        for (let j = -12; j <= 12; j++) {
          k.add(new T.CylinderGeometry(.22, .22, 1.36, 8), claro, lado * 6.75, -1.82, j * .66, 0, 0, Math.PI / 2);
        }
        for (const z of [-8, 8]) {
          k.box(1.68, .26, 1.75, aco, lado * 6.75, -.46, z);
          for (const j of lados) k.box(.19, 1.67, 1.75, tinta, lado * 6.75 + j * .74, -2.12, z);
          k.box(1.39, .03, .16, ouro, lado * 6.75, -.2, z);
        }
        for (const z of [-5.86, 5.86]) {
          k.box(1.37, .94, 1.1, '#c46b21', lado * 4.25, -1.65, z);
          k.box(1.49, .12, 1.23, ouro, lado * 4.25, -.72, z);
        }
      }
    }, 0);
    const pistas = lados.map(lado => {
      const faixa = st.board(4.77, 10, 74, c => {
        const cores = lado < 0 ? ['#167879', '#25a69f', '#78ebcb'] : ['#b14b25', '#e06a37', '#ffba66'];
        c.fillStyle = cores[0]; c.fillRect(0, 0, 477, 1000);
        for (let i = 0; i < 12; i++) {
          const y = i * 1000 / 12;
          c.fillStyle = cores[1]; c.fillRect(0, y + 2, 477, 79.5);
          c.fillStyle = cores[2]; c.fillRect(0, y + 3, 477, 2);
          for (const x of [21, 438]) c.fillRect(x, y + 26, 18, 31);
        }
        c.lineWidth = 15; c.lineJoin = c.lineCap = 'round';
        for (let i = 0; i < 4; i++) for (const n of [0, 40]) {
          const y = 250 * i + 81 + n;
          c.strokeStyle = n ? branco : cores[2];
          c.beginPath(); c.moveTo(164, y); c.lineTo(238, y + 38); c.lineTo(312, y); c.stroke();
        }
      }, 0);
      g.add(faixa);
      faixa.position.x = lado * 2.435;
      const mapa = faixa.material.map;
      mapa.wrapT = T.RepeatWrapping;
      mapa.center.y = .5;
      const engrenagens = lados.map(s => {
        const m = kit(g, k => {
          k.cyl(.44, .44, .13, aco, 0, 0, 0, 14);
          k.cyl(.23, .23, .18, claro, 0, 0, 0, 8);
          k.cyl(.12, .12, .22, tinta, 0, 0, 0, 6);
          for (let i = 0; i < 8; i++) {
            const a = i * tau / 8;
            k.box(.2, .13, .21, aco, .446 * Math.sin(a), 0, .446 * Math.cos(a), a);
          }
        }, 0);
        m.position.set(lado * 4.25, -.6, s * 5.86);
        return m;
      });
      const caixas = kit(g, k => {
        for (let i = 0; i < 4; i++) {
          const z = 4 * i;
          k.box(1.05, 1.04, 1.05, i % 2 ? ouro : '#c98644', 0, 0, z);
          k.box(.18, 1.06, 1.06, '#ffeabc', 0, 0, z);
          k.box(.29, .03, .32, branco, .26, 1.035, z + .18);
        }
      }, 0);
      return { lado, mapa, engrenagens, caixas, avanco: 0 };
    });
    let anterior = 0;
    return t => {
      const dt = Math.max(0, t - anterior);
      anterior = t;
      for (const f of pistas) {
        const v = w.def.fluxo(t, f.lado);
        f.avanco += v * dt;
        // A transformação dos UV inverte também as setas quando o motor reverte.
        const sinal = v >= 0 ? 1 : -1;
        f.mapa.repeat.y = sinal;
        f.mapa.offset.y = sinal * f.avanco / 10;
        f.engrenagens.forEach(m => { m.rotation.y = f.avanco * 1.5; });
        f.caixas.position.set(f.lado * 6.75, -1.6, -8 + (f.avanco % 4 + 4) % 4);
      }
    };
  }

  function molas({ st, g, w }) {
    const cores = ['#fc5a68', '#28ece1', '#ffac34'];
    kit(g, k => {
      k.cyl(5.06, 4.61, .81, '#382377', 0, -.85, 0, 72);
      k.cyl(4.89, 4.8, .13, '#ff3e95', 0, -.62, 0, 72);
      k.add(new T.TorusGeometry(5.014, .083, 8, 84), ouro, 0, -.036, 0, Math.PI / 2);
    }, 0);
    disco(g, st, 5.03, c => {
      const fundo = c.createRadialGradient(0, 0, 35, 0, 0, 500);
      fundo.addColorStop(0, '#a155ac'); fundo.addColorStop(1, '#39246e');
      c.fillStyle = fundo; c.fillRect(-503, -503, 1006, 1006);
      for (let i = 0; i < 16; i++) {
        c.rotate(tau / 16);
        c.fillStyle = '#ffffff13';
        c.beginPath(); c.moveTo(0, 0); c.lineTo(42, 450); c.lineTo(-42, 450); c.fill();
      }
      estrela(c, 0, 0, 177, '#4e2782');
      estrela(c, 0, 0, 158, '#ff6d8d');
      estrela(c, 0, 0, 127, ouro);
      arco(c, 451, '#fa77bd', 6); arco(c, 462, tinta, 9);
      arco(c, 479, '#242349', 26);
    });
    const lampadas = inst(g, new T.SphereGeometry(.105, 7, 5), 60, glow(branco));
    for (let j = 0; j < 60; j++) {
      const a = j * tau / 60;
      lampadas.at(j, 4.79 * Math.sin(a), .029, 4.79 * Math.cos(a), 1, 0, 0, 0, .56, 1);
    }
    const alvos = cores.map(cor => {
      const m = grupo(g);
      kit(m, k => {
        k.cyl(.67, .72, .12, tinta, 0, .015, 0, 24);
        k.cyl(.56, .65, .08, cor, 0, .135, 0, 24);
      }, 0);
      const pontos = [];
      for (let j = 0; j <= 48; j++) pontos.push(new T.Vector3(.43 * Math.sin(j * tau / 16), j / 48, .43 * Math.cos(j * tau / 16)));
      const espiral = kit(m, k => k.add(new T.TubeGeometry(new T.CatmullRomCurve3(pontos), 48, .058, 6), '#fff9e2'));
      espiral.position.y = .2;
      const topo = grupo(m);
      kit(topo, k => {
        k.cyl(.63, .59, .16, tinta, 0, 0, 0, 24);
        k.cyl(.61, .68, .17, cor, 0, .14, 0, 24);
        k.add(new T.TorusGeometry(.6, .062, 7, 28), branco, 0, .298, 0, Math.PI / 2);
      });
      disco(topo, st, .54, c => {
        c.fillStyle = cor; c.fillRect(-54, -54, 108, 108);
        estrela(c, 0, 0, 46, tinta); estrela(c, 0, 0, 37, branco);
      }, .318);
      const eco = add(m, new T.RingGeometry(.85, .94, 28).rotateX(-Math.PI / 2), glow(cor, .75), 0, .035, 0);
      return { m, topo, espiral, eco, inicio: -10 };
    });
    let fase;
    return t => {
      if (fase !== Math.floor(t * 6)) {
        fase = Math.floor(t * 6);
        for (let j = 0; j < 60; j++) lampadas.col(j, (j + fase) % 3 ? ouro : branco);
      }
      w.def.molas(t).forEach(([x, z], j) => {
        const alvo = alvos[j];
        alvo.m.position.set(x, 0, z);
        if (t - alvo.inicio > .54 && w.L.some(i => {
          const p = w.P[i];
          return p.al && p.y >= 0 && p.y < .55 && Math.hypot(p.x - x, p.z - z) < 1.1;
        })) alvo.inicio = t;
        const u = Math.max(0, t - alvo.inicio);
        const h = .49 + .032 * Math.sin(t * 5 + j) - .36 * Math.cos(24 * u) * Math.exp(-6 * u);
        alvo.topo.position.y = .2 + h;
        alvo.espiral.scale.y = h;
        alvo.eco.visible = u < .4;
        alvo.eco.scale.setScalar(1 + 1.9 * u);
        alvo.eco.material.opacity = Math.max(0, .8 - 2 * u);
      });
    };
  }

  function pista(a) {
    const campo = { boia, carga: esteira, molas }[a.w.id](a), luvas = boxe(a);
    return {
      cam: { w: 11.75, d: 11.6, h: 2.1, pit: .98 }, sc: 1.07,
      tick(t) { campo(t); luvas(t); },
    };
  }
  AR.VIS.boia = AR.VIS.carga = AR.VIS.molas = pista;
  root.RMBriga = { pista };
})(self);
