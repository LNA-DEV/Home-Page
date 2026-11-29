/* One page per theme, and nothing may report an error.
 *
 * `fix console error` is in the commit log; this is the layer that would have
 * found it. Aborted third-party requests are the network policy working, not a
 * failure, and the fixture already excludes them. */

import { test, expect } from "../support/fixtures";
import { ALLOW_COMPANION, mockCompanion, mockMapTiles } from "../support/network";

test.use({ net: { allow: ALLOW_COMPANION } });

const PAGES: Record<string, string> = {
  home: "/en/",
  "gallery-home": "/en/gallery/",
  "gallery-general": "/en/gallery/general/",
  "gallery-archive": "/en/gallery/archive/",
  "gallery-projects": "/en/gallery/projects/",
  "dex-home": "/en/gallery/dex/",
  "dex-species": "/en/gallery/dex/red-fox/",
  /* The {{< map >}} shortcode: six maps that draw the basemap on load. */
  "route-map": "/sv/posts/resa/sverige/2024/",
  "models-home": "/en/gallery/models/",
  feed: "/en/feed/",
  gaming: "/en/gaming/",
  game: "/en/gaming/portal-2/",
  search: "/en/search/",
  about: "/en/lukas-nagel/",
};

for (const [theme, url] of Object.entries(PAGES)) {
  test(`${theme} reports no console error and no failed request`, async ({ page, probe }) => {
    await mockCompanion(page);
    await mockMapTiles(page);

    const res = await page.goto(url);
    expect(res?.status(), url).toBeLessThan(400);
    /* Best effort, and capped: without its own timeout a page that never goes
       idle under a full parallel run (Firefox, /gaming/) used up the whole test. */
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(400);

    expect(probe.pageErrors, `${url}\n${probe.pageErrors.join("\n")}`).toEqual([]);
    expect(probe.consoleErrors, `${url}\n${probe.consoleErrors.join("\n")}`).toEqual([]);
    expect(probe.failedRequests, `${url}\n${probe.failedRequests.join("\n")}`).toEqual([]);
  });
}
