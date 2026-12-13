// 在額定根溫以四情境最低比功率為目標，薄膜為假設的光學與面密度組合。
const { point, search } = require("./rib-search.cjs");
const { cases, structure } = require("./ribs.cjs");
const { validate } = require("./axial.cjs");
const { rows } = require("./gpu.json");
const fluid = require("./fluid.cjs");
const assert = require("node:assert/strict");
const row = rows.find((z) => z.c === 70),
	source = row.source;
const conditions = cases.map(({ env }, i) => ({
	env,
	baseline: row.results[i].baseline,
}));
function screen(overrides, total = 30000) {
	const shared = { ...overrides, source, fluid: fluid(source), conditions };
	const scan = search(total, (i) => ({ ...point(i), ...shared }));
	const p = scan.best.p,
		d = structure(p, 1024);
	assert(d.usage <= 0.95);
	function check(p) {
		return conditions.map(({ env, baseline }) => {
			const x = validate(p, env, 128, 192),
				y = validate(p, env, 64, 96);
			assert(
				x.wall >= p.fluid.cold.T &&
					x.frac <= p.flowFraction &&
					x.capUse < 0.78 &&
					Math.abs(y.watts / x.watts - 1) < 1e-4,
			);
			return {
				id: env.id,
				watts: x.watts,
				gain: x.watts / d.mass / baseline.specific,
				ratio: x.watts / baseline.watts,
				capUse: x.capUse,
			};
		});
	}
	const results = check(p);
	const lower = check({ ...p, epsilon: p.epsilon - 0.07 });
	const { fluid: _, conditions: __, ...design } = p;
	return {
		total,
		feasible: scan.feasible,
		design,
		mass: d.mass,
		usage: d.usage,
		lowerMinGain: Math.min(...lower.map((z) => z.gain)),
		minGain: Math.min(...results.map((z) => z.gain)),
		results,
	};
}
const thin = {
	coat: 60e-9 * 2700 + 1713e-9 * 2200 + 73e-9 * 5600 * (2526 / 4522) ** 2,
	epsilon: 0.83,
	alpha: 0.16,
	phi: 0.85,
	ta: 2.5e-6,
};
for (const test of [{}, thin, { ...thin, epsilon: 0.76 }])
	console.log(JSON.stringify(screen(test)));
