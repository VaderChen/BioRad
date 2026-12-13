// 僅針對當前週期單元與光學條件，所有表面均達相同熱源溫度的樂觀上限。
const { geometry, structure, cases, illumination } = require("./ribs.cjs");
const { spec: s } = require("./elytron.json");
const { point } = require("./rib-search.cjs");
function limits(p, d, n = 64) {
	const g = geometry(p, d, n);
	const black = s.sigma * (s.source ** 4 - s.space ** 4);
	return cases.map(({ env, baseline }) => {
		const e = p.epsilon + (env.epsilon ?? s.epsilon) - s.epsilon;
		const alpha = p.alpha + (env.alpha ?? s.alpha) - s.alpha;
		const reflected = 1 - e;
		const Jt =
			(e * black * (1 + reflected * g.foil)) /
			(1 - reflected * g.tube - reflected ** 2 * g.bounce);
		const Jf = g.F.map((v) => e * black + reflected * (1 - v) * Jt);
		const escaped =
			Math.PI * p.R * g.space * Jt +
			2 * g.dx * Jf.reduce((q, x, i) => q + x * g.F[i], 0);
		const absorbed =
			illumination(alpha, env.solar + env.albedo, p, d, g).power +
			illumination(e, env.ir, p, d, g).power;
		const watts = 2 * p.count * d.L * (2 * escaped - absorbed);
		return {
			id: env.id,
			watts,
			gain: watts / d.mass / baseline.specific,
			max150g: (1000 * watts) / (150 * baseline.specific),
			max200g: (1000 * watts) / (200 * baseline.specific),
		};
	});
}
function scan(count) {
	let best = 0,
		eligible = 0,
		design;
	for (let i = 1; i <= count; i++) {
		const p = point(i),
			d = structure(p, 32);
		if (!d || d.usage > 0.95) continue;
		eligible++;
		const gain = Math.min(...limits(p, d, 32).map((x) => x.gain));
		if (gain > best) {
			best = gain;
			design = p;
		}
	}
	return { count, eligible, best, design };
}
if (require.main === module) {
	const { best } = require("./ribs.json");
	const data = limits(best.p, best.d, 192);
	for (let i = 0; i < data.length; i++)
		require("node:assert")(data[i].watts >= best.results[i].watts);
	console.log(JSON.stringify({ data, scan: scan(180000) }, null, 2));
}
module.exports = { limits, scan };
