// 僅改管壁分布，保持外徑、末端厚度及其他所有參數。
const { check, close } = require("./verify-artery.cjs");
const { controls } = require("./artery.json");
const { designs, rows } = require("./furl.json");
const { ratios, clearance } = require("./furl.cjs");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const file = __dirname + "/furl-wall.json";
const t = structuredClone(designs.both.t);
t.design.root = t.design.tip;
let gains;
const z = check(t, "both", controls, (a, b) => {
	assert(clearance(t, a.designs[0]) >= 0.0002);
	gains = ratios(a, "both");
	for (const k of Object.keys(gains))
		close(gains[k], ratios(b, "both")[k], 1e-4);
});
const ratio = Math.min(
	...rows.both.grid.flatMap((v, j) =>
		v.watts.map((w, i) => w / z.grid[j].watts[i]),
	),
);
const result = {
	gains,
	total: z.total,
	ratio,
	specific: (ratio * z.total) / rows.both.total,
	usage: z.usage,
};
assert(result.total < rows.both.total && result.specific < 1);
if (process.argv.includes("--write"))
	fs.writeFileSync(file, JSON.stringify(result, null, 2) + "\n");
else {
	const expected = require(file);
	for (const k of ["total", "ratio", "specific", "usage"])
		close(result[k], expected[k]);
	for (const k of Object.keys(gains)) close(gains[k], expected.gains[k]);
}
console.log(result);
