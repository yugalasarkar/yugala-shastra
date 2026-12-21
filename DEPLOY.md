# Yugala Shastra deployment

Run the production build with the current public archive directory mounted or available locally.

```sh
npm ci
YUGALA_ARCHIVE_DATA_DIR=/var/www/yugala/data npm run build
```

The archive directory contains `mahabharata/parva_*/adhyaya_*.json` and `bhagavatam/skandha_*/adhyaya_*.json`. The build reads these files and puts the original Sanskrit and available IAST into the generated chapter HTML. With the variable omitted, the build uses the checked-in public chapter index and loads archive verses in the browser. The 701 Gītā verse pages always contain the original text in their initial HTML. If archive chapter inventories change, refresh `scripts/archive-index.json` from the same public chapter summaries before building. Each section contains rows of chapter number, Sanskrit title, and verse count.

Serve `dist/` from `https://book.yugala.org` and keep the existing `/data/` mapping. Clean URLs correspond to extensionless requests for built HTML files.

Define `limit_req_zone $binary_remote_addr zone=yugala_verse_reports:1m rate=6r/m;` in the Nginx http context. Replace the site's existing `location /` with the routes in `server/book-routes.conf`. Keep the TLS, static asset and server name settings in its own virtual host. Install `server/feedback.py` at `/opt/yugala-verse-feedback/feedback.py` and the provided systemd unit in `/etc/systemd/system/`. Start the unit and test the Nginx configuration before reloading it. The reporting service connects to local Postfix on port 25. Reports are addressed to ceo@yugala.org. A successful POST means that the service wrote a private JSONL record in /var/lib/yugala-feedback/reports and committed its SQLite outbox entry. Each report ID identifies one JSONL file. A background worker retries local Postfix until it accepts delivery. The service retains the report, its category and cited text. It clears IP information after a day of activity.

Ensure `/data/` and `/assets/` return 404 for absent files, with existing MIME and caching settings. Old `#read/…` links and named Mahābhārata parva URLs are upgraded by the reader. The generated `robots.txt` points to the sitemap on the book subdomain. After release, check that `/bhagavad-gita/2/47` and an archive chapter return the original Sanskrit in the first HTML response. Submit `sitemap.xml` in the Search Console property for `book.yugala.org`.

## Library workspaces and Pāṇini bridge

Build with `YUGALA_ARCHIVE_DATA_DIR=/var/www/yugala/data npm run build`. The build refreshes the discovery database at `/var/lib/yugala-library/search.sqlite`, retains its reverse-form index, records changed chapter hashes, and generates the offline reader manifest and versioned service worker. Override `YUGALA_LIBRARY_DB` for an isolated preview database. Keep `public/library-updates.json` between releases to preserve the publication history.

The read-only `server/library_tools.py` service runs on loopback port 4196 through `yugala-library-tools.service`. Both virtual hosts include the route in `server/library-tools.nginx`; its request-limit zone is declared once in `/etc/nginx/conf.d/yugala-library-limits.conf`. Word study calls the existing Vedika service on port 8085. Reverse forms are rebuilt with `python3 server/build_morphology.py /var/lib/yugala-library/search.sqlite /home/ubuntu/vedika/dhatupatha.db` when that engine changes. Results identify their engine provenance and preserve unsupported cases.

`public/research-catalog.json` is exported from the actual research components using the main site's `scripts/export-research.tsx`. Book art currently uses the supplied Rādhā–Kṛṣṇa painting for the Gītā. Further supplied covers can use the same `public/book-art/` convention and existing book palette variables.

### Chapter illustrations

Every chapter has a framed illustration area in its index entry and reader heading. Put a supplied chapter image in `public/chapter-art/` and add its canonical chapter path to `src/data/chapter-art.json`. Each entry has `src` and `alt`, for example a key `/bhagavad-gita/1` with value `{ "src": "/chapter-art/gita-1.webp", "alt": "Description of the supplied chapter illustration" }`. Mahābhārata keys include the parva, such as `/mahabharata/1/1`. Harivaṃśa keys retain the nested route, such as `/mahabharata/harivamsha/vishnu-parva/1`. Artwork also joins that chapter's offline download. The empty registry displays ornamented frames.

Chapter galleries, the reader's zoom viewer, and shareable PNGs all use the same chapter-art entry. A local image under `/chapter-art/` works for both online and saved chapters. Publish the image and the rebuilt registry together. Book covers have a full-resolution viewer and smaller shelf thumbnails under `public/book-art/`.
