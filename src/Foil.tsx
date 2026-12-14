import { Furl } from "./Furl";
import { Artery } from "./Artery";
import { Selective } from "./Selective";
import { Colony } from "./Colony";
import { Frond } from "./Frond";
import { Bifacial } from "./Bifacial";
import { LoopStudy } from "./LoopStudy";
import { gains } from "./milestones";
import zones from "../research/zones.json";
import study from "../research/leaf.json";
import { useState } from "react";

import reference from "../research/foil.json";
export const schemes = [
	"power",
	"margin",
	"sameWick",
	"mass",
	"light",
	"murray",
] as const;
type Scheme = (typeof schemes)[number];
export const titles = [
	[
		"Peak power",
		"Loss and mass margin",
		"Original wick",
		"Specific power",
		"Lightweight",
		"Cubic branching",
	],
	[
		"最高總功率",
		"壓損與質量裕量",
		"原毛細芯",
		"比功率",
		"輕量化",
		"三次方分枝",
	],
	["最大出力", "圧損と質量の余裕", "元の芯", "比出力", "軽量型", "三乗則"],
	[
		"최대 출력",
		"압력 및 질량 여유",
		"기존 심지",
		"비출력",
		"경량형",
		"세제곱 분기",
	],
];
function Plan({ widths, title }: { widths: number[]; title: string }) {
	const dx = 42,
		dy = 22,
		h = widths.length * dy,
		w = Math.max(...widths) * dx;
	const tiles = widths.flatMap((n, i) =>
		[-1, 1].flatMap((sign) =>
			Array.from({ length: 2 * n }, (_, j) => ({
				x: (j - n) * dx + 1,
				y: sign * (h - i * dy - dy / 2) - 10,
			})),
		),
	);
	return (
		<svg
			className="vein-plan"
			viewBox={[-w - 4, -h - 4, 2 * w + 8, 2 * h + 8].join(" ")}
			role="img"
		>
			<title>{title}</title>
			{tiles.map(({ x, y }) => (
				<g key={`${x}_${y}`}>
					<rect
						x={x}
						y={y}
						width={40}
						height={20}
						rx={1.5}
						fill="#143e42"
						stroke="#42968b"
					/>
					<path d={`M${x - 1},${y + 10}h42`} stroke="#68d7c1" />
				</g>
			))}
			<path d={`M0,${-h + 11}V${h - 11}`} stroke="#ffb667" strokeWidth={2} />
			<rect x={-7} y={-3} width={14} height={6} fill="#ffb667" rx={1} />
		</svg>
	);
}
export const foilCases = reference.controls;
export function Foil({ lang }: { lang: number }) {
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];
	const [zone, pickZone] = useState<"z1" | "z2" | "z3">("z2");
	const candidate = zones.rows[zone];
	const base = study.refs[study.refs.findIndex((x) => x.foil === 100)];
	const [thickness, set] = useState(100);
	const [scheme, choose] = useState<Scheme>("power");
	const full = study.designs[scheme];
	const [equal, toggle] = useState(false);
	const idx = study.refs.findIndex((f) => f.foil === thickness);
	const ref = study.refs[idx];
	const fin = {
		...ref,
		results: ref.watts.map((watts, i) => ({ id: full.results[i].id, watts })),
	};
	const bio = equal ? full.against[idx].same : full;
	const ratios = fin.results.map((x, j) =>
		bio ? bio.results[j].watts / x.watts : 0,
	);
	const minimum = Math.min(...ratios);
	const widths = equal ? ref.t.widths : full.t.widths;
	const label = l("Panel layout", "散熱片排列", "パネル配置", "패널 배치");
	const names = [
		l("Deep space", "深空", "深宇宙", "심우주"),
		l("Eclipse", "地影", "地球の影", "지구 그림자"),
		l("Sunlit", "日照", "日照", "일조"),
		l("Aged coating", "塗層老化日照", "劣化時の日照", "열화 후 일조"),
	];
	return (
		<section className="results" id="foil">
			<h2>
				{l(
					"Ultra-thin fin benchmark",
					"超薄鰭片驗證基準",
					"極薄フィン比較",
					"초박형 핀 비교",
				)}
			</h2>
			<p>
				{l(
					"Fixed 70 °C array study. Both designs use the same 1.668 kg budget, 0.16 m² source, aluminum and coating. The 100 μm reference takes its thickness from a spacecraft radiator patent. Other options test thickness sensitivity.",
					"本項陣列研究固定 70°C。兩案共用 1.668 kg 預算、0.16 m² 熱源介面、鋁材與塗層。100 μm 參考太空散熱器專利中的導熱層厚度，其餘為厚度敏感度試算。",
					"根元 70 °C の独立計算。質量上限 1.668 kg、熱源 0.16 m²、アルミ材と塗膜は共通。100 μm は宇宙用放熱器の特許を参考にした厚さで、他は感度解析。",
					"70 °C 고정 배열 연구. 질량 한도 1.668 kg, 열원 0.16 m², 알루미늄과 코팅은 동일하다. 100 μm는 우주 방열기 특허의 전도층 두께를 참고했고 다른 값은 민감도 분석용이다.",
				)}
			</p>
			<div className="flow-controls">
				<label>
					{l("Array", "陣列", "配列", "배열")}{" "}
					<select
						id="vein-design"
						value={scheme}
						onChange={(e) => choose(e.target.value as Scheme)}
					>
						{schemes.map((key, i) => (
							<option key={key} value={key}>
								{titles[lang][i]}
							</option>
						))}
					</select>
				</label>
				<label>
					{l(
						"Uniform foil",
						"等厚鋁箔",
						"均一厚アルミ箔",
						"균일 알루미늄 포일",
					)}{" "}
					<select
						id="foil-gauge"
						value={fin.foil}
						onChange={(e) => set(Number(e.target.value))}
					>
						{[...foilCases]
							.sort((a, b) => b.foil - a.foil)
							.map((x) => (
								<option key={x.foil} value={x.foil}>
									{x.foil} μm
								</option>
							))}
					</select>
				</label>
				<label>
					<input
						type="checkbox"
						checked={equal}
						onChange={(e) => toggle(e.target.checked)}
					/>
					{l(
						"Match deployed area",
						"固定相同展開面積",
						"展開面積を揃える",
						"동일 전개 면적",
					)}
				</label>
				<strong>
					{l(
						"Minimum power ratio",
						"最低總功率比",
						"最小出力比",
						"최소 출력비",
					)}{" "}
					<output>{bio ? `${minimum.toFixed(2)}×` : "—"}</output> · 10 / 20 /
					50×
				</strong>
			</div>
			{!bio ? (
				<p role="status">
					{l(
						"This panel fails the checks with the control’s piping. No equal-area ratio is reported.",
						"套用對照組管線後，這種葉片未通過檢核，無法列出等面積倍數。",
						"基準配管では条件を満たさないため、同面積の倍率は表示しません。",
						"기준 배관에서 검증을 통과하지 못해 동일 면적 배율을 표시하지 않습니다.",
					)}
				</p>
			) : (
				<>
					<div className="vein-overview">
						<Plan widths={widths} title={label} />
						<div>
							<strong>
								{label} · {bio.n} × 0.5 m²
							</strong>
							<p>
								{l("Mass remaining", "剩餘質量預算", "残り質量", "잔여 질량")}　
								{((study.config.budget - bio.total) * 1000).toFixed(1)} g
							</p>
							<p>
								{l(
									"Peak capillary use",
									"最高毛細壓頭使用率",
									"最大毛細管圧使用率",
									"최대 모세관압 사용률",
								)}
								　
								{(100 * Math.max(...bio.results.map((x) => x.capUse))).toFixed(
									2,
								)}
								% / 78%
							</p>
							<p>
								{l("Wick pore radius", "毛細芯孔半徑", "細孔半径", "기공 반경")}
								　{((equal ? ref.t : full.t).pore * 1e6).toFixed(2)} μm
							</p>
							{!equal && (
								<small>
									{l(
										"Extra 50 g and doubled local loss coefficients",
										"增加 50 g 並加倍局部壓損係數",
										"50 g 追加・局部損失係数2倍",
										"50 g 추가 및 국부 손실 계수 2배",
									)}{" "}
									·{" "}
									{full.stressed
										? l("Pass", "通過", "合格", "통과")
										: l("Fail", "未通過", "不合格", "미통과")}
								</small>
							)}
						</div>
					</div>
					<div className="scroll">
						<table>
							<thead>
								<tr>
									<th>{l("Design", "設計", "設計", "설계")}</th>
									<th>kg</th>
									<th>m²</th>
									{names.map((name) => (
										<th key={name}>{name} (kW)</th>
									))}
								</tr>
							</thead>
							<tbody>
								{[fin, bio].map((x, i) => (
									<tr key={i === 0 ? "foil" : "vein"}>
										<th>
											{i === 0
												? l(
														"Straight tubes",
														"等壁直管",
														"等厚直管",
														"균일 두께 관",
													)
												: l(
														"Tapered veins",
														"漸薄葉脈",
														"テーパー葉脈",
														"테이퍼 잎맥",
													)}
										</th>
										<td>{x.total.toFixed(4)}</td>
										<td>{x.n * 0.5}</td>
										{x.results.map((r) => (
											<td key={r.id}>{(r.watts / 1000).toFixed(3)}</td>
										))}
									</tr>
								))}
								{["W", "W/kg"].map((name, i) => (
									<tr key={name}>
										<th colSpan={3}>
											{name} / {name}₀
										</th>
										{fin.results.map((r, j) => (
											<td key={r.id}>
												{(i
													? (ratios[j] * fin.total) / bio.total
													: ratios[j]
												).toFixed(2)}
												×
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</>
			)}
			<p>
				{l(
					"Model estimates. Each milestone applies to total power in every environment.",
					"各階段門檻要求四個環境的總功率比都達標。",
					"全環境で各段階の総出力比を目標とする。",
					"모든 환경에서 단계별 총출력비가 목표다.",
				)}{" "}
				<a href="#paper">{l("Paper", "論述", "論文", "논문")} §4.5 ↗</a>
			</p>
			<Bifacial lang={lang} names={names} />
			<Frond lang={lang} names={names} />
			<Colony lang={lang} names={names} />
			<Selective lang={lang} names={names} />
			<Artery lang={lang} names={names} />
			<Furl lang={lang} demo />
			<LoopStudy lang={lang} names={names} />
			<details id="zone-study">
				<summary>
					{l(
						"Zoned evaporator · fixed 100 μm reference",
						"分區蒸發器 · 固定 100 μm 對照",
						"分割蒸発器 · 100 μm 基準固定",
						"분할 증발기 · 100 μm 기준 고정",
					)}
				</summary>
				<label>
					{l("Zones", "分區數", "区画数", "구역 수")}{" "}
					<select
						value={zone}
						onChange={(e) => pickZone(e.target.value as typeof zone)}
					>
						{(["z1", "z2", "z3"] as const).map((key, i) => (
							<option key={key} value={key}>
								{i + 1}
							</option>
						))}
					</select>
				</label>
				<p>
					70 °C · {candidate.n * 0.5} m² / 4 m² · {candidate.total.toFixed(4)}{" "}
					kg ≤ {base.total.toFixed(4)} kg ·{" "}
					<strong>{candidate.gain.toFixed(3)}×</strong>
				</p>
				<div style={{ overflowX: "auto" }}>
					<table>
						<caption>
							{l(
								"Net power and targets (kW)",
								"淨散熱功率與目標（kW）",
								"正味放熱量と目標（kW）",
								"순방열량 및 목표 (kW)",
							)}
						</caption>
						<thead>
							<tr>
								<th>{l("Case", "環境", "環境", "환경")}</th>
								<th>1×</th>
								<th>BioRad</th>
								{gains.map((g) => (
									<th key={g}>{g}×</th>
								))}
							</tr>
						</thead>
						<tbody>
							{names.map((name, i) => (
								<tr key={name}>
									<th>{name}</th>
									<td>{(base.watts[i] / 1000).toFixed(2)}</td>
									<td>{(candidate.watts[i] / 1000).toFixed(2)}</td>
									{gains.map((g) => (
										<td key={g}>{((g * base.watts[i]) / 1000).toFixed(2)}</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<a href="#paper">{l("Paper", "論述", "論文", "논문")} §4.6 ↗</a>
			</details>
		</section>
	);
}
