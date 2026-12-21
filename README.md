# Katharift

A video studio inspired by cinematic camera-control workflows. The **instant** engine draws procedural scenes in the browser and records WebM; it is not a generative AI model and does not replicate Higgsfield's proprietary models. The optional **Colab** notebook runs an open-source text-to-video model, subject to Google Colab GPU availability, quotas, model licensing and hardware limits. Quality and settings are not equivalent to a commercial service.

## Incomplete preview — current limitations

- **Browser renderer: incomplete** as an AI video generator. It creates synthetic procedural WebM animations, not prompt-faithful generative AI video.
- **Colab GPU: incomplete and untested end to end.** Installation, GPU availability and inference are not verified.
- **MCP and agent queue: incomplete and disabled** until authentication and authorization are implemented and tested.
- **Automatic model fallback: not implemented.** The app does not switch models automatically when a model or GPU fails; users must choose another workflow manually.

## Run locally

```sh
npm install
npm run dev:fixture
```

Open http://localhost:8080. Fixture mode uses an ephemeral local database: queue data is lost on restart. Create a prompt in Studio, select camera and director settings, then Generate. Videos are saved in the browser's local gallery and can be downloaded. Browser MediaRecorder support and local storage capacity are required.

## Colab workflow

In Studio → GPU Cloud download the job JSON and notebook; upload the notebook to Google Colab, select a GPU and run its cells. Upload the job JSON when prompted, download the resulting MP4 and import it into Gallery. The notebook uses Wan 2.1 T2V 1.3B; generation defaults to approximately three seconds and does not honor every Studio setting. GPU access is not guaranteed, and this pipeline has not been tested on every Colab runtime.

## MCP and database

**MCP and the agent queue are disabled** until authentication and authorization are implemented and tested. `/api/mcp` and `/api/generations` return 503; no agent queue polling or rendering occurs. Do not treat these endpoints as usable or expose old unauthenticated versions publicly.

The Colab GPU path is **untested**, including model installation and inference. Google controls free GPU availability and quotas. The browser WebM renderer is synthetic procedural animation, not generative AI.

For future persistent installations configure `DATABASE_URL` with a PostgreSQL database and run `npm run db:migrate`. Fixture mode uses an ephemeral local database. `npm run build`, `npm test`, `npm run typecheck`, and `npm run lint` run the usual checks.

### Migration safety

`0002_katharift.sql` and its historical down migration remain unchanged. The generation table is introduced by `0003_katharift_generations.sql`; its down migration drops **only** `katharift_generations`. Do not roll back 0002 if you need to preserve legacy tables and data. Take a backup and review migration targets before running rollback commands.
