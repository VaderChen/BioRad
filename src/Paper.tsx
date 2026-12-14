import { SpinePaper } from "./SpinePaper";
import { Furl } from "./Furl";
import { Artery } from "./Artery";
import { Selective } from "./Selective";
import { Colony } from "./Colony";
import { Frond } from "./Frond";
import { Bifacial } from "./Bifacial";
import { LoopStudy } from "./LoopStudy";
import trellis from "../research/trellis.json";
import zones from "../research/zones.json";
import leaf from "../research/leaf.json";
import { foilCases, schemes, titles } from "./Foil";
import arrays from "../research/array.json";
import { moduleAt } from "./returnPower";
import gpu from "../research/gpu.json";
import { rootLabel } from "./root";
import { spec, cases } from "./benchmark";
import { milestones } from "./milestones";
import { Printer } from "lucide-react";

export const paperLabel = ["Paper", "論述", "論文", "논문"];
const repo = "https://github.com/VaderChen/BioRad/blob/main/research/";
const refs = [
	[
		"S. Strauss et al. (2020). Phyllotaxis: is the golden angle optimal for light capture? New Phytologist, 225, 499–510.",
		"https://doi.org/10.1111/nph.16040",
	],
	[
		"NASA. Small Spacecraft Technology State of the Art, §7. Thermal Control.",
		"https://www.nasa.gov/smallsat-institute/sst-soa/thermal-control/",
	],
	[
		"ASM / MatWeb. Aluminum 6061-T6, 6061-T651. Material property data.",
		"https://asm.matweb.com/search/SpecificMaterial.asp?bassnum=MA6061T6",
	],
	[
		"NASA. Heat Pipes. Preferred Reliability Practices, PD-ED-1209.",
		"https://extapps.ksc.nasa.gov/Reliability/Documents/Preferred_Practices/1209.pdf",
	],
	[
		"NASA (2015). Loop Heat Pipes. Thermal and Fluids Analysis Workshop.",
		"https://tfaws.nasa.gov/wp-content/uploads/TFAWS2015-SC-Loop-Heat-Pipes.pdf",
	],
	[
		"E. W. Lemmon & R. Span (2006). Short Fundamental Equations of State for 20 Industrial Fluids. J. Chem. Eng. Data, 51, 785–850.",
		"https://doi.org/10.1021/je050186n",
	],
	[
		"CoolProp. Acetone. Equation of state and surface tension correlations.",
		"https://coolprop.org/fluid_properties/fluids/Acetone.html",
	],
	[
		"S. G. Sotiriadou et al. (2025). Reference Correlations of the Viscosity and Thermal Conductivity of Acetone from the Triple Point to High Temperatures and Pressures. Int. J. Thermophys., 46, 3.",
		"https://doi.org/10.1007/s10765-024-03465-6",
	],
	[
		"K. Sun et al. Metasurface optical solar reflectors using AZO transparent conducting oxides for radiative cooling of spacecraft. ACS Photonics (2018).",
		"https://eprints.soton.ac.uk/416749/1/SunACSPhotonics2017.pdf",
	],
	[
		"J. Ku (2016). Capillary Two-Phase Thermal Devices. NASA.",
		"https://ntrs.nasa.gov/citations/20160004212",
	],
	[
		"US Department of Energy. Thermodynamics, Heat Transfer, and Fluid Flow. DOE-HDBK-1012/1-92.",
		"https://www.energy.gov/sites/default/files/2026-04/DOE-HDBK-1012-92_VOL1.pdf",
	],
	[
		"I. Latif et al. (2025). Cooling Matters. Fig. 4. arXiv:2507.16781.",
		"https://arxiv.org/abs/2507.16781",
	],
	[
		"NASA. CAPL 3 flight experiment. Parallel condensers and a shared return manifold.",
		"https://ntrs.nasa.gov/citations/20030025293",
	],
	[
		"Matra Marconi Space. Deployable radiators for spacecraft. EP0822139A1 (1998), Figs. 2–3.",
		"https://patents.google.com/patent/EP0822139A1/en",
	],
	[
		"C. D. Murray (1926). The physiological principle of minimum work applied to the angle of branching of arteries.",
		"https://pdodds.w3.uvm.edu/files/papers/others/1926/murray1926b.pdf",
	],
	[
		"K. Mizuno et al. (2009). A black body absorber from vertically aligned single-walled carbon nanotubes. PNAS 106, 6044–6047.",
		"https://doi.org/10.1073/pnas.0900155106",
	],
];
function Eq({ n, children }: { n: number; children: string }) {
	return (
		<div className="equation">
			<span>{children}</span>
			<small>({n})</small>
		</div>
	);
}
export function Paper({ lang, source }: { source: number; lang: number }) {
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];

	const array = arrays.searches[2].lightest;
	const moduleData = moduleAt(source),
		base = moduleData.results,
		deep = base[0];
	const ceiling = 1.021 * spec.sigma * (source ** 4 - spec.space ** 4);
	const names = [
		l("Deep space", "深空", "深宇宙", "심우주"),
		l("Eclipse", "地影", "地球の影", "지구 그림자"),
		l("Sunlit", "日照", "日照", "일조"),
		l("Aged", "老化日照", "劣化時の日照", "열화 후 일조"),
	];
	const print = l("Print / PDF", "列印／PDF", "印刷／PDF", "인쇄 / PDF");
	return (
		<main className="paper">
			<article>
				<div className="imprint">
					<span>BIORAD　/　BR–05　·　2026-12-14</span>
					<button type="button" onClick={() => window.print()}>
						<Printer />
						{print}
					</button>
				</div>
				<h1>
					{l(
						"Heat transport in biomimetic space radiators at Tᵣ",
						"Tᵣ 仿生太空散熱器的熱傳輸機制",
						"Tᵣ における生物模倣型宇宙放熱器の熱輸送",
						"Tᵣ 생체모방 우주 방열기의 열수송",
					)}
					· {rootLabel(source)}
				</h1>
				<p className="credit">
					BioRad ·{" "}
					{l(
						"Computational research note · Unreviewed preprint",
						"數值研究報告 · 未經同儕審查的預印本",
						"数値研究報告 · 査読前原稿",
						"수치 연구 보고서 · 동료 심사 전 원고",
					)}
				</p>
				<section className="abstract">
					<h2>{l("Abstract", "摘要", "要旨", "초록")}</h2>
					<p>
						{l(
							"We compare aluminum fins with a 23.823 g parallel-vein module at a prescribed root temperature. Table 2 reports the GPU load that balances passive cooling.",
							"固定散熱器根部溫度，比較鋁鰭片與 23.823 g 平行葉脈模組。表二列出被動散熱達平衡時可承受的 GPU 熱負載。",
							"根元温度を指定してアルミフィンと 23.823 g の平行葉脈型を比較した。表2に受動放熱と釣り合う GPU 熱負荷を示す。",
							"기저부 온도를 지정해 알루미늄 핀과 23.823 g 평행 잎맥 모듈을 비교했다. 표 2에 수동 방열과 평형을 이루는 GPU 열부하를 제시한다.",
						)}
					</p>
					<p>
						{l(
							"At a fixed 70 °C root and 1.640601 kg mass cap, we evaluated 104 panels in 8,192 cases. Minimum net power ratios for C and D reach 10.267× and 10.246× against straight tubes with 100 μm foil, falling to 2.746× and 2.750× against 10 μm foil.",
							"另固定根溫 70 °C、質量上限 1.640601 kg，對 104 片陣列驗算 8,192 組工況。C、D 相對 100 μm 箔直管陣列的最低淨功率比分別為 10.267、10.246 倍。對照箔減至 10 μm 時降為 2.746、2.750 倍。",
							"根元70 °C、質量上限1.640601 kgで104枚の配列を8,192条件で評価した。C、Dの最小正味出力比は100 μm箔の直管型に対して10.267倍、10.246倍、10 μm箔に対して2.746倍、2.750倍となった。",
							"기저부 70 °C와 질량 상한 1.640601 kg에서 패널 104개를 8,192가지 조건으로 평가했다. C와 D의 최소 순출력비는 100 μm 포일 직관 대비 10.267배와 10.246배, 10 μm 대비 2.746배와 2.750배였다.",
						)}
					</p>
					<p>
						<span>{l("Keywords", "關鍵詞", "キーワード", "핵심어")}</span>　
						{l(
							"phyllotaxis · radiation · heat pipes · buckling",
							"葉序、熱輻射、熱管、挫屈",
							"葉序・熱放射・ヒートパイプ・座屈",
							"잎차례 · 열복사 · 히트파이프 · 좌굴",
						)}
					</p>
				</section>
				<h2>1　{l("Introduction", "緒論", "緒言", "서론")}</h2>
				<p>
					{l(
						"Leaf arrangements can reduce overlap under directional light [1]. A radiator emits into a hemisphere and can absorb sunlight [2]. We therefore test a second biological feature, parallel veins that shorten the path from a transport channel to the edge of a thin sheet.",
						"葉序可減少特定入射方向的遮蔽 [1]。散熱器則向半球放射，同時可能吸收日光 [2]。因此，本研究另取植物的平行葉脈為設計原型，檢驗縮短輸送通道至薄片邊緣的導熱距離能帶來多少效益。",
						"葉序は指向性のある光の遮蔽を軽減し得る [1]。放熱面は半球へ放射し、日射も吸収する [2]。そこで平行葉脈に着目し、輸送路から薄板の端までの伝熱距離を短縮する効果を調べた。",
						"잎차례는 특정 방향의 빛이 가려지는 면적을 줄일 수 있다 [1]. 방열면은 반구로 복사하고 햇빛도 흡수한다 [2]. 평행 잎맥을 모사해 수송관에서 박판 가장자리까지의 전도 거리를 줄이는 효과를 조사했다.",
					)}
				</p>
				<h2>
					2　
					{l(
						"Materials and methods",
						"材料與研究方法",
						"材料と方法",
						"재료 및 방법",
					)}
				</h2>
				<h3>
					2.1　{l("Comparison boundary", "比較邊界", "比較条件", "비교 경계")}
				</h3>
				<p>
					{l(
						"Both designs share a 1 × 0.5 × 0.007 m envelope and a prescribed root Tᵣ. The 1.668 kg reference uses two 1 mm fins extending 0.24 m from a 6 mm rail. Module mass includes saddles, tubes, foil, wick, charge and coating.",
						"兩案共用 1 × 0.5 × 0.007 m 包絡及根溫 Tᵣ。1.668 kg 基準由 6 mm 座向兩側各伸出 0.24 m 長、1 mm 厚的鰭片。模組計入管座、熱管、箔、毛細芯、工質與塗層。",
						"外形 1 × 0.5 × 0.007 m と根元温度 Tᵣ は共通。基準は 6 mm 台座と長さ 0.24 m、厚さ 1 mm のフィン2枚で 1.668 kg。管座、管、箔、芯、流体、塗膜を含めた。",
						"외형 1 × 0.5 × 0.007 m 및 기저 온도 Tᵣ는 같다. 기준은 6 mm 받침과 길이 0.24 m, 두께 1 mm 핀 두 개로 1.668 kg이다. 관 받침, 관, 박판, 심지, 유체, 코팅을 포함했다.",
					)}
				</p>
				<p>
					{l(
						"The 54–72 °C sweep borrows air-cooled H100 readings under load [12]. The nominal 70 °C root is assumed. A finite thermal path requires a hotter GPU.",
						"取氣冷 H100 負載實測範圍 54–72°C [12] 作掃描參考。70°C 為假設的額定根溫。傳熱路徑有熱阻時，供熱的 GPU 溫度須更高。",
						"空冷 H100 の負荷時測定値 54–72 °C [12] を参照し、根元は公称 70 °C と仮定した。熱抵抗があれば GPU はさらに高温となる。",
						"공랭 H100 부하 온도 54–72 °C [12]를 참고해 정격 기저부 온도를 70 °C로 가정했다. 열저항이 있으면 GPU 온도는 더 높다.",
					)}
				</p>
				<Eq n={1}>Pₘ = Qₙₑₜ / m　　G = Pₘ / Pₘ(ref)</Eq>
				<p>
					{l(
						"Net power Q in W divided by total mass m in kg gives specific power. G compares each case with its own reference environment. Only at equal mass does G equal the power ratio.",
						"淨功率 Q（W）除以總質量 m（kg）即為比散熱功率。G 以相同環境的基準正規化。只有等質量時，G 才等於總功率比。",
						"正味放熱量 Q（W）を総質量 m（kg）で割り、同じ環境の基準値で規格化する。G が放熱量比と一致するのは等質量時に限る。",
						"순방열량 Q(W)를 총질량 m(kg)으로 나눈 후 같은 환경의 기준값으로 정규화한다. 질량이 같을 때만 G와 총출력 비가 같다.",
					)}
				</p>
				<h3>
					2.2　
					{l(
						"Geometry and visibility",
						"幾何與深空可視率",
						"形状と可視率",
						"형상과 가시율",
					)}
				</h3>
				<Eq n={2}>θₙ = nπ(3 − √5)　　ℓⱼ = ℓ₀ λʲ　　F ≈ N(open) / N</Eq>
				<p>
					{l(
						"The interactive models use a golden angle of 137.508° or finite branching with length ratio λ. Cosine-weighted rays estimate the unobstructed fraction F. For the parallel array we instead integrate visibility between long tubes of radius R and pitch p at distance x from one axis. Adjacent tubes block grazing rays.",
						"演示模型採用 137.508° 黃金角葉序，或以長度比 λ 遞迴生成有限層分枝。餘弦加權射線中直接逃逸的比例估計可視率 F。平行葉脈另以半徑 R、軸距 p 的長管解析計算。距一管軸 x 處，兩側管壁會遮住掠射方向。",
						"デモは黄金角 137.508° または長さ比 λ の有限再帰分枝を使う。余弦重み付き光線の脱出率から F を推定する。平行葉脈では半径 R、間隔 p の長管を仮定し、管軸から距離 x で隣接管による遮蔽を積分する。",
						"시연에서는 황금각 137.508° 또는 길이비 λ로 유한 분기한다. 코사인 가중 광선의 탈출 비율로 F를 추정한다. 평행 잎맥에서는 반경 R, 간격 p인 긴 관을 가정하고 관축에서 거리 x인 지점의 양쪽 차폐를 적분한다.",
					)}
				</p>
				<Eq n={3}>2F(x) = √(1 − R²/x²) + √(1 − R²/(p − x)²)</Eq>
				<h3>
					2.3　
					{l(
						"Steady energy balance",
						"穩態能量守恆",
						"定常エネルギー収支",
						"정상 상태 에너지 수지",
					)}
				</h3>
				<Eq n={4}>q = −kA dT/dx　　dq/dx = −B f(T,x)</Eq>
				<Eq n={5}>f = 2εσF(T⁴ − T₀⁴) − α(S + Aᵣ) − εI</Eq>
				<p>
					{l(
						"Fourier conduction through section A supplies two radiating faces of width B. The Stefan–Boltzmann term uses absolute temperature, T₀ = 2.725 K and σ = 5.670374419 × 10⁻⁸ W m⁻² K⁻⁴. With zero tip flux, integrating net surface loss f yields source heat flow. No external convection is applied.",
						"依傅立葉定律，熱流 q 經截面 A 沿 x 方向傳導，供應寬 B 的雙面散熱片。史蒂芬–波茲曼定律採絕對溫標，T₀ = 2.725 K，σ = 5.670374419 × 10⁻⁸ W m⁻² K⁻⁴。末端熱流為零，因此積分淨面熱通量 f 即得根部供熱量。外部真空不計對流。",
						"フーリエ則で断面 A を流れる熱が幅 B の両面から放射される。ステファン・ボルツマン則では絶対温度、T₀ = 2.725 K、σ = 5.670374419 × 10⁻⁸ W m⁻² K⁻⁴ を用いる。先端断熱のため正味面熱流束 f の面積積分が入熱となる。外部対流は無視した。",
						"푸리에 법칙에 따라 단면 A로 전달된 열이 폭 B인 양면에서 방출된다. 스테판–볼츠만 법칙에 절대온도, T₀ = 2.725 K, σ = 5.670374419 × 10⁻⁸ W m⁻² K⁻⁴을 쓴다. 끝단이 단열이므로 순열유속 f의 면적 적분이 공급열이다. 외부 대류는 제외했다.",
					)}
				</p>
				<p>
					{l(
						"Table 2 fluxes in W/m². Fin / vein optics",
						"表二通量單位為 W/m²。鰭片／葉脈光學假設",
						"表2の流束は W/m²。フィン／葉脈の光学特性",
						"표 2 열유속 단위는 W/m². 핀 / 잎맥 광학 조건",
					)}{" "}
					(α, ε, g/m²) = (0.20, 0.90, 50) / (0.16, 0.793, 8) [9]. Δα = +0.15, Δε
					= −0.10.
				</p>{" "}
				<h3>
					2.4　
					{l(
						"Material and structural screening",
						"材料與結構篩選",
						"材料と構造評価",
						"재료와 구조 평가",
					)}
				</h3>
				<p>
					{l(
						"The sole structural metal is Al 6061-T6 [3]. Use room-temperature values for density, conductivity, elastic modulus and yield strength. A transverse 6 g load acts on a clamped beam. The bending moment M, section inertia J and outer distance c set the bending stress.",
						"結構金屬限用 6061-T6 鋁合金 [3]，密度、導熱係數、彈性模數與降伏強度沿用室溫值。懸臂梁承受 6 g 橫向準靜態載荷。彎矩 M、截面二次矩 J 與外緣距離 c 決定彎曲應力。",
						"構造材はアルミ合金 6061-T6 [3] に限定し、密度、熱伝導率、弾性率、降伏強さは室温値を用いた。横方向 6 g の片持ち梁で曲げモーメント M、断面二次モーメント J、外縁距離 c から応力を求めた。",
						"구조재는 6061-T6 알루미늄 [3]으로 제한하고 밀도, 열전도율, 탄성계수, 항복강도에 상온값을 썼다. 횡방향 6 g 하중에서 외팔보의 굽힘 모멘트 M, 단면 2차 모멘트 J, 외측 거리 c로 응력을 구했다.",
					)}
				</p>
				<Eq n={6}>
					ρ = 2700 kg/m³　 k = 167 W/(m·K)　 E = 68.9 GPa　 σᵧ = 276 MPa
				</Eq>
				<Eq n={7}>
					σᵦ = Mc/J　　EJ y″ = M　　σ(cr) = 0.2 Et / [R√(3(1 − ν²))]
				</Eq>
				<p>
					{l(
						"Limit total deflection to 12 mm. Double the sum of bending and hoop stresses before comparing with yield. Compare twice the bending stress with the reduced shell buckling stress for wall t and ν = 0.33. The 0.2 imperfection factor is assumed.",
						"總撓度上限為 12 mm。彎曲與環向應力之和乘以安全係數 2 後不得超過降伏強度。彎曲應力的兩倍另與圓殼挫屈應力比較。t 為管壁厚度，ν = 0.33，缺陷折減係數 0.2 為假設值。",
						"総たわみを 12 mm 以下に制限し、曲げ応力と周方向応力の和の2倍を降伏強さと比較した。曲げ応力の2倍は殻座屈応力以下とした。肉厚 t、ν = 0.33 とし、不整低減係数 0.2 は仮定値である。",
						"총 처짐은 12 mm 이하로 제한했다. 굽힘 및 원주 응력 합의 두 배를 항복강도와 비교하고 굽힘 응력의 두 배를 셸 좌굴 응력과 비교했다. 관벽 두께 t, ν = 0.33이며 결함 감소계수 0.2는 가정값이다.",
					)}
				</p>
				<h3>
					2.5　
					{l(
						"Two-phase transport",
						"兩相傳熱與回流",
						"二相熱輸送",
						"2상 열수송",
					)}
				</h3>
				<Eq n={8}>ṁ = Q / h(fg)　　Δpₘₐₓ = 2γ cos θ / rₚ</Eq>
				<Eq n={9}>Δp = (f(D) L/Dₕ + 2)ρv²/2　　Δpʷ = μℓv(D) / K</Eq>
				<Eq n={10}>Δpᵥ + Δpₗ + Δpʷ ≤ 0.78 Δpₘₐₓ</Eq>
				<p>
					{l(
						"Acetone transports heat through latent enthalpy h(fg) [4–8]. Young–Laplace pressure uses surface tension γ, cos θ = 0.85 and pore radius 5 μm. Darcy–Weisbach gives line losses from friction factor, length, hydraulic diameter and speed. Darcy flow through the wick uses viscosity μ, length ℓ, superficial speed and permeability K. Reserve 22% of capillary head in microgravity.",
						"丙酮藉相變潛熱 h(fg) 輸送熱量 [4–8]。楊–拉普拉斯方程取表面張力 γ、接觸角餘弦 0.85 與孔隙半徑 5 μm。達西–魏斯巴赫式以摩擦因子、管長、水力直徑及流速估計管路壓降。毛細芯依達西定律計入黏度 μ、路徑 ℓ、表觀流速與滲透率 K。微重力下保留 22% 毛細壓力餘裕。",
						"アセトンの潜熱 h(fg) を用いる [4–8]。ヤング・ラプラス式に表面張力 γ、cos θ = 0.85、細孔半径 5 μm を適用した。管路は摩擦係数、長さ、水力直径、流速からダルシー・ワイスバッハ式で計算し、芯は粘度 μ、距離 ℓ、見掛け流速、透過率 K からダルシー則で評価した。微小重力で毛細管圧の 22% を残す。",
						"아세톤의 잠열 h(fg)로 열을 운반한다 [4–8]. 영–라플라스 식에 표면장력 γ, cos θ = 0.85, 기공 반경 5 μm를 썼다. 관로 손실은 마찰계수, 길이, 수력 직경, 속도로 다르시–바이스바흐 식을 적용했다. 심지에는 점도 μ, 거리 ℓ, 겉보기 속도, 투과도 K를 쓰는 다르시 법칙을 적용했다. 미세중력에서 모세관압의 22%를 남겼다.",
					)}
				</p>
				<h3>
					2.6　{l("Numerical procedure", "數值方法", "数値計算法", "수치 해석")}
				</h3>
				<p>
					{l(
						"We recomputed 19 temperatures at 1 K spacing for each environment using 384 fin cells and 64 × 96 tube and foil cells. Power changed by less than 0.01% from 32 × 48.",
						"每個環境逐度計算 19 個溫點，基準採 384 格，管與箔採 64 × 96 格。與 32 × 48 格相比，功率差低於 0.01%。",
						"各環境で 1 K 刻みの19点を計算した。基準は384分割、管と箔は 64 × 96 分割で、32 × 48 との差は 0.01% 未満。",
						"환경마다 1 K 간격으로 19개 온도를 계산했다. 기준 384셀, 관과 박판 64 × 96셀에서 32 × 48셀 대비 출력 차이는 0.01% 미만이다.",
					)}
				</p>
				<p>
					<strong>
						{l(
							"Tables 1–6 retain the historical 1 mm control. For ultra-thin fins see Table 7.",
							"表一至六沿用歷史 1 mm 對照。超薄鰭片主要驗證請見表七。",
							"表1～6は従来の 1 mm 基準。極薄フィンの比較は表7を参照。",
							"표 1–6은 기존 1 mm 기준이다. 초박형 핀 비교는 표 7 참조.",
						)}
					</strong>
				</p>
				<h2>3　{l("Results", "結果", "結果", "결과")}</h2>
				<table>
					<caption>
						{l(
							"Table 1. Deep-space comparison",
							"表一　深空穩態比較",
							"表1　深宇宙での比較",
							"표 1　심우주 비교",
						)}
					</caption>
					<thead>
						<tr>
							<th>{l("Design", "設計", "設計", "설계")}</th>
							<th>g</th>
							<th>W</th>
							<th>W/kg</th>
							<th>G</th>
						</tr>
					</thead>
					<tbody>
						{[
							{ ...deep.baseline, mass: 1.668 },
							{
								mass: gpu.mass,
								watts: deep.watts,
								specific: deep.watts / gpu.mass,
							},
						].map((x, i) => (
							<tr key={x.mass}>
								<th>
									{
										[
											l("Fin", "鰭片", "フィン", "핀"),
											l("Veins", "葉脈", "葉脈", "잎맥"),
										][i]
									}
								</th>
								<td>{(x.mass * 1000).toFixed(2)}</td>
								<td>{x.watts.toFixed(2)}</td>
								<td>{x.specific.toFixed(2)}</td>
								<td>{(x.specific / base[0].baseline.specific).toFixed(3)}</td>
							</tr>
						))}
					</tbody>
				</table>
				<table>
					<caption>
						{l(
							"Table 2. Fixed geometry in four environments",
							"表二　相同幾何在四種環境下的表現",
							"表2　同一形状での環境比較",
							"표 2　동일 형상의 환경별 결과",
						)}
					</caption>
					<thead>
						<tr>
							<th>{l("Case", "環境", "環境", "환경")}</th>
							<th>S / Aᵣ / I</th>
							<th>{l("Fin", "鰭片", "フィン", "핀")} W</th>
							<th>{l("Veins", "葉脈", "葉脈", "잎맥")} W</th>
							<th>Q/Qref</th>
							<th>G</th>
						</tr>
					</thead>
					<tbody>
						{base.map((x, i) => {
							const env = cases[i],
								baseline = x.baseline;
							return (
								<tr key={x.id}>
									<th scope="row">{names[i]}</th>
									<td>{[env.solar, env.albedo, env.ir].join("/")}</td>
									<td>{baseline.watts.toFixed(2)}</td>
									<td>{x.watts.toFixed(2)}</td>
									<td>{(x.watts / baseline.watts).toFixed(3)}</td>
									<td>{x.gain.toFixed(2)}</td>
								</tr>
							);
						})}
					</tbody>
				</table>
				<table>
					<caption>
						{l(
							"Table 3. Passive equilibrium load",
							"表三　被動散熱平衡負載",
							"表3　受動放熱の平衡負荷",
							"표 3　수동 방열 평형 부하",
						)}{" "}
						(W)
					</caption>
					<thead>
						<tr>
							<th>Tᵣ °C</th>
							{names.map((x) => (
								<th key={x}>{x}</th>
							))}
						</tr>
					</thead>
					<tbody>
						{gpu.rows
							.filter((x) => [54, 60, 65, 70, 72, moduleData.c].includes(x.c))
							.map((row) => (
								<tr key={row.c}>
									<th>{row.c}</th>
									{row.results.map((x) => (
										<td key={x.id}>{x.watts.toFixed(2)}</td>
									))}
								</tr>
							))}
					</tbody>
				</table>
				<h2>
					4　
					{l(
						"Discussion and limitations",
						"討論與限制",
						"考察と限界",
						"고찰 및 한계",
					)}
				</h2>
				<Eq n={11}>
					Q ≤ σAₑₙᵥ(T⁴ − T₀⁴)　　mᵣ ≤ Q / (r Pₘ(ref))　　r = 10, 20, 50
				</Eq>
				<p>
					{l(
						"The 1.021 m² blackbody bound assumes no surface hotter than the root. Table 4 gives mass limits at that bound and at the computed output. Contact conductance, coating, charge distribution, shell strength and deployment need validation.",
						"黑體上限假設 1.021 m² 包絡表面均不超過根溫。表四分別列出此上限及模擬輸出下容許的質量。接觸熱導、塗層、充液分布、薄殼強度及展開仍待驗證。",
						"表4では 1.021 m² の黒体上限と計算出力での質量限界を示す。表面は根元以下と仮定した。接触熱伝達、塗膜、液分布、強度、展開は未検証。",
						"표 4는 표면이 기저부 이하일 때 1.021 m² 흑체 상한과 계산 출력의 질량 한계를 제시한다. 접촉 열전달, 코팅, 액체 분포, 강도, 전개는 검증이 필요하다.",
					)}
				</p>
				<h3>
					4.1　
					{l(
						"Mass limits by target",
						"各階段的質量限制",
						"段階別の質量制限",
						"단계별 질량 제한",
					)}
				</h3>
				<table>
					<caption>
						{l(
							"Table 4. Deep-space requirements at Tᵣ",
							"表四　Tᵣ 深空設計門檻",
							"表4　Tᵣ の深宇宙条件",
							"표 4　Tᵣ 심우주 조건",
						)}
					</caption>
					<thead>
						<tr>
							<th>G</th>
							<th>W/kg</th>
							<th>{ceiling.toFixed(2)} W</th>
							<th>{deep.watts.toFixed(2)} W</th>
						</tr>
					</thead>
					<tbody>
						{milestones(deep.baseline.specific, ceiling).map((row) => (
							<tr key={row.gain}>
								<th scope="row">{row.gain}×</th>
								<td>{row.target.toFixed(1)}</td>
								<td>{(1000 * row.maxMass).toFixed(2)} g</td>
								<td>{((1000 * deep.watts) / row.target).toFixed(2)} g</td>
							</tr>
						))}
					</tbody>
				</table>
				<h3>
					4.2　
					{l(
						"Tapered tubes and return-flow heating",
						"漸薄管與加壓回流發熱",
						"テーパー管と還流の発熱",
						"테이퍼 관과 가압 환류 발열",
					)}
				</h3>
				<p>104 × Ø 1.652 mm · t₀ → t₁ = 12.3 → 2.1 μm · h = 20 kW/(m²·K)</p>{" "}
				<Eq n={12}>t(x) = t₁ + (t₀ − t₁)(1 − x/L)ⁿ　　n = 1.75</Eq>
				<Eq n={13}>Jᵢ = εᵢσ(Tᵢ⁴ − T₀⁴) + (1 − εᵢ) Σⱼ Fᵢⱼ Jⱼ</Eq>
				<p>
					{l(
						"Here x runs from root to tip. J is thermal radiosity above background and F is a view factor. Sunlight and albedo use shortwave absorptance. For liquid and vapor, viscous power is the integral of local volume flow times irreversible pressure loss. In passive operation the heat source sustains circulation [10]. Dissipation is internal and must be counted only once.",
						"x 從管根量至末端。J 是扣除背景的輻射出射度，F 是視因子。日照與反照另用短波吸收率。液體與蒸氣沿途的黏滯耗散功率等於局部體積流率乘以不可逆壓降的積分。被動熱管由熱源維持循環 [10]，耗散屬於內部能量轉換，若再從淨功率扣除會重複計算。",
						"x は根元からの距離、J は背景を差し引いた放射発散度、F は形態係数である。日射と反射光には短波吸収率を使う。液体と蒸気の散逸は局所体積流量と不可逆圧力損失の積を積分する。受動循環は熱源で駆動され [10]、内部散逸は二重に差し引かない。",
						"x는 뿌리부터의 거리, J는 배경을 뺀 방사발산도, F는 형상계수이다. 일사와 반사광에는 단파 흡수율을 쓴다. 액체와 증기 소산은 국소 체적 유량과 비가역 압력 손실의 곱을 적분한다. 수동 순환은 열원이 구동하며 [10] 내부 소산을 중복 차감하지 않는다.",
					)}
				</p>
				<Eq n={14}>Pᵥᵢₛ = Σ ∫ V̇(x) d(Δpₗₒₛₛ)　　V̇ = ṁ / ρ</Eq>
				<Eq n={15}>Pₕ = Δpₚ V̇ₗ　　Pₑ = Pₕ / η + P₀　　Pₗₒₛₛ = Pₑ − Pₕ</Eq>
				<Eq n={16}>Qᵤ = Q(esc) − Qₐᵦₛ − Pₑ　　Pₘ = Qᵤ / (m + mₚ)</Eq>
				<p>
					{l(
						"At fixed flow, pump pressure rise Δpₚ gives hydraulic power Pₕ. Combined efficiency η excludes fixed load P₀ [11]. Assuming all input power ultimately heats the loop, subtract all electrical power Pₑ once from escaping heat less absorbed radiation. Include added mass mₚ. Excess pressure is throttled. The example does not predict a new flow rate or local hot spots.",
						"固定流量下，泵浦壓升 Δpₚ 產生液壓功率 Pₕ。綜合效率 η 不含固定耗電 P₀ [11]。假設驅動損失與液壓功最終都在迴路中轉成熱，逸向太空的熱量扣除吸收輻射後，再扣一次總電功率 Pₑ，即為可供設備使用的淨散熱功率 Qᵤ。總質量另計泵浦與配件 mₚ。多餘壓頭假設以節流消耗。這項試算未預測新流量或局部熱點。",
						"流量一定で昇圧 Δpₚ により水動力 Pₕ が生じる。総合効率 η は固定負荷 P₀ を含まない [11]。駆動損失と水動力が全て系内で熱になるとし、宇宙への放射から吸収と入力電力 Pₑ を一度ずつ引く。質量には追加機器 mₚ を含める。余剰圧力は絞りで消費し、流量変化や局所過熱は予測しない。",
						"유량이 일정할 때 압력 상승 Δpₚ로 수력 동력 Pₕ가 생긴다. 종합 효율 η에 고정 부하 P₀는 포함하지 않는다 [11]. 구동 손실과 수력 동력이 모두 열로 변한다고 보고 방출열에서 흡수열과 전기 입력 Pₑ를 각각 한 번 차감한다. 부가 질량 mₚ를 포함한다. 초과 압력은 스로틀에서 소모하며 유량 변화와 국부 과열은 예측하지 않는다.",
					)}
				</p>
				<table>
					<caption>
						{l(
							"Table 5. Passive tapered module, 23.823 g",
							"表五　被動漸薄管模組，23.823 g",
							"表5　受動テーパー管、23.823 g",
							"표 5　수동 테이퍼 관, 23.823 g",
						)}
					</caption>
					<thead>
						<tr>
							<th>{l("Case", "情境", "条件", "조건")}</th>
							<th>{l("Liquid", "液相", "液相", "액체")} mW</th>
							<th>{l("Vapor", "氣相", "気相", "증기")} mW</th>
							<th>Qᵤ W</th>
							<th>G</th>
						</tr>
					</thead>
					<tbody>
						{moduleData.results.map((z, i) => (
							<tr key={z.id}>
								<th scope="row">{names[i]}</th>
								<td>{(z.liquidW * 1000).toFixed(3)}</td>
								<td>{(z.vaporW * 1000).toFixed(3)}</td>
								<td>{z.watts.toFixed(2)}</td>
								<td>{z.gain.toFixed(2)}</td>
							</tr>
						))}
					</tbody>
				</table>
				<h3>
					4.3　
					{l(
						"Shared evaporator at 70 °C",
						"70°C 共用蒸發器",
						"70 °C の共通蒸発器",
						"70 °C 공용 증발기",
					)}
				</h3>
				<p>
					{l(
						"This separate study fixes the root at 70 °C and the mass budget at 1.668 kg. We screened 108,000 branching arrays inspired by parallel leaf veins and capillary loops [13]. The selected 48 panels occupy 24 m². Their shared source covers 0.16 m², eight times the fin contact area.",
						"本節獨立固定根溫 70°C，總質量預算 1.668 kg。參考平行葉脈及毛細迴路 [13]，篩選 108,000 組分枝陣列。表六候選有 48 片，合計 24 m²。共用熱源介面為 0.16 m²，是鰭片基準的八倍。",
						"本節では根元を 70 °C、質量上限を 1.668 kg に固定した。平行葉脈と毛細管ループ [13] に基づく 108,000 条件を探索した。表6の48枚は計 24 m² で、熱源面積 0.16 m² は基準の8倍である。",
						"이 절은 기저 온도 70 °C와 질량 한도 1.668 kg을 고정했다. 평행 잎맥과 모세관 루프 [13]에서 착안한 108,000개 조합을 탐색했다. 표 6의 패널 48개는 총 24 m²이고 열원 면적은 기준의 8배인 0.16 m²이다.",
					)}
				</p>
				<Eq n={17}>Tₑ = Tᵣ − Q(1/h + 1/h꜀ + t/k)/A　　Q = N ṁ (hᵥ − hₗ)</Eq>
				<p>
					{l(
						"Contact and evaporation resistances lower vapor temperature Tₑ. Each panel rejects the vapor-to-return enthalpy difference at flow ṁ. The two trunks feed 12 rows. The model reserves 8 K for subcooling and checks the longest path against 78% of the capillary limit.",
						"接觸與蒸發熱阻降低蒸氣溫度 Tₑ。兩條主幹供應 12 排，每片以流率 ṁ 乘汽液焓差求散熱量。模型預留 8 K 過冷度，最長路徑的壓降不得超過毛細上限的 78%。",
						"接触と蒸発の熱抵抗が蒸気温度 Tₑ を下げる。2本の幹から12列に分配し、各流量 ṁ と比エンタルピー差から放熱量を求めた。過冷却度は 8 K、最長経路の圧損は毛細管上限の 78% 以下とした。",
						"접촉 및 증발 열저항으로 증기 온도 Tₑ가 낮아진다. 두 주관에서 12열로 분배하며 유량 ṁ과 엔탈피 차로 패널 방열량을 계산했다. 과냉각은 8 K, 최장 경로 압력 손실은 모세관 한도의 78% 이하로 정했다.",
					)}
				</p>
				<table>
					<caption>
						{l(
							"Table 6. Array power at 70 °C",
							"表六　70°C 陣列總功率",
							"表6　70 °C の総放熱量",
							"표 6　70 °C 배열 총방열량",
						)}{" "}
						· {(array.total * 1000).toFixed(1)} g · ε = 0.76
					</caption>
					<thead>
						<tr>
							<th>{l("Case", "情境", "条件", "조건")}</th>
							<th>Tₑ °C</th>
							<th>Q kW</th>
							<th>Q/Qref</th>
						</tr>
					</thead>
					<tbody>
						{array.results.map((x, i) => (
							<tr key={x.id}>
								<th>{names[i]}</th>
								<td>{(x.tev - 273.15).toFixed(2)}</td>
								<td>{(x.watts / 1000).toFixed(3)}</td>
								<td>{x.ratio.toFixed(2)}×</td>
							</tr>
						))}
					</tbody>
				</table>
				<p>
					{l(
						"The minimum power ratio falls from 54.39× to 47.50× when blocked emission rises from 4% to 8%. With the original 0.02 m² contact and 4% blockage, even the isothermal deep-space bound is 49.23×. Hardware masses are allowances. Flow distribution, deployment and coating performance require validation.",
						"放射遮蔽由 4% 增至 8% 時，最低總功率比從 54.39 倍降至 47.50 倍。回到原本 0.02 m² 介面、遮蔽 4% 時，深空等溫上限僅 49.23 倍。部分硬體採質量預算，分流、展開與塗層仍待驗證。",
						"遮蔽が 4% から 8% になると最低倍率は 54.39 倍から 47.50 倍まで低下する。元の 0.02 m² と遮蔽 4% では深宇宙の等温上限も 49.23 倍である。機器質量は仮定値で、分流、展開、塗膜は要検証である。",
						"차폐율이 4%에서 8%로 오르면 최소 총출력비는 54.39배에서 47.50배로 낮아진다. 원래 접촉 면적 0.02 m²와 차폐율 4%에서 심우주 등온 상한은 49.23배다. 장비 질량은 가정값이며 분배, 전개 및 코팅 검증이 필요하다.",
					)}
				</p>
				<h3>
					4.4　
					{l(
						"Ultra-thin reference at 70 °C",
						"70°C 超薄鰭片基準",
						"70 °C の極薄フィン基準",
						"70 °C 초박형 핀 기준",
					)}
				</h3>
				<p>
					{l(
						"Table 6 uses the historical 1 mm fin. For the primary comparison we replace it with constant-wall parallel tubes and uniform aluminum foil. A spacecraft patent [14] motivates 100 μm per conductive layer. We model a single foil, with the same coating, 0.16 m² source and 1.668 kg budget as the tapered array. Other gauges are sensitivity cases.",
						"表六的分母沿用歷史 1 mm 鰭片。主要驗證改用等壁平行直管和等厚鋁箔。太空散熱器專利 [14] 每層導熱層厚 100 μm，本研究建模為單層箔，與漸薄陣列共用塗層、0.16 m² 介面及 1.668 kg 預算。其他厚度用於敏感度分析。",
						"表6は従来の 1 mm フィンを基準とした。主比較には等厚直管と均一厚のアルミ箔を用いた。宇宙用放熱器特許 [14] を参考に 100 μm の単層箔とし、塗膜、0.16 m² の熱源と 1.668 kg の質量上限を共通にした。他の厚さは感度解析である。",
						"표 6은 기존 1 mm 핀과 비교했다. 주 비교에는 균일 두께의 평행 직관과 알루미늄 포일을 썼다. 우주 방열기 특허 [14]를 참고해 100 μm 단일 포일로 모델링했다. 코팅, 0.16 m² 열원, 1.668 kg 한도는 같고 나머지 두께는 민감도 분석이다.",
					)}
				</p>
				<table>
					<caption>
						{l(
							"Table 7. Straight-tube controls and minimum power ratios",
							"表七　等壁直管組與四情境最低倍數",
							"表7　等厚直管と4条件の最小比",
							"표 7　균일 직관과 네 조건의 최소 배율",
						)}
					</caption>
					<thead>
						<tr>
							<th>μm</th>
							<th>kg</th>
							<th>m²</th>
							<th>Q/Q₀</th>
							<th>(W/kg) / (W/kg)₀</th>
						</tr>
					</thead>
					<tbody>
						{foilCases.map((x) => (
							<tr key={x.foil}>
								<th>{x.foil}</th>
								<td>{x.total.toFixed(4)}</td>
								<td>{x.n * 0.5}</td>
								<td>
									{Math.min(...x.results.map((y) => y.powerRatio)).toFixed(3)}×
								</td>
								<td>
									{Math.min(...x.results.map((y) => y.specificRatio)).toFixed(
										3,
									)}
									×
								</td>
							</tr>
						))}
					</tbody>
				</table>
				<p>
					{l(
						"Each gauge uses a single configuration selected for maximum worst-case watts. Deployed area varies. Table 7 compares complete modeled arrays, so it cannot isolate taper alone. No reference yields a 50× gain. The 2–5 μm cases require material and manufacturing validation.",
						"每個厚度選取四情境最低瓦數最高的固定配置。各案展開面積不同，表七反映整體模型差異，無法單獨歸因於漸薄形態。所有超薄對照都未達 50 倍。2–5 μm 尤須驗證材料與製程。",
						"各厚さで最小放熱量が最大の構成を選んだ。展開面積も異なり、テーパー単独の効果は分離できない。全比較で 50 倍に届かず、2–5 μm は材料と加工の検証が必要である。",
						"두께별로 최소 방열량이 최대인 설계를 택했다. 전개 면적이 달라 테이퍼만의 효과를 분리할 수 없다. 모든 비교에서 50배 미달이며 2–5 μm는 소재와 공정 검증이 필요하다.",
					)}
				</p>
				<p>
					{l(
						"Matching the 100 μm control at 4 m² reduces the tapered design to 0.524 kg. Its output is 82.9–83.9% of the control. The larger array benefits from extra deployed area.",
						"將兩案都限制在 100 μm 對照的 4 m² 時，漸薄設計重 0.524 kg，總功率為對照的 82.9–83.9%。擴大展開面積才帶來總功率優勢。",
						"100 μm 基準と同じ 4 m² では、テーパー型は 0.524 kg で、総出力は基準の 82.9–83.9% にとどまる。展開面積を増やすと総出力が上がる。",
						"100 μm 기준과 동일한 4 m²에서 테이퍼형은 0.524 kg이고 출력은 기준의 82.9–83.9%이다. 전개 면적을 늘려 총출력이 증가했다.",
					)}
				</p>
				<h3>
					4.5　
					{l(
						"Branching arrays at 70 °C",
						"70°C 分枝陣列",
						"70 °C の分岐配列",
						"70 °C 분기 배열",
					)}
				</h3>
				<p>
					{l(
						"We varied the number of panels per row and sized each supply and return segment for its downstream panel count n. The exponent p ranges from 2 for constant design speed to 3 for Murray-type scaling [15]. We tested 480,000 combinations and rescreened the headers of each straight-tube control.",
						"依各排片數及每段下游片數 n 決定供汽與回液管徑。指數 p 從等設計速度的 2 到 Murray 型的 3 [15]。本輪計算 480,000 組配置，也重新搜尋各等壁直管對照的集管排列。",
						"各列の枚数と下流枚数 n に応じて往復配管を決めた。指数 p は流速一定の 2 から Murray 型の 3 までとした [15]。480,000 条件を調べ、等厚管の各基準でも配管を再探索した。",
						"각 열의 패널 수와 하류 패널 수 n으로 공급 및 회수 배관을 정했다. 지수 p는 정속 설계의 2부터 Murray 형의 3까지 적용했다 [15]. 480,000개 조건을 계산하고 각 균일 직관 배관도 다시 탐색했다.",
					)}
				</p>
				<Eq n={18}>r(n) = r₁ n^(1/p)　　p = 2, 2.5, 3</Eq>
				<table>
					<caption>
						{l(
							"Table 8. Minimum total power ratios against uniform foils",
							"表八　對等厚鋁箔的最低總功率比",
							"表8　均一厚箔に対する総出力の最小比",
							"표 8　균일 포일 대비 최소 총출력비",
						)}
					</caption>
					<thead>
						<tr>
							<th>{l("Selection", "選擇條件", "条件", "조건")}</th>
							<th>kg</th>
							<th>m²</th>
							<th>100 μm</th>
							<th>2 μm</th>
						</tr>
					</thead>
					<tbody>
						{schemes.map((key, i) => {
							const x = leaf.designs[key];
							return (
								<tr key={key}>
									<th>{titles[lang][i]}</th>
									<td>{x.total.toFixed(4)}</td>
									<td>{x.n * 0.5}</td>
									{[100, 2].map((h) => (
										<td key={h}>
											{x.against.find((y) => y.foil === h)?.gain.toFixed(3)}×
										</td>
									))}
								</tr>
							);
						})}
					</tbody>
				</table>
				<p>
					{l(
						"The 52-panel peak-power candidate uses 77.92% of the available capillary head against a 78% cutoff. Only the margin candidate passes both 50 g extra hardware and doubled local loss coefficients together. At the same 4 m² as the 100 μm control, the peak candidate’s panel design yields a minimum ratio of 0.869. The assumed 0.85 μm wick pore radius requires testing.",
						"52 片最高功率候選用掉 77.92% 毛細壓頭，篩選上限為 78%。六案中僅裕量方案能同時承受額外 50 g 和兩倍局部損失係數。將最高功率案的葉片改接 100 μm 對照的 4 m² 配管，最低總功率比為 0.869。0.85 μm 芯孔半徑仍需實測。",
						"最高出力の52枚案は毛細管圧の 77.92% を使い、上限 78% に近い。50 g 追加と局部損失係数2倍を同時に満たすのは余裕を持たせた案のみ。100 μm 基準の 4 m² 配管で最高出力案のパネルを使うと最小比は 0.869。細孔半径 0.85 μm は要検証。",
						"최고 출력 52장 구성은 모세관압의 77.92%를 써서 상한 78%에 가깝다. 50 g 추가와 국부 손실 계수 2배를 동시에 통과한 것은 여유 설계뿐이다. 최고 출력 패널을 100 μm 기준의 4 m² 배관에 적용하면 최소 비율은 0.869이다. 기공 반경 0.85 μm는 검증이 필요하다.",
					)}
				</p>
				<h3>
					4.6　
					{l(
						"Zoned evaporators at the reference mass limit",
						"依對照實際質量限制分區蒸發器",
						"基準質量を上限とする分割蒸発器",
						"기준 질량을 상한으로 한 분할 증발기",
					)}
				</h3>
				<p>
					{l(
						"At a fixed 70 °C root, we screened 320,000 layouts at or below the 100 μm array’s mass of 1.6406 kg. Each zone adds two vapor and two liquid headers. Table 9 uses the lowest net power ratio across four environments. Panel area varies from 22 to 26 m² versus 4 m² for the reference.",
						"固定根溫 70°C，以 100 μm 陣列實際質量 1.6406 kg 為上限，搜尋 32 萬組配置。每區計入兩條供汽和兩條回液集管。表九取四環境中最低淨散熱功率比。展開面積為 22 至 26 m²，對照為 4 m²。",
						"根元を 70 °C に固定し、100 μm 基準の実質量 1.6406 kg を上限に32万条件を探索した。各区画に蒸気と液の集合管を各2本含む。表9は4環境の最小正味放熱比。展開面積は22〜26 m²、基準は4 m²。",
						"기저 온도 70 °C에서 100 μm 기준의 실제 질량 1.6406 kg을 상한으로 32만 조건을 조사했다. 구역마다 증기 및 액체 집합관을 각각 두 개 포함했다. 표 9는 네 환경 중 최저 순방열비다. 전개 면적은 22~26 m²이며 기준은 4 m²다.",
					)}
				</p>
				<table>
					<caption>
						{l(
							"Table 9. Separate optimizations by zone count",
							"表九　各分區數獨立最佳化結果",
							"表9　区画数別の最適化結果",
							"표 9　구역 수별 최적화 결과",
						)}
					</caption>
					<thead>
						<tr>
							<th>{l("Selection", "條件", "条件", "조건")}</th>
							<th>kg</th>
							<th>{l("Deep space", "深空", "深宇宙", "심우주")} (kW)</th>
							<th>100 μm</th>
							<th>2 μm</th>
						</tr>
					</thead>
					<tbody>
						{(
							["z1", "z2", "z3", "specific", "margin", "stressed"] as const
						).map((k, i) => {
							const x = zones.rows[k];
							return (
								<tr key={k}>
									<th>
										{i < 3
											? `${i + 1} ${l(i ? "zones" : "zone", "區", "区画", "구역")}`
											: [
													l("W/kg", "比功率", "比出力", "비출력"),
													l("Margin", "裕量案", "余裕案", "여유 설계"),
													l("Stress test", "聯合測試", "負荷試験", "부하 시험"),
												][i - 3]}
									</th>
									<td>{x.total.toFixed(4)}</td>
									<td>{(x.watts[0] / 1000).toFixed(3)}</td>
									<td>{x.gain.toFixed(3)}×</td>
									<td>
										{Math.min(
											...x.watts.map((w, j) => w / zones.rows.foil2.watts[j]),
										).toFixed(3)}
										×
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
				<p>
					{l(
						"The stress test adds 50 g and doubles local loss coefficients. The 2 μm column uses a separately optimized uniform tube array. Even with zero pressure loss, the two-zone root allows 32.46 kW within the return temperature range. The 10×, 20× and 50× deep-space targets require 43.47, 86.94 and 217.35 kW.",
						"裕量案另加 50 g 並加倍局部壓損係數。2 μm 欄使用另行搜尋的等壁直管陣列。即使忽略壓降，在回液溫度範圍內雙區根部最多允許 32.46 kW。深空 10、20、50 倍分別需要 43.47、86.94、217.35 kW。",
						"負荷試験は50 gを加え局所損失係数を倍増した。2 μm 列は別途探索した等厚管基準。圧損ゼロでも戻り温度範囲内の2区画の上限は32.46 kW。深宇宙で10、20、50倍には各43.47、86.94、217.35 kW が必要。",
						"부하 시험은 50 g을 추가하고 국부 손실 계수를 두 배로 했다. 2 μm 열은 별도로 탐색한 균일 직관 기준이다. 압력 손실이 없어도 회수 온도 범위에서 두 구역의 상한은 32.46 kW다. 심우주 10, 20, 50배에는 각각 43.47, 86.94, 217.35 kW가 필요하다.",
					)}{" "}
					<a href="https://github.com/VaderChen/BioRad/blob/main/research/ZONES.md">
						{l("Methods", "計算方法", "計算方法", "계산 방법")} ↗
					</a>
				</p>
				<h3>
					4.7　
					{l(
						"Launch supports and vein thickness",
						"收納支架與葉脈壁厚",
						"収納支持と葉脈の肉厚",
						"수납 지지대와 잎맥 두께",
					)}
				</h3>
				<p>
					{l(
						"At 70 °C, each layer rests on separate straps under a 6 g launch load. After deployment the veins support themselves at 0.001 g. Rack and strap mass is included. We screened 500,000 layouts per family. The ratios use the original 100 μm reference and the lowest net power ratio across four cases.",
						"根溫 70°C。收納時每層由托帶分擔 6 g 載荷，展開後葉脈在 0.001 g 下自承。支架與托帶均計重。漸薄與等壁兩組各搜尋 50 萬次，倍率為相對原 100 μm 對照的四環境最低淨功率比。",
						"根元は70 °C。収納時は各層の帯が6 gの荷重を受け、展開後は葉脈が0.001 gで自立する。支持枠と帯の質量を含む。各群50万条件を調べ、元の100 μm基準に対する4環境の最小正味出力比を示す。",
						"기저 온도는 70 °C다. 수납 시 각 층의 띠가 6 g 하중을 지지하며 전개 후 잎맥은 0.001 g에서 자립한다. 지지대와 띠 질량을 포함했다. 각 그룹에서 50만 조건을 탐색했다. 배율은 기존 100 μm 기준 대비 네 환경 중 최저 순출력비다.",
					)}
				</p>
				<table>
					<caption>
						{l(
							"Table 10. Supported arrays and controls",
							"表十　分層支承陣列與對照",
							"表10　支持付き配列と比較対象",
							"표 10　지지 배열과 대조군",
						)}
					</caption>
					<thead>
						<tr>
							<th>{l("Design", "設計", "設計", "설계")}</th>
							<th>kg</th>
							<th>m²</th>
							<th>{l("Deep space", "深空", "深宇宙", "심우주")} (kW)</th>
							<th>×</th>
						</tr>
					</thead>
					<tbody>
						{(
							[
								"peak",
								"matched",
								"uniform",
								"specific",
								"light",
								"original",
								"margin",
								"stressed",
								"shaded",
							] as const
						).map((key, i) => {
							const z = trellis.rows[key];
							return (
								<tr key={key}>
									<th>
										{
											[
												l("Peak power", "最高功率", "最大出力", "최대 출력"),
												l(
													"Same layout, uniform wall",
													"同配置等壁管",
													"同配置・等厚管",
													"동일 배치 균일관",
												),
												l(
													"Optimized uniform 2 μm foil",
													"另行最佳化的 2 μm 等壁案",
													"別途最適化した2 μm箔・等厚管",
													"별도 최적화한 2 μm 포일 균일관",
												),
												l("Specific power", "比功率", "比出力", "비출력"),
												l("Lightweight", "輕量案", "軽量案", "경량형"),
												l(
													"0.85 μm pore",
													"0.85 μm 芯孔",
													"細孔 0.85 μm",
													"0.85 μm 기공",
												),
												l("Margin", "裕量案", "余裕案", "여유 설계"),
												l(
													"Margin + 50 g, doubled local losses",
													"裕量案 + 50 g、兩倍局部損失",
													"余裕案 + 50 g・局所損失2倍",
													"여유 설계 + 50 g, 국부 손실 2배",
												),
												l(
													"Peak at 8% blockage",
													"最高功率案遮蔽 8%",
													"最大出力案・遮蔽8%",
													"최대 출력 설계 차폐 8%",
												),
											][i]
										}
									</th>
									<td>{z.total.toFixed(4)}</td>
									<td>{z.n / 2}</td>
									<td>{(z.watts[0] / 1000).toFixed(3)}</td>
									<td>{z.gain.toFixed(3)}×</td>
								</tr>
							);
						})}
					</tbody>
				</table>
				<p>
					{l(
						"Holding the layout fixed, tapering adds 3.32 g for about 0.04% more power. The peak design deploys 28 m² against 4 m² for the reference. Contact stresses, strap release, plumbing clearance and thermal cycling require validation.",
						"固定配置後，漸薄管增加 3.32 g，功率只提高約 0.04%。最高功率案展開 28 m²，原對照為 4 m²。局部接觸應力、托帶釋放、管路收納空間及熱循環仍須驗證。",
						"同配置でテーパー化すると3.32 g増え、出力増は約0.04%だった。最大出力案は28 m²、基準は4 m²。接触応力、帯の解放、配管収納、熱サイクルは要検証。",
						"동일 배치에서 테이퍼 적용 시 3.32 g이 늘고 출력은 약 0.04% 증가했다. 최대 출력 설계는 28 m², 기준은 4 m²다. 접촉 응력, 띠 해제, 배관 수납 및 열주기 검증이 필요하다.",
					)}{" "}
					<a href="https://github.com/VaderChen/BioRad/blob/main/research/TRELLIS.md">
						{l("Methods", "計算方法", "計算方法", "계산 방법")} ↗
					</a>
				</p>
				<LoopStudy lang={lang} />
				<Bifacial lang={lang} />
				<Frond lang={lang} />
				<Colony lang={lang} />
				<Selective lang={lang} />
				<Artery lang={lang} />
				<Furl lang={lang} />
				<SpinePaper lang={lang} />
				<h2>5　{l("Conclusion", "結論", "結論", "결론")}</h2>
				<p>
					{l(
						"Only the 100 μm comparison clears tenfold in all sampled cases. Panel count and deployment mass also affect the gain. The controls were not reoptimized for the new header. The assumed films, drive and seals require hardware tests.",
						"只有 100 μm 對照在全部取樣條件下達到十倍。片數與展開機構質量也影響增益，直管對照尚未依新集管重新最佳化。光學膜、驅動器及密封仍需實測。",
						"全試行で10倍に達したのは100 μmとの比較のみである。枚数と展開機構の質量も影響し、直管型は新しい集合管に合わせて再最適化していない。光学膜、駆動器、シールは実測が必要である。",
						"모든 표본에서 10배를 넘은 것은 100 μm 대조군뿐이다. 패널 수와 전개 질량도 영향을 미치며 직관형은 새 집합관에 맞춰 재최적화하지 않았다. 광학막과 구동기, 밀봉은 실험이 필요하다.",
					)}
				</p>
				<Eq n={22}>Q(GPU) + Pₑ + Qₐᵦₛ = Q(esc)　　T(GPU) = Tᵣ + Q(GPU) Rθ</Eq>
				<p>
					{l(
						"A warmer root increases modeled rejection across all four cases. Equilibrium requires matching the load in Eq. 22. Specific gain alone cannot establish equal-mass system performance.",
						"四種環境的模型均顯示提高根溫可增加散熱量。平衡仍須滿足式（22）的熱負載條件。比功率增益無法單獨證明等總質量系統的效能。",
						"全条件で根元温度とともに放熱量が増加した。平衡には式（22）が必要で、比出力だけでは同質量システムの性能は示せない。",
						"모든 조건에서 기저 온도가 높아지면 방열량이 증가했다. 평형은 식 (22)을 만족해야 하며 비출력만으로 동일 질량 시스템의 성능을 입증할 수 없다.",
					)}
				</p>
				<h2>
					{l(
						"Data and code",
						"資料與程式碼",
						"データとコード",
						"데이터 및 코드",
					)}
				</h2>
				<p>
					{l(
						"Tables 1, 2, 4 and 5 use the selected root temperature.",
						"表一、二、四、五與演示根溫連動。",
						"表1、2、4、5は根元温度と連動。",
						"표 1, 2, 4, 5는 기저 온도와 연동된다.",
					)}
				</p>
				<div className="sources">
					{[
						"SPINE.md",
						"spine/spine.csv",
						"spine/audit.cjs",
						"LEAF.md",
						"leaf.json",
						"leaf-array.cjs",
						"leaf-report.cjs",
						"FOIL.md",
						"matched.json",
						"foil.json",
						"foil.cjs",
						"ARRAY.md",
						"array.json",
						"array.cjs",
						"GPU.md",
						"gpu.json",
						"gpu.cjs",
						"ribs.cjs",
						"axial.cjs",
					].map((file) => (
						<a key={file} href={repo + file}>
							{file} ↗
						</a>
					))}
				</div>
				<h2>{l("References", "參考文獻", "参考文献", "참고문헌")}</h2>
				<ol>
					{refs.map(([title, url]) => (
						<li key={url}>
							<a href={url}>{title} ↗</a>
						</li>
					))}
				</ol>
			</article>
		</main>
	);
}
