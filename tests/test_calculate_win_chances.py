import unittest
from unittest.mock import patch

from scripts.calculate_win_chances import (
    build_problem,
    exact_counts,
    rooting_recommendations,
    select_calculation_methods,
)


class CalculateWinChancesTests(unittest.TestCase):
    def test_exact_count_splits_outcomes_by_point_leader_inclusively(self):
        season = {
            "participants": [{"name": "Alice"}, {"name": "Bob"}],
            "games": [
                {
                    "number": 1,
                    "teams": ["A", "B"],
                    "picks": {
                        "Alice": {"team": "A", "points": 4},
                        "Bob": {"team": "B", "points": 2},
                    },
                }
            ],
        }
        participants, scores, remaining = build_problem(season)

        counts, ties, outcomes = exact_counts(scores, [game[1] for game in remaining])

        self.assertEqual(participants, ["Alice", "Bob"])
        self.assertEqual(outcomes, 2)
        self.assertEqual(counts, [1, 1])
        self.assertEqual(ties, 0)

    def test_all_entries_are_counted_when_every_outcome_is_tied(self):
        season = {
            "participants": [{"name": "Alice"}, {"name": "Bob"}],
            "games": [
                {
                    "number": 1,
                    "teams": ["A", "B"],
                    "picks": {
                        "Alice": {"team": "A", "points": 4},
                        "Bob": {"team": "A", "points": 4},
                    },
                }
            ],
        }
        _, scores, remaining = build_problem(season)

        counts, ties, outcomes = exact_counts(scores, [game[1] for game in remaining])

        self.assertEqual(counts, [outcomes, outcomes])
        self.assertEqual(ties, outcomes)

    def test_tie_chance_counts_only_outcomes_with_shared_top_score(self):
        counts, ties, outcomes = exact_counts(
            [0, 0],
            [
                [[1, 0], [0, 1]],
                [[1, 0], [0, 1]],
            ],
        )

        self.assertEqual(counts, [3, 3])
        self.assertEqual(ties, 2)
        self.assertEqual(outcomes, 4)

    def test_rooting_recommendations_prioritize_improved_win_chance(self):
        participants = ["Alice", "Bob"]
        game = {
            "number": 1,
            "teams": ["A", "B"],
            "picks": {
                "Alice": {"team": "A", "points": 5},
                "Bob": {"team": "A", "points": 20},
            },
        }
        remaining = [(game, [[5, 20], [0, 0]])]

        recommendations = rooting_recommendations(
            participants, [100, 90], remaining, "exact", 10, 2026
        )

        self.assertEqual(recommendations["Alice"]["team"], "B")
        self.assertEqual(recommendations["Bob"]["team"], "A")
        self.assertEqual(recommendations["Alice"]["reason"], "win-chance")

    def test_rooting_recommendations_support_monte_carlo(self):
        participants = ["Alice", "Bob"]
        game = {
            "number": 1,
            "teams": ["A", "B"],
            "picks": {
                "Alice": {"team": "A", "points": 5},
                "Bob": {"team": "A", "points": 20},
            },
        }
        remaining = [(game, [[5, 20], [0, 0]])]

        recommendations = rooting_recommendations(
            participants, [100, 90], remaining, "monte-carlo", 10, 2026
        )

        self.assertEqual(recommendations["Alice"]["team"], "B")

    def test_rooting_recommendations_use_pick_when_win_chances_are_equal(self):
        participants = ["Alice", "Bob"]
        game = {
            "number": 1,
            "teams": ["A", "B"],
            "picks": {
                "Alice": {"team": "A", "points": 9},
                "Bob": {"team": "A", "points": 2},
            },
        }
        remaining = [(game, [[9, 2], [0, 0]])]

        recommendations = rooting_recommendations(
            participants, [10, 0], remaining, "exact", 10, 2026
        )

        self.assertEqual(recommendations["Alice"]["team"], "A")
        self.assertEqual(recommendations["Alice"]["reason"], "points")
        self.assertEqual(recommendations["Alice"]["pointsIfWin"], 9)

    def test_calculation_methods_default_to_exact_when_both_are_fast(self):
        calculations = {
            "Win chances": {"exact_estimate": 0.5},
            "Rooting guide": {"exact_estimate": 1.0},
        }

        with patch("scripts.calculate_win_chances.prompt_for_method") as prompt:
            methods = select_calculation_methods(None, calculations)

        self.assertEqual(methods, {"Win chances": "exact", "Rooting guide": "exact"})
        prompt.assert_not_called()

    def test_calculation_methods_prompt_separately_when_either_is_slow(self):
        calculations = {
            "Win chances": {
                "monte_carlo_estimate": 2,
                "exact_estimate": 0.5,
                "monte_carlo_work": 100_000,
                "exact_work": 256,
            },
            "Rooting guide": {
                "monte_carlo_estimate": 3,
                "exact_estimate": 1.1,
                "monte_carlo_work": 200_000,
                "exact_work": 256,
            },
        }

        with patch(
            "scripts.calculate_win_chances.prompt_for_method",
            side_effect=["monte-carlo", "exact"],
        ) as prompt:
            methods = select_calculation_methods(None, calculations)

        self.assertEqual(methods, {"Win chances": "monte-carlo", "Rooting guide": "exact"})
        self.assertEqual(prompt.call_count, 2)

    def test_explicit_method_applies_to_both_calculations(self):
        calculations = {
            "Win chances": {"exact_estimate": 2},
            "Rooting guide": {"exact_estimate": 3},
        }

        with patch("scripts.calculate_win_chances.prompt_for_method") as prompt:
            methods = select_calculation_methods("monte-carlo", calculations)

        self.assertEqual(methods, {"Win chances": "monte-carlo", "Rooting guide": "monte-carlo"})
        prompt.assert_not_called()

    def test_completed_games_contribute_to_existing_points(self):
        season = {
            "participants": [{"name": "Alice"}, {"name": "Bob"}],
            "games": [
                {
                    "number": 1,
                    "teams": ["A", "B"],
                    "winner": "A",
                    "picks": {
                        "Alice": {"team": "A", "points": 5},
                        "Bob": {"team": "B", "points": 7},
                    },
                },
                {
                    "number": 2,
                    "teams": ["C", "D"],
                    "picks": {
                        "Alice": {"team": "D", "points": 3},
                        "Bob": {"team": "C", "points": 6},
                    },
                },
            ],
        }
        _, scores, remaining = build_problem(season)

        self.assertEqual(scores, [5, 0])
        self.assertEqual(len(remaining), 1)


if __name__ == "__main__":
    unittest.main()
