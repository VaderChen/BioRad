if (require.main === module) process.chdir(__dirname);
const { probe, inputs } = require("./probe.cjs");
const { run } = require("./model.cjs");
const { verify } = require("../array-report.cjs");
const { close } = require("../verify-artery.cjs");
const { coupler } = require("../coupler.cjs");
const { ref } = require("../zones.cjs");
const { spec } = require("../elytron.json");
const { writeFileSync } = require("node:fs");
const assert = require("node:assert/strict");
const name = process.argv[2],
	m = +process.argv[3],
	t = require("./winner-" + name + ".json").best.t;
const L = 0.55,
	width = 0.16 / t.copies / L,
	link = coupler(width);
const foils = [100, 50, 10];
function inspect(j, a, b, p, env, r, u) {
	const n = t.copies * 8,
		d = b.design;
	const pipes = u.cfg.header.pipes.flat();
	assert(
		pipes.length === 2 &&
			u.paths.length === 1 &&
			u.path.length === 2 * b.segments,
	);
	const area = (v) => Math.PI * (v.outer ** 2 - v.r ** 2);
	const metal =
		((4 * b.copies * L) / 2) *
		pipes.reduce((s, v) => s + area(v), 0) *
		spec.density;
	const fluid =
		((4 * b.copies * L) / 2) *
		pipes.reduce((s, v) => s + Math.PI * v.r ** 2 * (v.vapor ? 4 : 770), 0);
	const delta = width / 2 - 2 * pipes.reduce((s, v) => s + v.outer, 0);
	assert(delta >= 0.0002 && link.utilization < 1);
	for (const [i, z] of a.designs.entries()) {
		verify(z);
		close(z.mass.headerCharge, fluid);
		close(z.mass.headerMetal, metal);
		close(z.mass.joints, n * 0.0005);
		close(z.mass.armKits, ((link.drive + link.mass) * n) / 4);
		assert((z.total - z.mass.hardware) / (0.5 * n) < link.load);
		assert(z.n === n && z.total <= ref.total && z.rackMass.usage <= 0.9);
		assert(z.mass.ports === 0.0016 * t.copies);
		for (const y of z.results) {
			close(
				y.tev,
				343.15 -
					(y.watts * (1 / p.film + 1 / env[i].contact + u.cfg.plate / spec.k)) /
						0.16,
			);
			assert(
				y.speed <= 35 &&
					y.returnK >= 318.15 &&
					y.drop <= a.pressure &&
					y.capUse <= 0.78 &&
					y.wickUse <= 0.78,
			);
		}
	}
}
const x = probe(t, name, m, foils, inputs, 0.012, inspect);
console.log(name, m, x.bounds);
writeFileSync("verified-" + name + "-" + m + ".json", JSON.stringify(x));
assert(!x.bounds.failed.length);
