/* ============================================
   PROJECTS — Card interactions & modal
   ============================================ */

const Projects = (() => {
  let data = null;

  function init(portfolioData) {
    data = portfolioData;
    if (!data?.projects) return;

    // Bind click events to project cards
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-project-id');
        openProjectModal(id);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const id = card.getAttribute('data-project-id');
          openProjectModal(id);
        }
      });
      card.addEventListener('mouseenter', () => AudioManager.hover());
    });

    // Animate cards in
    gsap.from('.project-card', {
      y: 30, opacity: 0, duration: 0.5,
      stagger: 0.08, ease: 'power3.out', delay: 0.2
    });

    // Close modal
    document.getElementById('modal-close-project')?.addEventListener('click', closeModal);
    document.getElementById('project-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'project-modal') closeModal();
    });
  }

  function openProjectModal(id) {
    const project = data.projects.find(p => p.id === id);
    if (!project) return;

    AudioManager.click();

    const modal = document.getElementById('project-modal');
    const inner = document.getElementById('project-modal-inner');
    if (!modal || !inner) return;

    inner.innerHTML = `
      <div class="project-modal-header">
        <div class="project-modal-preview" 
             style="background:linear-gradient(135deg, ${project.color}33, ${project.color}11);
                    display:flex;align-items:center;justify-content:center;">
          <span style="font-size:5rem;opacity:0.2;color:${project.color};">◈</span>
        </div>
        <h2 style="font-size:var(--fs-h1); color:var(--text-primary);">${project.title}</h2>
        <div class="tech-badges">
          ${project.techStack.map(t => `<span class="tech-badge">${t}</span>`).join('')}
        </div>
      </div>
      <div class="project-modal-body">
        <p style="color:var(--text-secondary);line-height:1.8;font-size:var(--fs-body);">
          ${project.longDescription}
        </p>
        <div class="project-links">
          <a href="${project.liveUrl}" class="btn-neon btn-neon--filled btn-neon--small" target="_blank">
            <span>◈</span> Live Demo
          </a>
          <a href="${project.githubUrl}" class="btn-neon btn-neon--small" target="_blank">
            <span>⟨/⟩</span> Source Code
          </a>
        </div>
      </div>`;

    modal.classList.add('active');
    gsap.fromTo('.modal-content',
      { scale: 0.9, opacity: 0, y: 30 },
      { scale: 1, opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }
    );
  }

  function closeModal() {
    AudioManager.click();
    gsap.to('.modal-content', {
      scale: 0.95, opacity: 0, duration: 0.25, ease: 'power2.in',
      onComplete: () => {
        document.getElementById('project-modal')?.classList.remove('active');
      }
    });
  }

  return { init };
})();
