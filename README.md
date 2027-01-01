# Bowl picks

A static, responsive dashboard for the family bowl-picks pool. The season selector includes available results for 2016–17, 2021–22 through 2025–26, plus 2026–27 results through the San Juan Bowl, which is the default. Older workbooks without individual game picks show their available standings and matchups.

The [win-chances page](./win-chances.html) shows each participant’s chance of winning the season at each game checkpoint. Entries are rows in alphabetical order; game columns run from latest to earliest, and each value is for the moment just before that game, based on outcomes of earlier games. The main dashboard also shows each entry’s chance before the next unplayed game and the chance of a tie when available. Its **Rooting guide** tab shows that current chance alongside its recommendation, which compares the win chance for each entry under both outcomes of the next game and favors the entry’s pick if the chances are equal. Each season has its own JSON file in [`win-chances/`](./win-chances/); the 2025–26 file preserves the existing checkpoints, while the 2026–27 file contains the current results. Each game column has its own color scale, from red for its lowest chance to green for its highest.

The dashboard’s **Points chart** tab compares each entry’s points won with its remaining possible points and eliminated points. Bars use the season’s total point pool as their scale (990 points for a 44-game season).

The [Past champions page](./past-champions.html) lists recorded season champions, most recent season first.

The site is browse-only. It does not edit picks, change results, or sync visitor updates. It has no tracking or external dependencies.

## Simulation data format

The script writes percentages to a season-specific file such as `win-chances/2026-27.json`. Each file contains its season ID and a list of checkpoints. A checkpoint identifies the next game by its `beforeGame` number and maps each participant’s name to their chance of winning the season at that point. Each value is a percentage from 0 to 100, based on results already recorded and outcomes still possible.

```json
{
  "id": "2026-27",
  "checkpoints": [
    {
      "beforeGame": 1,
      "entries": {
        "Alice": 58.2,
        "Bob": 14.6
      },
      "tieChance": 27.2
    }
  ]
}
```

Only provide values actually produced by the simulation. Missing participant values or checkpoints appear as blank cells.

To calculate chances for the current state of a season, run `python3 scripts/calculate_win_chances.py`. The script benchmarks Monte Carlo and exact methods separately for win chances and the rooting guide. If either exact estimate exceeds one second, it prompts separately for a method for each calculation; otherwise, it uses exact enumeration automatically. Monte Carlo uses 100,000 trials by default and can be adjusted with `--simulations`. Use `--method` to skip prompts and apply one method to both calculations. Exact enumeration checks every combination of remaining game winners and can take an impractical amount of time when many games remain. Both methods assume each team is equally likely to win. If multiple entries finish with the most points in an outcome, each is counted as having the most points; `tieChance` is the chance that the top score is shared by multiple entries. Older checkpoints without `tieChance` show a blank in the Tie row. The script also stores per-entry rooting recommendations for the next game in `rootingGuide`; it favors the outcome with the higher conditional win chance, and favors the entry’s pick when those chances are equal. The selected result replaces that season’s checkpoint for the next unplayed game in `win-chances/<season-id>.json`.

## 2026–27 one-page picks table

The [Apps Script web app](./picks-2026-27-webapp.gs) and its [HTML page](./picks-2026-27-webapp.html) create a compact, single-page table with all 44 games. Each row shows the bowl and location, matchup, team dropdown, and points dropdown. The app checks that every team choice is valid and every points value from 1 to 44 is used exactly once.

To set it up:

1. Create a dedicated, private Google Sheet named `Bowl Picks 2026–27 Responses`.
2. Copy the spreadsheet ID from its URL (the text between `/d/` and `/edit`).
3. Create a project at <https://script.google.com/>. Replace `Code.gs` with `picks-2026-27-webapp.gs`, set `RESPONSE_SPREADSHEET_ID` to the ID you copied, then add an HTML file named `Index` and paste in `picks-2026-27-webapp.html`.
4. In **Project Settings**, enable the `appsscript.json` manifest file and replace it with `picks-2026-27-webapp.appsscript.json`.
5. Run `setupResponseSheet` once and authorize access. The execution log gives you the private spreadsheet URL.
6. Deploy as a **Web app**, choose **Execute as me**, and allow access to **Anyone** if your Google account offers that setting.
7. After deployment, put the web app URL in both the link and iframe on [picks-2026-27.html](./picks-2026-27.html). Share the web app URL, never the response spreadsheet URL.

Important permission limitation: Google Apps Script requires the broad `spreadsheets` OAuth scope for a web app to write to a spreadsheet. That authorization persists until you revoke it in your Google Account, and revoking it will stop submissions. The app code uses only the configured spreadsheet ID and checks its exact name; it does not enumerate, create, or modify other spreadsheets. This limits what the current code does, but it is not a Google-enforced per-file permission boundary. The response spreadsheet itself should remain private. The public app accepts anonymous submissions, so it cannot verify a participant's identity or prevent someone from submitting more than once. Each submission is recorded separately, and the public standings are not updated automatically. Until the web app is deployed and linked, the picks page continues to use the Google Form.

## Google Forms alternative

The [Google Forms generator](./create-2026-27-picks-form.gs) can create a separate form with `create2026_27PicksForm`; it does not update the one-page app. The `update2026_27PicksFormInPlace` helper applies locations and paired questions to the existing form. Google Forms cannot show two dropdowns side by side or repeat an earlier answer on a later page. Form responses remain in the form's Responses tab and do not update the public site.

## Publishing

GitHub Pages serves the site from the root of the `main` branch at <https://wazzukyle.github.io/bowl-picks/>. To update the published site, update a season file in [`bowl-data/`](./bowl-data/) or [`win-chances/`](./win-chances/), then commit and push the changes. The season workbooks are archived in [`results/`](./results/) and are publicly downloadable from this repository.

## Updating game results from GitHub

1. Open the [`bowl-data/`](./bowl-data/) folder in the repository and choose the season file, such as `2026-27.json`.
2. Choose **Edit**, then use **Ctrl+F** to find the game's `"number"`.
3. In that game's `"winner"` field, replace the current value with the winning team's exact name from that game's `"teams"` list. For example: `"winner":"Tulsa Golden Hurricane"`.
4. Commit the change to `main`. GitHub Pages publishes the update automatically; refresh the site after the deployment finishes.

The dashboard recalculates correct picks, points won, points possible, and standings from the game winners and each entry's saved team and wager. Points possible is the total wager for the season minus wagers on games the entry has lost. Ranks are ordered by points won, points possible, correct picks, then entry name alphabetically. You only need to edit the winner field; leave the saved picks and participant totals unchanged.
