"""Regression cases for page-scoped checklists. No live accounts or storage."""
import unittest
from zhixu import check
from zhixu.store import seed


def task(key, parent="", **updates):
    return dict(id=key, parent=parent, title="整理本周笔记", note="", due="2028-02-29",
                important=False, folded=False, done=0) | updates


class TodoTests(unittest.TestCase):
    def setUp(self):
        self.home = seed()
        self.page = self.home["pages"][-1]

    def test_old_home_unchanged(self):
        check(self.home, False)
        self.assertNotIn("todos", self.page)

    def test_sibling_order_and_eight_levels(self):
        tasks = [task(str(n), str(n - 1) if n else "") for n in range(8)]
        self.page["todos"] = list(reversed(tasks))
        check(self.home, False)
        self.page["todos"].append(task("8", "7"))
        with self.assertRaises(ValueError):
            check(self.home, False)

    def test_reject_invalid_trees(self):
        for tasks in [[task("a","a")], [task("a","b"),task("b","a")], [task("a","missing")],
                      [task("a"),task("a")], [task("a",done=200),task("b","a")]]:
            self.page["todos"] = tasks
            with self.subTest(tasks=tasks), self.assertRaises(ValueError):
                check(self.home, False)

    def test_reject_invalid_fields(self):
        for updates in [dict(done=True), dict(done=-1), dict(important=1), dict(folded="true"),
                        dict(title="   "), dict(title="x"*181), dict(note="y"*5001),
                        dict(due="2026-02-29"), dict(due="20260710"), dict(due="2026-02-01T01:00"),
                        dict(due=None), dict(parent=2), dict(owner=3)]:
            self.page["todos"] = [task("a", **updates)]
            with self.subTest(fields=updates.keys()), self.assertRaises(ValueError):
                check(self.home, False)

    def test_same_ids_scoped_to_page_after_guest_append(self):
        self.page["todos"] = [task("a",due="")]
        self.home["pages"][0]["todos"] = [task("a"), task("b","a",done=400)]
        check(self.home, False)
