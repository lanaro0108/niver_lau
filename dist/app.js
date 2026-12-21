(() => {
  const screens = Array.from(document.querySelectorAll('.screen'));
  const names = new Set(screens.map(screen => screen.id));
  const birthdayTitle = document.title;
  const envelope = document.querySelector('.envelope');
  const viewer = document.querySelector('.viewer');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');

  function showScreen() {
    const requested = location.hash.slice(1);
    const target = names.has(requested) ? requested : 'abertura';
    if (viewer.open) viewer.close();
    envelope.classList.remove('is-opening');
    for (const screen of screens) screen.hidden = screen.id !== target;
    document.title = target === 'desejos' ? 'De Pedro para Laura · Nossas memórias' : birthdayTitle;
    window.scrollTo({top: 0, left: 0, behavior: 'instant'});
  }

  function regularClick(event) {
    return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  }

  function releaseHearts() {
    const art = envelope.querySelector('.envelope-art');
    const width = art.offsetWidth;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const heart = document.createElement('span');
        heart.className = 'flying-heart';
        heart.textContent = '♥';
        heart.style.color = ['#e44079', '#fa7d8d', '#ff95bd'][i % 3];
        art.append(heart);

        const x = side * (width * .45 + i * 11) - 10;
        const y = -256 + 44 * i + side * 12;
        const flight = heart.animate([
          { opacity: 0, transform: 'translate(-50%, 0) scale(.25)' },
          { opacity: 1, transform: `translate(${x * .8}px, ${y * .47}px) rotate(${side * 20}deg)`, offset: .4 },
          { opacity: .95, offset: .72 },
          { opacity: 0, transform: `translate(${x}px, ${y}px) rotate(${side * 42}deg) scale(.55)` }
        ], { duration: 1000, delay: 170 + i * 60, easing: 'ease-out' });
        flight.onfinish = () => heart.remove();
      }
    }
  }

  envelope.addEventListener('click', async event => {
    if (!regularClick(event) || !motion.matches || !envelope.getAnimations) return;
    event.preventDefault();
    if (envelope.classList.contains('is-opening')) return;
    envelope.classList.add('is-opening');
    releaseHearts();
    const img = envelope.querySelector('.envelope-image');
    const [animation] = img ? img.getAnimations() : [];
    if (animation) {
      await animation.finished.catch(() => {});
    } else {
      await new Promise(resolve => setTimeout(resolve, 900));
    }
    // A mudança de rota durante a animação cancela a abertura.
    if (envelope.classList.contains('is-opening')) location.hash = envelope.hash;
  });

  const link = document.querySelector('.memory-link');
  const stage = viewer.querySelector('.viewer-stage');
  const zoom = viewer.querySelector('.zoom');
  const thumbnail = link.querySelector('img');
  const photo = thumbnail.cloneNode();
  photo.removeAttribute('class');
  photo.removeAttribute('data-node-id');
  stage.append(photo);

  link.addEventListener('click', event => {
    if (!regularClick(event) || !viewer.showModal) return;
    event.preventDefault();
    stage.classList.remove('zoomed');
    zoom.textContent = 'Ampliar';
    viewer.showModal();
    // Em telas baixas, ajustar à altura pode deixar a foto menor que a miniatura.
    if (photo.clientWidth <= thumbnail.clientWidth) toggleZoom(event);
  });

  function toggleZoom(event) {
    const bounds = photo.getBoundingClientRect();
    const onImage = event.target === photo;
    const x = onImage ? (event.clientX - bounds.left) / bounds.width : .5;
    const y = onImage ? (event.clientY - bounds.top) / bounds.height : .5;
    const zoomed = stage.classList.toggle('zoomed');
    zoom.textContent = zoomed ? 'Ajustar' : 'Ampliar';
    if (zoomed) {
      stage.scrollLeft = x * photo.clientWidth - stage.clientWidth / 2;
      stage.scrollTop = y * photo.clientHeight - stage.clientHeight / 2;
      stage.focus({preventScroll: true});
    }
  }

  zoom.addEventListener('click', toggleZoom);
  photo.addEventListener('click', toggleZoom);
  stage.addEventListener('click', event => {
    if (event.target === stage) viewer.close();
  });
  window.addEventListener('hashchange', showScreen);
  showScreen();
})();
