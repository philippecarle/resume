# Philippe Carle’s résumé

Edit [src/resume.json](src/resume.json) to update the résumé. React renders the document to static HTML at build time. The only browser script controls the theme. Vite bundles the CSS and fonts. Playwright prints the application version in Chromium.

## Local setup

Use the Node version in `.nvmrc` and the pnpm version in `package.json`. The Makefile falls back to Corepack if pnpm is missing.

```sh
nvm use
make init
make run
```

Open [localhost:3000](http://127.0.0.1:3000). Stop the dev server with Ctrl+C. Use `make build` to generate both outputs.

| Command       | Purpose                                                   |
| ------------- | --------------------------------------------------------- |
| `make web`    | Build the public site in `build/` without a browser       |
| `make build`  | Build the site and print `artifacts/resume.pdf`           |
| `make test`   | Run Vitest unit tests                                     |
| `make check`  | Check formatting, types, tests, web layout and PDF output |
| `make links`  | Build the website and check its outbound links            |
| `make format` | Format source files and résumé data                       |
| `make docker` | Build both outputs in an optional Linux container         |

After installation, `pnpm validate` checks the source against the typed schema. The schema covers this project's JSON Resume fields, including the `websiteOnly` extension. Validation also runs when rendering either profile.

## Public and application profiles

Publish only `build/`. The website works without JavaScript. The website and link previews use the local [portrait](public/portrait.png). Replace this image to refresh it. The portrait and volunteer roles marked `websiteOnly` are hidden when printing from the site. The application build filters them out before rendering and keeps the intermediate HTML in memory.

The public data excludes the phone number, street address and postal code. To include a phone number in the application PDF, set `RESUME_PHONE` in the ignored `.env.local` file or your environment. For example, use `RESUME_PHONE="+1 403 555 0100"`. Leave it unset for a PDF without a phone number. Keep `artifacts/` private.

## Publishing

Push to `master` to publish [ca.rlephilip.pe](https://ca.rlephilip.pe). The [workflow](.github/workflows/resume.yml) checks the résumé and links before uploading only `build/` to GitHub Pages. Pull requests and other branches run checks without publishing. Keep the Pages source set to GitHub Actions and the custom domain set to `ca.rlephilip.pe` in this repository.

## Verification

GitHub Actions runs checks for pushes and pull requests with a fictional phone number. The PDF tests verify two searchable A4 pages, work history, skills and contact visibility. The browser tests cover a JavaScript-free visit, dark mode, seven viewport widths and two visual baselines. The link check fails for broken destinations and warns when sites block automated requests or are temporarily unavailable.

After intentional visual changes, review the screenshots before updating the baselines. Rebuild the site and PDF first.

```sh
make build
pnpm exec playwright test --update-snapshots
docker compose run --rm resume exec playwright test --update-snapshots
```

The second command updates the current platform. The container produces the Linux baselines used by CI. Keep the Playwright package and the image tags in Compose and GitHub Actions at the same version.
