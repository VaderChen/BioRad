export const metals = [
	{
		name: "Al 6061-T6",
		density: 2700,
		k: 167,
		cp: 896,
		E: 68.9e9,
		yieldStress: 276e6,
		url: "https://asm.matweb.com/search/SpecificMaterial.asp?bassnum=MA6061T6",
	},
	{
		name: "Cu C11000 H01",
		density: 8910,
		k: 391,
		cp: 385,
		E: 117e9,
		yieldStress: 207e6,
		url: "https://alloys.copper.org/alloy/C11000",
	},
	{
		name: "AISI 304",
		density: 8000,
		k: 16.2,
		cp: 500,
		E: 193e9,
		yieldStress: 205e6,
		url: "https://apm.matweb.com/search/datasheet.aspx?matguid=4b43bf1211e84673bae1b2b81c7a2c01&n=1",
	},
];
export const labels = [
	"Base material|Material properties|Conduction estimate|Assembly mass|Specific rejection|Heat capacity of metal|Room-temperature reference values held constant. Ideal contacts, direct escape only. The fin benchmark uses the selected metal with its own coating and environment.|Source|Minimum temperature|Density|Conductivity|Specific heat|Young’s modulus|Yield strength",
	"基材|材料參數|導熱耦合估計|組件質量|比散熱功率|金屬熱容量|室溫參考值視為常數。理想接合，僅計直接逃逸。鰭片基準沿用所選基材，塗層與環境單獨設定。|資料來源|最低溫度|密度|熱導率|比熱|楊氏模數|降伏強度",
	"基材|材料物性|熱伝導連成推定|総質量|比放熱量|金属の熱容量|室温の物性を一定と仮定。理想接合、直接放射のみ。フィン比較は同じ基材で、塗膜と環境は別設定です。|出典|最低温度|密度|熱伝導率|比熱|ヤング率|降伏強度",
	"기재|재료 물성|열전도 결합 추정|조립 질량|비방열량|금속 열용량|상온 물성 고정. 이상 접합과 직접 복사만 가정합니다. 핀 비교는 같은 기재와 별도의 코팅 및 환경을 사용합니다.|출처|최저 온도|밀도|열전도율|비열|영률|항복 강도",
].map((s) => s.split("|"));
