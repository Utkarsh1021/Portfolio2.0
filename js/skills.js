/* ============================================
   SKILLS — Animated Radar Chart Visualization
   
   Draws a radar/spider chart on canvas with
   animated draw-in and glowing data points.
   ============================================ */

const Skills = (() => {
  let canvas, ctx;
  let data = null;
  let animationProgress = 0;
  let rafId = null;

  // Radar chart config
  const CONFIG = {
    rings: 5,
    padding: 40,
    lineColor: 'rgba(0, 212, 255, 0.15)',
    fillColor: 'rgba(0, 212, 255, 0.08)',
    dataColor: 'rgba(0, 212, 255, 0.6)',
    dataFill: 'rgba(0, 212, 255, 0.12)',
    pointColor: '#00d4ff',
    pointGlow: 'rgba(0, 212, 255, 0.5)',
    labelColor: '#8899bb',
    font: '11px "Share Tech Mono", monospace',
    animDuration: 1500, // ms
  };

  function init(portfolioData) {
    data = portfolioData;
    canvas = document.getElementById('radar-canvas');
    if (!canvas || !data?.skills) return;
    ctx = canvas.getContext('2d');

    // Set canvas size (retina)
    const container = canvas.parentElement;
    const size = Math.min(container.offsetWidth, container.offsetHeight);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.scale(dpr, dpr);

    // Build legend
    buildLegend();

    // Animate in
    animationProgress = 0;
    const startTime = performance.now();
    
    function animateIn(now) {
      const elapsed = now - startTime;
      animationProgress = Math.min(elapsed / CONFIG.animDuration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - animationProgress, 3);
      draw(eased, size);
      if (animationProgress < 1) {
        rafId = requestAnimationFrame(animateIn);
      } else {
        // Continue with subtle pulse
        pulseLoop(size);
      }
    }
    rafId = requestAnimationFrame(animateIn);
  }

  function pulseLoop(size) {
    let time = 0;
    function loop() {
      time += 0.02;
      const pulse = 1 + Math.sin(time) * 0.02;
      draw(pulse, size);
      rafId = requestAnimationFrame(loop);
    }
    loop();
  }

  function draw(progress, size) {
    if (!ctx || !data?.skills) return;
    const skills = data.skills;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = (size / 2) - CONFIG.padding;
    const count = skills.length;

    ctx.clearRect(0, 0, size, size);

    // Draw background rings
    for (let ring = 1; ring <= CONFIG.rings; ring++) {
      const r = (ring / CONFIG.rings) * maxR;
      ctx.beginPath();
      for (let i = 0; i <= count; i++) {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = CONFIG.lineColor;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // Draw axis lines
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
      ctx.strokeStyle = CONFIG.lineColor;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // Draw data polygon
    ctx.beginPath();
    const points = [];
    for (let i = 0; i <= count; i++) {
      const idx = i % count;
      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
      const val = (skills[idx].level / 100) * maxR * progress;
      const x = cx + Math.cos(angle) * val;
      const y = cy + Math.sin(angle) * val;
      points.push({ x, y });
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = CONFIG.dataFill;
    ctx.fill();
    ctx.strokeStyle = CONFIG.dataColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw data points with glow
    for (let i = 0; i < count; i++) {
      const p = points[i];
      // Glow
      ctx.beginPath();
      ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = CONFIG.pointGlow;
      ctx.fill();
      // Point
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = CONFIG.pointColor;
      ctx.fill();
    }

    // Draw labels
    ctx.font = CONFIG.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      const labelR = maxR + 25;
      const x = cx + Math.cos(angle) * labelR;
      const y = cy + Math.sin(angle) * labelR;

      // Adjust alignment based on position
      if (Math.cos(angle) > 0.3) ctx.textAlign = 'left';
      else if (Math.cos(angle) < -0.3) ctx.textAlign = 'right';
      else ctx.textAlign = 'center';

      ctx.fillStyle = CONFIG.labelColor;
      ctx.fillText(skills[i].name, x, y);
    }
    ctx.textAlign = 'center'; // reset
  }

  function buildLegend() {
    const legend = document.getElementById('skills-legend');
    if (!legend || !data?.skills) return;

    // Group by category
    const categories = {};
    data.skills.forEach(s => {
      if (!categories[s.category]) categories[s.category] = [];
      categories[s.category].push(s);
    });

    legend.innerHTML = Object.keys(categories).map(cat => `
      <div class="skill-legend-item">
        <span class="skill-dot"></span>
        ${cat} (${categories[cat].length})
      </div>
    `).join('');

    // Animate legend in
    gsap.from('.skill-legend-item', {
      y: 15, opacity: 0, duration: 0.4,
      stagger: 0.08, ease: 'power3.out', delay: 0.5
    });
  }

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId);
  }

  return { init, destroy };
})();
