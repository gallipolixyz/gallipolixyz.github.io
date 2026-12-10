"""Refresh the static homepage's security news and advisory snapshot."""

import argparse
import json
import re
import sys
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import parse_qsl, urlsplit
from xml.etree import ElementTree

# Publisher feeds precede the community feed so their metadata wins on duplicates.
FEEDS = {
    "bleepingcomputer": "https://www.bleepingcomputer.com/feed/",
    "trailofbits": "https://blog.trailofbits.com/feed/",
    "ncsc": "https://www.ncsc.gov.uk/api/1/services/v1/news-rss-feed.xml",
    "lobsters": "https://lobste.rs/t/security.rss",
}
KEV_URL = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
KEV_CATALOG = "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
SNAPSHOT = Path(__file__).resolve().parents[1] / "src/data/security-news.json"


def publisher(url):
    return (urlsplit(url).hostname or "").rstrip(".").removeprefix("www.")


def external_article(url):
    try:
        parts = urlsplit(url)
        hostname = publisher(url)
        return (
            parts.scheme in ("https", "http")
            and hostname
            and parts.username is None
            and parts.password is None
            and hostname != "lobste.rs"
            and not hostname.endswith(".lobste.rs")
            and not any(character.isspace() or ord(character) < 32 for character in url)
            and "\\" not in url
        )
    except ValueError:
        return False


def article_key(url):
    parts = urlsplit(url)
    query = tuple(sorted(
        (key, value) for key, value in parse_qsl(parts.query, keep_blank_values=True)
        if not key.lower().startswith("utm_") and key.lower() not in ("fbclid", "gclid")
    ))
    return publisher(url), parts.path.rstrip("/"), query


def parse_feed(content, source):
    articles = []
    for entry in ElementTree.fromstring(content).findall("./channel/item"):
        url = entry.findtext("link", "").strip()
        title = " ".join(entry.findtext("title", "").split())
        if not title or not external_article(url):
            continue
        if source == "bleepingcomputer":
            categories = {element.text.strip().casefold() for element in entry.findall("category") if element.text}
            creator = entry.findtext("{http://purl.org/dc/elements/1.1/}creator", "").strip().casefold()
            if "security" not in categories or "sponsor" in creator or any("sponsor" in tag for tag in categories):
                continue
        try:
            published = parsedate_to_datetime(entry.findtext("pubDate", ""))
            if published.tzinfo is None:
                continue
            published_at = published.astimezone(timezone.utc).isoformat()
        except (ValueError, OverflowError):
            continue
        articles.append({"title": title, "url": url, "publishedAt": published_at})
    if not articles:
        raise ValueError("Feed did not contain any eligible articles")
    return articles[:30]


def select_articles(feeds):
    unique = {}
    for source in FEEDS:
        for article in feeds.get(source, []):
            unique.setdefault(article_key(article["url"]), article)

    counts = Counter()
    selected = []
    for article in sorted(unique.values(), key=lambda item: item["publishedAt"], reverse=True):
        host = publisher(article["url"])
        if counts[host] == 2:
            continue
        counts[host] += 1
        selected.append(article)
        if len(selected) == 6:
            break
    return selected


def select_alert(content, today):
    entries = json.loads(content)["vulnerabilities"]
    for entry in sorted(entries, key=lambda item: item["dateAdded"], reverse=True):
        cve = entry["cveID"]
        added = date.fromisoformat(entry["dateAdded"])
        if re.fullmatch(r"CVE-\d{4}-\d{4,}", cve) and today - timedelta(days=14) <= added <= today:
            return {
                "title": f'{entry["vendorProject"]} {entry["product"]} · {cve}',
                "url": f"{KEV_CATALOG}?search_api_fulltext={cve}",
                "dateAdded": added.isoformat(),
            }
    return None


def download(url):
    request = urllib.request.Request(
        url, headers={"User-Agent": "GallipoliSecurityNews/1.0 (+https://gallipoli.xyz/)"}
    )
    with urllib.request.urlopen(request, timeout=15) as response:
        content = response.read(5_000_001)
    if len(content) > 5_000_000:
        raise ValueError("Response exceeds the maximum size")
    return content


def refresh_feed(source):
    try:
        return parse_feed(download(FEEDS[source]), source)
    except (OSError, ValueError, ElementTree.ParseError) as error:
        print(f"Security news refresh failed for {source}: {error}", file=sys.stderr)
        return None


def read_snapshot(path):
    if path:
        try:
            snapshot = json.loads(path.read_text(encoding="utf-8"))
            if snapshot.get("articles"):
                return snapshot
        except (OSError, ValueError, AttributeError):
            pass
    return {}


def refresh(previous, now):
    with ThreadPoolExecutor() as pool:
        results = dict(zip(FEEDS, pool.map(refresh_feed, FEEDS)))

    feeds = previous.get("feeds", {}).copy()
    if not feeds and previous.get("articles"):
        feeds["lobsters"] = previous["articles"]
    feeds.update({source: articles for source, articles in results.items() if articles is not None})
    updated_at = now.isoformat() if any(results.values()) else previous.get("updatedAt", now.isoformat())

    try:
        alert = select_alert(download(KEV_URL), now.date())
    except (OSError, ValueError, TypeError, KeyError) as error:
        print(f"CISA KEV refresh failed: {error}", file=sys.stderr)
        alert = previous.get("alert")
        if alert and date.fromisoformat(alert["dateAdded"]) < now.date() - timedelta(days=14):
            alert = None

    source_status = {
        source: {
            "lastSuccessAt": now.isoformat() if results[source] else previous.get("sourceStatus", {}).get(source, {}).get("lastSuccessAt"),
            "ok": results[source] is not None,
        }
        for source in FEEDS
    }
    return {
        "updatedAt": updated_at, "articles": select_articles(feeds), "alert": alert,
        "feeds": feeds, "sourceStatus": source_status,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--previous", type=Path)
    args = parser.parse_args()
    previous = read_snapshot(args.previous) or read_snapshot(SNAPSHOT)
    snapshot = refresh(previous, datetime.now(timezone.utc))
    if not snapshot["articles"]:
        raise SystemExit("No usable security news snapshot")
    temporary = SNAPSHOT.with_suffix(".tmp")
    temporary.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(SNAPSHOT)


if __name__ == "__main__":
    main()
