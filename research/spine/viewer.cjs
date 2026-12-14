const fs = require("node:fs"),
	path = require("node:path");
const { inputs } = require("./probe.cjs");
const { corners } = require("../artery.cjs");
const data = {
	inputs,
	corners,
	C: require("./verified-stretch-64.json"),
	D: require("./verified-both-64.json"),
};
const html = fs.readFileSync(path.join(__dirname, "viewer.html"), "utf8");
const dir = path.join(__dirname, "../../public");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(
	path.join(dir, "spine.html"),
	html.replace("/*RESULTS*/", () => JSON.stringify(data)),
);
