# Sweeps at route scale

Harness discipline for multi-route sweeps (wave-2 precedent: 34 routes, one
script, baseline + postfix runs). Reached only by the sweep branch of the
Scan phase; single-page audits never load this.

- **Deterministic state, whatever the backend does** — a data fixture or a
  helper server serving the last good payload, so a scan never samples a
  degraded page; record the deviation from live data in the report. Scan a
  **settled, foreground** page: background tabs and running animations
  fabricate contrast and spinner hits.
- **Broad passes run against a production build/server**, not a dev harness
  (dev servers leak per-tab connections and die mid-sweep); close each tab
  the moment its scan ends.
- **A rescan runs the same script at the exact tip** — a drifted SHA
  invalidates the counts (claim labeling lives in the skill's Diff phase).
- **Roll the JSONs up into a heat map** (rule × route, node counts, routes
  descending): the matrix, not the per-route files, is what gets reviewed
  and drives ticket rollups.
- **Committed evidence must be build-inert** (`.json`/`.md`/`.txt` — the
  framework type-checks the tree it lands in), and the production artifact
  build runs MID-campaign, not just at close: render harnesses skip the
  serialization and prerender paths that break in production.
- **The evidence trail must not dangle**: a committed report may cite only
  evidence that lives in the tree (or is explicitly marked ephemeral), and
  rollups are RECOMPUTED from the committed corpus, never hand-maintained —
  hand-edited summaries drift from the data they summarize. Decide binary
  retention (screenshots in or out) once, in the skill, not per wave.
