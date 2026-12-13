// 僅為固定集汽腔及目前選徑規則的放寬上界，非流體臨界流量。
const assert = require("node:assert/strict");
const { sat } = require("./array.cjs");
const { config: c, reference } = require("./leaf-array.cjs");
const { spec: s } = require("./elytron.json");
const resistance = (1 / c.film + 1 / c.contact + c.plate / s.k) / c.area;
const opening = 2 * c.chamber * (1 - c.ribFraction); // 兩側各寬一米
const latent = sat(c.root).latent;
const speed = (q) =>
	q / (latent * opening * sat(c.root - resistance * q - 4).vapor);
let lo = 0,
	hi = (c.root - 4 - require("./loop-fluid.json")[0].T) / resistance;
assert(speed(hi) > 35);
for (let i = 0; i < 64; i++) {
	const mid = (lo + hi) / 2;
	if (speed(mid) < 35) lo = mid;
	else hi = mid;
}
assert(Math.abs(speed(hi) - 35) < 1e-8);
const rangeLimit = (c.root - c.subcool - c.minK) / resistance;
const base = reference.results[0].watts;
const black = s.sigma * (c.root ** 4 - s.space ** 4);
const targets = [10, 20, 50].map((gain) => {
	const watts = base * gain;
	const projected = watts / (2 * black);
	return {
		gain,
		watts,
		projected,
		maxKgM2: reference.total / projected,
		minConductance: watts / (c.root - c.subcool - c.minK),
		minOpening: watts / (35 * latent * sat(c.root - 4).vapor),
	};
});
assert(
	rangeLimit < targets[0].watts &&
		targets[0].watts < hi &&
		hi < targets[1].watts,
);
console.log(
	JSON.stringify(
		{ resistance, opening, speedLimit: hi, rangeLimit, targets },
		null,
		2,
	),
);
