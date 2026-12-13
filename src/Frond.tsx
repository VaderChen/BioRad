import { useState } from "react";
import { rows } from "../research/frond.json";
import leaf from "../research/leaf.json";

export function Frond({ lang, names }: { lang: number; names?: string[] }) {
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];
	const title = l(
		"Compound frond · shared deployment",
		"複葉陣列 · 共用展開器",
		"複葉配列・共用展開機構",
		"겹잎 배열 · 공유 전개 장치",
	);
	const labels = {
		peak: l(
			"68 panels · four steps",
			"68 片 · 四段配管",
			"68枚・4段配管",
			"68장 · 4단 배관",
		),
		plain: l(
			"Unstepped optimum in sample",
			"樣本中最佳單段案",
			"標本内の最良単段案",
			"표본 내 최적 단일 구간",
		),
		uniform: l(
			"2 μm foil · uniform tube wall",
			"2 μm 箔 · 等壁管",
			"2 μm 箔・等厚管",
			"2 μm 포일 · 균일 두께 관",
		),
		specific: l(
			"Highest minimum ratio per kg",
			"每公斤最低倍率最高",
			"質量当たり最小倍率最大",
			"kg당 최저 배율 최대",
		),
		margin: l("Mass reserve", "質量裕量案", "質量余裕案", "질량 여유안"),
		stress: l(
			"Reserve + 50 g, joint K × 2",
			"裕量案加 50 g、接頭 K 加倍",
			"余裕案 + 50 g・継手 K 2倍",
			"여유안 + 50 g, 이음 K 2배",
		),
		loss: l("Double step loss", "縮徑損失加倍", "段差損失2倍", "단차 손실 2배"),
		rear: l(
			"All Earth flux on back",
			"地球輻射全在背面",
			"地球放射は裏面のみ",
			"지구 복사 후면 입사",
		),
	};
	type Case = keyof typeof labels;
	const keys = Object.keys(labels) as Case[];
	const [key, setKey] = useState<Case>("peak");
	const z = rows[key];
	const base = leaf.refs.find((r) => r.foil === 100);
	if (!base) throw new Error("缺少 100 μm 對照資料");
	const note = l(
		"Each arm shares a 3 g deployment unit. At a 70 °C root the 68-panel design leaves only 3.1 g in the mass budget. Deployment and coating properties await tests.",
		"每臂共用一套 3 g 展開器。根溫 70°C 的 68 片案只剩 3.1 g 質量裕量。展開機構與塗層性質仍待實測。",
		"各腕で3 gの展開機構を共有。根元70°Cの68枚案の質量余裕は3.1 gのみ。展開機構と塗膜特性は未検証。",
		"각 가지가 3 g 전개 장치를 공유한다. 뿌리 70°C에서 68장 설계의 질량 여유는 3.1 g이다. 전개 장치와 코팅 특성은 검증이 필요하다.",
	);
	const label = l(
		"Minimum vs 100 μm",
		"對 100 μm 最低倍率",
		"100 μm 比の最小値",
		"100 μm 대비 최저 배율",
	);
	if (names)
		return (
			<details id="frond">
				<summary>{title} · 70 °C</summary>
				<p>{note}</p>
				<label>
					{l("Simulation case", "模擬情境", "計算条件", "모의 조건")}
					<select value={key} onChange={(e) => setKey(e.target.value as Case)}>
						{keys.map((k) => (
							<option key={k} value={k}>
								{labels[k]}
							</option>
						))}
					</select>
				</label>
				<p aria-live="polite">
					{z.total.toFixed(4)} kg · {z.n / 2} m² · {label}{" "}
					<strong>{z.gain.toFixed(3)}×</strong>
				</p>
				<table style={{ minWidth: 0 }}>
					<thead>
						<tr>
							<th>{l("Environment", "環境", "環境", "환경")}</th>
							<th>kW</th>
							<th>÷ 100 μm</th>
							<th>÷ 2 μm</th>
						</tr>
					</thead>
					<tbody>
						{z.watts.map((w, i) => (
							<tr key={names[i]}>
								<th>{names[i]}</th>
								<td>{(w / 1000).toFixed(3)}</td>
								<td>{(w / base.watts[i]).toFixed(3)}×</td>
								<td>{(w / rows.uniform.watts[i]).toFixed(3)}×</td>
							</tr>
						))}
					</tbody>
				</table>
				<p>
					<a href="#paper">{l("Paper", "論述", "論文", "논문")} §4.10 ↗</a>
				</p>
			</details>
		);
	return (
		<>
			<h3>4.10　{title}</h3>
			<p>
				{l(
					"We sampled 160,000 layouts per family. Each of 28 arms carries one to three panels. With 35 veins per step, the pipe radius scales as r ∝ n¹ᐟᵖ for downstream load n. The vapor and liquid exponents are 3 and 2.5. Each transition adds Δp = (1 − A₁/A₂)ρv₁²/2 using the smaller section A₁.",
					"每組取樣 16 萬次。28 支側臂各負擔一至三片，每段連接 35 條葉脈。管半徑依下游負荷 n 按 r ∝ n¹ᐟᵖ 縮放，蒸氣與回液的 p 分別為 3 與 2.5。以小管截面 A₁ 估計每次變徑附加壓降 Δp = (1 − A₁/A₂)ρv₁²/2。",
					"各群16万件を探索。28本の腕に各1〜3枚、各段に35本の葉脈を配置。下流負荷 n に対し r ∝ n¹ᐟᵖ とし、蒸気と液の p は3と2.5。小断面 A₁ で段差損失 Δp = (1 − A₁/A₂)ρv₁²/2 を推定した。",
					"각 그룹에서 16만 건을 탐색했다. 가지 28개에 각각 1~3장, 구간마다 잎맥 35개를 배치했다. 하류 부하 n에 따라 r ∝ n¹ᐟᵖ 이며 증기와 액체의 p는 3과 2.5이다. 작은 단면 A₁에서 단차 손실 Δp = (1 − A₁/A₂)ρv₁²/2을 추정했다.",
				)}
			</p>
			<table>
				<caption>
					{l("Table 13", "表十三", "表13", "표 13")} · {label}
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
					{keys.map((k) => {
						const r = rows[k];
						return (
							<tr key={k}>
								<th>{labels[k]}</th>
								<td>{r.total.toFixed(4)}</td>
								<td>{r.n / 2}</td>
								<td>{(r.watts[0] / 1000).toFixed(3)}</td>
								<td>{r.gain.toFixed(3)}×</td>
							</tr>
						);
					})}
				</tbody>
			</table>
			<p>
				{note}{" "}
				{l(
					"The minimum ratio against the separately optimized 2 μm control is 1.032×. The last two rows vary the first design.",
					"相對獨立搜尋的 2 μm 對照最低為 1.032 倍。末兩列各改變首列一項條件。",
					"別途探索した2 μm対照比は最低1.032倍。末尾2行は先頭案の感度試験。",
					"별도로 탐색한 2 μm 대조군 대비 최소 1.032배다. 마지막 두 행은 첫 설계의 민감도 시험이다.",
				)}{" "}
				<a href="https://github.com/VaderChen/BioRad/blob/main/research/FROND.md">
					{l("Methods", "計算方法", "計算方法", "계산 방법")} ↗
				</a>
			</p>
		</>
	);
}
