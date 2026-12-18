import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measureLevels, spectrumCsv } from './audio-utils.js';
test('full scale', () => assert.deepEqual(measureLevels([1,-1]), {rmsDb:0,peakDb:0}));
test('silence', () => assert.deepEqual(measureLevels([0,0]), {rmsDb:-Infinity,peakDb:-Infinity}));
test('sine at 0.25 peak', () => { const wave = Array.from({length:4800},(_,i)=>0.25*Math.sin(2*Math.PI*1000*i/48000)); const r=measureLevels(wave); assert.ok(Math.abs(r.rmsDb+15.0515)<0.001); assert.ok(Math.abs(r.peakDb+12.0412)<0.001); });
test('reject invalid waveform', () => {assert.throws(()=>measureLevels([])); assert.throws(()=>measureLevels([NaN]));});
test('CSV metadata and frequency spacing', () => {const csv=spectrumCsv({bins:[-Infinity,-30],rate:48000,fftSize:4,rmsDb:-20,peakDb:-10,time:'2026-01-01T00:00:00Z',input:'test_tone'}); const rows=csv.split('\r\n'); assert.equal(rows.length,3); assert.match(rows[1],/0\.000,-Infinity$/); assert.match(rows[2],/12000\.000,-30\.00$/);});
test('CSV rejects untrusted input labels and malformed FFT data', () => {const base={bins:[0,0],rate:48000,fftSize:4,rmsDb:0,peakDb:0,time:'2026-01-01',input:'microphone'}; assert.throws(()=>spectrumCsv({...base,input:'=evil'})); assert.throws(()=>spectrumCsv({...base,fftSize:8}));});
