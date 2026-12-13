const table = require("./gpu-fluid.json");
module.exports = function fluid(source) {
	const hot = table.find((z) => z.T === source),
		cold = table.find((z) => z.T === source - 13);
	const muL = 1e-6 * (304.24 + ((cold.T - 300) * (195.29 - 304.24)) / 50);
	return { hot, cold, muL };
};
