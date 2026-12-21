# Yugala Shastra (`book.yugala.org`)

Open digital Sanskrit scripture library powering **[book.yugala.org](https://book.yugala.org)** — including the React/Vite reader, static search/SEO page generator, Python backend tools, and the complete structured JSON archive of published texts (`public/data/`).

## Repository Contents

- `src/` — React + TypeScript reader application (`Vite`)
- `public/data/` — Complete structured Sanskrit JSON archive served at `/data/` on `book.yugala.org` (27 datasets, ~279 MB, Devanagari + IAST)
  - Includes *Śrī Vāyu Mahāpurāṇam* (406 Adhyāyas: Pūrvārdha 112 + Uttarārdha 294 [Revākhaṇḍa 232 · Māghamāhātmya 30 · Ekaliṅgamāhātmya 32], 24,553 śloka entries), *Matsya Mahāpurāṇam*, *Brahma Mahāpurāṇam*, *Padma Purāṇa*, *Viṣṇu Purāṇa*, *Viṣṇudharma*, *Bhāgavata Purāṇa*, *Brahmavaivarta Purāṇa*, *Nārada Purāṇa*, *Mahābhārata*, *Vālmīki Rāmāyaṇa*, *Ṛgveda*, *Caitanya-caritāmṛta*, *Aṣṭādhyāyī*, *Garga Saṃhitā*, *Gīta-govinda*, *Brahma Saṃhitā*, *Lalita-mādhava*, *Mādhava-mahotsava*, *Mīrābāī* collections, Upaniṣads, and more.
- `public/book-art/`, `public/chapter-art/` — Cover artwork and illustrations
- `scripts/` — Discovery, static search page, offline reader, and export scripts
- `server/` — Nginx route configs, systemd unit templates, search indexing, Sandhi/Panini helpers, and feedback service
- `DEPLOY.md` — Deployment notes

## Clone & Run Locally

```bash
git clone https://github.com/yugalasarkar/yugala-shastra.git
cd yugala-shastra
npm ci
npm run dev
```

## Production Build

```bash
npm ci
YUGALA_ARCHIVE_DATA_DIR=./public/data npm run build
```

Note: `public/data/ashtadhyayi_complete_v2.json` is ~54 MB. It is stored directly in Git (below GitHub's 100 MB per-file limit), so no Git LFS setup is required to clone.

## Security

No private keys, API tokens, credentials, or `.env` files are stored in this repository. Server signing keys and local databases are configured strictly via environment variables or external paths on the host.
