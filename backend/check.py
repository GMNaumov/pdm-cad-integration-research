"""Compare the live reader API with the manuscript mounted by Compose."""
import json
import time
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import urlopen

BASE = "http://reader:8080"


def get(path):
    with urlopen(BASE + path, timeout=8) as response:
        return json.load(response)


def leaves(nodes):
    for node in nodes:
        if node["metadata"] is None:
            yield from leaves(node["children"])
        else:
            yield node


for attempt in range(30):
    try:
        tree = get("/api/docs")
        break
    except URLError:
        if attempt == 29:
            raise
        time.sleep(1)

docs = Path("/docs")
files = {path.relative_to(docs).with_suffix("").as_posix(): path for path in docs.rglob("*.md")}
nodes = list(leaves(tree))
assert files and sorted(n["slug"] for n in nodes) == sorted(files), "Дерево расходится с docs/"
sources = get("/api/links")
ids = {s["id"] for s in sources}
assert ids and len(ids) == len(sources), "Проверьте идентификаторы источников"
for node in nodes:
    doc = get("/api/docs/" + node["slug"])
    assert doc["metadata"] == node["metadata"] and doc["slug"] == node["slug"]
    assert set(doc["metadata"]["sources"]) <= ids
    raw = files[node["slug"]].read_text(encoding="utf-8-sig")
    assert doc["markdown"] == raw.split("\n---\n", 1)[1].strip(), node["slug"]

for query, topics, systems in [
    ("?topic=native", "native", None),
    ("?system=NX", None, "nx"),
    ("?topic=native&system=nx", "native", "nx"),
    ("?system=absent-test-system", None, "absent-test-system"),
]:
    expected = [s for s in sources if (not topics or topics in s["topics"])
                and (not systems or systems in s["systems"])]
    assert get("/api/links" + query) == expected, query

try:
    get("/api/docs/missing-test-document")
except HTTPError as error:
    assert error.code == 404
else:
    raise AssertionError("Ожидался HTTP 404")

print(f"OK: {len(nodes)} документов, {len(ids)} источников, фильтры и HTTP 404.")
