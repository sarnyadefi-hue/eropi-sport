const filterButtons = document.querySelectorAll('[data-filter]');
const galleryItems = document.querySelectorAll('.gallery-item');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    galleryItems.forEach((item) => {
      item.hidden = filter !== 'semua' && item.dataset.category !== filter;
    });
  });
});

filterButtons.forEach((button) => {
  button.setAttribute('aria-pressed', String(button.classList.contains('is-active')));
});

const floatingWhatsApp = document.querySelector('.floating-wa');
const updateFloatingWhatsApp = () => {
  floatingWhatsApp.classList.toggle('is-visible', window.scrollY > 520);
};

updateFloatingWhatsApp();
window.addEventListener('scroll', updateFloatingWhatsApp, { passive: true });
