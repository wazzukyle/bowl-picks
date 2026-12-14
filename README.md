# Bowl picks

A static, responsive dashboard for the family bowl-picks pool. The season selector includes available results for 2016–17, 2021–22 through 2025–26, plus the blank 2026–27 schedule, which is the default. Older workbooks without individual game picks show their available standings and matchups.

The [win-chances page](./win-chances.html) shows a game-by-game rooting guide. Its color scale is based on the lowest and highest simulation percentages for the selected season. It does not calculate or invent chances; the cells remain blank until simulation data is added to `win-chances.json`.

The site is browse-only. It does not edit picks, change results, or sync visitor updates. It has no tracking or external dependencies.

## Simulation data format

Add percentages from the separate simulation to `win-chances.json`. Values are percentages from 0 to 100. `team1` and `team2` refer to the first and second teams listed for that game in `bowl-data.json`.

```json
{
  "seasons": {
    "2026-27": {
      "games": [
        {
          "number": 1,
          "entries": {
            "Alice": { "team1": 58.2, "team2": 14.6 }
          }
        }
      ]
    }
  }
}
```

Only provide values actually produced by the simulation. Missing entries or games appear as blank cells.

## Publishing

GitHub Pages serves the site from the root of the `main` branch at <https://wazzukyle.github.io/bowl-picks/>. To update the published site, update `bowl-data.json` or `win-chances.json`, then commit and push the changes. Keep the source workbooks out of the public repo unless you intend to publish them.
