const NOTE_FREQUENCIES = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
  G4: 392.00, A4: 440.00, B4: 493.88, C5: 523.25,
};

let audioCtx = null;
const activeOscillators = {};

function getAudioContext() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playNote(note) {
  if (activeOscillators[note]) return;
  const ctx = getAudioContext();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.value = NOTE_FREQUENCIES[note];
  gain.gain.setValueAtTime(0.25, ctx.currentTime);

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();

  activeOscillators[note] = { oscillator, gain };
}

function stopNote(note) {
  const active = activeOscillators[note];
  if (!active) return;
  const ctx = getAudioContext();
  active.gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
  active.oscillator.stop(ctx.currentTime + 0.2);
  delete activeOscillators[note];
}

const keys = document.querySelectorAll('.key');
const keyMap = {};
keys.forEach(key => {
  keyMap[key.dataset.key] = key;

  const press = () => {
    key.classList.add('active');
    playNote(key.dataset.note);
  };
  const release = () => {
    key.classList.remove('active');
    stopNote(key.dataset.note);
  };

  key.addEventListener('mousedown', press);
  key.addEventListener('mouseup', release);
  key.addEventListener('mouseleave', release);
  key.addEventListener('touchstart', (e) => { e.preventDefault(); press(); });
  key.addEventListener('touchend', (e) => { e.preventDefault(); release(); });
});

document.addEventListener('keydown', (e) => {
  const key = keyMap[e.key.toLowerCase()];
  if (key && !e.repeat) {
    key.classList.add('active');
    playNote(key.dataset.note);
  }
});

document.addEventListener('keyup', (e) => {
  const key = keyMap[e.key.toLowerCase()];
  if (key) {
    key.classList.remove('active');
    stopNote(key.dataset.note);
  }
});
