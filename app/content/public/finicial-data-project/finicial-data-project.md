## Overview

I built this project to collect financial research data into a database where each result can be traced back to its original response. It combines a Python collection service, PostgreSQL storage, a private raw-response archive, and a read-only query CLI.

The project originated in `PROJECTS/bloomberg-terminal/`, a broader financial research platform. I reduced the collection and database implementation into a portable CS 457 submission, then published that standalone snapshot as **finicial-data-project**. The public repository starts with fresh Git history because the course snapshot did not contain a Git repository.

[View the public repository](https://github.com/dave-the-desk/finicial-data-project)

## Architecture

The implementation retains **37 dataset entries** and **26 relational tables across five schema groups**. A dataset entry is a feed or report family, so that count does not mean 37 different providers. Provider adapters normalize bounded responses; shared contracts validate the records and enforce execution limits before the writer commits facts, provenance and checkpoints.

![Financial data project architecture: provider adapters and collection controls feed a validated writer, which archives raw responses and commits normalized facts, provenance and checkpoints to PostgreSQL for read-only queries.]({{image}} "vfd-diagram")

[Open the scalable architecture diagram](/project-assets/finicial-data-project/finicial-data-project-architecture.svg)

### Collection flow

1. The scheduler selects configured work according to cadence, checkpoints and market-session gates. Missing configuration or authorization keeps a dataset gated.
2. Provider modules fetch bounded samples and normalize responses into typed records. Retained sources include Treasury, ECB, CFTC, BLS, World Bank, SEC and Alpaca, with different configuration requirements.
3. Shared contracts validate the collection unit. The writer archives original response bytes and verifies their SHA-256 digest and length by reading them back.
4. PostgreSQL commits normalized facts, run/response provenance and completed progress together. Failures must not advance a checkpoint; rejected records and failure evidence remain visible.
5. The query CLI runs fixed, parameterized SQL in read-only repeatable-read transactions. Results are bounded, with exact decimal rendering and queries for rates, FX, economic data, filings, holdings, positioning and provenance.

Raw bytes live in an immutable content-addressed filesystem archive, while relational records live in PostgreSQL. These are separate resources: a failed database transaction can leave an archive-only orphan. The implementation preserves the relationship from a stored fact through its response, collection attempt, request target and source identity.

## Database design

| Schema group | Responsibility |
| --- | --- |
| Collection provenance | Source registry, request targets, runs, raw artifacts, response occurrences and checkpoints |
| Reference data | Instruments, identifier mappings, Treasury rates and auctions, exchange rates, macro observations and positioning reports |
| SEC data | Filing documents, company facts, fund holdings and insider transactions |
| Market data | Bars, option contracts, option snapshots and a designed fixed-income trade relation |
| Other data | Environmental facilities, regulator news, analytics, quarantine and a designed private-account relation |

The schema uses primary keys, foreign keys, business-key uniqueness, checks and indexes. PostgreSQL `numeric` preserves exact financial values. Content-based revision identities retain changed observations while deduplicating identical replays; repeated requests still retain response provenance. Provider-backed assets and option contracts use current-identity updates with retained raw evidence rather than complete temporal histories.

The retained analytics calculate the nominal **10-year minus 2-year Treasury spread** and link the result to its exact input rate records. That makes the derived value inspectable alongside its source evidence.

## Portable operation

Docker Compose starts PostgreSQL 17, waits for database readiness, and launches the Python service. Named volumes hold the database, archive, authentication and TLS material. Credentials and certificates are generated at runtime; application connections verify the database certificate and hostname. The default configuration leaves credential-dependent sources gated and supports a bounded public sample without personal API keys.

The repository was renamed from `CS457-Final-Submission` to `finicial-data-project`. Its Compose namespace remains `cs457-final-mvp-20261130`, and its database/user names remain `cs457`, so the folder rename does not detach existing named volumes.

## Validation and limits

The implementation report records a clean installation on **November 30, 2026** with **2,212 unique normalized rows across seven populated data tables**, 18 completed eligible dataset entries, and **103 packaged tests passing with zero skips**, including real PostgreSQL tests. It also records replay, rollback, archive verification and restart-preservation checks. These are dated implementation results, not new live-provider measurements from the December 30 public-repository publication.

The project is a collection/database service with a CLI. The broader proposed terminal interface is not implemented, bounded samples do not establish exhaustive history or continuous streaming, and authenticated providers require appropriate configuration and permission. Seven source identities were excluded; the designed fixed-income trade and private-account tables have no ingestion path and remain empty in supported operation.

The schema audit also identifies remaining normalization dependencies, including repeated filing metadata, typed fields duplicated in JSON, derived values and redundant provenance attributes. Strict third normal form is not established for every relation.

## What I would improve

I would resolve the disclosed normalization dependencies, refresh verified market calendars, and extend collection only where an authorized provider interface and tested schema/writer path exist. Building the research interface would follow those data-integrity and coverage improvements.

## Technical references

- [Setup, supported datasets and CLI examples](https://github.com/dave-the-desk/finicial-data-project/blob/main/README.md)
- [Project origin and publication notes](https://github.com/dave-the-desk/finicial-data-project/blob/main/docs/project-origin.md)
- [Historical implementation report](https://github.com/dave-the-desk/finicial-data-project/blob/main/docs/implementation-report.md)
- [Schema audit and normalization limits](https://github.com/dave-the-desk/finicial-data-project/blob/main/docs/schema-audit.md)
- [Original course proposals and design artifacts](https://github.com/dave-the-desk/finicial-data-project/tree/main/docs/original-submissions)
