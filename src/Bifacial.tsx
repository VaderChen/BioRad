import { useState } from "react";
import data from "../research/bifacial.json";
import leaf from "../research/leaf.json";

const exposure = ["front", "quarter", "peak", "threeQuarter", "rear"] as const;
const cases = [
	"peak",
	"light",
	"margin",
	"stress",
	"specific",
	"uniform",
	"front",
	"rear",
	"leak",
	"lower",
	"shade",
] as const;
export function Bifacial({ lang, names }: { lang: number; names?: string[] }) {
	const [step, setStep] = useState(2);
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];
	const title = l(
		"Two-sided radiator · nanotube back",
		"雙面散熱器 · 碳奈米管絨毛背面",
		"両面放熱器・裏面ナノチューブ",
		"양면 방열기 · 뒷면 나노튜브",
	);
	const z = data.rows[exposure[step]];
	const control = leaf.refs[leaf.refs.findIndex((r) => r.foil === 100)];
	const note = l(
		"The assumed broadband emissivity of 0.90 is unverified on aluminum foil. The 64-panel frame uses 99.86% of its structural allowance.",
		"鋁箔上絨毛層的寬頻放射率 0.90 仍待實測。64 片支架的結構使用率已達 99.86%。",
		"アルミ箔上の広帯域放射率0.90は未検証。64枚案の支持枠は許容値の99.86%に達する。",
		"알루미늄 포일 위 광대역 방사율 0.90은 미검증 가정이다. 64장 지지대는 구조 허용치의 99.86%에 이른다.",
	);
	if (names)
		return (
			<details id="bifacial">
				<summary>{title} · 70 °C</summary>
				<p>
					{l(
						"Keep sunlight on the reflective face. Move reflected sunlight and Earth infrared to the nanotube face while holding total incident power fixed.",
						"太陽直射固定在反射面。調整地球反照光與紅外線落在絨毛面的比例，保持總入射功率不變。",
						"直射日光は反射面に固定。地球反射光と赤外線の総量を保ち裏面への配分を変える。",
						"직사광은 반사면에 고정한다. 지구 반사광과 적외선의 총량을 유지하고 뒷면으로 입사하는 비율을 바꾼다.",
					)}
				</p>
				<label>
					{l(
						"Earth radiation on back",
						"背面承受的地球輻射",
						"裏面の地球放射割合",
						"뒷면 지구 복사 비율",
					)}{" "}
					· {step * 25}%
					<input
						type="range"
						min={0}
						max={4}
						step={1}
						value={step}
						aria-valuetext={`${step * 25}%`}
						onChange={(e) => setStep(+e.target.value)}
						style={{ width: "100%", accentColor: "#57d9bd" }}
					/>
				</label>
				<p aria-live="polite">
					{z.total.toFixed(4)} kg · {z.n / 2} m² ·{" "}
					{l(
						"Minimum vs 100 μm",
						"對 100 μm 最低倍率",
						"100 μm 比の最小値",
						"100 μm 대비 최저 배율",
					)}{" "}
					<strong>{z.gain.toFixed(3)}×</strong>
				</p>
				<table style={{ minWidth: 0 }}>
					<thead>
						<tr>
							<th>{l("Case", "環境", "環境", "환경")}</th>
							<th>kW</th>
							<th>×</th>
						</tr>
					</thead>
					<tbody>
						{z.watts.map((w, i) => (
							<tr key={names[i]}>
								<th>{names[i]}</th>
								<td>{(w / 1000).toFixed(3)}</td>
								<td>{(w / control.watts[i]).toFixed(3)}×</td>
							</tr>
						))}
					</tbody>
				</table>
				<p>
					{note}{" "}
					<a href="#paper">{l("Paper", "論述", "論文", "논문")} §4.9 ↗</a>
				</p>
			</details>
		);
	const labels = [
		l("Full back", "背面全覆蓋", "裏面全面", "뒷면 전체"),
		l("Lightweight", "輕量案", "軽量案", "경량형"),
		l("Margin", "裕量案", "余裕案", "여유 설계"),
		l(
			"Margin + 50 g, doubled losses",
			"裕量案增加 50 g、局部損失加倍",
			"余裕案 + 50 g・局所損失2倍",
			"여유 설계 + 50 g, 국부 손실 2배",
		),
		l("Specific power", "比功率", "比出力", "비출력"),
		l(
			"2 μm uniform control",
			"2 μm 等壁管對照",
			"2 μm 箔・等厚管",
			"2 μm 포일 균일관",
		),
		l(
			"Earth flux on front",
			"地球輻射全在正面",
			"地球放射は表面のみ",
			"지구 복사 전면 입사",
		),
		l(
			"Earth flux on back",
			"地球輻射全在背面",
			"地球放射は裏面のみ",
			"지구 복사 후면 입사",
		),
		l(
			"5% of sunlight on back",
			"直射光 5% 轉至背面",
			"直射光の5%が裏面",
			"직사광 5% 후면 입사",
		),
		l("Back ε = 0.80", "背面 ε = 0.80", "裏面 ε = 0.80", "뒷면 ε = 0.80"),
		l("8% blockage", "遮蔽 8%", "遮蔽8%", "차폐 8%"),
	];
	return (
		<>
			<h3>4.9　{title}</h3>
			<p>
				{l(
					"The sun-facing coating stays unchanged. A fur-like nanotube layer on the back is modeled using separate radiosity balances and a shared foil temperature. We assign half of Earth infrared and albedo to each side by default. The 5–12 μm measurement in [16] covers only 47.2% of blackbody power at 343.15 K.",
					"向陽面沿用原塗層，背面採仿絨毛奈米管層。兩面分別解輻射交換，共用箔溫。預設地球紅外與反照光各半分配。文獻 [16] 的 5–12 μm 實測波段僅涵蓋 343.15 K 黑體功率的 47.2%。",
					"太陽側の塗膜は維持し、裏面に繊毛状ナノチューブを仮定した。箔温度を共有し両面の放射を別々に解く。地球赤外線と反射光は標準で等分する。文献[16]の実測帯域5–12 μmは343.15 Kの黒体放射の47.2%のみを占める。",
					"태양 쪽 코팅을 유지하고 뒷면에 솜털형 나노튜브 층을 가정했다. 포일 온도를 공유하며 양면 복사를 따로 풀었다. 지구 적외선과 반사광은 기본적으로 반씩 배분했다. 문헌 [16]의 5–12 μm 측정 대역은 343.15 K 흑체 복사량의 47.2%만 포함한다.",
				)}
			</p>
			<table>
				<caption>
					{l(
						"Table 12. Minimum net ratios against 100 μm foil",
						"表十二　相對 100 μm 對照的最低淨功率比",
						"表12　100 μm 箔に対する最小正味出力比",
						"표 12　100 μm 포일 대비 최저 순출력비",
					)}
				</caption>
				<thead>
					<tr>
						<th>{l("Case", "情境", "条件", "조건")}</th>
						<th>kg</th>
						<th>m²</th>
						<th>{l("Deep space", "深空", "深宇宙", "심우주")} kW</th>
						<th>×</th>
					</tr>
				</thead>
				<tbody>
					{cases.map((k, i) => {
						const x = data.rows[k];
						return (
							<tr key={k}>
								<th>{labels[i]}</th>
								<td>{x.total.toFixed(4)}</td>
								<td>{x.n / 2}</td>
								<td>{(x.watts[0] / 1000).toFixed(3)}</td>
								<td>{x.gain.toFixed(3)}×</td>
							</tr>
						);
					})}
				</tbody>
			</table>
			<p>
				{note}{" "}
				{l(
					"The minimum advantage over the separately optimized 2 μm array is 1.020×. The last five rows vary one assumption of the first row at a time.",
					"對另行搜尋的 2 μm 陣列最低倍率為 1.020。末五列各自改變首列的一項假設。",
					"別途探索した2 μm案に対する最小比は1.020倍。最後の5行は先頭行の条件を一つずつ変更した。",
					"별도로 탐색한 2 μm 배열 대비 최저 배율은 1.020이다. 마지막 다섯 행은 첫 행의 조건을 하나씩 바꾼 결과다.",
				)}{" "}
				<a href="https://github.com/VaderChen/BioRad/blob/main/research/BIFACIAL.md">
					{l("Methods", "計算方法", "計算方法", "계산 방법")} ↗
				</a>
			</p>
		</>
	);
}
