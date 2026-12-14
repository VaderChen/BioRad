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
	const context = await browser.newContext({
		locale: "en-US",
		viewport: { width: 1380, height: 960 },
	});
	const page = await context.newPage();
	page.setDefaultTimeout(12000);
	if (server) {
		const origin = new URL(server.resolvedUrls.local[0]).origin;
		await page
			.context()
			.route(/^https?:/, (route) =>
				new URL(route.request().url()).origin === origin
					? route.continue()
					: route.abort(),
			);
	}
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
	for (const i of ["1", "2", "3", "0"]) {
		await page.locator(".study select").selectOption(i);
		await page.waitForSelector(".study tbody");
	}
	assert.match(await page.locator(".study").innerText(), /191\.02/);
	await page.locator("canvas").press("ArrowLeft");
	await page.screenshot({ path: "/tmp/biorad-demo-preview.png" });
	for (const lang of ["ja", "ko", "zh-Hant", "en", "auto"]) {
		await page.locator("nav select").selectOption(lang);
		assert.equal(await page.locator("#geometry").count(), 1);
		const control = page.locator("#foil-gauge");
		assert.equal(await control.inputValue(), "100");
		assert.equal(await page.locator("#foil output").innerText(), "5.21×");
		const furl = page.locator("#furl");
		await furl.locator("summary").click();
		await furl.locator("select").first().selectOption("both");
		for (const [g, v] of [
			["100", "9.402×"],
			["50", "6.314×"],
			["10", "2.522×"],
		]) {
			await furl.locator("select").last().selectOption(g);
			assert.equal(await furl.locator("strong").innerText(), v);
		}
		assert.equal(await furl.locator("tbody tr").count(), 4);
		await furl.locator("select").first().selectOption("bothlight");
		assert.equal(await furl.locator("strong").innerText(), "2.231×");
		await furl.locator("summary").click();
		const artery = page.locator("#artery");
		await artery.locator("summary").click();
		for (const [id, n, nom, worst, matched] of [
			["stock1", 5, "7.861×", "7.572×", "7.837×"],
			["both1", 5, "10.816×", "10.476×", "8.667×"],
			["both2", 7, "10.439×", "10.115×", "8.365×"],
		]) {
			await artery.locator("select").first().selectOption(id);
			await artery.locator("select").last().selectOption("7");
			assert.equal(await artery.locator("svg circle").count(), n);
			assert.deepEqual(await artery.locator("strong").allInnerTexts(), [
				nom,
				worst,
				matched,
			]);
			if (id === "both1")
				assert.deepEqual(await artery.locator("b").allInnerTexts(), [
					"5.821×",
					"2.326×",
				]);
			await artery.locator("select").last().selectOption("0");
			assert.equal(await artery.locator("strong").first().innerText(), worst);
		}
		await artery.locator("summary").click();
		const selective = page.locator("#selective");
		await selective.locator("summary").click();
		for (const [k, g, controlGain] of [
			["stretch", "10.167×", "8.385×"],
			["both", "10.308×", "8.305×"],
			["stock", "7.680×", "7.654×"],
		]) {
			await selective.locator("select").selectOption(k);
			assert.deepEqual(await selective.locator("strong").allInnerTexts(), [
				g,
				controlGain,
			]);
			assert.equal(await selective.locator("tbody tr").count(), 4);
		}
		await selective.locator("summary").click();
		const colony = page.locator("#colony");
		await colony.locator("summary").click();
		for (const [k, g, count] of [
			["pair1", "6.268×", 1],
			["pair8", "6.299×", 8],
			["uniform", "7.561×", 10],
			["taper", "7.573×", 10],
		]) {
			await colony.locator("select").selectOption(k);
			assert.equal(await colony.locator("strong").innerText(), g);
			assert.equal(
				await colony.locator('svg rect[fill="#ffb26a"]').count(),
				count,
			);
		}
		assert.match(await colony.innerText(), /20\.909/);
		await colony.locator("summary").click();
		const frond = page.locator("#frond");
		await frond.locator("summary").click();
		for (const [k, g] of [
			["uniform", "6.321×"],
			["rear", "5.675×"],
			["peak", "6.529×"],
		]) {
			await frond.locator("select").selectOption(k);
			assert.equal(await frond.locator("strong").innerText(), g);
		}
		assert.match(await frond.innerText(), /1\.032×/);
		await frond.locator("summary").click();
		const bifacial = page.locator("#bifacial");
		await bifacial.locator("summary").click();
		const range = bifacial.locator("input");
		for (const [key, g] of [
			["Home", "6.599×"],
			["End", "4.953×"],
			["ArrowLeft", "5.650×"],
			["ArrowLeft", "6.058×"],
		]) {
			await range.press(key);
			assert.equal(await bifacial.locator("strong").innerText(), g);
		}
		await bifacial.locator("summary").click();
		const loop = page.locator("#loop-study");
		await loop.locator("summary").click();
		for (const [k, g] of [
			["active", "5.643×"],
			["uniform", "5.692×"],
			["passive", "5.830×"],
		]) {
			await loop.locator("select").selectOption(k);
			assert.equal(await loop.locator("strong").innerText(), g);
			if (k === "active")
				assert.match(
					await loop.locator("table").innerText(),
					/24\.575[\s\S]*1\.667/,
				);
		}
		await loop.locator("summary").click();
		const study = page.locator("#zone-study");
		await study.locator("summary").click();
		for (const [k, g] of [
			["z1", "5.217×"],
			["z3", "5.230×"],
			["z2", "5.236×"],
		]) {
			await study.locator("select").selectOption(k);
			assert.equal(await study.locator("strong").innerText(), g);
		}
		assert.match(
			await study.locator("table").innerText(),
			/43\.47[\s\S]*86\.94[\s\S]*217\.35/,
		);
		await study.locator("summary").click();
		const areaToggle = page.locator('#foil input[type="checkbox"]');
		await areaToggle.check();
		assert.equal(await page.locator("#foil output").innerText(), "0.87×");
		await areaToggle.uncheck();
		await control.selectOption("5");
		assert.equal(await page.locator("#foil output").innerText(), "1.22×");
		await control.selectOption("2");
		await areaToggle.check();
		await page.locator("#foil [role=status]").waitFor();
		await areaToggle.uncheck();
		await control.selectOption("100");
		const scheme = page.locator("#vein-design");
		for (const [design, n] of [
			["margin", 48],
			["sameWick", 48],
			["mass", 52],
			["light", 44],
			["murray", 52],
			["power", 52],
		]) {
			await scheme.selectOption(design);
			assert.equal(await page.locator(".vein-plan g").count(), n);
		}
		assert.equal(await page.locator("#geometry optgroup").count(), 4);
		assert.equal(await page.locator("#geometry option").count(), 11);
		assert.equal(
			new Set(await page.locator("#geometry option").allTextContents()).size,
			11,
		);

		await page.waitForFunction(
			(l) => document.documentElement.lang === l,
			lang === "auto" ? "en" : lang,
		);
	}
	await page.locator('a[href="#math"]').click();
	await page.locator(".proof input").press("End");
	await page.waitForSelector(".proof output");
	assert.match(await page.locator(".proof").innerText(), /137.508/);
	await page.screenshot({
		path: "/tmp/biorad-math-preview.png",
		fullPage: true,
	});
	await page.locator('a[href="#demo"]').click();
	for (const name of [
		"rosette",
		"fan",
		"fractal",
		"spiral-aloe",
		"fern",
		"radial-needles",
		"ginkgo",
		"elytron",
		"butterfly",
	]) {
		await page.locator("#geometry").selectOption(name);
		await page.locator(".run").click();
		await ready();
		await page.locator('a[href="#math"]').click();
		await page.waitForSelector(".proof output");
		const proof = await page.locator(".proof").innerText();
		assert(
			proof.includes(
				name === "fractal"
					? "λ ="
					: name === "elytron"
						? "Gᵥ"
						: name === "fan" || name === "rosette"
							? "Ω ="
							: "n = u × v",
			),
		);
		await page.waitForTimeout(200);
		if (!process.env.CI)
			await page
				.locator(".view")
				.screenshot({ path: "/tmp/biorad-" + name + ".png" });
		await page.locator('a[href="#demo"]').click();
	}
	await page.locator("#geometry").selectOption("panel");
	await page.locator("#metal").selectOption("1");
	await page.locator("aside select").last().selectOption("2");
	await page.locator(".run").click();
	await ready();
	assert.match(await page.locator(".metrics").first().innerText(), /100.0/);
	await page.locator("#geometry").selectOption("spiral-tree");
	await page.locator("input").first().press("End");
	await page.locator(".run").click();
	await ready();
	await page.locator(".results details summary").nth(1).click();
	await page.locator("#fiber-density").press("ArrowRight");
	await page.locator("#fiber-length").press("ArrowRight");
	await page.locator("#fiber-diameter").press("ArrowRight");
	await page.locator(".future summary").first().click();
	await page.locator("#matrix").fill("test");
	const download = page.waitForEvent("download");
	await page.locator(".intro button").click();
	const file = await download;
	assert.equal(file.suggestedFilename(), "BioRad.json");
	const { readFile } = await import("node:fs/promises");
	const payload = JSON.parse(await readFile(await file.path(), "utf8"));
	const { geometrySI, selected, config, emissivity } = payload;
	assert.equal(payload.rootTemperatureC, 70);
	assert.equal(config.temp, 343.15);
	assert.equal(payload.rootTemperatureK, config.temp);
	assert.equal(payload.baseMaterial.name, "Cu C11000 H01");
	assert(selected.network.watts < selected.power);
	assert.equal(payload.research.includedInSolver, false);
	assert.equal(payload.research.parameters.matrix.value, "test");
	assert.equal(payload.fiberStudy.densityPerMM2, 26);
	assert.equal(payload.fiberStudy.lengthUm, 1001);
	assert.equal(payload.fiberStudy.diameterUm, 21);
	const effective = geometrySI.faces.reduce(
		(sum, f, i) =>
			sum + (((16 * f.a * f.b) / 3) * selected.clearCounts[i]) / 256,
		0,
	);
	assert(
		Math.abs(
			effective *
				emissivity *
				5.670374419e-8 *
				(config.temp ** 4 - 2.725 ** 4) -
				selected.power,
		) < 1e-7,
	);
	await page.locator('a[href="#math"]').click();
	assert(
		(await page.locator(".proof").innerText()).includes(
			selected.power.toFixed(3),
		),
	);
	await page.locator('a[href="#demo"]').click();
	await page.setViewportSize({ width: 375, height: 820 });
	await page.reload();
	await page.locator("nav select").selectOption("zh-Hant");
	await page.locator("#geometry").selectOption("elytron");
	await page.locator(".run").click();
	await ready();
	await page.waitForSelector(".cut");
	assert.equal(
		await page.locator("#geometry option:checked").innerText(),
		"甲蟲鞘翅",
	);
	await page.locator("#geometry").selectOption("butterfly");
	await page.locator(".run").click();
	await ready();
	assert(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	await page.locator('a[href="#math"]').click();
	await page.waitForSelector(".proof output");
	assert(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	await page.locator('a[href="#demo"]').click();
	const flow = page.locator(".return-panel");
	const root = page.locator("#root-temperature");
	assert.equal(await root.inputValue(), "70");
	for (const [key, c, w] of [
		["Home", 54, "402.51"],
		["End", 72, "484.16"],
		["ArrowLeft", 71, "479.37"],
		["ArrowLeft", 70, "474.62"],
	]) {
		await root.press(key);
		assert.equal(await root.inputValue(), String(c));
		await page.waitForSelector(".study tbody");
		assert(
			(await page.locator(".study tbody").innerText()).includes(
				(273.15 + c).toFixed(2),
			),
		);
		assert((await flow.innerText()).includes(w));
	}
	assert.match(await flow.innerText(), /104\.291/);
	const pump = flow.locator('input[type="checkbox"]');
	await pump.check();
	assert(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	if (!process.env.CI) await flow.screenshot({ path: "/tmp/ribs-panel.png" });
	assert.match(await flow.innerText(), /86\.107/);
	await flow.locator('input[type="range"]').first().press("End");
	await flow.locator("[role=status]").waitFor();
	await flow.locator("select").selectOption("3");
	await pump.uncheck();
	assert.match(await flow.innerText(), /102\.072/);
	const spine = await page.context().newPage();
	spine.on("pageerror", (e) => errors.push(e));
	await spine.setViewportSize({ width: 375, height: 800 });
	await spine.goto(await page.locator("#spine-link").evaluate((a) => a.href));
	for (const lang of ["auto", "zh-Hant", "ja", "ko", "en"]) {
		await spine.selectOption("#language", lang);
		assert.equal(await spine.locator("#plot button").count(), 128);
		assert.equal(await spine.innerText("#ratio"), "10.267×");
		assert(
			await spine.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
	}
	await spine.selectOption("#foil", "50");
	assert.equal(await spine.innerText("#ratio"), "6.884×");
	await spine.selectOption("#foil", "10");
	assert.equal(await spine.innerText("#ratio"), "2.746×");
	await spine.selectOption("#spec", "D");
	await spine.locator("#plot button").first().click();
	await spine.click("#worst");
	assert.equal(await spine.innerText("#ratio"), "2.750×");
	const [spineFile] = await Promise.all([
		spine.waitForEvent("download"),
		spine.click("#save"),
	]);
	const csv = await (await import("node:fs/promises")).readFile(
		await spineFile.path(),
		"utf8",
	);
	assert.equal(csv.trim().split("\n").length, 4097);
	await spine.close();
	await page.locator('nav a[href="#paper"]').click();
	await page.reload();
	for (const [lang, title] of [
		["zh-Hant", "論述"],
		["ja", "論文"],
		["ko", "논문"],
		["en", "Paper"],
	]) {
		await page.locator("nav select").selectOption(lang);
		assert.equal(await page.locator("nav .active").innerText(), title);
		assert.equal(await page.locator(".paper table").count(), 19);
		assert.match(
			await page.locator(".paper table").nth(17).innerText(),
			/10\.267×[\s\S]*2\.746×/,
		);
		assert.match(
			await page.locator(".paper table").nth(18).innerText(),
			/18\.480×[\s\S]*4\.940×/,
		);
		assert.match(
			await page.locator(".paper table").nth(16).innerText(),
			/9\.402×[\s\S]*2\.522×[\s\S]*2\.521×/,
		);
		assert.match(
			await page.locator(".paper table").nth(15).innerText(),
			/10\.476×[\s\S]*8\.667×/,
		);
		assert.match(
			await page.locator(".paper table").nth(6).innerText(),
			/4\.649×/,
		);
		assert.equal(await page.locator(".paper .equation").count(), 22);
		assert.match(
			await page.locator(".paper table").nth(3).innerText(),
			/10×[\s\S]*20×[\s\S]*50×/,
		);
		assert.match(
			await page.locator(".paper table").nth(8).innerText(),
			/5\.236×/,
		);
		assert.match(
			await page.locator(".paper table").nth(9).innerText(),
			/5\.688×[\s\S]*5\.686×[\s\S]*5\.665×/,
		);
		assert.match(
			await page.locator(".paper table").nth(10).innerText(),
			/5\.830×[\s\S]*5\.643×/,
		);
		assert.match(
			await page.locator(".paper table").nth(14).innerText(),
			/10\.167×[\s\S]*8\.385×/,
		);
		assert.match(
			await page.locator(".paper table").nth(13).innerText(),
			/7\.573×[\s\S]*6\.299×/,
		);
		assert.match(
			await page.locator(".paper table").nth(12).innerText(),
			/6\.529×[\s\S]*5\.675×/,
		);
		assert.match(
			await page.locator(".paper table").nth(11).innerText(),
			/6\.058×[\s\S]*4\.953×/,
		);
		assert.equal(await page.locator(".paper li a").count(), 16);
		assert.match(
			await page.locator(".paper table").nth(7).innerText(),
			/5\.208×/,
		);
		assert.match(
			await page.locator(".paper table").nth(5).innerText(),
			/54\.39×/,
		);
		assert.match(
			await page.locator(".paper table").nth(2).innerText(),
			/474\.62/,
		);
		assert(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		if (!process.env.CI && lang === "zh-Hant")
			await page.screenshot({ path: "/tmp/biorad-paper.png" });
	}
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.emulateMedia({ media: "print" });
	assert(await page.locator("header").isHidden());
	const pdf = await page.pdf({
		format: "A4",
		margin: { top: "15mm", bottom: "15mm", left: "16mm", right: "16mm" },
	});
	assert(pdf.length > 10000);
	await page.emulateMedia({ media: "screen" });
	await page.locator('a[href="#demo"]').click();
	await ready();
	assert.deepEqual(errors, []);
	console.log("Smoke OK", page.url());
} finally {
	await browser.close();
	await server?.close();
}
