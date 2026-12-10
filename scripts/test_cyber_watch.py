import importlib.util
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("cyber_watch", Path(__file__).with_name("update-cyber-watch.py"))
watch = importlib.util.module_from_spec(spec)
spec.loader.exec_module(watch)

NOW = datetime(2026, 12, 10, 18, tzinfo=timezone.utc)
DATE = "2026-12-10T12:00:00Z"


class CyberWatchTests(unittest.TestCase):
    def test_exact_cve_match_combines_advisories_without_merging_multi_cve_news(self):
        cve = "CVE-2026-1234"
        ghsa = "GHSA-1111-2222-3333"
        primary = watch.record("msrc", cve, "Vendor fix", "https://msrc.microsoft.com/item", DATE, "Vendor advisory published",
                               ids=[cve], fixed=True)
        kev = watch.record("kev", cve, "Exploited issue", "https://www.cisa.gov/item", DATE, "Added to KEV",
                           ids=[cve], confirmed=True)
        github = watch.record("github", ghsa, "Package issue", "https://github.com/advisories/first", DATE, "Advisory published",
                              ids=[ghsa, cve])
        article = watch.record("lobsters", "story", "Two fixes", "https://example.com/story", DATE, "Published",
                               "news", ids=[cve, "CVE-2026-2345"])
        events = watch.select_events([article, github, kev, primary])
        self.assertEqual(len(events), 2)
        event = next(event for event in events if event["confirmed"])
        self.assertTrue(event["fixed"])
        self.assertEqual(event["url"], primary["url"])
        self.assertEqual(len(event["updates"]), 3)

    def test_withdrawal_clears_patch_and_duplicate_fetches_do_not_add_updates(self):
        ghsa = "GHSA-1111-2222-3333"
        original = watch.record("github", ghsa, "Fix", "https://github.com/advisories/first", DATE, "Advisory published",
                                ids=[ghsa], fixed=True)
        withdrawn = watch.record("github", ghsa, "Fix", original["url"], "2026-12-10T16:00:00Z", "Advisory withdrawn",
                                 ids=[ghsa], withdrawn=True)
        [event] = watch.select_events([original, original, withdrawn])
        self.assertTrue(event["withdrawn"])
        self.assertFalse(event["fixed"])
        self.assertEqual(len(event["updates"]), 2)

    def test_msrc_uses_cve_revision_and_retains_document_watermark(self):
        cve = "CVE-2026-1234"
        index = {"value": [{"ID": "2026-Dec", "CurrentReleaseDate": DATE, "InitialReleaseDate": DATE}]}
        document = {
            "ProductTree": {"FullProductName": [{"ProductID": "1", "Value": "Product A"}]},
            "Vulnerability": [{
                "CVE": cve, "Title": {"Value": "Vendor alert"}, "ReleaseDate": "0001-01-01T00:00:00",
                "RevisionHistory": [{"Date": "2026-12-10T15:00:00Z"}],
                "Remediations": [{"Type": 2, "URL": "https://support.microsoft.com/article", "ProductID": ["1"]}],
            }],
        }
        with patch.object(watch, "json_source", side_effect=[(index, ""), (document, "")]) as fetch:
            updates, versions = watch.fetch_msrc(watch.timestamp("2026-12-01"), {})
            self.assertEqual(fetch.call_count, 2)
        self.assertEqual(updates[0]["at"], "2026-12-10T15:00:00+00:00")
        self.assertEqual(updates[0]["products"], ["Product A"])
        with patch.object(watch, "json_source", return_value=(index, "")) as fetch:
            self.assertEqual(watch.fetch_msrc(watch.timestamp("2026-12-01"), versions), ([], versions))
            self.assertEqual(fetch.call_count, 1)

    def test_partial_outage_preserves_records_and_marks_source_unavailable(self):
        item = watch.record("kev", "CVE-2026-1234", "Known issue", "https://www.cisa.gov/item",
                            DATE, "Added to KEV", ids=["CVE-2026-1234"], confirmed=True)
        previous = {"records": [item], "sources": {"kev": {"lastSuccessAt": DATE}}}
        with patch.object(watch, "fetch_kev", side_effect=TimeoutError), \
             patch.object(watch, "fetch_cloudflare", return_value=[]), \
             patch.object(watch, "fetch_github", return_value=[]), \
             patch.object(watch, "fetch_msrc", return_value=([], {})):
            snapshot, cache = watch.refresh({}, previous, NOW)
        self.assertEqual(cache["records"], [item])
        self.assertTrue(snapshot["events"][0]["confirmed"])
        sources = {source["id"]: source for source in snapshot["sources"]}
        self.assertFalse(sources["kev"]["ok"])
        self.assertEqual(sources["kev"]["lastSuccessAt"], DATE)
        self.assertTrue(sources["cloudflare"]["ok"])
        self.assertFalse(any(event["confirmed"] for event in snapshot["events"] if event["kind"] == "service"))


if __name__ == "__main__":
    unittest.main()
