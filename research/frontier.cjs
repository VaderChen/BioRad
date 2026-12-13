// 平行葉脈固定包絡內的質量與散熱量取捨。輸出原始 SI 單位。
const { design, solve } = require("./veins.cjs");
const assert = require("node:assert/strict");
const cases = require("./elytron.json").archive[0].comparison;
const seed = require("./veins.json")[1].p;
function radical(n, b) {
	let v = 0,
		f = 1;
	while (n > 0) {
		f /= b;
		v += f * (n % b);
		n = Math.floor(n / b);
	}
	return v;
}
function point(i) {
	if (i === 0) return seed;
	const at = (b, l, h) => l + (h - l) * radical(i, b);
	return {
		...seed,
		count: Math.floor(at(2, 42, 121)),
		paths: Math.floor(at(3, 2, 5)),
		r: Math.round(at(5, 650, 1300)) * 1e-6,
		t: Math.round(at(7, 85, 190)) * 1e-7,
		a: Math.round(at(11, 75, 155)) * 1e-6,
		h: Math.round(at(13, 24, 85)) * 1e-7,
	};
}
function assess(p, n) {
	const d = design(p);
	if (!d || d.usage > 0.95) return;
	const results = [];
	for (const { env, baseline } of cases) {
		const x = solve(p, d, env, n);
		if (
			!Number.isFinite(x.watts) ||
			Math.abs(x.residual) > 1e-6 ||
			x.edge < 340.2 ||
			x.hydraulic.ratio > 0.78 ||
			x.hydraulic.gas.u > 50
		)
			return;
		results.push({
			id: env.id,
			watts: x.watts,
			gain: x.specific / baseline.specific,
			relative: x.watts / baseline.watts,
		});
	}
	const gain = Math.min(...results.map((x) => x.gain)),
		power = Math.min(...results.map((x) => x.relative));
	return { p, mass: d.mass, usage: d.usage, gain, power, results };
}
function pareto(list) {
	const sorted = list
		.slice()
		.sort((a, b) => a.mass - b.mass || b.power - a.power);
	let max = 0;
	return sorted.filter((x) => {
		if (x.power <= max) return false;
		max = x.power;
		return true;
	});
}
function search(total) {
	let pool = [];
	for (let i = 0; i <= total; i++) {
		const x = assess(point(i), 12);
		if (x) pool.push(x);
	}
	const feasible = pool.length;
	// 加密粗網格邊緣附近五層，避免僅保留單一目標最優者。
	const candidates = [];
	for (let j = 0; j < 5; j++) {
		const front = new Set(pareto(pool));
		candidates.push(...front);
		pool = pool.filter((x) => !front.has(x));
	}
	const sampled = pareto(
		candidates.map((x) => assess(x.p, 512)).filter(Boolean),
	);
	// 對粗略邊界做相鄰參數搜索，保留不同熱負載下的取捨。
	const visited = new Set();
	let frontier = sampled,
		rounds = 0;
	const steps = { count: 1, r: 5e-6, a: 1e-6, t: 1e-7, h: 1e-7 };
	for (; rounds < 18; rounds++) {
		const near = [];
		for (const x of frontier)
			for (const [k, step] of Object.entries(steps)) {
				for (const delta of [-1, 1]) {
					const p = {
						...x.p,
						[k]: Number((x.p[k] + step * delta).toPrecision(9)),
					};
					const id = JSON.stringify(p);
					if (visited.has(id)) continue;
					visited.add(id);
					const y = assess(p, 32);
					if (
						y &&
						!frontier.some((z) => z.mass <= y.mass && z.power > y.power * 1.001)
					)
						near.push(y);
				}
			}
		const moved = pareto(frontier.concat(near));
		if (moved.every((x) => frontier.includes(x))) break;
		const group = new Map();
		for (const x of moved) {
			const bucket = Math.floor(x.power * 1000);
			if (!group.has(bucket) || x.gain > group.get(bucket).gain)
				group.set(bucket, x);
		}
		frontier = [...group.values()];
	}
	frontier = pareto(
		sampled.concat(frontier.map((x) => assess(x.p, 512)).filter(Boolean)),
	);
	const lightest = frontier.find((x) => x.power >= 1 && x.gain >= 50);
	const efficient = frontier.reduce((a, b) => (a.gain > b.gain ? a : b));
	const strongest = frontier.filter((x) => x.gain >= 50).at(-1);
	assert(lightest && strongest && efficient.gain >= 50);
	for (const x of [lightest, efficient, strongest]) {
		const y = assess(x.p, 1024);
		assert(y && Math.abs(y.gain / x.gain - 1) < 1e-5);
	}
	return {
		rounds,
		neighbors: visited.size,
		total: total + 1,
		feasible,
		refined: candidates.length,
		lightest,
		efficient,
		strongest,
		frontier,
	};
}
if (require.main === module)
	console.log(JSON.stringify(search(200000), null, 2));
module.exports = { pareto, assess, search };
