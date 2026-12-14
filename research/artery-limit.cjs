// §4.13 的必要條件。只用同一個深空端點即可排除全工況目標。
const assert = require("node:assert/strict");
const { thin, corners, selected } = require("./artery.json");
const { ref } = require("./zones.cjs");
const { spec } = require("./elytron.json");
const { scenarios } = require("./selective.cjs");
const { forest, mass } = require("./bifacial.cjs");
const { shade, contact } = corners[0];
const d = selected.both1.t.design;
const ratio = (2 * Math.PI * 290e-6 * 140) / spec.width;
const fraction = ratio / (2 + ratio);
const t = 2.1e-6;
// 最薄管壁與 15% 實體毛細芯。兩層合計截面隨管壁厚度增加。
const tube =
	t * (1 - t / (2 * 290e-6)) + 0.15 * 10e-6 * (1 - (t + 5e-6) / 290e-6);
const finish = (d.coat + mass(forest)) / 2;
const density =
	finish + spec.density * (((1 - fraction) * 1.1e-6) / 2 + fraction * tube);
const sigma = 5.670374419e-8;
const budget = ref.total;
for (const { t: x } of Object.values(selected)) {
	const y = x.design;
	assert(
		y.R >= 290e-6 &&
			y.count >= 140 &&
			y.tip >= t &&
			y.wc === 10e-6 &&
			y.phi === 0.85 &&
			y.h >= 1.1e-6 &&
			y.coat === d.coat &&
			x.coverage === 1,
	);
}
for (const name of ["stock", "high", "stretch", "both"]) {
	const base = thin[10][name][0][0];
	function bound(g) {
		const Q = base * g,
			T = 343.15 - (Q * (1 / scenarios[name].film + 1 / contact)) / 0.16;
		const area = T > 0 ? Q / ((1 - shade) * sigma * T ** 4) : Infinity;
		return {
			T,
			area,
			min: area * density + 0.12,
			coat: area * finish,
			ceiling: (budget - 0.12) / area,
		};
	}
	let lo = 0,
		hi = 50;
	for (let j = 0; j < 70; j++) {
		const mid = (lo + hi) / 2;
		if (bound(mid).min > budget) hi = mid;
		else lo = mid;
	}
	console.log(name, base, lo);
	assert(hi < 10);
	if (name === "both") {
		console.log(fraction, density);
		for (const g of [10, 20, 50]) console.log(g, bound(g));
		assert(bound(10).min > budget && bound(20).coat > budget);
	}
}
