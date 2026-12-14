if (require.main === module) process.chdir(__dirname);
const { run } = require("./model.cjs");
const { inputs } = require("./probe.cjs");
const { residual } = require("../selective-residual.cjs");
const { verify } = require("../array-report.cjs");
const { close } = require("../verify-artery.cjs");
const { ref } = require("../zones.cjs");
const { coupler } = require("../coupler.cjs");
const { writeFileSync } = require("node:fs");
const assert = require("node:assert/strict");
const name = process.argv[2],
	t = require("./winner-" + name + ".json").best.t;
const coarse = require("./verified-" + name + "-32.json");
const result = {},
	foils = [10, 50, 100];
function compare(a, b) {
	for (const f of foils) close(a.ratios[f], b.ratios[f], 0.0001);
	for (let j = 0; j < 8; j++)
		for (let i = 0; i < 4; i++) {
			close(a.grid[j].watts[i], b.grid[j].watts[i], 0.0001);
			for (const f of foils)
				close(a.grid[j].controls[f][i], b.grid[j].controls[f][i], 0.0001);
		}
}
for (const id of [
	"nominal",
	...new Set(foils.map((f) => coarse.bounds.worst[f].id)),
]) {
	const x = id === "nominal" ? {} : { ...inputs[id], add: 0.012 };
	let err = 0,
		mass;
	const a = run(t, name, 64, x, undefined, foils, (z, b, p, env, r, u) => {
		for (const [j, d] of z.designs.entries()) {
			verify(d);
			for (const q of residual(d, r.design, env[j].shade, 64))
				err = Math.max(err, q.error);
		}
		mass = z.designs[0].mass;
	});
	const b = run(t, name, 128, x, undefined, foils);
	compare(a, b);
	if (id !== "nominal") compare(a, coarse.grid[id]);
	result[id] = { inputs: x, residual: err, mass, ...a };
	console.log(name, id, a.ratios, err);
}
const noPair = run({ ...t, pair: false }, name, 8);
assert(!noPair);
const link = coupler(0.16 / (0.55 * t.copies));
const oldMass = result.nominal.total + 2 * t.copies * (link.drive - link.mass);
assert(oldMass > ref.total);
result.unpairedMass = oldMass;
result.link = link;
writeFileSync("fine-" + name + ".json", JSON.stringify(result, null, 2));
