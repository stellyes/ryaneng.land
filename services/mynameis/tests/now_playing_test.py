# python tests/now_playing_test.py
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "now_playing"))
import index

item = {"name": "S", "artists": [{"name": "A", "uri": "x"}, {"name": "B", "uri": "y"}],
        "album": {"name": "Al", "images": [{"url": "big"}, {"url": "small"}]}, "external_urls": {"spotify": "u"}}
def ctx(kind):
    return {"type": kind, "uri": "y", "external_urls": {"spotify": "c"}}
base = {"title": "S", "artist": "A, B", "art": "small", "url": "u"}
assert index.shape(item, None) == {**base, "source": None}
index._api = lambda path: {"name": "Mix", "owner": {"display_name": "Me"}, "images": [{"url": "cover"}]}
for kind, name, author, art in (("album", "Al", None, None), ("artist", "B", None, None), ("playlist", "Mix", "Me", "cover")):
    assert index.shape(item, ctx(kind))["source"] == {"type": kind, "name": name, "author": author, "art": art, "url": "c"}
def refused(path):
    raise OSError("404")
index._api = refused
assert index.shape(item, ctx("playlist"))["source"] == {"type": "playlist", "name": None, "author": None, "art": None, "url": "c"}
assert index.shape(item, ctx("collection"))["source"] is None

replies = {"currently-playing": {"is_playing": True, "item": item},
           "recently-played?limit=1": {"items": [{"track": item, "played_at": "T", "context": None}]}}
index._player = replies.get
assert index.track() == {"playing": True, **base, "source": None}
for idle in (None, {"is_playing": False, "item": item}):
    replies["currently-playing"] = idle
    assert index.track() == {"playing": False, "playedAt": "T", **base, "source": None}
replies["recently-played?limit=1"] = {"items": []}
assert index.track() == {"playing": False}

def boom(path):
    raise OSError("secret detail")
index._player = boom
assert json.loads(index.handler({}, None)["body"]) == {"playing": False}
print("ok")
