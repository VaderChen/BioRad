const assert = require("node:assert/strict"),
	fs = require("node:fs");
const { allowance, search, corners } = require("./artery.cjs");
const { scenarios, skin } = require("./selective.cjs");

const { structure } = require("./ribs.cjs");

const { ref } = require("./zones.cjs");
const { radiator, evaluate } = require("./array.cjs");
const { make } = require("./leaf-array.cjs");
const { verify } = require("./array-report.cjs");
const { selected: previous } = require("./selective.json");
const file = __dirname + "/artery.json";
const write = process.argv.includes("--write");
const names = ["stock", "high", "stretch", "both"];
function generate() {
	const selected = {},
		stats = {};
	for (const name of names)
		for (const paths of [1, 2]) {
			const key = name + paths;
			const data = process.argv[3]
				? JSON.parse(fs.readFileSync(process.argv[3] + key + ".json"))
				: search(18000, name, paths);
			const { best, ...s } = data;
			assert(s.name === name && s.paths === paths && s.steps === 18000);
			stats[key] = s;
			for (const choice of ["peak", "light", "reserve", "specific"]) {
				if (
					!best[choice] ||
					(choice !== "peak" &&
						(paths === 2 ||
							(choice === "specific" && name !== "both") ||
							(choice === "reserve" && name !== "both")))
				)
					continue;
				selected[key + (choice === "peak" ? "" : choice)] = {
					name,
					t: best[choice].t,
				};
			}
		}
	return { stats, selected };
}
const { check, close } = require("./verify-artery.cjs");
const { selected, stats } = write ? generate() : require(file);
function comparator(p, mesh, foil = 100) {
	const control = require("./leaf.json").refs.find((x) => x.foil === foil);
	const t = {
		...control.t,
		pore: 1.1e-6,
		design: {
			...skin({ design: control.t.design, coverage: 1 }, p, 8).design,
			ta: foil === 100 ? control.t.design.ta : 4e-6,
		},
	};
	const r = radiator(2, mesh, t.design);
	return corners.map((x) => {
		const z = evaluate(
			make(r, t, { ...x, film: p.film, panelCeiling: 800, budget: ref.total }),
		);
		verify(z);
		assert(z.total <= ref.total);
		assert(z.results.every((y) => y.drop <= allowance(t.design)));
		return z.results.map((a) => a.watts);
	});
}
const controls = {},
	thin = {};
for (const foil of [50, 10]) {
	thin[foil] = {};
	for (const name of names) {
		console.log(foil, name);
		const a = comparator(scenarios[name], 64, foil),
			b = comparator(scenarios[name], 128, foil);
		a.forEach((set, j) => set.forEach((w, i) => close(w, b[j][i], 1e-4)));
		thin[foil][name] = a;
	}
}
for (const name of names) {
	const a = comparator(scenarios[name], 64),
		b = comparator(scenarios[name], 128);
	a.forEach((set, j) => set.forEach((w, i) => close(w, b[j][i], 1e-4)));
	controls[name] = a;
}
const bad = previous.both.design;
for (const paths of [0, -1, 1.5]) assert(!structure({ ...bad, paths }));
assert(!structure({ ...bad, paths: 10, a: 0.0001 }));
assert(structure({ ...bad, paths: 1 }));
assert.equal(corners.length, 8);
assert.equal(new Set(corners.map((x) => JSON.stringify(x))).size, 8);
const rows = {};
for (const [key, { name, t }] of Object.entries(selected)) {
	console.log(key);
	rows[key] = check(t, name, controls);
}
assert(rows.both1.gain > 10 && rows.both1.matched < 10);
const result = { selected, stats, corners, controls, rows, thin };
if (write) fs.writeFileSync(file, JSON.stringify(result, null, 2) + "\n");
else {
	function equal(a, b) {
		if (a === b) return;
		if (typeof a === "number") return close(a, b);
		assert.deepEqual(Object.keys(a), Object.keys(b));
		for (const k in a) equal(a[k], b[k]);
	}
	equal(result, require(file));
}
console.log("液脈截面、外壓、質量、八組條件、四環境、雙網格與雙對照驗算通過");
