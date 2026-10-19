// Animation de bulles flottantes sur le fond
const canvas = document.getElementById('bg-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let width = window.innerWidth;
  let height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }
  window.addEventListener('resize', resize);

  // Génère des bulles
  const bubbles = Array.from({length: 24}, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 16 + Math.random() * 24,
    speed: 0.3 + Math.random() * 0.7,
    alpha: 0.12 + Math.random() * 0.18,
    color: Math.random() > 0.5 ? '#6366f1' : '#fca5a5'
  }));

  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (const b of bubbles) {
      ctx.globalAlpha = b.alpha;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
      ctx.fillStyle = b.color;
      ctx.fill();
      b.y -= b.speed;
      if (b.y + b.r < 0) {
        b.x = Math.random() * width;
        b.y = height + b.r;
        b.r = 16 + Math.random() * 24;
        b.speed = 0.3 + Math.random() * 0.7;
        b.alpha = 0.12 + Math.random() * 0.18;
        b.color = Math.random() > 0.5 ? '#6366f1' : '#fca5a5';
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
  }
  animate();
}
