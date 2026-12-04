> **11/15最新：補足1ZIPを承認どおり隔離配置し、追加一回を実行。最初のLEAFで時間切れ、本文未受領。** 元98fileは無変更・再送0。1POST／0受領、210.305秒timeout、処理211.297秒・前後health200。同時刻の提供ログは生成位置3200後にcomplete_length。意味品質・統合・保存再読は未達。引用候補の短文追加と期限層／段階数に応じた有限総期限を候補bdf39198359f7e205b263657442f80215f6b0725へ修正し、非生成検証308 PASS（新13件・11file、FAIL／SKIP0。71＋140＋97、既存warning1の再表示）。新候補はPod未送付・通常未配置、稼働API／worker24bc228d、追加生成／学習／提供再起動0。この一回分の許可は消費済み。本単位／補助全体未完、build／TestFlight／本人実機保留。[実装・検証・具体的再開§9.73](../Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#analysis-semantic-history-candidate-20261115)。

> **11/14現在：IF／Savedは通常DB／APIへ実装・配置済み。本人提示の実1／2／3候補各1setと明示Saved計3件の隔離保存再読を確認。** 標準RN自動3案・条件表示・一般品質・配布／本人利用は未確認。最新は[補助設計§9.64](../Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#if-person-three-fixed-slots-normal-rollout-20261114)。日付付き過去結果は当時の状態。

> **2026-11-12・設計合意の履歴（11/14の実装・通常反映は補助設計§9.62）：根拠と対象範囲の分かる仮説を保持し、わたしマップの項目・関係線への本人訂正入口を追加する方針。対象と「何がどう違うか」の本人説明を必須とし、不足をAIで補わない。現機能・未決事項は[同日節](#analysis-interpretation-correction-20261112)へ。**

> **11/7・分析の最新（第9回§243）：原入力の唯一memoにある単一の過去拒否を既存行動／非行動へ接続。断った／断らなかった、明記対象のは／を、主体UNSPECIFIED・過去・元カテゴリを保持し、対象名詞の日付を拒否日へ変換しない。保存済み19応答のJupyter同raw旧新比較で1件だけ未対応→1nodeへ回復、他18のgraph・件数・文章図と全19の入力／raw／候補保存内容は同一。前後各19の非生成候補再読、関連630 PASS＋133subtests、最終CI全工程success。モデル生成／load／学習／実DB0。通常未採用・本番未配置、一般の役割／判断基準／記録間読解と対象子5減少は残件。** [実結果・範囲・残件](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-original-refusal-20261107)。STRUCTURE_MAP_DELTA_PRESENT（既存compiler内の限定拡張）。

> **11/6・最新§237：既存23教師を元target／sourceのままv10へCPU整合し、固定tokenizer／prefix・EOS・mask・予算を確認。candidate23／非生成再読23・typed12／unsupported11は教師診断の結果で、LM品質や学習改善の保証ではない。private packは不採用、LM／更新／DB0、新runnerはsource完成・実行前review済、prepare／run未実行。** [実結果・原本・残件](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-existing-teacher-v10-cpu-20261106)／[本文なし集計](../../../observation_learning/trials/2026-11-01-analysis-model-fields/existing_teacher_v10_cpu_results.json)。STRUCTURE_MAP_DELTA_NONE（CPU診断・準備のみ）。

> **11/6・最新§236：固定v10／a2eの実4B10stop／1load／学習0を完了。baseline API5efdの7要求が文章・図へ到達し、mock RPCの保存reader28read一致。引用位置曖昧のHC01はAPI c1502415の既存admission修復により同rawのCPU比較で4node／mapped2／未解析1、不正modifierは未解析のまま。local497 PASS＋11subtests、CI42217456387全工程success。修正版Jupyter同raw比較はexit0、保存reader32readも一致。** [実結果・範囲](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-heterogeneous-v10-live-20261106)／[本文なし集計](../../../observation_learning/trials/2026-11-01-analysis-model-fields/heterogeneous_scope_v10_results.json)。位置束縛の条件と実装範囲は末尾§236。

> **11/6・§235時点：ordinary補足の単一明記SELF希望を、原入力専用証明を保った別のanswer-owned証明へ接続。API 5efdafab、320 PASS／CI42205450639全工程success。設計条件と実装済み範囲は末尾§235へ分離記載。同packet10/10・候補reload10／mock RPC保存reader40read、新モデル／raw取得／DB0・Jupyter新結果は当時未回収。** [当時の範囲](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-supplement-wish-own-evidence-20261106)／[本文なし集計](../../../observation_learning/trials/2026-11-01-analysis-model-fields/supplement_wish_own_evidence_results.json)。

> **11/5・履歴（第9回§194・適格補足の担当＋決定）：ANSWER自身の過去SELF担当ROLE＋決定ACTIONを既存完全field証拠で採用できるよう接続。実4Bの新source構成4要求（2構成は§193の節を再使用）で、新版は4保存・5record/未解析0、旧版は3未対応＋AC04の独立r2だけ部分保存。回答内明記順序だけ1/0/0/1辺、重複AC03は各2根拠でも記録count1。新4stop/1load/学習0・53.891秒、raw修復0。Jupyter316 PASS/SQL13 SKIP、CI42015033971全step成功。prompt/state/通常既定v4は不変、v6はopt-in・重み通常未採用、一般分析品質／通常4B接続／配置は未成立。** [全結果・制限](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-supplemental-role-decision-result-20261105)。

# CMEE V1-D / V1-E — Analysis Observed / IF Route 詳細設計

- document id: `cocolon.cmee.v1d_v1e.analysis_route.detailed_design`
- lifecycle: `DETAILED_IMPLEMENTATION_DESIGN_CANDIDATE`
- observed-route runtime state: `SPECIFIC_DEVELOPMENT_API_DEPLOYED`; u102〜u118 content correctionは未配置
- IF-route runtime state: `IMPLEMENTED_NORMAL_DB_API_20261114`; runtime／API／SQLは通常反映済み。RNはsource統合・既存受口検証済みで、配布／本人利用は未確認。本人提示の実1／2／3候補の限定保存再読・Savedと標準RN／本人未確認は補助設計§9.64を参照
- Analysis activation: `STORAGE_APPROVED_AND_APPLIED_2026_10_04_JST`; API315f5b5…配置済み、Mashが6201実機確認OKを報告
- API source effect: V2保存・read分岐実装、default off
- DB effect: dedicated table 1 / migration 20261003204421 applied
- production runtime activation effect: 指定開発配置のみ。global cutover/正式公開は未完了
- RN source effect: versioned safe DTO receiver / renderer implemented; 6201送信済み、実機OKはMash報告

---

## 0. Product result

> 最新の内容修正は **§3.80 u250（2026-10-13 JST・未配置）**。既知修飾が重なる話者の引用と独立内容の分離。検証・残件は同節と06/API handoff u250を参照。

**u199 内容修正（2026-10-11 JST・未配置）**：否定決定の後の「落ち着きました／嬉しかったです／うれしかったです」が欠落するu198残件を、共有の報告prefix判定内で補修。明示SELF・完全な名詞格項・既存の否定決定/準備4形だけを区別し、感情・否定・原文・明示順序を文章/図/保存再読に保持する。Analysis4＋共有限定感情1suite **987 tests／4434 subtests PASS**、共有identity1成功。合成8例の前後比較と生成全文、実RN表示model一致、実service＋合成RPC保存再読6ルートを確認。STRUCTURE_MAP_DELTA_NONE。共有owner1変更、API/DTO/DB/RN製品変更0。一般の省略主体・修飾語/連体形、本人生成→保存再表示・商品受入れは残る。詳細は04 §3.29、06/API handoff末尾u199。

**u168 内容修正（2026-10-08 JST・未配置）**：「まだ昨日の方針が決まっていない」等の昨日を名詞区間に保ち、現在の未完了状態が分析から抜ける問題を補正。共有の既存未完了判定内で完全名詞/現在否定hostと帰属境界を証明し、時制と属性を同期。Analysisのmarker必須・原文・否定・主体非推定・更新/比較/保存は維持。分析324＋identity1 PASS、共有限定35 PASS/開始版でも同じ既存6 FAIL。合成8全文と実RN表示model一致。STRUCTURE_MAP_DELTA_NONE、API/DB/DTO/RN製品変更0。未配置・実DB/実機/商品受入れ未確認。詳細は06／API handoff末尾u168。u167の昨日名詞付き未完了4例の保留は当時の状態であり、今回この限定範囲を回復。

**u167 内容修正（2026-10-08 JST・未配置）**：変化／未完了の「今日疑問」「今日方針」等を名詞へ吸収して確定する誤解析を補正。結果にまだ時点parserがないため未解析部分を保留し、別の完全な場面・行動・原文証拠を保持する。「今日の疑問」「昨日分の疑問」等の完全な名詞境界と既存の行動／場面の日語解析は維持。共有witnessで元から保留される昨日付き未完了は未対応のまま。Analysis3suite 323 tests／2087 subtests PASS、合成8全文と実RN表示model一致、保存再表示を確認。STRUCTURE_MAP_DELTA_NONE、共有owner・API/DB/DTO/RN製品変更0。実DB・実機・商品受入れ未確認。詳細は06／API handoff末尾u167。

**u166 内容修正（2026-10-08 JST・未配置）**：4文目以降の完全な本人過去所在が表示優先度だけで分析から抜け、「場面は未確定」となる不一致を補正。既存Analysisの場面証拠判定でrequired/shouldを同等に扱い、optional・不確実な帰属・不完全節は従来どおり保留する。肯否定・今日/昨日・明示順序・原文証拠・補足/訂正/撤回を保持。分析3suite計320 tests／2050 subtests PASS、合成7全文と実RN表示model一致、再生成を禁止した保存再表示を確認。STRUCTURE_MAP_DELTA_NONE。共有owner・API/DB/DTO/RN製品変更0。実DB・実機・商品受入れ未確認。詳細は06／API handoff末尾u166。過去u110/u111/u118のSCENE required限定は当時の実装記録であり、この限定修正後の条件ではない。

**u165 内容修正（2026-10-08 JST・未配置）**：「俺は／おれは」の明示本人記述が分析に出ない表記漏れを修正。既存Analysisの8箇所と共有Planの属格希望・読点付き現在負荷の2箇所へ本人表記だけを追加し、有限節・原文出典・主体・肯否定・順序を保持する。最終対象548 tests PASS（Analysis316・共有231・identity1）、2027 subtests PASS。合成10全文と実RN表示model一致、保存後の再生成禁止readを確認。STRUCTURE_MAP_DELTA_NONE。全日本語表現対応・実DB・実機・商品受入れ未確認。詳細は06／API handoff末尾u165。

**u164 内容修正（2026-10-08 JST・未配置）**：「良い職場にいた／いなかった」の「良い」を独立valueと誤認し、所在と後続行動の順序を失う問題を修正。既存共有Planの分類とoperator判定で、完全名詞句＋過去所在5形に属する修飾だけを区別する。独立評価・未閉包host・原文出典・Safety／Analysis witnessは維持。最終472 tests PASS（分析316・共有155・identity1）、合成10全文と実RN表示model一致、再生成禁止の保存再表示を確認。STRUCTURE_MAP_DELTA_NONE。実DB・実機・商品受入れ未確認。旧0066等の失敗は今回未再検証。詳細は06／API handoff末尾u164。

**u163 内容修正（2026-10-08 JST・未配置）**：「私は悪い職場にいた／いなかった」を自己評価と誤認する停止を修正。既存共有Safetyの名詞修飾判定を、完全な過去所在5形と文末に限定して補正し、所在・否定・昨日・後続行動の順序を文章と図へ保持する。SELF／人prefix・独立自己否定・緊急/支援・未閉包hostは従来判定を維持。最終465 tests PASS／既存Emlis1 FAIL（開始版と同一診断）、分析315件・合成9全文のRN表示model一致・再生成禁止の保存再表示を確認。STRUCTURE_MAP_DELTA_NONE。実DB・実機・商品受入れ未確認。「良い職場」の別value誤分類は残件。詳細は06／API handoff末尾u163。

分析構造のCMEE connectionは、期間sourceから現在よく通る自己構造routeを根拠付きで形にし、希望時だけ観測routeとは別identityのIF routeを作る。

```text
period source set
-> event frames and evidence graph
-> evidence-bound observed route
-> protective / burden annotations and unknown gaps
-> text + visual projection
-> ObservedSelfStructureMap

ObservedSelfStructureMap + user-owned branch intent
-> separate HypotheticalScenarioGraph candidate set
-> parallel IF route artifacts
-> optional SavedRouteIntent
```

current Watashi Mapのfixed presentation routeをtruth graphへ昇格しない。IFは未来予測、正解、命令、最適化ではない。

## 1. Activation boundary

**u162 内容修正（2026-10-08 JST・未配置）**：「家族の悪い取り組みを守りたい＋つらい」を本人の自己否定と誤認して分析が止まる問題を補正。共有SafetyとPlanの自己評価検出で、完全な名詞句＋属格連鎖＋「を」に属する「悪い」だけを名詞修飾として区別する。SELF／人を表す語で始まる名詞、独立自己評価、他の自己否定、緊急・支援は従来判定を保持。最終対象460 tests PASS、既存Emlis検査1 FAILは開始版でも同一診断。分析314件を含み、合成9全文と実RN表示model一致、再生成禁止の保存再表示を確認。STRUCTURE_MAP_DELTA_NONE、実DB・本人実機・商品受入れ未確認。詳細は06／API handoff末尾u162。

**u161 内容修正（2026-10-07 JST・未配置）**：「家族の新しい生活を守りたい＋つらい」等の生成停止と「資料の詳しい振り返りを調べたい＋つらい」の負荷欠落を補正。共有Planの目的語各名詞区間に、既存Analysisと同じ任意1個の連体修飾を許可し、修飾位置を含む対象全体を保持する。実出力は10語、11語の構文判定を確認。「悪い」は別の既存Safety／自己評価判定で保留し、今回の対応完了には含めない。Analysis313 tests／1853 subtests、共有129 tests、identity1件PASS。合成10全文と実RN表示model一致、再生成を禁止した保存再読を確認。STRUCTURE_MAP_DELTA_NONE、実DB・本人実機・商品受入れ未確認。詳細は06／API handoff末尾u161。

**u160 内容修正（2026-10-07 JST・未配置）**：「家族の気持ちを守りたい＋つらい」の生成停止と「資料の振り返りを調べたい＋つらい」の負荷欠落を補正。共有Planの希望目的語に既存の仮名入り名詞と属格連鎖の完全一致を適用し、名詞内の感情語を別の述語と誤認しない。Analysis311 tests／1810 subtests、共有98 tests、identity1件PASS。合成10本文を全読し実RN表示modelの全文・図用データと一致、保存後の再生成なし再表示を確認。一般の仮名・別主体・伝聞等の保留は維持。旧contracts残差は今回未再検証。STRUCTURE_MAP_DELTA_NONE、実DB・本人実機・商品受入れ未確認。詳細は06／API handoff末尾u160。

**u159 内容修正（2026-10-07 JST・未配置）**：「家族の時間を守りたい＋つらい」の生成停止を補正。共有Planが目的語内の「の」を別の話し手と誤認する箇所を、明示SELF・限定属格目的語・完全な現在希望へ限定して修正。Analysisの根拠条件を維持し、意向と負荷を同じ文章・図へ保持する。Analysis310 tests／1787 subtests、対象共有86 testsとidentity確認PASS、合成8全文と実RN表示model一致、合成保存再表示を確認。旧契約の86 subfail／1 setup errorは開始版と全診断一致。STRUCTURE_MAP_DELTA_NONE、API／DB／RN変更0、実DB・本人実機・商品受入れ未確認。ひらがなを含む「家族の気持ち」等は残件。詳細は06／API handoff末尾u159。

**u158 内容修正（2026-10-07 JST・未配置）**：「私は家族を守りたいけれど、私はつらい」が分析不能になる問題を補正。既存Analysis内で共有根拠のある完全な希望・負荷の対比に限り保護意向の節を受理し、同じ希望へPROTECTIVEとBURDENを保持する。原文・全文訂正／撤回・集約・期間比較を維持。関連308 tests／1759 subtests PASS、合成7全文と実RN表示model一致、実service＋合成RPCで保存後再生成なし再表示を確認。STRUCTURE_MAP_DELTA_NONE、共有owner／API／DB／RN変更0。実DB・本人実機・商品受入れ未確認。「家族の時間」の共有別分岐は保留。詳細は06／API handoff末尾u158。

**u157 内容修正（2026-10-06 JST・未配置）**：「私は仕事を続けたいけれど、私は、つらい。」で主語読点だけにより負荷注記が落ちる問題を補正。既存共有planとAnalysis内の完全一致を、明示本人5表記＋和文読点＋半角／全角空白＋現在肯定のつらい／辛い／苦しい（任意のです）に限定して追加し、共有witnessの要求を維持。原文出典・正確な訂正対象を保ち、読点差の期間比較は差分なし。Analysis元fieldのタブは保留し、Emlisの既存ledger空白正規化は維持する。Analysis303 tests／1707 subtestsと共有contrast選択74 tests PASS、合計377 tests。合成7全文と実RN表示model一致、実service＋合成RPCで保存後再生成なし再表示を確認。STRUCTURE_MAP_DELTA_NONE、共有既存parserの変更あり・owner変更なし。実DB・本人実機・商品受入れ未確認。詳細は06／API handoff末尾u157。

**u156 内容修正（2026-10-06 JST・未配置）**：「私は仕事を続けたいけれど、私は辛い／辛いです」の負荷注記の読み落としを補正。共有根拠のある本人希望と本人現在感情の明示対比だけを対象に、完全一致した辛いの意味lemmaをつらいへ揃える。原文表記・出典・訂正対象は保持し、味覚や一般感情へ拡張しない。表記だけの期間差は0、苦しい・別希望は区別。vertical227／storage56／saved-period16＝299検査PASS、1637 subtests PASS。合成7全文と実RN表示model一致、実service＋合成RPCで保存後再生成なし再表示を確認。STRUCTURE_MAP_DELTA_NONE、実DB・本人実機・商品受入れ未確認。詳細は06／API handoff末尾u156。

**u155 内容修正（2026-10-06 JST・未配置）**：今朝／今週／今月／今年を含む未対応認知により同fieldの独立した正常節まで失う不一致を補正。共有側が消費した「今」1字を、既存時点prefix一致と完全有限節・未解析scope確認の下で元本文境界へ戻す。認知自身は保留し、証明済みの別記述と原文出典だけを保持する。認知名詞の受理・時点解釈・順序推測は拡張しない。vertical225／storage55／saved-period16＝296検査PASS、1594 subtests PASS。合成7全文と実RN表示model一致、実service＋合成RPCで保存後再生成なし再表示を確認。STRUCTURE_MAP_DELTA_NONE、実DB・本人実機・商品受入れ未確認。独立reviewの条件限定指摘を修正済み。詳細は06／API handoff末尾u155。

**u154 内容修正（2026-10-06 JST・未配置）**：「今週資料／今年仕事」などの未対応時点を対象名詞に取り込む誤読を補正。既存Analysisの名詞保留判定に今週／今月／今年／先月／来月／昨年／来年を追加し、読める独立節と未確定表示を保持する。「今週の資料／今年を記録」と、完全な年度・月号名詞は従来どおり保持し、行動の日付へ転換しない。vertical222／storage55／saved-period16＝293検査PASS、1568 subtests PASS。合成7本文を全文確認し実RN表示modelと一致、実service＋合成RPCで保存後の再生成なし再表示を確認。独立read-only reviewに具体的blockerなし。STRUCTURE_MAP_DELTA_NONE、実DB・本人実機・商品受入れは未確認。詳細と既存の認知保留境界は06／API handoff末尾u154。

**u153 内容修正（2026-10-06 JST・未配置）**：共有根拠が成立している「ぼくは」の記述をAnalysisが読み落とす不一致を修正。既存7主語regexと読取入口1箇所へ「ぼく」を追加し、「僕は」と同じ明示本人節として原文・否定・希望・場面・担当・認知・順序・注記を保持する。複数主体や省略を補完せず、共有未成立の敬体名詞変化は保留。vertical220／storage55／saved-period16＝291検査PASS、1492 subtests PASS。合成7全文と実RN表示model一致、実service＋合成RPCで保存後の再生成なし再表示を確認。独立read-only reviewに具体的blockerなし。STRUCTURE_MAP_DELTA_NONE、実DB・本人実機・商品受入れは未確認。詳細は06／API handoff末尾u153。

**u152 内容修正（2026-10-06 JST・未配置）**：行動後の「嬉しかった／うれしかった」の表記差だけで期間比較が内容差になる欠陥を修正。既存PAST_FEELINGの2表記だけを同じ意味keyで扱い、原命題・原文出典・表示表記は維持する。別感情・主体の明示／未確定・行動対象・順序は区別し、別episodeを統合しない。vertical217／storage54／saved-period16＝287検査PASS、1451 subtests PASS。合成6全文と実RN表示model一致、実service＋合成RPCで保存後の再生成なし再表示を確認。既存期待緩和0、STRUCTURE_MAP_DELTA_NONE。実DB・本人実機・商品受入れは未確認。詳細は06／API handoff末尾u152。

**u151 内容修正（2026-10-06 JST・未配置）**：「私は職場にいなかったです／私は会議を担当しなかったです」を、既存の所在・担当の否定過去として文章と図へ保持する。Analysisの2正規表現と2否定判定だけを補正し、通常行動・埋込認知・共有ownerは不変。memoのみの既存根拠境界、原文出典・時点・補足／訂正／撤回・明示順序・競合・期間比較を保持。vertical215／storage53／saved-period16＝284検査PASS、1441 subtests PASS。合成8全文と実RN表示model一致、実service＋合成RPCで保存後の再生成なし再表示を確認。既存期待緩和0、STRUCTURE_MAP_DELTA_NONE。実DB・本人実機・商品受入れは未確認。詳細は06／API handoff末尾u151。

**u150 内容修正（2026-10-06 JST・未配置）**：「資料を調べなかったです」等の過去非行動が読み落とされる不一致を、既存Analysisの独立文有限形へ限定して補正。既存9動詞の否定・過去・対象・原文証拠を文章と図へ保持し、希望や実行済みと区別する。埋込認知の有限形表はu149と同一。対象280methodは279PASS＋新storage期待1件訂正後の当該1PASS、1403 subtests PASS。合成8全文と実RN表示model一致、合成RPCで保存後再生成なし再表示を確認。既存期待緩和0、STRUCTURE_MAP_DELTA_NONE、共有owner／API／DB／RN変更0、実DB・実機・商品受入れ未確認。詳細は06／API handoff末尾u150。

**u149 内容修正（2026-10-05 JST・未配置）**：長文の読点／固定長分割で後半の否定・不確実性を落とし、通常行動・希望を確定表示する適用漏れを補正。既存Analysisの元field上の完全文確認を全claimへ適用する。独立した別文、通常節のセミコロン、原文出典と未確定表示、証明済みcompoundを維持。vertical209／storage51／saved-period16＝276検査PASS、1367 subtests PASS。合成6全文と実RN表示model一致、合成RPCで保存後再生成なし再表示を確認。STRUCTURE_MAP_DELTA_NONE、共有owner／API／DB／RN変更0、実DB・実機・商品受入れ未確認。任意の長文理解は未完了。詳細は06／API handoff末尾u149。

**u148 内容修正（2026-10-05 JST・未配置）**：夢・聞いた話・読んだ内容の中の行動や希望を、本人の現実の事実として表示する適用漏れを補正。既存Analysisのrecord単位の帰属判定を通常行動・希望・認知等にも適用し、独立した別recordの明示行動と未確定表示を保持する。vertical206／storage50／saved-period16＝272検査PASS、1344 subtests PASS。合成6全文と実RN表示model一致、実service＋合成RPCで保存後再生成なし再表示、夢／伝聞だけの生成失敗時commitなしを確認。STRUCTURE_MAP_DELTA_NONE、共有owner／API／DB／RN変更0。実DB・実機・商品受入れ未確認。同一record内で現実へ戻る境界は引き続き判別せず保留。詳細は06／API handoff末尾u148。

**u147 内容修正（2026-10-05 JST・未配置）**：「たくありません／たくありませんでした」の否定希望が読み落とされる不一致を、既存Analysisの有限形2行で補正。既存9動詞の対象・格・否定・現在／過去・原文証拠を文章と図へ保持し、非行動や行動順序へ変換しない。vertical203／storage49／saved-period16、計268検査PASS・1306 subtests PASS。合成8全文と実RN表示model一致、実service＋合成RPCで保存後の再生成なし再表示を確認。既存期待／共有owner／API契約／DB／RN変更0、STRUCTURE_MAP_DELTA_NONE。plain幾は疑問と不定数量を今回判別できず一律拒否しない。実DB・実機・商品受入れ未確認。詳細は06／API handoff末尾u147。

**u146 内容修正（2026-10-05 JST・未配置）**：既存9動詞の「たかったです／たくなかったです」を過去の希望として文章・図へ保持する。Analysisの有限形一覧2行だけを補い、肯否定・過去・格付き対象・原文出典を維持。常体との差を期間差にせず、希望を実行済みや行動順序へ昇格しない。vertical201／storage48／saved-period16、計265検査PASS・1273 subtests PASS。合成8本文を全文確認し実RN表示model一致、実service＋合成RPCで保存後の再生成なし再表示を確認。既存期待の変更0、独立read-only最終reviewに具体的blockerなし。共有owner／API契約／DB／RN変更0、STRUCTURE_MAP_DELTA_NONE。実DB・本人実機・商品受入れ未確認。詳細は06／API handoff末尾u146。

**u145 内容修正（2026-10-05 JST・未配置）**：「私は何を調べた」「私は誰の資料を見た」を確定した行動へ変換していた問題を、既存Analysisの未解析名詞判定で補正。何／誰で始まる名詞部分は認知内側も保留し、併存する読める節と未確定表示を残す。未知節を越す順序や訂正対象を作らない。通常の幾何学／幾何は維持し、plain幾の判別は別残件。vertical198／storage47／saved-period16の261検査PASS後、保存失敗2例を当該methodで追加確認。合成7本文を全文読取し実RN表示model一致、保存後の再生成なし再表示を確認。共有owner／API契約／DB／RN変更0、STRUCTURE_MAP_DELTA_NONE。実DB・本人実機・商品受入れ未確認。詳細は06／API handoff末尾u145。

**u144 内容修正（2026-10-05 JST・未配置）**：本人主語の読点で「私は、資料を調べるかもしれないと思う」が分析不能になる不一致を既存Analysis parser内で補正。共有根拠が認める読点（、／ASCII ,）だけを原文出典へ含め、内側の可能性・主体未確定・否定・時制を文章と図へ保持する。行動の事実や因果へ昇格しない。vertical195／storage47／saved-period16、計258検査PASS。合成8本文を全文確認し実RN表示modelと一致、保存後の再生成なし再表示を確認。共有owner／Emlis／Piece／API／DTO／DB／RN変更0、STRUCTURE_MAP_DELTA_NONE。本人実機・実DB・商品受入れは未確認。詳細は06／API handoff末尾u144。

**u143 内容修正（2026-10-05 JST・未配置）**：行動後の「私は、安心しました」等が本人主語の読点だけで分析不能になる問題を既存Analysis parser内で補正。明示主語・既存感情形・原文出典・順序を文章と図へ保持し、原因や改善を推測しない。単独感情、別主体、否定、伝聞等の保留は維持。vertical192／storage47／saved-period16、計255検査PASS。合成8本文を全文確認し実RN表示modelと一致、保存後の再生成なし再表示を確認。共有owner／Emlis／Piece／API／DTO／DB／RN変更0、STRUCTURE_MAP_DELTA_NONE。本人実機・実DB・商品受入れは未確認。詳細は06／API handoff末尾u143。

**u142 内容修正（2026-10-05 JST・未配置）**：本人主語の読点で「私は、資料を調べてから、不安が減りました」の行動・変化が読み落とされる問題を修正。Analysisの従属te節と既存共有の敬体増減・復帰witnessで、読点1個＋半角／全角空白を受理する。原文全節・出典・明示順序を保持し、敬体増減・復帰の共有witnessはneutralのまま。因果や感情所有者を補わない。共有変更が影響するEmlisの既存作者／独立readerもtopic省略時の読点を処理し、具体的なepisodeを本文へ保持する。対象417検査を確認（初回416PASS＋新検査の表示空白期待1件補正後1PASS）、Analysis189／storage47／saved-period16を含む。合成Analysis8本文と実RN表示model一致、Emlis3全文確認、保存後の再生成なし再表示を確認。API／DTO／DB／RN／Piece source不変、STRUCTURE_MAP_DELTA_NONE。実DB・実機・商品受入れは未確認。詳細は06／API handoff末尾u142。

**u141 内容修正（2026-10-05 JST・未配置）**：本人主語直後の読点だけで「私は、家族を守りたい」が分析不能になる問題を既存Analysis compilerで補正。読点1個と半角／全角空白を原文座標へ保持し、対象・現在の希望を文章と図へ反映する。実際に守れているという結果へ転換しない。共有wish根拠・全文照合・safe再解析と保留条件は不変。vertical185／storage47／saved-period16、計248検査PASS。合成7本文を全文確認し実RN表示modelと一致、保存後再生成なし再表示を確認。共有owner／Emlis／Piece／API／DTO／DB／RN変更0、STRUCTURE_MAP_DELTA_NONE。実DB・実機・商品受入れは未確認。詳細は06／API handoff末尾u141。

**u140 内容修正（2026-10-05 JST・未配置）**：明示された本人行動の後の「減りました／増えました／戻りました」を、共有ownerの完全節・原文境界の証拠とAnalysisの命題解析で保持する。疑問・引用・伝聞・仮定・否定・別主体・属格・未対応時点は新共有証拠へ昇格しない。変化はneutral、Analysisでは対象・肯定過去・明示順序を保持し、所有者／原因／改善を推測しない。共有変更でEmlisへ生じた「行動が支えている」という評価は、既存source-owned受取と独立inverseの限定補正で元の順序を保つ文章へ修正。品質閾値は不変。対象381検査PASS（Analysis245を含む）、合成Analysis8本文＋実RN model一致、Emlis6本文確認。別途旧generic0058の期待1件は修正前でも同一失敗、期待は変更しない。既存owner内の補正でAPI／DTO／DB／RN／Piece source不変、STRUCTURE_MAP_DELTA_NONE。本人実機・実DB・商品受入れは未確認。詳細は06／API handoff末尾u140。

**u139 内容修正（2026-10-05 JST・未配置）**：共有根拠が成立している行動後の「変わりました」を既存Analysis compilerで受理し、対象・明示順序・原文出典を文章と図へ保持する。常体との期間差0、補足・訂正／撤回、保存後の再生成なし再表示を確認。vertical179／storage46／saved-period16、計241検査PASS、合成7本文と実RN表示model一致。共有根拠が未成立の「減りました／増えました／戻りました」は未対応。感情所有者・原因・改善を推測せず、属格feeling等の保留を維持。共有owner／realizer／API／DTO／DB／RN変更0、STRUCTURE_MAP_DELTA_NONE。本人実機・実DB・商品受入れは未確認。詳細は06／API handoff末尾u139。

**u138 内容修正（2026-10-05 JST・未配置）**：行動の後の「不安が減った／気持ちが変わった／気持ちメモが増えた」が共有分類のfeelingだけで分析不能になる不一致を補正。完全解析済みの名詞の過去変化と既存bounded-change証拠に限り受け取り、対象・出典・明示順序を文章と図へ保持する。本人の感情所有者・因果・改善を推測しない。新分岐の属格（友人の不安／私の不安等）は保留し、既存fact属格・有限感情述語の照合は維持。vertical176／storage46／saved-period16、計238検査PASS。合成7本文と実RN表示model全文一致、実service＋合成RPC保存後再表示を確認。独立静的reviewにblockerなし。STRUCTURE_MAP_DELTA_NONE。実DB・実機・商品受入れの確認なし。u137の共有witness未成立という説明は、witness自体は存在し分析側のmodality照合で拒否していた、と訂正する。詳細は06／API handoff末尾u138。

**u137 内容修正（2026-10-05 JST・未配置）**：既存の仮名入り名詞一語に漢字・カタカナの接尾部分が続く「振り返りメモ／気持ちメモ／学びノート／取り組み方」等を一つの対象として文章・図へ保持する。名詞全体・連体修飾・格・否定・希望・時点・訂正／撤回・期間差を維持。新しい接尾境界でも未対応時点・疑問語を確定名詞へ吸収しない。vertical172／storage45／saved-period16、計233検査PASS。合成8本文の全文確認と実RN表示model一致、実service＋合成RPCで保存後の再生成なし再表示を確認。独立静的reviewにblockerなし。共有witnessの未対応、任意かな・主語省略は保留。STRUCTURE_MAP_DELTA_NONE。実DB・実機・商品受入れの今回確認なし。前回u136の大文書2本の転送省略は復元し、実git取得と一致を確認した。詳細は06／API handoff末尾u137。

**u136 内容修正（2026-10-05 JST・未配置）**：既存の完全な名詞句で「新しい／古い／大きい／小さい／長い／短い／詳しい／難しい／易しい／良い／悪い」の連体形を一区間一つだけ保持する。「新しいメモ帳」等を落とさず、否定・希望・時点・訂正／撤回・比較の差へ反映。修飾の背後にある未対応時点・疑問語を確定名詞にしない。vertical167／storage44／saved-period16、計227検査PASS。合成8本文の全文確認と実RN表示model一致、実service＋合成RPCの保存後再表示を確認。独立静的reviewにblockerなし。共有witnessの未対応、副詞・形容詞の否定／過去形・主語省略は保留。STRUCTURE_MAP_DELTA_NONE。実DB・実機・商品受入れの今回確認なし。詳細は06／API handoff末尾u136。

**u135 内容修正（2026-10-05 JST・未配置）**：漢字とカタカナが連続する名詞（仕事メモ／メモ帳等）を未解析にしていた既存名詞文法を補正。明示された行動・場面・担当・結果・希望・認識の名詞全体を原文の出典とともに文章・図へ保持する。任意のひらがな修飾、主語省略の本人補完、未対応時点の推定は追加しない。vertical161／storage43／saved-period16、計220検査PASS、既存214の期待変更0。合成8本文と実RN表示modelの文章・identity・node／edge／unknown／注記一致、実service＋合成RPCの保存→再生成なし再表示を確認。独立静的reviewにblockerなし。STRUCTURE_MAP_DELTA_NONE。実DB・実機・商品受入れは未確認。詳細は06／API handoff末尾u135。

**u134 内容修正（2026-10-05 JST・未配置）**：本人の過去の場面／担当でも、主語直後の読点を原文座標のまま保持する。「私は、職場にいた」「私は、会議を担当した」が文章・図へ出るようになり、否定、今日／昨日、明示順序、補足／訂正／撤回を維持した。読点差だけの比較差0。vertical156／storage42／saved-period16、計214検査PASS。合成6本文を読み、実RN表示modelの全文・identity・node／edge／unknown対象一致を確認。STRUCTURE_MAP_DELTA_NONE。実DB／実機／商品受入れは未確認。詳細は06／API handoff末尾u134。

**u133 内容修正（2026-10-05 JST・未配置）**：明示本人主語の直後の読点「私は、資料を調べた」等を未解析にしていた箇所を補正。既存9動詞の行動・否定・希望に、読点1個と直後の半角／全角spaceを原文座標のまま保持する。明示順序、既存行動→変化・希望＋負荷、補足／訂正／撤回も確認。読点差だけで期間差を作らない。vertical152／storage41／saved-period16、計209検査PASS、合成8本文の実RN表示model一致。場面／担当等の別parser、主語省略、tab・改行跨ぎへは拡張しない。STRUCTURE_MAP_DELTA_NONE。詳細は06／API handoff末尾u133。

**u132 内容修正（2026-10-05 JST・未配置）**：未解析の原入力をraw nodeへ採用し、読めた別の記述までsafe表示不能にする問題を補正。完全に解釈できたnodeと既存の未確定表示を文章・図へ残す。未解析originalの訂正／撤回対象への昇格を止め、補足・置換全文の保留、負荷注記、改竄拒否を保持。vertical146／storage41／saved-period16、計203検査PASS。合成6本文と実RN表示modelの全文・identity・node／edge・unknown対象一致。未解析内容の意味理解、実DB／実機／商品受入れは未成立。STRUCTURE_MAP_DELTA_NONE。詳細は06／API handoff末尾u132。

**u131 内容修正（2026-10-05 JST・未配置）**：「明日職場」「来週会議」「今朝資料」等の時点語を名詞へ吸収して確定表示する欠陥を補正。実測した明日／明後日／一昨日／今朝／昨夜／先週／来週の7語を対象に、完全解析候補の名詞連結を保留し、同じ原入力の読める別節と未確定表示を残す。「明日の会議／明日の資料／明日を記録した」は名詞の意味を保持。時点を新しく推定しない。141検査PASS、合成6本文のbackend／RN表示model一致。固有名詞「明日香」等も保留する制約、元々解析不能な「明日ノート」の表示拒否は残る。STRUCTURE_MAP_DELTA_NONE。詳細は06／API handoff末尾u131。

**u130 内容修正（未配置）**：本人の過去の場面・担当でも、主語直後の「今日／昨日」を独立した時点として保持する。「私は昨日職場にいた」「私は今日、会議の司会を担当した」が文章と図へ出るようになり、否定・原文出典・補足の訂正／撤回を保持した。時間接尾・日語の重複・接続語との併用・無区切りの「…の…」は保留し、場面／担当の「今日の…」も日付へ変換しない。vertical136検査PASS、合成6本文のbackend／RN表示modelで全文・identity・node順・edge一致。実機未検証。STRUCTURE_MAP_DELTA_NONE、既存compiler以外の意味owner・API／DB／RN経路は不変。隣接する既存欠陥「明日職場」の誤名詞化は未修正で次対象。詳細は06／API handoff末尾u130。

**u129 内容修正（未配置）**：既存9動詞の本人有限節で、主語直後の「今日／昨日」を対象名詞へ混入させず、原文の時点・否定・希望を文章と図へ保持する。前置型との語順差だけで期間差を出さない。「今日の資料」は名詞修飾のまま。時間接尾／範囲／日の細分と、日語後に区切りなしで続く「…の…」は保留（「昨日仕事の資料」も現段階は保留。「昨日、仕事の資料」は保持）。補足・訂正・撤回の出典も確認。vertical131検査PASS、合成6本文のbackend／RN表示modelの全文・identity・node順・edge一致。実機／React suiteの今回再検証ではない。変更は既存Analysis compiler内、共有owner／DTO／DB／RN経路は不変。詳細は06／API handoff末尾u129。

稼働状態はcurrent03のu128配置記録を参照。以下のu118未配置等は当時の履歴で、今回のu129〜u134コードは未配置。

**2026-10-04 u118 candidate**（§3.19）：場面・担当の完全な本人過去節に付く「今日/昨日/その後/それから」を文章・図へ接続し、場面→担当→行動の明示順序を保持。関連181検査・606 subtests、RN13検査、合成6本文の一致を確認。u102〜u118未配置。u117の比較SQLは未適用・既定OFF、指定版の実機OKはMashの既報。

2026-10-03 u94更新：latest weekly §6.6〜6.10に沿い、offline source→部分graphに補足の明示引用訂正・撤回と本人向けsafe text／visual projectionを追加した。RNに閉じたDTOのvalidatorと専用renderer、latest／viewerのversion dispatchを実装。合成入力のbackend26検査、実RN componentを使う11検査、旧表示互換2検査PASS。全追加・変更fileの正本は`current_structure/03_analysis_current_structure.md` §4.5。u95で認証済みsaved period loader→ASTOR明示V2生成entryを追加し、13検査＋既存26検査PASS。u96/u97で専用保存と既存API接続を実装し、承認済みtableを実DBへ適用・照合した。稼働API配信・実ユーザー入力での実行・実機は未実施。

専用保存先のMash判断はu96で承認され、§15.1.2の実装・DB適用まで完了した。次は指定API版の開発配置と本人入力から開発画面で読む一往復を進める。原文節を含むprivate previewを公開DTOへ昇格しない。IF／SavedRouteIntent／外部exportはHOLD。以下の旧順序は設計時の履歴であり、Emlis/Pieceの文章品質全体完了をV1-D開始の待機条件に戻さない。

設計時の順序：

1. Emlis V1-A actual proof
2. V1-B Emlis Question operational proof
3. V1-C Piece visual operational proof
4. V1-D observed routeのimplementation / migration approval
5. observed mapのProduct Read / lifecycle proof
6. V1-E IF routeの別implementation / safety approval

設計のみの旧段階を越えてRN/API sourceを変更し、専用DB schemaを適用した。稼働API配置・global cutoverは未実施。

## 2. Source model

`SourceEnvelope`へ入れてよいのはauthentic input materialだけである。

```text
ORIGINAL_INPUT
SUPPLEMENTAL_ANSWER
PERIOD_METADATA
USER_CORRECTION
SIMULATION_SESSION_MATERIAL
```

`PERIOD_RECORD_IDENTITY`は本文を持つ`SourceEnvelope` roleではなく、`AnalysisSourceSet.members[].member_role`のmembership metadataである。record childの`ORIGINAL_INPUT`とoptional `SUPPLEMENTAL_ANSWER`だけをmeaning-bearing SourceEnvelopeにする。

period source-set memberはsaved record identityを持ち、そのchild commitmentとして`ORIGINAL_INPUT`とoptional `SUPPLEMENTAL_ANSWER`を別`SourceEnvelope`でfreezeする。question decision / option / skip等のcontrol lineageとEmlis visible bodyはmeaning source 0である。

次はsource roleではなくderived artifact / lineage refである。

```text
AnalysisClaimRef
ObservedSelfStructureMapRef
IfScenarioArtifactRef
SavedRouteIntentRef
```

`observed_analysis_claim`、`simulated_route_material`、`saved_route_intent`をsource namespaceへ戻さない。simulation-session materialはobserved period sourceへ混ぜない。

Analysis lifecycle ownerがDBからowner-authenticated saved recordを取得してrequest-local private materialを渡す。CMEEはsourceをadmitするだけで、DB read policy、DB owner、storage writeを持たない。

## 3. Proposed future module topology

```text
ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/__init__.py
ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/source_adapter.py
ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/intent_compiler.py
ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/observed_route_realizer.py
```

V1-Eで初めてmaterializeする候補:

```text
ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/if_route_realizer.py
```

event framing、route induction、annotation、period comparisonは`intent_compiler.py`のAnalysis-owned責任として最初のverticalで閉じ、必要性をactual codeで示した場合だけ分割する。第1phaseでIF empty stubを置かない。exact pathはV1-D / V1-EそれぞれのPhase fit-gapで再固定する。

### 3.1 Current owner integration disposition

| Repository | Current / proposed path | V1-D disposition |
|---|---|---|
| mashos-api | `ai/services/ai_inference/astor_material_snapshots.py` | `SAVED_PERIOD_LOADER_IMPLEMENTED_READ_ONLY`: 認証・tier・元入力／補足・生成後再確認 |
| mashos-api | `ai/services/ai_inference/analysis_engine_adapter.py` | `KEEP_MATERIAL_NORMALIZATION_PREIMAGE_ONLY / NOT_GRAPH_ORCHESTRATION_OWNER` |
| mashos-api | `ai/services/ai_inference/astor_self_structure_report.py` | `EXPLICIT_READ_ONLY_V2_ENTRY_IMPLEMENTED`: u95内部preview。保存lifecycleはanalysis_observed_serviceへ分離、cutover未実施 |
| mashos-api | `ai/services/ai_inference/watashi_map_service.py` | `HISTORICAL_V1_GENERATOR / RETIRE_ACTIVE_AT_V1D_CUTOVER` |
| mashos-api | `ai/services/ai_inference/analysis_report_validity_gate.py` | `KEEP_PUBLISH_VALIDITY_GUARD / NOT_MEANING_OR_ROUTE_AUTHORITY / EXTEND_FOR_V2_IDENTITY` |
| mashos-api | `ai/services/ai_inference/api_analysis_reads.py` | `MUST_MAP_BEFORE_CUTOVER`: tier / access / unread / refresh semanticsを保護 |
| mashos-api | `ai/services/ai_inference/api_analysis_reports.py` | `MUST_MAP_BEFORE_CUTOVER`: report familyとのversion / identity境界を固定 |
| mashos-api | `ai/services/ai_inference/api_self_structure.py` | `IMPLEMENTED_DEFAULT_OFF`: latest/status/monthly V2保存read分岐 |
| mashos-api | `ai/services/ai_inference/analysis_observed_service.py` / `report_artifact_read_service.py` / `api_report_reads.py` | `IMPLEMENTED_DEFAULT_OFF`: immutable保存、safe読取、旧履歴統合、unread同一ID |
| mashos-api | `ai/services/ai_inference/api_self_structure_reports.py` | `DELEGATES_TO_UPDATED_READ_SERVICE`: existing route/response shape保持 |
| Cocolon RN | `components/selfStructure/WatashiMapRenderer.js` | `KEEP_HISTORICAL_V1_READ_RENDERER` |
| Cocolon RN | `components/selfStructure/watashiMapFormatters.js` | `KEEP_V1_FORMATTER / DO_NOT_INTERPRET_V2_AS_V1` |
| Cocolon RN | `screens/AnalysisSelfStructureScreen.js` | `REVIEWED_EXISTING_CALLER`: v2受信はgenerate／viewer側 |
| Cocolon RN | `screens/AnalysisContentFirstScreen.js` | `REVIEWED_EXISTING_EMBEDDED_GENERATE_CALLER` |
| Cocolon RN | `screens/analysis/useAnalysisSelfStructureActions.js` | `MUST_MAP_BEFORE_CUTOVER`: generation / refresh / navigation actionをV2 identityへ接続 |
| Cocolon RN | `screens/SelfStructureReportGenerateScreen.js` | `VERSION_RECEIVER_IMPLEMENTED`: 有効DTO／許可modeのみ既読。API source接続済み・稼働未配置 |
| Cocolon RN | `screens/SelfStructureReportViewerScreen.js` | `VERSION_RECEIVER_IMPLEMENTED`: private／未知／不正JSONを旧本文へ戻さない。保存identity lifecycle source接続済み・稼働未配置 |
| Cocolon RN | `screens/SelfStructureReportHistoryScreen.js` | `EXISTING_UUID_READER_REUSED`: V2 UUIDを同じhistory/detailで使用 |
| Cocolon RN | `components/selfStructure/watashiMapAccessPolicy.js` | `KEEP_ACCESS_OWNER / VERIFY_SAFE_V2_PROJECTION` |
| Cocolon RN | `lib/compat/legacyWireContracts.js` | `MUST_MAP_BEFORE_CUTOVER`: v2をv1 aliasへsilent変換しない |
| Cocolon RN | `components/selfStructure/WatashiMapV2Renderer.js` | `IMPLEMENTED_SAFE_V2_RENDERER_SOURCE_ONLY` |
| Cocolon RN | `components/selfStructure/watashiMapV2Contract.js` | `IMPLEMENTED_CLOSED_DTO_AND_TEXT_GRAPH_MODEL` |
| Cocolon RN | `components/selfStructure/WatashiMapRouteGraph.js` | `NOT_MATERIALIZED`: 現段階のgraphはV2Renderer内。分割の必要性待ち |
| Cocolon RN | `tests/analysis-watashi-map-v2-contracts.test.js`、`tests/fixtures/analysis-watashi-map-v2-synthetic.json` | `IMPLEMENTED_SYNTHETIC_BACKEND_TO_RN_TEST` |

V1-D Phase fit-gapはfresh caller / writer / reader graphとexact filenamesを再確認し、上表からのdeltaをapprovalへ出す。V1-EのIF source、storage、API、RN filesは別approvalまでmaterialize 0である。

### 3.2 u94 implementation limits

引用付き補足の対象occurrenceは親recordの完全節へ一意にbindし、元の主体／伝聞／疑問scopeを検証してから集約前に撤回・置換する。answerのnew clauseは元answerのfield/hash/scalar/byteを保持するparser viewで、派生文を新sourceにしない。元の否定・願望は置換へ継承しない。未解釈の補足は期間全体をUNAVAILABLEとする。

safeラベルは格を持つ名詞項と有限述語の型から再構成する。現段階は9動詞と限定名詞grammarの明示本人節のみで、任意の修飾／時点接頭句／複文は未対応。意味を削ってsafe化しない。生成不可を将来のlifecycle callerが扱う必要がある。annotations／conflict／期間比較と順序線のpositive cohortは未完了。

safe projectionは認証された本人向けのSELF_ONLY商品表示で、匿名telemetryではない。意味項としてsource-bound名詞を保つが、原bodyやprivate source/evidence識別子は含めない。unknown／注記／競合は対象refを保持して図と文章へ出し、ラベルだけの重複排除で対象を消さない。端末側のtier検査は認証・server access policyの代用ではない。

### 3.3 u102 通常補足と同一意味の集約

**u189 表記差の同義照合漏れを補修（2026-10-11 JST・未配置）**：既存PAST_FEELINGの「嬉しい／うれしい」の意味正規化を通常補足の対立判定にも使用する。原入力対回答だけでなく回答内の二節も対象。主体・様相・時制・compatible_arguments・別日境界は保持し、原文命題/証拠/表示表記は書き換えない。同極性や別感情を拒否せず、明示訂正/撤回は既存の対象指定に従う。曖昧な補足を生成/保存せず、入力不足の正常案内へも変換しない。新しい文法・API/DTO/保存契約の追加なし。検証は06/API handoff末尾u189。

既存intent_compiler内で、引用訂正/撤回以外の通常補足も、共有semantic frameと既存の完全節grammarが全文を解釈できる場合に採用する。元回答のexact scalar evidenceが全文を覆うことを確認し、未解釈/訂正混在を部分採用しない。親recordを同じ一機会とし、質問/生成文はsourceへ入れない。矛盾する同一候補の記述はどちらかへ決めずUNAVAILABLEを保持する。

同じSELF主語・格/名詞・述語・極性・modality・時点は、格の語順や丁寧語の違いで分割しない。全evidenceを保持し、record件数と共起は独立記録を基準にする。関係・順序・原因を追加回答から推測しない。既存26＋追加7＝33検査PASS、合成生成本文3組を確認。通常日本語全般/複数補足/annotations/期間比較/IFの完成ではなく、API/DB/DTO/RN契約は不変。

### 3.4 u103 明示された記録内順序の限定実装

既存有限節の接頭辞「その後」「それから」を型と元evidence位置に保持する。同一source/fieldに隣接する完全SELF過去fact節で、間が文末区切り/空白だけの場合に限りOBSERVED_ORDERを作る。接続語もsafe表示で区別する。否定を保持し、希望は行動順序にしない。単なる列挙/共起/保存時刻は順序の根拠にせず、因果関係を表示しない。

順序の両端はevidence occurrenceで区別し、A→B→Aを3node/2edgeとして保つ。別recordの順序は集約せず、順序外の同一意味集約だけをu102から継承する。未解釈の中間節、別field/source、元入力と補足、撤回/置換箇所を橋渡ししない。通常補足内で成立する順序は元answerの出典へbindする。成立pairの不足表示だけを解消し、接続先不明はunknownのまま。

§3.2の順序positive未完了をこの限定範囲で更新する。vertical42/storage10/saved period13/API6＝71 PASS、A→B→Aの保存・再読取と既存RN contract/view modelの本文一致を確認。新規API/DTO/DB/RN契約なし。一般時点表現/任意複文、複数記録での反復route解釈、annotations/conflict/期間比較/IFは未完了。未配置sourceの技術成立であり、正式商品受入れではない。

### 3.5 u104 今日/昨日のsource-bound解釈

既存の完全SELF有限節に付く単一接頭辞「今日」「昨日」を、relative_dayとsource_partsへ保持する。有限述語のpast/current_input、極性、fact/wishを上書きせず、「昨日＋現在の希望」は保留する。safe表示は「この記述時点の今日/昨日」とし、閲覧当日や推定した年月日に変換しない。

日語付き観測はsource envelope＋明示日で分離し、同一source/同日の文法上同一内容だけをu102方式で集約する。順序参加節はu103のoccurrence分離を優先する。原入力のcreated_atを補足の記述日時へ流用しない。原入力と回答では異なる日語でも同じ実日を指す可能性があるため、対立する候補を日語だけで通さない。同一回答内の明示今日/昨日だけは別日として区別する。

日語だけから順序edgeを作らず、後続節へ日を暗黙継承しない。引用訂正/撤回は日語を含む完全節へbindし、置換後の日は回答出典から解釈し直す。vertical50/storage11/saved period13/API6＝80 PASS、RN契約とbackend本文の一致を確認。§3.2の時点未対応をこの限定範囲で更新する。一般日時、主語後の日修飾、複数修飾/複文、annotations/conflict/比較/IFは残る。契約変更なし、source未配置。

### 3.6 u105 可能性の補文と現在の認識host

共有Stage1の_source_current_cognition/_partsが認定する現在の認識のうち、明示SELF・背景なし・可能性補文・現在の思う/考えるhostをAnalysisへ接続する。共有parserの広い文字列slotをそのままsafe化せず、内側も既存9動詞と格付き名詞grammarで完全に解釈する。補文限定inventoryは同じ動詞の過去/否定過去と辞書形/否定形を扱い、主文grammarは拡張しない。

内部possible_contentはactor=UNSPECIFIED、modality=possibilityであり、省略された行為主体を本人と推測しない。外側はSELF・neutral/fact/current_inputの認識で、ATTENTION_OR_THOUGHTとして表示する。内側の否定・時制・対象と外側hostの継続/非意図性を集約とsafe表面へ保ち、実行済み事実や結果へ昇格しない。内側過去形から順序edgeを作らない。

認定済み認識の完全範囲だけを可能性拒否の例外にし、同fieldにある別の確定行動を失わない。未認定/未解釈の可能性scope、他者・引用・条件・否定/過去hostは保留する。通常補足は全文解釈を要求し、引用訂正/撤回では外側/内側の旧scopeを置換後へ継承しない。補足が単なる可能性なら、元の確定記述を勝手に訂正せず別の考えとして保持する。

vertical58/storage12/saved period13/API6＝89 PASS、既存RN契約との文章一致を確認。保存serializerのallowlistと閉じたDTOは変更せず、旧artifact読取を再解釈しない。一般認識/過去host、任意の補文、場面/役割/結果の接続、annotations/conflict/比較/IFは残る。新規owner/契約/配置効果なし。

### 3.7 u106 現在の未成立結果

共有_final_source_unfinished_result_nucleiが認定する単一memo完全節を消費する。explicit/explicit_current_input/required/event、negative/fact、現在の時点、present_unfinishedのmarker、部分投影/依存関係なしを揃え、同共有完全節helperとAnalysisの既存名詞/の連結・は/が/も・見つかる/決まる/定まるの現在否定状態の解析を両方要求する。疑問名詞、未解釈接頭辞/修飾/複文、過去/肯定/二重否定/引用/伝聞/条件を切り落として通さない。

actorはUNSPECIFIEDであり共有frameのcurrent_user既定値を本人の行為へ昇格しない。result_state=NOT_YET、名詞/助詞、否定、current_inputと元scalar/UTF-8証拠を保持し、IMMEDIATE_RESULT_OR_AFTERMATHへ接続する。safe表示は「まだ〜っていない（この記述時点）」。未実行・失敗・原因・順序・永続的不可能を作らず、解釈可能な結果だけを不足表示から除く。

集約は同じ内容の丁寧語だけを束ね、助詞/名詞/述語を区別。通常補足/訂正/撤回と元出典を既存経路で保持。期間内の共起は無方向、現在結果を過去行動の順序へ混ぜない。保存serializerとDTOは変更せず、内部型は非公開。vertical65/storage13/saved period13/API6＝97 PASS、合成6本文と既存RN本文が一致。共有ownerの変更0、未配置。一般結果・場面/役割・複文/比較/IFの完成ではない。

**u169 限定補正（2026-10-08 JST）**：u168の昨日名詞付き未完了と完結した本人書字の併存を、共有 `_source_prefix_opens_report` の既存責務内で区別する。明示SELF7表記＋は/が/も＋任意の読点/半角・全角空白＋既存単一名詞区間＋を＋書いた/書きましただけを閉じた書字と証明する。一般属格/別主体/主語なし/報告内容/次・以下等は保留、別文/別fieldの報告は残す。Analysisの正規present_unfinished、否定/current_input/UNSPECIFIED、exact evidence・更新・比較・保存・同一文/図の条件は不変。既存owner/route内の修正でSTRUCTURE_MAP_DELTA_NONE。Emlis複合文の受取能力は別残件、検証と制約は06/API handoff u169。

**u174 限定補正（2026-10-08 JST）**：上記u169の目的語1項に、同じ単一名詞文法の場所/媒体1項（に/で）を前後どちらかに追加できる。「考えをノートに書いた／ノートに考えを書いた／職場で記録を書きました」が後続未完了を伝聞化しない。前後両方・3項・格重複は保留し、既存の何/誰/次/以下/上記/下記/話/発言/引用/説明/報告/内容の拒否を目的語と場所/媒体の全区間へ適用する。一般属格/他者/引用/未閉包・他文/別fieldの報告条件、書いた/書きましたへの限定は不変。未完了は現在否定・主体未指定のまま、書字との因果/順序を推定しない。文章/図・補足/訂正/撤回・期間比較・保存再読を確認し、限定398 tests PASS。新しい文法ownerや依存方向は増やさずSTRUCTURE_MAP_DELTA_NONE。Emlis複合出力の既存停止は未解消。詳細は06/API handoff u174。

**u175 限定補正（2026-10-08 JST）**：「まだ気持ちが定まっていない／まだ不安の原因が見つかっていない」は既存の現在未完了に該当する。共有Planが名詞内の感情語でreaction/feelingへ分類していた不一致を、同じ未完了owner内で補正する。まだ＋完全な既存名詞/属格＋は/が/も＋見つかる/決まる/定まるの現在否定、原文/範囲/explicit根拠、reaction/feeling/negativeの一致を満たす場合だけevent/factへ戻し、operator:feelingを除く。疑問名詞の何/誰/幾、独立感情、未閉包/過去/推量/疑問/引用/夢/伝聞と別field帰属は新分岐で昇格しない。昨日/昨日分は既存の完全名詞内時点の条件のみ継承。Analysisのactor=UNSPECIFIED、現在否定・原文/出典、補足/訂正/撤回・比較・保存を維持し、原因/順序/本人感情を推測しない。STRUCTURE_MAP_DELTA_NONE、共有owner/既存文法内の補正。Emlisの感覚への定型化と複合生成停止は別残件。検証結果は06/API handoff末尾u175。

### 3.8 u107 過去行動の後の有限変化

**u176後続順序の限定補正（2026-10-08 JST・未配置）**：`_explicit_order_pairs`は、既存`_action_change_pair`で全文を証明し、両端を`_fragment`で実際に受理した非撤回の複合文について、末尾がBOUNDED_CHANGE/fact/pastかつ全文証拠の終端と一致する場合だけ、その末尾を既存の後続順序候補へ加える。次節は従来どおり同一fieldの完全な過去factで「その後／それから」を明記し、間が文末区切り/空白だけであることが必要。初めの行動片へ直結せず、未解析文・希望・別field/source・撤回/置換箇所を飛び越えない。PAST_FEELINGの後続接続と複合文の前方接続は拡張しない。

内部順序の両端＋元全文3証拠と、後続線の末尾＋次節2証拠を保持する。成立した線だけを元field/scalar順で表示し、配列順から新しい順序や原因を作らない。期間意味比較は線の表示ID/配列順を意味差にしない。既存保存結果は再生成しない。最終Analysis345 tests／2369 subtests PASS、7合成本文・実RN model一致、保存後再読確認。契約/共有owner/DB/RN製品変更0。詳細は06/API handoff末尾u176。

同一memo spanの完全なSELF過去行動＋後/あと（に）読点＋名詞の有限変化に限定する。共有Stage1のaction/change 2核、explicit/required/explicit_current_input・fact/past、action_before_change、source_fragmentのexact範囲とrequired user_stated_relation/typed_projection:perfective_action_before_bounded_changeを要求する。同じmarkerは夢/伝聞の長いhostにも付くため、全文を両端と接続語で完全に解釈できなければaction片側も採用しない。

左端は既存の有限動詞/格と明示SELF、肯定の過去factだけ。右端は既存名詞/の連結・は/が/もと減った/増えた/変わった/戻ったを型付けし、result_state=BOUNDED_CHANGE、actor=UNSPECIFIED、positive（文法上の肯定）/fact/pastとして結果nodeへ置く。名詞の所有者を本人と補わず、増減を改善/悪化と評価しない。両端の疑問名詞（何/誰/幾）は保留。safe labelは「疑問が減った（記録された変化）」等に再構成する。

shared action_supports_changeを因果として輸入せず、実際の後接続を根拠に既存OBSERVED_ORDERだけを作る。接続語を含む元の全文evidenceをedgeへ加え、各端点もexact scalar/UTF-8/hashを維持する。両端をoccurrenceとして分離し、反復した行動を一つにまとめない。通常補足は両端の解釈成立時だけconnectorを含む全文を被覆する。訂正/撤回は元の完全な2節span全体を対象にし、部分引用へ広げない。置換後の証拠は回答原文へ戻す。

vertical71/storage14/saved period13/API6＝104 PASS、合成6本文と既存RN表示が一致。保存DTO/serializer、API/RN/共有ownerを変更せず旧artifactを再生成しない。たら/てから/3節、右端feeling、否定行動のpair、共有側が2核化しない進んだ、一般日本語/比較/IFは対象外。u106/u107は当初の自動審査停止後、Mashの明示公開許可を受けPR3/PR30へ反映・照合済み。新規owner/契約/配置効果なし。

### 3.9 u108 「てから」の依存時制と完全な過去結果

既存9動詞のte活用（書いて/調べて/試して/見て/作って/残して/記録して/メモして/続けて）は、通常の主文_propositionには加えない。専用の内部解析ではtemporal_scope=dependentとして、原文のte形・格・明示SELFと全source partsを保持する。原文を過去形へ置換した仮想証拠を作らない。

_action_change_pairでu107の共有2核/required typed relation/exact範囲と、右端の4述語のpast fact、実際のから接続を全て確認した場合だけ左端をpastへ束縛し、private dependent_form=TE_BEFORE_PAST_CHANGEを付ける。各consumerはfragmentから同じ解釈を受け取り、単独teの再解析で意味を作り直さない。safe側はte原文の再解析に加え、その行動からpastの結果へ向かうOBSERVED_ORDERと、同一envelope/field/spanの両端およびexact全文evidenceを要求する。marker単独、別記録、順序なしでは実行済み表示へ変換しない。

補足全文の被覆、全文引用訂正/撤回、元回答座標と反復occurrenceをu107経路で維持。単独teへの置換は旧結果を返さず保留。夢/3節/非過去/否定/他者/疑問名詞を切り落として通さない。未対応の願望は既存private ATTENTIONが残り得るが、実行済み行動・順序・safeラベルとして出さない。従属形は意味上の別の出来事を増やす集約keyにはせず、既存のevidence occurrenceで区別する。

vertical76/storage15/saved period13/API6＝110 PASS。6合成本文と既存RN本文が一致。新private fieldはserializerのallowlistから外れ、保存DTO/API/RN/共有ownerの変更なし。既存「てから」拒否1例は今回のpositive cohortへ移し、他の保留期待は維持。未配置。たら/3節/右端feeling/一般場面/役割/比較/IFの解釈は未完了。

### 3.10 u109 行動後の過去感情

**u191 明示接続語前の単独否定感情を保持（2026-10-11 JST・未配置）**：既存の否定過去感情用の広い後続「と」拒否から、「ところで/とりあえず」直後に「、/，/,」がある場合だけを除外する。引用助詞との誤認を補修し、感情の否定・本人・時制・原文証拠は維持する。接続語を含む後続文を解釈/採用する文法ではなく、unknownと接続先不明を保持する。未知話者・未区切り語頭・帰属/撤回・通常補足の全文要件は維持。共有owner/Emlis/compound/公開契約は変更しない。未区切り「とても」とcompound側は今回未解消。STRUCTURE_MAP_DELTA_NONE。検証は06/API handoff末尾u191。

**u190 後続の帰属・撤回を保持（2026-10-11 JST・未配置）**：単独過去感情の後ろに句点等を挟んで「と私は思う／と友人が言った／のは嘘だった」等が続くとき、そのhostを捨てて本人感情へ確定しない。既存の共通continuation判定に、既存SELF/名詞句＋は/が/もを伴う認知・伝達hostと「のは/のも/なんて/などと」を追加する。「とても/ところで/とりあえず」の独立文を広く拒否せず、否定の既存専用境界は保持する。帰属内容自体を新しく解釈せず未読scopeへ保留し、別の完全な本人行動・原文証拠を残す。保留した感情からの順序線は作らない。通常補足の全文要件と入力不足の正常案内は既存どおり。新しい公開契約・保存構造なし、STRUCTURE_MAP_DELTA_NONE。検証は06/API handoff末尾u190。

**u188 主体未確定を表示へ保持（2026-10-11 JST・未配置）**：PAST_FEELINGのSELF/UNSPECIFIEDは内部に保持されていたが、公開labelが同じだった。既存realizerの型再照合を通ったUNSPECIFIEDだけ、肯定・否定とも「（誰の気持ちかは未確定）」と表示する。SELFは「（記録された気持ち）」を維持。「書かれていません」と原文の欠落を断定せず、分析で主体を確定していない状態を示す。行動側の本人を感情側へ補完せず、感情の内容自体や否定を不確定にしない。

新規生成の本文・図・順序線の端点は同じlabelを使う。主体明示への訂正とその逆、主体差の非集約と期間差、同一主体の丁寧同義比較を保持する。新規保存は新表示、旧保存の本文・図・identityは再読時に再解釈せず維持。受理文法、private graph、共有意味owner、公開schema、保存lifecycleは変更しない。生成8全文と実RN表示modelの全文/identity/node順/edge/比較が一致。検査の詳細は06/API handoff末尾u188。STRUCTURE_MAP_DELTA_NONE。本人の生成→保存再表示は未完了、本修正は未配置。

**u187 行動後の否定過去感情（2026-10-11 JST・未配置）**：u186で保留したcompoundを、既存完全SELF行動＋後/あと/てから＋同じ12否定有限形に限って受理する。共有Planは全文・帰属・境界を証明し、negative/negationと専用source_proven_negative_feeling_sequenceを保持、positive_changeを付けない。Analysisは共有2核/required typed relation、原文scalar/UTF-8/hash/whole evidenceを照合し、PAST_FEELING/negative/feeling/pastへ保持する。右端の省略主語はUNSPECIFIEDを維持し、苦痛/失敗/改善/原因を補わない。先頭/後続の明示順序は既存隣接条件だけへ接続する。

否定行動・たら・程度/疑問/推測・他者・引用/夢/報告/後続認知/撤回hostは保留。通常補足の矛盾を暗黙訂正にせず、訂正/撤回/未知文/別field/sourceを橋渡ししない。同義の常体/丁寧形は期間差を作らず、肯否定の差は保持する。Emlisの観測作者/受取作者/独立readerも同じ限定根拠に接続し、原文端点と接続語を保つ。否定された感情を「変化」「支えている」へ転換せず、本文の完全な意味検査を通らない否定関係は拒否する。

Analysis4suite391 tests／3386 subtests成功、共有限定154・identity1・短文品質保留1成功、既存実保存fixture3skip。Analysis9全文と実RN表示modelが一致、実service＋合成RPCで追加8caseの保存再読を確認。短いEmlis一文は意味検証を通過した候補も既存echo品質gateで未生成になり、閾値を緩めて通さない。STRUCTURE_MAP_DELTA_NONE、既存ownerの責務はcurrent03 §4.15へ明示。DB/API/DTO/RN/Safety/製品依存変更0。本人の分析生成→保存後再表示は未完了、本修正は未配置。下記u186のcompound保留は履歴とし、この有限範囲だけ更新する。詳細は06/API handoff末尾u187。

**u186 単独の否定過去感情（2026-10-11 JST・未配置）**：u178/u179の単独明示SELFに、安心しなかった/落ち着かなかった/嬉しくなかった/うれしくなかった、各「です」形と対応する「ませんでした/ありませんでした」の計12有限形を追加する。既存7本人主語＋完全節、memo単独span、explicit/current-input claim、required/should、共有核の主体/種類/negative/negationを照合し、PAST_FEELING/SELF/negative/feeling/pastと原文scalar/UTF-8/hash/source_partsを保持。安心はvalue/value/fact、他形はreaction/feeling/feelingの既存根拠を使い、共有核を書き換えない。

realizerは否定の過去形を表示し、安心の不在を苦痛や行動失敗と推論しない。後続の明示順序は既存隣接条件だけで保持し、因果/改善を補わない。引用/報告/夢/疑問/推測、句点後の認知/報告/撤回host、主語省略/他者/程度を保留する。行動後compoundの共有否定証明は未成立のため、本追加をcompoundへ適用しない。通常の矛盾補足を暗黙訂正にせず、訂正/撤回/未知文/別sourceを橋渡ししない。丁寧さ/同義表記差は同義比較、肯否定差は内容差として保持。従来節の「否定は未対応」は履歴として残し、この単独有限範囲だけ更新する。

最終Analysis 4suite389 tests／3282 subtests成功（47.13秒）、生成7全文と実RN表示modelの本文/identity/node順一致、実service＋合成RPCで否定5例の保存→再生成なし再読を確認。STRUCTURE_MAP_DELTA_NONE。共有/Emlis/公開契約/DTO/DB/RN変更0。入力不足の正常案内と省略主語分岐撤回を維持。実DB/本人実機/商品受入れは未確認。最新weeklyの実機生成→保存再表示を活用追加の完成待ちにしない。詳細は06/API handoff末尾u186。

**u184 内容修正（2026-10-09 JST・未配置）**：先頭「その後/それから」付き常体の行動後3感情/名詞3変化を全文根拠に限定して保持。marker内の助詞誤認と、Emlisで順序をsupport断定へ変える連動問題を既存3owner内で補修した。引用/伝聞/夢/後続hostは保留し、丁寧形・原文/主体/前後順序・訂正/撤回/比較/保存再読を維持。Analysis370＋共有限定432 tests／3099 subtests、current identity1成功、既存実保存fixture3skip。Analysis8全文と実RN表示model一致、Emlis4全文と全recovery/独立inverseを確認。STRUCTURE_MAP_DELTA_NONE。配置/本人実機/商品受入れは未確認。次は追加活用網羅より指定修正版の生成→保存再表示の実機到達を優先する。詳細は06/API handoff末尾u184。

**u183 読点なしmarkerの格誤認補修（2026-10-09 JST・未配置）**：既存全文証明済みの丁寧3感情/名詞3変化compoundについて、明示SELFに先行する単一markerを格検索範囲から除く。`それから` 内の「から」を助詞と取り違える欠落を直し、原文/全operator/証拠座標は変更しない。generic endpointの検索位置は0不変。常体への試行拡張はEmlisのsupport断定を実測したため不採用とし、別残件を明示。Analysis370＋共有312、3013 subtests、identity1成功、実保存runtime未設定3skip。合成8全文/RN一致、合成RPC保存再読と訂正/撤回/読点差比較、独立readerを確認。STRUCTURE_MAP_DELTA_NONE。未配置・実DB/本人実機/商品受入れ未確認。詳細は06/API handoff末尾u183。

**u182 先頭marker＋丁寧形の共有根拠（2026-10-09 JST・未配置）**：u181の別残件だった「その後／それから」で始まる完全SELF行動＋後/てから＋丁寧3感情、または減りました/増えました/戻りましたを、共有finalの有限形判定で認定する。原文scalar/全文/帰属/required pairを保持し、Analysis既存u181の前後順序へ接続する。新prefix付き名詞変化では夢・両field報告・後続の認知/撤回hostも拒否し、旧prefixなし経路を拡大しない。Emlis作者と独立readerはmarkerを残して直後のSELFだけ省略し、原source bytesへ復元する。因果/supportは追加せず、感情の省略主体や名詞の「自分」を改変しない。

Analysis370＋共有256 tests／2970 subtests、current identity1成功、実保存runtime未設定の既存3 skip。合成8本文/RN model本文・identity一致、実service＋合成RPC保存再読。未配置・実DB/本人実機/商品受入れ未確認。読点なし「それから私は…」等へ成功範囲を一般化しない。過去節の未完了記録は履歴として保持し、本有限範囲だけ更新する。詳細は06/API handoff末尾u182。

**u181 compoundへの前方明示順序（2026-10-09 JST・未配置）**：§3.8/本節の「前方接続は未対応」を、既存共有exact2核・required typed relationで全文証明済みの範囲だけ更新する。Analysisの行動側に既存2marker（その後/それから）を許容し、te形もmarkerを含む元source_partsを保持する。完全pairの両端/whole evidence一致後、初端を既存隣接判定へ登録することで前件→行動→結果→後続を同じ意味・原文で表示する。compound間も前の末端から次の初端へ接続し、出来事を集約して消さない。

前件のないmarkerを補完せず、内部順序と未確定表示を残す。未知文/希望/別field/source/撤回・訂正を橋渡ししない。teの過去表示は内部3証拠線に依存し、前方線だけでは認定しない。共有Plan/Emlis/API/DB/RN変更0。先頭marker＋丁寧3感情や一部名詞変化等の共有pair未成立は別残件。Analysis366 tests／2927 subtests＋identity1成功、8全文/RN一致、合成RPC保存再読を確認。未配置・実DB/本人実機/商品受入れ未確認。詳細は06/API handoff末尾u181。

**u180 丁寧形の行動後compound（2026-10-09 JST・未配置）**：明示SELFの完全な実行済み行動＋後/あと（に）、またはて/でから、＋落ち着きました／嬉しかったです／うれしかったですを共有final pairへ限定追加する。格付き名詞1〜2項、原文全文一致・文境界・帰属・有限活用を証明し、引用/報告/夢/疑問/句点後の認知・撤回hostを保留する。Analysis compiler変更0で既存PAST_FEELING/feeling/past、右端の省略主体非推定、OBSERVED_ORDERと原文証拠、後続の明示順序、補足/訂正/撤回/期間比較を維持する。

Emlisは既存source-owned action/changeの原文順序を全recoveryで実現し、行動によるsupportへ広げない。MATERIAL_WEIGHT、または新3形だけのRELATIONAL_NONCOLLAPSEを、既存作者のfocal関係検査と独立readerの同一関係検査で受ける。有限丁寧語尾を常体へ戻し、感情の明示SELFをEmlis自身の発話にしない。既存名詞変化の右端「自分」などは除去しない。最終5suite565 PASS／2889 subtests／3 SKIP、合成8全文/RN model一致、保存再読を確認。u179のcompound見送りは履歴として保持し、この有限範囲を更新する。実DB/本人実機/商品受入れ未確認。詳細は06/API handoff末尾u180。

**u179 丁寧形の単独過去感情（2026-10-08 JST・未配置）**：u178の単独明示SELFに、落ち着きました／嬉しかったです／うれしかったですを追加する。前者は共有global positive語形に不在でreaction既定negativeとなるため、既存shared finalのno-projection部で、explicit/current-input claim、required/should、memo単独span、current_user/reaction/feeling/negative/feeling/current_inputと全文有限形を照合してpositive/positive_change/current_changeへ補正する。global keyword regex・pair投影・Safetyは変更しない。

新3形全てのAnalysis受理に、同じshared source-host証明（明示本人主語、原source一致、文境界、引用/報告/夢/疑問/後続依存接尾の保留）を要求する。既に共有positiveの嬉/うれ2形も報告prefix検査を省略しない。PAST_FEELING/SELF/positive/feeling/past、原文出典、既存の後続明示順序を保ち、丁寧さだけを期間差にしない。主語省略/程度/否定/他時点を推測しない。

行動後compoundの3丁寧形追加は未採用。試行でEmlisに「行動が感情を支えている」という根拠のないsupport断定が新たに生じたため、pair追加を撤去して従来の保留を維持した。この欠落とsupport説明の修正を一体の残件とする。Analysis358 tests／2799 subtests、共有限定134＋current identity1成功、8全文/RN model一致、保存再読とEmlis6全文を確認。実DB/本人実機/商品受入れは未確認。詳細は06/API handoff末尾u179。

**u178 明示SELFの単独過去感情（2026-10-08 JST・未配置）**：この節の従来の単独感情保留を、完全な本人主語（私/僕/ぼく/俺/おれ/わたし/自分は、既存主語読点可）＋既存5有限形に限り更新する。memo単独span・全文境界・explicit/current-input claim・required/should、current_user/positive、安心はvalue/value/fact、他形はreaction/feeling/feeling、positive_change/current_change等の共有witnessを照合する。fragment/range/thread/dependency付き核は保留。pastは全文有限形から確定し、共有current_inputを現在時制にせず、actor既定値から主語省略をSELFにしない。元のscalar/UTF-8/hash/source_partsとPAST_FEELING/feeling/pastを保持する。

この完全SELF感情の証拠IDを、既存の同一field・隣接・明示「その後／それから」・後続fact/pastによる順序起点へ追加する。未知文・希望・別source・撤回/訂正を橋渡しせず、原因や改善を補わない。句点/改行/semicolon等の直後に「わけではない／と思う／とは言えない」等の依存接尾が続くときは、新しい単独許可だけを保留して未解析hostを切り捨てない。これは任意の後文による訂正の一般理解ではない。主語省略、落ち着きました等の未認定形、否定/程度修飾、夢/伝聞等の既存境界は維持する。

Analysis355 tests／2685 subtests PASS、7合成全文と最終実RN model一致、実保存service＋合成RPCの再生成なし再読を確認。公開契約/共有owner変更0、未配置・実DB/本人実機/商品受入れ未確認。詳細は06/API handoff末尾u178。

**u177 感情末尾の後続順序（2026-10-08 JST・未配置）**：u176の後続接続条件へ、既存完全pair内の末尾PAST_FEELING/feeling/pastを追加する。非撤回・両端fragment受理・全文終端一致の下で、その証拠IDだけを感情の起点として認め、次の完全fact/past節に同一fieldの「その後／それから」と文末区切りだけの隣接根拠がある場合に接続する。感情をfactへ変換せず、SELF/UNSPECIFIED、内部3証拠/後続2証拠を保持する。単独感情・未認定活用・他者・推量・未解析介在・別source・撤回/訂正への橋渡しはしない。原因や改善を補わない。

u176 §3.8のPAST_FEELING保留は本範囲で更新し、複合文への前方接続は未対応を維持。既存保存結果の再生成や公開契約変更はしない。Analysis349 tests／2417 subtests PASS、7合成全文と実RN model一致、実保存service＋合成RPCで再生成なし再読を確認。未配置・実DB/本人実機/商品受入れ未確認。詳細は06/API handoff末尾u177。

既存の共有action/change完全pairを消費する同じcompiler/realizer内で、右端の安心した/安心しました・落ち着いた・嬉しかった/うれしかったを有限形として解釈する。明示本人主語はSELF、省略主語はUNSPECIFIEDを保つ。Analysisの結果型はPAST_FEELING/feeling/past。共有側で安心はfact、他3lemmaはfeelingとなるwitnessを正確に照合し、一律factへ変更しない。

元全文2核・required relation・exact範囲・明示接続の条件を維持する。safeラベルは型から「〜（記録された気持ち）」と再構成し、本人の実行、改善/悪化評価、原因へ昇格しない。te形の実行表示は同一source/field/spanの自身の順序線と右端過去結果・元全文証拠が必要。PAST_FEELINGは既存結果nodeへ投影する内部型で、公開DTO/DB/RN契約へfieldを追加しない。

補足全文、全文引用訂正/撤回、反復episode、保存後の再生成なしを既存経路で維持。共有未認定形（ほっとした/落ち着きました）、程度修飾、否定、夢/伝聞/推測、単独感情、たら/3節はこの解釈を許可しない。関連116検査・6合成出力の既存RN本文一致を確認。一般感情理解・商品受入れ・稼働配置は未完了。

### 3.11 u110 明示された本人の過去の所在

既存compiler/realizerで「私/僕/わたし/自分は＋既存名詞句＋に＋いた/いました/いなかった/いませんでした」の完全節だけをSCENEへ接続する。内部scene_state=PAST_PRESENCE、actor=SELF、modality=fact、time=pastを保つ。共有側はrequired/explicit/current_input scope、memo単独span、event predicate/current_user/fact、肯定neutralまたは否定negative、past/current_input時制が必要。fragment/range/dependency付き核は対象外。shared actor既定値やni格単独から所在を推論しない。pastは全文有限形から読む。

ledgerの全文span一致に加え、parser field上の前後が句点/改行/field端に接することを確認する。72字超の読点・固定長分割や関係prefixで切られた断片を、夢/修飾から独立した事実にしない。全文訂正時のparser viewは既存の対象証明を継承し、証拠scalar/UTF-8は原回答のまま保つ。

表示は「職場にいた／いなかった（記録された場面）」等を型から再構成。行動・勤務・所属・役割・因果は補わない。後続する本人過去行動の「その後/それから」は既存明示順序の条件だけで接続する。通常補足の完全解釈、同じ所在の反対極性の保留、全文訂正/撤回、独立記録件数、保存後の再生成なしを維持する。公開DTO/DB/RNに内部型を追加しない。

今日/昨日/その後付き所在、現在/未来/願望、他者/疑問名詞/夢/引用/伝聞/推測/未解釈修飾、memo_actionは対象外。ROLEは未実装。関連124検査・305 subtests、6合成本文の既存RN一致を確認。一般場面理解・商品受入れ・稼働配置は未完了。

### 3.12 u111 明示された本人の過去の担当

**u173共有側補正（2026-10-08 JST・未配置）**：過去所在（§3.11）と担当の完全名詞修飾「難しい」を、独立した難しさ/制約と区別する。既存共有Planのkind選択とoperator生成で同じ判定を使い、完全名詞＋に＋過去所在5形、または完全名詞＋を＋過去担当5形だけはconstraintへ分類しない。難しくない等の別形、無理/制約/限界、独立述語、未閉包・格違いは従来判定を維持。Analysisの原文・主体・極性・時点・帰属条件は緩めず、修飾を削除したり遂行能力/負担へ変換したりしない。旧「難しいイベント企画を担当した」の保留期待1件を、今回回復した完全なROLE・対象・肯定過去の確認へ更新。最終422限定検査PASS、合成Analysis9全文と実RN表示model一致、保存再読/Emlis5全文確認。未配置・実DB/実機/商品受入れ未確認。詳細はAPI handoff/06末尾u173。



既存compiler/realizerで「私/僕/わたし/自分は＋既存名詞句＋を＋担当した/担当しました/担当しなかった/担当しませんでした」を完全解釈し、内部role_state=PAST_RESPONSIBILITY、SELF/fact/pastと正負をROLEへ投影する。担当関係は述語が根拠であり、名詞の職業/肩書き分類表や「私はNです」から推測しない。safe表示は「〜を担当した／担当しなかった（記録された担当）」で、恒久身分・能力・責任感・担当対象の実行完了を補わない。

u110の共有generic event witnessと文境界処理を共通化。explicit/current_input claim scope、memo単独span、event predicate/current_user/fact、対応する極性、past/current_input時制、fragment/dependencyなし、完全な本人有限節と元scalar/UTF-8証拠が必要。ROLEだけretention=required/shouldを許可する。共有保持ownerは4節以上で普通の明示本文をshouldへ下げており、grounding/claim scope/certaintyとは独立している。共有retentionを書き換えず、optional断片は拒否し、SCENEのrequired条件も変えない。

場面/役割/考え/行動/結果を同じ記録から残しても、段階の順序を自動生成しない。後続「その後/それから＋本人過去行動」や既存action/change pairだけが既存の明示順序へ接続する。補足全文・同じ担当の反対極性保留・全文訂正/撤回・独立記録件数・正負別node・保存後の同一文章/図を維持。内部型はDB/公開DTO/RNへ追加しない。

前置時点、現在/未来/願望/可能、他者/疑問/引用/伝聞/推測/夢/未解釈修飾、memo_actionは対象外。「記録を担当した」のような名詞keyword由来のshared actionも今回保留。関連129検査・359 subtests、6合成本文の既存RN一致を確認。一般ROLE理解、注記/比較/IF、商品受入れと稼働配置は未完了。


**u170限定更新（2026-10-08 JST・未配置）**：上記u111の「記録を担当した」保留は当時の状態。既存の完全なPAST_RESPONSIBILITYについてのみ、共有kind/predicate_kindがaction/actionでoperator:actionを持つ一貫した根拠も受理する。名詞の記録/メモに由来する共有分類差で本人過去担当を落とさない。全節/原文証拠、explicit/current_input claim、required/should、memo単独span、current_user/fact、対応極性、past/current_input、fragment/dependency拒否と帰属境界は維持。ROLEは「担当する」から作り、shared performed_actionを担当対象の実行完了へ投影しない。SCENEのevent/event条件は不変。既存の読点/相対日/属格対象・更新/比較/保存にも同じ限定修正を適用し、旧保留4期待をpositiveへ変更。最終Analysis330 tests／2176 subtests、合成9全文と実RN表示model一致。一般ROLE理解・実機・商品受入れの完了ではない。詳細はAPI handoff/06末尾u170。


**u172共有側補正（2026-10-08 JST・未配置）**：完全名詞＋を＋既存過去担当5形で閉じる場合、名詞修飾の良いは独立valueへ、名詞の記録/メモ等はactionへ分類しない。共有Planのkindとoperatorを同じ判定に揃え、memoの担当はevent/event・肯定neutral/否定negative・action/performed_actionなしで保持する。u170のaction分類の説明は当時の状態であり今回この限定範囲を更新。Analysis専用sourceの根拠条件は変更0、u170のcoherent action受理と改変拒否検査も保持する。実書字/独立value/未閉包hostとmemo_actionの既存条件は不変。最終392限定検査、合成Analysis9全文と実RN model一致、Emlis5全文確認。担当の意味を作業実行に置換しない。詳細はAPI handoff/06末尾u172。


### 3.13 u112 同じ原入力内の肯定・否定と未確定な機会

既存のconflict_badges契約へ、同じ原入力source/field/相対日にある、完全命題が同じSELF過去factの正負を接続する。対象は既存SCENE/ROLE/ACTION_OR_NONACTION。元の記録を同じ機会だと断定せず、真偽を選ばず、両nodeを対象とした未確定表示にする。別record/field/day/対象、明示順序参加、接続語、従属形、願望/認識は除外する。通常補足の正負不一致は従来どおり保留し、引用訂正/撤回の除外を比較より先に適用する。

ObservedConflictはtarget_refs・exact evidence_refs・閉じたreasonを持つAnalysis内部型。private保存は証拠位置とhash等のallowlistだけで、原文/名詞/propositionを加えない。safe DTOは既存conflict_ref/target_refs/visible_labelだけ。本文は同じDTOから組み、既存RNと一致させる。保存validatorは非空badgeの形・2対象・重複・表示文を確認し、旧空badgeの読取時再生成は行わない。DB/DTO/RN契約変更なし。

135検査・379 subtestsと既存RN11検査PASS、6合成出力の同じ本文/identity/順序/badge件数を確認。Auth/DB I/Oは合成で、今回の修正版は未配置。§3.2のconflict未接続をこの限定範囲で更新する。一般的矛盾・注記・期間比較・IFの完成ではない。

### 3.14 u113 希望と明示された現在負荷の非連続注記

§8のSOURCE_EXPLICIT_ANNOTATIONを最小範囲で接続。既存願望grammarのSELF/current/positive/wishと、明示SELFのつらい/苦しい（です形含む）が一文で対比される場合に限る。shared exact2、finite contrast feeling、contrast relation、元文の完全境界と接続語を照合する。negative極性だけで負荷を推測しない。負荷をroute node/順序edge/因果へせず、対象の希望nodeにBURDENを付ける。

Analysis内部ObservedAnnotationは対象、原文両端と対比全文の3 evidence、SOURCE_EXPLICIT_ANNOTATION、原因/継続期間の未確定、禁止昇格、更新refを保持する。同一対象/同一述語のbadgeは集約するが各source証拠を残す。型付き負荷核だけを消費し、他の未知scopeを消さない。通常補足の全文coverageと全文訂正/撤回へ同じ完全pair証明を使う。撤回されたsourceだけを除外し、別記録の注記を消さない。

safe DTOは既存annotation_ref/target_ref/kind/visible_labelのみ。原節/述語/対象/3証拠を照合して表示文を再構成し、既存RNと同じ順で本文へ含める。private保存はraw/source_labels/predicate_lemmaを含めない。保存validatorはBURDEN/既存thought対象/閉じた表示文/重複/shapeを確認し、旧空注記も読取時再生成しない。DB/DTO/RN契約変更なし。

関連143検査・447 subtests、既存RN11、6合成本文/identity/注記target一致。Auth/DBは合成、未配置。PROTECTIVE・解釈仮説・一般の負荷理解・期間比較・IFは対象外。複数記録で重複する既存未確定表示は別の具体的改善候補として残す。

### 3.15 u114 同一未確定表示の期間集約

**u185限定表示更新（2026-10-09 JST・未配置）**：以下u114のscope完全一致だけの表示集約を、既存の通常不足段階に限り拡張する。同一の順序付きbetween_node_refs・NOT_ESTABLISHED_FROM_SOURCE・NODE_KINDSの複数scopeを、初出gap_ref/表示位置に「確定していない項目：場面、考え・注意。」のように全項目を列挙してまとめる。複数記録から別々の不足が来る場合もあるため、同一記録で全項目が同時に欠けたと断定しない。単一scopeは旧文面を保持。別対象/対象順/理由、SOURCE_SCOPE、ROUTE_CONNECTIONはこの束ねへ入れず、従来の完全一致dedupeだけを継承する。private全gap・graph・証拠・訂正/撤回・比較意味・DTO形・保存readは変更しない。新生成のprivate/safe projectionのみへ適用し、旧保存本文/identityを再生成しない。実例の訂正後6→5行、撤回後5→3行、同じ希望の2記録4→1行（private8gap維持）。最終集合374 tests／3103 subtests成功、生成8＋旧保存1全文と実RN表示model一致、訂正/撤回後の実service＋合成RPC保存再読を確認。実DB/実機/正式商品受入れ未確認。詳細は06/API handoff末尾u185。

**u171表示補正（2026-10-08 JST・未配置）**：ROUTE_CONNECTIONのうちEXPLICIT_PREDECESSOR_NOT_ESTABLISHEDは「この記述がどの内容に続くのかは、この記録からは確定していません。」と表示する。二つの内容の順序不明を表すONLY_EXPLICIT_ORDER_IS_SHOWNとは別の不明点として保持し、統合/削除しない。対象・ID・順序・重複判定・private graph・期間比較は変更0。新生成時のprivate/safe表示だけに適用し、既存の保存済み文面を再生成/書換えしない。最終Analysis333 tests／2185 subtests、合成6全文と実RN表示model一致。実DB/実機/商品受入れ未確認。

同じnodeへ集約された複数記録から、対象/不足範囲/理由が同じ未確定項目を繰り返し表示しない。ObservedGraphとprivate保存は全gapを保ち、生成時のprivate/safe projectionだけで順序付きbetween_node_refs・missing_scope・reason_codeの完全一致を初出gap_refへまとめる。ラベルだけのdedupeは禁止を維持し、別対象・別理由・対象順の差を消さない。

safe DTOの構造、文章/図の単一artifact、元の証拠と記録件数を変更しない。_text_from_visualや保存readへこの集約を適用しないため、旧保存artifactは旧本文/DTO/identityのまま読める。欠番のあるgap_refは既存API/RN contract内。原graphの再解釈、旧保存の書換えは行わない。

2記録の同じ希望でvisible8→4/private8保持を確認。別対象/未読内容、理由/対象順、新規保存再読取、旧保存互換を含め関連148検査・447 subtests、既存RN11 PASS。新規3＋旧保存形式1の本文/identity/unknown対象をRNと照合。Auth/DBは合成、修正版未配置。§3.14で残した重複表示の不足をこの範囲で解消する。

### 3.16 u115 明示された現在の保護意向

明示SELF（私/僕/わたし/自分）は＋既存名詞句＋を＋守りたい/守りたいですを全文解析する。共有explicit/current-input/requiredまたはshould、wish nucleus、current_user/positive/wish/current_inputとoperator:wishを要求。共有predicate_kindはwish、または名詞「気持ち」等でoperator:feelingも存在するfeelingに限定する。文の一部、他者発言/伝聞/夢の未解決な帰属、否定/過去/推測/未解釈修飾/複文、memo_actionからこの意向を作らない。共有意味ownerや一般の守る活用文法は変更しない。

希望nodeと同じ全文証拠でPROTECTIVE / SOURCE_EXPLICIT_ANNOTATIONを作り、対象別に集約して全記録と更新refを保持する。原文にない保護成果、他の行動の動機、原因、性格、診断、route順序へ変換しない。通常補足と完全引用訂正/撤回は既存のsource更新を通し、撤回された原spanを再利用しない。

safe表示は対象nodeを「家族を守ることへの希望」等、注記を「守りたいという意向の記録です。実際に守れているかは確定していません。」とする。RN見出しは「守る対象」。realizerは対象の完全希望形・意味・同一全文証拠、保存validatorは希望対象と規定表示を照合する。既存4key annotation DTO、単一artifactの文章/図、private evidence分離、旧保存readを維持。別対象のBURDENとの共存は可能だが、一般的な保護行動や複文の保護意向の解釈は未実装。

関連156検査・509 subtests、RN12 PASS。6合成本文の全文読取とbackend/RN本文・identity・node順・注記target照合、実生成→合成RPC commit→再生成なしreadを確認。Auth/DB I/Oは合成、修正版未配置。一般の注記/期間比較/IFの完了や商品受入れへ換算しない。

### 3.17 u116 同じ条件の二期間を比較する開発preview（当時の履歴）

内部AnalysisObservedMapRequestにoptional comparison_previous_requestを追加し、既存engine.generate入口で同じruntime/policyの現在/前期間を独立生成する。生成済み保存本文/DTOや旧policyのartifactを入力として再解釈しない。別owner、入れ子比較、不正/空/安全に表示できない前期間は拒否/UNAVAILABLE。現在artifactを初めて外へ返す前に§9.1のtyped PeriodComparisonをinline保持し、前artifactもprivate outcome.previous_artifactへ保持する。既存公開DTOへ前artifact ref/source locatorを流さない。

COMPARABLEはUTC正規化した等長の直前隣接半開区間に限定。長さ違い、逆順、重複、非隣接、同一included record identityの再使用はNOT_COMPARABLE・理由あり・change_claims0。changeは既存4kind、両artifact/source-set refと差分を支えるevidence IDを持つ。nodeは命題の対象/格/述語/型/極性/様相/時制/相対日・明示接続、edgeは方向付き順序または無方向共起、注記はkind/対象意味/述語、不一致は対象意味集合を比較する。ID、source位置、丁寧形、成立pastへ解決済みのte依存形、記録件数差そのものを差分にしない。

unknownは仮anchorや表示用の隣接pairから偽差分を作らず、不足scope/reasonの種類集合に限定する。明示先行欠落だけは実際にその記述へ結び付くため対象意味も比較する。原graphの対象/全証拠は保持し、未読内容全体や反復頻度を比較済みとはしない。差分なしの説明は「今回比較した記述内容では差分を検出していません」とし、本人の状態が不変とは言わない。差分ありも記録上の違いとし、改善/悪化/原因/達成へ変換しない。

ASTOR既存prepare_saved_analysis_observed_mapは任意の前期間boundsを同じauth/report_modeで読み、両source snapshotを既存recheckで再確認してからsafe本文/DTOを返す。これは認証付きread-only開発entryで、公開HTTP routeや保存writerを追加しない。RNは既存比較3keyの4kind/理由をカードと同一本文へ表示。NO_PREVIOUSでは旧本文を変えない。

関連166検査・541 subtests、RN13 PASS。両期間の原入力/補足/権限変化で結果を保留し、6合成本文のbackend/RN一致を確認。Auth/DB I/Oは合成、未配置。現在の保存guard/read/無効化は当該一期間だけを守るため、保存validatorのNO_PREVIOUS限定は維持する。比較の永続保存/API接続には前期間の訂正/削除/期限切れも反映する依存処理が必要であり、previewの二度読みで保存競合を閉じたとは扱わない。

### 3.18 u117 比較のimmutable保存と既存APIへの接続候補

既存analysis_observed_artifacts一表のまま、直前等長期間を内部導出するcomparison_snapshot RPCを追加。単一statementで両source集合を取得し、両guardを比較専用namespaceへ結合する。既存commitは元のREAD COMMITTED/auth→source table lock内で再確認、readは両期間の鮮度・tier・保持期限を確認し保存済本文を返す。無効化triggerは前期間の原入力/補足の追加・変更・削除も対象にする。旧単期guard/行/RPC署名/public DTOは維持する。

private-evidence.v2はcurrentのallowlisted graph/source_membersにcomparison_dependencyとtyped比較、previous_evidenceをinlineで加える。前artifact/source-set参照を同一行で解決でき、原文/命題/visible labelをprivateへ追加しない。current/previousの公開投影を混在させず、API/RNは既存比較3keyだけを扱う。空前期間はNO_PREVIOUSでも依存を保持し、後日追加で失効する。前期間に実記録があるが生成不能の場合は失敗を保つ。

前期間だけが保持期限外のときは明示comparison_eligible=falseとし、現在の単期分析を利用可能にする。保存済比較の期限切れはguard不一致で非表示。一般の認可/通信/生成エラーから単期へfallbackしない。等長計算はUTCに限定し、既存単期guardのsession timezone契約は変更しない。

serviceの比較生成flagはCOCOLON_ANALYSIS_PERIOD_COMPARISON_MODE、developmentだけ有効、既定off。新migration20261004041627は未適用で、稼働DB/API/端末への効果0。対応SQL→対応API→有効化の順で個別対象の判断が必要。flag offは新規比較生成の停止で、旧API版の比較read互換を保証しない。関連173検査・548 subtests、隔離PGlite58項目、RN13検査、3保存本文の一致を確認。live DBや独立同時接続での競合・実機の商品受入れは未検証。全file/責務はcurrent03 §4.23、実行記録は06/API handoff末尾u117。


### 3.19 u118 場面/担当に付く記述時点と明示接続

既存PAST_PRESENCE/PAST_RESPONSIBILITYの完全SELF過去節へ、単一の今日/昨日/その後/それからを接続する。解析入口とfragment witness入口を同じprefix保持関数へ揃え、全文の元source_partsを維持。TODAYの共有presentは記述日のwitnessとして限定許可し、有限形のpast/正負は不変。SCENE retention・ROLE required/shouldの既存条件を維持する。safeの場面/担当にも同じprefixを投影し、元の完全命題へ再照合する。

日語はsource-boundで、別sourceや後続節へ継承しない。日語だけで順序を作らず、既存の隣接完全節と明示接続からのみOBSERVED_ORDERへ接続。A→B→Aは3occurrence、訂正/撤回後の中間を橋渡ししない。開いた伝聞/夢や主語後の日語を名詞として誤採用する形は保留する。複数prefix/主語後日時/一般日時を新対応としない。

関連181検査・606 subtests、既存RN13検査、合成6本文の同一text/identity/node・edge順を確認。保存/再読取は実service＋合成Auth/DB I/O、実機未検証。新規path/共有owner/API/DTO/RN/SQL/依存変更0。u117の未適用SQL/対応API配置を完了とはしない。全file/責務はcurrent03 §4.24、実行記録は06/API handoff末尾u118。

### 3.20 2026-10-10 直前の文法拡張方針を撤回

Mashの18:19 JSTの訂正により、直前に追加した行動欄の省略主語・仮名反復過去形の分岐を撤回した。API `4bb37a0afdc020576b0c1e33fa454674fd5b36c7` は配置候補ではない。compiler/realizerと専用vertical検査を直前の631c状態へ戻し、生成条件を緩めない。旧検証結果はAPI運用記録§37の経緯としてのみ保持する。

### 3.21 2026-10-10 分析に必要な入力不足の正常な待ち状態

既存engineがsource freezeとgraph compileを終えた後、現在期間のnodeが0件で `UNAVAILABLE`／`analysis_observed_route_not_established`／artifactなしを返した場合だけ、保存serviceは「まだ分析を表示できる情報がない」状態として扱う。件数・文字数の新しい閾値を設けず、分析要素を補って生成しない。

latest/月次ensureはHTTP200・status=ok・reason=insufficient_input・skip_reason=analysis_insufficient_input、refreshed/has_visible_content/history_saved=false、本文/meta/title/生成時刻nullを返す。保存commit・未完成map・不足案内のDB保存は行わない。既存の正常空期間、ensure=false/read_onlyの保存不在はno_visible_contentを維持する。内部処理/前期比較/無効source/権限/通信・保存障害は情報不足へ変換しない。force再生成の不足で古い結果をfallback表示しない。

RNの既存わたしマップ画面は、整合した不足状態だけに「入力情報が少ないため、まだ分析を表示できません。」を通常表示する。分析renderer/出力/既読登録を呼ばず、後日の成立結果へ通常更新できる。HTTP失敗や矛盾したDTOをこの文言で隠さない。今回の変更は保存schema・共有意味作者・語彙を変えず、既存API値と画面分岐の追加に限定する。検証と指定配置・nativeビルドはAPI運用記録§38。


### 3.22 u192 名詞内部の相手・場所との関係を保つ過去行動

「同僚からの資料を調べた」「家族への手紙を書いた」等について、既存共有意味根拠を持つ明示SELFの完全な過去事実節をAnalysisへ接続する。名詞内部のからの/への/との/でのは一つの対象の一部として意味identityと原文に残し、別の相手・場所の項へ読み替えない。否定を保持し、対象の方向が異なれば同じnodeに集約しない。同じ期間の意味一致は既存方式で集約し、順序は元記録に明記された範囲だけ、共起は無方向のままとする。

過去事実以外の希望/認識内容/te依存節、未解釈の時点・範囲、疑問、他者の発言・否認等は拡張対象外。新規に読める過去節にも前後の帰属/否認確認を適用する。runtime owner/API/DTO/DB/RNは追加しない。新規検査fileの責務はcurrent Analysis §4.25、実行証拠は06/API handoff u192を参照。元の28日例の未対応と全体ルートUI、本人生成→保存再表示は未完了。

### 3.23 u193 明示順序の後にある本人の過去感情を保持

既存の有限過去感情が「その後／それから」付きの単独本人節でも欠落しないよう、完全なSELF主語・有限形・共有根拠と原文座標を保持する。日語との複合、主体省略、他者、引用・伝聞・否認、compound右端内の接続語追加は新たに解釈しない。順序線の右端に使えるのは、既存の全文/同一field/隣接/時制/撤回条件を満たす過去感情だけ。接続語があっても相手の節が確定しなければ接続先不明を表示し、原因・支援・改善を推定しない。

共有の3丁寧形の肯定根拠は同じ二接続語と完全SELF節に限定し、先行話者・後続の明示話者/否認とsource bytesを確認する。既存Emlis品質gate、語彙全体、主体推定を広げない。本文と図は同一命題から接続語・肯否定を表示し、訂正/撤回後に古い線を復活させない。実行証拠は06/API handoff u193。STRUCTURE_MAP_DELTA_NONE。

### 3.24 u194 対象を明記した本人の過去決定を保持

「私は同僚と分担を決めた」等の完全SELF節に対して、決めた/決めました/決めなかった/決めなかったです/決めませんでしたの5形と、原文にある「を」対象を解析する。肯定は共有performed-actionと過去、否定は共有action/negationと完全な過去有限形を要求する。required/shouldを同じ意味根拠として扱い、後半の記述を表示優先度だけで落とさない。既存の今日/昨日・順序・名詞内部の関係を保持し、別fieldの先行話者も両方向に確認する。

既存9動詞の希望/認知内容/te inventoryは増やさず、決定のcompound、準備相、主体省略、未閉包hostは保留する。明示隣接順序・訂正/撤回・集約・比較・保存は既存ownerで処理し、決定の実行を達成、改善または相手との合意へ昇格しない。製品変更はAnalysis intent_compiler.pyだけ。STRUCTURE_MAP_DELTA_NONE。実行証拠と未対応の主語後「昨日、分担」・否定決定後の感情witnessは06/API handoff u194。本人実機・全体ルートUI・商品受入れは別残件。

### 3.25 u195 明示本人の過去準備を通常決定と区別して保持

既存Analysis compilerの過去決定inventoryへ「決めておいた／決めておきました／決めておかなかった／決めておかなかったです／決めておきませんでした」を追加。lemmaを「決めておく」とし、準備相を本文と意味identityに保持する。単なる「決める」と同一化せず、準備をしなかったことから決定自体の不存在を推定しない。完全SELF・を対象・共有行動/否定根拠・原文全文・帰属/否認を既存境界で検証する。compound、意図、希望、推量、主語省略、副詞の新解釈へ拡大しない。

調べた→決めておいた→安心したの同入力は2node/0edgeから3node/2edge、6節例は4node/2edgeから6node/5edgeとなった。期間比較では通常決定との違いを保持し、訂正/撤回後の古いnode/線を復活させない。分析4suite 421 tests／4149 subtests PASS、合成10例の前後全文比較、生成8例と実RN表示modelの全文一致、実service＋合成RPCの保存→再生成なし再読を確認。共有owner/realizer/API/DTO/DB/RN/製品依存は変更0、STRUCTURE_MAP_DELTA_NONE。主語省略等の元28日例・全体ルートUI・本人実機・商品受入れは残件。詳細は06/API handoff末尾u195。

### 3.26 u196 日付後の複合名詞と暦接尾辞の境界（2026-10-11・未配置）

「私は昨日、分担を決めておいた」「私は昨日、分室にいた」「私は今日、分類を続けたい」の先頭名詞を、日付接尾辞の「分」と取り違えない。既存compilerの行動/希望と場面/担当で同じ判定を共用し、区切りあり・一致が分だけ・後続漢字/カタカナを持つ完全名詞に限定する。既存全文文法、SELF、日付、肯否定、準備相、各node型と原文座標は維持する。無区切り/分単独/分の/朝/午前/以前等は従来の保留を維持する。

日付を解釈できても話者が本人とは限らないため、日付付き同名詞には既存の前後hostと別field帰属判定を適用する。前置き日付も同じ保護対象。希望を実行済みへ変換せず、後続へ日付を継承せず、未読文/別記録/訂正/撤回を越える順序を作らない。新しいsubject推定、API/DTO/DB/RN契約は追加しない。

最終4suite 426 tests／4263 subtests PASS。合成12例の実出力比較、生成9全文の実RN表示model一致、実service＋合成RPCで4ルートの保存後再生成禁止readを確認。詳細は06/API handoff末尾u196。STRUCTURE_MAP_DELTA_NONE。未配置・本人実機未確認・商品受入れ未完了。主語省略/副詞と全体ルートUIは未対応であり、本修正を実機確認の新しい前提にしない。

### 3.27 u197 主語未確定の決定と書かれた修飾の保持（2026-10-11・未配置）

既存Analysisの過去決定/準備形と完全な「を」対象を再利用し、主語省略時だけactor=UNSPECIFIEDとして内容を保持する。共有frameのcurrent_user既定値を本人の証拠にしない。明示SELFは従来どおり区別し、希望/能力/義務/推量/他者の報告/否認や未対応形を完了行動へ変換しない。全文有限節、共有performed/否定witness、原文座標、前後/別fieldの帰属判定を維持する。

「今回は」「事前に」を既存private propositionのwritten_modifiersに保持し、意味identityとsafe labelへ反映する。今回は日付に変換せず、事前にから関係先や因果を作らない。主体未確定なら「（誰の行動かは未確定）」と表示する。対象文は「今回は、事前に同僚と分担を決めておく（実行済み）（誰の行動かは未確定）」となる。新分岐で消費できない/重複した「事前に」を名詞項へ転用しない。

主体未確定の決定はevidenceごとに別nodeとして保持し、同じ人の反復や矛盾とみなさない。明示SELFでも「今回」はsource単位に分ける。期間比較は原文の意味を比較する既存keyを維持し、source/evidence IDを意味へ混入しない。書かれた順序だけを接続し、別field/別記録/未読内容/訂正や撤回を越える線を作らない。訂正後のactor/修飾/肯否定と保存後の文章/図の一致を確認する。

4suite 433 tests／4371 subtests PASS。実engineの合成12入力を前後比較し、生成10全文と実RN表示modelが一致。実service＋合成RPCの3ルートを保存し、再生成禁止readで同一本文/図を確認。詳細は06/API handoff末尾u197。STRUCTURE_MAP_DELTA_NONE：既存compiler/realizerの解釈・表現責務内で、公開DTO・保存schema・routeを追加しない。元28日/14記録全体と実機は再検証していない。一般的な主語省略行動・別修飾語順・全体ルートUI・本人生成→保存再表示・正式商品受入れは残件。

### 3.28 u198 完全な過去決定と報告の前置きの区別（2026-10-11・未配置）

「その後、私は同僚と分担を決めませんでした」の「の…でした」が共有の保守的な報告判定に一致し、後続の感情を落としていた。感情frameのvalue/current_inputは既存の許容形であり、それ自体が原因ではない。

Analysisの先行節判定では、既存の完全命題parserで明示SELF・過去決定/準備・fact/past・肯否定を確認できた節だけを報告導入から除外する。各節を独立に確認し、真の報告節と別fieldの話者は従来判定へ渡す。同じ判定を感情と後続決定へ適用する。未解釈名詞/時点、省略主体、他動詞、感情witness、原文座標、後続否認の扱いを拡大しない。

再現例は「調べた→決めなかった→安心した」の3node/2順序線を同一の文章/図へ保持する。不明な文を挟む場合は感情を残しつながりを補わない。訂正・撤回で古い感情と線を戻さず、保存再読でも再生成しない。

4suite 436 tests／4398 subtests成功、合成4全文の読解、実service＋合成RPC保存再読6ルートを確認。共有owner/公開契約/RN製品コードは変更せず、新規隔離CIだけをcurrent03 §4.26へ記載。共有の丁寧感情hostも通る「落ち着きました／嬉しかったです／うれしかったです」は今回の否定prefixに対して未修正。実機/正式商品受入れは未完了。06/API handoff u198参照。

### 3.29 u199 否定決定後の丁寧感情を共有hostで保持（2026-10-11・未配置）

u198のAnalysis内判定だけでは、共有の丁寧感情hostが同じprefixを再判定し、落ち着きました/嬉しかったです/うれしかったですを落としていた。共有Planの名詞報告検出分岐の内部で、任意の既存順序語1個＋明示SELFは＋完全名詞の格項1〜4個（を/に/で/と、重複なし・を必須）＋既存の否定決定/準備4形の全文一致を確認する。「の」名詞と各格項の「との」連体形1回までを許容し、一般否定語尾だけで報告を閉じない。

各先行節と別fieldを独立に判定するため、真の報告の前後に否定決定があっても感情を本人の事実へ昇格しない。後続否認・引用訂正/撤回・exact source/UTF-8/hash・既存の感情witnessは維持する。4形は決めませんでした/決めなかったです/決めておきませんでした/決めておかなかったですに限定し、日付・自由な副詞・省略主体・他動詞・からの/への/でのを追加しない。

調べた→否定決定→丁寧感情を3node/2順序線に保持し、unknownを挟むと感情は残し、未読区間をまたぐ線は作らない。Analysis4＋共有限定感情1suite 987 tests／4434 subtests PASS、current共有identity1成功。合成8例の前後と実RN表示modelを照合し、実service＋合成RPC保存再読6ルートを確認。共有owner1変更、STRUCTURE_MAP_DELTA_NONE。実DB/本人実機/正式商品受入れは未確認。06/API handoff u199参照。

### 3.30 u200 主語が書かれていない過去行動の保持（2026-10-11・未配置）

既存9動詞（書く/調べる/試す/見る/作る/残す/記録する/メモする/続ける）で、完全なを対象と過去肯否定が書かれた節を、actor=UNSPECIFIEDとして保持する。共有frameの既定current_userからSELFを推定せず、既存safe labelで「誰の行動かは未確定」を明示する。対象の内部関係、日付、原文証拠、肯否定を保持する。主体省略であることを理由に事実の内容全体を捨てず、主体が明示された節とは区別する。

新範囲は既存有限文法と共有explicit/fact/polarity・完全source境界を併用する。希望/非過去/認知/te複合文、自由副詞、今回/事前付き一般行動、を対象なしは対象外。未完主題「私は、」が改行/句点で分断された入力は、日/順序prefix付きも含め主体省略として採用しない。前後/両方向の別fieldの帰属、報告/夢/否認を保持する。省略否定行動をの…でしたの報告前置きと誤認するAnalysis内の判定だけを補修し、共有の丁寧感情判定へ拡張しない。

主体未確定の各occurrenceは集約せず、同一人物の反復/矛盾へ変換しない。明示された隣接順序、訂正/撤回、期間比較、保存再読は既存責任を再利用する。4suite447 tests／4529 subtests成功、合成8例の前後全文と実RN model一致、合成RPC保存再読4ルートを確認。STRUCTURE_MAP_DELTA_NONE、製品変更は既存compiler1だけ。実DB/実機/正式商品受入れは未確認。実行結果・既存期待の更新理由・残件は06/API handoff u200を参照。

### 3.31 u201 否定過去行動後の丁寧感情の保持（2026-10-11・未配置）

u200の省略主体の行動後でも、共有報告判定が「の…でした／です」を誤検出し、丁寧感情3形を落としていた。共有Planの既存名詞述語分岐だけで、既存9動詞・ませんでした/なかったです・完全なを対象と重複なしの独立格1〜4個・名詞内の/からの/への/との/での連結を持つ完全節を区別する。省略主体または明示SELF、任意その後/それから1個。これは先行節が報告を開始しないという判定であり、先行主体や後続感情の本人帰属を補完するものではない。

真の報告・他者・未完主題・前後/別field・訂正/撤回は従来どおり確認する。新しい日付/自由副詞/他動詞/主語省略の決定文法は追加せず、漢字名詞＋に等の既存格解析は維持。Analysis4suite451 tests/4558 subtests、共有対象76、owner identity1成功。合成8例の前後16本文と実RN、合成保存再読6ルートを照合。共有Plan1変更、STRUCTURE_MAP_DELTA_NONE。実行結果・共有Emlis影響・残件は06/API handoff u201を参照。

### 3.32 u202 日付付き否定行動後の本人丁寧感情（2026-10-11・未配置）

今日/昨日付きの完全な否定行動後で「の…でした」が報告と誤判定され、本人の丁寧感情3形だけ欠落していた。共有Planの通常否定行動分岐に、日→区切り→SELF、日→SELF、SELF→日→区切り、日→区切り→省略主体の4配置を追加。既存9動詞・否定2形・完全格項を維持し、日付は既存compilerだけで保持、感情へ日付/主体/原因を補わない。

日付重複/順序語混用・改行・他者・時刻/範囲・未解析時点/疑問名詞は新日分岐で保留する。SELFが日と対象を隔てる「朝の資料」、分担、明日の資料、今月号/今年度の完全名詞と、日付なしの既存文法は維持。訂正/撤回・真の報告・別fieldは既存帰属条件を通す。最終Analysis4suite455 tests/4628 subtests、共有対象49、owner identity1成功。前後16分析本文/実RN・合成保存再読9ルート・共有Emlis前後6全文を確認。共有Plan1変更、STRUCTURE_MAP_DELTA_NONE。日付付き決定等の残件・実出力・反映結果は06/API handoff u202参照。

## 3.33 u203 日付付き否定決定・準備後の本人感情（2026-10-11・未配置）

共有Planの報告判定が、日付付き決定の「の…でした」を話の紹介と誤認していた。既存の本人否定決定・準備4形に今日/昨日の3配置（day→SELF、day→区切り→SELF、SELF→day→区切り）を追加し、u202の日境界/未解析名詞判定を共用する。明示SELF、完全格項、否定、決める/決めておくの区別を保持し、後続の丁寧感情3形へ日付/原因/主体を補わない。

省略主体の決定・他者・改行・重複日語/順序混用・真の報告・未解析時刻/範囲/疑問名詞は保留。完全名詞の分担、明日の分担、今月号等は維持。通常行動と日付なし決定の文法は不変。Analysis compiler/realizer/API/DTO/DB/RN製品変更0、共有Plan1のみの製品補修、STRUCTURE_MAP_DELTA_NONE。

正常3例は1node/0edge→2node/1edge、不明文/別fieldは感情を保持して線を補わない。前後12生成全文と実RN表示model、実service＋合成RPC保存再読6ルート、Emlis前後6全文を確認。限定58 tests/89 subtestsと共有identity1成功。最終回帰・CI・remote照合と未完了範囲は06/API handoff u203参照。未配置・実DB/本人実機・正式商品受入れ未確認。

## 3.34 u204 省略主体の否定決定・準備後の本人感情（2026-10-11・未配置）

共有の報告判定が、完全な省略主体決定の「の…でした」を報告前置きと誤認し、後続の明示SELF感情（丁寧3形・常体安心した）を落としていた。既存SELF分岐を変えず、prefixなし/その後/それから/今日昨日＋区切り、既存否定4形、完全格項1〜4個・を必須・格重複なしの省略決定分岐を追加。新分岐では日付なしでも既存名詞検査を適用し、未解析時点/疑問名詞・日語重複/区切り不足・時刻/範囲・真の報告を保留する。

先行決定はUNSPECIFIEDと否定/準備相/日付を保持し、後続の明示本人感情へactor/day/causeを継承しない。未知区間/別fieldを越す線を作らず、報告・他者・感情の主語省略・訂正/撤回を維持する。Analysisは既存共有fallbackを利用でき、compiler/realizer/API/DTO/DB/RN製品変更0。STRUCTURE_MAP_DELTA_NONE。

実engine合成11入力の前後18生成全文と実RN表示model、実service＋合成RPCの保存再読4ルート、共有Emlis前後6全文を確認。対象65 tests／91 subtests、共有identity1成功。最終回帰・CI・remote照合、既存1020probe同値と残件は06/API handoff u204を参照。未配置・実DB/本人実機・正式商品受入れ未確認。

## 3.35 u205 関係を含む本人の書字後の感情（2026-10-11・未配置）

「私は家族への手紙を書いた。その後、私は落ち着きました」の後半を報告内容として保留していた共有判定を補修。既存の単純名詞書字分岐は保持し、明示SELF＋目的語内「への／との／での」＋書いた/書きましたの完全一致を追加する。任意の単純場所/媒体1項は目的語の前後に置ける。新分岐の全名詞segmentで既存の未解析時点/疑問名詞検査を行い、裸の「の／からの」、場所/媒体内の関係、日付/順序prefix、主体省略、他者、複数場所、報告/引用/説明/指示語へ広げない。

名詞内関係・SELF・原文・独立した後続感情と現在未完了の根拠を保持する。順序は原因へ変えず、未知区間/別fieldを橋渡ししない。訂正/撤回後と保存再読でも本文/図/identityを維持。Analysisは既存共有fallbackを使用し、compiler/realizer/API/DTO/DB/RN製品変更0。STRUCTURE_MAP_DELTA_NONE。

実engine合成13入力の前後22生成全文と実RN表示model、実service＋合成RPCの保存再読4ルート、Emlis前後6全文を確認。対象76 tests／100 subtests、共有identity1成功。Emlisの追加汎用文は新保持の感情を対象とする必須Moveのため維持し、反復は既存Receptionの残件とする。最終回帰・CI・remote照合、旧364probe同値と残件は06/API handoff u205を参照。未配置・実DB/本人実機・正式商品受入れ未確認。

## 3.36 u206 順序語付きの本人書字後の感情（2026-10-11・未配置）

共有Planの `_source_prefix_opens_report` が「その後、私は家族への手紙を書いた」を報告前置きと誤認し、後続の明示本人感情が欠ける原因を修正した。書字の完全一致判定内だけで「その後／それから」1個を区別する。単純名詞または目的語内の「への／との／での」、書いた/書きました、明示SELF、単純な場所/媒体の前後1項という既存境界を使用し、新受理の単純名詞にも未解析日付/疑問名詞検査を適用する。prefixなしの既存単純分岐・旧completed fallback・source座標は保持する。

Analysis compiler/realizerを変えず、通常例は場面→書字→感情の3node/2順序線になる。未知文/別fieldを越す接続や、感情への主体/日付/原因補完はしない。重複順序語/日付混用/主体省略/他者/報告/裸の属格/二重場所等は保留。u205の順序付き書字1拒否fixtureは肯定側へ移し、16境界例を追加した。

実engine合成11入力の前後16生成全文と実RN表示model、実service＋合成RPC保存再読2ルート、Emlis前後6全文を確認。対象103 tests／131 subtestsと共有identity1成功。Emlisの追加1文は明記された感情への応答であり、既存の汎用Reception品質は未解消。最終CI・remote照合・範囲と残件は06/API handoff u206。STRUCTURE_MAP_DELTA_NONE。未配置・実DB/本人実機・正式商品受入れ未確認。

## 3.37 u207 日付付きの本人書字後の感情（2026-10-11・未配置）

共有Planの `_source_prefix_opens_report` が、今日/昨日付きの完全な本人書字を報告前置きと誤認し、後続感情を落とす原因を修正した。明示SELFの「は」と日語3配置（日→SELF直結、日→区切り→SELF、SELF→日→区切り）を、書字判定内だけで区別する。後置日の区切りは必須で、空白等の後戻りによる未解析時点の受理を禁止する。既存の単純/関係付き目的語・場所/媒体1項・書いた/書きましたと未解析名詞検査を使用し、順序語混用・重複日付・主体省略/他者・裸属格・報告等は広げない。

Analysis compiler/realizerを変えず、行動の日付/SELF/原文と感情の独立した根拠を保持する。日付を感情へ継承せず、明示順序だけを線にする。未知文/別fieldの橋渡し、場面から行動への未記載の順序や原因を補わない。旧単純書字/順序付き書字/completed fallbackは保持する。

合成Analysis13入力の前後20生成全文と実RN表示model、実service＋合成RPC保存再読3ルート、Emlis前後6全文を確認。対象139 tests／187 subtests、共有identity1成功。u205の日付付き書字1拒否fixtureは肯定側へ移し、日付境界/報告等26例を追加。最終CI・反映・残件は06/API handoff u207。STRUCTURE_MAP_DELTA_NONE。未配置・実DB/本人実機・正式商品受入れ未確認。

## 3.38 u208 主語省略の書字後の本人感情（2026-10-11・未配置）

共有Planの `_source_prefix_opens_report` が「家族への手紙を書いた」等の完全な主語省略書字を報告前置きと誤認し、後続の明示SELF感情を落とす原因を修正した。既存書字の主語を任意にし、prefixなし/その後/それから/今日昨日＋区切り、単純名詞/目的語内の「への／との／での」、書いた/書きました、単純な場所/媒体1項に限定する。新受理の省略形には既存名詞検査を適用し、未解析時点/疑問名詞を取り込まない。日付付き明示SELFは従来の「は」の範囲を保持する。

書字のactorはUNSPECIFIED、後続感情は独立した明示SELFとして保持し、日付/actor/原因を継承しない。未知文/別fieldを越す接続や別記録の不明行為者の統合を禁止し、不完全topic、報告/他者/否認/訂正/撤回、日付と順序語の混用等の境界を保持する。Analysis compiler/realizer/API/DTO/DB/RN製品変更0。STRUCTURE_MAP_DELTA_NONE。

合成Analysis12入力の前後16生成全文と実RN表示model、実service＋合成RPC保存再読3ルート、Emlis前後6全文を確認。対象177 tests／275 subtests、共有identity1成功。旧拒否5例を意図した肯定側へ移し、肯定3例と拒否32例を追加。日付付き省略分岐が「私が／私も」まで通すreview指摘を修正済み。最終CI・remote照合・実装経緯・残件は06/API handoff u208。未配置・実DB/本人実機・正式商品受入れ未確認。

## 3.39 u209 関係を含む場所・媒体での書字後の本人感情（2026-10-11・未配置）

「私は家族との会議でメモを書いた」等を報告前置きと誤認し、後続の明示SELF感情を落とす原因を共有Plan `_source_prefix_opens_report` 内で修正した。既存fallbackの名詞パターンを共通化し、「への／との／での」を目的語だけでなく、その前後いずれか1個の場所・媒体でも保持する。旧単純書字分岐、whole-clause完全一致、二重場所の禁止、全名詞の報告/未解析時点/疑問語検査、actor/日付/順序語の既存制限は維持する。

省略書字actorはUNSPECIFIED、後続感情は独立した明示SELFのまま、日付/actor/原因を継承しない。未知文/別fieldを越す順序接続を追加せず、真の報告/他者/否認/訂正/撤回を保持。Analysis compiler/realizer/API/DTO/DB/RN製品変更0、STRUCTURE_MAP_DELTA_NONE。

合成Analysis12入力の前後20全文と実RN表示model、実service＋合成RPC保存再読3ルート、Emlis前後6全文を確認。対象205 tests／331 subtests、共有identity1成功。共有初回受領に肯定7例・拒否18例を追加し、旧拒否期待を弱めていない。同環境read-only補助reviewで具体的blocking findingなし。最終回帰/CI・remote照合・残件は06/API handoff u209。未配置・稼働DB/本人実機・正式商品受入れ未確認。

## 3.40 u210 明示本人が自身の考え等を書いた後の感情（2026-10-11・未配置）

「私は自分の考えを書いた」の後続本人感情が落ちる原因を、共有Plan `_source_prefix_opens_report` のwriting fallback内で修正。明示SELFの書き手がいる場合に限り、目的語と、任意で付く前後どちらか1個の場所・媒体の先頭へ `私／僕／自分／俺＋の` を認める。名詞本体と関係は既存の有限文法を再利用し、所有prefixを除いた本体にも未解析時点/疑問語検査を適用。whole-clause完全一致・一項制限・報告語検査を保持する。

原文の所有表現、行動の日付、後続感情の独立したSELF/肯否定を保持。新範囲で主語省略、仮名所有代名詞、他者所有、一般の「の／からの」、任意の入れ子を拡張しない。未知文/別fieldを越す順序線や原因を補わず、訂正/撤回も保持。旧単純書字分岐と他発話にも使うcompleted fallbackは不変で、その既存残差は今回解消したと扱わない。

Analysis前後26全文と実RN model、実service＋合成RPC保存再読3ルート、Emlis前後6全文を確認。対象239 tests／387 subtestsと共有identity1成功。同環境read-only補助reviewで具体的blocking findingなし。最終CI・実装経緯・remote照合・残件は06/API handoff u210。Analysis compiler/realizer/API/DTO/DB/RN製品変更0、STRUCTURE_MAP_DELTA_NONE。未配置・稼働DB/本人実機・正式商品受入れ未確認。

## 3.41 u211 仮名の本人所有表現を含む書字と後続感情（2026-10-12・未配置）

実engineで「私はわたしの考えを書いた。それから、私は落ち着きました。」がUNAVAILABLEとなる欠陥を確認。Analysisの一般名詞文法は仮名の所有代名詞を認識せず、共有Planも本人所有prefixを漢字4形に限定していた。

既存 `_finite_proposition` 内で、明示SELF・肯定・過去・書くに限り、先頭の本人所有を持つ完全格項を補完解析する。`わたし／ぼく／おれ＋の` の原綴りとsource位置を保持し、目的語必須、場所/媒体は前後どちらか1個まで、全格項は既存の有限名詞と「への／との／での」に限定する。一般名詞、書く以外の動詞、否定書字、wish/cognition/te、省略主体へ拡張しない。日付直後の無区切り所有名詞を曖昧なまま採用せず、名詞内の未解析時点/疑問語も既存検査へ通す。

新たに読める仮名所有書字は既存のsource-host帰属検査を必須にし、memo/memo_action両方向の先行報告、後続引用/否認を尊重する。共有 `_source_prefix_opens_report` の明示本人用prefixも同じ3形を追加し、後続本人感情/現在未完了を保持。旧completed fallbackは不変。「説明」等の名詞を含む書字自体が読めても、後続感情まで本人のものと確定するわけではない。

通常3例で生成不能から行動＋感情2node/明示順序1edgeへ、場面付きは1node/0edgeから3node/2edgeへ変わった。未知文・別fieldを橋渡しせず、日付は書字だけに所属し、原因を補わない。合成12入力の前後24結果のうち生成10全文をrootが読解し、実RN modelの本文/identity/順序/各要素数が一致。実service＋合成RPCの保存再読3ルートとEmlis前後6全文も確認した。最終回帰/CI、反映、残件は06/API handoff u211。新規repo file0、renderer/API/DTO/DB/RN製品変更0、STRUCTURE_MAP_DELTA_NONE。本人実機・稼働DB・正式商品受入れは未確認。

## 3.42 u212 省略主体の本人所有書字と独立した後続感情（2026-10-12・未配置）

「自分の考えを書いた。それから、私は落ち着きました。」では、既存Analysisは書字を主体未確定として解析するが、共有Planがそれを報告前置きと判定して後続感情を落としていた。既存 `_source_prefix_opens_report` のwriting fallbackで、省略主体の場合に限り `私／僕／自分／俺＋の` を名詞内の所有表現として保持する。明示SELFの漢字/仮名所有範囲、肯定過去書字・目的語必須・前後どちらか1個の場所/媒体、既存有限名詞と「への／との／での」、未解析時点/疑問/報告語の検査は維持する。所有を行為者の証明にせず、UNSPECIFIEDの行動と独立したSELF感情を区別する。旧completed fallbackは変更しない。

通常5例は1node/0edge→2node/1edge、場面付きは2/1→3/2。未知文/別field/現在未完了は2node/0edgeで、日付・主体・因果や未知の接続を補わない。報告/仮名所有の省略主体は両版UNAVAILABLE、明示SELF/否定書字は不変。報告の両field方向を保持するが、memo=書字／memo_action=感情の逆配置で感情が採用されない既存制限は今回の解消範囲に含めない。感情直後の引用/否認が感情だけを除外する既存scopeも維持する。

合成13入力の前後26結果のうち生成22全文をrootが読解し、実RN modelの本文/identity/順序/各要素数が一致。実service＋合成RPC保存再読3ルートとEmlis前後6全文を確認した。Emlisは既存Receptionの追加が対象1例にあり、商品品質合格ではない。最終回帰/CI・反映・残件は06/API handoff u212。新規repo file0、Analysis compiler/realizer/API/DTO/DB/RN製品変更0、STRUCTURE_MAP_DELTA_NONE。稼働DBでの生成・保存再読、本人実機、正式商品受入れは未確認。


## 3.43 u213 仮名所有・省略主体の完全書字（2026-10-12・未配置）

「わたしの考えを書いた。それから、私は落ち着きました。」等がUNAVAILABLEになる欠落を補修。既存 `_finite_proposition` の仮名所有fallbackを、SELFとUNSPECIFIEDの完全な肯定過去書字に限定して共用する。仮名所有3形、目的語必須、前後どちらか1個の場所/媒体、有限名詞と「への／との／での」の境界は維持。所有を行為者の根拠にせず、原綴り・source範囲・肯否・日付を保持する。一般名詞/他動詞/否定書字/wish/cognition/teへは拡張しない。共有報告判定も既存の漢字/仮名7所有prefixを共用する。

既存unattributed_actionとsource-host検査を通し、報告の両field方向、引用/否認、未完主題、曖昧な日付や未解析の時点/疑問語を保持する。別recordの不明行為者は統合せず、原文内の順序を因果に変換しない。通常4例はUNAVAILABLE→2node/1edge、場面付きは1node/0edge→3node/2edge、未知文/別field/現在未完了は2node/0edge。報告/他者は両版UNAVAILABLE、明示SELF/漢字所有省略は不変。

「ぼくの気持ちを書きました。それから、私は安心しなかった。」は感情だけ1nodeで、書字欠落は残る。漢字所有/所有なしの省略主体にもあった、共有Planが目的語内の気持ちをreaction/feelingと扱う別原因。次の因果ownerは `_FEELING_RE` からoperator/kind、clause signals、semantic frameへの経路であり、Analysisのframe保護検査を緩めて回避しない。

合成13入力の前後26結果のうち14生成全文、実RN modelの本文/identity/順序/各要素数、実service＋合成RPC保存再読3ルート、Emlis前後6全文を確認。Emlisの汎用Reception/復唱は未解消。最終回帰/CI・反映は06/API handoff u213。新規repo file0、realizer/API/DTO/DB/RN製品変更0、STRUCTURE_MAP_DELTA_NONE。稼働DBでの生成・保存再読、本人実機、正式商品受入れは未確認。


## 3.44 u214 書字の名詞内感情語と述語の区別（2026-10-12・未配置）

「ぼくの気持ちを書きました。それから、私は安心しなかった。」で後者だけが残る原因は、共有Planが目的語の気持ちをreaction/feelingへ分類することだった。完全な肯定過去書字・必須目的語・前後どちらか1個の場所/媒体について、既存有限名詞と本人所有/「への／との／での」の区間を確認し、そこにある感情語だけをspan operatorから除外する。kindも同じoperator集合を使う。書き手を所有表現から補わず、Analysisのunattributed_action/source-hostガードを維持する。

補正には原field/座標/全span一致と独立節境界が必要。両fieldの報告・伝聞・引用・否認・疑問・未完話題を除外し、sourceなし/不一致/sliceでは旧判定を保つ。text-only試作で発生したEmlisの報告内容への行動断定は採用せず、原sourceのscope確認後にだけ補正する。句点付き「私は、。」も除外し、報告例と未完話題例のEmlis全文が元に戻ることを確認した。否定書字・希望・非完結/埋込述語は拡張しない。

合成16入力の前後32結果のうち26生成全文を読解。通常6例は1node/0edge→2node/1edge、場面付きは2/0→3/2、未知文/現在未完了付きは1/0→2/0。別fieldは2/0のまま、報告・他者・埋込はUNAVAILABLEのまま。原文・UTF8/hash・主体・日付・否定感情・明示順序を保持し、因果を補わない。実RN modelの26投影と、実service＋合成RPC保存再読3ルートも確認した。

Emlis5入力の前後10結果（8生成全文）も読解。通常書字/明示SELFの2例でObservationとReceptionの選択が変わるが、報告と考えの対照は全文一致。汎用応答・復唱の品質合格とはしない。「私は不安だった」がAnalysisで落ちる既存残件は今回の語彙補正で解消したとしない。最終回帰/CI・反映・次の因果ownerは06/API handoff u214。新規repo file0、Analysis compiler/realizer/API/DTO/DB/RN製品変更0、STRUCTURE_MAP_DELTA_NONE。稼働DB・本人実機・正式商品受入れは未確認。


## 3.45 u215 明示本人の過去の不安（2026-10-12・未配置）

「私は不安だった」が採用されず、後続「私は安心しなかった」だけ残る欠落を補修する。共有Planにはreaction/feeling・negative affectの本人証拠が既にある。Analysisの既存有限過去表へ「不安だった／不安でした」→「不安だ」を追加し、経験を述べた文法positiveと負情動を示すshared negativeを区別する。本人7表記・完全な独立過去節だけを扱い、source/原文範囲/UTF8/hashを保持する。

standalone witnessはexplicit scope・retention・memo単一span・本人・reaction/feeling・許可時点・feeling operatorを要求し、negation/positive_change/current_changeがあれば拒否する。既存の両field source-host検査を適用し、報告/引用/否認/疑問や別人の話を本人の事実にしない。複合action-change pairの証拠では採用しない。省略/他者主体・日付/程度/現在・否定不安・複合節は未対応として保持する。

独立した不安と安心不成立を2nodeで残し、明示順序だけを1edgeで表す。行動の効果/原因は追加せず、未知文/別field/別recordの接続を補わない。訂正/撤回で古い感情と順序を取り除き、丁寧形を同じ意味へ集約する一方、不安と安心不成立を同一視しない。

合成14入力の前後28結果（20生成全文）で8入力改善・6対照不変。実RN modelと合成RPC保存再読4入力を確認。ローカル5suite **1345 tests／5409 subtests PASS**。固定source/最終CIと次の否定不安等の残件は06/API handoff u215。既存compiler1・test2のみのsource変更、共有Plan/Emlis/realizer/API/DTO/DB/RN製品変更0、新規repo file0、STRUCTURE_MAP_DELTA_NONE。未配置、本人実機・稼働DB保存再読・正式商品受入れは未確認。


## 3.46 u216 明示本人の過去の不安の否定（2026-10-12・未配置）

u215で未対応だった「では／じゃ」×「なかった／なかったです／ありませんでした」の6形を、既存有限過去否定表で「不安だ」・文法negativeとして扱う。本人7表記と完全な独立過去節に限定し、表示形「不安ではなかった」、原文範囲/UTF8/hash、否定と帰属を保持する。共有Planは既に全6形の負情動とnegation証拠を持っているため変更しない。

不安のstandalone witnessは肯定ならnegationなし・否定ならありの一致を必要とし、両方でpositive_change/current_changeを拒否する。u215の本人/explicit/retention/単一span/memo/feeling/時点とsource-hostの条件を維持する。複合pairには流用せず、省略/他者主体・日付/程度/現在・報告/引用/否認/不確実は今回広げない。

「不安ではなかった」を安心・改善・行動の効果に読み替えず、「安心しなかった」とも別nodeで保持する。明示順序のみを結び、未知文/別field/別recordを橋渡ししない。明示訂正/撤回は旧claimと依存順序を除去し、通常補足を暗黙訂正にしない。期間比較では6形を同義、肯定不安・安心/安心不成立を別意味とする。

合成18入力の前後36結果（24生成全文）で12入力の欠落が減り、6対照の本文/node/edgeは不変。実RN modelと実service＋合成RPC保存再読2入力、対象8 tests／167 subtestsを確認。固定source・最終回帰/CI・残件は06/API handoff u216。source変更は既存compiler1・test2のみ。STRUCTURE_MAP_DELTA_NONE、新規repo file/外部契約変更0。未配置、稼働DB保存再読・本人実機・正式商品受入れは未確認。


## 3.47 u217 明示本人の過去の不安に書かれた程度（2026-10-12・未配置）

「私は少し不安だった／不安でした」の共有Planは既に本人のreaction/feelingを持つが、Analysisの有限過去文法が程度語を読めず感情が欠けていた。既存7種の明示SELF直後の「少し」1個と肯定過去2形だけを扱い、原文の程度範囲を既存private written_modifiersのDEGREE_SLIGHTに保持する。有限述語の範囲と分離し、safe realizerで「少し不安だった」と表す。数値強度・安心・改善・原因には読み替えない。

既存のmeaning identityに程度を含め、丁寧形同士は同義、程度なし/否定不安とは別の意味にする。訂正・撤回・原UTF8/hash・明示された記述順序を保持する。報告/引用/否認・別field・未知区間・複合節の境界は従来どおり検査する。shared degree=source_boundedは裸の不安にもあるため強度の証明には使わない。「少し不安ではなかった」は否定との作用域が未証明で保留し、他程度/他感情/省略主体/現在形/日付付きへ一般化しない。safe再解析で程度の除去・別修飾へのすり替えを拒否する。

合成16入力の前後32結果（24生成全文）をrootが読解し、8入力で欠落解消、8対照の本文・node/edgeは不変。実RN model24投影、実service＋合成RPC保存再読3入力、対象13 tests／246 subtestsを確認。固定source・最終回帰/CIは06/API handoff u217。製品compiler/realizer2file・既存test2のみ。STRUCTURE_MAP_DELTA_NONE。共有Plan/Emlis・外部契約変更0。未配置、本人実機・稼働DB保存再読・正式商品受入れは未確認。本修正を最新weeklyの本人実機確認の新たな前提にはしない。

## 3.48 u218 過去の不安に書かれた程度4語（2026-10-12・未配置）

u217の少し専用判定で落ちる「とても／かなり／やや／ちょっと」＋肯定過去不安2形を補修する。共有Planは8形全てで原文1span・明示本人・required reaction/feeling・負情動・operator:feelingを保持しており、共有sourceは変更しない。既存compilerの有限程度表を5語へし、元のSLIGHT identityを保ったまま、新4語を各々別のprivate written_modifiersへ保持する。realizerは原綴りを戻す。語同士の同義推定・数値序列・強度増減・改善を加えない。

既存7種SELF・主語直後の程度1個・完全な肯定過去2形に限定する。同じ語の常体/丁寧形は同義、別語・無修飾は別記述として集約/期間比較する。原文UTF8/hash、訂正/撤回、明示順序、safe再解析を保持。程度付き否定の作用域・引用/報告/否認・他者/省略主体・複合節・日付/現在形・助詞付き/二重程度は従来の保留を維持する。未知文/別field/別recordを順序で橋渡ししない。

合成22入力の前後44結果（30生成全文）をrootが読解し、14入力で欠落解消・8対照不変。実RN model30投影、実service＋合成RPCで新4語の12入力を保存再読。対象15 tests／487 subtests成功。固定source・最終回帰/CI・残件は06/API handoff u218。既存compiler/realizer2・既存test2のみ、STRUCTURE_MAP_DELTA_NONE。未配置、本人実機・稼働DB保存再読・正式商品受入れは未確認。最新weeklyの実機確認を今回の有限補修に従属させない。

## 3.49 u219 明示本人の現在の不安（2026-10-12・未配置）

過去専用の有限感情文法から落ちていた、明示SELF＋程度なしの肯定「不安だ／不安です」を既存Analysis compiler/realizer内で扱う。現在の共有reaction/feeling根拠と完全節を照合し、private CURRENT_FEELING/current_input、表示「不安だ（この記述時点の気持ち）」で過去と分離する。負情動を文法否定へせず、現在までの継続・性格・原因・行動の効果を加えない。

原文座標、7種SELF/主語読点、記載された順序語、報告/引用/否認・後続host・別field境界を保持する。currentの共有時点はcurrent_inputを要求し、過去/過去の順序条件は拡張しない。現在の「だ／です」は同義、過去形は別記述として集約/期間比較する。訂正・撤回・補足・safe再解析を維持。現在否定・程度付き現在形・日付/省略主体/複合節は別残件である。

合成14入力の前後28結果（19生成全文）で8入力の欠落解消・6対照不変。実RN model19投影、実service＋合成RPC保存再読3入力を確認。固定source・最終回帰/CIは06/API handoff u219。既存compiler/realizer2・test2のみ。STRUCTURE_MAP_DELTA_NONE。未配置、本人実機・稼働DB保存再読・正式商品受入れは未確認。この修正を最新weeklyの実機確認の新たな前提にしない。

## 3.50 u220 明示本人の現在の不安の否定（2026-10-12・未配置）

既存compiler/realizerで現在否定6形（不安ではない／ではないです／ではありません／じゃない／じゃないです／じゃありません）を明示SELF・程度なしの完全節として採用。CURRENT_FEELING/current_input/negativeを保持し、「不安ではない（この記述時点の気持ち）」を返す。共有Planの負情動を文法否定と混同せず、operator:negation一致・current_input・完全な原文証拠を要求する。安心/改善・継続は推定しない。

6形は同義集約し、現在肯定・過去否定等と区別する。明示訂正/撤回を反映し、逆極性の通常補足は保留。同一原入力の肯否は両方保持するが現在感情の競合badgeや時制をまたぐ順序は未証明のまま。報告/引用/否認/他者/省略/程度付き/複合節等の境界は維持。合成18入力で12改善・6対照不変、24生成全文と実RN model、現在否定9入力の保存再読を確認。最終回帰/CI・source反映は06/API handoff u220。STRUCTURE_MAP_DELTA_NONE、共有/API/DTO/DB/RN製品変更0。本人実機・稼働DB・正式商品受入れは未確認。次は程度付き現在形等。

## 3.51 u221 現在の不安の程度を原綴りで保持（2026-10-12・未配置）

既存compilerで明示SELF＋既存5程度語（少し／とても／かなり／やや／ちょっと）1個＋現在肯定2形（不安だ／不安です）を採用。CURRENT_FEELING/current_input・written_modifiers・程度と有限述語それぞれの原文範囲を保持する。current witnessは修飾ありなら肯定かつ既知単一コードのみ認め、完全な原文と共有current_inputを要求。既存realizerで原綴りを復元するためrealizer/共有Plan変更0。

同じ程度語の常体/敬体だけを同義に扱い、他程度/無修飾/過去/現在否定と区別。数値強度・順位・増減・改善は推定しない。訂正/撤回・通常補足を区別し、程度付き否定・二重程度・助詞付き・日付/省略/引用/否認/複合節等は引き続き保留。現在を含む順序は未証明。合成22入力で16改善・6対照不変、27生成全文と実RN model、程度付き現在形12入力の保存再読を確認。最終回帰/CI・source反映は06/API handoff u221。STRUCTURE_MAP_DELTA_NONE、外部契約変更0。本人実機・稼働DB・正式商品受入れは未確認。次は日付付き本人感情等。

## 3.52 u222 本人の過去感情に書かれた今日・昨日（2026-10-12・未配置）

既存compilerで明示SELFの前/直後にある今日/昨日1個を過去感情のrelative_dayと原文座標へ保持する。standalone witnessはTODAY/present・YESTERDAY/pastの一致を要求し、有限述語は過去のまま。既存realizer・source内同日集約・期間比較を使う。日語付き肯定にも報告/否認境界を適用し、複合episode右端の日語を拒否する。日語を後続へコピーせず、実日付・改善/原因・記録間順序を補わない。

肯否/程度・原文・訂正/撤回・未知区間/別field/別recordを保持。日語付き現在形、重複日や細かい時点、省略主体、程度付き否定、複合節は保留。日語付き「落ち着きました／嬉しかったです／うれしかったです」は共有source-host witnessの別制限で保留し、今回の対応完了には含めない。合成20入力で12改善・8対照不変、23生成全文と実RN model、日語付き6入力の保存再読を確認。最終回帰/CI・反映は06/API handoff u222。STRUCTURE_MAP_DELTA_NONE、共有/realizer/外部契約変更0。未配置、本人実機・稼働DB・正式商品受入れは未確認。

## 3.53 u223 日語付き本人過去感情の敬体3形（2026-10-12・未配置）

共有Planの既存source-host helperで、明示SELFの前/直後の今日/昨日1個と「落ち着きました／嬉しかったです／うれしかったです」を完全節として保持する。極性defaultの補正は原文日語と共有time_scope（今日/present・昨日/past・無日/current_input）が一致する場合だけ。frame時点や過去の有限述語は書換えず、Analysisの既存日語/原文/本人保持へ接続する。

日語付きにも前後/別fieldの報告・否認境界を適用。日語の転用・実日付化・原因/改善を補わず、二重日、日語＋順序語、細かい時間、省略主語/他者、未解析の程度、引用/報告/否認/複合節は保留。compound分岐、共有語彙regex、Analysis compiler/realizerは変更0。合成18入力で10改善・8対照不変、25生成全文と実RN model、7入力の保存再読、訂正/撤回・期間比較を確認。共有Emlis前後16全文では2入力の感情応答追加・6本文不変。Emlisの定型文品質は未解消。

最終回帰/CI・current shared-owner snapshotの導出更新・反映は06/API handoff u223。STRUCTURE_MAP_DELTA_NONE。日語付き現在感情、程度付き否定等は残件。未配置、本人実機・稼働DB・正式商品受入れは未確認。

## 3.54 u224 「今日」付き本人の現在の不安（2026-10-12・未配置）

Analysis compilerで日語付きCURRENT_FEELINGの一律拒否を解消し、明示SELFの完全な独立節・既存の不安の現在形・TODAYだけを採用する。原文「今日」と同じ節の共有present witnessを必須にし、命題はCURRENT_FEELING/current_inputとTODAYを別々に保持する。無日現在形・今日の過去形と集約/期間比較で混同しない。「不安だ／不安です」、既存否定6形、肯定の程度5語が対象で、原文・本人・日語・時制・肯否・程度を保持する。共有Plan/realizer/DTO/RNの製品変更はない。

昨日の現在形を過去/現在へ自動補正せず保留。程度付き否定、複数程度、細かい時間、二重日、日語＋順序語、省略主語/他者、報告/引用/否認/推量/質問/複合節も範囲外。日語を実日付化/他節へ転用せず、否定を安心・改善へ変換せず、現在→過去や別field/未知区間の順序を補わない。合成20入力で12改善・8対照不変、29生成全文と実RN model、10入力の保存再読、訂正/撤回・集約/比較・時点不一致/投影改変拒否を確認。

最終回帰/CIと反映は06/API handoff u224。STRUCTURE_MAP_DELTA_NONE。次は程度語と否定の作用域確認。一般意味理解・実機確認等は未完了。未配置、本人実機・稼働DB・正式商品受入れは未確認。

## 3.55 u225 強調語付き本人の不安の否定（2026-10-12・未配置）

Analysis compilerで、明示SELFの完全な不安の否定形に「全く／まったく／全然」の1語を保持する。既存の現在否定6形・過去否定6形と無日/今日/昨日の既存範囲を用い、昨日の現在形は保留のまま。単独節の共有frame・感情/否定operator・原文/時点の一致を要求し、原文の修飾語・否定・時制・日語をprivate命題と文章/図へ保つ。肯定の程度5語と否定に伴う3語を分け、程度辞書の一律開放はしない。

「全く」と「まったく」はmeaning keyだけを共通化し、表記差だけで集約/期間比較の差を作らない。source_parts・命題の原表記・表示は変更しない。「全然」や無修飾の否定、異なる日語/時制は別に保持する。否定を安心・改善へ変換せず、強度の数値化・順位付けを行わない。「少し＋否定」「あまり／あんまり＋否定」、肯定の全然、二重否定/修飾、他者/省略主語、報告/夢/質問/否認/複合節は今回の採用範囲に含めない。

合成18入力で10改善・8対照不変、16生成全文と実RN model、9入力の合成保存再読を確認。訂正/撤回・同義集約・期間比較、原文と感情/否定根拠の欠落・改変拒否も検査した。明示された過去の独立節間の順序は保持し、現在→過去・未知区間・別field/recordに線を補わない。最終回帰/CIと反映は06/API handoff u225。STRUCTURE_MAP_DELTA_NONE。共有Plan/Emlis/API/DTO/DB/RN製品変更なし。未配置、本人実機・稼働DB・正式商品受入れは未確認。

## 3.56 u226 本人の不安の部分否定を保持（2026-10-12・未配置）

既存Analysis compiler/realizerで「あまり／あんまり」を部分否定の修飾として保持する。明示SELFの完全な不安の現在否定6形・過去否定6形と既存日語範囲に限定し、同じ節の共有感情/否定operator・時点の一致を要求する。共有frameのcurrent_user既定値だけを本人の証明にせず、原文の完全節を確認する。修飾語・否定・時制・日語・原文証拠はprivate命題と文章/図へ維持する。

2語はmeaning keyのみ同義化し、原文と表示の「あまり／あんまり」は保持する。全く/全然/無修飾の否定、肯定の「少し不安だった」とは集約しない。文法的negativeだけで不安の不在や残存量を断定せず、安心・改善・強度増減へ変換しない。作用域が未確定な「少し＋否定」、あまりにも/助詞/二重修飾/二重否定、他者/省略主語、報告/夢/質問/否認/複合節、昨日の現在形は保留。共有Planを変更しない。

合成20入力で10改善・10対照不変、18生成全文と実RN model、6入力の合成保存再読、訂正/撤回・集約/比較・原文と修飾の改変拒否を確認。明示された独立過去節の順序は保持し、現在→過去や未知区間/別field/recordの線は補わない。最終回帰/CIは06/API handoff u226。STRUCTURE_MAP_DELTA_NONE。未配置、本人実機・稼働DB・正式商品受入れは未確認。

## 3.57 u227 「少しも／ちっとも」を伴う本人の不安の否定（2026-10-12・未配置）

既存Analysis compiler/realizerで2語を否定専用modifierとして保持する。「少し」と「少しも」の接頭語衝突は、既知修飾語の最長一致で分離する。後続の有限形完全一致と肯否別allowlistは維持し、「も」を一般に除去しない。明示SELF、不安の現在否定6形/過去否定6形、無日/今日/昨日の既存範囲と、同一節の共有感情/否定operator・時点根拠を要求する。共有Planは変更しない。

原綴り・修飾語の全座標・否定・時制・日語を文章/図へ保持する。2語相互や全く/全然/無修飾、あまりの部分否定、少しの肯定とは別の記述として集約・比較し、数値強度や改善を推定しない。同じ語の常体/敬体は同義。少しも/ちっともを肯定へ付けた場合や、少しは/少しだけ/少しもは/二重修飾/二重否定、他者/主語省略、報告/夢/質問/否認/複合節、昨日の現在形、「不安はない」の別構文は保留する。

合成22入力で10改善・12対照不変、22生成全文と実RN model、6入力の合成保存再読を確認。訂正/撤回・補足・集約/比較・否定根拠欠落/修飾語改変拒否を検査。書かれた独立過去節の順序を保持し、現在→過去や未知区間/別field/recordの線は補わない。最終回帰/CIは06/API handoff u227。STRUCTURE_MAP_DELTA_NONE。未配置、本人実機・稼働DB・正式商品受入れは未確認。

## 3.58 u228 本人が書いた不安の存在否定（2026-10-12・未配置）

既存Analysis compiler/realizerに、明示SELFの「不安＋は/が＋ない/ないです/ありません/なかった/なかったです/ありませんでした」を接続する。共有の感情/否定/時点証拠を要求し、predicate `ある`と名詞/助詞argument、原文座標、否定、現在/過去、既存の日語を保持する。「不安ではない」と同義化せず、は/がを区別し、同じ助詞の常体/敬体だけを集約する。安心・改善・行動の効果・別の感情は補わない。

現在は記述時点を示す。既存原文再解析を表示前に要求し、命題改変を拒否する。主語省略/他者/属格/報告/質問/推量/二重否定、未対応助詞・修飾語との複合、肯定存在、複合節、昨日の現在形は保留。旧action→feelingの複合経路には採用せず、「不安だ」と存在否定をまたぐ矛盾判定も未対応である。

合成22入力で10欠落解消・12対照不変。18生成全文と実RN model、合成RPCによる6入力の保存再読を確認。訂正/撤回/補足、同助詞内の語形集約・助詞/構文間の区別、期間比較、原文証拠・改変拒否を既存testに追加。明示された独立過去節の順序を保持し、時制違い/未知区間/別field/recordをまたぐ線は作らない。最終ローカル5suiteは1575 tests／7634 subtests PASS、共有identity1 PASS。source・検証詳細は06/API handoff u228。STRUCTURE_MAP_DELTA_NONE。未配置・本人実機/稼働DB/正式商品受入れ未確認。

## 3.59 u229 本人が書いた不安の肯定存在（2026-10-12・未配置）

既存Analysis compiler/realizerで、明示SELFの「不安＋は/が＋ある/あります/あった/ありました」を接続する。u228の存在構文表を肯否共通にし、名詞/助詞argument・predicate `ある`・原文座標・文法的肯否・現在/過去・既存の日語を保持する。共有frameの負感情分類と文法的否定を分離し、肯定はnegation operator不在、否定は存在、双方とも同一節の感情/時点根拠を要求する。

肯定の存在構文にも前置/別field報告・後続引用/否認の帰属確認を適用する。表示はある/あったとない/なかったを区別し、完全原文再解析を要求する。既存の否定12形・修飾/省略主体/他者/複合節/昨日の現在形等の保留を維持。通常補足の肯否対立は保留し、明示訂正・撤回は反映。同助詞/肯否/時制の常体/敬体は集約し、は/が・肯否・「不安だ」系は同一化しない。原入力内の感情矛盾表示と構文をまたぐ矛盾判定は未完成。

合成24入力で10欠落解消・14対照不変。18生成全文と実RN model、肯否12入力（新規肯定6）の合成保存再読、訂正/撤回・補足対立・集約/比較・根拠欠落/命題改変拒否を確認。独立過去節の明示順序だけを線にし、改善や因果を推定しない。対象検査6 tests／202 subtests PASS。固定source、最終回帰/CIは06/API handoff u229。STRUCTURE_MAP_DELTA_NONE。未配置、本人実機・稼働DB・正式商品受入れは未確認。

## 3.60 u230 程度語付き不安の存在肯定（2026-10-12・未配置）

既存compilerで、不安の前に「少し／とても／かなり／やや／ちょっと」の1語がある本人の完全な存在肯定を接続する。程度語の原文座標を追加し、名詞/はが/有限形の座標を程度語の後へ移す。明示SELF・肯定8形・同一節の共有感情/時点根拠と否定operator不在を要求する。既存realizerと意味比較を使用し、原綴り・助詞・現在/過去・日語を文章/図へ保持。同程度/助詞/時制の常体/敬体だけを集約し、無修飾・別程度・は/が・形容構文とは区別する。

否定との合成、後置・助詞付き程度・積み重ね・読点跨ぎ、他者/省略主体/報告/推量/複合節等は保留。通常補足の程度付き存在肯定と無修飾存在否定は両方向で保留し、明示訂正/撤回を反映。部分否定との整合や原入力内/構文間の感情矛盾判定は未完成。数値強度・改善・因果は推定しない。

合成26入力で12欠落解消・14対照不変、22生成全文/実RN model、15入力の合成保存再読、原文座標・訂正出典・集約/比較・根拠欠落/命題改変拒否を確認。対象11 tests／424 subtests PASS。固定source・最終回帰/CIは06/API handoff u230。STRUCTURE_MAP_DELTA_NONE。未配置、最新修正版の本人実機・稼働DB・正式商品受入れは未確認。

## 3.61 u231 不安の存在肯定の後置程度語（2026-10-12・未配置）

不安＋は/がの直後に既存5語（少し／とても／かなり／やや／ちょっと）のうち1語がある完全な肯定8形を、既存compilerで解釈する。前置degreeがない場合だけ後置を調べ、残り全体を既存有限形tableで完全一致させる。source_partsは名詞→助詞→degree→述語の原文順・実座標で保持し、既存realizerの安全再生一致後に後置語順を表示する。共有Plan/witness/strict host/意味キーは不変。

本人・程度・助詞・肯否・時制・日語等が同じ前後置は同じ意味へ集約し、最初の代表文の語順と両原文のevidenceを残す。前後置を逆順にした集約/比較、訂正回答の語順・出典、通常補足の同義集約を検査。別degree・は/が・無修飾・copular・時制/日語の差を維持する。否定との合成、助詞付きdegree、二重/stack、他者/引用/報告/省略主体/複合節等は保留。通常補足の肯定degreeと無修飾存在否定も両方向で保留し、部分否定の両立条件へ拡張しない。数値強度・改善・原因は推定しない。

合成27入力で12欠落解消・15対照不変、26生成全文/実RN model、前後置30入力の合成保存再読、原文範囲・座標改変拒否を確認。対象12 tests／650 subtests PASS。固定source・最終回帰/CIと残件は06/API handoff u231。STRUCTURE_MAP_DELTA_NONE。未配置、最新修正版の本人実機・稼働DB・正式商品受入れは未確認。

## 3.62 u232 存在否定の修飾と部分否定を含む通常補足（2026-10-12・未配置）

既存否定修飾7語（全く／まったく／全然／あまり／あんまり／少しも／ちっとも）1語を、不安＋は/がの前後に置いた完全な存在否定12形へ接続する。最長一致・有限形完全一致・明示SELF・既存の日語条件・同一節の共有感情/否定/時点witnessを要求する。肯定5語と否定7語の許可を有限形の肯否で分け、原綴り・原文順・全座標・助詞・時制・日語を保持する。realizerは既存の完全再解析と語順再現を用い、変更しない。

通常補足の同一actor/predicate/modality/時制・互換argumentの比較に限り、あまり/あんまりの部分否定と、無修飾または少し/やや/ちょっとの肯定を、肯否差だけでは保留しない。「不安だ」系と存在「ある」系それぞれの同じ構文内で両方向を扱い、2記述/2出典を保持する。両立から残量を推定せず、1命題へ統合せず、強度・安心・改善・因果を作らない。全否定と肯定、部分否定ととても/かなり、構文をまたぐ一般矛盾の解決へ拡張しない。

同じ修飾意味/助詞/肯否/時制/日語の前後置と既存同義綴りは集約/比較でき、代表文の語順と全出典を保持する。明示訂正/撤回、通常補足内の連続記述、感情/否定witness欠落、偽造modifier/肯否/座標の拒否を検査。積み重ね・追加助詞・二重否定・他者/報告/引用/推量/省略主体/複合節は既存の保留を維持する。

合成26入力で11欠落/生成停止解消・1対立補足の片側表示修正・14対照不変。20生成全文と実RN modelを照合。実engine/service＋合成RPCでは前後置の72入力（既存肯定30＋新規否定42）と、部分否定を含む補足4組の保存再読を再生成なしで検査した。固定source・最終CIは06/API handoff u232。STRUCTURE_MAP_DELTA_NONE。原入力内/別構文間の感情矛盾、一般意味理解、全体ルートUI/IF/Saved、最新修正版の本人実機・稼働DB・正式商品受入れは残件で、未配置。

## 3.63 u233 原入力内の感情の肯否併記を不一致表示へ接続（2026-10-12・未配置）

§3.13の既存conflict_badgesへ、独立した明示SELFのPAST_FEELING/pastまたはCURRENT_FEELING/current_inputを追加する。既存parserと共有witnessで成立した感情nodeだけを消費し、同じ原入力source/field、actor・構文/述語・argument・modality・時制・相対日を要求する。順序に参加するevidence、接続語付き・従属形は除外し、訂正/撤回の除外後に比較する。別record/field/助詞・copular/存在・現在/過去・別日は同一視しない。

無修飾の既存感情の肯否対に加え、不安の完全否定（無修飾、全く／まったく／全然／少しも／ちっとも）と感情肯定（無修飾、少し／とても／かなり／やや／ちょっと）を、「不安だ」系または存在構文それぞれの同じ構文内で照合する。modifierを除く照合はこの不安の関係判定内だけに限定し、元命題・原綴り・表示・集約/期間比較の意味キーを変更しない。「あまり/あんまり」の部分否定は、強い肯定との組合せでも今回の不一致表示へ昇格しない。

両node・exact evidenceを既存ObservedConflictへ結び、「同じ記録に肯定と否定の記述があります。同じ機会のことかは確定していません。」を文章/図へ出す。真偽・心理的葛藤・改善・原因を決めず、順序線を追加しない。通常補足の保留とu232の限定両立は不変。期間比較のCONFLICT_STATE_CHANGED、private証拠保存、再生成しない読取、旧空badgeの互換は既存責務を使う。DB/DTO/RN/realizer変更なし。

合成30入力で12件の表示欠落解消・18対照不変。54生成全文と実RN modelの本文・identity・対象label等が一致し、感情6入力を加えた既存保存test（計7入力）で再生成なしの本文/図/ID再読を確認。既存期待は新しく成立する対象pairだけ変更し、部分否定はbadge対象から除外。検査結果・固定source/CIは06/API handoff u233。STRUCTURE_MAP_DELTA_NONE。一般的な矛盾判断、未解釈の複合節、全体ルートUI/IF/Saved、最新修正版の本人実機・稼働DB・正式商品受入れは残件で、未配置。

## 3.64 u234 独立した感情推量文の横で明示内容を保持（2026-10-12・未配置）

原入力の同一fieldに「かもしれ/かも知れ」がある場合の一律保留を限定修正する。既存共有witness付きの完全なcognitive命題は従来通り扱い、それ以外は、既存SELF感情構文に完全な「かもしれない/かも知れない」が付き、source上で独立した文として閉じる場合だけ、その推量文の作用域を認識する。nominal現在形の「不安かもしれない」は作用域照合時に限り仮のcopulaを補って既存parserへ渡す。原文・命題・座標・表示に補完語は入れない。句読点の一般対応拡大はせず、句点（。/.）のみ。読点・改行・semicolon・72文字切断を文境界に昇格しない。

推量文そのものはobserved nodeにせず、SOURCE_SCOPE / UNSUPPORTED_OR_UNCERTAIN_SOURCE_SCOPEを保持する。別の明示節は従来の共有witness・host検査を通ったものだけ採用する。後置の引用/否定host、場全体の引用/報告/夢/条件、主語省略/他者/順序付き推量、未解釈推量は従来の保留。先行する明示節同士の成立した順序は保持し、推量を越して後続へ橋渡ししない。推量から不一致badgeを作らない。

通常補足・訂正置換の全文coverageは緩めず、既知節と未解釈推量を混ぜた回答は全体を保留する。原入力の既知節の明示訂正/撤回は適用し、未知範囲は残す。期間比較は未知範囲の差として扱い、推量から観察routeや不一致状態の差を作らない。文章/図・保存/再読は既存契約を使用。合成28入力で8件の欠落解消・20対照不変、12全文と実RN model、5入力の合成保存再読を確認した。固定source/CI・初回検査修正・残件は06/API handoff u234。STRUCTURE_MAP_DELTA_NONE。一般的な推量/引用作用域の解決、推量自体の表示、全体ルートUI/IF/Savedと本人実機・稼働DB・正式商品受入れは残件。未配置。

## 3.65 u235 丁寧な感情推量の横で明示内容を保持（2026-10-12・未配置）

u234のscope helperに完全な「かもしれません／かも知れません」だけを追加する。推量の「ません」は感情の否定ではなく推量operatorの一部として扱い、既存SELF感情文法・共有witness・実句点の条件を維持する。推量をobserved nodeへ昇格させず、別の根拠付き明示節とSOURCE_SCOPEを残す。後続host・未解釈推量・報告/引用/夢/条件等を保留し、未知節を跨ぐ順序、不一致badge、補足/訂正の部分採用は行わない。語尾の一般拡張はしない。

合成22入力で9欠落解消・13対照不変、13生成全文と実RN modelの一致、保存後再生成なし再読と不完全更新の非保存を確認。対象11 tests／223 subtests PASS。source `97c0925ec0ed011a845dfa39b371d98ca2f12c28`、固定source CIと未完了は06/API handoff u235。STRUCTURE_MAP_DELTA_NONE。一般意味理解、全体ルートUI/IF/Saved、最新修正版の本人実機・稼働DB・正式商品受入れは残る。未配置。

## 3.66 u236 独立した行動推量の横で明示内容を保持（2026-10-12・未配置）

既存scope helperを `_closed_possibility_scope` とし、従来の感情に加えて既存9動詞の行動推量を識別する。明示SELF、完全なを格を含む既存名詞・時点解析、常体過去肯否、既存の完全な推量4形、実句点（。/.）を要求する。決定/願望/非過去/省略主体/未解釈述語や名詞・日付、文末丁寧形を推量へ直結した語尾は拡張しない。この解析は作用域の識別にだけ使い、推量からobserved nodeや共有witnessを作らない。

独立した明示節は従来の共有根拠とhost検査で採用し、推量はSOURCE_SCOPEに残す。引用/報告/夢/条件/後続hostと未解釈推量の保留、補足/訂正の全文coverage、未知を跨がない順序を維持する。同じ行動の否定推量を不一致badgeへ転換せず、期間差はUNKNOWN_SCOPE_CHANGEDのまま扱う。

合成24入力で8欠落解消・16対照不変、前後18生成投影の本文/identity/読み順/各種件数と実RN modelが一致。実engine/service＋合成RPCの既存検査へ保存再読5入力と非保存2入力を追加し、対象14 tests／324 subtests PASS。source `4a941ea6a36a2db51be4ef28014cf4c408229d92`、固定source CIと残件は06/API handoff u236。STRUCTURE_MAP_DELTA_NONE。一般の推量/条件語作用域、全体ルートUI/IF/Saved、本人実機・稼働DB・正式商品受入れは残る。未配置。

## 3.67 u237 帰属未確定の過去行動を本人へ誤帰属しない（2026-10-12・未配置）

既存9動詞・fact/past・whole spanの通常の明示SELF行動へ、明示speech・報告名詞・書字報告に限定した前方/別fieldの帰属検査と既存の後置host検査を適用する。既存strict対象（名詞関係/決定/省略主体/日付/かな所有書字）は新規対象から除外し、従来の検査を維持する。未解釈書字や丁寧語尾だけを報告の根拠にしない。「友人が話した。私は資料を調べた。」や別fieldの報告、後置引用/思考/撤回を本人の実行済み行動にしない。単にSELFと書かれていても報告作用域は閉じない。compound endpointは既存証明を維持する。

完全な後置hostと直前節の組は、後置host検査が既に成立する感情・過去行動/決定・既存名詞/日付資格だけに限定し、組の後にある独立行動を保持する。fieldを跨ぐ組、先行する別報告の解除、余分語尾、未解釈先行節は認めない。一般の希望/無日場面/役割の帰属解消は今回の成立に含めない。報告前/別recordの独立内容、原文出典・肯否・順序を保持し、未知節跨ぎの線や報告recordの証拠加算は作らない。

合成26入力の前後52結果で12誤帰属を解消、14対照は不変。前後36生成投影は実RN modelと一致。原文UTF-8/scalar/hash、訂正/撤回/不完全更新拒否、未知範囲だけの期間差、実engine/service＋合成RPCの未確定6入力非commitと独立内容4入力保存再読を確認した。最終対象31 tests／1177 subtests PASS。source `53503158b58d122bcf2c272b69de700ebaa05fc1`、最終CIと途中検査の修正記録は06/API handoff u237。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT。条件regexの「頼もしい」誤一致は未変更・未解消。本人実機/稼働DB/正式商品受入れは未確認、未配置。weekly20261010 §5.4/§5.5の本人一往復への戻る位置を維持する。

## 3.68 u238 希望・場面・担当の既知後置hostを保持（2026-10-12・未配置）

完全な明示SELFの希望/過去所在/過去担当へ既存の後置host判定を適用する。whole span・compoundなし・既存有限節/共有根拠を維持し、引用/思考/否認を本人の事実・希望へ切り離さない。speaker/host式はhelperへ移すだけで変更せず、前方報告判定全体と未知speaker文法は拡張しない。後続独立行動を保持するための先行節/host閉鎖にも同じ既知host条件を要求し、未知speaker・未完host・先行open報告・別fieldを閉じない。

合成30入力で14誤帰属を解消、16対照不変（既知未解消例を含む）。前後46投影が実RN modelと一致。原文出典、訂正/撤回/不完全更新、未知範囲だけの期間差、6入力の非commitと3入力の合成保存再読を確認。対象6 tests／123 subtests PASS。source `65aeb3f650d51eb17a3efc60303f9c0752a70c06`。CIと途中修正・未完了は06/API handoff u238。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT。条件regexの「頼もしい」誤一致と未知speaker付き後置引用は未解消。本人実機/稼働DB/正式商品受入れは未確認、未配置。weekly20261010 §5.4/§5.5の本人一往復への戻る位置を維持する。

## 3.69 u239 修飾された話者の後置発言を保持（2026-10-12・未配置）

後置host専用に、`と`＋単一の漢字語幹＋`しい／い`＋無修飾の漢字/カタカナ名詞＋任意の既存属格名詞＋`は／が／も`＋`言った／言いました` を認める。一般 `_NOMINAL` や共有命題は広げず、話者同定や属性採用に使わない。同じhelperを引用保留と完全host閉鎖へ使い、希望/所在/担当/行動/感情の誤帰属を除き、前後/別recordの独立内容を保持する。とても/とある/と同時に等、二修飾、未完/入れ子、先行open報告、別fieldを新しく閉じない。

合成28入力で16誤帰属を解消、12対照不変（未対応3例を含む）。実RN model46投影一致。原文証拠・通常補足/訂正/撤回・期間差・5入力の非commit・3入力の合成保存再読を確認。対象8 tests／198 subtests PASS。source `8cbf5d8635dd2ee09bd0b2cc9da4fac7871d627d`。CI/境界は06/API handoff u239。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT。かな開始speaker、未知連体節、過去/重ねた修飾、未知speakerの思考、読点host後の独立行動、一般条件/引用、本人実機/稼働DB/正式商品受入れは未完了。未配置、本人一往復を待たせる追加前提にはしない。

## 3.70 u240 しい系列の話者修飾の過去・否定を保持（2026-10-12・未配置）

後置host専用の「漢字＋しい」へ `しかった／しくない／しくなかった` の3活用だけを追加する。単一修飾＋無修飾漢字/カタカナ名詞、任意既存属格名詞、は/が/も、過去発言「言った／言いました」を維持。一般かった形は分かった/預かった等の動詞も含むため拡張しない。一般名詞・共有命題・既存host式・完全host閉鎖条件は不変。修飾を人物属性や本文の時制/肯否へ付け替えず、引用保留と前後/別recordの独立内容を保持する。

合成32入力で20誤帰属解消・12対照不変（未対応引用を含む）。実RN model48投影一致、原文出典・通常補足/訂正/撤回・期間差、新規5入力非commit/3入力合成保存再読を確認。対象8 tests／272 subtests PASS。source `320cfadb9c7938126b972a359c9e49b8b3c05669`、CI/詳細は06/API handoff u240。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT。一般連体節、しい系列外の過去/否定、重ねた修飾、否定発言/思考、読点host後の独立行動、一般の引用/条件と本人実機/稼働DB/正式商品受入れは残件。未配置、本人一往復の追加前提にはしない。

## 3.71 u241 修飾話者の否定発言に含まれる引用を保持（2026-10-12・未配置）

既存Analysis compilerの修飾話者host判定へ、過去否定の「言わなかった／言わなかったです／言いませんでした」を追加。発言の否定を落として前節の希望/所在/担当/行動/感情を本人の事実にしない。prefix照合を維持し、未完/入れ子hostも前節を確定しない。発言否定を前節否定へ転写せず、引用内容の真偽・話者の人物属性は推定しない。一般名詞文法・共有命題・完全host閉鎖は変更0。前後/別recordの独立内容・原文証拠を保持し、未知を跨ぐ順序線を作らない。

合成30入力：20誤帰属解消、10対照不変（未対応引用2例を含む）。前後39投影と実RN modelの本文/identityが一致。新規5入力の非commit・独立行動3入力の合成保存再読、出典・通常補足・訂正/撤回・期間比較を確認。対象8 tests／318 subtests成功。source `5717a65ce78a558005e17333a7f4a70ec619fd6a`、固定sourceのCI結果は06/API handoff u241。STRUCTURE_MAP_DELTA_NONE、TECHNICAL_CREDIT。未対応話者・現在否定/否定思考・一般作用域・本人実機/稼働DB/正式商品受入れは残る。未配置で、本人実機確認の追加前提にしない。

## 3.72 u242 「知る」の単一話者修飾と引用帰属（2026-10-12・未配置）

後置host専用の単一修飾へ「知らない／知らなかった／知っている／知っていた」の4形を列挙し、引用を本人の希望/所在/担当/行動/感情へ確定しない。話者名詞・既存属格・助詞・既存過去発言5形を維持し、一般名詞文法や任意の連体節へ広げない。「知っている／知っていた」の語中っては、既知host成立時に限り先頭の2形（引用助詞後のは/もを含む）を閉鎖検査用文字列だけから除いて区別する。原source不変、完全な末尾一致と残余marker拒否を維持。誰の認知か、人物関係、引用内容の真偽を推定しない。入れ子/未完・副詞/重ね修飾・先行open報告・別field・読点hostの一般閉鎖を追加しない。

合成35入力で27誤帰属解消、8対照不変（未対応引用2例を含む）。前後46投影と実RN modelの本文/identity一致、原文出典・通常補足・訂正/撤回・期間差、5入力非commit・4入力合成保存再読を確認。対象9 tests／477 subtests成功。source `3414c840c1990cce44cbcdbf4670b0885f5e173b`、CI/残件は06/API handoff u242。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT。一般連体節/未知speaker・一般作用域と本人実機/稼働DB/正式商品受入れは未完了。未配置、本人実機確認の追加前提にしない。

## 3.73 u243 既知の読点付き発言の閉鎖と独立内容（2026-10-12・未配置）

後置発言の閉鎖へ単一「、／，」と通常/全角空白を追加する。読点がある場合は `_known_postposed_host(..., closed_speech=True)` で、既存の単一修飾/名詞・属格・助詞＋肯定過去発言「言った／言いました」の全文一致を必須にする。広い拒否prefix（と信/などと等）は閉鎖根拠とせず、通常の拒否判定と読点なしの既存閉鎖を維持する。u242の語中って区別・残余入れ子拒否・原文/座標/証拠不変を維持。ASCII comma・連続読点・改行、未知修飾/連体節、未完/入れ子、先行open報告、別fieldを一般に閉じない。

合成36入力で21入力の独立行動を回復し、「言ったけれど」の未完host1入力の誤確定を保留へ戻した。14対照不変（未対応引用4例を含む）。前後45投影と実RN modelの本文/identity一致、未知範囲を跨ぐ辺/不一致の非生成、出典・通常補足・訂正/撤回・期間差、3入力非commit・4入力合成保存再読を確認。対象10 tests／554 subtests成功。既存の単一読点の保留例は成立側へ移し、連続読点の保留を維持。source `4f2db73edb4c22a1a0f8d19a6e87ffce072b955a`、CI/残件は06/API handoff u243。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT。一般引用作用域/未知speakerと本人実機/稼働DB/正式商品受入れは未完了。未配置、本人実機確認の追加前提にしない。

## 3.74 u244 過去発言の認識と既知引用hostの閉鎖を揃える（2026-10-12・未配置）

前方報告に既存の肯定過去14形を `_PAST_SPEECH` として共有し、後置hostへ「話した／話しました、語った／語りました、述べた／述べました、伝えた／伝えました、答えた／答えました、説明した／説明しました」の12形を追加する。引用内の希望/所在/担当/行動/感情を本人の事実へ帰属させず、閉じた発言の後の独立内容を保持する。新12形は読点の有無によらず既知speaker＋過去発言の全文一致を必須とし、未知連体節/入れ子を話者名に吸収しない。既存言う系・語中って区別・残余marker拒否・原文/証拠を維持。一般名詞文法・共有命題は変更0。

合成34入力で19独立行動回復・9出力保留・6不変（未知修飾/現在否定の未対応2例を含む）。前後59投影と実RN model一致、原文出典・通常補足・訂正/撤回・期間差、4非commit/4合成保存再読を確認。対象16 tests／865 subtests成功。source `503983da88677111f45f6cbbce3db0388ae15b4f`、CIと詳細は06/API handoff u244。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT。一般引用作用域/未知speaker・現在否定と、既存言う系の読点なし不透明speaker閉鎖は残る。本人実機/稼働DB/正式商品受入れは未完了。未配置、weekly §5.5の本人生成→保存再表示を待たせる追加前提にしない。

## 3.75 u245 修飾話者の現在否定発言の帰属を保持（2026-10-12・未配置）

既知修飾話者の後置host拒否へ「言わない／言いません」の2prefixを追加し、「言わないです」を含む引用内容を本人の事実へ確定しない。発言の否定を引用命題の否定へ転写しない。拒否用prefix照合だけの変更とし、肯定過去の完全閉鎖・既存過去否定・語中って区別・入れ子拒否・一般名詞文法・共有命題・原文/証拠を保持する。未完/入れ子や先行報告の完全閉鎖を新たに認めない。

合成33入力で20出力保留、3誤所在除去と前後2行動保持、10不変（未知/重ね修飾の未対応2例を含む）。前後44投影と実RN model一致、原文出典・通常補足・訂正/撤回・期間差、4非commit/4合成保存再読、対象16 tests／974 subtests成功。source `b40fbee34059b642e2f0e3373936b2f7dea684be`、CIと詳細は06/API handoff u245。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT。一般引用作用域/未知speaker・他の否定発言と本人実機/稼働DB/正式商品受入れは未完了。未配置、weekly §5.5の本人生成→保存再表示を待たせる追加前提にしない。

## 3.76 u246 既存発言動詞の否定でも引用の帰属を保持（2026-10-12・未配置）

既存7発言動詞の有限な否定式を後置引用の拒否へ共用し、言う系以外6動詞の現在/過去・常体/丁寧36表現で本人への誤帰属を補修する。否定を含む不透明speakerは既存の残余marker検査で拒否し、旧言う系からの間接的な誤閉鎖を防ぐ。閉鎖する肯定過去14形は維持する。拒否prefixを完全閉鎖や引用内容の否定へ転写せず、一般名詞文法・共有命題・原文証拠を保持。

合成40入力で25出力保留、6誤所在除去と前後2行動保持、9不変（未知/重ね修飾と肯定現在発言の未対応3例を含む）。前後55投影と実RN model一致、原文出典・通常補足・訂正/撤回・期間差、6非commit/6合成保存再読、対象18 tests／1454 subtests成功。source `8926eef92439cf83dee5ca564b640119e3814e23`、CIと詳細は06/API handoff u246。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT。一般引用作用域/未知speaker・肯定現在発言と本人実機/稼働DB/正式商品受入れは未完了。未配置、weekly §5.5の本人生成→保存再表示を待たせる追加前提にしない。

## 3.77 u247 現在形の発言でも引用の帰属を保持（2026-10-12・未配置）

「私は職場にいた。と親しい友人が話す。」等で、引用内の本人表現を本人の事実へ誤帰属する不具合を修正。既存7動詞の肯定現在14形 `_PRESENT_SPEECH` を後置引用の拒否へ共用し、不透明speaker内部の現在発言による誤閉鎖も防ぐ。拒否prefixは完全host閉鎖の根拠にせず、肯定過去だけの閉鎖・一般名詞文法・原文/証拠を維持する。

合成34入力で19保留・7誤所在除去と前後行動保持・8不変（既存誤帰属3例を含む）。実RN model47投影の本文一致、新規7入力の非commit/7入力の合成保存再読、出典・補足/訂正/撤回・期間差を確認。対象20 tests／1804 subtests成功。source `ae53d726d4df27e3c145d7e93f8900f652211c79`、CIと生成全文・限界は06/API handoff u247。未知/重ね修飾話者・前方現在報告等、一般引用作用域と本人実機・稼働DB・正式商品受入れは残件。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT、未配置。

## 3.78 u248 前方現在発言でも引用の帰属を保持（2026-10-12・未配置）

「友人が話す。私は職場にいた。」等の現在形の前方発言を見落とし、後続の希望/所在/担当/行動/感情を本人の事実へ変える漏れを修正。Analysis内で既知の明示話者＋現在14形の全文一致を確認し、同fieldのprefixと同record別fieldだけへ適用する。既存speaker/topic式の共通化は後置文法と等価。先行記述・別record・u247の後置引用前後を保持し、肯定過去だけの閉鎖・共有Plan/source helper・原文出典を維持する。

合成34入力で18保留・7誤行動除去と先行行動保持・9不変（未対応4例を含む）。実RN model50投影の本文/identity一致、新規7非commit/14合成保存再読、出典・補足/訂正/撤回・期間差を確認。対象22 tests／2010 subtests成功。source `8bf533ea633cab38e59c890bf755c43635dc87a1`、CIと生成全文は06/API handoff u248。前方否定/未完発言・未知/重ね修飾話者、一般引用作用域と本人実機/稼働DB/正式商品受入れは残件。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT、未配置。

## 3.79 u249 前方否定発言でも本人帰属の未確定を保持（2026-10-12・未配置）

「友人が話さない。私は職場にいた。」等を本人の所在/希望/担当/行動/感情へ誤帰属する漏れを修正。u248のAnalysis内前方guardで、既知の明示話者＋既存7動詞の否定42形も全文一致で確認する。既存の否定式を共用し、「ないです」を全文一致できる形へ整理。否定発言の実行や後続内容の否定を認定せず、帰属未確定として扱う。

同fieldの先行記述・別record・後置引用前後の独立内容・目的語付き本人発言を保持し、肯定過去だけの閉鎖、共有Plan/source helper、原文/証拠を維持する。主語省略・未完形・思考hostを語尾だけで新しい前方hostにしない。

合成40入力で25保留・7誤行動除去と先行行動保持・8不変（未対応3例を含む）。実RN model55投影の本文/identity一致、新規7非commit/14合成保存再読、出典・補足/訂正/撤回・期間差を確認。対象23 tests／2264 subtests成功。source `a70ab180519fa4cfe3250f8d4766beebdc97ad3e`、CIと生成全文は06/API handoff u249。未知/重ね修飾話者・未完発言・否定思考、一般引用作用域と本人実機/稼働DB/正式商品受入れは残件。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT、未配置。

## 3.80 u250 既知修飾が重なる話者の引用と独立内容を分離（2026-10-13・未配置）

「私は職場にいた。と親しい新しい友人が言った。」の引用を本人の所在にする誤りと、「知っている親しい友人が語った」等の後で独立行動を消す不整合を実engineで再現。前方の現在/否定発言も同じ話者式の不足があった。

Analysis compilerの既存話者修飾を完全な既知単位の連続にし、前方/後置hostへ共用する。肯定過去host全文一致の後だけ、証明済みprefix内の知っている/知っていたをlocal scope検査から除く。原文・UTF-8/scalar証拠・終端/残余marker/入れ子拒否を保持し、未知副詞/連体節、一般名詞文法、共有Planを広げない。

合成32入力で15保留・6誤所在除去と前後行動保持/回復・5先行行動保持・6不変（未対応2例を含む）。実RN model49投影の本文/identity一致、新規6非commit/10合成保存再読、出典・補足/訂正/撤回・期間差を確認。対象15 tests／1041 subtests成功。source `e9bd8469170fe827c074b155915986cbc1ecb1b5`、CIと生成全文は06/API handoff u250。未知修飾/未完発言・一般引用作用域と本人実機/稼働DB/正式商品受入れは残件。STRUCTURE_MAP_DELTA_NONE・TECHNICAL_CREDIT、未配置。

## 4. Period source-set freeze

`AnalysisObservedMapRequest`:

```text
request_id
authenticated_owner_scope
period_start / period_end
members[]:
  saved_record_ref
  saved_record_version
  member_role = PERIOD_RECORD_IDENTITY
  source_commitment
  inclusion_status
  inclusion_or_exclusion_reason
  child_source_envelope_refs[]:
    ORIGINAL_INPUT exact1
    optional SUPPLEMENTAL_ANSWER exact1
source_set_version
dedupe_policy_version
comparability_policy_version
analysis_policy_version
locale = ja-JP
```

source adapter minimum duties:

- same-owner entitlement
- period inclusion / exclusion reason
- record version freeze
- duplicate detection
- source ordering evidence
- privacy class
- conflict / missing source preservation
- Piece / Emlis bodyとsimulation outputのsource mixing拒否

`members[]`はparallel arrayにせず、record identity / version / membership role / commitment / include-exclude reason / child envelope refsを一objectへ束ねる。`PERIOD_RECORD_IDENTITY`はSourceEnvelope roleではない。included recordのoriginal / supplemental childだけを別meaning-bearing SourceEnvelope refとして持つ。

一件の記録を傾向へ昇格しない。record countだけでroute edgeを作らない。

## 5. Event frame

各recordから次のtyped frameを作る。

```text
scene
role
attention_or_thought
action_or_nonaction
immediate_result_or_aftermath
participants
temporal_scope
polarity / modality
unknown fields
source evidence refs
conflict refs
```

欠けたstepをfixed labelやgeneric resultで補わない。partial frameはvalid resultである。

## 6. `GroundedMeaningGraph` and `HypotheticalScenarioGraph`

`GroundedMeaningGraph`はsource-grounded observed / derived / user-confirmed / user-corrected / unknown / conflictだけを持つ。

```text
epistemic_state:
  SOURCE_EXPLICIT
  FORMAL_DERIVED
  USER_CONFIRMED
  USER_CORRECTED
  UNKNOWN
  CONFLICT
```

IFは別graphである。

```text
HypotheticalScenarioGraph
  scenario_graph_id
  scenario_graph_version
  base_observed_map_ref
  base_route_ref
  branch_point_id
  branch_intent_source_ref
  constraint_source_refs[]
  scenario_nodes[]
  scenario_edges[]
  unmodelled_factors[]
  status
```

observed graphをIF nodeでmutationしない。IF graphのstepはoriginを必須とする。

```text
OBSERVED_ANCHOR
USER_CHOICE
SIMULATED_EXTENSION
UNKNOWN
```

## 7. Observed route model

### 7.1 Path nodes

Observed route pathのnode kindは次だけである。

```text
SCENE
ROLE
ATTENTION_OR_THOUGHT
ACTION_OR_NONACTION
IMMEDIATE_RESULT_OR_AFTERMATH
```

protective、burden、unknownはpath nodeへ混ぜない。

### 7.2 Observed edges

```text
OBSERVED_ORDER
REPEATED_COOCCURRENCE
```

- `OBSERVED_ORDER`: same-record等のexplicit order evidenceがある。
- `REPEATED_COOCCURRENCE`:複数sourceで一緒に現れるが、direction / causalityを主張しない。

共起を矢印因果へ変換しない。

`SOURCE_EXPLICIT` / `FORMAL_DERIVED` claimと上記edgeにはexact evidence refsを必須とする。evidenceなしobserved claimを`UNKNOWN`で代替しない。

### 7.3 Unknown gap

`UNKNOWN_GAP`は別identityで、次を持つ。

```text
gap_id
between_node_refs[]
missing_scope
reason_code
source_set_ref
```

unknownはobserved factではなく、足りない範囲を示す非矢印markerである。

## 8. Protective / burden annotations

protectiveとburdenはroute pathではなくnon-sequential annotation claimである。

```text
AnalysisAnnotationClaim
  annotation_id
  kind = PROTECTIVE | BURDEN
  target_node_or_edge_ref
  annotation_state = SOURCE_EXPLICIT_ANNOTATION | EVIDENCE_BOUND_INTERPRETIVE_HYPOTHESIS
  evidence_refs[]
  uncertainty
  alternative_explanations[]
  forbidden_promotions[]
```

direct source statementとinterpretive hypothesisを分ける。`INTERPRETIVE_HYPOTHESIS` edgeはannotation graphだけに存在し、observed route edgeへ入れない。

## 9. `ObservedSelfStructureMap`

```text
ObservedSelfStructureMapPayload
  kind = ANALYSIS_OBSERVED_SELF_STRUCTURE_MAP
  wire_kind = watashi.map.v2
  source_set_ref
  period
  route_graph
  annotation_claims[]
  unknown_gaps[]
  conflict_refs[]
  comparison_availability = NO_PREVIOUS | COMPARISON_PRESENT
  period_comparisons[] = exact0..1, canonical payload内へinline
  text_projection_ref
  visual_projection_ref

ObservedSelfStructureMap = GenerationArtifactBundle<ObservedSelfStructureMapPayload>
  artifact_id
  artifact_version
  artifact_kind = ANALYSIS_OBSERVED_SELF_STRUCTURE_MAP
  epistemic_partition = OBSERVED
  semantic_graph_ref
  experience_plan_ref
  primary_artifact = ObservedSelfStructureMapPayload
  realization_trace_ref
  quality_report_ref
  lifecycle_bindings
```

各period artifactは別identityである。latest pointer、history item、detail、text、graphは同じcanonical `artifact_id@version`へresolveする。comparison objectも同じimmutable stored artifactに含め、別のunresolved private locatorへ逃がさない。

### 9.1 Period comparison

```text
PeriodComparison
  comparison_id
  current_artifact_ref
  current_source_set_ref
  previous_artifact_ref
  previous_source_set_ref
  comparability_state = COMPARABLE | NOT_COMPARABLE
  reason_codes[]
  change_claims[]:
    change_kind = ROUTE_EVIDENCE_CHANGED
                | ANNOTATION_EVIDENCE_CHANGED
                | UNKNOWN_SCOPE_CHANGED
                | CONFLICT_STATE_CHANGED
    current_ref
    previous_ref
    evidence_refs[]
```

`NOT_COMPARABLE`では`change_claims` exact0、reason exact1以上とする。`COMPARABLE`でも差分を改善、悪化、原因、達成へ自動昇格しない。

previous artifactがない初回は`comparison_availability=NO_PREVIOUS`、`period_comparisons` exact0とする。safe projectionも`NO_PREVIOUS`を明示し、架空のprevious / change claimを作らない。

## 10. IF route

### 10.1 Request

```text
AnalysisIfRouteRequest
  base_observed_map_ref
  base_route_ref
  branch_point_id
  branch_intent_source_ref
  constraint_source_refs[]
  requested_candidate_count = 1..3
  analysis_if_policy_version
```

branch point / intent / constraintが足りない場合、Analysis ownerが`ClarificationRequest`を決める。Emlis question policyを流用しない。answerはsimulation-session sourceであり、period observed sourceへ入れない。

### 10.2 Scenario candidates

Analysis ownerはmeaningの異なるscenarioを1–3含む`IfScenarioCandidateSet`をexact1作れる。

- candidate間をsuccess / improvement / likelihoodでrankしない。
- best routeを自動選択しない。
- 1–3を並列提示する。
- required conditions、frictions、unknown、unmodelled factorsを表示する。
- result probability、future guarantee、optimality scoreを生成しない。
- 本人が示した案は対応する候補に保持する。進め方と必要条件が同じなら、本人案とAI案、読点の有無、未知の結果の書き方の違いだけで候補を増やさない。 意向や制約をそのまま写した手順や、本人案の出所を使い回したAI案は別の候補に数えず、具体的な別案を確かめる。
- 本人案の候補は、本人が入力した出所と行動本文の全文を照合し、表示する見出しをその原文から確定する。取得したモデル応答は原文のまま保存し、本人の候補と保存した関心の方向の再読でも同じ見出しを確かめる。
- 本人案が候補数より少ない場合は、残りの枠で本人の意向と制約に沿う別の手順を考える。アプリでは本人案を一つ以上入力し、残りを空欄にするとこの指定になる。同じ行事が終わる前という意向に対し、その行事が終わってから始まる単一手順のAI案は採用しない。

CMEE comparatorが選べるのは、同じscenario graphの`RealizationCandidateSet`だけである。意味の異なるscenarioをsurface qualityで一つへ選ばない。

### 10.3 IF scenario set artifact

```text
IfRouteSimulationPayload
  kind = ANALYSIS_IF_ROUTE_SIMULATION
  wire_kind = watashi.if-route.v1
  scenario_artifact_ref
  base_observed_map_ref
  base_route_ref
  branch_point_id
  scenario_graph_ref
  branch_intent_source_ref
  condition_refs[]
  unmodelled_factor_refs[]
  text_projection_ref
  visual_projection_ref
  scenario_display_label

IfScenarioCandidateSetPayload
  kind = ANALYSIS_IF_SCENARIO_SET
  wire_kind = watashi.if-route-set.v1
  candidate_set_id
  base_observed_map_ref
  base_route_ref
  scenarios[] = IfRouteSimulationPayload, exact1..3
  display_order[] = scenario_artifact_ref exact set
  selection_policy = PARALLEL_NOT_RANKED

IfScenarioCandidateSet = GenerationArtifactBundle<IfScenarioCandidateSetPayload>
  artifact_id
  artifact_version
  artifact_kind = ANALYSIS_IF_SCENARIO_SET
  epistemic_partition = HYPOTHETICAL
  semantic_graph_ref = candidate_set_id
  experience_plan_ref
  primary_artifact = IfScenarioCandidateSetPayload
  realization_trace_ref
  quality_report_ref
  lifecycle_bindings
```

scenario candidateの意味identityはcandidate set内で保ち、Bundleの`companion_artifacts`へ曖昧に並べない。全scenarioは同一`base_observed_map_ref` / `base_route_ref`へbindする。`display_order`は表示順でありrankではない。

branch point / intent / constraint不足時は`EngineOutcome(status=QUESTION_PENDING, artifact_bundle=null, clarification_request=...)`を返し、空の`HypotheticalScenarioGraph`やIF artifactを作らない。

## 11. `SavedRouteIntent`

userが明示保存した関心方向は、IF artifactともobserved mapとも別identityである。

```text
SavedRouteIntentPayload
  kind = ANALYSIS_SAVED_ROUTE_INTENT
  wire_kind = watashi.saved-route-intent.v1
  source_scenario_set_ref
  selected_scenario_ref
  selection_source_ref
  user_note_source_ref?
  saved_at

SavedRouteIntent = GenerationArtifactBundle<SavedRouteIntentPayload>
  artifact_id
  artifact_version
  artifact_kind = ANALYSIS_SAVED_ROUTE_INTENT
  epistemic_partition = USER_SAVED_INTENT
  semantic_graph_ref = selected scenario graph
  parent_artifact_refs includes source scenario set
  source_commitments includes user selection source + optional note only
  experience_plan_ref
  primary_artifact = SavedRouteIntentPayload
  realization_trace_ref
  quality_report_ref
  lifecycle_bindings
```

SavedRouteIntentは`ANALYSIS_SAVE_ROUTE_INTENT` operationでCMEEがcompileし、Analysis lifecycle serviceがauth、retrieval、persistence、read accessを所有する。userがscenarioを選択した操作を`SIMULATION_SESSION_MATERIAL` SourceEnvelope exact1としてcommitし、optional noteも別sourceにする。scenario set / simulation / scenario graphはderived parentでありsource commitmentではない。`selected_scenario_ref`はsource set member exact1でなければREJECTする。

saved intentをobservedへ自動昇格しない。後続記録との比較をachievement / failure / causal proofへしない。

## 12. Text / visual projection

CMEE shared graph projection protocolはsemantic edgeを発明しない。Analysis compilerが作ったtyped graphを表示planへ投影するだけである。

`AnalysisVisualPlan`:

```text
projection_id
projection_of = artifact_id@version
node_specs[]
edge_specs[]
lane_specs[]
group_specs[]
evidence_badges[]
unknown_badges[]
branch_markers[]
style_tokens:
  theme_ref
  layout_policy_ref
  accessibility_policy_ref
accessibility_linear_order[]
text_fallback_ref
```

V1-D observed mapでは`branch_markers` exact0でよい。V1-E scenarioではbranch point / user-selected branchを`branch_markers`で明示する。`group_specs`はvisual groupingだけを表し、semantic edgeやscenario rankを作らない。

visual semantics:

- observed route: solid + label
- simulated route: clearly labelled dashed + icon
- unknown gap: broken / dotted + unknown label
- user-selected branch: explicit marker
- 色だけに依存しない

RN rendererはAnalysis product ownerである。text / graph / accessible linear viewは同じcanonical artifactへresolveする。

canonical stored `watashi.map.v2` artifactはprivateで、exact evidence / source refsを保持する。API / RNへはaccess ownerがversioned safe projectionを作り、`projection_of = artifact_id@version`、visible node / edge / badge、anonymous evidence count、unknown / conflict / period comparison stateだけを渡す。raw body、private source ID、private evidence locator、source digestはprojection 0である。latest / history / detailが同じcanonical identityへresolveすることは、private stored JSONと全audience向けprojection bytesが同一であることを意味しない。

projectionでも`OBSERVED_ORDER`だけが`from_ref / to_ref`を持つ。`REPEATED_COOCCURRENCE`はunordered `endpoint_refs[]`で表し、矢印化しない。annotation / unknown / conflictはvisible labelだけのstring listにせず、safeな`target_ref` / `between_node_refs`を保持してgraph上の対応を失わない。

V1-E safe projectionは`watashi.if-route-set.v1`、SavedRouteIntent safe projectionは`watashi.saved-route-intent.v1`を使う。IF projectionはscenario origin、required condition、friction、unmodelled factorを保ち、rank / score / probabilityを持たない。SavedRouteIntent projectionはowner-authorized exact1で、選択scenarioとoptional noteだけを返す。どちらもobserved safe projectionへ混ぜない。

## 13. Safety and epistemic gates

hard reject:

- unsupported diagnosis / personality / hidden cause
- one record -> trend
- cooccurrence -> causal order
- observed / simulated / saved identity mixing
- protective / burden -> fact promotion
- future / probability / optimality claim
- filler step / generic result
- evidence ref absent observed claim / edge
- hidden conflict / insufficient data
- high-care IF without required confirmation
- Piece / Emlis voice or body reuse

valid failure resultはpartial map、unknown gap、conflict表示、IF unavailableである。fixed four-step fallbackへ戻さない。

## 14. Verification

V1-D proposed tests:

```text
ai/tests/test_cmee_analysis_v1d_source_adapter.py
ai/tests/test_cmee_analysis_v1d_intent_compiler.py
ai/tests/test_cmee_analysis_v1d_observed_route_realizer.py
ai/tests/test_cmee_analysis_v1d_vertical.py
ai/tests/test_cmee_analysis_v1d_negative_contracts.py
```

V1-E proposed tests:

```text
ai/tests/test_cmee_analysis_v1e_if_route_realizer.py
ai/tests/test_cmee_analysis_v1e_identity_separation.py
ai/tests/test_cmee_analysis_v1e_negative_contracts.py
```

machine acceptance:

- visible observed claim / edge evidence ref coverage 100%
- filler step / result 0
- observed graph simulation mutation 0
- simulated step origin label 100%
- future / causal / diagnosis / personality / optimality assertion 0
- text / visual / pointer / history identity mismatch 0
- unknown / conflict concealment 0
- safe projectionのraw body / private source ID / private evidence locator / source digest leakage 0
- policy-external projection read 0

Human Product Read:

- 観測・仮想・unknownを区別できる。
- 現在のrouteとして読めるが、人格診断に見えない。
- protectiveとburdenが原因断定に見えない。
- IFが正解や予測として押し付けられていない。
- actual RN表示でroute / branch / evidence / unknownが読める。

## 15. Migration and cutover

### 15.1 Stored artifact and wire identity

V1-D first storage candidateはcurrent self-structure report familyへimmutable `watashi.map.v2` JSONをadditive保存する。

```text
wire kind = watashi.map.v2
stored raw user body = 0
stored evidence refs = required
stored artifact_id@version = canonical
latest pointer / history item / detail / text / graph = same stored artifact
view-time meaning or route regeneration = 0
API / RN = audience-authorized safe projection_of canonical artifact
```

implementation前にfresh DB row contract、payload bytes、read/write latency、index / history cost、retention、RLS / accessをpreflightする。current table boundary内で成立しない場合、evidenceを落として通さず`NO_SAFE_ANALYSIS_V1D_STORAGE_STOP`とし、child tableまたはdedicated artifact storageをseparate Mash decisionへ出す。

existing tier、access、unread、dirty / refresh semanticsをregression gateに含める。historical `watashi.map.v1`はread-only version dispatchで既存rendererへ渡す。global V1-D activationがOFFの間はv1 generationを選べるが、V1-D active requestの失敗からv1へper-request fallbackしない。v2 payloadをv1 shapeとして解釈しない。

V1-Eのfirst storage candidateは、Analysis lifecycle ownerが`watashi.if-route-set.v1`と`watashi.saved-route-intent.v1`をobserved mapとは別artifact kind / namespaceでimmutable保存する。parent observed map、scenario set、selected scenarioのversion refを固定し、view-time regeneration 0とする。DB / RLS / payload size / latency / retention / read-policy preflightで安全に分離できなければ`NO_SAFE_ANALYSIS_V1E_STORAGE_STOP`とし、observed `watashi.map.v2`へ混ぜて通さない。

V1-E safe projectionはcanonical IF / Saved identityからAnalysis access ownerが生成する。IF / SavedのAPI / RN pathとstorage exact ownerはV1-E separate approvalでfresh固定し、それまでmaterialize 0である。

### 15.1.1 u95 actual storage fit-gapと別判断候補（当時未承認、u96承認済み）

2026-10-03にSupabase `cocolon-project` のcatalog／columns／constraints／grants／policies／view定義だけをread-only確認した。ユーザー行・入力本文は読んでいない。

- `myprofile_reports`はRLS enabled、authenticatedのown SELECT policyがあり、content_jsonを含む本人行の直接読取が可能。safe API serializerを通さずprivate evidenceを取得できてしまう。
- `self_structure_reports`は同tableの全列view、security_invoker=true、service_role SELECTのみ。viewが限定されても基底tableの本人direct SELECTは残る。
- uniqueは`(user_id,report_type,period_start,period_end)`、期間列はdate。既存latest writerは固定1970期間へmerge-upsert、monthly writerも同uniqueへupsert／旧schema行削除を行う。private immutable versionの格納先にはそのまま使えない。
- `emotions`のcreated_atはtimestamp without time zone、既存saved-input ownerはUTCと定義。version／deleted_at列はなく、exact7field commitmentと実在本人行を使う。
- byte／latency／history costの実測や新schema validationは未実行。既に確認できたprivate read／immutabilityの不成立に対し、無関係な前段測定を増やさない。

従って現行tableへの格納は`NO_SAFE_ANALYSIS_V1D_STORAGE_STOP`。上の§15.1に従い、次の**1案をMashの別判断へ出す**。この段落は承認済みschemaへの変更ではなくreviewable proposalで、SQL／table／flagはまだ追加・適用していない。

| 候補 | 内容 |
|---|---|
| 保存先 | 同じSupabaseのbackend専用`analysis_observed_artifacts` table 1つ。外部service追加なし |
| identity／access | immutable artifact_id＋version、本人owner、期間、report mode。user削除へ連動、RLS enabled、anon／authenticated直接権限なし、service_roleのみ |
| 内容 | raw user body 0。closed serializerでcanonical evidence refs／source commitments／graph identityと、生成時のsafe projection／textを保存。`asdict(current artifact)`による原文label保存は禁止 |
| freshness／削除 | commit時に本人・tier・source set／version／補足revisionを同transactionで再照合。元記録・補足の変更／削除時は影響artifactを無効化／削除し、readでも検証。request-local再読取をatomic writeと扱わない |
| API | 既存self-structure latest／history／detailのV2分岐だけへ接続。同じ保存identityからsafe projectionを返し、view-time意味再生成0。Free履歴不可・Plus deep不可をserverでも実施 |
| legacy | 旧myprofile_reportsと旧rendererを履歴用に維持。MyProfile互換はcanonicalへdelegate。`/mymodel/infer`／cron／workerの旧builderにprivate metaを共通追加しない |
| 進め方 | この保存方式の判断後にmigration／serializer／保存RPCとAPI差分を実装・検証。現在のPR反映からDB適用・公開cutoverへ自動進行しない |

既存tableのdirect SELECT権限と全旧writerを変える方式より、分析専用の1 tableへ限定する方が変更範囲が小さいため推奨する。旧table全体の権限を黙って剥奪して設計条件を満たしたことにはしない。

### 15.1.2 u96/u97 承認済み保存実装・DB適用

Mashの同じDBへのserver専用table1追加承認により、上記案を実装した。実migration `20261003204421 / analysis_observed_artifacts`、source `supabase/migrations/20261003134440_analysis_observed_artifacts.sql`。14列・14制約・4 index・6関数・5 triggerを事後照合し、関数body全文一致。RLS有効、anon/authenticated直接権限0。private evidenceのsource refs/commitmentと既に生成したsafe text/projectionを保存し、原入力JSON/private node labelは保存しない。

新owner `analysis_observed_service.py` がSQL snapshot→既存CMEE→closed serializer→atomic commit→safe readを担当。DB guardはCMEE commitmentと別namespace。READ COMMITTED＋auth KEY SHARE NOWAIT＋4source表SHARE NOWAITで全cohort/tierを再照合する。生成はlock外。競合409・ACK不明503。source/補足変更・削除、account削除で関連artifactを除去し、read時も再照合。table lockは他user書込にも短く競合し得る。

既存latest/status/monthly/history/detail/unreadへ同じ保存identityを接続。読取で意味を生成し直さず、保存text/graphの一致を検証。旧履歴はaccess後に混在表示し、Free履歴とPlus deepをserverで拒否する。status/latestはmode＋期間で選別してからlimit。RN既読は表示したprojection_ofに固定。

`COCOLON_ANALYSIS_OBSERVED_MODE`はoff既定／read_only保存読取／development生成保存。稼働envは未変更。monthly include_secret=false/now_isoは未対応400。旧/mymodel・cron/workerは今回変更しておらず、下記global単一owner cutoverの完了ではない。

Python54、RN11＋旧互換2、隔離PGlite31項目PASS。実ユーザー入力の生成・稼働APIの保存往復・複数接続負荷・nativeは未確認。適用応答待ちの停止からの再開経緯、実権限、既知範囲、次の指定API開発配置は06/API handoff末尾u96/u97に記録。全file mapはAnalysis map §4.7。

### 15.2 One-owner cutover

V1-D activation packet:

```text
new observed-map generation owner exact1
current Watashi Map v1 generation owner active ingress 0
per-request silent fallback 0
dual-write / dual-render truth owner 0
```

old renderer / API shapeをcompatibility projectionとして使う場合も、truth generation ownerはexact1とする。安全なmigrationができなければ`NO_SAFE_ANALYSIS_V1D_CUTOVER_STOP`。

V1-E activationはV1-D後の別packetで行う。V1-DとIFを一度にactivateしない。

## 16. Completion

```text
CMEE_V1D_ANALYSIS_OBSERVED_ROUTE_OPERATIONAL
```

requires:

- period sourceからpartialを許すevidence-bound observed routeを作る。
- observed / annotation / unknown / conflict identityが分離する。
- latest / history / detail / text / visualがcanonical identityへ一致する。
- current generic fallback ownerがactive ingress 0になる。
- Product Readとactual RN proofを通過する。

```text
CMEE_V1E_ANALYSIS_IF_ROUTE_OPERATIONAL
```

requires:

- observed mapをmutationせず1–3 scenarioを作る。
- candidate set exact1内でsame base map / routeを持ち、表示順をrankへ昇格しない。
- scenarioをrank / optimal選択しない。
- observed / hypothetical / saved identityが分離する。
- user selection sourceとderived scenario parentを分離する。
- IF / Savedのseparate immutable storage / safe projectionを通過する。
- simulation safety / clarification / display proofを通過する。

V1-DまたはV1-Eをthree-core completionへ自動変換しない。

<a id="cmee-p2-analysis"></a>

## 2026-10-23 — P2：未採用候補から観測graphまでの対応差分（PROPOSED_ONLY）

固定原本：Cocolon PR30 `141973b4eb35428b50e09cb5c74e9a0f7e2aa208`、API PR3 `b7eb534d44658549896baf449e7c319d49d14396`。P1の材料投影は実装済み。本節は候補要素と既存型／検査の対応を具体化する設計案で、実admission・意味型・compiler・safe projection・guard・保存contractを変更していない。モデル接続／新本文生成／本人DB／配置0、候補は全てNOT_ADOPTED。現在の商品・稼働・未完了は[全体現在地](../../../00_cocolon_current_product_and_state.md)へ戻る。

共通提案schemaとclaimごとの根拠束縛は[05のP2](05_json_schema_and_versioning.md)が所有する。以下の「型へ写せる」は形状上の収容先を指すだけで、正しい解釈・観測済み・表示可・商品合格を意味しない。モデルの自己採点、根拠quoteの位置一致、手書き対応例から採用状態を発行しない。わたしマップの観測graphと、未実装のIF／SavedRouteIntentは別のまま扱う。

### P2-D1. 各候補要素の正確なfield対応

実source prefixはAPI `ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/`。

| 候補の意味要素 | 現型の正確な収容先 | 保持条件・表現差分 |
|---|---|---|
| 凍結source・期間・全member | `AnalysisSourceSet.source_set_ref/owner_scope/period/members/sources`、`AnalysisSourceMember.saved_record_ref/saved_record_version/source_commitment/inclusion_status/inclusion_or_exclusion_reason/child_source_envelope_refs` | `freeze_analysis_sources`が所有・版・親・LIVE・半開期間・重複・補足数を判定する。INCLUDEDだけの本人sourceを読む。期間外memberは除外根拠を保持し、本文を候補材料へ戻さない |
| nodeの分類・表示元・根拠 | `ObservedNode.node_ref/node_kind/visible_label/record_refs/evidence_refs/polarity/modality/temporal_scope/proposition/update_refs` | `node_kind`はSCENE／ROLE／ATTENTION_OR_THOUGHT／ACTION_OR_NONACTION／IMMEDIATE_RESULT_OR_AFTERMATHの5種。モデル分類だけで観測factにしない。claim IDとCMEE node IDを分け、引用・情報源の主体と本人主体を混同しない |
| 主体・格・述語 | `ObservedProposition.actor/arguments/predicate_lemma/source_parts` | `arguments`はcase particleと原文名詞の組、`source_parts`は全節内のgrammar roleとscalar範囲。モデルのparaphraseを原文partsのように扱わない。省略主体は省略として保持し、所有者一致だけでSELFへ昇格しない。新predicate／格解釈が現parserにない場合は未対応 |
| 肯否・確定度・時点 | `ObservedProposition.polarity/modality/temporal_scope/possible_content/result_state/dependent_form/scene_state/role_state/written_modifiers`、node側の対応3field | 部分否定、程度、報告scope、未完了、希望、過去／記述時点／相対日を保持する。現記述の意味と候補field間に差があれば保留。recordの`created_at`を全節の出来事時刻へコピーしない |
| 相対日・順序・同一機会 | `ObservedProposition.sequence_marker/relative_day`、source envelope・record単位のidentity | 「今日／昨日」は各sourceに束縛し、表示当日や別recordをanchorにしない。「前より」は比較対象未確定のまま。field順やrecordの日付順を、出来事順・因果へ昇格しない |
| 観測された関係 | `ObservedEdge.edge_ref/edge_kind/endpoint_refs/evidence_refs` | currentのedge種別はOBSERVED_ORDERとREPEATED_COOCCURRENCE。前者は明示順序の両端とmarker／全scope、後者は別の記録機会2件以上の根拠を要する。単なる「て」や同一recordの二field、原入力＋補足を因果・反復へ変えない。一般因果・条件・対比を新edge名で詰めるのは未対応 |
| unknown | `UnknownGap.gap_ref/between_node_refs/missing_scope/reason_code` | 現型は根拠欄を持たず、safe表示も5node種別／SOURCE_SCOPE／ROUTE_CONNECTIONの固定scopeを前提とする。対象付き「使いやすさ未確認」等をそのまま写すと対象・根拠が失われる。共通候補側の対象refs／dimension／根拠を保持し、native対応が未確定なunknownは保留。知らない内容を既知nodeへ補完しない |
| 本人の訂正／撤回 | `ObservedSourceUpdate.update_ref/operation/record_ref/target_evidence/answer_evidence_refs/replacement_evidence_refs`、`ObservedNode.update_refs`、annotationの`update_refs` | 現更新は同じ親の補足によるREVISE／WITHDRAWを`_active_sources`で扱う。ordinary補足は別sourceのまま。モデル判断だけで旧factを消さず、target・回答根拠・本人のoperationを束縛する。複数補足未対応を結合・除外で回避しない |
| 不一致 | `ObservedConflict.conflict_ref/target_refs/evidence_refs/reason_code` | 現行は同じ原source・field・相対日・同種scopeにおける限定的な肯否対立。原因・正解・同一機会を推定しない。一般の食い違い・複数解釈は型に入るだけでは採用不可。異なるrecordの役割／行動の違いを矛盾としない |
| 注記・負荷・守る意向 | `ObservedAnnotation.annotation_ref/target_ref/predicate_lemma/source_labels/evidence_refs/update_refs/kind/annotation_state/uncertainty/alternative_explanations/forbidden_promotions` | 現BURDENは「希望」と対比したつらい／苦しい、PROTECTIVEは限定された守る希望。A02-6の行動に付く「少し面倒だった」をそのまま現BURDENへ入れるとtarget／predicate／時点条件に反する。候補へ保持して未対応とする。原因・性格・診断・動機へ昇格しない |
| artifactと文章／図 | `ObservedSelfStructureMap.owner_scope/source_set_ref/period/graph/source_members`、`safe_projection`／`safe_text_projection`、`period_comparison` | source集合と期間に束縛された同一graphから文章・図を返す。自由なnarrativeを別の真実ownerにしない。新candidate graphが現safe再導出で通るとは主張しない。比較期間・保存・再読・権限の責任を引き継ぐ |

### P2-D2. A02-P1の固定source対応例

以下は固定fixtureを人手で対応づけたPROPOSED_ONLYの例。C0の`analysis_observed_route_not_established`とP1の「3sourceを材料として凍結できた」を両方保持し、ここで新しいnode／artifactを生成済みにしない。rangeは各元fieldのUnicode scalar半開区間。全記録の選択感情・強さ・created_atも元7fieldとして保持するが、それらから行動の原因や人格を作らない。

| 元source | 候補として保持する意味 | 既存型へ対応できる部分と保留／未対応 |
|---|---|---|
| `A02-4.memo[0,10)`「今日も連絡係だった。」 | 当日の連絡係という役割の本人報告。「も」は本人の表現 | ROLEと過去／相対日の型はあるが、現「担当した」等の有限証明へ原文を書換えて通さない。source-bound役割claimの採用は未実装。「も」だけで別記録との反復edgeを作らない |
| `A02-4.memo[10,31)`「まだ返事のない人がいることも残したかった。」 | 未回答者がいるという記述と、それも残したかったという過去の意向 | ATTENTION_OR_THOUGHTの候補と対象付き未確定を分離。「残したかった」を実際に記録した行動へ変えず、未回答者の理由・意図を補わない。一般scopeのnative採用は保留 |
| `A02-4.memo[31,44)`「前より待つ時間は短かった。」 | 本人が書いた相対的な待ち時間の比較 | 比較対象・基準期間は不明。`period_comparison`の改善や当期／前期差を生成しない。比較語を落として単なる「短い」へ縮めない。現native表現は未対応 |
| `A02-4.memo_action[0,31)`「回答済みと未回答を分けて途中の案内を送り、最終の返事を待った。」 | 分類・途中案内の送信・最後の返事を待つ行動 | ACTION_OR_NONACTIONの候補群と、どの順序が原文から成立するかを個別に保持。markerと両端の根拠なしでOBSERVED_ORDERを作らず、送信が待ち時間短縮の原因とも言わない。一般述語・複合scopeのadmissionは未対応 |
| `A02-5.memo[0,10)`「今日は道具係だった。」 | 当日の道具係という役割 | ROLEの型に収容先はあるが、現parserとの不一致を役割が無いことへ読み替えない。連絡係だった別recordとの違いは不一致／性格変化ではない |
| `A02-5.memo[10,27)`「数を照らし合わせられてほっとした。」 | 数を照合できたことと、その時の安堵 | 結果／余韻と関係scopeの候補を保持。ほっとした時点を現在へ変えず、「て」だけを一般因果edgeへしない。current feeling grammarへの収容・safe表示の保証は未成立 |
| `A02-5.memo[27,43)`「使いやすかったかは聞いていない。」 | 尋ねていないという非行動の記述と、今回材料に使いやすさの回答がないという対象付きunknown | 2責務を分ける。非行動型の収容先はあるが「使いにくかった」等の結果へしない。今回材料に使いやすさの回答がないことはA02-4の返事待ちとは別target（返事がまだないこと自体は本人の記述で、不明そのものではない）。現UnknownGapにはこの対象／根拠の専用表現がないため候補に保持して保留 |
| `A02-5.memo_action[0,25)`「道具を貸す時に数を記録し、返ってきた数と照合した。」 | 貸出時の記録、返却数との照合という行動・scope | ACTION_OR_NONACTION候補と時点scopeを保持。借り手・場所・数値・動機は補わない。recording→matchingの順序は根拠が成立する範囲だけで、どの「て」も因果にはしない |
| `A02-5.memo_action[25,33)`「全て戻っていた。」 | 全てが戻っていたという本人報告の結果 | IMMEDIATE_RESULT_OR_AFTERMATHの収容先はあるが、「全て」の対象照応をscope付きで確認する必要がある。任意の道具数や紛失防止成功の理由を作らない。一般照応の採用は保留 |
| `A02-6.memo[0,28)`「買う物は買えたけど、今日はメモを作るのが少し面倒だった。」 | 購入できたことと、当日のメモ作成に感じた軽い面倒さを両方保持 | 結果と負荷の対比候補。買えたから負荷が無い／面倒だから失敗した、のどちらにも統合しない。「少し」を落とさず、人格へしない。現annotationはwishに付くつらい／苦しいだけなので、この負荷annotationは未対応 |
| `A02-6.memo_action[0,22)`「買い物前にメモを作り、メモを見ながら買った。」 | 買い物前のメモ作成、メモを見ながら買ったこと | ACTION_OR_NONACTION候補と明示的な前後／並行scope。場所・買物の価値基準・将来の習慣を補わない。行動候補があってもSCENEを勝手に埋めない |

この3記録からSCENE全件・役割全件・一本の五段階ルートが必ず成立するとはしない。候補は欠けた段階・scopeをその対象とともに残す。期間内のrecord順は閲覧順／記録時刻であり、一つの出来事列ではない。異なる係・作業・日を同一場面へまとめず、性格・成長・成功原因を生成しない。全件でconflictを出す必要もない。保留のunknown／負荷を削ってgraphを成立させる案は採用しない。

### P2-D3. source検査の維持と、意味・表示の再設計箇所

| 実owner・関数 | 維持する検査 | 新admissionで別案が必要な部分 |
|---|---|---|
| `source_adapter.freeze_analysis_sources`／`_source`／`scoped_source_view` | 所有、LIVE、元7field、record version、supplement親／版／role／数、重複、半開期間、raw scalar/UTF-8／digest | candidateのquoteからnative `EvidenceRef`を作る時にもこのsourceを再利用する。既存locatorのfield／envelope座標を上書きせず、P1のprojection aliasと区別 |
| `intent_compiler.compile_observed_graph` | sourceごとの根拠、主体・肯否・時点、個別機会、原入力＋補足を一機会とする集計、未対応scopeの保持 | currentは`build_final_stage1_grounded_observation_plan`→`_fragment`→有限`_proposition`を通す。新candidateの要素を別の意味採用責任へ写す案が必要。有限parserに無いからsourceを無視する、またはguard全体を外す案にはしない |
| 同owner `_active_sources`／`_admit_ordinary_supplement` | 本人補足、原source、whole-clause訂正target、withdrawn材料の非復活 | 一般candidateのADD／REVISE／WITHDRAWはこの現有限target grammarとは別。対象不明を保留し、未変更意味・source時点を保持する。実source上限を増やしたことにしない |
| `_explicit_order_pairs`／`_opposed_claim_pairs`／`_proposition_meaning`／`compare_period_meaning` | 明示順序の根拠、同一機会の範囲、異なるsourceの非混合、比較期間の同等条件 | 一般言語の関係・同義性・不一致判定は現在のgrammar keyと同じ保証を持たない。モデルのrelationや一致判定をそのままedge／反復／期間差へ採用しない |
| `observed_route_realizer._safe_label` | node.propositionとnodeの肯否・確定度・時点の一致、sourceに即した表示 | 現在は`_proposition(node.visible_label)`または限定te形の全再導出とpropositionの完全一致が必須。新解釈を入れてもsafe表示はそのまま通らない。新意味profile・表示検査を定めるまで未採用を維持 |
| `ObservedSelfStructureMap._unknown_gap_projection`／`_annotation_badges`／`_conflict_badges` | unknown対象、注記とrouteの分離、原因・性格・診断の非追加、不一致両端 | 対象付きunknown、行動に付く過去の軽い負荷、一般conflictは現型／固定labelと一致しない。labelを偽装して通さず、表現・対応範囲・失敗結果を具体化してから変更案とする |
| `analysis_observed_service.private_storage_evidence`／`_checked_projection`、既存read／commit owner | 原文・private propositionを公開／保存DTOへ出さない、閉じたfield集合、owner／期間／source集合・保存identity、再読で意味再生成0 | 新type／scope／annotationを加える場合、pure graphだけでなくserializer・saved-wire validatorも影響先。P2はそれらを変更せず、新型を既存DTOへ黙って保存しない |

P2の結論は「sourceは保持できるが、一般候補を既存graph・safe表示へ採用する責任と表現に未対応差がある」。型の形状対応がある要素、根拠／読みを確認するまで保留する要素、native contract自体に表現がない要素を混同しない。全source／必要意味を保存した同一候補から、採用・保留・未対応の理由を示す案を次の実装判断へ出す。実compiler／guard／DB／API／RNの変更は未実装・未承認であり、本設計反映から自動開始しない。

<a id="cmee-p5-offline-gap"></a>

## 2026-10-23 — P5内部準備：実sourceで確認した採用・保存差分

未実装。確認API原本723ce9f。P3 Emlisの承認をAnalysisへ拡大しない。次の実装判断はP4 Pieceへ絞り、本節はP5の具体案を作る際に戻る調査結果とする。P1 source-only freeze／半開期間／owner／元7field／版／locator／補足上限を再利用できる。

| 実owner（API `ai/services/ai_inference/`から） | 今の制限と、P5案へ明示すべき差 |
|---|---|
| `cocolon_meaning_experience_engine/cores/analysis/intent_compiler.py`の`UnknownGap` | 対象node／scope／reasonだけで、不明そのものの根拠fieldがない。本人明示の不明と、今回の材料に回答がない状態を分け、対象・由来・解消状態・根拠を保持する新private表現が必要 |
| 同directory `observed_route_realizer.py::_safe_label` | 旧有限parserのproposition完全再導出が必要。新candidate snapshotを意味の起点にするなら、新profile専用の根拠付きlabel責任を設計する |
| 同`_annotation_badges`／`analysis_observed_service.py::_checked_projection` | 現在SELFの希望＋「つらい／苦しい」の有限注記。行動への過去の「少し面倒」を同型へ偽装できない。対象・過去時点・程度・購入肯定結果との対比を保つ別の注記責任が必要 |
| `analysis_observed_service.py::private_storage_evidence` | raw label／propositionを保存せず、unknown独自の根拠も現型にない。新意味を保存して復元するにはserializer／validatorまで一体設計が必要 |
| repository root `supabase/migrations/20261004041627_analysis_period_comparison.sql` | private evidenceのschema allowlistはv1/v2。新snapshotを既存DBへそのまま流せない。最初はpure artifactと版付き隔離serialize/reloadに限定する案を推奨。SQL変更・実DB適用は今回0 |

A02-P1のP2手作業12claimは完成native graphではない。`a.notice`（分類／送信／待機）、`a.tools_action`（貸出時記録／照合）、`a.buying`（メモ作成／見ながら購入）は複数行動をまとめており、原field範囲と必要意味の個別bindingを詰める必要がある。新candidateを旧有限parserへ合わせて削減しない。材料に使いやすさの回答がないことを、本人が知らない／使いにくい／返事待ちへ変えない。行動順を原因、同一期間を改善、複数記録を反復傾向へ補完しない。

想定するP5の最小到達先は、凍結3記録→版付き採用snapshot→根拠付きgraph→同一graphの文章・図→同一artifactの隔離serialize/reload。一般conflict／複数補足／期間比較／IF／Saved／通常applicationは含めない。型・全必要意味・独立検査・保存再読の具体案を完成してから実装判断する。今回の構造追加・本文生成・試験・DB・Render・モデルは0、STRUCTURE_MAP_DELTA_NONE。

<a id="cmee-p5-offline-analysis-proposal"></a>

## 2026-10-23 — P5具体案：意味・不明・軽い負荷を保つAnalysis内部経路

**PROPOSED_ONLY／新admission未実装。** 固定確認原本はAPI `4fd8db4f5ad24336368a63f09f9d88170ab41fa0`、Cocolon `967c7d49fb2b075d3b218998cbe616b5bb37eeee`。MashのCMEE内部準備継続指示により、P4完了後に残る本案を具体化した。P4の承認をAnalysisの新意味契約へ拡張しない。旧P5-gapの723ce9fは調査時点の履歴である。

目的は、モデル選定前にA02-P1の必要意味を落とさず、候補→immutable snapshot→根拠付きprivate graph→既存唯一realizerの文章・図→同一private保存再読へ通せる最小内部単位を作ること。行わない場合、P1の材料保持と未採用候補までで停止し、対象付き不明と行動負荷を旧graphへ偽装できない状態が残る。

### P5-1. 原材料・分割・意味の固定

[手作業の全具体例と位置検査](../../../observation_learning/trials/2026-10-23-current-four/analysis_semantic_admission_proposal.json)を保存した。既存P1/P2/C0の結果・packetは上書きしていない。P1 requestは`prep-747095ce8bd8f10e87900a149eafac68a88a82d9e13975808c2639baa6a30251`、source setは`analysis-set:7108340b2d886b44aa7ec1328a7723a059059ee4b122f783f35a69898cc67416`。期間は`[2026-10-07T15:00:00+00:00, 2026-10-14T15:00:00+00:00)`、Plus、原入力A02-4/5/6の3件、補足0・比較前期間なし。

18は本案の保持単位数で、18件の独立した出来事を断定する数ではない。**16 node候補＋従属scope1＋負荷注記1**に分け、接続詞・句読点を含む原文11文groupを並行保持する。省略された行為者をownerからSELFへ変換しない。明記された名詞・問い内容・名詞化行動は原格付きargumentとして残す。

| 元field・scalar半開範囲 | private保持先・必要意味 |
|---|---|
| A02-4 memo 0:10 / 10:31 / 31:44 | ROLE「今日も連絡係だった」／過去の意向「まだ返事のない人がいることも残したかった」／比較基準未確定の待ち時間比較。今日・二つの「も」・意向内の内容を保持。記録完了／反復回数／前期間の改善へ昇格しない |
| A02-4 memo_action 0:12 / 12:20 / 21:31 | 分類／途中案内の送信／最終の返事を待つ、の3 node。分けて・送り、の従属連結と全文groupを保持。返事の受領や短縮原因を作らない |
| A02-5 memo 0:10 / 10:21 / 21:27 / 27:43 | ROLE／照合に関する従属scope／過去の安堵／使いやすさを尋ねていない非行動。`照らし合わせられて`は原形scopeとして残し、独立した能力・受身の解釈や一般因果を強制しない。安堵の本文表現と元選択感情は別責務 |
| A02-5 memo_action 0:12 / 13:25 / 25:33 | 貸す時の数の記録／返ってきた数との照合／全て戻っていた結果。「貸す時」は時点文脈で、別の貸出完了nodeを追加しない。「全て」の対象や個数を補わない |
| A02-6 memo 0:7 / 10:28 | 購入できた肯定結果／当日のメモ作成が少し面倒だった過去の負荷注記。`けど[7:9)`、`メモを作るのが[13:20)`、`少し[20:22)`を保持。注記targetは同recordのメモ作成だけ。購入失敗・性格・つらさ一般へ変えない |
| A02-6 memo_action 0:10 / 11:18 / 18:22 | 買物前のメモ作成／メモを見るscope／購入の3 node。買物前の文脈と「ながら」を残し、record順やte形だけを厳密順序・成功原因へ変えない |

8関係は、TE1、連用連結3、安堵の従属scope1、留保1、買物前の文脈1、ながら1。全て根拠・両端・原marker・全文scopeを持つ**source scope relation**で、旧`ObservedEdge`のOBSERVED_ORDER／REPEATED_COOCCURRENCEへ流用しない。route edgeは0。買物前の関係は同じ文の買物文脈と購入を結ぶ限定bindingで、一般照応や全記録の出来事列ではない。メモ作成への注記targetも同recordの明記されたメモ作成だけへ閉じる。

unknownは1件。`聞いていない`という本人記述の非行動と、`NOT_OBSERVED_IN_MATERIAL / NO_USABILITY_ANSWER_IN_MATERIAL`を分ける。後者は使いやすさの問い内容・対象unit・原根拠に加え、checked source setと今回対象の6 text field／digestを束縛し、「今回の材料には、使いやすさについての回答が記されていない」とだけ表す。非行動一文だけから回答不在を証明せず、本人が知らない／使いにくい／返事待ち／一度も回答を受け取っていない、へ変えない。

6fieldのhash一致だけでは「回答不在」の意味証明にならない。この固定材料を読取確認した限定profileの拘束から、unknownの由来・target・回答が観測されない範囲を別に照合し、candidateの自己申告を採用根拠にしない。負荷とメモ作成nodeのattachmentも同recordの明記された行動記述への対応であり、両文が同一出来事・同一時点だという新たな同定を加えない。

元7fieldと選択は全件保持。論理選択はA02-4平穏weak、A02-5平穏medium、A02-6平穏weak・不安weakの4件。元`emotions`／`emotion_details`の各indexをaliasとして保持し、8件に数えない。選択はSOURCE_SELECTION_RETAINED_NOT_TEXTUALIZEDで、行動の原因・本文の感情・強さへ転写しない。

### P5-2. 実装判断に出すexact pathと責務

API path prefixは`ai/services/ai_inference/`。新しい作者・汎用scanner・別serviceを作らず、次の4 production pathと同familyのtest／fixture各1へ限定する。

| exact path | 最小変更案 |
|---|---|
| `cocolon_meaning_experience_engine/engine.py` | exact `AnalysisObservedMapRequest`と新`AnalysisSemanticInputV1`の組だけ明示dispatch。semantic_inputなしの旧Analysisと既存Emlis／Pieceを維持 |
| `cocolon_meaning_experience_engine/cores/analysis/semantic_admission.py`（新） | P1 request／receipt、現owner／期間／全member／sourceを再束縛。closed採否、原文scope witnessの限定照合、全必要意味の被覆、immutable snapshot、独立検証、private serialize/reloadを所有 |
| 同`intent_compiler.py` | 新snapshot専用armから新private graphを構築。旧`compile_observed_graph(AnalysisSourceSet)`と旧型・parser・期待値を維持。候補unit refとCMEE node refを別に導出 |
| 同`observed_route_realizer.py` | 同一graphから新private artifactの文章・図を作る専用arm。唯一realizerのまま、旧safe projectionへ新graphを渡さない。完成artifactのauthor-free検査も持つ |
| `ai/tests/test_cmee_analysis_semantic_snapshot.py`／`ai/tests/fixtures/cmee_analysis_semantic_snapshot_v1.json`（新） | 原7field・上記手作業packet／意味・表示変異／中断・同一再読／旧経路の維持。既存fixtureとassertionを置換しない |

`source_adapter.freeze_analysis_sources`の所有者・LIVE・7field・版・重複・半開期間・補足親／数とlocatorを再利用する。最初のprofileはincluded original3件、補足0、比較なしだけ。別材料、範囲外の補足・比較等を黙って捨てて成功させない。fixtureのID/hashが同じという理由だけで意味を認めず、各主張・格・scope・時制・関係・unknown coverage・注記targetを別に照合する。一方で一般日本語理解を宣言せず、今回の有限scopeを超える解釈はHOLD／UNSUPPORTEDとする。

旧`_safe_label`は旧parserで全再導出し、旧`_text_from_visual`は非ORDER関係を反復共起として扱う。そのままの再利用では新意味が変わるため、新private schemaの文章・図分岐が必要。新graphを旧5段階完成ルートと呼ばず、足りないSCENE等を作らない。文章は初版では原文11文groupをrecord別に保持する限定表現と、範囲を明記したunknown表示。図も同じgroupと16 node／従属scope／注記／8 source scopeを持つ構造化private projectionとする。一般的な言換え・美文・RN描画の成立は含めない。

`analysis_observed_service.py`のserializer／`_checked_projection`、SQLのv1/v2 allowlist、public `watashi.map.v2`、RN／API／通常保存経路は変更しない。新snapshot／graph／artifactは全て専用schema/profileで、旧公開DTOや旧Safety合格へ付替えない。private file roundtripはcaller-managedで、実Auth・自動durability・Supabase保存の成立とはしない。[版付き型・状態案は05](05_json_schema_and_versioning.md#cmee-p5-analysis-schema-proposal)。

### P5-3. 採否・保存・検証・完了とSTOP

新意味起点は`analysis_candidate_snapshot.v1`、snapshot schema `cocolon.cmee.analysis_semantic_snapshot.v1`、admission/adapter各1案。採用はADOPTED_PROVISIONALだけで、未採用P1受取と区別する。HOLDは解釈を閉じられない場合、UNSUPPORTEDはprofile範囲外、REJECTEDは型／source／版／閉鎖field／根拠・意味改変。非採用時はgraph／artifactを作らない。有効材料のrequest refと理由は残す。本文・図生成失敗は採用snapshotを保持してartifact=null／UNAVAILABLEとし、採用を消したり古い本文を新状態へ付けない。

`AnalysisSourceSet`の外殻はfrozenでも内部`normalized`はmutable dictなのでsnapshotの正本へ保持しない。原7field・全packet・bindings・選択をcanonical JSON／immutable tupleへdeep freezeする。snapshot refはowner／operation request／P1 request／tier／期間／全member／source commitment／全意味・版から導出。node ID／graph IDはsnapshot確定後に導出し、snapshot hashへ循環投入しない。hashの再計算だけで改変を通さない。

private stateは意味確定／graph確定／完成artifactの段階を持つ。同owner・request・期間・全member・元sourceと版へrebindした上で、同snapshotの全拘束を検証する。意味以降の再開は候補の再取得・再採用を行わず、完成済みはcompiler／realizerを呼ばず保存した文章・図の同artifactを返す。実作者例外前に意味を隔離fileへ保存し、例外後に同fileから明示再開する確認までを一単位に含む。

| 検証軸 | 実装後の必須確認（本案では未実行） |
|---|---|
| 意味・source | 18単位／11group／8scope／unknown／注記／4選択を全被覆。別owner／record／版／期間、source改変、欠落・重複・余分claimを拒否。refだけ変えた同じ意味／原範囲の水増しも拒否し、正当な親group／childや別命題の同span共有と区別。意向→完了、否定→肯定、時点・比較基準・格・「も」・程度・従属scope・対象の改変をcanonical再hash後も拒否 |
| 文章・図の一致 | 同snapshot／graph refから全意味→node／scope／注記／文章可視範囲を照合。片側欠落・target差替え・肯否反転・反復／因果の追加・unknown由来改変・選択の本文追加を拒否。作者自身の自己採点では通さない |
| private保存・再開 | 意味／graph／完成のroundtrip、原入力・保存packetのmutable漏れなし、保存後の実作者例外から同snapshotで再開。完成再読は候補取得・再採用・compiler・作者を例外化しても同一artifact。schema/profile／bool-int等の厳密型・再hash改変も拒否 |
| 旧経路 | 旧Analysis generation／nominal relations／保存／期間／APIの必要対象、P1、P4、Emlis dispatchを旧期待のまま確認。全suite合格や既存広範囲失敗の解消へ換算しない |

新profile FRESHでは旧`_proposition`／`_parsed_proposition`／`compile_observed_graph`／`_safe_label`／`_text_from_visual`を例外化しても、専用compiler／唯一realizer armで成立することを確認する。完成reloadではreceive／admissionも例外化し、意味検証と再採用を区別する。変異はcandidate／snapshot／graph／artifact各層へ独立に入れ、完成readerの期待値をcompiler／作者の再実行で作らない。

旧Analysis回帰のexact対象は`ai/tests/test_cmee_analysis_v1d_vertical.py`、`test_cmee_analysis_nominal_relations.py`、`test_analysis_observed_storage.py`、`test_analysis_saved_period.py`、`test_analysis_observed_api.py`の5file（後4つも同`ai/tests/`配下）。P1の`test_cmee_preparation.py`、P4の`test_cmee_piece_semantic_snapshot.py`と既存Emlis dispatchの必要対象を加える。今回は実行0で、将来の成功数を先に申告しない。

完了は上記限定経路の実装、必要対象の成功、未加工の文章・private図payload・保存状態・失敗・限界とsource blobの記録、GitHub全変更path／全文／blob／headの読戻しまで。商品受入れ・モデル適格性の合格とはしない。新admission・型契約の追加なのでRule18 §11.3 LEVEL_3としてMashがこの具体範囲を判断した後に着手する。既承認P4や準備資料作成を再承認待ちへ戻さない。

増分は上記production4file＋test／fixture各1と既存前提資料の同期、外部費用0。実装時間は未計測で完了日を約束しない。材料を削って通す、旧検査を弱める、別作者／helper family／通常service／SQL／モデル／有料推論が必要になった場合はその拡張前でSTOPし、同案を完了済みにしない。有限profileで成立しない場合はHOLD／UNSUPPORTEDの証拠を残す。モデル選定後に一般化する際はこの限定profileを互換再読用に残し、黙って一般profileへ再採用しない。

今回の実施は、上記手作業案、既存source freeze／P1投影の同一性、55quoteのraw scalar／UTF8・digest／参照範囲検査、P1位置のみのCANDIDATE_UNREVIEWED受取1件まで。実admission／graph生成／本文・図生成／試験／C0／DB／Render／モデル呼出し0。STRUCTURE_MAP_DELTA_NONE、primary=BLOCKER_NARROWED、product_credit=0、PRODUCT_NOT_CLEAR、正式0/3、candidate_ready=false、automatic_progression=false。


<a id="cmee-p5-implemented"></a>
## 2026-10-23 — P5実装済み：原意味・同一文章／図・private保存再読

Mashの具体承認を受け、API [666b285](https://github.com/MassyuRed/mashos-api/commit/666b28517ef04aba170ebffe3c86980fea4c11bd)の6fileに実装。上のPROPOSED_ONLYは当初案の履歴で、現状態は限定offline実装済み。exact request＋AnalysisSemanticInputV1のみ新armへ入り、通常Analysis／service／SQL／public DTO／RNを変更していない。実型・canonical fieldの正本は[05 actual](05_json_schema_and_versioning.md#cmee-p5-actual-types)、全pathは01A、全未加工private stateと実本文・図はtrialのanalysis_semantic_snapshot_results.json。

新semantic_admission.pyは原3記録／Plus／補足0／比較なし、原文3構文familyへ閉じる。記録ID・owner・日付・カテゴリ・選択をfixture hashだけで認めず、現requestのP1・全member・元7fieldと、原文rangeに基づく主張／格／肯否／modality／時点／qualifier／parent／関係／unknown／注記／全選択を照合。別ID・ownerへ正しく再束縛した同構文も成立する検査を含む。一般日本語の理解ではなく、別の文言・補足・比較・tierはUNSUPPORTED等のまま。

実graphは16node＋従属scope1＋負荷注記1、原文11group、8source scope relation、route edge0、材料unknown1、論理選択4、根拠55range。省略主体・意向内内容・否定・過去／相対日・比較基準未確定・「も」・「少し」・留保・ながらを保持する。unknownの6field hashは位置／coverage拘束で、回答不在の意味はこの原材料を読取確認した限定構文から別照合する。負荷targetは同recordのメモ作成という記述で、同一出来事・時点や購入の原因を加えない。

実文章は原3recordのmemo＋改行＋memo_actionと「今回の材料には、使いやすさについての回答が記されていない。」の4section。原11文の保持で、自由な言換え・文章品質向上を主張しない。図は同一graphのprivate structured projectionで、旧五段階ルート完成やRN描画ではない。31realization trace＝18unit＋8relation＋unknown1＋選択4。非表出選択はnull可視範囲で保持し、不安・平穏・強さ・原因を本文へ足さない。

意味／graph／完成のprivate serialize/reloadを実行。意味保存fileの存在を確認して実作者RuntimeErrorを発生させ、採用snapshotとvalid graphを保持したUNAVAILABLEから同fileで明示再開。完成済みはreceive／admission／compiler／作者を全て例外化しても同一artifact・serialized stateを返す。原文を再解釈し直した採用ではなく、現requestへsaved snapshotを再束縛する検証である。実Auth・自動durability・本人DB保存は未確認。

最終9fileは905 passed／FAIL0／SKIP0、110.62秒、12058 subtestsは上乗せしない、既存warning1。新P5 112＋旧対象793。旧Analysis5file／P1／P4／Emlis snapshotを含む限定範囲で、全suiteや既存広範囲失敗の解消ではない。途中の旧staticmethodの誤patchとprivate境界の例外型漏れを修復。graph/artifactの改変自体は途中でも拒否しており、旧期待・assertionを弱めず最終成功。全履歴とruntimeはtrial§13。

実モデル／推論／重み／学習／課金／C0／実DB／Render／通常application／公開API／DTO／RN／merge／deploy0。追加GitHub CIは[skip ci]で0。STRUCTURE_MAP_DELTA_PRESENT、限定TECHNICAL_CREDIT、product_credit=0／PRODUCT_NOT_CLEAR／正式0/3／candidate_ready=false／automatic_progression=false。本承認単位は実装・必要検証・反映まで完了。一般化、通常接続、複数補足、期間比較、IF／Saved、商品文章品質は別残件。


<a id="analysis-cumulative-monthly-v1"></a>
## 2026-11-01 累積マップ・当時月次保存・閲覧プランの実装設計

Mashの§3.3構想と11/1採用案を優先する。旧28日期間・light/standard/deepの料金差はperiod.v1互換の履歴で、新cumulative.v1では現在mapの対象・内容を全plan共通にする。月次閲覧はFree最新2回、Plus12回、Premium全期間。元入力一般履歴の閲覧期限、Emlis履歴利用、こころ天気は変更しない。

### 保存と更新

- 認証ownerをAPIで解決し、専用source RPCがそのownerの原入力と適格な本人Q/A束縛を一つのDB snapshotで読む。secretを本人分析から除外せず、生成済みEmlis本文をsourceへ混ぜない。28日/100件の切捨てなし。100件ずつ完成graphを結合しない。既存source adapter・compiler・唯一作者を使って全体を再導出する。
- source guardはtier・時刻・Emlis生成本文・単なるthread revisionを含めず、原入力とQ/A束縛を含む。commit内で同じsourceを再検査。既存sourceと同じ場合は保存mapを再利用し、強制更新だけ別artifactを作る。新記録で古い入力・構造を自動的に対象外にしない。
- 編集済み原入力へ古い版の補足を付け替えず、除外した補足数を明示する。Safetyや意味未解決は明示されたreasonだけ記録単位で除外。owner/hash/schema不正を対象外扱いで隠さない。未解析/対象外の件数を表示し、全体を分析済みと偽らない。全対象IDはprivate削除依存へ保持する。
- immutable artifactは既存analysis_observed_artifactsへsource_profile=cumulative.v1で保存。月次table analysis_cumulative_monthsはowner/月/artifact参照/captured_atを保持し、同じartifactの本文・図を再読する。各JST月の最初の成功取得で一度capture。同月上書き・未保存過去月のbackfillなし。source不変なら同じartifactを後月にも参照でき、generated_atとcaptured_atを別表示する。
- monthlyは現在sourceへ再照合せず当時版を読む。currentは現在guard一致が必要。月次全体の順位を先に計算し、2/12/全の枠を適用してからpagination・id・monthを処理。古い未参照currentのID直打ちは不可。プラン変更だけで保存を削除しない。元入力/回答の明示削除、所有者変更、退会では関連派生物を削除し月参照もcascade。

### 表示・元記録・互換

latest/status/monthly ensure/history/detailの既存routeを維持してobserved有効時に累積ownerへ分岐。内部mode=standard、period=all、source_profile/map_context/report_id/snapshot_month/captured_atを追加する。旧monthlyはperiod版として保存し、新月次一覧へ混ぜない。現在mapと選択月の当時mapを縦に並べて本人が見比べる。旧adjacent equal期間の自動比較を転用せず、自動の改善/悪化/原因説明を追加しない。

根拠APIは認証owner+閲覧可能artifact+node内の原入力membershipを照合し、その記録・補足だけを開く。一般入力履歴の期限を全解除しない。分析後の編集では現在原文であることを表示し、当時の原文へ偽装しない。未保存の過去原文は再構成しない。

RNの現在/履歴/比較/根拠の取得はexpectedUserIdとowner/tier/request世代で束縛する。owner/tier変更時は旧画面を即隠し、月選択/根拠選択/閉じる後の遅着を捨てる。既読は旧myprofile_reportsではなく新artifact tableを使う。旧renderer/profileの互換検査は保持し、旧graphを新累積として表示しない。PDFの既存paid条件は履歴開放へ連動させない。

### 実装順と確認

1. SQL source/commit/read/月index/削除寿命と、map専用source admissionを実装する。
2. 既存Engineの全量生成、未解析範囲、同じ文章/図の保存再読、API分岐を接続する。
3. 共通現在map、月選択、当時/現在の比較、根拠参照、案内・購読説明を接続する。
4. 201件以上・古いFree原入力・複数補足・訂正・Safety混在、source競合、同月不変保存、2/12/全、降格/再加入、削除、owner/tier/選択の遅着を検査する。
5. fresh branchへsource・設計・地図・議事録を反映し、SQL/API配置と必要な最終アプリ配布を個別に確認する。機械成功を一般言語品質や本人実機確認へ換算しない。


<a id="analysis-model-fields-probe-v1"></a>
## 2026-11-01 — 実4Bへ早く進む最小CPU接続

Mashの分析残件開始指示とweekly§45.4を実行根拠とする。新private `analysis_model_fields.v1` は原入力の非空memo/memo_action全体を単位に、既存五種node又はUNRESOLVEDへ分類する最小の実モデル接続試験である。自由な分析文・因果・性格・別recordの同義統合を作る完成版ではない。通常生成を自動切替せず、明示offlineだけで既存ObservedGraph/唯一realizer/累積保存へ通す。

requestはowner・元source集合/版・期間・snapshot guardを束縛し、原文field全体を欠落なく送る。候補は全fieldを一回ずつ返し、全文quote・scalar 0..lenの一致を要求する。自由labelや部分切出しは受けない。モデル分類自体は未検証の候補で、原文にない主体・肯否・時点の正解を定数で捏造しない。型付きquoted fieldはそれらをAS_WRITTEN_UNRESOLVEDとして原文全体に保持し、可視labelにも分類候補と明示する。既存有限命題/label再解析armは変えない。

初回profileは比較なし・補足なしの小さな全source requestへ限定する。補足・訂正付きは原文復活を防ぐため明示UNSUPPORTEDとし、通常の補足/訂正経路は保持する。全sourceの既存Safety判定を維持する。対象の一部を黙って送らず成功にせず、入力が大きい場合も切捨てない。全量分割、subclause意味、一般補足/訂正、関係/共通点・IF/Savedは残件。

通常累積builderの明示candidate引数を使う場合のみ、新graphからmappedを導出し、分類候補があっても全対象をunparsedへ残す。UNRESOLVEDはSOURCE_SCOPE gap、関係未確定はROUTE_CONNECTION gapへ残す。文章・図・private evidenceは既存のObservedSelfStructureMapとstorage ownerを使い、既存projection検査→commit/readへ渡す。HTTP/本番有効化、公開DTO/DB/RNのshape変更なし。既存safe_projectionの原文非コピー保証は旧有限armに維持し、新profileだけは本人限定の完全原文引用を分類候補として表示する。

CPUは合成rawの引用/owner/版/guard/全量/補足拒否と同じ文章・図・保存再読を確認するだけ。一般理解品質の合格ではない。最小成功後、現Qwen3.5-4Bの少数実出力を同じ受口へ渡し、モデルの分類/未解決・出力形式・時間を主担当が読む。最初から追加学習を必須にせず、不足を見て次を判断する。


<a id="analysis-model-field-kinds-v1"></a>
## 11/2 — 番号と分類だけを受けるCPU接続（実装済み・新GPU未実行）

前回の実4Bは全4rawが位置/参照の転記で拒否された。Mashの本ターン「分析構造の残件作業を続けて」を、直前に説明したCPU側の入出力見直しへの継続指示として扱い、具体設計→限定実装→検証を行った。旧4callの承認/失敗rawは閉鎖のまま再利用しない。新private受理契約の追加であり、旧v1 rawを補修して通したという変更ではない。

### モデルと実行側の責務

新profile `analysis_model_field_kinds.v1`、入力schema `cocolon.cmee.analysis_model_field_kinds.v1`。モデルに渡す材料は全非空fieldの整数番号、元field_path、元textだけ。source_set_ref/field_ref/request_ref/文字座標/全文再コピーをモデル出力の責務から外した。原文、根拠、位置、owner/版/集合は既存sourceから再導出する。

モデルrawのclosed shapeは次だけ。各fieldの内容全体を既存五種node_kind又はUNRESOLVEDの候補へ分類する。混在、主体、範囲を判断できない場合はUNRESOLVEDと指示する。

```json
{"fields":[{"field":1,"node_kind":"UNRESOLVED"},{"field":2,"node_kind":"ACTION_OR_NONACTION"}]}
```

これは合成の形式例で、実モデル出力/正解教師ではない。番号は入力順1..Nのstrict int、全件数/順序/番号を完全一致させる。bool/float/string番号、欠落/重複/並替え/余分なkey/未知kind/重複JSON key/nonfinite/コードフェンスを拒否。旧v1へ自動fallbackせず、部分受理、sort、補完、位置修正、旧packetへの再組立てをしない。

ordinalだけのrawは別requestに対する由来を自己証明できない。そのため、信頼する一つのoffline実行側が、**call前**に新profileを含むfull request_refと、実際のsystem/user2messages（role/content/順序を含む）のcanonical UTF-8 SHA256を固定し、返った元rawのUTF-8 SHA256/finish/rawを同じresponse記録へ保持する。受口は再導出したsource/guard/request_ref/messagesとresponse binding、raw hash、stopを照合した後にJSONを読む。metadataをconsume時に別rawへ後付けして実callと呼ばず、raw単独の取込みは認めない。これはtrusted callerの対応付けであり、悪意あるPython callerによるmetadata丸ごと偽造を防ぐ署名/自己認証ではない。

### 実型・接続・互換

- 新private型2：`AnalysisModelFieldKindsInput(request, source_guard, request_ref, response=None)`、`AnalysisModelFieldKindsResponse(request_ref, messages_sha256, raw_sha256, finish_reason, raw)`。ともにfrozen/slots/repr=False。
- 既存semantic_admission.pyのprepare/new readerが、既存_model_fields_sourceの全source/Safety/空field/owner/版を再利用。新profileをrequest_refに含め、旧v1のref/messages/厳密拒否は維持する。
- v1/new readerは各々のstrict受信後だけ、同じ `_realize_model_field_kinds` で既存ObservedQuotedField→ObservedGraph→唯一realizerへ接続する。新semantic graph型、作者、storage ownerは作らない。
- Engineは新exact input型だけを明示dispatch。累積serviceの新prepareと既存buildの明示model_inputだけが使う。通常ensure/HTTP/旧finite/P5を自動切替しない。
- 全対象unparsed、関係0、polarity/modality/temporal_scopeはAS_WRITTEN_UNRESOLVED、可視labelは原文・分類候補。全UNRESOLVEDはmapなしでcoverageへ残す。補足/訂正/比較はこのprofileではUNSUPPORTED、通常の旧補足経路は保持。
- 原文の否定/時点/留保/絵文字が表示へ残るのはsource再投影の保証で、モデルが意味を理解した実証ではない。分類の妥当性、複合fieldの扱い、複数記録の根拠ある関係、一般補足訂正、IF/Saved、通常提供は残件。

### CPU検証と反映

API commit `f7a1389679f15dbb9f24c40c0c5ac0058423c106`。製品exact3：`ai/services/ai_inference/analysis_cumulative_service.py`、同`cocolon_meaning_experience_engine/engine.py`、同`cores/analysis/semantic_admission.py`。新test1：`ai/tests/test_analysis_model_field_kinds.py`。全4fileのremote全文/blob・親/変更path・branch headを照合した。intent_compiler/realizer/DB/RN/公開API/依存定義/稼働設定の変更0、追加CIはskip指定。

最終の重複しない対象は**819 PASS/FAIL0/SKIP0＝新34＋旧785**。既存の共有owner identityは別1 PASS/194 deselected、合計820 distinct。最初の新34は最終新34へ置換し、重複keyだけの4再確認やsubtestsを加算しない。初期6file665 PASS、最終new34＋別legacy148の5file182 PASS、job6 PASS。追加legacyの最初は親cwdでai import不可、owner検査の最初はCI指定PYTHONPATH欠落でtools import不可となり各collection/実行0。既存API root/CIのpath設定へ直し、製品/旧testの変更なしで必要対象を完了。既存Pydantic root_validator非推奨warning1種類を保持する。

同件数別requestのresponse全体/元rawだけの差替え、messages hash/request_ref、owner/版/guard、型/番号/JSON/finish、Safety/補足/比較、旧v1/default/P5を確認。正常な3field packetへ同値の重複keyだけを追加する対照も、JSON readerで拒否する。合成callから実graph/text/private evidenceを作り、隔離PGliteの実累積SQL commit→生成禁止のcurrent/monthly同一文章/図/ID再読、原source削除purgeを確認した。本人DB/実Auth/実4Bではない。

新artifactが成立した合成例は2可視record/2node/edge0/unparsed2。未加工のCPU例は[CPU example](../../../observation_learning/trials/2026-11-01-analysis-model-fields/field_kinds_cpu_example.json)、対象/環境失敗/件数は[CPU result](../../../observation_learning/trials/2026-11-01-analysis-model-fields/field_kinds_cpu_results.json)。これらは公開済み架空sourceに対するCPU機構検査であり、モデル出力/教師/品質受入れへ転用しない。

root華恋/Codex Work GPT-6が実装・読解・反映、別文脈agentはread-only監査のみ。Pro/Ultra/human品質受入れとは呼ばない。System Context最新cacheは未成立のままでfresh原本fallbackを使用。STRUCTURE_MAP_DELTA_PRESENT（新明示private model wire/typed inputと既存graph接続）、限定TECHNICAL_CREDIT、商品credit0/正式0/3/管理54.50％据置。

### 次の実4B一回（準備済み、今回実行0）

[固定要求2件](../../../observation_learning/trials/2026-11-01-analysis-model-fields/field_kinds_probe_requests.json)と[one-shot runner](../../../observation_learning/trials/2026-11-01-analysis-model-fields/field_kinds_probe.py)を保存した。AF01/AF02のowner/snapshot/原文は前回と同じ既見の架空例、指示/受口だけを新形式へ変える。base/保存fit38各2件、**新4生成・学習0・再試行0、process最大600秒**。これは旧runの再開ではない。単価$0.60/h以下ならprocess按分最大$0.10、準備/回収/保持/税等別。前回確認単価$0.58/hなら最大約$0.0967だが現在のPod状態/単価は今回未再照会。Podの再起動/停止/新規レンタル/課金操作はしない。

固定Qwen3.5-4B/revision851bf6e806efd8d0a36b00ddf55e13ccb7b8cd0a、保存fit38 SHA ad8b89e8974df9bfe7e804b8f67bbaac59e6cbb37042c3254fb58ffb64230d0a/config ef4b1aef621fb4e234ce6a05601efb62a987c3cf5d40f3995ca1b72200bab145、既存load_generator/pins/BF16/SDPA/non-thinking/greedy/context8192/max2048/各23秒を保持。tokenは実input_ids.shape[-1]で測定し切捨てない。600秒SIGALRMはimport/tokenizer/model読込/推論を含むhard bound、各23秒は既存StoppingCriteria期限。新out必須で上書き/二重実行しない。

runnerはcall前のrequest/messages記録→元raw/finish/response保管→新受口→同artifact/projection/text/private/coverageを回収する。成立時の再読は同一process内file＋既存validatorで、cold再開や実SQL保存と呼ばない。固定synthetic guardをSQL guardへ書換えない。全件拒否/全UNRESOLVEDもそのまま記録し、再生成しない。終了後はrootが外側で所有process/GPU不在と原本回収を確認。Pod停止/削除はMash指示に従う。GPUは本ターン実行0で、次の新実行指示から行う。


<a id="analysis-model-units-proposal-20261102"></a>
## 2026-11-02 — 根拠付き意味単位の最小案（提案・CPU設計のみ）

status=`PROPOSED_NOT_IMPLEMENTED`。最新原本はCocolon d78185cb/API f7a13896、weekly§49の実4B新4件は消費済みで再利用しない。Mashの「分析構造の残件作業を続けて」により、その次作業であるCPU設計を具体化した。今回は製品source/受口/型/既存testの変更0。CPUでは既存source prepareと座標検算だけを実行し、Engine生成/新reader/GPU/学習/SQL/通常有効化0。以下の新private契約の実装は別の具体承認対象であり、設計保存だけで採用済みにしない。

### 商品上の不足と、既存資産の再利用範囲

実4B接続は成立したが、field全体の一分類では、後悔の否定と他者の考えの不明、昨日の理解困難と今日の解決・感情を分けられない。目標は、元文脈を持つ意味候補と従属内容を、同じ根拠から読める文章・図へ結び付けること。分類受理件数を増やすための追加checkerではない。

| 現物owner（API `ai/services/ai_inference/cocolon_meaning_experience_engine/` 配下） | 再利用と境界 |
|---|---|
| `contracts.py` EvidenceRef、`cores/analysis/source_adapter.py` source_field_text | 元fieldの部分範囲と元envelopeのUTF8範囲へ戻れる。位置一致は意味の証明ではない。補足専用scoped_source_viewを架空の別record作成へ流用しない |
| `cores/analysis/intent_compiler.py` ObservedProposition / ObservedGraph | 主体・格・述語・否定・時点等の表現資産はある。通常propositionの有限再解析条件はそのまま保持 |
| `cores/analysis/semantic_admission.py` P5 unit/group/qualifier | 全文groupと部分単位・従属scopeを併存させる前例。P5は原3family/Plusと期待packet完全一致に閉じるので、AF01/02へ一般化済みとは扱わない |
| `cores/analysis/observed_route_realizer.py` _safe_label | 既存quoted armは全文・propositionなし・AS_WRITTEN_UNRESOLVED専用。部分quoteへ書き換えない。通常proposition armの完全な有限再解析も弱めない |

現有限inventoryをAFの語句だけで増やす案、全文専用v1へ部分引用を押し込む案、全substring候補を大量列挙する案は採らない。**新private `analysis_model_units.v1` と候補graphへ限定し、既存source・graph所有者・唯一realizerを使う**ことを推奨する。通常ObservedGraph/safe projectionへ未検証の部分意味を投入せず、旧P5/field/field-kindsの受理範囲も変えない。

### 提案するモデル入出力

入力はfield-kindsと同じ、source側で決めた順の整数field/field_path/text。新schema名は `cocolon.cmee.analysis_model_units.v1`。実call前のfull request_ref、owner/元版/guard、実messages hashと、返却後raw SHA/finish/rawをtrusted callerが対応付ける。署名やmetadataの自己認証とは呼ばず、raw単独の取込み・旧rawの変換・自動fallbackはしない。

モデルは原文から意味候補を**逐語引用で選ぶ**。長いID、文字位置、文字数、生成した説明文、原因・性格・相手の意図を返させない。旧runでquoteは保持された一方、end/IDを誤った観測を踏まえる選択で、今後のquote選択精度の保証ではない。source側は重なる出現も含む一意な完全一致から位置を導出する。複数一致・不存在は拒否し、最初の一致採用、文字正規化、曖昧照合、補修をしない。反復句は一意に特定できる長い引用が必要になる制限を明記する。

raw rootはexact `fields`、各fieldはexact `field,units`、全fieldを入力順に一回ずつ返す。`units`は0..8件、各unitは次のexact5key。空unitsも未解析として保持する。

| key | 新private契約の提案 |
|---|---|
| `quote` | 同じ元field内で一意な、空でない逐語引用。field本文の置換や別source化はしない |
| `node_kind` | path候補は既存五種の一つ、本人記載の不明/従属scopeならnull。新たな性格/感情分類を追加しない |
| `parent` | path候補と本人記載の不明はnull。従属scopeは同field内のunit番号1..N（bool不可）。自己参照・循環・field跨ぎ不可、根のcarrierまで最大2段 |
| `scope_role` | path候補はnull。本人記載の不明はWRITTEN_UNKNOWN。従属scopeはCONTENT_TARGET / UNKNOWN_CONTENT / ATTRIBUTIVE_CONTENT / TE_CONTEXT / WRITTEN_REASONの一つ。本人記載の不明/scope自体を独立factやroute nodeにしない |
| `qualifiers` | 0..6件、各exact `kind,quote`。kindはNEGATION / EPISTEMIC_EXPRESSION / RELATIVE_TIME / WRITTEN_MODIFIER / REASON_MARKER / EXPLICIT_ACTOR。quoteはそのunit内で一意な完全一致。意味の付与先は当該unitだけ |

unit番号は返却listの位置。path候補のparent/scope_roleは両null、WRITTEN_UNKNOWNはnode_kind/parentが両null、従属scopeのnode_kindはnullとする。従属scopeだけで終わるtreeは拒否し、各scopeを一つのpath候補又はWRITTEN_UNKNOWNへ束縛する。UNKNOWN_CONTENTは不明carrierの配下だけに許可する。閉じたkey、strict型、上限、引用位置、親の整合性は構造検査であり、分解・分類・scope割当の意味妥当性を証明しない。WRITTEN_UNKNOWNを通常UnknownGap又はpath nodeへ変換しない。

主体は未解決を既定にする。EXPLICIT_ACTOR候補がないことを原文の主体省略の証明にせず、原文が省略している場合もownerからSELFを補わない。EXPLICIT_ACTORが書かれてもモデル提案のままで、ノードの主体解決へ自動昇格しない。NEGATIONの引用を親子や別unitへ伝播せず、RELATIVE_TIMEをrun日付・別述語へ転用しない。EPISTEMIC_EXPRESSIONは書かれた不明/理解困難の表現候補であり、未知の他者意図・現在の不能・材料不足gapを同一化しない。

### CPUで具体化した表示案（実モデル出力ではない）

公開済み架空AF01/AF02の3fieldを使い、華恋が手で置いた9unit（path候補3＋本人記載不明候補1＋従属scope5）と7qualifierを元sourceへ戻した。既存source prepareから導出し、全16引用のscalar/元envelope UTF8/quote一致を確認。全文3fieldを置換せず保持し、unitに割り当てていない範囲も明示した。CPU例は[semantic_units_cpu_example.json](../../../observation_learning/trials/2026-11-01-analysis-model-fields/semantic_units_cpu_example.json)。これは新受口実装・意味採用・Engine生成・教師・凍結評価ではない。CPU例のJSONは説明用のbound previewで、まだ実model wire packetではない。

| 元の一分類表示 | 意味単位と従属内容の表示案 | 確定しないこと |
|---|---|---|
| AF01 memo全体が思考候補 | 「後悔してはいない」に対象「断ったこと」と否定候補。「分からない」に内容「相手がどう思ったか」 | 断った行動を否定しない。他者の実際の考えや、両記述の因果を補わない |
| AF01 action全体が行動候補 | 「今日の集まりへの誘いは断った」に原文の理由scope「疲れていたので」。「今日の集まり」は書かれた修飾として残す | 「今日」を拒否した時刻へ移さない。理由の記載を検証済み因果や性格へ昇格しない |
| AF02 memo全体が結果候補 | 「うれしい」にte文脈「今日は解けて」、その対象に従属する「昨日は分からなかった問題」を保持。昨日/今日を各scopeへ留める | 「解けて」を独立fact nodeにせず、原文にない努力・能力・改善を補わない。感情の理由も自動確定しない |

元fieldは実際のsource版・記述時点に束縛する。AF01の「でも」等、AF02の句読点/🙂を含む未割当範囲は、全文contextと残範囲として残す。文字範囲をすべて分類したことにせず、**両recordはunparsedのまま、route edge0**。本人が「分からない」と書いた内容とengineの未解析を別に保持する。表示案も、各field全文と未検証の単位/scopeを同時に読める配置を必須とする。部分候補だけの独立表示・通常mapへの採用は含めない。

### graph・文章・保存の実装範囲案

既存Analysis graph所有者の中で、通常ObservedGraph/P5採用済み意味とは区別したimmutableなprivate unit-candidate graphを追加する。全文group・部分単位・従属scopeという既存P5の表現資産を参考にするが、P5のadmission/型/期待packetは一般化しない。新しい有限propositionや`ObservedQuotedField`へ変換しない。path候補/本人記載不明/配下scope/qualifier、元field全文と版、各部分EvidenceRefを保持し、通常UnknownGapを本人の不明の代用品にしない。polarity/modality/temporal_scopeはAS_WRITTEN_UNRESOLVED、actorも未確定を維持する。

文章/図は既存の唯一realizerに明示のprivate candidate armを追加し、**元field全文を各fieldにつき一回、部分候補と同じ表示へ必ず併記する**。各候補は「未検証の意味候補」と示し、部分引用だけのlabelは返さない。モデルが「後悔」だけを選び否定を落とした場合も、否定を含む元全文を省けず、意味保持成功とは数えない。source内parentは従属候補でObservedEdgeへ変換しない。新しい自由作文、別本文作者、因果edge、複数recordの共通点/反復、意味解決済み表示を加えない。通常ObservedGraph/safe projection/HTTP/RNへは接続しない。候補labelを元sourceへ逆流させない。

caller管理の既存file保存方式へ、synthetic request・response binding、元全文を含むprivate candidate payload、同じcandidate ID/graph/text/根拠/coverageを保存する。新しい保存service/helperを作らず、新private型の厳密なpayload検査と保存再読は既存analysis owner内で実装する。再読時は生成を禁止し、同ID・同じ文章/図を保つ。今回は未検証候補のprivate file再読までで、SQL commit、cold meaning checkpoint、実DB、通常有効化を含めない。現在のprivate_storage_evidence allowlist、通常累積artifact保存、公開projection契約は変えず、新候補をそこへ入れない。

### 具体的な変更pathと実装順（承認後のCPU一作業）

APIの製品既存exact5、新test1を変更範囲とする。新production file/helper/dependencyは0。

1. `ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/semantic_admission.py`：新private input/responseとstrict reader、trusted call binding、元field/部分quote再束縛を実装。旧3profileのreader/範囲は保持。
2. 同`cores/analysis/intent_compiler.py`：新immutable private unit-candidate graph。path候補/本人記載不明/従属scopeと全文/親/qualifierを保持。通常ObservedNode/Graph、有限/P5の意味型・compilerは変更しない。
3. 同`cores/analysis/observed_route_realizer.py`：唯一作者にexact private candidate graphの検証・全文併記の文章/図を追加。通常quoted/proposition/safe projectionの現検査とkeyを保持。
4. `ai/services/ai_inference/cocolon_meaning_experience_engine/engine.py`：新exact input型のoffline dispatchだけを追加。
5. `ai/services/ai_inference/analysis_cumulative_service.py`：既存source prepareを使う明示offlineの新prepare/build関数。通常build/ensure/model_input分岐は切り替えず、新候補専用呼出しで全record未解析のcoverageと空候補を保持。
6. 新 `ai/tests/test_analysis_model_units.py`：上の同じ候補がgraph/文章/図/file再読まで保たれることと、旧経路非破壊を確認。旧test/凍結fixtureは書換えない。

先に実装・CPUの合成候補→全文併記のprivate graph/text→同file非生成再読までを同じ単位で確認し、受口だけ作って成功扱いしない。quote一意性/重なる反復/Unicode・絵文字、親参照/循環/上限/field跨ぎ、不明carrierの別扱い、主体未解決、否定と不明、時点の付け先、理由/te従属、全文・残範囲、owner/版/guard/messages/raw/finishの対応、旧field-kinds/v1/P5/通常有限/累積の必要回帰を対象とする。「後悔」だけの不十分候補でも全文が併記され、意味成功へ昇格しない対照を含める。テストは構造・保持の検証で、正しい意味分解の一般品質試験へ数えない。

このCPU実装では実モデル生成/学習/GPU/外部AI/依存追加/DB/公開API/DTO/RN/Render/merge/deploy0。追加料金0、CPU検証process累計上限600秒（編集・調査別）、対象失敗やscope外変更が必要なら事実を保存して止め、契約を緩めない。CPU完了後はそこで閉じ、実4Bの新要求・回数・予算は結果を踏まえて別に具体化する。旧GPU4callの承認を使い回さない。

### 今回の結論と承認境界

現在の全文専用契約のまま一般的な意味単位を採用することはできない。今回の新private wire/typed candidate graph/全文併記の部分候補表示は、Rule18 §11.3の「contract、acceptance…を追加、変更」に該当する実装案として、LEVEL_3で別承認を求める。CPU設計と既存資料へのproposal保存は今回の継続指示に基づき実施し、新製品契約そのものは未実装・未採用。実行modelはCodex Work/GPT-6、root華恋が設計・検算・統合・write、別文脈agentはread-only監査のみ。Pro/Ultra/human品質受入れとは称さない。latest System Context cache未成立のためfresh原本fallbackを使用。

primary=BLOCKER_NARROWED（意味候補の分割/採用に必要なprivate差分を具体化）、商品credit0・正式0/3・管理54.50％据置。STRUCTURE_MAP_DELTA_NONE（active owner/契約/source変更0、提案と説明用CPU例だけ）。next exact1は上記exact5＋新test1のCPU実装・合成候補の全文併記graph/文章とfile再読まで、WORK_ULTRA_REQUIRED相当のWork環境でroot単独writer。通常商品mapへの橋渡し・一般意味品質はこの単位の完了条件へ含めない。Mash承認前の製品effect0、automatic_progression=false。


<a id="analysis-model-units-implemented-20261102"></a>
## 2026-11-02 — analysis_model_units.v1 CPU実装

上のproposalは当時の設計記録。Mashの新しい必要作業/GPU/途中反映の明示承認で実装し、API fa995a44へ反映。exact5＋新test1で、新wire→部分根拠付きimmutable候補graph→同全文併記文章/図→caller管理file再読を実装した。8件/6件/親2段/引用一意性/UNKNOWN_CONTENT根/主体未解決/全record未解析/route0を保持。通常ObservedGraph/safe_projection/DB/HTTP/RNへ未接続。

合成9unit＋7qualifier、全対象860 PASS/失敗0/skip0（新41＋旧819）。service全coverageも同じfileでfresh照合し、古い補足不採用数の消失を防ぐ。再読はEngine/compile/realize入口を呼ばず保存本文を返すが、validator内では期待表現を再計算する。cold meaning再開/SQL commit/一般品質へ換算しない。全結果・実行条件・CPU実例は[trial](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#semantic-units-implemented-20261102)。次の実4B新4callは今回の継続承認範囲で進める。通常採用は候補品質確認後の別判断であり自動有効化しない。


### 2026-11-02 — 実unit4callと指示版修正

実4B新4callは受理/file再読1/4、受理1件も全文SCENEで分解品質未成立。API cddf1855で受理条件を保ったまま指示をclarified.v1へ版分離。旧baseline/ref/messages/state.v1保持、新指示だけ別ref/state.v2。対象113成功、旧実artifact再読成功。次は同base2入力の新指示比較。詳細はtrial#semantic-units-gpu4-and-clarified-20261102、通常有効化/学習/新candidate SQL0。


### 2026-11-02 — 分析protocol専用の隔離学習

clarified base2callも0/2、原文外qualifier/不明親混同/反復打切り。指示だけの追加試行を止め、通常source/API cddf1855を保ったまま新root架空8件/16updateのLoRAを隔離作成する計画へ進む。旧weight非読込、configのみ再利用、未使用4入力の近い構文への転移比較、900秒/新6生成以内。教師のsource再束縛と意味監査済み、GPU学習0。詳細/実装順はtrial#analysis-teaching8-plan-20261102。


### 2026-11-02 — 意味単位実装と隔離学習の確定結果

API fa995a44/cddf1855でprivate意味単位graph/全文併記/同file再読と版分離を実装し、860対象/113対象（重複あり）のCPU検証。実4Bの新48生成と分析用合計240更新、局所6forwardまで実施。学習済み4/4 JSON同値へ回復したが、未学習完全同一入力では原文外qualifierと不明内容の誤親、受理候補の意味粗化が残る。全重み/原本をPod外回収済み、通常ObservedGraph/safe_projection/DB/RNは未切替。現private graphを通常DTOへ押し込まず、次は既存厳密受口を維持して引用選択/親意味の切分けと最小対照へ戻る。全詳細/再開点はtrial#analysis-fixed32-result-20261102、weekly§58。


### 2026-11-02 — quote_first.v1の同重み比較

既存意味wire/受口/保存stateを変えず、新instruction_versionをquote_first.v1として区別。元clarifiedの3demoのJSON key順だけをquote/scope_role/node_kind/parent/qualifiers、qualifierをquote/kindへ並べ、逐語助詞と不明rootの実unit番号を指示する。正しい引用/親の自動補修や現graphの通常DTO化をしない。版ref/state.v2の異版拒否/旧版再読をCPU確認後、同09b3重み/12開発・rehearsal入力を追加学習なしで比較。詳細・実装順・上限・採否はtrial#analysis-quote-first-probe-20261102、通常有効化・商品受入れは別。


<a id="analysis-quoted-parent-units-plan-20261102"></a>
## 2026-11-02 — 親の逐語quoteから内部位置を導出する別private契約

status=PLANNED_CPU_IMPLEMENTATION、Mashの必要作業/継続承認内。直前の56教材runは理由・否定を改善した一方、NV04自己参照/CQ02誤親/AT29曖昧引用と旧40保持の退行で通常不採用（weekly§65/trial最新）。旧rawを修復せず、モデルの意味選択と数値の転記を分ける次のCPU作業を具体化する。新wireの実4B互換・意味品質・採用を保証しない。

### 新wireと保持する責務

明示offlineの新profile `analysis_model_units_quoted_parents.v1`、input schema `cocolon.cmee.analysis_model_units_quoted_parents.v1`。旧analysis_model_units.v1とbaseline/clarified/quote_first、旧request/messages/stateは変更しない。新exact frozen/slots/repr=False型 `AnalysisModelQuotedParentUnitsInput` / `AnalysisModelQuotedParentUnitsResponse`。responseのrequest_ref/messages_sha256/raw_sha256/finish_reason/rawは元callのまま保持し、同じowner/source版/guardへ再束縛する。旧型/新型/rawの自動検出・fallback・旧artifact変換は行わない。

root fields、field/units、上限/入力順、node_kind/scope_role/quote/qualifiersは旧意味候補と同じ。unit exact5keyの`parent`だけを`parent_quote`へ替える。独立候補と本人記載不明はparent_quote=null。従属候補は同field内で実際に返された親unitのquoteそのものを空でないstringで指定する。数値、bool、alias、parentとの併記、親quoteの省略は拒否する。モデルが親の意味を選ぶ責務は残る。

全unit quoteを元sourceへ一意完全一致で束縛し、親quoteに完全一致する返却unitが同fieldにexact1の時だけ、実行側が内部list位置を導出する。sourceにその文字列があるだけでは親にならない。不存在・重複候補・自己参照・循環・field跨ぎ・根まで3段以上・UNKNOWN_CONTENTの根が本人不明でない場合を拒否する。親の追加、最も近い親の推測、最初の一致採用、曖昧照合はしない。親quoteを再コピーする失敗や誤った親選択は残る。参照される同一quoteの複数unitは曖昧として拒否し、同じsourceに反復する引用も従来通り一意引用要件を保持する。

source由来の内部位置への束縛後は、既存AnalysisUnitCandidateGraph/compiler/唯一realizerを再利用する。新ObservedGraph/意味型/主体推定/route/API/DB/RNを作らない。全field全文・未割当範囲・原証拠・actor未解決・全unparsed・route0を保持し、反復語やscope/classificationの品質不足をこの形式で解決したとは扱わない。

### 保存・互換・具体的な変更path

新state `cocolon.cmee.analysis_model_units_quoted_parents_state.v1`、外file `cocolon.cmee.cumulative_quoted_parent_unit_candidates_file.v1`。旧state.v2はinstruction版であり、新wire版へ流用しない。保存には新actual raw/bindingと同candidate ID/graph/text/diagram/coverageを保持。fresh sourceから同じ親quote解決を行い、保存graph/可視内容を照合する。再読でEngine.generate/compiler/author entryを呼ばない。

1. `semantic_admission.py`：新exact input/response/ref/messages、strict新reader。旧整数親readerと共通のfield/source/graph束縛部分だけを共有し、rawを旧responseへ変換して再入場させない。新stateのserialize/reloadは別関数。
2. `analysis_cumulative_service.py`：新専用prepare/build/serialize/reloadのみ。既存source/Safety/coverageを再利用し、通常build/ensure/HTTPは非切替。
3. `engine.py`：新exact input型だけの明示dispatch。既存graph/compiler/realizerの意味責務は不変。
4. `ai/tests/test_analysis_model_quoted_parent_units.py`：前方親/根まで2段/親数え直し不要、3field全文/Unicode/残範囲/同file非生成再読、旧新交差拒否、重複/存在しない親/親跨ぎ/自己/循環/深さ/不明根/strict型、owner/guard/版/messages/raw/finish、graph/text/diagram/coverage改竄、通常非選択を検証。既存unit/field/P5/累積の対象回帰を行い、旧fixtureを緩めない。

CPU一作業は上記実装→新合成raw→既存graph/text/diagram→同file非生成再読→旧保存payload再読→全file地図/型/結果の差分更新まで。CPU検証process上限600秒、追加依存/実GPU/学習/本人DB/Render/RN/merge/deploy0。実4BはCPU結果と新target長を確認してから別の有限比較計画へ具体化する。現adapterは整数parentを学習しているため、そのまま新wire互換とは呼ばない。nested treeはコピー負担をさらに外せるが括弧/教師構造の差分が大きく、今回は比較候補に留める。


## 2026-11-02 — 親quote契約CPU接続のactual

API86d19b6d。上の計画をMash継続承認内で既存3owner＋新test1へ実装。新profile/type/ref/schema/state/fileを分離し、parent_quoteを同field返却親exact1の位置へ束縛、旧integer-parentのfield/source/graph検査と唯一realizerを共有する。旧messages/ref/state/拒否条件と旧実87保存payloadを保持。対象283PASS/3WASM SKIP、新56合成派生のfield内容/文章/図/coverage一致、新file非生成再読を確認。新実4B/学習/SQL/HTTP/通常map/RN/本番変更0、STRUCTURE_MAP_DELTA_PRESENT。詳細・具体path・件数範囲は[trial最新CPU結果](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-quoted-parent-units-cpu-20261102)。計画は実装前の履歴であり現在の未実装を示さない。

<a id="analysis-selected-category-context-20261102"></a>
## 2026-11-02 — わたしマップへ本人選択カテゴリを接続

Mashの「選択カテゴリを使う接続を直す」指示により、通常累積mapと次の明示4B準備へ実装。対象はわたしマップ。こころ天気の感情分析は変更していない。API `2c259f0e33abcd70cf353a8f53af3dc3b06eb63e`へコード反映済み。[既存CI 41437730142](https://github.com/MassyuRed/mashos-api/actions/runs/41437730142)は全工程success（Analysis1644＋12020subtests、shared-owner1、累積/Q3/API24＋2subtests、月次SQL201原本/15月参照）。指定commitを配置したRender `dep-dbk7l2uc6qcc73dp5d70`は11/2 11:58:13 UTC（20:58:13 JST）Live。配置後healthz/app bootstrap200、未認証latest/reports-history401、Piece private5ON/public3OFFを確認。配置開始〜12:00 UTCの取得範囲にapp error0。本人端末のカテゴリ表示は未確認。

- 通常累積requestは`selected_category_context=True`を選び、元recordの正規化済みカテゴリ集合をrequest-localに保持する。旧offline requestの既定Falseと旧source identityは保持する。
- 集約とfresh二期間比較の意味keyへカテゴリ集合を含める。異なる集合の同文を反復扱いせず、複数選択の順序/重複で件数を増やさない。新旧カテゴリ方針の混在比較は拒否する。
- 補足は親原入力の集合を継承する。投影時に原record/version/owner、各recordに対応する証拠、全証拠envelopeを照合し、別recordへの付替えやカテゴリ文脈の除去を拒否する。
- カテゴリは本人選択の文脈であり、カテゴリ名だけから場面・役割・原因・人格を生成しない。本文の未解析をカテゴリ表示で解消済みにしない。
- DTOのnodeは既存4keyのまま、`visible_label`へカテゴリと改行を前置する。未選択は「未選択」。同じ唯一realizerから文章と図を作り、protective注記の既存保存validatorも基底labelを検査する。カテゴリの元record JSONは公開/保存projectionに加えない。
- 旧currentの次回正常ensureは既存commitの`p_force`で一度更新し、新currentは再利用。保存済み月次は生成せず当時の本文/図/IDを返し、過去月の作り直しはしない。DB schema/migration変更なし。
- 次の新しいカテゴリ付き4B入力は`prepare_cumulative_category_units`→`selected_categories.v1`。各fieldへ`selected_categories`を渡すが、quoteは本人本文からのみ取る。新refと`…quoted_parents_state.categories.v1`へ版分離し、旧baseline prompt/ref/messages/stateと旧rawの非生成再読を保持。旧実験runner/教師/保存結果を新指示で再解釈しない。通常ensureは4Bを呼ばず有限文法のまま。

検証：新規対象10 unittestはPASS（0.471秒）。実compiler/realizerによるカテゴリ別合成mapを、配布済み7201と同じ未変更RN `watashiMapV2Contract.js`へ渡し、closed DTO受理とbackend本文=model本文の一致を確認。local広域493件はassertion失敗なしだが、既存storage試験1件が環境のhttpx未導入でERROR、全成功とはしない。CIは既定runtime/依存で保存・累積API・SQLまで全工程成功。実4B新生成/追加学習0、実機カテゴリ表示/一般意味品質/正式商品受入れは未確認。STRUCTURE_MAP_DELTA_PRESENT、通常4B候補の品質試行とIF/Savedの残件は保持。

既存source adapter/compiler/唯一realizerの責務内の変更。全変更pathは[01Bの最新file地図](../../../01B_cocolon_overall_structure_analysis_piece_emotionlog_ranking.md#analysis-selected-category-context-files-20261102)、最新状態は[weekly§79](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-selected-category-context-20261102)。古い試行節の「通常map不変」は当該試行当時の事実として保持する。


<a id="analysis-written-role-vertical-20261103"></a>
## 2026-11-03 actual — 明記本人役割の一節を既存ObservedGraphへ採る縦接続

既存partial EventFrame方針の一単位として、API88078cdbに明示offline written-role経路を実装した。新しい分析体系/graph/Engine/論理型ではない。原quoted-parent unitから、全文に明記された本人役割関係・名詞・肯否・過去が独立に読める範囲だけを既存ObservedProposition→ObservedNode→ObservedGraphへ渡す。唯一authorのwatashi.map.v2文章/図とcaller-managed immutable保存まで通す。

初回対応範囲は1record/非空field1/補足なし。SELF表記＋「の役割は」＋既存_NOMINALで完全に読める役割名＋過去copulaの一節全文。一般名詞や「係」の語尾だけから役割を作らず、主体省略/他者をownerへ補わず、記録時刻をevent timeにしない。可能/引用/伝聞/仮定/複文/別fieldを切り落として採らない。modelは一つのROLE節候補を提案し、原文の全文構文がSELF/role/polarity/pastを証明する。qualifierは明記SELFと実否定operatorのexactに限り、原候補自体の未検証状態は保持する。

採用時はrole_state=WRITTEN_PAST_ROLEの既存型、ROLE1node/残4段gap/辺0。役割否定は否定のまま表示し、実際の役割を肯定的に特定したclaimにしない。新しい意味を旧finite parserで再拒否しないよう、唯一realizerのこのstateだけ同じ全文witnessで完全再検査する。旧normal parser/ensure/HTTP/DB/RNは拡張しない。保存readerは保存graphを復元し、source/typed値/文章図の同一性を検証して返し、Engine/compiler/authorを呼ばない。保存identity/版は[schema05](05_json_schema_and_versioning.md#analysis-written-role-vertical-20261103)。

実4B8出力のうち対応4件中の否定役割1件が、旧通常表示なしから既存mapの文章/図/再読へ到達。残3件はモデル不適合、scope外4件は不採用。対象657PASS/2SKIP。この初回時点では別source4対比はCPU確認のみだったが、後続role74で一回の学習比較を完了した。[全文結果/原本/再開点](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-written-role-result-20261103)。本人の判断/選択基準、記録間再出現/変化、複数field/補足/比較・通常累積保存の一般接続は既存残件であり、今回の限定成功を完成へ換算しない。


11/3 role74の研究結果：上記意味採用・保存契約を変えず、既出対応4件は1→3が同じROLE/文章/図/非生成再読へ到達。T4は4/4教示再現。一方、旧34に5退行/R01未達があり新73ee8d/072622は通常/次学習初期値へ未採用。通常owner/型/入力版/API/DB/RN・補足/比較/累積保存のscope拡張0、STRUCTURE_MAP_DELTA_NONE（研究比較のみ）。[実結果・原本・再開点](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-written-role74-result-20261103)を現在の採否として優先し、初回8件の実績を上書きしない。


<a id="analysis-semantic-boundaries-input-20261103"></a>
## 2026-11-03 — 同じquoted-parent契約の意味境界指示版

API dc05dc35のsemantic_boundaries.v2は、既存Inputの明示private prompt版だけを追加する。baselineと同じuser payload/原sourceへ、述語と対象・否定scope・不明親・相対時・役割/copula等の一般原理をsystem追記する。旧3版のmessages/ref/state/保存readerは保持し、新ref/private state版へ分離。wire/schema・既存compiler/唯一author・typed-role完全source witness/対応scopeを変更しない。通常ensure/HTTP/DB/RNは選ばない。候補が正しい意味を読めるかは[新46一回比較](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-semantic-boundaries46-plan-20261103)で確認し、指示追加そのものを意味品質の改善にしない。private入力版のみSTRUCTURE_MAP_DELTA_PRESENT。


11/3 actual：semantic_boundaries.v2の追加学習なし46比較は完了。引用/対象/否定の局所復帰がある一方、役割3→2/4・教示T4 4→2/4と新退行が生じ、新版は通常未採用。意味採用/ROLE witnessや保存条件を緩めず、旧3版/各既定を保持する。[確定実結果・原本・再開点](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-semantic-boundaries46-result-20261103)。新しい通常graph/HTTP/DB/RN接続の完成ではない。


<a id="analysis-material-v3-source-context-20261103"></a>
## 11/3 — 適格本人補足と元記録文脈を同じprivate入力へ接続

API348b641cのselected_material.v3は、既存の_saved_member→freeze→_active_sourcesを共用する明示offline profile。通常ensure/HTTP/DB/RNは未変更。上流で適格とされたordinary本人ANSWERを親原入力と連結せず、別source envelope/memo fieldとして渡す。モデルにはrecord ordinal/source_role/supplement ordinalだけを示し、本人ID/記録ID/質問本文/AI生成本文は原文にしない。補足の選択カテゴリは親から保持し、感情・recorded_atは親の値と明示、補足ordinalを質問回や回答日時へ昇格しない。

元selected_material.v2のrecord/カテゴリ/感情/記録日時とsemantic_boundaries.v3指示を併用する。quote/parent/qualifierは対応fieldだけ、guard/request/messages/raw/新保存版を束縛。旧5版のmessages/ref/保存bytesと補足拒否、訂正/撤回/未解決対立/比較の拒否、typed-roleの原入力限定を保持する。引用候補は全未解析/actor未解決/route0であり、五種意味採用や通常マップの完成ではない。

Jupyter5suite249passed/2skipped（DB依存2件）、24.90秒/exit0。初回は追加test fixtureのemotion_details不足で20failed/230passed、fixture修正後通過。SOURCE shapeを緩めず、質問変異testの不正な余剰キー追加も取り除いた。root単一writer＋read-only補助の静的review、商品受入れではない。入力profile/stateだけSTRUCTURE_MAP_DELTA_PRESENT。追加の実4B10比較は[trial](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-material-v3-context10-plan-20261103)へ。


<a id="analysis-written-role-action-20261103"></a>
## 11/3 — 明記役割と同じ原記録の本人過去行動を既存観測graphへ渡す

APIc9b990e0の明示with_action=Trueだけが、1original/補足0/非空memo＋memo_actionの全文を消費する。ROLEは従来の明示SELF/過去copula全文witness、他欄は既存_proposition/_PAST_ACTION_LEMMASのSELF/fact/past/ACTIONを使い、候補root/実actor/NEGの根拠位置も照合。相対日・順序語・従属/推測/役割/結果属性・修飾・未読残余は拒否し、候補を無視したsource-only昇格をしない。未知欄を切り捨てたpartial採用も行わない。

同一ObservedGraph/ObservedProposition/唯一作者で2nodeと文章/図を作り、未観測3段とROUTE_CONNECTION gapを保持。欄の順を時間順へ変えず、辺0/反復0。既存with_action=FalseのROLE1nodeを保持し、新salt analysis_model_written_role_action.v1・新state/file版へ分離する。保存readerは既存dataclassを復元し、原source/候補/全node/根拠/カテゴリ/gapsと同じ文章/図を、Engine/graph compilers/作者なしで検証する。ACTIONの句点除去では根拠範囲/hashだけでなくevidence_idも同範囲から再導出。

初回7suite761passed/2skipped/110.62秒。read-only reviewの根拠ID指摘を上記へ補修し、補修後の関連2suite151passed/14.62秒を確認。normal compiler/ensure/HTTP/DB/RN/採用重みは変更しない。STRUCTURE_MAP_DELTA_PRESENTは明示offlineの意味採用/保存scopeだけ。一般本人基準・複数record/補足/比較の意味採用・通常累積接続は残件。実4Bの肯否4比較はtrialの次planを参照。


### 11/3 — 上記ROLE＋ACTIONの実4B結果と現在の再開点

APIc9b990e0で4新stop/学習0/37.731331秒、2出力が正しいSELF/fact/pastのROLE否定＋ACTION肯否の2node・文章/図・非生成保存再読へ到達。2出力はROLE原文外の「私は」でstrict拒否。辺0/欠3段＋routegapを保持。実ROLEは否定形のみ、legacy semantic v2/v3でカテゴリOFF、カテゴリON/欄交換/ROLE肯否はCPU検証のみ。単一prompt/一般品質/通常採用は未成立。初回761pass/2skipと根拠ID補修後151passは合算しない。[全結果/原本/再開点](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-role-action4-result-20261103)。次は二欄の主体/肯定ROLE/カテゴリ文脈の品質から既存残件へ。通常ensure/HTTP/DB/RN/配置不変、private意味接続だけSTRUCTURE_MAP_DELTA_PRESENT。


### 11/3 — 二欄の人物引用/元文脈 selected_material.v4

API61e8aac2の既存semantic_admission.pyがv3継承の明示offline material.v4指示/request identity/専用stateを所有。analysis_cumulative_service.pyは既存build/save/reload/typed入口でv4を同じカテゴリ付き要求へ再束縛。strict/全文witness/唯一作者/normal ensure/公開wire/DB/RNは不変。test_analysis_model_material_v3.pyとtest_analysis_model_role_action.pyでv3/v4と旧v2/v4の source資格・肯否・保存非生成再読を照合。trial/material_v4_pair12_probe.pyは学習0/12生成/元原本保全の比較専用。[条件/再開点](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-material-v4-pair12-plan-20261103)。private指示/保存版だけSTRUCTURE_MAP_DELTA_PRESENT、通常採用は未確定。


### 11/3 — material.v4の実12生成と、suru否定の誤拒否修復後の再開点

生成API61e8aac2/最終ded0586、v3候補1/6・typed0→v4候補6/6・typed2。元rawの正しい「しなかった」を、既存のnegative suru有限述語に完全一致するときだけintent_compiler.py:_model_written_role_action_proofで許し、12応答を生成0で再読。v4の3件がROLE肯否/ACTION肯否/カテゴリ仕事・生活ON/欄交換を保持し同じ2node・文章図・保存非生成再読へ到達。元成功2保存/候補7保存bytesは不変。肯定copula誤modifier2件（一方はACTION否定も誤modifier）と推測typed拒否を保持。7suite352passed/3DB依存skip、補修後2suite199passed、非合算。旧6版bytes保持。[全結果/原本/再開点](../../../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-material-v4-pair12-result-20261103)。通常採用false、private指示/stateと既存typed誤拒否修正だけSTRUCTURE_MAP_DELTA_PRESENT。別record集約には既存ROLE作者の一record witnessも対応が必要で、通常累積/本人補足/比較/IF・Savedは残件。

<a id="analysis-model-observed-roles-20261105"></a>
## 11/5 — 既存ROLE三経路と通常モデルconsumerの統合

§186までのconsumerは単一の完全SELF過去行動だけだった。API3433d807では、既存quoted-parentの全文source/response検査・原入力/category1・補足/比較なしの資格を通した後、1fieldは完全ROLE、次にmemo先頭ROLE_CLAUSE、2fieldは完全ROLE_ACTIONの既存証明を用いる。証明の失敗でsourceや候補を補修せず、従来の独立行動の証明へ戻る。役割だけ正しい二欄から未読の行動を切り捨てて役割へ部分昇格する実装は追加しない。

既存ObservedGraphを通常realize_observed_graphへ渡すため、新型/作者/保存版/公開wire/DB/RNは0。ROLE単独は欠4段、ROLE_ACTIONは欠3段＋ROUTE_CONNECTION・辺0、ROLE_CLAUSEは欠4段＋SOURCE_SCOPE・後半未読を保持。肯否/SELF/過去/元カテゴリ/座標は原文witnessで検査し、カテゴリを役割名にしない。旧private各保存版は従来IDと非生成readerを維持する。

同22保存応答の13→16 mapと既存12mapへの役割追加を確認。新しい言語理解や意味精度16/22の証明ではない。通常ensure/HTTPの4B接続、複数record集約、補足/比較、一般本人基準、IF/Saved、本番配置と本人端末は未実施。[検証と残件](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-model-observed-roles-result-20261105)。STRUCTURE_MAP_DELTA_PRESENT（既存consumer責務）、商品credit0。

## 11/5 JST — 明示モデル受口と通常ensureの結合（第9回§188）

`ensure_map(..., model_source=None)`の既存再構築branchに限り、最新source snapshot→既存selected_material.v4準備→既存単記録consumer資格→async caller1回→既存Responseのexact type確認→preparedへの結合→既存build/保存/再読を行う。保存済み現在値/月次履歴/読取では準備もcallerも使わない。通常API/cronは引数を渡さず既定動作を維持する。

資格判定はsemantic_admissionの既存条件を共用しただけで、複数record/補足/比較の許可や新文法を増やさない。時計を含むrequest/messagesを、guard一致だけで以前の応答へ付け替えない。provider受領後も元snapshotをbuild/SQL guardへ渡し、途中source変更はCAS拒否する。ValueError系の不正responseは既存422、不採用候補はcoverageを持つ非保存となり、応答取得失敗時の無言fallback/retryは追加しない。

caller自身のtimeout/通信例外/並列重複推論対策は今回の未接続transport側に残る。本番providerや採用重みを自動設定する変更ではない。独立合成SQL lifecycleと元22保存応答のmock RPC再読を分けた[全結果](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-ensure-model-source-result-20261105)を参照。新type/保存版/公開wire/DB/RNなし、STRUCTURE_MAP_DELTA_PRESENT（通常受口責務）、商品credit0。

## 11/5 — 元二文のROLE＋明記SELF ACTIONを通常mapへ構成（第9回§189）

新しい言語文法を作らず、既存_model_written_role_clause_nodeと元source全体のcompile_observed_graphを共用する。共有graphが追加状態/辺なしの単独SELF/fact/past有限行動を持ち、同じmemoの先頭役割と後半行動が全二文を占める場合だけ、新しい通常consumer helperがROLE n1/ACTION n2を既存ObservedGraphへ渡す。ROLEは旧private nodeと同じ、ACTIONは共有元nodeのnode_refだけn2にした値。元field/evidence/原文範囲は変えない。

既存_check_model_action_unitsへ元unit集合と後半開始位置を渡し、SELF/NEGATION qualifierを原欄の座標で照合する。proposition.source_partsはlabel内の相対位置のまま。root/CONTENT_TARGET以外や不正候補からactionを復元しない。役割と行動の肯否を独立保持、関係線0・欠3段＋ROUTE_CONNECTIONとする。旧ROLE_CLAUSE作者の未読経路は正規1node/旧gapだけに拘束し、2nodeはSOURCE_SCOPEの追記でも元source完全照合を迂回できない。

旧private ROLE_CLAUSE保存は1node/未読のまま。fullwidth「．」は共有有限compilerの後半証明が得られず従来のrole-onlyへ残し、「。」/ASCII「.」だけの今回範囲を広げない。[実4B比較・保存/回帰・残件](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-samefield-role-action-result-20261105)。

### 11/5 §194：適格ordinary補足の担当＋決定 — 限定4構成を商品graphへ接続

APIbb121484は、§192のordinary補足plain ACTIONと§193のopt-in `selected_material.v6`を継承し、ANSWER自身に明記された過去SELFの担当ROLE＋決定ACTIONの完全2nodeを既存商品経路へ接続した。原入力用の完全field証明を共用し、全親原入力＋ANSWER集合を先に既存compilerで検証して、回答自身のenvelope／根拠／元labelだけで同じ証明を行う。新prompt/profile/state・意味型・作者・有限文法は追加せず、誤kind再ラベル／欠落unitやNEGのraw修復／source-only代替は0。

実4Bの新source構成AC01〜04を各1回、保存a2e/config006e・固定Qwen3.5-4B revision851bf6e/既存pinsで生成し、新4stop/1load/学習0・53.891208秒で4保存・5record mapped/未解析0。node数3/3/2/4、辺1/0/0/1。旧8efd07e6へ全く同じ4request/messages/rawを0生成で渡すとAC01〜03は未対応、AC04は独立r2の否定ACTIONだけを保存（1/2record mapped・未解析1）した。旧版を全例無出力とせず、回答側2nodeとそれを持つ親recordのcoverageが商品差分である。

AC01/04の明記順序は回答自身の担当→決定だけで、原因／親→回答／回答→別回答／別recordの辺を作らない。AC02は担当・決定それぞれの否定と順序なしの接続不明を保持。AC03は同意味の無順序重複を2nodeへ集約し、各nodeに原入力＋回答の2根拠を残す一方、同記録のcount/badgeは1。全ケースで元カテゴリ・不明を保持し、回答を別の機会へ数えない。2構成は§193の節を補足へ置き直した新source構成で、独立held-outの一般言語率ではない。

旧／新consumerと新版replayで全4request/response/rawが一致し、新版の0生成/0load再読1.019909秒は本文・coverage・新規artifact UUID以外の全projectionが一致した。各保存artifact内のcurrent/月次/readonlyは本文/図/ID/coverageが完全一致し、生成を禁止して再読した。保存は実ensure/build/commit/read＋隔離mock RPCで、実DBや本人端末の成功ではない。prepareは入力tokens3283/3284/3287/3387＋予約2048<8192・5.403826秒/model0。Jupyter5suiteは316 PASS/SQL依存13 SKIP/既存warning1・30.25秒、CI42015033971全step成功（生成/保存2240 PASS・旧SQL1 SKIP・12048 subtests、共有owner1 PASS、累積/Q3/jobs124 PASS、隔離SQL201原本/15月参照）。

原文／親版／owner／既存QUESTION/ANSWERのround資格／選択カテゴリとsource_set_refは全集合のまま保持する。省略主語を親やownerからSELFへ補完せず、全補足claimのSELF資格・訂正／撤回／未解決対立・比較の拒否、親private ROLE_CLAUSEの未対応を維持。一般複数節補足や単独担当ROLE、暗黙役割・判断基準／理由／性格、担当対象作業の完了や決定対象の実行達成へ拡げない。親の未対応本文はSOURCE_SCOPEとして残す。旧v4 messages/保存版と通常ensure既定v4は不変、v6はopt-in・モデル重みは通常未採用。通常HTTP/cronの4B接続、transport/採用重み、一般本人基準・記録間意味関係、IF/Saved/観測会・本人端末／配置は残件で、一般分析品質・正式商品受入れは未判定。

変更は既存API3path：`ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/intent_compiler.py`（原入力の担当／決定完全field証明を`_model_role_decision_field_graph`へ共用化し、`compile_model_supplement_role_decision`で全集合から回答自身の根拠を抽出）、同`semantic_admission.py`（`_compile_model_observed_record`で回答局所ref/辺を既存record graphへ束縛し、明記順序の両端の根拠IDとcanonical重複を維持）、`ai/tests/test_analysis_cumulative_model_source.py`（肯否／順序／無順序重複／未解析／主体・field・根拠変異／private clause拒否／保存版／SQL lifecycle）。source_adapter・保存原版／round owner・唯一realizer・service/profile/state・DB/RN/既存workflowの責務追加0。trial `supplemental_role_decision_trial.py`（runner6ad7c0f5）は新4要求・同raw旧／新consumer比較・保存非生成再読を、`supplemental_role_decision_results.json`は公開合成入力と旧新の全表示／集計を所有する。

[全結果・原本・残件](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-supplemental-role-decision-result-20261105)。§193の2題比較・失敗候補・原本は[前回記録](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-role-choice-prompt-result-20261105)に保持する。


## 11/6 §235 — ordinary補足の単一plain SELF希望

### 設計条件

ordinary ANSWERは親原入力と同一recordの補足資料である。本人の希望を実行事実へ変えず、回答ごとに自身の完全な原文・主体・否定・時点・根拠が成立するときだけ既存ObservedGraphへ接続する。対象は補足memo一欄の単一明記SELF希望、既存9動詞（書く／調べる／試す／見る／作る／残す／記録する／メモする／続ける）の肯定／否定×current_input／past。原入力専用wish証明を補足へ転用せず、source roleも変更しない。

全親原入力＋全適格補足を先に既存compilerで検証し、更新／衝突／注釈を切り離して都合のよい補足だけを採らない。当該sourceが親memberのrecord/version／child envelopeに属し、モデルfieldが同じmemo全文・版・scalar／UTF8範囲・field／literal hashを指すことを確認する。canonical nodeが原入力や先行回答の代表を持つ場合も、今回回答のliteralから命題とsource_partsを再導出し、意味・肯否・modality・時点を元graphと照合する。別sourceから主語・否定・時点や座標を借りない。

唯一の回答根拠と全field／全unitの照合が必要。複数節・二希望・部分引用・未読尾部・OTHER／省略主体・認知／留保・相対日／順序、当該回答またはcanonical nodeに関わる辺は拒否する。回答の単一希望を独立した機会や関係線へしない。親の未対応本文はSOURCE_SCOPEに残し、カテゴリ継承・異カテゴリ集合の分離・record数と証拠数の区別を保つ。保存再読は既存DTOを再表示し、意味採用や生成を繰り返さない。

### 実装済み範囲と確認範囲

API [5efdafab93f555dc777a07a886d051d72b8fe1a9](https://github.com/MassyuRed/mashos-api/commit/5efdafab93f555dc777a07a886d051d72b8fe1a9) の既存 `intent_compiler.py` に `compile_model_supplement_plain_wish` を追加し、原入力wrapperのguardを保って内部の完全field照合だけを共用した。既存 `semantic_admission._compile_model_observed_record` がACTION／担当＋決定の証明で採れない回答に第三経路として試す。新しい型・source grammar・作者・profile／state版・公開wire・service／DB／RNは追加していない。通常profile・transport選択と配置も不変。STRUCTURE_MAP_DELTA_PRESENTは既存consumer責務の限定拡張である。

新module88＋既存232＝320 PASS／失敗・skip0、40.45秒・既存Pydantic warning1。広域5fileは282 PASS／SQL WASM未設定20 SKIP／失敗0、208.15秒で、件数を合算しない。同一合成packetのCPU再読は10/10・4.380014秒、候補非生成reload10・補足自身の証拠10・mock RPCの実current／月次reader40read一致。元snapshot／messages／request_ref／guard／raw相当文字列は不変。HC01–05はartifact UUIDを除くgraph／本文図一致、HC09の2nodeは直前db6の既回復を保持し、今回の新効果としない。新旧保存projectionはEngine・compiler・新proof・作者の生成入口を禁止して同一DTOを確認した。これは実DB／RLS／月次captureの証明ではない。5変更blobはGitHub読戻し一致、CI42205450639全工程success。新モデル／raw取得／学習／DB呼出し0。Jupyter新結果は未回収、5時間依頼完了とは扱わない。一般の本人基準／暗黙役割／選択／記録間意味、全補足・全量処理・IF／Saved／実DB／本人端末・商品受入れは残件。[現在の実結果・原本・再開点](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-supplement-wish-own-evidence-20261106)／[本文なし集計](../../../observation_learning/trials/2026-11-01-analysis-model-fields/supplement_wish_own_evidence_results.json)。


## 11/6 §236 — 既存quoted-parentの対象位置を一意な親引用から束縛

### 設計条件

モデルが返したroot／target／qualifierと元rawを変更せず、source所有の位置だけを決定する。従来どおり全fieldで引用が一意なら、その位置を最優先で保持する。これにより、合法な有限述語rootと同欄の別引用対象を含む既存candidate／typed graph／保存再読の契約を狭めない。

全field内で実在するが曖昧な `CONTENT_TARGET` に限り、明示v10・直接親がnode root・親引用が全fieldで一意・子引用がその親の範囲内で一意という条件で、親内相対位置から元fieldの絶対scalar／UTF8位置へ戻す。存在しない引用、曖昧なroot、nested／WRITTEN_UNKNOWN親はこの局所探索で補わない。qualifierの引用範囲、WRITTEN_REASONの既存field束縛、cycle／depth／UNKNOWN親の拒否と他profile／integer-parent wireは保持する。これは意味・主体・否定・時点を認定する新proofではなく、既存typed consumerの検査を前段の誤った位置曖昧拒否で妨げないための修復である。

### 実装済み範囲・実結果・未確認

API [c1502415cc5d0e4fb9ff1fd5e1fcbe7a1af848b9](https://github.com/MassyuRed/mashos-api/commit/c1502415cc5d0e4fb9ff1fd5e1fcbe7a1af848b9) の既存 `semantic_admission._bind_model_unit_fields` へ上記fallbackを限定実装し、quoted-v10呼出しだけが選ぶ。新test `ai/tests/test_analysis_model_parent_local_content.py` の13 methodsで位置／境界・合法bare predicate・保存再読を保護し、既存workflowへ追加した。初版は全targetを親内へ強制して合法bare predicateを新拒否する回帰があったが、レビューで検出し、全field一意優先のv2へ訂正した。初期記録は上書きしない。local497 PASS＋11subtests／失敗・skip0・35.19秒、CI42217456387全工程success。

固定baseline API5efdの実4Bは24field／最大4502入力token、10stop／1load／学習0、child128.340060778秒／parent134.238438373秒・exit0。7要求／10mapped record／16nodeを保持し、HC01は引用位置曖昧、HC03／10はJSON文法自体でなく重複field／units keyのstrict拒否だった。同raw f50比較・候補非生成再読と、実projectionのcurrent／月次mock RPC28read一致を確認した。修復版の同raw CPU比較ではHC01だけ候補成立・4node／mapped2／未解析1となり、別recordの日記過去希望の不正WRITTEN_MODIFIER拒否と他9件の全graph／count／拒否を保持した。

baseline raw／model packは不変。[保存reader診断source](../../../observation_learning/trials/2026-11-01-analysis-model-fields/replay_heterogeneous_scope_saved.py)（SHA `0ab6d58159b267e2cd5eecf59e0185b96e46576cdb630728bd98f5aae8b2864c`）は元応答と比較結果を照合し、保存済み文章／図／coverageを非生成再読する。修正版のJupyter同raw比較はexit0、保存reader32read一致。新型／共有文法／prompt／作者／通常transport・既定／DB／RNの変更0、STRUCTURE_MAP_DELTA_NONE（既存admissionの位置束縛修復）。一般品質／通常採用、実DB／RLS／本人端末、全量処理／IF・Savedの商品受入れは未成立。[最新の実結果・原本・残件](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-heterogeneous-v10-live-20261106)／[本文なし集計](../../../observation_learning/trials/2026-11-01-analysis-model-fields/heterogeneous_scope_v10_results.json)。


## 11/6 §237 — 既存教師のv10入力整合をCPUで確認

設計上の区別は、既存targetを維持した入力条件の整合と、LMの学習・自由生成品質の確認である。元23row／source／owner／targetを変更せず、現c150＋旧profile条件とv10のrequest／guard／user材料を完全照合した上で、system指示・request_ref・encodingだけを新しいprivate artifactへ保持する。過去APIの再現や評価rawの教師化ではない。

| 実file（既存trial内） | 診断・準備の責務 |
|---|---|
| [audit_existing_teacher_v10.py](../../../observation_learning/trials/2026-11-01-analysis-model-fields/audit_existing_teacher_v10.py) | 元pack／target hash、現APIの旧条件／v10候補とtyped coverage、候補非生成再読、固定local tokenizerの入力／target長を監査 |
| [prepare_existing_teacher_v10.py](../../../observation_learning/trials/2026-11-01-analysis-model-fields/prepare_existing_teacher_v10.py) | 元targetの新messages／refとinput_ids／label maskを新rootへ出力。固定source前後照合・排他的作成・manifestで保持し、validate modeでは未確認packを出さない |
| [existing_teacher_v10_cpu_results.json](../../../observation_learning/trials/2026-11-01-analysis-model-fields/existing_teacher_v10_cpu_results.json) | 本文なしで件数・token／mask・由来・未採用と保全先を記録 |

実Jupyterでcandidate23／非生成reload23、typed12／unsupported11。最大input4289／full4510／tail225、prefix・target＋EOS・prompt maskと2048／8192予算が全件適合し、回収pack／encoded／audit／manifestと元targetを照合した。正しい肯定過去希望F03／F08は元教師に存在するが選択a2e final18更新には含まれず、過去F23／MW候補も不採用で、学習改善は未証明。新private packは不採用、LM／学習／DB0、新runnerはsource完成・実行前review済、prepare／run未実行。新product owner・型・文法・通常profile／transport・DB／RN・作者に差分なし、STRUCTURE_MAP_DELTA_NONE。§236の実model比較・修復後32read・CI全工程successは保持し、本CPU結果へ重複加算しない。[全結果・identity・原本](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-existing-teacher-v10-cpu-20261106)。


§237の後続source [trial_existing23_v10.py](../../../observation_learning/trials/2026-11-01-analysis-model-fields/trial_existing23_v10.py)（42741bytes／SHA `b3e386fdc7bfc812552a9d4ecc5073e3266600eba0ab6f705d66b786e4f4c83a`）は実行前reviewを終えた未実行planである。新runnerのprepare／runは未実行、上限23更新／NLL20／after14／2load／共有900秒・retry0。元HC01–10と既知保持control4は原本照合済みで、blind評価にはしない。原本不足ならprepare停止、timeoutは途中値／未知を記録し、終了GPU状態を確認する。候補自動採用なし。CPU23 artifact成立と、学習実行・品質改善の証明を分離する。[実行条件と現在地](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-existing-teacher-v10-cpu-20261106)。


## 11/6 §238 — 既存23／v10試行の結果と設計境界

§237のrunnerを固定a2e／c150から一回だけ実行し、23更新／NLL20／after14stop／2load、747.8081569029018秒／外側750.5726890042424秒・exit0、GPU cleanup空を確認した。新b8d096候補はHC01／02の退行により不採用で、通常／次初期値へ自動採用しない。今回23は共通10＋既存希望5＋F8・全v10であり、旧18＋5ではない。旧F23とのAPI／評価集合差も保持し、唯一の失敗原因を事後推定で設計へ昇格しない。

4拒否はJSON文法自体の誤りではなく同一object内のfield／units重複keyで、既存strict readerの拒否を維持する。HC01は欄の欠落・source欄の混入・過去行動の思考への誤分類もあり、区切りだけの修復では意味が戻らない。raw補正・新教師化は0。正しい過去希望や別field objectは元23にも存在し、一方で最大1record／2field・ORIGINAL_INPUTのみという範囲を、一般的な教師不存在や原因の断定へ変換しない。

HC生成8→6、全14生成12→10・mapped16→12、whole-request棄却source4→9。生成内未解析1→0は棄却増の影響であり改善ではない。HC03／10のraw同一拒否と、HC04–09＋control4のgraph／本文図保持を分ける。既知controlはblindでなく、固定教師10のNLL平均低下0.1377860303138732→0.04357644593110308も一般品質や全教師保持を示さない。

候補112 F32 tensorと回収68原本のlocal CPU検査、外部41fileのlocal同一bytes照合は実施した。元a2e binaryはlocalにないため、その保持と残30外部fileの不変はlive前後SHA receiptに基づく。local model／tokenizer／live tensor再loadの成功を主張しない。元APIc150／CI成功と§236の32readは当時の原本に属し、今回学習後の保存reader実績へ付け替えない。新product owner／型／共有文法／prompt／通常transport・既定／作者／DB／RNの変更0、STRUCTURE_MAP_DELTA_NONE。[結果file](../../../observation_learning/trials/2026-11-01-analysis-model-fields/existing23_v10_trial_results.json)と[最新原本・未完了](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-existing23-v10-bounded-20261106)へ戻る。同23の反復は行わず、CPU欄診断・原本保存は下記のとおり完了、新GPU／新教師案は未選定で、本人基準・暗黙役割／選択・記録間route・IF／Saved・実DB／実機・通常採用は残件。


§238・欄診断は [audit_analysis_wire_fields.py](../../../observation_learning/trials/2026-11-01-analysis-model-fields/audit_analysis_wire_fields.py)（18442bytes／SHA `f4c0ed18d753dcd2f69efea92cec11c27898c990d0ec6f7bd1131f046f55bd84`、checkpoint `352b44a5`）でlocal／Jupyterとも完了した。自己確認11 PASS、既存応答28（前14／後14）／入力44不変、重複6・非重複22、Jupyter exit0、報告SHA `70e7b58c5aaa725966e724413af8d302afcfa13a4fa32060ec94e1375bc7d088` は同一。sourceやwireの受理仕様を変えず、宣言field直前対応・decoded field位置は診断上の情報に閉じ、CMEE source-envelope Evidenceやadmissionを代替しない。raw補正・追加モデル／学習／DB0。非公開原本version6は170member／15,869,307bytes／SHA `892775f6407ab07770b4716b2dea210a48d57abd94a047d25a6d16afc5dc27f5` で保存済み。version5全payloadを保持し、最終reviewとwire原source・local／Jupyter報告・logを追加した。


<a id="analysis-original-omitted-wish-20261107"></a>
## 11/7 §242 — 原入力memoの単一完全希望・主体未確定

### 設計条件

原入力ORIGINAL_INPUTのmemoだけが非空の意味fieldである場合に、一つの完全なplain希望を既存9動詞・現在／過去・肯否の4活用とを格対象から証明し、actor=UNSPECIFIEDへ保持する。本人／ownerを主語にせず、願望を実行事実へ昇格しない。単一終端と外側水平空白以外の未読範囲は許可しない。純粋parserの認識だけでは採らず、_fragmentのsource role／全文／欄境界も必要とする。

_model_complete_observed_plain_wish_fieldsの省略主体許可は、既存原入力wrapperが1memo／1nodeの場合だけ渡す。§235のordinary補足SELF限定、memo_action単独、原入力の別欄併存、複文、明示他者、認知埋込／伝聞／夢／条件、日付／順序／副詞、polite・未知動詞は拡張しない。独立に適格なSELF回答が原入力と併存する既存flowは、別sourceのまま同recordへ保持できる。

同じ原文希望でもUNSPECIFIED同士は別recordを同一人物の反復にしない。occurrence evidence identityを集約keyへ含め、従来SELF集約は維持する。唯一realizerの共通safe labelで「誰の希望かは未確定」と過去の「当時」を表示し、場面／役割／行動／結果の不明を保つ。新しい関係線・意味型・公開DTO／DB／RN・作者は追加しない。

### 実装と確認範囲

API [95c546c2](https://github.com/MassyuRed/mashos-api/commit/95c546c27ab106f4b30bc850a13737f48cf4d6ec)の既存compiler／realizer、専用testと既存workflowへ実装。Jupyter515 PASS＋26subtests／最終CI全工程success。保存済み19応答の同raw比較でWC02のみ1node回復、他18typed結果と19candidate storageを保持、前後各19の非生成候補再読一致。一般意味品質・実DB／本人端末・本番配置・モデル採用・human受入れは未成立。前回の対象子5減少は未修復。STRUCTURE_MAP_DELTA_PRESENT。[実結果・失敗・原本](../../../weekly_reviews/Cocolon_Weekly_Review_20261031.md#analysis-omitted-wish-20261107)。


<a id="analysis-original-refusal-20261107"></a>
## 11/7 §243 — 原入力だけの過去拒否・対象主題の保持

原入力ORIGINAL_INPUTのmemoだけが非空で、完全な一文である場合に限定。断った／断らなかったを肯定／否定の過去factとして認識し、主体はUNSPECIFIEDのまま。対象headは誘い／依頼／提案／招待、名詞内は既存名詞＋集まり／誘いと有限の連結から証明する。対象のは／をを原表記で保持し、は→をの変換や人物主題の対象化を行わない。今日の／昨日のは対象名詞の修飾で、行動の日付relative_dayを作らない。

汎用_VERBS／_ARGUMENT／共有ownerを拡張しない。_fragmentで原入力・唯一memo・全文・明示根拠を拘束する。モデルの短い有限述語rootは、この専用分岐で完全な対象子があり、全unitと親子・既存qualifier照合が成立する場合だけ採る。一般ACTIONの短縮quote許可や、欠落子のsource補完は追加しない。敬体／希望／認知／明示SELF・他者／理由・副詞／複文／別欄／補足は未対応のまま。

既存realizer／集約規則を再利用。拒否の実行と不実行を区別し、参加／不参加・理由・意図・役割・結果・他記録との関係は生成しない。不明主体の別recordを同じ人の反復へまとめない。保存reader・公開型／DB／RN変更なし。API4e1f8347、同raw19比較と630 PASSはweekly§243へ。一般品質／商品受入れ・通常採用・本番配置を証明しない。STRUCTURE_MAP_DELTA_PRESENT。


<a id="analysis-interpretation-correction-20261112"></a>
## 2026-11-12 — 根拠のある仮説と、わたしマップの本人訂正方針（未実装）

Mashとの対話で、根拠と対象範囲が分かる仮説は保持し、本人がAIの読みを訂正できる入口をわたしマップの項目・関係線へ追加する方針を採用した。「かもしれない」等の語尾だけで根拠不足を許さず、単発の行動から固定的な本人特徴・隠れた意図を決めない。原記録にある事実、AIの解釈、未確定なことを区別する。これは§13の根拠・認識上の制約を緩める決定ではない。

### 本人に確認する内容

表示を次の二つに分ける。これは確認内容の区別であり、画面数・質問数・操作部品を確定するものではない。

| 表示 | 確認する内容 |
|---|---|
| 「どの内容ですか？」 | どの項目・関係線、どの読みを訂正したいのか |
| 「どう違いましたか？」 | その読みの何が、本人の認識や経験とどう違うのかという本人の説明 |

対象の特定と本人の説明を必須とする。「違う」だけ、文字が入っているだけ、一定文字数を満たすだけでは訂正完了にしない。説明不足や対象不明は未確定として必要な確認につなぎ、本人が説明していない内容をAIが補って本人の訂正文にしない。ただし訂正内容が未確定でも、本人が否定した読みを確定した本人特徴として使い続けない。無反応を同意・確認済みにしない。

### 原記録・解釈・訂正と保存の扱い

原記録、AIがその記録から作った解釈、本人による訂正を分けて扱う。AI解釈への訂正を原記録そのものの編集と同一視せず、否定された読みを本人の確定特徴として次の分析へ持ち越さない。本人の現時点の訂正を将来の分析へつなぐ方針とし、旧snapshotの本文・図を訂正に合わせて遡及書換えしない。既存の削除・権限・保存寿命は維持し、「旧snapshotを変えない」を本人の削除後も残す意味へ拡張しない。

通常の累積対象範囲をこの入口のために任意の数件・数日へ変更しない。生成済みのAI文章を本人の原入力へ格上げすることもない。結果から意図を決めず、行動比較で条件差を確認する共通原則は[11/12の観測・分析の合意](../../../observation_learning/README.md#observation-calibration-20261112)を参照する。

### 現機能との区別と未決事項

既存の「根拠の記録を見る」は参照、「分析を更新」は更新であり、今回の本人訂正入口ではない。原入力に束縛した適格な本人補足のREVISE／WITHDRAW、型上のUSER_CORRECTED等も、マップ項目・関係線への訂正を受け付けて保存し次回分析へ渡すUI・APIが完成している根拠にはしない。

本節は設計方針の記録であり、商品コード・DB・API・画面・生成処理の変更ではない。訂正の保存構造、対象の版への束縛、説明不足の確認方式、将来分析への具体的な反映方式、質問数・画面構成は未具体化。現機能と未接続範囲は[current structureの同日記録](../../../current_structure/03_analysis_current_structure.md#analysis-interpretation-correction-20261112)へ分ける。今回の対話を実装完了・本人端末での動作確認・一般分析品質の合格へ換算しない。STRUCTURE_MAP_DELTA_NONE（方針・残件の記録のみ）。


## 2026-11-15 — 現semantic長履歴のLEAF／MERGE候補

API f5d8967は既存累積service・model source・semantic adapterからEngineへLEAF／MERGEを渡し、既存admission／compiler／唯一realizerへ接続する。完全親sourceと原記録／本人更新cohort、実提示原根拠、未知、全量guardを保ち、最終artifactだけを既存SQLへ一回保存する。旧quoted-only plannerの通常化とは区別する。公開v3／既存RN／月次を保持、新migrationなし。旧f5dの承認追加一回は1POST・0受領で終了。後続bdf3919の追加実4B・Pod送付と通常反映は未実施、通常API／worker24bc228d。実装・実行原本・修正候補と次工程は[補助設計§9.73](../Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#analysis-semantic-history-candidate-20261115)、全11pathは01A同日地図。STRUCTURE_MAP_DELTA_PRESENT、実モデル品質・本単位／補助全体は未完。
