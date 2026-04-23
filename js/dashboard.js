/* ============================================
   DASHBOARD — HUD panel navigation
   
   Handles panel hover effects, click-to-expand,
   and back-to-grid transitions.
   ============================================ */

const Dashboard = (() => {
  let portfolioData = null;
  let activePanel = null;

  async function init() {
    // Load portfolio data
    try {
      const res = await fetch('assets/data/portfolio.json');
      portfolioData = await res.json();
    } catch (e) {
      console.warn('Could not load portfolio data:', e);
      portfolioData = {};
    }

    // Panel click handlers
    document.querySelectorAll('.hud-panel[data-panel]').forEach(panel => {
      const panelType = panel.getAttribute('data-panel');
      if (panelType === 'system') return; // Locked panel

      panel.addEventListener('click', () => openPanel(panelType));
      panel.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPanel(panelType);
        }
      });

      // Sound on hover
      panel.addEventListener('mouseenter', () => AudioManager.hover());
    });

    // Back button
    document.getElementById('btn-back-panel')?.addEventListener('click', closePanel);

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activePanel) closePanel();
    });

    // Update dashboard clock
    updateClock();
    setInterval(updateClock, 1000);

    // Update mouse coords in status bar
    document.addEventListener('mousemove', (e) => {
      const coords = document.getElementById('status-coords');
      if (coords) coords.textContent = `x:${e.clientX} y:${e.clientY}`;
    });
  }

  function updateClock() {
    const el = document.getElementById('dash-time');
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-US', {
      hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  }

  /** Show the dashboard with staggered panel entrance */
  function show() {
    const section = document.getElementById('dashboard-section');
    if (!section) return;
    section.classList.add('active');

    // Ensure all elements start visible, then animate from off-screen
    const panels = document.querySelectorAll('.hud-panel');
    const header = document.querySelector('.dashboard-header');
    const statusBar = document.querySelector('.status-bar');

    // Reset any leftover inline styles
    gsap.set([header, ...panels, statusBar], { clearProps: 'all' });

    const tl = gsap.timeline();
    tl.fromTo('.dashboard-header',
      { y: -30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform' }
    );
    tl.fromTo('.hud-panel',
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power3.out', clearProps: 'transform' },
      '-=0.2'
    );
    tl.fromTo('.status-bar',
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'transform' },
      '-=0.2'
    );

    AudioManager.transition();
    return tl;
  }

  function hide() {
    return gsap.to('#dashboard-section', {
      opacity: 0, duration: 0.5, ease: 'power2.inOut',
      onComplete: () => {
        document.getElementById('dashboard-section')?.classList.remove('active');
      }
    });
  }

  /** Expand a panel to fullscreen overlay */
  function openPanel(panelType) {
    if (activePanel) return;
    activePanel = panelType;

    AudioManager.click();
    AudioManager.transition();

    const expandedView = document.getElementById('panel-expanded-view');
    const inner = document.getElementById('expanded-inner');
    if (!expandedView || !inner) return;

    // Populate content based on panel type
    inner.innerHTML = getExpandedContent(panelType);

    // Initialize section-specific JS after content is in DOM
    if (panelType === 'projects') Projects.init(portfolioData);
    if (panelType === 'skills') Skills.init(portfolioData);
    if (panelType === 'contact') Contact.init(portfolioData);

    expandedView.classList.add('active');

    gsap.fromTo('.expanded-content', 
      { scale: 0.9, opacity: 0, y: 30 },
      { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
    );
  }

  /** Close expanded panel */
  function closePanel() {
    if (!activePanel) return;
    AudioManager.click();

    gsap.to('.expanded-content', {
      scale: 0.95, opacity: 0, y: 20, duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        const expandedView = document.getElementById('panel-expanded-view');
        if (expandedView) expandedView.classList.remove('active');
        activePanel = null;
      }
    });
  }

  /** Generate HTML content for each panel type */
  function getExpandedContent(type) {
    if (!portfolioData) return '<p>Loading...</p>';

    switch (type) {
      case 'about': return getAboutHTML();
      case 'projects': return getProjectsHTML();
      case 'skills': return getSkillsHTML();
      case 'achievements': return getAchievementsHTML();
      case 'contact': return getContactHTML();
      default: return '<p>Module not found.</p>';
    }
  }

  function getAboutHTML() {
    const d = portfolioData;
    return `
      <h2 class="section-title text-neon">About Me</h2>
      <div class="about-content">
        <div class="about-bio">
          <p>${d.about?.description || ''}</p>
          <p>${d.bio || ''}</p>
        </div>
        <div class="about-stats">
          <div class="stat-card">
            <span class="stat-number">${d.about?.stats?.projects || '10+'}</span>
            <span class="stat-label">Projects</span>
          </div>
          <div class="stat-card">
            <span class="stat-number">${d.about?.stats?.experience || '3+'}</span>
            <span class="stat-label">Years Exp.</span>
          </div>
          <div class="stat-card">
            <span class="stat-number">${d.about?.stats?.technologies || '20+'}</span>
            <span class="stat-label">Technologies</span>
          </div>
          <div class="stat-card">
            <span class="stat-number">${d.about?.stats?.contributions || '100+'}</span>
            <span class="stat-label">Contributions</span>
          </div>
        </div>
      </div>`;
  }

  function getProjectsHTML() {
    const projects = portfolioData.projects || [];
    const cards = projects.map(p => `
      <div class="project-card" data-project-id="${p.id}" role="button" tabindex="0">
        <div class="project-card-preview" style="background: linear-gradient(135deg, ${p.color}22, ${p.color}08);">
          <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
            <span style="font-size:3rem;opacity:0.3;color:${p.color};">◈</span>
          </div>
        </div>
        <div class="project-card-body">
          <h3 class="project-card-title">${p.title}</h3>
          <p class="project-card-desc">${p.description}</p>
          <div class="tech-badges">
            ${p.techStack.map(t => `<span class="tech-badge">${t}</span>`).join('')}
          </div>
        </div>
      </div>
    `).join('');

    return `
      <h2 class="section-title text-neon">Projects</h2>
      <div class="projects-grid">${cards}</div>`;
  }

  function getSkillsHTML() {
    return `
      <h2 class="section-title text-neon">Skills & Expertise</h2>
      <div class="skills-content">
        <div class="radar-container">
          <canvas id="radar-canvas" class="radar-canvas"></canvas>
        </div>
        <div class="skills-legend" id="skills-legend"></div>
      </div>`;
  }

  function getAchievementsHTML() {
    const achievements = portfolioData.achievements || [];
    const items = achievements.map(a => `
      <div class="achievement-item">
        <div class="achievement-icon">${a.icon}</div>
        <div class="achievement-details">
          <h4>${a.title}</h4>
          <p>${a.description}</p>
          <span class="achievement-year">${a.year}</span>
        </div>
      </div>
    `).join('');

    return `
      <h2 class="section-title text-neon">Achievements</h2>
      <div class="achievements-list">${items}</div>`;
  }

  function getContactHTML() {
    return `
      <h2 class="section-title text-neon">Contact</h2>
      <div class="contact-content">
        <div class="contact-terminal">
          <h3 style="font-size:var(--fs-h3); margin-bottom:var(--space-md);">Command Terminal</h3>
          <div class="terminal" id="contact-terminal">
            <div class="terminal-line">
              <span class="terminal-prompt">system@utkarsh:</span>
              <span class="terminal-output">Type 'help' for available commands</span>
            </div>
            <div class="terminal-line" id="terminal-input-line">
              <span class="terminal-prompt">&gt;</span>
              <input type="text" class="terminal-input" id="terminal-input" 
                     placeholder="enter command..." autocomplete="off" spellcheck="false">
            </div>
          </div>
        </div>
        <div class="contact-info">
          <h3 style="font-size:var(--fs-h3); margin-bottom:var(--space-md);">Send a Message</h3>
          <form class="contact-form" id="contact-form">
            <div class="form-group">
              <label for="contact-name">Name</label>
              <input type="text" class="form-input" id="contact-name" placeholder="Your name">
            </div>
            <div class="form-group">
              <label for="contact-email">Email</label>
              <input type="email" class="form-input" id="contact-email" placeholder="your@email.com">
            </div>
            <div class="form-group">
              <label for="contact-message">Message</label>
              <textarea class="form-input" id="contact-message" placeholder="Your message..."></textarea>
            </div>
            <div style="display:flex; gap:var(--space-md); flex-wrap:wrap;">
              <button type="submit" class="btn-neon btn-neon--filled">
                <span>◈</span> Send Message
              </button>
              <a href="#" class="btn-neon" id="btn-download-resume">
                <span>↓</span> Download Resume
              </a>
            </div>
          </form>
        </div>
      </div>`;
  }

  return { init, show, hide, getData: () => portfolioData };
})();
