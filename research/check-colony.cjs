const assert = require("node:assert/strict"),
	fs = require("node:fs");
const { solve, radiator, layout, search } = require("./colony.cjs");
const { ref } = require("./zones.cjs");
const { verify } = require("./array-report.cjs");
const { sat } = require("./array.cjs");
const { spec } = require("./elytron.json");
const old = require("./frond.json");
const file = __dirname + "/colony.json",
	write = process.argv.includes("--write");
function generate() {
	const get = (i, f) =>
		process.argv[i + 3]
			? JSON.parse(fs.readFileSync(process.argv[i + 3]))
			: f();
	const a = get(0, () => search(180000)),
		b = get(1, () => search(180000, true)),
		c = get(2, () => require("./colony-refine.cjs").refine([a, b], 70000));
	const stats = [a, b, c].map(({ best, ...rest }) => rest);
	const selected = Object.fromEntries(
		["taper", "uniform", "specific", "light", "few", "sturdy", "heavy"].map(
			(k) => [k, c.best[k].t],
		),
	);
	return { stats, selected };
}
const { stats, selected } = write ? generate() : require(file);
function close(x, y, t = 1e-8) {
	assert(Math.abs(x - y) <= t * Math.max(1, Math.abs(y)), x + " ≠ " + y);
}
function check(t, x = {}) {
	const r = radiator(t, 64, x),
		a = layout(t, r, x),
		z = solve(t, 64, x, r),
		fine = solve(t, 128, x);
	assert(z && fine);
	verify(z);
	verify(fine);
	const { cfg } = a,
		k = t.copies;
	assert(z.total <= ref.total && z.rackMass.usage <= 0.9 && z.part.usage <= 1);
	close(cfg.area * k, 0.16);
	close(cfg.rootLength * k, 1);
	close(z.n, 4 * k * t.widths.reduce((u, v) => u + v));
	close(z.mass.panels, z.n * z.part.mass);
	close(
		z.mass.hardware,
		0.135 + z.rackMass.metal + (k - 1) * (x.perLoop ?? 0.005) + (x.add ?? 0),
	);
	close(z.mass.ports, 0.0016 * k * t.zones);
	close(z.mass.armKits, 0.012 * k * t.widths.length);
	let metal = 0,
		charge = 0;
	for (const [i, pair] of cfg.header.pipes.entries()) {
		for (const [j, p] of pair.entries()) {
			const length = j ? 0.08 : 0.5 / k;
			const qty = k * t.zones * (j ? 2 : 4);
			close(p.n * qty, z.n);
			close(p.length, length);
			metal += Math.PI * (p.outer ** 2 - p.r ** 2) * 2700 * length * qty;
			charge += Math.PI * p.r ** 2 * (i ? 770 : 4) * length * qty;
		}
	}
	close(z.mass.headerMetal, metal);
	close(z.mass.headerCharge, charge);
	const R = (1 / cfg.film + 1 / cfg.contact + cfg.plate / spec.k) / 0.16;
	for (const [i, y] of z.results.entries()) {
		close(y.watts, fine.watts[i], 1e-4);
		close(y.tev, 343.15 - R * y.watts);
		assert(y.speed <= 35 && y.returnK >= 318.15);
		const rho = sat(y.tev - 4).vapor;
		const u =
			(z.n * y.rate) /
			(2 * t.zones * rho * cfg.chamber * (1 - cfg.ribFraction));
		const D = 2 / (1 / cfg.chamber + 1 / (t.pitch - 40e-6));
		const f = Math.max((96 * 9e-6) / (rho * u * D), 0.05);
		close(y.collector, (((f * 0.08) / (t.zones * D) + 2) * rho * u * u) / 2);
	}
	close(z.gain, Math.min(...z.watts.map((w, i) => w / ref.watts[i])));
	const { n, total, gain, watts, usage } = z;
	const y = z.results[0];
	return {
		copies: k,
		n,
		total,
		gain,
		watts,
		usage,
		frame: z.rackMass.usage,
		part: z.part.usage,
		headroom: y.headroom,
		capUse: y.capUse,
		returnK: y.returnK,
		liquid: z.mass.liquidCharge,
		vapor: y.vapor,
	};
}
const rows = {};
for (const [k, t] of Object.entries(selected)) {
	console.log(k);
	rows[k] = check(t, k === "heavy" ? { perLoop: 0.025 } : {});
}
const t = selected.taper;
rows.same = check({ ...t, design: { ...t.design, root: t.design.tip } });
rows.stress = check(selected.sturdy, { add: 0.05, minor: 3 });
rows.shade = check(t, { shade: 0.08 });
rows.rear = check(t, { albedo: 1 });
rows.optical = check({
	...t,
	design: { ...t.design, alpha: 0.13, epsilon: 0.75 },
});
const m = old.selected.margin;
const mid = (a, b) => (a + b) / 2;
for (const copies of [1, 2, 4, 8]) {
	const d = {
		...m,
		widths: Array(8 / copies).fill(2),
		copies,
		leafTip: mid(m.leafTip, m.leafBase),
		leafBase: mid(m.leafTip, m.leafBase),
		stemTip: mid(m.stemTip, m.stemBase),
		stemBase: mid(m.stemTip, m.stemBase),
	};
	rows["pair" + copies] = check(d);
}
const single = check({ ...old.selected.peak, copies: 1 });
close(single.total, old.rows.peak.total);
single.watts.forEach((w, i) => close(w, old.rows.peak.watts[i]));
assert(
	rows.pair8.total < rows.pair1.total && rows.pair8.liquid < rows.pair1.liquid,
);
assert(rows.shade.gain < rows.taper.gain && rows.rear.gain < rows.taper.gain);
assert(!solve(t, 8, { add: 0.005 }));
assert.throws(() => solve({ ...t, copies: 0 }, 8), RangeError);
const report = { stats, selected, rows };
if (write) fs.writeFileSync(file, JSON.stringify(report, null, 2) + "\n");
else
	for (const [k, row] of Object.entries(rows))
		for (const [key, v] of Object.entries(row))
			[v]
				.flat()
				.forEach((x, i) => close(x, [require(file).rows[k][key]].flat()[i]));
console.log(
	"分散熱源、局部流量、集管金屬及工質、熱阻、壓降、單迴路還原及雙網格驗算通過",
);
