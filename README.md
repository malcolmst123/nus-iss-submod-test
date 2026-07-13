# Snip CLI

Lightweight command-line client for the Snip backend API.

## Usage

- Create a short link:

  node cli.js create https://example.com [api-base]

- List all links:

  node cli.js list [api-base]

`api-base` defaults to `http://localhost:3000` or env var `SNIP_API_BASE`.