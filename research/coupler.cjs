// 對生葉臂共用一個驅動器。兩個沿相反方向伸展的葉臂同向旋轉。
const { spec: s } = require("./elytron.json");
function coupler(width, arm = 2.1, load = 0.04) {
	const L = width + 0.012,
		r = 0.00125,
		th = 0.00014,
		cam = 0.004;
	const ring = (a, b) => Math.PI * (a * a - b * b);
	const mass =
		s.density *
			(L * ring(r, r - th) +
				2 * 0.001 * ring(cam, r) +
				2 * 0.002 * ring(0.002, r)) +
		0.00025;
	const time = 60,
		angle = Math.PI / 2,
		acc = (4 * angle) / time ** 2;
	const torque = 2 * (0.002 + load * arm * (s.acceleration / 6000 + acc * arm));
	const J = (Math.PI * (r ** 4 - (r - th) ** 4)) / 2;
	const G = s.E / (2 * (1 + 0.33));
	const twist = (torque * L) / (G * J);
	const utilization = Math.max(
		(((Math.sqrt(3) * torque * r) / J) * s.safety) / s.yieldStress,
		twist / ((0.5 * Math.PI) / 180),
		torque / 0.01,
	);
	return { mass, L, torque, twist, utilization, arm, load, drive: 0.003 };
}
module.exports = { coupler };
