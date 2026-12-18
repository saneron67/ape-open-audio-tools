# APE Open Audio Tools

A lightweight, browser-based open-source audio analyser for live sound learners, technicians and developers. It provides a local microphone interface, real-time spectrum, digital input levels and CSV snapshots without sending audio to a server. It is independent of the private APE Professional project.

## Features
- Local microphone and audio interface inputs with explicit browser permission.
- 8192-point FFT display, RMS and sample peak (dBFS), and strongest frequency bin (20 Hz–20 kHz).
- Silent internal 1 kHz test source to exercise the analyser without a microphone or speaker output.
- CSV export of a single spectrum and measurement metadata. No audio recording or uploads.
- Dependency-free ES module helpers for reuse in other browser projects.

## Getting started
Use a recent browser with Web Audio support. For local development, install Node.js 22+ and Python 3.

```sh
npm run dev
```
Open http://localhost:8000. Click **Test 1 kHz tone** to try the analyser without microphone permission, or **Start microphone** to select an input. Click **Stop** to release the device.

```sh
npm run check
```
Runs the syntax check, unit tests and static build. Deploy the generated `dist/` directory on any static HTTPS host. No API keys or npm dependencies needed.

## Measurements and limits
RMS and peak measure digital full scale, not calibrated acoustic SPL. The strongest FFT bin is an estimate of the largest spectral component, not a pitch detector. Frequency resolution is sample rate divided by FFT size (approximately 5.86 Hz at 48 kHz). Input gain, sensor response and browser DSP affect results; silence can produce negative infinity. No mixer connection or DSP settings are changed.

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [ROADMAP.md](ROADMAP.md) and [CHANGELOG.md](CHANGELOG.md). Real measurements, reproducible bug reports, browser compatibility reports and thoughtful patches are welcome. Do not include personal audio or device identifiers in public reports.

Early-stage project: community adoption and third-party hardware validation have not yet been established.

## License
[MIT](LICENSE).
