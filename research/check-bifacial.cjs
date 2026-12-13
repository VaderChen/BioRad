const assert = require("node:assert/strict");
const fs = require("node:fs");
const { forest, mass, finish, search, solve } = require("./bifacial.cjs");
const { validate } = require("./axial.cjs");
const { cases, structure } = require("./ribs.cjs");
const { verify } = require("./array-report.cjs");
const { ref } = require("./zones.cjs");
const { rack } = require("./trellis.cjs");
const file = __dirname + "/bifacial.json";
const write = process.argv.includes("--write");
function generate() {
	const get = (i) =>
		process.argv[i + 3]
			? JSON.parse(fs.readFileSync(process.argv[i + 3]))
			: search(225000, i === 1);
	const { best, ...stats } = get(0),
		{ best: control, ...uniform } = get(1);
	const selected = Object.fromEntries(
		["peak", "specific", "light", "margin", "c0.25", "c0.5", "c0.75"].map(
			(k) => [k, best[k].t],
		),
	);
	selected.uniform = control.peak.t;
	return { stats, uniform, selected };
}
const { stats, uniform, selected } = write ? generate() : require(file);
function close(x, y, t = 1e-8) {
	assert(Math.abs(x - y) <= t * Math.max(1, Math.abs(y)), x + " ≠ " + y);
}
const base = selected.peak.design;
assert.throws(() => finish(base, 1.1));
for (const { env } of cases) {
	const point = (p) =>
		validate(
			{
				...p,
				directFeed: true,
				source: 333.15,
				fluid: require("./fluid.cjs")(333.15),
			},
			env,
			24,
			36,
		);
	const old = point(base),
		same = point(finish(base, 0, 0.37, 0.3));
	const split = finish(base, 0.5, 0.3, 0.1, { ...forest, alpha: 0.6 });
	const reverse = {
		...split,
		epsilon: split.rear.epsilon,
		alpha: split.rear.alpha,
		rear: {
			epsilon: base.epsilon,
			alpha: base.alpha,
			solar: 0.9,
			ir: 0.7,
			albedo: 0.7,
		},
	};
	const a = point(split),
		b = point(reverse);
	for (const k of ["watts", "absorbed", "emitted", "wall", "edge"]) {
		close(old[k], same[k]);
		close(a[k], b[k]);
	}
	for (const x of [old, same, a, b]) close(x.emitted - x.absorbed, x.watts);
}
function check(t, opt = {}) {
	const z = solve(t, 64, opt),
		fine = solve(t, 128, opt);
	assert(z && fine, JSON.stringify({ t, opt }));
	verify(z);
	verify(fine);
	assert(z.total <= ref.total && z.rackMass.usage <= 1 && z.part.usage <= 0.95);
	const { R, count } = t.design;
	const d = structure(t.design, 1024);
	const area = (2 * d.b + Math.PI * R) * 2 * count * d.L;
	close(
		z.part.masses.finish,
		area *
			(t.design.coat * (2 - t.coverage) + mass(opt.f ?? forest) * t.coverage),
	);
	assert(
		z.part.sheetSag + z.part.sag + z.part.shift + 2 * R + forest.height <
			rack.layer,
	);
	for (const [i, w] of z.watts.entries()) {
		close(w, fine.watts[i], 1e-4);
		assert(z.results[i].speed <= 35 && z.results[i].headroom > 0);
	}
	return {
		n: z.n,
		total: z.total,
		gain: z.gain,
		watts: z.watts,
		coating: z.n * z.part.masses.finish,
		frame: z.rackMass.usage,
		cap: z.results[0].capUse,
		headroom: z.results[0].headroom,
	};
}
const rows = Object.fromEntries(
	Object.entries(selected).map(([k, t]) => [k, check(t)]),
);
const t = selected.peak;
for (const [key, opt] of Object.entries({
	front: { albedo: 0 },
	quarter: { albedo: 0.25 },
	threeQuarter: { albedo: 0.75 },
	rear: { albedo: 1 },
	leak: { solar: 0.05 },
	lower: { f: { ...forest, epsilon: 0.8 } },
	shade: { extra: { shade: 0.08 } },
}))
	rows[key] = check(t, opt);
rows.stress = check(selected.margin, { extra: { minor: 3, add: 0.05 } });
assert(!solve({ ...t, coverage: 0 }, 8));
assert(!solve(t, 8, { extra: { add: 0.01 } }));
assert(!solve(t, 8, { f: { ...forest, height: 20e-6 } }));
assert(
	selected.uniform.design.root === selected.uniform.design.tip &&
		selected.uniform.design.h === 2e-6,
);
for (const [i, k] of [
	"front",
	"quarter",
	"peak",
	"threeQuarter",
	"rear",
].entries()) {
	close(rows[k].watts[0], rows.peak.watts[0]);
	if (i)
		assert(
			rows[k].gain <
				rows[["front", "quarter", "peak", "threeQuarter"][i - 1]].gain,
		);
}
const report = { stats, uniform, selected, forest, rows };
if (write) fs.writeFileSync(file, JSON.stringify(report, null, 2) + "\n");
else {
	function compare(a, b) {
		if (a === b) return;
		if (typeof a === "number") return close(a, b);
		assert.deepEqual(Object.keys(a), Object.keys(b));
		for (const k of Object.keys(a)) compare(a[k], b[k]);
	}
	compare(report, require(file));
}
console.log("異面塗層、正反互換、照射分配、質量、能量及加密網格通過");
