#!/usr/bin/env python3
"""Calculate current bowl-pool win chances and update its season JSON file."""

import argparse
import json
import math
import random
import sys
import time
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SEASON_INDEX = ROOT / "bowl-data" / "index.json"
DEFAULT_WIN_CHANCES_DIR = ROOT / "win-chances"
DEFAULT_SIMULATIONS = 100_000
BENCHMARK_TRIALS = 1_000
BENCHMARK_OUTCOMES = 2_048


def build_problem(season):
    participants = [entry["name"] for entry in season["participants"]]
    scores = [0] * len(participants)
    remaining_games = []

    for game in season["games"]:
        teams = game.get("teams", [])
        if len(teams) != 2:
            raise ValueError(f"Game {game.get('number')} must list exactly two teams.")

        if game.get("winner") in teams:
            for index, name in enumerate(participants):
                pick = game.get("picks", {}).get(name, {})
                points = pick.get("points")
                if (
                    pick.get("team") == game["winner"]
                    and isinstance(points, (int, float))
                    and not isinstance(points, bool)
                    and math.isfinite(points)
                ):
                    scores[index] += points
            continue

        increments = []
        for team in teams:
            team_points = []
            for name in participants:
                pick = game.get("picks", {}).get(name, {})
                points = pick.get("points")
                team_points.append(
                    points
                    if pick.get("team") == team
                    and isinstance(points, (int, float))
                    and not isinstance(points, bool)
                    and math.isfinite(points)
                    else 0
                )
            increments.append(team_points)
        remaining_games.append((game, increments))

    if not participants:
        raise ValueError("The season has no participants.")
    if not remaining_games:
        raise ValueError("There are no unplayed games left in this season.")
    return participants, scores, remaining_games


def count_leaders(scores, counts):
    highest = max(scores)
    leaders = [index for index, score in enumerate(scores) if score == highest]
    for index in leaders:
        counts[index] += 1
    return len(leaders) > 1


def exact_counts(base_scores, game_options, limit=None):
    total_outcomes = 1 << len(game_options)
    outcomes_to_process = total_outcomes if limit is None else min(limit, total_outcomes)
    counts = [0] * len(base_scores)
    ties = 0

    for outcome in range(outcomes_to_process):
        scores = base_scores.copy()
        for game_index, increments in enumerate(game_options):
            result = (outcome >> game_index) & 1
            for participant_index, points in enumerate(increments[result]):
                scores[participant_index] += points
        ties += count_leaders(scores, counts)

    return counts, ties, outcomes_to_process


def monte_carlo_counts(base_scores, game_options, simulations, seed):
    generator = random.Random(seed)
    counts = [0] * len(base_scores)
    ties = 0

    for _ in range(simulations):
        scores = base_scores.copy()
        for increments in game_options:
            for participant_index, points in enumerate(increments[generator.randrange(2)]):
                scores[participant_index] += points
        ties += count_leaders(scores, counts)

    return counts, ties


def scores_after_outcome(base_scores, increments):
    return [score + points for score, points in zip(base_scores, increments)]


def rooting_recommendations(participants, base_scores, remaining_games, method, simulations, seed):
    next_game, next_increments = remaining_games[0]
    future_options = [increments for _, increments in remaining_games[1:]]
    conditional_counts = []

    for increments in next_increments:
        scenario_scores = scores_after_outcome(base_scores, increments)
        if method == "exact":
            counts, _, denominator = exact_counts(scenario_scores, future_options)
        else:
            counts, _ = monte_carlo_counts(scenario_scores, future_options, simulations, seed)
            denominator = simulations
        conditional_counts.append((counts, denominator))

    recommendations = {}
    for participant_index, name in enumerate(participants):
        first_count = conditional_counts[0][0][participant_index]
        second_count = conditional_counts[1][0][participant_index]
        pick = next_game.get("picks", {}).get(name, {})
        if first_count > second_count:
            recommended_team = next_game["teams"][0]
            reason = "win-chance"
        elif second_count > first_count:
            recommended_team = next_game["teams"][1]
            reason = "win-chance"
        else:
            recommended_team = pick.get("team") if pick.get("team") in next_game["teams"] else None
            reason = "points" if recommended_team else "no-pick"

        pick_points = pick.get("points")
        points_if_win = (
            pick_points
            if recommended_team == pick.get("team")
            and isinstance(pick_points, (int, float))
            and not isinstance(pick_points, bool)
            and math.isfinite(pick_points)
            else 0
        )
        recommendations[name] = {
            "team": recommended_team,
            "reason": reason,
            "winChances": {
                team: round(counts[participant_index] / denominator * 100, 2)
                for team, (counts, denominator) in zip(next_game["teams"], conditional_counts)
            },
            "pointsIfWin": points_if_win,
        }
    return recommendations


def format_duration(seconds):
    if seconds < 1:
        return f"less than 1 second ({seconds:.2f}s)"
    if seconds < 60:
        return f"about {seconds:.1f} seconds"
    if seconds < 3_600:
        return f"about {seconds / 60:.1f} minutes"
    if seconds < 86_400:
        return f"about {seconds / 3_600:.1f} hours"
    return f"about {seconds / 86_400:.1f} days"


def estimate_duration(work, benchmark_work, benchmark_seconds):
    if work <= benchmark_work:
        return benchmark_seconds
    return benchmark_seconds * work / benchmark_work


def prompt_for_method(calculation, monte_carlo_estimate, exact_estimate, monte_carlo_work, exact_work):
    print(
        f"{calculation} - Monte Carlo: {monte_carlo_work:,} trials, "
        f"estimated {format_duration(monte_carlo_estimate)}"
    )
    print(
        f"{calculation} - Exact:       {exact_work:,} outcomes, "
        f"estimated {format_duration(exact_estimate)}"
    )
    while True:
        choice = input(
            f"Choose a method for {calculation}: [m]onte Carlo, [e]xact, or [q]uit: "
        ).strip().lower()
        if choice in ("m", "monte carlo"):
            return "monte-carlo"
        if choice in ("e", "exact"):
            return "exact"
        if choice in ("q", "quit"):
            raise SystemExit("Calculation cancelled.")
        print("Enter m, e, or q.")


def select_calculation_methods(explicit_method, estimates):
    if explicit_method:
        return {calculation: explicit_method for calculation in estimates}
    if all(details["exact_estimate"] <= 1 for details in estimates.values()):
        return {calculation: "exact" for calculation in estimates}
    return {
        calculation: prompt_for_method(
            calculation,
            details["monte_carlo_estimate"],
            details["exact_estimate"],
            details["monte_carlo_work"],
            details["exact_work"],
        )
        for calculation, details in estimates.items()
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--season", help="Season ID (defaults to the bowl-data index's default season).")
    parser.add_argument(
        "--method",
        choices=("monte-carlo", "exact"),
        help="Skip prompts and use this method for both calculations.",
    )
    parser.add_argument(
        "--simulations",
        type=int,
        default=DEFAULT_SIMULATIONS,
        help=f"Monte Carlo trials (default: {DEFAULT_SIMULATIONS:,}).",
    )
    parser.add_argument("--seed", type=int, default=2026, help="Monte Carlo random seed (default: 2026).")
    parser.add_argument("--season-index", type=Path, default=DEFAULT_SEASON_INDEX, help=argparse.SUPPRESS)
    parser.add_argument("--win-chances", type=Path, help=argparse.SUPPRESS)
    args = parser.parse_args()

    if args.simulations < 1:
        parser.error("--simulations must be greater than zero.")

    index = json.loads(args.season_index.read_text(encoding="utf-8"))
    season_id = args.season or index["defaultSeason"]
    season_file = next((entry["file"] for entry in index["seasons"] if entry["id"] == season_id), None)
    if season_file is None:
        parser.error(f"Season {season_id!r} is not listed in {args.season_index}.")
    win_chances_path = args.win_chances or DEFAULT_WIN_CHANCES_DIR / f"{season_id}.json"

    season_path = args.season_index.parent / season_file
    season = json.loads(season_path.read_text(encoding="utf-8"))
    if season.get("id") != season_id:
        raise ValueError(f"Season file {season_path} does not match season ID {season_id!r}.")
    if not season.get("hasPickSheets"):
        raise ValueError(f"Individual picks are not available for season {season_id}.")

    participants, base_scores, remaining = build_problem(season)
    remaining.sort(key=lambda item: item[0]["number"])
    game_options = [increments for _, increments in remaining]
    before_game = min(game["number"] for game, _ in remaining)
    outcomes = 1 << len(remaining)
    print(
        f"{season['label']}: {len(remaining)} unplayed games "
        f"({outcomes:,} possible outcome combinations); calculating before game {before_game}."
    )

    benchmark_trials = min(BENCHMARK_TRIALS, args.simulations)
    started = time.perf_counter()
    monte_carlo_counts(base_scores, game_options, benchmark_trials, args.seed)
    monte_carlo_win_chances_benchmark = time.perf_counter() - started

    started = time.perf_counter()
    future_options = game_options[1:]
    for increments in game_options[0]:
        scenario_scores = scores_after_outcome(base_scores, increments)
        monte_carlo_counts(scenario_scores, future_options, benchmark_trials, args.seed)
    monte_carlo_rooting_guide_benchmark = time.perf_counter() - started
    monte_carlo_win_chances_estimate = estimate_duration(
        args.simulations, benchmark_trials, monte_carlo_win_chances_benchmark
    )
    monte_carlo_rooting_guide_estimate = estimate_duration(
        args.simulations * 2,
        benchmark_trials * 2,
        monte_carlo_rooting_guide_benchmark,
    )

    benchmark_outcomes = min(BENCHMARK_OUTCOMES, outcomes)
    started = time.perf_counter()
    exact_counts(base_scores, game_options, benchmark_outcomes)
    exact_win_chances_benchmark = time.perf_counter() - started

    rooting_branch_outcomes = outcomes // 2
    benchmark_branch_outcomes = min(BENCHMARK_OUTCOMES, rooting_branch_outcomes)
    started = time.perf_counter()
    for increments in game_options[0]:
        scenario_scores = scores_after_outcome(base_scores, increments)
        exact_counts(scenario_scores, future_options, benchmark_branch_outcomes)
    exact_rooting_guide_benchmark = time.perf_counter() - started
    exact_win_chances_estimate = estimate_duration(
        outcomes, benchmark_outcomes, exact_win_chances_benchmark
    )
    exact_rooting_guide_estimate = estimate_duration(
        rooting_branch_outcomes * 2,
        benchmark_branch_outcomes * 2,
        exact_rooting_guide_benchmark,
    )

    calculations = {
        "Win chances": {
            "monte_carlo_estimate": monte_carlo_win_chances_estimate,
            "exact_estimate": exact_win_chances_estimate,
            "monte_carlo_work": args.simulations,
            "exact_work": outcomes,
        },
        "Rooting guide": {
            "monte_carlo_estimate": monte_carlo_rooting_guide_estimate,
            "exact_estimate": exact_rooting_guide_estimate,
            "monte_carlo_work": args.simulations * 2,
            "exact_work": rooting_branch_outcomes * 2,
        },
    }
    methods = select_calculation_methods(args.method, calculations)
    win_chance_method = methods["Win chances"]
    rooting_guide_method = methods["Rooting guide"]

    if win_chance_method == "monte-carlo":
        counts, ties = monte_carlo_counts(base_scores, game_options, args.simulations, args.seed)
        denominator = args.simulations
    else:
        counts, ties, denominator = exact_counts(base_scores, game_options)

    entries = {
        name: round(count / denominator * 100, 2)
        for name, count in zip(participants, counts)
    }
    tie_chance = round(ties / denominator * 100, 2)
    recommendations = rooting_recommendations(
        participants, base_scores, remaining, rooting_guide_method, args.simulations, args.seed
    )
    if win_chances_path.exists():
        win_chances = json.loads(win_chances_path.read_text(encoding="utf-8"))
        if win_chances.get("id") != season_id:
            raise ValueError(f"Win-chance file {win_chances_path} does not match season ID {season_id!r}.")
        checkpoints = win_chances.get("checkpoints")
        if not isinstance(checkpoints, list):
            raise ValueError(f"Win-chance file {win_chances_path} must contain a checkpoints list.")
    else:
        win_chances = {"id": season_id, "checkpoints": []}
        checkpoints = win_chances["checkpoints"]

    checkpoints[:] = [
        checkpoint for checkpoint in checkpoints
        if int(checkpoint["beforeGame"]) != before_game
    ]
    checkpoints.append({
        "beforeGame": before_game,
        "entries": entries,
        "tieChance": tie_chance,
    })
    checkpoints.sort(key=lambda checkpoint: int(checkpoint["beforeGame"]))
    win_chances["rootingGuide"] = {
        "beforeGame": before_game,
        "entries": recommendations,
    }
    win_chances_path.write_text(
        json.dumps(win_chances, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(
        f"Updated {win_chances_path} with {win_chance_method} win chances and "
        f"{rooting_guide_method} rooting recommendations before game {before_game}."
    )
    if win_chance_method == "exact":
        print(f"Win chances: evaluated all {denominator:,} possible outcomes.")
    else:
        print(f"Win chances: used {denominator:,} trials (seed {args.seed}).")
    rooting_work = calculations["Rooting guide"]
    if rooting_guide_method == "exact":
        print(f"Rooting guide: evaluated all {rooting_work['exact_work']:,} conditional outcomes.")
    else:
        print(
            f"Rooting guide: used {rooting_work['monte_carlo_work']:,} conditional trials "
            f"(seed {args.seed})."
        )


if __name__ == "__main__":
    try:
        main()
    except (OSError, json.JSONDecodeError, KeyError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        raise SystemExit(1) from error
