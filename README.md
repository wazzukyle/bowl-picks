# Bowl picks

A static, responsive dashboard for the family bowl-picks pool. The season selector includes available results for 2016–17, 2021–22 through 2025–26, plus the blank 2026–27 schedule, which is the default. Older workbooks without individual game picks show their available standings and matchups.

The [win-chances page](./win-chances.html) shows each participant’s chance of winning the season at each game checkpoint. A row is the moment just before its listed game, based on the outcomes of earlier games. The 2025–26 workbook supplies values for checkpoints from 31 games remaining down to 1; other seasons remain blank until values are added to `win-chances.json`. Each row has its own color scale, from red for its lowest chance to green for its highest.

The site is browse-only. It does not edit picks, change results, or sync visitor updates. It has no tracking or external dependencies.

## Simulation data format

Add percentages from the separate simulation to `win-chances.json`. Each checkpoint identifies the next game by its `beforeGame` number and maps each participant’s name to their chance of winning the season at that point. Each value is a percentage from 0 to 100, conditioned on results from games played earlier in the season.

```json
{
  "seasons": {
    "2026-27": {
      "checkpoints": [
        {
          "beforeGame": 1,
          "entries": {
            "Alice": 58.2,
            "Bob": 14.6
          }
        }
      ]
    }
  }
}
```

Only provide values actually produced by the simulation. Missing participant values or checkpoints appear as blank cells.

## Creating the 2026–27 picks form

The [Apps Script generator](./create-2026-27-picks-form.gs) creates a Google Form and a private response spreadsheet from the 2026–27 participants and matchups in `bowl-data.json`. To run it, create a project at <https://script.google.com/>, paste in the script, and run `create2026_27PicksForm`. Approve its Google Forms and Sheets permissions. The execution log contains the respondent link, editor link, and response spreadsheet link. Share only the respondent link; the form does not update the public site.

The wager grid requires one response per row and limits each column to one response, enforcing one use of every wager from 1 to 44. The generator leaves sign-in, email collection, and the one-response limit off as requested, so Google Forms cannot prevent multiple submissions or verify the selected participant. A Google Workspace administrator may still restrict who can respond. The form allows edits; ask participants to use their response edit link rather than submitting again, then review the private spreadsheet before publishing picks.

## Publishing

GitHub Pages serves the site from the root of the `main` branch at <https://wazzukyle.github.io/bowl-picks/>. To update the published site, update `bowl-data.json` or `win-chances.json`, then commit and push the changes. Keep the source workbooks out of the public repo unless you intend to publish them.
