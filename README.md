# project_NodeJs_Dronne-Ruffle

A minimal HTTP server built with Node.js. Requires Node.js 20 or later.

## Run locally

```sh
npm ci
npm start
```

The server listens on port `3000` by default. Set the `PORT` environment
variable to use a different port.

- `GET /` returns a welcome message.
- `GET /health` returns `{"status":"ok"}`.

Run the test suite with `npm test`.

## GitHub Actions

The workflow runs the tests on every push and pull request, and supports manual
dispatches. Successful runs also upload the packaged application as a
downloadable artifact. No hosting provider is configured, so deployment must
be connected to the environment where this application will run.