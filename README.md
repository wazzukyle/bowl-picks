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

The [Apps Script](./create-2026-27-picks-form.gs) can create a new form with `create2026_27PicksForm` or update the existing form in place with `update2026_27PicksFormInPlace`. The in-place update adds bowl locations and groups each game's team and points dropdowns together, in four pages of 11 games. Google Forms cannot dynamically repeat an answer from a previous page or place two dropdown questions side by side; grouping the questions keeps each team choice directly above its points dropdown.

The public page embeds the latest respondent form. The earlier form and its responses remain separate and are not transferred. When creating another form, update both its respondent link and iframe source on [picks-2026-27.html](./picks-2026-27.html); never publish the editor URL.

To update the current form without changing its respondent URL, copy the script into its Apps Script project, set `FORM_ID_TO_UPDATE` to the ID from the private editor URL, and run `update2026_27PicksFormInPlace` once. Do not publish the editor ID. The updater verifies the existing question structure before changing titles, help text, and order; it does not delete the pick questions or create a new form. Existing responses remain in the same form. Do not run `create2026_27PicksForm` unless you intend to create a separate form with a new respondent URL.

Each game has a team dropdown and a points dropdown. Participants are asked to use every value from 1 to 44 exactly once, but separate dropdowns cannot enforce uniqueness across games; review wager assignments before publishing picks. The generator disables email collection and the one-response limit. Before sharing, check the form’s responder-access setting so your family can open it. Without sign-in, Google Forms cannot prevent multiple submissions or verify the selected participant. The form allows edits; ask participants to use their response edit link rather than submitting again. Responses stay in the form’s Responses tab and do not update the public site.

## Publishing

GitHub Pages serves the site from the root of the `main` branch at <https://wazzukyle.github.io/bowl-picks/>. To update the published site, update `bowl-data.json` or `win-chances.json`, then commit and push the changes. Keep the source workbooks out of the public repo unless you intend to publish them.
