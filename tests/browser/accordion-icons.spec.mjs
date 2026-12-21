import {expect, test} from '@playwright/test';

async function expectIcon(button, name) {
  const image = await button.evaluate(async element => {
    const url = getComputedStyle(element).backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
    if (!url) return null;
    const icon = new Image();
    icon.src = url;
    await icon.decode();
    return new URL(url).pathname.split('/').pop();
  });
  expect(image).toBe(name);
}

for (const [theme, colorScheme, suffix] of [
  ['light', 'dark', ''],
  ['dark', 'light', '--white'],
  ['system', 'light', ''],
  ['system', 'dark', '--white'],
]) {
  test(`accordion icons follow state with ${theme} theme and ${colorScheme} system`, async ({page}) => {
    await page.emulateMedia({colorScheme});
    await page.goto(`/fixture/accordion-experiment.html?theme=${theme}&state=collapsed`);
    const button = page.getByRole('button', {name: 'Who can apply?'});
    await expectIcon(button, `add${suffix}.svg`);
    await button.hover();
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expectIcon(button, `remove${suffix}.svg`);
    await button.press('Space');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expectIcon(button, `add${suffix}.svg`);
  });
}
