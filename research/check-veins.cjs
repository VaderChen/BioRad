// 獨立格心有限體積法。使用中點可視率與牛頓法，避免沿用原求解器的射擊法。
const assert = require("node:assert/strict");
const { spec: s, archive } = require("./elytron.json");
const { solve, design, flow } = require("./veins.cjs");
const runs = require("./veins.json");
function check(p, d, env, n) {
	const { b, L, outer } = d,
		dx = b / n,
		k = (s.k * p.h) / dx;
	const eps = p.epsilon + (env.id === "aged" ? -0.1 : 0);
	const alpha = p.alpha + (env.id === "aged" ? 0.15 : 0);
	const incident = alpha * (env.solar + env.albedo) + eps * env.ir;
	const geom = (x) => Math.sqrt(1 - (outer / x) ** 2);
	const escape = Array.from({ length: n }, (_, i) => {
		const y = (i + 0.5) * dx;
		return 0.5 * (geom(outer + y) + geom(outer + 2 * b - y));
	});
	const R =
		(1 / 0.01 + 1 / L) / (40000 * p.r) +
		(p.saddle ? (Math.PI * outer) / (12 * s.k * p.t * L) : 0);
	const T = Array(n).fill(340),
		c = [],
		z = [];
	let Q = 0;
	for (let it = 0; it < 20; it++) {
		const g = 1 / (0.5 / k + 2 * L * R),
			rhs = g * (s.source - flow(Q, p, d).dT);
		let sum = 0;
		for (let i = 0; i < n; i++) {
			const a = i === 0 ? 0 : k,
				u = i === n - 1 ? 0 : k,
				v = i === 0 ? g : 0;
			const r = 2 * eps * s.sigma * escape[i],
				der = 4 * r * T[i] ** 3;
			const f = r * (T[i] ** 4 - s.space ** 4) - incident;
			sum += f * dx;
			const diag = a + u + v + der * dx - a * (c[i - 1] ?? 0);
			c[i] = u / diag;
			z[i] =
				((der * T[i] - f) * dx + (i === 0 ? rhs : 0) + a * (z[i - 1] ?? 0)) /
				diag;
		}
		for (let i = n - 1; i >= 0; i--) T[i] = z[i] + c[i] * (T[i + 1] ?? 0);
		Q = 2 * L * (rhs - g * T[0]);
		if (it === 19) assert(Math.abs(Q - 2 * L * sum) < 1e-6);
	}
	return 2 * p.count * Q;
}
for (const x of runs) {
	const { p, d } = x;
	assert.equal(x.results.length, 4);
	assert(
		Math.abs(d.mass - Object.values(d.masses).reduce((a, b) => a + b)) < 1e-10,
	);
	assert.deepEqual(design(p), d);
	assert(d.usage <= 1 && d.outer * 2 + p.shoe <= 0.007);
	assert(!design({ ...p, a: p.r }));
	for (const [i, { env, baseline }] of archive[0].comparison.entries()) {
		const saved = x.results[i],
			value = solve(p, d, env, 1024);
		const watts = check(p, d, env, 8192);
		assert(Math.abs(saved.watts / watts - 1) < 0.00001);
		assert(Math.abs(value.watts / watts - 1) < 0.000001);
		assert(
			value.edge >= 340 && value.edge < 350 && value.hydraulic.ratio < 0.8,
		);
		assert(Math.abs(saved.gain - watts / d.mass / baseline.specific) < 0.001);
		assert(watts < 2 * s.width * s.span * 2 * s.sigma * s.source ** 4);
		if (p.saddle) {
			assert(d.mass * 50 <= baseline.mass);
			assert((50 * watts) / baseline.watts > 50);
		}
		console.log(
			env.id,
			watts.toFixed(5),
			(watts / d.mass / baseline.specific).toFixed(3),
		);
	}
}
const light = runs[1].p;
const faded = { ...light, epsilon: light.epsilon - 0.05 };
const aged = archive[0].comparison[3];
const gain =
	solve(faded, design(faded), aged.env, 512).specific / aged.baseline.specific;
assert.equal(gain.toFixed(2), "48.96");
assert(design({ ...light, coat: 0.01 }).usage > 1);
