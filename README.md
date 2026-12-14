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

## 2026–27 one-page picks table

The [Apps Script web app](./picks-2026-27-webapp.gs) and its [HTML page](./picks-2026-27-webapp.html) create a compact, single-page table with all 44 games. Each row shows the bowl and location, matchup, team dropdown, and points dropdown. The app checks that every team choice is valid and every points value from 1 to 44 is used exactly once.

To set it up:

1. Create a **new** project at <https://script.google.com/>.
2. Replace `Code.gs` with the contents of `picks-2026-27-webapp.gs`. Add an HTML file named `Index` and paste in `picks-2026-27-webapp.html`.
3. Run `setupResponseSheet_` once and approve the spreadsheet permission. The execution log gives you the private response spreadsheet URL.
4. Deploy as a **Web app**, choose **Execute as me**, and allow access to **Anyone** if your Google account offers that setting.
5. After deployment, put the web app URL in both the link and iframe on [picks-2026-27.html](./picks-2026-27.html). Share the web app URL, never the response spreadsheet URL.

The response spreadsheet is created in the owner's Drive and is not shared with respondents. The public app accepts anonymous submissions, so it cannot verify a participant's identity or prevent someone from submitting more than once. Each submission is recorded separately, and the public standings are not updated automatically. Until the web app is deployed and linked, the picks page continues to use the Google Form.

## Google Forms alternative

The [Google Forms generator](./create-2026-27-picks-form.gs) can create a separate form with `create2026_27PicksForm`; it does not update the one-page app. The `update2026_27PicksFormInPlace` helper applies locations and paired questions to the existing form. Google Forms cannot show two dropdowns side by side or repeat an earlier answer on a later page. Form responses remain in the form's Responses tab and do not update the public site.

## Publishing

GitHub Pages serves the site from the root of the `main` branch at <https://wazzukyle.github.io/bowl-picks/>. To update the published site, update `bowl-data.json` or `win-chances.json`, then commit and push the changes. Keep the source workbooks out of the public repo unless you intend to publish them.
