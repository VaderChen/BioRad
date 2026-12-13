const assert = require("node:assert/strict");
const {
	settings,
	radiator,
	layout,
	evaluate,
	pipeDrop,
	sat,
} = require("./array.cjs");
const { verify, compactBound } = require("./array-report.cjs");
const { searches } = require("./array.json");
const { cases } = require("./ribs.cjs");
const { validate } = require("./axial.cjs");
const fluid = require("./fluid.cjs");
const ref = require("./gpu.json").rows.find((z) => z.source === settings.root);
const close = (a, b, tol) => assert(Math.abs(a - b) < tol, `${a} vs ${b}`);
for (const [i, entry] of searches.entries()) {
	const rad = radiator(i, 128);
	for (const result of [entry.best, entry.lightest].filter(Boolean)) {
		const { rows, cols, v, l, area } = result;
		const make = (extra = {}) =>
			layout(rad, rows, cols, v, l, { ...settings, area, ...extra });
		const z = make(),
			current = evaluate(z);
		verify(current);
		close(current.total, result.total, 1e-10);
		assert.equal(current.n, 4 * rows * cols);
		assert.equal(current.path, undefined);
		assert(!evaluate(make({ budget: current.total - 1e-6 })));
		assert(!evaluate(make({ pore: 1e-5 })));
		assert(!evaluate(make({ acceleration: 1 })));
		assert(!evaluate(make({ shade: 1 })));
		const compact = compactBound(rad, z.n);
		assert(compact.shaded < compact.clear);
		assert(compact.clear < compactBound(rad, z.n, area).clear);
		// 以獨立體積式核對兩相管道與充填質量。
		let kg = 0;
		for (const [j, pair] of z.path.entries()) {
			for (const p of pair) {
				const factor = j < rows ? 2 : 4 * rows;
				kg +=
					factor *
					p.length *
					Math.PI *
					((p.outer ** 2 - p.r ** 2) * 2700 + p.r ** 2 * (p.vapor ? 4 : 760));
				const a = pipeDrop(p, 0.00025, sat(337.15), z.cfg);
				assert(a.dp > 0 && a.dp < pipeDrop(p, 0.0005, sat(337.15), z.cfg).dp);
			}
		}
		const m = z.mass;
		close(
			kg,
			m.vaporMetal + m.vaporCharge + m.liquidMetal + m.liquidCharge,
			1e-10,
		);
		for (const [j, x] of current.results.entries()) {
			close(x.watts / result.results[j].watts, 1, 0.0001);
			const { plate, contact, film } = z.cfg;
			close(
				x.tev + (x.watts * (1 / film + 1 / contact + plate / 167)) / area,
				343.15,
				1e-6,
			);
			close(x.watts / x.ratio, ref.results[j].baseline.watts, 1e-7);
			close(
				x.watts / z.n,
				x.mdot * (sat(x.tev).hf + sat(x.tev).latent - sat(x.returnK).hf),
				1e-6,
			);
			// 直接在非整度的熱邊界上重跑軸向模型，檢查逐度內插造成的誤差。
			function flux(t) {
				const fixed = fluid(Math.floor(t - 273.15) + 273.15);
				const q = validate(
					{ ...rad.design, directFeed: true, source: t, fluid: fixed },
					cases[j].env,
					64,
					96,
				);
				return q.emitted * (1 - z.cfg.shade) - q.absorbed;
			}
			const cond = flux(x.tin) * (1 - x.subcoolFraction);
			const sub = flux(x.returnK) * x.subcoolFraction;
			close(((cond + sub) * z.n) / x.watts, 1, 0.0002);
		}
	}
}
console.log("六組陣列的質量、熱平衡、網格、內插及不可行條件驗算通過");
