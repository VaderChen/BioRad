// 灰體假設的適用範圍。以無因次普朗克積分計算 5–12 μm 的黑體功率份額。
const assert = require("node:assert/strict");
const c2 = (6.62607015e-34 * 299792458) / 1.380649e-23;
function fraction(T, short = 5e-6, long = 12e-6, n = 4096) {
	const a = c2 / (T * long),
		b = c2 / (T * short),
		step = (b - a) / n;
	let sum = 0;
	for (let i = 0; i < n; i++) {
		const x = a + step * (i + 0.5);
		sum += x ** 3 / Math.expm1(x);
	}
	return (sum * step * 15) / Math.PI ** 4;
}
function required(T, inside, target) {
	const f = fraction(T);
	return (target - f * inside) / (1 - f);
}
module.exports = { fraction, required };
if (require.main === module) {
	for (const T of [320, 330, 343.15]) {
		const f = fraction(T);
		assert(Math.abs(f - fraction(T, 5e-6, 12e-6, 8192)) < 1e-8);
		assert(Math.abs(1 - fraction(T, 1e-7, 0.1, 65536)) < 1e-8);
		console.log({ T, f, other: required(T, 0.97, 0.9) });
	}
}
