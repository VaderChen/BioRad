import { rootLabel } from "./root";
import { useState } from "react";
import { examplePump, returnPower } from "./returnPower";
const labels = [
	"Return flow and pump heat|Environment|Deep space|Eclipse|Sunlit|Aged sunlight|Electric pump assistance|Pressure rise|Combined efficiency|Fixed electrical load|Extra hardware|Liquid dissipation|Vapor dissipation|Hydraulic power|Drive and fixed losses|Total pump input|Useful cooling|Total mass|Specific cooling|Specific gain vs 1 mm|Power ratio vs 1 mm|Fixed-flow sensitivity for the {T} tapered tubes in the paper. The passive loop recycles pressure losses internally. All pump input is assumed to end as heat inside the system. Pump settings are illustrative.|Hydraulic input exceeds modeled liquid dissipation. Excess head is assumed throttled.|Heat escaping to space|Absorbed radiation|Liquid flow",
	"回流與泵浦發熱|環境|深空|地影|日照|老化日照|電動泵輔助回流|泵浦壓升|綜合效率|固定耗電|附加硬體質量|液體回流耗散|蒸氣流動耗散|液壓功率|驅動損失與固定耗電|泵浦總輸入|可用淨散熱|總質量|比散熱功率|比功率比（對 1 mm）|總功率比（對 1 mm）|採論述中的 {T} 漸薄管，固定流量做敏感度試算。被動回流的壓損耗散留在系統內。假設泵浦輸入的電能最終全部在系統內轉成熱。泵浦設定為示例。|液壓功率超過模型的回流耗散，假設多餘壓頭由節流消耗。|逸向太空的熱量|吸收輻射|液體流量",
	"還流とポンプの発熱|環境|深宇宙|地球の影|日照|劣化時の日照|電動ポンプによる還流補助|昇圧|総合効率|固定消費電力|追加質量|液体の散逸|蒸気の散逸|水動力|駆動損失と固定消費|ポンプ入力|有効放熱量|総質量|比放熱量|比放熱量の倍率（対 1 mm）|出力比（対 1 mm）|論文の {T} テーパー管を用いた流量一定の感度解析。受動還流の散逸は系内に留まる。ポンプ電力は全て系内で熱になると仮定した。設定値は例示。|水動力が液体の散逸を超えるため、余分な圧力を絞りで消費すると仮定した。|宇宙への熱放射|吸収放射|液体流量",
	"환류 및 펌프 발열|환경|심우주|지구 그림자|일조|열화 후 일조|전동 펌프 보조|압력 상승|종합 효율|고정 소비 전력|추가 질량|액체 환류 소산|증기 소산|수력 동력|구동 손실과 고정 소비|펌프 총입력|유효 순방열량|총질량|질량당 방열량|질량당 배율 (1 mm 대비)|출력비 (1 mm 대비)|논문의 {T} 테이퍼 관을 이용한 고정 유량 민감도 분석이다. 수동 환류 소산은 계 내부에 남는다. 펌프 입력은 전부 계 내에서 열로 변환된다고 가정한다. 설정값은 예시이다.|수력 동력이 환류 소산보다 커서 초과 압력을 스로틀에서 소모한다고 가정한다.|우주 방출열|흡수 복사|액체 유량",
].map((row) => row.split("|"));
const settings = [
	["pressure", 0, 10000, 100, "Pa"],
	["efficiency", 1, 100, 1, "%"],
	["idle", 0, 10, 0.05, "W"],
	["grams", 0, 100, 0.5, "g"],
] as const;
export function ReturnPanel({
	lang,
	source,
}: {
	source: number;
	lang: number;
}) {
	const t = labels[lang];
	const [i, select] = useState(0),
		[on, toggle] = useState(false),
		[pump, set] = useState(examplePump);
	const r = returnPower(i, on ? pump : undefined, source),
		x = r.data;
	const values = [
		x.liquidW * 1000,
		x.vaporW * 1000,
		r.hydraulic * 1000,
		r.driveLoss * 1000,
		r.electrical * 1000,
		r.watts,
		r.mass * 1000,
		r.specific,
		r.gain,
		r.relative,
	];
	return (
		<section className="return-panel">
			<h2>{t[0]}</h2>
			<p>{t[21].replace("{T}", rootLabel(source))}</p>
			<div className="flow-controls">
				<label>
					{t[1]}{" "}
					<select
						aria-label={t[1]}
						value={i}
						onChange={(e) => select(+e.target.value)}
					>
						{t.slice(2, 6).map((z, k) => (
							<option key={z} value={k}>
								{z}
							</option>
						))}
					</select>
				</label>
				<label>
					<input
						type="checkbox"
						checked={on}
						onChange={(e) => toggle(e.target.checked)}
					/>
					{t[6]}
				</label>
			</div>
			{on && (
				<div className="flow-grid">
					{settings.map(([key, min, max, step, unit], j) => (
						<label key={key}>
							{t[7 + j]}{" "}
							<output>
								{pump[key]} {unit}
							</output>
							<input
								type="range"
								min={min}
								max={max}
								step={step}
								value={pump[key]}
								onChange={(e) =>
									set({ ...pump, [key]: e.target.valueAsNumber })
								}
							/>
						</label>
					))}
				</div>
			)}
			{r.excess && <p role="status">{t[22]}</p>}
			<p>
				{t[25]} {(x.liquidRate * 1e6).toFixed(3)} mL/s · {t[23]}{" "}
				{x.emitted.toFixed(3)} W · {t[24]} {x.absorbed.toFixed(3)} W
			</p>
			<p>
				{
					[
						"GPU heat load at equilibrium",
						"平衡時可承受的 GPU 熱負載",
						"平衡時の GPU 熱負荷",
						"평형 시 GPU 열부하",
					][lang]
				}{" "}
				· <strong>{r.watts.toFixed(2)} W</strong>
			</p>
			<dl className="flow-grid" aria-live="polite">
				{values.map((v, j) => (
					<div key={t[j + 11]}>
						<dt>{t[j + 11]}</dt>
						<dd>
							{v.toFixed(3)}{" "}
							{["mW", "mW", "mW", "mW", "mW", "W", "g", "W/kg", "×", "×"][j]}
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
