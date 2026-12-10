// Lightweight script for the city landing pages (menu, lead popup, enquiry forms).
(() => {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('menuToggle');
  if (nav && toggle) {
    toggle.addEventListener('click', () => { nav.classList.toggle('open'); toggle.classList.toggle('open'); });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); toggle.classList.remove('open'); }));
  }
  const header = document.querySelector('.header');
  addEventListener('scroll', () => header && header.classList.toggle('scrolled', scrollY > 10), { passive: true });

  const modal = document.getElementById('leadModal');
  const openModal = () => { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); };
  const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };
  document.querySelectorAll('[data-open-modal]').forEach(b => b.addEventListener('click', openModal));
  modal.addEventListener('click', e => { if (e.target === modal || e.target.matches('[data-close-modal]')) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // Same Google Sheet as the home page (see script.js)
  const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzuYULJaMikA9veIdvParqpdqvSVlyRmIu7VLGnhQ_PGFwAfQAp55aYVOuVQllefCeS/exec';
  document.querySelectorAll('[data-form]').forEach(form => {
    const btn = form.querySelector('button[type="submit"]');
    const btnText = btn.textContent;
    const note = form.querySelector('.form-note');
    const inModal = !!form.closest('.modal');
    const showNote = (h, ok) => { note.innerHTML = h; note.classList.toggle('error', !ok); note.hidden = false; };
    const resetBtn = () => { btn.disabled = false; btn.classList.remove('loading'); btn.textContent = btnText; };
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (form.website && form.website.value) return; // honeypot
      note.hidden = true;
      const phone = (form.phone.value || '').replace(/\D/g, '');
      if (phone.length < 10) { showNote('Please enter a valid 10-digit mobile number.', false); form.phone.focus(); return; }
      const name = (form.name.value || '').trim().split(' ')[0];
      const data = new URLSearchParams(new FormData(form));
      data.delete('website');
      data.set('whatsapp', form.whatsapp && form.whatsapp.checked ? 'Yes' : 'No');
      data.set('form', inModal ? 'Book design session (city page popup)' : 'City page contact form');
      data.set('page', location.href);
      btn.disabled = true; btn.classList.add('loading');
      btn.innerHTML = '<span class="spin"></span> Submitting…';
      fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body: data }).then(() => {
        resetBtn(); form.reset();
        showNote('<span class="tick">✓</span><b>Thank you' + (name ? ', ' + name : '') + '!</b> Your request has been received. We will call you within 24 hours.', true);
        if (inModal) setTimeout(closeModal, 3000);
      }, () => {
        resetBtn();
        showNote('Sorry, that did not go through. Please call / WhatsApp us on <a href="tel:+919927502157">+91 99275 02157</a>.', false);
      });
    });
  });
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();
