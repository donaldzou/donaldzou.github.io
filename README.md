# donaldzou.github.io

Personal site, built with Vue 3 and Vite. A macOS-style desktop on large screens, a phone-style home screen on small ones.

```sh
npm install
npm run dev      # local development
npm run build    # output in dist/
```

The contribution heat map reads `public/contributions.json`, which the deploy workflow fetches on every run, including every 6 hours on a schedule. To see it locally:

```sh
GITHUB_TOKEN=$(gh auth token) npm run contributions
```

Text content (bio, education, jobs, links) lives in `src/data/profile.js`.

Pushing to `master` deploys through GitHub Actions. In the repository settings, **Pages → Source** must be set to **GitHub Actions**.

The previous site is kept at `/v1/` (`public/v1`).
