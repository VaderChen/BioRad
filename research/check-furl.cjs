const assert = require("node:assert/strict"),
	fs = require("node:fs");
const { check, close } = require("./verify-artery.cjs");
const { controls, rows: prior, corners, thin } = require("./artery.json");
const { ratios, clearance, search } = require("./furl.cjs");
const { sized } = require("./frond.cjs");
const { spec } = require("./elytron.json");
const { layout } = require("./colony.cjs");
const { skin, scenarios } = require("./selective.cjs");
const { structure } = require("./ribs.cjs");
const file = __dirname + "/furl.json",
	write = process.argv.includes("--write");
function generate() {
	const stats = {},
		designs = {};
	for (const name of ["stock", "high", "stretch", "both"]) {
		const { best, ...data } = process.argv[3]
			? JSON.parse(fs.readFileSync(process.argv[3] + name + ".json"))
			: search(name, 20000);
		assert(data.name === name && data.steps === 20000 && best.peak);
		stats[name] = data;
		for (const key of name === "both"
			? ["peak", "reserve", "light", "specific"]
			: ["peak"]) {
			designs[name + (key === "peak" ? "" : key)] = { name, t: best[key].t };
		}
	}
	return { stats, designs };
}
const { stats, designs } = write ? generate() : require(file);
const rows = {};
for (const [key, { name, t }] of Object.entries(designs)) {
	console.log(key);
	const d = t.design;
	assert(!structure({ ...d, wc: 3.9e-6 }));
	let extra;
	const row = check(t, name, controls, (a, b) => {
		const z = a.designs[0],
			f = sized(z.n, t.layer),
			H = z.n * t.layer;
		assert(
			clearance(t, z) >= 0.0002 && z.usage <= 0.99 && z.rackMass.usage <= 0.9,
		);
		const metal =
			Math.PI *
			spec.density *
			f.rails *
			((2 * f.radius - f.wall) * f.wall * f.length +
				H *
					((2 * f.post - f.skin) * f.skin +
						(f.cord ** 2 * (f.length / f.pitch - 1)) / 2));
		close(metal, z.rackMass.metal);
		close(z.mass.hardware, 0.12 + metal + f.fasteners + (t.copies - 1) * 0.005);
		close(
			z.mass.panels,
			z.n * Object.values(z.part.masses).reduce((x, y) => x + y),
		);
		const g = ratios(a, name),
			fine = ratios(b, name);
		for (const k of Object.keys(g)) close(g[k], fine[k], 1e-4);
		const ablation = [];
		for (const layer of [t.layer, 0.004])
			for (const wc of [d.wc, 10e-6]) {
				const v = { ...t, layer, design: { ...d, wc } };
				const raw = layout(v, skin(v, scenarios[name], 8));
				ablation.push({ layer, wc, mass: raw.total * t.copies });
			}
		close(ablation[0].mass, a.total);
		assert(ablation[1].mass >= a.total && ablation[2].mass >= a.total);
		extra = {
			g,
			ablation,
			metal,
			clearance: clearance(t, z),
			rackUsage: z.rackMass.usage,
			parts: z.mass,
		};
	});
	rows[key] = { ...row, ...extra };
	console.log(key, row.total, extra.g);
}
assert(
	rows.both.g[10] >
		Math.min(
			...prior.both1.grid.flatMap((v, j) =>
				v.watts.map((w, i) => w / thin[10].both[j][i]),
			),
		),
);
assert(
	rows.bothlight.total < prior.both1light.total &&
		rows.bothlight.g.original > 10,
);
assert(corners.length === 8);
const result = { stats, designs, rows };
if (write) fs.writeFileSync(file, JSON.stringify(result, null, 2) + "\n");
else {
	function equal(a, b) {
		if (a === b) return;
		if (typeof a === "number") return close(a, b);
		assert(a && b && typeof a === "object");
		assert.deepEqual(Object.keys(a), Object.keys(b));
		for (const k of Object.keys(a)) equal(a[k], b[k]);
	}
	equal(result, require(file));
}
console.log("層距、冷凝芯、回液、支架用量、雙網格及四組對照驗算通過");
