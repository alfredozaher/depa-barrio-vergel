{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  // Botones de WhatsApp: la liga se arma aquí para no dejar el teléfono escrito en la página
  const wa = `https://wa.me/${atob('NTI4MTE3MDIxODk3')}?text=${encodeURIComponent('Hola, me interesa el depa de Barrio Vergel')}`;
  $$('[data-wa]').forEach((a) => { a.href = wa; });

  // En celular, el recorrido con fotos usa la versión vertical
  if (matchMedia('(max-width:640px)').matches) {
    const v = $('.tour video');
    v.poster = 'img/poster-vertical.jpg';
    v.querySelector('source').src = 'video/recorrido-vertical.mp4';
    v.load();
  }

  // Pop-up de fotos: se abre desde el plano, los álbumes o cualquier foto de la página
  const ruta = (archivo, chica) => `img/${archivo}${chica ? '-720' : ''}.webp`;
  const visor = $('#visor');
  const tira = $('.tira');
  let grupo = [];
  let actual = 0;
  const mostrar = (n) => {
    actual = (n + grupo.length) % grupo.length;
    const { archivo, pie } = grupo[actual];
    const img = $('.foto img');
    img.src = ruta(archivo);
    img.alt = pie;
    $('#pie').textContent = pie;
    $('#cuenta').textContent = `${actual + 1} de ${grupo.length}`;
    [...tira.children].forEach((b, i) => b.toggleAttribute('aria-current', i === actual));
    const mini = tira.children[actual];
    tira.scrollLeft = mini.offsetLeft - tira.offsetLeft - (tira.clientWidth - mini.clientWidth) / 2;
  };
  const abrir = (titulo, fotos, inicio = 0) => {
    grupo = fotos;
    $('#album').textContent = titulo;
    visor.classList.toggle('una', fotos.length === 1);
    tira.replaceChildren(...fotos.map((f, i) => {
      const b = document.createElement('button');
      const img = new Image();
      b.type = 'button';
      b.setAttribute('aria-label', f.pie);
      b.style.aspectRatio = f.proporcion || '4/3';
      img.loading = 'lazy';
      img.alt = '';
      img.src = ruta(f.archivo, true);
      b.append(img);
      b.addEventListener('click', () => mostrar(i));
      return b;
    }));
    visor.showModal();
    mostrar(inicio);
  };

  for (const cuarto of $$('.room')) {
    cuarto.addEventListener('click', (e) => {
      e.preventDefault();
      abrir(cuarto.dataset.n, FOTOS.filter((f) => f.cuartos.includes(cuarto.dataset.z)));
    });
  }
  for (const album of $$('.albumes button')) {
    album.addEventListener('click', () => {
      abrir(album.dataset.n, FOTOS.filter((f) => !album.dataset.f || f.grupo === album.dataset.f));
    });
  }
  for (const foto of $$('.ph')) {
    foto.addEventListener('click', () => {
      const seccion = foto.closest('section');
      const fotos = [...seccion.querySelectorAll('.ph')];
      const datos = fotos.map((f) => {
        const img = f.querySelector('img');
        return { archivo: f.dataset.n, pie: img.alt, proporcion: `${img.width}/${img.height}` };
      });
      abrir(seccion.querySelector('h2').textContent, datos, fotos.indexOf(foto));
    });
  }

  $('#ant').addEventListener('click', () => mostrar(actual - 1));
  $('#sig').addEventListener('click', () => mostrar(actual + 1));
  $('#cerrar').addEventListener('click', () => visor.close());
  visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
    if (e.key === 'ArrowRight') mostrar(actual + 1);
  });
  // Deslizar con el dedo en celular
  let x0 = 0;
  $('.foto').addEventListener('touchstart', (e) => { x0 = e.changedTouches[0].clientX; }, { passive: true });
  $('.foto').addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40 && grupo.length > 1) mostrar(actual + (dx < 0 ? 1 : -1));
  });
}
