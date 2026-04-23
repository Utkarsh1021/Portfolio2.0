/* ============================================
   APP — Main Application Controller
   
   Manages the navigation state machine:
   boot → hero → dashboard → expanded panels
   
   Initializes all modules in correct order.
   ============================================ */

(function () {
  'use strict';

  // Wait for DOM + GSAP to be ready
  window.addEventListener('DOMContentLoaded', () => {
    // Short delay to ensure GSAP is loaded
    setTimeout(initApp, 100);
  });

  function initApp() {
    // Verify GSAP is available
    if (typeof gsap === 'undefined') {
      console.error('GSAP not loaded. Retrying in 500ms...');
      setTimeout(initApp, 500);
      return;
    }

    // Register GSAP plugins
    if (gsap.registerPlugin && typeof TextPlugin !== 'undefined') {
      gsap.registerPlugin(TextPlugin);
    }

    console.log('%c◈ AI Portfolio System Initializing...', 
      'color: #00d4ff; font-size: 14px; font-weight: bold;');

    // ---- Initialize Modules ----

    // 1. Cursor effects (desktop only)
    CursorEffects.init();

    // 2. Three.js background particles
    ThreeBg.init();

    // 3. Hero section (mask effect, background)
    Hero.init();

    // 4. Dashboard (loads portfolio data, binds panels)
    Dashboard.init();

    // 5. Sound toggle button
    document.getElementById('sound-toggle')?.addEventListener('click', () => {
      AudioManager.toggle();
    });

    // 6. Boot sequence → hero → dashboard flow
    BootSequence.init(() => {
      transitionToHero();
    });

    // Start the boot sequence
    BootSequence.play();

    console.log('%c◈ All modules loaded.', 
      'color: #00ff88; font-size: 12px;');
  }

  // ============================================
  // Navigation State Machine
  // ============================================

  function transitionToHero() {
    // Hide boot screen
    const bootScreen = document.getElementById('boot-screen');
    if (bootScreen) {
      bootScreen.classList.remove('active');
      bootScreen.style.display = 'none';
    }

    // Show hero
    Hero.show();

    // Bind "Access System" button
    document.getElementById('btn-access-system')?.addEventListener('click', () => {
      AudioManager.click();
      AudioManager.transition();
      transitionToDashboard();
    });
  }

  function transitionToDashboard() {
    // Animate hero out
    Hero.hide();

    // After hero fades, show dashboard
    setTimeout(() => {
      Dashboard.show();
    }, 700);
  }

})();
