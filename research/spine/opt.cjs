if (require.main === module) process.chdir(__dirname);
const fs = require("node:fs");
const paired = process.argv.includes("--pair");
const name = process.argv[2],
	steps = Number(process.argv[3]),
	massMargin = paired ? 0.012 : 0;
const fields = {
	v: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
	trunkV: [5, 6, 7, 8, 9, 10, 11, 12, 14, 16],
	leafTip: [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4],
	stemTip: [0.9, 1.1, 1.2, 1.4, 1.6, 1.8, 2],
	segments: [5, 10],
	hv: [14, 16, 18, 20, 22, 24, 26],
	hl: [1, 1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.4],
	pore: [0.325, 0.35, 0.375, 0.4],
	subcool: [12, 13, 14, 14.5, 15, 15.5, 16],
	vaporExponent: [2, 2.25, 2.5, 2.75, 3],
	liquidExponent: [2, 2.25, 2.5, 2.75, 3],
	pitch: [500, 550, 600, 650, 700, 750, 800, 850],

	rib: [20, 22, 24, 26, 28, 30, 35, 40],
	layer: [2, 2.25, 2.5, 2.75, 3],
	count: [150, 160, 170, 180, 190, 200, 210, 220, 230, 240],
	R: [270, 275, 280, 285, 290, 295, 300, 305, 310, 315, 320, 325],
	h: [0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.15, 1.2, 1.25],
	tip: [1.75, 1.8, 1.85, 1.9, 1.95, 2, 2.1, 2.2],
	wc: [4.25, 4.5, 4.75, 5, 5.25, 5.5, 6],
	a: [66, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80],
	ta: [2.45, 2.5, 2.55, 2.6, 2.65, 2.7, 2.8, 2.9],
};
if (paired) {
	delete fields.trunkV;
	delete fields.stemTip;
}
const keys = Object.keys(fields),
	seen = new Set();
let seed = 35;
function pick(arr) {
	seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
	return arr[Math.floor((arr.length * seed) / 4294967296)];
}
const pool = [];
const { run } = require("./model.cjs");
const combined = {
	film: 0.9,
	k: 0.9,
	minor: 0.25,
	h: 0.95,
	a: 0.97,
	wc: 0.95,
	shade: 0.01,
};
const test = (t) => {
	const key = JSON.stringify(t);
	if (seen.has(key)) return;
	seen.add(key);
	const high = run(
		t,
		name,
		8,
		{ h: 1.05, a: 1.03, wc: 1.05, add: massMargin },
		[6],
	);
	if (!high || high.usage > 0.99) return;
	const load = run(
		t,
		name,
		8,
		{ h: 1.05, a: 0.97, wc: 0.95, minor: 0.25 },
		[6, 0],
	);
	if (!load || load.headroom < 3300 || load.cap > 0.77 || load.returnK < 318.35)
		return;
	const harsh = run(t, name, 8, combined, [0, 4]);
	if (!harsh || harsh.returnK < 318.35 || harsh.headroom < 3300) return;
	const score = harsh.ratios[100];
	if (pool.length === 16 && score <= pool.at(-1).score) return;
	const dry = run(
		t,
		name,
		8,
		{ film: 0.9, h: 1.05, a: 0.97, wc: 0.95, minor: 0.25 },
		[6, 0],
	);
	if (!dry || dry.returnK < 318.35 || dry.headroom < 3300) return;
	pool.push({ t, score, mass: high.total, cap: load.cap });
	pool.sort((a, b) => b.score - a.score || a.mass - b.mass);
	if (pool.length > 16) pool.pop();
};
if (paired) {
	for (const item of require("./spine-" + name + "-0.json").pool.slice(0, 4))
		test({ ...item.t, pair: true });
} else
	for (const t of require("./seeds.json")) {
		for (let subcool of [14, 14.5, 15, 15.5, 16])
			for (let hv of [16, 18, 20, 22]) test({ ...t, subcool, hv, spine: true });
	}
if (!pool.length) throw Error("no seed");
console.log("start", pool[0].score);
for (let j = 1; j <= steps; j++) {
	let t = structuredClone(pick(pool).t);
	let size = pick([1, 2, 2, 3, 3, 4, 5, 6]);
	for (let i = 0; i < size; i++) {
		let k = pick(keys),
			x = pick(fields[k]);
		if (k in t.design) t.design[k] = k === "count" ? x : x / 1e6;
		else
			t[k] =
				x /
				(["rib", "pitch", "pore"].includes(k) ? 1e6 : k === "layer" ? 1000 : 1);
	}
	t.design.root = t.design.tip;
	test(t);
	if (j % 1000 === 0)
		console.log(name, massMargin, j, pool[0].score, pool[0].mass);
}
fs.writeFileSync(
	(paired ? "./paired-" : "./spine-") + name + "-" + massMargin + ".json",
	JSON.stringify(
		{ name, steps, seed, unique: seen.size, best: pool[0], pool },
		null,
		2,
	),
);
