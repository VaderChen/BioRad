const { settings, radiator, layout, evaluate } = require("./array.cjs");
const { limits } = require("./ceilings.cjs");
const { spec } = require("./elytron.json");
const ref = require("./gpu.json").rows.find((r) => r.source === settings.root);
const assert = require("node:assert/strict");
function compactBound(rad, n, area = 0.02) {
	// 深空等溫放寬。假設氣相無壓損，整片升到蒸發溫度。
	const limit = limits(rad.design, rad.part, 192)[0].watts;
	const resistance =
		(1 / settings.film + 1 / settings.contact + settings.plate / spec.k) / area;
	const qref = ref.results[0].baseline.watts;
	const flux = (t) =>
		(limit * (t ** 4 - spec.space ** 4)) / (spec.source ** 4 - spec.space ** 4);
	function bound(shade) {
		let lo = 0,
			hi = (ref.source - spec.space) / resistance;
		for (let i = 0; i < 70; i++) {
			const mid = (lo + hi) / 2;
			if (mid < n * (1 - shade) * flux(ref.source - mid * resistance)) lo = mid;
			else hi = mid;
		}
		return hi / qref;
	}
	return { area, clear: bound(0), shaded: bound(settings.shade) };
}
function verify(z) {
	assert(z.total <= settings.budget && z.usage <= 1 && z.fit);
	assert(
		Math.abs(z.total - Object.values(z.mass).reduce((s, x) => s + x, 0)) <
			1e-10,
	);
	for (const [i, x] of z.results.entries()) {
		assert(x.id === ref.results[i].id);
		assert(Math.abs(x.watts - z.n * x.mdot * (x.latent + x.sensible)) < 1e-6);
		assert(
			x.tev < settings.root &&
				x.tin < x.tev &&
				x.tc < x.tin &&
				x.returnK < x.tc,
		);
		assert(
			x.headroom > 0 &&
				x.capUse <= 1 - settings.reserve &&
				x.wickUse <= 1 - settings.reserve,
		);
		assert(x.subcoolFraction > 0 && x.subcoolFraction < 1);
		assert(Math.abs(x.ratio * ref.results[i].baseline.watts - x.watts) < 1e-6);
	}
}
function search(index) {
	const coarse = radiator(index, 16),
		fine = radiator(index, 64);
	let tried = 0,
		pool = [];
	for (const area of [0.14, 0.16, 0.18, 0.2, 0.22])
		for (let rows = 1; rows <= 18; rows++)
			for (let cols = 1; cols <= 4; cols++)
				for (const v of [7, 9, 10, 11, 12, 13, 14, 15, 16, 18])
					for (const l of [0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1, 1.1]) {
						tried++;
						const z = evaluate(
							layout(coarse, rows, cols, v, l, { ...settings, area }),
						);
						if (z) pool.push({ ...z, area });
					}
	const byGain = (a, b) => b.gain - a.gain || a.total - b.total;
	function refine(y) {
		if (!y) return null;
		const run = (rad, extra = {}) =>
			evaluate(
				layout(rad, y.rows, y.cols, y.v, y.l, {
					...settings,
					area: y.area,
					...extra,
				}),
			);
		const z = run(fine);
		assert(z);
		verify(z);
		const delta = Math.max(
			...z.results.map((x, i) => Math.abs(x.watts / y.results[i].watts - 1)),
		);
		assert(delta < 0.001);
		const sensitivities = {};
		for (const [name, change] of Object.entries({
			shade08: { shade: 0.08 },
			extra50g: { hardware: settings.hardware + 0.05 },
			halfFilm: { film: settings.film / 2 },
			extraLoss: { minor: settings.minor * 2 },
		})) {
			const x = run(fine, change);
			sensitivities[name] = x?.gain ?? null;
		}
		return {
			...z,
			area: y.area,
			delta,
			compact: compactBound(fine, z.n),
			sensitivities,
		};
	}
	const best = refine(pool.sort(byGain)[0]);
	const lightest = refine(
		pool
			.filter((z) => z.gain >= 50)
			.sort((a, b) => a.total - b.total || byGain(a, b))[0],
	);
	if (lightest) assert(lightest.gain >= 50);
	return { tried, pass: pool.length, best, lightest };
}
if (require.main === module) {
	const data = { settings, searches: [0, 1, 2].map(search) };
	if (process.argv.includes("--check")) {
		const saved = require("./array.json");
		const normalize = (x) =>
			JSON.stringify(x, (k, v) =>
				typeof v === "number" ? +v.toPrecision(7) : v,
			);
		assert.equal(normalize(data), normalize(saved));
		console.log("陣列搜尋、守恆、質量及壓頭檢查通過");
	} else console.log(JSON.stringify(data, null, 2));
}
module.exports = { search, compactBound, verify };
