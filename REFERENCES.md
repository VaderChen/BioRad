# 研究依據與適用範圍

## 植物幾何

- [Prusinkiewicz 與 Lindenmayer，《The Algorithmic Beauty of Plants》](https://algorithmicbotany.org/papers/) 在第一章與第八章介紹遞迴植物生成與碎形。BioRad 採用有限層的二元分枝，以交替的分叉平面生成三維形狀。縮放比和葉片朝向是本專案的設計變數。
- [Phyllotaxis: is the golden angle optimal for light capture?](https://doi.org/10.1111/nph.16040) 比較不同葉序角、葉形及入射條件。多種角度可達到相近的光截取效率，因此我們把黃金角當作一個候選排列。
- [阿拉伯芥蓮座葉序的光截取研究](https://doi.org/10.1071/FP05091) 探討葉面積、植株形態與光截取的關係。蓮座模型以完整圓環配置，扇形模型則收斂到半圓，便於比較葉數及角域。兩者為工程簡化。
- [Are leaves optimally designed for self-support?](https://pubmed.ncbi.nlm.nih.gov/26920248/) 把葉片截光效益與機械支撐代價一起考慮。BioRad 同時記錄 W、kg 與 W/kg，並在獨立雙鰭片試算檢查彎曲。

## 太空熱控與模型限制

- [NASA 太空散熱器漸薄鰭片分析](https://ntrs.nasa.gov/citations/19640005933) 研究不同截面與單位重量散熱的關係。[NASA 碳碳複材熱管原型](https://ntrs.nasa.gov/citations/20020082957) 亦討論鰭片微分方程和數值解。研究使用的材料、管路與邊界不同，本專案計算的倍數不能視為文獻驗證值。
- [NASA 小型太空船熱控綜述](https://www.nasa.gov/smallsat-institute/sst-soa/thermal-control/) 區分太陽吸收率、紅外放射率、行星反射與熱輻射。方向性截光面積是光線從特定方向看見的葉片投影。太空放熱則需考慮半球方向分布、表面溫度、波段與環境。最大太陽光吸收可能增加散熱負荷。
- [NIST 等溫腔體有效放射率研究](https://www.nist.gov/publications/effective-emissivity-cylindrical-cavity-inclined-bottom-i-isothermal-cavity-0) 示範以光線追蹤處理多次反射。細絨毛尚未完成此項建模，故只報告新增質量與幾何面積。

[重現本機參數搜尋](research/README.md) · [數學與物理](https://vaderchen.github.io/BioRad/#math)

## 新增仿生形態

- [銀杏二歧葉脈的輸導路徑](https://pubmed.ncbi.nlm.nih.gov/42041876/) 支持研究分叉與路徑長度的關係。工程模型以傅立葉導熱定律求解，沒有直接套用植物流體阻力。
- [蝶翅的熱調節研究](https://www.nature.com/articles/s41467-020-14408-8) 觀察到鱗片和翅脈的區域性放射差異。此版只取其幾何，未移植光譜物性。
- [甲蟲鞘翅仿生夾層核心](https://www.sciencedirect.com/science/article/pii/S0263823124000168) 與 [表皮局部挫屈研究](https://research.manchester.ac.uk/files/195776704/1_s2.0_S0263823121003013_main.pdf) 是夾層啟發來源。BioRad 的等距直肋與厚度分布為獨立設計。
- [薄板穩定性參考](https://engineeringlibrary.org/reference/analysis-of-plates-special-topics-air-force-stress-manual) 與 [NASA 夾層失穩討論](https://ntrs.nasa.gov/citations/20205011530) 說明局部與整體失穩應分開檢查。此處只進行局部板與梁的初篩。
