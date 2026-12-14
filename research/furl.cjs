// 仿捲葉收納。固定回液數與表面，將層距和毛細芯厚納入共同搜尋。
const { selected, thin, controls } = require("./artery.json");
const { corners, screen, allowance } = require("./artery.cjs");
const { skin, scenarios } = require("./selective.cjs");
const { sample } = require("./leaf-array.cjs");
const { forest } = require("./bifacial.cjs");
const { ref } = require("./zones.cjs");
const { layout } = require("./colony.cjs");
function clearance(t, d) {
	const p = d.part;
	return (
		t.layer -
		(2 * t.design.R + p.sag + p.sheetSag + p.shift + forest.height + 2e-6)
	);
}
function ratios(a, name) {
	const gains = {};
	for (const [tag, b] of Object.entries({
		original: corners.map(() => ref.watts),
		100: controls[name],
		50: thin[50][name],
		10: thin[10][name],
	})) {
		gains[tag] = Math.min(
			...a.designs.flatMap((z, j) => z.watts.map((w, i) => w / b[j][i])),
		);
	}
	return gains;
}
function search(name, steps) {
	const p = scenarios[name],
		best = {},
		bins = {};
	const take = (k, t, x) => {
		if (!best[k] || best[k].x < x) best[k] = { t, x };
	};
	for (let i = 1; i <= steps; i++) {
		const pick = (b, a) => a[Math.floor(sample(i, b) * a.length)];
		const seed = selected.both1reserve.t;
		const cool = p.film <= 20000;
		const count = pick(2, [130, 140, 150, 160, 170]),
			R = pick(3, [265, 275, 285, 295, 305, 315]),
			tip = pick(5, [2, 2.1, 2.2, 2.3, 2.4]);
		const d = {
			...seed.design,
			count,
			R: R / 1e6,
			tip: tip / 1e6,
			root: (tip * 1.15) / 1e6,
			wc: pick(7, cool ? [6, 7, 8, 9, 10] : [4.5, 5, 5.5, 6, 6.5, 7, 8]) / 1e6,
			h: pick(11, [1.05, 1.1, 1.15, 1.2, 1.25, 1.3]) / 1e6,
			a: pick(13, [72, 75, 78, 81, 84, 87]) / 1e6,
			ta: pick(17, [2.6, 2.8, 3]) / 1e6,
		};
		const t = {
			...seed,
			design: d,
			layer: pick(19, [2, 2.25, 2.5, 2.75, 3]) / 1000,
			copies: pick(23, cool ? [10, 11, 11, 11, 12] : [11, 12, 12, 12, 13]),
			v: pick(29, cool ? [9, 10, 11, 12, 13, 14] : [12, 14, 16, 18, 20]),
			trunkV: pick(31, [6, 7, 8, 9, 10]),
			leafTip: pick(
				37,
				cool ? [0.8, 0.9, 1, 1.05, 1.1] : [1.1, 1.2, 1.25, 1.3, 1.35, 1.4],
			),
			stemTip: pick(41, [0.8, 1, 1.2, 1.4, 1.6]),
			segments: pick(43, [5, 10]),
			hv: pick(47, [12, 16, 18, 20]),
			hl: pick(53, [1.2, 1.5, 1.8]),
			zones: 1,
			pitch: pick(59, [0.0006, 0.0008, 0.001]),
			pore:
				pick(
					61,
					cool
						? [0.425, 0.45, 0.475, 0.5, 0.55]
						: [0.35, 0.375, 0.4, 0.425, 0.45],
				) / 1e6,
			subcool: pick(67, cool ? [8, 9, 9, 10] : [12, 13, 14, 15, 16]),
		};
		const r = skin(t, p, 8),
			u = layout(t, r);
		if (
			u.usage > 0.99 ||
			u.total > ref.total / t.copies ||
			clearance(t, u.rad) < 0.0002
		)
			continue;
		const a = screen(t, p, 8, r);
		if (
			!a ||
			a.cap > 0.775 ||
			a.headroom < 3150 ||
			a.returnK < 318.25 ||
			a.pressure > 0.95 * allowance(d)
		)
			continue;
		const g = ratios(a, name);
		bins[a.n] = (bins[a.n] ?? 0) + 1;
		take("peak", t, g[10]);
		take("specific", t, g[10] / a.total);
		if (a.total <= ref.total - 0.05) take("reserve", t, g[10]);
		if (g.original > 10.005) take("light", t, -a.total);
	}
	return { name, steps, bins, best };
}
module.exports = { search, ratios, clearance };
if (require.main === module)
	console.log(JSON.stringify(search(process.argv[2], +process.argv[3])));
