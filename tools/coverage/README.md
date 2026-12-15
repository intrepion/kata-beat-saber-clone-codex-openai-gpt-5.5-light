# Neon Cursor authored coverage

Use Node.js 24.22.3. From the repository root:

```sh
npm ci --prefix tools/coverage --ignore-scripts --no-audit --no-fund
npm run --prefix tools/coverage coverage -- "$PWD/coverage.json"
```

This report-only command includes all eight authored TypeScript application
modules, counting any unloaded module at zero. Stylesheets and vendor code
are out of scope. The tests verify timing, scores, best-score persistence,
audio scheduling, and the real app entrypoint through a complete track.
They also exercise a missing app shell, input and teardown behavior, and the
visual clock fallback when generated audio cannot start.
The harness uses deterministic DOM, audio, and Three.js stand-ins, not a
real browser or GPU. It does not replace existing tests, builds, or deployment.
