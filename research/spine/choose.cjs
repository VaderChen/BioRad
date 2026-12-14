if (require.main === module) process.chdir(__dirname);
const { probe, inputs } = require("./probe.cjs");
const { run } = require("./model.cjs");
const { writeFileSync } = require("node:fs");
const name = process.argv[2],
	path = "paired-" + name + "-0.012";
const { pool } = require("./" + path + ".json");
const results = [];
for (const [i, u] of pool.entries()) {
	const reduced = [26, 24, 58, 30, 56, 67, 75, 3, 62, 60, 127, 123, 95].map(
		(j) => inputs[j],
	);
	const z = probe(u.t, name, 8, [100], reduced);
	if (z.bounds.failed.length || z.bounds.worst[100].gain < 10.01) continue;
	results.push({ t: u.t, id: i, b: z.bounds });
}
results.sort((a, b) => b.b.worst[100].gain - a.b.worst[100].gain);
console.log(name, results.length);
for (const s of results) {
	let v = probe(s.t, name, 8, [100, 50, 10]);
	if (v.bounds.failed.length || v.bounds.worst[100].gain < 10.01) continue;
	console.log(name, s.id, v.bounds);
	writeFileSync(
		"winner-" + name + ".json",
		JSON.stringify({ name, best: s, coarse: v.bounds }, null, 2),
	);
	break;
}
