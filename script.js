// 1. Preloader 0 -> 100% Animation
let count = 0;
const counterEl = document.getElementById('loader-percent');
const barEl = document.getElementById('loader-bar');
const preloader = document.getElementById('preloader');

const loaderInterval = setInterval(() => {
  count += Math.floor(Math.random() * 8) + 3;
  if (count >= 100) {
    count = 100;
    counterEl.textContent = count;
    barEl.style.width = '100%';
    clearInterval(loaderInterval);
    setTimeout(() => {
      preloader.classList.add('hidden');
    }, 450);
  } else {
    counterEl.textContent = count;
    barEl.style.width = count + '%';
  }
}, 35);

// 2. Canvas Starfield & Glowing Red Nebula Orbs
const canvas = document.getElementById('space-canvas');
const ctx = canvas.getContext('2d');
let width, height, stars = [], orbs = [];

function initSpace() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;

  stars = Array.from({ length: 130 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.4,
    speed: Math.random() * 0.35 + 0.1
  }));

  orbs = Array.from({ length: 6 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 150 + 90,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45
  }));
}

function drawSpace() {
  ctx.clearRect(0, 0, width, height);

  // Glowing Red Orbs
  orbs.forEach(orb => {
    orb.x += orb.vx;
    orb.y += orb.vy;
    if (orb.x < 0 || orb.x > width) orb.vx *= -1;
    if (orb.y < 0 || orb.y > height) orb.vy *= -1;

    const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
    grad.addColorStop(0, 'rgba(255, 30, 60, 0.24)');
    grad.addColorStop(1, 'rgba(255, 30, 60, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // White Stars
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  stars.forEach(star => {
    star.y -= star.speed;
    if (star.y < 0) star.y = height;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  });

  requestAnimationFrame(drawSpace);
}

window.addEventListener('resize', initSpace);
initSpace();
drawSpace();

// 3. Scroll Reveal & Number Counters
const reveals = document.querySelectorAll('.reveal');
const counters = document.querySelectorAll('.counter');
let counted = false;

function handleScroll() {
  reveals.forEach(el => {
    const top = el.getBoundingClientRect().top;
    if (top < window.innerHeight - 80) {
      el.classList.add('active');
    }
  });

  if (!counted && counters.length > 0) {
    const statsTop = counters[0].getBoundingClientRect().top;
    if (statsTop < window.innerHeight - 50) {
      counted = true;
      counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        let current = 0;
        const step = Math.ceil(target / 40);
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            counter.textContent = target;
            clearInterval(timer);
          } else {
            counter.textContent = current;
          }
        }, 30);
      });
    }
  }
}

window.addEventListener('scroll', handleScroll);
handleScroll();

// 4. 3D Tilt Effect on About Me Profile Card
const tiltCard = document.getElementById('tilt-card');
if (tiltCard) {
  tiltCard.addEventListener('mousemove', (e) => {
    const rect = tiltCard.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    tiltCard.style.transform = `perspective(800px) rotateY(${x * 20}deg) rotateX(${-y * 20}deg)`;
  });

  tiltCard.addEventListener('mouseleave', () => {
    tiltCard.style.transform = `perspective(800px) rotateY(0deg) rotateX(0deg)`;
  });
}

// 5. Project Modal Popup
const projectCards = document.querySelectorAll('.project-card');
const modal = document.getElementById('project-modal');
const modalClose = document.getElementById('modal-close');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const modalStack = document.getElementById('modal-stack');
const modalInquire = document.getElementById('modal-inquire');
const messageField = document.getElementById('message');

projectCards.forEach(card => {
  card.addEventListener('click', () => {
    const title = card.getAttribute('data-title');
    modalTitle.textContent = title;
    modalDesc.textContent = card.getAttribute('data-desc');
    modalStack.textContent = card.getAttribute('data-stack');
    modalInquire.onclick = () => {
      modal.classList.remove('open');
      messageField.value = `Hi, I'm interested in building a project similar to "${title}".`;
    };
    modal.classList.add('open');
  });
});

modalClose.addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.remove('open');
});

// 6. Auto-fill Service Inquiry in Contact Form
document.querySelectorAll('.inquire-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const service = btn.getAttribute('data-service');
    messageField.value = `Hi, I would like to inquire about your "${service}" service.`;
  });
});

// 7. Save Contact Form Submission to message.txt
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button');
    btn.textContent = 'Saving...';

    const payload = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      message: document.getElementById('message').value
    };

    try {
      const response = await fetch('/save-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert('Message saved to message.txt!');
        contactForm.reset();
      } else {
        alert('Failed to save message.');
      }
    } catch (error) {
      alert('Server not running! Start server.py in VS Code terminal.');
    }

    btn.textContent = 'Send Message';
  });
}
