const assert = require("node:assert/strict");
const { spec: s } = require("../elytron.json");
const { line } = require("../array.cjs");
const { ref } = require("../zones.cjs");
const { forest, mass } = require("../bifacial.cjs");
const { controls, thin } = require("../artery.json");
const { scenarios } = require("../selective.cjs");
const pi = Math.PI,
	ring = (r, t) => pi * t * (2 * r - t);
const minPipe = (v, n) => {
	// n 小於 1 時以最小冪分母求下界，反之取最大。
	const e = n < 1 ? 2 : 3;
	return line(n, 1, v, v ? 26 : 2.4, {
		pressure: 220000,
		chargeDensity: 770,
		vaporExponent: e,
		liquidExponent: e,
	});
};
const gas = minPipe(true, 2),
	liquid = minPipe(false, 2);
const span = 2 * (gas.outer + liquid.outer),
	groups = Math.floor(0.16 / (2 * 0.55 * span));
const L = s.span - 0.000325,
	count = 150,
	R = 0.00027;
const tubeLength = 2 * L * count,
	phi = 0.85;
const coat = (ref.t.design.coat + mass(forest)) / 2;
const minMass = {
	foil: 2 * L * (1 - 2 * 240 * 0.000325) * 0.85e-6 * s.density,
	finish: 4 * L * coat,
	wall: tubeLength * ring(R, 1.75e-6) * s.density,
	wick:
		tubeLength *
		ring(R - 2.2e-6, 4.25e-6) *
		((1 - phi) * s.density + phi * 770),
	inner:
		tubeLength *
		(ring(66e-6 + 2.45e-6, 2.45e-6) * s.density + pi * 66e-6 ** 2 * 770),
	harness: 0.00025,
	joints: 0.0005,
	drive: 0.003 / 4,
	loop: 0.005 / 8,
	strap: 0.0002592,
	ports: 0.0016 / 8,
	header:
		(4 * 0.275 * (gas.metal + gas.charge + liquid.metal + liquid.charge)) / 8,
};
let trunk = Infinity;
for (const pieces of [5, 10]) {
	let arm = 0;
	for (let j = 1; j <= pieces * 2; j++) {
		const n = j / pieces;
		// 蒸氣、液體均採各自的最高選徑速度。
		for (const v of [true, false]) {
			const z = minPipe(v, n);
			arm += (1.05 / pieces) * (z.charge + z.metal);
		}
	}
	trunk = Math.min(trunk, arm / 2);
}
minMass.arm = trunk;
const panel = Object.values(minMass).reduce((a, b) => a + b, 0);
const fixed =
	0.12 + 0.03 - 0.005 + 0.16 * (2 * 19e-6 + (20 / 850) * 0.001) * s.density;
const massGroups = Math.floor((ref.total - fixed) / (8 * panel));
const area = 2 * 2 * s.span * s.width;
const limits = {};
for (const name of ["stretch", "both"]) {
	const data = {};
	for (const f of [100, 50, 10]) {
		const baseline = (f === 100 ? controls : thin[f])[name][0][0],
			heatResistance = (1 / scenarios[name].film + 1 / 125000) / 0.16;
		function necessary(g) {
			const watts = g * baseline,
				temperature = 343.15 - watts * heatResistance;
			const surface = watts / (0.94 * s.sigma * temperature ** 4);
			const units = Math.ceil(surface / (area * 8));
			return {
				watts,
				temperature,
				surface,
				units,
				minMass: fixed + 8 * units * panel,
				needContactForPipes: units * 2 * 0.55 * span,
			};
		}
		let lo = 0,
			hi = 50;
		for (let i = 0; i < 80; i++) {
			const g = (lo + hi) / 2;
			if (necessary(g).surface > Math.min(groups, massGroups) * 8 * area)
				hi = g;
			else lo = g;
		}
		data[f] = { baseline, ceiling: hi, targets: [10, 20, 50].map(necessary) };
		assert(hi < (f === 10 ? 10 : 20));
	}
	limits[name] = data;
}
const result = { span, groups, massGroups, panel, fixed, minMass, limits };
console.log(JSON.stringify(result, null, 2));
