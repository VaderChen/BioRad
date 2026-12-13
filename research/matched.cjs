const { settings, layout, radiator, evaluate } = require("./array.cjs");
const { verify } = require("./array-report.cjs");
const { spec } = require("./elytron.json");
const { controls, area, root, budget } = require("./foil.json");
const assert = require("node:assert/strict");
const rad = radiator(2, 64),
	fine = radiator(2, 128);
const data = controls.map((fin) => {
	const same = (r) =>
		evaluate(
			layout(r, fin.rows, fin.cols, fin.v, fin.l, {
				...settings,
				area,
				minVaporWall: fin.minVaporWall,
			}),
		);
	const z = same(rad),
		check = same(fine);
	verify(z);
	verify(check);
	assert.equal(z.n, fin.n);
	const results = z.results.map(({ watts, id }, i) => {
		assert(Math.abs(watts / check.results[i].watts - 1) < 0.0001);
		assert.equal(id, fin.results[i].id);
		return { watts, id, powerRatio: watts / fin.results[i].watts };
	});
	const black = spec.sigma * (root ** 4 - spec.space ** 4);
	const targets = [50, 100, 150, 200].map((gain) => {
		const demand = gain * fin.results[0].watts;
		const minArea = demand / (2 * black);
		return { gain, demand, minArea, maxKgM2: budget / minArea };
	});
	return { foil: fin.foil, n: z.n, total: z.total, results, targets };
});
if (process.argv.includes("--check")) {
	const saved = require("./matched.json");
	assert.equal(saved.length, data.length);
	for (const [i, z] of data.entries()) {
		assert.equal(z.foil, saved[i].foil);
		assert.equal(z.n, saved[i].n);
		assert(Math.abs(z.total - saved[i].total) < 1e-8);
		for (const [j, x] of z.results.entries()) {
			const y = saved[i].results[j];
			assert.equal(x.id, y.id);
			assert(
				Math.abs(x.watts - y.watts) < 1e-6 &&
					Math.abs(x.powerRatio - y.powerRatio) < 1e-7,
			);
			for (const k of Object.keys(z.targets[j]))
				assert(Math.abs(z.targets[j][k] - saved[i].targets[j][k]) < 1e-6);
		}
	}
	console.log("固定展開面積與黑體門檻驗算通過");
} else console.log(JSON.stringify(data, null, 2));
