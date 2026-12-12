## Gallipoli ID update

<!-- Open this template with ?template=gallipoli-id.md on the compare URL. -->

- **Gallipoli ID:** `GID-XX` (the next free number, no leading zeros)
- **Profile:** `https://gallipoli.xyz/id/<username>/`
- **Change:** [ ] Profile details  [ ] New evidence

### Checklist
- [ ] I followed the reference profile `k4yra` (GID-2) in `src/data/gallipoliIds.ts`.
- [ ] I changed only my own profile (and my photo in `public/img/` if needed).
- [ ] I added my GitHub username to `github` (without @ or URL), so my GitHub and Gallipoli contributions links appear.
- [ ] Every evidence item links to public proof: a Gallipoli article or event page, or an `https://` link anyone can open.
- [ ] CVE evidence links to cve.org, nvd.nist.gov, cveawg.mitre.org or a GitHub security advisory.
- [ ] New external evidence is marked `status: 'pending'`. Only a reviewer sets `verified`, `verifiedBy` and `verificationPrUrl`.
- [ ] `npm run build` and `npm run check:build` pass.

### For the reviewer
Open every proof link and confirm it shows what the evidence claims. Then set `status: 'verified'`, add your name to `verifiedBy` and this pull request's URL to `verificationPrUrl` before merging.
Articles and events on the Gallipoli site are matched to the member's `authorName` during the build: check only that the skills listed fit the work.
