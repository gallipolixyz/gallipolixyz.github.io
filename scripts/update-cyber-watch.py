"""Build Cyber Watch's bounded public snapshot from publisher and advisory data."""

import argparse
import hashlib
import importlib.util
import json
import os
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode

spec = importlib.util.spec_from_file_location("security_news", Path(__file__).with_name("update-security-news.py"))
news = importlib.util.module_from_spec(spec)
spec.loader.exec_module(news)

DATA = Path(__file__).resolve().parents[1] / "src/data"
MSRC = "https://api.msrc.microsoft.com/cvrf/v3.0"
CLOUDFLARE = "https://www.cloudflarestatus.com/api/v2/incidents.json"
GHSA = "https://api.github.com/advisories"
CVE = re.compile(r"CVE-\d{4}-\d{4,}", re.IGNORECASE)
SOURCES = {
    "bleepingcomputer": "BleepingComputer", "trailofbits": "Trail of Bits",
    "ncsc": "UK NCSC", "lobsters": "Community discovery", "kev": "CISA KEV",
    "github": "GitHub Advisory Database", "msrc": "Microsoft MSRC", "cloudflare": "Cloudflare Status",
}
WINDOW = timedelta(days=30)
MAX_RECORDS = 6000


def timestamp(value):
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt.astimezone(timezone.utc)


def json_source(url, limit=5_000_000, token=None):
    headers = {"Accept": "application/json", "User-Agent": "GallipoliCyberWatch/1.0 (+https://gallipoli.xyz/)"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(request, timeout=25) as response:
        payload = response.read(limit + 1)
        if len(payload) > limit:
            raise ValueError("JSON response too large")
        return json.loads(payload), response.headers.get("Link", "")


def record(source, key, title, url, at, label, kind="advisory", *, ids=(), products=(),
           details=(), confirmed=False, fixed=False, active=False, withdrawn=False):
    if not news.external_article(url):
        raise ValueError("Invalid source URL")
    return {
        "source": source, "key": key, "title": title.strip(), "url": url, "at": timestamp(at).isoformat(),
        "label": label, "kind": kind, "ids": list(dict.fromkeys(ids)), "products": list(dict.fromkeys(products)),
        "details": list(details), "confirmed": confirmed, "fixed": fixed, "active": active, "withdrawn": withdrawn,
    }


def label_list(values):
    return [value for value in dict.fromkeys(values) if value][:12]


def articles(snapshot):
    for source, entries in snapshot.get("feeds", {}).items():
        if source not in news.FEEDS:
            continue
        for article in entries:
            identifiers = label_list(CVE.findall(article["title"].upper()))
            host = news.publisher(article["url"])
            yield record(source, repr(news.article_key(article["url"])), article["title"], article["url"],
                         article["publishedAt"], "Published", "research" if host == "blog.trailofbits.com" else "news",
                         ids=identifiers)


def fetch_kev(cutoff):
    entries = json_source(news.KEV_URL)[0]["vulnerabilities"]
    for entry in entries:
        added = entry["dateAdded"]
        if timestamp(added) < cutoff or not CVE.fullmatch(entry["cveID"]):
            continue
        cve = entry["cveID"]
        yield record("kev", cve, entry["vulnerabilityName"], f"{news.KEV_CATALOG}?search_api_fulltext={cve}",
                     added, "Added to KEV", ids=[cve], products=[f'{entry["vendorProject"]} {entry["product"]}'],
                     confirmed=True)


def fetch_github(cutoff):
    # Fixed time window and bounded pagination keep catch-up runs predictable.
    params = urlencode({"type": "reviewed", "updated": f">={cutoff.date()}", "sort": "updated",
                        "direction": "desc", "per_page": 100})
    for page in range(1, 9):
        payload, links = json_source(f"{GHSA}?{params}&page={page}", token=os.environ.get("GITHUB_TOKEN"))
        for entry in payload:
            if not isinstance(entry, dict):
                raise ValueError("Invalid GitHub Advisory response")
            ghsa = entry["ghsa_id"]
            ids = [ghsa, *([entry["cve_id"]] if entry.get("cve_id") else [])]
            packages = entry.get("vulnerabilities", [])
            products = label_list(f'{p["package"]["ecosystem"]} · {p["package"]["name"]}' for p in packages)
            details = label_list(
                f'{p["package"]["name"]}: {p.get("vulnerable_version_range") or "range not supplied"}'
                + (f' → fixed in {p["first_patched_version"]}' if p.get("first_patched_version") else "")
                for p in packages
            )
            withdrawn = bool(entry.get("withdrawn_at"))
            fixed = bool(not withdrawn and any(p.get("first_patched_version") for p in packages))
            label = "Advisory withdrawn" if withdrawn else "Advisory published"
            yield record("github", ghsa, entry["summary"], entry["html_url"],
                         entry.get("withdrawn_at") or entry["published_at"], label, ids=ids, products=products,
                         details=details, fixed=fixed, withdrawn=withdrawn)
            if not withdrawn and entry["updated_at"] != entry["published_at"]:
                yield record("github", ghsa, entry["summary"], entry["html_url"], entry["updated_at"],
                             "Advisory updated", ids=ids, products=products, details=details, fixed=fixed)
        if 'rel="next"' not in links:
            return
    print("GitHub advisory bootstrap capped at 800 recently updated records", file=sys.stderr)


def fetch_msrc(cutoff, previous_documents):
    index = json_source(f"{MSRC}/updates")[0]["value"]
    versions = dict(previous_documents)
    # A bulk migration revised hundreds of historical index entries. Seed recent
    # bulletins only, then use the index watermark to detect later revisions.
    bootstrap = not previous_documents
    updates = []
    for item in sorted(index, key=lambda row: row["CurrentReleaseDate"], reverse=True):
        if timestamp(item["CurrentReleaseDate"]) < cutoff:
            continue
        document = item["ID"]
        if not re.fullmatch(r"[A-Za-z0-9-]+", document):
            continue
        version = item["CurrentReleaseDate"]
        versions[document] = version
        if previous_documents.get(document) == version:
            continue
        if bootstrap and timestamp(item["InitialReleaseDate"]) < cutoff - WINDOW:
            continue
        payload = json_source(f"{MSRC}/cvrf/{document}", limit=35_000_000)[0]
        names = {p["ProductID"]: p["Value"] for p in payload.get("ProductTree", {}).get("FullProductName", [])}
        for entry in payload.get("Vulnerability", []):
            cve = entry.get("CVE", "")
            if not CVE.fullmatch(cve):
                continue
            remediations = [r for r in entry.get("Remediations", []) if r.get("Type") == 2 and r.get("URL")]
            products = label_list(
                names.get(identifier, "") for r in remediations for identifier in r.get("ProductID", [])
            )
            original = f"https://msrc.microsoft.com/update-guide/vulnerability/{cve}"
            title = entry.get("Title", {}).get("Value") or cve
            revisions = sorted(entry.get("RevisionHistory", []), key=lambda revision: revision["Date"])
            for revision_index, revision in enumerate(revisions):
                if timestamp(revision["Date"]) >= cutoff:
                    label = "Vendor advisory published" if revision_index == 0 else "Vendor advisory updated"
                    updates.append(record("msrc", cve, title, original, revision["Date"], label, ids=[cve],
                                          products=products, fixed=bool(remediations) and revision_index == len(revisions) - 1))
    return updates, {item["ID"]: versions.get(item["ID"], item["CurrentReleaseDate"]) for item in index}


def fetch_cloudflare(cutoff):
    for entry in json_source(CLOUDFLARE)[0]["incidents"]:
        if timestamp(entry["updated_at"]) < cutoff:
            continue
        active = entry["status"] not in ("resolved", "postmortem")
        products = label_list(component["name"] for component in entry.get("components", []))
        for update in entry.get("incident_updates", []):
            status = update["status"].replace("_", " ").capitalize()
            yield record("cloudflare", entry["id"], entry["name"], entry["shortlink"],
                         update.get("display_at") or update["created_at"], status, "service", products=products,
                         active=active)


def canonical(record_item):
    return repr(news.article_key(record_item["url"]))


def select_events(records):
    # A shared official identifier links one-CVE records. Multi-CVE news stays browsable as a separate story.
    aliases = {}
    for item in records:
        if item["source"] != "github":
            continue
        cve_ids = [identifier for identifier in item["ids"] if CVE.fullmatch(identifier)]
        if len(cve_ids) == 1:
            aliases[item["key"]] = cve_ids[0]
    groups = {}
    unique = set()
    priority = {"msrc": 0, "github": 1, "kev": 2, "cloudflare": 3, "lobsters": 9}
    for item in sorted(records, key=lambda row: priority.get(row["source"], 4)):
        identifiers = item["ids"]
        cves = [identifier for identifier in identifiers if CVE.fullmatch(identifier)]
        update_key = (
            (canonical(item), item["label"]) if item["kind"] in ("news", "research")
            else (item["source"], item["key"], item["at"], item["label"])
        )
        if update_key in unique:
            continue
        unique.add(update_key)
        direct = item["source"] in ("msrc", "kev", "github")
        # A headline can mention a CVE without identifying it as the subject of the article.
        if direct:
            key = cves[0] if len(cves) == 1 else aliases.get(item["key"], item["key"])
        elif item["kind"] in ("news", "research") and len(cves) == 1 and cves[0] in groups:
            key = cves[0]
        else:
            key = f'{item["kind"]}:{canonical(item)}'
        groups.setdefault(key, []).append(item)

    events = []
    for key, entries in groups.items():
        updates = sorted(entries, key=lambda row: row["at"], reverse=True)
        latest = {}
        for update in updates:
            identity = (update["source"], update["key"]) if update["source"] == "github" else update["source"]
            latest.setdefault(identity, update)
        current = [update for update in latest.values() if not update["withdrawn"]]
        lead = min(current or updates, key=lambda row: priority.get(row["source"], 4))
        confirmed = any(update["confirmed"] for update in current)
        fixed = any(update["fixed"] for update in current)
        withdrawn = not any(update["kind"] == "advisory" for update in current) and any(update["withdrawn"] for update in latest.values())
        events.append({
            "id": hashlib.sha256(key.encode()).hexdigest()[:20], "title": lead["title"],
            "url": lead["url"], "publisher": news.publisher(lead["url"]), "kind": lead["kind"],
            "firstAt": updates[-1]["at"], "updatedAt": updates[0]["at"],
            "ids": label_list(identifier for update in updates for identifier in update["ids"]),
            "products": label_list(product for update in current for product in update["products"]),
            "details": label_list(detail for update in current for detail in update["details"]),
            "confirmed": confirmed, "fixed": fixed, "withdrawn": withdrawn, "active": lead["active"],
            "updates": [
                {"at": update["at"], "label": update["label"], "url": update["url"],
                 "publisher": news.publisher(update["url"])} for update in updates[:16]
            ],
        })
    return sorted(events, key=lambda event: event["updatedAt"], reverse=True)


def collect(retriever, key):
    try:
        return retriever()
    except (OSError, ValueError, TypeError, KeyError) as error:
        print(f"Cyber Watch source {key} failed: {error}", file=sys.stderr)
        return None


def refresh(snapshot, previous, now):
    cutoff = now - WINDOW
    github_last = previous.get("sources", {}).get("github", {}).get("lastSuccessAt")
    github_cutoff = max(cutoff, timestamp(github_last) - timedelta(days=1)) if github_last else cutoff
    with ThreadPoolExecutor() as pool:
        fetchers = {
            "kev": lambda: list(fetch_kev(cutoff)),
            "github": lambda: list(fetch_github(github_cutoff)),
            "msrc": lambda: fetch_msrc(cutoff, previous.get("msrcDocuments", {})),
            "cloudflare": lambda: list(fetch_cloudflare(cutoff)),
        }
        pending = {key: pool.submit(collect, fetcher, key) for key, fetcher in fetchers.items()}
        results = {key: pending[key].result() for key in fetchers}

    documents = previous.get("msrcDocuments", {})
    if results["msrc"] is not None:
        results["msrc"], documents = results["msrc"]
    status = snapshot.get("sourceStatus", {}).copy()
    old_status = previous.get("sources", {})
    for key, result in results.items():
        status[key] = {"ok": result is not None,
                       "lastSuccessAt": now.isoformat() if result is not None else old_status.get(key, {}).get("lastSuccessAt")}

    # The latest fetch replaces the same historical update instead of inventing a new event.
    identity = lambda row: (row["source"], row["key"], row["at"], row["label"])
    combined = {
        identity(row): row for row in [*previous.get("records", []), *articles(snapshot),
                                       *(row for result in results.values() if result is not None for row in result)]
        if cutoff <= timestamp(row["at"]) <= now
    }
    records = sorted(combined.values(), key=lambda row: row["at"], reverse=True)[:MAX_RECORDS]
    events = select_events(records)
    return {
        "version": 1, "publishedAt": now.isoformat(), "windowDays": WINDOW.days,
        "sources": [{"id": key, "label": label, **status.get(key, {"ok": False, "lastSuccessAt": None})}
                    for key, label in SOURCES.items()],
        "events": events,
    }, {"records": records, "msrcDocuments": documents, "sources": status}


def write_json(path, data):
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    temporary.replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--previous", type=Path)
    args = parser.parse_args()
    snapshot = news.read_snapshot(DATA / "security-news.json")
    previous = {}
    if args.previous:
        try:
            previous = json.loads(args.previous.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            pass
    if not previous:
        try:
            previous = json.loads((DATA / "cyber-watch-cache.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            pass
    public, cache = refresh(snapshot, previous, datetime.now(timezone.utc))
    write_json(DATA / "cyber-watch.json", public)
    write_json(DATA / "cyber-watch-cache.json", cache)


if __name__ == "__main__":
    main()
