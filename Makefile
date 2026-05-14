# See https://gazr.io

.PHONY: help init install yarn format test run build stop

RESUME=docker compose run --rm resume
RESUME_WITH_PORTS=docker compose run --rm --service-ports resume
PRINTER=docker compose run --rm printer
JSON_UTILS=docker compose run --rm json-utils
NPM=$(RESUME) npm
YARN=$(RESUME) yarn
YARN_WITH_PORTS=$(RESUME_WITH_PORTS) yarn
THEME ?= actual
PDF_VIEWPORT ?= 1200,1697

help: ## Display help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

init: install ## Build image and install npm dependencies

install: stop ## Install npm dependencies
	docker compose build
	$(YARN) install --frozen-lockfile

yarn: install ## Execute yarn with CMD and ARGS
	$(YARN) $(CMD) $(ARGS)

format: install ## Format code
	$(YARN) format
	$(JSON_UTILS) sh -c "jq . src/resume.json | sponge src/resume.json"

test: install ## Run tests
	$(YARN) test

run: install ## Run the web app
	$(YARN_WITH_PORTS) start

build: install ## Build static files and print to pdf
	$(YARN) build
	docker compose up --remove-orphans -d nginx
	$(PRINTER) google-chrome --no-sandbox --headless --disable-gpu --disable-dev-shm-usage --hide-scrollbars --window-size=$(PDF_VIEWPORT) --run-all-compositor-stages-before-draw --no-pdf-header-footer --print-to-pdf=/usr/src/app/workspace/resume/resume.pdf --virtual-time-budget=25000 http://nginx
	docker compose down --remove-orphans

stop:
	docker compose down --remove-orphans
