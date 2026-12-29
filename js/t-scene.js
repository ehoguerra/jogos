/* Gincana — maquetes das três provas. As peças repetidas e seus efeitos
   usam malhas instanciadas para não multiplicar o custo por participante. */
(function (root) {
  'use strict';
  const T = root.THREE, AR = root.RMArena, { kit, inst, glow } = AR.K;
  const { cl } = root.RMMini;
  const tau = Math.PI * 2, lados = [-1, 1], ouro = '#ffca30', marfim = '#fffbdf';
  const noite = '#242041', lima = '#69ff9e';
  const luz = () => glow('#ffffff');
  const aro = (g, n, raio, r) => inst(g, new T.RingGeometry(raio, r, 30).rotateX(-Math.PI / 2), n, luz());
  const cubos = (g, n) => inst(g, new T.BoxGeometry(1, 1, 1), n, luz());
  const falar = (a, som) => { if (a.on && !a.w.end) a.A.X?.play(som); };

  // Duas plataformas de observação com lâmpadas de encaixe. A estrela
  // flutua até alguém chegar. O anel em volta do jogador mostra a carga.
  function estrela() {
    const forma = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = tau * i / 10, r = i % 2 ? .29 : .64;
      if (i) forma.lineTo(Math.sin(a) * r, Math.cos(a) * r);
      else forma.moveTo(0, r);
    }
    forma.closePath();
    return new T.ExtrudeGeometry(forma, { depth: .06, bevelThickness: .04, bevelSize: .04, bevelSegments: 1 })
      .rotateX(-Math.PI / 2);
  }
  AR.VIS.constela = a => {
    const { g, w, tc } = a, { astros, alvos } = w.def;
    const N = astros[0].length, n = 2 * N;
    const brilho = inst(g, estrela(), n, luz()), anel = aro(g, n, .78, .91);
    const fios = cubos(g, 8), marcas = cubos(g, 2 * n);
    const passado = [0, 0], fase = [0, 0];
    kit(g, k => {
      lados.forEach((s, t) => {
        const x = s * 2.82;
        k.add(new T.RoundedBoxGeometry(5.56, .68, 10.68, 2, .23), tc[t], x, -.45, 0);
        k.add(new T.RoundedBoxGeometry(5.27, .22, 10.39, 2, .1), t ? '#1b3566' : '#572849', x, -.11, 0);
        k.box(.09, .16, 9.9, marfim, x + s * 2.66, -.15, 0);
        for (let j = 0; j < 5; j++) {
          k.box(.17, .04, .57, ouro, x, .01, 2.05 * (j - 2));
          for (const f of lados) k.box(.065, .034, .15, marfim, x + f * .18, .01, 2.05 * (j - 2));
        }
        for (const [u, v] of astros[t]) {
          k.cyl(.89, .89, .016, t ? '#5275b4' : '#975581', u, 0, v, 24);
          k.cyl(.81, .81, .012, noite, u, .016, v, 24);
          for (const f of lados) {
            k.box(.28, .016, .23, tc[t], u + f * .67, .029, v, Math.PI / 4);
          }
          k.box(.19, .01, .19, '#9189ca', u, .03, v, Math.PI / 4);
        }
        // Pequenos satélites na borda da plataforma.
        for (const f of lados) {
          const u = x + 2.82 * s, v = f * 4.91;
          k.sph(.52, '#313058', u, -.15, v);
          k.add(new T.TorusGeometry(.48, .076, 6, 14), ouro, u, 0, v, 1.28);
          k.cone(.1, .51, marfim, u, .22, v).sph(.13, tc[t], u, .7, v);
        }
      });
    });
    return {
      cam: { w: 12.42, d: 11.8, h: 1.95, pit: 1.04 }, sc: 1.03,
      tick(t) {
        const K = w.K;
        for (let time = 0; time < 2; time++) {
          const fim = K.pausa[time] > t && K.rodada[time] > 0;
          const alvo = fim ? w.D.desenhos[time][(K.rodada[time] - 1) % 64] : alvos(w, time);
          const acesas = fim ? alvo : K.acesas[time];
          if (fase[time] !== K.rodada[time]) {
            fase[time] = K.rodada[time];
            falar(a, 'coin');
          } else if ((acesas & ~passado[time]) !== 0) falar(a, 'tap');
          passado[time] = acesas;
          let de, link = time * 4;
          for (let j = 0; j < N; j++) {
            const i = time * N + j;
            if (!(alvo & (1 << j))) {
              brilho.off(i); anel.off(i);
              marcas.off(2 * i); marcas.off(2 * i + 1);
              continue;
            }
            const [x, z] = astros[time][j];
            if (de) {
              const dx = x - de[0], dz = z - de[1];
              fios.at(link, x - dx / 2, .045, z - dz / 2, .074, Math.atan2(dx, dz), 0, 0, .018, Math.hypot(dx, dz));
              fios.col(link++, fim ? lima : ouro);
            }
            de = [x, z];
            const acesa = (acesas & (1 << j)) !== 0;
            const f = acesa ? 1 : cl(K.tempo[i] / w.D.carga[time], 0, 1);
            const pulso = .96 + .045 * Math.cos(t * 5);
            anel.at(i, x, .07, z, pulso + f * .068);
            anel.col(i, acesa ? lima : f > 0 ? marfim : ouro);
            if (acesa) {
              brilho.off(i);
              marcas.at(2 * i, x - .16, .077, z + .08, .42, -.8, 0, 0, .02, .14);
              marcas.at(2 * i + 1, x + .15, .077, z - .04, .78, .86, 0, 0, .02, .14);
              marcas.col(2 * i, lima); marcas.col(2 * i + 1, lima);
            } else {
              marcas.off(2 * i); marcas.off(2 * i + 1);
              brilho.at(i, x, .23 + .09 * Math.sin(t * 3), z, pulso * (1 - f), .17 * Math.sin(t * 3));
              brilho.col(i, '#fff16e');
            }
          }
          while (link < (time + 1) * 4) fios.off(link++);
        }
      }
    };
  };

  // O raio da corda permanece constante entre os pés dos jogadores e diminui
  // perto dos mancais. A cor e o aviso usam a mesma janela válida da regra.
  function corda(g, z) {
    const curva = new T.CatmullRomCurve3([
      [-4.65, 0], [-4.13, -1.08], [-3.33, -1.47], [-2.1, -1.49],
      [0, -1.49], [2.1, -1.49], [3.33, -1.47], [4.13, -1.08], [4.65, 0]
    ].map(([x, y]) => new T.Vector3(x, y, 0)));
    const m = new T.Mesh(new T.TubeGeometry(curva, 36, .108, 6), glow(ouro));
    m.position.set(0, 1.64, z);
    g.add(m);
    return m;
  }
  AR.VIS.cordao = a => {
    const { g, w, tc } = a;
    const cordas = lados.map(s => corda(g, s * 2));
    const feedback = aro(g, w.n, .48, .71);
    const voltas = w.D.passagens;
    let anterior = 0, aviso = false;
    kit(g, k => {
      k.add(new T.RoundedBoxGeometry(11.36, .66, 8.34, 2, .17), '#ac6739', 0, -.43, 0);
      for (let j = 0; j < 19; j++) {
        k.box(.57, .19, 8.09, ['#f5c591', '#f3b876', '#edaf72'][j % 3], .59 * (j - 9), -.24, 0);
      }
      lados.forEach((s, t) => {
        const z = s * 2;
        k.add(new T.RoundedBoxGeometry(10.95, .15, 3.69, 2, .07), tc[t], 0, -.082, z);
        for (const d of lados) k.box(8.65, .012, .077, marfim, 0, 0, z + d * 1.47);
        for (const i of w.D.grupo[t]) {
          const p = w.P[i];
          k.cyl(.74, .74, .02, marfim, p.x, -.008, z, 24);
          k.cyl(.64, .64, .01, t ? '#174785' : '#972f3a', p.x, .012, z, 24);
          for (const d of lados) {
            k.box(.32, .016, .087, marfim, p.x + d * .11, .004, z + 1.04, -d * .82);
          }
        }
        for (const d of lados) {
          const x = d * 4.88;
          k.cyl(.45, .55, .3, noite, x, 0, z, 10);
          for (let j = 0; j < 5; j++) k.cyl(.25, .25, .3, j % 2 ? marfim : ouro, x, .27 + j * .3, z, 12);
          k.sph(.35, noite, x, 1.64, z).sph(.23, ouro, x, 1.91, z);
          k.sph(.14, marfim, x, 1.64, z + .28);
        }
      });
    });
    return {
      cam: { w: 12, d: 8.97, h: 3.6, t: [0, .64, 0], pit: .88 }, sc: 1.15,
      tick(t) {
        const proxima = voltas.findIndex(v => v > t);
        const j = proxima < 0 ? voltas.length : proxima;
        const inicio = j ? voltas[j - 1] : 0;
        const fim = voltas[j] ?? inicio + 1.4;
        const f = cl((t - inicio) / (fim - inicio), 0, 1);
        const verde = proxima >= 0 && w.def.acerto(fim - t);
        if (verde && !aviso) falar(a, 'tick');
        if (a.on && !w.end && (verde !== aviso || t <= 0)) a.say(verde ? '<em>Pule!</em>' : '');
        aviso = verde;
        for (const m of cordas) {
          m.rotation.x = tau * (t < 0 ? .5 : f);
          m.material.color.set(verde ? lima : ouro);
        }
        if (anterior !== w.K.volta) {
          anterior = w.K.volta;
          if (a.on && (a.pl || []).some(i => w.K.acertos[i] === anterior)) falar(a, 'coin');
        }
        for (const i of w.L) {
          const p = w.P[i], k = w.K.volta;
          const age = k ? t - voltas[k - 1] : 2;
          if (age > .91 || age < .29) feedback.off(i);
          else {
            feedback.at(i, p.x, .039, p.z, 1 + .41 * (age - .3));
            feedback.col(i, w.K.acertos[i] >= k ? lima : '#ff6a8c');
          }
        }
      }
    };
  };

  // Três trilhos em uma fortaleza. Uma fila de setas indica o sentido da
  // pressão e as marcas no piso seguem cada mudança de faixa.
  AR.VIS.bastioes = a => {
    const { g, w, tc } = a, { limite, faixa } = w.def;
    const bolas = inst(g, new T.IcosahedronGeometry(.47, 1), 3, new T.MeshLambertMaterial());
    const elos = inst(g, new T.TorusGeometry(.565, .056, 6, 18), 3, luz());
    const setas = cubos(g, 18), bases = aro(g, w.n, .38, .48);
    const pausa = [0, 0, 0], centro = [0, 0, 0];
    kit(g, k => {
      k.add(new T.RoundedBoxGeometry(13.22, .69, 9.43, 2, .2), '#555773', 0, -.4, 0);
      for (let j = 0; j < 3; j++) {
        const z = (j - 1) * 3;
        k.box(12.95, .07, 2.88, '#7f819b', 0, -.115, z);
        k.box(5.98, .06, 1.61, noite, 0, -.08, z);
        for (const d of lados) {
          k.box(5.72, .09, .12, marfim, 0, -.045, z + d * .59);
          for (let i = -3; i <= 3; i++) k.box(.09, .032, .21, '#c0c3db', i * .69, -.02, z + d * .91);
        }
        lados.forEach((s, time) => {
          k.add(new T.RoundedBoxGeometry(3.33, .12, 2.79, 1, .06), tc[time], s * 4.72, -.063, z);
          k.box(.14, .06, 1.56, ouro, s * limite, -.02, z);
          for (const d of lados) {
            k.cyl(.19, .24, .42, noite, s * limite, -.01, z + d * .91, 8);
            k.sph(.19, ouro, s * limite, .41, z + d * .91);
            k.box(3.14, .02, .07, marfim, s * 4.72, -.012, z + d * 1.23);
          }
        });
      }
      lados.forEach((s, time) => {
        for (const d of lados) {
          const x = s * 6.26, z = d * 4.31;
          k.cyl(.55, .64, .94, '#b1b7d1', x, -.43, z, 8);
          k.cyl(.64, .56, .22, '#404264', x, .49, z, 8);
          for (let i = 0; i < 6; i++) {
            const r = tau * i / 6;
            k.box(.28, .28, .22, '#c7d0e0', x + .47 * Math.sin(r), .69, z + .47 * Math.cos(r), r);
          }
          k.cyl(.042, .055, 1.22, marfim, x, .72, z, 8);
          k.box(.69, .44, .08, tc[time], x - s * .33, 1.46, z);
          k.sph(.1, ouro, x, 1.98, z);
        }
      });
    });
    return {
      cam: { w: 14.78, d: 10.38, h: 2.4, pit: 1.04 }, sc: .96,
      tick(t, dt = .016) {
        const K = w.K;
        for (let j = 0; j < 3; j++) {
          const z = (j - 1) * 3, rara = j === K.ouro, v = K.vel[j];
          const pausaNova = K.pausa[j] > pausa[j];
          if (pausaNova) {
            pausa[j] = K.pausa[j];
            if (a.on) {
              a.burst(Math.sign(centro[j]) * limite, .5, z, ouro);
              falar(a, 'coin');
            }
            centro[j] = 0;
          }
          const f = K.pausa[j] > 0 ? cl(1 - (K.pausa[j] - t) / .81, 0, 1) : 1;
          const e = (rara ? 1.23 : .93) * f;
          centro[j] += (K.bola[j] - centro[j]) * Math.min(1, dt * 24);
          bolas.at(j, centro[j], .64, z, e, t * 1.42, .6, -centro[j] * 2);
          bolas.col(j, rara ? '#ffbf16' : '#9feaff');
          elos.at(j, centro[j], .64, z, e, -.43, .82 * Math.sin(t * 2));
          elos.col(j, rara ? '#fff49b' : '#eaf7ff');
          for (let l = 0; l < 3; l++) {
            const u = (l + (t * 2.1 % 1)) / 3;
            for (let d = 0; d < 2; d++) {
              const idx = j * 6 + 2 * l + d;
              if (Math.abs(v) < .09 || f < .9) { setas.off(idx); continue; }
              const dir = Math.sign(v);
              setas.at(idx, dir * ((-1 + 2 * u) * 2.6), .061, z + lados[d] * .12,
                .36, dir * lados[d] * .8, 0, 0, .015, .131);
              setas.col(idx, tc[v > 0 ? 0 : 1]);
            }
          }
        }
        for (const i of w.L) {
          const p = w.P[i];
          bases.at(i, p.x, .04, (faixa(p) - 1) * 3, 1);
          bases.col(i, marfim);
        }
      }
    };
  };
})(self);
