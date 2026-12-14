import { useState } from "react";
import { rows, controls, scenarios } from "../research/selective.json";
import leaf from "../research/leaf.json";

const keys = ["stock", "moderate", "high", "stretch", "both"] as const;
type Scenario = (typeof keys)[number];
export function Selective({ lang, names }: { lang: number; names?: string[] }) {
	const [choice, setChoice] = useState<Scenario>("stock");
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];
	const title = l(
		"Material requirements for 10×",
		"10 倍散熱的材料要求",
		"10倍放熱の材料要件",
		"10배 방열의 재료 요건",
	);
	const labels = {
		stock: l("Original assumptions", "沿用原假設", "従来の仮定", "기존 가정"),
		moderate: l("Target A", "目標 A", "目標 A", "목표 A"),
		high: l("Target B", "目標 B", "目標 B", "목표 B"),
		stretch: l("Target C", "目標 C", "目標 C", "목표 C"),
		both: l(
			"Target D · both faces",
			"目標 D · 雙面",
			"目標 D・両面",
			"목표 D · 양면",
		),
	};
	const original = l("Original", "原基準", "元の基準", "기존 기준");
	const matched = l("Upgraded", "強化基準", "改良基準", "개선 기준");
	const note = l(
		"A–D are hypothetical material targets at fixed coating mass. Each uses its own geometry. Both controls use 100 μm foil. The upgraded control shares the selected optical properties and evaporator coefficient.",
		"A–D 是固定塗層質量下的假設規格，各自搜尋幾何。兩組直管對照均採 100 μm 箔，強化基準採用所選方案的光學參數及蒸發器換熱係數。",
		"A〜Dは塗膜質量を一定とした仮想仕様で、形状を個別に探索。対照は両方とも100 μm箔で、改良基準には選択案と同じ光学特性と蒸発器熱伝達率を適用する。",
		"A–D는 코팅 질량을 고정하고 형상을 각각 탐색한 가상 사양이다. 두 대조군은 100 μm 포일을 쓰며 개선 기준에는 선택한 설계와 같은 광학 특성과 증발기 열전달 계수를 적용한다.",
	);
	const legend = l(
		"α solar absorptance · ε front/back emittance · h evaporator coefficient",
		"α 太陽吸收率 · ε 正背面放射率 · h 蒸發器換熱係數",
		"α 太陽吸収率・ε 表裏の放射率・h 蒸発器熱伝達率",
		"α 태양 흡수율 · ε 앞뒷면 방사율 · h 증발기 열전달 계수",
	);
	const optics = (k: Scenario) =>
		`${scenarios[k].epsilon.toFixed(2)} / ${(k === "both" ? scenarios.both.back : 0.9).toFixed(2)}`;
	const summary = l(
		"Minimum across four environments",
		"四環境最低倍率",
		"4環境の最小比",
		"네 환경의 최저 배율",
	);
	if (names) {
		const base = leaf.refs.find((r) => r.foil === 100);
		if (!base) throw Error("缺少 100 μm 對照");
		const z = rows[choice],
			p = scenarios[choice];
		return (
			<details id="selective">
				<summary>{title} · 70 °C</summary>
				<p>{note}</p>
				<label>
					{l("Scenario", "條件", "条件", "조건")}
					<select
						value={choice}
						onChange={(e) => setChoice(e.target.value as Scenario)}
					>
						{keys.map((k) => (
							<option key={k} value={k}>
								{labels[k]}
							</option>
						))}
					</select>
				</label>
				<p>{legend}</p>
				<p>
					α {p.alpha.toFixed(2)} · ε {optics(choice)} · h {p.film / 1000}{" "}
					kW/(m²·K)
				</p>
				<p>
					{z.total.toFixed(4)} kg · {z.n / 2} m² · {z.n / 8} × 8
				</p>
				<div aria-live="polite">
					{summary}
					{[original, matched].map((label, j) => {
						const gain = j === 0 ? z.gain : z.matched;
						return (
							<div key={label} style={{ marginBlock: "0.65rem" }}>
								<div
									style={{ display: "flex", justifyContent: "space-between" }}
								>
									{label}
									<strong>{gain.toFixed(3)}×</strong>
								</div>
								<div
									style={{
										position: "relative",
										height: 8,
										background: "#293946",
										marginTop: 5,
									}}
								>
									<div
										style={{
											height: 8,
											width: `${(gain / 11) * 100}%`,
											background: j === 0 ? "#60dcca" : "#8abaf8",
										}}
									/>
									<div
										style={{
											position: "absolute",
											height: 14,
											width: 2,
											left: `${1000 / 11}%`,
											top: -3,
											background: "#ffd18c",
										}}
									/>
								</div>
							</div>
						);
					})}
				</div>
				<p style={{ textAlign: "right", color: "#ffd18c" }}>
					{l("Target", "目標", "目標", "목표")} 10×
				</p>
				<table style={{ minWidth: 0 }}>
					<thead>
						<tr>
							<th>{l("Environment", "環境", "環境", "환경")}</th>
							<th>kW</th>
							<th>{original}</th>
							<th>{matched}</th>
						</tr>
					</thead>
					<tbody>
						{z.watts.map((w, i) => (
							<tr key={names[i]}>
								<th>{names[i]}</th>
								<td>{(w / 1000).toFixed(3)}</td>
								<td>{(w / base.watts[i]).toFixed(3)}×</td>
								<td>{(w / controls[choice].watts[i]).toFixed(3)}×</td>
							</tr>
						))}
					</tbody>
				</table>
				<p>
					<a href="#paper">{l("Paper", "論述", "論文", "논문")} §4.12 ↗</a>
				</p>
			</details>
		);
	}
	return (
		<>
			<h3>4.12　{title}</h3>
			<p>{note}</p>
			<p>
				{l(
					"We solve Tₑ = Tᵣ − Q(1/h + 1/h_c + δ/λ)/A at A = 0.16 m². We verify the four steady states on two meshes and solve the local thermal field again at the calculated inlet and return temperatures.",
					"固定 A = 0.16 m²，以 Tₑ = Tᵣ − Q(1/h + 1/h_c + δ/λ)/A 求蒸發溫度。四種穩態以兩組網格複算，再按求得的入口與回液溫度直接重解局部熱場。",
					"A = 0.16 m² とし Tₑ = Tᵣ − Q(1/h + 1/h_c + δ/λ)/A を解く。4環境を二つの格子で検証し、入口と戻りの温度で局所熱場を再計算した。",
					"A = 0.16 m²에서 Tₑ = Tᵣ − Q(1/h + 1/h_c + δ/λ)/A를 풀었다. 네 환경에서 두 격자로 검증한 뒤 입구와 회수 온도로 국부 열장을 다시 계산했다.",
				)}
			</p>
			<table>
				<caption>
					{l("Table 15", "表十五", "表15", "표 15")} · {summary}
				</caption>
				<thead>
					<tr>
						<th>{l("Scenario", "條件", "条件", "조건")}</th>
						<th>α</th>
						<th>ε</th>
						<th>h</th>
						<th>kg</th>
						<th>{original}</th>
						<th>{matched}</th>
					</tr>
				</thead>
				<tbody>
					{keys.map((k) => (
						<tr key={k}>
							<th>{labels[k]}</th>
							<td>{scenarios[k].alpha.toFixed(2)}</td>
							<td>{optics(k)}</td>
							<td>{scenarios[k].film / 1000}</td>
							<td>{rows[k].total.toFixed(4)}</td>
							<td>{rows[k].gain.toFixed(3)}×</td>
							<td>{rows[k].matched.toFixed(3)}×</td>
						</tr>
					))}
				</tbody>
			</table>
			<p>{legend} [kW/(m²·K)]</p>
			<p>
				{l(
					"With geometry C fixed, h = 64 and 65 kW/(m²·K) give 9.994× and 10.001× against the original control. At h = 100, raising blockage from 4.5% to 8% cuts the ratio to 9.739×. No tested sample has established these material properties together.",
					"固定 C 案幾何，h 為 64 和 65 kW/(m²·K) 時，對原基準各為 9.994 與 10.001 倍。h 為 100 時，遮蔽由 4.5% 增至 8% 使倍率降為 9.739。尚無同一試件實測驗證這些材料參數。",
					"C案の形状を固定し h を64、65 kW/(m²·K) とすると元の基準比は9.994、10.001倍。h が100で遮蔽を4.5%から8%にすると9.739倍に低下する。同一試験片での物性確認は未実施。",
					"C안 형상에서 h가 64, 65 kW/(m²·K)일 때 기존 기준 대비 9.994배와 10.001배다. h가 100일 때 차폐율이 4.5%에서 8%로 증가하면 9.739배로 낮아진다. 동일 시편에서 물성을 함께 검증하지 못했다.",
				)}{" "}
				<a href="https://github.com/VaderChen/BioRad/blob/main/research/SELECTIVE.md">
					{l("Methods", "計算方法", "計算方法", "계산 방법")} ↗
				</a>
			</p>
		</>
	);
}
