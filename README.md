# Philippe Carle’s résumé

Edit [src/resume.json](src/resume.json) to update the résumé. React renders the document to static HTML at build time. Vite bundles the CSS, fonts and browser scripts for the theme and [particle network](src/particles.ts). Playwright prints the public and application PDFs in Chromium.

Move the pointer across the header to draw particles toward it. Click or tap the planet, or focus it and press Enter, to reveal the initials. The pause button freezes the animation, and rendering stops when the header is out of view. Reduced motion and browsers without WebGL 2 or JavaScript use stills of the [planet](src/particles.webp) and [background](src/orbits.webp). Print uses just the planet.

## Local setup

Use the Node version in `.nvmrc` and the pnpm version in `package.json`. The Makefile falls back to Corepack if pnpm is missing.

```sh
nvm use
make init
make run
```

Open [localhost:3000](http://127.0.0.1:3000). The development server generates the public PDF when you click **Download PDF**. Stop the server with Ctrl+C.

| Command          | Purpose                                                    |
| ---------------- | ---------------------------------------------------------- |
| `make web`       | Build the public site and `build/resume.pdf`               |
| `make build`     | Build the website and both PDFs                            |
| `make test`      | Run Vitest unit tests                                      |
| `make check`     | Check formatting, types, tests, web layout and PDF output  |
| `make snapshots` | Refresh local and Linux screenshots, then run `make check` |
| `make links`     | Build the website and check its outbound links             |
| `make format`    | Format source files and résumé data                        |
| `make docker`    | Build the website and both PDFs in a Linux container       |

After installation, `pnpm validate` checks the source against the typed schema. The schema covers this project's JSON Resume fields, including the `websiteOnly` extension. Validation also runs when rendering either profile.

## Public and application profiles

Publish only `build/`. The website and link previews use the local [portrait](public/portrait.png). Both PDFs and browser printouts omit the portrait, professional testimonials (`references`) and volunteer roles marked `websiteOnly`. The intermediate print HTML stays in memory.

The [public PDF](https://ca.rlephilip.pe/resume.pdf) excludes the phone number, street address and postal code. The local application PDF at `artifacts/resume.pdf` includes the phone number when `RESUME_PHONE` is set in the ignored `.env.local` file or your environment. Keep `artifacts/` private.

## Publishing

Push to `master` to publish [ca.rlephilip.pe](https://ca.rlephilip.pe). Once the checks pass, the [workflow](.github/workflows/resume.yml) uploads `build/resume.pdf` as a standalone `resume.pdf` artifact and deploys `build/` to GitHub Pages. Pull requests and other branches run checks without publishing. Keep the Pages source set to GitHub Actions and the custom domain set to `ca.rlephilip.pe` in this repository.

## Verification

GitHub Actions runs checks for pushes and pull requests with a fictional phone number. The PDF tests verify two searchable A4 pages, work history, skills and contact visibility. The browser tests cover a JavaScript-free visit, dark mode, seven viewport widths and two visual baselines. The link check fails for broken destinations and warns when sites block automated requests or are temporarily unavailable.

For intentional visual changes, start Docker and use this command before committing.

```sh
make snapshots
```

This rebuilds the site and both PDFs, updates the screenshots for your platform and Linux CI, then runs the local checks. Review the changed images in `tests/snapshots/` and commit them with your changes. Use `make check` when you only want to verify the existing baselines.

Keep the Playwright package and the image tags in Compose and GitHub Actions at the same version.
