/* ============================================
   THREE.JS BACKGROUND — Neural Network Particles
   
   Creates a floating particle system that looks
   like interconnected neural network nodes.
   Responds to mouse movement for interactivity.
   ============================================ */

const ThreeBg = (() => {
  let canvas, width, height, ctx;
  let particles = [];
  let mouseX = 0, mouseY = 0;
  let rafId = null;
  let isMobile = false;

  const CONFIG = {
    particleCount: 120,
    particleCountMobile: 40,
    maxDistance: 150,       // Max distance for connections
    mouseRadius: 200,      // Mouse influence radius
    speed: 0.3,
    particleSize: 2,
    lineWidth: 0.5,
    color: { r: 0, g: 212, b: 255 },       // neon-blue
    colorAlt: { r: 123, g: 47, b: 255 },   // neon-purple
  };

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * CONFIG.speed;
      this.vy = (Math.random() - 0.5) * CONFIG.speed;
      this.size = Math.random() * CONFIG.particleSize + 0.5;
      // Alternate between blue and purple
      this.isAlt = Math.random() > 0.7;
      this.alpha = Math.random() * 0.5 + 0.3;
      this.pulseOffset = Math.random() * Math.PI * 2;
    }

    update(time) {
      this.x += this.vx;
      this.y += this.vy;

      // Bounce off edges
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Keep in bounds
      this.x = Math.max(0, Math.min(width, this.x));
      this.y = Math.max(0, Math.min(height, this.y));

      // Mouse repulsion
      const dx = this.x - mouseX;
      const dy = this.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONFIG.mouseRadius && dist > 0) {
        const force = (CONFIG.mouseRadius - dist) / CONFIG.mouseRadius;
        this.vx += (dx / dist) * force * 0.05;
        this.vy += (dy / dist) * force * 0.05;
      }

      // Dampen velocity
      this.vx *= 0.999;
      this.vy *= 0.999;

      // Pulse alpha
      this.currentAlpha = this.alpha + Math.sin(time * 0.002 + this.pulseOffset) * 0.15;
    }

    draw() {
      const c = this.isAlt ? CONFIG.colorAlt : CONFIG.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${this.currentAlpha})`;
      ctx.fill();

      // Glow
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${this.currentAlpha * 0.1})`;
      ctx.fill();
    }
  }

  function init() {
    canvas = document.getElementById('three-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    isMobile = window.matchMedia('(max-width: 768px)').matches;
    resize();

    const count = isMobile ? CONFIG.particleCountMobile : CONFIG.particleCount;
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }

    window.addEventListener('resize', resize);
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    animate(0);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.maxDistance) {
          const alpha = (1 - dist / CONFIG.maxDistance) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${CONFIG.color.r}, ${CONFIG.color.g}, ${CONFIG.color.b}, ${alpha})`;
          ctx.lineWidth = CONFIG.lineWidth;
          ctx.stroke();
        }
      }
    }
  }

  function animate(time) {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {
      p.update(time);
      p.draw();
    });

    drawConnections();

    rafId = requestAnimationFrame(animate);
  }

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId);
  }

  return { init, destroy };
})();
