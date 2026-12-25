/* Pueblo navideño: coordenadas en píxeles de cada ilustración [x, y, xMóvil, yMóvil] */
(function () {
  'use strict';

  const VENTANAS = [
    [187, 350, 149, 426], [525, 493, 389, 673], [804, 289, 657, 400], [859, 409, 665, 570],
    [1426, 473, 958, 613], [204, 760, 132, 1020], [1409, 783, 956, 1005]
  ];
  const FAROLES = [[397, 650, 288, 896], [912, 650, 640, 790], [952, 526, 747, 587]];
  const CHIMENEAS = [[196, 76, 152, 180], [428, 245, 495, 238], [757, 197, 975, 340]];
  // Guirnaldas: extremos y caída [x1, y1, x2, y2, caída], escritorio y móvil
  const GUIRNALDAS = [
    [[0, 215, 345, 235, 45], [0, 300, 270, 310, 40]],
    [[1250, 365, 1536, 335, 40], [800, 500, 1122, 480, 40]]
  ];
  const COLORES = ['#ffd36b', '#ff6b5e', '#8fe39a', '#fff3cf'];

  window.montarBarrio = function (caja, abrir, vistas) {
    // Azar con semilla: la composición es idéntica en cada carga
    let semilla = 2412;
    const azar = (a, b) => {
      semilla = (semilla * 16807) % 2147483647;
      return a + (semilla / 2147483647) * (b - a);
    };
    const pct = (v, total) => (v / total * 100).toFixed(3) + '%';
    const situar = (el, [x, y, mx, my], extra) => {
      el.style.cssText = `--x:${pct(x, 1536)};--y:${pct(y, 1024)};--mx:${pct(mx, 1122)};--my:${pct(my, 1402)};${extra || ''}`;
      return el;
    };
    const capa = (clase) => {
      const el = document.createElement('div');
      el.className = clase;
      el.setAttribute('aria-hidden', 'true');
      return el;
    };
    const efectos = capa('b-efectos');
    const punto = (clase, pos, dur, retraso, extra) => {
      const el = document.createElement('span');
      el.className = 'b-p ' + clase;
      efectos.append(situar(el, pos, `--t:${dur.toFixed(2)}s;--d:-${retraso.toFixed(2)}s;${extra || ''}`));
    };

    // Estrellas, a ambos lados del tejado central
    for (let n = 0; n < 20; n++) {
      const x = n % 2 ? azar(850, 1470) : azar(270, 700);
      punto(n % 5 ? 'b-astro' : 'b-astro b-cruz',
        [x, azar(25, n % 2 ? 210 : 145), azar(230, 1080), azar(30, 175)],
        azar(2.2, 4.8), azar(0, 5), `--s:${azar(.7, 1.3).toFixed(2)}`);
    }

    // Humo
    CHIMENEAS.forEach((c, k) => {
      for (let n = 0; n < 5; n++) {
        punto('b-humo', c, 9 + k, n * (9 + k) / 5 + k, `--s:${azar(.8, 1.2).toFixed(2)};--o:${n % 2 ? 1 : -1}`);
      }
    });

    // Guirnaldas: cable SVG y bombillas sobre la misma curva
    const curva = ([x1, y1, x2, y2, c], t) => [
      x1 + (x2 - x1) * t,
      y1 + (y2 - y1) * t + 4 * c * t * (1 - t)
    ];
    const cable = (v, ancho, alto, clase) =>
      `<svg class="${clase}" viewBox="0 0 ${ancho} ${alto}" preserveAspectRatio="none">` +
      GUIRNALDAS.map((g) => {
        const [x1, y1, x2, y2, c] = g[v];
        return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 2 * c} ${x2} ${y2}"/>`;
      }).join('') + '</svg>';
    efectos.insertAdjacentHTML('afterbegin', cable(0, 1536, 1024, 'b-cable b-ancho') + cable(1, 1122, 1402, 'b-cable b-movil'));
    GUIRNALDAS.forEach(([e, m]) => {
      for (let n = 0; n < 10; n++) {
        const t = (n + .5) / 10;
        punto('b-foco', [...curva(e, t), ...curva(m, t)], azar(1.6, 3), azar(0, 3), `--c:${COLORES[n % 4]}`);
      }
    });

    // Faroles
    FAROLES.forEach((f, k) => punto('b-farol', f, 4.2 + k * .9, k * 1.7));

    // Brillos del camino: se abren con la perspectiva
    for (let n = 0; n < 14; n++) {
      const t = (n + azar(0, 1)) / 14, r = azar(-.5, .5);
      punto('b-brillo', [760 + r * (160 + t * 480), 690 + t * 210, 570 + r * (140 + t * 380), 930 + t * 290],
        azar(2.4, 4.6), azar(0, 5), `--s:${(.6 + t * .8).toFixed(2)}`);
    }

    // Pétalos junto a los balcones
    for (let n = 0; n < 10; n++) {
      const [x, y, mx, my] = VENTANAS[[0, 1, 3, 4, 2][n % 5]], dx = azar(-75, 45);
      punto('b-petalo', [x + dx, y - azar(10, 50), mx + dx, my - azar(10, 50)],
        azar(8, 13), azar(0, 13), `--s:${azar(.75, 1.25).toFixed(2)}`);
    }

    // Luciérnagas
    for (let n = 0; n < 14; n++) {
      const u = (n + azar(0, 1)) / 14;
      punto('b-luz', [90 + u * 1350, azar(540, 880), 70 + u * 980, azar(720, 1230)],
        azar(7, 12), azar(0, 12), `--o:${n % 2 ? 1 : -1}`);
    }

    // Ventanas
    const botones = VENTANAS.map((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ventana ' + (i + 1));
      b.append(document.createElement('i'));
      situar(b, v, `--i:${i}`);
      if (vistas.has(i)) b.classList.add('si');
      b.onclick = () => abrir(i, b);
      return b;
    });

    // Si ya estaba completo al cargar, no se repite la ráfaga
    if (VENTANAS.every((_, i) => vistas.has(i))) caja.classList.add('b-previo');
    caja.replaceChildren(capa('b-fondo'), efectos, capa('b-rafaga'), ...botones);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entradas) => {
        caja.classList.toggle('b-pausa', !entradas[entradas.length - 1].isIntersecting);
      }, { rootMargin: '80px' }).observe(caja);
    }
  };
})();
