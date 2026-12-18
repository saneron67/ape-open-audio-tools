import { measureLevels, spectrumCsv, strongestBin } from './audio-utils.js';
const el = id => document.getElementById(id);
const canvas = el('plot');
const ctx = canvas.getContext('2d');
let session = null;
let generation = 0;
let snapshot = null;
let frame = 0;
let devicesRequest = 0;

function plot(values, rate, fftSize) {
  const w = canvas.clientWidth, h = canvas.clientHeight, scale = window.devicePixelRatio || 1;
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.font = '12px system-ui';
  const left = 36, right = w - 20, bottom = h - 30, top = 12;
  const maxHz = Math.min(20000, rate / 2);
  const x = hz => left + (right - left) * Math.log(hz / 20) / Math.log(maxHz / 20);
  const y = db => top + (bottom - top) * Math.min(100, Math.max(0, -db)) / 100;
  ctx.fillStyle = '#b6c5c1';
  ctx.strokeStyle = '#334446';
  ctx.textAlign = 'left';
  for (const db of [0,-20,-40,-60,-80,-100]) {
    ctx.fillText(String(db), 0, y(db) + 4);
    ctx.beginPath(); ctx.moveTo(left, y(db)); ctx.lineTo(right, y(db)); ctx.stroke();
  }
  ctx.textAlign = 'center';
  for (const hz of [20,100,1000,10000]) {
    if (hz <= maxHz) ctx.fillText(hz >= 1000 ? hz / 1000 + 'k Hz' : hz + ' Hz', x(hz), h - 9);
  }
  if (!values) return;
  ctx.beginPath();
  for (let i = Math.ceil(20 * fftSize / rate); i < values.length; i++) {
    const hz = i * rate / fftSize;
    if (hz > maxHz) break;
    ctx.lineTo(x(hz), y(values[i]));
  }
  ctx.strokeStyle = '#a5e8ca'; ctx.stroke();
}

async function refreshDevices() {
  const request = ++devicesRequest;
  const devices = await navigator.mediaDevices?.enumerateDevices();
  if (!devices || request !== devicesRequest) return;
  const select = el('device'), previous = select.value;
  const inputs = devices.filter(d => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default');
  select.replaceChildren(new Option('System default',''), ...inputs.map((d,i) => new Option(d.label || 'Microphone ' + (i+1),d.deviceId)));
  if (inputs.some(d => d.deviceId === previous)) select.value = previous;
}

function stop(message) {
  generation++;
  cancelAnimationFrame(frame);
  if (session) {
    try { session.oscillator?.stop(); } catch {}
    session.stream?.getTracks().forEach(track => track.stop());
    session.source?.disconnect();
    session.context?.close().catch(() => {});
    session = null;
  }
  el('tone').disabled = false; el('stop').disabled = true; el('start').disabled = false; el('device').disabled = false;
  el('notice').textContent = message;
  el('level').style.width = '0%';
}

function sample(time, last = -Infinity) {
  if (!session) return;
  if (time - last >= 75) {
    const {analyser, wave, bins, context, track} = session;
    analyser.getFloatTimeDomainData(wave); analyser.getFloatFrequencyData(bins);
    const { rmsDb, peakDb } = measureLevels(wave);
    el('rms').textContent = rmsDb.toFixed(1); el('peak').textContent = peakDb.toFixed(1);
    el('level').style.width = Math.min(100, Math.max(0, (rmsDb + 80) * 1.25)) + '%';
    snapshot = {bins, rate:context.sampleRate, fftSize:analyser.fftSize, rmsDb, peakDb, time:new Date().toISOString()};
    const dominant = strongestBin(bins,context.sampleRate,analyser.fftSize);
    el('strongest').textContent = dominant ? dominant.frequencyHz.toFixed(1) + ' Hz' : '—';
    el('rate').textContent = context.sampleRate / 1000 + ' kHz';
    el('notice').textContent = track?.muted || context.state !== 'running' ? 'Input interrupted. Check the microphone or restart.' : session.oscillator ? 'Internal test · 1 kHz sine · no speaker output' : 'Listening · ' + track.label;
    snapshot.input = session.oscillator ? 'test_tone' : 'microphone';
    el('save').disabled = false;
    plot(bins, context.sampleRate, analyser.fftSize);
    last = time;
  }
  frame = requestAnimationFrame(t => sample(t,last));
}

async function start(testTone) {
  const token = ++generation;
  el('tone').disabled = true; el('start').disabled = true; el('stop').disabled = false; el('device').disabled = true;
  el('notice').textContent = 'Starting audio input…';
  try {
    if (!testTone && !navigator.mediaDevices?.getUserMedia) throw new Error('Microphone access requires a supported browser and HTTPS.');
    const id = el('device').value;
    const stream = testTone ? null : await navigator.mediaDevices.getUserMedia({audio:{...(id ? {deviceId:{exact:id}} : {}),echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
    if (generation !== token) { stream?.getTracks().forEach(t => t.stop()); return; }
    session = {stream};
    const context = session.context = new AudioContext();
    let source;
    if (testTone) {
      session.oscillator = context.createOscillator();
      source = context.createGain();
      source.gain.value = 0.25;
      session.oscillator.frequency.value = 1000;
      session.oscillator.connect(source);
      session.oscillator.start();
    } else {
      source = context.createMediaStreamSource(stream);
    }
    session.source = source;
    const analyser = context.createAnalyser();
    analyser.fftSize = 8192; analyser.smoothingTimeConstant = 0.3;
    source.connect(analyser);
    const track = stream?.getAudioTracks()[0];
    if (track) track.onended = () => { if (generation === token) stop('Microphone disconnected. Last snapshot retained.'); };
    Object.assign(session,{track,analyser,wave:new Float32Array(analyser.fftSize),bins:new Float32Array(analyser.frequencyBinCount)});
    await context.resume();
    if (generation !== token) return;
    refreshDevices().catch(() => {});
    sample(performance.now());
  } catch (err) {
    if (generation !== token) return;
    const errors = {NotAllowedError:'Microphone permission denied. Allow microphone access in site settings and retry.',NotFoundError:'No microphone found. Connect an input and retry.', NotReadableError:'Microphone unavailable. Check the input and close other audio apps.',OverconstrainedError:'Selected input unavailable. Choose another device.'};
    stop(errors[err.name] || err.message);
  }
}
el('start').onclick = () => start(false);
el('tone').onclick = () => start(true);
el('stop').onclick = () => stop(snapshot ? 'Stopped. Last snapshot retained.' : 'Stopped.');
el('save').onclick = () => {
  if (!snapshot) return;
  const { time } = snapshot;
  const url = URL.createObjectURL(new Blob([spectrumCsv(snapshot)],{type:'text/csv'}));
  const a = document.createElement('a'); a.href = url; a.download = 'ape-spectrum-' + time.replaceAll(':','-') + '.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(url),3000);
};
window.addEventListener('pagehide', () => stop('Stopped.'));
window.addEventListener('resize', () => plot(snapshot?.bins,snapshot?.rate || 48000,snapshot?.fftSize || 8192));
navigator.mediaDevices?.addEventListener('devicechange', () => refreshDevices().catch(() => {}));
refreshDevices().catch(() => {});
plot(null,48000,8192);
