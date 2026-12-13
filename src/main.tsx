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
	BookOpen,
	Download,
	SlidersHorizontal,
	RotateCcw,
	Play,
	Layers,
	Sun,
	Scan,
	Eye,
	Leaf,
	PanelsTopLeft,
	Flower2,
	Fan,
	GitFork,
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
	const [math, showMath] = useState(location.hash === "#math");
	useEffect(() => {
		const sync = () => showMath(location.hash === "#math");
		window.addEventListener("hashchange", sync);
		return () => window.removeEventListener("hashchange", sync);
	}, []);
	const [future, store] = useState<Reserved>({});
	const [fibers, setFibers] = useState(fiberDefaults);
	const originalTree = t[4];
	if (p.form) t[4] = t[p.form === 3 ? 47 : 40 + p.form];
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
					{p[key]} {unit}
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
							version: 3,
							research: archive(future),
							fiberStudy: p.tree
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
							className={!math ? "active" : ""}
							aria-current={!math ? "page" : undefined}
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
			<main id="sim">
				<div className="intro">
					<div>
						<h1>{math ? tabs[i][1] : t[2]}</h1>
						<p>{math ? tabs[i][2] : t[33]}</p>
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
								<div>{t[37]}</div>
								<div className="switch">
									{[Leaf, PanelsTopLeft, Flower2, Fan, GitFork].map(
										(Icon, j) => (
											<button
												type="button"
												key={
													j === 0
														? originalTree
														: t[j === 1 ? 5 : j === 4 ? 47 : 39 + j]
												}
												aria-pressed={
													j === 1
														? !p.tree
														: p.tree && p.form === (j === 0 ? 0 : j - 1)
												}
												onClick={() =>
													change({
														tree: j !== 1,
														form: j === 1 ? p.form : Math.max(0, j - 1),
													})
												}
											>
												<Icon />
												{j === 0
													? originalTree
													: t[j === 1 ? 5 : j === 4 ? 47 : 39 + j]}
											</button>
										),
									)}
								</div>
								{p.tree ? (
									<>
										{p.form === 3
											? slider("depth", 48, 2, 5)
											: slider(
													"levels",
													p.form === 0 ? 6 : p.form === 1 ? 43 : 45,
													3,
													8,
												)}
										{slider("size", 7, 10, 20, "cm")}
										{p.form === 3
											? slider("shrink", 49, 63, 72, "%")
											: p.form
												? slider("inclination", 44, 0, 35, "°")
												: slider("angle", 8, 43, 73, "°")}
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
								{slider("temp", 12, 200, 600, "K")}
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
							{r && <MaterialResults lang={i} p={p} r={r} />}
							{r && (
								<details>
									<summary>
										{t[22]} · {t[4]} / {t[5]}
									</summary>
									{results.map((v, j) => (
										<p key={j === 0 ? "a" : "b"}>
											{t[p.tree === (j === 0) ? 4 : 5]} · {v.power.toFixed(2)} W
											· {v.area.toFixed(3)} m² · {(v.power / v.area).toFixed(2)}{" "}
											W/m²
										</p>
									))}
									{t[25]}
								</details>
							)}
						</section>
						{p.tree && (
							<Fibers
								lang={i}
								p={p}
								config={fibers}
								onChange={setFibers}
								mass={r?.network.mass}
							/>
						)}
						<Study lang={i} metal={p.metal} key={p.metal} />
						<Future lang={i} values={future} set={store} />
					</>
				)}
			</main>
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
				<p>CPU · Monte Carlo ({t[4]}) · 2 mm</p>
				<a href="https://github.com/VaderChen/BioRad#physics">{t[1]} ↗</a>
			</dialog>
		</>
	);
}
createRoot(document.getElementById("root")!).render(<App />);
