// Focus Timer: counts down 25 minutes and keeps today's count in this browser.
const LENGTH = 25 * 60;
let left = LENGTH;
let timer = null;

const timeEl = document.getElementById('time');
const doneEl = document.getElementById('done');

function show() {
  const m = String(Math.floor(left / 60)).padStart(2, '0');
  const s = String(left % 60).padStart(2, '0');
  timeEl.textContent = `${m}:${s}`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function countDone() {
  const key = `focus-${today()}`;
  const n = Number(localStorage.getItem(key) || 0) + 1;
  localStorage.setItem(key, String(n));
  doneEl.textContent = `${n} session${n === 1 ? '' : 's'} done today`;
}

document.getElementById('start').addEventListener('click', () => {
  if (timer) return;
  timer = setInterval(() => {
    left -= 1;
    show();
    if (left <= 0) {
      clearInterval(timer);
      timer = null;
      left = LENGTH;
      countDone();
      show();
    }
  }, 1000);
});

document.getElementById('reset').addEventListener('click', () => {
  clearInterval(timer);
  timer = null;
  left = LENGTH;
  show();
});

show();
