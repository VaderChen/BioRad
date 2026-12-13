// 逐排設計主脈與側脈，固定 70°C 共用根部。梢端在前。
const { settings, radiator, layout, evaluate } = require("./array.cjs");
const { structure } = require("./ribs.cjs");

const { controls, area } = require("./foil.json");
const base = require("./coatings.json")[2].design;

const reference = controls.find((x) => x.foil === 100);
const old = require("./array.json").searches[2].lightest;
const config = { ...settings, area, minK: 324.15 };
const score = (z) =>
	Math.min(...z.results.map((x, i) => x.watts / reference.results[i].watts));
const um = (x) => x / 1e6;
function shapes(total, lower = 1, row = []) {
	if (!total) return [row];
	if (row.length === 8) return [];
	const out = [];
	for (let j = lower; j <= Math.min(total, 4); j++)
		out.push(...shapes(total - j, j, [...row, j]));
	return out;
}
function designs() {
	const list = [base];
	for (const h of [2, 2.5, 3, 4])
		for (const count of [70, 80, 90, 100, 110, 120])
			for (const a of [90, 105, 120]) {
				let best = Infinity,
					design;
				for (let R = 700; R <= 1200; R += 25) {
					if (2 * count * um(R) > 0.2) continue;
					for (const power of [1.4, 1.7, 2, 2.3])
						for (let root = 6; root <= 18; root += 0.5) {
							const d = {
								...base,
								h: um(h),
								count,
								R: um(R),
								a: um(a),
								power,
								root: um(root),
							};
							const z = structure(d, 64);
							if (!z || z.usage > 0.95) continue;
							if (z.mass < best) {
								best = z.mass;
								design = d;
							}
							break;
						}
				}
				if (design && structure(design, 1024).usage <= 0.95) list.push(design);
			}
	return list;
}
function make(rad, t, extra = {}) {
	const {
		widths,
		v,
		l,
		trunkV,
		trunkL,
		pore,
		vaporExponent,
		liquidExponent,
		minVaporWall,
	} = t;
	return layout(rad, widths.length, widths, v, l, {
		...config,
		trunkV,
		trunkL,
		pore,
		vaporExponent,
		liquidExponent,
		minVaporWall,
		...extra,
	});
}
function solve(t, mesh = 64, extra = {}) {
	return evaluate(make(radiator(2, mesh, t.design), t, extra));
}
function sample(i, b) {
	let x = 0,
		w = 1;
	while (i) {
		w /= b;
		x += w * (i % b);
		i = Math.floor(i / b);
	}
	return x;
}
function search(steps = 480000) {
	const panels = designs(),
		rad = panels.map((p) => radiator(2, 8, p));
	const shapesBySize = [11, 12, 13, 14, 15].map((n) =>
		shapes(n).filter((x) => x.at(-1) <= 3),
	);
	const records = new Map();
	const bins = {};
	let tested = 0,
		pass = 0;
	function save(key, z, t, merit) {
		const prev = records.get(key);
		if (!prev || merit > prev.merit)
			records.set(key, { merit, t, gain: score(z), mass: z.total });
	}
	for (let j = 1; j <= steps; j++) {
		const pick = (b, list) => list[Math.floor(sample(j, b) * list.length)];
		const set = pick(2, shapesBySize);
		const r = pick(3, rad);
		const t = proposal(pick, r, set);
		const z = make(r, t);
		if (z.usage > 1 || z.total > settings.budget || !z.fit) continue;
		tested++;
		const x = evaluate(z);
		if (!x || x.results[0].headroom < 3000) continue;
		pass++;
		const key = String(x.n);
		bins[key] = (bins[key] ?? 0) + 1;
		save("power", x, t, score(x));
		save("mass", x, t, score(x) / x.total);
		if (score(x) >= score(old) * 1.001) save("light", x, t, -x.total);
		if (t.pore === settings.pore && x.n <= 48) save("sameWick", x, t, score(x));
		if (t.vaporExponent === 3 && t.liquidExponent === 3)
			save("murray", x, t, score(x));
		if (x.results[0].capUse <= 0.7 && x.total < 1.618 && x.usage <= 0.95) {
			const stressed = evaluate(make(r, t, { minor: 3, hardware: 0.17 }));
			if (stressed && stressed.results[0].headroom > 3000)
				save("margin", x, t, score(x));
		}
	}
	return {
		steps,
		designs: panels.length,
		tested,
		pass,
		bins,
		records: Object.fromEntries(records),
	};
}
module.exports = {
	sample,
	proposal,
	search,
	make,
	solve,
	score,
	config,
	shapes,
	reference,
};
if (require.main === module)
	console.log(
		JSON.stringify(search(Number(process.argv[2]) || 480000), null, 2),
	);

function proposal(pick, r, set) {
	const vaporExponent = pick(23, [2, 2.5, 3]),
		liquidExponent = pick(29, [2, 2.5, 3]);
	return {
		vaporExponent,
		liquidExponent,
		design: r.design,
		widths: pick(5, set),
		v: pick(7, [9, 10, 11, 12, 13, 14, 15]),
		l: pick(11, [0.8, 0.9, 1, 1.1, 1.2, 1.3]),
		trunkV: pick(13, [9, 11, 13, 15, 17, 19]) / 10 ** (1 - 2 / vaporExponent),
		trunkL:
			pick(17, [0.8, 0.95, 1.1, 1.25, 1.4, 1.55]) /
			10 ** (1 - 2 / liquidExponent),
		pore: um(pick(19, [0.85, 1, 1.25])),
	};
}
