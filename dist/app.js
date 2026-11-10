(() => {
  const screens = Array.from(document.querySelectorAll('.screen'));
  const names = new Set(screens.map(screen => screen.id));
  function showScreen() {
    const requested = location.hash.slice(1);
    const target = names.has(requested) ? requested : 'abertura';
    for (const screen of screens) screen.hidden = screen.id !== target;
    document.title = target === 'desejos' ? 'Desejo Pra Vocêêê · Aliyya' : 'Feliz Aniversário! · Aliyya';
    window.scrollTo({top: 0, left: 0, behavior: 'instant'});
  }
  window.addEventListener('hashchange', showScreen);
  showScreen();
})();
