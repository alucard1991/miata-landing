// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Image sequence turntable
const frameCount = 60; // match your exported frames
const currentFrame = (i) => `assets/turntable/frame_${String(i).padStart(4,'0')}.jpg`;
const canvas = document.getElementById('miataCanvas');
const ctx = canvas.getContext('2d');
const images = [];
let loaded = 0, failed = 0, lastDrawn = -1;

function drawFrame(index){
  const clamped = Math.max(1, Math.min(frameCount, index));
  const img = images[clamped - 1];
  if (!img || !img.complete) return;
  const { width:w, height:h } = canvas;
  const scale = Math.max(w / img.width, h / img.height);
  const x = (w/2) - (img.width * scale / 2);
  const y = (h/2) - (img.height * scale / 2);
  ctx.clearRect(0,0,w,h);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
  lastDrawn = clamped;
}

function preload(){
  for (let i=1; i<=frameCount; i++){
    const img = new Image();
    img.onload  = () => { loaded++; if (i===1 && lastDrawn<0) drawFrame(1); };
    img.onerror = () => { failed++; console.error('Missing frame:', currentFrame(i)); };
    img.src = currentFrame(i);
    images.push(img);
  }
}
function onScroll(){
  const wrap = document.getElementById('turntable');
  const rect = wrap.getBoundingClientRect();
  const total = wrap.offsetHeight - window.innerHeight;
  const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
  const frameIndex = Math.floor(progress * (frameCount - 1)) + 1;
  drawFrame(frameIndex);
}
function fitCanvas(){
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  drawFrame(lastDrawn > 0 ? lastDrawn : 1);
}

preload();
fitCanvas();
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', fitCanvas);

// Pause hero video when offscreen
const heroVideo = document.getElementById('heroVideo');
const heroIO = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ heroVideo[e.isIntersecting ? 'play' : 'pause']?.(); });
}, { threshold: .05 });
heroIO.observe(document.querySelector('.hero'));

// ——— Parallax Scrolling Effect ———
const parallaxEls = document.querySelectorAll('[data-speed]');

function parallax() {
  const vh = window.innerHeight;
  parallaxEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    const rel = (rect.top - vh / 2) / vh; // -1..1 around center
    const dy = rel * (el.dataset.speed * 120); // px shift
    el.style.transform = `translateY(${dy}px)`;
  });
}

// if you already have this IntersectionObserver, keep yours and skip this block.
(() => {
  if (window.__miataIO) return;
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
  }, { threshold: 0.2 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  window.__miataIO = io;
})();


addEventListener('scroll', parallax, { passive: true });
addEventListener('resize', parallax);
parallax();

