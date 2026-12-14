import { useState } from "react";
import { rows, designs } from "../research/furl.json";
import wall from "../research/furl-wall.json";
type Design = keyof typeof rows;
const ids = Object.keys(rows) as Design[];
const foils = [100, 50, 10] as const;
const multiple = (v: number) => `${v.toFixed(3)}×`;
export function Furl({ lang, demo = false }: { lang: number; demo?: boolean }) {
	const [key, setKey] = useState<Design>("both");
	const [foil, setFoil] = useState<(typeof foils)[number]>(10);
	const l = (...s: string[]) => s[lang];
	const title = l(
		"Leaf spacing and condenser wick",
		"收納層距與冷凝芯",
		"収納間隔と凝縮部ウィック",
		"수납 간격과 응축부 심지",
	);
	const disclaimer = l(
		"Simulated at a 70 °C root. B–D require unverified films and evaporator performance. Ratios are the minimum of 32 cases against straight tubes with the same optical and operating conditions.",
		"根部 70 °C 試算。B 至 D 的薄膜及蒸發器性能待驗證。倍率取相同光學和操作條件下相對等厚直管的 32 組最低值。",
		"根元70 °Cの試算。B〜Dの薄膜と蒸発器の性能は未検証。同じ光学特性と運転条件の直管に対する32条件の最小比を示す。",
		"뿌리 70 °C 모의 계산. B~D의 박막 및 증발기 성능은 검증 전이다. 광학 및 운전 조건이 같은 직관 대비 32개 조건 중 최저 배율이다.",
	);
	const names = {
		stock: l("Original optics", "原光學", "従来光学", "기존 광학"),
		high: "B",
		stretch: "C",
		both: "D",
		bothreserve: l(
			"D · Reserve",
			"D · 質量裕量",
			"D · 質量余裕",
			"D · 질량 여유",
		),
		bothlight: l("D · Light", "D · 輕量", "D · 軽量", "D · 경량"),
		bothspecific: l("D · Per kg", "D · 比功率", "D · 比出力", "D · 비출력"),
	};
	const model = l("Design", "設計", "設計", "설계");
	const layer = l("Layer pitch", "收納層距", "層間隔", "층간 간격");
	const wick = l("Wick", "芯厚", "芯厚", "심지 두께");
	if (demo) {
		const r = rows[key],
			t = designs[key].t;
		return (
			<details id="furl">
				<summary>{title} · §4.14</summary>
				<p>{disclaimer}</p>
				<div className="flow-controls">
					<label>
						{model}
						<select
							value={key}
							onChange={(e) => setKey(e.target.value as Design)}
						>
							{ids.map((id) => (
								<option key={id} value={id}>
									{names[id]}
								</option>
							))}
						</select>
					</label>
					<label>
						{l(
							"Straight-tube foil",
							"直管對照箔厚",
							"直管の箔厚",
							"직관 포일 두께",
						)}
						<select
							value={foil}
							onChange={(e) => setFoil(Number(e.target.value) as typeof foil)}
						>
							{foils.map((f) => (
								<option key={f} value={f}>
									{f} μm
								</option>
							))}
						</select>
					</label>
				</div>
				<p aria-live="polite">
					<strong>{multiple(r.g[foil])}</strong> · {r.total.toFixed(4)} kg ·{" "}
					{r.n} × 0.5 m²
				</p>
				<p>
					{layer} {(t.layer * 1000).toFixed(2)} mm · {wick}{" "}
					{(t.design.wc * 1e6).toFixed(1)} μm ·{" "}
					{l("Clearance", "剩餘間隙", "隙間", "여유 간격")}{" "}
					{(r.clearance * 1e3).toFixed(3)} mm
				</p>
				<p>
					{l(
						"Mass with each spacing and wick combination. Over-budget cases are shown for comparison only.",
						"各種層距與芯厚組合的總質量。超出預算的組合僅供比較。",
						"層間隔と芯厚ごとの総質量。予算超過の組み合わせは比較用。",
						"층간 간격과 심지 두께에 따른 총질량. 예산 초과 조합은 비교용이다.",
					)}
				</p>
				<table style={{ minWidth: 0 }}>
					<thead>
						<tr>
							<th>{layer} (mm)</th>
							<th>{wick} (μm)</th>
							<th>kg</th>
						</tr>
					</thead>
					<tbody>
						{r.ablation.map((x, i) => (
							<tr key={["design", "wick", "pitch", "original"][i]}>
								<td>{(x.layer * 1e3).toFixed(2)}</td>
								<td>{(x.wc * 1e6).toFixed(1)}</td>
								<td>
									{x.mass.toFixed(4)}
									{x.mass > 1.6406008040760283 ? " > 1.6406" : ""}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</details>
		);
	}
	return (
		<>
			<h3>4.14　{title}</h3>
			<p>{disclaimer}</p>
			<p>
				{l(
					"A thinner wick saves aluminum and fluid. With pore radius w/4, the radial pressure loss scales approximately as w⁻³ at fixed flow. The folded stack must retain 0.20 mm of clearance under 6 g.",
					"減薄冷凝芯可減少鋁材及充液量。孔半徑為芯厚 w 的四分之一，固定流量下周向壓降近似與 w⁻³ 成正比。收納時在 6 g 下至少保留 0.20 mm 間隙。",
					"薄い芯でアルミと液量を減らす。孔半径が芯厚 w の4分の1の場合、一定流量で周方向の圧力損失はおよそ w⁻³ に比例する。収納時は6 gで0.20 mm以上の隙間を確保する。",
					"얇은 심지로 알루미늄과 충전액을 줄인다. 기공 반지름이 두께 w의 1/4이면 일정 유량에서 원주 방향 압력 손실은 대략 w⁻³에 비례한다. 수납 시 6 g에서 0.20 mm 이상 간격을 유지한다.",
				)}
			</p>
			<table>
				<caption>
					{l(
						"Table 17 · Matched foil controls",
						"表十七　同工況等厚箔對照",
						"表17　同条件の等厚箔",
						"표 17　동일 조건 균일 두께 포일",
					)}
				</caption>
				<thead>
					<tr>
						<th>{model}</th>
						<th>kg</th>
						{foils.map((f) => (
							<th key={f}>{f} μm</th>
						))}
					</tr>
				</thead>
				<tbody>
					{ids.map((k) => (
						<tr key={k}>
							<th>{names[k]}</th>
							<td>{rows[k].total.toFixed(4)}</td>
							{foils.map((f) => (
								<td key={f}>{multiple(rows[k].g[f])}</td>
							))}
						</tr>
					))}
					<tr>
						<th>
							{l(
								"D · Uniform wall",
								"D · 等壁葉脈",
								"D · 等肉厚",
								"D · 균일 관벽",
							)}
						</th>
						<td>{wall.total.toFixed(4)}</td>
						{foils.map((f) => (
							<td key={f}>{multiple(wall.gains[f])}</td>
						))}
					</tr>
				</tbody>
			</table>
			<p>
				{l(
					"In D, uniform walls save 4.92 g and slightly improve power per kilogram. The tapered wall provides very little extra heat rejection. Stowage of the headers and transient deployment loads remain unresolved.",
					"D 案改用等壁葉脈省下 4.92 g，比功率略高。漸薄管壁增加的散熱量很小。集管收納及展開瞬態載荷仍待分析。",
					"Dで等肉厚にすると4.92 g軽くなり比出力がわずかに向上する。テーパーによる放熱増は小さい。ヘッダーの収納と展開時の動荷重は未解析。",
					"D에 균일한 관벽을 적용하면 4.92 g을 절감하고 비출력이 조금 높아진다. 점차 얇아지는 관벽의 방열 증가는 작다. 집합관 수납과 전개 순간 하중은 추가 분석이 필요하다.",
				)}{" "}
				<a href="https://github.com/VaderChen/BioRad/blob/main/research/FURL.md">
					{l("Methods", "推導", "方法", "방법")} ↗
				</a>
			</p>
		</>
	);
}
