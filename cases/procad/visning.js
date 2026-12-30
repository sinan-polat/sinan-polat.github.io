// Lad det statiske beslag stå, indtil visningen er tæt på skærmen.
const model = document.querySelector('[data-m3d]');
if (model && !navigator.connection?.saveData) {
  const io = new IntersectionObserver(async entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    io.disconnect();
    try {
      if (!model.querySelector('canvas').getContext('webgl2', { alpha: true, antialias: true })) return;
      const { initBracket } = await import('./beslag.js');
      initBracket(model);
    } catch (error) {
      console.info('Viser det statiske beslag.', error.message);
    }
  }, { rootMargin: '320px' });
  io.observe(model);
}
