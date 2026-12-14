// 測試固定管路在 10 倍負荷下的必要條件。使用與陣列模型一致的保守流率。
// 刻意忽略末端葉脈、蒸發芯與慣性壓損，不能用通過這個篩選宣稱系統可行。
const { sat, pipeDrop } = require("./array.cjs");
const { radiator, layout } = require("./colony.cjs");
const { spec } = require("./elytron.json");
const { ref } = require("./zones.cjs");
const { selected, rows } = require("./colony.json");
const assert = require("node:assert/strict");
function limit(t, q) {
	const { cfg: c, n, paths } = layout(t, radiator(t, 8));
	const k = t.copies;
	const resistance =
		(1 / c.film + 1 / c.contact + c.plate / spec.k) / (k * c.area);
	const T = c.root - q * resistance;
	const hot = sat(c.root),
		gas = sat(T - 4);
	const rate = q / (k * n * hot.latent);
	const h = c.header.loss(rate, gas, hot, c);
	const losses = (i, prop) =>
		Math.max(
			...paths.map((path) =>
				path.reduce((s, pair) => s + pipeDrop(pair[i], rate, prop, c).dp, 0),
			),
		);
	const v =
		(n * rate) /
		(2 *
			c.header.zones *
			gas.vapor *
			c.chamber *
			(1 - c.ribFraction) *
			c.rootLength);
	const D = 2 / (1 / c.chamber + 1 / c.header.gap);
	const f = Math.max((96 * 9e-6) / (gas.vapor * v * D), 0.05);
	const collector =
		(((f * c.area) / (2 * c.header.zones * c.rootLength * D) + 2) *
			gas.vapor *
			v *
			v) /
		2;
	const vapor = collector + h.vapor + losses(0, gas),
		liquid = h.liquid + losses(1, hot);
	const available = sat(T).pressure - sat(c.minK).pressure;
	// 回液壓力要求至少高於飽和壓力 3 kPa，且冷凝後過冷不能低於物性表範圍。
	const margin = available - 3000 - vapor - liquid;
	const thermal = sat(T).pressure - sat(c.minK + c.subcool).pressure - vapor;
	const ceiling = 0.955 * k * n * spec.sigma * (T ** 4 - spec.space ** 4);
	return { T, vapor, liquid, margin, thermal, ceiling };
}
function bound(t) {
	let lo = 0,
		hi = 10 * ref.watts[0];
	for (let j = 0; j < 40; j++) {
		const q = (lo + hi) / 2,
			x = limit(t, q);
		if (x.margin >= 0 && x.thermal >= 0 && x.ceiling >= q) lo = q;
		else hi = q;
	}
	return hi / ref.watts[0];
}
module.exports = { limit, bound };
if (require.main === module) {
	for (const [key, t] of Object.entries(selected)) {
		const x = limit(t, rows[key].watts[0]);
		assert(x.margin > 0 && x.thermal > 0 && x.ceiling >= rows[key].watts[0]);
		const y = limit(t, 10 * ref.watts[0]);
		const cap = bound(t);
		assert(cap >= rows[key].watts[0] / ref.watts[0]);
		console.log(
			key,
			"深空樂觀倍率（最多測至 10）",
			cap.toFixed(3),
			"10 倍壓力餘量 Pa",
			y.margin.toFixed(1),
			"溫度限制換算餘量 Pa",
			y.thermal.toFixed(1),
		);
	}
}

// 固定面板質量，外部供汽無壓降、無過冷，反算供熱係數的必要值。
// 理想選擇性表面只作數學極限，不用來宣稱實際材料性能。
function optical(t, mesh, ideal) {
	const r = radiator(t, mesh);
	const d = { ...r.design };
	if (ideal) {
		delete d.rear;
		d.alpha = 0;
		d.epsilon = 1;
	}
	const { cfg: c, n } = layout(t, r);
	const source = require("./trellis.cjs").panel(d, mesh);
	return ref.watts.map((base, i) => {
		const q = 10 * base;
		const fixed = 1 / c.contact + c.plate / spec.k;
		const temp = (h) => c.root - (q * (fixed + 1 / h)) / (c.area * t.copies);
		function power(T) {
			const x = source.sample(T, i);
			return n * t.copies * ((1 - c.shade) * x.emitted - x.absorbed);
		}
		const current = power(temp(c.film)) / base;
		const best = power(temp(Infinity)) / base;
		let needed = null;
		if (best >= 10 && current < 10) {
			let lo = 0,
				hi = 1 / c.film;
			for (let j = 0; j < 35; j++) {
				const inv = (lo + hi) / 2;
				if (power(temp(1 / inv)) >= q) lo = inv;
				else hi = inv;
			}
			needed = lo === 0 ? null : 1 / lo;
		}
		return { current, best, requiredUpgrade: needed };
	});
}
if (require.main === module) {
	for (const ideal of [false, true]) {
		const coarse = optical(selected.taper, 64, ideal),
			fine = optical(selected.taper, 128, ideal);
		for (const [i, row] of fine.entries()) {
			for (const key of ["current", "best", "requiredUpgrade"]) {
				if (row[key] === null) assert.equal(coarse[i][key], null);
				else assert(Math.abs(coarse[i][key] / row[key] - 1) < 0.001);
			}
		}
		console.log(ideal ? "理想選擇性表面" : "原光學條件", fine);
	}
}
