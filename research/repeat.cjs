const { simulate, defaults } = require(process.argv[2] + "/model.js");
const rows = [];
for (const inclination of [0, 1, 2, 3, 5, 10, 15, 35]) {
	const p = { ...defaults, temp: 350, levels: 8, form: 1, inclination };
	const trials = Array.from(
		{ length: 10 },
		(_, i) => simulate(p, 8192, 99991 * (i + 1)).network.specific,
	);
	const mean = trials.reduce((a, b) => a + b) / trials.length;
	const se = Math.sqrt(trials.reduce((a, x) => a + (x - mean) ** 2, 0) / 90);
	rows.push({ inclination, mean, se, trials });
}
console.table(
	rows.map(({ inclination, mean, se }) => ({ inclination, mean, se })),
);
require("node:fs").writeFileSync(
	"research/repeat.json",
	JSON.stringify(rows, null, 2),
);
