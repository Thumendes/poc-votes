import { chromium } from "playwright";

export async function registerVote(vote: string) {
  const browser = await chromium.launch({ headless: false, slowMo: 5000 });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(`${process.env.APP_URL}`);

  await page.locator("input#vote").fill(vote);
  await page.click("button[type='submit']");

  await page.close();
  await context.close();
  await browser.close();
}
