import importlib.util
import json
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("security_news", Path(__file__).with_name("update-security-news.py"))
news = importlib.util.module_from_spec(spec)
spec.loader.exec_module(news)


def article(url, hour=12):
    return {"title": url, "url": url, "publishedAt": f"2026-12-10T{hour:02d}:00:00+00:00"}


class SecurityNewsTests(unittest.TestCase):
    def test_selects_external_links_and_filters_sponsored_posts(self):
        def item(path, category, creator):
            return f"""
                <item><title>Title</title><link>{path}</link>
                <pubDate>Thu, 10 Dec 2026 10:00:00 GMT</pubDate>
                <category>{category}</category><dc:creator>{creator}</dc:creator></item>
            """

        feed = '<rss xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>' + "".join([
            item("https://example.com/security", "Security", "Editor"),
            item("https://example.com/advertisement", "Security", "Sponsored by Vendor"),
            item("https://example.com/software", "Software", "Editor"),
            item("https://lobste.rs/s/thread", "Security", "Editor"),
        ]) + "</channel></rss>"
        self.assertEqual([a["url"] for a in news.parse_feed(feed, "bleepingcomputer")], ["https://example.com/security"])

    def test_deduplicates_and_limits_publishers(self):
        first = article("https://www.example.com/post", 9)
        duplicate = article("http://example.com/post/?utm_source=feed#comment", 16)
        items = news.select_articles({
            "bleepingcomputer": [first],
            "lobsters": [duplicate, article("https://example.com/two", 14),
                         article("https://example.com/three", 13), article("https://another.example/news", 10)],
        })
        self.assertEqual([a["url"] for a in items], [
            "https://example.com/two", "https://example.com/three", "https://another.example/news",
        ])
        self.assertEqual(news.select_articles({
            "bleepingcomputer": [first], "lobsters": [duplicate],
        }), [first])

    def test_partial_outage_keeps_cached_feed_and_updates_other_feeds(self):
        previous_article = article("https://example.com/previous")
        new_article = article("https://another.example/new")
        previous = {"updatedAt": "2026-12-10T10:00:00+00:00", "feeds": {"ncsc": [previous_article]}}
        now = datetime(2026, 12, 10, 15, tzinfo=timezone.utc)

        with patch.object(news, "refresh_feed", side_effect=lambda key: [new_article] if key == "lobsters" else None), \
             patch.object(news, "download", side_effect=TimeoutError):
            snapshot = news.refresh(previous, now)

        self.assertEqual(snapshot["articles"], [previous_article, new_article])
        self.assertEqual(snapshot["updatedAt"], now.isoformat())
        self.assertIsNone(snapshot["alert"])

    def test_complete_outage_retains_article_timestamp_and_expires_old_alert(self):
        previous_article = article("https://example.com/previous")
        previous = {
            "updatedAt": "2026-12-10T10:00:00+00:00",
            "articles": [previous_article],
            "alert": {"dateAdded": "2026-11-20"},
        }
        with patch.object(news, "refresh_feed", return_value=None), \
             patch.object(news, "download", side_effect=TimeoutError):
            snapshot = news.refresh(previous, datetime(2026, 12, 10, 15, tzinfo=timezone.utc))
        self.assertEqual(snapshot["articles"], previous["articles"])
        self.assertEqual(snapshot["updatedAt"], previous["updatedAt"])
        self.assertIsNone(snapshot["alert"])

    def test_alert_uses_catalog_date_and_cve(self):
        entry = {"cveID": "CVE-2026-1234", "dateAdded": "2026-12-09", "vendorProject": "Vendor", "product": "Product"}
        today = datetime(2026, 12, 10).date()
        alert = news.select_alert(json.dumps({"vulnerabilities": [entry]}), today)
        self.assertEqual(alert["dateAdded"], entry["dateAdded"])
        self.assertTrue(alert["url"].endswith("?search_api_fulltext=CVE-2026-1234"))
        entry["dateAdded"] = "2026-11-01"
        self.assertIsNone(news.select_alert(json.dumps({"vulnerabilities": [entry]}), today))


if __name__ == "__main__":
    unittest.main()
