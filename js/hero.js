/* ============================================
   HERO — Hero section interactions
   
   - Generates a procedural "face" background
   - AI mask reveal effect using canvas compositing
   - Parallax movement on mouse
   ============================================ */

const Hero = (() => {
  let heroCanvas, heroCtx;
  let maskCanvas, maskCtx;
  let width, height;
  let mouseX = 0, mouseY = 0;
  let rafId = null;

  /**
   * Initialize the hero section
   * - Draw procedural background on hero-bg-canvas
   * - Setup mask reveal canvas
   */
  function init() {
    heroCanvas = document.getElementById('hero-bg-canvas');
    maskCanvas = document.getElementById('hero-mask-canvas');
    if (!heroCanvas || !maskCanvas) return;

    heroCtx = heroCanvas.getContext('2d');
    maskCtx = maskCanvas.getContext('2d');

    resize();
    drawBackground();
    drawMaskTexture();

    window.addEventListener('resize', () => {
      resize();
      drawBackground();
    });

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    animateMask();
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    heroCanvas.width = width;
    heroCanvas.height = height;
    maskCanvas.width = width;
    maskCanvas.height = height;
  }

  /**
   * Draw a procedural abstract background
   * (Gradient + grid pattern to simulate cinematic portrait lighting)
   */
  function drawBackground() {
    // Dark gradient base
    const grad = heroCtx.createRadialGradient(
      width * 0.5, height * 0.4, 0,
      width * 0.5, height * 0.4, width * 0.7
    );
    grad.addColorStop(0, '#1a1a3e');
    grad.addColorStop(0.3, '#0f0f2a');
    grad.addColorStop(0.7, '#0a0a1a');
    grad.addColorStop(1, '#050510');

    heroCtx.fillStyle = grad;
    heroCtx.fillRect(0, 0, width, height);

    // Subtle light rays from center
    heroCtx.save();
    heroCtx.globalAlpha = 0.08;
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const len = width * 0.6;
      heroCtx.beginPath();
      heroCtx.moveTo(width * 0.5, height * 0.4);
      heroCtx.lineTo(
        width * 0.5 + Math.cos(angle) * len,
        height * 0.4 + Math.sin(angle) * len
      );
      heroCtx.strokeStyle = '#00d4ff';
      heroCtx.lineWidth = 30;
      heroCtx.stroke();
    }
    heroCtx.restore();

    // Grid overlay for sci-fi feel
    heroCtx.save();
    heroCtx.globalAlpha = 0.03;
    heroCtx.strokeStyle = '#00d4ff';
    heroCtx.lineWidth = 0.5;
    const gridSize = 40;
    for (let x = 0; x < width; x += gridSize) {
      heroCtx.beginPath();
      heroCtx.moveTo(x, 0);
      heroCtx.lineTo(x, height);
      heroCtx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      heroCtx.beginPath();
      heroCtx.moveTo(0, y);
      heroCtx.lineTo(width, y);
      heroCtx.stroke();
    }
    heroCtx.restore();

    // Central silhouette glow
    heroCtx.save();
    const silGrad = heroCtx.createRadialGradient(
      width * 0.5, height * 0.35, 0,
      width * 0.5, height * 0.35, width * 0.25
    );
    silGrad.addColorStop(0, 'rgba(0, 212, 255, 0.06)');
    silGrad.addColorStop(0.5, 'rgba(123, 47, 255, 0.03)');
    silGrad.addColorStop(1, 'transparent');
    heroCtx.fillStyle = silGrad;
    heroCtx.fillRect(0, 0, width, height);
    heroCtx.restore();
  }

  /**
   * AI MASK REVEAL EFFECT
   * 
   * How it works:
   * 1. We draw a "mask texture" (circuit board / metallic pattern)
   *    onto the mask canvas
   * 2. Then we use globalCompositeOperation = 'destination-in'
   *    to only show the parts near the cursor
   * 3. A radial gradient at the cursor position acts as the 
   *    "reveal window" — only the gradient-filled area remains visible
   * 4. This creates the effect of revealing an AI face/mask 
   *    wherever the cursor moves
   */

  // Stored mask texture as an offscreen canvas
  let maskTexture = null;

  function drawMaskTexture() {
    // Create offscreen canvas for the AI mask texture
    maskTexture = document.createElement('canvas');
    maskTexture.width = width;
    maskTexture.height = height;
    const mCtx = maskTexture.getContext('2d');

    // Base metallic gradient
    const grad = mCtx.createRadialGradient(
      width * 0.5, height * 0.4, 0,
      width * 0.5, height * 0.4, width * 0.5
    );
    grad.addColorStop(0, 'rgba(0, 212, 255, 0.25)');
    grad.addColorStop(0.3, 'rgba(123, 47, 255, 0.15)');
    grad.addColorStop(0.7, 'rgba(0, 212, 255, 0.08)');
    grad.addColorStop(1, 'transparent');
    mCtx.fillStyle = grad;
    mCtx.fillRect(0, 0, width, height);

    // Circuit board traces
    mCtx.save();
    mCtx.strokeStyle = 'rgba(0, 212, 255, 0.4)';
    mCtx.lineWidth = 1;
    const cx = width * 0.5;
    const cy = height * 0.38;

    // Hexagonal pattern around center
    for (let ring = 1; ring <= 8; ring++) {
      const r = ring * 35;
      mCtx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) mCtx.moveTo(px, py);
        else mCtx.lineTo(px, py);
      }
      mCtx.globalAlpha = 0.3 / ring;
      mCtx.stroke();
    }
    mCtx.restore();

    // Circuit nodes
    mCtx.save();
    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 50 + Math.random() * 250;
      const nx = cx + Math.cos(angle) * dist;
      const ny = cy + Math.sin(angle) * dist;
      
      mCtx.beginPath();
      mCtx.arc(nx, ny, 2, 0, Math.PI * 2);
      mCtx.fillStyle = `rgba(0, 212, 255, ${0.3 + Math.random() * 0.4})`;
      mCtx.fill();

      // Connection lines from nodes
      if (Math.random() > 0.5) {
        const endAngle = angle + (Math.random() - 0.5) * 0.5;
        const endDist = dist + 20 + Math.random() * 40;
        mCtx.beginPath();
        mCtx.moveTo(nx, ny);
        mCtx.lineTo(
          cx + Math.cos(endAngle) * endDist,
          cy + Math.sin(endAngle) * endDist
        );
        mCtx.strokeStyle = `rgba(0, 212, 255, ${0.15 + Math.random() * 0.2})`;
        mCtx.lineWidth = 0.5;
        mCtx.stroke();
      }
    }
    mCtx.restore();

    // Glowing energy lines
    mCtx.save();
    mCtx.globalAlpha = 0.3;
    for (let i = 0; i < 5; i++) {
      const startAngle = (i / 5) * Math.PI * 2;
      const r1 = 60;
      const r2 = 200 + Math.random() * 100;
      mCtx.beginPath();
      mCtx.moveTo(
        cx + Math.cos(startAngle) * r1,
        cy + Math.sin(startAngle) * r1
      );
      // Curved path
      const cp1x = cx + Math.cos(startAngle + 0.3) * (r1 + r2) / 2;
      const cp1y = cy + Math.sin(startAngle + 0.3) * (r1 + r2) / 2;
      mCtx.quadraticCurveTo(cp1x, cp1y,
        cx + Math.cos(startAngle + 0.5) * r2,
        cy + Math.sin(startAngle + 0.5) * r2
      );
      mCtx.strokeStyle = 'rgba(0, 255, 245, 0.5)';
      mCtx.lineWidth = 1.5;
      mCtx.stroke();
    }
    mCtx.restore();
  }

  /**
   * Animate the mask reveal — runs every frame
   * Draws mask texture then clips it to cursor area
   */
  function animateMask() {
    if (!maskCtx || !maskTexture) {
      rafId = requestAnimationFrame(animateMask);
      return;
    }

    // Clear mask canvas
    maskCtx.clearRect(0, 0, width, height);

    // Draw the full mask texture
    maskCtx.drawImage(maskTexture, 0, 0);

    // Use destination-in compositing to only show area near cursor
    // This makes only the parts under the gradient visible
    maskCtx.globalCompositeOperation = 'destination-in';
    
    const revealRadius = 180;
    const gradient = maskCtx.createRadialGradient(
      mouseX, mouseY, 0,
      mouseX, mouseY, revealRadius
    );
    gradient.addColorStop(0, 'rgba(255,255,255, 0.9)');
    gradient.addColorStop(0.5, 'rgba(255,255,255, 0.4)');
    gradient.addColorStop(1, 'rgba(255,255,255, 0)');

    maskCtx.fillStyle = gradient;
    maskCtx.fillRect(0, 0, width, height);

    // Reset composite operation
    maskCtx.globalCompositeOperation = 'source-over';

    rafId = requestAnimationFrame(animateMask);
  }

  /**
   * Show the hero section with GSAP animation
   */
  function show() {
    const section = document.getElementById('hero-section');
    if (!section) return;

    section.classList.add('active');

    // Reset any stale inline styles
    gsap.set(['.ai-core', '.hero-content h1', '.hero-content p', '#btn-access-system'], { clearProps: 'all' });

    const tl = gsap.timeline();
    tl.fromTo('.ai-core',
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1, ease: 'back.out(1.7)', clearProps: 'transform' })
      .fromTo('.hero-content h1',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', clearProps: 'transform' }, '-=0.4')
      .fromTo('.hero-content p',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }, '-=0.4')
      .fromTo('#btn-access-system',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }, '-=0.3');

    return tl;
  }

  function hide() {
    return gsap.to('#hero-section', {
      opacity: 0,
      duration: 0.6,
      ease: 'power2.inOut',
      onComplete: () => {
        document.getElementById('hero-section')?.classList.remove('active');
      }
    });
  }

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId);
  }

  return { init, show, hide, destroy };
})();
