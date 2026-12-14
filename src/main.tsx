import { Foil } from "./Foil";
import { kelvin, root, rootLabel } from "./root";
import { ReturnPanel } from "./ReturnPanel";
import { Paper, paperLabel } from "./Paper";
import { forms, catalog, groups } from "./botany";
import { Future, archive, type Reserved } from "./Future";
import { Fibers } from "./Fibers";
import { fiberDefaults, fiberEstimate } from "./model";
import { metals, labels } from "./materials";
import { MaterialResults } from "./MaterialPanel";
import { Derivation, tabs } from "./Derivation";
import { Study } from "./Study";
import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
	Globe,
	FileText,
	BookOpen,
	Download,
	SlidersHorizontal,
	RotateCcw,
	Play,
	Layers,
	Sun,
	Scan,
	Eye,
	Info,
	X,
	Activity,
	Orbit,
	Box,
} from "lucide-react";
import { words, languages } from "./i18n";
import {
	geometry,
	thickness,
	defaults,
	coatings,
	type Config,
	type simulate,
} from "./model";
import { View } from "./view";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import "./paper.css";

type Result = ReturnType<typeof simulate>;
function App() {
	const [lang, choose] = useState(localStorage.getItem("lang") || "auto");
	const i = Math.max(
		0,
		languages.findIndex((l) =>
			l.startsWith(lang === "auto" ? navigator.language.slice(0, 2) : lang),
		),
	);
	const t = [...words[i]];
	const [p, set] = useState(defaults),
		[results, save] = useState<Result[]>([]),
		[busy, run] = useState(true),
		[error, fail] = useState(false);
	const [page, setPage] = useState(location.hash);
	const math = page === "#math",
		paper = page === "#paper";
	useEffect(() => {
		const sync = () => {
			setPage(location.hash);
			window.scrollTo(0, 0);
		};
		window.addEventListener("hashchange", sync);
		return () => window.removeEventListener("hashchange", sync);
	}, []);
	const [future, store] = useState<Reserved>({});
	const [fibers, setFibers] = useState(fiberDefaults);
	const active = catalog.find((item) => item.id === p.form);
	if (active) t[4] = words[i][active.label];
	const wing = p.tree && p.form === 8;
	const needle = p.tree && p.form === 6;
	const dialog = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		document.documentElement.lang = languages[i];
		localStorage.setItem("lang", lang);
	}, [lang, i]);
	useEffect(() => {
		if (!busy) return;
		const worker = new Worker(new URL("./worker.ts", import.meta.url), {
			type: "module",
		});
		worker.onmessage = (e) => {
			save(e.data);
			run(false);
		};
		worker.onerror = () => {
			fail(true);
			run(false);
		};
		worker.postMessage(p);
		return () => worker.terminate();
	}, [busy, p]);
	function change(next: Partial<Config>) {
		set({ ...p, ...next });
		save([]);
		fail(false);
		run(false);
	}
	function slider(
		key: Exclude<keyof Config, "tree" | "material">,
		label: number,
		min: number,
		max: number,
		unit = "",
	) {
		return (
			<label>
				{t[label]}
				<output>
					{p.tree && key === "levels"
						? p.form === 9
							? p.levels * 2
							: p.form === 4
								? p.levels * 6
								: p.form === 5
									? p.levels + 2
									: p.form === 6
										? p.levels * 12
										: p.levels
						: p.tree && key === "size" && p.form === 9
							? p.size / 2
							: p.tree && key === "size" && p.form === 5
								? p.size / 5
								: p[key]}{" "}
					{unit}
				</output>
				<input
					type="range"
					min={min}
					max={max}
					value={p[key]}
					style={{
						background:
							"linear-gradient(to right,#53ddc3 " +
							(100 * (p[key] - min)) / (max - min) +
							"%,#304051 0)",
					}}
					onChange={(e) => change({ [key]: e.target.valueAsNumber })}
				/>
			</label>
		);
	}
	const r = results[0];
	function download() {
		const a = document.createElement("a");
		a.href = URL.createObjectURL(
			new Blob(
				[
					JSON.stringify(
						{
							baseMaterial: metals[p.metal],
							version: 5,
							rootTemperatureC: Math.round(p.temp - 273.15),
							rootTemperatureK: p.temp,
							research: archive(future),
							geometryName: p.tree ? forms[p.form] : "panel",
							needleDiameterUnit: "mm",
							fiberStudy:
								p.tree && !needle && !wing
									? fiberEstimate(r.area, p.metal, fibers)
									: undefined,
							geometrySI: { ...geometry(p), thickness },
							model: "isothermal direct escape",
							seed: 42,
							spaceK: 2.725,
							dimensions: "cm",
							angleUnit: "deg",
							emissivity: coatings[p.material],
							config: p,
							selected: r,
							alternative: results[1],
						},
						null,
						2,
					),
				],
				{ type: "application/json" },
			),
		);
		a.download = "BioRad.json";
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	}
	return (
		<>
			<header>
				<nav>
					<strong>
						<Orbit />
						BioRad
					</strong>
					<div className="tabs">
						<a
							className={!math && !paper ? "active" : ""}
							aria-current={!math && !paper ? "page" : undefined}
							href="#demo"
						>
							<Box />
							{tabs[i][0]}
						</a>
						<a
							className={math ? "active" : ""}
							aria-current={math ? "page" : undefined}
							href="#math"
						>
							<BookOpen />
							{tabs[i][1]}
						</a>
						<a
							href="#paper"
							className={paper ? "active" : ""}
							aria-current={paper ? "page" : undefined}
						>
							<FileText />
							{paperLabel[i]}
						</a>
					</div>
					<a
						className="git"
						href="https://github.com/VaderChen/BioRad"
						aria-label="GitHub"
					>
						<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
							<path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.06c-3.06.67-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.6-1.22-1.6-1-.68.07-.67.07-.67 1.1.08 1.69 1.13 1.69 1.13.98 1.68 2.57 1.2 3.2.92.1-.71.39-1.2.7-1.47-2.45-.28-5.02-1.22-5.02-5.44 0-1.2.43-2.19 1.13-2.96-.11-.28-.49-1.4.11-2.92 0 0 .93-.3 3.03 1.13a10.4 10.4 0 0 1 5.51 0c2.1-1.43 3.03-1.13 3.03-1.13.6 1.52.22 2.64.11 2.92.7.77 1.13 1.76 1.13 2.96 0 4.23-2.58 5.16-5.03 5.43.4.34.75 1.01.75 2.04v3.02c0 .29.2.64.76.53A11 11 0 0 0 12 1" />
						</svg>
						<span>GitHub</span>
					</a>
					<div className="language">
						<Globe />
						<select
							aria-label={t[36]}
							value={lang}
							onChange={(e) => choose(e.target.value)}
						>
							<option value="auto">{t[39]}</option>
							{languages.map((l, j) => (
								<option key={l} value={l}>
									{["English", "繁體中文", "日本語", "한국어"][j]}
								</option>
							))}
						</select>
					</div>
				</nav>
			</header>
			{paper ? (
				<Paper source={p.temp} lang={i} />
			) : (
				<main id="sim">
					<div className="intro">
						<div>
							<h1>{math ? tabs[i][1] : t[2]}</h1>
							<p>{math ? tabs[i][2] : t[33]}</p>
							<a
								id="spine-link"
								href={`./spine.html?lang=${lang}`}
								style={{
									display: "inline-flex",
									color: "var(--mint)",
									marginTop: 8,
								}}
							>
								{
									[
										"104 panels · 8,192 cases ↗",
										"104 片陣列 · 8,192 組驗算 ↗",
										"104 枚 · 8,192 件の結果 ↗",
										"패널 104개 · 8,192개 결과 ↗",
									][i]
								}
							</a>
						</div>
						<button type="button" disabled={!r} onClick={download}>
							<Download />
							{t[15]}
						</button>
					</div>
					{math ? (
						<Derivation fibers={fibers} p={p} t={t} lang={i} result={r} />
					) : (
						<>
							<div className="workspace">
								<View p={p} t={t} />
								<aside>
									<h2>
										<SlidersHorizontal />
										{t[3]}
										<button
											type="button"
											title={t[23]}
											onClick={() => {
												setFibers(fiberDefaults);
												change(defaults);
											}}
										>
											<RotateCcw />
										</button>
									</h2>
									<label>
										{t[37]}
										<select
											id="geometry"
											value={p.tree ? forms[p.form] : "panel"}
											onChange={(e) => {
												const index = forms.indexOf(e.target.value);
												change({
													tree: index >= 0,
													form: index >= 0 ? index : p.form,
												});
											}}
										>
											{groups.map((group, g) => (
												<optgroup key={group[0]} label={group[i]}>
													{catalog
														.filter((item) => item.group === g)
														.map((item) => (
															<option key={item.key} value={item.key}>
																{words[i][item.label]}
															</option>
														))}
												</optgroup>
											))}
										</select>
									</label>
									{wing ? (
										<>
											{slider("bays", 61, 40, 250)}
											{slider("rib", 62, 10, 80, "μm")}
											{slider("depthMM", 63, 2, 6, "mm")}
											<small>{t[66]}</small>
										</>
									) : p.tree ? (
										<>
											{p.form === 3 || p.form === 7
												? slider("depth", 48, 2, 5)
												: slider(
														"levels",
														[6, 43, 45, 0, 56, 58, 57, 0, 0, 70][p.form],
														3,
														8,
													)}
											{slider(
												"size",
												needle ? 55 : p.form === 9 ? 69 : 7,
												10,
												20,
												"cm",
											)}
											{p.form === 9
												? slider("tilt", 64, 16, 50, "°")
												: p.form === 3
													? slider("shrink", 49, 63, 72, "%")
													: needle
														? slider("needleDiameter", 54, 2, 6, "mm")
														: p.form === 0
															? slider("angle", 8, 43, 73, "°")
															: p.form < 3
																? slider("inclination", 44, 0, 35, "°")
																: null}
										</>
									) : (
										<>
											{slider("width", 9, 20, 200, "cm")}
											{slider("height", 10, 20, 200, "cm")}
										</>
									)}
									<label>
										{labels[i][0]}
										<select
											id="metal"
											value={p.metal}
											onChange={(e) => change({ metal: +e.target.value })}
										>
											{metals.map((m, j) => (
												<option key={m.name} value={j}>
													{m.name} · {m.k} W/(m·K)
												</option>
											))}
										</select>
									</label>
									<label>
										{t[11]}
										<select
											value={p.material}
											onChange={(e) => change({ material: +e.target.value })}
										>
											{coatings.map((v, j) => (
												<option key={v} value={j}>
													{t[30 + j]}　ε = {v.toFixed(2)}
												</option>
											))}
										</select>
									</label>
									<label>
										{
											[
												"Radiator root",
												"散熱器根部",
												"放熱器の根元",
												"방열기 기저부",
											][i]
										}
										<output>{rootLabel(p.temp)}</output>
										<input
											id="root-temperature"
											type="range"
											min={root.min}
											max={root.max}
											step={1}
											value={Math.round(p.temp - 273.15)}
											style={{
												background: `linear-gradient(to right,#53ddc3 ${(100 * (p.temp - kelvin(root.min))) / (root.max - root.min)}%,#304051 0)`,
											}}
											onChange={(e) =>
												change({ temp: kelvin(e.target.valueAsNumber) })
											}
										/>
										<small>
											54–72 °C ·{" "}
											{
												[
													"Nominal equilibrium",
													"額定平衡溫度",
													"設計平衡温度",
													"설계 평형 온도",
												][i]
											}{" "}
											70 °C
										</small>
									</label>
									<button
										type="button"
										className="run"
										disabled={busy}
										onClick={() => {
											fail(false);
											run(true);
										}}
									>
										<Play fill="currentColor" />
										{busy ? t[14] : t[13]}
									</button>
								</aside>
							</div>
							<section className="results" aria-live="polite">
								<h2>
									<Activity />
									{t[34]}
									<button
										type="button"
										onClick={() => dialog.current?.showModal()}
									>
										<Info />
										{t[21]}
									</button>
								</h2>
								{error && t[35]}
								<div className="metrics">
									{[Sun, Eye, Scan, Layers].map((Icon, j) => (
										<div key={t[17 + j]}>
											<Icon />
											{t[17 + j]}
											<b>
												{r
													? [r.power, r.visibility * 100, r.effective, r.area][
															j
														].toFixed(j < 2 ? 1 : 3)
													: "—"}{" "}
												<small>{["W", "%", "m²", "m²"][j]}</small>
											</b>
										</div>
									))}
								</div>
								{wing && r?.screen && (
									<p>
										{t[65]} · {r.screen.ok ? t[67] : t[68]} ·{" "}
										{(r.screen.usage * 100).toFixed(1)}%
									</p>
								)}
								{r && <MaterialResults lang={i} p={p} r={r} />}
								{r && (
									<details>
										<summary>
											{t[22]} · {t[4]} / {t[5]}
										</summary>
										{results.map((v, j) => (
											<p key={j === 0 ? "a" : "b"}>
												{t[p.tree === (j === 0) ? 4 : 5]} · {v.power.toFixed(2)}{" "}
												W · {v.area.toFixed(3)} m² ·{" "}
												{(v.power / v.area).toFixed(2)} W/m²
											</p>
										))}
										{t[25]}
									</details>
								)}
							</section>
							{p.tree && !wing && !needle && (
								<Fibers
									lang={i}
									p={p}
									config={fibers}
									onChange={setFibers}
									mass={r?.network.mass}
								/>
							)}
							<Foil lang={i} />
							<Study source={p.temp} lang={i} metal={p.metal} key={p.metal} />
							<ReturnPanel source={p.temp} lang={i} />
							<Future lang={i} values={future} set={store} />
						</>
					)}
				</main>
			)}
			<dialog ref={dialog}>
				<h2>
					{t[24]}
					<button
						type="button"
						title={t[40]}
						onClick={() => dialog.current?.close()}
					>
						<X />
					</button>
				</h2>
				<p>{t[25]}</p>
				<code>Q = ε σ A F (T⁴ − 2.725⁴)</code>
				<p>
					{wing ? "CPU · 384" : "CPU · Monte Carlo"} ({t[4]}) ·{" "}
					{wing ? p.depthMM : needle ? "Ø " + p.needleDiameter : 2} mm
				</p>
				<a href="https://github.com/VaderChen/BioRad#physics">{t[1]} ↗</a>
			</dialog>
		</>
	);
}
createRoot(document.getElementById("root")!).render(<App />);
