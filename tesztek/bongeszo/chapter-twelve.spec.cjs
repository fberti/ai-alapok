const {test, expect} = require('@playwright/test');
const chapter = 'fejezetek/12-zh-2026.html';

test('A tizenkettedik fejezet hibaüzenet nélkül betölt, a feladatok és a megoldások látszanak', async ({page}) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(chapter);
  await expect(page.locator('h1')).toContainText('minden lépés leírva');
  await expect(page.locator('#tf26 > li')).toHaveCount(15);
  await expect(page.locator('#zh26-pontok tbody tr')).toHaveCount(11);
  for (const fig of await page.locator('.u-quote').all()) await expect(fig.locator('figcaption')).toContainText('Zh (2026. 12. 05.)');
  await expect(page.locator('#futes-levezetes tbody tr')).toHaveCount(4);
  await expect(page.locator('#z26-dfs-front')).toContainText('G3');
  await expect(page.locator('#z26-astar-front')).toContainText('G (18+0=18)');
  await expect(page.locator('#z26-ga-rangsor .u-row-hit')).toHaveCount(3);
  await expect(page.locator('#kviz-urlap fieldset')).toHaveCount(10);
  for (const d of await page.locator('details.u-practice, details.u-quiz-wrap').all()) expect(await d.getAttribute('open')).toBeNull();
  expect(errors).toEqual([]);
});

test('A kvíz kiértékel, és a hibás válaszhoz is magyarázatot ad', async ({page}) => {
  await page.goto(chapter);
  await page.locator('#kviz-lenyilo > summary').click();
  await page.locator('input[name="k1"][value="b"]').check();
  await page.locator('input[name="k2"][value="a"]').check();
  await page.locator('#kviz-urlap button[type="submit"]').click();
  await expect(page.locator('#kviz-eredmeny')).toContainText('10 kérdésből 2 megválaszolva, 1 helyes');
  await expect(page.locator('#kviz-urlap fieldset').nth(1).locator('.u-feedback')).toContainText('a helyes válasz: c');
});
