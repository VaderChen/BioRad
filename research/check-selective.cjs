const assert = require("node:assert/strict"),
	fs = require("node:fs");
const { run, search, scenarios, skin } = require("./selective.cjs");
const { refine } = require("./selective-local.cjs");
const { residual } = require("./selective-residual.cjs");
const { ref } = require("./zones.cjs");
const { verify } = require("./array-report.cjs");
const { layout } = require("./colony.cjs");
const { solve } = require("./leaf-array.cjs");
const { spec } = require("./elytron.json");
const { structure } = require("./ribs.cjs");
const { mass, forest } = require("./bifacial.cjs");
const file = __dirname + "/selective.json";
const write = process.argv.includes("--write");
function generate() {
	const selected = {},
		stats = {};
	const load = (k, f) =>
		process.argv[3]
			? JSON.parse(fs.readFileSync(process.argv[3] + k + ".json"))
			: f();
	for (const name of Object.keys(scenarios)) {
		const first = load(name, () => search(115000, name));
		const final =
			name === "moderate"
				? first
				: load(name + "L", () => refine(first, 40000));
		assert(
			first.name === name && first.steps === 115000 && final.name === name,
		);
		stats[name] = {
			bins: first.bins,
			panels: first.count,
			initial: first.steps,
			refined: final.pass ? final.steps : 0,
			pass: final.pass ?? 0,
		};
		selected[name] = final.best.peak.t;
		if (name === "stock") selected.reserve = final.best.reserve.t;
		if (name === "stretch" || name === "both")
			selected[name + "Light"] = final.best.light.t;
	}
	return { stats, selected };
}
const { stats, selected } = write ? generate() : require(file);
function close(x, y, t = 1e-8) {
	assert(Math.abs(x - y) <= t * Math.max(1, Math.abs(y)), x + " ≠ " + y);
}
const controls = {};
for (const [name, p] of Object.entries(scenarios)) {
	const design = skin({ design: ref.t.design, coverage: 1 }, p, 8);
	function control(mesh) {
		const t = { ...ref.t, pore: 1.1e-6, design: design.design };
		return solve(t, mesh, { panelCeiling: 800, film: p.film });
	}
	const z = control(64),
		fine = control(128);
	verify(z);
	verify(fine);
	assert(z.total <= ref.total);
	const watts = z.results.map((a) => a.watts);
	watts.forEach((w, i) => close(w, fine.results[i].watts, 1e-4));
	controls[name] = { watts, total: z.total };
}
const original = solve(ref.t, 64, { panelCeiling: 800 });
original.results.forEach((x, i) => close(x.watts, ref.watts[i]));
function check(t, name, mods = {}, x = {}) {
	const p = { ...scenarios[name], ...mods };
	const r = skin(t, p, 64, x),
		z = run(t, p, 64, x, r),
		fine = run(t, p, 128, x);
	assert(z && fine, JSON.stringify({ name, mods, x }));
	verify(z);
	verify(fine);
	const { n, total, gain, watts, usage } = z;
	assert(
		total <= ref.total &&
			z.rackMass.usage <= 0.9 &&
			z.part.usage <= 1 &&
			z.results[0].headroom >= 3000,
	);
	const { cfg } = layout(t, r, { ...x, film: p.film });
	const R = (1 / p.film + 1 / cfg.contact + cfg.plate / spec.k) / 0.16;
	const d = structure(t.design, 1024);
	assert.equal(t.coverage, 1);
	const area = n * t.design.count * 2 * d.L * (2 * d.b + Math.PI * t.design.R);
	close(n * z.part.masses.finish, area * (t.design.coat + mass(forest)));
	for (const [i, y] of z.results.entries()) {
		close(y.watts, fine.watts[i], 1e-4);
		close(y.tev, 343.15 - R * y.watts);
		assert(y.speed <= 35 && y.returnK >= 318.15 && y.duty < 600);
	}
	const res = residual(z, r.design, x.shade);
	const matched = Math.min(...watts.map((w, i) => w / controls[name].watts[i]));
	close(gain, Math.min(...watts.map((w, i) => w / ref.watts[i])));
	const a = z.results[0];
	return {
		n,
		total,
		watts,
		gain,
		usage,
		area,
		headroom: a.headroom,
		capUse: a.capUse,
		returnK: a.returnK,
		energyError: Math.max(...res.map((y) => y.error)),
		pressureError: Math.max(...res.map((y) => y.pressure)),
		...(Object.keys(mods).length || Object.keys(x).length ? {} : { matched }),
	};
}
const rows = {};
for (const [key, t] of Object.entries(selected)) {
	console.log(key);
	rows[key] = check(t, key === "reserve" ? "stock" : key.replace("Light", ""));
}
const t = selected.stretch;
for (const [key, m] of Object.entries({
	lower: { epsilon: 0.9 },
	cool: { film: 60000 },
	below: { film: 64000 },
	above: { film: 65000 },
}))
	rows[key] = check(t, "stretch", m);
rows.shade = check(t, "stretch", {}, { shade: 0.08 });
rows.rear = check(t, "stretch", {}, { albedo: 1 });
assert(rows.below.gain < 10 && rows.above.gain >= 10);
assert(
	rows.stretch.gain > 10 && rows.stretch.matched < 10 && rows.stock.gain < 10,
);
assert(rows.lower.gain < 10 && rows.shade.gain < 10 && rows.rear.gain < 10);
assert(!run(t, scenarios.stretch, 8, { minor: 3 }));
assert(!run(t, scenarios.stretch, 8, { add: 0.002 }));
const report = { scenarios, stats, selected, controls, rows };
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
console.log("固定與更新對照、質量、焓、壓力、雙網格、直接重解與門檻檢核通過");
