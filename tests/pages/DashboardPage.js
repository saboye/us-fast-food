class DashboardPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Header & title
    this.navBrand = page.locator('header nav strong');
    this.heading = page.locator('h1');
    this.navLinks = page.locator('header nav a');

    // Global filters
    this.stateSelect = page.locator('#state');
    this.brandSelect = page.locator('#brand');
    this.resetButton = page.locator('#reset');
    this.mapModeSelect = page.locator('#mode');

    // KPI & correlation
    this.statCards = page.locator('#stats article');
    this.pearsonTag = page.locator('#coef');
    this.storyText = page.locator('#story');
    this.scatterCircles = page.locator('#scatter circle');

    // ZIP code hotspots
    this.zipNote = page.locator('#zip-note');
    this.zipStatCards = page.locator('#zip-stats .mini-card');
    this.zipRows = page.locator('#zip-body tr');
    this.firstZipButton = page.locator('#zip-body tr button[data-zip]').first();

    // Chain co-location
    this.colocMetricSelect = page.locator('#coloc-metric');
    this.colocNote = page.locator('#coloc-note');
    this.colocRows = page.locator('#coloc-bars .coloc-row');
    this.colocStory = page.locator('#coloc-story');
    this.colocMatrix = page.locator('#coloc-matrix table.matrix');

    // State table & restaurant directory
    this.stateTableRows = page.locator('#body tr');
    this.directorySearchInput = page.locator('#query');
    this.directoryMatches = page.locator('#matches');
    this.directoryRows = page.locator('#directory tr');
    this.firstDirectoryLocateButton = page.locator('#directory tr button[data-index]').first();
    this.mapPopup = page.locator('#map .leaflet-popup-content');
    this.osmTileImages = page.locator('#map img.leaflet-tile');
  }

  async goto() {
    await this.page.goto('/');
    await this.heading.waitFor({ state: 'visible' });
  }

  getStatValue(label) {
    return this.statCards
      .filter({ has: this.page.locator('small', { hasText: label }) })
      .locator('b');
  }

  getZipStatValue(label) {
    return this.zipStatCards
      .filter({ has: this.page.locator('small', { hasText: label }) })
      .locator('b');
  }

  async selectState(stateCode) {
    await this.stateSelect.selectOption(stateCode);
  }

  async selectBrand(brandCode) {
    await this.brandSelect.selectOption(brandCode);
  }

  async selectMapMode(mode) {
    await this.mapModeSelect.selectOption(mode);
  }

  async selectColocationMetric(metric) {
    await this.colocMetricSelect.selectOption(metric);
  }

  async clickFirstZipHotspot() {
    const zip = (await this.firstZipButton.textContent()).trim();
    await this.firstZipButton.click();
    return zip;
  }

  async clickMatrixBrand(brandCode) {
    await this.colocMatrix
      .locator(`thead th button[data-brand="${brandCode}"]`)
      .click();
  }

  async searchDirectory(term) {
    await this.directorySearchInput.fill(term);
  }

  async clickFirstDirectoryLocate() {
    await this.firstDirectoryLocateButton.click();
  }

  async resetFilters() {
    await this.resetButton.click();
  }
}

module.exports = { DashboardPage };
