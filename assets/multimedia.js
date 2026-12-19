// Los espacios conservan su presentación hasta que se cargue cada archivo.
document.querySelectorAll('.game-card img').forEach((image) => {
  const update = () => image.closest('.game-card').classList.toggle('is-ready', image.naturalWidth > 0);
  image.addEventListener('load', update);
  image.addEventListener('error', update);
  if (image.complete) update();
});

const modal = document.querySelector('.video-modal');
const expandedVideo = modal.querySelector('.expanded-video');
let activeVideo = null;
let activeCard = null;

const playSilently = (video) => {
  video.muted = true;
  video.volume = 0;
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.play().catch(() => {});
  }
};

modal.querySelector('.video-minimize').addEventListener('click', () => modal.close());
modal.addEventListener('close', () => {
  if (!activeVideo) return;
  activeCard.prepend(activeVideo);
  playSilently(activeVideo);
  document.body.classList.remove('video-is-expanded');
  activeCard.querySelector('.video-expand').focus({ preventScroll: true });
  activeVideo = null;
  activeCard = null;
});

document.querySelectorAll('.video-card video').forEach((video) => {
  const card = video.closest('.video-card');
  const status = card.querySelector('.video-status');
  const expand = card.querySelector('.video-expand');
  video.muted = true;
  video.defaultMuted = true;
  video.volume = 0;
  video.controls = false;
  video.addEventListener('volumechange', () => {
    if (!video.muted) video.muted = true;
    if (video.volume !== 0) video.volume = 0;
  });
  video.addEventListener('contextmenu', (event) => event.preventDefault());
  expand.addEventListener('click', () => {
    activeVideo = video;
    activeCard = card;
    expandedVideo.append(video);
    modal.showModal();
    document.body.classList.add('video-is-expanded');
    playSilently(video);
  });
  const unavailable = () => {
    card.classList.remove('is-ready');
    expand.disabled = true;
    status.textContent = 'Video no disponible por el momento';
  };
  const ready = () => {
    card.classList.add('is-ready');
    expand.disabled = false;
  };
  video.addEventListener('loadeddata', ready);
  // Con caché, el primer fotograma puede estar listo antes del script diferido.
  if (video.readyState >= 2) ready();
  video.addEventListener('error', unavailable);
  video.querySelector('source').addEventListener('error', unavailable);
  // Respetá la preferencia de movimiento reducido del visitante.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.autoplay = false;
    video.pause();
  }
});
