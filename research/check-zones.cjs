const assert = require("node:assert/strict");
const { run, root, search, ref, ratio } = require("./zones.cjs");
const { spec: s } = require("./elytron.json");
const { settings } = require("./array.cjs");
const { verify } = require("./array-report.cjs");
const fs = require("node:fs");
const file = __dirname + "/zones.json";
function generate() {
	const { steps, bins, best } = search(320000);
	const inputs = { ...best };
	for (const h of [100, 2])
		inputs["foil" + h] = search(h === 100 ? 16000 : 40000, h).best.power;
	return {
		steps,
		bins,
		inputs: Object.fromEntries(
			["z1", "z2", "z3", "specific", "margin", "foil100", "foil2"].map((k) => [
				k,
				inputs[k].t,
			]),
		),
	};
}
const write = process.argv.includes("--write");
const { steps, bins, inputs } = write ? generate() : require(file);
function check(t, extra = {}) {
	const z = run(t, 64, extra);
	assert(z);
	const fine = run(t, 128, extra);
	assert(fine);
	for (const a of [z, fine]) verify(a);
	assert(z.total <= ref.total);
	const c = root(t, extra);
	let inventory = 0;
	for (const pair of c.header.pipes) {
		for (const [j, p] of pair.entries()) {
			const count = t.zones * (j ? 2 : 4);
			assert.equal(p.n * count, z.n);
			inventory +=
				Math.PI *
				count *
				p.length *
				((p.outer ** 2 - p.r ** 2) * s.density +
					p.r ** 2 * (p.vapor ? 4 : 760));
		}
	}
	assert(
		Math.abs(inventory - z.mass.headerCharge - z.mass.headerMetal) < 1e-10,
	);
	for (const [i, x] of z.results.entries()) {
		assert(Math.abs(x.watts / fine.results[i].watts - 1) < 1e-4);
		assert(
			x.speed <= 35 &&
				x.header.vapor > 0 &&
				x.header.liquid > 0 &&
				x.vapor >= x.header.vapor + x.collector &&
				x.liquid >= x.header.liquid,
		);
		assert(
			Math.abs(
				x.drop -
					x.wick -
					x.vapor -
					x.liquid -
					x.branch -
					(require("./array.cjs").sat(c.root).liquid *
						c.acceleration *
						(z.height + z.width)) /
						2,
			) < 1e-6,
		);
		assert(
			Math.abs(
				((settings.root - x.tev) * c.area) /
					(1 / c.film + 1 / c.contact + c.plate / s.k) -
					x.watts,
			) < 1e-3,
		);
	}
	return {
		n: z.n,
		total: z.total,
		plate: c.plate,
		mass: z.mass,
		usage: z.usage,
		gain: ratio(z, ref.watts),
		watts: z.results.map((x) => x.watts),
		cap: z.results.map((x) => x.capUse),
		headroom: z.results[0].headroom,
	};
}
const rows = Object.fromEntries(
	Object.entries(inputs).map(([k, t]) => [k, check(t)]),
);
rows.stressed = check(inputs.margin, { hardware: 0.17, minor: 3 });
assert(!run(inputs.z2, 8, { hardware: 0.25 }));
assert(!run({ ...inputs.z2, pore: 5e-6 }, 8));
const report = { steps, bins, inputs, rows };
if (write) fs.writeFileSync(file, JSON.stringify(report, null, 2) + "\n");
else {
	const compare = (x, y) => {
		if (typeof x === "number")
			return assert(Math.abs(x - y) < 1e-8 * Math.max(1, Math.abs(x)));
		assert.deepEqual(Object.keys(x), Object.keys(y));
		for (const k in x) compare(x[k], y[k]);
	};
	compare(rows, require(file).rows);
}
console.log("分區質量、輸送壓降、焓平衡、熱阻及加密網格通過");
// 固定雙區方案的單片結構，放寬至等溫、零遮蔽、零管損。
const { limits } = require("./ceilings.cjs");
const { structure } = require("./ribs.cjs");
const d = inputs.z2.design,
	part = structure(d, 1024);
const q =
	(limits(d, part, 192)[0].watts * (settings.root ** 4 - s.space ** 4)) /
	(s.source ** 4 - s.space ** 4);
const required = 4 * Math.ceil((10 * ref.watts[0]) / (4 * q));
const mass =
	required *
	(part.mass + settings.joint + settings.deployment + settings.harness);
assert(mass + rows.z2.mass.hardware + rows.z2.mass.evaporator > ref.total);
console.log({ q, required, mass });
