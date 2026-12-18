// Pure, dependency-free digital audio measurement helpers.
export function measureLevels(samples) {
  if (!samples.length) throw new RangeError('At least one sample is required');
  let power = 0, peak = 0;
  for (const value of samples) {
    if (!Number.isFinite(value)) throw new TypeError('Samples must be finite');
    power += value * value;
    peak = Math.max(peak, Math.abs(value));
  }
  return { rmsDb: 10 * Math.log10(power / samples.length), peakDb: 20 * Math.log10(peak) };
}

export function spectrumCsv({ bins, rate, fftSize, rmsDb, peakDb, time, input }) {
  if (!['test_tone', 'microphone'].includes(input)) throw new TypeError('Unknown input');
  const timestamp = new Date(time).toISOString();
  if (!Number.isFinite(rate) || rate <= 0 || !Number.isInteger(fftSize) || fftSize <= 0 || bins.length !== fftSize / 2) throw new RangeError('Invalid FFT metadata');
  const rows = ['source,timestamp_utc,sample_rate_hz,fft_size,rms_dbfs,peak_dbfs,frequency_hz,magnitude_dbfs'];
  bins.forEach((db,i) => rows.push([input,timestamp,rate,fftSize,rmsDb.toFixed(2),peakDb.toFixed(2),(i*rate/fftSize).toFixed(3),db.toFixed(2)].join(',')));
  return rows.join('\r\n');
}

// Strongest finite FFT bin in the specified range; not a pitch detector.
export function strongestBin(bins, rate, fftSize, minHz = 20, maxHz = 20000) {
  if (!Number.isFinite(rate) || rate <= 0 || !Number.isInteger(fftSize) || fftSize <= 0 || bins.length !== fftSize / 2 || !Number.isFinite(minHz) || !Number.isFinite(maxHz) || minHz < 0 || minHz > maxHz) throw new RangeError('Invalid FFT metadata or range');
  let best = -Infinity, index = -1;
  for (let i = Math.max(1, Math.ceil(minHz * fftSize / rate)); i < bins.length && i * rate / fftSize <= maxHz; i++) {
    if (Number.isFinite(bins[i]) && bins[i] > best) { best = bins[i]; index = i; }
  }
  return index === -1 ? null : { frequencyHz: index * rate / fftSize, magnitudeDb: best };
}
