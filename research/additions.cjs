const { writeFileSync } = require("node:fs");
const dir = process.argv[2];
const { defaults, simulate } = require(dir + "/model.js");
const { forms } = require(dir + "/botany.js");
const rows = [];
for (const form of [4, 5, 6, 7, 8, 9]) {
	const p = { ...defaults, temp: 350, form };
	const result = simulate(p, 1024);
	const { watts, specific, mass, residual, minK } = result.network;
	rows.push({
		name: forms[form],
		watts,
		mass,
		specific,
		residual,
		minK,
		visibility: result.visibility,
		area: result.area,
		rays: result.rays,
	});
}
console.table(rows);
writeFileSync(
	"research/additions.json",
	JSON.stringify({ settings: { ...defaults, temp: 350 }, rows }, null, 2),
);
