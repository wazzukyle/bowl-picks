# Bowl picks

A static, responsive dashboard for the family bowl-picks pool, with a season selector for 2025–26 results and the 2026–27 pre-season schedule. It shows standings, game results, and each entry’s weighted picks. The page has no tracking or external dependencies; its data is loaded from `bowl-data.json`.

The dashboard is browse-only. It does not edit picks, change results, or sync updates between visitors. `bowl-data.json` contains the 2025–26 results from `2025-26 Results.xlsx` and the blank 2026–27 schedule from `2026-27 Template.xlsx`. The 2026–27 view reuses the 17 previous-season entries with blank picks, no standings, and no results.

## Hosting

When you are ready to let friends and family view the dashboard online, configure GitHub Pages:

1. Open **Settings → Pages** in the GitHub repository.
2. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
3. After deployment, GitHub will show the website URL in **Settings → Pages**.

The page fetches `bowl-data.json`, so publish it beside `index.html`. If either workbook changes, update the JSON snapshot as well. Check your GitHub plan before enabling Pages for a private repository; the published site may be public even when its source repository is private.
