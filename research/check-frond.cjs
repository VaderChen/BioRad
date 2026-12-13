const assert = require("node:assert/strict"),
	fs = require("node:fs");
const { solve, options, search } = require("./frond.cjs");
const { ref, root } = require("./zones.cjs");
const { sat, pipeDrop } = require("./array.cjs");
const { verify } = require("./array-report.cjs");
const old = require("./bifacial.json").selected.peak;
const file = __dirname + "/frond.json",
	write = process.argv.includes("--write");
function generate() {
	const get = (i) =>
		process.argv[3 + i]
			? JSON.parse(fs.readFileSync(process.argv[3 + i]))
			: search(160000, !!i);
	const { best, ...stats } = get(0),
		{ best: u, ...uniform } = get(1);
	const selected = Object.fromEntries(
		["peak", "specific", "light", "margin", "plain"].map((k) => [k, best[k].t]),
	);
	selected.uniform = u.peak.t;
	return { stats, uniform, selected };
}
const { stats, uniform, selected } = write ? generate() : require(file);
function close(x, y, t = 1e-8) {
	assert(Math.abs(x - y) <= t * Math.max(1, Math.abs(y)), x + " ≠ " + y);
}
function raw(t, x) {
	const opts = { ...require("./return-loop.cjs").options(t), ...options(t, x) };
	const p = require("./bifacial.cjs").finish(t.design, t.coverage);
	return require("./leaf-array.cjs").make(
		require("./trellis.cjs").panel(p, 8),
		t,
		{ ...opts, ...root(t, opts) },
	);
}
function check(t, x = {}) {
	const z = solve(t, 64, x),
		fine = solve(t, 128, x);
	assert(z && fine);
	verify(z);
	verify(fine);
	const { paths, cfg, rows } = raw(t, x),
		m = z.mass;
	assert(z.total <= ref.total && z.rackMass.usage <= 0.9 && z.part.usage <= 1);
	close(m.armKits, rows * 4 * 0.003);
	close(m.deploy, 0);
	close(m.joints, z.n * 0.001);
	close(m.harness, z.n * 0.00025);
	close(m.hardware, 0.135 + z.rackMass.metal + (x.add ?? 0));
	for (const [idx, key] of ["vapor", "liquid"].entries()) {
		let metal = 0,
			charge = 0;
		function count(p, mult) {
			metal += mult * p.length * Math.PI * (p.outer ** 2 - p.r ** 2) * 2700;
			charge += mult * p.length * Math.PI * p.r ** 2 * (idx ? 770 : 4);
		}
		for (const pair of paths[0].slice(0, rows)) count(pair[idx], 2);
		for (const [j, path] of paths.entries()) {
			const pipes = path.slice(rows - j).map((a) => a[idx]);
			assert.equal(pipes.length, t.widths[j] * t.segments);
			for (const [i, p] of pipes.entries()) {
				close(p.n, (i + 1) / t.segments);
				close(p.length, 1.05 / t.segments);
				const next = pipes[i + 1];
				const loss =
					t.segments > 1 && next
						? (x.stepLoss ?? 1) * (1 - (p.r / next.r) ** 2)
						: 0;
				close(
					p.minor ?? cfg.minor,
					loss + ((i + 1) % t.segments ? 0 : cfg.minor),
				);
				count(p, 4);
			}
		}
		close(m[key + "Metal"], metal);
		close(m[key + "Charge"], charge);
		for (const a of z.results) {
			const prop = sat(idx ? 343.15 : a.tev - 4);
			const drop = Math.max(
				...paths.map((path) =>
					path.reduce(
						(sum, pair) => sum + pipeDrop(pair[idx], a.rate, prop, cfg).dp,
						0,
					),
				),
			);
			close(a[key], a.header[key] + (idx ? 0 : a.collector) + drop);
		}
	}
	for (const [i, w] of z.watts.entries()) close(w, fine.watts[i], 1e-4);
	close(z.gain, Math.min(...z.watts.map((w, i) => w / ref.watts[i])));
	const { n, total, gain, watts, usage } = z;
	return {
		n,
		total,
		gain,
		watts,
		usage,
		frame: z.rackMass.usage,
		part: z.part.usage,
		headroom: z.results[0].headroom,
		capUse: z.results[0].capUse,
	};
}
const rows = {};
for (const [k, t] of Object.entries(selected)) {
	console.log(k);
	rows[k] = check(t);
}
for (const [key, x] of Object.entries({
	rear: { albedo: 1 },
	front: { albedo: 0 },
	loss: { stepLoss: 2 },
}))
	rows[key] = check(selected.peak, x);
rows.stress = check(selected.margin, { minor: 3, add: 0.05 });
rows.shared = check({ ...old, segments: 1 });
for (const segments of [1, 4])
	rows["pair" + segments] = check({
		...old,
		leafTip: 0.9,
		leafBase: 1.08,
		segments,
	});
assert(
	rows.pair4.total < rows.pair1.total &&
		rows.rear.gain < rows.peak.gain &&
		rows.front.gain > rows.peak.gain,
);
assert.throws(() => raw({ ...selected.peak, segments: 3 }), RangeError);
assert(!solve(selected.peak, 8, { add: 0.005 }));
const report = { stats, uniform, selected, rows };
if (write) fs.writeFileSync(file, JSON.stringify(report, null, 2) + "\n");
else
	for (const [k, row] of Object.entries(rows))
		for (const [key, v] of Object.entries(row))
			[v]
				.flat()
				.forEach((x, i) => close(x, [require(file).rows[k][key]].flat()[i]));
console.log("複葉支架、逐段質量、壓降、熱平衡與加密網格通過");
