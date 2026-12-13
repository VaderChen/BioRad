import { useState } from "react";
import study from "../research/return-loop.json";
const keys = [
	"passive",
	"active",
	"uniform",
	"light",
	"specific",
	"margin",
	"stress",
	"shaded",
] as const;
type Key = (typeof keys)[number];
export function LoopStudy({ lang, names }: { lang: number; names?: string[] }) {
	const [key, select] = useState<Key>("passive");
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];
	const labels = [
		l("Capillary", "毛細回流", "毛細管", "모세관"),
		l("Twin pumps", "雙泵輔助", "ポンプ2台", "펌프 2대"),
		l("2 μm uniform", "2 μm 等壁管", "2 μm 箔・等厚管", "2 μm 포일 균일관"),
		l("Lightweight", "輕量案", "軽量案", "경량형"),
		l("Specific power", "比功率", "比出力", "비출력"),
		l("Margin", "裕量案", "余裕案", "여유 설계"),
		l(
			"Margin + 50 g, doubled local losses",
			"裕量案增加 50 g、局部損失加倍",
			"余裕案 + 50 g・局所損失2倍",
			"여유 설계 + 50 g, 국부 손실 2배",
		),
		l(
			"Capillary at 8% blockage",
			"毛細案遮蔽 8%",
			"毛細管・遮蔽8%",
			"모세관 차폐 8%",
		),
	];
	const z = study.rows[key];
	const title = l(
		"Liquid return at 70 °C",
		"70°C 回液系統",
		"70 °C の液戻り",
		"70 °C 액체 회수",
	);
	if (names)
		return (
			<details id="loop-study">
				<summary>
					{title} · 100 μm · {study.rows.passive.gain.toFixed(3)}×
				</summary>
				<p>
					{l(
						"Fixed reference of 4 m² and 1.6406 kg. Net power excludes pump electricity. Pressure margin is measured above return saturation pressure.",
						"固定對照 4 m²、1.6406 kg。淨散熱已扣除泵耗電。壓力裕量為回液壓力高於飽和壓力的差值。",
						"比較基準は4 m²、1.6406 kg。正味放熱量はポンプ電力を差し引いた値。圧力余裕は戻り液の飽和圧力との差。",
						"기준은 4 m², 1.6406 kg이다. 순방열량은 펌프 전력을 차감한 값이다. 압력 여유는 회수액 포화압과의 차이다.",
					)}
				</p>
				<div className="flow-controls">
					<label>
						{l("Design", "設計", "設計", "설계")}{" "}
						<select value={key} onChange={(e) => select(e.target.value as Key)}>
							{keys.map((k, i) => (
								<option key={k} value={k}>
									{labels[i]}
								</option>
							))}
						</select>
					</label>
					<strong>{z.gain.toFixed(3)}×</strong>
				</div>
				<p>
					{z.total.toFixed(4)} kg · {z.n / 2} m² ·{" "}
					{l(
						"Liquid charge in branches and trunks",
						"主幹與支管充液",
						"幹・枝管の充填量",
						"주관·분기관 충전량",
					)}{" "}
					{(z.mass.liquidCharge * 1000).toFixed(1)} g
				</p>
				<div style={{ overflowX: "auto" }}>
					<table>
						<thead>
							<tr>
								<th>{l("Case", "環境", "環境", "환경")}</th>
								<th>{l("Net", "淨散熱", "正味", "순방열")} kW</th>
								<th>{l("Pumps", "雙泵", "ポンプ", "펌프")} W</th>
								<th>{l("Margin", "壓力裕量", "圧力余裕", "압력 여유")} kPa</th>
							</tr>
						</thead>
						<tbody>
							{z.data.map((d, i) => (
								<tr key={names[i]}>
									<th>{names[i]}</th>
									<td>{(d.watts / 1000).toFixed(3)}</td>
									<td>{(d.boost?.electrical ?? 0).toFixed(3)}</td>
									<td>{(d.headroom / 1000).toFixed(2)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<a href="#paper">{l("Paper", "論述", "論文", "논문")} §4.8 ↗</a>
			</details>
		);
	return (
		<>
			<h3>4.8　{title}</h3>
			<p>
				{l(
					"We screened 160,000 configurations per group, varying return diameters by row and subcooling from 8 to 12 K. Two pumps serve only the outer rows. The model includes 65 g of pump hardware and subtracts all electrical input from useful heat rejection. Pump characteristics and wick properties are assumptions.",
					"每組初篩 16 萬種配置，逐排調整回液管徑，過冷度取 8 至 12 K。兩台泵僅服務外側各排，硬體計入 65 g，全部耗電從有效散熱扣除。泵特性與芯材參數仍為假設。",
					"各群16万条件で列ごとの戻り管径と過冷却度8〜12 Kを調べた。外側の列にポンプ2台を使用し、機器65 gを計上して全消費電力を放熱量から引いた。ポンプと芯の特性は仮定値。",
					"그룹별 16만 조건에서 열별 회수관 직경과 과냉도 8~12 K를 조사했다. 외곽 열에 펌프 두 대를 쓰고 장치 65 g을 포함했으며 소비 전력을 모두 차감했다. 펌프와 심지 특성은 가정값이다.",
				)}
			</p>
			<table>
				<caption>
					{l(
						"Table 11. Minimum net ratios against 100 μm foil",
						"表十一　相對 100 μm 鋁箔的最低淨功率比",
						"表11　100 μm 箔に対する最小正味出力比",
						"표 11　100 μm 포일 대비 최저 순출력비",
					)}
				</caption>
				<thead>
					<tr>
						<th>{l("Design", "設計", "設計", "설계")}</th>
						<th>kg</th>
						<th>m²</th>
						<th>{l("Deep space", "深空", "深宇宙", "심우주")} kW</th>
						<th>×</th>
					</tr>
				</thead>
				<tbody>
					{keys.map((k, i) => {
						const x = study.rows[k];
						return (
							<tr key={k}>
								<th>{labels[i]}</th>
								<td>{x.total.toFixed(4)}</td>
								<td>{x.n / 2}</td>
								<td>{(x.data[0].watts / 1000).toFixed(3)}</td>
								<td>{x.gain.toFixed(3)}×</td>
							</tr>
						);
					})}
				</tbody>
			</table>
			<p>
				{l(
					"The capillary array deploys 30 m² versus 4 m² for the reference. Its minimum ratio against the 28 m² uniform 2 μm control is 1.020×. The 10× milestone remains open.",
					"毛細案展開 30 m²，原對照為 4 m²。與 28 m² 的 2 μm 等壁案逐情境比較，最低僅 1.020 倍。尚未達到 10 倍。",
					"毛細管案は30 m²、基準は4 m²。28 m²の2 μm箔・等厚管案に対する最小比は1.020倍。10倍には未達。",
					"모세관 설계는 30 m², 기준은 4 m²다. 28 m²인 2 μm 포일 균일관 대비 최저 비율은 1.020배다. 10배에 미달한다.",
				)}{" "}
				<a href="https://github.com/VaderChen/BioRad/blob/main/research/RETURN.md">
					{l("Methods", "計算方法", "計算方法", "계산 방법")} ↗
				</a>
			</p>
		</>
	);
}
