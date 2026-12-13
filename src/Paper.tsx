import { moduleData } from "./returnPower";
import { milestones } from "./milestones";
import { Printer } from "lucide-react";
import veins from "../research/veins.json";
import reference from "../research/elytron.json";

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
];
function Eq({ n, children }: { n: number; children: string }) {
	return (
		<div className="equation">
			<span>{children}</span>
			<small>({n})</small>
		</div>
	);
}
export function Paper({ lang }: { lang: number }) {
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];
	const light = veins[1],
		trial = veins[0],
		deep = trial.results[0],
		base = reference.archive[0].comparison;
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
					<span>BIORAD　/　BR–01　·　2026-12-13</span>
					<button type="button" onClick={() => window.print()}>
						<Printer />
						{print}
					</button>
				</div>
				<h1>
					{l(
						"Heat transport in biomimetic space radiators at 350 K",
						"350 K 仿生太空散熱器的熱傳輸機制",
						"350 K における生物模倣型宇宙放熱器の熱輸送",
						"350 K 생체모방 우주 방열기의 열수송",
					)}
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
							"Can distributed heat transport improve net heat rejection per unit mass? We compare solid fins and parallel veins carrying two-phase acetone under the same source temperature and envelope. A steady deep-space calculation predicts 459.29 W at 81.51 g, versus 337.04 W at 1.668 kg. The predicted specific gain is 27.89×. A thin-film variant predicts 58.69× under assumed interface conditions.",
							"分布式供熱能否提高單位總質量的淨散熱功率？本研究固定熱源溫度及外包絡，比較實心鰭片與仿平行葉脈的丙酮兩相熱管。深空穩態模型預測，81.51 g 的葉脈方案可排出 459.29 W，1.668 kg 的基準則為 337.04 W。比散熱功率為基準的 27.89 倍，薄膜改型在假設的介面條件下則預測可達 58.69 倍。",
							"分散熱輸送が単位質量当たりの正味放熱量を高めるかを調べた。同じ熱源温度と外形で、中実フィンと平行葉脈を模したアセトン二相熱管を比較した。深宇宙の定常計算で葉脈型は 81.51 g で 459.29 W、基準は 1.668 kg で 337.04 W となった。比放熱量は 27.89 倍であり、薄膜型は仮定した界面条件で 58.69 倍となった。",
							"분산 열수송이 단위 총질량당 순방열량을 높이는지 조사했다. 열원 온도와 외형을 고정하고 중실 핀과 평행 잎맥을 모사한 아세톤 2상 히트파이프를 비교했다. 심우주 정상 상태에서 잎맥형은 81.51 g에 459.29 W, 기준은 1.668 kg에 337.04 W로 계산됐다. 질량당 방열량은 27.89배로 가정한 계면 조건에서 박막형은 58.69배였다.",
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
						"Both systems fit 1 × 0.5 × 0.007 m with an isothermal 1 × 0.02 m source at 350 K. Two 1 mm fins extend 0.24 m from a 6 mm solid rail. The alternative uses a 0.1 mm shoe and 100 parallel tubes. Count the interface, walls, caps, wick, fluid, foil and finish. Exclude the common spacecraft heat source.",
						"兩案外包絡均為 1 × 0.5 × 0.007 m，等溫熱源介面為 1 × 0.02 m、350 K。基準由 6 mm 厚實心座向兩側各伸出 0.24 m 長、1 mm 厚的鰭片。候選設計改用 0.1 mm 底片與 100 根平行管。總質量計入介面、管壁、端蓋、毛細芯、流體、箔片與塗層，排除共用的太空船熱源。",
						"外形は 1 × 0.5 × 0.007 m、等温熱源は 1 × 0.02 m、350 K。基準は厚さ 6 mm の台座と両側に長さ 0.24 m、厚さ 1 mm のフィンを持つ。候補は厚さ 0.1 mm の台板と平行管 100 本を用いる。接触部、管壁、端蓋、ウィック、流体、箔、塗膜を含み、共通の熱源は除く。",
						"외형은 1 × 0.5 × 0.007 m이며 등온 열원은 1 × 0.02 m, 350 K이다. 기준은 두께 6 mm 받침 양쪽에 길이 0.24 m, 두께 1 mm의 핀을 둔다. 후보는 0.1 mm 받침판과 평행관 100개를 쓴다. 접촉부, 관벽, 마개, 심지, 유체, 박판, 코팅을 포함하고 공통 열원은 제외한다.",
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
						"Solar, reflected solar and planetary infrared fluxes (S, Aᵣ, I) in W/m² follow Table 2. Absorptance α and emittance ε are 0.20 and 0.90, changing to 0.35 and 0.80 with aging. Each face carries 50 g/m² of finish.",
						"太陽直射、反照與行星紅外通量（S、Aᵣ、I）見表二，單位為 W/m²。太陽吸收率 α 與紅外放射率 ε 分別為 0.20、0.90，老化後改為 0.35、0.80。兩面各計 50 g/m² 塗層。",
						"日射、反射光、惑星赤外線（S, Aᵣ, I）は表2の通りで単位は W/m²。吸収率 α と放射率 ε は 0.20、0.90、劣化後は 0.35、0.80 とした。塗膜は各面 50 g/m²。",
						"직사광, 반사광, 행성 적외선(S, Aᵣ, I)은 표 2에 W/m²로 표시했다. 흡수율 α와 방사율 ε는 0.20, 0.90이며 열화 후 0.35, 0.80을 썼다. 각 면의 코팅은 50 g/m²이다.",
					)}
				</p>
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
				<Eq n={10}>Δpᵥ + Δpₗ + Δpʷ ≤ 0.8 Δpₘₐₓ</Eq>
				<p>
					{l(
						"Acetone transports heat through latent enthalpy h(fg) [4–8]. Young–Laplace pressure uses surface tension γ, cos θ = 0.85 and pore radius 5 μm. Darcy–Weisbach gives line losses from friction factor, length, hydraulic diameter and speed. Darcy flow through the wick uses viscosity μ, length ℓ, superficial speed and permeability K. Reserve 20% of capillary head in microgravity.",
						"丙酮藉相變潛熱 h(fg) 輸送熱量 [4–8]。楊–拉普拉斯方程取表面張力 γ、接觸角餘弦 0.85 與孔隙半徑 5 μm。達西–魏斯巴赫式以摩擦因子、管長、水力直徑及流速估計管路壓降。毛細芯依達西定律計入黏度 μ、路徑 ℓ、表觀流速與滲透率 K。微重力下保留 20% 毛細壓力餘裕。",
						"アセトンの潜熱 h(fg) を用いる [4–8]。ヤング・ラプラス式に表面張力 γ、cos θ = 0.85、細孔半径 5 μm を適用した。管路は摩擦係数、長さ、水力直径、流速からダルシー・ワイスバッハ式で計算し、芯は粘度 μ、距離 ℓ、見掛け流速、透過率 K からダルシー則で評価した。微小重力で毛細管圧の 20% を残す。",
						"아세톤의 잠열 h(fg)로 열을 운반한다 [4–8]. 영–라플라스 식에 표면장력 γ, cos θ = 0.85, 기공 반경 5 μm를 썼다. 관로 손실은 마찰계수, 길이, 수력 직경, 속도로 다르시–바이스바흐 식을 적용했다. 심지에는 점도 μ, 거리 ℓ, 겉보기 속도, 투과도 K를 쓰는 다르시 법칙을 적용했다. 미세중력에서 모세관압의 20%를 남겼다.",
					)}
				</p>
				<h3>
					2.6　{l("Numerical procedure", "數值方法", "数値計算法", "수치 해석")}
				</h3>
				<p>
					{l(
						"We screened 352,512 combinations of tube count, bore, wall, return count, return radius and foil thickness for the original finish. We integrated from the symmetry plane and bisected its temperature to close the 350 K source balance. We refined 30 leading designs from 8 to 256 and 512 cells. The reference uses 384 cells.",
						"原塗層以管數、內腔半徑、壁厚、回流管數、回流半徑及箔厚組成 352,512 組候選。由對稱面積分，以二分法調整該處溫度，使熱源端回到 350 K。初篩採 8 格，前 30 組再以 256、512 格複查，基準採 384 格。",
						"最初の塗膜では管数、内半径、肉厚、戻り管数、戻り半径、箔厚の 352,512 組を調べた。対称面から積分し、熱源が 350 K になるよう二分法で温度を求めた。8 分割の上位 30 件を 256、512 分割で再計算した。基準は 384 分割とした。",
						"기본 코팅에서 관 수, 내반경, 관벽 두께, 회수관 수와 반경, 박판 두께의 352,512개 조합을 평가했다. 대칭면에서 적분해 열원이 350 K가 되도록 이분법으로 온도를 구했다. 8셀 상위 30개를 256셀과 512셀로 재계산했고 기준에는 384셀을 썼다.",
					)}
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
							base[0].baseline,
							base[0].result,
							reference.archive[1].comparison[0].result,
							{ ...deep, mass: trial.d.mass },
						].map((x, i) => (
							<tr key={x.watts}>
								<th scope="row">
									{
										[
											l("Solid fin", "等厚鰭片", "等厚フィン", "등두께 핀"),
											l("Light shell", "輕量鞘翅", "軽量外殻", "경량 셸"),
											l(
												"Equal-mass shell",
												"等質量鞘翅",
												"等質量外殻",
												"동일 질량 셸",
											),
											l("Veins", "平行葉脈", "平行葉脈", "평행 잎맥"),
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
				<p>
					{l(
						"The selected tube has a 1 mm vapor radius, 15 μm wall, two 120 μm return radii and 5 μm foil. Capillary utilization is 73.4%. The edge and midpoint reach 344.0 and 332.5 K. Refining the grid changes power by less than 0.001%.",
						"入選管的蒸氣腔半徑為 1 mm，管壁厚 15 μm，兩條回流管各有 120 μm 內半徑，箔厚 5 μm。毛細壓力使用率為 73.4%。管旁及跨中分別為 344.0、332.5 K。網格加密後功率變化小於 0.001%。",
						"選定案の蒸気半径は 1 mm、肉厚は 15 μm、戻り管2本の各内半径は 120 μm、箔厚は 5 μm である。毛細管圧の使用率は 73.4%。管側は 344.0 K、中央は 332.5 K となった。格子細分化による出力変化は 0.001% 未満だった。",
						"선정안의 증기 반경은 1 mm, 벽 두께는 15 μm, 두 회수관의 내반경은 각각 120 μm, 박판 두께는 5 μm이다. 모세관압 사용률은 73.4%이다. 관 옆은 344.0 K, 중앙은 332.5 K이며 격자 세분화 후 출력 변화는 0.001% 미만이다.",
					)}
				</p>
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
							<th>G</th>
						</tr>
					</thead>
					<tbody>
						{trial.results.map((x, i) => {
							const { env, baseline } = base[i];
							return (
								<tr key={x.id}>
									<th scope="row">{names[i]}</th>
									<td>{[env.solar, env.albedo, env.ir].join("/")}</td>
									<td>{baseline.watts.toFixed(2)}</td>
									<td>{x.watts.toFixed(2)}</td>
									<td>{x.gain.toFixed(2)}</td>
								</tr>
							);
						})}
					</tbody>
				</table>
				<h3>3.1　{l("Thin-film variant", "薄膜改型", "薄膜型", "박막형")}</h3>
				<p>
					{l(
						"For a second search we adopted the optical values α = 0.16 and ε = 0.793 reported for an AZO metasurface with a UV reflector [9]. We assume 8 g/m² per face and the same aging increments as before (+0.15, −0.10). These properties have yet to be measured together on this foil.",
						"第二輪採用含紫外反射層的摻鋁氧化鋅（AZO）超表面量測值 α = 0.16、ε = 0.793 [9]。假設每面 8 g/m²，老化時沿用相同變化量（+0.15、−0.10）。這些參數尚未在本設計的同一箔材上共同量測。",
						"紫外反射層付き AZO メタ表面の実測値 α = 0.16、ε = 0.793 を用いた [9]。各面 8 g/m²、劣化量は同じ（+0.15、−0.10）と仮定した。本設計の箔でこれらを同時には測定していない。",
						"자외선 반사층이 있는 AZO 메타표면의 측정값 α = 0.16, ε = 0.793을 사용했다 [9]. 각 면은 8 g/m², 열화 변화량은 +0.15, −0.10으로 가정했다. 이 박판에서 함께 측정된 값은 아니다.",
					)}
				</p>
				<p>
					{l(
						"Among 137,592 variants we ranked the lowest gain across all four cases. The selected 33.14 g module has 68 tubes of vapor radius 0.90 mm, 13 μm walls, two 130 μm return radii, 4.5 μm foil and a 25 μm shoe with curved saddles. A separate 8,192-cell finite-volume solution agrees within 0.001%.",
						"細搜 137,592 組，以四種情境中的最低 G 排序。入選模組重 33.14 g，含 68 根蒸氣腔半徑 0.90 mm 的管件，壁厚 13 μm，雙回流管內半徑各 130 μm，箔厚 4.5 μm，底片厚 25 μm 並附弧形管座。另以 8,192 格有限體積法複算，功率差低於 0.001%。",
						"137,592 組を4条件での最小 G で評価した。33.14 g の候補は蒸気半径 0.90 mm の管 68 本、肉厚 13 μm、戻り管2本の各内半径 130 μm、箔厚 4.5 μm、曲面受け付き台板 25 μm を用いる。8,192 セルの有限体積法との差は 0.001% 未満だった。",
						"137,592개 조합을 네 조건의 최소 G로 평가했다. 33.14 g 모듈은 증기 반경 0.90 mm인 관 68개, 관벽 13 μm, 회수관 2개의 각 내반경 130 μm, 박판 4.5 μm, 곡면 받침이 있는 기판 25 μm를 쓴다. 8,192셀 유한체적법과의 차이는 0.001% 미만이다.",
					)}
				</p>
				<table>
					<caption>
						{l(
							"Table 3. Thin film and ideal scaling",
							"表三　薄膜模組與理想擴展",
							"表3　薄膜型と理想的な拡張",
							"표 3　박막형과 이상적 확장",
						)}
					</caption>
					<thead>
						<tr>
							<th>{l("Case", "情境", "条件", "조건")}</th>
							<th>W</th>
							<th>W/kg</th>
							<th>G</th>
							<th>50 Q / Q(ref)</th>
						</tr>
					</thead>
					<tbody>
						{light.results.map((x, i) => (
							<tr key={x.id}>
								<th scope="row">{names[i]}</th>
								<td>{x.watts.toFixed(2)}</td>
								<td>{x.specific.toFixed(1)}</td>
								<td>{x.gain.toFixed(2)}</td>
								<td>{(50 * x.powerFraction).toFixed(2)}</td>
							</tr>
						))}
					</tbody>
				</table>
				<p>
					{l(
						"A single module rejects 16.6% more deep-space heat. The last column assumes 50 independent modules totaling 1.657 kg within the 1.668 kg allowance. Footprint grows from 0.5 to 25 m² and requires 50 source contacts at 350 K. Just 10.86 g remains for integration. Shared heat distribution, deployment and mutual shading have not been solved.",
						"單模組在深空的總功率增加 16.6%。末欄假定 50 個獨立模組共重 1.657 kg，落在 1.668 kg 預算內。展開面積由 0.5 增至 25 m²，需 50 個 350 K 供熱介面。整合僅餘 10.86 g，共用熱分配、展開機構與相互遮蔽尚未解決。",
						"単体の深宇宙放熱量は 16.6% 増えた。最終列は独立した 50 台で計 1.657 kg を仮定する。面積は 0.5 から 25 m² に増え、350 K の熱源接点が 50 個必要となる。1.668 kg のうち統合に残るのは 10.86 g であり、共通の熱分配、展開機構、相互遮蔽は未解決である。",
						"단일 모듈의 심우주 총방열량은 16.6% 증가했다. 마지막 열은 독립 모듈 50개가 총 1.657 kg인 경우이다. 면적은 0.5에서 25 m²로 늘고 350 K 열원 접점 50개가 필요하다. 1.668 kg 중 통합에 남는 질량은 10.86 g이다. 공통 열분배, 전개 장치와 상호 차폐는 미해결이다.",
					)}
				</p>
				<h2>
					4　
					{l(
						"Discussion and limitations",
						"討論與限制",
						"考察と限界",
						"고찰 및 한계",
					)}
				</h2>
				<Eq n={11}>Q ≤ σAₑₙᵥ(T⁴ − T₀⁴)　　m₅₀ ≤ Q / (50 Pₘ(ref))</Eq>
				<p>
					{l(
						"The outer blackbody area of 1.021 m² bounds passive far-field emission at 868.78 W. A 50× gain would require at most 85.99 g. The selected finish alone weighs 37.80 g. The predicted 27.89× gain includes a lighter interface and phase change. Total power rises by 36.3%.",
						"外包絡面積為 1.021 m²。以全黑體估算，被動遠場放射上限為 868.78 W。若要達到 50 倍，總質量最多為 85.99 g，其中原葉脈案的塗層重 37.80 g。27.89 倍的比功率增益包含底座減重與相變傳熱的影響，總功率增加 36.3%。",
						"外包面積 1.021 m² の黒体を仮定すると受動遠方放射は最大 868.78 W である。50 倍には総質量 85.99 g 以下が必要だが、塗膜のみで 37.80 g ある。27.89 倍には台座の軽量化と相変化が寄与し、総放熱量の増加は 36.3% である。",
						"외피 면적 1.021 m²를 흑체로 보면 수동 원거리 복사의 상한은 868.78 W이다. 50배에는 총질량 85.99 g 이하가 필요하지만 코팅만 37.80 g이다. 27.89배에는 받침 경량화와 상변화 효과가 포함된다. 총방열량은 36.3% 증가했다.",
					)}
				</p>
				<p>
					{l(
						"The effective interface coefficient of 20 kW/(m²·K) is assumed. At 10 the edge falls below the 340 K property range. A periodic array omits end effects, multiple reflections and tube emission. Joint strength, wick dryout, foil properties, thermal cycling, punctures and orbital transients require validation.",
						"等效介面熱傳係數假設為 20 kW/(m²·K)，降至 10 時管旁溫度已低於物性取樣下限 340 K。週期陣列忽略邊界效應、多重反射與管壁放射。接頭強度、毛細芯乾涸、薄箔物性、熱循環、穿孔及軌道暫態仍待驗證。",
						"界面熱伝達率は 20 kW/(m²·K) と仮定した。10 では管側温度が物性範囲の下限 340 K を下回る。周期配列は端部、多重反射、管の放射を無視した。接合強度、ドライアウト、箔の物性、熱サイクル、穿孔、軌道上の過渡応答は未検証である。",
						"계면 열전달계수는 20 kW/(m²·K)로 가정했다. 10에서는 관 옆 온도가 물성 범위 하한 340 K 아래로 내려간다. 주기 배열에서 끝단 효과, 다중 반사와 관 복사를 제외했다. 접합 강도, 심지 건조, 박판 물성, 열주기, 천공, 궤도 과도응답은 검증이 필요하다.",
					)}
				</p>
				<p>
					{l(
						"Lowering initial thin-film emittance by 0.05 reduces aged sunlit G to 48.96. At 10 g/m² per face, calculated deflection exceeds 12 mm. The 50× result depends on both the optical and structural assumptions.",
						"若薄膜初始放射率低 0.05，老化日照下的 G 降至 48.96。若每面增重至 10 g/m²，計算撓度超過 12 mm。因此能否維持 50 倍，同時取決於光學與結構假設。",
						"薄膜の初期放射率を 0.05 下げると劣化日照時の G は 48.96 となる。各面 10 g/m² ではたわみが 12 mm を超える。50 倍の予測は光学と構造の仮定に依存する。",
						"박막 초기 방사율이 0.05 낮아지면 열화 후 일조 조건의 G는 48.96으로 떨어진다. 각 면이 10 g/m²이면 처짐은 12 mm를 넘는다. 50배 예측은 광학 및 구조 가정에 의존한다.",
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
							"Table 4. Deep-space requirements at 350 K",
							"表四　350 K 深空設計門檻",
							"表4　350 K の深宇宙条件",
							"표 4　350 K 심우주 조건",
						)}
					</caption>
					<thead>
						<tr>
							<th>G</th>
							<th>W/kg</th>
							<th>868.78 W</th>
							<th>393.05 W</th>
						</tr>
					</thead>
					<tbody>
						{milestones(
							base[0].baseline.specific,
							2 *
								(0.5 + 0.007 * 1.5) *
								reference.spec.sigma *
								reference.spec.source ** 4,
						).map((row) => (
							<tr key={row.gain}>
								<th scope="row">{row.gain}×</th>
								<td>{row.target.toFixed(1)}</td>
								<td>{(1000 * row.maxMass).toFixed(2)} g</td>
								<td>
									{((1000 * light.results[0].watts) / row.target).toFixed(2)} g
								</td>
							</tr>
						))}
					</tbody>
				</table>
				<p>
					{l(
						"The last two columns give maximum module mass at the blackbody ceiling and at the current predicted power. The Table 3 design passes only the first stage under nominal assumptions. At 200× the current output allows less mass than the tube walls and foil combined.",
						"末兩欄分別為黑體上限與目前預測功率下容許的最大模組質量。表三的設計在名義條件下僅通過第一階段。若功率不變，200 倍的質量預算已低於管壁與箔片的合計重量。",
						"右2列は黒体上限と現状の出力で許される最大質量を示す。表3の公称条件で通過するのは第1段階のみである。現状の出力では 200 倍の質量上限は管壁と箔の合計より小さい。",
						"마지막 두 열은 흑체 상한과 현재 예측 출력에서 허용되는 최대 질량이다. 표 3의 명목 조건에서 첫 단계만 통과한다. 현재 출력에서 200배의 허용 질량은 관벽과 박판의 합보다 작다.",
					)}
				</p>
				<h3>
					4.2　
					{l(
						"Tapered tubes and return-flow heating",
						"漸薄管與加壓回流發熱",
						"テーパー管と還流の発熱",
						"테이퍼 관과 가압 환류 발열",
					)}
				</h3>
				<p>
					{l(
						"An extension replaces the continuous shoe with separate saddles. Wall thickness decreases from 12.3 to 2.1 μm along 104 tubes. The wick is 30 μm at the evaporator and 10.5 μm at the condenser. Unlike Tables 1–3, Table 5 includes tube emission and diffuse reflections between foil and tube. The coating and contact properties are assumed.",
						"延伸試算改用獨立弧形管座，104 根熱管的壁厚由 12.3 漸減至 2.1 μm。蒸發段與冷凝段的毛細芯分別厚 30、10.5 μm。表五在表一至三的方法上加入管壁放射，以及箔片與管壁間的漫反射。塗層及接觸物性仍為假設。",
						"延長解析では独立した管受けを用い、104 本の肉厚を 12.3 から 2.1 μm に減らした。芯は蒸発部 30 μm、凝縮部 10.5 μm。表5では表1〜3の方法に管放射と箔・管間の拡散反射を加えた。塗膜および接触特性は仮定値である。",
						"확장 해석은 독립 받침과 관 104개를 쓰며 벽 두께는 12.3에서 2.1 μm로 줄어든다. 증발부와 응축부 심지는 각각 30, 10.5 μm이다. 표 5에는 표 1~3의 방법에 관 복사와 박판과 관 사이의 난반사를 추가했다. 코팅과 접촉 특성은 가정값이다.",
					)}
				</p>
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
				<p>
					{l(
						"At 2 kPa, 30% efficiency, 0.5 W fixed load and 5 g added mass, the deep-space example draws 0.510 W. Specific gain drops to 87.10×. Even without a pump, a 0.05 reduction in emittance lowers the worst gain to 91.68×. The nominal 100× result is conditional. One module rejects 1.51× the reference watts in deep space. A full array is unverified.",
						"以壓升 2 kPa、效率 30%、固定耗電 0.5 W、附加質量 5 g 為例，深空泵浦輸入為 0.510 W，比功率增益降至 87.10 倍。即使無泵，放射率降低 0.05 也會使最差情境降至 91.68 倍。100 倍是附條件的名義比功率結果。單模組深空總功率為基準的 1.51 倍，完整陣列尚未驗證。",
						"昇圧 2 kPa、効率 30%、固定負荷 0.5 W、追加質量 5 g の例では深宇宙での入力は 0.510 W、比放熱量は 87.10 倍に下がる。受動時も放射率が 0.05 低下すると最低 91.68 倍となる。100 倍は条件付きの比放熱量である。単体の深宇宙放熱量は 1.51 倍で、全体構成は未検証である。",
						"압력 상승 2 kPa, 효율 30%, 고정 부하 0.5 W, 추가 질량 5 g이면 심우주에서 입력은 0.510 W이고 질량당 배율은 87.10으로 낮아진다. 수동 상태도 방사율이 0.05 낮으면 최저 91.68배이다. 100배는 조건부 질량당 수치다. 단일 모듈 심우주 총방열량은 1.51배이고 전체 배열은 미검증이다.",
					)}
				</p>
				<h2>5　{l("Conclusion", "結論", "結論", "결론")}</h2>
				<p>
					{l(
						"The simulation favors short conduction paths with distributed phase change. Measuring the combined mass, emittance and contact conductance of a coated foil coupon is the next test. These estimates provide no flight qualification.",
						"在上述假設下，縮短箔片導熱距離並以兩相流分布供熱可提高比散熱功率。下一步應在同一塗層箔片試件量測面密度、放射率及接觸熱導。模擬結果尚不足以證明飛行適用性。",
						"本条件では短い伝導経路と分散相変化が比放熱量を高めた。次に同じ塗装箔で面密度、放射率、接触熱コンダクタンスを測定する必要がある。飛行適合性は未確認である。",
						"가정한 조건에서는 짧은 전도 거리와 분산 상변화가 질량당 방열량을 높였다. 동일한 코팅 박판 시편에서 면밀도, 방사율과 접촉 열전도도를 측정해야 한다. 비행 적합성은 확인되지 않았다.",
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
						"Fixed study data, independent of demo controls.",
						"本頁採用固定研究資料，不隨演示參數變動。",
						"デモの設定とは独立した固定データを用いた。",
						"시연 설정과 독립적인 고정 연구 자료를 사용했다.",
					)}
				</p>
				<div className="sources">
					{[
						"RIBS.md",
						"ribs.json",
						"axial.cjs",
						"VEINS.md",
						"veins.cjs",
						"veins.json",
						"ELYTRON.md",
						"elytron.json",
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
