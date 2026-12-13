// 兩種管壁共用初始條件、試探順序與收斂檢查。
const { solve, radiator } = require("./colony.cjs");
const { sample } = require("./leaf-array.cjs");
const fs = require("node:fs");
function refine(scans, steps) {
	const seeds = scans.flatMap((s) =>
		["peak", "k4", "k5", "k6", "k7", "margin", "specific", "heavy"].map(
			(k) => s.best[k].t,
		),
	);
	const panels = new Map();
	function get(d, c) {
		const key = [d.count, d.h, d.R, d.root, d.tip, d.a, c].join("/");
		if (!panels.has(key))
			panels.set(key, radiator({ design: d, coverage: c }, 8));
		return panels.get(key);
	}
	const best = {},
		bins = {};
	function save(k, t, v) {
		if (!best[k] || v > best[k].v) best[k] = { t, v };
	}
	function check(t) {
		const r = get(t.design, t.coverage);
		if (r.part.usage > 0.95) return;
		const z = solve(t, 8, {}, r);
		if (
			!z ||
			z.results[0].capUse > 0.775 ||
			z.results[0].headroom < 3200 ||
			z.results[0].returnK < 318.3
		)
			return;
		const g = t.design.root === t.design.tip ? "uniform" : "taper";
		bins[g] = (bins[g] ?? 0) + 1;
		save(g, t, z.gain);
		save("specific", t, z.gain / z.total);
		if (z.gain > 7) save("light", t, -z.total);
		if (
			z.gain > (best.sturdy?.v ?? 0) &&
			solve(t, 8, { minor: 3, add: 0.05 }, r)
		)
			save("sturdy", t, z.gain);
		if (z.gain > (best.heavy?.v ?? 0) && solve(t, 8, { perLoop: 0.025 }, r))
			save("heavy", t, z.gain);
		if (z.gain > (best.shade?.v ?? 0) && solve(t, 8, { shade: 0.08 }, r))
			save("shade", t, z.gain);
		if (t.copies <= 5) save("few", t, z.gain);
	}
	for (let i = 1; i <= steps; i++) {
		const pick = (b, a) => a[Math.floor(sample(i, b) * a.length)];
		const base = pick(2, seeds);
		const { copies, widths } = pick(3, [
			base,
			{ copies: 10, widths: [2] },
			{ copies: 11, widths: [2] },
			{ copies: 5, widths: [2, 2] },
			{ copies: 7, widths: [3] },
			{ copies: 7, widths: [1, 2] },
			{ copies: 4, widths: [2, 3] },
		]);
		const edit = (b, k, a) => pick(b, [base[k], base[k], ...a]);
		const t = {
			...base,
			copies,
			widths,
			segments: edit(5, "segments", [4, 5, 10]),
			coverage: pick(7, [0.75, 0.875, 1, 1]),
			v: edit(11, "v", [11, 13, 15, 17]),
			trunkWall: edit(13, "trunkWall", [8e-6, 10e-6, 12e-6]),
			leafTip: edit(17, "leafTip", [1, 1.1, 1.2, 1.3]),
			subcool: edit(19, "subcool", [9, 9.5, 10, 10.5]),
			wickThickness: edit(23, "wickThickness", [75e-6, 100e-6]),
			zones: edit(29, "zones", [1, 2]),
			pitch: edit(31, "pitch", [0.0006, 0.0008, 0.001]),
		};
		const tip = pick(37, [2.25, 2.5, 2.5, 2.75]) / 1e6;
		const d = {
			...base.design,
			count: pick(41, [120, 140, 160]),
			R: pick(43, [325, 350, 375]) / 1e6,
			a: pick(47, [75, 80, 85]) / 1e6,
			tip,
		};
		check({ ...t, design: { ...d, h: 2e-6, root: tip } });
		check({
			...t,
			design: {
				...d,
				h: pick(53, [1.25, 1.5, 1.75, 2]) / 1e6,
				root: 1.15 * tip,
			},
		});
	}
	return { steps, best, bins };
}
module.exports = { refine };
if (require.main === module)
	console.log(
		JSON.stringify(
			refine(
				process.argv.slice(3).map((f) => JSON.parse(fs.readFileSync(f))),
				+process.argv[2],
			),
		),
	);
