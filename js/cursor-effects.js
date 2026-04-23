/* ============================================
   CURSOR EFFECTS — Custom cursor + glow trail
   Hidden on mobile / touch devices
   ============================================ */

const CursorEffects = (() => {
  const cursor = document.getElementById('custom-cursor');
  const dot = document.getElementById('cursor-dot');
  const trailCanvas = document.getElementById('cursor-trail-canvas');
  const ctx = trailCanvas ? trailCanvas.getContext('2d') : null;

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  let trail = [];
  const TRAIL_LENGTH = 20;
  let isMobile = false;
  let rafId = null;

  function resize() {
    if (!trailCanvas) return;
    trailCanvas.width = window.innerWidth;
    trailCanvas.height = window.innerHeight;
  }

  function init() {
    // Detect touch/mobile
    isMobile = window.matchMedia('(max-width: 768px)').matches ||
               'ontouchstart' in window;
    if (isMobile) {
      if (cursor) cursor.style.display = 'none';
      if (dot) dot.style.display = 'none';
      if (trailCanvas) trailCanvas.style.display = 'none';
      return;
    }

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseenter', () => {
      if (cursor) cursor.style.opacity = '1';
      if (dot) dot.style.opacity = '1';
    });
    document.addEventListener('mouseleave', () => {
      if (cursor) cursor.style.opacity = '0';
      if (dot) dot.style.opacity = '0';
    });

    // Add hover class on interactive elements
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('button, a, [role="button"], .hud-panel, .project-card, .btn-neon')) {
        cursor && cursor.classList.add('hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('button, a, [role="button"], .hud-panel, .project-card, .btn-neon')) {
        cursor && cursor.classList.remove('hover');
      }
    });

    animate();
  }

  function onMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }

  function animate() {
    // Smooth follow for cursor ring
    cursorX += (mouseX - cursorX) * 0.15;
    cursorY += (mouseY - cursorY) * 0.15;

    if (cursor) {
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
    }
    if (dot) {
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
    }

    // Trail particles
    trail.push({ x: mouseX, y: mouseY, alpha: 1 });
    if (trail.length > TRAIL_LENGTH) trail.shift();

    // Draw trail
    if (ctx) {
      ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      for (let i = 0; i < trail.length; i++) {
        const p = trail[i];
        const ratio = i / trail.length;
        p.alpha *= 0.92;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2 * ratio, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 212, 255, ${p.alpha * 0.5})`;
        ctx.fill();
      }
    }

    rafId = requestAnimationFrame(animate);
  }

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId);
    document.removeEventListener('mousemove', onMouseMove);
  }

  return { init, destroy, getPos: () => ({ x: mouseX, y: mouseY }) };
})();
