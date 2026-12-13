// 仿葉脈支路調徑。每半翼一台泵，靠根側的支路可不經泵回流。
const { sat, pipeDrop } = require("./array.cjs");
const { panel, solve } = require("./trellis.cjs");
const { sample, shapes } = require("./leaf-array.cjs");
const { selected } = require("./trellis.json");
const { ref } = require("./zones.cjs");
const { min, max } = Math;
const pump = {
	kg: 0.025,
	aux: 0.015,
	efficiency: 0.3,
	idle: 0.5,
	limit: 40000,
	flow: 2.5,
	entry: 5000,
};
function balance(z, x, hot) {
	const { cfg, paths, rows } = z;
	const a = cfg.assist;
	const cool = sat(x.returnK),
		evap = sat(x.tev);
	const trunk = paths[0].slice(0, rows).map((pair) => pair[1]);
	const section = trunk.slice(a.row);
	const perPump = section[0].n * x.mdot;
	const flow = perPump / cool.liquid;
	const loss = (pipes, rate, liquid) =>
		pipes.reduce((sum, p) => sum + pipeDrop(p, rate, liquid, cfg).dp, 0);
	const lift = min(a.limit, loss(section, x.mdot, cool));
	const hydraulic = 2 * lift * flow;
	const electrical = 2 * a.idle + hydraulic / a.efficiency;
	// 保守讓全部電力加熱經泵工質，以飽和液焓表反算溫升。
	const warmed = sat(x.returnK + 1);
	const rise = electrical / (2 * perPump * (warmed.hf - cool.hf));
	const deltaP = (warmed.pressure - cool.pressure) * rise;
	const common =
		x.vapor +
		x.branch +
		(hot.liquid * (cfg.gravity + cfg.acceleration) * (z.height + z.width)) / 2;
	const after = loss(section, x.rate, hot) + x.header.liquid;
	let upstream = 0,
		bypass = 0;
	for (const [j, path] of paths.entries()) {
		const dp =
			loss(
				path.map((pair) => pair[1]),
				x.rate,
				hot,
			) + x.header.liquid;
		if (j <= a.row) upstream = max(upstream, dp - after);
		else bypass = max(bypass, dp);
	}
	const inlet = evap.pressure - cool.pressure - common - upstream;
	const residual = common + x.wick + max(upstream + after - lift, bypass);
	const headroom = evap.pressure - cool.pressure - residual - deltaP;
	const invalid =
		inlet < a.entry ||
		rise >= 1 ||
		flow * 60000 > a.flow ||
		evap.pressure + lift > cfg.pressure;
	return {
		upstream,
		bypass,
		after,
		inlet,
		residual,
		headroom,
		lift,
		flow,
		rise,
		hydraulic,
		electrical,
		deltaP,
		invalid,
	};
}
function options(t, over = {}) {
	const { widths, leafTip, leafBase, stemTip, stemBase, station } = t;
	const linear = (a, b) =>
		widths.map((_, j) => a + ((b - a) * j) / (widths.length - 1));
	return {
		chargeDensity: 770,
		minK: 318.15,
		subcool: t.subcool,
		rowSpeeds: t.rowSpeeds ?? linear(leafTip, leafBase),
		trunkSpeeds: t.trunkSpeeds ?? linear(stemTip, stemBase),
		...(station >= 0
			? { assist: { ...pump, ...over, row: station, balance } }
			: {}),
	};
}
function evaluate(t, mesh = 64, over = {}, r = panel(t.design, mesh)) {
	const z = solve(t, mesh, { ...options(t, over.pump), ...over }, r);
	if (!z) return;
	const watts = z.results.map((x) => x.watts - (x.boost?.electrical ?? 0));
	const gain = min(...watts.map((q, i) => q / ref.watts[i]));
	return { ...z, watts, gain };
}
function search(steps, active, uniform = false) {
	const panels = (uniform ? [selected.uniform] : Object.values(selected)).map(
		(t) => panel(t.design, 8),
	);
	const sets = [13, 14, 15].map((n) => shapes(n).filter((x) => x.at(-1) <= 3));
	let pass = 0;
	const best = {},
		bins = {};
	for (let i = 1; i <= steps; i++) {
		const pick = (p, xs) => xs[Math.floor(sample(i, p) * xs.length)];
		const r = pick(3, panels),
			widths = pick(5, pick(2, sets));
		const vaporExponent = pick(7, [2, 2.5, 3]),
			liquidExponent = pick(11, [2, 2.5, 3]);
		const scale = 10 ** (2 / liquidExponent - 1);
		const t = {
			...selected.peak,
			design: r.design,
			widths,
			vaporExponent,
			liquidExponent,
			v: pick(13, [9, 11, 13, 15, 17]),
			trunkV: pick(17, [10, 12, 14, 16, 18]) * 10 ** (2 / vaporExponent - 1),
			leafTip: pick(19, [0.8, 1, 1.2, 1.4, 1.6]),
			leafBase: pick(23, [0.8, 1, 1.2, 1.4, 1.6]),
			stemTip: pick(29, [0.6, 0.8, 1, 1.2, 1.4, 1.6]) * scale,
			stemBase:
				pick(
					31,
					active ? [1, 1.5, 2, 2.5, 3, 3.5] : [0.8, 1, 1.2, 1.4, 1.6, 1.8],
				) * scale,
			station: active ? pick(37, widths.map((_, j) => j).slice(-4)) : -1,
			subcool: pick(61, [8, 9, 10, 11, 12]),
			pore: pick(41, [0.6e-6, 0.65e-6, 0.7e-6, 0.85e-6]),
			pitch: pick(43, [0.0006, 0.0008, 0.001]),
			hv: pick(47, [12, 16, 20, 24]),
			hl: pick(53, [0.9, 1.2, 1.5, 1.8]),
			zones: pick(59, [1, 2, 3]),
		};
		const z = evaluate(t, 8, {}, r);
		if (!z || z.results[0].headroom < 3100 || z.results[0].capUse > 0.778)
			continue;
		pass++;
		bins[z.n] = (bins[z.n] ?? 0) + 1;
		function save(key, val) {
			if (!best[key] || best[key].val < val) best[key] = { val, t };
		}
		save("peak", z.gain);
		save("specific", z.gain / z.total);
		if (z.gain > 5.6882) save("light", -z.total);
		if (z.n === 60) save("large", z.gain);
		if (
			z.gain > (best.margin?.val ?? 0) &&
			evaluate(t, 8, { minor: 3, add: 0.05 }, r)
		)
			save("margin", z.gain);
	}
	return { steps, pass, bins, best };
}
module.exports = { search, evaluate, options, pump };
if (require.main === module)
	console.log(
		JSON.stringify(
			search(
				+process.argv[2],
				process.argv.includes("--active"),
				process.argv.includes("--uniform"),
			),
		),
	);
