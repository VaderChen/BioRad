// 在平衡點直接重解局部熱場，不使用逐度熱功率內插。
const { sat } = require("./array.cjs");
const { validate } = require("./axial.cjs");
const { cases } = require("./ribs.cjs");
const assert = require("node:assert/strict");
function residual(z, design, shade = 0.045, mesh = 96) {
	const state = (T, i) => {
		const cold = sat(T - 13),
			hot = sat(T);
		const muL = 1e-6 * (304.24 + ((cold.T - 300) * (195.29 - 304.24)) / 50);
		const q = validate(
			{ ...design, source: T, directFeed: true, fluid: { hot, cold, muL } },
			cases[i].env,
			mesh,
			mesh * 1.5,
		);
		assert(
			q.gasRe <= 1900 &&
				q.liquidRe <= 1900 &&
				q.wall >= T - 13 &&
				q.energy < 1e-6 &&
				q.residual < 1e-7,
		);
		return { ...q, net: q.emitted * (1 - shade) - q.absorbed };
	};
	return z.results.map((x, i) => {
		const a = state(x.tin, i),
			b = state(x.returnK, i);
		const latent = sat(x.tev).hf + sat(x.tev).latent - sat(x.tc).hf;
		const sensible = sat(x.tc).hf - sat(x.returnK).hf;
		const w = (z.n * (latent + sensible)) / (latent / a.net + sensible / b.net);
		const error = Math.abs(w / x.watts - 1);
		const pressure = Math.abs(a.gasDrop + a.drop - x.branch);
		assert(error < 0.0002 && pressure < 5, JSON.stringify({ error, pressure }));
		return { error, pressure };
	});
}
module.exports = { residual };
