.PHONY: help init install browser format test run build web check snapshots links docker stop pnpm yarn

PNPM := $(shell command -v pnpm >/dev/null && echo pnpm || echo "corepack pnpm")

help: ## Show commands
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "%-15s %s\n", $$1, $$2}'

install: ## Install the locked packages
	$(PNPM) install --frozen-lockfile

browser: install
	$(PNPM) exec playwright install chromium --only-shell

init: browser ## Install dependencies and the Chromium printer

pnpm yarn: install ## Pass CMD and ARGS to pnpm
	$(PNPM) $(CMD) $(ARGS)

format: install ## Format source and data
	$(PNPM) format

test: install ## Run unit tests
	$(PNPM) test

run: browser ## Start local development on port 3000 (Ctrl+C to stop)
	$(PNPM) start

web: browser ## Generate the public site with its downloadable PDF
	$(PNPM) build:web

build: browser ## Generate the public site and both PDFs
	$(PNPM) build

check: browser ## Run all offline checks and build both versions
	$(PNPM) check

snapshots: build ## Refresh local and Linux screenshots, then run all offline checks
	$(PNPM) exec playwright test --update-snapshots
	docker compose run --rm resume exec playwright test --update-snapshots
	$(PNPM) check

links: web ## Check external links in the public site
	$(PNPM) check:links

docker: ## Build in the optional Playwright container
	docker compose run --rm resume

stop: ## Remove the optional Compose network
	docker compose down
