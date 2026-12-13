import { spec as S, type cases } from "./benchmark";

// SI. Two mirrored cantilevers. Straight internal webs stand in for the
// structural links of an elytron. Variable skin thickness grows inward.
export type Wing = {
	root: number;
	tip: number;
	power: number;
	depth: number;
	bays: number;
	web: number;
};
const defaultSpec = S;
export const nu = 0.33;
export const hub = S.density * S.railWidth * S.railDepth * S.width;
export const fixedMass = hub + 4 * S.span * S.width * S.coatKgM2;
export function conductionLimit() {
	// Relaxation: all radiators see 0 K and the thickness profile is unrestricted.
	const f = 2 * S.epsilon * S.sigma * S.source ** 4;
	const c = (4 * S.density) / (S.k * S.source * f * f);
	const q = Math.min(S.span * f, Math.cbrt(fixedMass / (4 * S.width * c)));
	return {
		q,
		c,
		span: (3 * q) / f,
		root: (6 * q * q) / (S.k * S.source * f),
		specific: (2 * S.width * q) / (fixedMass + 2 * S.width * c * q ** 3),
	};
}
export function section(w: Wing, u: number) {
	const skin = w.tip + (w.root - w.tip) * (1 - u) ** w.power;
	const gap = w.depth - 2 * skin;
	const webs = (w.bays + 1) * w.web;
	const area = 2 * S.width * skin + gap * webs;
	const inertia = (S.width * w.depth ** 3 - (S.width - webs) * gap ** 3) / 12;
	return { skin, gap, webs, area, inertia };
}
export function mechanical(
	w: Wing,
	n = 96,
	S: typeof import("./benchmark").spec = defaultSpec,
) {
	if (
		!(
			w.root >= w.tip &&
			w.tip > 0 &&
			w.depth > 2 * w.root &&
			w.depth <= S.railDepth &&
			w.power >= 1 &&
			Number.isInteger(w.bays) &&
			w.bays >= 1 &&
			w.web > 0 &&
			(w.bays + 1) * w.web < S.width
		)
	)
		throw RangeError("Invalid section");
	const dx = S.span / n;
	const pitch = (S.width - w.web) / w.bays;
	const G = S.E / (2 * (1 + nu));
	const plate = (Math.PI ** 2 * S.E) / (12 * (1 - nu ** 2));
	const { area } = section(w, 1);
	const meanA = area + (section(w, 0).area - area) / (w.power + 1);
	const mass =
		S.density * S.railWidth * S.railDepth * S.width +
		4 * S.span * S.width * S.coatKgM2 +
		2 * S.span * S.density * meanA;
	let V = 0,
		M = 0,
		sag = 0,
		stress = 0,
		skinUsage = 0,
		webUsage = 0,
		peakShear = 0;
	// Gauss quadrature of load and first moment over each element.
	for (let i = n - 1; i >= 0; i--) {
		const a = (i + 0.5 - 1 / Math.sqrt(12)) / n,
			b = (i + 0.5 + 1 / Math.sqrt(12)) / n;
		const line = (u: number) =>
			S.acceleration *
			(S.density * section(w, u).area + 2 * S.width * S.coatKgM2);
		const va = (line(a) * dx) / 2,
			vb = (line(b) * dx) / 2;
		M +=
			V * dx +
			va * dx * (0.5 - 1 / Math.sqrt(12)) +
			vb * dx * (0.5 + 1 / Math.sqrt(12));
		V += va + vb;
		const { gap, webs, skin, inertia } = section(w, i / n);
		const sigma = (M * w.depth) / (2 * inertia);
		const shear = (1.5 * V) / (gap * webs);
		stress = Math.max(stress, Math.hypot(sigma, Math.sqrt(3) * shear));
		peakShear = Math.max(peakShear, shear);
		const compression = 4 * plate * (w.web / gap) ** 2;
		const shearCrit = 5.34 * plate * (w.web / gap) ** 2;
		webUsage = Math.max(
			webUsage,
			S.safety * (sigma / compression + shear / shearCrit),
		);
		skinUsage = Math.max(
			skinUsage,
			(S.safety * sigma) / (4 * plate * (skin / (pitch - w.web)) ** 2),
		);
		sag +=
			dx *
			(i === 0 ? 0.5 : 1) *
			((M * (n - i) * dx) / (S.E * inertia) + (1.5 * V) / (G * gap * webs));
	}
	const usage = Math.max(
		(2 * stress) / S.yieldStress,
		sag / S.maxSag,
		skinUsage,
		webUsage,
	);
	return {
		mass,
		sag,
		stress,
		peakShear,
		webUsage,
		skinUsage,
		usage,
		ok: usage <= 1,
	};
}

export function evaluate(
	w: Wing,
	env: (typeof cases)[number],
	n = 96,
	contact = 0,
	S = defaultSpec,
) {
	const m = mechanical(w, n, S);
	const dx = S.span / n;
	const eps = env.epsilon ?? S.epsilon;
	const alpha = env.alpha ?? S.alpha;
	// Sun on the front, planetary IR and albedo on the back.
	const incoming = [alpha * env.solar, alpha * env.albedo + eps * env.ir];
	const radiation = eps * S.sigma * S.width * dx;
	const g = new Float64Array(n + 1),
		z = new Float64Array(n);
	const T = new Float64Array(n * 2).fill(S.source);
	const C = new Float64Array(n * 4),
		B = new Float64Array(n * 2);
	for (let i = 0; i < n; i++) {
		const { area } = section(w, i / n);
		const { gap, webs, skin } = section(w, (i + 0.5) / n);
		g[i] = (0.5 * area) / (i ? dx / S.k : (0.5 * dx) / S.k + contact);
		z[i] = (S.k * webs * dx) / (gap + skin);
	}
	// Newton's method. Eliminate 2 x 2 blocks from the root to the tip.
	for (let step = 0; step < 32; step++) {
		for (let i = 0; i < n; i++) {
			const j = 2 * i,
				k = 4 * i,
				l = g[i],
				r = g[i + 1];
			const upper = T[j],
				lower = T[j + 1],
				cross = z[i];
			let d0 = l + r + cross + 4 * radiation * upper ** 3,
				d1 = l + r + cross + 4 * radiation * lower ** 3,
				off = -cross;
			let b0 = 0,
				b1 = 0;
			for (let s = 0; s < 2; s++) {
				const v = T[j + s];
				const rhs =
					dx * S.width * incoming[s] -
					radiation * (v ** 4 - S.space ** 4) +
					l * ((i ? T[j + s - 2] : S.source) - v) +
					r * ((i + 1 < n ? T[j + s + 2] : v) - v) +
					cross * (T[j + 1 - s] - v) +
					(i ? l * B[j + s - 2] : 0);
				if (s === 0) b0 = rhs;
				else b1 = rhs;
			}
			if (i) {
				d0 += l * C[k - 4];
				off += l * C[k - 3];
				d1 += l * C[k - 1];
			}
			const determinant = d0 * d1 - off ** 2;
			if (!(determinant > 0)) throw Error("Singular thermal graph");
			C[k] = (-r * d1) / determinant;
			C[k + 1] = C[k + 2] = (r * off) / determinant;
			C[k + 3] = (-r * d0) / determinant;
			B[j] = (b0 * d1 - b1 * off) / determinant;
			B[j + 1] = (b1 * d0 - b0 * off) / determinant;
		}
		let a = 0,
			b = 0,
			err = 0;
		for (let i = n - 1; i >= 0; i--) {
			const da = B[2 * i] - C[4 * i] * a - C[4 * i + 1] * b;
			const db = B[2 * i + 1] - C[4 * i + 2] * a - C[4 * i + 3] * b;
			a = da;
			b = db;
			T[2 * i] += a;
			T[2 * i + 1] += b;
			err = Math.max(err, Math.abs(a), Math.abs(b));
		}
		if (err < 1e-8) break;
	}
	const watts = 2 * g[0] * (2 * S.source - T[0] - T[1]);
	let emitted = 0,
		delta = 0,
		maxNodeError = 0;
	for (let j = 0; j < T.length; j++) {
		const i = j >> 1,
			s = j % 2,
			v = T[j];
		emitted += 2 * radiation * (v ** 4 - S.space ** 4);
		delta = Math.max(delta, Math.abs(v - T[j ^ 1]));
		maxNodeError = Math.max(
			maxNodeError,
			Math.abs(
				g[i] * ((i ? T[j - 2] : S.source) - v) +
					g[i + 1] * ((i + 1 < n ? T[j + 2] : v) - v) +
					z[i] * (T[j ^ 1] - v) +
					dx * S.width * incoming[s] -
					radiation * (v ** 4 - S.space ** 4),
			),
		);
	}
	const absorbed = 2 * S.span * S.width * (incoming[0] + incoming[1]);
	const residual = Math.abs(watts + absorbed - emitted);
	if (!(residual < 1e-5 && maxNodeError < 1e-6)) throw Error("Energy balance");
	return {
		...m,
		temperatureK: Array.from(T),
		watts,
		specific: watts / m.mass,
		absorbed,
		emitted,
		residual,
		maxNodeError,
		delta,
		frontTip: T[T.length - 2],
		backTip: T[T.length - 1],
	};
}
