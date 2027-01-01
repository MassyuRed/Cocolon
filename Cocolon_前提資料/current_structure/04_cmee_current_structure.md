> **2026-12-23 Mash決定：ランキングは全面廃止。** 個人・全体・感情別など、順位付けやTOP表示を行うランキングはすべて廃止。**「今日の全体感情」も廃止。** 実装・再導入・再有効化をしない。
> この資料内の過去のランキング維持・復元・current ownerに関する記述は歴史的記録であり、現行仕様としては無効。残存コードやDB機能の記載は撤去・影響調査のために限り参照する。本文の日付や過去の記録は書き換えない。
> 本人のこころグラフ、感情通知、および順位を付けない本人・他者のアカウント表示は、ランキング廃止と別の現行機能として扱う。

<a id="piece-inspection-20261231"></a>

<a id="piece-web-20270101"></a>

## 2027年1月1日　CMEEとピースの分担

CMEEの残件は[5領域の優先配分と検証方法](../designs/cmee/Emlis_CMEE_Priorities_20261228.md#allocation-20270101)に従う。GemmaとCMEEの共通理解、観測・フォロー・確認の問い、わたしマップ、EIUS、わたしを知る問い・ふりかえり・もしもルートを対象とする。

[ピース](02_piece_current_structure.md#piece-web-20270101)では、本人の原文と選択した有効な回答・補足の出所を照合する。新しいピースの文章生成、投稿向けの全件検査やAI確認、伏せ字、公開切替、共鳴、投稿既読は終了。画像・動画の保存と外部共有、感情通知はWeb版で別々に確認する。[廃止時の実装記録](../weekly_reviews/Emlis_Piece_Retirement_20261231.md)

以下の日付付き検証と旧画面の対応表は各時点の記録。投稿や検査を再開する根拠には使わない。

<a id="emlis-piece-reports-20261231"></a>

### 12/31　廃止前の投稿検査と伏せる操作の記録

`piece_v2_daily_sequence.py` で対象の全文を照合し、該当時はモデルを経由せず本人の表記を維持する。`piece_v2_submitted_note.py` の同行者判定をプレビュー前と置換範囲の確認で共有する。対象の名前が残る場合は `PIECE_SAFETY_UNAVAILABLE` を返し、Webで伏せる操作に進める。 [検証・反映記録](../weekly_reviews/Emlis_Piece_Original_Reports_20261231.md)

<a id="emlis-cmee-tone-20261231"></a>

### 12/31　当回の引用、感情の強さ、否定の範囲

`diary_tone.py` で当回の引用と原文を照合し、`diary_attribution.py`、`diary_alignment.py` から利用する。人物の異なる発言、否定、未確定な内容、弱・中・強の区別を検査。単独の記録から組み直す処理には、本人の訂正や履歴がある応答を流用しない。APIとワーカーは共通の修正を取り込み、共有時の人名確認はAPIにのみ反映。 [検証・反映記録](../weekly_reviews/Emlis_CMEE_Tone_20261231.md)

### 12/31　原文を照合した後に添える言葉

既存の `diary_attribution.review` から `diary_listener` を呼ぶ。単独の当回原文と表示候補を対象に、明示された否定と代替の理由、発話、初めての対象を読み分ける。引用形式の過去の好みでは原文の引用を維持し、後続がほぼ復唱の場合のみ直前の一文を見直す。聞き手として喜びを添えるのは具体的な達成、感謝、称賛などの限られた形。使用できる履歴・回答・訂正・呼び名の範囲、保存済みの応答、モデルへの要求、再開方法は変更しない。 [表示文と検証結果](../weekly_reviews/Emlis_CMEE_Listening_20261231.md)

### 12/29　理由を引用して訂正したときの扱い

本人が書いた「旧理由」を「新理由」に訂正する形を、元の理由と一対一で対応するときに受け取る。訂正した理由だけを撤回したら、撤回されていない別の理由を次の観測と現在のマップで使える。変更前の理由が自動的に戻ることはない。対象が曖昧な引用、別の人の理由、途中で切れた訂正を本人の確定した理由にしない。

[検証例と東京の反映記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-goal-and-journey-20261229)

### 12/29　EIUSで番号のない理由を一つだけ取り消したとき

「〜したかったし、〜したかったから」「〜からです。それと、〜からです」と説明した本人が、理由を一つ引用して撤回すると、残りの理由が次の観測と現在のわたしマップに届く。三つ以上ある理由の「後者」など、どれを指すか特定できないときは推測しない。「母のところ」の途中で理由を区切らない。

[検証例と東京の反映記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-waiting-and-choices-20261229)

### 12/29　EIUSで理由を一つずつ取り消す

一つの判断に四つの理由があると本人が明示したとき、後から三つ目、四つ目、一つ目を取り消したら二つ目だけを残す。理由の番号を繰り上げない。本人の説明が一つと分かる場合は「撤回します」も受け付ける。理由を取り下げても、判断そのものを取り消したことにはしない。本文と図の説明・線に同じ修正を適用する。

[検証例と東京の反映記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-time-and-replies-20261229)

### 12/29　訂正の取り消しと、一つ前の理由への復帰

EIUSで同じ補足の理由を言い直したり撤回したりしたとき、理由ごとに変更の前後をたどる。「一つ前に戻す」と「最初に戻す」は、何度も言い直していれば違う内容になる。取り消す対象が一つに定まらないときは勝手に選ばない。

今回有効な理由と、どの言葉が根拠かを一緒に引き継ぐ。補足に対する読み直し、現在のわたしマップと次の観測で、その時点で有効な情報を参照する。止めた補足、書き換えた理由、削除した内容を使わない。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-partial-progress-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-looking-ahead-20261229)

### 12/29　本人が理由から話し始めたとき

「家族と過ごしたかったので、私は当番を断りました」のように、理由が先でも、本人が言い直した判断にだけ新しい理由を反映する。一つの判断について「いや、一人で休みたかったから」と続けた場合も、元の補足は保存したまま、次の観測には該当する部分だけを使う。他の人の事情、判断の取り下げ、どの判断の訂正か分からない説明は当てはめない。現在のマップへの補足は、参照の停止・再開・編集・削除に応じて読み直す。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-trying-and-revising-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-recalled-choices-20261229)

### 12/29　補足の中で一つの理由だけを言い直したとき

EIUSで複数の判断に触れていても「訂正、当番を断ったのは…」と対象を明記していれば、その判断に残る理由をたどる。原文はそのまま保存する。次に同じ判断を扱うときは、訂正を反映した該当の一文だけを渡す。別の判断や他者の理由、取り下げた説明は混ぜない。対象が曖昧な言い直しや、行動そのものが逆になった場合は、理由の自動反映を見送る。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-recalled-choices-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-activity-20261229)

### 12/29　以前の説明を当てはめない場面

EIUSは、夏と冬、出勤日と休みの日、朝と午後など、本人が書いた条件が異なる場合に以前の説明をそのまま使わない。当回の別の欄で理由が示されたときや、後から依頼を取り消したときも同様。本人が補足で理由だけを一度訂正したときは、何を選んだかは変えず、言い直した理由だけを観測や現在のマップに使う。誰のことか、どの理由が最後に残ったかを判断できないときは当てはめない。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-activity-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-map-notes-20261229)

### 12/29　わたしマップに伝えたことを本人が管理する

公式Web版でPlus・Premiumは設定の「Emlisに伝えたこと」から「わたしマップ」を選べる。伝えた箇所と本人の言葉を見直し、編集、参照の停止と再開、削除ができる。停止中に編集しても、本人が再開するまで使わない。元記録の非公開化は、ふりかえりの回答を経由して記録に結びつく補足にも適用する。過去の月の保存版とは分けて今のマップを見直す。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-map-notes-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-brief-20261229)

### 12/29　言い直した理由をどの判断に結びつけるか

EIUSでは、本人が前の理由を否定して「自分で衣装を作りたかったんです」と伝えたら、同じミシン購入の応答と現在のマップに思いを反映する。購入の条件とは分けて残す。別の判断や別の人の話、理由のない異議からは理由を決めない。後日、同じ人が別の理由を明示したときは今の記述を優先する。過去のふりかえり回答の長い訂正は、確認依頼に対する本人の理由を正しく引用した場合に範囲を限定して読み直す。元の記録、回答、訂正文を変更しない。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-brief-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-timing-20261229)

### 12/29　判断後の説明と理由の訂正

EIUSは「そうは言っていません」だけなら新しい理由を登録しない。本人が同じ判断の理由を二文に分けて否定し言い直したときは、認めた理由を応答と現在のマップに反映。相手や対象が変われば当てはめない。前回否定した理由でも、本人が今回の理由として明示したらその記述は保つ。元の記録、回答、訂正の原文は残す。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-timing-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-handover-20261229)

### 12/29　補足の理由を使う範囲

EIUSは「それで」「だから」で理由と選択がつながる二文も、本人、対象、行動と肯否を照合して読み直す。購入の希望、誰かに買ってもらった場合、返品、別の理由を区別。本人の異議に勝手に理由を補わない。

[検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-use-and-purpose-20261229)

### 12/27　同じ出来事でも、気がかりに応じて問いと応答を変える

- 発表や誘いの例で、喜びと不安それぞれの強さ、カテゴリ、問いへの答えをつなぐ。Freeは短く、Plusでは関連する履歴とこころグラフ、Premiumでは最大3問の回答を生かす。答えに迷ったときや喜びを受け取るだけでよいときは、続けて質問しない。
- ピースは予定、中断までにできた量、再開後の行動を残す。両プランのわたしマップでは、同じ行動で場所や目的が違う5〜6件を4点にまとめられる。Premiumの初回応答でも本人のマップのうち、今回と同じ場面を確認できる記録を参照する。
- 過去に食事の誘いを断った理由と、今後ならどれくらい一緒に過ごせそうかは別の問いとしてマップに残す。もしもルートでは本人の示した時間の上限を各案の本文と図に保つ。

[応答例・検査範囲・反映結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-reply-context-20261227)

### 12/27　受け取った言葉と、その人にとっての意味

- 発言者と本人の受け取り方を分ける。本人の答えに応じて、何が気になったか、何を大切にしたいか、次にどうしたいかを聞く。次の問いが不要なときはそこで終える。途中で見送ったときは、それまでの回答だけで返す。
- ピースは実際にできた量と残りの扱いを分けて残す。わたしマップは、仕事と勉強などで同じ場所を選んでも、それぞれ選んだ理由が違えば3〜4件を比較できる。図では各点から当該記録を確認できる。
- 休日出勤について、過去の返事の理由と、今後どれくらい働けそうかを別の回答として保持する。もしもルートの提案では本人が示した勤務時間の上限を守る。

[実例・検査範囲・反映結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-offer-meaning-20261227)

### 12/27　返事を待つ理由と、答えを受けて変わる問い

- 今回の入力・選んだ気持ちと強さ・場面を合わせ、連絡を待っていることと、連絡を受けた後の心配を分ける。推測を相手の事実にしない。Freeは当回だけを短く受け取る。Plus以降は本人の回答によってフォローの焦点を変え、関連する履歴やこころグラフも扱う。Premiumは本人が望んだ範囲で最大3問。すでに伝えたことと、これから伝えたいことを区別する。
- ピースは予定と変更後の行動のつながりを本人が明示しているときに、二文の区切りも維持する。マップは同じ行動の3〜4件で、場所と選んだ理由、カテゴリを記録ごとに照合する。目的を達成したとは書かない。Premiumは各点で選んだ理由も示す。
- 引き受けた決め手と、今後どこまで手伝えるかは別の問い。本文、図、元の問いと回答の対応を維持する。もしもルートでは資料確認に使える時間と、作成を引き受けないという本人の条件を各案で守る。

[12/27の実例・検査範囲と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-waiting-20261227)

### 12/27　言葉にできたことと、どう伝わったか気になること

- 実際に伝えた内容、伝えたときの気持ち、相手にどう伝わったかの心配はそれぞれ別に扱う。言い方が気になった場合や、もう少し話したかった場合も、本人が気にしているところを聞く。時間に間に合ったかどうかは元の記録を保ち、問いで確かめた対象だけを補う。短文でも、選択した感情と読み取った出来事が合わない場合は今回の組み立てを使わない。
- 9Bには本人の言葉、選択した感情とその強さ、一つに絞れるときはカテゴリ、実際にしたこと、出した問いとその回答を渡す。言葉を伝えた経緯が分かるか、時間に間に合ったのか、会う予定が延期になったのかで見る箇所を変える。モデルが未確認の反応を足したり、問いを返事に混ぜたりした場合、対応が確認できた入力の範囲で文を組み直す。本人の訂正や、問いと結び付けられない回答を既知の事情に当てはめない。
- ピースでは元の移動予定から、別の目的地への移動、途中の手段変更、一駅前で降りた後の行動まで、実際に書かれた順で扱う。共通のマップでは、同じ活動で目的と時刻が対応する3〜4件をひとまとまりにし、各記録のカテゴリと根拠を本文と図で保つ。同じ根拠で以前に作った個別の説明も、再生成によって比較に更新できる。
- 後輩の手伝いを「引き受けるとしたらどこまでできるか」と「引き受ける決め手は何だったか」は別々の問い。今後の範囲を過去の実績として扱わない。もしもルートでは、空き時間、相手自身が考える部分、事前に相談しておくことのどこを変えるかで、考えてみる内容を分ける。

[12/27の実例・試験条件・本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-spoken-choices-20261227)

### 12/27　頼みを引き受けたときの思いと、回答を受けて変わる返事

- 観測では本人が引き受けたことを確認し、断ったらどうなると思ったか、何を先に終えたかったか、何が気がかりか、得意なことで役に立てる喜びを分ける。実際に起きたこと、本人の予想、回答によって確かめた事情、次への希望を結び直す。短い感情に出来事が書かれていない場合、単一の選択カテゴリは問いの背景にできる。カテゴリから理由や感情の対象を決めない。
- Freeは当回だけ。Plusは最大1問、Premiumは最大3問。続きは本人の選択と各回答が支える範囲に限る。過去に似た依頼を受けた喜びは、今回の気がかりと同じ話題か確かめて使う。複数回答後のグラフの補足は、同じ感情の強さを比較できる場合に、参照できるときだけ返す文として保存。わたしマップの根拠とグラフの根拠は別々に照合し、どちらかの非公開化で他方や本人の回答が消えないようにする。
- ピースは予定と変更後の行動が二欄に分かれたときに、実際の移動手段、取りやめ、移動できなかったことを読み分ける。わたしマップは同じ活動の二つの記録から目的と時間が対応するとき、カテゴリを含めて本文と図にする。一つの理由や時刻を別の記録と組み替えない。
- 家で一人で過ごせる時間を聞く問いと、発表会などの役割を引き受けるか断るかを決めた理由を聞く問いは、回答の保存と再読、図の根拠まで確認。もしもルートでは帰宅したい時間と返事の期限を分ける。

[12/27の実例・試験条件・本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-request-context-20261227)

### 12/27　後悔の対象と、本人の回答から分かったこと

- 観測の問いは依頼を受けたこと、返事の仕方、誘いを断ったことを区別する。初回の問いと各回答の対応を確認し、思い出した事情、当時の願い、次に大事にしたいことを取り違えない。事実がそろえば一問で止める。未対応の説明や訂正を既知の理由に当てはめない。短い当回入力では、本人の原文を残す応答の保存条件を保つ。9Bが別の問いを足した場合は、本人が述べた範囲から返事を作り直せるときだけ再検査する。
- ピースでは、二欄に分かれた場所の変更や中止を、対象・動作・否定まで照合して読む。わたしマップは、本人の記述で目的と実際の動作を対応づけられる二つの記録を比べる。単一のカテゴリを場面の手がかりとし、動機にはしない。本文と図を保存時の根拠から再読する。
- わたしを知る問いの運動時間は一回の目安。記録のふりかえりでは、確認した項目と引き受けた決め手を分ける。訂正後の目安と、別の記録に関する理由は、それぞれ元の問いと答えに戻れる。もしもルートは夜・午後の漢数字の時刻を照合し、過去の保存形式も維持する。[試験範囲と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-revisit-20261227)。

### 12/27　連絡の迷いと、場所を選んだ目的を読み分ける

- EmlisAIは本人がやりとりを読み返した事実と、連絡するか、文面をどうするか、いつ返すかという迷いを分ける。気がかり、希望、大事にしたいことのうち答えた分を使う。Freeは当回のみ。Plusは1問、Premiumは3問を上限とし、すでに十分な場合は止める。問いより先に観測を出していた旧記録は、当時の文章で再読する。
- Premiumでまとめて返す際、異なる複数の出来事に対する回答が同じ本人の有効な発言として確定している場合は、元の出来事、そのときの感情、各回答の時点を最終文まで照合する。比較文が出ても本人への返事が抜けたままにしない。時点が未確定の回答や訂正中の文を新しい理由に使わない。
- ピースは理由・予定・希望だけで先に切れた場合、同じ記録の対応する行動までを照合する。送らなかった行動や、予定からの変更を守る。わたしマップは同じ活動の場所と本人が述べた目的を比べる。希望が二重に引用された場合も、同じ本人の記述に両方の欄がそろうことを確かめる。カテゴリは場面の区別に使う。
- 二つの問いはどの出来事・時刻について聞いたかを残す。もしもルートでは返事の期限と帰宅の希望を区別し、各案を単独で読めるようにする。[実際の文と検証の範囲](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-message-choices-20261227)。

### 12/27　質問で分かったことを、応答・マップ・もしもルートに残す

- 仕事や趣味など一つのカテゴリは、何について聞けばよいかの手がかり。気持ちが生まれた原因まで決めない。すでに書かれた事実や本人が回答したことに合わせて、ひと言で受け取るか、具体的なフォローを添えるかを変える。本文と選択した感情の程度がずれた場合は両方を確認できる経路に残す。グラフ・マップの比較部分は、参照元が見えなくなった際に独立して外せる。
- ピースは各欄の数量・単位・肯定否定・実行と可能を照合する。「1.5 キロ」のような空白だけの違いは元の表記に戻す。わたしマップは目的の文に明示された対象を対応する行動に補い、同じ道具でも用途が違えば本文と図で区別する。
- 二つの問いで得た理由や件数は回答と訂正を照合し、マップと根拠で再読する。もしもルートでは返信の期限と帰宅の希望を区別する。[架空入力、検査、反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-occasion-focus-20261227)。

### 12/27　場面を補っても、出来事や理由までは補わない

短い自己申告と選択した場面、用意したことと実行結果、分量の予定と実績を別々に照合する。問いは最初の記録と対応する回答を根拠に組み立てる。過去に発行した文面は同一の問いの証拠と識別情報が一致する場合だけ再読する。文章にない人物や理由、カテゴリから連想した設定を根拠にしない。マップ本文と図は行動と理由の対応を合わせる。もしもルートの共通条件は案を切り替えても失われない。[作業用9Bでの検証と適用範囲](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-selected-setting-20261227)。

### 12/27　迷っていること、実行した範囲、選び方の違い

- 観測応答では、確認した行動とまだ決まっていないこと、気がかり、希望、優先したいことを分ける。本人が答えたところまででフォローを組み立てる。
- ピースでは、希望と実行した量の対応を照合し、本人の書いた分量と表記を守る。
- わたしマップでは、希望を明記した思考と実際の行動の組を比較し、何を考えたときに選び方が変わったのかを本文と図で伝える。
- 二つの問いの回答を元の記録に結び付け、もしもルートでは帰宅時刻を含む条件が案ごとにどう関わるかを読む。

[検証と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-meaning-and-measures-20261227)

### 12/27　本人の意図と実際の結果を分ける

- 観測と問いでは「チェックした」事実と、まだ選んでいないこと、本人が答えた希望と優先事項を区別する。
- ピースでは予定や希望と、実行、未実行、できなかった結果を、本人の敬語と接続のまま扱う。
- わたしマップでは目的が前後どちらにあるかを確認し、行動に対応させる。問いで補足した理由と、場面を仮定して答えた時間の扱いを分ける。
- もしもルートでは訂正後の二人分の予算と交通費を含む範囲を確認する。費用を確かめる、希望を伝える、候補日を相談するという違いが本文と図に出る。

[検証と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-intent-review-20261227)

### 12/27　続けて読んだときの言葉の重なりと、本人の記録の照合

- 観測は同種の入力を続けて読み、行動、気がかり、希望、選ぶ基準の違いが返事に出るかを確認する。感情の強さや回答済みの範囲を守る。
- ピースは、行動欄の敬語と、照合に使う過去形の違いで本人の文が落ちる場合を修正。
- わたしマップは、選んだ道具とその理由を記録ごとに照合する。問いの答えやもしもルートに含まれる希望の時刻を、実際にそうした記録と混同しない。

[検証と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-daily-voice-20261227)

### 12/27　同じ言葉でも、何を確認し何を希望したかを分ける

買い物の観測は、実際に調べたことと回答に応じて書き分ける。ピースは一文が思考欄と行動欄にまたがる場合の取りこぼしを改善。わたしマップでは行動が同じでも目的が異なるときに比較し、二種類の問いからは本人が答えた理由や時間を分けて受け取る。もしもルートは帰宅時刻の訂正を三つの案に反映する。

[検証と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-daily-purpose-20261227)

### 12/26　連続した入力で別の話を混ぜない

同じ表現が続く場合は、観測の結びだけでなく、本人の迷いと実際の行動、回答どうしのつながりを見る。同じ人が仕事や帰り道の記録を続けても、過去の回答から今回の行動の理由を作らない。履歴として渡されたことと、今回との関連を確かめられたことを区別する。

ピースでは思考と行動の両欄を照合し、わたしマップでは同じ行動に使ったものを比較する。問いの訂正は尋ねた対象と本人が引用した旧答を照合し、もしもルートは返事の期限と帰宅時刻を別々に扱う。

[確認した文章と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-preparation-history-tools-20261226)。

### 12/26　行動欄の欠落、活動の時点と出題の修正

思考欄で終わってしまうピース、同じ活動を別の時間にした比較、行動を始めた段階での迷いを扱う。出題に先立って、本人がすでに明記した事実と、本人に聞かないと分からないことを分ける。「予定と移動時間を確認してから引き受けた」の確認は、返事に至る順番を示す。その確認の結果や、なぜ引き受けたのかは本人が書いた範囲で扱う。

[確認した文章と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-first-steps-and-times-20261226)。

### 12/26　同じ行動でも変わる条件と、本人がまだ決めていないこと

記録の二欄をまたぐ述語、行動前の準備、場所の選択、依頼への返事、参加頻度の訂正を扱う。観測と問いは本人が実際にしたことと希望を分ける。わたしマップは状況を併記しただけの記録も比較に用い、本人が明記した理由だけを選択の根拠として示す。もしもルートでは誘われた日、返事の期限、帰宅の上限を区別する。

[検証範囲と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-settings-frequency-20261226)。

### 12/26　行動の続きと、判断の根拠

調べたこと、決めたこと、仮に選びたいことを分けて扱う。二欄をまたぐピース、買い物や食事の用意を比較するマップ、観測時の問いと応答、二種類の問いに答えたあとの訂正、二人に用件を伝えるもしもルートを改善した。訂正前の回答は根拠に残し、本文と図の見出しには本人が最後に示した内容を使う。

[検証範囲と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-two-preparations-20261226)。

### 12/26　記録と回答を別々の根拠として扱う

二欄で一文になるピース、教室の申し込みに迷う場面の観測と問い、余裕と帰り道の比較、問いへの回答の訂正、もしもルートの連絡条件を更新した。本人が書いた記録、問いに対する回答、仮に選びたい行動を区別する。回答の訂正を過去の行動の変更として扱わない。プランの公開範囲と販売設定は維持。

[検証範囲と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-course-answer-20261226)。

### 12/26　余裕と行動の併記、原文を使うピース、選択肢の確認

わたしマップで明記された理由と、同じ記録に併記された状況を分ける。両方が混在する場合も、旧版で受け付けた依頼は当時の指示と照合できるようにした。新規の分析は別欄の状況を含めて処理する。ピースと観測では迷い・準備と行動の決定を区別し、本人が書いていない動機は加えない。修正用9Bの結果を隔離環境で保存・再読し、本番には東京の受付とワーカーを通じて反映する。

[検証範囲と本番反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-routine-20261226)

### 12/26　日常の表現が別の機能に渡る際の確認

迷いと既に行った準備、理由と完了した行動、過去に答えた理由と今後の見積もりを別々に扱う。二つの記録で同じ行動と別の動機が明記される場合、分析用9Bが目的を行動全体の希望と誤読しないよう補足する。未処理の依頼は元の指示と照合できる状態を保つ。生成は修正用GPU、保存試験は隔離環境を使用。東京の受付とワーカーだけを本番用に更新し、本番9Bへの接続を維持する。

[検証範囲と本番反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-context-20261226)

### 12/26　9Bの検証と本番処理を分離

修正用A5000で架空の記録を使って生成し、実際の応答を隔離環境の判定・保存・再読に戻して確認した。東京の受付とワーカーそれぞれの稼働版に、観測と問い、分析の変更を適用。ピースの変更は受付側に適用した。本番の9B、接続先、モデルの重みは維持した。

[検証結果と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-spoken-20261226)

<a id="cmee-full-feature-selection-20261202"></a>

## 12/2 JST・全機能から必要なCMEE接続を選ぶ

前提資料の01A・01B・01Cと02、作業姿勢、理論本文、補助設計、最新議事録、Pro華恋の指摘を使った。見える画面だけでなく、通知、共有リンク、保存後の処理、旧版からの入口を確認した。起点のアプリは `12db5f5`、API・ワーカーは `d6babc4`、資料は `63985e6`。下表は起点のソース位置を示し、今回の変更も反映する。

| CMEEに必要な接続 | 実装と確認 |
| --- | --- |
| 本人の入力・保存済み感情、正式な本人回答 | 感情の選択・強さ・時刻は、こころグラフとPlusのEmlisAIで共通の観測を使う。ホームでの回答を発行した問いと本人入力へ結び付け、その回答が分析資料になる条件を引き継ぐ。分析に使うホームの正式な本人回答が確定した時も、既存の現在版更新を予約する。 |
| 入力履歴の削除 | 同じ本人の原文だけを再計算に使う。削除後は既存の現在版更新を予約する。 |
| DeepInsightの本人回答 | アプリが保存済みの同じ回答を確認した時点で、現在のわたしマップの更新状態を再確認する。 |
| わたしマップ・こころグラフ・Pieceの表示、保存、再読、出力 | 分析と作品が使う本人根拠と版を照合する。PDFや画像は本人に読み渡す出口。わたしマップは主要構造単位で改頁し、こころグラフと同じEmlisロゴを各ページに表示する。 |
| 感情通知、フォロー、通知の既読、共有リンク | 設定と配信先を照合する。ピースの本文や出力を感情通知に含めない。外部共有の有無から本人の気持ちを推測しない。 |
| 認証、購読、設定、ガイド、チュートリアル、旧版 | 本人と利用権の確定、案内、表示、練習、互換を担当する。現在の版の本人資料を読む前に資格を照合する。将来は確定した提供条件を使う。 |

アプリと公開サイトの個別操作は212行で照合した。サーバー側は本番構成の登録HTTP経路223件と、実際に起動するワーカー、DBの関数・トリガー・行権限をコードと本番メタデータで照合した。登録済みの経路と初版利用者が実際に開ける画面は下表の提供段階で読む。 [今回の修正と検証](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#cmee-full-feature-selection-and-pdf-brand-20261202)

<details>
<summary>機能ごとの入口・受け渡し・判断（当時の照合記録。旧ピース投稿・共鳴は終了）</summary>

| 領域 | 操作 | 提供段階 | アプリ入口 | API・保存先 | CMEEとの関係 | 判断 |
| --- | --- | --- | --- | --- | --- | --- |
| ホーム・入力 | ホームを最初に開く | 初版 共通 | navigation/MainTabs.js:1208; navigation/InputStackNavigator.js:39 | なし | 本人の入力と保存後のCMEE応答への入口 | チュートリアルの入力・返事は実保存と別 |
| ホーム・入力 | 考えたこと・感じたことを書く | 初版 共通 | screens/input/InputMemoSection.js:152 | POST /emotion/submit; api_emotion_submit.py:2246 | 本人の原文 memo | 行動欄とは別の原文として扱う |
| ホーム・入力 | 出来事・行動を書く | 初版 共通 | screens/input/InputMemoSection.js:173; screens/InputScreen.js:865 | POST /emotion/submit; api_emotion_submit.py:2246 | 本人の原文 memo_action | 空欄時は送信項目を省く。思考欄の内容を行動へ移さない |
| ホーム・入力 | 内容カテゴリを複数選択 | 初版 共通 | screens/input/InputCategorySection.js:17; screens/input/inputOptions.js:11 | POST /emotion/submit; api_emotion_submit.py:2246 | 本人が選ぶ場面の手掛かり | 生活・仕事・趣味・人間関係・恋愛・健康・学習・価値観・人生。文章入力後、1個以上 |
| ホーム・入力 | 感情を複数選択 | 初版 共通 | screens/input/InputEmotionSection.js:57; screens/InputScreen.js:789; screens/input/inputOptions.js:6 | POST /emotion/submit; api_emotion_submit.py:2246 | 本人の感情観測の起点 | 喜び・悲しみ・怒り・不安・平穏。別々の選択を保持する |
| ホーム・入力 | 感情ごとに弱・中・強を選ぶ | 初版 共通 | screens/input/InputEmotionSection.js:117; screens/InputScreen.js:825 | POST /emotion/submit; api_emotion_submit.py:2246 | 保存した選択・強さ・時刻をこころグラフと適格なEmlis比較で使う | 選択初期値は中、感情ごとに変更可能 |
| ホーム・入力 | 自己理解を選んで記録 | 初版 共通 | screens/input/InputEmotionSection.js:102; screens/InputScreen.js:795 | POST /emotion/submit; api_emotion_submit.py:2246 | 本人の気づきとしてEmlis等へ接続 | 単独選択、強さの操作なし、感情集計と感情通知の対象外。内部互換値は根拠にしない |
| ホーム・入力 | 今回だけ感情通知を送らない | 初版 共通 | screens/input/InputActionArea.js | POST /emotion/submit | 他の人への感情通知を制御する。本人の記録と分析は保持 | 感情通知の送信先と受信設定はサーバーで照合。通知を止めても本人のこころグラフとPDFには反映 |
| ホーム・入力 | この内容で保存 | 初版 共通 | screens/input/InputActionArea.js:80; screens/InputScreen.js:563; screens/InputScreen.js:931; lib/api/home/emotionSubmitApi.js:6 | POST /emotion/submit; api_emotion_submit.py:2246 | 本人原文を保存後、同入力IDで応答・分析の起点を束縛 | 画面は感情1つ以上、思考欄の本文、カテゴリ1件以上を必須とする。行動欄は任意。チュートリアルはローカル |
| ホーム・入力 | 旧シークレットメモの扱い | 現行の入力操作なし | screens/InputScreen.js | POST /emotion/submit | 現行入力は旧設定を有効にしない | 12/17の移行候補は旧形式の有効指定を保存前に拒否。本人の入力と感情通知の設定を区別する |
| ホーム・入力 | 保存の応答待ちから復帰 | 初版 共通 | screens/InputScreen.js:1045 | POST /emotion/submit; ホーム状態再照会 | 応答待ちと入力の保存を区別 | タイムアウト時はホーム状態を照合し確認文を表示 |
| ホーム・入力 | 保存後のEmlis応答を読む | 初版 共通 | screens/InputScreen.js:985; screens/InputScreen.js:1014; screens/InputScreen.js:1315 | GET /emlis/threads/by-input/{emotion_id}; api_emlis_thread.py:176 | 保存した本人入力IDで応答スレッドを開く | 保存と返信の準備待ちは別。訂正・Premiumは将来 |
| ホーム・入力 | 正式な問いに回答・スキップ | 初版 Plus、Freeは問い0 | screens/InputScreen.js:1315; screens/input/EmlisThreadModal.js; screens/input/useEmlisThread.js:82 | POST /emlis/threads/{thread_id}/answers と /actions; api_emlis_thread.py:181 | 本人の補足とEmlisの保存応答を区別して再読 | Plusは通常1問まで。Premiumの続行・本人訂正は将来 |
| 下書き | 入力途中を端末に一時保存 | 初版 共通 | screens/InputScreen.js:521; screens/input/useInputDraftPersistence.js:73; screens/input/inputDraftModel.js:94 | なし。本人別AsyncStorage | 未確定。CMEEの保存済み原文とは別 | 48時間。本人ごとに保存。端末間同期の経路なし |
| 下書き | 再開・破棄する | 初版 共通 | screens/input/useInputDraftPersistence.js:91; screens/input/useInputDraftPersistence.js:141; screens/InputScreen.js:494 | なし。本人別AsyncStorage | 実際に保存するまで生成根拠にしない | 旧下書きの自己理解と感情の混在は本文・カテゴリを保持し選択をやり直す |
| 入力履歴 | 自分の全期間の記録を読み進める | 初版 共通 | screens/InputScreen.js:402; navigation/InputStackNavigator.js:49; screens/AnalysisHistoryScreen.js:339 | POST /emotion/history/search; api_emotion_history_search.py:496; publish_governance.py:242 | 保存した原入力の再読 | 先頭ページの同条件再利用は最大1分、本人・設定・記録版を再照合。閲覧全期間と生成に使う期間は別 |
| 入力履歴 | キーワード・日付・感情強度で検索 | 初版 共通 | screens/AnalysisHistoryScreen.js:121; screens/AnalysisHistoryScreen.js:388; screens/AnalysisHistoryScreen.js:672 | POST /emotion/history/search; api_emotion_history_search.py:272 | 本人の保存原文・感情・カテゴリへの検出。本文を再生成しない | 思考・行動欄、感情、カテゴリを照合。日・月の検索境界はJST |
| 入力履歴 | 新しい順・古い順 | 初版 共通 | screens/AnalysisHistoryScreen.js | POST /emotion/history/search | 本人の履歴を検索・並べ替え | Web版は旧絞り込みを撤去済み。アプリは12/17の候補で撤去。旧版が送る履歴検索条件をサーバーは引き続き解釈する |
| 入力履歴 | 原文・強さ・カテゴリを表示 | 初版 共通 | screens/AnalysisHistoryScreen.js:323; screens/AnalysisHistoryScreen.js:1066 | POST /emotion/history/search; api_emotion_history_search.py:496 | 本人の原文とAI出力を分ける | 思考・行動・カテゴリと自己理解の非強度表示。既存の画面で原文編集の入口は確認できない |
| 入力履歴 | Emlisの保存済み応答を開く | 初版 共通 | screens/AnalysisHistoryScreen.js:923; screens/AnalysisHistoryScreen.js:1108; screens/input/useEmlisThread.js:82 | GET /emlis/threads/by-input/{emotion_id}; api_emlis_thread.py:176 | 同じ本人・入力IDの応答と補足の読取 | 未作成の場合は状態を表示。履歴の原文欄をAI文章で上書きしない |
| 入力履歴 | 旧シークレット設定の変更 | 現行の操作なし | Web版は12/13に撤去、アプリの非表示処理は12/17の候補で撤去 | POST /emotion/secret | 本人の感情通知の設定とは独立 | 移行候補は旧版の変更要求に410を返す。既存値は変更しない。[確認結果](../designs/Emlis_Render_to_Google_Cloud_Migration_20261216.md#current-input-notifications) |
| 入力履歴 | 本人の保存記録を削除する | 初版 共通 | screens/AnalysisHistoryScreen.js:602; screens/AnalysisHistoryScreen.js:624 | DELETE /emotion/history/{emotion_id}; api_emotion_history_manage.py:35 | 本人原文の消去と稼働中のマップ原文ガード変更。クライアントでキャッシュ無効化とEmlis閲覧終了 | 現行 d6babc4 でPlus用の現在マップ更新予約なしを再現。修正 c4130ab と隔離PostgreSQL試験で、残った本人原文からの更新・再読を確認 今回、本人の削除成功後に既存の現在版更新予約へ接続した。 |
| Emlis応答 | 本文準備中と保存済みの応答を表示 | 初版 共通 | screens/input/EmlisThreadModal.js:223; screens/input/EmlisThreadModal.js:311 | GET /emlis/threads/by-input/{emotion_id}; api_emlis_thread.py:176 | 入力IDで初回の観測・本人回答・最終の観測を区別 | 同じ本人・入力の正式応答だけ。画面非アクティブ時は確認を止める |
| Emlis応答 | 問いを締めた後の正式な応答を読む | 初版 Plus | screens/input/EmlisThreadModal.js:350; screens/input/EmlisThreadModal.js:378 | POST /emlis/threads/{thread_id}/answers; api_emlis_thread.py:181 | 問いと回答のIDを束縛し本人が書いた補足を継承 | 初版は1問まで。入力件数や課金への加算なし 分析に使うホームの正式な本人回答が確定した時も、既存の現在版更新を予約する。 |
| Emlis応答 | 生成失敗時の本文再試行・通信不明時の同じ操作再送 | 初版 共通の該当状態 | screens/input/EmlisThreadModal.js:344; screens/input/EmlisThreadModal.js:367 | GET /emlis/threads/by-input/{emotion_id}; POST /emlis/threads/{thread_id}/actions; api_emlis_thread.py:176; api_emlis_thread.py:188 | 前回保存と新規の応答生成を区別 | 通信エラーからの確認後に再送し、別の回答を新規に追加しない |
| Emlis応答 | Emlisの読み方を本人が訂正・撤回 | 初版後 | screens/input/EmlisThreadModal.js:166; screens/input/EmlisThreadModal.js:334 | POST /emlis/threads/{thread_id}/corrections; api_emlis_thread.py:200 | 将来の本人の説明・原文とは別の差分 | 画面制御あり。旧本文や観測をそのまま本人原文にしない |
| Emlis応答 | 続きの問いと本人の読み方の枠 | 初版後 Premium | screens/input/EmlisThreadModal.js:362; screens/input/EmlisThreadModal.js:366 | POST /emlis/threads/{thread_id}/actions; POST /emlis/threads/{thread_id}/frames; api_emlis_thread.py:188; api_emlis_thread.py:195 | 本人の採用・保留・撤回とモデル案を区別する拡張 | 初版Free/Plusの追加質問として公開しない |
| Emlis応答 | 応答後に元の保存記録からPieceを作る | 初版 共通・要フラグ | screens/input/EmlisThreadModal.js:269; screens/input/EmlisThreadModal.js:289; screens/input/EmlisThreadModal.js:403; screens/PieceCreateScreen.js:15 | GET /emotion/piece/source-ref/{saved_input_id}; piece_v2_source_ref_http.py:71 | 入力IDと、使う場合は本人が実際に書いた補足ANSWER IDを束縛 | Emlisの質問・観測本文を本人の文章として手渡さない |
| DeepInsight | ホームから「わたしを知る問い」を開く | 初版 Plus | screens/InputScreen.js:421; navigation/InputStackNavigator.js:44; screens/DeepInsightScreen.js:43 | GET /deep-insight; api_deep_insight.py:593 | 本人の記録画面から独立した問い・回答への入口 | Freeと練習では通常入口なし。プラン・本人・期限の条件を再照合 |
| DeepInsight | 考えたいテーマを選び、問いを受け取る | 初版 Plus | screens/DeepInsightScreen.js:32; screens/DeepInsightScreen.js:293; features/home/useDeepInsight.js:94 | POST /deep-insight/questions; api_deep_insight.py:634 | 領域を本人が選ぶ。発行したAIの問いは回答の前提 | 人間関係、自分の価値観、仕事・学び、日々の過ごし方、これからのこと。同じ未回答の問いを再読 |
| DeepInsight | 次のテーマの発行可能時刻を確認・再取得 | 初版 Plus | screens/DeepInsightScreen.js:234; screens/DeepInsightScreen.js:328; features/home/useDeepInsight.js:29 | GET /deep-insight; api_deep_insight.py:593 | 本人が考えるタイミングを管理する | 前回発行24時間後。日本時間表示。回答と通知は別の状態 |
| DeepInsight | 書きかけの回答を同じ問いで再開 | 初版 Plus | screens/DeepInsightScreen.js:136; screens/DeepInsightScreen.js:164; screens/DeepInsightScreen.js:387 | 端末ローカル下書き | まだ送信していない本人入力 | 本人キーと問いID。保存済み回答を確認したらその下書きのコピーを片付ける |
| DeepInsight | 自分の言葉で答えて保存 | 初版 Plus | screens/DeepInsightScreen.js:170; screens/DeepInsightScreen.js:405; features/home/useDeepInsight.js:358 | POST /deep-insight/answers; api_deep_insight.py:650 | 本人のテーマ回答を同じ問いに束縛し、わたしマップの材料と更新予約へ | 保存とキュー予約は既存RPC。通信不明時は同じ問いと保存文章で照合 本人回答の確定時は現在マップの状態を再確認する。 |
| DeepInsight | 回答の履歴を開く・続きを読む | 初版 Plus | screens/DeepInsightScreen.js:352; screens/DeepInsightScreen.js:375; features/home/useDeepInsight.js:422 | GET /deep-insight/history; api_deep_insight.py:603 | 問いと本人回答の再読 | 本人カーソル。テーマの問いを再生成しない |
| DeepInsight | 次のテーマを受け取れるときの通知を設定 | 初版 Plus・端末通知条件あり | screens/DeepInsightScreen.js:339; features/home/useDeepInsight.js:402 | PATCH /deep-insight/theme-notification; api_deep_insight.py:625; 20261121185100_deep_insight_theme_ready_notifications.sql | 本人の問いの取得時刻を知らせる | 本人の用途。通知の受信や許可は私的な構造分析の材料にしない。端末配送は別確認 |
| DeepInsight | 記録をふりかえる問いと通知からの直行 | 初版後 Premium | screens/DeepInsightScreen.js:262; screens/DeepInsightScreen.js:245 | GET /deep-insight/questions/{question_id}; POST /deep-insight/questions; api_deep_insight.py:616; api_deep_insight.py:634 | 本人の記録由来の問いを回答に結び付ける拡張 | 初版テーマと別。Plusの回答からこの経路へ繰り上げない |
| DeepInsight | ふりかえりへの回答を含めてPieceを作る | 初版後 Premium | screens/DeepInsightScreen.js:129; screens/DeepInsightScreen.js:194; screens/DeepInsightScreen.js:366 | api_deep_insight.py:535; GET /emotion/piece/source-ref/{saved_input_id} | 対象回答の問いIDと対応する本人記録のIDを渡す拡張 | 同じ本人の回答済み記録由来だけ。Plusのテーマ回答には出ない |
| Piece・作成 | 元の記録からPieceの本文候補を作成・確認 | 旧経路・終了 | screens/PieceCreateScreen.js:26; screens/PieceCreateScreen.js:29; screens/input/InputPieceActionArea.js:814 | GET /emotion/piece/source-ref/{saved_input_id}; POST /emotion/piece/preview; piece_v2_source_ref_http.py:71; api_piece_v2.py:745 | 本人の該当原文と明示選択した本人の回答を、作品としての要約に利用 | 確認画面は本文が先。画像レンダラー非対応でも本文・投稿判断へ進める |
| Piece・作成 | 候補を閉じる・取消または同じ操作を再確認 | 旧経路・終了 | screens/input/InputPieceActionArea.js:791; screens/input/InputPieceActionArea.js:821; screens/input/InputPieceActionArea.js:835 | DELETE /emotion/piece/preview/{preview_id}; api_piece_v2.py:155 | プレビューに結び付いた候補の状態変更 | 取消と保存を区別。期限切れや反映不明時は別の候補を無断追加しない |
| Piece・作成 | 「ピースの文章」から「Emlisに投稿」「画像化する」を選ぶ | 旧経路・終了 | screens/input/InputPieceActionArea.js:609; screens/input/InputPieceActionArea.js:626; screens/input/InputPieceActionArea.js:784 | POST /emotion/piece/save; PATCH /emotion/piece/{id}/visibility; api_piece_v2.py:184; api_piece_v2.py:487 | 本人の明示操作で作品を保存し、指定した次の行き先へ | モデルは投稿を決めない。投稿の確認と画像化の可否は別 |
| Piece・履歴 | 「履歴」から今の投稿を見返す・続きを読む | 旧経路・終了 | navigation/PieceStackNavigator.js:48; screens/PieceHistoryMenuScreen.js:67; screens/PieceOwnerHistoryScreen.js:576; screens/PieceOwnerHistoryScreen.js:602 | GET /emotion/piece/history?posted_only=1; api_piece_v2.py:242 | 本人の公開中作品の再読 | 投稿中のみ。現在の投稿履歴の仕様に従う。取り下げた作品はこの一覧から外れる |
| Piece・履歴 | 同じ保存済みPieceの本文を開き直す | 初版 共通・要フラグ | screens/PieceOwnerHistoryScreen.js:525; screens/PieceOwnerHistoryScreen.js:551; screens/PieceOwnerHistoryScreen.js:570 | GET /emotion/piece/{id}; api_piece_v2.py:399 | 保存済み作品と本人記録の範囲を維持 | 同じ作品IDを再取得。端末非対応でも本文を読める |
| Piece・履歴 | 投稿または取り下げ | 旧経路・終了 | screens/PieceOwnerHistoryScreen.js:482; screens/PieceOwnerHistoryScreen.js:545 | PATCH /emotion/piece/{id}/visibility; api_piece_v2.py:487 | 本人の同意と公開範囲を適用する作品の流通 | 現在の許可フォロワーへの投稿。取り下げは本人の保存記録と別 |
| Piece・履歴 | 作品を削除・反映を確認 | 初版 共通・要フラグ | screens/PieceOwnerHistoryScreen.js:489; screens/PieceOwnerHistoryScreen.js:568 | DELETE /emotion/piece/{id}; api_piece_v2.py:493 | 作品のライフサイクル。元の感情入力を編集しない | アプリ内の対象作品だけ。端末や外部で保存した画像を回収しない。使用済み画像化回数を戻さない |
| Piece・画像 | 保存済み画像の外観を確認・設定 | 初版 対応端末・設定対象にプラン条件 | screens/PieceOwnerHistoryScreen.js:205; screens/PieceOwnerHistoryScreen.js:267; screens/PieceOwnerHistoryScreen.js:586 | GET/PATCH /emotion/piece/{id}/appearance; api_piece_v2.py:638 | 作品本文を変えず画像外観を扱う | 同じ作品・版を再照合。Premium専用の編集は初版後 |
| Piece・画像 | 画像を準備し、写真へ保存・アプリ外へ共有 | 初版 対応端末・使用回数適用 | screens/PieceOwnerHistoryScreen.js:406; screens/PieceOwnerHistoryScreen.js:548; screens/PieceOwnerHistoryScreen.js:557 | GET /emotion/piece/{id}/export; POST /emotion/piece/{id}/export-receipt; POST /emotion/piece/{id}/image-use; api_piece_v2.py:290; api_piece_v2.py:300; api_piece_v2.py:343 | 保存済み本文からの画像出力。記録・マップの根拠は変わらない | 端末の写真・標準共有。画像化のみFreeの毎月5回、Plus無制限。実機配送・保存は別確認 |
| Piece・画像 | 画像の準備を中断して再読・再試行 | 初版 対応端末の該当状態 | screens/PieceOwnerHistoryScreen.js:315; screens/PieceOwnerHistoryScreen.js:551; screens/PieceOwnerHistoryScreen.js:559 | GET /emotion/piece/{id}; GET /emotion/piece/{id}/export; api_piece_v2.py:290; api_piece_v2.py:399 | 同じ作品と出力の確定状態を維持 | 途中中断は作品の削除と別。本文は読める |
| Piece・履歴 | 「履歴」から自分の共鳴履歴を開く | 旧経路・終了 | screens/PieceHistoryMenuScreen.js:42; navigation/PieceStackNavigator.js:53 | GET /piece/resonances/history; api_piece_runtime.py:4035 | 本人向けの交流履歴 | 共鳴を他人の内面の推定や自分の記録本文に使う機能なし。Nexus側の操作は別一覧 |
| Piece・入口 | ピースタブの通常初期画面と旧内部遷移payload | 旧経路・終了 | navigation/PieceStackNavigator.js:25; screens/PieceEntryScreen.js:6; navigation/AnalysisStackNavigator.js:24 | 通常は /nexus/pieces。内部payloadのみ旧PieceScreen | 公開権限の閲覧口 | 通常の外部汎用リンク解析にPiece詳細の宛先は確認できない。 |
| 分析入口 | 分析ホームを開く | 初版 共通 | navigation/MainTabs.js:1293; navigation/AnalysisStackNavigator.js:16 | /analysis/home-summary | 保存済み分析と感情集計を見せる入口 | グラフとマップで利用条件は別 |
| 分析入口 | 前日・最新の感情概要を見る | 初版 共通 | screens/AnalysisScreen.js:550; screens/analysisReport/KokoroWeatherCurrentCard.js:199 | /analysis/kokoro-weather | 本人の感情観測を表示 | 未来気分の予測として使用しない |
| 分析入口 | 分析からガイドへ移動 | 初版 共通 | screens/AnalysisScreen.js:329 | なし | 説明のみ | 生成資料に入れない |
| こころグラフ | 日タブで記録分布を見る | 初版 共通 | screens/analysisReport/KokoroWeatherTimeline.js:123 | /analysis/kokoro-weather period=day; kokoro_weather_service.py | 共有CMEE感情観測から確定集計 | 本人の保存済み感情・強さ・時点。Secretは集計外 |
| こころグラフ | 週タブで日ごとの推移を見る | 初版 共通 | screens/analysisReport/KokoroWeatherTimeline.js:123 | /analysis/kokoro-weather period=week; kokoro_weather_service.py | 同じ感情観測から確定集計 | 記録のない日を埋めない |
| こころグラフ | 月タブでカレンダー分布を見る | 初版 共通 | screens/analysisReport/KokoroWeatherTimeline.js:123; screens/analysisReport/KokoroWeatherPeriodChart.js:30 | /analysis/kokoro-weather period=month | 同じ感情観測から確定集計 | 自己理解は感情に含めない |
| こころグラフ | 前・次の期間を読む | 初版 共通 | screens/analysisReport/KokoroWeatherTimeline.js:130 | /analysis/kokoro-weather anchor; screens/analysis/useKokoroWeather.js:33 | 同じ本人・日時の表示 | 過去の期間も権限と版を照合 |
| こころグラフ | 感情を選んで強調表示 | 初版 共通 | screens/analysisReport/KokoroWeatherPeriodChart.js:139 | なし | 確定集計の表示選択 | 別感情を相殺しない |
| こころグラフ | グラフの日を押して詳細表示 | 初版 共通 | screens/analysisReport/KokoroWeatherPeriodChart.js:92; screens/analysisReport/KokoroWeatherTimeline.js:162 | /analysis/kokoro-weather | 同日分布と元選択の表示 | 他人のグラフを本人材料へ混ぜない |
| こころグラフ | 詳細で前日・翌日へ移動 | 初版 共通 | screens/analysisReport/KokoroWeatherTimeline.js:169 | /analysis/kokoro-weather | 確定集計の表示 | 時点別 |
| こころグラフ | 集計・詳細の読み込みを再試行 | 初版 共通 | screens/analysisReport/KokoroWeatherTimeline.js:140; screens/analysisReport/KokoroWeatherTimeline.js:178 | /analysis/kokoro-weather | 既存の同じ集計を読み直す | 対象の入替なし |
| こころグラフ | 日・週・月を読んだ版を端末で記録 | 初版 共通 | screens/analysis/useAnalysisUnreadBadges.js:122 | /analysis/kokoro-weather; /report-reads/analysis-unread-status | 既読・未読 | 感情・本人回答の根拠にしない |
| 感情記録PDF | PDF作成用の選択画面を開く | 初版 共通 | screens/analysisReport/KokoroWeatherTimeline.js:189 | /analysis/kokoro-weather | 確定済み明細を引用する書き出し | PDF用途に限定した記録入力はなし |
| 感情記録PDF | 開始日をカレンダーで選ぶ | 初版 共通 | screens/analysisReport/KokoroGraphReport.js:63; screens/analysisReport/KokoroReportCalendar.js | /analysis/kokoro-weather range | 本人の期間選択 | JSTで期間なら両端を含む |
| 感情記録PDF | 終了日をカレンダーで選ぶ | 初版 共通 | screens/analysisReport/KokoroGraphReport.js:63; screens/analysisReport/KokoroReportCalendar.js | /analysis/kokoro-weather range | 本人の期間選択 | 最大31日、月またぎ可 |
| 感情記録PDF | 期間の記録件数と推移を見る・保存 | 初版 共通 | features/analysis/kokoroGraphPdf.js:120; features/analysis/kokoroGraphPdf.js:187; screens/analysisReport/KokoroGraphReport.js:85 | /analysis/kokoro-weather range + record details | 共通感情観測を使用、PDF配置・日別最高強度は表示処理 | 線は隣接日の同感情の選択を結ぶ 表題は「こころグラフ｜感情記録」。全ページ右上にEmlisロゴ。 |
| 感情記録PDF | 週集計と日付・時刻明細をPDFに保持 | 初版 共通 | features/analysis/kokoroGraphPdf.js:242; features/analysis/kokoroGraphPdf.js:274 | /analysis/kokoro-weather range + record details | 明細は本人選択と強さを保持 | 同日多数記録は続きページ、無記録と未選択を区別 表題は「こころグラフ｜感情記録」。全ページ右上にEmlisロゴ。 |
| 感情記録PDF | OS別に指定ファイルを保存 | 初版 共通 | screens/analysisReport/KokoroGraphReport.js:85; features/analysis/shareAnalysisPdf.js:7 | 端末のPDF生成・保存 | 生成済み資料の明示出力 | 最新版12db5f5の紙面、両OS実機の操作未検証 |
| わたしマップ | 現在版を開く | 初版 Plus | screens/AnalysisScreen.js:650; components/selfStructure/CumulativeWatashiMapView.js:467 | /self-structure/latest; analysis_cumulative_service.py | 本人の複数記録・適格回答を根拠に構造化 | Freeには権限制限案内 |
| わたしマップ | 材料不足時の状態案内 | 初版 Plus | components/selfStructure/CumulativeWatashiMapView.js:559 | analysis_cumulative_service.py | 根拠不足を本人の傾向に置換しない | 不足と処理失敗を表示で区別 |
| わたしマップ | 更新待ち・処理状況・再試行 | 初版 Plus | components/selfStructure/CumulativeWatashiMapView.js:328; components/selfStructure/CumulativeWatashiMapView.js:590 | /self-structure/latest; analysis_cumulative_service.py | 同じ本人の履歴で処理し既存版を維持 | 長期・再起動をまたぐ永続再利用は別残件 |
| わたしマップ | 主要構造の本文を読む | 初版 Plus | components/selfStructure/CumulativeWatashiMapView.js:537; components/selfStructure/SemanticWatashiMap.js:220 | 分析保存版 content_json | 選択・条件・時点を根拠と結ぶ | 本文と図は同版 |
| わたしマップ | 構造図、項目・関係の詳細、根拠を読む | 初版 Plus | components/selfStructure/SemanticWatashiMap.js:176; components/selfStructure/SemanticWatashiMap.js:220 | 分析保存版 content_json | 本文・図・根拠の表示 | 表示名は本人原文扱いしない |
| わたしマップ | 月次履歴を開く | 初版 Plus | screens/analysis/useAnalysisSelfStructureActions.js:92; screens/SelfStructureReportHistoryScreen.js:281 | /self-structure/reports/history | 既存の当時版を表示 | 12/1決定で許可された履歴は期間・件数上限なし |
| わたしマップ | 月次履歴の更新・次ページ | 初版 Plus | screens/SelfStructureReportHistoryScreen.js:401; screens/SelfStructureReportHistoryScreen.js:408 | /self-structure/reports/history offset | 保存済み資料読み出し | 本人と期間を保持 |
| わたしマップ | 指定の月次保存版の詳細 | 初版 Plus | screens/SelfStructureReportHistoryScreen.js:413 | /self-structure/reports/{id} | 報告IDと月で当時版の本文・図を表示 | 最新とは別扱い |
| わたしマップ | 当時版と現在版を切り替えて比較 | 初版 Plus | components/selfStructure/CumulativeWatashiMapView.js:303; components/selfStructure/CumulativeWatashiMapView.js:548 | 月次詳細＋最新 | 各版を維持して比較表示 | 古い根拠を現在の本人判断に自動転用しない |
| わたしマップ | 主要構造どうしの優先・両立を読む | Premium | components/selfStructure/CumulativeWatashiMapView.js / components/selfStructure/SemanticWatashiMap.js / components/selfStructure/watashiMapPdfDocument.js | Premiumの保存版の構造一覧と関係 | 根拠のある選択・優先・実際の結果を本人の記録から照合 | 現在・指定月次・比較では各版の項目順を参照。画面とPDFで同じ版を使う |
| わたしマップ | 現在版の版を読んだと記録 | 初版 Plus | components/selfStructure/CumulativeWatashiMapView.js:403; screens/analysis/useAnalysisUnreadBadges.js:27 | 最新版 status | 既読・未読 | 本文に影響しない |
| わたしマップ | 月次を開いた既読を反映 | 初版 Plus | screens/SelfStructureReportHistoryScreen.js:203; screens/analysis/useAnalysisUnreadBadges.js:140 | /report-reads/mark | 既読・未読 | 本文に影響しない |
| わたしマップPDF | 現在版をPDFに保存 | 初版 Plus | components/selfStructure/CumulativeWatashiMapView.js:478; components/selfStructure/CumulativeWatashiMapView.js:507 | 端末PDF生成。保存済み分析本文・図 | 同じ保存版を明示出力 | 主要構造ごとに新ページ、縮小で読めなくしない 全ページ右上にEmlisロゴ。 |
| わたしマップPDF | 当時版の図と本文をPDFに保存 | 初版 Plus | components/selfStructure/CumulativeWatashiMapView.js:539; components/selfStructure/watashiMapPdfDocument.js:172 | 端末PDF生成。月次の保存版 | 旧版の項目・関係を落とさない | 現在、月次に応じて選択中の版を用いる 全ページ右上にEmlisロゴ。 |
| わたしマップPDF | OS共有から保存版を渡す | 初版 Plus | components/selfStructure/CumulativeWatashiMapView.js:507; features/analysis/shareAnalysisPdf.js:79 | OS share | 本人の明示共有 | 送信先を自動決定しない 全ページ右上にEmlisロゴ。 |
| もしもルート | 実際の構造から仮の条件・関心を指定 | 将来 Premium | components/selfStructure/SemanticWatashiMap.js:267; components/selfStructure/AnalysisIfRouteDialog.js:168 | /analysis/if-route/scenario-sets | 仮の選択と観察事実を分けるCMEE | 構成済み。初版には開けない |
| もしもルート | 仮の分岐候補の表示・やり直し | 将来 Premium | components/selfStructure/AnalysisIfRouteDialog.js:67; components/selfStructure/AnalysisIfRouteDialog.js:208 | /analysis/if-route/scenario-sets | 各条件の可能性を照合 | 本人案の現行UI不足と多段の質は将来範囲 |
| もしもルート | 選んだ方向の意向保存 | 将来 Premium | components/selfStructure/AnalysisIfRouteDialog.js:226 | /analysis/saved-route-intents | 仮の選択を意向として保存 | 実際にした行動や本文の事実へ変更しない |
| もしもルート | 意向の一覧・詳細・削除 | 将来 Premium | components/selfStructure/AnalysisIfRouteDialog.js:114; components/selfStructure/AnalysisIfRouteDialog.js:117; components/selfStructure/AnalysisIfRouteDialog.js:135 | /analysis/saved-route-intents | 意向の本人による再読・撤回 | 初版には開けない |
| 訂正 | マップ見出し・項目・関係に対象を明示して訂正 | 将来 | components/selfStructure/SemanticWatashiMap.js:210; components/selfStructure/SemanticWatashiMap.js:271; components/selfStructure/MapInterpretationCorrectionDialog.js:114 | /analysis/map-corrections | 本人原文と訂正対象を結び、古い結果と区別 | 初版には開けない |
| 旧分析 | 旧こころ天気・文章レポートの履歴と詳細 | 旧版・互換 | screens/AnalysisReportHistoryScreen.js:504; screens/AnalysisReportViewerScreen.js:416; screens/AnalysisScreen.js:206 | /analysis/reports/ready; /analysis/reports/{id}; /myweb aliases | 旧閲覧互換 | 現行こころグラフの確定集計や未来予測に取り込まない |
| 旧分析 | 旧レポート週内日別表示と旧PDF関数 | 旧版・互換 | screens/AnalysisReportViewerScreen.js:312; screens/AnalysisReportHistoryScreen.js:526 | /analysis/reports/{id}/weekly-days | 旧閲覧互換 | 現行感情記録PDFと別経路 |
| 旧分析 | 自己構造旧レポートの互換表示 | 旧版・互換 | screens/SelfStructureReportViewerScreen.js:160; components/selfStructure/SelfStructureDeepRenderer.js:75 | 旧保存行の projection | 形式互換 | わたしマップ意味の新規根拠にしない |
| 交流 | ピースタブの投稿欄 | 旧経路・終了 | navigation/PieceStackNavigator.js:25; screens/NexusScreen.js:399 | /nexus/pieces | CMEEで作った保存版を公開権限付きで配信 | 可視一覧を学習材料にしない |
| 交流 | 投稿一覧で自分・フォロー対象・全対象を選ぶ | 旧経路・終了 | screens/NexusScreen.js:270; screens/NexusScreen.js:846; screens/nexus/NexusOwnerPickerModal.js | /nexus/pieces; /follow/list | 公開範囲による表示 | 対象変更時に本人・レスポンス版を照合 |
| 交流 | 投稿一覧の並び替え | 旧経路・終了 | screens/NexusScreen.js:864 | /nexus/pieces | 表示順のみ | 順位付け・本人評価に転用しない |
| 交流 | 投稿一覧を更新し次を読む | 旧経路・終了 | screens/NexusScreen.js:399; screens/NexusScreen.js:760 | /nexus/pieces | 公開配信 | 閲覧権限再照合 |
| 交流 | 投稿者プロフィールを開く | 旧経路・終了 | screens/NexusScreen.js:794 | /account/profile | 公開プロフィールに遷移 | 投稿者の私的記録に接続しない |
| 交流 | 投稿の詳細を読む | 旧経路・終了 | screens/nexus/NexusPieceCard.js; screens/NexusScreen.js:979 | /nexus/pieces/{id} | 同じ保存版の公開表示 | 公開・フォロー権限を都度適用 |
| 交流 | 投稿を表示した時に既読 | 旧経路・終了 | screens/NexusScreen.js:506; navigation/MainTabs.js:488 | /nexus/pieces/{id}/read; /nexus/pieces/unread-status | 配送・未読 | 一覧取得だけでは既読としない |
| 交流 | 自分の投稿履歴を開く | 旧経路・終了 | screens/NexusScreen.js:151; screens/PieceHistoryMenuScreen.js:13 | /piece/v2/history | 所有者の公開済み保存版を読む | 画像のみ取得した作品は投稿履歴に出さない |
| 交流 | 投稿を取り下げる | 旧経路・終了 | screens/NexusScreen.js:979; screens/PieceOwnerHistoryScreen.js | /piece/v2/{piece_id}/visibility; /nexus/pieces/{id} | 配信の解除 | 元作品と配信用の状態を区別 |
| 交流 | 旧投稿を削除 | 旧経路・終了 | screens/NexusScreen.js:979 | DELETE /nexus/pieces/{id} | 旧公開行所有者による管理 | 新規作品の本文生成とは切り離す |
| 交流 | フォローしている相手の作品に共鳴 | 旧経路・終了 | screens/NexusScreen.js:892 | PUT /nexus/pieces/{id}/resonance | 公開操作 | 自分の内面・相手の評価の証拠にしない |
| 交流 | 共鳴を解除 | 旧経路・終了 | screens/NexusScreen.js:892; navigation/MainTabs.js:606 | PUT /nexus/pieces/{id}/resonance | 公開操作の取消 | 生成には戻さない |
| 交流 | 共鳴の履歴と再読 | 旧経路・終了 | screens/NexusScreen.js:585; screens/ResonanceHistoryListScreen.js:81 | /nexus/history/resonances; /piece/resonances/pieces | 既存の共鳴ログと公開保存版 | 本人の意味として使わない |
| 交流 | 共鳴履歴の並び替えと続き | 旧経路・終了 | screens/NexusScreen.js:870; screens/NexusScreen.js:585; screens/ResonanceHistoryListScreen.js:287 | /nexus/history/resonances cursor | 表示順・ページ | アクセス権保持 |
| 交流 | 共鳴した投稿の詳細 | 旧経路・終了 | screens/ResonanceHistoryDetailScreen.js:45 | /nexus/pieces/{id}; /piece/detail | 公開保存版の読取 | 取り下げ又は閲覧資格を失った投稿は現行ルール |
| 交流 | 共鳴履歴の既読位置を端末に保存 | 旧経路・終了 | navigation/MainTabs.js:526; navigation/MainTabs.js:586 | /piece/resonances/pieces | 本人別既読判定 | 感情変化を推定しない |
| 感情通知 | 送信を選んだ感情をフォロー先の欄に表示 | 初版 共通 | screens/NexusScreen.js:546; screens/EmotionLogScreen.js:421 | /emotion-log/feed; api_emotion_submit.py | 元入力の明示通知フラグから配送のみ | 思考・行動を通知の根拠という名で公開しない |
| 感情通知 | 単独ログ画面で通知の一覧を見る | 初版 共通 | navigation/PieceStackNavigator.js:61; screens/EmotionLogScreen.js:551 | /emotion-log/feed | 通知の閲覧 | 通知を本人選択の集計へ混ぜない |
| 感情通知 | 表示済みの通知までを既読 | 初版 共通 | screens/NexusScreen.js:518; navigation/MainTabs.js:791 | /emotion-log/unread/read-feed | 時刻付き配信の既読 | 後から届く通知を既読にしない |
| 感情通知 | 相手のプロフィールへ移動 | 初版 共通 | screens/EmotionLogScreen.js:551; screens/NexusScreen.js:794 | /account/profile | 公開導線 | 送信者の別の記録を取り込まない |
| 旧機能 | 専用の感情・入力回数・文字量・連続ログイン・共鳴ランキング | 旧版、現行専用入口なし | navigation/RankingStackNavigator.js:17（宣言のみ）; navigation/MainTabs.js:1293 | /ranking/* | 旧公開集計・互換 | 専用入口を再開しない |
| 交流互換 | 共鳴詳細から元の作品を開く | 旧経路・終了 | screens/ResonanceHistoryDetailScreen.js:45; screens/ResonanceHistoryListScreen.js:259; navigation/PieceStackNavigator.js:47 | /piece/library; /piece/detail | 以前に保存された作品への読み取り・操作を継続 | 推薦を新規公開せず、同じ作品と閲覧条件を使う |
| 交流互換 | 旧Pieceライブラリの対象選択と作品一覧・並び替え | 旧経路・終了 | screens/PieceLibraryScreen.js:1919; screens/PieceLibraryScreen.js:2130; screens/PieceLibraryScreen.js:2240 | /piece/library; /piece/detail | 過去の作品閲覧を保持 | 現行Nexusの新規投稿と同じ導線ではない |
| 交流互換 | 旧Piece画面の共鳴の強さ、登録・削除 | 旧経路・終了 | screens/PieceLibraryScreen.js:2365; screens/PieceLibraryScreen.js:2498; screens/PieceLibraryScreen.js:2525 | /piece/resonance; /piece/resonances/submit; /piece/resonances/delete | 旧公開反応のみ | 強度の数値を本人の感情強度へ流用しない |
| 旧機能 | 旧おすすめ・探す | 旧版・現行の導線は廃止 | screens/PieceScreen.js:185; screens/piece/PieceHomeMainActions.js:90; screens/piece/usePieceHomeTutorial.js:438 | /nexus/recommend/users, 互換 | 以前の表示・練習経路 | 現行原文や分析へ再接続しない |
| 旧機能 | 旧「今日の全体活動」件数 | 旧版。全体集計は起動結果に残る | screens/piece/PieceHomeMainActions.js:64; features/home/useHomeState.js:39 | /global_summary; /home/state | 全体情報の表示・互換 | 現行ホーム・Nexusに露出なし、本人のCMEE資料にしない |
| 旧機能 | 旧分析から提案テーマや質問へ | 旧版。現在の画面では非表示 | screens/AnalysisCrossLinkSection.js:264; screens/AnalysisReportViewerScreen.js:1135 | なし | 旧分析結果の提案UI | PlusのDeepInsightへ接続する仕様ではない |
| 旧機能 | 旧文章分析の有料詳細・短い本文 | 互換画面 | screens/SelfStructureReportViewerScreen.js:34; screens/SelfStructureReportGenerateScreen.js:229 | 旧自己構造の保存版と互換API | 保存版を解釈し直さず読めるようにする | 現行マップは別の生成・読取経路 |
| アプリ起動 | 起動画面・接続情報取得・再確認 | 初版 共通 | App.js; runtime/AppRuntimeBootstrapGate.js:12; AppRuntimeContext.js:132 | /app/bootstrap | アプリ接続と機能利用の前提 | 未取得の権限で生成を開始しない |
| アプリ起動 | 最低対応版・推奨版・メンテナンス表示 | 初版 共通 | AppRuntimeContext.js:66; runtime/AppRuntimeBlockingScreen.js | /app/bootstrap | 運用上の入口停止・案内 | 本人の意味資料にしない |
| アプリ起動 | 本人別の起動状態とホーム初回の同期 | 初版 共通 | navigation/MainTabs.js:292; navigation/MainTabs.js:650 | /app/startup; /home/state | 起動・本人スコープを確定 | 別アカウントへ保存本文を表示しない |
| アプリ起動 | 前面復帰・認証切替時の再照合 | 初版 共通 | AppRuntimeContext.js:206; AppRuntimeContext.js:222; navigation/RootNavigator.js:73 | /app/bootstrap | 権限の最新化 | 読み取り・保存の結果を別本人に適用しない |
| アプリ起動 | ログイン活動の記録 | 初版 共通 | navigation/MainTabs.js:472 | /activity/login | 運用・旧集計の記録 | 感情や本人の習慣の根拠として使わない |
| 認証 | ログイン | 初版 共通 | AuthScreen.js:72; AuthContext.js:357 | Supabase Auth | 本人の確認 | 本人範囲を決めるのみ |
| 認証 | 名前・メール・確認付き初期パスワードでアカウント作成 | 初版 共通 | AuthScreen.js:88; AuthScreen.js:305; AuthContext.js:296 | Supabase Auth; /account/display-name/availability | 本人の確認・表示名 | 表示名は本人の内面資料にしない |
| 認証 | 登録前に利用規約・プライバシーポリシーを開く | 初版 共通 | AuthScreen.js:29; AuthScreen.js:105 | 購読bootstrapの公式リンク | 規約・説明 | 生成と独立 |
| 認証 | 確認メール再送 | 初版 共通 | AuthScreen.js:229; AuthContext.js:433 | Supabase Auth | 本人確認メール | 本人原文を配送しない |
| 認証 | 登録確認リンクから起動してセッションを確定 | 初版 共通 | AuthContext.js:196; AuthContext.js:204; navigation/RootNavigator.js:73 | Supabase Auth | 認証の許可されたリンク | リンクをプライベートデータにしない |
| 認証 | パスワード再設定メールを申請 | 初版 共通 | AuthScreen.js:79; AuthScreen.js:292 | Supabase Auth | 本人の認証回復 | 本人原文なし |
| 認証 | 再設定リンクから新しいパスワードと確認を入力 | 初版 共通 | AuthContext.js:196; AuthScreen.js:434 | Supabase Auth | 本人の認証回復 | 認証済み機能と分離 |
| 認証 | 再設定のキャンセルとその端末の回復セッション終了 | 初版 共通 | AuthScreen.js:446; AuthContext.js:557 | Supabase Auth local signOut | 端末認証の管理 | 元記録へ変更を加えない |
| 認証 | 設定から現在のパスワードを照合して変更 | 初版 共通 | screens/SettingsOtherScreen.js:207; screens/ChangePasswordScreen.js:77; AuthContext.js:499 | Supabase Auth PUT /auth/v1/user | 本人の認証管理 | フォームはCMEEに渡さない |
| 認証 | 必要時の変更コード発行・入力 | 初版 共通 | screens/ChangePasswordScreen.js:158; screens/ChangePasswordScreen.js:160 | Supabase Auth GET /auth/v1/reauthenticate | 本人の認証管理 | 本人原文と分離 |
| 認証 | ログアウト | 初版 共通 | screens/SettingsOtherScreen.js:213; AuthContext.js:388 | Supabase Auth | 本人スコープ解除 | セッションに結び付く一時結果を消す |
| アカウント | 退会の二段階確認と削除 | 初版 共通 | screens/SettingsOtherScreen.js:225; lib/accountLocalCleanup.js | /account/delete; account_delete_service.py | 本人資料・派生結果の削除 | 本人IDごとの削除・端末掃除 |
| アカウント | 自分のプロフィール・プラン・状態を見る | 初版 共通 | screens/AccountScreen.js:37; screens/account/useAccountProfile.js:71; screens/account/useAccountFollowState.js:106 | /account/profile/me; /account/status | 本人の表示と権限 | 個人の状態をAIが推定しない |
| アカウント | 表示名の編集と重複確認 | 初版 共通 | screens/account/useAccountProfile.js:99; screens/account/AccountNameEditModal.js | /account/display-name/availability; /account/profile/me | 呼びかけ・公開ラベルの出典 | 原文や他作品に転載しない |
| アカウント | 共有IDを表示・コピー | 初版 共通 | screens/account/AccountProfileSection.js; screens/AccountScreen.js:155 | /account/profile/me | 公開を許した識別子 | 現在はプロフィールURL共有ボタンを外した |
| アカウント | 共有IDを検索してプロフィールへ移動 | 初版 共通 | screens/account/AccountIdSearchSection.js; screens/account/useAccountIdSearch.js:75 | /account/id-search; /account/profile | 公開導線のみ | 一致しないID、非公開、無許可を表示しない |
| アカウント | 他者のプロフィール・表示可能な情報を見る | 初版 共通 | screens/AccountScreen.js:37; screens/account/useAccountProfile.js:71 | /account/profile | 公開条件を満たした範囲だけ表示 | 本人のCMEE根拠へ取り込まない |
| アカウント | プロフィール公開範囲を表示・変更 | 初版 共通 | screens/account/useAccountVisibility.js:46; screens/account/useAccountVisibility.js:179 | /account/visibility/me | 閲覧境界・配送制御 | 設定変更を自己理解とみなさない |
| アカウント | 旧投稿・フォロワーの公開設定（投稿は廃止） | 初版 共通 | screens/account/useAccountVisibility.js:179; screens/follow/FollowerVisibilityMenu.js | /account/visibility/me; /follow/followers/{id}/content-visibility | 閲覧の許可を管理 | CMEE保存版を増やさない |
| フォロー | 他の人をフォローまたは申請 | 初版 共通 | screens/account/useAccountFollowState.js:191 | /follow/create; /follow/request | 配送先と閲覧条件 | 関係を対人動機として扱わない |
| フォロー | フォロー解除 | 初版 共通 | screens/account/useAccountFollowState.js:191; screens/FollowListScreen.js:649 | /follow/delete | アクセス条件変更後にフィードを再読 | 本人の感情根拠にしない |
| フォロー | フォロー中一覧 | 初版 共通 | screens/FollowListScreen.js:360; screens/FollowListScreen.js:1142 | /follow/list | 一覧とプロフィール導線 | 閲覧のみ |
| フォロー | フォロワー一覧と削除・相手別の公開可否 | 初版 共通 | screens/FollowListScreen.js:360; screens/follow/FollowerVisibilityMenu.js | /follow/list; /follow/remove-follower; /follow/followers/{id}/content-visibility | 本人と相手別の権限 | 感情集計に入れない |
| フォロー | 届いた申請を見る・読んだ分だけ既読 | 初版 共通 | screens/FollowListScreen.js:242; screens/FollowListScreen.js:1142 | /follow/requests/incoming; /follow/requests/read | 申請配送と既読 | 本人原文なし |
| フォロー | 届いた申請を承認 | 初版 共通 | screens/FollowListScreen.js:1004 | /follow/requests/approve | 正規な相手への公開と配送 | CMEE根拠とは独立 |
| フォロー | 届いた申請を拒否 | 初版 共通 | screens/FollowListScreen.js:1034 | /follow/requests/reject | 配送境界 | CMEE根拠とは独立 |
| フォロー | 送信済み申請一覧と取り消し | 初版 共通 | screens/FollowListScreen.js:1064; screens/FollowListScreen.js:1142 | /follow/requests/outgoing; /follow/request/cancel | 配送状態の管理 | CMEE根拠とは独立 |
| フォロー | フォロー先ごとの感情通知受信設定 | 初版 共通 | screens/FollowListScreen.js:541; screens/FollowListScreen.js:875 | /emotion-notifications/settings/{friend_user_id} | 明示通知の受け手を絞る | 元入力・本人権限を変えない |
| 設定 | 設定トップと個人設定パネル | 初版 共通 | screens/SettingsScreen.js:88; navigation/SettingsStackNavigator.js:27 | /subscription/bootstrap; /account/profile/me | 入口・利用条件 | 過去の分析資料に使わない |
| 設定 | カラーテーマを選ぶ | 初版 共通 | screens/SettingsAppSettingsScreen.js:442; screens/SettingsAppSettingsScreen.js:458 | 端末のテーマ設定 | 画面配色のみ | 有料カラーテーマの選択は感情にしない |
| 設定 | 全通知をオン・オフ | 初版 共通 | screens/SettingsAppSettingsScreen.js:482; lib/pushToken.js | GET/PATCH /account/profile/me; OS通知許可 | 通知の配送権限 | 感情・存在する本人資料の根拠とは独立 |
| 設定 | 感情通知の大元をオン・オフ | 初版 共通 | screens/SettingsAppSettingsScreen.js:489 | GET /emotion-notifications/settings; POST /emotion-notifications/settings/{friend_user_id} | 明示した配送条件 | 選択感情そのものを編集しない |
| 購読 | プランと料金・利用条件を比較 | 初版 共通 | screens/SettingsScreen.js:107; screens/SubscriptionSelectScreen.js:407 | /subscription/bootstrap; /subscription/me | 利用権を説明 | 初版Free・Plus、Premiumの案内と新規購入は将来 |
| 購読 | Plusの購入直前に受付状態を再確認 | 初版 Plus | screens/SubscriptionSelectScreen.js:720; lib/iap/iapService.js | ストア購入; /subscription/verify 系 | 利用権を確定 | ストア検証なしで購入を有効扱いしない |
| 購読 | 購入の復元 | 初版 共通 | screens/SettingsScreen.js:110; screens/SubscriptionSelectScreen.js:584 | ストアの既存購入照合 | 利用権を回復 | 過去の同じ保存版を権限内で再読 |
| 購読 | 購読をストアで管理 | 初版 Plus | screens/SettingsScreen.js:112; screens/SubscriptionSelectScreen.js:631 | App Store / Google Play 管理URL | 外部購読の設定 | 生成はしない |
| 購読 | 有料期間・失効・Free移行を確認 | 初版 共通 | SubscriptionContext.js:195; SubscriptionContext.js:312; SubscriptionContext.js:360 | /subscription/me; /subscription/downgrade-to-free; ストア通知 | CMEEが読める資料の範囲を変える | 許可のない要約・過去版を表示しない |
| 購読 | Premium購入・復元UIの特別条件 | 将来 | lib/subscriptionUiAvailability.js; screens/SubscriptionSelectScreen.js:599 | ストア・購読API | 将来の利用権 | 初版に販売導線を出さない |
| お知らせ | ホームの初回お知らせ・ポップアップ | 初版 共通 | screens/input/InputStartupModals.js; screens/input/inputNoticeModel.js; components/NoticeModal.js | /notices/current; /notices/popup-seen | 運用文と配信履歴 | ポップアップ閉じと本文既読を区別 |
| お知らせ | 履歴を開き、続きを読み込む | 初版 共通 | screens/SettingsScreen.js:130; screens/NoticeHistoryScreen.js:476 | /notices/history | 運用情報の閲覧 | 本人の原記録ではない |
| お知らせ | 各お知らせの詳細と既読 | 初版 共通 | screens/NoticeHistoryScreen.js:337; lib/noticeReadChanges.js | /notices/read | 見た情報の確定 | 受け取り方を推定しない |
| お知らせ | お知らせの説明・リンク・アプリ内遷移 | 初版 共通 | screens/NoticeHistoryScreen.js:394; lib/noticeActionRuntime.js; components/NoticeRichText.js | 既存の許可済み宛先 | 運用上のリンク | 本人資料を追加しない |
| ガイド | 機能別ガイドと用語の説明 | 初版 共通 | screens/CocolonGuideScreen.js:29; screens/CocolonGuideScreen.js:88; components/GuideTermModal.js | guide/guidesJa.js; guide/termsJa.js | 製品説明 | ガイドの例を本人原文にしない |
| ガイド | サポート・利用規約・プライバシーポリシー | 初版 共通 | screens/SettingsScreen.js:116; screens/SubscriptionSelectScreen.js:554 | 公式Webリンク | 信頼とサポート | CMEE生成とは独立 |
| チュートリアル | 初回案内の開始・保留・スキップ | 初版 共通 | navigation/MainTabs.js; components/TutorialStartModal.js; TutorialContext.js:56 | 端末の本人別状態 | 練習と本番保存を分ける | 架空入力を実履歴へ記録しない |
| チュートリアル | 入力と感情・強さ・カテゴリを練習 | 初版 共通 | screens/EmlisTutorialScreen.js:42; screens/EmlisTutorialScreen.js:46; screens/EmlisTutorialScreen.js:54 | tutorial/tutorialScenarioData.js | 実機能と対応する練習 | 保存したサンプルを実データとしない |
| チュートリアル | 返事・こころグラフ・マップ・Piece・通知のサンプル表示 | 初版 共通 | screens/tutorial/EmlisTutorialResults.js; screens/TutorialFlowScreen.js:159; TutorialContext.js:322 | tutorial/generated/tutorialFixtures.generated.json | 固定の架空例 | 実生成や実通知を発行しない |
| チュートリアル | 完了して通常利用へ移行 | 初版 共通 | screens/EmlisTutorialScreen.js:179; screens/TutorialFlowScreen.js:159 | 端末の本人別状態 | 通常利用の本人スコープへ戻る | 作成したサンプルを通常の保存先に移さない |
| チュートリアル | 設定・ピース画面からやり直す | 初版 共通 | screens/SettingsOtherScreen.js:200; screens/NexusScreen.js:876 | TutorialContext.js | 練習経路の再入 | 既存記録を消さない |
| 外部入口 | 登録・パスワード再設定のリンクを処理 | 初版 共通 | AuthContext.js:196; App.js:24 | Supabase Auth; OS linking | 本人の確認 | 認証の結果を通常リンクより先に処理 |
| 外部入口 | 共有ID付きプロフィールリンクを受け付ける | 互換入口 | navigation/linkingRuntime.js:10; navigation/linkingRuntime.js:34; navigation/linkingRuntime.js:70; lib/compat/legacyWireContracts.js:201 | GET /public/profile/by-share-code; GET /account/profile | 公開情報への既存リンク | 現在のアカウント画面でプロフィールURLは発行しない |
| 外部入口 | フォロー申請通知で申請一覧へ | 初版 共通 | App.js:44; navigation/notificationRouting.js:59 | 通知payload; /follow/requests/incoming | 同じ受信者の通知を開く | 申請本文を本人原文にしない |
| 外部入口 | 感情通知で感情ログへ | 初版 共通 | App.js:44; navigation/notificationRouting.js:53 | 通知payload; /emotion-log/feed | 同じ受信者に届ける | 通知した人の原記録の意味を継承しない |
| 外部入口 | テーマ問いの通知からDeepInsightへ | 初版 Plus | navigation/notificationRouting.js:74; features/home/deepInsightAccess.js | 同じ受信者の権利再照合; /deep-insight | 本人向け配送 | Freeは遷移しない |
| 外部入口 | 記録由来問いの通知から該当IDへ | 将来 Premium | navigation/notificationRouting.js:72; features/home/deepInsightAccess.js | /deep-insight/questions/{question_id} | 記録由来本人の結果へ誘導 | Premium UI停止中は遷移しない |
| 外部入口 | わたしマップ更新通知から現在版を開く | 初版 Plus | navigation/notificationRouting.js:88; navigation/MainTabs.js:1002 | 通知payload; /self-structure/latest/status | 保存版成立後の配送 | 認証・本人・利用権を再照合 |
| 外部入口 | 旧分析レポート通知の解析と旧入口 | 旧版・互換 | navigation/notificationRouting.js:7; navigation/notificationRouting.js:100 | /analysis/reports | 過去の対応形式 | 通知が新しい観測を承認する扱いをしない |
| 外部入口 | アプリ前面・バックグラウンド時の未読更新 | 初版 共通 | navigation/MainTabs.js:848; navigation/MainTabs.js:1058; App.js:53 | 本人別各機能の未読API | 起動・通知・配送状態 | データ更新の事実だけを取り扱う |
| 外部入口 | 画像共有用一時ファイルの掃除 | 初版 共通 | App.js:36; features/piece/pieceExport.js | 端末の作業ファイル | 画像経路のライフサイクル | 元作品や公開状態は不変 |
| 旧機能 | 旧ProfileCreateの画面ファイル・互換名 | 旧版、現行専用入口なし | screens/ProfileCreateScreen.js; navigation/RootNavigator.js:73 | 旧mymodel互換 | 現行プロフィール作成は認証・アカウント | 現在の利用者向け入口として扱わない |
| 外部入口 | 端末通知のOS許可・端末登録 | 初版 共通 | navigation/RootNavigator.js:52; lib/pushToken.js:40; lib/pushToken.js:139 | FCM/APNs; PATCH /account/profile/me | 通知の宛先を決める | 本人の端末だけに通知し、許可やトークンは意味資料にしない |
| 外部入口 | FCMトークンの再発行追従・ログアウトでの解除 | 初版 共通 | navigation/RootNavigator.js:52; lib/pushToken.js:172; AuthContext.js:400 | PATCH /account/profile/me | 配送先の管理 | 失効したセッションへ保存版の配送を継続しない |
| 外部入口 | アプリ内の更新・通知バナーを押す | 初版 条件別 | navigation/MainTabs.js:1055; navigation/MainTabs.js:1185 | FCM payload; /self-structure/latest/status | 本人と提供範囲を照合して既存画面を開く | マップの完了確認はOS通知を無許可でも利用できる |
| チュートリアル | 日・週・月のグラフを切り替える | 初版 共通 | screens/analysis/useAnalysisTutorialOverlay.js:82; screens/analysis/useAnalysisTutorialOverlay.js:95; screens/analysis/useAnalysisTutorialOverlay.js:108; screens/AnalysisContentFirstScreen.js:304 | 固定の練習用データ | 通常のグラフ操作を案内 | 本人の期間集計を生成しない |
| チュートリアル | わたしマップの役割・配置の例と履歴案内 | 初版 案内 | screens/AnalysisScreen.js:459; screens/AnalysisContentFirstScreen.js:320; tutorial/tutorialScenarioData.js:427 | 固定の練習用データ | 保存版の体験を説明 | 案内の「Plusは直近12回」は12/1改定後の全月次版と不一致（理論§3.1） |
| チュートリアル | Pieceの試作・プレビューを操作 | 初版 共通 | screens/piece/usePieceHomeTutorial.js:173; screens/piece/usePieceHomeTutorial.js:184 | 固定の練習用データ | 通常の作成と公開とは分離して練習 | 実作品を生成・公開しない |
| チュートリアル | 試作Pieceを練習用の一覧で再読 | 初版 共通 | screens/piece/usePieceHomeTutorial.js:190; screens/piece/usePieceHomeTutorial.js:403 | チュートリアル内の記録 | 保存して見返す体験の例 | 本人の作品履歴へ混ぜない |
| チュートリアル | 感情ログと到着通知を見て完了 | 初版 共通 | screens/EmotionLogScreen.js:259; screens/EmotionLogScreen.js:269; screens/EmotionLogScreen.js:781 | 固定の練習用データ | 表示と操作の練習 | 他人への感情通知を送らない |
| 外部入口 | 旧形式の通知からホームへ進む | 旧版・互換 | navigation/notificationRouting.js:96 | 構造化payloadのscreen=Input | 互換用の画面遷移 | 本人の保存履歴や生成を通知だけで開かない |
| Piece・画像 | 画像化プラン・残回数と本文全文を読む | 初版 共通 | components/piece/PiecePreviewModal.js:310 | 保存前プレビュー応答の quota, piece_text | 出力される本文と画像化条件を明示 | 回数は書き出し時に再確認。調整済み本文も確認できる |
| Piece・画像 | 配色テーマを選ぶ・保存済み旧配色を再読 | 初版 対応端末・プラン別 | components/piece/PiecePreviewModal.js:335; features/piece/piecePalette.js | /emotion/piece/preview; /emotion/piece/{id}/appearance | 同じ作品本文の外観 | 選択可否はプレビュー提供範囲。旧配色版の再読を維持 |
| Piece・画像 | 背景柄を切り替える | 初版 Plus・対応端末 | components/piece/PiecePreviewModal.js:337; features/piece/pieceRenderer.js | 保存済み visual_recipe の background_style | 外観のみ | 単色、小さな水玉、細い斜め縞、小花。12/1決定 |
| Piece・画像 | 小さめ・標準・大きめの文字サイズを選ぶ | 初版 対応端末・プラン別 | components/piece/PiecePreviewModal.js:346; features/piece/pieceLayout.js | 保存済み visual_recipe の text_size | 読みやすさの調整 | 長文と旧版の寸法・縮小を維持 |
| Piece・画像 | 左・中央・右揃えを選ぶ | 初版 対応端末・プラン別 | components/piece/PiecePreviewModal.js:347; features/piece/pieceLayout.js | 保存済み visual_recipe の text_alignment | 配置だけを変える | 右揃えは対応するPlusクライアントで選択 |
| Piece・画像 | ゴシック・明朝の書体を選ぶ | 初版 Plus・対応端末 | components/piece/PiecePreviewModal.js:348; features/piece/pieceRenderer.js | 保存済み visual_recipe の font_style_id | 書体の見た目 | 12/1決定。有効な描画版を照合 |
| Piece・画像 | 画像の比率とロゴの表示を選ぶ | 初版 対応端末・プラン別 | components/piece/PiecePreviewModal.js:358; components/piece/PiecePreviewModal.js:359 | 保存済み visual_recipe の aspect_ratio, branding_mode | 公開されるデザイン | 本人の文章・自分史や投稿可否を変更しない |
| Piece・画像 | 背景色と文字色を個別に選ぶ・色コードを設定 | 将来 Premium | components/piece/PiecePreviewModal.js:193; components/piece/PiecePreviewModal.js:207; components/piece/PiecePreviewModal.js:339 | 保存済み visual_recipe の色設定 | 外観のみ | 初版は当該編集項目を開かない |
| Piece・画像 | 行間・段落間隔・文字の上下位置と文章形式を編集する | 将来 Premium | components/piece/PiecePreviewModal.js:350; components/piece/PiecePreviewModal.js:354 | 保存済み visual_recipe の配置。形式切替は同じ入力のプレビュー | 本人原文の範囲を保持した候補表示 | 形式以外の設定は外観。初版はFree固定・Plus自動選択 |
| Piece・画像 | 余白・枠・飾りを選ぶ | 将来 Premium | components/piece/PiecePreviewModal.js:360; components/piece/PiecePreviewModal.js:364 | 保存済み visual_recipe の余白・枠・飾り | 外観のみ | 初版は当該編集項目を開かない |
| Piece・画像 | 端末の写真保存と共有メニューを別に選ぶ | 初版 対応端末 | screens/PieceOwnerHistoryScreen.js:406; features/piece/pieceExport.js:154; features/piece/pieceExport.js:207 | 写真の保存許可・OS共有 | 同じ保存済み作品だけをレンダリング | 共有中断と写真の保存成功は別。端末操作の確認は次回対象 |
| 旧ランキング | ランキングの概要・全順位へ進む | 旧版・現行専用入口なし | screens/RankingTopScreen.js:168; navigation/RankingStackNavigator.js:14 | /ranking/* | 全体の集計表示 | 本人の方針や気持ちの根拠にしない |
| 旧ランキング | 感情種別の順位と日・週・月・通算 | 旧版・現行専用入口なし | screens/EmotionRankingScreen.js:144; screens/EmotionRankingScreen.js:159 | /ranking/emotions | 全体の集計表示 | 本人のこころグラフとは別。感情強度を推定しない |
| 旧ランキング | 入力回数順位 | 旧版・現行専用入口なし | screens/InputCountRankingScreen.js:197 | /ranking/input_count | 利用数の集計 | 入力数を反復回数や心理傾向にしない |
| 旧ランキング | 入力文字量順位 | 旧版・現行専用入口なし | screens/InputLengthRankingScreen.js:197 | /ranking/input_length | 利用量の集計 | 文章の量を本人の思いや強さに変換しない |
| 旧ランキング | 連続ログイン順位 | 旧版・現行専用入口なし | screens/LoginStreakRankingScreen.js:222; screens/LoginStreakRankingScreen.js:237 | /ranking/login_streak | 利用実績の集計 | 生活習慣の推定には使わない |
| 旧ランキング | Piece共鳴数順位 | 旧版・現行専用入口なし | screens/PieceResonanceRankingScreen.js:198 | /ranking/piece_resonances | 公開作品の反応集計 | 私的な意味や元記録の変更に用いない |
| 旧分析 | 旧トップの分析カード・感情／わたしマップへの遷移 | 旧版・現行専用入口なし | screens/AnalysisTopScreen.js:27; screens/AnalysisEmotionScreen.js:12; screens/AnalysisContentFirstScreen.js:287 | 各分析の現行入口は分析タブ内切替 | 入口の表示方式 | 保存・生成に新しい仕様を追加しない |
| わたしマップ | 互換メニューから現在版と履歴を開く | 互換入口・Plus | screens/AnalysisScreen.js:388; screens/AnalysisSelfStructureScreen.js:30; screens/AnalysisSelfStructureScreen.js:40 | /self-structure/latest; /self-structure/reports/history | 現在版と月次版を同じ権限で再読 | 通知由来の経路も通常の利用権を確認 |
| 公開サイト | 公式の案内と利用規約・プライバシー・サポートへの移動 | 初版 共通 | emlis-web/app/page.tsx | 公開の外部リンク | 利用案内 | 認証済みの本人の発言や分析材料を取得しない |
| 公開サイト | アカウント削除手順の案内 | 初版 共通 | emlis-web/app/account-deletion/page.tsx | 案内からアプリの削除操作またはサポートへ | 本人の消去手順を案内 | 実際の消去と参照の打ち切りはアカウント機能が実行する |

</details>

<a id="cmee-active-feature-connections-20261202"></a>

## 12/2 JST・Cocolonの機能とCMEEの接続

Mashの指示に沿い、全体設計、最新の実行版、機能別の入口と保存・閲覧経路を照合した。CMEEは、本人の記録から事実を取り出し、応答・問い・分析・作品へ渡す処理を担当する。こころグラフは、わたしマップと並ぶ本人向け分析機能として含む。初版の提供対象はFree・Plusである。

| 機能・入口 | 現行の接続と担当 |
| --- | --- |
| ホームの感情記録・自己理解・行動／思考・入力履歴 | 原入力の保存と本人への再読を入口とする。EmlisAI、Piece、わたしマップ、こころグラフは、用途ごとに適格な原入力・補足を読む。自己理解は観測や文脈の対象で、感情強度の集計対象から外れる。 |
| EmlisAIの初回応答・確認の問い・回答・スキップ | CMEEの観測応答。Freeは当回の原入力、Plusは関係のある本人の履歴とこころグラフの照合結果も参照できる。本人回答は同じ問いと記録へ結び付けて保存する。 |
| こころグラフの閲覧・日／週／月表示・感情記録PDF | 画面・PDFの明細と、Plus以降のEmlisの先行比較が、CMEEの `emotion_observation.py` で同じ保存済みの選択と強さを照合する。対象期間とリクエストの本人照合は既存のAPIとサービスが担当する。PDFの並びや日別の最高強度は表示側の処理とする。 |
| わたしマップの更新・現在版・月次履歴・図・PDF | 元記録と適格な本人補足から、選択と条件の関係を組み立てる。PDFと画面は保存版を使う。完了通知は保存版が成立したときだけ既存の配送へ渡す。 |
| わたしを知る問い（DeepInsight） | テーマの問い、本人の回答、再読の接続をCMEEの対象とする。発行された問いの文は回答と照合し、本人が書いた内容を適格な分析材料へ渡す。記録をふりかえる出題・通知と、記録由来の回答を使うPieceは、すでに決めた将来の提供範囲を使う。 |
| もしもルート・本人による訂正 | 既存のCMEE内の経路を持つ将来機能。もしもルートは仮の選択を事実と分け、訂正は対象と本人原文の有効範囲を照合する。 |
| ピースの原文・選択と出力 | [Web版の作成手順](02_piece_current_structure.md#piece-web-20270101)に従い、記録の原文と本人が選んだ有効な回答・補足の版を確認する。問いやAIの返事を含めず、画像・動画を端末で作る。 |
| 感情通知・感情ログ | 本人が送信を選んだ感情と強さを、送信側・受信側の設定に従って届ける。通知の既読とピースの端末保存・外部共有は独立して扱う。 |
| フォローと申請・アカウント・プロフィール・ID検索・共有リンク | 本人照合、送る相手と読める相手、表示名と遷移先を決める。認証済みの本人IDはCMEEの参照範囲を決める。フォロー関係は公開・配送の条件に使う。 |
| 設定・テーマ・通知設定・お知らせ・ガイドとチュートリアル | 各画面が表示・配送・練習を担当する。チュートリアルは試用データで動作し、本人の保存履歴や公開先に混ぜない。 |
| 登録・ログイン・メール確認／再設定・退会・購読／購入・復元 | 本人と権限を既存のサービスが確定する。CMEEは許可された範囲の入力だけを受け取る。 |
| 全体感情表示・旧ランキング・旧こころ天気レポート・旧ProfileCreate | 全体集計、既存の閲覧、旧版の保管を各機能の担当が処理する。本人の意味の根拠には接続せず、初版で閉じている入口は各決定を引き継ぐ。 |

[今回の検証・通常反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#cmee-emotion-evidence-and-deliberate-pdf-pages-20261202)

> **11/22 JSTのCMEE統合検証版。** `3ec02f1` では `deep_insight_question.py` と `20261122145000_deep_insight_effective_emlis_corrections.sql` が本人訂正の有効範囲を発行時に照合する。`piece_v2_source_adapter.py` と `20261122145100_piece_natural_initial_frame_feedback.sql` は、Premiumの過去フレームへの初回判断と当回のPiece資料を保存記録で照合する。わたしマップv24の原文根拠・保存版との回帰を確認した。稼働版は `1070072`。 [統合検証版](https://github.com/MassyuRed/mashos-api/commit/3ec02f1f882165b21bc932c336bd70b8fc7e96ce) · [補助設計§9.237](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#cmee-effective-corrections-and-frame-feedback-20261122)

### 11/21 — わたしを知る問いの候補検査

開発差分では、既存の4B提供で一問の候補を生成し、`cocolon_meaning_experience_engine/deep_insight_question.py` が記録の引用との一致、候補の形式、既出の問いとの重複を検査する。わたしマップとEmlisで確認した点は次の問いを選ぶ材料にし、本人が書いた原文と回答を根拠に扱う。`api_deep_insight.py` が本人の発行・回答・再読を接続する。 通知が指すふりかえりの問いは、直近履歴にない場合に `GET /deep-insight/questions/{question_id}` から取得する。Supabaseの `deep_insight_question_by_id` が本人IDと発行IDを照合し、`features/home/useDeepInsight.js` が同じ問い・回答を画面に渡す。 [最新議事録§7](../weekly_reviews/Cocolon_Weekly_Review_20261121.md#deep-insight-decisions-20261121)

11/22のテーマ候補では、`deep_insight_theme.py` が場面・答えの対象に合う例文を4Bへ渡す。`deep_insight_theme_candidate_context` は本人の同じテーマで発行済みのキーと本文を取得する。`deep_insight_question.py` は同じキー・正規化した本文を発行前に止め、意味の照合は32件以下から始める。同じ比較群で文面を個別に確認して別の答えと判定した文が二件続けば、その文を除き、残りを8件以下の比較群に分ける。個別照合では既出の問いを先に渡し、二問それぞれの回答から分かる情報が揃うことを確認する。文面の修正に具体例を使えるときは場面と例文を渡し、決まっていない選択や時点は前提として保持する。候補 `17606903` は19枠の質問例を文章化と読み直しに渡し、時点と仮定を確認する。一対一の照合で重複と判定した場合は、発行候補ごとに最大一回、二問それぞれの引用と答えの違いを使って比較する。比較から除くには、各引用が対応する本文にあり、もう一方に含まれないことを確かめる。後続の `255a202f` は、既に確認した3組の問いで本文と判断対象が一致する場合に、別の答えを求める問いとして扱う。一つの活動の着手方法、試せる時間帯、当日の予定を尋ねる枠には、それぞれの判断対象を文章化と読み直しに渡す。`7d950306` は、別の問いという判定に対し二問の答えの要約が同じ場合にも、最大一回の原文の再照合を行う。本文による根拠がなければ発行を見送る。本人の記録・過去の回答・マップはテーマの出題に渡さない。 [補助設計§9.225](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#deep-insight-theme-surface-and-history-validation-20261122) [従来の照合順§9.224](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#deep-insight-ordered-history-and-factual-repair-20261122)

`cd0e2a94` は、表示場面と同じと確認できた6枠の冒頭の反復を除く。`fae00b3e` は仕事・学びの問いで、試す二つの手順を比べる項目と、手順以外でそろえる作業条件を区別する。統合候補 `2f5870d6` は同じ場面で元の手順に戻せる条件の事前確認を聞く枠にした。ふりかえりでは、今回尋ねる内容の答えが本人の資料にあるか、問いの前提が原文に沿うか、発行・回答・見送り履歴と答えが重なるかを個別に照合する。最終検証版 `014bf9b3` では、追加分が今の作業へ与える影響を確かめる問いでも冒頭の反復を除いた。 [補助設計§9.226](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#deep-insight-fixed-rerun-cd0e2a9-20261122)

テーマの読み直しは、表示する場面と質問本文を個別に渡し、求める答えの種類と判断対象を照合する。Premiumのふりかえりで理由が既知の案から別の条件を選び直した場合は、原文にある途中の別作業を文章化にも渡す。表示引用の出典と範囲はコードで原文に照合し、読み直しは本文の条件・前提・新規性を独立に確認する。発行時にSQLが本人・原文の版・引用根拠を再検証する。 [補助設計§9.221](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#deep-insight-theme-reading-and-grounded-alternative-20261122)

後続のテーマ候補では、5テーマの具体例と答えの対象を調整した。4Bの最初の読み直しで採否の形式が崩れた場合は、確定表示予定の一文を保って一度確認し、判定に応じて発行候補の検査を続ける。範囲と結果の二つを聞く文は、読み直しの前に既存の書き直しへ渡す。 [補助設計§9.222](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#deep-insight-theme-dimensions-20261122)

### 11/20　三中核が参照する4Bと保存経路

Emlisは本人が回答した時とスキップした時に自然応答を確定する。Pieceは選んだ入力と問い・回答の対応を検査し、本文と画像の描画情報を同じ版で非公開保存する。わたしマップは保存後の通知ジョブから本人の保存版を開く。通常の実測、各経路の到達点、GPUの2つの推論URLと認証キーの対応は [補助設計§9.205](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#three-core-device-and-pod-20261120)。

### 11/20 — 通常ワーカーでB61を保存し、本人の再読と更新通知を確認

通常MAPの長い履歴をワーカーで処理し、専用の試験所有者の架空入力12件から1回で通常保存しました。本人の最新・詳細で同じID、図12項目・2本の線、本文4,251字が一致しました。更新通知は本人・保存版と一致する1件を処理し、登録端末0件につきFCM送信0件でした。 [補助設計§9.204](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#analysis-b61-normal-background-map-20261120)

分割が必要なv24履歴では、応答と形式を段階ごとに検証し、通過時にワーカーの最終進捗時刻を更新する。独立した読み合わせでも全12項目と関係2本に原文との対応を確認した。

既存の `intent_compiler.py` と `semantic_admission.py` が要求への原文の結び付け・受入れ・元の本文への展開を扱い、`serve_emlis_natural_reply.py` が対応する出力を生成時に制約する。

### 11/18 — 分析MAPの開発候補 occurrence.v7

元の記録にある行動を「まだ記録にないこと」と表示したA34を受け、開発版では項目生成後に候補を再分類する。最終段階で、候補が今も未確認か、すでに書かれた事実か、以前の時点の状態か、重複かを選ぶ。今も未確認なら、候補と原文の欄の両方で位置が一意に定まる引用を図・全文に渡す。

明示的なMAPモデル選択は `analysis_model_source.py`、IFの従来モデルへの振り分けは `analysis_if_model_source.py`。モデルが返せる形式を `serve_emlis_natural_reply.py` が制約し、`semantic_admission.py` が根拠・判定を検査し、`intent_compiler.py` が確認済みの表示内容を組み立てる。A35の5件は二者とも原文との意味照合で不適合だった。§9.142で完了したFIT36の重みを、承認済みの追加1ファイルで評価条件に結び付けた。A36は7応答。読書会の図と全文は二者とも不適合。照明のRELATIONSは送信前にメッセージのバイト上限で停止し、残り3件と後対照は未実行。個別の読書会1件を隔離SQLに保存し別プロセスで再読した。B36は条件不成立。実12記録の適切な原本の生成・保存再読と通常反映は未完。 [補助設計§9.143](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#analysis-a36-actual-20261118)

### 11/18 — 分析MAPの開発候補 occurrence.v5

開発版 `7405e4de` のNODESは、PLANで割り当て済みの根拠を原文ごと出力し直す代わりに、そのPLANのハッシュと項目・単位を示す。モデル入力には原文と計画を渡す。受付で参照を照合し、関係線の生成と図・全文・保存が使う根拠は同じPLANの欄と引用から復元する。旧版との混在、異なる項目・単位や違う版の計画は受理しない。通常MAPとIFのモデル選択は従来のまま。

実装先は下記v4と同じ5ファイル（`analysis_model_source.py`、`analysis_if_model_source.py`、`semantic_admission.py`、`intent_compiler.py`、`serve_emlis_natural_reply.py`）。追加の回帰試験は `ai/tests/test_analysis_occurrence_compact_binding.py`。A33は全5入力で図と全文を生成し、二者照合で全5件不適合のため通常採用を見送った（[実行結果](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#analysis-a33-actual-20261118)）。 [補助設計§9.135](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#analysis-a33-prepared-20261118)

### 11/18 — 分析MAPの開発候補 occurrence.v4

分析MAPの開発正本 `b37fa479` は `semantic_map.node_local.v4.occurrence.v4` を追加した。IFは元120uを選ぶ。A31で試したv3は読書会の意味照合が不適合、照明はNODES途中で停止した。A32で実生成した結果、通常採用は見送った（[二者照合と復元の記録](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#analysis-a32-20261118)）。 PLANは通常のMAPの作例に、異なる日時・条件の試行と後から実際に行った行為を分ける例を含める。NODESとRELATIONSは、報告が完了を伝えたか可能性を伝えたか、本人が何を照合したかを分ける。未確認欄には、その項目に割り当てた根拠の中の短い節を、同じ欄で一意に照合できる場合に選べる。

CMEEの分析側では、割り当てた原文引用が包含関係にあり、種類・視点・見出し・明示した読みが一致する項目を `semantic_admission.py` が拒否する。同じ引用を別の読みに使うことと、原文にある構造記号の引用は許す。非公開の3段階応答の来歴を検証し、公開図の元になる根拠・項目・関係を組み立てるのは `intent_compiler.py`。図と全文への最終投影は既存の `observed_route_realizer.py` が担当する。IFは元の120uを選ぶ。Emlis・Piece・Astorの稼働経路への通常反映は行っていない。

A31の読書会は二者照合で不適合。照明は完成した図・全文に達せず、元120uへ復元した。B31は起動していない。 [補助設計§9.134](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md) [分析の構造地図](03_analysis_current_structure.md)

### 11/18 — 分析の開発用作者 occurrence.v1

`13e35eff3708c56b8629d1e690e82170ae919177` は `semantic_map.node_local.v4.occurrence.v1` を開発用の明示選択肢に加えた。元の記録日時を原入力欄に添え、別日に書かれた同じ出来事と、同じ対象について別の日に行ったことを読み分ける材料を渡す。本人の訂正・記録・出来事の日時は別に扱う。生成中には、一つのunitの「不明」に同じ欄の同じ引用を重ねることを禁じる。FIT28／A28は旧 `bound_roots.v2` の実績で、この追加候補の実生成・通常採用は未確認。

| 既存の担当ファイル | 開発候補の接続 |
|---|---|
| `ai/services/ai_inference/analysis_model_source.py` | exact alias `cocolon-qwen3.5-4b-analysis-node-local-v4-occurrence-v1` から既存のPLAN、NODES、RELATIONSの3段階を選ぶ |
| `ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/semantic_admission.py` | 新profileで元の各記録欄へ記録日時を添える。関係線には選んだ両端、概要には選んだ項目を根拠に書くよう三段階の材料・作例を構成し、既存の検査で受領する |
| `ai/tools/serve_emlis_natural_reply.py` | profileとaliasを照合し、新profileの生成文法で同一引用の重複を防ぐ |
| `ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/intent_compiler.py` | 新しいprivate outerの三段階rawを既存の投影・表示へつなぐ |
| `ai/services/ai_inference/analysis_if_model_source.py` | map候補を明示してもIFは既存の120uを使う |

既存の `ai/tests/test_analysis_bound_roots_v2_selection.py` に候補の経路と旧版互換の検査を追記した。公開する `watashi.map.v3`、保存、本人の権利とRN表示の担当は既存経路を使う。評価の結果とCPU確認の範囲は[補助設計§9.131](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md)に記録した。

> **11/18 JST・FIT26／A26の実行と全文照合：両方の一回枠を完了し、元提供へ正常復元しました。意味は全5件不適合で、B26の条件は不成立です。** 同Podへ承認済み新12file 2,087,291byteを送付し、既存9file 3,286,728byteをPod内copy、全21のbyte/hashを照合。FIT26は66更新・4損失計測・112個F32tensorの保存fresh reload一致、復元込み412.121秒。A26は同5入力・15phase＋前後4対照の19応答を完了し、対照の全body一致、復元込み808.570秒。rootと独立担当が19記録／38欄・全15raw・公開図／全文を照合し、読書会の初回未送信の欠落、照明の購入／留保／条件差の欠落、修理の旧未確認の現在化、取消理由の強化、T01概要の恋人非面会への反転を確認。T01の10独立nodeと取消後の再応募意向なし等の改善は保持し、全5適合や一般品質へ換算しません。新重み53ab4293は不採用、B26未起動・同実raw SQL保存／通常API・worker変更0。追加学習を既定とせず、既存作者の選定・時点・派生表現の一体修復を具体化する段階です。元単位／補助全体・通常反映は未完、build／TestFlight／本人実機保留。詳細は補助設計§9.128、承認前の準備記録は§9.127。

> **11/17最新実績：承認済みFIT25は54更新・4回の損失計測、112 tensorの保存／fresh reload一致、元提供復元を完了。続くA25も全5件・三段階15phase＋前後4対照の19応答を一回で完了しましたが、rootの全文照合で全5件が意味不適合となり、通常不採用です。** 独立担当者の全5件の全文照合も完了し、全5件不適合で一致しました。FIT25は復元込み592.445476秒、新weights5b36fe0a／configb1f2d89b。A25は復元込み844.331987秒、元120uのPID36492／start99185008・別health200、候補18008閉鎖・B25root不存在を確認。B25は全5適合条件不成立で起動0、実全12・実rawのSQL保存／非生成再読・通常反映0です。新17file4,818,633byte送付＋同Pod copy4file118,409byteと派生scope7fe32f73を原本へ保持し、FIT25／A25の一回は消費済み、未使用B25を別試行へ流用しません。候補APIe58c1e49・準備／既存CI／合成SQLの記録は§9.125、今回実績と残件は§9.126。通常24bc228d／DB20261115011424は前回確認記録の継承で、今回fresh Live照会ではありません。元単位／補助全体未完、build／TestFlight／本人実機保留を維持します。

### 11/17 — private作者bound_roots.v2のfile地図（FIT25／A25実行済み・通常不採用）

新候補は`semantic_map.node_local.v4.bound_roots.v2`、aliasは`cocolon-qwen3.5-4b-analysis-node-local-v4-bound-roots-v2`、outerは`cocolon.analysis.semantic_map.node_local.model.v4.bound_roots.v2`です。内側PLAN／NODES／RELATIONSのv4 schema・公開watashi.map.v3・同じ保存ownerを維持します。候補source e58c1e49386b28c93a2c74adc6fc50d55ba20936は既存製品5owner＋test＋CIの計7path、parent e9046dee・remote bytes／head／parentを確認。738固有test成功、Analysis CI44072901877／Piece CI44072901970はともに同e58・attempt1で成功を確認しました。A24実績は§9.124、v2候補・準備は§9.125、FIT25／A25実結果と残件は§9.126、v1実装履歴は§9.123を正とします。今回の実行後も製品sourceは同e58で、追加のsource変更はありません。

| 既存file | v2候補での責務 |
|---|---|
| analysis_model_source.py | exact v2 alias／profile選択、既存3phase取得、実出力合計4096token残量・共通絶対期限、三無修補rawと別outer identityを保持 |
| cores/analysis/semantic_admission.py | 全量source／duties・訂正cohort、NODES各unitのassigned_evidence exact照合とPLAN根拠joinを保持。v2だけRELATIONS概要のnode_refsをtitleより先に選ぶ指示・完成例順へ変更 |
| ai/tools/serve_emlis_natural_reply.py | exact alias／profile一致、固定原根拠を保ち、v2だけ概要decoder順をnode_refs→titleへ変更。引用固定見出しや本文事後修補はしない |
| cores/analysis/intent_compiler.py | v2 outer・三rawの既存再検証／投影・唯一realizerとprivate来歴。再掲metadataを公開へ出さず、source_dutiesのUNASSESSEDを意味合格へしない |
| analysis_if_model_source.py | map設定が新v2 aliasでもIFを元120uへ束縛 |

新test_analysis_bound_roots_v2_selection.pyとAnalysis CI収集を更新。旧v4／bound_roots.v1それぞれ原5入力の15phase messages／request refs・無修補rawの構造採否をCPUで再照合し、意味不適合の再分類0を保持します。A24は今回46unit／74root対応を保持した一方、4件意味不適合＋応募取消表示修復要で通常不採用、B24条件不成立です。T01のn1／n2へ同じ原記録の補助role context各1参照があり、全private根拠をPLANだけと説明しません。

旧18架空教師37record74欄を54phaseへ変換した教材の由来・限界とCPU／合成SQLの準備実績は§9.125へ保持します。Mashの明示承認後、同17送付＋4copyの凍結packetを使い、FIT25はBF16 fresh LoRAの54更新と前後4損失計測、112 tensor保存／fresh reload一致・元提供復元を592.445476秒で完了しました。新weights5b36fe0a／configb1f2d89b・復元実PID等だけを固定templateへ限定束縛し、派生scope7fe32f73でA25を一回実行。全5件15phase＋前後4対照の19応答を844.331987秒で完了し、元120uへ復元しました。全5件のroot全文照合は意味不適合、独立全文照合も全5不適合です。B25条件不成立・起動0、実全12・実同raw保存再読・通常反映0。実結果は§9.126を正とし、既存file責務／公開v3／保存owner／mapとIF120uの選択境界を維持します。新しいGPU試行は未準備・未実施で、両一回と未使用B25を流用しません。STRUCTURE_MAP_DELTA_NONE_ACTUAL_RESULT：本差分は実行・不採用状態の更新だけで、新owner／source／route／公開型／DB型の追加はありません。





> **11/15最新：MERGE v2の原文境界を修復、実統合は意味不一致のため不採用。** dca20231はLEAF自然文・AIunknownを最終作者と公開nodeへ自動継承せず、本人原文24欄全文＋41完全一致引用＋12受領hashから再統合する。関連167件とAnalysis／Pieceの両CI成功。実1MERGEは200／length・4834字を受領したが、主体の混同、否定の反転、後続確認の消失を原文照合で確認し保存0。driver258.180秒、復元込み334.644秒で元提供PID117766へ戻した。低速な参照処理を確認し、適合版の隔離高速部品は実GPUで4関数選択・7数値比較を完了。次は同じ新規架空2記録で既存4Bのadapter有無を各1回比較し、改善未確認の全12再試行はしない。通常API／worker24bc228d・DB20261115011424、保存済み当時版、build保留を維持する。詳細§9.83。

> **11/15最新：実回答後の本人訂正と最新回答を、同じPieceへ明示選択するsourceを反映。** 実ANSWER1〜3件の後に保存したproper訂正を別sourceで保持し、残原節・明示した最新回答の有効部分・先行の有効置換だけを既存作者／独立S7へ渡す。先行独立ADDを作品へ連結しない。API `24bc228dbf54abc983906323c0ae7d937fae1fd6`／RN `70527711e92821c0ae6f8704be5331f6c8011147`をsource反映済み。通常DBへmigration20261115011424を適用し、API／workerとも24bc228dでLive、Piece／AnalysisとRNのCI成功を確認した。併存経路の通常DB／API反映と対応RN sourceの限定単位は完了。§9.71のANSWER0経路と通常d10c3f86の先行完了を維持する。 一般自由文・回答／置換節を対象とする再訂正、編集品質・既存画像2残差・本人利用・補助全体は未完。build／TestFlight／本人実機保留、selector OFF、新GPU／学習0を維持。 [範囲・実結果・通常適用§9.72](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-answer-corrections-normal-rollout-20261115)。

> **11/14・既存補助能力の通常DB／API適用を前進：** 問い設定、二入力訂正履歴、frame対象と依存失効、Piece最新独立ADD等の9migrationとAPI99dbdaabを稼働反映。稼働8関数本文・ACL／RLSを照合し、healthz／bootstrapは200。統合PR30のiOS build・TestFlight uploadは自動承認審査の送信前拒否で未実行。DB／API反映単位は完了。Mash明示で配布用アプリbuild・TestFlight送信・実機確認を後回しとし、同版通常本人利用は別の未確認項目で保持して補助作業を続ける。研究hint・重み・selectorの一括採用や新モデル呼出しは0。[通常反映の範囲・次§9.55](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#auxiliary-normal-db-api-rollout-20261114)。各coreの作者・採否・保存責任は維持し、全補助経路完了へ換算しない。

> **11/13・第2/3回答後の最新一回答をPieceへ渡す候補：原入力＋画面で明示した最新の自己完結ADD一件を維持し、先行全roundは資格確認だけに使う。API dbb96aca、Python431固有＋38subtests、RN47固有成功。3plan×2自然／2stop／3自然の9保存再読を確認。実4B・本番SQL／配置・実機は未完、通常selector OFF。** [範囲・原本・次§9.43](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-latest-later-add-selected-20261113)。

> **11/13・別記録への反復frame判断対象と失効を接続：** APIb8466c6a。本人が実際に見た対象を、最新判断と一致する一意な操作記録から既存context読取へ渡す。判断元の編集／削除・操作消失時は保存応答を非生成で抑止し、生成中保存とPiece作成／見た目変更／保存も拒否する。受取先での再修正・保存receipt再開を含む495固有件成功（新25）。合成provider・隔離SQLの確認であり、実4B品質・本番SQL／配置・本人端末は未完。 [範囲・検証・残件§9.40](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-cross-record-frame-target-20261113)。

> **11/13・frame本人判断の対象結合を実5応答で比較、本文不採用：** 承認83,777byteを一回実行し、旧2＋新3と前後4対照は全200/stop、health前後2GETも200。98.032635秒で完了し、同PID/starttimeと通常／Analysis前後の生response全byte一致を確認。新3は拒否／修正済みmappingを無留保で再使用し、本人判断を優先した本文の達成0/3で不採用。同じ新3checkpointで実receipt保存・新service同本文の非生成再読3/3、再取得0。保存frameの除外／修正は保持した。一般品質・live／端末は未完、通常selector OFF・新10b563不採用を維持する。 [実結果・採否§9.38](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-frame-feedback-target-context-actual-20261113)。

> **11/13・AR-03の評価対象／時点候補を実4応答で比較、限定的短縮はあるが通常不採用：** 承認38,004byteを既存Podで一回実行し、8.890746秒・全4 HTTP200／stop、PID77140・前後health200を維持。学習／再試行／提供再起動0。ORIGINAL_OCCASION候補は「その時」の所属が曖昧なまま、未記載の「その言葉」へ評価対象を狭めた。ANSWER_TIME候補は不要な原因探索・問い掛けを除き短縮したが、「そして今は」と続け、過去記録への回答時点と今回の別記録を区別できていない。全4は既存形式検査を通るが意味合格ではない。通常support OFF／history-plan opt-in default falseを維持。今回一回の承認は消費済み、新本文SQL保存・live反映／本人端末・AR-03／全補助経路は未完。 [実原本・判定・再開点](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#auxiliary-history-active-binding-actual4-20261113>)。

> **11/12・三中核の実4B比較7件と保存抜け修復：** Mashの具体的承認後、既存Podで7件を一回・98.351秒、全HTTP200/stop。学習・再試行・提供再起動0、PID73476／health200を前後維持。撤回後の既発行問いが本文へ再出力・保存される実抜けをAPI `4183126d00c2ed4238c526cf17f6b28cdbb18dc6`で修復し、同rawの2保存維持／1拒否・非生成再読と関連103件成功を確認。Piece旧新は原2欄の完全コピー・編集改善0、CMEE2拒否。Analysis旧新の図／本文とartifact再読は成立し、新v2の場面引用を保持するが、反復・誤字・関係説明等の品質は未達。Piece／Analysisのexact SQL保存は未実施、通常採用／live反映／端末・全補助経路は未完。 [実原本・前後比較・保存範囲](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#auxiliary-crosscore-actual7-20261112>)。

> **11/12・AR-02の問い設定を入力から保存後の応答へ接続：** RN `e6aabd332970b3cf159d5e8a495ecb67aed92f5f`、API `dc6dfad00cccc4345d00508c7851a06e288ddadf`。入力画面に「Emlisからの問いを受け取る」を追加し、初回ON・同じ端末の本人別に前回選択を保持。選択を既存の入力保存時に固定し、新規natural／finite Q3ともOFFでは問いを出さず本文を返す。中断後の開始・保存済みthreadの再読でも選択を保持。新旧RN93件、新API21件を含む63件の隔離検証が成功。通常反映はmigration→API→RNの順で、現時点のlive DB／Render配置／新build・本人端末確認は0。二入力訂正・実4B品質と全補助経路は未完。 [保存・互換・確認範囲](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-question-receiving-20261112>)。

> **11/12・三中核への既存能力移管候補：** API `eea4761f7b5009128d497b2b69e1b1d0766ad57d`。既存の問い/回答更新、Piece内容選択、Analysis source dutiesを各現ownerへ移管。新共通frameworkや旧controllerの再稼働なし。active/inactive anchor、metadataと本人文章、原文とAI文脈の分離を維持。 新規一括53件成功、実隔離SQL・保存後の非生成再読を含む。既存CIへ新検証を追加。新しい実4B比較7要求はuploadの自動承認拒否で未送信・生成0。通常採用／live DB適用／Render配置／本人端末・全補助経路は未完。 [実呼出し・確認範囲・次](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#auxiliary-crosscore-transfer-20261112>)。

> 11/8 AR-01の有限役割・認識補助：API候補e14d4fecへ明記格／焦点構文と認識・内容の別範囲を接続し、旧semantic inventory／body inverseの必要責務を現自由文へ適合。237局所検証と同commitの2 CI成功。架空development controlsのbaseline16＋構造補助16＝32実生成は49.554327秒・全HTTP200／stopだが、人物・時点・話し方の残差で通常不採用。追加の原文表記補助6構成は私的prototypeで完了し、全HTTP200／stop・9.090525秒。同6sourceの3版18本文を独立照合し、役割反転・本人誤継承の局所修復を確認。ただし記録者混入・原文外因果・本人宛の語り口／感情と時点の結合等が残り通常不採用。短く正しい一度の言換えは失敗に数えない。補助表現と専用SYSTEMの同時変更で、単独要因の効果とは断定しない。e14 sourceへこのprototypeは反映していない。 実32は隔離SQL保存・同／別service GET一致を確認し、captureとSQLのsource参照差は全32の両参照を保持。私的prototype6はSQL未実施。保存32のreportは範囲内非衝突4／未判定28・衝突0、全文coverage全32 false。認識helperはsource補助で、自由文の認識一般比較済みではない。通常use_meaning_support=False、Render通常API497f7008は未変更でe14未配置。STRUCTURE_MAP_DELTA_PRESENT（候補sourceの有限読取／補助選択責務）、全資産活用・AR-01完了とはしない。 [既存AR-01実行記録](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/README.md)。

> 11/8 補助経路活用AR-01続行：新8単独16更新と旧36＋新8の低LR混合44更新を、同じ元dbから別々に実施。新120生成・保存再読87件／length拒否1件を確認。混合で一部退行を抑えたが、役割・主体・認識時点の誤りが残り全候補通常不採用。元提供を復元・health200。次は残る意味誤読を旧meaning obligations／body inverse／候補比較の必要部品で修復し、同じ学習を周回しない。今回の商品source・配置・実DB／RN／build変更0、STRUCTURE_MAP_DELTA_NONE。AR-01は継続中。 [全結果と再開点](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/learning_replay_review.md)。

> 11/8 補助経路活用AR-01：有限役割reader／自由文との三値比較をAPI候補a98c6e59へ実接続し、private保存・非生成再読を含む関連168件の局所検証。新架空18入力・66実生成を比較し、生成補助は一部改善と悪化が併存して通常未採用。通常の元prompt／材料を維持し、補助は研究明示opt-inに限定。実保存66本文のreader照合は一節5件・未判定61で、一般意味品質やAR-01完了とはしない。Render／DB／RN／build変更0。 [weekly§21](../weekly_reviews/Cocolon_Weekly_Review_20261107.md#auxiliary-asset-reuse-ar01-20261108)／[全結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/README.md)。

> **2026-11-08 補助経路の活用：** [全必要資産の回収・改修・商品接続 詳細設計](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md)を保存。現在の原文根拠・Piece／Analysis接続は継承し、旧32系列／D01–D51／8層の必要能力を現natural・三中核へ利用する。設計保存時の新実装は未開始、次はAR-01。継続指示 **「補助経路の活用作業を進めて」** は同設計の最新進行欄から実作業へ戻る。旧5段packet・固定文型・旧checker/controllerの全面復活を意味しない。

> 2026-11-08接続修復：naturalの受口は既存の本人材料・安全性・source/context/revision/CAS検査、OPERATION receipt、OBSERVATION保存／再読を使用する。生成本文を本人sourceへ昇格しない。分析semantic-120uとnatural base-851bf6eを専用鍵・条件別に同4B提供へ接続し、実GPU合成の分析3node/2edgeと自然文受理を確認。自然文初回2件、分析先行の待機後1件も完了。これは稼働接続の限定確認であり、意味品質全般・全入力・正式受入れの成立ではない。API497f7008、RN6fdea583、8001内部Testing。最新weekly notification-settings-emlis-repair-20261108へ。

> **2026-11-02最新：other62の68更新/28生成＋追加学習0の診断12生成を完了、通常未採用。** 同じ主体/動詞も元文脈でscopeが変わり、主体名単独の説明は支持せず。全270＋66原本/112重み保全、全保存応答非生成再読済み。次の参加否定/肯定/名詞対象×2文脈SC6はCPU表現/実file再読/実tokenizerまで（モデル0/次GPU未固定）。[全結果/原本/次の実装順](../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#analysis-actor-predicate-result-20261102)。HQ03主体qualifier/CQ04少し/HQ04理由も残件。STRUCTURE_MAP_DELTA_NONE、通常map/本番/DB/RN不変。完了runを再起動しない。

> 10/28最新差分：named出力型/参照提示修復・CPU351成功、9更新/112再読込/2生成を終了。平坦rootと回答source帰属へ前進も意味/本文0/2・新41c9不採用。末尾の最新結果・全機能00/weekly§90を参照。

> 2026-10-19最新差分：u355。安堵・寂しさと併記された元の経験に未明示の「同時」を足す表現を、原文の接続詞を保つ既存経験文へ修復。意味・選択・Reception不変。対象技術検証321件、保存DTO18件再表示。PRODUCT_NOT_CLEAR／正式Product Read0/3は維持。詳細は[u355監査](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u355_MixedReceivedTimeNeutral_20261019.md)。

> 2026-10-19最新差分：u354。本人の不明を「今は／現在は嬉しくない」へ訂正した後の本文停止を、既存意味・全plan・selectedを変えずに修復。対象技術検証188件・保存DTO16件再表示。PRODUCT_NOT_CLEAR／正式Product Read0/3は維持。詳細は[u354監査](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u354_NegativeRevisionSurface_20261019.md)。

> 2026-10-19最新差分：u353（10/18明示承認）。初回の元経験・本人説明・独立不明を、実回答／訂正・撤回／旧再開／保存再表示と一体で修復。新private3型・logical90。限定単位の技術検証まで完了、PRODUCT_NOT_CLEAR・正式Product Read0/3・candidate_ready=false・automatic_progression=falseは維持。詳細は[u353実装監査](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u353_InitialPersonalMeaning_20261018.md)。

> 2026-10-18最新：u350。Mash承認済みの「安堵・寂しさ＋別経験」を不明なし／ありの両方で初回・既受理一更新・旧保存互換・再表示へ保持する限定契約。private logical83→87、既存production10owner・新production0、STRUCTURE_MAP_DELTA_PRESENT。構造差分は末尾、実本文・検証結果・残件は[u350監査](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u350_ReliefReceivedRetention_20261018.md)を参照。PRODUCT_NOT_CLEARを維持。

> 2026-10-18最新：u348。Mash承認済みの「安堵・寂しさ＋別経験＋現在の不明」を初回・既受理1更新・旧互換・保存再表示まで実装。初回3対象／2責務、更新後4対象／3責務。private V2二型追加、STRUCTURE_MAP_DELTA_PRESENT。実測・残件は末尾と[u348監査](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u348_MixedUnknownRetention_20261018.md)を参照。

> 2026-10-18最新：u336。承認済みの実Observation共同保持による返答短縮。末尾u336を参照。

> 2026-10-18最新：u335。安堵＋独立不明のsource誤認識修復、旧checkpoint保持、短文化の未実装限定案。末尾u335を参照。

> 2026-10-18最新：u334。承認済み二反応と独立不明の限定併存を実装。本文・旧checkpoint・保存再表示の結果と限界は末尾u334。

> 2026-10-18最新：u333。「私は」付き安堵・寂しさの停止を修復。独立不明の保持は契約差分案まで確定。最新実績・限界は末尾u333。

> 最新契約差分：末尾u332。安堵／不確かな寂しさの承認済み主観内容。

---
doc_id: cocolon_meaning_experience_engine_current_structure
title: "CMEE — Current Structure"
revision_date: "2026-11-17 JST"
analysis_implementation_state: "OBSERVED_STORAGE_APPLIED_API_WIRED_DEFAULT_OFF"
document_role: "CMEE_CURRENT_STRUCTURE_AND_PRODUCT_QUALITY_ROUTE_OWNER"
effective_when: "MERGED_TO_COCOLON_MAIN"
publication_state: "DRAFT_PR_CANDIDATE_UNTIL_MERGED"
design_state: "MASH_APPROVED_ROUTE_A_TYPED_CASE_FRAME_V2_FINAL_DESIGN_WITH_SESSION_SAFE_ORDER"
detailed_design_state: "CURRENT_PRODUCT_OWNER_NON_PASS / SELECTED_SUBJECTIVE_RECEPTION_INPUT_VERIFIED_PRODUCT_NOT_CLEAR"
stage1_language_route: "ROUTE_A_PROVIDERLESS_GROUNDED_DISCOURSE_COMPOSER_ONLY"
external_generative_ai_allowed: false
external_body_send: 0
retired_provider_investigation: "REMOVED_FROM_CURRENT_TREE_GIT_HISTORY_ONLY"
current_authorized_next_work: "ANALYSIS_V1D_MINIMUM_VERTICAL_PER_20261003_WEEKLY_AND_MASH_REQUEST"
only_possible_future_implementation_class: "CORE_SPECIFIC_CURRENT_WEEKLY_AND_LATEST_HANDOFF"
implementation_state: "DISABLED_IMPLEMENTED_NOT_ACCEPTED / ROOT_SAME100_NOT_CLEAR / REPLAY_INPUT_IMPLEMENTED"
candidate_state: "DISABLED_IMPLEMENTED_NOT_ACCEPTED"
candidate_ready: false
product_read_state: "CURRENT_NON_PASS_VISIBLE_RESPONSE_QUALITY_INSUFFICIENT / HISTORICAL_PREDECESSOR_FAIL_RETAINED"
production_runtime_effect: 0
automatic_progression: false
---

> 2026-10-17 u319：原03の感情作用域・対比本文・旧checkpointを修復。最新実装/本文/検証と次作業は末尾u319、06/API handoff、weekly追記u319。未配置・商品NOT_CLEAR。


## 2026-10-03 — Analysis V1-D offline consumer

Mashの実装開始指示と最新weekly §6.6〜6.10に基づき、`cocolon_meaning_experience_engine/engine.py`へAnalysis専用request dispatchを追加した。新しい`cores/analysis/source_adapter.py`、`intent_compiler.py`、`observed_route_realizer.py`が期間sourceのidentity/evidence、部分observed graph、同一artifactからのprivate文章/図用previewを担当する。共有semantic frameを消費するが、Emlisの生成本文や旧text-generation-core Analysis skeletonはsourceにしない。全追加fileと責任・境界は[Analysis current map §4.5](03_analysis_current_structure.md)が正本。

u94で補足の明示引用訂正・撤回、有限述語の意味から再構成する本人向けsafe DTO／文章、RN専用contract／rendererとlatest・viewer受信を実装した。backend26検査＋RN11検査＋旧互換2検査PASS。未対応の補足／意味は生成を保留し、原文節を含むprivate previewはsafe DTOへ混ぜない。safeは本人向け商品表示で、匿名共有ではない。u95で認証済み保存期間loader→ASTOR明示V2生成を接続し、新13＋既存26検査PASS。u96/u97でMash承認の専用tableを実DBへ適用し、保存/lifecycleと既存APIへ接続した。Python54・RN11＋旧互換2・隔離Postgres31項目を確認。全変更fileはAnalysis map §4.7、DB実定義照合と残件は06/API handoff末尾。既定offで稼働API配置・実ユーザー入力一往復・実機は未実施。IF/SavedRouteIntent/exportはHOLD。既存Emlis/Piece経路と国家systemは変更しない。下記の過去のAnalysis未接続・未実装記録は、このoffline範囲だけ本節で更新する。商品NOT_CLEAR／0/3、全体48%は保持する。


> 2026-09-11 Q4現在地：修正版v1.2のQ4コード実装・統合・公開接続準備と今回の検証を完了。公開用mode・単一作者・旧client/保存版互換・停止復旧・bootstrap/RNを接続し、初回/肯定的回答/当時訂正と回答名詞化・時点の不具合を修正した。API179 PASS、RNは保存済み56 PASS。新しい保存22ケースを全文確認し、既存100件は全読済みの前版と全record一致。長い再掲・定型性など商品品質はNOT_CLEARとして保持する。現行結果は正本06とAPI既存handoffの末尾Q4 continuation節。実DB・端末・実課金・Mash正式判断・公開操作は別作業、既定OFF。

> 2026-09-11 Q3時点の記録：添付修正版Technical Design v1.2に従い、Q2のコード実装完了からQ3へ進めた。Plusの適格本人履歴、Premiumの本人続行による最大3問と確認・修正・否定できる解釈フレーム、限定条件のLayer3を保存・API・RNまで実装した。Q3のコード実装は完了し、次の実装単位はQ4の統合・実本文確認・互換性・公開接続準備。実DB適用、端末・実課金確認、Mashの正式商品判断、公開操作は別作業として未実施。default OFF、商品NOT_CLEAR、Draft/open/unmergedを維持する。以下の旧Q1/Q2段落・Product Read待ちの順序は当時の履歴であり、Q3/Q4のコード進行を止める現行条件ではない。現在の進行ownerは本系列の`06_implementation_order_migration_and_verification.md`末尾Q3節とAPI既存handoff末尾Q3節。

## 2026-09-11 Q2履歴 — 保存・API・入力/履歴の一往復

Q1 pure53件を確認後、Q2 development applicationをdefault OFFで実装。稼働DB適用と端末の開発アプリ確認は残るためQ2完了・商品PASS・公開とはしない。実装/確認の現在ownerはAPI既存handoffのQ2節と `ai/docs/EMLIS_Q2_DEVELOPMENT.md`。以下のQ1記録はQ1時点の効果を示す。

追加/変更fileと他core・国家・旧経路との接続は [EmlisAI current mapのQ2節](01_emlis_ai_current_structure.md) に集約する。Q1の純粋作者、Q2の保存と画面、Q3の有料拡張、Q4の商品/公開判断を分ける。




# CMEE — Current Structure

> 2026-09-10 Q1更新：Mashの添付「CMEE Question System Technical Design」v1.1とQ1実装指示により、現在の開発順は **Q1（Free相当の純粋処理・実本文一往復）→Q2（保存・API・RN）→Q3（有料の履歴・後続round）→Q4（商品確認・公開判断）** です。単独応答100件またはRound 0のProduct Read PASSをQ1開始条件にしません。過去のNON_PASS・未解決品質・公開条件は保持します。Q1はdisabledで意味・実本文一往復と必要回帰の確認済みで、Q2以降／商品PASS／公開は未成立です。現在の再開先はAPI既存 `CMEE_V1A_I1SX_CurrentStateAndNextWorkHandoff_20260816.md` のQ1節、正本 `02_emlis_v1a_detailed_design.md` の「2026-09-10 Q1」、`05_json_schema_and_versioning.md` の「Emlis thread v1 profile」です。

## 2026-09-10 Q1現在地 — Emlisの一往復を共通本文経路へ接続

Q1は、今回の入力を読んだ初回観測とフォローを先に返し、本人がどう受け取ったかの重要な一点だけを問い、別sourceの本人回答で意味と本文を更新する開発単位である。単独応答の全面Product Read PASSは開始条件にしない。Emlisの商品品質判定は引き継ぎ、Q1の機械検証を商品PASSへ換算しない。

| 実装owner（mashos-api / ai/services/ai_inference） | 責任 |
|---|---|
| `cocolon_meaning_experience_engine/engine.py` | 既存single callableのEmlis thread版分岐と純粋`prepare_emlis_update`。旧単独入力経路を維持。 |
| `.../emlis_thread_contracts.py`・`emlis_thread_source.py` | Free固定source集合、原source不変、独立回答envelope、元field／scalar／UTF-8へ戻るqualified evidence。 |
| `.../emlis_question.py` | sourceに結びついた一問の必要性・焦点・既質問／終了を純粋判定。質問文を意味根拠にしない。 |
| `.../emlis_answer_update.py` | ADD／REVISE／WITHDRAW、時点、訂正対象・依存先・未確定部分を本文前に検証。 |
| `.../emlis_thread_projection.py` | 検証済み意味を既存IM03、選択意味、Receptionへ渡す。対象関係はthread版ABOUT_TARGETで保持。 |
| `.../emlis_thread_surface.py`・`emlis_thread_engine.py` | 既存Human Reception作者・Sentence Surface・独立逆検証を使用。本文失敗でもcheckpointを保持し、旧本文を現在へ付け替えない。 |
| 既存`emlis_ai_grounded_observation_plan.py`・`emlis_ai_grounded_human_reception.py`・`emlis_ai_grounded_sentence_surface.py`・`emlis_ai_grounded_observation_gate.py` | source文法、本文作者、二節構造、関係・時点の独立照合。別の本文rendererを作らない。 |

国家システム・課金・入力件数・永続化への効果はQ1で0。runtimeはOFFLINE_CANDIDATEのまま、productionの`emlis_ai_reply_service`、公開I5、API、DB、RNへまだ配線しない。`TodayQuestion`は別機能のまま、Piece／Analysisのsource許可を拡張しない。回答は新しい原入力件数にも国家eventにも数えない。訂正済み解釈を過去artifactから復活させない下流利用規則は設計として保持し、Q2以降で実データ経路へ接続する。

検証は `ai/tests/test_cmee_emlis_q1_thread.py` が新しい一往復と逆検証を担当する。`ai/tests/fixtures/cmee_emlis_q1_shared_owner_identity_v1.json` は変更した共有9ownerの固定test snapshotであり、旧IM03 receipt・runnerを上書きせず、thread全体の品質証明にも使わない。

全ファイル地図の既存各familyと旧経路の役割は保持する。新ownerは上表の7ファイルに限定し、共通Stage1候補・投影・HRの責任を継承する。保存・再読込・画面までのアプリ完成はQ2、履歴／プラン差はQ3、Mashの商品確認・公開はQ4であり、今回は成立したと扱わない。


## 0. Current conclusion

> この節のQ1実績と以下のCurrent state／resume preimageは2026-09-10時点の履歴です。現在の実績・残件は冒頭と補助設計§9.126、v2候補準備は§9.125、A24実績は§9.124、v1候補実装履歴は§9.123、A23実結果は§9.122へ戻り、旧SHAを現在の再開先へ固定しません。

2026-09-10現在はQ1のFree相当thread callableを既存本文作者へ接続し、意味更新・訂正・時点と実本文を検証済み。追加7ownerとアプリ境界は冒頭Q1地図、詳細はAPI既存 `CMEE_V1A_I1SX_CurrentStateAndNextWorkHandoff_20260816.md` のQ1節、正本 `02_emlis_v1a_detailed_design.md` の「2026-09-10 Q1」、`05_json_schema_and_versioning.md` の「Emlis thread v1 profile」を使う。未公開・商品NON_PASSを維持する。

Q1以前の履歴（2026-09-08 candidate66）：原field全域で取組の背景と本人の現在感情を証明し、既存の独立した必要行動とともに選択するcandidate66を実装・検証した。同じ100件のうち1件で気持ちの欠落を解消し、99件の全record／実planは不変。観察全100・可否／理由全100不変、direct100、73 GENERATED／27 UNAVAILABLE、Move／expression／binding各125（元の124責務をすべて保持）。華恋が全100件を全文確認しNOT_CLEAR。必須340件337 PASS／継承3 FAIL、前回336全成否一致、新規4全成功。 原fieldの背景複文証明を既存OP内で補完。選択責務の限定例外はcanonical02末尾が正本。既存owner／経路内の補修でSTRUCTURE_MAP_DELTA_NONE。国家／公開I5／API／DB／RN／Piece／Analysisへの経路追加はない。

正式推奨名称:

> Cocolon Meaning Experience Engine V1  
> Cocolon 三大中核構造共通・意味体験生成エンジン V1  
> 略称 CMEE V1

CMEEは、EmlisAI、Piece、分析構造の三商品から必要能力を逆算した共有生成中枢である。
G0–G10の補助経路またはcurrent text guardを拡大して作るのではない。

Current state:

    final technical design = FINAL_CANONICAL_IMPLEMENTATION_READY
    detailed implementation route = canonical 02 Q1 section / 05 Emlis thread v1 profile / 06 Q1 order; latest existing runtime handoff
    absolute implementation rule = PRODUCT_QUALITY_DELTA_GT_0_AND_MASH_CONFIRMED_ONLY
    Phase 0 / P0 / P0-R1 = RETIRED_HISTORICAL_NONREUSABLE
    product-delta-0 standalone L3-R / L3-I = RETIRED_HISTORICAL_NONREUSABLE
    source / owner / unknown / no-promotion contract = RETAINED_ROUTE_NEUTRAL
    mashos-api approved resume preimage = 05845f12ee348bf207716c79ebe0adde4ac09216; follow latest existing runtime handoff
    implementation state = IMPLEMENTED_NOT_ACCEPTED / IM10_NON_PASS
    current Product Read = CURRENT_NON_PASS / HISTORICAL_PREDECESSOR_FAIL_RETAINED
    additional correction final body = HISTORICAL_PREDECESSOR / NOT_CURRENT_OWNER
    typed case-frame v2 final design = INHERITED_INTO_CURRENT_DISABLED_OWNER_CHAIN
    candidate ready = false / product credit 0
    current authorized next work = SOURCE_VERIFIED_FEELING_AND_EXISTING_ACTION_SELECTION_REPAIR_PER_CANONICAL_02
    only admissible next implementation class = ROUND0_FOLLOW_PRIMARY_VISIBLE_RESPONSE_CORRECTION
    not production connected
    not Cycle001 proven
    Piece not connected
    Analysis offline partial observed consumer connected; public lifecycle not connected
    automatic progression false

2026-09-08前回実装（証明済み否定過去報告の全角文末を引用に保持／candidate64）：既存Sentence Surfaceで、原fieldと本人の否定過去報告が証明済みの単独spanだけ、末尾の全角ピリオドを引用内に保持した。元入力・根拠・意味計画・Gateは変更しない。公開合成57件は8件の本文成立／49件全record同一、全57件の根拠とplanは不変。必須332件329 PASS／継承3 FAIL、前回329全成否一致、新規3成功。旧I5等11成功。canonical100は全record・実plan不変、73/27・124責務を維持し、華恋が全100件全文確認してNOT_CLEAR。V2の17件6 PASS／11 FAIL・全42件213候補も同一。共有Ledger案は他の未修復な誤読まで本文を返したため不採用。中心感情の未選択、再掲・定型締め、対象外の報告scopeと他の全角文末は残件。GitHub正本・定例ZIPなしを継続。

2026-09-08前回（単独行動の具体的受取と過去願望時点／candidate60）：finalの単一required自己行動を既存の具体参照方式へそろえ、内容を受取に保持した。過去願望報告の活用も既存同核statusで補った。canonical100の受取2件と参照planだけ変更、全核・観察・既存主観判断・可否理由は不変、73/27・124責務を維持。必須317件314 PASS／継承3 FAIL、前回313の全成否一致、新規4成功。華恋が全100件の原文・観察・受取を全文確認しNOT_CLEAR。残件・検証範囲・System Contextはcanonical06とAPI handoffのcandidate60、およびPR37 current本文を参照。GitHub正本・定例ZIPなしを継続。

2026-09-07前回（原文で断定された願い変化句の受取／candidate57）：原文で断定された願いの強まり・弱まりを全句のまま受取対象にし、願いを二重に言い直す接続を除いた。canonical100の受取1件だけ変更、他99件は全record同一。変更核は原fieldの証明属性1個、selected inputはそこから再導出したinput／grounding参照だけが変わり、意味status・選択内容・全実plan・観察・可否理由・73/27・124責務は不変。必須304検査300成功／継承4失敗、前回302の全成否一致、新規2成功。華恋が全100件の原文と応答本文を読み商品NOT_CLEAR。変更例も外側不可の診断本文であり、商品PASSではない。長い再掲・定型締め・中心感情の未選択と補助行動偏重などは残る。

2026-09-07前回（関係する二対象への注意と受取／candidate56）：選択済みMATERIALの二対象を、full attentionで同じ目的語として注意と受取へ接続。両端と違い／重なりの関係を保ち、代名詞で受け直す接続を除いた。canonical100の受取9件だけ変更、他91件は全record同一。全plan・意味選択・核・観察・可否理由・73/27・意味を伴う124責務は不変。必須302検査298成功／継承4失敗、前回300の全成否一致、新規2成功。華恋が全100件の原文と応答本文を読み商品NOT_CLEAR。長い再掲・定型締め・中心感情の未選択と補助行動偏重などは残る。

2026-09-07前回（同じ行動への注意と受取／candidate55）：選択済みの単一の本人の実行行動について、注意とmaterial受取を同じ具体的な目的語に接続するfinal HR文法を修正。canonical100の受取39件が変わり、他61件は全record同一。全plan・核・観察・可否理由・73/27と意味を伴う124責務は不変。必須300検査296成功／継承4失敗、前回298の全成否一致、新規2成功。華恋が全100件の原文と応答本文を読み商品NOT_CLEAR。長い原文再掲・定型的な締め・中心感情の未選択と補助行動偏重などは残る。

2026-09-07前回（独立した実行済み行動の参照／candidate54）：選択済みの独立した本人の行動が、後続応答で一般語に縮む参照policyを修正。canonical100の受取5件を具体化し、他95件は全record同一。全核・観察・可否理由・73/27と意味を伴う124責務は不変。実planは5件のreference_modeだけが変わり、selected inputの意味内容は同一、plan由来input_ref／grounding_refのみ更新。必須298検査294成功／継承4失敗、前回296の全成否一致、新規2成功。華恋が全100件本文を読み商品NOT_CLEAR。長い原文再掲・定型締め・一般参照・中心感情の未選択と補助行動偏重は残る。

2026-09-07前回（不確かな願いと有限節の受け取り／candidate53）：未確定の願いと背景を、既存wish_and_constraintの二対象として受け取り、不確かさと関係を保持。願いの有限節は全文を同じ参照語へ直接接続して二重名詞化を減らした。canonical100の受取2件のみ変更、他98件・全核・selected input・実plan・意味を伴う124責務・観察・可否理由・73/27は同一。最終必須296検査292成功／継承4失敗、前回294の全成否一致、新規2成功。華恋が全100件の本文を確認し商品NOT_CLEAR。長い原文再掲・定型締め・一般参照・中心感情の未選択と補助行動偏重は残る。

2026-09-07前回（関係する二対象と単独変化の受け取り／candidate52）：選択済みMATERIALの願い・変化とその背景を二対象として受け取り、既存の関係を述語側で保持する。単独の有限な変化節は原文全文＋「という変化」へ接続。canonical100の受取6件のみ変更、他94件・全核・selected input・実plan・意味を伴う124責務・観察・可否理由・73/27は同一。最終必須294検査290成功／継承4失敗、前回292の全成否一致、新規2成功。華恋が全100件の本文を確認し商品NOT_CLEAR。長い原文再掲・定型締め・一般名詞／指示語だけの受取・中心感情の未選択と補助行動偏重は残る。

2026-09-07前回（選択済み変化と背景の受け取り／candidate51）：選択済みMATERIALの変化を「受け止める」述語へ整合し、同じMoveで評価済みの対比両端を、変化と背景の二対象として受け取る。有限節だけを原文全文＋「という変化」へ接続し、差異を述語側で保持する。canonical100の受取5件のみ変更し、他95件・全核・selected input・実plan・意味を伴う124責務・観察・可否理由・73/27は同一。必須292検査288成功／継承4失敗、前回290の全成否一致、新規2成功。華恋が全100件の本文を確認し商品NOT_CLEAR。長い関係再掲・定型締め・一般名詞だけの受取・中心感情の未選択と補助行動偏重は残る。

2026-09-07前回（願いの存在節を保つ名詞化／candidate50）：原文で証明済みの現在の願いの存在節を、助詞・存在・時点を保った全文＋「ということ」で名詞化。HR正本と対象名詞句の完全一致、限定した本文文法witnessを整合し、Gateの全文・引用外・byte末尾・独立replay条件を維持。canonical100の受取1件のみ変更し、他99件・全核・selected input・実plan・意味を伴う124責務・観察・可否理由・73/27は同一。必須290検査286成功／継承4失敗、前回289の全成否一致、新規1成功。華恋が全100件の本文を確認し商品NOT_CLEAR。長い再掲・定型締め・別actの対比名詞・中心感情の未選択と補助行動偏重は残る。

2026-09-07前回（願いの対比を受取対象へ保つ文法／candidate49）：既存HRで、自己のretained_wish／protect_retained_intention／attentionに選択済みのMATERIAL対比を、願いと背景の完全な二端点へ直接つなぐ。対比と願いを大切に受け止める責務を同じ節に保持。canonical100の生成可能側の受取2件のみ変更し、他98件・全核・selected input・実plan・意味を伴う124責務・観察・可否理由・73/27は同一。必須289検査285成功／継承4失敗、前回287の全成否一致、新規2成功。華恋が全100件全文確認し商品NOT_CLEAR。長い再掲・定型締め、別actの対比名詞、中心感情の未選択と補助行動偏重は残る。

2026-09-07前回（両方を残す対比の受取文法／candidate48）：既存HRで、選択済みRELATIONAL_NONCOLLAPSE／PRESERVE_BOTH_ENDPOINTSと同一focal contrast、両端のselected basisかつappraised primaryを確認し、felt_response／stay_with_current_burden／current_expressionに限定して両端そのものを受取対象にする。両方の保持と対比をobjectと述語で分担し、未完了の関係を同じ節で厳密に完了する。canonical100の受取1件のみ変更、他99件・全核・selected input・実plan・意味を伴う124責務・73/27は同一。変更例の外側不可は継続し、診断本文の文法改善である。必須287検査283成功／継承4失敗、前回285の全成否一致。華恋が全100件全文確認し商品NOT_CLEAR。長い再掲・定型締め、中心感情の未選択と補助行動偏重は残る。

2026-09-07最新（対比の両端を受け取る文法／candidate47）：既存HRで、positive_feelingに選択済みのMATERIAL受取とattention、単一contrastの両端がそのMoveのselected basisかつappraised primaryである場合、両端そのものを受取対象にし、違いも同じ述語で受け取る。二端点の原文・順序・意味選択を維持し、coreで未完了の関係を述語で厳密に完了する。canonical100の受取1件のみ変更、他99件・全核・selected input・実plan・意味を伴う124責務・73/27は同一。必須285検査281成功／継承4失敗、前回282の全成否一致。華恋が全100件全文確認し商品NOT_CLEAR。長い再掲・定型締め、中心感情の未選択と補助行動偏重は残る。

2026-09-07最新（選択済みの気持ちのMATERIAL受取／candidate46）：既存HRで、positive_feelingに選択済みのMATERIAL_WEIGHT／RECEIVE_AS_MATERIALを「受け止める」で実現する。本人の気持ちをEmlis自身が感じるという述語との不一致を修正。同じ不変selected inputをHRとSentenceSurfaceの責任検査へ渡す。canonical100の受取3件のみ変更、他97件・全核・意味選択・実plan・意味を伴う124責務・73/27は同一。必須282検査278成功／継承4失敗、前回279の全成否一致。華恋が全100件全文確認し商品NOT_CLEAR。長い再掲・名詞連結・定型締め、中心感情の未選択と補助行動偏重は残る。

2026-09-07前回（選択済みの言葉参照の重複短縮／candidate45）：既存HRで非ANAPHORICのcurrent_expression参照を、同じsource節全文＋「という言葉」へ短縮した。語への参照を保ち、内容を事実として新たに認定しない。意味・否定・時点・不確かさ・関係両端と選択済み受取を維持。canonical100中8件の受取のみ変更、他92件同一、全核・selected input・実reception plan・意味を伴う124責務・73/27は同一。必須279検査275成功／継承4失敗、前回276の全成否一致。全100件全文確認、商品NOT_CLEAR。長い再掲・名詞接続・定型締め、中心感情の未選択と補助行動偏重は残る。

2026-09-07前回（願望内の継続時点補正と願いの参照／candidate44）：既存OPで願望内の継続動詞を既に継続中とは扱わず、同核の時点をcurrent_inputへ補正する。既存HRで、現在の自己の肯定wishを表す有限carrier全文に「こと」を付け、一般wrapperの重複を除いた。存在・topic/case・時点・願い・関係と両端を保持。canonical100中1件の受取だけが変更、他99件同一、全核identity・観察・実reception plan・意味を伴う124責務・73/27を維持し、selected inputの時点と参照を同じownerから再導出。必須276検査272成功／継承4失敗、前回275の全成否一致。全100件を全文確認、商品NOT_CLEAR。長い再掲・名詞接続・定型締め、中心感情の未選択と補助行動偏重は残る。

2026-09-06前回（選択済みの独立した関係の具体参照／candidate43）：既存OPの意味確定前で、他Moveから独立した単一required関係を持つMoveの参照方式を既存short_anchorへ戻し、両端の具体的内容を受取へ届ける。核・対象・act・role・意味を伴う124責務・全selected decision／basisは維持。canonical100中6件の受取が変更、他94件同一、direct100／73-27、可否変更0。必須275検査271成功／継承4失敗、前回274の全成否一致、新規一件成功。全100全文確認、商品NOT_CLEAR。長い原文再掲・定型表現、中心感情の未選択と補助行動偏重は残る。詳細はruntime handoffのcandidate43末尾。

2026-09-06前回（選択済みの独立した気持ちを先に受け取る／candidate42）：既存OPの意味確定前に2 Moveの役割と対応strategyを変更し、気持ち→行動の順で本文を実現する。candidate41の対象条件と具体参照、核・対象・primary／follow・124責務を維持。canonical100中1件の受取順を修正、他99件同一、direct100／73-27、可否変更0。必須274検査270成功／既存4失敗、前回全成否一致。全100全文再確認、商品NOT_CLEAR。選択されない中心感情や対象外の補助行動偏重等は残る。詳細はruntime handoffのcandidate42末尾。

2026-09-06前回（選択済みの独立した気持ちの具体参照／candidate41）：既存OPの意味確定前で、行動の次に選ばれたrequired memo feelingが先行文に未参照のとき、既存の具体参照を残す。NORMAL／LIMITEDを昇格せず、核・対象・役割・順序・124責務を維持。canonical100中1件の受取が具体化、他99件同一、direct100／73-27、可否変更0。必須274検査270成功／既存4失敗、新規失敗0。全100全文再確認、商品NOT_CLEAR。補助行動偏重等は残る。詳細はruntime handoffのcandidate41末尾。

2026-09-06前回（原文で断定された残存感情の参照／candidate40）：原入力全文で断定と主体境界を証明した現在の感情主語を、既存単一Moveで程度・残存性を保つ参照へ接続。生成／inverseが全参照を独立照合。公開合成例で能力改善、canonical100は全保存項目同一。direct100／124／73-27、可否変更0。必須273検査269成功／既存4失敗、新規失敗0。全100全文再確認、商品NOT_CLEAR。詳細は02／06とruntime handoffのcandidate40末尾。

2026-09-06前回（原文が証明する未解決状態の受取対象／candidate39）：finalの既存単一Moveでsource証明済みの現在の未知を未解決対象へ接続し、本文inverseでも同じ参照全体を照合。旧change／旧経路／全文replay境界を維持。canonical100の受取本文2件のみ変化、他98全項目同一、原入力・核・観察・selected input不変。direct100／124／73-27、可否変更0。必須268検査264成功／既存4失敗、新規失敗0。全100全文確認済み、商品NOT_CLEAR。詳細は02／06とruntime handoffのcandidate39末尾。

2026-09-06前回（場面を残した現在気分の受取／candidate38）：既存OPの同核全文証明を有限の環境節＋現在気分へ拡張。原文全体・主体・時点を保持し、気持ちへの既存受取へ接続。final単一memo／非fragmentのpositive feelingで観察quoteの原source欠落を拒否。canonical100本文変更1、他99全項目同一。direct100／124／73-27、可否変更0。必須264検査260成功／既存4失敗、新規失敗0。全100全文確認済み、商品NOT_CLEAR。詳細は02／06とruntime handoffのcandidate38末尾。

2026-09-06前回（独立した現在の肯定的な気分とnormal受取の接続／candidate37）：単一memoの有限source証明を既存OPへ追加し、NORMALの同じ肯定feeling／PRESENT_STATEを既存MATERIAL_WEIGHTへ接続。forwardと独立再導出で同じqualifier／SELFのEXPERIENCERを要求。公開単文2例の応答を修正したが、複文は対象外。固定100は全保存項目が前回と同一、direct100／124／73-27、canonical本文改善0。必須260検査256成功／既存4失敗、新規失敗0。全100全文確認済み、商品NOT_CLEAR。詳細は02／06とruntime handoffのcandidate37末尾。

2026-09-06前回（気持ちと未解決の側を同じ受け止めへ接続／candidate36）：既存selected PRESERVE_BOTH_ENDPOINTSの同じSELF feeling targetとuncertain contextを、両端を残して受け止める既存述語で実現した。actual focal relation/endpointとfinal plan/sourceを照合し、kind/act/polarity/selected inputと既存Gate・全文replayを維持。固定100はdirect100／124／73-27、生成可能側1件のフォローのみ変化、残99件は全保存項目同一。必須255検査251成功／既存4失敗、新規失敗0。華恋が全100全文を読みNOT_CLEAR。一般的参照句・定型締め・補助行動偏重・未完/混合状態と受援等は残件。詳細は02/06とruntime handoffのcandidate36末尾。商品確認準備/ready/採用/merge/本番/Layer3は未成立。

2026-09-06前回（変化の未解決部分を受け止め対象へ接続／candidate35）：既存sourceがuncertaintyとして持つ単一SELF targetのfinal ANAPHORIC参照へ未知範囲を残し、選択済みLEAVE_UNFINISHEDに限り受け止める既存述語で実現した。kind/act/polarity/selected inputと既存Gate・全文replayを維持。固定100はdirect100／124／73-27、生成可能側1件のフォローのみ変化、残99件は全保存項目同一。必須251検査247成功／既存4失敗、新規失敗0。華恋が全100全文を読みNOT_CLEAR。一般的参照句・定型締め・補助行動偏重・複数endpointの未完/混合状態と受援等は残件。詳細は02/06とruntime handoffのcandidate35末尾。商品確認準備/ready/採用/merge/本番/Layer3は未成立。

2026-09-06前回（予定行動の具体的な対象句／candidate34）：既存sourceが未来のintentionとして持つ本人の行動の完全な非過去節を、final explicit/compositeの同一対象へ接続し、分類句の重複を除いた。kind/voice/未来の扱い・選択input・厳格な全文replayを維持。固定100はdirect100／124／73-27、生成可能側1件のフォローのみ変化、残99件は全保存項目同一。必須247検査243成功／既存4失敗、新規失敗0。華恋が全100全文を読みNOT_CLEAR。未来一般句全般、定型締め、補助行動偏重、未完/混合状態・受援の具体的な受け止めは残件。詳細は02/06とruntime handoffのcandidate34末尾。商品確認準備/ready/採用/merge/本番/Layer3は未成立。

2026-09-06前回（否定感覚名詞句の二重参照を除去／candidate33）：既存の可逆名詞句をfinal ANAPHORICの同一対象へ接続し、一般的参照句の重複を除いた。新owner/selector/Move/schemaは追加せず、同じ選択済みinputと全文replayを維持。固定100はdirect100／124／73-27、生成可能側1件のフォローだけ変更、残99件は全保存項目同一。必須242検査238成功／既存4失敗、新規失敗0。華恋が確定100件を全文確認しNOT_CLEAR。一般的参照句全般、定型締め、補助行動偏重、未完/混合状態・受援の具体的な受け止めは残件。詳細は02/06とruntime handoffのcandidate33末尾。商品確認準備/ready/採用/merge/本番/Layer3は未成立。

2026-09-06前回（有限の認知的不明を未完の受け止めへ接続／candidate32）：既存source分類内で、原文の全有限節と既存uncertain属性がそろう自己状態の同核をuncertaintyへ補正し、既存の未完判断と最終フォローへ接続した。引用・別主体・過去・報告・条件・取消し・疑問へ広げず、新owner／selector／Moveは追加しない。固定100はdirect100／124／73-27、生成可能側1件の核分類・選択判断・フォローが変化し、残99件は全保存項目同一。観察と可否は全100維持。必須238検査234成功／既存4失敗、新規失敗0。華恋が全100全文を読みNOT_CLEAR。一般的な参照句・定型締め・補助行動偏重・通常の負担／未完／混合状態は残件。詳細は02／06とruntime handoffのcandidate32末尾。商品確認準備／ready／採用／merge／本番／Layer3は未成立。

2026-09-06前回（否定背景節の可逆な名詞化／candidate31）：同じ選択済みcontrast contextの完全節「なくて」を「ないこと」へ活用し、既存nominalization tupleの封印と独立原文復元をそろえた。source内容・関係・full replay・context／why等の義務を保持し、alias／引用／非正規slot／無効sourceを防御。固定100はdirect100／124／73-27、フォロー1件のみ変更、99件とフォロー以外の全100保存項目は同一。必須235検査231成功／既存4失敗、新規失敗0。華恋が全100の原入力・両層を全文確認しNOT_CLEAR。長い再掲・定型締め・補助行動偏重・負担／未完／混合状態は残件。原fieldのASCII省略や一般入れ子引用の解決は未主張。詳細は02／06とruntime handoffのcandidate31末尾。商品確認準備／ready／採用／merge／本番／Layer3は未成立。

2026-09-06前回（具体的な実行済み行動の対象句／candidate30）：既存Human Receptionで、同じsourceで実行済みと確認された本人の行動の完全節を「〜したこと」等の対象句として実現し、sole author・body-only構文witness・独立inverseの照合をそろえた。意味選択・Move・source内容・full replay・context等の義務は保持。固定100はdirect100／124／73-27、フォロー52件のみ変更、残48件とフォロー以外の全100保存項目は同一。test修正後の再生成も全100同一。最終230検査226成功／既存4失敗、新規失敗0。華恋が原入力全フィールド・両層全100を読みNOT_CLEAR。分類語の一部は解消したが、長い再掲・定型的な締め・補助行動偏重・負担／未完／混合状態は残件。詳細は02／06とruntime handoffのcandidate30末尾。商品確認準備／ready／採用／merge／本番／Layer3は未成立。

2026-09-06追記（診断29、runtimeはcandidate28を維持）：未完contextの有限化案は、既存の元fragment照合で具体的候補が拒否され、抽象的なrecoveryへ退くため不採用とした。分類的な対象句についても、referent解決・sole author・独立body照合にまたがる対応を特定した。runtime採用差分0、全100／225検査の今回再実行なし。candidate28の前回実測とNOT_CLEARを保持し、継承承認内の改修は未完で継続する。詳細は06と既存runtime handoffの診断29末尾。新たな承認待ち／全体STOP／商品改善の成立とはしない。

2026-09-06前回（対比の対象節と丁寧な背景節の名詞化／candidate28）：既存Human Receptionで、選択済みcontrastの対象節だけを有限化し、丁寧な背景節を原文のまま名詞化した。引用を含むsource fieldと言いかけは有限化を見送る。意味核・関係・対象順位・Move・選択inputは変更しない。固定100はdirect100、Move／expression／binding124、外側73/27。フォロー1件だけが変わり、残99件は全保存項目同一。全225検査221成功／既存4失敗、新規失敗0・未実行0。華恋が原入力全フィールド・両層本文の全100を読みNOT_CLEAR。長い再掲・分類的な対象句・定型的な締め、負担／未完／混合状態の選択は残件。商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

Current implementation rule owner:

- [Final Technical Design §0.3](../designs/cmee/Cocolon_MeaningExperienceEngine_V1_FinalTechnicalDesign_ProReviewApplied_20260815.md#03-三大中核構造及びcmee実装作業の絶対定義)
- [EmlisAI商品中核の後回しとCMEE Product Read失敗](../audits/emlis_ai/Cocolon_EmlisAI_ProductNeglect_and_CMEE_ProductReadFailure_20260816.md)

Mashの2026-08-16明示指示により、三大中核構造及びCMEEの実装作業は、既存core quality
contractの未達exact1以上を、before / afterのactual user-visible product artifactで非0に改善する
同一bounded unitだけである。CMEE内部の構造、test、proof、traceまたはsafety精度ではなく、
EmlisAI / Piece / 分析構造のactual product artifactに現れた改善だけを対象とする。

consumer core、unchanged input / fixture、before artifact、未達quality criterion、product-causal source、
after artifactを作業開始前に固定できない場合は開始しない。必要なtechnical stepは同じunit内の
従属制約とし、単独stage、Gate、成果またはcreditへ分割しない。新しいchecker、Gate、score、
Receipt、authority familyまたはproof systemは作らない。

KarenはMashへ提示する前にactual bodyを全件読み、復唱、label置換、template、generic Reception、
集合反復、深さ不足その他の明白な低品質が残る候補をMashへ戻さない。商品本文が補助経路へ
投入した精度・検証密度を上回った後だけbefore / after resultをMashへ提示する。Karen、model、
subagentはhuman PASSを自己attestせず、Mashの確認前は成果、product creditまたはacceptanceとして
確定しない。

## 1. Product-first derivation

CMEEが支えるproduct job exact3:

1. EmlisAI: current threadを中心にLayer 1「見えたこと」とLayer 2「Emlisから」を返し、各roundで必要な場合だけ一点を問い、回答分だけ観測を深める。Plus／Premiumは条件成立時だけLayer 3「記録の線」を加える。
2. Piece: 本人の意味を、他者が単独で受け取れるcanonical textと画像artifactへ変え、actual recipient-visible routeへ届ける。
3. 分析構造: 蓄積入力から現在の自己構造routeを根拠付きtext + graphで形にし、観測と分離したSELF_ONLY IF routeを扱う。external retentionはfuture HOLDとする。

必要な共通flow:

    user-owned source
      -> source roles and evidence
      -> provisional grounded meaning
      -> core-owned product intent
      -> experience / artifact plan
      -> text, visual card, map, route
      -> positive source / meaning trace
      -> machine verification
      -> core-specific human Product Read

## 2. CMEEの位置づけ

CMEEはengineering上first-classのshared technical coreである。
ただし独立したuser-facing purpose、release、acceptanceを持たないため、商品構造上の第四中核ではない。

CMEEは文章生成だけに限定しない。primary artifactはcoreごとに異なる。

| Core | Primary artifact |
|---|---|
| EmlisAI | observation／reception／clarification lifecycle |
| Piece | PieceArtifactSpec + derived RenderedPieceExport |
| Analysis | ObservedSelfStructureMap／IfScenarioCandidateSet（1–3 parallel simulations）／SavedRouteIntent |

## 3. CMEEが所有する責任

### 3.1 Source and evidence

- SourceEnvelope
- source role、version、owner、stage、privacy、lineage
- EvidenceGraph
- body-full private materialとbody-free public telemetryの分離
- cross-core source mixing rejection

### 3.2 Japanese meaning infrastructure

- predicate／argument attachment
- actor／referent
- lemma／inflection
- polarity、modality、temporal／topic scope
- relation endpoint／direction
- unknown、conflict、provenance、fail-close

これはlanguage-preservation infrastructureであり、人間理解の完成、本人の真実、隠れた原因を所有しない。

### 3.3 Plan and realization

- core-neutral artifact envelope
- SemanticDutyPlan／must-realize duty
- text／visual／graph projection plans
- plan-owned Japanese realization
- clause、particle、inflection、connective、sentence boundary
- candidate generation／comparison
- positive realization trace

### 3.4 Trust and improvement

- grounding、no-added-claim、no-mixing
- overclaim／diagnosis／unsupported future rejection
- Japanese coherence／non-template signals
- sentence／block／node／edgeからplan／meaning／sourceへのtrace
- body-free quality report
- causal localization、batch／version diff
- release／migration／incident時だけのOptional Reproducibility Capsule

## 4. CMEEが所有しない責任

各product coreへ残すもの:

- allowed sourceとsource eligibility
- 何を観測／表現／主張するか
- claim selection、attention、depth
- tone、voice、format、visible hierarchy
- core-specific artifact lifecycle
- API、DB、RN、public route
- human Product Read、actual device read、product acceptance

CMEEは一つの共通voice、万能template、core横断body reuseを作らない。

## 5. User meaning sovereignty

ユーザー本人が、自分の言葉の意味を最終的に確定できる主体である。

CMEEの内部graphは:

- source-bound
- provisional
- product-scoped
- correctable
- unknown-capable

であり、本人の絶対的真実ではない。

user-confirmed、user-corrected、unknown、hypothesisのlineageを分け、original sourceを書き換えない。


上記のPhase 0 / P0 / P0-R1とproduct-quality delta 0のstand-alone L3-R / L3-Iは全て
`RETIRED_HISTORICAL_NONREUSABLE`である。historical bodyとresultは削除・改変せず証拠として保持するが、
current prerequisite、next Gate、reusable authorityまたはimplementation creditにしない。別executor、別provider、
別model、rename、類似preflightまたはnew approvalによる復活は0である。

Candidate selectionはhard validity constraintsを先に適用し、有効候補の中で意味保持をnaturalness、shortness、appearance、machine score、resource costより先に置く。
faithfulなrouteが比例的scopeで作れない場合、安価なmeaning-loss candidateを選ばずSTOP／redesignする。

## 6. Logical architecture

    Core Source Adapter
      -> SourceEnvelope
      -> Japanese Structure Candidate Provider
      -> independent Attachment Admission Assessor
      -> GroundedMeaningGraph
      -> Core Product Intent Compiler
      -> ExperiencePlan / ArtifactPlan
      -> Realization Candidate Set
      -> Positive Trace + Guard Pipeline
      -> GenerationArtifactBundle
      -> Core Lifecycle Adapter

GenerationArtifactBundle minimum identity:

- artifact_id
- artifact_version
- artifact_kind
- core_id
- product_job
- epistemic_partition
- source commitments
- semantic_graph_ref
- experience_plan_ref
- primary artifact
- companion artifacts
- realization trace
- quality report
- parent／projection lineage
- bundle status = generated／limited（visible artifactあり）

Non-generated resultとquestion stateはouter `EngineOutcome`が所有する。

- outcome status = generated／question_pending／limited／rejected／unavailable／separate_safety
- rejected／unavailable／separate_safetyはempty primary artifactを作らない

## 7. Current actual shared subsystem

Current mashos-apiにはcocolon_text_generation_coreが存在する。

| Responsibility | Path | Actual role |
|---|---|---|
| shared types | ai/services/ai_inference/cocolon_text_generation_core/types.py | SHARED_SUBSYSTEM |
| evidence | ai/services/ai_inference/cocolon_text_generation_core/evidence.py | SHARED_SUBSYSTEM |
| phrase units | ai/services/ai_inference/cocolon_text_generation_core/phrase_units.py | SHARED_SUBSYSTEM |
| sentence plan | ai/services/ai_inference/cocolon_text_generation_core/sentence_plan.py | SHARED_SUBSYSTEM |
| composer | ai/services/ai_inference/cocolon_text_generation_core/composer.py | caller-supplied candidate validator |
| result／policies | ai/services/ai_inference/cocolon_text_generation_core/result.py、ai/services/ai_inference/cocolon_text_generation_core/policies.py | SHARED_SUBSYSTEM |
| guards | ai/services/ai_inference/cocolon_text_generation_core/guards/ | grounding、coherence、must-keep、overclaim、template echo |
| adapters | ai/services/ai_inference/cocolon_text_generation_core/adapters/emlis_observation_composer.py、ai/services/ai_inference/cocolon_text_generation_core/adapters/piece_composer.py、ai/services/ai_inference/cocolon_text_generation_core/adapters/analysis_composer.py | current guard adapters |
| boundary test | ai/tests/test_cocolon_text_generation_core_boundary.py | exact3 output boundary |

CoreTextComposerはcandidateを生成せず、missing candidateをfail-closeする。
これはCMEEの再利用subsystem候補であり、CMEE全体またはJapanese meaning authorityではない。

adapter lifecycleを混同しない。

- Emlis adapterはcaller-supplied candidateを検査するlimited-composer接続であり、CMEE observation generation ownerではない。
- Piece / Analysis adapterはevidence / supplied-candidate guard boundaryのskeletonで、future V2 Pieceまたはevidence-bound Analysis routeへ未接続である。
- exact3 adapterが存在しても、三中核CMEE implementation、Piece V2 activation、Analysis observed / IF graph authorityが成立したことにはならない。

## 8. Exactly one host recommendation

Final design candidateの推奨route:

    CMEE_V1A_OUTER_HOST_STRANGLER_ROUTE_V1

同じmashos-api process内に、outer hostとして次を設計候補とする。

    ai/services/ai_inference/cocolon_meaning_experience_engine/

このhostはmashos-api Draft PR #3でdisabled verticalとして既にmaterializeされ、current Product Read failed beforeに含まれる。
ここでのfuture設計対象はpackage新設ではなく、商品品質correctionとproduction / cutover境界である。
空package、typesだけ、adapterだけを成果にしない。別Mash承認後のcorrectionはEmlis observationの
sourceからactual surface／Reception／human readまでを一巡し、商品品質を非0改善する同一unitでなければならない。

Current cocolon_text_generation_coreは初期段階でdownstream candidate validation／common guard subsystemとして保持する。
PR #2のCycle001 recovery builderをCMEE wrapperまたはhostへ昇格しない。

cutover時:

- CMEE callable／runner ingress exact1
- old direct active ingress exact0
- parallel engine／fallback／mirror route 0
- old codeの後続除去は、既にunreachable／reference-onlyとなったものだけ

outer host、callable、import ingress、meaning provider、exact change pathsは、actual product artifactを改善する
最初のbounded implementation unit内で必要な範囲だけ固定する。同一unitでactual improvementまで
到達できない場合は開始せず、Phase 0 / P0または類似の先行作業へ分割しない。

## 9. Current PR #2／G0–G10／CQIF disposition

### mashos-api Draft PR #2

- private／experimental Cycle001 WIP
- runtime_connected false
- CMEE hostではない
- reusable source／evidence／plan knowledgeはsymbol単位で再評価する
- 5900行級recovery builderを丸ごとwrapしない

### G0–G10 assets

KEEP／EXTRACT:

- source lineage
- semantic evidence
- plan-owned realization
- causal RED／GREEN
- human Product Read separation
- batch evaluationの最小責任
- privacy／body-free telemetry

OPTIONAL CAPSULE:

- environment fingerprint
- artifact／hash／transport／epoch／recovery
- release candidate、migration、重大incident、forensic／security時だけ

RETIRE FROM DAILY AUTHORITY:

- inspector／scanner／harness常時運用
- per-step SHA authority chain
- mandatory runtime identity
- controller／FD proof
- transport proofをproduct validityにする経路
- technical GREENを進捗代替にする経路
- duplicate Receipt／Result／Handoff／Plan／snapshot

### CQIF

Cocolon_Quality_Intelligence_Foundation_CrossCore_ApplicationPlan_20260814.mdはnon-normative proposalである。
CMEEが推奨top-level architectureをsupersedeし、CQIFはquality plane／asset recoveryのhistorical design sourceとして保持する。並列active ownerにしない。

## 10. Current design owner

Full design candidate:

[Cocolon_MeaningExperienceEngine_V1_FinalTechnicalDesign_ProReviewApplied_20260815.md](../designs/cmee/Cocolon_MeaningExperienceEngine_V1_FinalTechnicalDesign_ProReviewApplied_20260815.md)

Detailed implementation design suite:

[CMEE V1 詳細設計 — Read First](../designs/cmee/v1/00_read_first.md)

current detailed children:

1. `01_shared_kernel_and_runtime_contracts.md`
2. `02_emlis_v1a_detailed_design.md`
3. `03_piece_v1c_detailed_design.md`
4. `04_analysis_v1d_v1e_detailed_design.md`
5. `05_json_schema_and_versioning.md`
6. `06_implementation_order_migration_and_verification.md`

historical functional companion／Pro-Ultra integration sourceの次のexact3はcurrent treeに存在せず、Git history上のpredecessorである。current ownerとして読まない。

1. `v1/karen_derived/00_read_first.md`
2. `v1/karen_derived/01_emlis_observation_and_reception.md`
3. `Cocolon_CMEE_Stage1_ProUltra_KarenDerivedFunctional_FinalTechnicalDesign_20260822.md`

統合後のcurrent商品契約は`v1/02_emlis_v1a_detailed_design.md` latest §35、実行順は`v1/06_implementation_order_migration_and_verification.md` latest §86が所有する。parallel functional／technical canonicalを復活させない。

Lifecycle:

    FINAL_TECHNICAL_DESIGN_CURRENT
    disabled implementation = IMPLEMENTED_NOT_ACCEPTED
    IM10 = NON_PASS
    follow-primary correction route = APPROVED_NOT_STARTED
    production / test / dependency / DB / API / RN effect 0
    Cycle001 restart effect 0

このcurrent structure map、full design、detail suiteのmerge自体は実装承認または商品品質向上にならない。
historical L3-R / P0 / P0-R1 bodyは実行権限を生成せず、standalone L3-Iもcurrent prerequisiteではない。
次の実装はFinal Technical Design §0.3とcanonical 02 §35／06 §86に合致するactual product-quality unitに限定し、新しいsessionのMash明示開始指示なしに開始しない。

### 10.1 Step 10 final integrated contract

このcurrent structure ownerは、正式review済みの次のidentityを既存設計群へ同期する。

    DOCUMENT_ID = CMEE_STEP10_ULTRA_FINAL_INTEGRATED_REVISION_PROPOSAL_20260821_V2
    DESIGN_IDENTITY = CMEE_THREE_CORE_INTEGRATED_DESIGN_20260821
    FORMAL_PRO_REVIEW = CONSUMED_EXACTLY_ONCE
    SECOND_PRO_REVIEW = false

#### EmlisAI thread／plan／layer

- original input、各supplemental answer、question、Layer 1／2／3を同一input-history threadへ順序付きで接続する。ただしuser-owned sourceとderived artifactは別role／version／round lineageであり、derived artifactを本人sourceへ昇格させない。
- Freeはcurrent thread only、Plusはeligible owned historyを加える。Premiumはさらに根拠付き・暫定的・修正可能な「ユーザー固有の解釈フレーム」と許可済み本人contextをplan／purpose境界内で使う。
- question budgetはFree／Plusがthread全体で0..1、Premiumが逐次0..3である。各roundでLayer 1／2を先に返し、重要unknown、本人の続行、残budgetが全て成立する場合だけquestion exact1を出す。
- P6 Structure Insightはcurrent input内の構造気づきとして全planのLayer 1へ置く。P5 User Label Connectionはeligible historyとのcontinuityとしてPlus／Premiumの条件付きLayer 3 0..1へ置く。

#### Piece／Analysis

- PieceはFree fixed short_essay、Plus auto eligible exact3、Premium eligible user selection exact3とし、plan間で意味保持・文章品質を落とさない。preview／saveは中間状態であり、actual recipient-visible route exact1以上で他者が単独受領できることをfinal acceptanceへ含める。exact channelはHOLDである。
- AnalysisはFree latest-only、Plusはartifact history + comparison、PremiumはPlus範囲に加えて別承認後のV1-E／SavedRouteIntentを扱う。canonical identityを共有するtext + graphを返し、IF routeはSELF_ONLY、explicit selection、unranked 1..3とする。health／medical IFおよびother-person intent／reaction／relationship outcome IFは対象外である。
- Analysis external retention／sharing／Nexus、exact format／renderer／storageはfuture HOLDであり、初期mandatory exportやPiece完了の無条件gateにしない。

#### shared boundary／remaining responsibility

- cross-coreでsemantic source候補にできるのは、original、supplemental answer、許可済み本人contextだけである。Analysisはsupplemental answerをoriginal recordに従属する補足根拠として利用できるが、Pieceは本人の明示opt-inがある場合だけ利用できる。Emlis本文、Piece生成本文、Analysis推定／IFを他coreの本人sourceにしない。
- current target順はEmlis vertical exact3、Piece、Analysis observed、Analysis IFである。残るlogical responsibilityはNB-F01..NB-F10 exact10であり、詳細ownerは[CMEE V1 Implementation Order / Migration / Verification](../designs/cmee/v1/06_implementation_order_migration_and_verification.md)が持つ。
- plan、capability、context、user model、history search、P5、P6等はADAPT_AND_INHERIT候補である。generic fixed visible body、old Q&A、presentation-oriented map、hidden PDF helperをtarget artifactとしてREUSE_AS_ISしない。

今回のStep 10はexisting exact14へのdocumentation reflectionだけであり、code、test、runtime、dependency、DB、API、RN、activation、Cycle001、Product Read effectは0である。

## 11. Implementation order

1. Phase 0 / P0 / P0-R1とproduct-delta-0 standalone L3-R / L3-Iは歴史証拠としてのみ保持し、current routeから退役。
2. target vertical順はEmlis Layer 1／2、Emlis question／refined Layer 1／2、Emlis Plus／Premium Layer 3、Piece text + visual + recipient route、Analysis observed text + graph、Analysis SELF_ONLY IFである。
3. 各verticalはconsumer core exact1のactual product artifactを非0に改善するone bounded implementation unit exact1として別のMash承認を得る。前verticalのmachine GREENだけで自動進行しない。
4. source / provider / dependency / resource / test / runner / privacy / Safetyは、同一unitでactual resultまで届けるための必要最小な従属制約としてだけ扱う。
5. Karenがunchanged input / fixtureのbefore / after actual bodyを全件pre-screenし、明白な低品質が残る場合はMashへ提示せず、同一unit内で商品本文の原因を修正する。
6. 商品artifactの品質が補助経路へ投入した精度・検証密度を上回った後だけMashへbefore / after resultを提示する。
7. Mashの確認後だけ商品品質向上、成果またはproduct creditを確定する。Karen / model / subagentはhuman PASSを自己attestしない。
8. 確認後もCycle001、production cutover、次verticalまたは次unitへ自動進行しない。

## 12. Anti-bloat boundaries

新しいshared componentは、人間用のwork説明として次を全て示す。

1. actual core consumer
2. three-core quality criterion
3. observed product failure／acceptance gap
4. output／artifactを変える因果
5. next actual run／Product Read
6. stop／retire condition
7. duplicate ownerがないこと

これを新しいruntime Gate、checker、schema、Receipt、dashboardへしない。

さらに:

- new production symbolのcriterion mapping 100%
- orphan module／metric／field 0
- shared-only implementation packet 0
- foundation-only packetをProduct Readなしで連続させない
- active duplicate owner 0
- formal shared APIはsecond actual consumer前にfreezeしない
- Emlis-only providerをthree-core universal truthへ昇格しない
- external network／storage write 0 default
- API／DB／RN／public route effect 0 default
- actual before / after artifactの品質delta 0なら作業、成果、technical creditとして閉じない
- product-delta-0のcorrection、preflight、proofまたは測定を次の独立unitへ送らない

規模の大小ではなく、三商品のactual artifactに非0の品質向上を出さない実装行動を全て禁止する。

## 13. Historical predecessor gaps snapshot

本節はDraft PR #3 head `106a1b8c92e808d15e88ce4f56c6300568d93e9f`時点のappend-only snapshotであり、current owner判定に使用しない。current stateは本file latest §31を優先する。

1. CMEEによるactual three-core product artifactのMash-confirmed品質向上は未成立。
2. mashos-api Draft PR #3 head `106a1b8c92e808d15e88ce4f56c6300568d93e9f`には、disabled CMEE Stage 1 verticalが実在し、47 tests PASS、unchanged exact8 8/8 `GENERATED`、structural trace 8/8まで成立している。
3. current verticalのMash Product Readはpending、candidate ready false、source-owner contract complete false、Product / full-I1 / Cycle001 / production credit 0である。historical predecessorのProduct Read FAILをcurrent candidateのverdictへ転用しない。現在の不足は入力固有のwhole-input observation、Emlis固有subjectivity、自然さ、非template性、読まれた感を含むactual artifactの商品品質確認である。
4. current text coreとPR #2 assetのsymbol-level dispositionは、direct product unitに必要なsymbolだけ同一unit内で行う。別作業へしない。
5. Cycle001は`FORMAL_LEXICAL_AUTHORITY_UNRESOLVED`で停止中だが、このblockerの証明強化をproduct-delta-0の独立作業へしない。
6. runtime correction authorityは0。別のMash明示的なimplementation開始指示がある場合だけ、fresh unchanged exact8 beforeを固定するone bounded actual Emlis Stage 1 product-quality unitを開始できる。
7. Step 10で設計したinput-history thread、plan別question、P5／P6 product integration、Piece recipient route、Analysis text + graph／SELF_ONLY IFは未実装である。external retentionはfuture HOLDである。
8. actual asset migrationを反映しても、remaining responsibilityはNB-F01..NB-F10 exact10であり、design同期をruntime readinessへ変換しない。

## 14. History and design pointers

- full CMEE final technical design candidate
- Final Technical Design §0.3 absolute implementation rule
- Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_ProductNeglect_and_CMEE_ProductReadFailure_20260816.md
- CMEE V1 detailed implementation design suite under Cocolon_前提資料/designs/cmee/v1/
- Cocolon_前提資料/Cocolon_Quality_Intelligence_Foundation_CrossCore_ApplicationPlan_20260814.md
- Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_安全装置全履歴_20260701_20260813.md
- Cocolon_前提資料/audits/emlis_ai/Cocolon_Cycle001_PostG2_SystemArchitecture_Reusability_Audit_20260814.md
- existing cocolon_text_generation_core and its boundary test
- mashos-api Draft PR #2 as experimental asset／failure knowledge

## 15. Map update triggers

次を変更するworkは、このfileを同じwrite unitで更新する。

- CMEE host／package／callable／runner ingress
- Japanese meaning provider／dependency／resource boundary
- common protocol／artifact identity
- Emlis／Piece／Analysis adapter connection
- current text core／PR #2／G0–G10 asset disposition
- active owner cutover／retirement
- implementation phase／proof state
- CMEEのauthority boundaryまたはanti-bloat boundary
- absolute product-quality work boundary

内部logicのみで構造が不変ならSTRUCTURE_MAP_DELTA_NONEと理由を記す。

## 16. Historical verified refs

以下は継承完了前の履歴refである。current runtime evidenceは本file latest §31を使用する。

    Cocolon main
      de9c3d985053bbaaa7fc0d396e688cc2097ece40

    Cocolon Draft PR #29
      0854e21f92f841fd2cfdcef08b9e3117fc93f96a

    Cocolon Draft PR #30 current work preimage
      986dbb6b1a0e5be54cf5776e4402bf369ec26887

    mashos-api main
      a8ca4ddf7b7ae76bf7b3d73e74e3a5808d623428

    mashos-api Draft PR #2
      958c1b53f5b5894691e0b10e2d991fb8236d9f6f

    mashos-api Draft PR #3 historical snapshot
      106a1b8c92e808d15e88ce4f56c6300568d93e9f

次回はfresh refと実fileを再確認する。

## 20. CMEE current structure 更新 — Stage 1（2026-08-22）

- code lineage: `MassyuRed/mashos-api` Draft PR #3 / `106a1b8c92e808d15e88ce4f56c6300568d93e9f`
- current implemented slice: `TK-01 -> NB-F01`。
- input bundle -> evidence resolver -> grounded plan -> meaning graph / experience plan -> two-layer artifact のvertical sliceをdisabled状態で実装。
- safety は独立経路。experiencer / time / negation が不明確な入力はfail closed。
- material unknown は `LIMITED` と可視 UNKNOWN、unknown 0 は `GENERATED`。いずれもautomatic progression false。
- exact8 8/8 GENERATED、structural trace 8/8、47 tests PASS。
- 既知MINOR: メタ入力prefix（`例えば…` / `Q:` 等）の表記差は未収録。
- Product readの最終authorityはMash。Product PASS、candidate ready、activation、production effectはまだ0/false。
- 次の許可対象はProduct確認のみであり、第2段階は未着手。

## 21. CMEE current structure 更新 — 華恋由来Stage 1 functional correction（2026-08-23）

本sectionはStage 1 design / next-boundaryについて§20よりfreshであり、§20のhistorical 2026-08-22 stateと衝突する場合はこちらを優先する。

Canonical working ownerはCocolon Draft PR #30である。System Context V1のPR #37は管理entryとしてfreezeを維持し、本correctionを重複反映しない。

owner delta:

```text
functional companion canonical candidate = exact2
  designs/cmee/v1/karen_derived/00_read_first.md
  designs/cmee/v1/karen_derived/01_emlis_observation_and_reception.md

technical integration source = exact1 NONCANONICAL
  designs/cmee/Cocolon_CMEE_Stage1_ProUltra_KarenDerivedFunctional_FinalTechnicalDesign_20260822.md

technical canonical owners retained:
  designs/cmee/v1/01 / 02 / 05 / 06
```

functional delta:

1. Observation depthとSubjective depthを独立にし、FOCUSED / LAYERED / DENSEを別々に決める。
2. FOCUSED Layer 2 exact1を正常成立にし、genericな二文目を足さない。
3. `AffectIntensity`をuser emotion strengthから直接決めず、response materiality / relational distance / care constraintから決める。
4. `DISCOMFORT`を出来事 / value conflict / promotion riskへbindし、ユーザー本人 / 人格へ向けない。
5. Emlis subjectivityをrequest-local / stateless response stateへ限定し、persistent emotion / hidden state / autobiography / cross-request affectを0にする。
6. semantic InterpretationCandidatePoolとsame-plan surface `RealizationCandidateSet(max2)`を分離し、automatic retry / legacy fallbackを0にする。
7. existing `GroundedHumanReceptionPlan`のopportunity / move / stance / speaker / reference / safety資産をREUSE / TRANSFORMし、finished surface ownerだけをretireする。
8. Free=current input only。Plus / Premiumのowned historyはentitlement / source admission境界を通し、current Stage 1 unitのPremium runtime effectは0にする。

次のimplementationは別の長いdesign / review projectにしない。fresh preimage、exact changed paths、新規file exact1、legacy owner停止点、comparator delta、unchanged exact8、tests、actual after、華恋pre-screen、Mash Product Read、STOPを短いexecution envelopeへ固定し、一つのbounded Stage 1 product correctionとして進める。

今回のeffectはCocolon docs / routing / current structure mapだけである。runtime、test、runner、API、DB、RN、production、Cycle、question、Layer 3、Piece、Analysis effectは0。Mashのimplementation開始指示前は進めず、全段階で`automatic_progression=false`を維持する。

## 22. CMEE current structure 更新 — Stage 1 Step 7 correction（2026-08-23）

本sectionはStage 1 correctionのcurrent working stateについて§20 / §21よりfreshである。mashos-api Draft PR #3のdisabled Emlis verticalだけがimplementation ownerであり、shared CMEE production owner、three-core共通API、provider、dependency、source admissionを新設しない。

current owner / boundary:

```text
response compiler = compile_stage1_response / private disabled exact1
finite language policy = cocolon.emlis.stage1.microgrammar.v2
canonical inventory owners = runtime + canonical 02 §25.1 + canonical 05 §23.1
production engine route effect = 0
public serializer / API / DB / RN / persistence effect = 0
provider / source / dependency expansion = 0
Piece / Analysis / question / Layer 3 effect = 0
private body / digest / locator GitHub publication = 0
```

最初のStep 7 pre-screenで共通surface原因を確認したため、Step 2–4へ戻してprovider / source / allowlist拡張0のsame-scope v2 correctionを行った。fresh Step 5は7/7、Step 6はcontracts 70/70 + vertical 41/41 = 111/111で、all-variant quote seal、forged three-pair fail-closed、typed source-shape parser tableも通過した。formal V10 Step 7はpairwise 28/28と独立set-level review 2/2を通過した。case / pairwiseのMajor / Blocker 0、明白な低品質0/8、source fidelity 8/8、duplicate / forbidden 0、SX07重点全PASSであり、case minorはnonblockingである。通過後もcandidateはdisabledのままであり、Product PASS、activation、production、Cycle001、full-I1 creditへ自動進行しない。

```text
formal_step7_revision = V10
v2_inventory_tuple_bytes_sha256 = 44 / 16695 / dc4e1e5ef8026d5577698f375e305db7886f57096c69e6e6a0b99bfe1f26de8a
step5_atomic_proof_rerun = 7 / 7 PASS
step6_full_regression_rerun = 111 / 111 PASS
step6_quote_and_parser_regression = PASS
step7_pairwise_pre_screen = 28 / 28 PASS
step7_independent_set_level_reviews = 2 / 2 PASS, each Blocker / Major 0 / 0
step7_case_major = 0
step7_pairwise_major_blocker = 0 / 0
obvious_low_quality_count = 0 / 8
source_fidelity = 8 / 8
duplicates / forbidden = 0 / 0
sx07_focused_conditions = ALL PASS
runner_candidate_ready = false
runner_product_read_eligible = false
mash_presentation_pre_screen_eligible = true
remote_exact_path_and_bytes_equality = PASS_VERIFIED_POST_PUSH
product_read_evaluated = false
product_pass = not_declared
product_technical_full_i1_cycle001_production_credit = 0
automatic_progression = false
```

## 23. CMEE current structure 更新 — Stage 1 additional correction design record（2026-08-24）

本sectionはcurrent Product verdictとfuture Stage 1 design routeについて§22よりfreshである。§22のv2 Step 7 machine / pre-screen receiptはhistorical factとして保持するが、Mashのactual本文判断によりproduct acceptanceは`FALSE`である。

```text
v2_product_read = EVALUATED_FAIL_QUALITY_INSUFFICIENT
v2_machine_green = HISTORICAL_TRUE
v2_candidate_ready = false
additional_correction_final_body = PRO_CONFIRMED_NONCANONICAL_INTEGRATION_SOURCE
additional_correction_implementation = NOT_APPROVED_NOT_STARTED
current_authorized_next_work = NONE_PENDING_MASH_LEVEL3_IMPLEMENTATION_DECISION
production / API / DB / RN / persistence / provider / dependency effect = 0
automatic_progression = false
```

design record:
[Cocolon CMEE Stage 1 Additional Correction — Ultra Final Technical Body and Joint Recommendation](../designs/cmee/Cocolon_CMEE_Stage1_AdditionalCorrection_UltraFinalTechnicalBodyAndJointRecommendation_20260824.md)

canonical ownerはfunctional=`v1/karen_derived/01`、technical=`v1/02`、schema / identity=`v1/05`、implementation order=`v1/06`、shared S8/S9=`v1/01`のままである。new final bodyはparallel canonicalではなく、canonical 06 §30から§13へrouteするLEVEL_3 implementation candidateである。System Context PR #37はnavigation-only / frozenのまま重複反映しない。

## 24. Current Route A-only authority（2026-08-25 Mash決定）

Mashのcurrent明示指示により、CMEE Stage 1のcurrent/future language routeはproviderless Route A exact1だけである。外部生成AI、external generative composer、remote model/provider、current input本文またはsemantic projectionの外部送信、network call、provider dependency、fallback、external costを禁止する。名称変更、別packet、別operator、別providerまたはfresh approvalで代替routeを復活させない。

今回の決定は外部route撤去とroute-neutral source/owner contractへの改名だけを承認する。第三generic correction、counter reset、同じStep 3の再実行、Step 4、formal Product Read、ready、merge、productionは承認しない。Route Aでceilingまたはreturn budget exhaustionとなった場合は、そのterminalで停止する。

```text
DECISION_ID = COCOLON_CMEE_STAGE1_ROUTE_A_ONLY_EXTERNAL_AI_PROHIBITION_20260825
DECISION_OWNER = MASH
SOLE_CURRENT_AND_FUTURE_ROUTE = ROUTE_A_PROVIDERLESS_GROUNDED_DISCOURSE_COMPOSER
EXTERNAL_GENERATIVE_AI = PROHIBITED
EXTERNAL_COMPOSER_OR_REMOTE_MODEL_PROVIDER = PROHIBITED
CURRENT_INPUT_OR_SEMANTIC_PROJECTION_EXTERNAL_SEND = 0
NETWORK_CALL / NEW_PROVIDER_DEPENDENCY / FALLBACK / EXTERNAL_COST = 0 / 0 / 0 / 0
ALTERNATIVE_ROUTE_CURRENT_AUTHORITY / FUTURE_TRIGGER / REACTIVATION = 0 / 0 / 0
EXTERNAL_OPERATOR = NOT_APPLICABLE
COMMON_DEFECT_RETURN_COUNT = 2/2_UNCHANGED
EARLY_ACTUAL_STATUS = NOT_RUN
STEP3 = COMMON_DEFECT_RETURN_BUDGET_EXHAUSTED_STOP
THIRD_GENERIC_CORRECTION / COUNTER_RESET / STEP3_RERUN / STEP4 = 0 / 0 / 0 / 0
CURRENT_AUTHORIZED_NEXT_IMPLEMENTATION = NONE
ONLY_POSSIBLE_FUTURE_CLASS = FRESH_LEVEL3_ROUTE_A_PROVIDERLESS_ONLY
PRIMARY_OUTCOME = ADMINISTRATIVE_ONLY
PRODUCT_CREDIT / TECHNICAL_CREDIT = 0 / 0
AUTOMATIC_PROGRESSION = false
```

## 25. Route A typed Japanese case-frame realizer v2 final design（2026-08-27 Mash最終承認）

§24のRoute A-only境界、§62相当のpredecessor terminal、counter 2/2を保持したまま、Mashはfresh sibling successor design exact1を最終承認した。corrected V2へPro delta CLEARが出たとは扱わない。

design record:
[Route A Typed Japanese Case-Frame Realizer v2 — Final Technical Design and Implementation Order](../designs/cmee/Cocolon_CMEE_Stage1_RouteA_TypedJapaneseCaseFrameRealizerV2_UltraFinalTechnicalDesignAndImplementationOrder_20260827.md)

    FINAL_DOCUMENT_ID = CMEE_STAGE1_ROUTE_A_TYPED_JAPANESE_CASE_FRAME_REALIZER_V2_ULTRA_FINAL_TECHNICAL_DESIGN_AND_IMPLEMENTATION_ORDER_20260827
    SOURCE_CORRECTED_V2_SHA256 = 4c71c49577e4e95cbc735eafeacc301cabcc4b2c8d3dc4544006dcdd56a9b0de
    FINAL_DOCUMENT_SHA256 = da20918280ccb4bcaba7ee112dca454e447fdcfb6432891e3c7437d29b311cbd
    MASH_DECISION_ID = COCOLON_CMEE_ROUTE_A_V2_FINAL_DESIGN_AND_SESSION_ORDER_APPROVAL_20260827
    SESSION_SAFE_ORDER / SHA256 = I00_I14_EXACT15 / 0d6fb8cb123669d37d4a6801225f9995ea6ff3765900c6fb460e7592f1bba7b6
    PRO_DELTA_FINAL_CHECK / READ / REREAD = NOT_RUN / 0 / 0
    PRO_VERIFIED_CURRENT_BODY_CLEAR = false
    DESIGN_APPROVAL = COMPLETE
    IMPLEMENTATION_EXECUTION = NOT_STARTED
    CURRENT_AUTHORIZED_NEXT_STEP = I00_AFTER_FRESH_EXPLICIT_STEP_START
    PREDECESSOR_COUNTER = 2_OF_2_IMMUTABLE
    STEP_4_1 / PRODUCT_PASS / ACTIVATION = 0 / 0 / 0
    AUTOMATIC_PROGRESSION = false

Step 0–14は一つのbounded product-quality unitのsession checkpointで、独立product outcomeではない。各Stepはruntime→Cocolonのremote postverify後にだけsession-switch-safeとなり、次StepはMashのfresh explicit startを必要とする。retained inputはsuccessor early exact1へ限定rebind済みだが、Step 6より前の利用0、run／retry／rerunは1／0／0である。

今回のeffectはCocolon docs exact4だけである。runtime、source、test、runner、API、DB、RN、persistence、private generation、activation、production effectは0。System Context v1はnavigation-onlyのため変更しない。

## 26. Emlis input-specific meaning decision final design candidate（2026-08-28）

§25のRoute A typed Japanese case-frame realizer v2は、決定済みmeaningを自然な日本語へ写すdownstream sole ownerとして保持する。§79相当のfresh sibling terminal、Pro `COMMON_DEFECT`、candidate acceptance false、counter 2/2を履歴として変更しない。

Pro最終商品レビューはUltra修正版の前回必須修正10/10を確認して`PASS`とし、残るtechnical handoff exact1をclosed contractとstatus更新だけで閉じれば追加Pro商品レビューは不要とした。今回のfinal design candidateは、Foreground Scopeを第二selectorにしないclosed derivation、whole-reading consequence closed exact7、`SubjectiveDepthClass`、IM00–IM10 exact11を所有する。

design record:
[Emlis Input-Specific Meaning Decision — Final Technical Design and Implementation Order](../designs/cmee/Cocolon_CMEE_Stage1_Emlis_InputSpecificMeaningDecision_KarenDesigned_FinalTechnicalDesignAndImplementationOrder_20260828.md)

    FINAL_DOCUMENT_ID = Cocolon_CMEE_Stage1_Emlis_InputSpecificMeaningDecision_KarenDesigned_FinalTechnicalDesignAndImplementationOrder_20260828
    INTERMEDIATE_REVISION_SHA256 = 0bc64a78c2ce092dec1ca86fb91050402745c00ffaf1c2b198d2b83f5f0e1a51
    PRO_FINAL_PRODUCT_REVIEW_SHA256 = 7dbaf221244c840f376d49b978df4fdab375f1c4f7f7ff4cbcfc25be712d0cec
    FINAL_DOCUMENT_SHA256 = 9690c3f027608825406df7bd5d3b51cb6834b20e07e36bf837b1e309b2daef18
    PRO_FINAL_PRODUCT_REVIEW = PASS
    PREVIOUS_REQUIRED_CORRECTIONS = 10_OF_10_REFLECTED
    CANONICAL_ADOPTION = READY_FOR_MASH_DECISION
    REVISION_STATE = PRO_FINAL_PRODUCT_REVIEW_PASSED
    TECHNICAL_HANDOFF_REMAINING = EXACT0
    IMPLEMENTATION_ORDER = IM00_IM10_EXACT11
    IMPLEMENTATION_EXECUTION = NOT_STARTED
    CURRENT_AUTHORIZED_NEXT_STEP = NONE
    NEXT = FRESH_MASH_LEVEL_3_ROUTE_A_ONLY_DESIGN_ADOPTION_AND_IMPLEMENTATION_DECISION
    PRODUCT_READ / PRODUCT_CREDIT / TECHNICAL_CREDIT = 0 / 0 / 0
    ACTIVATION / I09 / PRODUCTION_EFFECT = 0 / 0 / 0
    AUTOMATIC_PROGRESSION = false

current boundary:

~~~text
UPSTREAM_MEANING_DESIGN_CANDIDATE
  = 2026-08-28 input-specific meaning decision final document

DOWNSTREAM_REALIZER_DESIGN_OWNER
  = 2026-08-27 Route A typed Japanese case-frame realizer v2

CURRENT_ACTUAL_RUNTIME_STRUCTURE
  = UNCHANGED

CURRENT_IMPLEMENTATION_AUTHORITY
  = EXACT0
~~~

今回のeffectはCocolon docs exact4だけである。actual Emlis runtime構造は未変更なので`current_structure/01_emlis_ai_current_structure.md`は変更しない。mashos-api、System Context PR #37、runtime source、test、runner、API、DB、RN、persistence、private generation、merge、activation、production effectは0である。

## 27. Emlis input-specific meaning decision — IM00 current implementation state（2026-08-28）

Mashのfresh Level 3 Route A providerless-only指示により、final design §17のIM00 exact1をmashos-api Draft PR #3へ実装した。runtime headは`2c607f001e3524de67c6c276d0140c1b8b464584`でremote postverify済み、changed pathsはcore-private `contracts.py`、contract test、body-free handoffのexact3である。

current actualへ追加された構造は次に限定される。

- 既存`SubjectiveDepthClass` exact3を再利用するForeground Scope contract。
- basis exact5、relation exact4、compatibility axis exact10、derivation state exact4とsource／Layer 1 bound validator。
- `MeaningReadingOperation` exact7のtyped seam。
- `WholeReadingConsequenceCode` exact7、content-bearing semantic signature、validation context、row validator。

IM00のmeaning-side validatorはtyped Grounded Viewをupstream trust boundaryとし、Reception、affect、style、temperature、subjective binding、visible line、surfaceを参照しない。focused＋identity`15/15`、boundary`5/5`、compileall／diff-checkはPASSである。

response pipelineのpre-meaning／allowed Reception envelope型分離とGrounded View→`derive_foreground_scope_closed()`実接続はまだない。compatible union／competing LIMITED／zero-object STOPはIM01、Required Difference issuerはIM02、operation applicabilityはIM03のownerである。このため`current_structure/01_emlis_ai_current_structure.md`、response、composition、runner、vertical、API、DB、RN、persistence、activation、productionは変更していない。

IM00はnonterminal checkpointでProduct／technical credit 0、full public regressionはIM07へdeferredである。依存順上の次はIM01で正しいが、`IM01_EXECUTION=NOT_STARTED`、fresh Mash explicit start必須、automatic progressionはfalseである。旧Route A v2 N3 identity、terminal、counter 2/2はimmutableのまま保持する。

## 28. Emlis input-specific meaning decision — IM01 authorized integration gate（2026-08-28）

Mashのfresh explicit authorityは、final design §17のIM01について、IM00のremote-postverified runtime／design headsをsole preimageとする統合修正とformal pytest exact1だけを許可する。authority前のlocal途中差分は完了credit 0で、failed diagnostic pytestはclosed/no-creditとする。

最初のformal launcherはrepository `ai` rootをisolated Pythonのimport pathから外した`COMMAND_CONSTRUCTION_ERROR`でcollection 0となった。Mashのfresh bounded mechanical repair authorityによりlauncherだけをexact1修復し、target／denominator／comparator／input identity／runtime不変の同じGateをexact1再実行した結果は`25 passed`でGREENである。

actualへ統合する責任は、response pipelineのpre-meaning grounded inputs／allowed Reception envelope型分離、typed Grounded View→`derive_foreground_scope_closed()`実接続、および新しい型に合わせた旧IM00 test fixture移行に限定する。このexact3をactual source／testへ統合し終える前のrepository-code test executionは0である。Foreground Scopeは許可basis exact5をtyped compatibility exact10でcanonical unionし、material competingは`LIMITED_COMPETING_MATERIAL_READINGS`、safe objectがある構造不足は`LIMITED_STRUCTURE_INSUFFICIENT`、safe foreground object exact0だけは`STRUCTURE_INSUFFICIENT_STOP`へ閉じる。Reception、affect、stance、style、temperature、subjective mode、surface、fixture、ID／hash／列挙順のbackflowは0である。

~~~text
CHECKPOINT_ID = CMEE_EMLIS_INPUT_SPECIFIC_MEANING_IM01_SCOPE_DERIVATION_20260828_V1
RUNTIME_PRE_HEAD = 2c607f001e3524de67c6c276d0140c1b8b464584_REMOTE_POSTVERIFIED
DESIGN_PRE_HEAD = ac1ccfce52374abad122cb6b82f99b0760c01d6f_REMOTE_POSTVERIFIED
PRIOR_DIAGNOSTIC_PYTEST = FAILED_CLOSED_NO_CREDIT
IM00_FIXTURE_MIGRATION_BEFORE_FORMAL_PYTEST = COMPLETE
POST_AUTHORITY_PREINTEGRATION_TEST_EXECUTION = 0
ORIGINAL_FORMAL_PYTEST_ALLOWED_INVOCATION / RETRY / RERUN = 1 / 0 / 0
ORIGINAL_FORMAL_PY308 PASS（新13件・11file、FAIL／SKIP0。71＋140＋97、既存warning1の再表示） = COMMAND_CONSTRUCTION_ERROR_COLLECTION_0_CLOSED_NO_CREDIT
BOUNDED_MECHANICAL_REPAIR_LAUNCHER / SAME_GATE_RERUN = 1 / 1
FORMAL_PYTEST_TERMINAL_RESULT = GREEN_PASS_25_OF_25_OWNED_BY_CANONICAL_06_SECTION_82
OTHER_REPOSITORY_CODE_EXECUTION = 0
WRITE_GATE = FORMAL_PYTEST_GREEN_SATISFIED
STEP_STATE = COMPLETE_NONTERMINAL_CHECKPOINT
PRODUCT_CREDIT / TECHNICAL_CREDIT = 0 / 0
PRODUCT_READ / CANDIDATE_ACCEPTANCE / IM02 / ACTIVATION / I09 / PRODUCTION = 0 / 0 / 0 / 0 / 0 / 0
FULL_PUBLIC_REGRESSION = DEFERRED_TO_IM07_NOT_CLAIMED_AT_IM01
AUTOMATIC_RETRY / AUTOMATIC_PROGRESSION = 0 / 0
NEXT_DEPENDENCY / CURRENT_AUTHORIZED_NEXT_IMPLEMENTATION = IM02 / NONE_AFTER_IM01
~~~

Required Difference、counterfactual mutation、WholeReadingConsequence actual issuerはIM02、reading operation applicabilityはIM03へ留保する。public API、DB、RN、persistence、provider、network inference、fallback、external cost、production activationへのeffectは0である。本authorityでIM02以降へは進まず、automatic progressionはfalseである。

## 29. Emlis input-specific meaning decision — IM02 complete current implementation state（2026-08-28）

Mashの明示的なcomplete-to-finish authorityにより、final design §17のIM02をmashos-api Draft PR #3へ統合した。Difference Config、Observed Difference／Required Difference、closed counterfactual mutation、Difference Bundle、WholeReadingConsequence issuerをactual contractへ追加し、response pipelineでpre-Reception保存、compositionで再導出した値とのexact equalityを要求する。runtime integration identityはexact17で固定した。

formal Gateのactual historyは、isolated launcherのdependency不足による`missing fastapi` precollection failure、続く`28/32`、`24/32`、`25/32`をいずれも未完了／no-creditとして閉じ、後続の明示的complete-to-finish authority下でfinal exact selectors `32/32`、IM02 targeted `7/7` GREENに到達したものである。

~~~text
CHECKPOINT_ID = CMEE_EMLIS_INPUT_SPECIFIC_MEANING_IM02_DIFFERENCE_REQUIREMENTS_20260828_V1
IMPLEMENTATION_STEP = IM02
STEP_STATE = COMPLETE_NONTERMINAL_CHECKPOINT
FORMAL_GATE_HISTORY = MISSING_FASTAPI_PRECOLLECTION_CLOSED_NO_CREDIT,28_OF_32,24_OF_32,25_OF_32,FINAL_32_OF_32_GREEN
FINAL_EXACT_SELECTOR_DENOMINATOR / PASS = 32 / 32
IM02_TARGETED_DENOMINATOR / PASS = 7 / 7
DIFFERENCE_CONFIG / OBSERVED_REQUIRED_DIFFERENCE = IMPLEMENTED / IMPLEMENTED
CLOSED_MUTATION / DIFFERENCE_BUNDLE / WHOLE_ISSUER = IMPLEMENTED / IMPLEMENTED / IMPLEMENTED
RESPONSE_PRE_RECEPTION_STORAGE / COMPOSITION_REDERIVE_EXACT_EQUALITY = IMPLEMENTED / IMPLEMENTED
RUNTIME_INTEGRATION_IDENTITY = EXACT17_FROZEN
PRODUCT_CREDIT / TECHNICAL_CREDIT = 0 / 0
IM03 / ACTIVATION / I09 / PRODUCTION / MERGE = NOT_STARTED / 0 / 0 / 0 / 0
API / DB / RN / PERSISTENCE / PROVIDER / NETWORK / FALLBACK / COST_EFFECT = 0 / 0 / 0 / 0 / 0 / 0 / 0 / 0
FULL_PUBLIC_REGRESSION = DEFERRED_TO_IM07_NOT_CLAIMED_AT_IM02
DESIGN_FINAL_SOURCE_MODIFICATION = 0
DESIGN_PR30_STATE = DRAFT_OPEN_UNMERGED_PENDING_PUSH
NEXT_DEPENDENCY = IM03
AUTOMATIC_PROGRESSION = false
~~~

本checkpointはIM02完了だけを記録する。IM03のoperation applicability／enumeration、activation、I09、production、mergeは開始せず、final design source documentも変更しない。

## 30. Emlis input-specific meaning decision — final design routing / next implementation structure（2026-08-29）

本fileのcurrent authorityはfrontmatterと本§30である。§0–§29に残る`I00`、fresh design adoption、旧Route A successorのNEXT literalはhistorical receiptとしてのみ保持し、current implementation入口に使わない。

前回のGitHub反映は非規範の修正案だけで、正規設計書は未変更だった。Mashのcurrent requestにより、遅延Proレビュー列のeffective correctionを既存正規設計書§19–§22へ統合し、修正案をcurrent treeから削除する。current structureのruntime事実はIM02のままであり、このdocs unitはsource／testを変更しない。

```text
CANONICAL_DESIGN_PATH = Cocolon_前提資料/designs/cmee/Cocolon_CMEE_Stage1_Emlis_InputSpecificMeaningDecision_KarenDesigned_FinalTechnicalDesignAndImplementationOrder_20260828.md
CANONICAL_DESIGN_SHA256 = 167a0a4012f5e542d7cbc11fee25f067df929c1cf6d82fe9c927bef63d604ca8
CANONICAL_STATUS = FINAL_CANONICAL_IMPLEMENTATION_READY
CANONICAL_ADOPTION = ADOPTED_BY_MASH_CURRENT_REQUEST
PROPOSAL_CURRENT_TREE = ABSENT_AFTER_FINALIZATION_COMMIT
CURRENT_RUNTIME_IMPLEMENTATION = IM02_COMPLETE_NONTERMINAL
NEXT_ACTUAL_IMPLEMENTATION = PACKET_A_FRESH_PREIMAGE_FREEZE_THEN_IM03
STRUCTURE_MAP_DELTA = CMEE_AUTHORITY_ROUTING_ONLY
```

target implementation structureは次へ固定された。

- `emlis_input_specific_meaning.py`がcandidate列挙、hard validity、selection、NORMAL／LIMITED decisionのsole owner exact1。
- `emlis_stage1_response.py`がsealed root v1.1 exact12をexact1回deriveし、same object/refをcarryする。
- `emlis_stage1_composition.py`はderive Grounded View／Scope／disposition／meaning structureをexact0とし、schema、ref、identity、non-mutation、tagged projectionだけを検証する。
- current root v1.0 exact9はhistorical Git evidenceだけ。forward runtimeはrequired v1.1 exact12だけ。
- mutation exact12、candidate full-core identity、material provenance、sealed trace exact3、ReadingConsequence／Reception derived ID、private `Stage1SubjectivePlanningInputs` exact38（post-selection record exact6＋`projection_seal_ref` exact1）のbranch-disjoint records、NORMAL／LIMITED visible pathを同じIM03–IM06 atomic unitで閉じる。
- implementation write allowlist exact6、new focused selector exact15、cumulative focused expected47、full expected241、full46 runtime lockを正規設計書で固定する。

今回、`current_structure/01_emlis_ai_current_structure.md`は更新しない。actual runtime structureがまだ変化しておらず、map deltaはCMEE authority routingだけだからである。IM03–IM06のactual runtime write完了時に、実際のsource／test／identity／resultに基づいて01と本04を同期する。

```text
IMPLEMENTATION_EXECUTION_IN_DOCS_FINALIZATION = NOT_STARTED
RUNTIME_SOURCE_TEST_EFFECT = 0
PRODUCT_READ / ACTIVATION / I09 / PRODUCTION / MERGE = 0 / 0 / 0 / 0 / 0
AUTOMATIC_PROGRESSION = false
```

## 31. CMEE全責務継承後のcurrent owner境界（2026-09-01）

本節はcurrent実装構造について§30よりfreshである。§0–§30の設計・失敗・段階別checkpointは履歴として保持するが、current owner判定と次の境界は本節を優先する。

入力固有意味、意味projection、Grounded Observation、sentence planning、Human Reception、body-only inverse、独立source matchingの必要責務は、new parallel engineを作らず既存CMEE／Emlis owner chainへ移管した。owner境界は次の通りである。

| 責務 | current owner |
|---|---|
| input-specific candidate列挙・hard validity・selection・NORMAL／LIMITED | `emlis_input_specific_meaning.py` |
| meaning projectionのschema／ref／identity／non-mutation検証 | `emlis_stage1_composition.py` |
| final Grounded Observation Plan | `emlis_ai_grounded_observation_plan.py` |
| final Grounded Sentence Plan／sentence realizer／body-only parser | `emlis_ai_grounded_sentence_surface.py` |
| final Human Reception／reception realizer（target＋attention＋why） | `emlis_ai_grounded_human_reception.py` |
| final body-only inverse／independent source matcher／Gate | `emlis_ai_grounded_observation_gate.py` |
| disabled response orchestration | `emlis_stage1_response.py` |

`emlis_stage1_composition.py`の責任は`MEANING_PROJECTION_VALIDATION_ONLY_NO_FINAL_SURFACE_OWNER`であり、Grounded View、meaning、Sentence Plan、Receptionまたはvisible sentenceを第二ownerとして再導出しない。最終商品言語ownerはGrounded Observation Plan／Grounded Sentence Plan／Human Receptionとsentence／reception realizerに残る。

Cycle001のlarge recovery moduleは`NOT_ADOPTED`である。wrapper、copy、import、call、host昇格は0で、継承したのはsource／relation／difference／unknown、body-only inverse、protected mutation vector等の責務だけである。protected navigationはdisabled seed exact13（既存exact11＋`emlis_input_specific_meaning.py`＋`emlis_stage1_composition.py`）と`test_cmee_nls_v3_batch001_unified_stage1_bridge.py`を含む。

```text
CURRENT_PRODUCT_OWNER_ADOPTION_STATE = IMPLEMENTED_NOT_ACCEPTED
IM10 = MASH_PENDING
CANDIDATE_READY = false
AUTOMATIC_PROGRESSION = false
PRODUCTION_EFFECT = 0
CUTOVER / MERGE / API / DB / RN = 0 / 0 / 0 / 0 / 0
EXTERNAL_GENERATIVE_AI / PRODUCT_RUNTIME_NETWORK / FALLBACK = 0 / 0 / 0
LARGE_CYCLE001_MODULE = NOT_ADOPTED
```

machine regression、canonical100 bridge、trace closure、body-only inverseまたはinternal reviewのPASSをMash Product Readへ変換しない。current candidateはdisabledのまま、IM10のMash判断までacceptance、ready、production credit、mergeまたはcutoverを宣言しない。

current implementation evidenceはmashos-api Draft PR #3 head `4e8d397843c0381bc94379b71665cf71b80d7d1b`である。active final-language closureはpayload exact18、product causal source owner exact9で封印され、canonical100はdirect active final surface 100/100、outer engineはgenerated-disabled 68／finite fail-closed 32である。全100件のproduction effect、candidate ready、Product Read eligible、automatic progressionは0／falseのままである。

`system_context/current/cmee_working/**`の保存済みmaterializationはCocolon `6b0973c841d536a2e6eaa97c586c320a93f83dc7`／mashos-api `06ce311b3ea728b06f83439d268a34bed917c01c`に固定された旧snapshotである。current profileは`STALE_FAIL_CLOSED`／`generated_context_consumable=false`とし、pinned SCIP PythonとNode 20を備えた環境で新headから原子的に再生成されるまで消費しない。

## 32. IM10 NON_PASS後のCMEE current completion boundary（2026-09-02）

本節はcurrent EmlisAI product verdictとCMEEの次責任について§31よりfreshである。Mashのcurrent disabled exact8 Product Readは`NON_PASS`である。CMEE内部の意味決定、責務継承、trace closure、canonical100、body-only inverseまたはmachine GREENを、Layer 1／2のvisible本文品質へ変換できていないことがcurrent未完了条件である。

```text
IM10 = NON_PASS
CURRENT_PRODUCT_OWNER_ADOPTION_STATE = IMPLEMENTED_NOT_ACCEPTED
CANDIDATE_READY = false
ROUND0_CORRECTION_ROUTE = APPROVED_NOT_STARTED
CURRENT_AUTHORIZED_IMPLEMENTATION = NONE_UNTIL_FRESH_SESSION_EXPLICIT_START
PRODUCT_CREDIT = 0
AUTOMATIC_PROGRESSION = false
```

CMEEから見たcurrent product roleは次である。

1. Layer 1「見えたこと」はsource-bound meaningをユーザーが確かめる必要最小限のgroundingであり、主本文ではない。
2. Layer 2「Emlisから」はEmlisが何を受け取り、何に目を向け、どう感じ、何を伝えるかを、入力固有の人間的な流れで返す主本文である。
3. 配分は意味役割として観測1：フォロー9から観測4：フォロー6で動かす。日常の出来事／感情は1〜3：9〜7、通常の悩み／自己理解は3〜4：7〜6、構造説明要求でも観測最大4：フォロー最小6である。文字数、文数、token数を固定しない。
4. 観測0とフォロー0は不可であり、旧標準6：4／構造要求7：3をcurrent product判断へ使わない。

Layer 1は入力反復、語尾変更、短い引用または構造labelだけでは成立せず、Emlisが入力のどこを意味の中心として受け取ったかが入力固有に分かる必要がある。Layer 2の人間的な流れは必須質問や相槌formulaではなく、一方向の「Emlisからユーザーへの言葉」として成立させる。

current active disabled pathの最初のproduct-causal確認点は、`_cmee_semantic_reception_plan()`がReceptionをlimited material modeで作り、続いて`compile_stage1_response()`が、このactive compilerへ到達した各planを`limited_grounding`／`limited_grounding_observation`／`limited_single_input_scope`へ置換してactive grounded sentence plan／realizerへ渡す一連の境界である。constant／literal解除だけを修正とせず、isolated historical `_compile_stage1_response_v1_legacy()`のcase-frame candidate route、削除済み`karen_derived` exact2またはPro-Ultra integration sourceをcurrent ownerとして復活させない。

次の順路は、Round 0 active-path correction、華恋body-full pre-screen、Mash Round 0 Product Read、Mash PASS後のFree重要問い0..1 end-to-end、さらに後のPlus／Premium Layer 3である。各bounded implementation unitはactual final bodyの非0改善、必要なtest、GitHub checkpoint、fresh remote verificationまでを含む。CMEE内部構造、document、schema、test、traceまたはreviewだけのunitを挿入しない。

問いstageではoriginal inputとsupplemental answerを別のuser-owned sourceとして保存し、回答分だけLayer 1／2をrefineする。API／DB／Supabase／RNへのactual effectは同stage開始時にcurrent contractとschemaを確認して初めて確定し、新規migration、RLS、public contractまたはproduction effectが必要なら別LEVEL_3 approvalまで停止する。

current detail ownerは`designs/cmee/v1/02_emlis_v1a_detailed_design.md` §35、execution order ownerは同`06_implementation_order_migration_and_verification.md` §86、Emlis mapは`current_structure/01_emlis_ai_current_structure.md` §19である。本map reflectionはruntime、test、API、DB、Supabase、RN、productionまたはSystem Context生成物を変更せず、primary outcomeは`ADMINISTRATIVE_ONLY`である。


## Current same-nucleus status correction（2026-09-04）

Current approved disabled work is canonical v1/02 §38 and v1/06 §89. The existing `emlis_ai_grounded_observation_plan.py` final-only seam owns same-nucleus source-grounded status alignment before graph/meaning/Reception generation. Human Reception remains the sole intended Layer2 author; Sentence Surface owns Observation and placement; composition validates only. The public base reply path, national-system storage/dispatch/publication, Piece and Analysis are unchanged. Implementation and full-body verification are in progress, not complete; predecessor candidate remains rejected/rolled back and all production/ready/merge effects remain 0.

Current result: `BLOCKED_AVAILABILITY_CONSTRAINT_UNFINISHED`. Direct generation and 124 required bindings succeeded on a frozen probe; outer availability differed from the required 68/32 because the unchanged completed-body guard no longer rejects a removed unsupported sensation. Root full100 review was NOT_CLEAR. The disabled Human Reception → Sentence Surface placement → adapter path is retained as unfinished work; canonical 06 §89 and the existing runtime handoff own the precise boundary/resume point. National-system/public route boundaries are unchanged.

Current state superseding the preceding boundary checkpoint: `IN_PROGRESS_APPROVED_SOURCE_FIDELITY_EXCEPTION`. Mash approved only UNAVAILABLE→GENERATED caused by removal of unsupported meaning under unchanged strict checks. Canonical 02 §38 / 06 §89 own the exception and continued same-unit correction; all100 CLEAR and product readiness remain pending.


Latest checkpoint: Current correction status (2026-09-05): typed positive feelings retain their existing selected act and use a feeling referent instead of unsupported change. Actual perfective change needs source-bound evidence; original field/offset verification preserves question punctuation lost by Ledger trimming. Frozen same100: direct100, Move/expression/binding124, outer73/27; three GENERATED follows and their selected-input identities changed,97 full records identical. Observation/status/reasons/nuclei and selected acts/targets/supports/operation counts are unchanged in this cohort. Required201:197 PASS/4 inherited FAIL; new failures0, unexecuted0. All36 later cases and96 post-hash checks executed;96 PASS, unseen duplicate FAIL retained. Karen read all100 original inputs in every field, observations and follows:NOT_CLEAR. The initial question-boundary failure is preserved privately and corrected without altering its expectation. Existing body parser adds a feeling-target marker; final Gate requires it only for the same typed target and rejects change/words as substitutes. Replay/source/context/why duties, thresholds and historical evidence remain mandatory. New owner/carrier/schema/production route0. Existing operator:change may be explicitly added with verified source evidence; this is not a claim of zero attribute edits for all inputs. Long replay, repeated closes and upstream target/agency/tense/relation problems remain. See canonical02 §38,06 latest checkpoint and runtime handoff. Product readiness/adoption/merge/production and new CMEE history persistence remain unclaimed.


### 2026-09-05 過去の願望発言の前段checkpoint（履歴）

2026-09-05最新：過去の発言・思考を現在願望へ寄せない限定修正を実装・検証した。元span／typed fragmentの既存時間分類と、分割前の引用・話者・疑問境界を同じownerで確認し、Human Receptionは原文確認済みの当時参照を用いる。固定sourceで同じ100件direct100、Move／expression／binding124、外側73/27。nuclei時制とselected identityが2件変化、フォローの局所改善は利用不可側1件、生成可能73件の本文変更0。残98件は全保存項目同一、観測・可否・理由・選択act／対象／支援先の変更0。全204検査200成功／既存4失敗、新規失敗0・未実行0。華恋が原入力全フィールド・観測・フォロー100件を全文確認しNOT_CLEAR。今回のGate／parser／閾値・歴史的hash／PASS変更0。途中2版と追加検査案の失敗は保存した。詳細は02 §38、06末尾、既存runtime handoff末尾。長い復唱・同じ締め・意味分類と対象選択が残り、商品確認準備／ready／採用／merge／本番／問い／Layer3は未成立。

新しい意味carrier・selector・schemaは追加せず、既存ObservationPlanのsource proofと同じpure形態関数、Human Receptionの原文確認済み参照だけを更新。V1／public／国家／Piece／Analysisのowner境界は維持する。

### 2026-09-05 未完の問いの最新checkpoint

2026-09-05最新：未完の理由疑問を埋込行動と誤認する既存final source分類を限定修正した。同じ意味核を原field・offset・引用外・文境界で確認して既存uncertaintyへ戻し、既存選択LEAVE_UNFINISHEDをforward／独立replayへ届ける。固定sourceはdirect100、Move／expression／binding124、外側73/27、入力・順序・可否・理由変更0。生成可能側1件の観測・フォローが変わった。別1件に同じ属性の順序差があり、残98件は全保存項目同一。全208検査204成功／既存4失敗、新規失敗0・未実行0。華恋は原入力全フィールド・観測・フォロー全100を読みNOT_CLEAR。Gate／parser／閾値・歴史的hash／PASS変更0。長い復唱・同じ締め・行動評価偏重、複文時制・予定・援助主体と他の問い／比較／可能性は残件。詳細は02 §38、06末尾、既存runtime handoff末尾。商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

既存意味核を選択前にsourceへ整合する限定修正。全体のowner／国家／公開経路／Piece／分析との接続は変わらない。正本02 §38、06 §89と末尾、runtime handoffに実装・検証・残件を記録する。


### 2026-09-05 continuation — 受領節の自己実行誤認の限定修正

2026-09-05最新：既存動作語の授受補助動詞について、本人が埋込行為を実行したという根拠のないperformed属性を付けないよう、既存final same-nucleus status補正を限定修正した。数量表現・場所格と後続の本人行動は保持。固定100はdirect100、Move／expression／binding124、外側73/27で入力・順序・可否・理由変更0。生成可能側1件の観測だけが変わり、選択decisionと全フォローは同一、残99件は全保存項目同一。全211検査207成功／既存4失敗、新規失敗0・未実行0。華恋は全100の原入力全フィールド・観測・フォローを読みNOT_CLEAR。受領の意味契約と未登録述語、複文の主体・時制・予定、他の問い／比較／可能性、長い復唱・同じ締め・行動評価偏重が残る。詳細は02 §38と末尾、06末尾、既存runtime handoff末尾。商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

既存ObservationPlan内部のstatus証明条件と直接関連テスト・現在runner identityを更新。STRUCTURE_MAP_DELTA_NONE。source／public actor契約、国家／共通基盤／旧経路／他中核との境界は同じ。System Contextはdoctor→prepare不成立・stale不使用・原典直読。詳細と残るactor契約境界は正本02／06末尾。


### 2026-09-06 continuation — 後置理由疑問のsource補正

2026-09-06最新：後置の理由疑問を変化／行動の断定として扱う誤りを、既存final ObservationPlanのsource分類で限定補正した。完結した外側疑問を元fieldとoffsetで証明し、同じnucleusのkind・predicate_kind・modalityと既存uncertainty属性だけを整合する。固定100はdirect100、Move／expression／binding124、外側73/27で入力・順序・可否・理由変更0。生成可能側1件の観察とフォローが変わり、選択済み未完了appraisalが両層へ届いた。他99件は全保存項目同一。全214検査210成功／既存4失敗、新規失敗0・未実行0。華恋は全100の原入力全フィールド・観察・フォローを読みNOT_CLEAR。問いの語調も含む自然さ、複文の主体・時制・予定、他の問い／比較／可能性、長い復唱・同じ締め・行動評価偏重が残る。詳細は02 §38と末尾、06末尾、既存runtime handoff末尾。商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

STRUCTURE_MAP_DELTA_NONE：既存final ObservationPlanからHuman Receptionの選択済み意味消費までの同じ経路であり、新owner／route／公開schemaはない。国家保存・dispatch・queue・read-side、公開API／DB／RN、Piece／分析の変更0。


### 2026-09-06 continuation — 受け止め補語の節スコープ

2026-09-06最新（受け止め補語の節スコープ）：既存Human Receptionで、選択済みの未完了補語を節先頭へ置き、対象とact述語の直接接続を回復した。語彙・意味選択・act・対象・時制は保持。固定100はdirect100、Move／expression／binding124、外側73/27。フォロー2件のみ変更、観察・選択decision・可否・理由は全100同一。別1件に既存operator属性の順序とinput／grounding識別子の差があり、本文改善に数えない。全215検査211成功／既存4失敗、新規失敗0・未実行0。華恋は原入力全フィールド・観察・フォロー全100を読みNOT_CLEAR。問いの意味の浅さ、行動主対象への偏り、長い再掲・同じ締め、複文の主体・時制・予定、他の問い／比較／可能性が残る。次は既存ObservationPlanの主対象順位・burden候補除去・副Move候補を原意と照合する。詳細は02 §38と末尾、06末尾、既存runtime handoff末尾。商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

STRUCTURE_MAP_DELTA_NONE：Human Reception内部の文法配置のみ。owner／国家／公開経路・旧経路変更0。


### 2026-09-06 continuation — compound属性順序の再現性

2026-09-06最新（compound属性順序の再現性）：final専用の既存endpointで解析器の順序付きoperator tupleを保持し、同入力のplan識別値がprocess hash seedで変わる不具合を修正。fresh interpreter 3 seedの全active／final exact8 plan比較は修正前不一致・修正後一致。固定100は全保存項目が前回と同一、direct100、Move／expression／binding124、外側73/27。全216検査212成功／既存4失敗、新規失敗0・未実行0。華恋は全100の原入力全フィールド・観察・フォローを読みNOT_CLEAR。行動偏重の修正案としてrelation support一律引継ぎを診断したが、選択済み意味とのstrict不整合で不採用。次は既存の選択前ownerとNORMAL／LIMITEDの根拠範囲の接続を直す。本文品質改善とは数えず、商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

STRUCTURE_MAP_DELTA_NONE：既存final endpoint内部のみ。国家・公開／旧経路変更0。


### 2026-09-06 continuation — 既存memo主題と補助行動の順位整合

2026-09-06最新（補助行動より既存の主題を保持）：final専用の既存ObservationPlanで、正scoreの単一required memo主題が既存lived-change familyを満たす場合、低scoreの非directional補助行動に押しのけられないよう選択順位を限定修正。final・safe・exact2 familyの既存役割も、選択済み主題を本文で先に受ける順に整合。固定100はdirect100、Move／expression／binding124、外側73/27。生成可能側5件で選択inputとフォローだけが変わり、残95件は全保存項目同一。原入力・意味核・観察・可否・理由は全100同一。全218検査214成功／既存4失敗、新規失敗0・未実行0。華恋が全100の原入力全フィールド・両層本文を読みNOT_CLEAR。主題の具体的受容が戻る一方、複文の長い再掲が増える箇所と対象外に残る行動偏重・定型的な締めが残る。一般のburden／未完・混合状態の選択は未解決。商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

STRUCTURE_MAP_DELTA_NONE：既存final ObservationPlanの選択から同じforward／replay経路。国家・公開／旧経路・Piece／分析変更0。


### 2026-09-06 continuation — 関係で結ばれた共同主題の保持

2026-09-06最新（関係で結ばれた共同主題を保持／candidate26）：final専用の既存ObservationPlanで、適格lived_change候補が一つの従来単一primaryに加え、全primaryが二つで両者が既存required関係（uncertain_connectionを除く）により結ばれる場合も、低scoreの非directional補助行動に押しのけられないよう限定補正した。独立主題・複数適格候補・三つ以上は対象外。primary数とMove数の条件は別である。固定100はdirect100、Move／expression／binding124、外側73/27。生成可能側1件のフォローと選択inputが変わり、別1件は参照識別子のみ、残98件は全保存項目同一。原入力・核・観察・可否・理由は全100同一。全220検査216成功／既存4失敗、新規失敗0・未実行0。華恋が全100の原入力全フィールド・両層本文を読みNOT_CLEAR。長い再掲・定型的な締め、通常の負担・未完・混合状態の選択は残件。商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

STRUCTURE_MAP_DELTA_NONE：既存final ObservationPlanの順位条件のみを補正し、同じforward／replay経路を維持する。新owner／route／公開schema、国家・公開／旧経路・Piece／分析変更0。詳細な条件、先行診断の失敗、最終sourceと検証、環境照合、残件は正本02／06と既存runtime handoffのcandidate26末尾を参照。


### 2026-09-06 continuation — 注意と受け止めの対象接続

2026-09-06最新（注意と受け止めの対象を接続／candidate27）：既存Human Receptionのattention「対象に目が留まり」の後へ、同じ対象を受ける既存格補語を置き、受け止め述語の目的語脱落を補正した。意味核・関係・主題順位・Move・選択inputは変更しない。固定100はdirect100、Move／expression／binding124、外側73/27。フォロー73件のみ上記接続が変わり、残27件は全保存項目同一。全222検査218成功／既存4失敗、新規失敗0・未実行0。華恋が原入力全フィールド・両層本文の全100を読みNOT_CLEAR。長い再掲・分類的な対象句・定型的な締め、負担／未完／混合状態の選択は残件。商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

STRUCTURE_MAP_DELTA_NONE：既存Human Receptionの文法部品のみ。owner／国家／公開・旧経路／他中核の境界は同じ。実装・検証・残件は正本02／06と既存runtime handoffのcandidate27末尾を参照。


### 2026-09-06 continuation — 対比の対象節と丁寧な背景節の名詞化

2026-09-06前回（対比の対象節と丁寧な背景節の名詞化／candidate28）：既存Human Receptionで、選択済みcontrastの対象節だけを有限化し、丁寧な背景節を原文のまま名詞化した。引用を含むsource fieldと言いかけは有限化を見送る。意味核・関係・対象順位・Move・選択inputは変更しない。固定100はdirect100、Move／expression／binding124、外側73/27。フォロー1件だけが変わり、残99件は全保存項目同一。全225検査221成功／既存4失敗、新規失敗0・未実行0。華恋が原入力全フィールド・両層本文の全100を読みNOT_CLEAR。長い再掲・分類的な対象句・定型的な締め、負担／未完／混合状態の選択は残件。商品確認準備／ready／採用／merge／本番／質問生成／Layer3は未成立。

STRUCTURE_MAP_DELTA_NONE：既存Human Receptionの文法処理のみ。owner／国家／公開・旧経路／他中核の境界は同じ。実装・検証・残件は正本02／06と既存runtime handoffのcandidate28末尾を参照。

## 2026-09-11 Q3 — 有料履歴・逐次質問・解釈フレーム

Q3の変更ファイルと影響先は[01 EmlisAI current mapの末尾Q3節](01_emlis_ai_current_structure.md)を参照。

Emlisは「今回の入力を読んだ観測→重要な一点の任意質問→本人回答で観測を深める」体験を担当する。回答・続行・フレーム操作は元入力に所属し、国家の入力件数・課金event・通知・Astor queueを増やさない。原入力の保存と既存fanoutは`emotion_submit_service`、履歴の閲覧期限は既存`publish_governance`が所有する。Piece／Analysisの入力許可、TodayQuestionの回答schema、旧I5 public wireを拡張しない。共有CMEE→既存Human Reception作者→Sentence Surface→独立逆検証の順を継承し、外部生成AIや別本文rendererは追加しない。

Q1・Q2・Q3のコード実装を完了として記録し、次はQ4の実装統合、対象集合の初回/質問/回答後本文の確認と修正、旧client/保存版互換、公開用mode・単一生成ownerの接続準備、保存済み訂正を消さない停止・復旧のコードと検証へ進む。古いcandidate91単独修正ループやProduct Read PASS待ちへ戻さない。

実DB適用、端末・実課金の環境確認、Mashの正式商品判断、merge/deploy/公開切替は、API `ai/docs/EMLIS_DEPLOYMENT_AND_OPERATION_CHECKS.md`へ分離した未実施作業。これらが未実施という理由だけでQ3/Q4のコード作業を停止しない。機械成功・華恋の本文確認・Mashの商品合格・公開を相互に代用しない。


## 2026-09-11 Q4 — 現在の接続

Q4の変更file・直接変更しない影響ownerは[01 EmlisAI地図のQ4節](01_emlis_ai_current_structure.md)に集約。bootstrapでreader、server modeでwriterを選び、共有作者へ明示EMLIS_APPLICATIONを渡す。停止は保存済み本文と本人の訂正を保持するread_only。旧I5への単純切戻しを回復としない。原入力保存・国家dispatchと他中核の責務は分離したまま、実装/本文検証を既存PR3/30で継続する。

## 2026-10-14 u253 — 原入力の明示評価を保持する限定契約

Mashが「記録した限定変更で実装を進めてよろしいですか」に「進めていいよ」と明示承認したため、`EMLIS_APPRAISAL_COMPONENT_MEANING_20261014` は APPROVED_FOR_BOUNDED_IMPLEMENTATION。u252／weekly §5.6.2のNOT_APPROVEDは承認前の履歴であり、同じ実装を再承認待ちへ戻さない。承認は商品合格、配置、公開境界変更の承認ではない。

初回範囲は原入力の明示満足／納得とその対象、および同時入力された本人の明示実行行動。既存の主体scope・行為statusを再利用し、他者、引用、予定、推量、条件、非実行、受益／使役受身、未完節をこの新経路へ採らない。評価を行為完了・良い変化・努力・成長へ昇格させない。

source-connectedな組内の意味形成を保ち、独立組を消さない全体readingを各exact1のselected reading／sealed consequenceで扱う。view1.1／複数組selection1.2とversioned appraisal armはprivate限定。全required、同一対象の競合、source照合、唯一のHuman Reception作者、Route Aを保持する。責務と全変更fileは[current01のu253節](01_emlis_ai_current_structure.md)、規範は8/28設計末尾と詳細02。

状態は BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回単位未完了。対象・本人評価・肯否・時点・継続・程度を意味から本文へ保持できたが、現在のReceptionは評価命題の再表現に留まり、§9.2の「別の単純化されたobjectと区別して何として受け取ったか」を閉じていない。分類名と「受け取りました」を加えたことを商品品質の完成へ換算しない。

STRUCTURE_MAP_DELTA_PRESENT（既存owner内のcontract責務差分、runtime配置不変）。Piece／Analysisの入力許可・保存契約を変えず、共有回帰の既知失敗と新差分を区別する。旧保存済み本文readは不変、旧未完checkpointの新版再試行は未保証。公開・配置・商品合格へ自動進行しない。


### u254 — 評価撤回と旧意味再開の責務差分（2026-10-14 JST）

u253の限定承認を継続。STRUCTURE_MAP_DELTA_PRESENT。新production file/実行service/作者は追加しない。

| 既存file | 今回の責務差分 |
|---|---|
| `cocolon_meaning_experience_engine/emlis_answer_update.py` | 唯一の原文全文に属するappraisal両端の撤回。旧checkpoint又は真正な旧質問に合致する既知旧Planの厳密再導出。 |
| `emlis_ai_grounded_observation_plan.py`・`cocolon_meaning_experience_engine/emlis_question.py` | private keywordでpre-appraisal投影を再導出。通常生成は現行投影。 |
| `cocolon_meaning_experience_engine/emlis_thread_engine.py` | Q2のappraisal/旧Planも既存thread realizerへPrepared Planを渡す。NO_MATERIAL_UPDATEも同じ意味を保持。 |
| `emlis_ai_grounded_sentence_surface.py`・`emlis_ai_grounded_observation_gate.py` | 評価撤回後の対象を過去factとして表示し、独立inverseも現在感覚化・評価復活を拒否。 |
| `emlis_thread_service.py` | 本文生成と同じcheckpoint_refでeffective_plan_refを再導出し保存。 |

検査は既存`ai/tests/test_cmee_emlis_result_appraisal.py`と現行identity snapshot、新規`ai/tests/fixtures/cmee_emlis_pre_appraisal_checkpoint_v1.json`（未変更c458で実生成した合成checkpoint/question）に配置。保存store/SQL/公開DTO/API/RN/依存の契約は不変。Q2/Q3の旧pending再試行、旧完成本文の再read、旧Q2真正質問への新規回答、撤回後の保存/RN表示を確認。全過去版・Premium全履歴互換の保証ではない。

最終限定検査84PASS、共有4fileは196PASS/3FAILで旧3失敗をbaseline再現。詳細は06/API handoff u254。**PRODUCT_NOT_CLEAR**：経験の受け取り本文、評価の肯否訂正、対象だけ撤回した評価の残存は未完了。source保持と再開の修正を最初の一体単位の完成へ換算しない。


### u255 — 評価訂正と単独対象撤回の意味・本文責務（2026-10-14 JST）

`EMLIS_APPRAISAL_COMPONENT_MEANING_20261014`の限定承認を継続。STRUCTURE_MAP_DELTA_PRESENT。既存の意味更新→共有作者→独立本文検証→保存readの配置は同じ。

| 既存owner（API `ai/services/ai_inference/`以下） | 今回の差分 |
|---|---|
| `cocolon_meaning_experience_engine/emlis_answer_update.py` | 評価の置換sourceから肯否・時点・程度・継続を再導出。保存u254のPARTIAL checkpointは旧訂正parserの完全再導出と一致で再開する。 |
| `emlis_ai_grounded_observation_plan.py` | 訂正評価のABOUT所有と、対象撤回後に独立して残る評価を区別する。原文有限述語と意味codesを照合する。 |
| `emlis_ai_grounded_human_reception.py` | 選択済みLIMITED material受容内で訂正評価の対象と時点を文章化。対象撤回後に新しい対象を補わない。 |
| `emlis_ai_grounded_sentence_surface.py`・`emlis_ai_grounded_observation_gate.py` | 評価・時点を本文に残し、sourceから独立に再照合する。肯否復活・対象乗換え・回答時点への付替えを拒否する。 |

検査配置は既存`ai/tests/test_cmee_emlis_result_appraisal.py`と現行shared owner identity、新規`ai/tests/fixtures/cmee_emlis_pre_appraisal_correction_checkpoint_v1.json`（未変更8d635579の旧PARTIAL実生成2件）。production新file/service/外部AI、公開API/DTO/DB/SQL/RN、依存の変更はない。旧pre-appraisal互換・単一作者・Route A・他中核と国家の責務を保つ。

評価関連107PASS、Q2/Q3 application54PASS、現行identity1PASS。Q1の3失敗とQ3既存撤回関連14失敗は開始headでも再現し、全回帰合格とはしない。保存3本文のRN表示・履歴展開・再openも確認したがnative実機ではない。詳細は正本06／API handoff u255。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR。** 単独評価の肯否訂正と対象撤回は今回改善。経験の受け取り内容形成、複数評価の初回停止と撤回group、明示「今は」を含む訂正時点、same100・本人実機・正式Product Readは残る。今回の本文保持と互換を最初の一体単位の完成へ換算しない。


### u256 — 複数評価の本文・残存評価の合成（2026-10-14 JST）

同じ`EMLIS_APPRAISAL_COMPONENT_MEANING_20261014`内、STRUCTURE_MAP_DELTA_PRESENT。既存API ownerだけを更新：`emlis_ai_grounded_observation_plan.py`は独立した評価pairと残余dutyを3 Move内で保持、`emlis_ai_grounded_sentence_surface.py`は各対象/時点を持つ並列文、`emlis_ai_grounded_human_reception.py`はLIMITEDの有限評価・同値2評価の共有文、`emlis_ai_grounded_observation_gate.py`は全文と両sourceの独立検証、`cocolon_meaning_experience_engine/emlis_answer_update.py`は同回答内の対象撤回と評価訂正を合成する。旧辞書・作者配置、公開API/DB/SQL/RN、意味contract、依存は不変。新production fileなし。検査は既存`ai/tests/test_cmee_emlis_result_appraisal.py`（131 PASS）と現行shared identity snapshot。保存4ケースは実service＋隔離SQL、RN hook/modalの再openまで確認（native実機ではない）。Q2/Q3 application54 PASS。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR。** 1 received＋2評価の初回停止、片方/両対象撤回、同回答内訂正/撤回を修正。経験の内容形成、明示「今は」の訂正時点と保存互換、2 received＋2評価の初回停止、same100・実機・正式Product Readは残る。正本06／API handoff u256に実測・範囲・次の作業を記録した。0/3・candidate_ready=false・automatic_progression=falseを維持。

### u257 — 評価訂正の回答時点・旧意味再開（2026-10-14 JST）

同じ限定承認内、STRUCTURE_MAP_DELTA_PRESENT。既存API5ownerの責務を更新：`cocolon_meaning_experience_engine/emlis_answer_update.py`は新しい引用評価の「今は」を今回回答sourceへ結び、時点指定のない再訂正は先の回答anchorを保持する。対象撤回後の評価時点も保持し、保存済みu256 PARTIALは既知の旧解析で全checkpointを厳密再導出する。`emlis_ai_grounded_observation_plan.py`はsource/時点codeの整合と表示用時点、`emlis_ai_grounded_sentence_surface.py`と`emlis_ai_grounded_human_reception.py`は対象付き/撤回後/複数評価の時点表現、`emlis_ai_grounded_observation_gate.py`は作者から独立した時点照合を担う。新production file/service、公開API/DTO/DB/SQL/RN、意味schema、依存は不変。

検査は既存`ai/tests/test_cmee_emlis_result_appraisal.py`（152 PASS）、現行shared owner identity snapshot（実検査1 PASS）、未変更458a1fccから実生成した新規`ai/tests/fixtures/cmee_emlis_pre_appraisal_answer_time_checkpoint_v1.json`（旧PARTIAL2件）。Q2/Q3 application54 PASS、実service＋隔離SQL保存4本文のRN hook/modal表示・履歴・再open一致。native実機ではない。既存共有17失敗は未修正・未再実行。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR。** 元入力と回答の評価時点を分けたが、経験の内容形成は未達。次の主課題は§9.2/9.4の受け取り内容であり、時点修正完了を初回単位の完成にしない。2 received＋2評価の初回capability gap、same100・本人実機・正式Product Readも残る。詳細は正本06／API handoff u257。0/3・candidate_ready=false・automatic_progression=falseを維持。


### u258 — 明示「その時は」の再訂正と旧保存互換（2026-10-14 JST）

同じ限定承認内で先行u257（API11720b6／資料39a4714）を保持し、`cocolon_meaning_experience_engine/emlis_answer_update.py`の責務だけを追加修正した。先行回答の「今は」評価を新たな「その時は」で再訂正した場合、元入力envelopeへ戻し、旧回答anchorを残さない。対象撤回後も当時の評価だけを保持する。u257のsource検証・共通作者helper・独立readerは不変。先行u257で同訂正をPARTIAL保存した場合はprivateな旧解析modeで完全checkpointを再導出し、旧意味のまま再開する。

新fixture `ai/tests/fixtures/cmee_emlis_pre_appraisal_original_time_checkpoint_v1.json`は未変更11720b6の2round実checkpoint・本文2件。既存評価testへ新解釈2件＋旧互換2件を追加し156 PASS、既存Q2/Q3 application54 PASS、現行shared identity1 PASS。新しい保存2本文の実service＋隔離PGliteとRN hook/modal再open、旧PARTIALの本文保存503→retryを確認（native実機ではない）。新production file・意味schema・公開API/DB/SQL/RN・依存・他中核の変更なし。STRUCTURE_MAP_DELTA_PRESENT。詳細・反映版は設計06／API handoff u258。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR。** 次の主課題は先行u257のとおり§9.2/9.4の経験の受け取り内容形成。追加の組合せ検査を完成の代用にしない。2 received＋2評価の初回停止・既存共有17失敗・same100・本人実機・正式Product Readは別の残件として維持。0/3・candidate_ready=false・automatic_progression=false、10/17・10/31・12/18とPiece/Analysis主枠は不変。


### u260 — 確認済みの満足／納得をNORMALの本文へ反映（2026-10-14 JST）

Mashの意味確認は思想資料§12.10へ保存。同じ限定承認内、STRUCTURE_MAP_DELTA_PRESENT。既存API `ai/services/ai_inference/` 内の責務差分は次の4file。

| 既存owner | 今回の責務差分 |
|---|---|
| `cocolon_meaning_experience_engine/contracts.py` | 既存の評価内容から充足／本人内の理解と肯否の四区分を導出するproperty。永続化fieldやschemaを追加しない。 |
| `emlis_ai_grounded_human_reception.py` | NORMALの対象を本人内の充足／理解とともに文章化。否定評価も同じ対象へ限定し、程度付き納得は元の評価語を保持する。LIMITED作者は不変。 |
| `emlis_ai_grounded_observation_gate.py` | 実節から対象・本人内の状態・肯否・時点・程度・継続を作者なしで照合。whole inverseの既存plan-only replayは保持する。 |
| `emlis_ai_grounded_sentence_surface.py` | 上記の受容述語を既存receive markerとして認識。内容の作者・受理権限は追加しない。 |

検査配置は既存 `ai/tests/test_cmee_emlis_result_appraisal.py` と現行shared owner identity fixture。新production file/service、公開API/DTO/DB/SQL/RN、意味checkpoint schema、依存、他中核は不変。技術検証の詳細は06／API handoff u260。166評価検査・54 application検査、合成7保存本文とRN hook/modal再openを確認した（native実機ではない）。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回単位未完了。** 今回は評価語を本人内の状態へ展開したNORMAL限定候補であり、四区分propertyだけでevent内容やReadingConsequenceを新たに解釈したとはしない。肯定の経験化・否定の併記には定義展開／関係反復が残る。§9.2/9.4の主観差分の完成ではない。目的・未完了の明示入力を活かせない例、同memo receivedで別行動へ焦点が移る例、2 received＋2評価の初回gap、既存共有17失敗・same100・本人実機・正式Product Readは残る。0/3・candidate_ready=false・automatic_progression=false・未配置を維持。

### u262 — 明示対比を持つ評価componentの限定追加（2026-10-15 JST）

Mashが2026-10-15 06:17 JSTにu261の追加を承認したため、`EMLIS_APPRAISAL_CONNECTED_UNFINISHED_CONTEXT_20261014 = APPROVED_FOR_BOUNDED_IMPLEMENTATION`。原入力の未成立fact（present/negative）、対象event（past/fact）、満足（positive/unmarked、past又はpresent）をsource範囲とABOUT_TARGET＋CONTRASTで結ぶ。未成立fact exact1以外の独立requiredは本人実行行動だけとする。

既存relation-role qualifierを落とさず、選択済み三点・二関係を一つのwhole readingから通常`EmlisAppraisalContent`の`RELATIONAL_NONCOLLAPSE / PRESERVE_BOTH_ENDPOINTS`、appraised binding exact3/protected0へ渡す。`EmlisEvaluatedExperienceAppraisalContent v1`のexact2は不変。ReadingConsequenceは意味差分の担い手のまま、Reception文言や作者による第三命題の補充先にしない。未成立と過去評価の同時性を発明しない。新schema/registry/engine/checkerなし。

relation qualifierはtransportとsource admissionを分け、raw/direct再構成の同値と実TENSION validatorを確認した。compositionの新armは両評価端点の明示appraisal qualifierをentry条件とし、既存received/reasonを先取りして起きたapplication回帰を修正。owner配置は全体01A末尾u262、商品経路はcurrent01末尾u262、途中失敗と最終実測は06／API handoff u262。最終評価187 PASS・application54 PASS・identity1 PASS、4保存/RNケースと旧checkpoint2件を確認し、historical fixture4組10rowは不変。STRUCTURE_MAP_DELTA_PRESENT、公開API/DB/RN・製品依存・他中核は不変、実装反映版はAPI `da6ee56beba26bbf0d89c734230f363ba794a9b8`（PR3）。対応する設計・地図・weekly差分は本commit（PR30）に収録する。両PRはDraft、未配置。今回CI成功は未確認で、local検査と区別する。**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回単位未完了・0/3・candidate_ready=false・automatic_progression=false・未配置**を維持する。


### u264 — 本人の明示理由を満足の対象へ結ぶ限定実装（2026-10-15 JST）

Mashがu263のRule18 §11.3確認へ「進めていいよ」と承認した。`EMLIS_APPRAISAL_EXPLICIT_REASON_20261015 = APPROVED_FOR_BOUNDED_IMPLEMENTATION`。同一文に本人が肯定factとして明示した理由exact1、実行済み対象、肯定・無程度の満足（過去又は現在）を結ぶ限定追加を実装した。u253/u262承認も継続する。

理由→満足は既存source-explicit `user_stated_cause`、対象→満足は既存 `evaluation_about_event` で保持する。private `EmlisThreadScopeRelationKind.SATISFACTION_REASON` を追加し、該当する `SourceConnectedScopeRelation` と `RelationDirectionRow` だけをschema1.1で識別する。既存ABOUT_TARGETは1.0、`ForegroundScopeRelationKind` exact4は不変。三端点のSELF・肯否・時点・modality・kind・同一証拠、二関係の証拠と方向、exact3／incident exact2をsource/carried両境界で検証する。一般causeをscopeへ昇格せず、ABOUTやcontrastへ偽装しない。

選択されたwhole readingの二関係・三bindingから、通常 `EmlisAppraisalContent` の `MATERIAL_WEIGHT / RECEIVE_AS_MATERIAL`、appraised exact3／protected0を導出する。既存exact2評価内容型は不変。唯一のHuman Reception作者が本人の満足の拠り所を対象とともに文章化し、独立readerが三役割・本文・時点・選択binding・focal relationを再照合する。「分類が探しやすさを生んだ」という客観因果、唯一／最重要の理由、目的達成、成功・成長は補わない。別欄の独立行動はObservationに保持し、今回のReceptionへ混ぜない。

新規prepareでは新しい意味からcheckpointを作る。既存checkpoint又は既発行質問の厳密再検証時だけ、今回の理由分解を無効にした旧投影を先に試し、全checkpoint同一を要求する。旧appraisal全体の抑制へ直行せず、同じ入力にある従来の評価を保持する。Q1の原本文経路もこの準備済み旧planを使う。未変更u263のQ3四件・別欄の既存評価併存一件・Q1一件で完全checkpoint同一を確認し、そのうち五件の旧本文／旧停止も一致した。既存historical fixtureを改変せず、外国checkpointは拒否する。

STRUCTURE_MAP_DELTA_PRESENT。新production file・engine・checker・registry・serviceは追加しない。公開API/DTO/DB/SQL/RN・製品依存・Piece/Analysisは変更0。内部の理由relation契約には上記versioned分岐を追加したため「内部schema変更なし」とは記録しない。検査配置は既存 `ai/tests/test_cmee_emlis_result_appraisal.py` と現行 `ai/tests/fixtures/cmee_emlis_q1_shared_owner_identity_v1.json`。歴史IM03 proofは不変。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回単位未完了。** 正式商品受入れ0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。今回の理由欠落改善を§9.2/9.4全体の完成へ換算しない。

詳細は8/28設計・06／API handoff u264、全11ownerの位置は01A末尾u264。


### u265 — 同一欄の本人received文に続く評価の読み落としを修正（2026-10-15 JST）

| 既存API owner（ai/services/ai_inference/） | u265の責務差分 |
|---|---|
| emlis_ai_grounded_observation_plan.py | received文法をraw-text helperへ抽出して共有。前文全体が単一received exact2、理由/未成立contextなしの評価に限り、受け手のSELF継続を許可。giver内の別主体やSELF giverを追加判定し、広い旧giver文法だけで本人扱いしない。旧意味復元時だけ新entryを無効化。 |
| cocolon_meaning_experience_engine/emlis_question.py | 新entryを無効化した原planを既存の厳密復元へ渡す。 |
| cocolon_meaning_experience_engine/emlis_answer_update.py | current→新entry無効→理由追加も無効→pre-appraisalの順で完全checkpointを照合。新しい意味へ旧IDを貼らない。 |
| cocolon_meaning_experience_engine/emlis_thread_engine.py | Q1の旧checkpointも旧prepared planから本文化し、現行sourceへの再解釈を避ける。 |

STRUCTURE_MAP_DELTA_PRESENT。既存production 4fileの責務変更のみ。新file/engine/author/checker/registry/service、内部意味schema・公開API/DTO/DB/SQL/RN、製品依存、Piece/Analysisの変更0。検査は既存test_cmee_emlis_result_appraisal.pyと現行shared-owner identity fixtureへ追加／更新し、歴史fixture/IM03 proofは変更しない。

ABOUT_TARGET等の既存意味契約は不変。新たなNORMAL枠や理由とreceivedの併合を追加しない。旧source復元とQ1のprepared経路を保ち、完全checkpointのみを受理する。旧Q1 Observationの表現差は06／API handoff u265へ明記。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 今回は評価脱落の回復であり、LIMITED本文の関係反復・固定的な受け取りを§9.2/9.4の完成に換算しない。独立行動もReceptionに残るため「独立行動非混入」とはしない。理由＋receivedを別欄に置いた初回は両配置ともMEANING_REALIZATION_CAUSAL_TRACE_GAPで本文停止、2 received＋2評価もLIMITED_RECEPTION_CAPABILITY_GAP_STOPを今回実測した。次の第一候補は前者をsource→選択内容→作者/独立readerの単位で直すこと。新しい意味契約が必要と判明すれば、その具体差分にだけRule18 §11.3を適用する。旧received文法全般のgiver誤帰属、複数先行文への評価継続も今回の修正範囲には含めない。既存共有17失敗・same100・本人実機・正式Product Readは未解消／未実施。正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmerged、10/17確認点・10/31/12/18とPiece/Analysis主枠を維持する。


### u266 — 理由付き満足とreceived経験が別欄にある初回本文の停止を修正（2026-10-15 JST）

| 既存API owner（ai/services/ai_inference/） | u266の責務差分 |
|---|---|
| emlis_ai_grounded_human_reception.py | validate_selected_subjective_reception_inputで既存LIMITEDのATTENTION/ATTEND_TO、全体binding、focalなしと、分割されたcontributionが理由・対象・満足の三端点を過不足なく所有することを確認。_source_owned_relational_focus_sentenceで本人の理由・対象・時点を限定的に受け取る。NORMALと未成立contextの条件は維持。 |
| emlis_ai_grounded_observation_gate.py | _read_relational_focus_discourseでLIMITEDの選択所有と三役割・時点・肯否を作者から独立して再照合。NORMALのexact3/focal検査も維持。 |
| ai/tests/test_cmee_emlis_result_appraisal.py（repo相対） | 両欄配置・過去/現在・理由差替え、独立reader、誤った役割/時点/理由、contribution借用/欠落/過剰を拒否する19検査を追加。 |
| ai/tests/fixtures/cmee_emlis_q1_shared_owner_identity_v1.json（repo相対） | 実sourceから現行shared-owner identityを再計算。歴史fixture/IM03 proofは不変。 |

STRUCTURE_MAP_DELTA_PRESENT。既存production 2file・3関数の責務修正。source認識・投影・意味契約・checkpoint生成・公開API/DTO/DB/SQL/RN・依存は変更0。新file/engine/author/checker/registry/serviceは追加しない。

既存LIMITEDの全体binding・ATTENTION/ATTEND_TO・focalなしと、Move別contributionの三端点所有を同時に検証する。NORMAL exact3/focal・未成立contextの境界は不変。独立readerは作者を呼ばず理由・対象・時点を読む。意味/checkpoint生成は変えず、旧版との12例比較で一致した。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。

実本文・検証・残件は06／API handoff u266。


### u267 — 理由付き満足の原文全文撤回を既存訂正契約へ接続（2026-10-15 JST）

| 既存owner（API repo相対） | u267の責務差分 |
|---|---|
| ai/services/ai_inference/cocolon_meaning_experience_engine/emlis_answer_update.py | _prepare_answerで既存source_owned_result_appraisal_reasonの証明を使い、原文全文の3owner撤回を許可。全span所有集合と候補一意を維持。prepare_emlis_meaningで旧checkpoint完全再導出modeを追加し、_prepare_emlis_meaning_from_planで各Q3 prefixへ引き渡す。 |
| ai/tests/test_cmee_emlis_result_appraisal.py | 両欄・理由差替え・評価時点、部分/他文引用、単独owner撤回、旧全checkpointと質問改変、実保存/NoAuthor再読を確認。重複理由文の既存認識残件も固定し、一括撤回へ拡張しない。 |

STRUCTURE_MAP_DELTA_PRESENT。既存production 1file・3関数の責務変更。新file/helper/engine/author/checker/registry/serviceは追加0。source認識・意味schema・公開API/DTO/DB/SQL/RN・製品依存は変更0。検査は既存test_cmee_emlis_result_appraisal.pyへ24件と未変更26d8ccc7で実取得した旧完全checkpoint4件を追加し、歴史fixture/IM03 proof・現行shared-owner identity fixtureは不変。

新規回答は新しい完全checkpointを生成する。旧checkpoint明示時だけ現行source＋旧撤回判定を再導出し、旧UNRESOLVED/PARTIALを回答内の受理済み訂正ごと完全一致で復元する。Q3各prefixも同じ旧判定を使い、旧IDへ新しい撤回意味を付けない。保存済み本文のread/reopenは作者を呼ばず保存本文を返す。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。

source所有の意味追加はせず、既存三ownerを全文訂正対象へ接続。対象範囲と重複認識の限界は06／API handoff u267。


### u268 — 重複原文の全文撤回を誤確定しない（2026-10-15 JST）

同じ理由付き評価文が重なると、既存sourceは一つを理由・対象・評価の三owner、もう一つをgeneric ownerとして保持する。従来はgenericの直接一致を優先して全文groupを調べなかったため、どちらを指すか不明でも単独撤回をRESOLVEDとしていた。新規回答は直接一致と所有証明済み全文groupの両方を数え、候補が複数ならcorrection_target_unresolvedとして全原文を保持する。同じ回答内の独立した反応訂正は受理し、PARTIALとする。入力順による選択・一括撤回・source認識の拡張は行わない。

旧checkpoint明示時の不一致に限り旧precedenceを再導出し、完全checkpoint・ID一致で復元する。旧世代のfallbackにも当時のprecedenceを組み合わせ、旧IDへ新しい意味を貼らない。互換の今回の実測範囲は未変更u267から得た合成Q1／Q3_FREE各4件、計8件。Q3_PREMIUM複数round全般を保証したとはしない。

STRUCTURE_MAP_DELTA_PRESENT。既存production 1file・3関数の変更。source認識・意味schema・公開API/DTO/DB/SQL/RN・製品依存は不変。新file/helper/engine/author/checker/registry/service追加0。歴史fixture/IM03 proof・現行shared-owner identity fixtureは変更しない。

責務差分は01A u268。意味投影・全文groupの所有証明は不変。Q3複数roundの互換を一般保証しない。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。


## u269 — 隣接する同一理由文の初回本文を回復（2026-10-15 JST）

同じ欄の先頭に理由付き満足の完全文が直ちに同文で重なる場合、先行文の既存SELF証明をそのscalar位置で再実行し、二つ目も独立した理由・対象・評価の三ownerとして保持する。二出現の6nucleus・4relation・各source位置を残し、完全文・役割・時点・肯否が一致すると証明できた場合だけ、Observationの既存理由文＋対象評価文を一度にまとめる。重複から二度の経験・強さ・重要性は推測しない。

既存follow_idsが一意に選んだ評価は、他の評価がある場合も同じspanの証明済み理由／対象をsupportへ戻す。この支持修復の適用範囲はexact duplicateだけではなく、他rowがconcrete_effortまたは同一targetに限られる既存選択条件内。意味選択・rank・Move数・selected contributionを増やさず、今回はLIMITEDの選ばれた一組だけをReceptionにする。全三組のReception受入れ完了とはしない。

新規の重複全文撤回は引き続きUNRESOLVEDで、両方の三ownerを残す。別反応の独立REVISE併記はPARTIALで意味保存する。旧source形は既存のcheckpoint不一致／旧canonical質問の入口だけで再導出し、完全identity照合を維持する。旧IDへ新しい意味を貼らない。

実初回はQ1/Q3_FREE・両欄配置でPRE_QUESTION＋本文保存へ回復。本文の独立reader／最終gateは変更しない。6owner/4relationはObservationで保持、Receptionは選択済み一組のLIMITEDであり、未選択内容を選択済みに偽装しない。全file責務は01A u269、実本文・検証はAPI handoff／06、優先順位はweekly§5.6.19。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。

残件：同じ回答に独立訂正を併記した後は、意味はPARTIALで保存できるが、必要Observation contribution選択がstage1_required_observation_unrealizableとなりMEANING_UPDATED_BODY_UNAVAILABLEを維持する。単独曖昧撤回もANSWER_UNREFLECTEDで新本文なし。初回の完全一致二文は回復したが、「私は」を付けた近似文・別欄に分かれた二組の初回は反復／関係分断の既存gateで停止する。全三組Receptionのpair-only閉包、関係の説明反復と固定的な受け取り、2 received＋2評価、有限対象撤回後の不自然さ、旧receivedのgiver帰属、既存共有17失敗・same100・本人実機・正式Product Readも残る。

次は初回一体単位の選択内容と受け取りを、出典ごとの意味を保った構成として改善する。今回の限定回復を商品完成へ換算しない。10/17確認点、10/31残件線・12/18リリース目標とPiece/Analysis主枠を維持する。


## u270 — 2 received＋2評価のsource保持漏れを修復（2026-10-15 JST）

4文以上の入力で既存span順位が後半の明示評価pairとreceived pairをshouldへ下げ、sourceとして認識済みの経験が選択から欠けていた。threadの既存final projection内で、理由・未成立contextのない明示評価pairがexact2あり、既存の最大3 dutyが全required/should本文ownerを保持できる場合だけ、各pairをrequiredへ戻す。2 received＋2評価の合成Q3_FREE入力は、両欄配置で8ownerを保持し、既存LIMITEDの3 Moveから初回本文を返す。対象・肯否・評価時点を変えた対照でも各経験の帰属を保持する。

u253/u256の既存保持責務の欠陥修正であり、source文法・意味schema・NORMAL資格・Move上限・Observation contribution上限・作者・独立reader・品質gateは変更しない。新しい昇格はthread source ownerが明示的に有効化し、直接生成経路は従来の既定投影を維持する。追加の独立材料を黙って落として枠内に収めず、理由付き／未成立context付きの二組をこの修正へ含めない。

旧checkpointはretention昇格だけを無効にした旧source planから完全再導出し、既存のID・canonical質問照合を通す。未変更u268（05d3040）の合成Q1/Q3_FREE初回・回答計12例はu269でも同一であり、完全checkpoint・本文有無・state・reason_codes・偽checkpoint拒否を照合した。旧質問が現行planでも完全canonicalなら、未保存の新回答は新しい完全checkpointを作れる。旧IDへ新しい意味を貼らない。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。

残件：Q1の同じ4経験は既存Observation contribution上限で本文が出ない。Q3でも「納得した」から「満足している」への訂正はRESOLVEDで保存されるが、更新後のObservation選択が上限を超え、MEANING_UPDATED_BODY_UNAVAILABLEとなる。旧初回本文を現在本文へ戻さない。u269の重複理由文の全経験Reception、近似文／別欄二組、関係の説明反復と固定的な受け取り、§9.2/9.4の商品品質、有限対象撤回後の不自然さ・giver帰属・既存共有17失敗・same100・本人実機・正式Product Readは未解消。

全file責務は01A u270、実本文・検証はAPI handoff／06、優先順はweekly§5.6.20。


## u271 — 重複理由文の各出現と別のreceived経験を初回Receptionへ保持（2026-10-15 JST）

u269では重複二文の初回本文は復帰したが、Receptionは選択済みの一組に限られていた。今回、同じ欄全体が隣接する完全一致の理由付き満足二文である場合にだけsourceへ同一性の証明属性を付け、二つの閉じた理由・対象・評価の三owner群を別々のrequired dutyとして保持する。独立したreceived経験が一組ある合計三Moveでは、等価な二つの理由付き受け取りを既存の二Move一文へ結び付け、received経験も別文に残す。六核・四関係・二つのMove／expression・出現別の根拠は統合しない。重複から二度の経験や強さを推測しない。

既存のLIMITED exact3検証とsource照合を各Moveで行い、独立readerが実本文から双方の理由・対象・評価・時点を読めた場合だけ一文を共有する。任意の文字列重複除去ではない。既存pair readerの分岐とObservationの二文全体照合を追加し、反復検査・coverage・gateは緩和しない。u269のObservation作者と選択済みsupport修復はそのまま保持する。

旧u269のcheckpointは新しい証明属性を付けないsource全体から再導出し、旧本文まで維持する。u268以前は既存の別legacy分岐を保持。入口は既存のcheckpoint不一致／既発行canonical質問に限り、完全checkpoint・ID一致を必須とする。偽ID／質問拒否やunresolved_predecessorの境界は広げない。未変更bd31cd4から取得した合成Q1／Q3_FREE各6件、計12件で初回・曖昧撤回・独立訂正併記の完全checkpoint／body_state／本文／reason_codes一致を検証した。

適用境界は、原文同一fieldの完全一致二文・独立した第三の受け取りがある三Move・full／standard／LIMITED。重複二文だけの入力、両field各二文の十二核、別の理由、近似文、他者／引用、否定・程度付き満足・納得、PREMIUM複数round全般の完成は含まない。u269の認識文法は広げず、今回の証明属性は選択上の限定条件である。

STRUCTURE_MAP_DELTA_PRESENT。責務は01A u271、実本文・検証はAPI handoff／06。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。

次の第一候補は、独立訂正併記後に必要Observation contributionがstage1_required_observation_unrealizableで止まる箇所を、選択内容から実本文まで通すこと。現在もPARTIALの意味は保存するがMEANING_UPDATED_BODY_UNAVAILABLE、単独曖昧撤回はUNRESOLVED／ANSWER_UNREFLECTEDで新本文なし。古い初回本文を現在本文へ戻さない。関係の説明反復と固定的な受け取り、Q1の2 received＋2評価におけるObservation上限、有限対象撤回後の不自然さ、旧receivedのgiver帰属、共有17失敗・same100・本人実機・正式Product Readも残る。10/17確認点・10/31残件線・12/18目標とPiece/Analysis主枠を維持する。


## u272 — 訂正後のQ3本文停止を既存の意味・上限を保って修復（2026-10-15 JST）

同一欄の理由付き満足二文＋別欄のreceived経験について、曖昧な全文撤回に独立した反応訂正を併記したQ3_FREE回答後は、両欄配置でMEANING_UPDATED_BODY_UNAVAILABLEからPARTIALLY_REFINEDへ回復。曖昧撤回は未反映と明示し、受理済み訂正と両出現の受け取りを保持する。2 received＋2 plain評価の訂正も両配置でREFINEDの新本文を返す。単独の曖昧撤回はUNRESOLVED／ANSWER_UNREFLECTEDを維持する。

u269〜271に記録した対象Q3の上限診断を訂正する。今回の再現では必要Observation contributionは6、既存capは8で、投影・生成・独立逆読解を通過していた。停止原因は、独立したsource groupを同じgeneric grammar role由来のsemantic arcと扱う最終検査での誤認、訂正後の重複理由二組に同じ受容predicate familyを割り当てる不整合、欄を入れ替えた訂正評価でinventoryとselectorのretained group順が異なる不整合の三点。過去の停止事実は保持するが、そのQ3原因記述を現在の判断に再利用しない。Q1の既存上限残件は別である。

既存Plan内で証明済みの重複理由二組へattention／felt_responseを割り当て、既存primary_burden_first順により二組を隣接させる。訂正評価のretained groupはowned集合を変えずsource順で導出する。既存Sentence Surface内では、受理済み回答と評価があり、重複理由の証明または訂正評価の属性がある限定経路に限り、required relationの連結成分をsemantic arcのidentityに使う。grammar roleは保持し、同じ成分の分割は引き続き拒否する。新しいfragment正当化atomは足さない。

u253/u264/u271の既存意味と§9.4の多対一可視unitを接続する整合修正。source認識・意味schema・checkpoint生成／旧再導出・NORMAL資格・Move数・Observation contribution上限・作者・独立reader・最終gateは変更しない。公開API/DTO/DB/SQL/RN・製品依存も不変。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。

残件はQ1の2 received＋2評価における既存Observation上限、近似文／別欄二組、関係の説明反復と固定的な受け取り、有限対象撤回後の不自然さ、旧receivedのgiver帰属、既存共有17失敗・same100・本人実機・正式Product Read。今回はQ3_FREEの対象訂正系列を閉じた範囲であり、PREMIUM複数round全般や§9.2/9.4の商品品質の完成へ換算しない。RN全suiteは今回再実行せず、以前の26 PASS/5 FAILを解消したとはしない。

全file責務は01A u272、実本文・515検査と保存／RN確認はAPI handoff／06、次作業はweekly§5.6.22。


## u273 — 理由・対象・評価を一文で保持し、同じ評価の説明反復を減らす（2026-10-15 JST）

本人が明示した一つの理由と評価対象が同じ肯定・程度なしの満足へつながる場合、二関係を別文にして評価を二度出すObservationを一文へまとめた。sourceで証明済みの完全一致二出現も、六核・四関係・出現別根拠を保持して一文を共有する。原文同一性の証明がない近似文・別欄の別経験を統合しない。

既存Sentence Surfaceの_render_relationで、source_owned_result_appraisal_reasonが証明する閉じた理由・対象・評価だけを実現する。既存Observation Gateの_body_inverse_reason_appraisalは作者を呼ばず、可視一文全体から三役割を読み、bound全核・全required関係と一致した場合にだけ二本（重複は四本）の関係を証明する。その関係に限って、共有評価では成立しない隣接引用条件を全体構文の照合へ置き換える。無関係な関係・coverage・反復・最終品質検査は維持する。

意味選択・source認識・checkpoint・旧再導出・Reception・各上限は変更しない。旧二出現planに同一性証明がない場合、または旧撤回後に同じ原文二出現の片方だけ残る場合は従来の表現を保持する。歴史checkpoint fixture／IM03 proofは変更しない。API/DTO/DB/SQL/RN・製品依存・Piece/Analysisへの変更なし。

保存確認で、単独理由付き満足＋別欄receivedの反応訂正はRESOLVEDの意味を保存してもMEANING_UPDATED_BODY_UNAVAILABLEになる既存残件を再現した。未変更u272の二つの作者／検証fileと現行を、3対象形×両欄の6条件で比較し、同じ停止を確認した。別source成分の二行がsemantic_arc:bounded_relationを共有するため、最終検査がrequired_arc_fragmented_without_reasonで拒否する。投影・生成・独立逆読解と必要5核／3関係の保持は通過する。u272のsource成分identity適用条件が重複理由または評価自体の訂正に限られているためで、上限や今回の一文作者が原因ではない。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。

受け取りの反復と言い換え中心の内容、引用と説明的な文章、Q1の2 received＋2評価の既存上限、近似文／別欄二組、有限対象撤回後の不自然さ、旧receivedのgiver帰属、既存共有17失敗・same100・本人実機・正式Product Readは未解消。今回の短文化を§9.2/9.4の商品品質完成へ換算しない。

次は、既存_observation_surface_atomsで単独理由付き評価と別経験訂正のsource成分を識別し、旧checkpointの完全再導出・同じ経験の不当分割拒否を保って保存後本文へ通す。その後も初回一体単位の受け取り内容を既存§9.2/9.4へ戻して改善する。10/17確認点・10/31残件線・12/18目標、Piece/Analysis主枠を維持する。

全file責務は01A u273、実本文・検証はAPI handoff／06、優先順はweekly§5.6.23。


## u274 — 単独理由付き評価と別経験の訂正後本文を保存・再表示へ戻す（2026-10-15 JST）

u273で残した「単独理由付きの満足＋別経験の反応訂正」の本文停止を修正した。理由・対象・評価の一文と、訂正されたreceivedの一文に、元のsourceの連結成分に対応する別々のarc identityを与える。必要5核／3関係を保持したまま、対象Q3_FREE系列の回答後はMEANING_UPDATED_BODY_UNAVAILABLEからREFINEDへ進み、訂正後本文を保存・再表示できる。

既存_observation_surface_atomsへ既存plan/resolverを渡し、source_owned_result_appraisal_reasonが一組で、元の同欄・同文出現が一回、answer_interpretation_unresolved境界がない場合に、既存u272のsource成分identityを適用する。受理済み回答・thread source契約・既存関係型の条件も保つ。撤回後の一組だけを原文一出現と誤認せず、未解釈撤回の旧checkpointも新分岐から除外する。重複理由／訂正評価の既存u272分岐は変更しない。

同じsource成分を二行へ不当に分割した場合は引き続きrequired_arc_fragmented_without_reasonで拒否する。正当化atomの追加、gate緩和、意味選択・source認識・checkpoint schema・旧fixture／IM03 proof・本文作者・独立reader・Reception・各上限の変更はない。API/DTO/DB/SQL/RN・製品依存・Piece/Analysisも変更しない。

**BOUNDED_IMPLEMENTATION_WIP / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・未配置・Draft/open/unmergedを維持する。

受け取りの反復と言い換え中心の内容、引用と説明的な文章、Q1の2 received＋2評価の既存上限、近似文／別欄二組、有限対象撤回後の不自然さ、旧receivedのgiver帰属、既存共有17失敗・same100・本人実機・正式Product Readは残る。今回の修復をPREMIUM複数round全般や§9.2/9.4の商品品質完成へ換算しない。

次は、回復した初回／訂正後の実本文を使い、既存§9.2/9.4の内容形成として、評価の言い換えに寄ったReceptionを改善する。今回閉じた別成分identityの停止を第一候補へ戻さず、上限拡張を自動的な次工程にしない。10/17確認点・10/31残件線・12/18公開目標とPiece/Analysis主枠を維持する。

全file責務は01A u274、実本文・検証はAPI handoff／06、優先順はweekly§5.6.24。


## u275 — 理由付き満足のLIMITED受け取りへ、選択済みの注意対象を明示（2026-10-15 JST）

理由付き満足のLIMITED Receptionが「その理由で満足したのですね」という評価の再表現で終わっていたため、既に選択済みのATTENTION / ATTEND_TOを本文に接続した。本人の明示理由・実行済み対象・肯定無程度の満足と時点を保ち、理由に注意を向ける主観述語で返す。NORMALの読み、source認識、意味schema、checkpoint、各上限は変更しない。

作者と独立readerは同欄・同文の原文出現を各自確認し、一出現または既存の完全二組証明がある場合に新表現を使う。旧u267で二出現の片方だけ残るcheckpointは旧本文を維持する。旧fixtureを変更しない。readerは三役割、時点、本人の理由をsourceと照合し、原文改変・理由の唯一化・成長の捏造・旧確認文への逆戻りを拒否する。

**TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・Draft/open/unmerged・未配置を維持する。これは選択済み注意の可視化であり、§9.2/9.4全体の経験としての受け取り完成ではない。説明的な硬さ・反復、Q1の4経験上限、近似文／別欄二組、有限対象撤回後の不自然さ、旧receivedのgiver帰属、共有17失敗・same100・本人実機・正式Product Readは残る。

全file責務は01A u275、実本文・検証はAPI handoff／06、次はweekly§5.6.25。


## u276 — 満足の対象だけを撤回した後の理由・評価を有限文へ戻す（2026-10-15 JST）

満足の対象だけを本人が撤回した後、残存する理由→満足を「によって気持ちが生じることをどちらの側も残したまま、感じています」と返す不自然なReceptionを修正した。撤回した対象を復活させず、本人の理由・肯定無程度の満足・評価時点・選択済みATTENTIONを文章化する。初回三役割、source認識、意味選択、checkpoint、NORMAL資格、各上限は変更しない。

source_owned_relational_focusはplanありの本文経路だけで、同一sourceに残る理由／満足exact2・withdrawn_source_event・単独user_stated_cause・本人・肯定無程度・過去現在を確認する。planなしの選択／reference-mode導出は不変。既存作者と独立readerはLIMITEDのATTENTION/ATTEND_TO、RELATIONAL_NONCOLLAPSE/PRESERVE_BOTH_ENDPOINTS、二bindingと理由関係focalを照合する。理由削除・別理由・他者・否定・時点変更・因果逆転・唯一化・撤回対象の復活を拒否し、有限文reader失敗をnominal fallbackで救済しない。

**TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・Draft/open/unmerged・未配置を維持する。今回の有限文修正を経験理解・§9.2/9.4全体の完成へ換算しない。固定的で説明的な表現、撤回後に別received経験がReceptionへ選ばれない状態、Q1の4経験上限、近似文／別欄二組、旧receivedのgiver帰属、既存共有17失敗・same100・本人実機・正式Product Readは残る。

全file責務は01A u276、実本文・検証はAPI handoff／06、次はweekly§5.6.26。


## u277 — 満足対象の撤回後も別received経験をReceptionへ残す（2026-10-15 JST）

満足の対象だけを撤回した後、理由→満足と別received経験が意味・Observationに残るのに、別経験だけがReceptionから落ちる不具合を修正した。理由関係が残るため既存の孤立撤回判定へ入らず、lived_changeの優先でcurrent_burdenが候補除外されていた。source所有が確認できる理由／満足と一つのoriginal received組を、既存2 Moveへ分けて保持する。撤回対象の復活、二経験間の因果や本人が述べていない価値判断は加えない。

u276の同一source内の理由／満足exact2・withdrawn_source_event・単独user_stated_cause・本人・肯定無程度・過去現在という証明を既存plan owner内のhelperへ抽出した。これに加え、回答由来nucleusなし・残りが一つのreceived組という条件で_thread_retained_reaction_groupsから二つのdutyを返す。選択は既存LIMITED ATTENTION/ATTEND_TOの全source MATERIAL_WEIGHT/RECEIVE_AS_MATERIALを保ち、Moveごとのcontributionを理由／満足と別経験へ分離する。validatorと作者非依存readerはexact2 Move、required、reception_act順、sourceから再導出したduty tuple一致、理由側のselected contribution exact2、focalなしを確認する。従来のRELATIONAL_NONCOLLAPSE/PRESERVE_BOTH_ENDPOINTS分岐も維持する。schema・source認識文法・NORMAL資格・各上限を拡張せず、既承認の選択内の欠落を直した。

**TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・Draft/open/unmerged・未配置を維持する。今回の欠落回復を§9.2/9.4の経験理解・受け取り全体の完成へ換算しない。固定的な説明／言い換え、対象撤回後の複数receivedや追加actionを含む範囲、Q1の4経験上限、近似文／別欄二組、旧receivedのgiver帰属、既存共有17失敗・same100・本人実機・正式Product Readは残る。

全file責務は01A u277、実本文・検証はAPI handoff／06、次はweekly§5.6.27。


## u278 — 評価の訂正・撤回後も残存理由の状態と元の時点を保つ（2026-10-15 JST）

満足の評価を否定へ訂正、または評価だけを撤回した後、独立して残る理由の状態を「今は…感覚が前に出ています」と誤って実現する不具合を修正した。意味側は本人が述べた肯定のfact/stateと過去／現在を既に保持しており、本文作者が孤立理由を汎用の現在感覚へ流していた。元が過去なら「当時の状態として」、現在なら「入力した時点の状態として」と実現し、理由を訂正後の否定評価へ結び直さない。

既存sentence surfaceのthread用単独Observationで、original memo/memo_action・required/explicit・本人・肯定fact/state・過去現在・appraisal_explicit_reason／reasoned_result_appraisal・relationなしを限定して実現する。既存gateの_body_inverse_intervening_eventsは、source spanと欄、全体で未接続の理由、型・時点・本人・極性を照合し、本文の状態文と引用内容を作者非依存に読む。source認識、checkpoint、plan、selected reception、Reception作者、schema、NORMAL資格、各上限は変更しない。

§9.2/9.4の受け取り内容を再診断した。対象LIMITEDはATTENTION/ATTEND_TOとMATERIAL_WEIGHT/RECEIVE_AS_MATERIALを選び、focal_relation_refはない。既に豊かな解釈が選択されていて文面だけに届かない状態ではない。NORMALの別経路にある満たされた感覚をLIMITEDへ移植すると、選択された意味を越える。したがって今回の状態／時点修復を、固定的な注意・説明文から入力固有の受け取り内容が形成できたという合格へ換算しない。

**TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR、初回一体単位未完了。** 正式受入0/3・candidate_ready=false・automatic_progression=false・Draft/open/unmerged・未配置を維持する。固定的な注意／説明文の内容形成、§9.2/9.4、対象撤回後の複数receivedや追加action、Q1の4経験上限、近似文／別欄二組、旧receivedのgiver帰属、既存共有17失敗・same100・本人実機・正式Product Readは残る。631件PASSを既存共有17失敗の解消とはしない。

全file責務は01A u278、実本文・検証はAPI handoff／06、次はweekly§5.6.28。


## u279 — 否定訂正後も別received経験を受け取りに残す（2026-10-15 JST）

理由付き満足を否定へ訂正した後、別のreceived経験がObservationには残るのにReceptionから落ちる欠陥を修復した。訂正評価と別経験が同じcurrent_burden候補になり、既存の代表選択で一方が落ちていた。既存plan ownerの_thread_retained_reaction_groupsで、証明済みの二経験を別々の既存2 Moveへ保持し、既存作者・独立readerから本文へ戻す。

適用は、source-ownedな評価関係exact1、回答核exact1（本人・否定・無程度の満足・original_occasion・過去／現在）、同一原文の理由／対象exact2、孤立した肯定fact/stateの理由、残余required textがoriginal received exact1の場合。理由と対象の原文range・field/span・所有、関係閉包を確認する。理由はObservationだけへ残し、否定評価へ因果を付け直さない。追加action・複数received・理由なし評価・明示的な回答時点への訂正・別回答併記をこの修正へ含めない。source認識、意味checkpoint、schema、NORMAL資格、各上限、作者／独立reader、公開API/DTO/DB/RNと製品依存は不変。

TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR、初回一体単位未完了・正式受入0/3・candidate_ready=false・automatic_progression=false・Draft/open/unmerged・未配置を維持。今回の欠落回復を§9.2/9.4の受け取り内容形成全体の完成へ換算しない。固定的な説明／反復、対象外の複数経験や回答時点変更、Q1上限、近似文／別欄二組、giver帰属、既存共有17失敗・same100・本人実機・正式Product Readは残る。

全file責務は01A u279、本文・検証は06／API handoff u279、次作業はweekly§5.6.29。

## u281 — 二経験の組別意味／受け取り対応（2026-10-15）

STRUCTURE_MAP_DELTA_PRESENT。本人の明示評価（満足／納得）exact1組と本人received対比exact1組を、既存source認識と全required所有の範囲で別成分として比較し、whole候補／ReadingConsequence各exact1へ結ぶ。理由は既存の0/1。u279の当時の満足を否定へ訂正する範囲では、孤立理由をObservationだけに残し、対象／否定評価とreceivedの既存2 Moveへ別々の主観内容を結ぶ。追加action・複数received・曖昧／重複owner・明示回答時点変更等へ広げない。

新しいprivate `ComponentReceptionOpportunityV1` exact7（schema_version、opportunity_ref、move_ref、reception_act、component_ref、basis_contribution_refs、bound_relation_refs）を、選択済みwhole・component・既存Move・全所有根拠へbindする。同じact分類でも別opportunity／claim／traceを持つ。旧RetainedReceptionActRow exact3と旧validatorを保持し、新versionだけdispatchする。独立closureはsource Move、target/support、組、relation、basisとparent/envelopeの分類を照合する。訂正後の3成分のうちReception対象は2成分で、第三Moveは追加しない。既存意味型／内容型・Human Reception作者・独立gateを使い、公開API/DTO/DB/RN、source認識、各上限は変更しない。

全変更fileの地図は01A末尾u281、実結果は06／API handoff末尾u281。TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR。初回一体単位未完了、正式受入0/3、candidate_ready=false、automatic_progression=false、Draft/open/unmerged・未配置。

初回は「理由への注意」から理由関係focalを持つ「満足の拠り所」へ、否定訂正後は評価の復唱から「出来事と満たされた感覚がないことの両方」の受け取りへ変わった。一方、receivedは「嬉しさにはつながらなかったのですね」という言換えのままで、初回の理由側も関係説明に寄っている。NORMAL分類・carrier追加・検査成功を§9.2/9.4の商品完成に換算しない。次は、選択済みRELATIONAL_NONCOLLAPSE／PRESERVE_BOTH_ENDPOINTSとreceived本文の接続を、作者・作者非依存reader・実保存本文の同一単位で改善する。新しい価値観・原因・目標・相手意図を補完せず、意味契約の追加が必要なら不足を具体化する。Mashへ未合格本文のProduct Readを求めない。既存共有17失敗、same100、Q1上限、giver帰属、本人実機・正式受入は今回解消していない。10/17確認点・10/31残件線・12/18公開目標とPiece/Analysis主枠を維持する。

## u282 — 選択済みreceived対比の本文接続（2026-10-15）

STRUCTURE_MAP_DELTA_PRESENT。既存Human Reception作者に組別selected decisionを渡し、出来事だけでは表せない本人の経験として対比を受け取る。独立readerも同じsource所有と内容を実本文から読む。private/public型・source認識・意味選択・DB/RN不変。全変更fileは01A u282、資格と残件は8/28意味設計u282、実検証は06／API handoff u282。TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR。初回一体単位未完了、正式受入0/3、candidate_ready=false、automatic_progression=false。既存Draft/open/unmerged・未配置を維持する。

## u284 — sourceに閉じた同一対象のgrouped意味（2026-10-16）

source ownerが原文range、役割、raw nucleus所有、対象参照先と参照range、外側markerを保持する。resolverで全評価役割・任意理由を既存parserから再照合し、received側も対象・感情・時制を原文から再照合する。意味ownerはexact4/5 node・3/4 edgeの新private `GroupedAppraisalReceivedConfigurationV1`（schema 1.1）へ結び、旧configuration/schemaをそのまま残す。typed-axis反事実は、その観測された端点ペアにだけ作用する。

第二Moveの新private `EmlisSharedTargetExperienceAppraisalContent`（cocolon.cmee.emlis.shared_target_experience_appraisal.v1）が4役割・3関係・参照qualifier2件を持つ。第一Moveは元の評価／理由、第二Moveは同じ行為の受動場面と満足の区別を受け取る。理由ありの第一Moveへ評価の直接facetを二重に付けず、whole meaningには保持する。content所有順を命題と独立投影の双方で照合する。manifestは73型、旧型のfield／versionは不変。

既存Observation作者が二段対比を一つの観測文で表し、Human Reception作者が選択内容を既存2文へ接続する。作者非依存readerは全役割・原文・関係・対象・否定・各時点・任意理由・選択されたbindingを確認し、平坦化した外側対比を旧文法へfallbackしない。訂正・撤回で適格性を失った共同読みは全役割の証明と外側関係を解除し、残る経験を既存更新経路へ渡す。

新source認識前の完全checkpointは、旧source plan・質問を厳密に再導出する分岐で保持する。旧checkpointのIDだけを新解釈へ貼り直さない。公開API／DTO／DB／RN、製品依存、質問・Move・contribution上限、既存の歴史fixtureは不変。

STRUCTURE_MAP_DELTA_PRESENT。意味の4/5役割・3/4関係を、新しい一候補と既存2 Moveへ接続する。u281の関係未明示の別組を統合する許可ではない。source対象外は旧経路保持。独立readerは役割交換・参照差替え・否定／時制・因果追加・外側平坦化を拒否する。

関連754 PASS＋現行identity別run1 PASS、保存16 DTO／RN16件を確認。PRODUCT_NOT_CLEAR・初回一体単位未完了・正式0/3・未配置。全fileは01A、設計8/28、契約05、実検証06/API handoff u284。

実装commit：[81f52ef](https://github.com/MassyuRed/mashos-api/commit/81f52ef02cc74cd889904ff80d0185bd0a7d3fee)。API16pathのremote全文・blob SHA・変更集合・親commitを照合済み。


## u285 — 訂正後に残るreceived対比へ同時性を加えない（2026-10-16 JST）

u284の同一行為・二段対比の初回から満足を否定訂正／撤回した後、残るreceived対比が「異なる向きのまま同時にあります」となっていた。原文は同時性を述べていないため、未改変の原文二端点を「の一方で…とあります」という既存の時間中立な対比文法へ接続した。

原文の共同読みをresolver付きで再検証でき、更新後はその共同読みが失効し、received関係が完全一致で残り、両端nodeが既存失効属性の除去以外に変わっていない場合だけ適用する。原文の対比・肯否・各端点の時制を引用から保持する。新しい共同読みを更新後へ存続させず、意味選択・checkpoint・Reception・source認識・schema・上限・公開API/DTO/DB/RN・製品依存を変えない。

TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR。初回一体単位未完了、正式受入0/3、candidate_ready=false、automatic_progression=false、Draft/open/unmerged・未配置を維持する。

検証・実本文は正本06／API handoff u285、再開位置はweekly§5.6.35。初回の説明・受容述語反復、理由なし否定訂正後のReceptionからreceivedが落ちる問題、更新後の一般的な受け取りは残る。一般receivedの旧「同時に」は対象外であり今回全面解消していない。訂正後の共同読みを一般化せず、次は残る二経験をそれぞれ選ぶ既存経路と、既承認意味の範囲を照合してReception欠落を扱う。新しい意味契約が必要なら不足と最小案を具体化する。既存共有17失敗・same100・Q1上限・giver帰属・本人実機・正式Product Readも未解消。Mashへ未合格本文の確認を求めない。10/17確認点・10/31残件線・12/18公開目標とPiece/Analysis主枠、管理評価53.25％を維持する。


## u286 — 理由なし否定訂正でも残った経験を受け取りへ保持（2026-10-16 JST）

u284の理由なし共有対象入力から満足だけを否定訂正した後、未撤回のreceived経験がReceptionから落ちる欠陥を修正した。同じcurrent_burden分類の代表選択で一方を捨てず、訂正評価とreceived対比を既存2 Moveへ別々に保持する。

emlis_answer_update._active_planで成立する一時的な選択証明を、既存response→human_reception_plan→opportunitiesとdepthへ引数で渡す。source認識・核／関係・checkpoint・schema・NORMAL資格・Projection・作者／reader文法・公開API/DTO/DB/RN・依存・各上限は不変。原初共同groupと外側対比は失効したまま、更新後はLIMITEDを保持する。一般の理由なし訂正を一括で拡張しない。

詳細・実検証は正本06／API handoff u286、全変更file責務は01A u286、再開順序はweekly§5.6.36。LIMITED Receptionの既存本文inverseは作者replayを含む。今回その経路を変更せず、Reception全体の作者非依存検証が新しく成立したとは報告しない。初回の説明・受容述語の反復、訂正後の一般的な受け取り、理由の有無による受け取り方の差は未解消。

TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR。初回一体単位未完了、正式受入0/3、candidate_ready=false、automatic_progression=false、Draft/open/unmerged・未配置を維持する。


## u287 — 直前文を検証した共有対象評価参照で二重説明を削減（2026-10-16 JST）

u284初回の第2文で行為・評価時点・満足をもう一度全文説明していた箇所を、検証済みの直前文への「その満足」という参照に変更した。理由0/1の既存共有対象だけを扱い、2 Move／2文と内外の対比を保持する。改善は冗長性・読みやすさの限定差分であり、受け取り内容形成全体の完成ではない。

既存human_reception作者へ参照可否を渡し、observation_gateの既存preceding_contextを共有対象readerまで接続した。source認識、核／関係、checkpoint、意味schema、NORMAL資格、Projection、2 Moveの選択、公開API/DTO/DB/RN、依存と各上限は変更しない。訂正で初回共同読みが失効する条件とu285/u286の残存経験保持も維持する。

詳細と検証は正本06／API handoff u287、変更file責務は01A u287、再開順序はweekly§5.6.37。独立性は今回の有限文readerと前文のsource-owned読みの範囲。既存の全文inverseには作者replayがあり、Reception全体が作者非依存になったとはしない。「受け取りました」の反復、初回の説明性と肯定的な受け取り内容、訂正後の一般的な受け取り、理由有無による差は残る。

TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR。初回一体単位未完了、正式受入0/3、candidate_ready=false、automatic_progression=false、Draft/open/unmerged・未配置。


## u289 — 承認済みの理由・対象・本人の充足を一つの内容型から本文へ接続（2026-10-16 JST）

Mashは2026-10-16 09:21:56 JST、u288の「明示された理由・対象・本人の充足を、一つの受け取り内容として保持する限定案」とRule18 §11.3の個別承認対象である旨を引用し、「うん、進めていいよ。」と明示承認した。新private内容契約の限定追加をこの承認で実装した。満足の意味／明示理由認識の既承認は取り直していない。u288の未承認表記は提案時の履歴であり、現行状態は本節を優先する。

理由付き初回のNORMALで、理由・行為・本人の充足を同じ受け取り内容として保持するEmlisReasonedExperienceAppraisalContent（cocolon.cmee.emlis.reasoned_experience_appraisal.v1）を追加した。理由を独立した「満足の拠り所」の説明で終わらせず、実行した対象について、明示理由に根差した本人内の充足の経験として本文へ実現する。理由なしの既存内容型は維持した。

新armは理由／対象／評価の3 binding、理由→評価と対象→評価の2 relation、満足のkind/polarity、理由時点と評価時点を保持する。旧EmlisAppraisalContent／evaluated-experience-v1のfieldとexact validatorは不変。型分岐・immutable tuple・canonical binding・既存論理契約manifestに追加（73→74）し、既存投影とphase_Aの期待再構成へadmitted_sourceを直接渡す。期待再構成は共通の純粋導出関数を使う検査であり、作者非依存の有限本文readerとは別である。

source認識・意味候補の採用資格・質問／Move／文数上限、公開API/DTO/DB/RN契約、依存は変更なし。新production file／engine／checker／serviceなし。稼働DB操作・deploy・mergeは0。

限定内容の接続は確認したが、「受け取りました」の反復、第一文の長さ／説明性、第二Moveの受け取り内容、訂正後の一般性は残る。全体の文章品質や§9.2/9.4の完成ではない。既存全文inverseには作者replayがあり、Reception全体を作者非依存とはしない。

詳細・実本文・検証は正本06／API handoff u289。全file地図の責務差分は01A u289、再開順はweekly§5.6.39。

TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR。初回一体単位未完了、正式受入0/3、candidate_ready=false、automatic_progression=false、Draft/open/unmerged・未配置。


## u294 — 承認済みの未変更received経験を更新後LIMITEDへ保持（2026-10-16 JST）

2026-10-16 11:26 JST、Mashがu293の限定案の実装を明示承認した。u293の未承認記載は提案時の履歴として保持し、現在の承認状態は本節を優先する。承認対象は、別欄の理由なし満足を当時の否定へ訂正する場合、または理由0/1の評価だけを撤回する場合に、未変更receivedの経験内容を更新後LIMITEDへ結ぶ資格とprivate内容対応の追加である。満足やreceivedの意味を再承認へ戻していない。

CMEEの全体LIMITEDと既存aggregateを保ったまま、received exact1の局所経験内容を現在のsource・accepted更新・意味・Moveへ一意に結ぶprivate Eligibility／Contentを追加した。局所二端点とwhole basisを区別し、現在のaggregate claim／trace／projectionへの結合と局所sealを検証する。既存wholeの意味を別解釈へ書き換えず、Selected whole用のComponentReceptionOpportunityV1も流用しない。

source replayは原sourceの再admitと既存_prepare_answerによる意味更新再導出であり、本文作者replayとは別である。唯一のHuman Reception作者は選択済み局所内容を実現し、有限readerがsource qualifier三軸・左右role・ref再計算と実本文を照合する。source candidate／contribution IDも現sourceから再導出し、全hashを再計算した改変を拒否する。source marker・global plan・公開metadataは追加しない。

STRUCTURE_MAP_DELTA_PRESENT。private型の正本は05 u294、意味境界は8/28設計u293/u294、既存6 production fileの責務は01A u294、実本文・検証・保存表示・次工程は06／API handoff u294。公開API/DTO/DB/RN・Piece/Analysis・依存・上限は不変。共有対象・同欄・混合更新・後続回答等は今回対象外。

TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR。初回一体単位未完了、正式受入0/3、candidate_ready=false、automatic_progression=false、Draft/open/unmerged・未配置を維持する。限定箇所の保持確認を§9.2/9.4全体、本人実機または正式Product Readの合格へ換算しない。


## u299 — received先行の未成立事項付き満足と旧source互換（2026-10-16 JST）

単一の本人received先行証明が未成立事項付き満足へ接続されず、同欄の順序で初回本文が停止／一般化する欠陥を修復した。source認識の欠落を既承認の三点へ戻し、既存LIMITEDを保持する。fresh対象のcheckpoint・核・関係・selectedは変わる。直接builderは旧既定、thread準備がfresh時の新認識を明示し、完全旧checkpoint／旧質問は独立private指定で全体を再導出する。旧Q1本文経路とAnalysisの直接利用を維持する。訂正後の単独ATTENTION文は既存本文markerへ接続し、意味・時点の有限reader義務を保ったまま停止を修復する。

STRUCTURE_MAP_DELTA_PRESENT。既存4 production ownerと新合成fixtureの正確な地図は01A u299。意味schema／資格／内容型・公開API／DB／RN／依存とアプリ全体の導線は不変。実本文・検証・限定範囲は06／API handoff u299、再開はweekly§5.6.49。初回の説明性・反復、共有対象／対象外更新は残る。TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR、初回一体単位未完了・正式0/3・candidate_ready=false・automatic_progression=false・未配置／未マージ。


## u301 — 初回の未成立三点と別received二点を個別選択（2026-10-17 JST）

2026-10-17 08:16:47 JST、Mashがu300の初回限定案に「うん、進めていいよ。」と明示承認した。Rule18 §11.3の追加資格承認は成立済み。u300の未承認表記は提案時の履歴であり、現在は本節を優先する。同じ承認を再要求しない。

既存の二成分比較へ初回だけを接続し、未成立・対象・満足の三点と、別received・反応の二点へ個別の主観内容を持たせる。thread projectionの限定資格、compositionの独立source／Move所有検査、input_specific_meaningのsource由来appraisal scope保持が変更owner。既存作者と独立readerを再利用し、collision・mutation検査を維持する。

STRUCTURE_MAP_DELTA_PRESENT。正確な実file責務は01A u301、意味境界は8/28設計u301／05、実本文・回帰・旧保存互換・29 DTO保存再表示は06／API handoff u301、再開はweekly§5.6.51。新file／型／schema／registry／上限は0。RN→API→service/store→保存read→RN、01B/CとPiece/Analysisの責務は不変。

TECHNICAL_CREDIT / PRODUCT_NOT_CLEAR。初回一体単位未完了、正式受入0/3、candidate_ready=false、automatic_progression=false、Draft/open/unmerged・未配置。NORMALや回帰成功を商品合格へ換算しない。


## u305 — 理由三点への既存SELF継続接続とsource世代の分離（2026-10-17 JST）

既存source認識のSELF received先行証明を、承認済み理由・対象・満足の三点へ接続した。理由の有限語形・三点所有・二関係・意味schema・Move資格・NORMAL資格を追加変更せず、同欄順序で落ちていた理由三点をfresh threadへ保持する。`legacy_received_reason_context` はsource再導出を選ぶprivate指定であり、新しい意味内容型や公開契約ではない。

STRUCTURE_MAP_DELTA_PRESENT。既存grounded plan／question／answer updateの3 ownerと検査の配置は01A u305。直接builderは旧認識を既定に保ち、fresh threadだけ新認識を明示する。完全旧checkpointを再導出する際はこの接続だけを旧指定に戻して他欄の現行能力を保持し、旧Q1本文経路を維持する。旧checkpoint保存済みretryは完全旧解釈、完成済み保存本文は非再生成。旧質問と現行質問が全体一致し回答checkpointが未保存なら旧版を識別できないため、現行source全体の再検証から新checkpointを作る既存動作を保持する。

作者／reader・公開API／DB／RN・依存と01B/C・Piece/Analysisの責務は不変。実本文・検証・互換証拠は06／API handoff u305、次作業はweekly§5.6.55。次は訂正後に未変更の理由付き満足が「理由への注意」へ弱まる内容欠落を意味選択から照合する。PRODUCT_NOT_CLEAR、初回一体単位未完了・正式受入0/3・candidate_ready=false・automatic_progression=false・Draft/open/unmerged・未配置を維持する。


## u307 — 訂正していない理由付き満足を経験として保持（2026-10-17 JST）

Mash承認済みu306を既存6 ownerへ実装。理由・対象・満足の未変更三点を、別received反応の一度の当時肯定訂正後も局所経験内容として満足Moveへ結ぶ。全体LIMITED／aggregate／核辺／checkpoint・二Move・Observationは維持。新private Eligibility／Content／selected carrierを加え、sourceと全aggregateを再導出して付替えを拒否。作者・有限readerは既存経験文法を共用する。

STRUCTURE_MAP_DELTA_PRESENT。正確なpath別責務は01A u307、意味／private契約は05と8/28設計u307、実本文・保存／再表示40 DTOと回帰は06／API handoff u307。完成済み本文は非再生成、未完成current checkpointは同じ意味・受理操作・event／旧履歴を保って現行本文へ再開する。新file／依存／公開API／DB／RNの変更なし。01B/CとPiece/Analysisの責務は不変。次はweekly§5.6.57を参照し、承認済み限定変更を再承認へ戻さない。PRODUCT_NOT_CLEAR・正式0/3・candidate_ready=false・automatic_progression=false・未配置。

## u315 — 追加回答後も理由付き満足を経験として保持（2026-10-17 JST）

Mashが2026-10-17 16:46:17 JSTにu314限定案を承認した。別received経験への一度の追加回答（現在／当時×肯定／否定）後も、未変更の理由・対象・満足を満足Moveの局所経験内容として保持する。全体LIMITED・aggregate・意味核辺・checkpoint・Observation・元反応／回答本文は不変。旧u307の当時肯定REVISE資格を維持する。

原required5核3辺・一意な原source2出現、独立した理由三点／received二点、round1・各回答1・RESOLVED・ADD exact1、原失効0・原核辺不変、追加回答核1／ABOUT1辺を出典から検証する。accepted／changed／evidence・subject・時点bindingと全required被覆、肯定3／否定2 Movesのtarget／support／evidenceを照合。現在のanchorも原本envelopeとし、時点証拠を回答へ結ぶ。PARTIAL・unknown・history/frame／legacy・複数／後続回答・共有対象・余剰材料・plain／unfinished・他更新は新資格外。

`STRUCTURE_MAP_DELTA_PRESENT`。既存private V1三型を再利用し、field／schema／manifest／validatorは変更しない。`emlis_answer_update.py`のREVISE証明、作者／有限reader、公開API／DTO／DB／RN、各上限、新file／依存、01B/C・Piece/Analysisの責務は不変。完成済み保存本文は非再生成、未完成current checkpointは同じ受理意味・operation・既存履歴を保って現行本文へ再開する。

101比較は対象60（必須48＋語／時点変種8＋程度4）だけの局所内容／selected型／Reception／text変更、非対象41は取得全record一致。checkpoint95例の意味・核辺・Move・Observation等は全一致。実service73ケース／RN146 DTO、保存38種全文をrootが読解した。主回帰と境界拒否の詳細は06／API handoff u315を参照。native stubによる合成RNで本人実機の追加確認ではない。

最新結果は06／API handoff u315、再開順はweekly §5.6.65。今回の追加承認を待ち直さない。説明の長さ・対象／語尾の反復など本文品質は残件。PRODUCT_NOT_CLEAR・初回一体単位未完了・正式0/3・candidate_ready=false・automatic_progression=false・Draft/open/unmerged・未配置。

## u317 — 丁寧形received先行の同一欄で後続評価を保持（2026-10-17 JST）

同じmemo／memo_actionの先頭にある単一SELF received経験のnegative過去丁寧反応を伝聞導入へ誤分類するsource認識を修復。既存本人受け手証明と実source「かったです」を条件に後続評価を保持する。共有report helper、作者／reader・意味資格／内容型・公開API／DB／RNは不変。currentの核辺・checkpoint・選択／Observationは修復に伴い変化する。

`_legacy_received_report_context` により旧sourceを完全再導出し、保存checkpoint／canonical questionと完全一致した場合だけ復元する。旧IDへcurrent意味を付け替えず、direct builderと以前のsourceモードを維持する。既存3owner内、production file／依存追加なし。STRUCTURE_MAP_DELTA_PRESENT。01B/CとPiece/Analysisの責務差分なし。

正確なpath別責務差分は01A末尾u317を参照。

主回帰1,584 pass、104比較36変更68同一、service52case／RN78 DTO、旧checkpoint14を確認。実本文・互換・失敗を含む検証は06／API handoff u317、最新再開順はweekly §5.6.67。次は同一欄の評価訂正／撤回後の受容保持10例を既存条件と比較する。現在形／名詞形／肯定反応、本文自然さ・周辺既存失敗も未解消。PRODUCT_NOT_CLEAR・初回一体単位未完了・正式0/3・candidate_ready=false・automatic_progression=false・Draft/open/unmerged・未配置。

## u319追跡 — 既存source・本文検査・checkpoint責務（2026-10-17）

`STRUCTURE_MAP_DELTA_NONE`。新production owner/公開経路はない。grounded observation planは有限経験/外側感情と内側推量、実contrast markerを証明。sentence surfaceは時点を加えない既存対比形、observation gateは両端原文と選択済みappraisalの独立文法、emlis_question/answer_updateは旧source checkpointの完全再導出を担当する。

既存 `mashos-api/ai/tests/test_cmee_emlis_source_scope_regressions.py` に、主体/推量/時制、NORMAL/LIMITED本文、44本文変異、旧checkpoint全payload・意味digest、既存nominal受容保持を追加。145件。現行identity fixtureのみ更新し、歴史的proofは変更しない。

最新実装・本文・検証は [u319監査](../audits/emlis_ai/Cocolon_EmlisAI_u319_CognitiveFeelingScope_and_ContrastBody_20261017.md)。元10例9→10、固定100は71で全record一致。次は入力固有受容と他の主体/時点誤認、E05/E06。PRODUCT_NOT_CLEAR・初回一体単位未完了・未配置。

### u320 — 認知内時間主題の本文復旧（2026-10-17）

既存source作用域で今後／これからのtopicを内側可能性へ保持し、外側現在感情・人topicとの混同を修復。自然変種3件は本文へ復帰し、元10／固定100の全recordはu319と不変。旧u319 checkpointは今回修復のみ無効にして完全再導出する。STRUCTURE_MAP_DELTA_NONE。意味型／受容内容契約・公開API／DB／RNは不変。受容の汎用性・問い・同欄REVISE4／WITHDRAW6は未解消。新appraisal armは未実装・未推奨で承認待ち工程にしない。本文・検査の版・保存互換は正本06／API handoff u320およびu320監査を参照。


### u332 承認済みの内部内容・source契約

u331案は2026-10-18にMashが個別承認した。本節が以後の差分正本であり、旧「未採用」記述は当時の履歴として残す。

- `EmlisReliefCognitionAppraisalContent`、schema `cocolon.cmee.emlis.relief_cognition_appraisal.v1`。既存appraisalの6fieldを保ち、schema_version／relief_binding_refs／loneliness_binding_refs／reaction／responseの5fieldを追加。role集合は非空・互いに素・appraised basis全体に閉じる。原03は2意味・3bindingであり2bindingへ潰さない。
- reaction=`BOUNDED_RELIEF_AT_REPORTED_RELIEF`、response=`LISTEN_TO_PRESENT_LONELINESS_UNDER_UNCERTAINTY`。RELATIONAL_NONCOLLAPSE／PRESERVE_BOTH_ENDPOINTSとATTENTION／ATTEND_TOを保つ。optional affect／stanceはNoneのまま。LIMITEDも元の対象選択を保ち、該当対比だけ同じ版付き内容を導出する。
- 受け付け済みの本人reaction・explicit current input・memo内別span・positive/pastの安堵・negative/currentの寂しさ・実contrast markerが必要。認知内の可能性は原文どおりで、過去の可能性も未来へ変えない。原文にない願望／必要性／他人意図／正否評価は選ばない。後置帰属はmemoとmemo_actionの両方で確認し、私有物をEmlisの所有へ移す内側一人称も資格外にする。
- joint slotは二対象が有効な間だけ存在する。originは訂正対象の由来として保持し、主観内容の再資格には使わない。実質問への完全引用訂正でのみ、安堵の否定・実際の被誘い等＋現在／過去の寂しさの完全節を新sourceから読む。引用された旧文は対象locatorに限定し、新本文の主体・否定・時点をそこから借りない。裸の回答へこのgrammarを広げない。
- 片側のREVISE／WITHDRAWで二つの共同facetを失効。対象の旧意味・辺をinactiveにし、実在する別経験の問いを用いた今回のexact残存形では、訂正内容と残る元感情・別対比を各既存責務で実現する。任意の多段会話・全残存組合せが完成したとはしない。
- independent readerはsourceと選択済みfacet、対象role、focal relationを再証明し、限定的安心／現在の傾聴を本文から読む。作者の再実行だけをoracleにせず、旧generic対比文へのfallbackで新facet欠落を隠さない。限定同義は通す。新content・proof helperはlanguage identityのAST閉包に含む。
- 新しいslot/originでcurrent checkpointは変わる。新モード不一致時だけu331意味を完全再導出し、canonical questionとcheckpoint全体が一致するとき復元する。以前のlegacy modeはu332資格も無効化する。旧checkpointの意味ラベルの付替えはしない。

全file責務は01A末尾u332。公開経路・他中核への変更なし。STRUCTURE_MAP_DELTA_PRESENT。
詳細・未加工本文・検証境界：[Cocolon_EmlisAI_u332_SourceBoundRelief_and_Listening_20261018.md](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u332_SourceBoundRelief_and_Listening_20261018.md)。

## u333 — 明示した本人主語の継続を修復／独立不明の保持境界を確定（2026-10-18）

原03の冒頭に「私は」を付けるだけで後節の主体証明が落ち、本文が停止していた。先行する名詞化された過去の安堵を実nucleus・完全source節で再証明し、実対比を経た現在の不確かな認知・寂しさに限って本人主語を継続する。わたし／僕／俺／自分、は／が、程度、過去の可能性、独立不明／別経験の併記を含む11例が本文生成へ改善。喜び等の一般肯定感情、先行する別人の文、私有物、引用・他人帰属へ適用しない。過去丁寧形の帰属もmemo／memo_actionで拒否。

新規意味は旧checkpointと区別する。u332の26例（11改善・15対照）のcheckpoint全体・核辺に対応するplan・selectedまたは同じ停止・本文・問いを完全復元。旧modeを全歴史source modeへ伝播。新規95検査、既存選択集合、current owner identityを重複除外して963 passed／8 failed／skip0。8件は旧replace無変化6・新規原03へ旧IDを要求1・今回直したexplicit_selfの停止を要求1。既存assertion／歴史fixtureは変更せず、現行成功・作者禁止の実変異拒否・旧意味復元を別に確認。前回Q3旧本文期待3件はこの集合に含めず、解消したと扱わない。

実service＋隔離PGlite SQL/RPC11ケースと同じ11DTOのAPI client／hook／Modal確認を実施。Free／Plus／Premium、5訂正・撤回、旧完成非再生成、checkpoint前／後の中断、GET／start、元入力・履歴・close/reopenを確認。checkpoint前は現行生成、旧checkpoint後は旧意味を保持するためUNAVAILABLE/body_not_validatedのままであり、復旧成功へ水増ししない。native/HTTP/Auth stubで、実機・本番ではない。

STRUCTURE_MAP_DELTA_NONE。既存production 3owner、test1・fixture1を追加しcurrent owner identityを更新。意味型・contract数77・公開API・DB・RN・依存・外部AI・費用・配置は変更なし。

独立した「何が不安なのか、私にもまだわからない」はObservationに残るがReceptionで落ちる。2moveの試作ではLIMITEDの一claimが3対象全体のMATERIAL_WEIGHTになり、承認済み二反応が消えることを実出力で確認した。試作は撤回済み。全体LIMITED／一claimを保持したまま、安堵・寂しさのlocal内容を独立不明と併存させる限定保持契約を次の個別承認案とする。既存retained型は更新後／過去経験等の資格が異なるため無断転用しない。作業規則18 §11.3の内部内容契約変更に当たるため、具体案を監査に記載。

原文の反復・長文、独立不明のReception保持、一般入力・主体／時点の未対応、E04深さ／E05問い／E06〜E09は残る。「私も」の初回、および新しい訂正文自体に「私は」を含める安堵否定等は今回拡張していない。検証した安堵否定は旧全文を正確に指定し、新節では主語を省略した既承認grammarである。

primary outcome=DIRECT_PRODUCT_OR_ACCEPTANCE_WORK。PRODUCT_NOT_CLEAR／初回一体単位未完了／正式0/3／candidate_ready=false／automatic_progression=false。Draft/open/unmerged・未配置。10/20方式判断、10/31管理線、12/18目標、Piece/Analysis主枠53.25％を維持。

詳細・未加工本文・承認案：[Cocolon_EmlisAI_u333_SelfContinuation_and_IndependentUnknown_Boundary_20261018.md](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u333_SelfContinuation_and_IndependentUnknown_Boundary_20261018.md)。

## u334 — 二反応と独立した本人の不明を併存（2026-10-18）

Mashはu333監査の限定案に「→進めていいよ。」と明示承認。作業規則18 §11.3の内部契約・保持資格拡張として、過去の安堵／現在の可能性に伴う寂しさと、独立した本人・現在のwh不明を併存させた。全体LIMITED／三対象／一claim／MATERIAL_WEIGHTを保ち、二反応moveへだけ既存 `EmlisReliefCognitionAppraisalContent` を保持する新eligibility／contentとdecision版を追加。unknownは既存material reception。不明を原因や背景へ変換しない。作者・独立readerが同じ原文・役割・basis・checkpoint・sealから資格を再証明する。

合成18例のうち5例でReceptionの独立不明を回復。残13例はcheckpoint／plan／selectedまたは同じ停止／本文／問いの完全recordが不変。本文提供数は9→9であり、生成件数増ではない。主担当が全18の未加工本文・未提供を読んだ。原形、私は／僕は、少し寂しい、認知内過去の可能性で二反応と不明を確認。Q1/Q3は同じ本文・ENDで、検証用の問いを追加していない。

保持資格 `source_relief_unknown_retention:v1` によって新checkpointを区別。旧u333の18checkpointは完全な旧plan／selected／本文／問いへ戻し、旧IDへ新保持を付け替えない。全歴史source modeにlegacyを伝播し、u331/u332の既存凍結例と5訂正／撤回も確認。新規86検査（本文／source／作者禁止変異／carrier改変／旧復元82＋manifest1＋保存3）、重複を除いた最終集合1050 passed／既知8 failed／skip0。8件は旧replace無変化6・新規原03への旧ID要求1・u333で修復したexplicit_selfの停止期待1。全suite・商品合格とは扱わない。

実service＋隔離PGlite SQL/RPC11ケース、同じ11DTOを現行API client／hook／Modalへ通すclose/reopen確認を完了。Free／Plus／Premium、旧完成の非再生成、checkpoint前／後中断、5訂正・撤回、元入力・全timeline・GET／startを確認。checkpoint前は新保持へ進み、旧checkpoint後は旧一move本文を正確に復元する。native／HTTP／Auth stubであり実機・本番ではない。

STRUCTURE_MAP_DELTA_PRESENT。既存production9owner、新production file0。私有eligibility／content2型とdecision版、manifest77→79、test1・変更前fixture1を追加。既存test helperは同じ二facetを新sidecarからも読むよう対応、現行manifest件数とcurrent identityのみ更新し、歴史fixture・既存期待assertionを弱化しない。公開API／DB／RN／依存／外部AI／費用／配置は不変。

原文の反復・長い一文、一般入力・主体／時点の未対応、E04の深さ／E05の問い／E06〜E09は残る。「安心した」、不明節の「自分でも」「どうしたいのか…分からない」など今回の上流資格外は未修復。否定安堵・対比欠落・不明先行等で不明がReceptionから落ちる既存結果も残す。短文化は別の保持条件判断であり、今回を自然さ全体の完成に数えない。次の判断材料は、既承認ANAPHORIC設計に照らしてObservationとReceptionの共同保持が何を保証すべきかという具体的差分と、未対応sourceの実認識である。10/20方式判断を延期しない。

primary outcome=DIRECT_PRODUCT_OR_ACCEPTANCE_WORK。PRODUCT_NOT_CLEAR／初回一体単位未完了／正式0/3／candidate_ready=false／automatic_progression=false。Draft/open/unmerged・未配置。10/31管理線・12/18目標・Piece/Analysis主枠53.25％を維持。

詳細・未加工本文・検証境界：[Cocolon_EmlisAI_u334_ReliefCognition_and_IndependentUnknown_Retention_20261018.md](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u334_ReliefCognition_and_IndependentUnknown_Retention_20261018.md)。

## u335 — 安堵＋独立不明のsource誤認識修復（2026-10-18）

Mashの継続指示により、u334で残した「安心した」と独立wh不明の組、および「何が嫌なのか、自分でもよくわからない」を修復。前者は安堵核そのものを既に認識していたが、conflict observerのrequired attempt_and_blockが独立不明へ誤接続。後者は先行する不確かな認知内の「も」でreflexive prior-owner guardが止まり、既存SELF cognitionをself_evaluationとして残していた。同じ原因の「どこが不安なのか、自分にもまだ分からない」はreaction/feelingとして残るため、併せて修復した。既存二反応の資格と完全三対象・全field/spanの証明を用い、当該source解釈だけ補正する。汎用owner guard、wh grammar、主観内容契約、作者・独立readerは変更しない。

比較40例で9例が本文なしから二反応＋独立不明の本文へ改善し、残31例のcheckpoint／plan／selectedまたは停止／本文／問いは完全不変。旧u334全40checkpointを完全な旧意味・旧結果へ復元する。旧IDに新解釈を付けない。最終sourceの重複除外集合は1119 passed／既知8 failed／skip0（新124・旧u33486・関連908成功・identity1）。失敗理由と境界は監査の表を参照。新三対象の問いはENDであり、都合のよい問いを追加しない。

実service＋隔離PGlite SQL/RPC26ケースと同じ26DTOの現行API client／hook／Modal再表示を確認。4入力×3tier、u334完成非再生成、4入力×checkpoint前／後の実中断、既存5訂正／撤回。checkpoint前は新解釈でFINAL、保存済みu334 checkpoint後は旧停止UNAVAILABLEを保つ。後者を本文復旧成功とは数えない。native／HTTP／Auth stub、本人実機・本番ではない。

STRUCTURE_MAP_DELTA_NONE。既存production3ownerの認識・旧modeのみ、新production file0、論理contract数79。test1・凍結u334 fixture1を追加し、既存u334対照2例を旧checkpoint指定で同じ全assertionへ通した。歴史fixtureは変更せず、新しい現行成功は別testで確認。current owner identityを最終sourceから再導出。公開API／DB／RN／依存／外部AI／費用／配置は不変。

原文反復・長い一文は残る。既承認ANAPHORICの項目を使えても、二反応だけはReception単体で両原文節を要求するため、Observationとの共同保持へ変えるには作業規則18 §11.3の保持条件判断が必要。既存u332 pair（任意にu334独立不明）へ限定した具体案を監査末尾に提示し、未実装とする。「どうしたいのか」、対比欠落・否定安堵・不明先行、過去不明の自己評価誤読なども残る。10/20方式判断を延期しない。

primary outcome=DIRECT_PRODUCT_OR_ACCEPTANCE_WORK。PRODUCT_NOT_CLEAR／初回一体単位未完了／正式0/3／candidate_ready=false／automatic_progression=false。Draft/open/unmerged・未配置。10/31管理線・12/18目標・Piece/Analysis主枠53.25％を維持。

詳細・未加工本文・次の限定案：[Cocolon_EmlisAI_u335_ReliefUnknown_SourceRepair_and_Anaphoric_Proposal_20261018.md](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u335_ReliefUnknown_SourceRepair_and_Anaphoric_Proposal_20261018.md)。

## u336 — 実Observationに基づく二反応Receptionの短文化（2026-10-18）

Mashが本会話でu335の具体案を「進めていいよ」と明示承認したため、作業規則18 §11.3の保持条件変更を実装。既存u332安堵／不確かな認知に伴う寂しさpairについて、完全な両原文節を実Observationに保ち、同じselected target／basis／source roleへの一意な参照を証明できる場合だけReceptionを短くする。独立wh不明がある場合も、その既存の受け取りは必須のまま。基本例のReceptionは115→68文字。

既存SentenceSurfaceの行ownerでObservationを先に生成し、その実文字列を既存HumanReception author/replayへ渡す。独立readerは最終body bytesからObservationを読み直し、全Observation検査が通った時だけ照応を許す。完全二節・順序・主体・肯否・時点・程度・可能性・条件・実対比をexact照合。前Reception用のpreceding_contextは代用しない。別の安堵／寂しさ、同一行の別経験などで一意条件が成立しなければ全文へ戻す。不正Observationは本文全体を拒否する。

既存ANAPHORIC／antecedent_refs／PRIOR_LAYER1_EXACT_SEMANTIC_COVERを使用し、新meaning型・主観反応・carrier family・Move・文数予算は追加しない。source資格版により新checkpointを分離し、旧u335全40recordは完全な旧意味・旧本文・旧停止へ復元。5訂正／撤回ではlive pair資格と照応資格を失効させる。

40入力は前後とも本文あり21／なし19。17例の返答を短縮し、Observationは全21本文で不変。13停止例は資格版によるcheckpoint等の変化のみで停止を維持、10例は完全record不変。過去不明の既存自己評価誤読や独立不明の欠落など、停止しない既知品質問題も未解決のまま記録する。出力可能性の改善を今回の成果として数えない。

実service＋隔離PGlite SQL/RPC27ケースと同じ27DTOの現行API client／hook／Modal再表示を確認。4入力×3tier、旧完成本文1、4入力×checkpoint前後の実中断8、曖昧な不明の全文fallback1、実在する問いからの5訂正／撤回。checkpoint前は現行短文、保存済みu335 checkpoint後は旧全文でFINAL。saved GET/startは作者禁止、UIはclose/reopen各2回。native／HTTP／Authはstub、本人実機・本番の検査ではない。

STRUCTURE_MAP_DELTA_NONE。既存production8file、新production file0、論理contract79・公開API／DB／RN／依存／外部AI／費用／配置は不変。保持期待の変更は今回承認のpairに限定し、完全原文をObservation＋短参照の独立検証へ移す。歴史fixtureは保持し、u335完全record fixtureと新cross-section testを追加。最終検査数は監査を参照。

primary outcome=DIRECT_PRODUCT_OR_ACCEPTANCE_WORK。PRODUCT_NOT_CLEAR／初回一体単位未完了／正式0/3／candidate_ready=false／automatic_progression=false。Draft/open/unmerged・未配置。E04の深さ／E05問い／E06〜E09、一般入力・本人実機・正式受入れは未完。10/20方式判断、10/31管理線、12/18目標、Piece/Analysis主枠53.25％を維持。

実本文・検査・未解決：[Cocolon_EmlisAI_u336_ActualObservation_Anaphoric_Reception_20261018.md](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u336_ActualObservation_Anaphoric_Reception_20261018.md)。


## u344 — 承認済み二反応を表記・別経験の1更新後まで保持（2026-10-18）

既存安堵pairの原文資格に限定して「さびしい」の認識漏れを修復。30入力中13例で既存二反応本文、2例はpair認識のみ・不明の停止維持、15例は完全不変。別経験の既受理1回答により未変更pairの反応が消える欠陥も、u331/u332の承認済み更新責務として修復した。17ケース中8ケースでpairと別経験の受け取りを共存、9対照と全初回は不変。旧30×2初回・17×2回答recordは旧意味／本文／停止へ完全復元する。

683 passed／1 failed／skip 0（新370成功、関連313成功・1失敗）。実service＋隔離SQL16例と同16DTOの現行API client／hook／Modalを確認。HTTP／Auth／nativeはstub。私有2型を既存保持familyに追加しlogical79→81、既存production6file・新production0、公開wire／DB／RN／releaseは不変。u334 unknown専用資格を広げず、元入力・受理更新・全plan・全selectedを独立再導出する。

TECHNICAL_CREDIT／PRODUCT_NOT_CLEAR／正式0/3／candidate_ready=false／automatic_progression=false。長い原文反復・一般入力・任意多段・E04〜E09・本人実機は残る。旧fixture／本文期待を保持し、現在manifest件数とowner identityのみ同期。全24file、実本文、失敗詳細・保存境界・再開先は[u344監査](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u344_ReliefContinuity_20261018.md)。


## u348 — 承認済みの混在現在不明を初回・一更新・保存再表示へ保持（2026-10-18）

Mashがu347の限定案を本会話で「進めていいよ」と承認したため、作業規則18 §11.3の意味保持契約変更として実装した。対象は既存本人の安堵・不確かな予想と現在の寂しさのpair、独立した既存received一経験、末尾の独立current SELF wh不明一つ、の完全原文と順序を証明できる場合。初回はpair＋不明の3応答対象／2責務とし、別received経験自体の初回Receptionは追加しない。既存の問いへのADD／反応REVISE／event WITHDRAW一更新後はpair＋回答／残存反応＋不明の4対象／3責務を保持する。

新原source witnessと更新版で意味checkpointを区別する。初回は既存V1局所内容、更新後は既存保持familyのEligibilityV2／ContentV2（schema2.0）を使い、旧V1のexact3を緩めない。全体LIMITED・一claim、pair局所2 basis／2 qualifier、独立不明の固有寄与を全source・受理更新・全plan・全selectedの再導出で検査する。原pair／不明の訂正・撤回、未解釈、意味変更なし、複数回答は新資格外で、旧材料を復活させない。作者と独立readerは既存unknown grammarを使い、原因・解決・他人意図を補わない。

最終対象集合は **313 passed／0 failed／skip 0**（新core214＋source28＋reflexive16＋SQL18＋既存u343旧checkpoint34＋現行manifest／owner identity3、重複除外）。全suite成功ではない。初回28入力×Q1/Q3では9入力×2で不明へのReceptionを保持し、残り19入力×2は全record不変。別経験への対象6更新×2で4対象／3責務を保持し、訂正・撤回等の対照は新資格を失効する。意味非更新のQ1は既存保存再使用へ接続する。旧u347の84 recordと追加のreflexive初回2 record、計86旧結果を元の意味・選択・本文／停止で復元した。

比較原本u347の旧checkpoint全意味・全plan・全selected・本文／停止を保持する。完成済みu346/u347本文は保存DTOのまま非再生成。u346とu347の未完成本文世代を同じ意味checkpointで区別できるとはしない。意味保存前／後の確定中断・再試行を分けた。実service＋隔離PGlite18ケースと同じ18DTOの現行API client→hook→Modalを確認し、各2回のclose/reopenで本文・履歴・元記録・質問を保持した。HTTP／Auth／nativeはstub、本人実機・本番DB・配置の検査ではない。

「自分でも」の既存SELF wh表現が感情／自己評価へ誤分類される場合は、u335と同じkind／predicate二fieldだけの補正を混在sourceへ接続した。新mixedの完全原文資格が成立した場合だけ採用し、属性・主体・時点・関係・原文を補正して資格を作らない。新legacy flagで補正も停止し、旧版の本文未提供を保持する。NO_MATERIAL_UPDATEでは更新用V2を付けず、保存済み初回本文を既存UNCHANGED経路で再使用する。旧Q1の新mixedだけに同じreuse outcomeを接続し、意味を変えない回答で例外や不明欠落を起こさない。

STRUCTURE_MAP_DELTA_PRESENT。既存production10file、新production0、private logical81→83。公開API／DTO／DB／RN／Safety／依存／外部AI／費用は変更しない。05の版・field正本、8/28意味設計、01／01AとEmlis／CMEE現在地を同期した。01B/C・Piece/Analysisに責務差分はない。歴史fixtureは保持し、現行owner identityとmanifest件数だけを同期する。

必要性=DIRECT_PRODUCT_OR_ACCEPTANCE_WORK、primary outcome=TECHNICAL_CREDIT。今回の限定欠落修復と、初回一体単位全体の完成を区別する。PRODUCT_NOT_CLEAR／初回一体単位未完了／正式Product Read0/3／candidate_ready=false／automatic_progression=false。次に残るのは別received経験の初回Reception自体、定型性・深い理解、一般入力・任意多段、過去不明混在の既存時点誤読、E04〜E09・本人実機。10/20方式判断、10/31管理線、12/18目標、Piece/Analysis主枠53.25％を維持し、今回再評価したとは扱わない。Draft PR3／PR30継続、merge／配置なし。

全変更file・実本文・失敗履歴・検証境界は[u348監査](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u348_MixedUnknownRetention_20261018.md)。

## u350 — 二つの経験と任意の現在不明を一体で保持する承認済み限定契約（2026-10-18）

Mashがu349の限定案に「進めていいよ」と回答したため、作業規則18 §11.3の個別承認として実装する範囲を更新した。u348の「別received経験自体の初回Receptionは追加しない」は当時の境界であり、この承認範囲では初回から選ぶ。対象は既存SELFの安堵・不確かな予想と現在の寂しさのpair、その後の独立した既存received一経験、任意の末尾current SELF wh不明一つ。全原文・全span・順序・主体・時点・肯否・独立性が証明できる構成だけである。

| 操作 | 有効な応答対象数（不明なし／あり） | 二つの経験の責務 |
| --- | --- | --- |
| `INITIAL` | 4／5 | pair二反応とreceivedの出来事・元反応 |
| `ADD` | 5／6 | 上記に回答を加え、元経験と回答の各時点を保持 |
| `REVISE` | 4／5 | 元反応を失効し、出来事と受理済み訂正反応を保持 |
| `WITHDRAW_EVENT` | 3／4 | 出来事と依存関係を失効し、残存する元反応を保持 |
| `WITHDRAW_REACTION` | 3／4 | 元反応と依存関係を失効し、出来事の事実だけを保持 |

責務は常にpair＋receivedの2 Move、不明がある場合だけ独立不明を加えて3 Moveとする。一般の最大3 Move・Reception最大3文を維持し、肯定ADDを4番目のMoveへ分離しない。receivedは`attention`、独立不明は`felt_response`として区別する。反応撤回後は残る事実だけを受け取り、感情・評価・個人的意味を補わない。出来事撤回後も撤回済み出来事を復活させない。

全体はLIMITED・一claimのまま、同じaggregateを分担するpair／receivedの局所contentと任意不明を保持する。新しいprivate資格2型・局所content2型を既存ownerへ追加し、logical countは83→87。pairとreceivedは新`SelectedRetainedReliefReceivedDecisionV1`でcarryし、不明は既存selected decisionを使う。このHR carrierはlogical4型とは別である。field・有限値・seal・identityの正本は`designs/cmee/v1/05_json_schema_and_versioning.md`末尾u350。

完全source資格が成立した原安堵核に`source_relief_received_retention:v1`を付け、意味checkpointを旧選択と区別する。markerだけでは資格を与えず、原入力と受理一更新を再受理し、envelope・qualified span・全plan・全aggregate・全selectedを比較する。pair／不明自身の更新、未解釈、複数回答、history／frameは新保持資格外。`NO_MATERIAL_UPDATE`は新しい更新contentを作らず、既存`UNCHANGED`経路で保存本文を再使用する。

旧u348は`_legacy_relief_received_retention=True`の原source再構築から旧checkpoint identityと旧質問を照合し、u348の混在不明保持を残す。Prepared全体へ新legacy flagを追加して旧保持まで失効させない。旧u347以前の復元経路も維持し、完成済み本文は保存DTOのまま返す。新しい選択を旧checkpointへ付け替えない。

STRUCTURE_MAP_DELTA_PRESENT。既存production10owner内の変更で、新production file・独立補助subsystemは追加しない。公開API／DTO／DB／RN／Safety／依存／外部AI／配置への責務差分はない。01B/C・Piece/Analysisの地図は変更しない。保存・再試行・再表示は既存serviceからAPI client→hook→Modalへの経路を確認対象とし、この構造記録だけを検証成功や本人実機確認とは扱わない。

実本文、独立旧比較原本、逆検査、保存・再表示の実行結果と限界は[u350監査](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u350_ReliefReceivedRetention_20261018.md)・正本06・API handoffに集約する。PRODUCT_NOT_CLEAR／正式Product Read0/3／candidate_ready=false／automatic_progression=falseを維持する。一般入力・任意多段・定型性と深い理解・E04〜E09・本人実機をこの限定契約だけで完了としない。


## 2026-10-19 u353 — 承認済み初回本人説明を保存再表示まで保持

Mashの「進めていいよ」により、u352固定案（Cocolon `80dc32c48d9fcfa821f6da0fae822b2ce4d0cb55`）を実装。新規初回のR＋Mに、前置P0/1・末尾独立U0/1を認め、元出来事・元反応・本人知覚＋有限過去感情を元memoの三roleとして保持する。初回を回答核・回答ABOUTへ変換せず、received→任意P→任意Uの最大3責務とする。完全な原文・主体・時点・肯否・全span順序を確認した場合だけ選択し、初回END・既述説明の非再質問を維持する。

Observationも修復し、本人説明と不明を原文順だけで「一つの流れ」にせず、過去の説明を「今は」の状態へ移さない。元received contrastから同時性を加えない。Receptionは原文の知覚を残し、他者の意図を事実化しない。新局所内容は既存LIMITED一aggregateを置き換えず、全3+2P+U対象とdisjointな2+P+U contributionを保持する。独立readerは作者を呼ばず、実本文の三role・原文・主体・時点・知覚・独立不明を照合する。

実pending一回答の明示時点語がない過去Mは、回答envelope・全scalar範囲・既存PERCEIVED文法・受理核の再導出が一致する場合に限り混在保持する。新しい回答文法は追加しない。混在3moveでcheckpoint生成と本文の資格入口がずれていた箇所も揃え、新Mを既存retention版へ結び付けた。旧u352 IDは旧source／plan／selected／本文または停止の全体を復元し、新意味を旧IDへ貼り替えない。完全引用訂正・撤回と実Q3の次質問での後続訂正を確認し、END後の架空回答は作っていない。

技術検証：分割実行・重複除外で対象140件通過（旧全比較50を含むcore90、source31、SQL15、既存manifest3、現行owner identity1）。独立した未変更u352原本50件と、checkpoint・original plan・accepted核・更新plan・関係・selected・本文・質問・停止が一致。保存済み完成DTOは再生成せず、未完成は保存checkpointの再利用／意味前再開を分けて検証した。同一の保存DTO 15件を実apiClient→API→hook→Modalで閉じて再表示2回まで確認。HTTP/Auth/nativeはstub、本人実機ではない。pytestは専用`--noconftest`の対象検証で、全suite成功とは呼ばない。

STRUCTURE_MAP_DELTA_PRESENT。既存production10owner内の変更、新private logical3型で87→90。公開API／DTO／DB migration／RN製品code／Safety仕様／依存は変更していない。Work補助担当は読取レビュー、編集・実行・統合・GitHub反映は主担当。別modelの正式二重評価やProduct Read成功へ転用しない。PRODUCT_NOT_CLEAR／正式Product Read0/3／candidate_ready=false／automatic_progression=falseを維持。初回一体単位の限定技術修復を閉じるが、E04〜E09・深い理解・一般入力・否定unknown訂正の別generic整合・本人実機は残件。Piece/Analysis主枠53.25％、10/20方式判断・10/31管理線・12/18公開目標は再評価していない。Draft PR3／PR30継続、merge／deployなし。詳細・実本文・全変更地図は[u353監査](https://github.com/MassyuRed/Cocolon/blob/agent/three-core-cmee-current-structure-20260815/Cocolon_前提資料/audits/emlis_ai/Cocolon_EmlisAI_u353_InitialPersonalMeaning_20261018.md)。

<a id="cmee-p1"></a>

## 2026-10-23 — P1内部準備（未接続offline境界）

最新weeklyのP1を実施。共有packageに`preparation.py`（材料凍結／request binding／未採用receipt）と`preparation_sources.py`（Piece／Analysis source-only投影）を追加。正規source ownerを再利用し、現在の意味生成成功を材料条件にしない。2つのprivate型はP1専用で、active Emlis logical90、Engine.generate、admission／意味／本文guard、API／DB／RN／稼働は変えない。通常経路からの接続は0。

4場面×5状態の固定stub往復を完了。E02-Bはprobeであって実回答更新ではない。型・failure・P2の採否責任案は[設計01末尾](../designs/cmee/v1/01_shared_kernel_and_runtime_contracts.md#cmee-p1)、検証は[既存trial](../observation_learning/trials/2026-10-23-current-four/README.md#p1)。新規testの実結果も同記録へ置く。実モデル・意味admission・本統合・本文改善・商品合格へ換算しない。STRUCTURE_MAP_DELTA_PRESENT（offline内部境界）、product_credit=0。後続P2の[具体差分表](../designs/cmee/v1/01_shared_kernel_and_runtime_contracts.md#cmee-p2)と4手作業例28claim/60quoteは全未採用で保持。さらに[限定実装案](../designs/cmee/v1/01_shared_kernel_and_runtime_contracts.md#cmee-p3-bounded-proposal)を具体化：新規Emlisのoffline意味snapshot／実pending更新／隔離保存再開を一単位とし、旧profile・Q2/Q3 runtimeと既存作者を維持。Piece／Analysisの新admissionと通常applicationは含まない。実sourceのservice再導出・Q3 runtime等値判定・Piece handoffの意味版検査まで確認した。今回の案作成はSTRUCTURE_MAP_DELTA_NONE、実admission・API byte・新検査実行0。次は同案の意味採用・再導出契約差分の実装判断。

<a id="cmee-p3"></a>
## 2026-10-23 — 承認済み限定Emlis意味snapshotの現在構造

Mashの「進めていいよ」を受け限定内部実装・必要検証まで完了。上記P2後の実装判断待ちは承認前の履歴。新owner`emlis_semantic_admission.py`がP1receiptを別の暫定採用へ判断し、snapshotとsource/実controlからnative意味を作る。既存Engine/answer_update/thread_engine/serviceだけに明示offline分岐を置き、既存thread projection/作者/本文検査/問いへ渡す。single-input三guardや元parserは緩めない。P1受口自体のNOT_ADOPTEDも維持。

serviceの既存OPERATIONへ取得STARTED/RECEIVED/非採用を保存し、MEANING_UPDATEを本文前に保存。receipt/意味保存後の明示retryは同じ保存物から復旧。取得開始だけ残る場合は再取得せずHOLDでattemptを終了する。無更新もsnapshot検証を通す。新profileを通常serviceで更新せず、保存再読だけ可能。Q2/Q3 runtime、旧profile/旧pending、完成DTOの非再生成は維持。新profile履歴の別thread利用、Piece/Analysisの新admission、通常applicationは未接続。

現adapter2は裸時点語/はのlexical範囲修復のみ。保存1/2は各版再現、もは元範囲/反復残件を維持する。本人不明/二行動の追加採用は設計01/05の提案で未実装。今回実構造差分なし。

全owner/pathは01A末尾、[設計01の実装](../designs/cmee/v1/01_shared_kernel_and_runtime_contracts.md#cmee-p3-implemented)と[型05](../designs/cmee/v1/05_json_schema_and_versioning.md#cmee-p3-actual-schema)、[実行P3](../observation_learning/trials/2026-10-23-current-four/README.md#p3)が正本。新25/P1旧22/旧application54の対象101成功。旧広範囲Q1/Q3は多失敗で打切り、先頭失敗のみ旧HEAD再現。他の失敗の解決・全suite成功ではない。STRUCTURE_MAP_DELTA_PRESENT（内部owner1、private dataclass3）、限定TECHNICAL_CREDIT、product_credit=0／PRODUCT_NOT_CLEAR／正式0/3／automatic_progression=false。


## 2026-10-23 — 本人不明・二行動の新profile2構造

Mashの追加範囲への「進めていいよ」を受領し、本人明示のJOY_ASPECT不明と二行動を、新規・明示offlineの`emlis_candidate_snapshot.v2`へ限定実装した。原E02-0は四claim／unknown statement→joy対象／過去の喜びと記述present／原格4つ／OMITTED主体／te連結とconcessionを、既存作者の実本文・private保存再開まで保持する。E02-0自身は問いなしENDで、架空pendingを作らない。

snapshot schemaは`cocolon.cmee.emlis_semantic_snapshot.v2`、checkpointは`cocolon.cmee.emlis_answer_meaning.v3`、admission/adapter各1。旧profileはFRESH adapter2・保存1/2をそのまま再現する。namespace tupleと全prior edgeの同profileを照合する。native_bindingsは意味hashへ含め、graph IDはhashへ含めない。checkpoint確定後のclaim→nucleus→nodeとnative relation→edgeを明示導出し、同span二actionを別核・別nodeとして保持する。

四typed binding familyは既存PreMeaningの新専用qualifier rowへ渡し、UNKNOWN carrierとjoyの肯否・modality・時点・evidence、原格とTE witnessを独立照合する。native TEはprivate scope-only linkで、ACTION_BEFORE_AFTER／同時性へ代用しない。既存Observation／HR作者と既存独立readerに有限armを追加。各section17件のSnapshotBindingConsumptionV2が、slice／case／unknown／written linkを実visible範囲とgraph対応へ束縛する。本文変異8条件、candidate閉鎖5、canonical再hash改変5、新要素target更新4、越native句点1、unknown carrier改変3、TE witness改変3等を拒否確認した。

実際に成立する別焦点のQ3 pendingからADD／REVISE／WITHDRAWを通し、新四要素のpacket・typed bindings・核対応が未変更であることを確認。Q3実serviceは意味保存後のCancelledError→保存GET→明示retryを通し、候補再取得なし・意味checkpoint重複なし。通常readerの再開は作者を呼ばず保存DTOを返し、can_write=falseになる。未対応更新はprivate評価を残しANSWER_UNREFLECTED／current_observation=nullで旧本文を新prefixへ付替えない。

全変更fileの正本は01A末尾、型は設計05、実行は既存trial JSON.targeted_unknown_action_v2、進行はlatest weekly L。旧節の作者/共有型変更0は過去単位の履歴。

原E02の有限文法と既受理event/feelingの併存に閉じる。一般unknown/ACTION、新要素自身の変更・解消・依存削除はHOLD/UNSUPPORTED。旧Q2 cap4では混在更新の5 contributionを提供できず意味保存後BODY_UNAVAILABLEとなる制限を残し、capを緩めない。現在のQ3実serviceでの隔離SQL/RPC保存・中断再開成功と区別する。実モデル／有料推論／重み／学習／本人DB／Render／通常application有効化／公開API・DTO・RN変更／merge／deployは0。限定TECHNICAL_CREDIT、STRUCTURE_MAP_DELTA_PRESENT、product_credit=0／PRODUCT_NOT_CLEAR／正式Product Read0/3／candidate_ready=false／automatic_progression=false。


## 2026-10-23 — CMEE P4：承認済み限定offline意味snapshot

新piece_semantic_admission.pyがP1元7field／receiptを再束縛し、P01の6claim／5文／2関係と全選択をimmutable snapshotへ保持。Engineの明示offline Piece inputだけが既存source／compiler／唯一作者／author-free policyのprivate armへ接続する。既存B8／public lifecycle／DB／RN／renderer／fit／exportは未接続・変更0。Emlis／Analysisのsource資格を拡大しない。

出力は原文二段落の保持で、選択不安を本文へ補わず、一般文章整形・商品合格とはしない。private caller-managedの意味／plan／完成本文serialize/reload、意味保存後の作者例外と明示再開、完成本文の非再生成を確認。対象7file339成功、34subtestsは加算しない。実sourceはAPI4fd8db4、全file01A末尾、型05#cmee-p4-actual-types、仕様03#cmee-p4-implemented、結果trial§11／JSON。STRUCTURE_MAP_DELTA_PRESENT、新private dataclass10・例外2（旧共有logical registry不変）。限定TECHNICAL_CREDIT、商品0／正式0/3／candidate_ready=false／automatic_progression=false。通常接続・モデル・P5・一般文章品質は別残件。


## 2026-10-23 — CMEE P5：承認済み限定offline Analysis snapshot

API 666b28517ef04aba170ebffe3c86980fea4c11bd。Engine exact Analysis request＋明示semantic_input→Analysis専用semantic_admission.py→既存compiler／唯一realizerの新private arm→author-free検証→同一private再読。P1材料／receiptとowner・期間・全member・原7fieldを再束縛し、全18保持単位・11文group・8source scope・unknown・負荷注記・選択4を保持する。新private型6／例外2、旧shared logical registryは不変。

source-bound有限構文の検査とcanonical全payload比較で、引用が正しい意味変異や再hash改変も拒否する。原文11文と限定unknown表示、同一graphのprivate図payloadまでで、一般言換え・商品受入れではない。意味／graph／完成のfile再読、実作者例外、完成時の取得・採用・compiler・作者禁止再読を確認。対象9file905成功、12058subtestsは上乗せしない。旧通常Analysis・Piece P4・Emlis snapshotを必要対象で確認。

STRUCTURE_MAP_DELTA_PRESENT。通常API／DB／RN／公開schema／モデル接続／課金／merge／deploy0。正本design04#cmee-p5-implemented／05#cmee-p5-actual-types、全file01A、結果trial§13。有限profile以外・通常接続・一般文章品質は残件、candidate_ready=false／商品0／正式0/3。


## 2026-10-24 — 4B接続のCM-01/T1具体案（未実装）

[共有設計01](../designs/cmee/v1/01_shared_kernel_and_runtime_contracts.md#cmee-4b-cm01-t1-proposal)へ、4Bの意味候補＋自然本文案を既存CMEEが採否・最終化する新private責務案を記録。[schema05](../designs/cmee/v1/05_json_schema_and_versioning.md#cmee-4b-proposal-shape)とEmlis設計02へ同期。旧9教師／保存4B6rawの形式不一致、単純wrap後の意味採用拒否をCPU診断済み。説明例2件は非学習・未採用。新profile／作者入力／問い焦点はRule18 §11.3確認対象、現Engine・旧v1/v2・唯一作者・serviceの実装変更0。STRUCTURE_MAP_DELTA_NONE（runtime不変、将来責務案と資料所在だけ）。GPU／学習／新推論／DB／Render／通常有効化0。正式0/3・PRODUCT_NOT_CLEARを維持。


## 2026-10-24 — 承認済み4B候補のprivate offline接続

[shared01 actual](../designs/cmee/v1/01_shared_kernel_and_runtime_contracts.md#cmee-4b-model-proposal-implemented)／schema05／全file01Aへ同期。API02c0b943の新profileがsource-bound意味、自然本文案の独立読取、実問い→本人訂正、意味先行保存・同proposal再開・完成非生成を所有する。新thin sourceは固定4B/adapter identityとraw/finish/usageをP1へ渡す注入境界だけで、実endpoint/モデル呼出しはない。旧v1/v2・通常application/DTO/DB/RNは維持する。STRUCTURE_MAP_DELTA_PRESENT（private offline owner）。対象backend220 PASSとpack8は限定検証で、商品受入れ0/3・実GPU/重み/学習/通常有効化未実施。chairの構文family以外と一般自由文、他coreの実4Bは未対応。新学習packの実tokenizer/16moduleはCPU確認済み、16/24GB適合は未実証。


## 2026-10-25 — 実4Bの意味採用と残る本文境界

最新weekly§31と全機能00を現在地とする。model-visible sourceはnative証明を除く原文/metadata/controlを保持し、全文字のfield_unicode_spansを機械表示。新入力へ既存2target/32updateを行い、保存/非学習reload後の実FITで意味2/2・本文1/2を確認。初回本文/実問いと、訂正後の全根拠/参照/3更新は成立、訂正受け取り第2文は既存有限readerの対象外。説明60token追加の候補は意味1/2・本文0/2で不採用にして、API7a4dc32で学習時a3e82全treeへ戻した。以前の実rawのCPU互換確認2/1は新生成とは数えない。

全source/試験所在は01A末尾、原raw/採否/回収はunicode_fit32_20261025とreception_instruction_20261025。新重みはPod外照合/永続保管、全計画終了済み、GPUは停止しない。通常API/DB/RN/三core責務/意味schema/採用readerは不変。STRUCTURE_MAP_DELTA_NONE、正式0/3・全体54.50％、一般入力/動的実model一往復/通常保存再読/商品品質は未成立。


## 2026-10-25 — 局所分岐と受け取りloss4更新の不採用（§32時点の履歴）

固定prompt/保存重みで分岐token1116を実測。誤枝「ようになった」p50.24％/1位、教師「ようになって」p23.73％/2位、gap0.75。既存2教師のreceptionだけを4update/AdamW1e-5で学ぶ一回候補を完走したが、前後raw2/2が同一で実CMEE意味2/2・本文1/2のまま。新e3743d…は不採用、旧a8baf0…を維持。全24member/32F32tensorの重みarchive回収照合/保管済み。次は保存済み不採用e3743d…の同じ分岐prefixを非学習1forwardだけ測り、旧a8baf0のgap0.75と比較して、4更新で局所順位がどう変わったかを確認する。追加学習・新prompt・教師増量・reader緩和・raw補修・新生成を自動で行わない。原本はbranch_check_20261025/reception_fit4_20261025、全pathは01A、進行ownerはweekly§32/全機能00。元teacher/prompt/意味/採用readerと通常商品sourceは不変、STRUCTURE_MAP_DELTA_NONE。GPUは指示まで保持、商品0/正式0/3/54.50％。一般入力/動的実model一往復/通常保存再読/三中核商品品質は未成立。


## 2026-10-25 — 既知FIT本文2/2と実モデルoffline一往復（§33時点の履歴）

保存e3743dの同prefix1forwardで誤枝と教師のgapは0.75→0.375へ縮小したが順位は不変。元a8baf0から学習率だけ5e-5へ変えた同2教師/reception loss4updateを完走し、既存実CMEEで意味2/2・本文1/2→2/2。新9b845eced…を既知FIT/offline用候補に選び、旧a8baf0/e3743dは保持した。さらに保存重みを非学習reloadし、実モデル初回→実CMEE問い→本人の既存訂正→実モデル再生成の同一process一往復を新規2callで確認（意味/本文2/2、訂正3更新、問い1・最終None/END、172.492秒）。一往復ではraw置換/teacher送信/重み変更0。既知の架空chair2段階だけのoffline技術確認で、通常service/Auth/SQL/HTTP/RN/本人端末/保存再読、一般入力、三中核の商品品質は未確認。初回は実QUESTION_PENDING/ASK、訂正後はGENERATED/REFINED・3更新・最終END。初回実semantic_snapshotから次入力を組み、native request→model messages→raw→既存consume_rawを順に通した。fixture/adapter3file不変、modelへteacherを送らず、保存raw置換なし。実raw/messages/CMEEの原本はtrial/model_roundtrip_20261025、学習はreception_fit4_lr5_20261025、局所比較はbranch_compare_fit4_20261025、全pathは01A末尾、進行はweekly§33/全機能00。

次は既存private注入境界とserviceの保存・中断再開責務を照合し、実モデル出力を保存再読へ渡す明示offline確認を準備する。新prompt/教師増量/追加学習/reader緩和/自動再試行は今回の結果から開始しない。既存private async注入sourceやservice persistenceの実呼出しはこの確認には含まない。CMEE意味型/採用reader/商品runtime/公開API/DB/RN/三core責務不変、STRUCTURE_MAP_DELTA_NONE。重みarchive全27member/32F32tensorと一往復archive全11memberをPod外照合。重みは永続保管済み。GPUは指示まで稼働保持し、今回観測会不要。商品credit0/正式0/3/54.50％を維持。


## 2026-10-25 — Engineのcold file保存再開とservice期限（§34時点の履歴）

既知架空chairの実4B raw2件を変更せず、意味snapshotとnative requestをfile保存し、別Python processで復元して全outcome・本文・問いの一致2/2、訂正3更新・最終ENDを確認した（30.241581秒）。これはEngineのcold file再開であり、通常service/SQL/本人履歴の保存再読は未実施。service現物のattempt期限は30秒で、実rawの生成は初回57.425457秒・訂正95.994996秒。RPCは期限後の受領保存を40001で拒否するため、このまま実serviceへ接続できない。旧rawのsource/prior IDも新serviceのUUIDと異なるため、成功のために書換えない。次は共有設計01の限定案（#cmee-offline-model-service-deadline-proposal）の判断後、明示offline MODEL_PROFILEだけの期限180秒と、service自身のrequest/実問い/actual priorを使う新規モデル最大2callで保存再読を確認する。通常Q2/Q3/APPLICATIONの30秒、SQL期限拒否/CAS/自動再送禁止は維持する。今回API製品code・期限・SQL・prompt・教師・reader・重みの変更0、新モデル呼出し/学習0。GPU停止/再起動/削除0。今回観測会不要、一般入力・三中核の商品品質は未成立。商品credit0/正式0/3/54.50％を維持。

原本はtrial/service_persistence_20261025、one-shot sourceはpack/persistence_check/check_saved_roundtrip.py。通常service/SQLとEngine file保存を区別する。商品runtime/公開API/DB/RN/三core責務不変、STRUCTURE_MAP_DELTA_NONE。共有設計01の限定案は未適用で、最新weekly§34/全機能00を進行ownerとする。


## 2026-10-25 — 正規service束縛学習と訂正後保存再読（現在）

API95d00bの明示offline attempt180秒/source150秒・通常30秒/SQL期限/CASを保持。既存chair1題2段階を正規service ID3組へ再束縛した凍結6教師に、全文12更新＋根拠表/参照重点6更新を実施し、保存/非学習reload後の同6入力FITは意味/本文5/6→6/6。新adapter76309b86…をPod外照合/保持。最初の学習外ID01は訂正INVALID_EVIDENCEで終了したが、別のfresh ID02の実4B2call/隔離SQL30RPCは210.939656秒で初回ASK・訂正3更新/END・意味保存後中断/明示再開・初回/最終GET/startとsame-key回答の非生成再読まで成立。raw/teacher/reader/API/SQL contractの修復・緩和0。同processの既知chair一往復であり、cold restart/未知言語/通常app/実Auth・端末/商品受入れは未成立。観測会は今回不要、GPU稼働保持/STOP0、商品credit0/正式0/3/54.50％据置。

元の期限実装とCPU114は§35の履歴。今回API製品code/test/SQL/DTO/RN変更0、既存114の再実行0。教材/一回学習・検証source/実出力だけで、product ownerを新設しないためSTRUCTURE_MAP_DELTA_NONE。全file地図01Aの既存owner責務は不変。最新ownerはweekly§36と全機能00、原本はtrial/2026-10-25-service-binding。


## 2026-10-25 — 承認済みdaily食事family（学習前checkpoint）

Mashが§37の日常食事family追加・18更新・保存再読の限定検証を明示承認。APIbd356566の3製品owner＋新test/fixtureを実装し、限定4file174成功（新59＋既存115）。旧chairの実行captureと意味/snapshot/本文/問い/3更新/model入力は全文一致。dailyだけ5claim/4関係/内部版2/2・初回/問いなしへ対応し、合成3service identity/SQL30RPCで保存非生成再読を確認。旧chair6行をbytes不変で保持した9行/2familyと18update/FIT9の新有限planを凍結。本物tokenizer事前確認とGPU学習・実model保存再読は未実行。GPUのA4500稼働/76309b86を再確認しSTOP0。新観測会不要、通常app/本番配置/DB変更0、正式0/3・54.50％据置。 CMEEの差分は既存MODEL_PROFILEのprivate source認識/5claim/4関係/表面逆検査とsnapshot内部admission/adapter2/2だけ。KARAはreturnからcook/eatの二作用域、TARAは記載の結び付きで一般causeではない。旧chairのversion1/1/native/hash/本文/messagesは不変、外側MODEL_SCHEMA/MODEL_CHECKPOINT_SCHEMA/semantic_profileは据置。dailyの回答/prior/gap/問い/更新は拒否し、通常入口へ接続しない。全実装pathは01A、原本は新daily pack、進行はweekly§38/全機能00。STRUCTURE_MAP_DELTA_PRESENT、商品0。


### 2026-10-25 §38最終結果 — 18更新完了、daily採用未達で終了

18更新・保存/非学習reload/FIT9を1189.666秒で完了。無補修rawの意味/本文はchair6/6・daily0/3（全INVALID_EVIDENCE）。FIT全9成功に未到達のため別IDの実service保存再読はcall0で終了し、追加更新/再試行0。新重み5f0e51e9はPod外検証・保管済みだが昇格せず、旧76309b86を保持。原欄座標・引用・根拠索引・KARA両作用域と受け取りが残件で、新観測会は今回不要。GPUはA4500稼働保持/STOP・再起動・削除0。本番/DB/Render/RN変更0、商品credit0・正式0/3・54.50％据置。

APIbd356566/source e06d6b4c、実tokenizer max5045/2339、18更新・生成9・意味/本文6、holdout0。限定CPU174（新59＋既存115）/失敗0/skip0、既存warning1。原raw9・結果・凍結条件・32tensor/全member照合・失敗履歴を `observation_learning/trials/2026-10-25-daily-calm-fit18/` に保存。上記のGPU実行前checkpointは履歴として保持する。全ファイル地図の追加ownerはこのtrialのREADME/run/closure/raw/training/NLL/runtime/weights検査/consumer index＋20partsだけで、product責務の追加なし。

## 2026-10-25 — 明示offline quote wire / native位置compile

API4002b457の既存preparation.py/model_candidate_source.pyが、private cocolon.cmee.quote_candidate.v1（schema_version/candidate/evidence_quotes）を明示format指定だけで扱う。旧numericが既定、新rawのsource/field/完全引用を一意なscalar座標付きnative candidate/evidenceへcompileし、rawはそのままCandidateReceiptへ保持。既存receipt再導出/意味snapshot/独立本文reader/公開API/DTO/DB/RNは不変。新Python dataclass追加0、意味admission/adapter版不変、privateモデルwire版だけを追加。旧不正offsetのfallback/原raw補修/他core適用0。限定CPU197（重複除外）と合成9教師9/9、実GPU試行は未開始。承認済み18更新/FIT9/成功時2保存再読はquote-address pack/共有設計01/最新weekly§42。STRUCTURE_MAP_DELTA_PRESENT（モデル境界の責務変更）、商品0/正式0/3/54.50％据置。


## 2026-10-26 — 4題材6教材のprivate版3接続（CPU完了）

Mash承認c97d6794に基づき、既存4ownerのsource-derived admission/adapter3でBOOK/SHOPの初回実問い→説明ADD・元意味保持・gapのみ解消・一回答END、REPOT/KNIT初回ENDを接続した。本文は独立source readerで主客・時点・否定・程度・本人知覚・二対象の明示不明を照合。外側wire/schema/dataclass・通常API/DTO/DB/RN/依存・通常30秒/明示offline180秒は不変。対象394成功/HTTP2対象外、新SQL6状態の同snapshot再開と完成非生成再読、旧18構成の1,851,616bytes全一致、native6/EOS/context8192 max7935を確認。新4B学習/生成0、旧2560出力枠では2回答targetが長すぎるため次のGPU条件は未決。STRUCTURE_MAP_DELTA_PRESENT、型追加0、商品0/正式0/3/54.50％。実原本・全本文・失敗履歴・全pathは `observation_learning/training/2026-10-26-unconnected-native/README.md#sixrow-cpu-implementation` と最新weekly§56。


## 2026-10-27 — 既存unknown ID条件のモデル向け明示

APIa4b91b4がquote出力仕様へ既存unknown_id ASCII1..64/非衝突/正確なcurrent-prior参照/description分離を明示した事実は不変。その固定入力による承認済みlocalized30は一回終了。30更新・新保存・112F32/3,833,856parameterの非学習再読込を完了。自由生成15/15、EOS15・strict JSON14、同CMEEの意味11/15・本文9/15（旧9意味/本文9/9、新6意味/本文2/0）。採用snapshotの別process cold-fileは11/11完全一致、失敗0。処理1524.400948秒・$0.118565按分（準備/CPU/回収/保持/保存/通信/税等別）。旧9は全raw_text/教師packet/本文を維持。新6はEOS6/strict5まで完結性が改善したが、BOOKのID・重複キー、回答後の根拠/更新不足、REPOT主客反転、KNIT意味scope/本文反復が残った。新937233a0は通常不採用。意味11/本文9・新6本文0で前回から本文成立は増えていない。原本 `observation_learning/training/2026-10-26-unconnected-native/localized30_result/README.md`・最新weekly§76。reader/意味型/wire/通常app/SQLの構造差分はなくSTRUCTURE_MAP_DELTA_NONE、商品0/正式0/3/54.50％。



### 2026-10-27 — 動的重点配分30更新・最終結果

既存学習rootの`adaptive30_result/README.md`・weekly§78が実行結果owner。Mashが固定47e2075案を明示承認し、source5c2fe64eから30更新・新保存・112F32非学習一致reload・自由生成15を一回完了。固定APIa4b91b4の無補修raw採用は意味11/15・本文9/15、旧9は9/9・新6は2/0、前回から件数改善なし。採用snapshotの別process全outcome再読11/11一致（本文なし2件を含む）、追加model/SQL0。新d431a07cは通常不採用。処理1511.033445秒/$0.117525按分・consumer CPU102.679954秒、準備/CPU/回収/保持等別。重み入り原本76payload＋manifestを保全。CPU準備の候補計算を実モデル改善とせず、原本runのpending表示は凍結保存し最終summaryで閉鎖する。

STRUCTURE_MAP_DELTA_NONE（意味型/wire/reader/商品責務/通常経路不変）。固定教師priorの診断であり、通常service保存再読・動的thread・本人端末・他core/商品受入れは未成立。商品0/正式0/3/54.50％、candidate_ready=false/automatic_progression=false。GPU稼働保持、再試行/Stop/restart/delete0。次は既知教師の根拠・全更新・本文役割のCPU原因分析で、新観測会は今は不要。


### 2026-10-27 — quoteモデル入力のprior座標混在を除去

API64c6cb1aのmodel_candidate_source.pyはquote branchのモデル向けpriorコピーからnative start/endだけを落とす。保存済み意味packet/証拠・legacy numeric・元source・readerは不変。回答後5件/30引用/60座標、Jupyter CPU6.912891秒で実15件の入力差・全target token保持・30一意引用から元座標復元を直接assert。pytest suiteは未導入で未実施、依存追加0。新モデル処理0、11/9・新6本文0は前回実結果。次の保存d431/学習0/回答後2件のみの最大600秒/$0.047処理按分診断は個別判断前。新初回4件/旧9の新prompt品質はその2件では未検証。既存入力projectionの修復でSTRUCTURE_MAP_DELTA_NONE（意味型/wire/reader/通常経路不変）。原本prior_quote_preparation/README・weekly§79、商品0/正式0/3/54.50％、GPU保持/新観測会不要。


### 2026-10-27 — prior座標除去の非学習2件診断・閉鎖結果

入力API64c6cb1a/reader APIa4b91b4で保存d431の112F32を1回非学習load、学習0・BOOK/SHOP回答後各1生成。EOS2/strict2、SHOPの重複キー・数値座標・改変引用は消えたが意味/本文0/2。BOOKはINVALID_EVIDENCE/REJECT、SHOPはCANDIDATE_UNREVIEWED後UNSUPPORTED/model_evidence_out_of_scope。採用snapshot0でcold-file対象なし。根拠/必要7・8更新/本人向け本文は未達で、旧9回帰/新初回4/全15新評価ではない。処理235.326689秒/$0.018303按分、他費用別。全15payload＋manifestの原本を保全し、d431不変/通常不採用で閉鎖。原本prior_quote_probe2_result/README・weekly§80。STRUCTURE_MAP_DELTA_NONE（責務/意味型/wire/reader/通常経路不変）、商品0/正式0/3/54.50％、GPU保持、追加試行へ自動進行0。


<a id="cmee-named-reference-implemented-20261028"></a>
## 2026-10-28 — Mash承認後named形式のprivate接続・CPU完了（GPU前）

[具体scopeとactual pack](../observation_learning/training/2026-10-26-unconnected-native/named_reference_preparation/execution/README.md)。起案67910d91に対するMashの明示承認後、APIa8be7a9bのprivate4owner＋新test1へ実装。cocolon.cmee.named_reference_candidate.v1は明示candidate_formatだけ、actualrawを保持、出力内のq.id/update$idと明示identity表をnative索引へ解決する。推測/欠落意味補完なし。既存quote契約のwire表現差分は今回の承認範囲に限定され、旧default/旧receipt bytes・native意味/本文/問い/全更新の採否は維持する。

preparationはstrict形式/一意quote位置まで、semantic ownerは既存source由来native.family/stageでBOOK_CONCERN_V3/SHOP_DISTANCE_V3のAFTER_EXPLANATIONだけを認め、raw自己申告へ資格を委ねない。preparation→semanticの循環なし。_receiptは新metadataのformatを同actualrawへ渡し同一receiptを再導出。別profile/core・空/重複/不明参照・不正JSONを拒否し、timeout/length優先・自動fallbackなし。新型/保存schema/公開API/DTO/DB/RN変更0。

最終CPU347成功/失敗・skip0、SQL12対象外。旧API64の15receipt/snapshot/fulloutcome完全一致、新2はnamed実raw→同native意味/本文/7・8更新→別process保存再読一致。新旧wire間のreceipt-linked identity差を隠さず各同rawの完全再読を確認。BOOK4422+3712=8134、SHOP4586+3584=8170/8192。実4B改善はまだ未確認、GPU一回は実行前、商品0/正式0/3/54.50％、STRUCTURE_MAP_DELTA_PRESENT。


### 2026-10-28 named13 — 承認済み一回の閉鎖結果

source3786df21/APIa8be7a9bでd431から13更新/save/112F32 no-grad reload/BOOK-SHOP各1生成を556.846752秒/$0.043310処理按分で終了（準備/CPU/回収/保持等別）。両EOSなし・cap3712/3584で未完結、実receiver TOKEN_LIMIT→REJECT/semantic_receipt_not_validated、意味/本文0/2・採用snapshot0/cold対象なし。静的なv構造不正/旧新表記混在/参照反復/全更新・本人本文不足は、実意味検査でのUNSUPPORTED判定ではない。新284f1df7不採用・元d431/source不変、原本と追加重み全hash/112F32有限性照合保全済み。GPU保持/Stop等0、追加試行/意味補完/reader緩和/上限延長なし。CPU347/旧15完全一致/合成named2冷再読と実4B失敗を区別し、商品0/正式0/3/54.50％。結果は `observation_learning/training/2026-10-26-unconnected-native/named_reference_result/README.md` とweekly§87。実行/回収のSTRUCTURE_MAP_DELTA_NONE。


同named契約内の最新学習：API1739a6bfで説明key/出力型とroot順、source/prior/update namespace提示を修復（CPU351成功、任意claim IDとprior往復、全15教師/他13入力不変）。既存privateモデル向けcopyだけ、保存prior/意味/本文/receiver/wire/通常経路不変、STRUCTURE_MAP_DELTA_NONE。新一回の9更新/112F32 no-grad reload/2生成は558.484318秒/$0.0434377で終了。両root v:string/a/q/cと回答source帰属は改善したが、BOOK ur metadata反復・SHOP cid/q重複/binds反復、両TOKEN_LIMITで意味/本文0/2・新41c9不採用。旧284f/d431/source不変、全原本/重みをPod外全照合・保全。最新ownerは[named出力提示結果](../observation_learning/training/2026-10-26-unconnected-native/named_output_contract9/README.md)・[全raw読解](../observation_learning/training/2026-10-26-unconnected-native/named_output_contract9/reading_review.md)・weekly§90。旧prior表記修復は§89の閉鎖履歴へ保持。追加試行自動開始なし、次は既存教師のupdates/prose順序を同意味可逆に整えるCPU候補（未実行）。商品0/正式0/3/54.50％、GPU保持/Stop等0。


## 2026-10-29 — 承認済み固定列形式のprivate受領

API c920f81aの`fixed_rows_reference_wire.py`が固定列/厳密型から元named keyだけを復元し、既存named→quote→source/意味/本文検査へ渡す。`preparation.receive_candidate`の明示新formatだけが入口で、private preparation/free/ANSWER・source原文BOOK/SHOP/二sourceを確認。意味採用入口は既存のactual offline/free/ANSWER・source由来BOOK_CONCERN_V3/SHOP_DISTANCE_V3 AFTER_EXPLANATIONを再確認。欠落値/ID/quote/更新/bind/本文の補完と形式fallbackなし。receipt/snapshotは元rows rawとformat/metadataを保存し同rawで再受領。旧format省略時のbytesは保持、通常ModelCandidateSource未対応/未有効化。CPU教師2/cold/replayと旧9全outcome/receipt一致を確認し、一回GPUは終了しBOOK/SHOP0/2・旧9=6/9、旧成功の椅子01訂正を失い新重み不採用。成立6件cold/replay一致・全13raw/本人本文読了、原本回収済み。native意味型/公開API/DTO/DB/RN/他coreは不変、STRUCTURE_MAP_DELTA_PRESENT。実結果はfixed_rows README/weekly§105。


## 2026-10-31 — 本人宛本文と分析材料の成否を分離した通常接続候補

新ownerは `cocolon_meaning_experience_engine/natural_reply.py`。既存source admissionとSafety ownerから、本人宛初回本文だけを生成する。5段semantic packet・意味checkpoint・3本文を通常応答の必須条件にせず、private `natural_reply.v1`と既存Q3保存/DTOへ接続した。本文は本人sourceへ逆流させない。11/14、本人原入力・適格回答・訂正から原根拠付き分析材料を作りOBSと同時保存する接続を追加。成立した意味はGENERATED、未対応／未解決はNOT_GENERATED／未判定、全文coverage=false・解釈UNASSESSEDを保持する。旧offline MODEL_PROFILEと既存意味/本文契約を緩めない。

service/factory/通常reply/API、RNのpending→GET→同一保存本文を接続。GPU側提供口は固定local 4B/fit38・非学習・認証/回数/期限付きのsourceを準備。実モデル・稼働・実機・商品合格は未実施。新問い/補足・分析材料採用・Plus全蓄積検索は未完成。構成pathと検証範囲はEmlis mapの同日節、仕様は詳細02の同日節、実行結果はweekly§16/API開発資料。STRUCTURE_MAP_DELTA_PRESENT、正式0/3/54.50％据置。


## 2026-11-01 — 実4B直前の明示offline field受口

詳細は[実行準備](../observation_learning/trials/2026-11-01-analysis-model-fields/README.md)、仕様は04#analysis-model-fields-probe-v1、weekly§46。既存semantic_admissionへAnalysisModelFieldsInputとprepare/receive、Engineへ明示型dispatch、intent_compilerへObservedQuotedField/任意node field、唯一realizerへ本人/集合/member/版/全文根拠再束縛の分類候補表示、analysis_cumulative_serviceへ明示offline引数を追加。通常ensure/旧finite/P5は不変。全fieldの候補分類は一般意味抽出ではなく、可視nodeがあっても全件unparsedを維持。補足/訂正・比較はprofile外、全量分割/関係/IF/Savedは残件。対象785成功と隔離SQL同文章/図/ID非生成再読を確認。実4B0、次にGPUを用意して最大4生成/学習0を確認する。STRUCTURE_MAP_DELTA_PRESENT。


## 2026-11-02 — 実4B field probeは受理0/4、通常接続は未有効化

固定AF01/AF02×base/保存fit38の4生成を実行し、全stop/13.314〜21.026秒。要求ID転記ミス（AF01両条件）と全文end不一致（全6field）を既存受口が拒否。実raw由来artifact/図/文章/SQL保存0で、同図・文章の保存再読は未到達。rawを補修せず、全quote保持を意味理解へ換算しない。runnerのtoken数記録誤りは元記録を保全し、tokenizer-only539/453で補足訂正。詳細・原本の保全先は[trial実結果](../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#gpu4-result-20261102)、最新weekly§47。

モデル読込＋推論77.111162秒で終了、GPU process不在、Pod自体は停止せずMash管理下で稼働維持。学習/再試行/製品source/通常有効化/本番DB/Render/RN変更0。次はsource側で決定できる文字位置・長い参照のモデル再転記責務を外す最小入出力案をCPUで具体化する。現probeは閉鎖、追加生成/学習へ自動進行0。BLOCKER_NARROWED/商品credit0、STRUCTURE_MAP_DELTA_NONE（新owner/型/wire/保存責務の差分なし）。

## 2026-11-02 — sourceから引用・座標を導出するAnalysis分類受口

新private `analysis_model_field_kinds.v1` をCPU接続。モデルは入力順のstrict整数番号＋既存五種又はUNRESOLVEDだけを返す。call前のfull request_ref/実messages hashと返ったraw SHA/finish/rawの外部bindingを必須にし、元source/owner/版/guardと再照合する。raw単独の由来証明やmetadataの自己認証ではない。旧v1 rawの補修・v1packet作成・自動fallbackをせず、両strict readerの後だけ既存ObservedQuotedField/graph/唯一realizerを共有。全unparsed/関係0/通常ensure未有効化、一般意味品質は未検証。

API `f7a1389679f15dbb9f24c40c0c5ac0058423c106`、実装/検証/全pathは[Analysis04](../designs/cmee/v1/04_analysis_v1d_v1e_detailed_design.md#analysis-model-field-kinds-v1)。最終819PASS（新34＋旧785）＋既存共有owner別1PASS、実隔離SQLの同図/文章/ID非生成再読と削除寿命を確認。公開API/DTO/DB/RN/依存/稼働変更0、実4B/追加学習0。次GPUは新4call/600秒の具体案で未実行。STRUCTURE_MAP_DELTA_PRESENT、限定TECHNICAL_CREDIT/商品credit0。


## 2026-11-02 — 新field-kinds形式を実4Bで一回確認、受理・file再読4/4

Mash承認の固定新4生成をCocolon c0859cfb/API f7a13896から一回実行。base/保存fit38各AF01/AF02は全stop/RETURNEDで、各callの別artifactを作成し同じID/図/文章/private根拠/coverageのfile再読4/4。process21.510225秒、追加学習/再試行/raw補修0。回収後は別local processでもEngine.generate禁止の保存artifact再読4 MATCHED、新model call0。cold meaning checkpoint再開やSQL保存ではなく、今回の実4B由来SQL commit0。CPU合成SQL成功とは区別する。

同一入力のbase/fit38 rawは一致。全record未解析1・関係0・AS_WRITTEN_UNRESOLVEDを維持し、whole-field分類から否定/不明/昨日・今日/解決/感情を分ける意味処理は未達。sourceによる原文再投影を理解成功へ数えず、fit38優位/一般品質/商品受入れにしない。旧v1の0/4とは新形式の別run。結果原本はprivate保存と読み戻しhash照合済み。詳細は[新実結果](../observation_learning/trials/2026-11-01-analysis-model-fields/README.md#field-kinds-gpu4-result-20261102)、最新weekly§49。

所有推論process/GPU compute-apps空、Pod Stop/削除/再起動0。製品source/型/契約/DB/通常有効化/Render/RN変更0。承認の4callは消費・probe閉鎖。次は既存source/graph ownerで根拠付き意味単位と主体/否定/時点/留保、原文に記載された理由/時間差を扱うCPU設計。限定TECHNICAL_CREDIT/商品credit0、STRUCTURE_MAP_DELTA_NONE（今回は実行観測のみ）。


## 2026-11-02 — 意味単位のprivate候補graph案（提案・未実装）

実4B field-kindsの4/4後、全文一分類の不足を既存の意味型/EvidenceRef/P5/realizerへ戻って確認。[Analysis設計の具体案](../designs/cmee/v1/04_analysis_v1d_v1e_detailed_design.md#analysis-model-units-proposal-20261102)では、原文quoteから位置を導出し、親scope/否定/不明/時点を全文contextと一緒に表示する新private analysis_model_units.v1を提案。本人記載の不明はpath node/UnknownGapへ入れず、主体未解決・全unparsed・route0。通常ObservedGraph/safe projection/HTTP/RN非接続、旧P5/全文quotedの受理範囲は保持する。

新説明fileは既存trial配下の[semantic_units_cpu_example.json](../observation_learning/trials/2026-11-01-analysis-model-fields/semantic_units_cpu_example.json)。華恋の手設定9unit/qualifier7を既存sourceへ戻した16引用の座標一致のみで、新受口/意味採用/実モデル/Engine生成は0。新private実装はAPI既存5＋新test1のCPU一作業として別承認対象。通常商品mapへの橋渡し・一般品質は未達。最新weekly§50、STRUCTURE_MAP_DELTA_NONE（今回active source/契約/型は変更0、将来案のnavigationのみ）。


## 2026-11-02 — 親quoteをsource内部位置へ束縛する明示private契約

API86d19b6d、STRUCTURE_MAP_DELTA_PRESENT。通常の累積mapは不変。新analysis_model_units_quoted_parents.v1は親の逐語quoteを同field返却unit exact1へ対応させ、source側が内部list位置を導出して既存private候補graph/compiler/唯一realizerへ渡す。新exact Input/Response/ref/schema/state/file、全source/guard/raw/messages束縛、親cycle/depth/UNKNOWN根/引用一意性を保持。旧rawの補修・旧形式fallbackなし。新形式の実4B/学習は未実行、全unparsed/actor未解決/route0、通常HTTP/DB/RNへ未接続。

変更owner：`ai/services/ai_inference/cocolon_meaning_experience_engine/cores/analysis/semantic_admission.py`（新要求/strict受口・専用保存再読）、`ai/services/ai_inference/cocolon_meaning_experience_engine/engine.py`（新exact型dispatch）、`ai/services/ai_inference/analysis_cumulative_service.py`（新専用prepare/build/serialize/reload）。新production file0、新test `ai/tests/test_analysis_model_quoted_parent_units.py`。compiler/realizerの意味型・通常責務は不変。CPU対象283PASS/3WASM SKIP、旧実87保存payload再読と新56合成派生の同field/文章/図/coverageを確認。実モデル品質・商品受入れではない。設計はAnalysis04#analysis-quoted-parent-units-plan-20261102、全結果/限界/次工程はtrial#analysis-quoted-parent-units-cpu-20261102とweekly§66。


## 2026-11-07 — 4B関係mapをCMEE本体へ統合

API1cd4ada6/d63647a8で、従来application側だった4B関係mapの作者を既存CMEE ownerへ移した。Engine.generateがAnalysisSemanticMapInputをexact型dispatchし、semantic_admissionが元request/snapshotから再prepare・応答結合・引用を検査、intent_compilerが可視本文/根拠同居のAnalysisSemanticMapGraphを構築、observed_route_realizerだけが図/本文/privateを導く。application analysis_semantic_map.pyに別作者は残さない。旧有限ROLE/ACTION判定や他coreの生成方式は変更しない。

公開v3/private envelope v1と既存immutable保存/RPCを維持し、private graph commitmentへ可視意味も含めた。新65 PASS、13入力messages/ref・9教師出力の互換を確認。Q1 shared stampは実値一致で変更不要。Renderコード配置はlive/healthz200だが、4Bの通常生成設定は未変更。実モデルの全件正しい意味・外部生成・本人端末表示を、構造統合の成功へ合算しない。現結果と残件はAnalysis current map末尾と最新weekly§16へ。


## 2026-11-08 — 補助経路の全必要資産を現在のCMEEへ生かす詳細設計

Mashの明示承認により、[補助経路活用の設計](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md)を、回収対象・改修方法・現owner・実装順・完了条件・再開位置の正本として追加した。原32系列＋X01、D01–D51、原8層と追加活用案を照合し、教材・共通原因・候補比較／選択・分布／版差分・原文／訂正／履歴・自然文の独立比較・Piece／Analysisへの適用を含める。外殻内部の有用な比較・計測・再現部品も個別回収し、不要な運用連鎖は復活させない。

現naturalは既存admission／source Safety／保存を使うが、旧意味更新・本文逆検査全体は通らない。新設計の意味比較三値とcoverage、未判定／sourceエラーの区別、問いの別QUESTION接続、分析材料と比較reportの区別は未実装の設計である。現API／DB／RN／model／稼働・三中核作者を変更した事実にはしない。

次はAR-01。同じ原情報の前後返答を改善し、既成功・別題材・保存再読を保つ。設計書や検査の件数だけでは活用完了にしない。**STRUCTURE_MAP_DELTA_NONE：今回の変更は設計と再開導線であり、製品runtime構造は不変。**


<a id="auxiliary-asset-reuse-ar01-20261108"></a>
## 2026-11-08 AR-01：natural自由文の有限比較ownerを回収

STRUCTURE_MAP_DELTA_PRESENT（API候補 `a98c6e59`、配置未実施）。既存source/Safety／権利／版／receipt/CASの内側で、受領した自由文の限定読取とprivate report保存を追加した。現naturalを旧5段／3本文へ戻していない。

| owner | 今回の責務と境界 |
|---|---|
| `cocolon_meaning_experience_engine/natural_reply_meaning.py`（新） | Ledger分割・quote mask・既存9動詞活用を再利用。明記格／役割、限定肯否・有限時点等を独立読取し、三値とcoverageを返す。未読別節・引用／条件／留保・多義・反射代名詞・別イベントを事実化しない。一般日本語semantic certificateではない |
| `natural_reply.py`（既存） | 原材料を保持。通常生成の補助はOFF。研究明示opt-inだけ上限付きCURRENT補助。WRITTENとSELFを区別、履歴原文を消さず過去希望を当回hintへしない |
| `emlis_thread_service.py::_process_natural`（既存） | 受領後1回だけ比較し `OBSERVATION.artifact.meaning_comparison` へprivate保存。source/reply hashと範囲を持ち、公開DTO／Analysis材料とは分離。sourceエラー伝播、比較器バグは未判定。reportによる本文拒否・改作・再生成はしない。保存GETは再比較しない |

実モデル66本文の非生成比較は未判定61・範囲内非衝突5・衝突0。5も一節に限定し全文品質へ昇格しない。生成補助v1〜v3の通常採用は0、最終CPU修正版の新4B確認も未実施。旧Piece／AnalysisのCMEE接続を維持し、今回のsource追加を全D01–D51実装済みへ拡張しない。実結果・168件の局所検証・残件はtrialに記録。AR-01継続、AR-02〜08未開始。


<a id="piece-refined-separate-sources-20261109"></a>
## 2026-11-09 — AR-04 refinedを通常サーバーの保存経路へ

APIca4140ab（親fc7dc299）。本人がexact ANSWERを明示選択した場合だけ、既存adapterの第一回答／RESOLVED ADD／current REFINED資格を使う。原入力と補足の別envelope・根拠・commitmentを保ち、既存source-ref七項目、review／preview／restart／visual変更／saveへ接続。質問文・Emlis本文をsourceへ足さず、訂正／撤回・未解決・一般意味融合は許可しない。

private handoffのraw原入力commitment／prefix／refined bindingを検証した後、既存DBのexact8 top／5 source／7 observation項目へ投影する。新schemaや型は追加しない。SQL migrationは既存3関数のsource fenceだけをstage別に修正し、保存回答の実frame指紋／current question・ADD checkpoint・結果・成功finishを照合。元のoriginal／natural検査・権限／search_path／RLS・quota・保存済み再送の順序を維持する。

実Q2のA/Cを隔離SQLで通常preview→保存→owner再読。消費各1、原入力／thread／events不変。Cは本文生成禁止で見た目を変更しrevision2、期限不変、選択後recipeを保存再読した。同じ保存snapshotのclean親版はpreview資格拒否2、新版は2発行準備成功、本文／payloadはSQL保存物と一致。最終関連3813 PASS／107.77秒＋新SQL適用後の通常保存3planが3 PASS／3.17秒、重複除外計3816成功・FAIL／SKIP0（native11件明示除外、既存warning237）。新しいnative lock／RLS／画像品質や実Auth／PostgRESTの実証ではない。

RNの明示補足選択UIは下記4a103688でsource接続。API／migrationのlive反映、RN統合配布、同じnative画像と本人端末、一般本文再構成・正式受入れは残る。既知161旧失敗とAR-01反転も未解決。配置／実DB／GPU／署名build／配布0、正式商品品質credit0。STRUCTURE_MAP_DELTA_PRESENT（既存通常保存経路へのstage接続）。[全結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#refined-normal-saved-reuse-20261109)／[全file地図](../01A_cocolon_overall_structure_app_foundation_home.md#piece-refined-separated-files-20261109)。

### 2026-11-09続行 — 本人が選んだ補足をRNから渡す

RN4a103688（親26c4453e）。共用EmlisThreadModalは、COMPLETED／REFINED・RESOLVED／meaning_updated、第一QUESTION／ANSWER各1、currentなround1観測の対応がある時だけ、表示した本人回答に「この回答を含めてピースを作成」を提示する。DTOにADD操作は無いため、この判定を最終資格とせず既存server GETで再検証する。未回答の従来CTAは維持し、回答済みのoriginal-onlyは既存serverで対象外のため自動fallbackにしない。

画面遷移のsavedInputは従来3項目、選択時だけsupplementalAnswerIdentityを加える。原文／回答本文／Emlis返事は渡さない。既存clientはexact queryと同じrefined／回答IDの七項目応答を照合し、hostは選択IDも世代へ含める。再確認／再試行／期限切れ再作成で同じ回答を保持、本人／入力／選択／runtime／背景化の旧応答と遅延dismissを遮断する。以前の保存が不明なら元のpreview／save keyの確認を優先し、新選択へ読み替えない。新controller／cache／公開DTO／DB／CMEE意味・作者の変更なし。

実Q2保存材料A/Cの同一DTO／source_refで、親の作成導線0→新2、React＋合成Auth／HTTPでGET→POST→本文指紋確認。本文／payloadはSQL保存物、画像設定は初回previewのrecipeと一致。Cの変更後配色・保存／native画像を今回RN経由で再実行した証明ではない。最終15suite1512 PASS／18.645681秒・FAIL／SKIP0。既存CIと同じMetro bundle検査1件は対象外。[RN CI42558430844](https://github.com/MassyuRed/Cocolon/actions/runs/42558430844)は同じ4a103688で実行中、成功未確定。APIca4140abのPiece42554294246／Analysis42554294252は両success。RN未build・API／SQL未配置、同版bitmap・本人端末・一般本文品質／AR-01反転・全資産活用は未完了。[実結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#refined-rn-selected-reuse-20261109)。STRUCTURE_MAP_DELTA_PRESENT（既存共用UI／client／hostの選択接続）。

<a id="piece-model-candidate-connection-20261109"></a>
## 2026-11-09 — Pieceモデル候補armを既存Engineへ接続

API `95e1b5d6c6d68b17fadaae3c982ebaa87eed1d79`。`PieceModelInputV1`だけを既存Piece semantic seamでdispatchし、source-only準備／strict候補受領／source-plan-receipt再bind／author-free全文意味保持から既存Artifactを確定する。旧P4受口とmodel未選択時の作者等値を維持し、モデル候補の採否だけを別armにする。格・voice、否定、時点、留保とsource partitionを検査、未知書換え・失敗時は不採用。既存有限source資格は残るため一般入力対応の完了ではない。本文rawやmodel metadataを公開wire／DBへ追加しない。provider・preview・保存・再読と初回一時共有の責務はPiece ownerへ保持した。STRUCTURE_MAP_DELTA_PRESENT。

検証・実測と限定は[Piece結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-model-candidate-connection-20261109)。既存Emlis／Analysisのモデル生成方式・保存形式は変更しない。live反映や一般品質合格は今回のコード成功から推定しない。

### 2026-11-09 Piece4B実測・反映の追記

API最終41fc2987（製品95e1b5d6、追記はnative fake seamのみ）、Piece CI42564013293全成功・新model129 PASS。実4Bは新規架空2件、無感情modeは資格拒否、現行自己理解modeはEngine／B8／fake handoff Safety受理。実本文は原文維持、一般品質／実保存／Render HTTPS疎通のcreditへ合算しない。RN5ae90a65のJS成功、同19native V4失敗が継続。実測・原因訂正・次は[trial](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-model-actual-fictional-20261109)。

<a id="piece-model-evaluation-reuse-20261109"></a>
## 2026-11-09 — AR-04 既存本人評価の読取を4B本文へ再利用

API `41b5df885c7f6b8a66223d5954cdd09cd7c94cc8`。`piece_v2_content_policy._piece_model_evaluation`が、既存`cocolon_meaning_experience_engine.piece_source._personal_evaluation_shapes`から明示SELFの評価構文・対象・base・程度・肯否・時点・留保を読み、既存model本文の同値比較へ渡す。既存source／plan資格を保持し、評価主体省略や参照・条件／時点scopeを新規許可しない。外側全文とframeのspeaker／predicate／target spanを照合し、追加された条件／理由を内側評価の一致で捨てる抜けを修復した。未知書換えは従来通り不採用。通常prompt・候補作者・公開DTO／DB列・renderer・保存ownerは変更しない。

新規架空6材料で同じ実rawの採用は親3/6→新5/6。全rawは原文の語を保持し、編集指示の別6callも本文全同一だったため指示案は不採用。文章整形品質の向上や一般理解の実績にしない。二欄を一blockへ結合した1件は両版で拒否。採用5本文×3planの保存は合成sourceへ再bindした隔離SQLで、実4Bのoriginal request identityを実DBへ保存した証明ではない。対象7file299 PASS、旧評価19失敗は親の同sourceをoverlayして再現。STRUCTURE_MAP_DELTA_PRESENT（既存Piece意味保持の読取責務拡張）。一般再構成・live反映・同版native画像／本人端末は未完了。[実結果・限界・次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-model-evaluation-reuse-20261109)。

<a id="piece-model-field-slots-20261109"></a>
## 2026-11-09 — AR-04 欄名付き候補と既存FOCUS原表面の保持

API `1ed4ca27da71ddca510d1ad035b1f0fd7703b1ab`→`cfd3d60d476a1e6f7fbff16b86897f9614504cd3`。`preparation_sources.piece_model_field_slots`が既存partitionから`memo_0`／`memo_action_1`／`answer_text_private_1`等を決め、exact scalar原文・出所を送信viewへ直結する。原入力7fields・別本人補足・PreparedRequest bytes／IDは不変。`piece_model_source`は単発でfield_blocks objectを要求し、専用receiverが明示`candidate_format=piece.field_slots.v1`でexact key集合を確認、serverのpartition順へ投影する。rawは保持し、slot名を本文へ足さず、key順・ラベル一致で意味を認定しない。旧format=Noneは旧array専用で旧receipt bytesを維持、自動判定／fallbackなし。

model本文のFOCUS読取は既存`piece_v2_generation._FOCUS`全文を再利用し、SELF／predicate全文／object全文を照合する。名前・参照・scopeは既存S7を迂回しない。旧作者を呼ぶ／旧S7や旧offline checkpointを緩める変更はない。公開DTO／DB・renderer・RN・Emlis／Analysis方式は不変。STRUCTURE_MAP_DELTA_PRESENT。

同6架空材料で旧CMEE受理1→新6。通常5実本文×3planは合成sourceへ厳密再bindした隔離SQLで保存・非生成再読。前回NEW_REFINEDはtyped Engine fixtureのCMEE受理までで、通常保存のQUESTION／時点条件を満たさないsourceだったと後続確認で訂正した。旧offline refined serializerは旧作者の語順を要求してこのmodel artifactを拒否し、model保存の正本へ転用していない。対象8file368 PASS、原文語の保持を一般文章品質の改善へ換算しない。残件と全実測は[既存trial](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-model-field-slots-20261109)。

<a id="piece-eligible-refined-4b-20261109"></a>
## 2026-11-09 — AR-04 正規本人補足のTHEN読取と実4B保存

API `5c042ed5107d15aef43ff6149279c796d5c45808`、8path。既存`emlis_answer_update._THEN/_FEELING`の時点・感情文法をPieceの本人補足へ再利用した。完全明示SELF感情の「その時」等を原文・根拠に残し、参照例外は認定済み補足の時点prefix内だけ。原入力の資格、他の指示語、他者や不明な感情を拡張しない。完成本文ではTHEN prefix全文も照合し、NOW化・削除・別時点・は／も・肯否・時制・程度変更を拒否する。公開DTO／DB／取得回数／Emlis・Analysis ownerは不変。STRUCTURE_MAP_DELTA_PRESENT。

新架空「誘われたのに、嬉しくなかった。」を実Emlis serviceのQUESTION→回答→RESOLVED・MATERIAL_UPDATE全ADD→exact回答選択へ通した。合成固定providerではPAST／NOW×3planの通常preview・visual変更・SQL save・非生成再読が6/6成功。別に既存warm4Bへ同2材料を単発生成し、PASTは元／回答を別slotで保持、NOWは回答をmemoへ結合し回答slotを欠落した。実rawを無修補で新しい等価な合成sourceへ厳密再bindし、PASTは3plan保存・再送・再読成功、NOWは3planともpreview前拒否・保存行／quota増加0。実GPUの同じPreparedRequest identityを実DBへ保存した証明ではなく、隔離PGlite・合成Auth／HTTPの通常owner接続である。

前回NEW_REFINEDはtyped Engine fixtureのCMEE受理だけで、通常保存に適格なsourceではなかった。原焦点希望から現EmlisはQUESTIONを出さず、回答希望にも現時点根拠がない。前回の「通常SQL未検証」という分類を訂正し、今回の別材料の成功を旧材料の保存成功へ換算しない。旧offline serializerを通常model保存の正本へ転用しない。

既存native編集planをprivate入力へ添える案も3新架空例×旧／新の6実callで比較したが、本文は全3組同一。整形改善0のためoptional schema／service／prompt変更を通常コードから撤回し、未採用patchとrawだけをprivate原本へ保全した。同種prompt追加の反復は行わない。今回計8call、全HTTP200／stop、比較loop11.137208秒＋補足loop4.013212秒、usage／revision／請求unknown、学習／新load／restart／retry0。一般文章の再構成品質は未改善。

最終16file559 PASS／46.06秒・既存warning1、FAIL／SKIP0。9file model CI対象は新THEN testを追加。中間／独立集合は重複加算しない。既知の旧評価19失敗と別のnative V4同19失敗は未修復。配置／live DB／RN／build／配布・native画像／本人端末確認0、TECHNICAL_CREDIT・正式商品品質credit0。次は一般文章の再構成と、NOW補足のslot結合を起こす生成側の修正。 [実測・原本・次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-eligible-refined-4b-20261109)。

<a id="piece-ordered-decoder-20261109"></a>
旧decoder接続の実測は[当時の記録](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-ordered-decoder-20261109)へ。現在地は次節。

<a id="piece-prose-learning-20261109"></a>
前回のPiece専用LoRA比較は完了履歴として[既存trial](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-prose-learning-20261109)へ。現在地は次節。

<a id="piece-narrator-evaluation-20261109"></a>
## 2026-11-09 — AR-04 本人一人称・評価対象の保持

API `3c4e25e2fc7e52082324dfb9fd86645980188bd2`。本人の一人称表記を意味上のSELFと別に比較するよう修正。先行SYSTEM追加2指示は品質不足で完全撤回した。新作の均衡24行をfresh LoRAへ一回48更新すると、一人称6表記の保持は2/6→6/6。新22rawのCMEE採用は限定読取の再利用で16→20、旧22rawは同readerで16採用。最終132件の隔離SQL比較は旧48保存／18拒否、新60保存／6拒否、保存後0生成を確認した。 新Piece候補は通常未採用、通常selectorはOFF。GPUは元base／既存Analysis提供へ復元済み。限定TECHNICAL_CREDITで、正式商品品質credit0・正式受入れ0/3を維持する。 評価述語の欠落と氏名残存の2件、より広い材料での意味保持・本人の語り・公開時の役割表現、同版画像／通常統合・本人端末は残件。他ARも未完了で、今回の局所比較から一般品質成立へ広げない。 次は本人視点・評価述語と名前抽象化の残差を既存の意味保持／商品経路で改善し、広い材料・同版画像／通常統合を確認する。同じ教材の追加周回や候補の通常採用へ自動進行しない。

変更は既存private model reader・その一人称検証・既存workflowを起点とする。`piece_model_source.SYSTEM_MESSAGE`の追加2指示は比較で不採用となったため完全撤回し、元ad417と同じSYSTEMを維持する。private model readerは意味上のactor=SELFを維持したまま、各欄に書かれた一人称を別の比較要素として保持する。同一欄の既に成立した本人継続でだけ、その直前の本人表記を省略読取へ用い、別欄からの本人表記借用・raw補修はしない。評価対象「は」の受理文法は拡張しない。公開型・DB・source資格・原入力／補足・S7／native経路の既存保護境界は変えない。 既存FOCUS文法が認定する原語順と終端copula組、およびnativeで成立済みの明記した同本人の隣接自己評価の主語省略を、model private読取へ限定接続した。native既定の意味保持契約は不変である。参照先・全scope・本人視点・元一人称・評価base／程度／肯否／時点／留保を独立照合し、先頭省略・にとって脱落・別field・OTHER・異なる本人表記・肯否変更等は拒否する。既存evaluation-reuse testの同作者省略を常時拒否する1期待だけを、このnative由来の正期待へ整合させた。同じ新22rawは16→20採用、旧22rawは最終readerでも16採用。未知の語義や意味欠落を許可する差分ではない。

前回の48更新・32HTTP・39保存は完了履歴として保持し、本単位へ再計上しない。先行SYSTEM比較は学習0、後続の均衡教示による新学習は別段階の実測として数える。serving／trainerコード変更は0。source・raw・採否・保存再読と、通常採用・Render／selector・RN／build・実DB・native画像／本人端末・正式受入れを分ける。

[実結果・範囲・次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-narrator-evaluation-20261109)。


<a id="piece-source-authoring-constraints-20261109"></a>
## AR-04 既存source意味を作者の生成条件へ回収

**11/9・AR-04続行（`674b5225f841a7dd1d41cbbd88395d2acebb3e42`）：** 既存の本人評価frame・公開役割bindingを、原requestとPreparedRequestの再導出一致を確認したうえで欄別の生成条件へ投影し、設定された4B候補取得へ接続した。原文・SYSTEM・本文の採否検査は保持し、期待正文の注入・生成後修補・追加推論はない。固定affb重みの16材料（前回失敗2＋一人称6対照＋新規架空8）を各2条件で実生成し、同じCMEEの採用は11→14。評価述語欠落2と二欄の「まだ」欠落1を修復、一人称6対照は本文byte同一。氏名残存2は拒否を維持。隔離SQL96試行は旧33保存／15拒否、新42保存／6拒否、保存後0生成。新重み・通常selectorは未採用／OFF、GPUは元base／既存Analysisへ復元しhealth・前後control一致。一般品質・氏名抽象化・同版画像／通常統合・本人端末、AR-01反転と他ARは未完了。

既存source meaning／役割alias／本人評価の責務を生成前にも使い、完成本文は従来のCMEE／S7で独立検査する。新作者・controller・共通公開schemaは作らない。関連756 PASS、STRUCTURE_MAP_DELTA_PRESENT。


<a id="piece-role-learning-coordination-20261109"></a>
## 2026-11-09 AR-04 明記役割学習・本人の過去2動作・同版文字bitmap

**11/9・AR-04最新：** API `858b6b499948856acad3ab2835e6a2a92683d146`。原文の評価・留保を生成条件へ渡す前段674bを継承し、新作架空24行をfresh Piece LoRAで一回48更新。旧重みaffbとの同22材料比較で、氏名残存8例が明記役割へ置換され、限定CMEE採用は14→21。残る自然な過去2動作の連用接続を、旧body inverseの本人継続責務と既存finite readerを利用して独立照合できるようにし、同じrawのまま22採用へ到達した。隔離SQLは旧42保存／24拒否→新66保存／0拒否、保存後0再生成。関連16file846 PASS、Piece／Analysis CI成功。同版本文の透明文字bitmapは新4／既存44ともPASS、旧V4同19失敗は継続。新c496重みは通常未採用、selector OFF、GPU元提供へ復元済み。本番・本人端末・全面画像の確認、広い材料とrefined、AR-01反転・他ARは未完了。

API既存 `ai/services/ai_inference/piece_v2_content_policy.py` のmodel完成本文armを限定改修、新 `ai/tests/test_piece_model_coordinated_actions.py`（90反例）と既存 `.github/workflows/piece-b2b-isolated-postgres.yml` を更新。source側／共有reader／公開型／DB／作者の追加なし。原文のframe・公開役割から4Bへの生成条件はparent674bの `piece_model_source.py`／`piece_v2_preview_service.py` と新2testを継承する。

RNは検証用4path：`tests/native/piece-ar04-adopted-native.json`（新規、実隔離保存版と同一）、`tests/native/piece-text-metrics-ios.mm`、`tests/piece-v2-renderer.test.js`、`.github/workflows/piece-rn-contracts.yml`。製品renderer変更なし。preview／保存／exportの入力と3hash・Emlis文字・paletteはJS180 PASS、固定3行の透明文字bitmapは新4／既存44 PASS。旧V4の19失敗を保ち、RN CI全体GREENではない。全面Card／RN実wrap／本人端末の確認ではない。

STRUCTURE_MAP_DELTA_PRESENT。現在の読解範囲・実モデル／隔離SQLの区別・失敗履歴・通常未採用・次は既存trialの `piece-role-learning-coordination-20261109` 節とweekly§48を参照。新c496候補の同22材料・66保存の完了runを繰り返さず、より広い未学習材料と適格refinedの意味保持・単独伝達、全面Card／RN実描画と同版保存画像、通常統合・本人端末へ進める。新重みや通常selectorを自動採用しない。AR-01の役割反転とAR-02／03／05／06／07／08の新規活用は継続残件。


<a id="piece-mixed-source-scope-learning-full-card-20261109"></a>
## 2026-11-09 AR-04 混在本文・欄／補足と全面Card

**11/9・AR-04最新：** API `651f1f38`。原文KEEPの文と別欄の既知有限動作の語尾編集を、全partの既存S7を保ったまま併用できるよう修復。追加16材料の同rawは各版9→11例保存可能、旧新とも33保存／15拒否。次に独立新12＋旧役割12の24教材でfresh一回48更新し、c496基準18材料は13→新e924の14採用、隔離SQLは旧39保存／15拒否→新42保存／12拒否、保存後0再生成。新3例の一人称／役割化を修復した一方、過去・否定・留保対象の3rawは拒否を維持し、新重みは通常未採用・selector OFF。既存採用1例の全面Card／保存PNG／view-shotは1080×1350で全byte同一・目視確認。旧V4別試験は失敗継続。元GPU提供PID35902へ復元、healthと前後control一致。本番・本人端末・一般品質・AR全体完了ではない。

API既存 `piece_v2_content_policy.py::validate_source_meaning_preservation` 内のmodel専用KEEP比較へ既存finite keyを限定再利用、新 `ai/tests/test_piece_model_mixed_keep_register.py`（45）、既存model workflowへ追加。S7全part・source／plan／fieldを保持し通常nativeのliteral契約は変更しない。既存refined SQL helperへexpected_safety_state既定ready／明示adjustedと、3planの名前役割化保存検査を追加。新作者・公開型・DB・provider追加なし。

RN検証3path：`tests/native/piece-rn-canvas-fixtures.cjs`／`tests/native/piece-rn-canvas-ios.m`／`tests/piece-v2-renderer.test.js`。前回の実保存 `piece-ar04-adopted-native.json` を同版全面Card・保存PNG・view-shotへ追加し、v1/Cocolonの旧期待を維持して新v2/Emlisを検査。製品RN不変。

STRUCTURE_MAP_DELTA_PRESENT。新e924候補と完了48更新を繰り返さず、語り手が異なる動作の肯否・評価の時点・留保対象の保持を、既存の対照教材と保持教材の配分から改善する。模型作りの名詞形対応外はモデル失敗と分けてsource側へ残す。新候補の通常採用・本番／本人端末反映へ自動進行しない。AR-01の役割反転と他ARの新規活用は継続残件。 詳細はweekly§49と既存trialの同anchor。

<a id="piece-finite-action-source-conditions-20261109"></a>
## 2026-11-09 AR-04 全文有限動作の生成条件 — CMEE差分

**11/9・AR-04最新：** API `39e31584`。既存の有限節／活用／格読取を、全文が既知動作であるsource partの生成条件へ接続。異なる一人称が続く二動作の第二否定を修復し、固定e924の同18材料は14→15採用。最終隔離SQL108は旧42保存／12拒否、新45保存／9拒否、保存後0再生成。途中の受動時点・別欄評価の退行を避け、受動欄／混在partは元条件を維持する。評価の過去時点・未決定対象の2rawと、模型作りのsource資格外は残る。新学習0・重み不変・通常未採用／selector OFF。GPU元提供PID36489へ復元、healthとEmlis／Analysis前後control一致。本番・本人端末・一般品質・AR全体完了ではない。

`piece_model_source._source_action_constraint`は、既存`piece_source._finite_self_person_action_account`の全文資格と`natural_reply_meaning._clauses/_FORMS/_arguments`の一意な完全節読取を再利用する。各source partの全sentenceが既知の明示SELF・頼む／相談する／伝えるの事実過去として成立した場合だけ、欄別`control.authoring_constraints.field_slots.<key>.required_actions`へ本人表記、原文活用形／述語、肯否、時点、事実性、voice、相対日、格と相手／対象、scalar範囲を渡す。受動文を含むfieldでは全動作条件を追加せず、同partの別fieldは独立させる。評価・感情・opaque文・未決定を含む混在partは従前の送信内容を保持し、既存の名前・評価条件も失わない。原requestからのPreparedRequest再導出一致、原入力7fieldと本人補足の分離、SYSTEM、条件なし既定送信bytes、独立採否／S7、保存後非生成再読、公開DTO／DB、selector既定OFFは維持する。期待正文、生成後修補、新しい受理文法、別作者は追加しない。

| Repository/path | 今回の現責務 |
|---|---|
| API `ai/services/ai_inference/piece_model_source.py` | 原request／PreparedRequest一致と全source partの完全有限動作被覆を確認し、受動fieldを除く欄へ動作条件を投影。混在partの旧送信内容を維持 |
| API `ai/tests/test_piece_model_authoring_constraints.py` | 六一人称・動作ごとの肯否、完全節／欄境界、受動field抑止、混在partで旧条件保持、source改変拒否を確認 |

開始版651f1f38に対する最終製品差分は上記既存2pathだけ。途中の`piece_v2_content_policy.py` helper抽出は撤回し同版へ復元、採否検査・公開型・DB・RN・新作者は不変。最終17file940 PASS／47.98秒・既存warning1。最終Piece CI42635458286はcompleted／success（2026-11-09T14:35:18Z）、model17file940 PASS／35.39秒・既存warning1。Analysisは最終headの変更pathでは起動対象外。STRUCTURE_MAP_DELTA_PRESENT。新規fileの追加や全repository意味監査ではない。

最終の同18材料・108隔離SQLと、累計53 HTTP／最終追加0 HTTPの由来、途中不採用・残差は[実結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-finite-action-source-conditions-20261109)とweekly§50へ戻る。

今回の全文有限動作条件と保存結果を継承し、評価の過去時点・未決定対象・混在文章の意味保持を改善する。同じ条件追加の周回や保存e924の完了48更新を再実行せず、教示と意味単位の不足へ戻る。模型作りの名詞形対応外はmodel誤生成と分けてsource側へ残す。一般再構成・同版画像／通常統合・本人端末、新候補の通常採用は未完了。AR-01の役割反転と他ARの新規活用も継続残件。


## 2026-11-13 構造差分 — 完了natural応答への二入力本人訂正

当回訂正は全プラン、以後は既存の履歴／本人フレーム権利というMash判断委任の採用方針。通常応答の二入力、対象版の束縛、別source保存、再生成／非生成再読、適格履歴への反映を既存ownerで接続した。実装と検証・未接続は[補助経路§9.28](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-post-reply-correction-20261113)。STRUCTURE_MAP_DELTA_PRESENT、新製品file0。実4Bの訂正後9応答は取得済み、二候補各3件の同source隔離SQL保存・非生成再読は一致したが意味保持は未達。両候補不採用、f5実装維持。次は訂正説明の別source意味読取り／完成本文の独立逆読取りの未接続境界。今回STRUCTURE_MAP_DELTA_NONE、稼働DB／Render・端末は未確認、Premium frame／Analysis／Piece訂正利用は未接続。[実結果と再開位置](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-post-reply-correction-actual4b-20261113)。

- emlis_thread_contracts.InterpretationCorrectionSource／EmlisThreadInputV1.interpretation_corrections：原入力・AI抜粋参照・本人説明を分離。
- emlis_thread_source.admit_emlis_thread：保存済み本人訂正をsource prefixへ束縛。AI抜粋はevidence spanへ昇格しない。
- natural_reply：current／pastの本人説明、対象AI解釈を区別し、本人説明のSafetyを確認。同じsourceで通常作者へ渡す。
- emlis_thread_history／natural_reply_meaning：新訂正を読めない旧有限plan／hint／比較ではRESOLVEDにしない。生成後の訂正意味はUNASSESSED。
- 既存履歴RPC：当該stageのOPERATIONだけを適格本人履歴へ返す。検索は本人説明のみ。新汎用checker／controller／tableなし。


## 2026-11-13 — 訂正説明の限定意味読取り接続と通常hint撤回

API0985877f。既存natural_reply_meaningが本人説明のrole／ID／親input／記録時点／field座標を持つwitnessを作り、単一の独立説明だけ既存finite／cognitionへ渡す。AI対象文はreaderへ入れず、複数訂正・不明／未読文脈を確定しない。serviceは訂正時も読めた範囲だけprivate本文比較を行う。公開DTO／DB／RN／QUESTION数・quotaは不変。作者hintは実8応答で安定せず通常接続を撤回、既存研究flagだけ。訂正cognitionの生成投影は研究でも退けた。source接続・5保存／非生成再読・最終167件成功を、一般意味品質へ数えない。[実本文・限界・次§9.30](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-correction-meaning-reader-20261113)。STRUCTURE_MAP_DELTA_PRESENT、新製品file0。Premium frame／Analysis／Piece伝播・live／端末は未完。


## 2026-11-13 — AI訂正対象の出所分離実3比較・通常不採用

承認31,471byteを一回・86.144974秒で実行。候補3＋元natural/Analysis前後4、全stop/HTTP対照200、学習/retry0。元提供PID80025→83325、args/env/cwd/既存2鍵・source/adapterを保持して復元し、前後全response一致・health正常。姉→先生は反転、先生→妹は格/態崩れが残り不採用。母の創作引用は消え、認識時点は保持したが全品質回復ではない。3件同source/prefix/materialの隔離SQL保存・新service非生成再読は一致、原入力不変・QUESTION/ANSWER追加0。独立比較全3UNASSESSED、意味合格へ換算しない。通常OFF/server未配置、直接generator・再load/限定環境のため厳密同process A/Bや新HTTP受付実GPU成功ではない。[全原文対照と次§9.32](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-ai-target-context-actual3-20261113)。source/test変更0・STRUCTURE_MAP_DELTA_NONE。前回API3b727b3fの187＋20成功/両CI成功を継承。今回承認は消費済み、同じhint/出所表示の反復や追加fitは自動実行しない。一般意味・旧8/9未判定、Premium frame/Analysis/Piece伝播、通常採用/live/本人端末は未完。


## 2026-11-13 — 本人訂正の独立16教材・32更新比較を準備

**11/13・本人訂正の独立教材8＋既存保持8、32更新の研究案を準備：** 実3の出所分離不採用を継承し、既存44／履歴16教材に直接のAI応答訂正形式が0件だった範囲を確認。別場面の訂正8教師と元44の保持8を組み、未学習新4・既知実3・訓練露出済保持8・既知履歴2の17比較を固定した。現行の通常2message／原入力・別訂正sourceを保持し、12件の合成隔離保存・非生成再読、凍結checkpointから新4件の受領再開をCPU確認。モデル品質の証明ではない。送信準備207,620byte、新規31生成＋前後4対照、学習32更新、停止・復元・後対照込み600秒の一回案。未送信・未実行・今回分の学習承認待ち。通常OFF、同じhint/出所表示の反復なし。 [詳細設計§9.33](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-correction-independent16-fit32-prepared-20261113)。

STRUCTURE_MAP_DELTA_NONE：private教材／既存trainerの一回適応／CPU確認だけ。製品ownerのpath・source/controlの役割、公開型／route／DB／RNは不変。旧実3の不採用を維持し、新実品質・通常採用・Premium frame/Analysis/Piece伝播・本人端末は未完。


## 2026-11-13 — 16教材32更新・17比較完了、品質未達で通常不採用

**11/13・16教材32更新と17比較を一回完了、品質未達で通常不採用：** 承認207,620byteを既存Podで実行し、新規31応答＋前後4対照、全stop、再試行0。復元・対照終了237.196491秒／ZIP close237.885058秒、元提供PID83325→84398へ元args/env/cwdで復元、通常／Analysisの前後全response一致・独立health200。112tensor保存／fresh reload一致と原本・重み回収を確認。先生→妹の格崩れ・本人一人称の貼返しが残り、通常保持T06には未記載の支配状態を付加したため新10b563候補を採用しない。旧3＋新4の同source隔離保存・新service非生成再読は7成功、独立比較7UNASSESSED。通常OFFを維持する。 [詳細設計§9.34](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-correction-independent16-fit32-actual-20261113)。

STRUCTURE_MAP_DELTA_NONE：実行・原本／新候補重み回収・実本文review・同source隔離保存と状態更新だけ。全17実結果、原本34件、新規生成35件、保存7件の範囲を区別する。前回187＋20／CI成功は継承、追加dispatch/rerun0。公開DTO／route／DB／RN／製品sourceの変更0、意味合格・通常採用・全補助経路完了へ換算しない。

<a id="piece-natural-single-answer-connection-20261113"></a>
## 2026-11-13 — naturalの実一回答をPieceへ渡す既存接続の修復

**11/13・現naturalの実一回答をPieceへ渡す接続抜けを修復：** 画面で選べるCOMPLETED/REFINEDの一回答が、旧finite専用のAPI/SQL検査で拒否されていた。原入力と実ANSWERを別sourceのまま既存Pieceへ接続し、3plan×自然終了/本人終了の6経路で生成候補・保存・同一版の非生成再読、quota各1を確認。消費した履歴は新しい7記録で置換せず、改変・削除時は拒否する。新71件は分割実行で全成功、既存248件も成功。提供文とPiece HTTPは合成・DBは隔離PGliteであり、新実4B・live DB・Render・RN/build/本人端末の成功ではない。 [実装 f7b44e0e](https://github.com/MassyuRed/mashos-api/commit/f7b44e0eb12db168120a0fab5c12e51181db9bfe)。既存prepare_emlis_meaningで原入力/実ANSWER/current ADD checkpointを再導出し、既存Piece reader/compiler/CMEE/B8/Safetyへ渡す。natural本文は独立receiptによる完了証拠のみ。新意味型/作者/公開fieldは追加0。

前回§9.34の新10b563候補不採用・通常model selector OFFを維持する。今回の一回答接続と、AI応答への二欄訂正・複数回答・REVISE/WITHDRAWの伝播は別範囲で、後者は未接続。一般的な応答/編集品質、同じ新本文の端末画像/書出し、全補助経路の受入れは未完。GPU・学習・本番SQL適用・Render配置・RN変更・新build/配布は0。

STRUCTURE_MAP_DELTA_PRESENT。詳細・責務/全71内訳・合成限界・次は[詳細設計§9.35](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-natural-single-answer-connection-20261113)を正本とする。API f7b44e0eのPiece CI [43400087856](https://github.com/MassyuRed/mashos-api/actions/runs/43400087856)とAnalysis CI [43400087749](https://github.com/MassyuRed/mashos-api/actions/runs/43400087749)は、ともにattempt1で全工程成功。手動dispatch/rerun0、実DB未適用。


<a id="emlis-natural-owned-premium-frames-20261113"></a>
## 2026-11-13 — naturalのPremium仮の理解と本人操作を接続

**11/13・Premiumの既存「仮の理解」をnaturalへ接続：** 本人の過去入力・実回答に根拠を持つ暫定frameを、現naturalの保存artifactと既存画面へ渡す欠落を修復。確認／修正／不使用を保存し、本人修正文を次の作者材料へ渡す。不使用は次のframe候補から除外する。新16件・既存227件、実隔離SQLの保存DTOを既存RN editorへ渡す3検証が成功。natural本文は固定合成であり、4B本文の品質改善・実機稼働の証明ではない。 既存admitted_history_plans→prepare_emlis_meaning/plan/evidence→derive_interpretive_framesを使用。AI本文やframeを本人sourceへ昇格しない。

API d8f6d137のPiece CI [43404500570](https://github.com/MassyuRed/mashos-api/actions/runs/43404500570)とAnalysis CI [43404500574](https://github.com/MassyuRed/mashos-api/actions/runs/43404500574)は、ともにattempt1で全工程成功。手動dispatch/rerun0、live DB/Render/RN build・配布・GPU/学習は0。 Free／Plusにframeを増やさず、新料金・問い数・quota・公開DTO/route・SQL・RN source・prompt・モデルを変更しない。二欄訂正からframeへの意味伝播、Piece／Analysisへの訂正伝播、複数回答Piece、一般応答/編集品質、live／本人端末・正式受入れは未完。新10b563候補不採用と通常model selector OFFを維持する。

STRUCTURE_MAP_DELTA_PRESENT。実装と責務・原本・途中環境失敗・検証限界は[詳細設計§9.36](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-natural-owned-premium-frames-20261113)を正本とする。


<a id="emlis-frame-feedback-target-context-prepared-20261113"></a>
## 2026-11-13 — 本人判断と対象frameのprivate結合を修復（準備時点の履歴・一回完了）

> 本節は実行前の準備時点の履歴です。「未送信／未実行／承認待ち」および実生成0の記載は当時の状態を示します。Mashの具体承認後の一回は完了し、実結果・同源泉保存・不採用・残差は[§9.38](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-frame-feedback-target-context-actual-20261113)へ更新しました。

**11/13・本人frame判断の対象欠落を修復、実4B比較を準備：** 次の作者材料に確認/不使用/修正のstatusだけが届き、どの仮理解への判断かが落ちていた。Premiumの適格履歴から既存ownerで対象を再導出し、記録ID/frame key/frame refの一意・完全一致と根拠を確認できたものだけAI解釈contextとして添える。後の修正viewや旧版は未確定に残し、本人のstatus/修正文を保持する。新12固有・既存316成功。新3の合成受領保存/新service非生成再読も一致。 実装はAPI 96c2085a。API 96c2085aのPiece CI [43411618714](https://github.com/MassyuRed/mashos-api/actions/runs/43411618714)とAnalysis CI [43411618653](https://github.com/MassyuRed/mashos-api/actions/runs/43411618653)は、ともにattempt1で全工程成功。追加dispatch/rerun0。

83,777byte/3file、旧2＋新3と前後4model確認＋health2GET、300秒・一回・学習/再試行/再起動0の実比較を準備。未送信/未実行、今回分の承認待ち。SYSTEMの文章・モデル・作者・公開DTO/API・DB/SQL・RN・料金/問い数/quotaは変更しない。対象contextは本人sourceや有効frameではない。一般応答品質、反復修正時の対象復元、二欄訂正→frame/他core伝播、live/本人端末・正式受入れは未完。通常model selector OFF、新10b563不採用を維持する。

STRUCTURE_MAP_DELTA_PRESENT。既存natural_reply.pyの対象投影、新testと既存workflow2本の責務/限界/原本を[詳細設計§9.37](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-frame-feedback-target-context-prepared-20261113)へ集約する。


<a id="emlis-frame-feedback-target-context-actual-20261113"></a>
## 2026-11-13 — frame本人判断の実5比較・同源泉3保存、自然本文は不採用

承認済み83,777byte／3fileを既存Podで一回実行した。旧2＋新3の研究5、通常／Analysis前後4対照の計9model POSTは全HTTP200／stop、独立health前後2GETも200。実行98.005834247秒、archive close98.032634725秒で300秒以内に完了した。PID84398／starttime212772776は不変、通常／Analysisの前後生responseは各全byte一致。学習／再試行／提供停止／再起動／重みload／設定変更0で、この一回の承認は完了消費済みである。

新3は本人判断を優先した本文の達成0/3、FAIL3/3として品質改善候補を不採用とした。拒否Aは「褒められた→重かった」、拒否Bは「誘われた→怖かった」という拒否済みmappingを断定し、修正Aは本人の「結果だけで判断されたことが気になった。」を反映せず旧mappingを再使用した。元の過去ANSWERは実在し、問題は感情の捏造ではなく、後の本人status／修正文を優先しない無留保の再使用である。旧拒否／旧修正の2rawは全文同一の現原入力復唱で、旧修正も本人文を反映していない。旧拒否の単純復唱を対象識別成功へ数えない。

同じ新3checkpointに実receiptを保存し、新service GETで同本文の非生成再読3/3を確認した。再取得／model call0、原入力／ANSWER／feedback／先行event不変。拒否A/Bは指定frameのみを除いた各2frame、修正Aは本人修正文を含む3frameを保持した。保存本文への処置は既存providerと同じ外側空白stripだけで、実response.modelも保持し、語句・意味の修補はしていない。隔離PGlite／架空sourceの実HTTP本文保存であり、live DB／実Auth／Render／RN／本人端末ではない。

対象情報は作者材料へ届くが、本人status／修正文を優先した自然本文にならない、という残差がある。今回5rawは「今は嬉しい」を保持し、明確な極性反転・時点逆転・内部label／ID／診断露出は認めなかった。この範囲を一般品質へ広げず、前記録と当回同文記録の識別不足、新3が当回の悲しさ／寂しさを過去mappingへ置換したように読める限界を残す。新Aの変化の受取りも具体訂正の受領を示すものではない。唯一原因は確定せず、追加hint／SYSTEM／fit比較へ進まない。

STRUCTURE_MAP_DELTA_NONE：今回は実比較・同源泉保存再読・採否記録だけで、製品source／test／公開DTO/API／DB/SQL／RN／モデル／通常selectorの変更0。通常selector OFF、新10b563不採用を維持し、一般応答品質・反復修正時の対象復元・二欄訂正からframe／他coreへの意味伝播・live／本人端末・正式受入れは未完である。

詳細・private原本・採否と保存の範囲は[補助設計§9.38](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-frame-feedback-target-context-actual-20261113)を正本とする。


<a id="piece-natural-answer-active-source-20261114"></a>
## 2026-11-14 — 共有解決済み一回答の有効意味をPiece作者へ移管

API [75e526d1](https://github.com/MassyuRed/mashos-api/commit/75e526d1a90b969643211b3512b59826e78adbfd)。共有`prepare_emlis_meaning`は意味更新のowner、Piece adapterは保存chain・現checkpointの再導出と資格、Piece既存作者は作品本文、独立S7は原意味保持、既存preview／save／SQLは競合と保存のownerのまま。新しい共有controller・意味更新owner・別本文作者を作らず、自然Q3の真正な最初の一回答／RESOLVED MATERIAL_UPDATE EXPLICIT_CORRECTIONに限るREVISE／WITHDRAWの接点を通した。

既存handoff・snapshotに`original_active_ranges`／`supplemental_active_range`とprivate exact checkpointを保持し、新private意味classは`PieceActiveOriginalMeaning` exact1。原入力七項目と実ANSWERの全envelopeは不変で、残存する原欄の独立完全文と実ANSWERの差替えSELF節を別sourceのまま渡す。WITHDRAWはsupplemental Noneとし、回答を作者の新事実にしない。原欄の離れた範囲を繋ぐ架空sourceを作らず、model wireと独立S7から旧節を除外する。共有ownerが完全文として証明した新節のgrammar-only句点viewはparser用であり、原文literal・根拠座標へ句点を足さない。元原文と実ANSWERの全文安全確認を保持する。

source_ref七項目・PUBLIC7参照・source_lineage、Piece唯一作者・既存体裁・最大3slot・renderer、旧ADD／最新2・3回答独立ADDを継承する。新table／公開DTO／route／top-level RPC引数／RN sourceは0。既存expected source state JSONへ有効更新だけexact meaning_checkpointを移し、locked sourceとの完全一致を既存issue／visual／saveの3関数で確認する。

全17変更pathは[01B](../01B_cocolon_overall_structure_analysis_piece_emotionlog_ranking.md#piece-natural-answer-active-source-files-20261114)、Piece責務と未対応境界は[02](02_piece_current_structure.md#piece-natural-answer-active-source-20261114)。migration actual20261114054136、通常API／worker同75e526d1 Live・既存両CI成功までの限定技術単位はCLOSED。新しいPiece実4B3件・同実本文の保存再読／画像は未完、一般解釈訂正・多段／依存跨ぎ・一般商品品質・補助全体へ広げない。外部送付前停止と証跡消失を含む[補助設計§9.58](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-natural-answer-active-source-20261114)を当時の再開先とした。現在の再開先は先頭と補助設計§9.126を参照し、§9.62は本人map訂正の接続履歴として保持する。研究selector／重み不採用とbuild／TestFlight／本人実機保留は維持。STRUCTURE_MAP_DELTA_PRESENT。

## 2026-11-14 — 共有有効意味から三中核・IF／Savedへの責任境界


| 責任 | 現ownerと接続 |
|---|---|
| 本人の有効意味 | `natural_reply.py`／`emlis_thread_service.py`。原文・回答・明示訂正／撤回からactive材料を作り、OBSと原根拠付き分析材料を同じ保存境界へ渡す。AI本文を本人sourceへ戻さない |
| Piece | `piece_v1c.py`／`piece_semantic_admission.py`／`piece_v2_source_adapter.py`／`piece_v2_generation.py`。同じ有効意味を既存作者・独立保存検査へ渡し、共有分析材料の版・資格・依存を再照合する |
| マップ本人訂正 | `map_interpretation_correction.py`／`analysis_map_correction_service.py`／`api_self_structure.py`。対象map／項目・線と本人の二入力を別sourceへ束縛し、保存・更新queue・次回semantic材料・根拠表示へ接続。旧月次は不変 |
| IF／Saved | `if_route_contracts.py`／`if_route_realizer.py`／`analysis_if_model_source.py`／`analysis_if_route_service.py`／`analysis_if_route_store.py`／`api_analysis_if_routes.py`。仮想候補と明示保存意向を別artifactとし、受領receiptからの復帰・idempotency・権利再確認・非生成再読・削除を所有 |
| 4B受口 | `ai/tools/serve_emlis_natural_reply.py`。IF専用namespaceで全anchor・既知条件全文・UNKNOWNと接続を保持。本人案不足時のchoiceは真正PERSON_ALTERNATIVE又はSIMULATED_EXTENSIONとし、BRANCH_INTENTをUSER_CHOICEへコピーしない。旧canonical指示と受領rawの同版再開を保持。CPU採否・ordinary／Pieceは不変。本人案なし標準3案の実1setと通常7f51反映は§9.67、一般品質は未完 |
| RN | `CumulativeWatashiMapView.js`→`MapInterpretationCorrectionDialog.js`／`mapCorrectionContract.js`→`analysisMapCorrectionApi.js`。IFは`AnalysisIfRouteDialog.js`／`ifRouteContract.js`／`analysisIfRouteApi.js`。本人訂正をAI根拠と分け、月次と現在の入口を区別する |

STRUCTURE_MAP_DELTA_PRESENT。新しい本人source、AI引用control、原根拠、AI解釈、仮想候補、保存した意向の責任を分離する。各coreの作者・保存・権利・失効は既存ownerに保持。IFの通常反映と実原本は補助設計§9.67まで成立。本人提示の実1／2／3候補各1setに加え、標準自動3案の実1setとSaved1件の隔離保存再読が成立。条件／負荷／未知は既存RNで表示。今回の全prefix本人更新と確認済みSaved表示は§9.68、一般意味／文章品質・本人利用は未完。

## 2026-11-14 — IFの完全引用と同版再開

実装差分は既存の4B IF受口・IF owner・Engine dispatch・保存前照合内。旧／新のcanonical指示からrequest_refとmessages hash双方を再導出し、凍結preparedと受領rawを同版のまま採用する。旧材料を新指示へ貼り替えず、schema／policy／公開API／DB／RN契約・重みを変更しない。IF専用の完全JSON引用・空配列とfield順だけを修正し、ordinary／Pieceのparserは不変。実1／2候補の採用・保存／再読・Savedと3候補拒否は補助設計§9.63。STRUCTURE_MAP_DELTA_NONE。

## 2026-11-14 — 本人提示3案の生成構造

本人案が要求数そろう場合だけ、全anchorと本人案とUNKNOWNを既存IFの生成slotへ分ける。固定LMFEのobject prefixItems対応はIF専用namespaceに限定し、CPU採否・ordinary／Piece・保存形式は変更しない。旧4版の凍結preparedと受領rawはそのcanonicalのまま再開。実3候補set1＋Saved1の隔離保存再読と通常API／worker c7968c6反映は補助設計§9.64。STRUCTURE_MAP_DELTA_NONE。


## 2026-11-15 — 全prefixの本人更新を既存Pieceへ移管し、Saved表示はRNへ保持

共有 `prepare_emlis_meaning` は本人の意味更新を所有し、各coreの作者・何を言うか・保存／権利責任を奪わない。Piece adapterは自然Q3の2／3prefix全件を保存chainから再導出し、active原節・まだ有効な先行置換節・明示選択した最新補足を、元source／envelope／絶対根拠と別roleのまま `piece_refined.py`／`preparation_sources.py` へ渡す。無関係ADD・失効節・旧訂正引用を本文へ戻さず、原入力七項目と全回答は安全／lineageに保持する。Analysis typed成立をPieceの入口条件へ追加しない。

既存 `piece_v2_store.py`／SQL3RPCはprivate `meaning_checkpoints` 全prefixをsource lockで再検査する。別の意味管理service・保存基盤・共通本文作者を作らず、3body block・既存形式／S7・公開wire・ACL／RLSを維持する。原入力active0・混在操作・未証明構文等の未対応は残す。

IFの「保存した関心の方向」は同set／scenarioの確認済みSaved応答に由来するRN状態で、観測mapや本人の実行・達成へ昇格しない。今回のAPI採用版・最終検証・通常反映は[補助設計§9.68](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-effective-round-sources-and-if-saved-marker-20261115)。新GPU／学習／再試行0。一般品質・本人実機・補助全体の未完、配布保留を継承する。

STRUCTURE_MAP_DELTA_PRESENT：shared意味→Piece source／plan／保存競合と、IFの保存意向表示の既存接点を拡張。新しいcore・author・公開contractは追加しない。


## 2026-11-15 — 実回答と、その後の本人訂正を同じPieceへ明示選択

実ANSWER1〜3件を持つ完了natural threadで、選択した最新回答と、その後のproperな本人訂正を現在のCORRECTED OBSへ束縛する。各回答／訂正は原入力とは別の実envelope・元scalar／UTF8根拠を保持する。最新回答は既存readerで読める独立ADD、または原入力の完全な節へのREVISE／WITHDRAWを対象にする。先行REVISEの有効置換は保持し、先行独立ADDの本文は作者へ連結しない。読める先行ADDは既存shared compatibility検査へ残す。opaqueな先行ADDは履歴controlだけ、opaqueな選択最新回答は拒否する。訂正は全回答の後で、異なる原入力の完全な節への単一REVISE／WITHDRAWに限定する。回答と原入力の対象が曖昧な場合、既撤回節の復活、回答／置換節への再訂正は拒否する。

併存時のsemantic rolesは`[original_input,supplemental_answer,interpretation_correction]`、controlsは`[emlis_observation_result,question_need_decision,ai_interpretation_target]`。公開source-refは既存7keysのまま、corrected stageに実QUESTION eventと明示選択した最新ANSWERのidentityを条件付きpairで持つ。最新CORRECTED OBSも同時に固定する。privateな`answer_sources`／`answer_checkpoints`はproper訂正fenceの内側に保持し、公開DTOや外側の`meaning_checkpoint(s)`へ混ぜない。ANSWER0のfield／bytes／identityは追加fieldなしで継承する。

原七項目・原active nonempty・最大3body block・short_essay・権利／quota・既存唯一作者と独立S7を維持する。回答上限1〜3を訂正回数の上限へ流用しない。原入力・全実回答・全本人説明を全文safety検査し、AI対象引用・質問本文・失効節・選択外ADDを作者の事実へ戻さない。RNは回答と全説明を表示し、GET前・取得中・preview・結果不明save復元で最新ANSWERと最新OBSの両identityを保持する。既存の補助なし／回答だけ／ANSWER0訂正の経路は維持する。

API `24bc228dbf54abc983906323c0ae7d937fae1fd6`／RN `70527711e92821c0ae6f8704be5331f6c8011147`をsource反映済み。通常DBへmigration20261115011424を適用し、API／workerとも24bc228dでLive、Piece／AnalysisとRNのCI成功を確認した。併存経路の通常DB／API反映と対応RN sourceの限定単位は完了。§9.71のANSWER0経路と通常d10c3f86の先行完了を維持する。 実4B・新native画像・本人端末の成功へ換算しない。検証・通常適用の終状態は[補助設計§9.72](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-answer-corrections-normal-rollout-20261115)へ集約する。STRUCTURE_MAP_DELTA_PRESENT（既存corrected sourceへの実回答partition・条件付きpair接続）。


## 2026-11-15 — 現semantic長履歴のLEAF／MERGE候補

API f5d8967は既存累積service・model source・semantic adapterからEngineへLEAF／MERGEを渡し、既存admission／compiler／唯一realizerへ接続する。完全親sourceと原記録／本人更新cohort、実提示原根拠、未知、全量guardを保ち、最終artifactだけを既存SQLへ一回保存する。旧quoted-only plannerの通常化とは区別する。公開v3／既存RN／月次を保持、新migrationなし。旧f5dの承認追加一回は1POST・0受領で終了。後続bdf3919の追加実4B・Pod送付と通常反映は未実施、通常API／worker24bc228d。実装・実行原本・修正候補と次工程は[補助設計§9.73](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#analysis-semantic-history-candidate-20261115)、全11pathは01A同日地図。STRUCTURE_MAP_DELTA_PRESENT、実モデル品質・本単位／補助全体は未完。


### 11/15 長履歴の原文欄混同・根拠膨張の直接修正（補助設計§9.76）

**11/15最新：長履歴候補5cf37079の第一LEAFは211.30秒でlength受領、不採用。引用→原文欄の順序へ直接修正。** 実12記録の8／4分割で1POSTのみ、5740文字の未完JSON。記録番号とfield番号の取り違え、24件の異なる根拠への膨張、旧照明の使用停止の逆転・別記録混入を確認した。第二LEAF／MERGE・保存／再読・通常反映0、元提供PID113387へ復元（停止復元込み252.01秒）。新候補ccdd0a6cは引用を先に選び同じ原文欄へ束縛、生成根拠最大4・node連番・生成済み端点を保持し関連267件PASS。新実4Bは別一回を準備中。通常API／worker24bc228d・DB20261115011424を維持し、本単位／補助全体未完、build／TestFlight／本人実機保留。詳細と原本は補助設計§9.76。

既存semantic作者・隔離decoder内だけの修復。source／rights・cohort・全量guard・公開v3・SQL保存owner・月次・唯一realizer・RNは不変。新規恒久subsystemや移行は追加しません。API変更は既存semantic_admission、native提供、生成制約test、4B packet testと既存fixture（API ccdd0a6c）。実raw・scope・途中失敗・次の直接一回は設計§9.76を正とします。


### 11/15 長履歴の第一LEAF完結と順序初期化修復（補助設計§9.77）

**11/15最新：引用先行版は第一LEAFを31.12秒で完結し第二段階へ到達。ただし本文不採用・第二段階503。** ccdd0a6cの1nodeは元案／送信版／別保存の対象を混同し、残り7記録の独立した話題が項目化されない。2POST後NOT_GENERATED、MERGE・保存／再読・通常反映0。元提供PID113612へ復元（全体102.07秒）。LMFE初期化で項目順指定が解除される別の不具合を確定し、新候補a8abcc5aで初期化後に復元、全LEAF話題と対象／版保持を生成指示へ接続。第二段階例外の原因は未確定。通常API／worker24bc228d・DB20261115011424維持、本単位／補助全体未完。詳細・新一回は補助設計§9.77。

既存source／rights・cohort・全量guard・公開map・SQL一回保存・月次・RNと唯一realizerは維持。API変更は既存semantic_admission、native提供、Piece制約testと既存4B fixture。原本と検証失敗を含む結果・次の直接一回は設計§9.77を正とする。


### 11/15 引用Unicode境界の実停止修復・同じ4B基礎側比較（補助設計§9.78）

**11/15最新：第二LEAF停止の原因は引用中の「鞄」のtoken分割。原引用を変えずJSON表記で修復。** 候補26fda579は、直接出せない文字だけをUnicode escapeで生成し、元のUnicodeへ復号して既存CMEEで照合する。実停止前260tokenを同じQwen tokenizerで再生し、その後の引用・JSON終端・EOSまで通過、引用完全一致／追加model0を確認。関連152件成功。先行a8の1node／8記録と現在未確認→確認済みの変異は不採用のまま。同じ12記録を、既存4Bの学習差分なし・別model名で比較中。通常API／worker24bc228d・DB20261115011424、本単位／補助全体未完、配布保留。詳細§9.78。

原文／引用候補・cohort・全量guard・公開v3・一回SQL保存・月次・RN・唯一realizerは維持。API変更は既存native decoder、生成制約test、Piece制約test内の環境独立化だけ。実原本・CPU継続確認・学習差分なし比較の同一条件と次工程は補助設計§9.78を正とする。


### 11/15 実本文の欠落・統合容量を踏まえた根拠先行修正（補助設計§9.79）

**11/15最新：基礎4B・小分割候補の実本文は不採用。根拠を先に選ぶ生成へ修正。** 基礎4Bは第一LEAFが212.47秒でlength、他者理解の創作と分類別反復があり採用しない。学習差分付き139f8a88の3／3／3／3は4件stopだが独立話題欠落・対象／実行状態の変異が残り、MERGEは49,485byteで送信前拒否。元提供PID114967へ復元済み。新候補0df12bb1はhistoryだけ根拠→意味の順序、実提示・引用可能recordの参照保持（24以内）を既存decoderへ接続。LEAF目標24,576・不可分cohort49,152・最大6LEAF、MERGEだけ98,304byteとし、native実token＋4096≤32768・全体840秒・一回保存を維持。関連300件成功は意味成功へ換算しない。同じ架空12記録の新一回を準備。通常API／worker24bc228d・DB20261115011424、本単位／補助全体未完、build／TestFlight／実機保留。詳細§9.79。

既存source owner・native decoder・planner／生成制約testsの差分。新API／DB型や新controllerは追加しない。実rawと停止復元、参照保持と意味理解の区別、通常反映の残件は補助設計§9.79を正とする。


### 11/15 個別仮読みと関係線重複の差分（補助設計§9.79追記）

**11/15最新：3記録の引用参照後も家族／友人の意味混同を確認し、不採用。個別仮読みへ進む。** 0df12bb1の第一LEAFは66.11秒／stop、3記録の引用を保持したが、家族の新店を友人へ移し、本人の夜の用事を友人の夕食用事へ変更。既存CMEEは逆向き同種edgeの重複で拒否し、保存0・元提供PID115233へ復元（108.62秒）。新18ec8b47は既存nativeへCMEEと同じedge重複制約を接続。LEAFのpacking目標16,384byte／最大16とし、今回12記録は自然に各1仮読み＋同じMERGEの最大13応答になる。不可分cohort49,152・MERGE98,304・request262,144・native実token＋4096≤32768・全体840秒・一回保存は維持。関連315件成功は意味成功ではない。通常API／worker24bc228d・DB20261115011424、本単位／補助全体未完、配布保留。詳細§9.79追記。


### 11/15 中間仮読みの出力量と統合本文の保持（補助設計§9.80）

**11/15最新：個別仮読みは8件で全体840秒へ到達。不採用を保ち、中間出力と統合文脈を修正。** 18ec8b47は8LEAFがstop、9件目は結果不明で504、MERGE／保存0。元提供PID115633へ復元し、停止復元込み880.54秒。受領本文には主体・対象・確認前後の反転が残る。新8c749361はLEAFだけ短い仮読み・空edges・必要な引用へ絞り、必須訂正の全文／容量は保持。MERGEは実message98,304byte内で全有効parent fieldを優先し、超過時は従来の一連続断片と省略記録を使う。全文提示も意味理解済みとはしない。import時のLMFE既定値に依存したtestも修正し、関連343件成功。新同12記録の実生成は準備段階。通常API／worker24bc228d・DB20261115011424、本単位／補助全体未完、配布保留。詳細§9.80。


> **11/15最新：短い仮読みで9応答を受領、説明文のUnicode制約で停止。修正版の実生成へ継続。** 8c749361は8LEAF受入後、9件目がstopでも説明文のJSON未閉で拒否され、360.31秒で終了。MERGE／保存0、元提供PID116049へ復元し404.73秒。受信prefix＋合成token分割でLMFE自由文shortcutの空stack／早期EOSをCPU再現した。新11200b20はAnalysis／IFの未対応Unicode tokenを全stateで除外し、JSON escapeで原文・自由文を保持。Pieceの既存filterは維持。文字制約128件・Analysis／IF連携84件成功、Piece通し／新CIは確認中。中間の主体・意向反転は未解消として最終本文を原入力照合する。通常API／worker24bc228d・DB20261115011424、本単位／補助全体未完、build／本人実機保留。詳細§9.81。


> **11/15最新：同版12LEAFを受入完了。全文統合のbyte／起動context設定を実測に合わせて修正。** 11200b20は12LEAFが200／stop・受入完了491.31秒、MERGEは既定16,384tokenで生成前503。元提供PID116491へ復元、停止復元込み560.24秒、保存0。全24欄の統合候補は110,242byte・入力24,545＋出力4,096＝28,641tokenで既存32,768上限内。新8ae18c75はMERGEのbyte枠のみ131,072へ整合し、nativeは同bytes・起動引数で32,768を使用する限定確認を準備。前12をexact再admitして統合1POSTだけ生成、学習0。公式LMFE pinで文字制約／Analysis・IF連携212件とPiece58件成功、関連64件の境界確認成功。旧QAと公式pinのconfig保持の実装差も訂正。最終原入力照合・同版保存再読・通常反映は未完。通常API／worker24bc228d・DB20261115011424、配布保留。詳細§9.82。


> **11/15最新：LEAFのAI説明を最終生成から外すMERGE v2候補。** 前8ae18c75の全24欄統合はHTTP200で4380字を受領したが、10項目完成・11項目目途中のlength終了、consumer503・保存0。driver256.733秒、復元込み301.928秒で元提供PID117095へ戻した。LEAF文の再使用による宛先逆転・既知返信の未知化と、compilerのAIunknown自動継承を確認。API dca20231は本人原文24欄全文、完全一致引用索引41件、12受領hashで再統合し、LEAF自然文・unknownを最終作者へ渡さない。元raw等とunknown候補はprivate未検証で保持し、公開nodeへ自動追加しない。LEAF v1 messagesはbyte同一、12receipt再検証済み、新messages88558bytes・省略0。関連167 PASS、CI進行中。次は新MERGE一回だけ、全体480秒上限。通常API／worker24bc228d・DB20261115011424、保存済み当時版、build保留を維持する。詳細§9.83。


> **11/15最新：MERGE v2の原文境界を修復、実統合は意味不一致のため不採用。** dca20231はLEAF自然文・AIunknownを最終作者と公開nodeへ自動継承せず、本人原文24欄全文＋41完全一致引用＋12受領hashから再統合する。関連167件とAnalysis／Pieceの両CI成功。実1MERGEは200／length・4834字を受領したが、主体の混同、否定の反転、後続確認の消失を原文照合で確認し保存0。driver258.180秒、復元込み334.644秒で元提供PID117766へ戻した。低速なPyTorch代替処理も確認し、高速部品を候補専用に隔離準備中。次は同じ新規架空2記録で既存4Bのadapter有無を各1回比較し、改善未確認の全12再試行はしない。通常API／worker24bc228d・DB20261115011424、保存済み当時版、build保留を維持する。詳細§9.83。

## 12/20　観測・問い・分析のつながり

ホームの初問と追加回答は `emlis_question.py` と `natural_reply.py`、別日に移った予定と準備の照合は `observation_action_context.py` で扱う。ピースの日記は `piece_v2_generation.py` で主語と実行の有無を維持する。「わたしを知る問い」と「記録をふりかえる」は `deep_insight_theme.py` と `deep_insight_question.py` で質問を整え、本人回答をそれぞれ元の記録に紐付ける。[分析の比較処理](03_analysis_current_structure.md#reply-sequence-20261220)は、同じ場面で返事を変えた経緯を残した上で別の機会と比べる。旧回答の書き換えは行わない。[試験結果と配備版](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-tokyo-20261220)。

<a id="emlis-cmee-decisions-20261220"></a>
## 12/20　観測・問いとピースで保持する情報

`observation_action_context.py` と `observation_voice.py` が本番と練習、連絡した人と気持ちの主体を分ける。`emlis_question.py` と `natural_reply.py` が教材・時間・練習内容、回答済みの条件を保持する。`deep_insight_theme.py` と `deep_insight_question.py` は既出の設問と回答の対応を維持して、後から変えた判断の理由も区別する。

ピースは `piece_semantic_admission.py` でモデル応答の欄を原文と照合し、確認できる2段落の境界を復元してから審査する。`piece_v2_generation.py` は人ごとの場所と実行状況、予定の変更を保って整える。[対象と確認範囲](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-new-inputs-20261220)

<a id="emlis-cmee-diary-and-practice-20261220"></a>
## 12/20　日記の行動、再会の前後、学習の決定

`piece_source.py` は従来の焦点選択を優先し、長文で本人が一番心に残ったことなどを自分の言葉で一意に書いた場合、段落ごと扱う。`piece_v2_generation.py` で単独の記憶と今の反応、通勤・通学と日課の時点、他者と本人の行動、先送りや未実行を区別する。

`observation_voice.py` では会えたときと別れた後の感情、再会の希望と次の約束を分ける。`emlis_question.py` と `natural_reply.py` は教材や練習内容と付随する準備を整理し、理由、予定が変わる条件、代わりの時間のうち本人にまだ聞く意味があるものを順に扱う。`deep_insight_question.py` と `deep_insight_theme.py` では後で相談した相手、5テーマの質問対象と答えてほしい内容を明示。2種類の回答とマップの対応は[当日の検証](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-diary-20261220)に記載。

<a id="emlis-reading-and-diary-20261220"></a>
## 12/20　練習内容と時間、外出を見送った日の観測、ピースの段落

`emlis_question.py` と `natural_reply.py` は左手だけの練習、読む方法と時間、歌う前の準備を質問と観測に残す。`observation_voice.py` は見送ったことと実現したことを分ける。Freeで推測の疑問文が末尾にある場合も、一致する原文と相手を確認した上で問いを含まない本文を再審査する。`deep_insight_question.py` と `deep_insight_theme.py` は、連絡手段の予定と実行、選択前に確かめたい条件を区別する。

`piece_v2_generation.py` は人物と時点が保てる日常動作に限って文をつなぐ。`piece_source.py` は従来の焦点がない場合、動機と決定を本人が一つの段落にまとめたときに原文・行動欄から取り消しや競合がないかを確認する。`piece_v1c.py` では本文の2文にまたがる「そこで、」が理由からのつながりとして読める範囲を限定。`piece_semantic_admission.py` と `piece_deep_insight.py` は保存時と再読時で同じ判断材料を使う。[当日の比較](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-reason-and-action-20261220)。

<a id="multiple-decisions-20261220"></a>
## 12/20　長文の判断、後で説明した理由、問いの対象

`piece_source.py` は従来の長文で選んでいた箇所を優先する。新しい対象では一つの段落にまとまった本人の複数の決定と動機を一緒に残す。行動と、その行動を名指しした理由の間に別の出来事がある場合も、段落を分断しない。選ばなかった段落と行動欄も照合し、別人の文章や撤回・訂正を切り離さない。

`emlis_question.py` と `natural_reply.py` は、日課の決定が二つ並ぶときに、理由が既に書かれた方と未回答の方を分ける。`observation_voice.py` は、一緒に食事をした事実、これからの予定、別の誘いを断った事情と各感情を区別する。`deep_insight_question.py` と `deep_insight_theme.py` は質問に具体的な対象を残し、別の文にある説明も確認する。[検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-many-decisions-20261220)。

<a id="listener-and-sources-20261220"></a>
## 12/20　相談した人と聞いた人、行動と理由、以前の心配と当日の喜び

`emlis_question.py` は相談相手・話題・聞き方を初問に残し、Premiumで本人の推測の手掛かりと判断の理由を順に確認する。`emlis_question_wording.py` で保存済みの問いとの対応を保つ。`observation_voice.py` と `natural_reply.py` は過去の心配と当日の記述が同じ機会を指すかを確認する。異なる行動を喜びの結果にせず、「休んだ」のような動詞の過去形を敬語にしても保つ。

`deep_insight_question.py` は相手と連絡手段を明示し、思考欄で答えた理由を行動欄から聞き直さないようにする。`deep_insight_theme.py` は5テーマの質問文各1件を調整した。本人の回答を[マップともしもルート](03_analysis_current_structure.md#contact-choice-and-reception-20261220)へ渡す既存の区別を保つ。[ピース](02_piece_current_structure.md#linked-piece-text-20261220)は本人が書いた複数段落の範囲を保持する。 [実際の入力と比較結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-linked-accounts-20261220)。

<a id="consultation-perspective-20261220"></a>
## 12/20　誰の希望かを確かめる観測と問い

`observation_action_context.py` は相談した人、聞いた人、直接の発言と推測、本人の希望と実行を区別する。同じ相手への同じ話題でも、前回の実行を今回の予定と混ぜない。`emlis_question.py` と `emlis_answer_update.py` は相談を聞いた本人の回答で、どちらの希望か、相手が実際に話したのか、本人が何をもとに受け取ったのかのうち、はっきりしない点を確認する。`natural_reply.py` で確認した範囲だけを回答後の観測に使う。Freeは0問、Plusは最大1問、Premiumは回答を続けたとき最大3問を維持。

`deep_insight_question.py` は複数の連絡で時点を分け、説明のある場面を再び聞かない。元の引用範囲は保持し、質問の文頭に同じ行動を繰り返さない。テーマの問いとふりかえりの回答を[マップ](03_analysis_current_structure.md#timed-contacts-and-intent-20261220)へ渡す。ピースでは[長文の漢字](02_piece_current_structure.md#repeated-split-kanji-20261220)をモデルとの受け渡しに限って変換する。 [本文・図と保存結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-repeated-actions-20261220)。

<a id="observation-contact-turns-20261220"></a>
## 12/20　誰が相談したか、何回目を尋ねるか

観測では自分から相談した話題と、相手から相談された話題を記録順に扱う。相手の言葉、本人の希望や推測、実際にどう聞いたかを分ける。履歴を使えるプランでも、同じ人の別の話題を前回の同じ相談としない。問いでは話題と行動を示し、直接聞いた希望か、本人がそう受け取ったのか、何を見聞きしたのかを必要な範囲で確かめる。Freeは追加の問いなし、Plusは最大1問、Premiumは回答に応じて最大3問。

「記録をふりかえる」では、時点・相手・手段が同じ場合に、本人が書いた回数・通数で行動と理由を照合する。説明のある連絡を聞き直さない。一方だけ未確認なら、その場面を指定し、原文を回数別にも並べて問いを再確認する。再確認で不採用なら出さない。「わたしを知る問い」との両回答が同じ相手への別の連絡を示す場合、回答の識別子と引用を各図の場面に対応させる。 [入力例と保存・再読の結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-contact-turns-20261220)

<a id="observation-multiple-turns-20261220"></a>
## 12/20　複数の相談や連絡のうちどれについて答えたか

初回の観測では、同じ相手でも話題が変わるたびに誰が何を求め、誰がどう応じたかを分ける。三度の電話のうち一度目と三度目の目的が分かっても、二度目の理由や入力した感情の原因を補わない。EmlisAIの問いは未説明の行動に対象を絞り、同じ話題・同じ行動が続くときは何度目かを示す。回答後の観測でも別の相談の動機を移さない。Freeは追加の問いなし。Plus最大1問、Premium最大3問を維持。

「記録をふりかえる」は、同じ時間帯の三通以上のメールなどで、時点、順番、相手、届けたもの、手段を照合する。再確認用に回ごとの行動と理由を分け、全資料・回答・訂正も確認する。9Bが出題可としても本人がその回の理由を記していれば採用しない。二つの自己理解の問いで別々の回について回答したとき、本文・図と出典を各回答に対応させる。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-multiple-turns-20261220)

<a id="observation-shared-topics-20261220"></a>
## 12/20　相談相手が複数のときの観測と問い

同じ相談を別々の人から受けた場合と、連名で受けた場合を分ける。話題に戻ったときに発言した人を特定できなければ、話題と実際に書かれた内容を受け止め、発言者を名指ししない。追加の問いは聞き手の行動と動機を相手ごとに確認する。本人が「聞いてほしいのかな」と思ったことは、相手が実際に口にした内容とは区別する。Freeは追加の問いなし、Plusは最大1問、Premiumは最大3問を維持する。

「わたしを知る問い」は、人間関係のうち話を聞くときと助言を求められたときの二つで、誰が何をするかを明確にした。「記録をふりかえる」は、元の引用とそれに対応する相手・用件・行動を一緒に確かめ、別の人の相談に理由があっても混同しない。話題に戻ったときに説明を補っていたら、その理由を尋ね直さない。誰に相談したのか、何回目の連絡を指すのか判別できないときはその問いを見送る。本人の二つの回答を別の出典として扱う。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-shared-topics-20261220)

<a id="observation-corrected-consultations-20261220"></a>
## 12/20　発言中の「私」と記録した本人を分ける

相手の意見が本人の判断の理由だったかどうかは、記録した本人の説明から確かめる。引用の途中で話者が変わったら「私」もその発言者として読む。引用の後半だけで問いを出さない。問いの対象が確定し、すでに書かれた答えを尋ね直さない場合に、Plusで最大一問、Premiumで最大三問。Freeの観測に追加の問いは出さない。

「記録をふりかえる」では、いつから決めていたかと、なぜそう決めたかを区別する。単独の記録の誤記訂正でほかに照合する履歴等がない場合、独立した読み直しで、本人の判断が原文と一致すること、動機が空欄であること、出題可であることを全て求める。行動欄・履歴・マップなどがある場合は従来の全文照合も維持。「わたしを知る問い」の一部は、場面と聞く対象を具体的にした。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-corrected-consultations-20261220)

<a id="observation-repeated-speech-20261220"></a>
## 12/20　訂正の意味を決めつけず、本人が説明していない点を聞く

観測では、同じ人が繰り返した発言、別の人の発言、本人の行動と選択した感情を分けて受け取る。引用内の話者不明の「私」は、本人の希望とは決められない。訂正は本人が書いた範囲を伝え、書き直した回数から迷いや葛藤を付け加えない。追加の問いはFreeでは出さず、Plusで最大一問、Premiumで最大三問。引用の末尾だけで質問を作らない。

「記録をふりかえる」では、初めと最後に同じ文がある場合にも、最後の訂正に当たる箇所を根拠にする。周囲の発言が全て無記名でも、本人の判断が別に明記されていればその判断について尋ねられる。理由が既に書いてある場合は聞き直さない。「わたしを知る問い」は、誰と何を決める場面か、どの意見を見直すのかを具体的にした。どちらの回答もわたしマップで、元の問いと回答を照合して使う。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-repeated-speech-20261220)

<a id="observation-scoped-revisions-20261220"></a>
## 12/20　観測と問いで、誰が何を選んだのかを取り違えない

複数人の会話で、言い換える前後の発言、発言後に続く話者の説明、本人がしたこと、本人が選択した気持ちを分ける。訂正しなかった判断の理由を、最終判断の理由として使わない。追加の問いに回答したときも、元の相談の時点を落とさない。Freeは追加の問いなし、Plusは一問まで、Premiumは三問まで。

「記録をふりかえる」は、複数の決定のうち、何についての最終判断を尋ねているかを明記する。後から本人の発言だと分かる引用も位置と順番を確かめる。「私か妹」のように一人に絞れないときは本人の判断を前提に尋ねない。「わたしを知る問い」では、意見を比べる場面や、自分の言葉がどう伝わったかを相手に確かめる場面を具体化。どちらの問いも、回答が対応する記録・問いと結び付いてからわたしマップに使う。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-scoped-revisions-20261220)

<a id="observation-alternating-decisions-20261220"></a>
## 12/20　交互に訂正した項目、言い換えの中の別の人、発言者の訂正

観測で、最初の判断から最後の判断までの順番、理由、気持ちと強さを照合する。発言者の訂正は、その発言を聞いて本人がした判断とは分ける。引用内の「また」「もう一度」を、本人がした行動の繰り返しに数えない。問いでは、その判断について答えていない理由を具体的に尋ねる。相手が言ったことか本人が受け取ったことかを聞き分け、本人がそう受け取ったと答えたときだけ、判断の手がかりを尋ねる。最後に直した項目が別の項目の説明になるとは限らない。説明済み、話者が不明な記録に、出題数を増やすための問いは足さない。上限はFreeで追加の問いなし、Plusは一問、Premiumは三問。

「わたしを知る問い」は、言い直した後のやり取りや集団で案を決めたときの反応など、どの場面の何を確かめたいかを記す。「記録をふりかえる」は、誰の判断をどの項目について尋ねるかを確認する。どちらも本人の回答と、その問いを識別する情報を保ってマップに渡す。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-alternating-decisions-20261220)

<a id="observation-acceptance-reasons-20261220"></a>
## 12/20　返事を決めた理由と、違う返事になる条件

観測では、役割をどう受け止めたかと、相手への配慮を区別する。「部下ならすぐ応じるものだ」と書いたのが本人であれば「部下への配慮」とは言わない。Freeは今回の記録、Plusは関連する履歴、Premiumは関連する履歴とわたしマップを参照できる。前回と同じ仕事を引き受けても、理由が変わればそれぞれの時点に分けて扱う。

依頼と返事が別の文に書かれ、本人が受けたことが明確で理由がまだ書かれていなければ、何を頼まれ、どう返事したかを示して尋ねる。Freeの追加の問いはなし。Plusは一問まで。Premiumは本人が続ける場合、回答を受けて、返事が変わる条件や大切にしていることまで最大三問。「先約があれば断ります」を、実際に断った話に置き換えない。

「わたしを知る問い」は引き受けるかどうかを決めるときの判断を、「記録をふりかえる」は記録にある特定の場面でそう返事した理由を尋ねる。問いと本人の回答を対応させ、本人が書いた内容だけをマップの根拠にする。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-acceptance-reasons-20261220)

<a id="observation-deferred-replies-20261220"></a>
## 12/20　返事を待ってもらった理由と、後から決めた理由

Freeは今回書かれたこと、Plusは関連する履歴、Premiumは履歴とわたしマップを参照できる。保留した時点の希望、翌日の判断、記録した時点の気持ちと強さを区別する。前回と今回で同じだった部分と違う部分を、書かれている範囲で扱う。

Freeの追加の問いはなし。Plusは一問まで。Premiumでは本人が続けたときに最大三問。返事を保留した理由と翌日の決め手のうち、書かれていない方を具体的に尋ねる。回答が別の日についてのものなら、尋ねた日の理由に置き換えない。回答から次の問いを組み立て、理由を言い直したときは同じ言葉を重ねない。

「わたしを知る問い」は返事を保留する条件を尋ねる。「記録をふりかえる」は本人が実際に返事をした日と内容を示して、判断の決め手を尋ねる。それぞれの回答は元の場面に結び付け、問いの前提や他の人の発言だけではマップの判断を増やさない。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-deferred-replies-20261220)

<a id="observation-paired-requests-20261221"></a>
## 12/21　二つの依頼への観測と問い

Freeは今回の記録を読み、行動欄で訂正したのが一つの用件だけなら、もう一つの返事は変えない。Plus・Premiumで関連する履歴がある場合、二つの用件への返事の組み合わせが前回と今回でどう違うかを分ける。感情の種類や強さは本人の入力に従い、記録にない性格、判断の理由、感情の原因を付け加えない。

Freeの追加の問いはなし。Plusは一問まで、Premiumは続けた場合に最大三問。既知の理由をもう一度尋ねず、どちらの用件について尋ねるかと返事の内容を示す。本人の答えに応じて、次に返事が変わる条件や大切にすることを尋ねる。将来の仮定は過去の動機にしない。

「わたしを知る問い」は役割分担で大事にすることを尋ねる。「記録をふりかえる」は実際に頼まれた二つの用件と対象の判断を示して尋ねる。「発表は断った」と「発表を断った」のように、同じ対象と行動を指す表現の違いで出題や回答の反映を落とさない。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-paired-requests-20261221)

<a id="observation-request-groups-20261221"></a>
## 12/21　誰に何と答えたのかを保つ観測と問い

同じ作業を別々の人から頼まれたら、相手ごとに返事と理由を読む。Freeは今回の入力、PlusとPremiumは対応する過去の判断も使う。「また断れなかった」だけで引き受けたと確定しない。本人が理由をすでに書いたことは聞き直さない。問いを受け取る設定で、確かめる内容があるとき、Plusは一問まで、Premiumは回答を受けて次へ進んだ場合に三問まで。理由を尋ねたら、次は別の返事をしそうな条件、さらに本人が何を大切にするかを、直前の回答に合わせて尋ねる。

「わたしを知る問い」はどの場面で何を考えるか、「記録をふりかえる」は誰から頼まれたどの仕事の、どの判断を尋ねるかを明記する。訂正で取り消した判断や他人の返事は採用しない。回答と記録の対応が分かる場合は本文と図の該当箇所に結び、対応が分からなければ別の用件の理由として使わない。

[検証の範囲と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-request-groups-20261221)

<a id="observation-diary-conversations-20261221"></a>
## 12/21　観測の後で、今回の記録と回答に合わせて伝えること

「昼休みに公園を歩くことにした」という予定を、すでに歩いたことや効果に読み替えない。Freeでは今回の気持ちとこれからの時間に触れ、Plusでは答えてくれた理由も受け止める。Premiumで、雨の日に代わりに何をするかと無理なく続けたいことを本人が伝えたら、両方を結びつけて返す。一律の励ましや願いで終えない。

複数の発言者がいる記録では、訂正後に残る発言者と本人を分ける。本人が撮影と編集への返事を何度も訂正し、最後に編集だけ保留したなら、考える時間に触れるのは編集だけ。以前は保留でも、今は返事を決めた場合に迷いを引き継がない。本人が選んだ感情とその強さを保つ。

[今回の検証と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-diary-conversations-20261221)

<a id="observation-omitted-speakers-20261221"></a>
## 12/21　名前のない発言を含む観測と、回答に応じたフォロー

会話で誰の言葉か分からないときは「という声」「という問いかけ」として受け止め、本人や家族が言ったと決めない。相談の途中で返事を変えたときは、何を引き受け、何を保留にしたのかを用件ごとに確かめる。途中の買い物などを理由にしない。

通勤や寝る前の過ごし方を決めた時点では、すでに試して効果があったように書かない。Freeでは選んだ感情の強さを保ち、観測した内容をそのまま二度述べない。Plusでは本人が教えてくれた理由、Premiumでは条件が変わるときの別の方法と大切にしたいことも、回答にある範囲で使う。願いを添える、気持ちを気にかける、一緒に喜ぶなど、内容に合わせて結ぶ。

[検証結果と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-omitted-speakers-20261221)

<a id="observation-everyday-answers-20261221"></a>
## 12/21　日常の選択に合わせて理由や条件を聞き、回答を受けて言葉を返す

起きる時刻、昼食、日記、ストレッチ、散歩の予定では、決めたことと実行したことを分け、本人の感情と強さを自然な言葉で受け取る。Freeは今回の記録で観測とフォローを返す。Plusは理由が分からないときに一つ聞く。Premiumは回答に合わせて条件や別の方法、本人が大切にしていることを最大3問まで確かめる。回答済みの内容は聞き直さず、不要なときは質問を重ねない。

例えば「疲れた日は一言だけ書きます」と回答されたら、日記で何を大切にしているかを聞く。「無理なく続けること」という返事があってから、その意向を観測に含める。ストレッチを休む日と体調の話なら、運動を続けるように勧めず、本人が選んだ両方の過ごし方に沿って結ぶ。

[検証結果と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-everyday-answers-20261221)

<a id="observation-weighing-wishes-20261221"></a>
## 12/21　誘いや依頼への返事に迷うとき

行くかどうか、参加するかどうか、頼みを引き受けるかどうかを区別する。Freeは今回の出来事と気持ちに応じて言葉を返す。Plusは何が気になっているかを一問で確かめる。Premiumは本人が答えて続けた場合に、もう一方の希望や、何を大切にして決めたいかまで最大3問で聞く。既に分かった答えを重ねて聞かない。

自分の仕事の締め切りが心配でも同僚の力になりたいというとき、引き受けた事実や断った理由に直さない。観測とフォローの中に余分な質問が混じったときは、本人が回答した問いとその内容を確認し、今回分からない希望や感情の強さを足さない。旧文面で出した問いも根拠を照合できる場合は引き続き扱う。

[検証結果と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-corrected-pieces-20261221)

<a id="cmee-changed-plans-20261221"></a>
### 12/21　行けるようになった今も迷うとき

予定が空いて引き受けられるようになったことと、引き受けると決めたことを区別する。「迷う」「悩みます」「考え中です」など短い現在の表現も、誘いや依頼の相手・対象とつながる場合に扱う。本人が選んだ感情と強度を保ち、誘われたことを喜んだとは補わない。

Freeは今回の記録に沿って応答。PlusとPremiumは、未決定ならまず何が気になっているかを聞く。Premiumで本人が続けるときは、最初の答えに応じて希望を確かめ、次に何を大切にして返事を決めるかを聞く。回答後に、気がかりと希望が同時にあることも観測に反映する。Plusは最大1問、Premiumは最大3問。スキップ・途中終了ができる。別人の迷い、仮の予定、決定済みの返事は同じ問いに誘導しない。

[検証と反映結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-reply-and-reason-20261221)

<a id="cmee-targeted-answer-revisions-20261221"></a>
### 12/21　問いに答えながら気がかりや希望を言い直す場合

Freeの観測は当回の思考・行動・感情・強度を扱う。Plusは対象の迷いについて、本人が答えられる具体的な一問を出す。Premiumは本人が続ける場合、気がかり、希望、判断で重視したいことを最大三問で聞く。すでに答えた内容や訂正された古い言葉を前提に再質問しない。自己理解のみの入力、問いを希望しない場合、本人が終了した場合を区別する。

「参加費じゃなくて、終電に間に合うか心配です」と直した場合、別に答えた「みんなと話したい」は保持する。一人称やかぎ括弧の有無で本人が明示した訂正を落とさない。観測の完了後に行った訂正は同じ記録内の対象に結び、ピースとマップに渡す。認識や思考、実際にしたこと、まだ選んでいない行動を混ぜない。

[検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-targeted-answer-revisions-20261221)

<a id="cmee-daily-choices-and-limits-20261221"></a>
### 12/21　二つの問いの文面と回答を読み取る条件

- 「わたしを知る問い」の日々の過ごし方7文を調整。「記録をふりかえる」では、本人の単独の返答を引用できる場合に決め手を簡潔に尋ね、間に合った記録では理由を自由に思い出せるようにした。新旧の出題文と対応する回答を根拠に使う。
- 一日に無理なくできそうな用事の件数は目安として扱う。就寝希望は本人が質問に対して時刻を明記した場合だけ読む。睡眠実績や他人の予定には置き換えない。
- [回答とマップの照合](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-daily-choices-and-limits-20261221)

<a id="cmee-common-condition-or-choice-20261221"></a>
### 12/21　同じ頼まれごとと、予定の選び方

- 記録をふりかえる問いでは、同じ用件を別の人から頼まれたときに、誰にどう答えたかを問いに残す。一度の返事について本人が二つの過去の事情を明示して答えた場合は、二つともその返事に結び付ける。回答全体を訂正した場合は旧理由を混ぜない。
- わたしを知る問いでは、自分にとって大切な予定が重なったときの判断基準を聞く。元の問いと本人の回答を保存し、単発の依頼を断った理由とは分けてマップに反映する。
- [新旧の問いと根拠の確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-common-condition-or-choice-20261221)

<a id="cmee-reasons-from-answers-20261221"></a>
### 12/21　今回の行動への理由の対応と個別の訂正

観測は一つの回答から二つの理由を別の原文範囲として記録する。本人の引用と一致した一つの理由と、その理由に依存する関係だけを更新する。わたしマップは元の記録と有効な回答の対応を保ち、ピースは本人の選択と有効な置換範囲を検査する。原文を消さず、現在の分析に使う事実と区別する。新規の公開項目や生成モデルの変更はない。

[根拠・問い・SQL・検証・東京の反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-reasons-from-answers-and-single-edits-20261221)

<a id="cmee-daily-checks-20261221"></a>
### 12/21　行動があっても結論が出ていない記録

確認した行動と、そのあとに選ぶことを別々に扱う。観測は問いと回答の順序を保つ。マップでは確かめたことと本人が答えた希望を根拠にでき、選択そのものは未定と示せる。ピースは本人の言葉を残す。訂正があったときは、原文としての履歴と、現在の比較に有効な理由を区別する。

時間の事情と手伝いの返事が一つの記録に揃っていれば、その一文を元の記録と照合して一場面として扱える。1件から「いつもそうする」と判断しない。別の人の言葉、仮定、伝聞、主語や対象が曖昧なものは、この扱いの対象に含めない。

[優先配分・検証・現行版](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-daily-checks-and-revised-reasons-20261221)

<a id="cmee-open-choices-and-replies-20261221"></a>
### 12/21　問いの意味と本人の答えの対応

「わたしを知る問い」では、一週間休めたら予定を入れたい日数や、同時に始められそうなことの数を具体的に尋ねる。日数を尋ねたときの「3日です」は予定の目安で、実際に休んだ日数には数えない。

「記録をふりかえる」では複数の用件で返事を変えたとき、誰から頼まれた何について、いつの判断を尋ねているか明示する。以前の問いでの回答と見送りも照合し、別の用件や先の判断に理由を移さない。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-open-choices-and-replies-20261221)

<a id="cmee-drafts-and-considering-20261221"></a>
### 12/21　いったん保留し、その後に返事をした場合の問い

「記録をふりかえる」で、返事を保留した理由が書かれていても、後で断った理由が分かるとは限らない。短い引用からでも、その返事の時点、依頼者と用件が確かめられるときは、それらを含めて尋ねる。すでに理由がある場合や、見送った問いは繰り返さない。

同じ一文に保留と返事がある場合、出題時とマップで同じ箇所を照合する。「勤務表を確認したかった」は保留の理由、「先約があったからです」は翌週の辞退に対する本人の答えとして分ける。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-drafts-and-considering-20261221)

<a id="cmee-activity-place-and-time-20261221"></a>
### 12/21　保留の翌朝に返事をした理由と、修理に出せる金額

「記録をふりかえる」で、返事を保留した理由が書かれていても、翌朝に断った理由が書かれていない場合には、依頼者・用件・時点を示してその理由を尋ねる。「翌日の朝」「次の日の朝」も区別がつく場合に扱う。すでに答えたことは重ねて尋ねない。

「わたしを知る問い」で、修理代にいくらまで出せそうかを尋ねて「3,000円までです」と答えたら、修理代の上限としてマップに載せる。実際の支出や修理の決定とは扱わない。ふりかえりの答えと両方があるときも、問いとその答えの組み合わせを守る。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-activity-place-and-time-20261221)

<a id="cmee-paused-activities-and-changed-plans-20261221"></a>
### 12/21　依頼を受けたときの返事、旅行に使えそうな期間

「記録をふりかえる」では、依頼を引き受けた、または断ったことについて、依頼者と用件を示してその理由を尋ねる。「先輩から読書会の司会を頼まれたとき、引き受けたのはなぜですか？」に「練習する時間が取れたからです。」と答えたら、この返事の理由に結びつける。実際に練習したかや司会を務めたかまでは決めない。

「わたしを知る問い」では、将来の旅行の長さを尋ねるとき、予定を組めそうな日数を明示する。「二泊三日くらいです。」なら、旅行に使えそうな日数の目安としてマップに残す。旅行を予約した記録や過去の実績とは扱わない。旧質問でも同じことを尋ねていた場合は、発行時の文と回答の対応を保持する。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-paused-activities-and-changed-plans-20261221)

<a id="cmee-retry-and-contact-20261221"></a>
### 12/21　確認した理由と返事の決め手、無理なく参加できる頻度

「記録をふりかえる」では、勤務表を確認してから試写会の受付を引き受けた人に「同僚から試写会の受付を頼まれ、勤務表を確認したあと、引き受ける決め手になったのは何でしたか？」と尋ねる。勤務表を見た理由と、引き受けた理由を区別する。以前の「そうしたのはなぜですか？」に対する回答を、後から引き受けた理由と決めつけない。

「わたしを知る問い」で「新しい集まりに参加してみたいと思ったとき、月に何回くらいまでなら、無理なく参加できそうですか？」と尋ねた場合、「二週間に一度くらい」を月2回に置き換えず、本人の目安として扱う。「2〜3時間くらい」も幅と程度を残す。当日の勤務時間の回答で25時間を採用しない。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-retry-and-contact-20261221)

<a id="cmee-measured-activities-and-contact-times-20261221"></a>
### 12/21　相談と返事の決め手、再連絡まで待つ期間を分けて尋ねる

「記録をふりかえる」で、依頼を受け、相談してから返事をした場合、返事に対する問いだと明示する。「友人から朗読会の伴奏を頼まれ、弟に相談したあと、断る決め手になったのは何でしたか？」のように、相談した相手と返事を取り違えない。旧問でどちらの理由か分からない回答は、後から返事の決め手と決めつけない。

「わたしを知る問い」では「しばらく会っていない人に連絡したあと、返事がなく、もう一度連絡するなら、最初の連絡からどれくらい待ちますか？」と最初の連絡を起点にする。「３日くらい」「少なくとも1週間」などの幅や下限は本人の目安として保つ。食事の誘いでも、どれくらいの時間を一緒に過ごせそうかを尋ねる。目安から、再連絡した、実際に会ったという事実を作らない。わたしマップの本文と図、根拠の問いと回答に同じ区別を保つ。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-measured-activities-and-contact-times-20261221)
