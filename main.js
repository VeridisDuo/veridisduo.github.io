document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

    // 2. AJAX Contact Form Submission (Web3Forms API)
    const contactForm = document.getElementById('contactForm');
    const formFeedback = document.getElementById('formFeedback');
    const submitBtn = document.getElementById('submitBtn');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Αποστολή...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
            formFeedback.textContent = '';

            const formData = new FormData(contactForm);

            try {
                const response = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    body: formData
                });

                const data = await response.json();

                if (data.success) {
                    formFeedback.style.color = '#00e599';
                    formFeedback.textContent = 'Ευχαριστούμε! Το μήνυμά σας στάλθηκε επιτυχώς.';
                    contactForm.reset();
                } else {
                    formFeedback.style.color = '#ff4d4d';
                    formFeedback.textContent = 'Υπήρξε σφάλμα. Παρακαλώ δοκιμάστε ξανά.';
                }
            } catch (error) {
                formFeedback.style.color = '#ff4d4d';
                formFeedback.textContent = 'Σφάλμα σύνδεσης με τον server.';
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Αποστολή Μηνύματος</span> <i class="fa-solid fa-paper-plane"></i>';
            }
        });
    }

    // 3. Interactive Cursor Spotlight Glow
    const glow = document.createElement('div');
    glow.classList.add('cursor-glow');
    document.body.appendChild(glow);

    window.addEventListener('mousemove', (e) => {
        glow.style.left = `${e.clientX}px`;
        glow.style.top = `${e.clientY}px`;

        document.querySelectorAll('.service-card, .about-box, .contact-form').forEach(card => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // 4. Scroll Reveal Observer
    const revealElements = document.querySelectorAll('.service-card, .section-header, .about-box, .nfc-grid, .contact-wrapper');
    revealElements.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach(el => revealObserver.observe(el));

    // 5. Interactive 3D Card Tilt on Hover
    const nfcCard = document.querySelector('.nfc-card-mockup');
    const nfcVisual = document.querySelector('.nfc-visual');

    if (nfcCard && nfcVisual) {
        nfcCard.classList.add('floating');

        nfcVisual.addEventListener('mousemove', (e) => {
            nfcCard.classList.remove('floating');
            const rect = nfcVisual.getBoundingClientRect();
            const x = e.clientX - rect.left - (rect.width / 2);
            const y = e.clientY - rect.top - (rect.height / 2);

            const rotateX = -(y / (rect.height / 2)) * 14;
            const rotateY = (x / (rect.width / 2)) * 14;

            nfcCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
        });

        nfcVisual.addEventListener('mouseleave', () => {
            nfcCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
            setTimeout(() => {
                nfcCard.classList.add('floating');
            }, 300);
        });
    }
});