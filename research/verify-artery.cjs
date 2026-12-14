const assert = require("node:assert/strict");
const { screen, allowance, corners } = require("./artery.cjs");
const { scenarios, skin } = require("./selective.cjs");
const { residual } = require("./selective-residual.cjs");
const { structure, flow } = require("./ribs.cjs");
const { spec } = require("./elytron.json");
const { ref } = require("./zones.cjs");
const { sat } = require("./array.cjs");

const { verify } = require("./array-report.cjs");
function close(a, b, tol = 1e-8) {
	assert(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), a + " ≠ " + b);
}
function check(t, name, controls, inspect) {
	const p = scenarios[name],
		r = skin(t, p, 64),
		a = screen(t, p, 64, r),
		fine = screen(t, p, 128);
	assert(a && fine);
	inspect?.(a, fine);
	const d = t.design,
		s = structure(d, 1024);
	const J = (spec.E * d.ta ** 3) / (12 * (1 - 0.33 ** 2));
	close(allowance(d), (0.2 * 3 * J) / (d.a + d.ta) ** 3 / spec.safety);
	close(
		a.designs[0].part.masses.arteries,
		2 *
			d.count *
			(s.L + spec.railWidth / 2) *
			d.paths *
			Math.PI *
			((d.a + d.ta) ** 2 - d.a ** 2) *
			spec.density,
	);
	const resistance = d.ta + d.a;
	assert(resistance * 2 <= s.r);
	let error = 0,
		gas = 0,
		wick = 0;
	const grid = a.designs.map((z, j) => {
		verify(z);
		verify(fine.designs[j]);
		close(z.total, a.total);
		assert(z.total <= ref.total && z.usage <= 1 && z.rackMass.usage <= 0.9);
		for (const [i, y] of z.results.entries()) {
			close(y.watts, fine.designs[j].watts[i], 1e-4);
			close(
				y.tev,
				343.15 -
					(y.watts *
						(1 / p.film +
							1 / corners[j].contact +
							Math.ceil(
								1e6 *
									t.pitch *
									Math.sqrt(
										(0.75 * 220000 * spec.safety) / (0.9 * spec.yieldStress),
									),
							) /
								1e6 /
								spec.k)) /
						0.16,
			);
			assert(y.drop <= allowance(d) && y.returnK >= 318.15 && y.speed <= 35);
			const h = flow(
				y.duty / (2 * d.count),
				{ ...d, fluid: { hot: sat(y.tin), cold: sat(y.tin - 13) } },
				s,
			);
			gas = Math.max(gas, h.gasSpeed);
			wick = Math.max(wick, y.wickUse);
			assert(h.gasSpeed < 35 && h.gasRe < 1900 && h.liquidRe < 1900);
		}
		for (const x of residual(z, r.design, corners[j].shade, 64))
			error = Math.max(error, x.error);
		const matched = Math.min(
			...z.watts.map((w, i) => w / controls[name][j][i]),
		);
		return { watts: z.watts, gain: z.gain, matched };
	});
	close(
		a.gain,
		Math.min(
			...grid.flatMap((row) => row.watts.map((w, i) => w / ref.watts[i])),
		),
	);
	const { n, total, gain, cap, pressure, headroom, usage, returnK } = a;
	return {
		n,
		total,
		gain,
		cap,
		pressure,
		headroom,
		usage,
		returnK,
		gas,
		wick,
		error,
		allowance: allowance(d),
		matched: Math.min(...grid.map((v) => v.matched)),
		grid,
	};
}
module.exports = { check, close };
