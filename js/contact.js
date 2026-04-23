/* ============================================
   CONTACT — Command terminal & form
   
   Interactive terminal with commands:
   - help: show available commands
   - about: show brief info
   - contact me: reveal contact details
   - download resume: trigger resume download
   - clear: clear terminal
   ============================================ */

const Contact = (() => {
  let data = null;
  let terminal = null;

  const COMMANDS = {
    help: () => `Available commands:
  help          — Show this help message
  about         — Brief introduction
  contact me    — Show contact information
  download resume — Download my resume
  skills        — List my skills
  clear         — Clear terminal`,

    about: () => `Hi! I'm ${data?.name || 'Utkarsh Raj'}, an ${data?.title || 'AI & Full Stack Developer'}.
${data?.tagline || ''}`,

    'contact me': () => {
      const c = data?.contact || {};
      return `📧 Email: ${c.email || 'N/A'}
🔗 GitHub: ${c.github || 'N/A'}
🔗 LinkedIn: ${c.linkedin || 'N/A'}
🐦 Twitter: ${c.twitter || 'N/A'}`;
    },

    'download resume': () => {
      // Trigger download (placeholder)
      return '⬇ Initiating resume download... [placeholder — link your PDF]';
    },

    skills: () => {
      if (!data?.skills) return 'No skills data loaded.';
      const grouped = {};
      data.skills.forEach(s => {
        if (!grouped[s.category]) grouped[s.category] = [];
        grouped[s.category].push(`${s.name} (${s.level}%)`);
      });
      return Object.entries(grouped)
        .map(([cat, items]) => `[${cat}]\n  ${items.join(', ')}`)
        .join('\n');
    },

    clear: () => '__CLEAR__',
  };

  function init(portfolioData) {
    data = portfolioData;
    terminal = document.getElementById('contact-terminal');
    const input = document.getElementById('terminal-input');
    if (!input) return;

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const cmd = input.value.trim().toLowerCase();
        if (cmd) processCommand(cmd);
        input.value = '';
      }
    });

    // Focus input when terminal is clicked
    terminal?.addEventListener('click', () => input.focus());

    // Form submission
    const form = document.getElementById('contact-form');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      AudioManager.success();
      
      // Show confirmation
      const btn = form.querySelector('button[type="submit"]');
      if (btn) {
        const orig = btn.innerHTML;
        btn.innerHTML = '<span>✓</span> Message Sent!';
        btn.style.borderColor = 'var(--neon-green)';
        btn.style.color = 'var(--neon-green)';
        setTimeout(() => {
          btn.innerHTML = orig;
          btn.style.borderColor = '';
          btn.style.color = '';
        }, 3000);
      }
      form.reset();
    });

    // Animate form fields in
    gsap.from('.form-group', {
      y: 20, opacity: 0, duration: 0.4,
      stagger: 0.1, ease: 'power3.out', delay: 0.3
    });
  }

  function processCommand(cmd) {
    AudioManager.click();

    // Find matching command
    let output = null;
    for (const [key, fn] of Object.entries(COMMANDS)) {
      if (cmd === key || cmd.startsWith(key)) {
        output = fn();
        break;
      }
    }

    if (!output) {
      output = `Command not recognized: "${cmd}". Type 'help' for available commands.`;
    }

    // Handle clear
    if (output === '__CLEAR__') {
      clearTerminal();
      return;
    }

    addTerminalLine(cmd, output);
  }

  function addTerminalLine(cmd, output) {
    if (!terminal) return;
    const inputLine = document.getElementById('terminal-input-line');

    // Add the command echo
    const cmdDiv = document.createElement('div');
    cmdDiv.className = 'terminal-line';
    cmdDiv.innerHTML = `<span class="terminal-prompt">&gt;</span> <span>${escapeHtml(cmd)}</span>`;
    terminal.insertBefore(cmdDiv, inputLine);

    // Add the output
    const outDiv = document.createElement('div');
    outDiv.className = 'terminal-output';
    outDiv.style.whiteSpace = 'pre-wrap';
    outDiv.textContent = output;
    terminal.insertBefore(outDiv, inputLine);

    // Scroll to bottom
    terminal.scrollTop = terminal.scrollHeight;

    // Animate new entries
    gsap.from([cmdDiv, outDiv], {
      opacity: 0, x: -10, duration: 0.3, stagger: 0.05, ease: 'power2.out'
    });
  }

  function clearTerminal() {
    if (!terminal) return;
    const inputLine = document.getElementById('terminal-input-line');
    // Remove all children except the initial help line and input line
    const children = Array.from(terminal.children);
    children.forEach(child => {
      if (child !== inputLine) child.remove();
    });
    // Re-add system message
    const sysLine = document.createElement('div');
    sysLine.className = 'terminal-line';
    sysLine.innerHTML = `<span class="terminal-prompt">system@utkarsh:</span>
      <span class="terminal-output">Terminal cleared. Type 'help' for commands.</span>`;
    terminal.insertBefore(sysLine, inputLine);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { init };
})();
