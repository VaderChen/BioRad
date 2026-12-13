import { ClipboardList } from "lucide-react";
const fields = [
	[
		"Composite construction|複合材料|複合材料|복합재",
		[
			["matrix", "Matrix|基體|母材|기지재", "text"],
			["reinforcement", "Reinforcement|補強材|強化材|강화재", "text"],
			[
				"volumeFraction",
				"Fiber volume fraction|纖維體積比|繊維体積率|섬유 체적률",
				"%",
			],
			["layup", "Ply sequence|疊層角度序列|積層順序|적층 순서", "text"],
			[
				"materialMap",
				"Materials by component|各部件用料|部品別材料|부품별 소재",
				"text",
			],
			[
				"kParallel",
				"Axial conductivity|軸向熱導率|軸方向熱伝導率|축 열전도율",
				"W/(m·K)",
			],
			[
				"kNormal",
				"Transverse conductivity|橫向熱導率|横熱伝導率|횡 열전도율",
				"W/(m·K)",
			],
			["porosity", "Porosity|孔隙率|空隙率|공극률", "%"],
		],
	],
	[
		"Interfaces and fibers|接合與絨毛|接合と繊維|접합 및 섬유",
		[
			[
				"contact",
				"Contact resistance per unit area|面積比接觸熱阻|面積熱抵抗|면적 열저항",
				"m²·K/W",
			],
			["roughness", "Roughness Ra|表面粗糙度 Ra|表面粗さ Ra|거칠기 Ra", "μm"],
			["bond", "Bond thickness|接合層厚度|接着層厚さ|접합 두께", "μm"],
			["pattern", "Fiber arrangement|絨毛排列|繊維配列|섬유 배열", "text"],
			["tilt", "Fiber tilt from normal|絨毛傾角|繊維傾斜角|섬유 경사", "°"],
			[
				"tipRatio",
				"Tip / root diameter|毛尖與毛根直徑比|先端と根元の径比|끝과 뿌리 지름비",
				"ratio",
			],
			["coverage", "Coverage|覆蓋率|被覆率|피복률", "%"],
			[
				"lengthSD",
				"Length deviation σ|毛長標準差|長さの標準偏差|길이 표준편차",
				"μm",
			],
		],
	],
	[
		"Orbit and aging|軌道與老化|軌道と経年変化|궤도 및 노화",
		[
			["orbit", "Altitude|軌道高度|軌道高度|고도", "km"],
			["sun", "Solar flux|太陽通量|太陽放射束密度|태양 복사속", "W/m²"],
			["sunAngle", "Sun incidence|日照入射角|入射角|입사각", "°"],
			["eclipse", "Eclipse duration|地影時間|食時間|식 시간", "s"],
			["albedo", "Planetary albedo|行星反照率|惑星アルベド|행성 반사율", "%"],
			[
				"infrared",
				"Planetary infrared|行星紅外線|惑星赤外線|행성 적외선",
				"W/m²",
			],
			[
				"planetView",
				"Planet view factor|行星視角因子|惑星形態係数|행성 형상계수",
				"%",
			],
			[
				"oxygen",
				"Atomic oxygen fluence|原子氧累積通量|原子状酸素フルエンス|원자 산소 플루언스",
				"atoms/cm²",
			],
			[
				"absorptance",
				"Solar absorptance|太陽吸收率|太陽吸収率|태양 흡수율",
				"%",
			],
			[
				"endEpsilon",
				"End-of-life emissivity|壽命末期放射率|寿命末期放射率|수명 말기 방사율",
				"%",
			],
		],
	],
	[
		"Loads and limits|載荷與限制|荷重と制約|하중 및 제한",
		[
			[
				"expansion",
				"Thermal expansion|熱膨脹係數|熱膨張率|열팽창계수",
				"ppm/K",
			],
			["cycles", "Thermal cycles|熱循環次數|熱サイクル数|열 사이클", "cycles"],
			["accel", "Launch acceleration|發射加速度|打上げ加速度|발사 가속도", "g"],
			[
				"frequency",
				"Minimum natural frequency|最低自然頻率|最低固有振動数|최저 고유진동수",
				"Hz",
			],
			[
				"maxTemp",
				"Service temperature limit|使用溫度上限|使用温度上限|한계 온도",
				"K",
			],
			["budget", "Mass budget|質量上限|質量上限|질량 한도", "kg"],
			["load", "Heat input history|熱負載時序|熱負荷履歴|열부하 이력", "text"],
			[
				"references",
				"Test conditions and sources|實驗條件與來源|試験条件と出典|시험 조건 및 출처",
				"text",
			],
		],
	],
] as const;
export type Reserved = Record<string, string>;
export function archive(values: Reserved) {
	return {
		includedInSolver: false,
		parameters: Object.fromEntries(
			fields.flatMap(([, rows]) =>
				rows.map(([key, , unit]) => [
					key,
					{
						unit,
						value: values[key]
							? unit === "text"
								? values[key]
								: Number(values[key])
							: null,
					},
				]),
			),
		),
	};
}
export function Future({
	lang,
	values,
	set,
}: {
	lang: number;
	values: Reserved;
	set: (s: Reserved) => void;
}) {
	const tr = (s: string) => s.split("|")[lang];
	return (
		<section className="results future">
			<h2>
				<ClipboardList />
				{tr(
					"Research inputs · inactive|待驗證參數・尚未計算|研究入力・未適用|연구 입력 · 미적용",
				)}
			</h2>
			<p>
				{tr(
					"Optional notes saved with JSON only. These do not change the model or benchmark.|選填資料只隨 JSON 匯出，不影響現有模型及基準測試。|任意項目はJSONのみに保存され、計算と比較には影響しません。|JSON에만 저장되며 계산과 비교에 반영되지 않습니다.",
				)}
			</p>
			{fields.map(([title, rows]) => (
				<details key={title}>
					<summary>{tr(title)}</summary>
					<div>
						{rows.map(([key, label, unit]) => (
							<label key={key}>
								{tr(label)} {unit === "text" ? "" : unit}
								<input
									id={key}
									type={unit === "text" ? "text" : "number"}
									step="any"
									min={key === "expansion" ? undefined : 0}
									max={unit === "%" ? 100 : unit === "°" ? 180 : undefined}
									value={values[key] ?? ""}
									onChange={(e) => set({ ...values, [key]: e.target.value })}
									onBlur={(e) => {
										if (!e.target.validity.valid) set({ ...values, [key]: "" });
									}}
								/>
							</label>
						))}
					</div>
				</details>
			))}
		</section>
	);
}
