const lightbox = document.querySelector('.lightbox');

if (typeof lightbox.showModal === 'function') {
  const preview = lightbox.querySelector('img');
  const caption = lightbox.querySelector('.lightbox-caption');
  const close = lightbox.querySelector('.close');
  const controls = lightbox.querySelector('.lightbox-controls');
  const previous = lightbox.querySelector('.previous');
  const next = lightbox.querySelector('.next');
  let links = [];
  let current = 0;
  let opener;

  function showImage() {
    const link = links[current];
    const description = link.querySelector('img').alt;
    preview.src = link.href;
    preview.alt = description;
    caption.textContent = description + (links.length > 1 ? '  ·  ' + (current + 1) + ' / ' + links.length : '');
    controls.hidden = links.length < 2;
    previous.disabled = current === 0;
    next.disabled = current === links.length - 1;
  }

  function step(direction) {
    const candidate = current + direction;
    if (candidate < 0 || candidate >= links.length) return;
    current = candidate;
    const active = document.activeElement;
    showImage();
    if (active.disabled) {
      (direction > 0 ? previous : next).focus();
    }
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('.art-link');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const group = link.closest('.work-group, .project-visual, .project-copy, .lingtea-grid');
    links = Array.from(group.querySelectorAll('.art-link'));
    current = links.indexOf(link);
    opener = link;
    showImage();
    lightbox.showModal();
    close.focus();
  });

  close.addEventListener('click', () => lightbox.close());
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  lightbox.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    preview.removeAttribute('src');
    opener?.focus({ preventScroll: true });
  });
}
