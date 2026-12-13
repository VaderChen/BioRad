import { metals } from "./materials";
export type Link = {
	parent: number;
	length: number;
	cross: number;
	area: number;
	blade: number;
};
// Newton system on a rooted conduction tree. Each child has a larger index than its parent.
export function thermal(
	links: Link[],
	source: number,
	metal: number,
	eps: number,
	volume: number,
	area: number,
	view: number[],
) {
	const m = metals[metal];
	const size = links.length;
	const T = new Float64Array(size).fill(source);
	const g = links.map((l) => (m.k * l.cross) / l.length);
	const coeff = links.map(
		(l) => eps * 5.670374419e-8 * l.area * (l.blade < 0 ? 0 : view[l.blade]),
	);
	const loss = (i: number) => coeff[i] * (T[i] ** 4 - 2.725 ** 4);
	const diag = new Float64Array(size),
		rhs = new Float64Array(size);
	for (let step = 0; step < 40; step++) {
		for (let i = 0; i < size; i++) {
			diag[i] = g[i] + 4 * coeff[i] * T[i] ** 3;
			rhs[i] = -loss(i);
		}
		for (let i = size - 1; i >= 0; i--) {
			const j = links[i].parent;
			const flow = g[i] * (T[i] - (j < 0 ? source : T[j]));
			rhs[i] -= flow;
			if (j >= 0) {
				diag[j] += g[i] * (1 - g[i] / diag[i]);
				rhs[j] += flow + (g[i] * rhs[i]) / diag[i];
			}
		}
		let err = 0;
		for (let i = 0; i < size; i++) {
			const j = links[i].parent;
			rhs[i] = (rhs[i] + g[i] * (j < 0 ? 0 : rhs[j])) / diag[i];
			T[i] += rhs[i];
			err = Math.max(err, Math.abs(rhs[i]));
		}
		if (err < 1e-9) break;
	}
	let watts = 0,
		input = 0;
	const leafWatts = view.map(() => 0);
	for (const [i, l] of links.entries()) {
		if (l.parent < 0) input += g[i] * (source - T[i]);
		if (l.blade >= 0) leafWatts[l.blade] += loss(i);
		watts += loss(i);
	}
	const residual = Math.abs(input - watts);
	if (!Number.isFinite(watts) || residual > 1e-5)
		throw Error("Thermal network did not converge");
	const mass = volume * m.density + area * 0.05;
	return {
		watts,
		input,
		residual,
		mass,
		specific: watts / mass,
		capacity: volume * m.density * m.cp,
		minK: Math.min(...T),
		leafWatts,
		temperatureK: Array.from(T),
	};
}
