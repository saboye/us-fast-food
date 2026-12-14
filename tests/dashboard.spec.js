const { test, expect } = require('@playwright/test');
const { DashboardPage } = require('./pages/DashboardPage');

test.describe("America's Fast Food Footprint Dashboard", () => {
  test('renders branding, dark gold theme, and national baseline metrics without errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await expect(page).toHaveTitle(/America’s Fast Food Footprint/);
    await expect(dashboard.navBrand).toContainText('America’s Fast Food Footprint');
    await expect(dashboard.heading).toHaveText('America’s Fast Food Footprint');

    await expect(dashboard.statCards).toHaveCount(4);
    await expect(dashboard.getStatValue('Listings')).toHaveText('49,999');
    await expect(dashboard.pearsonTag).toHaveText('Pearson r = 0.601');
    await expect(dashboard.scatterCircles).toHaveCount(51);
    await expect(dashboard.stateTableRows).toHaveCount(51);

    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bodyBg).toBe('rgb(13, 13, 13)');
    expect(errors).toEqual([]);
  });

  test('filters by state and chain, then resets back to national view', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await dashboard.selectState('CA');
    await expect(dashboard.getStatValue('Listings')).toHaveText('6,078');
    await expect(dashboard.zipNote).toContainText('California');

    await dashboard.selectBrand('INO');
    await expect(dashboard.getStatValue('Listings')).toHaveText('179');
    await expect(dashboard.colocNote).toContainText('In-N-Out');

    await dashboard.resetFilters();
    await expect(dashboard.stateSelect).toHaveValue('');
    await expect(dashboard.brandSelect).toHaveValue('');
    await expect(dashboard.getStatValue('Listings')).toHaveText('49,999');
  });

  test('displays ZIP code hotspots and updates chain co-location by metric', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await expect(dashboard.getZipStatValue('Covered ZIPs')).toHaveText('16,863');
    await expect(dashboard.getZipStatValue('Multi-chain ZIPs')).toHaveText('47.8%');
    await expect(dashboard.zipRows).toHaveCount(20);

    // Default co-location metric: Most shared ZIPs (Taco Bell + KFC leads)
    await expect(dashboard.colocRows.first()).toContainText('Taco Bell + KFC');
    await expect(dashboard.colocStory).toContainText('3,429 shared ZIP codes');

    // Switch metric to Strongest affinity (lift)
    await dashboard.selectColocationMetric('lift');
    await expect(dashboard.colocRows.first()).toContainText('Carl’s Jr. + In-N-Out');
    await expect(dashboard.colocStory).toContainText('co-location lift');

    // Clicking a ZIP hotspot filters the restaurant directory to that ZIP
    const clickedZip = await dashboard.clickFirstZipHotspot();
    await expect(dashboard.directorySearchInput).toHaveValue(clickedZip);
    await expect(dashboard.directoryMatches).toContainText('matches');
  });

  test('supports filtering from the co-location matrix and searching the directory', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await dashboard.clickMatrixBrand('TCB');
    await expect(dashboard.brandSelect).toHaveValue('TCB');
    await expect(dashboard.colocNote).toContainText('Taco Bell');

    await dashboard.searchDirectory('Miami');
    await expect(dashboard.directoryRows.first()).toContainText('Taco Bell');
    await expect(dashboard.directoryRows.first()).toContainText(/Miami/i);
  });

  test('loads OpenStreetMap tiles and link when clicking Locate in directory', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await dashboard.clickFirstDirectoryLocate();
    await expect(dashboard.mapModeSelect).toHaveValue('dots');
    await expect(dashboard.mapPopup).toBeVisible();
    await expect(dashboard.mapPopup.locator('a[href*="openstreetmap.org"]')).toBeVisible();
    await expect(dashboard.osmTileImages.first()).toHaveAttribute('src', /tile\.openstreetmap\.org/);
  });
});
