const { structure, cases } = require("./ribs.cjs");
const { validate } = require("./axial.cjs");
const { search } = require("./rib-search.cjs");
const assert = require("node:assert/strict");
function evaluate(p) {
	const d = structure(p, 1024);
	const results = cases.map(({ env, baseline }) => {
		const x = validate(p, env, 128, 192);
		const coarse = validate(p, env, 64, 96);
		const delta = Math.abs(coarse.watts / x.watts - 1);
		return {
			id: env.id,
			...x,
			delta,
			relative: x.watts / baseline.watts,
			gain: x.specific / baseline.specific,
		};
	});
	return {
		p,
		d,
		results,
		minGain: Math.min(...results.map((x) => x.gain)),
		minPower: Math.min(...results.map((x) => x.relative)),
	};
}
function check(z) {
	const { d, p, results } = z;
	assert(d.usage <= 0.95 && p.shoe + 2 * p.R <= 0.007);
	assert(
		Math.abs(Object.values(d.masses).reduce((a, b) => a + b) - d.mass) < 1e-10,
	);
	assert(z.minGain >= 100 && z.minPower >= 1);
	for (const x of results) {
		assert(x.delta < 1e-4 && x.energy < 1e-6 && x.residual < 1e-7);
		assert(x.wall >= 340 && x.capUse < 0.78 && x.frac <= p.flowFraction);
		assert(x.liquidW > 0 && x.vaporW > 0 && x.liquidW <= x.drop * x.liquidRate);
		assert(Math.abs(x.emitted - x.absorbed - x.watts) < 1e-8);
		assert(Math.abs(x.drop + x.gasDrop - x.capUse * x.cap) < 1e-6);
	}
}
if (require.main === module) {
	if (process.argv.includes("--check")) {
		const saved = require("./ribs.json");
		for (const name of ["best", "least", "powerful"]) {
			const x = saved[name],
				z = evaluate(x.p);
			check(z);
			for (let i = 0; i < 4; i++)
				assert(Math.abs(x.results[i].watts - z.results[i].watts) < 1e-6);
		}
		console.log("分段回流、質量與熱平衡驗算通過");
	} else {
		const { total, feasible, neighbors, best, least, powerful } =
			search(180000);
		const report = {
			total,
			feasible,
			neighbors,
			best: evaluate(best.p),
			least: evaluate(least.p),
			powerful: evaluate(powerful.p),
		};
		for (const z of [report.best, report.least, report.powerful]) check(z);
		report.sensitivity = [
			{ coat: 0.009 },
			{ alpha: 0.19 },
			{ epsilon: 0.743 },
			{ htc: 15000 },
			{ contact: 100000 },
		].map((change) => {
			const z = evaluate({ ...best.p, ...change });
			return {
				change,
				minGain: z.minGain,
				usage: z.d.usage,
				wall: z.results[0].wall,
			};
		});
		console.log(JSON.stringify(report, null, 2));
	}
}
module.exports = { check, evaluate };
