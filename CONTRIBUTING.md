# Contributing

Thanks for helping improve open audio tools. Start by checking existing issues; open a reproducible issue or discuss your idea before large changes.

1. Fork the repository and create a focused branch.
2. Run `npm run dev` and open localhost:8000. Use the silent test source first.
3. Add a unit test for measurement or CSV changes. Run `npm run check`.
4. Open a pull request with the problem, change and test results. Include browser/OS details for UI issues and avoid disclosing audio recordings, device IDs, credentials or personal data.

Keep the toolkit dependency-light, browser-local and independent of APE Professional. Do not introduce tracking, auto hardware control or network audio uploads. Document measurement assumptions and distinguish dBFS from calibrated SPL. Contributions are submitted under the repository's MIT license.

Good starting tasks: accessible spectrum summaries, cross-browser test reports, CSV interoperability, calibrated-reference documentation and performance profiling. Substantive, reviewed contributions are valued over activity counts.
