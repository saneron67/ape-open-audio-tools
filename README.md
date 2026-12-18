# APE Open Audio Tools

A standalone, open-source digital audio measurement toolkit extracted from APE Professional. It contains no PA/DSP control integration, proprietary tuning logic, API credentials, accounts, or server infrastructure.

## Features
- Local microphone or audio interface input (explicit browser permission).
- Live Web Audio spectrum (8192-point FFT) and RMS / sample peak in dBFS.
- Internal 1 kHz test tone with no speaker output.
- Single-spectrum CSV export; no audio recordings or uploads.
- Reusable, dependency-free measurement and CSV helpers.

## Run locally
Install Python 3 and Node.js (for tests). From this directory run:

```sh
npm run dev
````
Open http://localhost:8000. For microphone access use localhost or HTTPS. Start and stop input explicitly; stop releases the input device. No API keys or npm dependencies are required.

```sh
npm test
````

## Measurement limits
These are digital dBFS readings, not calibrated SPL (dB SPL). Analyser output depends on input gain, microphone sensitivity, browser implementation and FFT windowing. Silence may produce -Infinity. This tool does not control a mixer or change hardware DSP settings. Microphone audio is processed in the browser and never intentionally sent over the network.

## License
MIT. See LICENSE.
