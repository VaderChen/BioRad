const main = require("./gpu-fluid.json");
const coldRange = require("./loop-fluid.json");
module.exports = function fluid(source) {
	const table = source < 327.15 ? coldRange : main;
	const hot = table.find((z) => z.T === source),
		cold = table.find((z) => z.T === source - 13);
	const muL = 1e-6 * (304.24 + ((cold.T - 300) * (195.29 - 304.24)) / 50);
	return { hot, cold, muL };
};
