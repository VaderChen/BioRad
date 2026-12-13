import { nominalK } from "./root";
import { milestones } from "./milestones";
import { metals } from "./materials";
// Two opposing, unit-width cantilevers on a common isothermal rail.
// SI throughout. Optical and mechanical cases are study inputs.
export const spec = {
	span: 0.24,
	width: 1,
	railWidth: 0.02,
	railDepth: 0.006,
	...metals[0],
	coatKgM2: 0.05,
	epsilon: 0.9,
	alpha: 0.2,
	acceleration: 6 * 9.80665,
	safety: 2,
	maxSag: 0.012,
	source: nominalK,
	space: 2.725,
	sigma: 5.670374419e-8,
};
export const cases = [
	{ id: "deep", solar: 0, albedo: 0, ir: 0 },
	{ id: "eclipse", solar: 0, albedo: 0, ir: 200 },
	{ id: "sun", solar: 1361, albedo: 200, ir: 200 },
	{ id: "aged", solar: 1361, albedo: 200, ir: 200, alpha: 0.35, epsilon: 0.8 },
];
function rail(S: typeof spec) {
	return S.railDepth * S.railWidth * S.width * S.density;
}

export function structure(root: number, tip: number, n = 96, S = spec) {
	const dx = S.span / n;
	const thick = (x: number) => root + ((tip - root) * x) / S.span;
	const linearMass = (x: number) =>
		S.width * (S.density * thick(x) + 2 * S.coatKgM2);
	const mass = rail(S) + 2 * S.span * linearMass(S.span / 2);
	// Exact distributed-load moment for linearly varying section.
	function moment(x: number) {
		const l = S.span - x;
		return (
			(S.acceleration * l * l * (linearMass(x) + 2 * linearMass(S.span))) / 6
		);
	}
	let stress = 0,
		sag = 0;
	for (let i = 0; i <= n; i++) {
		const x = i * dx,
			h = thick(x);
		stress = Math.max(stress, (6 * moment(x)) / (S.width * h * h));
		const curvature = (12 * moment(x)) / (S.E * S.width * h ** 3);
		sag += curvature * (S.span - x) * dx * (i === 0 ? 0.5 : 1);
	}
	return {
		root,
		tip,
		mass,
		stress,
		sag,
		ok: stress * S.safety <= S.yieldStress && sag <= S.maxSag,
	};
}
export function solve(
	part: ReturnType<typeof structure>,
	env: (typeof cases)[number],
	n = 96,
	S = spec,
) {
	const dx = S.span / n;
	const eps = env.epsilon ?? S.epsilon,
		alpha = env.alpha ?? S.alpha;
	const input = alpha * (env.solar + env.albedo) + eps * env.ir;
	const area = S.width * dx;
	const loss = (t: number) =>
		area * (2 * eps * S.sigma * (t ** 4 - S.space ** 4) - input);
	const T = new Float64Array(n).fill(S.source);
	const g = Float64Array.from({ length: n + 1 }, (_, i) =>
		i === n
			? 0
			: ((S.k * S.width * (part.root + ((part.tip - part.root) * i) / n)) /
					dx) *
				(i === 0 ? 2 : 1),
	);
	const c = new Float64Array(n),
		b = new Float64Array(n);
	// Newton iteration with a tridiagonal solve, insulated tip and fixed rail temperature.
	for (let k = 0; k < 30; k++) {
		for (let i = 0; i < n; i++) {
			const t = T[i],
				l = g[i],
				r = g[i + 1];
			const f =
				loss(t) + l * (t - (T[i - 1] ?? S.source)) + r * (t - (T[i + 1] ?? t));
			const pivot =
				l + r + 8 * area * eps * S.sigma * t ** 3 + l * (c[i - 1] ?? 0);
			c[i] = -r / pivot;
			b[i] = (-f + l * (b[i - 1] ?? 0)) / pivot;
		}
		let err = 0,
			dt = 0;
		for (let i = n - 1; i >= 0; i--) {
			dt = b[i] - c[i] * dt;
			T[i] += dt;
			err = Math.max(err, Math.abs(dt));
		}
		if (err < 1e-8) break;
	}
	const watts = 2 * g[0] * (S.source - T[0]);
	const residual = Math.abs(watts - 2 * T.reduce((a, t) => a + loss(t), 0));
	if (!Number.isFinite(watts) || residual > 1e-5) throw Error("Energy balance");
	return {
		...part,
		watts,
		specific: watts / part.mass,
		residual,
		tipK: T[n - 1],
		profile: Array.from(T),
	};
}
export function study(index: number, n = 96, metal = 0, source = nominalK) {
	const S = { ...spec, ...metals[metal], source };
	const railMass = rail(S);
	const env = cases[index];
	const designs = [];
	for (let root = 2; root <= 60; root++)
		for (let tip = root; tip >= 2; tip--) {
			const part = structure(root / 10000, tip / 10000, n, S);
			if (part.ok) designs.push(solve(part, env, n, S));
		}
	designs.sort((a, b) => b.specific - a.specific);
	const base = designs.find((d) => d.root === d.tip);
	const best = designs.find((d) => d.root !== d.tip);
	if (!base || !best || base.specific <= 0) throw Error("No positive baseline");
	const equal = designs.find(
		(d) => d.root !== d.tip && Math.abs(d.mass - base.mass) < 1e-9,
	);
	if (!equal) throw Error("No mass match");
	const w = 2 * S.span + S.railWidth,
		h = S.width,
		d = 0.007;
	const ceiling = 2 * (w * h + d * (w + h)) * S.sigma * S.source ** 4;
	const stages = milestones(base.specific, ceiling);
	const { target } = stages[0];
	return {
		spec: S,
		env,
		n,
		feasible: designs.length,
		base,
		best,
		equal,
		ratio: best.specific / base.specific,
		equalRatio: equal.watts / base.watts,
		ceiling,
		upperRatio: ceiling / (railMass * base.specific),
		stages,
		target,
		maxMass: ceiling / target,
	};
}
