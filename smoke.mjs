import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const url = process.argv[2];
const server = url
	? null
	: await preview({ base: "/BioRad/", preview: { host: "127.0.0.1" } });
const browser = await chromium.launch({
	args: ["--enable-unsafe-swiftshader"],
});
try {
	const page = await browser.newPage({
		locale: "en-US",
		viewport: { width: 1380, height: 960 },
	});
	page.setDefaultTimeout(12000);
	const errors = [];
	page.on("pageerror", (e) => {
		console.error(e);
		errors.push(e);
	});
	page.on("console", (m) => {
		if (m.type() === "error") console.error(m.text());
	});
	await page.goto(url || server.resolvedUrls.local[0]);
	const ready = () => page.waitForSelector(".intro button:enabled");
	await ready();
	await page.waitForTimeout(500);
	await page.screenshot({ path: "dist/../preview.png" });
	for (const lang of ["ja", "ko", "zh-Hant", "en", "auto"]) {
		await page.locator("nav select").selectOption(lang);
		await page.waitForFunction(
			(l) => document.documentElement.lang === l,
			lang === "auto" ? "en" : lang,
		);
	}
	await page.getByText("Flat panel", { exact: true }).first().click();
	await page.locator("aside select").selectOption("1");
	await page.locator(".run").click();
	await ready();
	assert.match(await page.locator(".metrics").innerText(), /100.0/);
	await page.locator(".switch button").first().click();
	await page.locator("input").first().press("End");
	await page.locator(".run").click();
	await ready();
	await page.locator("summary").click();
	const download = page.waitForEvent("download");
	await page.locator(".intro button").click();
	assert.equal((await download).suggestedFilename(), "BioRad.json");
	await page.setViewportSize({ width: 375, height: 820 });
	await page.reload();
	await ready();
	assert(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	assert.deepEqual(errors, []);
	console.log("Smoke OK", page.url());
} finally {
	await browser.close();
	await server?.close();
}
