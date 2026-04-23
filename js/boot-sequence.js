/* ============================================
   BOOT SEQUENCE — Typing intro animation
   
   Displays initialization text line-by-line
   with a typewriter effect before transitioning
   to the hero section.
   ============================================ */

const BootSequence = (() => {
  let onComplete = null;

  function init(callback) {
    onComplete = callback;
  }

  /**
   * Play the full boot sequence using GSAP timeline
   */
  function play() {
    // Register GSAP TextPlugin
    if (gsap.registerPlugin) {
      gsap.registerPlugin(TextPlugin);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setTimeout(() => {
          if (onComplete) onComplete();
        }, 600);
      }
    });

    const lines = [
      { id: '#boot-line-1', delay: 0.3 },
      { id: '#boot-line-2', delay: 0.8 },
      { id: '#boot-line-3', delay: 0.8 },
      { id: '#boot-line-4', delay: 0.6 },
    ];

    // Animate loading bar
    tl.to('#boot-loading-bar', {
      width: '30%',
      duration: 0.5,
      delay: 0.2,
      ease: 'power2.out'
    });

    // Show each line with typing feel
    lines.forEach((line, i) => {
      tl.to(line.id, {
        opacity: 1,
        duration: 0.05,
        delay: line.delay,
        onStart: () => {
          AudioManager.type();
          // Add typing cursor to current line
          const el = document.querySelector(line.id);
          if (el && !el.querySelector('.typing-cursor')) {
            const cursorSpan = document.createElement('span');
            cursorSpan.className = 'typing-cursor';
            el.appendChild(cursorSpan);
          }
        },
        onComplete: () => {
          // Remove cursor from previous lines
          if (i < lines.length - 1) {
            const el = document.querySelector(line.id);
            const cursor = el?.querySelector('.typing-cursor');
            if (cursor) cursor.remove();
          }
        }
      });

      // Add character-by-character reveal via opacity of child span
      tl.fromTo(line.id, 
        { filter: 'blur(2px)' },
        { filter: 'blur(0px)', duration: 0.3, ease: 'power2.out' }
      );

      // Progress the loading bar
      const progress = ((i + 1) / lines.length) * 100;
      tl.to('#boot-loading-bar', {
        width: progress + '%',
        duration: 0.3,
        ease: 'power2.out'
      }, '<+=0.1');
    });

    // Play success sound on "Access Granted"
    tl.call(() => {
      AudioManager.success();
      // Remove last cursor
      document.querySelectorAll('.boot-text .typing-cursor').forEach(c => c.remove());
    }, null, '-=0.2');

    // Brief pause then fade out
    tl.to('#boot-screen', {
      opacity: 0,
      duration: 0.8,
      delay: 0.8,
      ease: 'power2.inOut'
    });

    return tl;
  }

  return { init, play };
})();
