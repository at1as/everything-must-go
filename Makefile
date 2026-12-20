.PHONY: help install play build offline test check

help:
	@printf '%s\n' 'make install   Install locked dependencies' \
	  'make play      Start the game at http://localhost:4173/' \
	  'make build     Build the static site' \
	  'make offline   Export the single HTML file' \
	  'make test      Check the game in Chrome' \
	  'make check     Test the site and the offline file'

install:
	npm ci

node_modules/.package-lock.json: package.json package-lock.json
	npm ci

play: node_modules/.package-lock.json
	npm start

build: node_modules/.package-lock.json
	npm run build

offline: node_modules/.package-lock.json
	npm run offline

test: node_modules/.package-lock.json
	npm test

check: test
	npm run test:offline
