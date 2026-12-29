"""Local checks for shortcut account payloads. Run python3 -B -m unittest test_mix_check."""
import unittest

from zhixu.mix_check import check_mix


def fixture():
    folder = dict(kind="folder", id="f", parent="desk", group="常用", name="学习", icon="Folder", color=0, size="square")
    link = dict(kind="link", id="l", parent="f", group="资料", name="笔记", icon="Link", color=1, size="bar", url="https://example.org/")
    return dict(
        version=1, items=[folder, link], pins=["l"],
        prefs=dict(
            desk=dict(groups=["常用"], mode="mix", phone=dict(slots={"f": 2}, sizes={"f": "icon"}),
                      desktop=dict(xy={"f": dict(fraction=0, top=100)}, groupOrder=["常用"],
                                   boundsByTile={"f": dict(fraction=0.45, height=260, square=True)})),
            home=dict(groups=["快捷访问"], mode="one"),
            f=dict(groups=["资料"], desktop=dict(bounds=dict(x=10, y=10, w=500, h=360)),
                   phone=dict(bounds=dict(w=300, h=300, square=True))),
        ))


class TestMix(unittest.TestCase):
    def test_nested(self):
        data = fixture()
        check_mix(data)
        for i in range(1600):
            key = "folder" + str(i)
            data["prefs"][key] = dict(groups=["常用"])
            data["items"].append(dict(data["items"][0], id=key, parent="desk" if not i else "folder" + str(i-1)))
        data["items"][0]["parent"] = key
        check_mix(data)
        data["items"][2]["parent"] = "f"
        with self.assertRaises(ValueError):
            check_mix(data)

    def test_grid_sizes(self):
        data = fixture()
        desktop = data["prefs"]["desk"]["desktop"]
        desktop["xy"]["f"].update(rowIndex=3)
        desktop["boundsByTile"]["f"].update(rows=2, square=False)
        check_mix(data)

    def test_spacers(self):
        data = fixture()
        layout = data["prefs"]["desk"]["desktop"]
        spec = dict(group="常用", size="bar")
        layout["spacers"] = {"blank_01234567-89a": spec}
        check_mix(data)
        spec["size"] = "bad"
        with self.assertRaises(ValueError):
            check_mix(data)

    def test_malformed(self):
        for mutate in (
            lambda d: d.update(pins=["missing"]),
            lambda d: d["items"][0].update(id="l"),
            lambda d: d["items"][0].update(parent="l"),
            lambda d: d["items"][1].update(icon='x" onload="'),
            lambda d: d["items"][1].update(url="javascript:alert(1)"),
            lambda d: d["items"][1].update(url="https://user@example.org/"),
            lambda d: d["items"][1].update(url="https://example.org:90000/"),
            lambda d: d["items"][1].update(iconData="data:image/svg+xml;base64,AA=="),
            lambda d: d["items"][1].update(group="missing"),
            lambda d: d["prefs"]["f"]["phone"]["bounds"].update(w=-2),
            lambda d: d["prefs"]["desk"]["desktop"]["xy"]["f"].update(fraction=float("nan")),
            lambda d: d["prefs"]["desk"]["desktop"]["boundsByTile"]["f"].update(height=float("inf")),
            lambda d: d["prefs"]["desk"]["desktop"]["xy"]["f"].update(rowIndex=-1),
            lambda d: d["prefs"]["desk"]["desktop"]["boundsByTile"]["f"].update(rows=1.25),
            lambda d: d["prefs"]["desk"]["phone"]["slots"].update(f=True),
            lambda d: d["prefs"]["desk"]["phone"].update(photoData='url("x")'),
            lambda d: d["prefs"]["desk"].update(desktop={"__proto__": {}}),
        ):
            data = fixture()
            mutate(data)
            with self.assertRaises(ValueError):
                check_mix(data)


if __name__ == "__main__":
    unittest.main()
