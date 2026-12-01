.PHONY: install test lint start help

install:
	npm ci

test:
	npm test

lint:
	npm run lint

start:
	npm start

help:
	@echo ------------------
	@node -e "console.log('\x1b[32mAvailable commands\x1b[0m')"
	@echo ------------------
	@node -e "console.log()"
	@node -e "console.log('\x1b[32mmake install\x1b[0m - \x1b[31minstall dependencies (npm ci)\x1b[0m')"
	@node -e "console.log()"
	@node -e "console.log('\x1b[32mmake test\x1b[0m - \x1b[31mrun tests\x1b[0m')"
	@node -e "console.log()"
	@node -e "console.log('\x1b[32mmake lint\x1b[0m - \x1b[31mcheck with linter\x1b[0m')"
	@node -e "console.log()"
	@node -e "console.log('\x1b[32mmake start\x1b[0m - \x1b[31mrun site on port 3000 (opens automatically)\x1b[0m')"
	@node -e "console.log()"