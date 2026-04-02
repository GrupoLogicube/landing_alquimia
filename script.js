 /* ─────────────────────────────────────────────
     Utilidades para generar paths de ola
  ───────────────────────────────────────────── */
  const SVG_H = 600;   // alto del viewBox
  const SVG_W = 1440;

  /**
   * Genera el atributo "d" de un path que simula una ola
   * @param {number} fillPct  - 0..1  cuánto del SVG está lleno desde abajo
   * @param {number} amp      - amplitud de la ola en píxeles del viewBox
   * @param {number} phase    - desplazamiento de fase (radians)
   */
  function wavePath(fillPct, amp, phase) {
    const base = SVG_H * (1 - fillPct); // y desde donde empieza la ola (0 = top)
    const steps = 8;
    let d = `M0,${SVG_H} L${SVG_W},${SVG_H} L${SVG_W},${base} `;

    // Construimos la cresta de derecha a izquierda (para cerrar bien)
    for (let i = steps; i >= 0; i--) {
      const x = (i / steps) * SVG_W;
      const sinVal = Math.sin((i / steps) * Math.PI * 2 + phase);
      const y = base + sinVal * amp;
      if (i === steps) {
        d += `L${x},${y} `;
      } else {
        const cpx = x + (SVG_W / steps) * 0.5;
        const cpy = y;
        d += `Q${cpx},${cpy} ${x},${y} `;
      }
    }
    d += `Z`;
    return d;
  }

  /* ─────────────────────────────────────────────
     Estado global de animación
  ───────────────────────────────────────────── */
  let fillLevel = 0;       // 0 → 1
  let wavePhase = 0;
  let wavePhase2 = Math.PI * 0.5;
  let wavePhase3 = Math.PI;
  let rafId = null;
  let isAnimatingWave = false;

  const pSolid = document.getElementById('p-solid');
  const pMid   = document.getElementById('p-mid');
  const pTop   = document.getElementById('p-top');
  const svgEl  = document.getElementById('wave-svg');

  /* Actualiza los paths y el alto del SVG */
  function renderWave() {
    // Primero sync alto del SVG con viewport
    const vh = window.innerHeight;
    svgEl.style.height = vh + 'px';

    const amp  = 28 * (1 - fillLevel * 0.6); // la ola se aplana al llenarse
    const amp2 = 22 * (1 - fillLevel * 0.5);
    const amp3 = 18 * (1 - fillLevel * 0.4);

    pSolid.setAttribute('d', wavePath(fillLevel, amp,  wavePhase));
    pMid  .setAttribute('d', wavePath(fillLevel, amp2, wavePhase2));
    pTop  .setAttribute('d', wavePath(fillLevel, amp3, wavePhase3));
  }

  /* Loop de oleaje continuo */
  function waveLoop() {
    wavePhase  += 0.018;
    wavePhase2 += 0.024;
    wavePhase3 += 0.031;
    renderWave();
    rafId = requestAnimationFrame(waveLoop);
  }

  /* ─────────────────────────────────────────────
     Mostrar UI base con fade-in
  ───────────────────────────────────────────── */
  // Hacer aparecer nav, centro, footer
  anime({
    targets: ['nav', '#center', 'footer'],
    opacity: [0, 1],
    translateY: [12, 0],
    duration: 700,
    delay: anime.stagger(120, { start: 200 }),
    easing: 'easeOutQuart',
  });

  /* ─────────────────────────────────────────────
     Animar contador de porcentaje + fill level
  ───────────────────────────────────────────── */
  const counter = { val: 0 };
  const liquidEl = document.getElementById('wine-liquid');

  // Coordenadas reales del SVG de la copa:
  // El bowl va desde y≈220 (tope interior) hasta y≈636 (base)
  const copaBottom = 636;
  const copaTop    = 220;
  const copaHeight = copaBottom - copaTop;

  // Arrancar loop de ola desde el principio
  waveLoop();

  anime({
    targets: counter,
    val: 100,
    duration: 3800,
    easing: 'easeInOutSine',
    delay: 400,
    update() {
      const pct = counter.val / 100;
      fillLevel = pct;
      // El líquido sube desde la base hacia arriba
      const liquidH = pct * copaHeight;
      const liquidY = copaBottom - liquidH;
      liquidEl.setAttribute('y', liquidY);
      liquidEl.setAttribute('height', liquidH);
    },
    complete() {
      startOutro();
    }
  });

  /* ─────────────────────────────────────────────
     OUTRO: llenado total → pantalla roja permanente
  ───────────────────────────────────────────── */
  function startOutro() {
    // 1. Llenar completamente (un poco más allá de 100 para cubrir todo)
    anime({
      targets: counter,
      val: [100, 110],
      duration: 700,
      easing: 'easeInCubic',
      update() {
        fillLevel = counter.val / 100;
      },
      complete() {
        cancelAnimationFrame(rafId); // detener loop de ola

        // 2. Fade in del overlay rojo y se queda fijo
        anime({
          targets: '#final-overlay',
          opacity: [0, 1],
          duration: 600,
          easing: 'easeInOutQuart',
          delay: 80,
          complete() {
            // Ocultar el loader debajo (limpieza)
            document.getElementById('loader').style.display = 'none';
            // Mostrar texto de bienvenida
            anime({
              targets: '#welcome-text',
              opacity: [0, 1],
              translateY: [30, 0],
              duration: 700,
              easing: 'easeOutQuart',
            });

                    anime({
            targets: '#contenedor_marca_btn',
            opacity: [0, 1],
            translateY: [30, 0],
            duration: 700,
            easing: 'easeOutQuart',
         });
          }
        });
      }
    });
  }

  window.addEventListener('resize', renderWave);