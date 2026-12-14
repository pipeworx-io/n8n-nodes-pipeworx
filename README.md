# n8n-nodes-pipeworx

An [n8n](https://n8n.io/) community node for [Pipeworx](https://pipeworx.io), an open gateway that connects AI agents and workflows to live data: SEC filings, economic series, drug and clinical data, patents, weather, prediction markets and more. Answers come back with source citations.

[Installation](#installation) | [Operations](#operations) | [Credentials](#credentials) | [Usage](#usage) | [Compatibility](#compatibility) | [Resources](#resources)

## Installation

Follow the [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) and install `n8n-nodes-pipeworx`.

## Operations

| Operation | Gateway route | What it does |
|---|---|---|
| Ask | `POST /ask` | Ask a natural-language question. Pipeworx routes it to the right data source and returns structured data with citations. |
| Discover Tools | `GET /tools?q=&limit=` | Search the tool catalog. Anonymous, and does not count against the daily `/ask` limit. |
| Call Tool | `POST /v1/tools/{name}` | Call one tool directly with a JSON arguments object. Use Discover Tools to find the name and the tool's input schema. |

All routes are on `https://gateway.pipeworx.io`. The node can also be used as an AI agent tool.

## Credentials

The credential is optional. Without one, the node runs anonymously within Pipeworx's anonymous daily limit. For a higher limit, create an API key at [pipeworx.io](https://pipeworx.io) and add a **Pipeworx API** credential; the key is sent as the `X-API-Key` header.

## Usage

Ask: set Question to `Apple latest 10-K revenue`. The output item holds `answer`, with the figures and the filing's accession number.

Call Tool: set Tool Name to `search_packs` and Arguments to `{"query": "sec filings"}`.

## Compatibility

Built against `n8n-workflow` with `n8nNodesApiVersion` 1. No runtime dependencies.

## Resources

- [Pipeworx](https://pipeworx.io)
- [Gateway OpenAPI description](https://gateway.pipeworx.io/openapi.json)
- [n8n community nodes](https://docs.n8n.io/integrations/community-nodes/)

## License

MIT
