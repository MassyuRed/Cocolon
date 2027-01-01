> **2026-12-23 Mash決定：ランキングは全面廃止。「今日の全体感情」も廃止。** 個人・全体・感情別など順位やTOPを扱うランキングを実装・再導入・再有効化しない。過去資料の維持・復元指示は現行仕様として無効。残存物は撤去と影響確認のために限り参照する。こころグラフ、感情通知、順位を付けないアカウント情報は別の現行機能。

<a id="piece-inspection-20261231"></a>

<a id="piece-web-20270101"></a>

## Web版ピースの現行構造　2027年1月1日

| 場面 | 動作と確認点 |
|---|---|
| 入力後・入力履歴 | 「Emlisからの応答」→「ピースの作成」→「画像編集」。問いがあるときは回答または見送りを終えた後に進む。 |
| 原文の取得 | 本人・同意・元の記録・版・選択を照合して `POST /emotion/piece/image-source` から原文を取得する。通常は「考えたこと・感じたこと」のみ。本人が選んだ有効な回答・補足だけを加える。出来事欄やAIの文章は渡さない。 |
| 端末での編集・出力 | 全プランで「画像で保存」「動画で保存」「共有」。長文は複数ページ。対応端末で画像や無音のMP4を書き出し、外部の共有先は本人が選ぶ。新規作品はサーバーに保存しない。 |
| 以前の非公開画像 | 「設定」→「その他」→「以前に保存した画像」から該当する本人が確認・削除できる。公開切替はできない。 |
| 感情通知 | 独立した「感情通知」タブ。相手別の公開・受け取り、通知の既読、フォローの設定を維持する。 |

[ピースの詳細設計と確認手順](../designs/cmee/v1/03_piece_v1c_detailed_design.md#piece-web-20270101) ／ [廃止と移行の記録](../weekly_reviews/Emlis_Piece_Retirement_20261231.md) ／ [画像・動画の仕様と検証](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-piece-movie-20270101)

### 旧経路の記録

以下は投稿廃止前の構造と試験結果。旧本文生成、投稿用の全件検査・追加のAI確認・伏せ字、投稿、共鳴、投稿既読を再開しない。過去の「現在」「次の作業」は当時の記録として読む。[CMEEの作業配分](../designs/cmee/Emlis_CMEE_Priorities_20261228.md#allocation-20270101)からも除外した。

<a id="emlis-piece-reports-20261231"></a>

### 12/31　旧検査での原文と人名の扱い

迷いを表す一続きの文、掃除と達成感や所要時間の組み合わせを全文で照合する。出来事欄の名前は持ち込まない。感想の中に単独で登場した呼び名に、一緒に過ごして話したことが続けば、共有前に本人の置換を求める。別の箇所だけを伏せて名前が残る場合も再確認する。既存投稿の公開用の読み出しにも同じ人名検査を適用する。 [検証・反映記録](../weekly_reviews/Emlis_Piece_Original_Reports_20261231.md)

<a id="emlis-cmee-tone-20261231"></a>

### 12/31　持ち主と手助けした人の確認

修飾語の続く持ち物と、貸し借り・受け渡し・共通の思い出を同じ文の中で確認する。助詞と動詞の一部、名前と季節、手伝いと道具の働きを区別する。対象になった既存ピースは公開用の読み出しにも同じ検査が働く。原文、本人が選ぶ置換語、画像化・投稿の手順は維持。自動判定で全員の名前が見つかる保証はない。 [検証・反映記録](../weekly_reviews/Emlis_CMEE_Tone_20261231.md)

<a id="emlis-cmee-listening-20261231"></a>

### 12/31　同じ言葉を見つけて、本人の判断で一つずつ置き換える

Web版の「名前や場所を伏せる」で既に伏せた語と同じ表記を、元の文章の未置換部分に限って探す。「選ぶ」「次へ」は候補に移動する操作で、置き換えも保存も行わない。置換済みの語は候補から除く。文字のまとまりを判定できない環境では警告と手動選択を維持。上限の64か所に達した後も、キーボードで置換を戻せる。元の記録と既存の公開範囲は変更しない。

APIでは説明の付いた持ち物や手助けに関する一部の人名を既存の公開前確認に追加。自動判定で見逃す場合も、一般語を人名と判断する場合もある。共有前に本文を確認する。 [検証・反映記録](../weekly_reviews/Emlis_CMEE_Listening_20261231.md)

<a id="emlis-cmee-feeling-attribution-20261231"></a>

### 12/31　原文を採る場合と生成案を拒否する場合の保存検査

前回の不合格187件を同じ入力・試験IDで照合。原文の直接利用128件、模擬モデルの案から原文を保持41件、不一致で保存前に拒否18件。ピース処理本体、同意要件、原文や公開範囲は変更なし。旧試験の想定を、本人が書いた思考欄と文末・保存済みの本文・非公開状態・利用記録の照合に合わせた。 [検証・反映記録](../weekly_reviews/Emlis_CMEE_Feeling_Attribution_20261231.md)

<a id="emlis-cmee-piece-copy-20261231"></a>

### 12/31　投稿・画像化前に本人が範囲を選んで伏せる

Web版の「名前や場所を伏せる」は全プラン共通。初めと終わりの文字を選び、○○・友人・家族・知人・ある人・ある場所・ある日・…から指定する。同名の別の出現を勝手に置き換えない。置換後の文を確認し、本人が投稿か画像化を選ぶ。日記、応答、回答、訂正、元のピース、その公開状態は更新しない。すでに公開したピースを非公開にする場合は、そのピースの操作が必要。既存のピースとは別の保存IDとし、同じコピーの再共有では利用記録を重複させない。

所有者のプレビュー・保存済みピースと、通常入力から公開用の文章を作れなかった場合の「考えたこと・感じたこと」が対象。APIは所有者と版を検証して選択範囲を再適用し、公開用の本文を検査する。入力の選択範囲と置換履歴は公開データに入れない。補足・訂正・ふりかえりを直接通常メモ扱いにしない。コピーから原文を自動で再生成しない。自動判定による見逃し・誤検出は残る。 [検証・反映記録](../weekly_reviews/Emlis_CMEE_Piece_Copy_20261231.md)

### 12/29　迷いをそのまま残す短文と、気持ちの言い直し

「今日は何を着ていこうかな」「散歩しようかな。やっぱりやめた」「嬉しい。というより、安心した」など、本人が送ったところまでを一つの表現として扱う。扱える内容と確認できたときは、末尾の「。」「！」「？」の有無を変えずにピースにできる。本人が考え中のことに答えを足さず、言い直しも元の順で残す。個人情報などの検査は維持する。

[検証例と東京の反映記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-goal-and-journey-20261229)

### 12/29　返事を待っている間の気持ち、言い直した気持ち

「返事待ち。」「そわそわする。」のように短く区切った考えも、そのまま一緒に残せる。「返事が来た。うれしい。いや、安心した。」は、最後の気持ちにたどり着くまでの言葉も本人のもの。句点を加えず、元の表現を保つ。元の記録で参照する範囲は「考えたこと・感じたこと」に限り、文の一部を落とす書き換えや非公開にすべき情報の混入を防ぐ。

[検証例と東京の反映記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-waiting-and-choices-20261229)

### 12/29　思考欄の一言をそのまま使える場合

「話せてよかった？」「ちょっと休憩しよう！」「何からやろう」のように、一言で気持ちや問いが伝わるときは、思考欄を文末ごと残す。本人の代わりに答えず、句点も足さない。書き直しが要らない原文はモデルを呼ばずに使う。表示直前にも、第三者の健康情報や名前が残っていないか確かめる。

[検証例と東京の反映記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-time-and-replies-20261229)

### 12/29　答えの決まっていない一言も残す

「夕飯、何にしようかな？」「雨やまないかな？」「桜が咲いた🌸！」のようなつぶやきを、そのままピースにできる。「この時間が好き」「こんな日もあっていいよね？」は一言のままで気持ちが伝わる。誰と何をしている時間なのか、どんな日だったのかを付け足さない。

思考欄の疑問に行動欄の内容で答えない。本人の文末、改行のまとまりや絵文字を保つ。保存された原文をモデルがそのまま返したときも、第三者の入院情報などが公開用の本文に残っていないか改めて照合する。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-partial-progress-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-looking-ahead-20261229)

### 12/29　予定や願いを本人の書き方のまま残す

「明日は試験。ちょっと不安。」「明日は休む。いや、行く。やっぱり休む。」「疲れすぎた。。。」など、考えたこと・感じたことの欄で意味が伝わる記録は、言い直しと句読点、絵文字を変えずにピースにする。出来事・行動の欄の内容を足さない。本人以外の情報や健康情報の確認、文字数の上限、保存前の再検査は引き続き行う。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-trying-and-revising-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-recalled-choices-20261229)

### 12/29　両方の気持ちがあるときも一緒に残す

「頑張りたい気持ちと、もう休みたい気持ちがある。」「不安。でも、楽しみでもある。」の両側をピースに残す。本人の句点や表情の絵文字を変えない。「予定が変わってイライラしたけど、その分ゆっくりできた。」は何が変わって何ができたかが同じ思考欄で結びつく。行動欄を使って指示先を補わない。個人情報の検査と本人による編集の扱いは従来どおり。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-recalled-choices-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-activity-20261229)

### 12/29　短い喜びや迷いの語尾を残す

「やったー！」「今日も一日おつかれさま！」「これでよかったのかな？」は、本人の書いた最後の言葉や記号までをピースに残す。疑問を結論に変えず、誰の話かを出来事・行動欄から補わない。あいさつの「おつかれさま」と相手の名前を区別する。元の記録全体で個人情報を検査し、問題のない言葉だけを抜き出して通さない。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-activity-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-map-notes-20261229)

### 12/29　日記をそのまま残せるときの指示語

「今朝は疲れていた。これでよかったのかも。」も本人の言葉としてそのまま残せる。以前の「授業を休んだ」が書いてある場合に加え、判断をこちらで補わずそのまま載せられる場合に対応。複数の選択、当初の予定、取り消し、日付の再訂正、末尾の「。」の有無や「…」を保つ。別欄や第三者の話を補わない。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-map-notes-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-brief-20261229)

### 12/29　日記に書かれた判断と迷い

「今朝は疲れていた。授業を休んだ。これでよかったのかも。」なら、疲れと決断と迷いを一緒に残せる。予定と実際の行動が違う例や、日付を訂正した例も原文を生かす。判断のない「今朝は疲れていた。これでよかったのかも。」に別欄の内容を足さない。使うのは本人が「考えたこと・感じたこと」に書いた言葉。句点を補わず、空行を優先して最大三段落にまとめる。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-brief-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-timing-20261229)

### 12/29　自分の選択を振り返る文と段落

「誘いを断った。それでよかったのかな？」のように、一つの判断に続く迷いは一緒に扱う。元記録は「考えたこと・感じたこと」だけを使う。「出来事・行動」から指示語の内容を補わず、保留と予定のずれ、本人が付けた文末の記号を維持する。長い日記を最大3段落に組むときは空行の位置を優先する。旧配置で保存した文章も当時の配置を原文から再現できる場合に読み返せる。

[今回の検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-timing-20261229) ／ [同日の前回確認](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-handover-20261229)

### 12/29　短い反応と会話の文末

「だるい」「だるい。」「だるい！」の違いを残す。家族の呼び方と固有名を区別する。思考欄の短い反応、言い直しや引用符を含む会話の取りこぼしを修正。出来事・行動欄の文は使用しない。

[検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-use-and-purpose-20261229)

### 12/27　予定と結果が両方とも数字で書かれたとき

思考欄に書かれた目標と行動欄の実績は、数と単位をそれぞれの元の文と対応させる。「20ページ読むつもり」「８ページしか読めなかった」なら両方を残す。目標を上回った場合や、読む予定を時間で、実際に読めた量をページ数で書いた場合も、勝手に換算したり達成度を判定したりしない。行動が別、話者が違う、数量が入れ替わる等のときまで認めない。新規8例を全プランで作成し、保存と再読を確認。[作業用9Bでの検証と適用範囲](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-selected-setting-20261227)。

### 12/27　したかったことと、実際にできた分量

「寝る前に本を読みたかったけど、」に「２ページしか読めなかった。」と続く記録を一つのピースにできる。行動欄に本という言葉がなくても、本人が書いた動詞と対象、数量の単位、実際にしたことの対応を確かめる。数字の全角と半角や単位の前の空白だけが生成時に変わった場合も、照合した上で元の表記に戻す。「しか」「だけ」「ほど」も本人の言葉のまま残す。別の数量への置換や意図の補足は認めない。

[検証と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-meaning-and-measures-20261227)

### 12/27　考えていたことと、実際にしたこと

「昼休みに写真を撮る予定でしたが、」と書いた後に「雨が降っていたので、撮りませんでした。」と書いたら、ピースでもそのまま読める。「撮りませんでした」と「撮れませんでした」を区別する。行動欄だけで目的語が省かれていても、本人の意図と行動の対象や動詞が対応し、接続が明記されている場合を照合する。独立した二文には勝手に理由を足さない。「昼休み」「昼食の後」を最初の「昼」で切らない。

[検証と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-intent-review-20261227)

### 12/27　「買いました」「飲みました」で終わる行動

思考が「今朝はおなかがすいて、」、行動が「駅前でおにぎりを買いました。」なら、ピースでも「今朝はおなかがすいて、駅前でおにぎりを買いました。」と読めるようにした。確認時に限り、対応する肯定の過去形を照合できる。表示する原文は変えない。話し手、行動の有無、思考とのつながりを引き続き確認する。

新しい9例のうち、修正前のPlusでは9例とも作れなかった。修正後は全プランで各9例を作成し、隔離DBでの保存と再読を確認。

[検証と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-daily-voice-20261227)

### 12/27　文の途中で記入欄を移ったとき

思考が「寒かったので、」、行動が「上着を着た。」なら、二つの欄を順に使い「寒かったので、上着を着た。」と書ける。「けれど」のような逆接はそのまま残す。本人の状態と対応する行動が既存の照合で確認できるときに限る。別人の行動、引用、未実行、独立した文に理由を加えない。

[検証と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-daily-purpose-20261227)

### 12/26　思考と行動が分かれた日常の記録

やることの整理、返事を待つことや下書き、楽器の練習、読書、スマホとの距離、起床と就寝の場面で、行動欄が生成の前に落ちる問題を修正した。前後の空白や改行、末尾の感嘆符、本人が「私は」と書いた場合も、思考と行動の組み合わせを確認する。文章としてつながるときは一文にし、独立したときは段落を分ける。「あと一章だけ読むことにした」を、もう読んだことにしない。返信を送らなかった場合は、送らなかったことまで表現に残す。

[確認した文章と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-preparation-history-tools-20261226)。

### 12/26　結果や予定の変更が行動欄にあるとき

思考と行動で一文になる場合と、それぞれ独立した文の場合を分ける。天候に応じた洗濯や帰り道、余った食材の扱い、作業場所を変えた記録、予定していた外出の見送り、料理の準備で、後半を落とさずにピースにする。例えば映画を観に行くつもりが上映に間に合わず家で観た場合は、最初の予定と実際に観た場所を両方残す。材料を買っただけの記録に料理を完成したと書き加えない。

[確認した文章と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-first-steps-and-times-20261226)。

### 12/26　欄をまたぐ日常の言葉と、短い予定の訂正

「新しいバッグを買うか悩んで、」に「結局、買わなかった。」が続くような記録を、両欄の述語と内容を照合して一続きの文にする。照合用に語尾を変えても、本文には本人が書いた語尾と否定をそのまま残す。短い訂正では、曜日・時刻・集合場所や食事会の飲み物等を、直前までに書いた同じ項目の値と照合する。飲み物の変更が曜日や会場に及ばないようにする。個人名、特定の店名、健康上の事情などを新しい短文の処理で無条件に転載しない。

[検証範囲と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-settings-frequency-20261226)。

### 12/26　前半だけで終わらせず、誰の行動かを残す

思考と行動の二欄で一つの文になる場合、複数の行動、二人の提案と本人の選択、訂正とその対象がそろっているかを確認する。「気持ちを落ち着かせたくて、深呼吸して、少し休んだ。」に、気持ちが落ち着いたという結末を足さない。「夕飯を作らずに寝た」から食事を抜いたとは判断しない。体調を一般的な言葉で書いた場合の処理は、痛みの具体的な部位まで転載するように広げていない。

[検証範囲と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-two-preparations-20261226)。

### 12/26　思考欄から行動欄へ続く一文

「今朝は時間がなくて、」と「朝食を食べずに家を出た。」のように二欄で一文になる記録を扱う。日常の状況と行動の組み合わせが一致する場合、接続形は照合にだけ使い、本文には両欄の元の言葉を順に残す。9Bには各欄を分けて書き出すよう伝える。後半が欠けた文、別の主体や見合わない動作を無条件で結びつけない。

[検証範囲と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-course-answer-20261226)。

### 12/26　思考欄から続く日常の行動を両方残す

帰宅、移動、食事の準備、休息で、本人が書いた思考と実際に行ったことを別々の原文と照合する。例えば「雨が降っていたので、」と「駅までバスで行った。」は原文の順につなぐ。「寝坊してしまって、」のような途中の言葉も、9Bには元の二つの欄のまま返すよう指示する。片方が記号だけの応答を採用しない。

昨日と今日の天気と移動を別々の段落に書いた場合は、段落と日付の順序を保つ。発言者や日付の置換、実行予定だけの行動、他人の行動、伝聞や訂正を確定した本人の事実として補わない。

[検証範囲と本番反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-routine-20261226)

### 12/26　思考の続きと準備の行動を残す

思考欄が「時間の余裕があったので、」で終わり、行動欄に「晩ごはんを自分で作った。」と続くときは、一続きの原文として扱う。迷いと下調べの記録では、未決定であることを含めて両欄を保持する。相談したい相手や手伝いたい相手と、実際に準備した本人を分ける。本人の意向、相手の役割、準備行動が全文で確認できる場合のみ扱い、他者の行動、引用、否定、訂正、開示判定と原文の一致を引き続き確認する。

[検証範囲と本番反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-context-20261226)

### 12/26　日常の行動に付いた量と、続けて行ったこと

「約20分」「15 ページ」「2駅分」などを行動と一緒に扱い、元の単位、空白や「しか」「だけ」を保つ。距離と回数を区別する。「お風呂に入って早めに寝た」などが思考欄だけのピースになる例を修正した。行動者と文末、単位と動詞の組合せを確認し、本人がつないでいない理由を補わない。

[検証結果と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-spoken-20261226)

### 11/29　Piece Premiumの文章レイアウト

Piece Premiumに行間・段落間隔・余白・上下位置の4項目を追加した。各3段階で、段落間隔は複数段落の短いエッセイで操作できる。従来の文字・背景色、書体、パターンやフレームと組み合わせられる。プレビュー・保存版・PNG用の描画データは同じ設定を使う。行間・段落間隔は改行と段の高さ、余白は文章の領域、上下位置はその領域の中での配置を変える。

アプリは `PiecePreviewModal.js`、`PieceCreateController.js`、`pieceLayout.js` と、iOS／Android既存の描画モジュールが連携する。APIは既存の `piece_v2_visual.py` で作品種別に照らして検証し、保存時の追加制約は `20261129070000_piece_v2_premium_layout.sql`。同じ保存版を読み取れる端末の機能を確認する。 [議事録と検証](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#piece-premium-typography-and-cmee-followup-20261129)

<a id="piece-editor-integrated-ios-20261126"></a>

### 11/26　iOSのPiece画像編集と保存版

プレビューと編集操作は `components/piece/PiecePreviewModal.js`、作成中の変更と再試行は `features/piece/PieceCreateController.js` が受け持つ。対応iOSの `PieceTextMetrics.mm` が画像編集に必要な描画機能を通知し、`features/piece/pieceApi.js` は描画機能に合わせてパレット7と装飾8を送る。 `PieceVisualCard.js`、`pieceRenderer.js`、所有者の履歴は同じ保存版の描画情報を表示と書き出しに使う。提供中のAPI／Supabaseに接続するための署名ビルドと検証の状態は議事録へ記録する。 [統合iOSと検証](../weekly_reviews/Cocolon_Weekly_Review_20261121.md#cmee-four-features-integrated-ios-20261126)

APIの `piece_v2_preview_service.py` は同じ要求内で確認済みの出典を使って初回候補と見た目変更を組み立てる。見た目を変更する前に読んだ保存版と、書き込み直前の出典・権利・版を照合する。アプリの `PieceCreateController.js` が画面内の仮設定と確定版を管理し、連続した設定をまとめて送る。`PieceVisualCard.js` は同じ文字の配置を使えるときに改行を再利用し、描画と保存の適格性は変更後の画像で確認する。 [待ち時間の検証と本番反映](../weekly_reviews/Cocolon_Weekly_Review_20261121.md#piece-preview-performance-20261126)

`PiecePreviewModal.js` は画面内に画像の領域を確保し、縦画面では画像の下、広い横画面では隣に編集項目を置く。横一列の設定から選んだ候補だけを開き、設定の変更後は項目一覧に戻る。候補の開閉と画像の寸法を独立させ、確定版を使う保存判定は既存のまま使う。 [編集画面と検証](../weekly_reviews/Cocolon_Weekly_Review_20261121.md#emlis-opening-piece-editor-map-recovery-20261126)

<a id="cmee-follow-up-live-quality-20261123"></a>
### 11/23 — 保存済みの直接訂正を通常Pieceに引き継ぐ

後続候補は、問いや回答がなく行動欄が空で、元思考欄の全範囲を本人が一度だけ直接訂正した経路を扱う。確定したEmlisAI資料から本人の訂正ID・元記録ID・訂正範囲を照合し、訂正後の原文を通常Pieceの1欄として渡す。隔離DBでは新規非公開保存、再送の同一性、同じ保存版の本文・描画データの再読を確認した。 [ファイル地図](../01B_cocolon_overall_structure_analysis_piece_emotionlog_ranking.md#cmee-follow-up-live-quality-20261123)

### 11/21　投稿廃止前のピース画面と感情通知

通常の `PieceEntryScreen` → `NexusScreen` で、投稿・感情通知・共鳴を等幅の一列に表示する。おすすめの表示・取得と、旧入口 `PieceScreen` の「探す」、`MainTabs` のおすすめ先読みを廃止。新Pieceのプレビューから「アプリ内に投稿する」「画像を保存」を選ぶと、同じ版をいったん自分用に保存して詳細を開く。投稿前に閲覧範囲を確認し、公開切替の応答と本人による同一版の再読が一致した時だけ「投稿完了」を示す。詳細の操作で取り下げても本人保存と画像操作は使える。通常の投稿一覧は新Pieceの公開本文と旧形式を別の見た目で表示する。新Pieceは本人と、ピース投稿を公開している現在のフォロワーが読める。フォロワーへの公開は初期値がオンで、フォロワー一覧の三点ボタンから個別に変えられる。Secretの元記録・消えた元記録・未公開の作品は一覧から除外し、元入力と画像データは一覧で返さない。既存クライアントは旧形式のフィードを使い、ピース投稿のフォロワー別設定は既存形式にも適用する。

### 11/20　通常Pieceで4Bを使用

本番APIの `PIECE_MODEL_SOURCE=shared_4b.cmee.v2` を有効にした。問いへの本人補足を選んだ作品は思考・行動・補足の3段落、問いをスキップした入力の通常作品は元入力だけの1段落になった。いずれも非公開保存後、本人の詳細・履歴・画像書き出し用データで本文と描画情報が一致した。端末での画像保存と自由文の編集品質は未確認。 [補助設計§9.205](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#three-core-device-and-pod-20261120)。

> **11/15最新：実回答後の本人訂正と最新回答を、同じPieceへ明示選択するsourceを反映。** 実ANSWER1〜3件の後に保存したproper訂正を別sourceで保持し、残原節・明示した最新回答の有効部分・先行の有効置換だけを既存作者／独立S7へ渡す。先行独立ADDを作品へ連結しない。API `24bc228dbf54abc983906323c0ae7d937fae1fd6`／RN `70527711e92821c0ae6f8704be5331f6c8011147`をsource反映済み。通常DBへmigration20261115011424を適用し、API／workerとも24bc228dでLive、Piece／AnalysisとRNのCI成功を確認した。併存経路の通常DB／API反映と対応RN sourceの限定単位は完了。§9.71のANSWER0経路と通常d10c3f86の先行完了を維持する。 一般自由文・回答／置換節を対象とする再訂正、編集品質・既存画像2残差・本人利用・補助全体は未完。build／TestFlight／本人実機保留、selector OFF、新GPU／学習0を維持。 [範囲・実結果・通常適用§9.72](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-answer-corrections-normal-rollout-20261115)。

> **11/13・第2/3回答後の最新一回答をPieceへ渡す候補：原入力＋画面で明示した最新の自己完結ADD一件を維持し、先行全roundは資格確認だけに使う。API dbb96aca、Python431固有＋38subtests、RN47固有成功。3plan×2自然／2stop／3自然の9保存再読を確認。実4B・本番SQL／配置・実機は未完、通常selector OFF。** [範囲・原本・次§9.43](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-latest-later-add-selected-20261113)。

> **11/13・別記録への反復frame判断対象と失効を接続：** APIb8466c6a。本人が実際に見た対象を、最新判断と一致する一意な操作記録から既存context読取へ渡す。判断元の編集／削除・操作消失時は保存応答を非生成で抑止し、生成中保存とPiece作成／見た目変更／保存も拒否する。受取先での再修正・保存receipt再開を含む495固有件成功（新25）。合成provider・隔離SQLの確認であり、実4B品質・本番SQL／配置・本人端末は未完。 [範囲・検証・残件§9.40](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#emlis-cross-record-frame-target-20261113)。

> **11/13・現naturalの実一回答をPieceへ渡す接続抜けを修復：** 画面で選べるCOMPLETED/REFINEDの一回答が、旧finite専用のAPI/SQL検査で拒否されていた。原入力と実ANSWERを別sourceのまま既存Pieceへ接続し、3plan×自然終了/本人終了の6経路で生成候補・保存・同一版の非生成再読、quota各1を確認。消費した履歴は新しい7記録で置換せず、改変・削除時は拒否する。新71件は分割実行で全成功、既存248件も成功。提供文とPiece HTTPは合成・DBは隔離PGliteであり、新実4B・live DB・Render・RN/build/本人端末の成功ではない。 [現在地§9.35](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-natural-single-answer-connection-20261113)。

> **11/13・資格固定3件の実4B生成と同じ源泉の保存・再読を完了：** 承認38,631byteを一回実行し、Piece3＋提供前後4確認、学習／retry0、復元込み114.971199秒。元提供PID79715→80025、引数／環境／作業場所／既存2鍵・source／両adapterを保持し、通常／Analysisの前後全response一致を確認。無修補の3rawが既存CMEE／S7を通り、凍結済み同checkpoint・source／prepared／messagesからFree3保存・新service非生成再読、本文／payload／recipe／renderer／hash一致、元source／Emlis不変・quota各1。normal2 rawは前回既知rawと同一で、新たな編集改善やA/Bには加算しない。合成Auth／先行Emlis・隔離PGliteの結果であり、通常option／selector OFF、一般品質・live／本人端末・正式受入れ・全補助経路は未完。画像側test構文1箇所を修正し、研究24f7ba8b／既存CI43350232403は成功。9frameの同版PNGと実書出し一致、最大2.61秒を確認。自然参照画像全体のRGBA一致は未成立で、通常採用へは広げない。 [実原本・同source保存・次](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-qualified-source-actual3-saved-20261113>)。

> **11/13・Piece編集候補の実6応答を完了、全3組で差分0のため不採用：** 承認14,489byteを既存Podで一回実行し52.420284秒、全6 HTTP200／stop／attempt1。PID77140と前後health200を保持、学習・retry・提供再起動0。段落・二欄・refinedの旧新全response／rawは各組完全一致・全欄原文copy、8編集選択の可視効果0。二欄では氏名が残り公開役割化も未達。原本のexact CPU再演は4 GENERATED／二欄2 UNAVAILABLEだが作品品質合格ではない。候補・通常optionはOFF、今回のSQL／native保存0、追加生成・S7緩和・raw補修なし。実原本と不採用理由を保全した。 [実比較・判定](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-editorial-choices-actual6-20261113>)。

> **11/13・Pieceの既存編集判断を現作者へ移す候補：** API `ec4bd668`で焦点構文・同本人参照継続・評価語順の既存判断をprivate作者材料へ接続。関連5file296 PASS。新optionは既定OFF、現configured取得・SYSTEM・独立S7は不変。既存一般3型はmessages無差分のため再生成しない。架空3型の旧新6要求・14,489byte・最大7分／1回／学習・retry・提供再起動なしの案を準備したが、未承認・未送信・実生成0。一般編集品質・同本文保存／画像・通常採用は未成立。AR-03実4不採用も継承。 [詳細](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-editorial-choices-prepared-20261113>)。

> **11/12・三中核の実4B比較7件と保存抜け修復：** Mashの具体的承認後、既存Podで7件を一回・98.351秒、全HTTP200/stop。学習・再試行・提供再起動0、PID73476／health200を前後維持。撤回後の既発行問いが本文へ再出力・保存される実抜けをAPI `4183126d00c2ed4238c526cf17f6b28cdbb18dc6`で修復し、同rawの2保存維持／1拒否・非生成再読と関連103件成功を確認。Piece旧新は原2欄の完全コピー・編集改善0、CMEE2拒否。Analysis旧新の図／本文とartifact再読は成立し、新v2の場面引用を保持するが、反復・誤字・関係説明等の品質は未達。Piece／Analysisのexact SQL保存は未実施、通常採用／live反映／端末・全補助経路は未完。 [実原本・前後比較・保存範囲](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#auxiliary-crosscore-actual7-20261112>)。

> **11/12・三中核への既存能力移管候補：** API `eea4761f7b5009128d497b2b69e1b1d0766ad57d`。現configured Piece生成へ、全required duty・source/欄/scalar・参照/scopeの内容選択を接続。metadata選択はcontext_only、独立Engine/S7とsource全文を保持。実4B表現改善・通常selector/重み採用は未実証。 新規一括53件成功、実隔離SQL・保存後の非生成再読を含む。既存CIへ新検証を追加。新しい実4B比較7要求はuploadの自動承認拒否で未送信・生成0。通常採用／live DB適用／Render配置／本人端末・全補助経路は未完。 [実呼出し・確認範囲・次](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#auxiliary-crosscore-transfer-20261112>)。

> **11/12・通常画像経路の実証：** 研究36335452/run43146249187はattempt1・新同1method成功。両作品のpreview/saved/export全6frameで本文/native canvas/alpha/元8秒が成立し、手動ACKなしの閉要求→native ACK後遷移→saved mountと両actual export PNG一致を確認。実検証は研究363のsourceで、同じ製品2/単体2fileを今回通常Draftへ採用する。native harnessは採用せず、新normal headのCI成功は主張しない。既存474PASS（独立18含む）・full JSXも継承。STRUCTURE_MAP_DELTA_PRESENT。native581/guard/renderer/8秒不変、model selector OFF/重み未採用・旧V4失敗14→26は未解決。AR-04一般編集品質/実Auth/API/DB/本人端末・正式0/3/他ARは未完。 [既存natural観測の接続と現在地](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-normal-host-save-export-20261112)。

private UI連携は`STRUCTURE_MAP_DELTA_PRESENT`。既存`InputPieceActionArea`が本文なしpending/receipt/current owner/source/runtime/navigationとpresentation epochを保持・再確認し、`PiecePreviewModal`は同じ空の閉iOS Modalからnative onDismissを返す。旧EmlisThreadModal/SemanticWatashiMapのACK資産を回収し、新controller/API/DB/rendererは作らない。古いACKや失効した要求は遷移せず、取消し後の新openは進める。Androidと既にACK済みの外部ボタンは直進。研究36335452で実native ACK順序と6frame成功を確認した同じ製品2/単体2fileを通常Draftへ採用する。実検証は研究sourceであり、新normal headのCI、配置/配布、本人端末の確認ではない。

> **11/10・AR-04最新：** API2ec79ad0で時点付き本人「は」好み評価の同本人省略を既存S7継続へ接続。明示承認後、保存f6daeで新3＋保持2の実4B本文を1回・学習0で確認。GENERAL01の自然な2文目省略が旧比較で保留されたため、同block・隣接・同じ本人表記の既存条件だけを再利用し、5/5採用・3plan計15保存／非生成再読。保持2の前回request／raw／revisionと凍結69照合行の採否／本文／messagesは不変。9HTTP・97.268秒で元提供復元／health／前後control一致。f6dae研究候補・通常selector OFF、本番未反映。 [実4B新3・保存と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-model3-inference-result-20261110)。

> **11/7最新・DB／API反映、統合iOSビルド・送信成功：** Free初期2色／Plus・Premium12色、両比率・ロゴ有無を選ぶ権利を、配色migration actual20261107020543（CHECK validated）とAPI5065730eへ反映。Render dep-dbn8h2jl550s73efmcngは11:12:02 JST Live、health/bootstrap200・private5ON/public3OFF・本人境界7smoke期待どおり。対応RN e0ec6d6aのrun42328190568／#75 attempt1は11:14:01 JST開始、11:28:26 JSTに全19step成功。Archive・写真目的文検査・IPA・Upload成功。Apple側の1.0（7501）を照合し、既存内部グループ「Emlis テスト版配布」でTestingを確認。後続にMashから大ボタン・Piece関係の今回修正の実機確認を受領（第10回§14）。分析の実機確認は未実施。旧clientのcapabilitiesと履歴互換、保存recipe／hashを維持。DML／RLS・画像本文・保存枠・公開範囲は変更なし。[準備§12と実反映§13](../weekly_reviews/Cocolon_Weekly_Review_20261107.md#piece-ui-live-and-ios-build-20261107)。

> **11/1・7101本人確認済み（第9回§43）：** RN7464f858のiOS #71/run41283646380/job124780456306は署名Archive・写真目的文検査・IPA・TestFlight Uploadの全工程success。Mashが7101を反映し、今回依頼した修正の完了を確認した。起動待ち、Home全体行動削除、Ranking撤去、設定以外のガイド同期、新PieceのEmlisロゴを含む。こころ天気は今/日週月/履歴/未読/通知/tutorialを従来どおり維持。API3407402/dep-dbjebcflk1mc7390mnr0は07:11:03 UTC Live、health/bootstrap200・private5ON/public3OFF。API製品同一blobのd43cabcd native PostgreSQL CI41283815884は全step成功。RNの旧V4 metrics19失敗とlegacy canvas13reportは残る。依頼UIの本人確認を、全製品の品質/正式商品受入れへ広げない。GPU再起動0。

---
doc_id: cocolon_piece_current_structure
title: "Piece構造 — Current Structure"
revision_date: "2026-11-01 JST"
latest_api_implementation: "1296eaea589a09fe91f84689c6d55d67e577ec23"
latest_storage_candidate: "4fcb140b778850a1b7a5a65d8e0a26005b3a24c4"
document_role: "PIECE_CURRENT_STRUCTURE_OWNER"
effective_when: "MERGED_TO_COCOLON_MAIN"
publication_state: "DRAFT_PR_CANDIDATE_UNTIL_MERGED"
implementation_effect: 0
activation_effect: 1
automatic_progression: false
---

> **11/1最新・第9回§43の配布前候補：7001で画像生成/一覧/Photosを本人確認済み。選択感情説明を画像本文へ追加しないAPIba0de502はLive。今回、旧ios.v1=Cocolonと新ios.v2=Emlisを保存rendererで区別し、新compiled iOSのみX-Piece-Rendererで二版対応を要求する。旧/欠落headerは既定v1、再読/visual/save/exportは保存版を保持。recipe内部IDとDB CHECKは不変。新配置/配布/端末確認は未完。**



# Piece構造 — Current Structure

## 0. Current conclusion

現在の作成と保存は[Web版ピースの現行構造](#piece-web-20270101)に従う。以下の旧実装・候補の記述には、後に終了した機能が含まれる。

**11/1の最新は全体現在地と第9回weekly§37。API744336c0はLive、Piece private5機能ON/public3機能OFFを維持。RN6675b4ed/6601はArchive/IPA/Upload後にApple90683（NSPhotoLibraryUsageDescription欠落）で拒否・配布不可。写真Usage/Add両目的文と実Archive検査を修正したb8a43e5a/6701は署名Archive検査/Apple処理通過・既存内部グループでテスト中、本人起動済み。実保存は既存add-onlyを維持。本人保存/同owner再読/実Photos/Share・Android・商品受入れ、旧V4の19失敗は未完。**

### §99の判断案（履歴）

**最新は入口§99／本map§65.47／weekly§5.6.27／manifest v135です。根拠ある次の設定修復は特定できず、検査した同一bitmapを表示する新iOS preview方式の具体案を保存しました。描画元・比較方法・見え方が変わるため限定実装＋一度CIはMash判断待ち。今回はsource/CI0、旧V4失敗/未採用STOPを保持し、正式admission/通常保存/本人再表示は未完了です。**

### §98.5の結果（履歴）

**最新は入口§98.5／本map§65.46.3／weekly§5.6.26.3／manifest v134です。V4参照補間修復を承認どおり適用し一度CIを完了しましたが、総合failure。補間trueは61件で実測できても占有不一致は残り、新preview8件は全未成立。JS949/旧native175は成功、新V4は1PASS/19FAIL。原物を保存し候補未採用STOP、正式admission/通常保存/本人再表示は未完了です。**

### §97候補判断時点（履歴）

**最新は入口§97／本map§65.45／weekly§5.6.25／manifest v129です。V4参照画像だけ補間を有効にする直接修復候補を全文保存しました。原因・成否は未実測で、候補適用＋新sourceのCI一回は具体判断待ち。旧run39692007906の失敗/counter1、quote4M拒否、正式admission/通常保存未完を維持します。**

### §92.2の先頭要約（履歴）

**最新は入口§92.2／current map§65.40.2／weekly§5.6.20.2／manifest v118です。一度CI39565918631はfailure。JS933/旧native175は成功、新v3 10FAIL。診断保存は13件・重複0へ修復できましたが、新プレビュー8件は未成立。実RN62拒否の56件はcontentsがCGImageでないこと、残6件はsnapshot整合guard停止を確認。元alpha7不一致/quote制約は未再検証。候補未採用DETOUR_RISK_STOP、正式admission/通常保存は未完了です。**

### §87の設計時点（履歴）

**最新は入口§87／current map§65.35／weekly§5.6.15／manifest v104です。実layer包含修復の具体仕様を確定しGitHubへ記録。旧v2を保持する別preview候補で、native非clip参照・自然layer・配置/余白判定を一体化する案です。新ink/wire/profileの実装と一度の検証は判断待ち・未実行。前回JS915/native175/RN11成功は保持し、正式採用・通常保存は未完了です。**

### §86.2〜86.3の結果（履歴）

**最新は入口§86.2〜86.3／current map§65.34.2／weekly§5.6.14.2／manifest v103です。source1f168d19は全6job/CI success、JS915/native175/RN11成立。配置直後のlayer合成と完成PNGの範囲が一致し、directだけtop/right各1px過小と確認。包含修復・正式admission・通常保存は未完了です。**

### §85.2〜85.3の結果（履歴）

**最新は入口§85.2〜85.3／本map§65.33.1／weekly§5.6.13.1／manifest v100です。一度のsource623662b CIは全6job success、JS915/native175/RN11/PNG11成立。配置直後の自然contentsはnonnull、型・画素未確認です。実画素包含・v9正式採用・通常保存は未完了です。**

### §85 source時点の記録（履歴）

**現在は入口§85／本map§65.33／weekly§5.6.13／manifest v99です。同じplaced成功callbackで自然なText model-layer metadataを読む限定診断を追加しました。新source CIは未実行、pixel_observationはNOT_PERFORMEDです。実layer包含・正式admission・通常保存は未完了です。**

### §84結果の記録（履歴）

**最新結果は入口§84.2〜84.4／current map§65.32.2／weekly§5.6.12.2／manifest v98です。Window修復source9de5a87でnative175件unique PASS・FAIL0、JS915、実RN11条件・元PNG11枚を確認し、結果原物を保存しました。native検査stepはsuccessですがjob/CI全体cancelled、取消理由は未確定です。モデルのPro限定はRule18§0Aで解除済み。v9正式採用・実layer包含・通常保存は未完了です。**

**最新確認は入口§84.2／current map§65.32.1／weekly§5.6.12.1／manifest v97です。Window修復source9de5a87の13pathを全文読戻し、native175件の重複なし個別PASS・FAIL0と3summary、mainから39.800秒、検査step成功を確認。ただしjob全体はcancelled、理由未確定です。実RN検査は同じrun39430845624で継続中。v9採用・実layer厳密包含・通常保存は未完了です。**

**現在は入口§84／current map §65.32／weekly §5.6.12／manifest v96です。Mashの2026-10-20明示決定でPiece残件のPro限定を解除し、v9テスト専用Window修復を実装しました。旧129件・v9追加46件の判定と製品sourceは維持。新sourceの一度のCIはこれから確認し、175件成功・v9採用・通常保存の完成は未確認です。**

**最新結果は入口§83.3〜83.6／current map §65.31.1／weekly §5.6.11.1／manifest v95です。source5fa54927の5path全文読戻しと一度のCIを確認しました。install／launch／mainに到達し、旧129件の個別PASSと両budget完了を観測。v9最初のfixture追加時に、テスト用Textが自身をWindowとして返すことに整合するUIKit例外が発生し、追加46件は未検証です。実RN11/11条件・元PNG11枚の結果を保存しました。v9未採用、実layer包含・正式admission・通常保存は未完了です。**

### §83 source時点の記録（履歴）

**現在の作業は入口§83／current map §65.31／weekly §5.6.11／manifest v94です。18:22:22 JSTの再開指示を受け、前回結果commit21ad068を新鮮照合しました。リンク修復済み・native175未検証・v9未採用を引き継ぎ、既存workflowへinstall／launch到達点のHOST_STAGE3行だけを加えた新sourceを一度確認します。製品・test・判定・時間上限は不変で、正式admission・通常保存は未完了です。**

### §82時点の結果（履歴）

**最新結果は入口§82.3〜82.6／current map §65.30.1／weekly §5.6.10.1／manifest v93です。source972205c8の6path全文読戻しと一度のCIを確認しました。前回のリンクエラーは解消し、JS915・実RN11条件が成功、元PNG11枚は前回v9とバイト同一です。ただしnative175件はsimctl起動境界の取消で全件未検証。Arabicの1px差は独立Text layerのlocal／placed描画でも再現し、placed layer境界は完成PNGと一致しました。差の発生段階は絞れましたが、実描画の包含保証・正式admission・通常保存は未完了です。v9未採用を維持します。**

### §81時点の結果（履歴）

**最新結果は入口§81.4〜81.6／本map §65.29.1／weekly §5.6.9／manifest v91です。v9 source bac29a1dの15path全文照合と一度のCIを完了。JS915成功、実RN全11report／11PNG成立、Arabic72pt・200.256ms、両420は5533.207／3399.714ms。ただしnative単体175件は追加したQuartzCore関数のリンク失敗で未実行です。Arabicの最終PNGとoffscreen alphaに1px差があり、exact一致は未証明。v9未採用で限定単位終了、正式admission・通常保存は未完了です。**

### §80時点の結果（履歴）

**最新結果は入口§80.4〜80.7／本map §65.28.1／weekly §5.6.8です。v8 source ef96dc5をGitHubへ反映して12file全文を読み戻し、一度のCIと11report／16PNGを確認しました。JS900成功、mixed420は最終照合込み5172.852msへ改善し、従来10PNGは全てv7とバイト同一。Arabicは同layoutの実画素が枠内でも現TextKit bbox条件で拒否が続き、native単体は115 PASS行で未完走です。v8未採用、正式admission・通常保存は未完了。次の新しいink定義・配置後再検査案は入口§80.7の具体判断へ固定します。**

### §79時点の結果（履歴）

**最新結果は入口§79.3〜79.4／本map §65.27.1／weekly §5.6.7です。source0b24ce7dのv7はlocal／CI JS896・native129・source compile成功。一度の実RNでquote／Latin／両420の高さ境界拒否を回復し、PNG10枚を確認しました。元8秒を含む合格はbaseline4/5・補足2/3・raw3/3。mixed420は8018.126875ms、Arabicは共通glyph bboxの行高超過が残り、v7未採用です。正式admission・通常保存は未完了。旧v6結果とv7実行前の記録を履歴として保持します。**

### §78時点の結論（履歴）

**最新結果は入口§78.3〜78.4／本map §65.26.1／weekly §5.6.6です。source0033ee36のv6はlocal／CI JS888・native129・source compile成功。一度の実RNは元Card3/5・補足Card0/3・raw3/3でfailure。raw Hebrew／mixed bidiの横包含は改善しましたが、quote／Latin／両420は実測boxの高さ境界で拒否、ArabicはTextKit高が行高を8.51171875超過しました。完成6枚だけを目視確認。v6は未採用STOP、RTL修復全体・420・正式admission・通常保存は未成立です。結果後の製品／test／workflow追加変更・同source再実行0。**

### §77時点の結論（履歴）

**最新は入口§77.2〜77.4／本map §65.25.1／weekly20261017 §5.6.5です。承認されたv5実装と一度の検証を完了。source b983da2dはlocal／CI JS880・native129・iOS／Android compile成功、元実RN5ケースは全成功です。420文字は6,763.778ms・36pt18行・全inspection・同token fit・PNGまで成立しました。ただし追加ArabicのCardとraw RTL2件が描画条件を満たさず、v5は未採用で停止。結果後の製品／test／workflow追加変更・同source再実行0。正式admission・通常保存は未完了です。**

### §76時点の要約（履歴）

**最新の調査・未承認候補は入口§76／本map §65.24です。現source b4467a77のv4は420文字timeoutで未採用のまま。候補探索だけをsuffix文脈の代表値とし、採用行は実際にmountしたTextの独立寸法とTextKitで確認する明示iOS preview v5を具体化しました。改行・font・fitの選択が変わり得る契約差を含むため、実装・限定検証はMash判断前で未実行です。正式isSaveAdmittedのInputScreen供給、採用版のsaved再表示、candidate稼働、通常保存→同owner再表示がP-W1に残ります。今回の製品構造変更0、既存4文書の調査・候補記録です。**

### §75時点の要約（履歴）

**最新は入口§75.2〜75.3／本map §65.23.1です。iOS preview専用v4の承認済み実装・限定検証を完了。source b4467a77はlocal／CI JS839件・native97件・iOS／Android compile成功、実RNは4ケース成功・4枚PNG確認済みです。420文字は8,069.796msでtimeoutし、36ptの計測が未完了でした。§74.4に従いv4は未採用として停止。同source再実行や追加変更を行わず、旧v3・saved/export・元8秒を維持。正式admission・通常初回保存は未完了です。**

### §74時点の要約（履歴）

保存commit後のFEATURE停止から元body/keyで回収できないcontroller／hostの不具合はsource `5c44b252` で修復。local／CI JS802件・native69件・Android source compile成功の結果は§65.22.1に保持します。

### §72時点の要約（履歴）

**最新は入口§72／本map §65.20です。source `f49238ac` で最終描画検査を同じ画面の全Textへまとめて依頼します。local14ファイル806件、CI JS768件・native69件成功。実RN run38495258157は4成功・420文字8,100.109msでtimeout（入口§72.1）。420文字・正式renderer・保存は未完了です。**

### §70〜71時点の要約（履歴）

**最新作業は入口§70〜71／current map §65.18〜65.19です。書き出し初期整理の失敗後に復帰できない不具合を修正しました。source `562e6a38` は従来の独立計測へ復元し、通常UIKit起動でnative69件・JS766件が成功。CoreText再利用2案は数値不一致で撤回しました。復元後の実RNは4ケース成功・420文字timeout（§71.2）で、420文字は未解消です。**

### §66／map §65.14時点の先頭要約（履歴）

**現在は入口§66／current map §65.14を優先します。source `ec5db637` はnative63件・JS758件を通過し、実RN4ケースと4枚PNGを確認しました。420文字は48→44→40→36ptの全候補計測・復号が返りましたが、36ptのB9開始前に全体8,118.417msでtimeoutとなり、未解消です。共有CF版のcrashは専用workerデータへ修正し、最新native/実RNでは再発しませんでした。次は候補の反復と最終復号を短縮し、36ptのB9・最終inspectionまで同じ8秒内へ収めることです。正式renderer admission・保存直前fit・通常初回保存・実機受入れは未完了です。**

### 10/09以前の先頭要約（履歴）

**最新は§32です。InputScreenの保存成功IDを既存hostへ渡す開発経路を組み込んだ。332件の検査は代替環境であり、API登録・稼働設定・実機・商品受入れの成功ではない。**
**最新は§30です。API `aa6cf858` の単一実効フラグresolver・bootstrap投影・source-ref GET/preview POSTの操作時制御が反映済みで、再開後API86件・RN282件を確認しました。稼働構成・InputScreen・実機は未完了です。以前の「サーバー制御未実装」は各時点の履歴として区別します。**

**2026-10-09現在：既存AppRuntimeContextへ認証通知時のPiece表示フラグ無効化とbootstrap再取得を接続した。保存参照GET・RN本文プレビュー・既定OFF・foreground刷新を継承する。サーバー実効flag／操作時強制、InputScreen、PIECE_FEATURE_DISABLED、実機の完成ではない。現在の追加差分は末尾の2026-10-09節、10/08以前の状態と検査件数は各時点の履歴として読む。**
**2026-10-08現在：保存参照GETの非稼働コードをAPI `0312a0fc3b07f8e46344d5746cafd7760458badd`へ反映し、RN `df88a0e0f46cdbfc005039177983dbec740efb3f`で明示GETと既存preview要求への受渡しを反映した。先行の本文プレビュー、既定OFF、再取得失敗時OFF、foreground刷新を保持する。これはInputScreen・実サーバーの登録／実効flag・実機画像の完成ではない。参照取得URLの採用と、稼働環境への登録・有効化を分離する。現在の内訳は末尾の2026-10-08節を優先し、以下の10/07以前の結果は履歴として保持する。**

**GitHub反映済みのAPI再開位置は `0c1f69ed25d6e5bb7a887c125ae900ab61ee4996`（§26）です。§25に役割明記ひらがな人名の修正と旧CI 676 PASSを分離して保持します。§26のB7公開切替・削除HTTPは反映済みで、2026-10-07の既存隔離PostgreSQL workflowにおいてB7 HTTP 152件とnative SQL接続13件が成功しています。実Auth／実PostgREST／実機の確認ではなく、B7全体・商品合格は未成立です。公開安全性の実判定→永続preview発行→開発画面という本線は未完了です。§24以前の結果は各commitの履歴として保持します。**

### 9/30・9/26の到達点（履歴）

**2026-09-30 保存基盤の現在地：B2-Aの既存5ファイルを保持し、6readerを専用read viewへ切り替えた。凍結試験はnative PostgreSQL／psycopgで1 PASS。file-only B2-Aの技術受入れに限り、live DB適用・保存preview／HTTP／RN・商品受入れは未完了。現在の内訳は§4.3を優先し、以下の9/26記載と§19〜20は本文・画像の前回到達点として継承する。**

**2026-09-26最新：API PR #3の `fa82077febb1363e286eb225fd53ff50ad863bbf` で、保存前の内部組立物に対する画像設定だけの変更を実装した。本文を再生成せず、全本文・content payloadとhashを保持し、変更前後に元入力・保存状態・権限・tierを再照合する。追加54件は全PASS、統合5,446件は5,313 PASS／133 FAIL。前回 `57df8fc` の組立処理も反映済みだが、その60件のテストはツール安全性チェックで未反映のまま。今回の54件とは別であり、再送・代替していない。§20を最新、§19を前回組立の記録、§12〜18を履歴として読む。保存済みpreview発行・HTTP／RN・保存／履歴・native共有は未完成。Draft／default OFFと旧Q&A未切替を維持する。**

Pieceは三構造の中で最も専用資料が整っているが、現行old Q&A経路、将来Piece V2、RN／backendのactive owner、PCE-9A B02-A causal REDの進行状態を一枚で読めるcurrent mapがなかった。

このmapは詳細PCE資料を置き換えない。商品全体、current actual、future design、file family、保護境界、履歴への唯一の入口を提供する。

## 1. 商品目的

本人の言葉をそのまま残し、手元に置くか、外部に共有するかを本人が選ぶ。[現在の編集と保存](#piece-web-20270101)を参照。

### 旧設計時の目的と構成

Pieceは、owner-authenticatedな保存済みユーザー入力を起点に、本人の考えや価値観を他者が単独で受け取れるcanonical textへ整形し、versioned visual recipeを通じて画像化できるユーザー所有artifactにする機能である。

PieceはQ&A productではない。現行のQ&Aはpre-release legacyであり、future Piece V2のactive formatではない。

## 2. 旧設計時点の実装と構想

| Layer | Current actual | Designed target |
|---|---|---|
| source | emotion／memo payloadを使うlegacy route | owner-authenticated saved_input_id + source version exact1 |
| text shape | question／answer channel | short_essay、quote、declaration |
| generation | focus-key／keyword／fixed fallbackを含むold service | source-bound semantic artifact planからcandidate生成 |
| visual | Q&A modal／card | canonical piece_text + versioned visual recipe + layout plan |
| image | actual product ownerなし | derived export binary。record／feed source-of-truthはexact0 |
| lifecycle | legacy preview／publish／Nexus route | preview = record = card = renderer input = export-visible body |
| activation | old user-visible route | V2はcode-disabled／design-only。runtime activationなし |

Current user-visible Pieceはold Q&Aである。将来designが存在することを、V2 runtime完成へ変換しない。

## 3. 旧設計の処理順

    owner-authenticated saved input
      -> original / supplemental source partition
      -> Piece semantic duties
      -> eligible format planning
      -> publicization and safety transform
      -> canonical piece_text
      -> versioned visual recipe + layout plan
      -> immutable preview bundle
      -> record / visibility / export lifecycle

safety transform後に本人の核が残らない場合、generic文を捏造せずUNAVAILABLEとする。record／quota effectは0。

## 4. 旧設計時点の構成

### 4.1 Cocolon RN

| Responsibility | Path | Lifecycle |
|---|---|---|
| stack navigation | navigation/PieceStackNavigator.js | CURRENT_ACTUAL |
| Piece home | screens/PieceScreen.js | CURRENT_ACTUAL |
| library | screens/PieceLibraryScreen.js | CURRENT_ACTUAL |
| entry／history menu | screens/PieceEntryScreen.js、screens/PieceHistoryMenuScreen.js | CURRENT_ACTUAL |
| legacy preview | components/EmotionPiecePreviewModal.js | CURRENT_ACTUAL_LEGACY |
| input preview control | screens/input/InputPiecePreviewController.js | CURRENT_ACTUAL_LEGACY |
| API client | lib/api/home/emotionPieceApi.js | CURRENT_ACTUAL |
| Nexus | screens/NexusScreen.js、screens/nexus/NexusPieceCard.js、screens/nexus/NexusPieceFeedSection.js | CURRENT_ACTUAL_LEGACY |
| wire compatibility owner | lib/compat/legacyWireContracts.js | CURRENT_ACTUAL |
| representative RN contract | tests/rn-screen-contracts.test.js | PROTECTED_TEST |

### 4.2 mashos-api current route

| Responsibility | Path | Lifecycle |
|---|---|---|
| API entry | ai/services/ai_inference/api_emotion_piece.py | CURRENT_ACTUAL_LEGACY |
| generation | ai/services/ai_inference/emotion_piece_generation_service.py | CURRENT_ACTUAL_LEGACY |
| draft store | ai/services/ai_inference/emotion_piece_store.py | CURRENT_ACTUAL_LEGACY |
| terminal publish | ai/services/ai_inference/home_gateway/emotion_reflection_publish_service.py | CURRENT_ACTUAL_LEGACY |
| generation policy | ai/services/ai_inference/piece_generation_policy.py | CURRENT_ACTUAL_LEGACY |
| visible display／format | ai/services/ai_inference/piece_generated_display.py、ai/services/ai_inference/piece_text_formatter.py | CURRENT_ACTUAL_LEGACY |
| Nexus／read APIs | ai/services/ai_inference/api_nexus.py、ai/services/ai_inference/api_piece_runtime.py | CURRENT_ACTUAL |
| public reads | ai/services/ai_inference/piece_public_read_service.py、ai/services/ai_inference/piece_public_read_store.py | CURRENT_ACTUAL |
| shared text guard adapter | ai/services/ai_inference/cocolon_text_generation_core/adapters/piece_composer.py | SHARED_SUBSYSTEM |
| shared input contract | ai/services/ai_inference/cocolon_text_generation_core/adapters/piece_composer_input_contract.py | SHARED_SUBSYSTEM |
| Piece V2 pure contract | ai/services/ai_inference/piece_v2_contract.py | CODE_DISABLED_TARGET |

Current shared PieceComposerはcaller-supplied candidateを評価するguard adapterであり、Piece V2 artifact generatorではない。

### 4.3 Piece V2 protected development path

| State | Path／owner |
|---|---|
| B01 causal RED | ai/tests/piece_v2/ 以下のB01 protected tests |
| B01 code-disabled owner | ai/services/ai_inference/piece_v2_contract.py |
| B02-A M0／M1 causal RED freeze | ai/tests/piece_v2/db/test_b02_m0_m1_legacy_bridge.py（変更なし） |
| B02 implementation artifacts | API Draft `0ea9c99`の下記5ファイルを保持し、9/30続行で6readerのselectorだけ変更。native凍結試験1 PASS。旧mainのabsent状態と区別する。 |

2026-09-27 JSTの限定B2-A提案後のMash続行指示により、同じfile-only実装・隔離DB検証・Draft反映は承認済み。同じ承認を取り直さない。本番適用、公開契約変更、B2-B、merge/deploy/有効化は含まない。

| published path（mashos-api） | B2-A責務 |
|---|---|
| `supabase/migrations/20260808_001_piece_v2_legacy_read_bridge.sql` | 旧`public.pieces`と元データを変えず、同じ21列の専用read viewを作る候補。 |
| `supabase/migrations/README.md` | 未適用・検証条件・後日の適用順序と戻し方。 |
| `supabase/migrations/manifest.json` | SQLの識別値、過去PCE-0と現在の2本のEmlis migrationを分離。実DB一致は未確認。 |
| `requirements-piece-v2-test.txt` | 隔離試験の依存版固定。インストール済みの証拠ではない。 |
| `ai/tests/piece_v2/db/conftest.py` | 検査対象を明示された使い捨てlocal DBに限定。DB作成・模擬成功・skip置換なし。 |

    B02-A frozen test:
      UNCHANGED / native PostgreSQL 16.15 + psycopg 3.3.6 + pytest 8.4.1
      1 PASS / FAIL 0 / ERROR 0 / SKIP 0

    M0 / M1 implementation:
      EXISTING_EXACT5_PRESERVED
      EXACT6_READ_SELECTORS_REBOUND_TO_MYMODEL_REFLECTIONS_READ

    disposable PostgreSQL GREEN:
      DISPOSABLE_LOCAL_DATABASE / NATIVE_ACCEPTANCE_PASSED
      production catalog / full HTTP paths / full ACL matrix remain unverified

    production apply:
      NOT_AUTHORIZED / NOT_PERFORMED

前回のPGlite補助確認17 PASSとcaller未切替FAIL／DB未確保NONCREDITは履歴として保持する。9/30のnative試験では21列・security_invoker bridge、旧piecesの定義/options保持、合成generated行読取り、published_at欠落時の拒否とbridge不存在、rollbackを確認した。最初のsandbox内socket接続失敗はNONCREDIT、実行可能な隔離環境で同じ凍結試験を通した。6readerは`astor_worker.py`、`api_piece_runtime.py`、`emlis_ai_readers.py`、`piece_generated_metrics.py`、`piece_generation_store.py`、`piece_public_read_store.py`。旧COCOLON_PIECES overrideを外し、既存MYMODELのoverride優先順を保持し、既定／空文字fallbackだけ専用read viewへ変更。query・write・認証・公開interfaceは不変。既存SQL・requirements・凍結test・historical caller preimagesは不変更。最新の反映commitと全文照合は[API Draft PR #3](https://github.com/MassyuRed/mashos-api/pull/3)の要約へ戻る。

file-only B2-Aのこの技術受入れは成立した。API反映commitは`1a215c511858a574bf76b15d0ed20ddce984744b`。凍結受入れの識別値を保つため、API migration README／manifestの『native pending』状態文は9/27候補時点の履歴として不変更。この現在地記述がその状態文を更新するものであり、SQL・catalog baseline・caller preimagesを書き換えるものではない。新Pieceの保存preview発行・HTTP／RN／native renderer／実機の残件は§8・§20へ戻り、B2-B／live applyへ自動進行しない。本map・入口・manifestを同じ資料更新単位で同期する。EmlisAIの同日HR文章修正は別の責務であり、この橋渡し試験の商品creditに含めない。

## 5. Product and design owners

| Role | Path | Lifecycle |
|---|---|---|
| Piece workstream entry | Cocolon_Piece/00_read_first.md | CURRENT_PRODUCT_OWNER |
| Piece machine routing | Cocolon_Piece/manifest.json | CURRENT_PRODUCT_OWNER |
| current old-route inventory | Cocolon_Piece/pce0_current_contract_pin/Piece_Current_Contract_Inventory_20260807.md | CURRENT_REFERENCE |
| current owner map | Cocolon_Piece/pce0_current_contract_pin/Piece_Current_Owner_Map_20260807.md | CURRENT_REFERENCE |
| future design PCE1–PCE8 | Cocolon_Piece/pce1_identity_clean_cutover/ through pce8_design_freeze_work_packages/ | DESIGNED_NOT_IMPLEMENTED |
| implementation packet index | Cocolon_Piece/pce8_design_freeze_work_packages/Piece_Implementation_WorkPackage_Index_20260808.md | DESIGNED_NOT_IMPLEMENTED |
| historical premise | Cocolon_前提資料/15L_cocolon_piece_workstream_pce9a_b01_closure_20260808.md | HISTORICAL_REFERENCE |
| older Piece current-state file | Cocolon_前提資料/15_cocolon_piece_workstream_current_state.md | SUPERSEDED_REFERENCE |

15_cocolon_piece_workstream_current_state.mdはPCE0 stateが古いため、current entryに使用しない。

## 6. Protected invariants

### Source and meaning

- sourceはowner-authenticated saved_input_id + version／stage snapshot exact1。
- normal／pre-questionはoriginalのみ。refinedだけoriginal + supplementalを別role／別commitmentで束ねる。
- Emlis visible body、Emlis internal body、Analysis inference／routeはPiece text source exact0。
- subject、stance、object、relation、negation、uncertainty、time、condition、must-keepを変形後も保持する。
- sourceにない出来事、意志、診断、性格、原因、未来、助言を追加しない。

### Artifact identity

- canonical visible bodyはpiece_text。
- piece_text_hashは空白／改行を含むexact UTF-8 bytesから作る。
- piece_contract_version、visual_recipe_hash、template_version、export_contract_version、renderer_versionを固定する。
- preview text = saved record text = card body = renderer input = export／re-export visible body。
- 保存後のtext、format、recipeのin-place mutationは0。変更はnew record。
- image binaryはderived exportでありrecord／feed source-of-truthは0。
- layout fitまたはsafetyが成立しない場合はUNAVAILABLE、record／quota effectは0。

### Lifecycle, privacy, and access

- record lifecycleとvisibilityを混同しない。
- preview quota 0、初回record確定だけquota 1、visibility toggle／same-record re-exportはquota 0。
- privateはowner-only。owner historyとexport／re-exportは可能、Nexus／notificationは0。
- publicは全世界公開を意味せず、既存access policyで許可された他者だけが読める。
- policy外readはRED。
- external image shareはCocolon内部visibilityとは別境界。外部copyを回収できると主張しない。
- publicからprivateへ戻す時は内部feed／cacheをsource deny firstで除去する。
- deleteはCocolon内conceal／purge。外部保存／SNS copyは回収不能。

### Clean cutover

V2 activation時:

- Q&A active／selectable format 0
- legacy compatibility read adapter 0
- dual-run／coexistence renderer 0
- old preview／generation／API／RN／Nexus entry到達可能性0
- Nexus renderer exact1
- 初回V2 activation前に、旧Q&A reachability 0、明示UNAVAILABLE、quota 0、single ownerを満たすpre-admitted V2 rollback targetを別Mash判断で固定する。なければ`NO_SAFE_PIECE_V1C_FIRST_CUTOVER_STOP`
- 以後のrollbackはdeploy / git revertでlast admitted single-owner V2 versionへ戻し、old Q&Aを復活させない。generic runtime safe-disableはpublic behavior / owner exact1を別承認するまで未採用

shared tableのnon-Piece row／consumerは、exact Piece predicateとwriter／reader dependency mapなしに破壊しない。

## 7. Product quality conditions

1. Source fidelity: must-keep、relation、negation、uncertainty corruption 0。
2. Standalone comprehensibility: 画像だけで誰の何が伝わるか読める。
3. Authorship integrity: user-owned meaningであり、Emlis／Analysis voice 0。
4. Public safety without meaning erasure: unsafe material 0、generic filler 0。
5. Format fitness: semantic shapeからshort_essay／quote／declarationを選ぶ。
6. Visual readability: font、contrast、余白、clip／ellipsis 0、actual device確認。
7. Artifact identity: preview／save／export mismatch 0、version再現性。
8. User value: 保存／共有したい、他者が誤解しない、商品として成立する。Human Product Read owner。

## 8. Current gaps

現在の未完了は§33.4へ集約する。以下は9/30時点の残件であり、後続のB2-B／B3／B4／B5永続化／B6保存接続が未実装という意味には使用しない。

1. user-visible routeはold Q&Aのまま。
2. 保存原入力・保存状態から本文／recipeの内部組立と画像設定だけの変更を§20まで実装。本文に表れていない選択感情、refined補足、保存済みpreview発行、HTTP／RNは未接続。
3. canonical recipe／実測layout／Linux開発PNGは§14・16〜20で実行済み。製品native renderer／export receipt／端末保存・共有は未完了。
4. B02-Aは§4.3のとおり既存5ファイル＋6reader切替、native凍結試験1 PASSのfile-only技術受入れまで成立。live catalog／全HTTP読取／権限の全行列は未確認。
5. B02-Aの本map・Piece current entry・manifestは同じ資料更新単位で同期。保存preview・新API／RN／native renderer／実機・商品受入れは未完了であり、内部bridge成立から商品合格へ昇格しない。
6. CMEE Piece adapterとB5-B内部組立のdisabled候補はMashの継続指示で§20まで接続した。runtime activationは未承認・未実施であり、候補実装と混同しない。

CMEE Piece detailed design candidate:

[CMEE V1-C — Piece Semantic Visual Artifact 詳細設計](../designs/cmee/v1/03_piece_v1c_detailed_design.md)

このpointerはPiece V2 activation、old Q&A cutover、API／DB／RN／Nexus／renderer変更を承認しない。

## 9. History pointers

- PCE0 current inventory and owner map
- PCE1–PCE8 canonical design folders
- pce8_design_freeze_work_packages/ のimplementation index
- Cocolon_前提資料/15L_cocolon_piece_workstream_pce9a_b01_closure_20260808.md
- Git history under Cocolon_Piece/

phaseごとの新しいcurrent mapを増やさず、このfileをreplace-currentで更新する。

## 10. Map update triggers

次を変更するworkは、このfileを同じwrite unitで更新する。

- source identity／saved input handoff
- canonical piece_text／hash／visual recipe
- active format／renderer／RN／API／DB owner
- preview／record／visibility／quota／export lifecycle
- Q&A clean cutover state
- Piece V2 phase state
- CMEE connectionまたはold route retirement
- Piece／Emlis／Analysis source boundary

内部logicのみで構造が不変ならSTRUCTURE_MAP_DELTA_NONEと理由を記す。

## 11. 初期mapのverified refs（履歴）

    Cocolon main
      de9c3d985053bbaaa7fc0d396e688cc2097ece40

    mashos-api main
      a8ca4ddf7b7ae76bf7b3d73e74e3a5808d623428

    mashos-api Draft PR #2
      958c1b53f5b5894691e0b10e2d991fb8236d9f6f
      Piece paths changed: 0

次回はfresh refと実fileを再確認する。

## 12. 2026-09-21 — B8/B9開発候補と実出力

MashはProでPieceの独立部分を前倒しし、既存B8/B9に沿って「入力から本文、本文から欠けない画像」へ進めることを明示承認した。Emlisの通常文章修正は一時停止し、未適用候補と既存結果を保持する。これは実DB、公開、有効化、商品仕様削減、新native依存の包括承認ではない。既存の9/23・9/26判断点と10/10内容期限を自動延期しない。

API PR #3の実装：`b72161434086685cb13c86290a01858169d1dbcc`。親は`ebd008cad93d6f9b8b4270e28f4370e4da54551d`。新規7ファイルのみで、既存商品コード・テスト・Emlis・CMEE入口は変更していない。

| 追加path（mashos-api） | 現在の責務・状態 |
|---|---|
| `ai/services/ai_inference/piece_v2_content_policy.py` | 既存content envelopeと選択境界、既存検出器利用。完全な公開安全性判定ではない。 |
| `ai/services/ai_inference/piece_v2_generation.py` | 本人が明示した一人称の焦点文と隣接する完結文の限定整形。OFFLINE_NOT_ACCEPTED。 |
| `ai/services/ai_inference/piece_v2_visual.py` | 既存テーマ・比率・文字サイズ・版を維持したrecipe生成と照合。 |
| `ai/services/ai_inference/piece_v2_layout.py` | 実rendererの文字幅・字形境界と書記素分割を受ける純粋layout。禁則、行長調整、本文非削除。 |
| `ai/tests/piece_v2/test_b08_piece_v2_generation.py` | 公開合成入力42検査。限定本文・否定・留保・形式・source境界。 |
| `ai/tests/piece_v2/test_b09_piece_v2_visual.py` | 合成metrics34検査。実機の字形測定結果とは区別する。 |
| `scripts/piece_v2_preview_probe.py` | 開発hostの既存Pillow等で実測・描画する試作。製品のbackend/native export ownerではない。 |

既存B1検査1件と新規76件は固定Pro Python3.12.13／pytest8.4.1で全77件PASS。元B1、利用した既存contractとformatterは現行GitHub blobと一致する。一式は旧runtime snapshotを含むため、全repositoryの現行checkout・全体回帰が成立したとはしない。初期の新規検査fixture不備と途中試行は非公開原物へ保持した。

開発hostでは合成4入力の本文を通して4:5／9:16の計8 PNGを出力し、本文の完全再構成と実描画の字形範囲を照合、画像を目視確認した。表示だけの模範文ではなくコード出力であるが、8件の商品合格やnative実装完了ではない。Linuxのfont/metricsをiOS/Androidの証明へ転用しない。依存追加・font配布は0。

**未完了：** 本文は明示一人称の限定構文だけで、汎用文章生成ではない。CMEEのPiece consumer、意味planからの文章化、B5の認証済み保存source取得、refined補足、共有向け意味保持変換、実アプリpreview／保存／履歴／native画像保存・共有は未接続。B8/B9完了・商品PASS・全体進捗増へ換算しない。次は個別の語句を追加し続けるのでなく、既存CMEEの意味・Piece intentから本文へ接続する未完了を扱い、今回のrecipe/layoutをその同じ本文に使用する。

RN_FIRST／device-gatedの画像owner判断を維持し、開発用PNGスクリプトを製品rendererへ昇格しない。実機依存や商品契約変更が必要になった箇所だけ、具体的差分を示して別判断とする。Draft／default OFF、merge・deploy・実DB・実機・実課金・外部生成AIなし。非公開の入力・実本文・原物識別子は公開記録へ転記しない。

## 13. 2026-09-21 — 中断後の継続：共有meaning blockによる限定段落編成

API PR #3の実装は `d27b4fe5310c95c463b6ddd2beb336d7f6cb0ccc`、親は `a4ec35dabcabf4de3f80f4cc88f3a5bb3f91ec54`。中断時点で実装4ファイルの反映は済んでおり、再開時のfresh HEADも同じだった。再実装せず、この実装を復元・照合して検証と本mapの同期を継続した。親の連絡先境界修正と時刻に依存しない開発PNG出力も保持する。

| path（mashos-api） | 責務・接点 |
|---|---|
| `ai/services/ai_inference/piece_v2_expression.py`（新規） | 既存 `emlis_ai_input_meaning_block_service.build_input_meaning_blocks` のsource-order blockを参照し、独立した末尾の明示一人称の意向と、それ以前の文を二段落へ編成する限定処理。共有側のsummary・推測relation・重複除去結果を本文にしない。 |
| `ai/services/ai_inference/piece_v2_generation.py`（変更） | 従来の焦点構文を維持し、対象外の場合に上記の限定段落編成を呼ぶ。形式・プラン・source owner/stage・本文hashの既存境界を通して既存B9へ渡す。 |
| `ai/tests/piece_v2/test_b08_piece_v2_expression.py`（新規） | 32の公開合成検査。全context保持、否定・留保・条件、unsupportedな参照依存、形式・プラン・source境界を検査する。 |
| `scripts/piece_v2_preview_probe.py`（変更） | 従来4入力を保持し、新しい段落編成の合成4入力を追加する。描画処理・依存・font配布・製品rendererの責務は変えない。 |

既存meaning block serviceと `emlis_ai_types.py` は無変更。`InputMeaningBlock` のcompatibility roleと順番を用いた限定接続であり、CMEEの `SourceBoundMeaningGraph`／`ArtifactPlan`／Piece consumerの本接続ではない。末尾以外の意向や解決していない照応を一般に扱えるとはしない。入力の文を削らず、文内の条件・否定・時点を保持して段落を編成する。

再開後の実行結果：固定Python3.12.13／pytest8.4.1／46依存と既存OSネットワーク拒否を使用し、対象5検査ファイルは **112 PASS／0 FAIL／0 ERROR／0 SKIP**。既存80検査の本文は無変更、新規32検査を含む。B02 DB検査・全API・Emlis全回帰を含めた件数ではない。

同じ開発font/metricsで合成8入力から16 PNGを実出力した。全8本文と画像を確認し、各画像の本文ブロック完全再構成と実描画の字形領域内収容を検査した。従来4入力の8画像は、保存済み親版と本文・recipe・layout・復号画素・PNG bytesが全件一致した。新しい4入力の8画像は限定段落編成から生成したもので、nativeの実機合格ではない。

**残件：** CMEEの意味graph／Piece intent／ArtifactPlanからの本文生成、共有向け意味保持変換、B5の認証済み保存入力取得、refined補足、RN preview／保存／履歴／native画像保存・共有。限定的な段落の並べ替えを汎用文章生成やB8/B9全体完了へ換算しない。次の主対象はCMEEから本文への未接続であり、末尾の言い回しや単語条件を増やすループにしない。

`STRUCTURE_MAP_DELTA_UPDATED`：上記の新しいPiece段落編成ownerと共有meaning blockへの参照を本mapへ追加した。既存全体図・RN/API/保存/Nexusの所有者は変更しない。Emlis文面修正・未適用候補・既存失敗は今回変更しない。Draft／NOT_CLEAR／default OFF、全体45%・商品0/3、9/23・9/26・10/10の判断日を維持する。merge・Ready・deploy・実DB・実機・実課金・新native依存・外部生成AIは実施していない。

## 14. 2026-09-21 — CMEE Piece consumerからcanonical本文・既存B9への接続

API PR #3の実装は `a07cdc11e30fd48f9a8d4495c868f17f7addc5fe`、親は `d27b4fe5310c95c463b6ddd2beb336d7f6cb0ccc`。変更は下記6ファイルに限定した。GitHubへ同一commitで反映し、PR branchから6ファイルを再取得した際のblob SHAが検証済みローカル全文のGit blob SHAと全件一致した。§12・§13は各時点の履歴であり、現在のdisabled候補の接続先は本節を優先する。

| path（mashos-api） | 現在の責務・接点 |
|---|---|
| `ai/services/ai_inference/cocolon_meaning_experience_engine/piece_source.py`（新規） | Piece original snapshotを既存CMEEのSourceEnvelope／EvidenceRef／GroundedMeaningGraphへ束ねる。原文の全完結文・重複・scalar/UTF-8範囲と保存入力ID・版・owner照合を保持する。共有meaning blockは暫定roleだけに利用し、summary・推測relationを本文にしない。 |
| `ai/services/ai_inference/cocolon_meaning_experience_engine/piece_v1c.py`（新規） | Piece専用request／intent／ArtifactPlan／artifact／outcome。source graphから本文を生成し、明示された人名と関係の対応だけを共有向けに抽象化する。本文・block・hash・形式は既存B8契約へ返す。 |
| `ai/services/ai_inference/cocolon_meaning_experience_engine/engine.py`（変更） | 型付きPiece requestをPiece consumerへdispatch。既存Emlis request、thread、元本文生成、更新checkpointの処理は保持する。 |
| `ai/services/ai_inference/piece_v2_generation.py`（変更） | 既存B8の呼出形とsnapshot／文法ownerを維持し、本文生成は実CMEE呼出とPiece artifactの取得へ置換。旧段落compilerを包んで返す経路ではない。 |
| `ai/tests/piece_v2/test_b08_cmee_piece_consumer.py`（新規） | 34の合成検査。実CMEE入口、旧author・Emlis本文を呼ばないこと、source/planの対応、限定的な人名抽象化、否定・条件・後続留保、同じ本文の既存B9渡しを検査する。 |
| `scripts/piece_v2_preview_probe.py`（変更） | 旧8入力を保持し、単独・冒頭・途中の意向と明示人名関係の6合成入力を追加。既存描画処理・依存・fontを変えず、接続済み範囲と非完成の範囲をreportへ分ける。 |

### 14.1 今回つながった経路と本文の差

    disabled B8 generate_piece_candidate
      -> MeaningExperienceEngine.generate(PieceGenerationRequest)
      -> Piece original SourceEnvelope + existing GroundedMeaningGraph
      -> PieceArtifactIntent / PieceArtifactPlan
      -> source-bound Piece author + explicit-role publicization
      -> PieceArtifact / canonical content_payload / piece_text / hash
      -> existing B9 recipe / measured layout / development PNG probe

Emlisのsource adapterやEmlis artifactを通してから本文を取り出す構造ではない。旧 `compile_piece_expression_plan` を呼ばなくても生成することを検査した。旧末尾意向経路のほか、認めた単独・冒頭・途中の一人称意向を扱い、後続の未決定・留保を意向と同じ読み取りgroupへ保持する。宣言形式へ昇格させるために留保を落とさない。

共有向け変換は、原文に明示された「関係の人名さん」と、その対応が一意な同名参照の限定範囲である。原文の関係語を残し、人名を外す。誰との関係かを推測しない。同じ関係に別人がいる場合、同名の関係が衝突する場合、名前自体が話題の対象であると検出した場合は拒否する。過去の否定、条件付きの意向、現在の未決定を保持した実本文を確認した。

### 14.2 実行・読取範囲

固定portable Python3.12.13／pytest8.4.1／既存46依存、既存OSネットワーク拒否で、対象6検査ファイルは **146 PASS／0 FAIL／0 ERROR／0 SKIP**。旧5ファイル・112検査のbytesは変更していない。追加34検査を含む。既存Pydantic deprecation warningが1件ある。途中の検査では既存B01 loaderのexception class再読込との不一致を検出し、既存content ownerと同じValueError境界へ修正した後に全件成功した。

14の合成入力を固定Pythonと開発PNG hostの両方で生成し、canonical candidate全体が14/14一致した。開発hostでは4:5／9:16の28 PNGを生成。全原文・全本文を読み、28画像を目視確認し、本文block完全再構成と実描画字形の収容を確認した。旧8入力の16件は、保存済み親版と全record・recipe・layout・復号画素・PNG bytesが一致した。新規6入力についても原文にない出来事・気持ち・原因・助言を付加していないことと、限定変換の実本文を読んだ。

実行した検査は `ai/tests/piece_v2/` の `test_b01_piece_v2_contract_red.py`、`test_b08_piece_v2_generation.py`、`test_b08_piece_v2_expression.py`、`test_b08_source_contact_boundary.py`、`test_b09_piece_v2_visual.py`、`test_b08_cmee_piece_consumer.py`。既存Actions artifact `10381446286` の固定runtimeを継承した。runtime元snapshot全体をcurrent checkoutと呼ばず、現行Piece経路と無変更の共有依存を照合した対象検証である。B02 DB検査・全API・Emlis全文回帰・実機検証の成功数へ足さない。Emlis入口のdispatch保持検査もEmlis商品品質の全回帰を代替しない。

### 14.3 完成扱いにしない範囲と次の接続

**CMEEのPiece入口・source graph・専用plan・本文結果を既存B9へつなぐdisabledコード経路は成立したが、汎用の意味理解／文章生成とB8/B9全体は未完了。** 今回のgraphは原文の完結文単位とSOURCE_ORDERであり、述語・項・因果・照応・時点作用域を一般に解析する完成版ではない。段落計画も既存の限定文法と暫定roleを用いる。これを完全なSourceBoundMeaningGraph推論や、自然な文章の汎用生成へ換算しない。人名形式・関係語の適用範囲も限定され、あらゆる個人情報を処理できる公開安全性の完成版ではない。

B5の認証済み保存入力取得、original/refined補足、実アプリpreview・保存・履歴・native画像書出し／共有は未接続。snapshotのowner照合は認証ではない。Linux開発PNGを製品rendererへ昇格せず、RN_FIRST／device-gatedを維持する。次はこの接続済みconsumer上で未解釈の意味と共有向け変換を進め、個別文末条件の追加や別の独立試作を本接続の代用にしない。

`STRUCTURE_MAP_DELTA_UPDATED`。既存のRN／API公開契約／DB／保存／Nexus ownerは変更しない。Emlis通常文面・未適用候補・既存失敗は別作業のまま。Draft／NOT_CLEAR／default OFF、全体45%・商品0/3、9/23・9/26・10/10判断日を維持する。merge・Ready・deploy・実DB・実機・実課金・新native依存・外部生成AIは実施していない。公開記録へ利用者の私的入力・出力・識別子、runtimeやfontを追加しない。


## 15. 2026-09-26 — B5-A保存原入力の取得・版照合（ローカル検証済み／GitHub未反映）

本節は前回のローカル検証・未反映時点の履歴。続くGitHub反映と両記述欄の接続は§16を参照する。

### 15.1 作業の位置づけと差分

9/26週末議事録§5.4・§5.9で採用された「保存原入力→既存生成→プレビュー」を次の主対象とし、その最初の取得部分を実装した。基準はAPI PR #3 `5887cecd852a475f84d51b10d2f6a73aea46d5b5`とCocolon PR #30 `38a2ae8609dac4407e57da9ab2a10886c9338a5d`。前者の既存Piece source／writer／B9と既存検査は無変更である。

本節と下記2ファイルは `LOCAL_TESTED_UNPUBLISHED_CANDIDATE`。本sessionで公開されたGitHub操作はread-onlyで、PRへの追加commitは0。保存された変更差分を再開に使い、反映済みの§14や前回の修正と混同しない。反映を行う実行ではfresh HEAD・差分を照合し、同じ実装と本mapを反映・再取得した事実に合わせて本節の公開状態を更新する。

| repository / path | 今回の責務・接点 |
|---|---|
| mashos-api: `ai/services/ai_inference/piece_v2_source_adapter.py`（新規） | 既存bearer verifierで得たownerを、既存 `EmlisThreadStore.read` / `emlis_thread_read`へ渡す。保存原入力の全欄を分離して保持し、既存input-bundleのidentityと、空白・nullを含む原保存値のidentityを区別する。再使用前の再認証・再取得・版照合を行う。 |
| mashos-api: `ai/tests/piece_v2/test_b05a_piece_v2_source_adapter.py`（新規） | 原入力・認証・版・失敗時非提供の64検査。うち12件は既存Q2 PostgreSQL WASM bridgeでrepository上の既存SQLを実行する。 |
| Cocolon: `Cocolon_前提資料/current_structure/02_piece_current_structure.md`（本file） | 反映済み経路と、この未反映取得候補、次の未接続箇所を分離する。新しいcurrent mapは作らない。 |

GPT-6 Astra Pro / CHAT_PRO_OK / Rule18§0・§11.3 / Pro single execution owner。現行のPiece限定分担内の作業であり、Emlisや共有契約の実装変更を含めない。

### 15.2 取得で保持するものと、生成へ渡していないもの

    authorization header
      -> existing _require_user_id / verified owner
      -> existing owner-scoped saved-original RPC
      -> live saved original + current retention / tier
      -> immutable PieceSavedOriginal (private)
      -> revalidation before later operation (same input, current owner/access, exact revision)

取得する原保存値は、`id`、`created_at`、`memo`、`memo_action`、`category`、`emotions`、`emotion_details`。考え・行動・選択感情・強度・分類を一つの文章へ潰さず、元のnullや空白も原保存snapshotへ保持する。正規化用copyは既存 `emlis_ai_current_input_bundle` を使い、保存時刻の正規化は現行保存入力request ownerと一致させる。input-bundle commitmentは既存NLSのNFC／LF規則を使用し、Pieceの本文hashへすり替えない。原保存値の別commitmentで、正規化後に同じでも原欄が編集された場合を検出する。

RPCが返すthread／eventsの本文、Emlisの観測文、回答・補足は原入力へ入れない。取得に成功しただけでnormal／pre-question／refined stageやterminal eligibilityを発行しない。Emlis threadがまだない入力も原入力としてreadできることは、Piece生成を許可したこととは別である。

別owner・削除済み・保存期間外はsourceとして返さない。入力の欄・記録時刻・tierが変われば、以前の取得物をそのまま再利用しない。通信・認証・保存読取の失敗ではraw診断・token・本文を例外へ転載せず、既存Piece error codeだけを返す。`PieceSavedOriginal`はprivate内部型でありpublic DTOではない。今の再取得はその瞬間の確認で、後続のpreview／saveまでを跨ぐtransactionや永続的な閲覧権限ではない。

### 15.3 実行した検証と限界

同一の最終追加test bytesを修正前後に実行し、未実装時64 FAILから実装後64 PASSを確認した。既存69ファイル／5,090件は前後とも4,957 PASS／133 FAIL。統合70ファイル／5,154件は5,021 PASS／133 FAIL、ERROR／SKIP0。既存全検査のbytes、status、失敗本文は不変（実行時間を比較対象から外し、tree絶対pathとPython object addressだけ正規化）。133件を解消済み・無害と判定したものではない。

固定runtimeはPython3.12.13／pytest8.4.1／既存46依存・OSネットワーク拒否。runtime元の旧snapshotと、GitHub identityを照合した現在の関連overlayによる対象検証であり、全current repository／全Emlis／CIの合格ではない。既存の原入力read SQLをPGlite0.5.8で実行し、owner／削除／retention／変更／DB role拒否を検証した。bearer構文の実処理は使い、remote token lookupは合成値へ差し替えている。実Supabase認証や実DBの原入力取得は実行していない。

途中で現行保存入力requestとの時刻・NFC／LF hash一致を追加検証し、不一致のREDを保存して修正した。初期試行・中断ログも保持し、最終XMLや成功結果へ置き換えて消していない。前回保存の2,323要求と開発PNGは今回再実行しておらず、新しいPiece本文・画像・画面出力を得たとはしない。

### 15.4 次の未接続箇所と環境

本候補はB5-Aの原入力取得sliceであって、B5-A／PCE8-U01全体完了ではない。stage snapshot、Emlis terminal control identity、許可されたsupplemental sourceとのhandoffは未成立として保持する。現在のCMEE Piece入口は単一 `original_text` を受けるため、次は原入力のthought／action／emotion等の区別を失わない投影と既存source／planへの接続を扱う。memoだけを渡して全原入力が接続されたとしない。B5-B preview API、既存RN画面、保存・履歴・native画像保存／共有は続く未完了である。既存の必要承認を超える契約・公開境界・実環境操作は自動実行しない。

接続先のpublic schemaのtable一覧を読み取り専用で確認したところ、既存Q2 readが参照する `emlis_input_threads` と `emlis_thread_events` は返された一覧になかった。RPCそのものの存在・定義は今回の利用可能操作では確認していない。対象が承認済み開発環境であることも未確定であり、実接続確認の前提は未充足。migration・table作成・実ユーザー入力read・DB更新は行っていない。このmetadata確認を、実認証・保存原入力→プレビューの成功へ換算しない。

`STRUCTURE_MAP_DELTA_UPDATED_LOCAL_ONLY`。production route登録、旧Q&A到達性、API／DB／RN／quota／record／visibility／renderer／Emlis／Analysis ownerは無変更。Draft／NOT_CLEAR／default OFF、商品受入未成立を維持する。GitHub反映、merge、Ready、deploy、有効化、新依存、実課金、実機、外部生成AIは今回行っていない。


## 16. 2026-09-26 — 保存原入力の両記述欄から既存CMEEへの開発用接続

最新週末議事録の§5.4・§5.9で採用された保存原入力→生成→プレビューのうち、生成前の欄別接続を進めた。前回の取得sliceを作り直さず、API PR #3へ下記6ファイルを同一commitで反映した。親 `5887cecd852a475f84d51b10d2f6a73aea46d5b5`、実装 `dc6e9900f5fb8a7002eb88322c8e776bbed7647a`、tree `0daeb040d71a1d0344c12d073ee57b00507a9f97`。全6作成blobと反映後のbranch読取が、検証済み全文のGit blob identityと一致した。Cocolon側は本mapの同期だけで、画面・API登録は変更しない。

| path（mashos-api） | 責務・変更 |
|---|---|
| `ai/services/ai_inference/piece_v2_source_adapter.py` | 前回の本人限定原入力取得・再照合を継承。両記述欄のsnapshot投影と、取得→既存CMEE→再照合の開発用呼出しを追加。公開routeやstage権限を発行しない。 |
| `ai/tests/piece_v2/test_b05a_piece_v2_source_adapter.py` | 前回の64検査をbyte不変で反映。既存Q2 SQLによる12検査を含む。 |
| `ai/services/ai_inference/piece_v2_generation.py` | 既存private snapshotにoptionalな原保存JSONを保持。旧単一text呼出しのdefaultは不変。 |
| `ai/services/ai_inference/cocolon_meaning_experience_engine/piece_source.py` | 両記述欄を別出典へ対応付け、元欄に対するscalar座標とenvelope内UTF-8座標を保持。原保存値全体をidentityへbindし、選択感情の未対応を明示する。 |
| `ai/services/ai_inference/cocolon_meaning_experience_engine/piece_v1c.py` | 欄別出典をplan／realizationで照合。考え→行動の欄順と欄間段落を保持し、行動欄の意向の前置きや欄を跨ぐ主題省略を行わない。 |
| `ai/tests/piece_v2/test_b05a_piece_saved_original_generation.py` | 今回の44検査。実CMEE／B9、欄・版・文字座標・欠落・再照合・未対応拒否、既存SQLから生成までの4検査を含む。 |

### 16.1 成立した接続と範囲

    development caller / explicit offline source_stage
      -> existing bearer verifier and owner-scoped original read
      -> immutable complete saved original
      -> memo and memo_action field projection
      -> existing CMEE Piece source / intent / ArtifactPlan / canonical body
      -> owner / liveness / retention / exact revision / tier revalidation
      -> development candidate; existing B9 can consume that same body

原文にない接続詞・気持ち・因果・日付・決意を追加しない。欄順を出来事の時系列や因果と同一視しない。片方が空欄なら実際に書かれた側の出典を使い、途中で終わった欄を別欄につないで完結した文章に見せない。両欄の重複も、出典を失わせるために消さない。元欄の空白・null・分類・記録時刻をprivate recordへ保ち、分類や記録日時を勝手な本文説明へ変換しない。

**選択された感情と強度の意味処理は未接続。** `emotions` または `emotion_details` に内容がある新saved-field経路は、`saved_emotion_meaning_not_yet_supported` でUNAVAILABLEにする。考え欄だけで成功にしたり、感情labelから意志を捏造したりしない。これは不足の明示であり、当該入力の商品対応を完成したという意味ではない。

**source_stageは開発呼出側が明示した値であり、実際のEmlis terminal／stageの検証ではない。** normal／pre-questionの候補だけを扱い、refinedと補足は未接続。保存IDが読めたことをterminal success、生成適格、公開previewの許可へ読み替えない。後続のB5-A handoff／B5-Bが既存契約に沿って解決する必要がある。

### 16.2 実行・出力確認

前回分を含む既存70ファイル／5,154件は前後とも **5,021 PASS／133 FAIL**。今回の同一最終44検査は **44 FAIL→44 PASS**。統合71ファイル／5,198件は **5,065 PASS／133 FAIL／ERROR0／SKIP0**。旧70ファイルのbytes、全5,154件の成否と失敗本文は不変（tree絶対pathとPython object addressだけ正規化）。旧期待値更新、除外、xfail、閾値変更は0。全成功や133件の解消とはしない。

今回の44件中4件は、既存Q2 SQL／PGliteを用いた保存原入力read→実CMEE→再照合を実行した。前回のSQL12件も同じ統合検査へ含む。remote token照合は模擬、DBは既存の検証用WASMであり、実Supabase・本番・端末ではない。Emlis thread／eventの新規保存が0であることも検証した。

固定Python3.12.13／pytest8.4.1／既存46依存／OSネットワーク拒否を継承し、元archiveと18,548 checksumを再照合した。旧runtime snapshot＋現在の関連overlayの対象検証で、全repo／全Emlis／GitHub CIの合格を主張しない。初期40検査の結果、44検査初回実行の時間切れ、新規検査の冗長な原文一致assert修正を別記録へ保持し、最終44件のRED／GREENへ混ぜない。

新規検査で記録した46回のengine呼出し（同一recordを除く29件）の原入力と実本文・拒否結果を読んだ。内部で本文生成後に再照合で返却を拒否した試行も含み、46件を最終返却成功数にしない。旧2,323要求の再実行は行わず、無変更の既存source／test結果から継承する。文章全般の自然さ、重複解消、汎用理解の合格ではない。

実engine出力を固定した4候補から、無変更の開発renderer／B9で4:5と9:16の8 PNGを作成。本文blockの完全再構成、実測字形の収容、8画像の目視を確認した。開発hostで別の生成成功を捏造せず、固定Pythonの実候補をrenderer入力として使用した。font配布・新依存・native renderer昇格は0。商品受入れ・実アプリpreview／save／shareの合格ではない。

### 16.3 次の未完了と保持境界

残る直接接続は、選択感情／強度の意味処理と、実保存状態にboundされたstage／terminal control handoff、それを用いるpreview API／RNである。取得と本接続は再実装しない。refined補足、保存・履歴・同一本文再表示、native画像保存・共有は既存必須残件として維持する。公開API／DB／共有契約や実環境変更が必要な箇所は別の承認境界を守る。

§15.4の接続先DB metadataは前回確認の履歴であり、今回再照会していない。参照テーブル不足、RPC定義・開発環境の未確認を解消済みにしない。実Supabase認証・実入力read・migration・実機は行っていない。

`STRUCTURE_MAP_DELTA_UPDATED`。GitHubのコード反映と、このmap更新は実施するが、Draft／NOT_CLEAR／default OFF／正式商品0/3を維持する。全体48%は最新議事録の管理評価を継承し、今回の検査件数や文書更新で加点しない。Emlis／Analysis／共有契約／旧検査／公開API／RN／DB／record／quota／visibility／native renderer／依存／merge／Ready／deploy／有効化は変更0。automatic_progression=false。


## 17. 2026-09-26 — 保存状態からのPiece本文と、明示された選択感情の対応付け

9/26議事録§5.4・§5.9の保存原入力→生成→プレビューを継続した。再開時、API PR #3は添付checkpointの `dc6e990` から `33e1a8e0c8d7cb27aa78a53d31894a3d6865c793` へ進んでいた。後者の保存状態handoffと追加61検査は継承し、重複実装せず再取得して照合した。本単位の新しい実装は `ef60a4f4a2551bd5d26c21aacc5698f5dd338b86`、親 `33e1a8e0c8d7cb27aa78a53d31894a3d6865c793`、tree `d74f583dc831e7fe9f767f2d354b9648a95f71cf`。GPT-6 Astra Pro／CHAT_PRO_OK／Rule18§0・§11.3、Pro単一実行担当。

### 17.1 既存経路と今回の差分

| path（mashos-api） | 扱いと責務 |
|---|---|
| `ai/services/ai_inference/piece_v2_source_adapter.py` | 先行33e1a8eを無変更で継承。保存済みINITIAL観測・同じ試行の完了・原入力版・現行利用条件から、回答前のoriginal-only normal／pre-questionを判定し、本文生成後に再照合する。呼出側のstageやeligible指定を権限にしない。 |
| `ai/tests/piece_v2/test_b05a_piece_saved_state_handoff.py` | 先行61検査をbyte不変で継承。実SQL／Emlisで保存したpre-question・未回答skip／stopの状態判定と、未対応本文の拒否を含む。 |
| `ai/services/ai_inference/cocolon_meaning_experience_engine/piece_source.py` | 今回変更。全原保存値を保持し、選択欄のfield／indexと、本人が書いた感情のnode／evidenceを対応付ける。既存の欄別再導出をplan／realizationまで使う。 |
| `ai/tests/piece_v2/test_b05a_piece_selected_feeling_binding.py` | 今回追加66検査。意味の一致・不一致、主体・程度・否定・過去・留保、複数選択、改変拒否、実SQL保存結果から本文までの到達と生成中の変更拒否。 |

Cocolon側は本map一つを同期する。全体地図01／01A／01B／01Cの同一blobと全377の役割行、最新議事録、対象実ファイルを確認した。System Context prepareは継承snapshotの参照不一致で完了していないため、既存規定の原典直接読取りを用いた。全current repositoryの監査やSystem Contextの完了とはしない。

### 17.2 選択感情の意味を本文へ欠落させない限定接続

    saved original + current INITIAL observation/control
      -> original-only saved-state handoff
      -> complete memo / memo_action source graph
      -> each selected feeling and specified strength bound to an explicit self proposition
      -> existing ArtifactPlan / canonical body
      -> saved source / state / access revalidation
      -> disabled candidate / unchanged B9

既存の感情集合・強度正規化をread-onlyで再利用する。対象は、本人が現在の感情を肯定形で明記した完結文と、そこに明示された程度が選択内容を覆う場合だけ。raw選択値、別欄、空白、null、版は既存snapshotに保持し、選択情報を削ってtext-only成功にしない。タグと詳細の両方がある場合、選択順も一致させる。

感情名だけから原因・意志・行動を追加しない。選択強度が未指定なら程度を補わない。既存の強度aliasを正規化してもraw値と本文は変えない。自己理解は入力modeとして保持し、感情を捏造しない。否定・過去・可能性・条件・他者・伝聞や、複数候補・不一致・本文で表現されていない感情は、当該対応付けの根拠にせずUNAVAILABLEを維持する。これは感情の汎用文章化の完成ではない。

本人の感情文そのものは、既存の原文保持処理で本文へ残す。選択欄に合わせて書き足した文章ではない。価値観・意向は既存作者が別に解釈し、感情だけで意志を作らない。本文の自然さや共有価値全般を、この対応検査だけで合格にしない。

### 17.3 実際に到達した範囲と検証

既存Q2 SQLとEmlisThreadService／CMEEを用いて検証用保存入力のINITIAL結果を作成し、その実保存結果のnormal_observation identityを既存adapterから受け取り、Pieceのcanonical本文まで通した。原入力の感情・強度と意向を保持した実本文を確認した。生成途中に選択強度を編集する対になる検査では、内部生成後でも返却前の再照合で候補を拒否した。Piece呼出しによるEmlis再生成、保存thread／event変更、record／quota消費は0。

認証サーバーへの照合は模擬、SQL実行は既存PGlite／WASM。実Supabaseの原入力取得・実認証・実API・実画面の一往復ではない。先行33e1a8eの合成controlによる本文成功だけを実保存状態からの成功へ換算せず、今回のSQL結果を分離した。

最終の同一新66検査は、変更前45 FAIL／21 PASSから、変更後66 PASS。既存71ファイル／5,198件の成否と133失敗の詳細は不変（実行時間・runtime絶対path・Python object addressのみ比較から除外）。先行の保存状態61検査も全PASS。公開するexact blobで再実行した統合73ファイル／5,325件は **5,192 PASS／133 FAIL／0 ERROR／0 SKIP**。旧検査の変更・除外・xfail・品質閾値変更は0。全件GREENではない。

途中のSQL探索で確認した既存上流の未提供・強度未指定の拒否、新規検査の引数／recipe key誤り、最初の実行起動失敗は、それぞれの原記録へ保持した。旧検査を変更して解消したものではない。公開用転記で既存commentの英語冠詞のみ2byteが変わったため、AST一致を確認したうえで、その公開exact bytesで上記統合検査を完走した。途中結果を最終分母へ足さない。

固定Python3.12.13／pytest8.4.1／既存46依存／OSネットワーク拒否、元archiveのZIP／TAR／全18,548 checksumを照合した継承runtimeを使用。現在の関連overlayを載せた対象検証であり、全repo・全Emlis・GitHub CIの合格ではない。旧2,323要求の再実行は今回行っていない。

実engineの2候補を固定入力として、無変更の開発B9 rendererで4:5／9:16の4 PNGを作成。本文block完全再構成と実測字形収容を検査し、4画像を目視確認した。開発hostの別生成成功、端末rendererの受入れ、商品合格とはしない。font／runtime本体の配布、新依存は0。

### 17.4 次の位置と保持する未完了

取得、両記述欄投影、保存状態handoff、今回の明示感情対応を作り直さない。次は採用済みの保存原入力→プレビューに向け、対応する入力をB5-Bと既存RNへ返す残差を扱う。既存の公開API／共有契約／実環境の承認境界を越える差分は、具体化して別判断とする。未対応の選択感情、許可されたrefined補足、保存・履歴・同一本文再表示・native書出し共有は引き続き必須残件である。

§15.4の接続先metadataは履歴のまま。今回の再照会・実ユーザー入力read・実DB書込み・migration・実機は0。開発環境／RPC／必要tableの未確認を、この検証用SQL成功で解消済みにしない。

`STRUCTURE_MAP_DELTA_UPDATED`。primary outcomeはTECHNICAL_CREDIT、正式商品受入れは未成立。Draft／NOT_CLEAR／default OFF／商品0/3、最新議事録の全体管理48%を継承し、今回の検査件数で加点しない。Emlis／Analysis／共有契約／旧検査／公開API／RN／実DB／record／quota／visibility／native renderer／依存／merge／Ready／deploy／有効化は変更0。automatic_progression=false。


## 18. 2026-09-26 — 自己理解の単独選択を保持した本文生成と中断後の実検証

9/26議事録§5.4・§5.9の保存原入力→生成→プレビューの継続単位。中断前のAPI実装 `be889185be019010b14ed28f68e96e5c82b71333`（親 `ef60a4f4a2551bd5d26c21aacc5698f5dd338b86`）は反映済みで、再開時に同じbranch headと対象blobを取得した。コードを二重適用せず、残っていた実engine検証、既存検査の前後比較、実本文・開発画像の確認と本map同期を完了した。GPT-6 Astra Pro／CHAT_PRO_OK／Rule18§0・§11.3、Pro単一実行担当。

### 18.1 原入力modeと本文の責務

変更した商品コードは `ai/services/ai_inference/cocolon_meaning_experience_engine/piece_source.py` の17行追加だけ。blobは `cd5bcc1fc9796cc7e7a8eec62bb88392944bd65f`。新規 `ai/tests/piece_v2/test_b05a_piece_self_insight_mode.py` はblob `ee8848e798c41badca67659660dedf6e9ea00793`、61単体＋7実engineの68検査である。

現行 `screens/InputScreen.js` は自己理解を単独選択し、強度UIを表示しないまま `medium` を送る。これを感情の強さや「自己理解できた」という命題へ変換しない。自己理解だけの選択と、強度未指定・空文字・現行UIのexact `medium` に限り、原保存JSONとそのidentityへ保持したまま、感情nodeを作らず既存本文生成へ進める。

11/4候補では、自己理解を単独で選んだ保存済み入力で、すべての文に対象と丁寧体過去の動作が明示されている場合にも、書かれたままのPieceを許可する。モードが本文の感情や評価を補うことはない。

混在、重複、余分なkey、別の強度や未証明のaliasは拒否する。通常感情に必要な本人記述・程度・主体・時点の照合は変更しない。既存の保存状態handoff、両記述欄の出典、planと本文の再照合も継承する。source選択を消して成功にする処理や、意味・品質条件の緩和ではない。

### 18.2 今回実行した検証と分母

中断前commit messageの「7実engine検査は未実行」は当時の事実として保持し、この再開で実行した結果を追加する。撤回済みの旧「追加56件成功」は根拠にも分母にも使用していない。

| 今回の実行集合 | 変更前 | 変更後 |
|---|---:|---:|
| 同じ新規68検査 | 54 PASS／14 FAIL | 68 PASS／0 FAIL |
| 既存5,264検査 | 5,131 PASS／133 FAIL | 5,131 PASS／133 FAIL |
| 変更後統合73ファイル／5,332検査 | — | 5,199 PASS／133 FAIL／0 ERROR／0 SKIP |

既存5,264は§16の71ファイル5,198件と§17の選択感情66件。同じ5,264件のnode ID・成否・失敗詳細に差分0。比較の正規化はbaseline/work絶対pathとPython object addressだけで、旧test bytes・期待・除外・xfail・閾値変更は0。133失敗は未解消のまま保持する。

**§17の保存状態handoff61検査は今回は再実行していない。** 先行記録を継承するだけで、今回の分母5,332へ加算しない。選択感情66検査は、実Q2 SQL／PGlite／Emlis保存状態から本文への2検査を含め全PASS。一方、新規の自己理解7実engine検査は合成した保存snapshotからの実CMEE呼出しであり、自己理解の実SQL保存状態・実認証・実アプリ往復の成功へ読み替えない。

既存Actions artifact `MassyuRed/Cocolon:10679104273` のruntimeを取得した。ZIP SHA256 `3f3d9c30ec9ec7164bc93caa09021cbe2dbce011e45cc12b7de496349df16b9d`、TAR SHA256 `80217818d8693789f7f9b1ee44f0427a477f380d2cedc8e9894f9389e9f54485`、全18,548 checksumを照合。固定Python3.12.13／pytest8.4.1／既存46依存とOSネットワーク拒否を使った。旧snapshotにGitHub同一性を確認した関連overlayを載せる対象検証であり、全current repository・全Emlis・CIの合格ではない。環境再構築・新依存追加は0。

### 18.3 本文と開発画像の実物

同じ考え・行動欄を持つ7種類の保存形式で、変更前は全て選択情報未対応、変更後は全て実engineの本文生成まで到達した。全原入力・全本文を確認し、本人の意向と後続の未決定を保持した。同じ本文を使う保存形式差の確認であり、7種類の異なる意味を扱えるという主張ではない。modeを持たない同じ記述の本文との一致、元JSON保持、出典欄、identity差、snapshot差替え拒否も実engine検査で確認した。

固定runtimeが返した候補exact1を無変更の既存B9 recipe／layout／開発描画へ渡し、4:5・9:16の2 PNGを作成。本文block完全再構成、実測字形収容、2画像の目視を確認した。hostで別の本文生成をした結果ではない。Linux開発画像はnative renderer、端末プレビュー・保存・共有、正式Product Readの合格ではない。font・runtime本体の配布は0。

### 18.4 次の位置と維持する境界

取得・欄別投影・保存状態判定・選択感情対応・今回の自己理解modeを再実装しない。次は採用済みの保存原入力→プレビューに沿って、対応入力をB5-Bと既存RNへ返す残差を扱う。公開API・共有契約・対象環境など既存承認を超える変更は別判断とする。未対応の通常感情、許可されたrefined補足、保存・履歴・同一本文再表示・native保存共有は必須残件のまま。

全体地図01／01A／01B／01Cの既知の同一blob、全ファイル地図の役割path、最新議事録、対象の実sourceを照合した。歴史的役割地図の確認を全current source監査へ換算しない。本mapだけを同期し、旧§12〜17は履歴として保持する。

`STRUCTURE_MAP_DELTA_UPDATED`。本単位は限定入力の本文提供を改善した技術結果であり、正式商品受入れではない。Draft／NOT_CLEAR／default OFF／商品0/3、全体管理48%を維持。今回の再開でAPI製品コードの追加変更は0。Emlis／Analysis／公開API／RN／実DB／record／quota／visibility／native renderer／依存／merge／Ready／deploy／有効化への変更も0。automatic_progression=false。


## 19. 2026-09-26 — 保存原入力から本文・画像設定の内部組立（前回の反映状態）

前回実装 `57df8fc3f2c331470f7b8a448579a82886e6361b` は `ai/services/ai_inference/piece_v2_preview_service.py` の新規1ファイル。初期blobは `288121d15a3e680fc9edb7dadfb3a60221ef55a4`。PCE-6のsource_refをB5-Aの保存状態handoffへ照合し、既存CMEE本文と現在tierのB9 recipeをimmutableな内部組立物へ結合、返却前に再照合する。Emlis本文やclient指定のowner／tier／本文をsourceにしない。

前回追加 `ai/tests/piece_v2/test_b05b_piece_v2_preview_api.py`（blob `b008d163205c96081dccf4cb188ea23a522babf6`）は60件のローカル検証済みだが、GitHubへの書込みがツール安全性チェックでブロックされた。未反映のまま保持し、再送・別経路による迂回・別名への置換はしていない。前回のmap案も未反映だったため、本節で実装と未反映testを分けて同期する。

前回の保存済み検証原物は既存5,332件＋追加60件の5,392件、5,259 PASS／133 FAIL／ERROR0／SKIP0。60件中2件は既存Q2 SQL／PGlite／Emlis保存状態を用い、外部認証は模擬。本文と画像設定の組立は保存済みpreviewではなく、ID・revision・expiry・idempotency・safety-ready・quota結果を発行していない。実HTTP／RNの成功ではない。

## 20. 2026-09-26 — 本文を再生成しない画像設定変更

最新議事録§5.4・§5.9の保存原入力→プレビューに必要な、PCE-6「visual-only changes may not change text/hash」の内部処理を実装した。実行担当はGPT-6 Astra Pro／CHAT_PRO_OK／Rule18§0・§11.3のPro単一owner。保存基盤を仮のin-memory storeで代替せず、実DB・migration・公開登録へ広げていない。

### 20.1 変更ファイルと接続

| path（mashos-api） | 今回の差分 |
|---|---|
| `ai/services/ai_inference/piece_v2_preview_service.py` | `prepare_visual_change`を追加。内部で保持したPreparedPiecePreviewに対し、画像設定だけを置換する。最終blob `c8751df0a0e02cc09855a6777db67dcecf0acc0e`。 |
| `ai/tests/piece_v2/test_b05b_piece_visual_change.py` | 新しい変更操作の54検査。前回未反映60件の再送・代替ではない。blob `ed953d70c086acd26d3d6bd196b7ca878991e365`。 |

テストcommit `c0487ae474ab25d062768afd77a8b9442c37dfff`、実装commit `fa82077febb1363e286eb225fd53ff50ad863bbf`。基準 `57df8fc` からの変更はこの2pathだけ。両ファイルをGitHubから再取得したblobが、検証した全文のGit blobと一致する。

    server-held prepared original
      -> copied complete visual selection
      -> original/state/access/tier revalidation
      -> existing content/recipe consistency check
      -> existing B9 recipe under unchanged authoritative tier
      -> original/state/access/tier revalidation
      -> new immutable internal preparation; exact original content retained

本文作者は呼ばない。piece_textのUTF-8 bytes、content payloadとhash、format、eligible formats、private状態は変更しない。元の内部組立物も変更しない。theme／aspect／brandingの全3selectorを受け、nullは既存B9のtier別defaultへ戻す。任意のclient本文、tier、recipeや文体変更を受け入れるHTTP APIではない。

変更前後に原入力・保存状態・アクセス・tierの不一致があれば返却を拒否する。内部hash不整合を修復したふりで成功にしない。利用プランの画像選択範囲は既存B9のまま。これは内部データの新しい組立であり、保存previewのrevision更新、同一要求再試行保証、保存・quota消費の実装ではない。

### 20.2 実検証と比較の根拠

同じ最終54検査を旧serviceに対して実行すると54 FAIL、新実装では54 PASS。新規単体fixtureの本文が既存の文字数・形式条件を満たさなかった初回52 FAIL／2 PASSも原記録へ残し、fixtureだけを修正した。商品条件や旧テストは変更していない。

統合75ファイル／5,446件は **5,313 PASS／133 FAIL／0 ERROR／0 SKIP**。うち既存74ファイル／5,392件は5,259 PASS／133 FAILで、前回の完走済み検証原物と全caseの成否・失敗詳細が一致した。比較で正規化したのは作業root pathとPython object addressだけ。旧テストbytes・期待・除外・xfail・閾値の変更は0。

今回試した変更前の既存全件再実行は時間切れで中断したため、完走した前後二実行とは報告しない。上記比較は前回の検証済み5,392件を基準とする。前回未反映60件も同じbytesでローカル統合に含み、GitHubだけでその分母を再現できるとはしない。保存状態handoff61件は今回も未実行で、分母に含めない。133失敗は未解消のまま保持する。

新54件には既存Q2 SQL／PGlite／実Emlis保存状態を使う2件を含む。Plusの保存入力から同じ本文のままテーマを変更でき、B9処理中に原入力を編集した場合は返却を拒否した。thread／eventは変更しない。外部認証は模擬で、実Supabase・端末の成功ではない。

既存artifact `10679104273` の固定Python3.12.13／pytest8.4.1／46依存／OSネットワーク拒否を再利用。TARと全18,548 checksumを照合した。旧runtime snapshot＋照合済み関連overlayの対象検証であり、全current repository・全Emlis・GitHub CIの合格ではない。

### 20.3 本文・画像と残る本経路

同じ一つの記述に対する3形式×5選択の15組と、SQL保存入力の1組について、変更前後の実本文・artifactを確認した。15種類の意味を新しく理解したという主張ではない。固定runtimeが返した4artifactをそのまま既存の開発B9描画へ渡し、変更前後の4 PNGで本文block再構成・実測字形収容・目視を確認した。本文をhostで別生成していない。native renderer／実機保存共有／正式Product Readは未完了である。

次の本経路は専用保存基盤からpreview ID／revision／expiry／同一要求再試行を成立させ、HTTP／RNへ接続する部分。既存PCE-6専用table設計とPCE-8のB2／B5を使い、旧Q&A保存の流用や仮成功はしない。migration・実DB・公開契約の既存承認境界を省略しない。今回の画像設定変更を理由に、同種の周辺機能追加を主経路へ戻る条件にしない。

Cocolon側は本mapのみ更新する。全体地図01／01A／01B／01Cの同一blobと対象の役割接点、最新議事録、current rule・対象実ファイルを照合した。historical地図の確認を全current source監査へ換算しない。§12〜18は履歴として保持する。

`STRUCTURE_MAP_DELTA_UPDATED`。今回の新規実装・54検査は反映済み、前回60検査は未反映のまま。Draft／NOT_CLEAR／default OFF／正式商品0/3／管理48%を維持。公開API／RN／実DB／migration／record／quota／visibility／native renderer／依存／Emlis／Analysis／merge／Ready／deploy／有効化は変更0。automatic_progression=false。


## 21. 2026-10-06 — 保存済みpreviewからB6保存HTTPへの接続

本節は`bee83063ce11b42de64f1c635149bbd5066ec3e5`時点の履歴。Q3履歴contextの後続差分と現在の残件は§22を優先する。

### 21.1 現在の実装と商品上の意味

MashのPiece継続指示に従い、前回の保存時プラン再検証から、保存済みpreviewを本人が同じ内容で確定する経路へ接続した。API Draft PR #3の対象は `bee83063ce11b42de64f1c635149bbd5066ec3e5`、直前は `f803956`。これまでのB2-B専用保存基盤、B3権限、B4原子的保存、B5永続化・取消、B6プラン再検証を保持した候補実装である。main／稼働API／商品完成へ昇格しない。

初回保存の順序は、Bearer本人確認、本人＋preview IDに限定した保存行の読取り、revision／hash／期限／保存状態の照合、既存source adapterによる現在の原入力・Emlis状態取得、lineage・現在プラン・形式・画像設定の再照合、service専用RPCによる保存である。クライアントから本人ID、プラン、本文、source lineage、保存判定の代用品を受け付けない。

SQLはpreviewを更新lockし、serverが取得した原入力、profile、threadをその既存順で`FOR SHARE`してcommitまで保持する。原入力の変更・削除、thread revision／観測identity／状態の変化、プラン変化、保存時点の閲覧期限を確認してからrecord・quotaを確定する。原入力／Emlis行は読取りlockであり、Pieceがこれらを書き換えたり、入力件数を増やしたりしない。

保存済み行の再送は本人確認と保存行identityの照合後、`replay_only`を内部引数として既存保存結果へ照合する。元入力削除やプラン変更を理由に同一保存結果を失わせず、古い読取り結果から初回保存へ戻ることも禁止する。RPCは一度だけ呼び、応答不明を自動再送しない。

### 21.2 現在のfile familyと今回の変更

| owner（mashos-api） | 責務・今回の境界 |
|---|---|
| `ai/services/ai_inference/api_piece_v2.py` | 既存のpreview取消に`POST /emotion/piece/save`候補を追加。認証・単一Idempotency-Key・閉じたrequest・本文を出さないエラー応答。production `app.py`へ未登録。 |
| `ai/services/ai_inference/piece_v2_save_service.py` | 新規のB6保存入口。本人の永続previewを読み、既存source adapterと形式／visual policyを照合してstoreへ渡す。本文作者、preview発行者、安全性の承認者にはしない。 |
| `ai/services/ai_inference/piece_v2_store.py` | 既存のB4/B5 RPC adapter。初回await前のrequest固定、server専用の原入力／thread expectation、再送専用指定を追加。低層B4互換呼出しをB6の保存適格判定として扱わない。 |
| `supabase/migrations/20260808_004_piece_v2_atomic_functions.sql` | 未適用M4候補を更新。原入力／profile／threadのlockと照合、保存時閲覧期限、再送から初回保存への移行禁止を既存`piece_save_v2`へ接続。 |
| `ai/tests/piece_v2/test_b06_piece_v2_save_api.py` | 新規のASGI・既存service client・隔離native SQL検査。認証／形式／recipe／source差異、応答不明後の同一再送、変更競合、実lock待ち、production未登録を対象とする。 |
| `.github/workflows/piece-b2b-isolated-postgres.yml` | 既存隔離PostgreSQL workflowへ新規B6検査を接続。公開環境への適用やdeployはしない。 |

既存で接続先となるownerは`piece_v2_source_adapter.py`（本人の保存原入力・保存状態）、`piece_v2_preview_service.py`（保存前の内部組立と画像設定変更）、`piece_v2_content_policy.py`／`piece_v2_visual.py`（形式・recipe）、`piece_v2_access.py`／`piece_v2_quota.py`（権限・回数）である。専用保存基盤は`supabase/migrations/20260808_002_piece_v2_foundation.sql`、RLS/stagingは`20260808_003_piece_v2_rls_and_staging.sql`、保存・取消はM4へ接続する。今回これらの責任を別systemへ複製しない。

### 21.3 検証の現在地と限界

- 今回commit `bee83063ce11b42de64f1c635149bbd5066ec3e5` のGitHub Actions [run 37449500208](https://github.com/MassyuRed/mashos-api/actions/runs/37449500208)、job `112222328168` は完了／成功。実logは **347 PASS／0 FAIL／0 ERROR／0 SKIP**。
- 内訳はB2 46、B3 native 4＋policy 61、B4 48、B5永続化36、取消57、tier 33、新規B6保存62。既存285件も今回commitで再実行して全成功し、前回`f803956`の結果を流用していない。
- 新62件のうちnative SQLは10件（応答喪失後の同一再送1、判定後の原入力／thread／削除／tier変化4、原入力／threadのcommit／rollback実lock待ち4、再送専用から初回保存への移行拒否1）。残る52件はAPI・policy・設定を扱う。CIはPython 3.12.14／pytest 8.4.1／psycopg 3.3.6／PostgreSQL 16.15。警告2件は失敗と分離する。
- 今回のローカルpytestは依存installが阻まれ未実行。構文・差分の確認とpytestの実行結果を分ける。
- 新検査の認証・保存preview・source handoffは合成条件。native部分は使い捨てDBで既存Q2 schemaと未適用M4を使う。実Auth／実PostgREST／実CMEE生成物への安全性付与／端末操作の証明ではない。
- 作業環境はCodex Work。同じ環境のread-only subagent確認は検査補助であり、Pro／Ultra間の独立商品受入れとは報告しない。

全体地図は実在する`01`／`01A`／`01B`／`01C`の全体構造とPiece関連ownerを確認した。`repo_file_maps/00_all_repos_file_maps_index.md`は当該checkoutに存在せず、GitHub default branchでも404だったため、存在しない地図の読了を主張しない。最新weekly review（2026-10-03）へ戻って作業を選択した。System Contextのprepareはancestry条件で成立せず、許可された原典の直接読取りを使用した。これをSystem Contextのprepare成功や全source監査へ換算しない。

### 21.4 残件と再開先

次は、既存の保存原入力→本文・recipe内部組立から、実際の公開安全性判定を経た永続preview発行までをつなぐ。`PreparedPiecePreview`や合成fixtureに`ready`を付けて代用しない。B6は既に保存・適格化されたpreviewだけを対象とし、今回の実装は安全性を付与せず、本文・payload・recipeを再生成・修復・置換しない。

Q3の履歴contextを使った観測について、履歴側の変更と保存適格判定の競合は未解消として残し、公開切替前に解消・確認する条件とする。現在の原入力・profile・thread lockを、Q3履歴context全体を保護した証拠へ拡張しない。refined補足、残るHTTP／RN接続、native画像保存・共有、実機・正式Product Readも未完了である。

M4は未適用の候補。production router登録、稼働DB適用、旧Q&A切替、RN、merge、deploy、有効化は今回0。`STRUCTURE_MAP_DELTA_UPDATED`として本map・Piece入口・manifestを同じ資料更新単位で同期する。商品PASS・完成・公開を認定せず、`automatic_progression=false`を維持する。


## 22. 2026-10-06 — Q3観測が消費したcontextの保存時再照合

本節は`d71fdb40238f2c99751f0c20e578ab654f72308e`時点の履歴。後続の本人向け再取得と現在の残件は§23を優先する。

### 22.1 今回扱う保存不整合と選択理由

§21.4で残した、Q3観測の判定後に履歴側が変わってもPieceを保存できる競合のうち、既存の消費済みcontextを扱う。API対象は `d71fdb40238f2c99751f0c20e578ab654f72308e`、直前の保存入口は `bee83063ce11b42de64f1c635149bbd5066ec3e5`。保存時の原入力・profile・現在threadだけでなく、観測で使用した履歴source／履歴threadとpremium feedbackを同じatomic saveの成立条件へ加える。

当初の永続preview発行の調査では、PCE-4が求めるsource確認・公開向け変換・変換後検査・意味保持を一貫して承認する実装ownerがまだないことを確認した。CMEEのsource graph／役割抽象化、既存detectorによる拒否、`PreparedPiecePreview`の内部組立は、それだけでは公開安全性の承認にならない。これらを`ready`へ昇格させず、既に記録済みの保存不整合を直接修正する限定単位とした。preview発行・安全性の実接続は後続の主経路として残す。

### 22.2 実装ownerと保護する範囲

| path（mashos-api） | 今回の差分と責務 |
|---|---|
| `supabase/migrations/20260808_004_piece_v2_atomic_functions.sql` | 未適用M4の`piece_save_v2`にQ3 context照合を追加。既存の初回保存・lock・quota処理の内側で確認し、record／quotaと原子的に成立させる。 |
| `ai/services/ai_inference/piece_v2_save_service.py` | SQLへ渡した後の保護範囲をdocstringに反映。serviceの処理・HTTP契約・本文作者の呼出しは追加しない。 |
| `ai/tests/piece_v2/db/test_b06_save_context_fence.py` | native PostgreSQLのcontext差替え・実lock待ち・再送・期限検査を追加。認証、適格化済みpreview、source handoffは合成条件。 |
| `.github/workflows/piece-b2b-isolated-postgres.yml` | 既存隔離DB workflowに新検査を接続。実DB適用や公開切替には使用しない。 |

初回保存でserverのsource expectationがあり、現在threadの`runtime_profile`が`q3.plan.sequential.v1`の場合だけ追加判定へ進む。threadの`evaluated_tier`を現在tierへ照合し、保存済み`context_guards`／`context_feedback`の型とtier別の履歴上限を確認する。

消費した履歴guardごとに本人の既存`emotions`行と対応する`emlis_input_threads`行を`FOR SHARE`し、元入力より前の履歴であること、source hash、thread revisionを照合する。threadがない場合のrevision 0も既存のQ3表現に従う。premiumでは本人の既存`emlis_frame_feedback`行もlockする。既存のprofile→thread→整列済み履歴というQ3側の順序を使い、profileに`FOR UPDATE`を取る通常のQ3 thread／feedback writerと直列化する。

quota待ちの後に取得する保存時刻で、消費履歴の閲覧・保持期限を再確認する。さらに既存ownerの`emlis_thread_context`を再利用し、消費済みguardが現在選択される履歴集合に含まれることと、feedbackのframe key／version集合が完全一致することを確認する。履歴は消費したguardの部分集合照合であり、全履歴の完全一致へ契約を変えない。不一致は本文を含まない固定`PIECE_CONFLICT`で拒否し、Piece／quotaの書込みを成立させない。

履歴本文はPiece作者にもrecordにも渡さない。本文・payload・recipeの再生成、書換え、安全性付与は0。保存済み再送は従来どおり同じ確定結果へ戻り、現在のsource／contextの再確認や初回保存へ戻らない。

### 22.3 検証状態と根拠の分離

修正後commit `d71fdb40238f2c99751f0c20e578ab654f72308e` のGitHub Actions [run 37451592242](https://github.com/MassyuRed/mashos-api/actions/runs/37451592242)、job `112229192204`は完了／成功。**既存347件＋新規26件＝373 PASS／0 FAIL／0 ERROR／0 SKIP**。警告3件は失敗と分離する。

新規検査を先に載せたtest-only baseline commit `f3df2dc36a03dc4009c83ee5e2eafc64db9a730a` の[run 37451349778](https://github.com/MassyuRed/mashos-api/actions/runs/37451349778)、job `112228407192`では、既存347件は全PASS、新26件は21 FAIL／5 PASS／0 ERROR／0 SKIPだった。失敗は古いcontextでの保存成功や必要なlock待ちの不成立を示すassertionであり、fixtureエラーではない。修正後はこの同じ26件をbytes無変更で再実行して全PASS。修正commitの親はtest-only baselineで、修正部分はM4 SQLとservice docstringだけである。§21の347 PASSを転用せず、既存集合も両commitで再実行した。

新26件は全て隔離native SQLを使い、free／plus／premiumの通常保存、判定後の履歴編集・削除・thread revision・選択対象外化、feedback更新・削除・追加、評価tierと不正context、保存済み再送、thread未作成時の通常writer protocol、quota待ち中の履歴期限切れを確認した。実lock待ちは消費行のcommit／rollback 6件、通常profile writer 1件、quota待ち中の期限切れ1件を含み、PostgreSQLのblockerで確認した。

隔離native PostgreSQLで既存Q2／Q3 migrationとM4候補を実行する検査であり、実Auth／実PostgREST／実CMEE生成物の安全性／端末・native共有の証拠ではない。作業環境はCodex Work。同環境のread-only subagent確認は補助であり、Pro／Ultraの独立受入れではない。

### 22.4 残件と次の再開先

今回保護するのは既存の消費行と、同じprofileロックを用いる通常のQ3 thread／feedback writerである。**新規・過去日付入力の追加等による履歴選択集合の変化、profileロックを共有しないwriterは別の残件**とする。入力APIには`created_at`を受け取る経路があり、上流gatewayを含む全writerのprotocolはこの単位で監査していない。既存行のlockと再照合を、Q3履歴context全体・全writerの競合解消へ拡張しない。

次の本経路は、実際の生成物へPCE-4の公開安全性判定を接続して永続previewを発行する部分。B5／B6全体の完成判定は行わない。refined補足、残るHTTP／RN接続、native画像保存・共有、実機・正式Product Readも残る。

最新weekly reviewは2026-10-03のまま。永久incidentとcurrent rule、PCE-4／PCE-6／PCE-8の原典、対象sourceへ戻って進行を選択した。全体設計・file mapは§21記載の実在する01／01A／01B／01Cの全体構造とPiece関連ownerの確認範囲を継承し、全mapping行や全current sourceの再監査とは報告しない。今回のSystem Context prepareもdocs `d40ac6ba1a8ab5a9b52fb32fd2f975643363580e`のancestry条件で成立せず、許可された原典の直接読取りを使用した。

`STRUCTURE_MAP_DELTA_UPDATED`として本map・Piece入口・manifestの既存3点を同期する。M4は未適用候補、production router未登録のまま。実DB／稼働アプリ／RN／旧Q&A切替／merge／deploy／有効化は今回0。商品受入れは未成立、`automatic_progression=false`を維持する。


## 23. 2026-10-06 — 本人の保存済みPiece履歴・詳細の再取得

本節は`e697d4f8ece3cfcd8ea9d26cc2d9c0e2cb9ddf4d`時点の履歴。後続のLatin人名対応と現在の残件は§24を優先する。

### 23.1 今回の直接経路とpreview本線の残差

API対象は `e697d4f8ece3cfcd8ea9d26cc2d9c0e2cb9ddf4d`。§21・§22の保存経路に続き、PCE-6／PCE-8 B7のうち、保存したPieceを本人が後から同じ本文・画像設定で読み出す部分を接続した。`GET /emotion/piece/history`と`GET /emotion/piece/{piece_id}`を専用routerへ追加する。公開Nexusや旧Q&A履歴の流用ではなく、本人の保存recordから返す独立した読取りである。

公開安全性付きpreviewの調査では、sourceに役割が明記されたLatin／ひらがなの人名が抽象化されず候補へ残ること、第三者へのallegationが断定のまま残ることを確認した。source graph・役割処理・既存detectorの成功だけで公開`ready`を付与できない具体的残差である。安全性判定と発行は後続に残し、今回は既存保存後の再表示を限定単位として実装した。10/03議事録§5.3の「生成→永続preview→開発画面」は未完了であり、本単位をその完成へ換算しない。

### 23.2 ownerと読取り契約

| path（mashos-api） | 今回の差分 |
|---|---|
| `ai/services/ai_inference/api_piece_v2.py` | 未登録routerに本人history／detailのGETを追加。Bearer認証、閉じたquery、GET body拒否、固定エラー、`no-store`を使う。固定`/history`を`/{piece_id}`より先に置く。 |
| `ai/services/ai_inference/piece_v2_owner_service.py` | 新規のB7本人読取りowner。認証本人＋savedに限定した`piece_records` queryと、保存内容を検証する専用projectionを持つ。 |
| `ai/tests/piece_v2/test_b07_piece_v2_owner_api.py` | 新規の本人API・内容同一性・ページ継続・隔離native保存recordの検査。 |
| `.github/workflows/piece-b2b-isolated-postgres.yml` | 既存隔離DB workflowへ新B7検査を追加。 |

GETごとに本人認証し、queryと返却前の両方で`owner_user_id`と`lifecycle_status=saved`を確認する。B3のowner-only判定を使い、private／publicの両方を本人に返す。本人以外・不在・保存前・削除済みの詳細はnot-found相当とし、公開済みでも他人へこの入口を開かない。

保存済みの`piece_text`、content payload、visual recipe、そのhash、renderer／contract versionを保持して返す。公開可能な状態は既存保存値の`content_status=ready|adjusted`へ投影するだけで、新しい安全性判定は行わない。source lineage、raw source、安全性詳細、idempotency hashなどを除いた閉じたresponseにする。保存本文・payload・recipeの不整合は固定503で失敗し、部分的な本文や自動修復を返さない。

履歴は既定20件・最大100件、`saved_at DESC, id DESC`のkeysetで継続する。cursorは認証ownerに結び付く継続境界であり、認可tokenではない。次ページも改めて本人とsavedを絞り、境界行の削除や先頭への新規保存でoffsetがずれて重複することを避ける。不正・別ownerのcursorは400、取得結果の順序やownerなどの不整合はページ全体を503にする。全ページを同じ時点へ固定したsnapshot履歴の保証ではない。

原入力・Emlis context・現在プラン・本文作者を呼ばず、保存recordを再取得する。元入力の削除やプラン変更によって保存済み本文・合法に保存されたrecipeを作り直さない。quota・metrics・read stateを含む書込みは0。M2／M3／M4、source writer、CMEE、RNは変更しない。

### 23.3 検証状態

修正commit `e697d4f8ece3cfcd8ea9d26cc2d9c0e2cb9ddf4d`のGitHub Actions [run 37453508303](https://github.com/MassyuRed/mashos-api/actions/runs/37453508303)、job `112235434764`は完了／成功。**既存373件＋新B7 41件＝414 PASS／0 FAIL／0 ERROR／0 SKIP**。新41件のうち隔離native DBの4件も全PASS。警告4件は失敗と分ける。実行環境はPython 3.12.14／pytest 8.4.1／psycopg 3.3.6／PostgreSQL 16.15。

test-only baseline commit `2fddb201f8bfe0a6b68e14098d9495d83c5c405d`の[run 37453282548](https://github.com/MassyuRed/mashos-api/actions/runs/37453282548)、job `112234690313`では、既存373件は全PASS、新41件は40 FAIL／1 PASS／0 ERROR／0 SKIP。失敗は旧routerの404または規定エラー応答の不在で、fixture不具合ではない。修正後は同じtest bytesで全PASSとなり、既存373件も再実行した。新testのRED／修正後、local／remoteのbytes一致、親commitと全単位4pathを確認した。§22の373 PASSを今回の再実行結果へ転用していない。

native検査は保存済みartifactからの本人取得を確認する。現在tierへ依存しない検査では、source tableのない隔離DBで`profiles.subscription_tier`をunknownへ変更しても同じ保存artifactを取得した。有料プランからfreeへ実際に変更した試験や、実ユーザー原入力を削除した試験とは報告しない。

構文と同環境read-only確認は実行済みだが、CI・実機の成功の代用にはしない。新検査は認証を模擬し、HTTP clientのPostgREST応答模擬と隔離native DBでの実保存を分ける。実Auth／実PostgREST／安全性付きpreview発行／RN再表示・native共有の商品受入れは証明しない。作業環境はCodex Workであり、同環境の確認をPro／Ultra間の独立受入れへ換算しない。

### 23.4 残件・原典・再開先

次の本線は公開安全性判定と、実生成物の永続preview発行・開発画面接続である。人名・第三者断定は今回確認した不足例であり、その2点の修正だけでPCE-4全体が成立したとは扱わない。B7も今回GETだけであり、visibility／delete API、RN本人履歴、native画像保存・共有、refined補足、実機・正式商品受入れを残す。B5／B6／B7全体完了にはしない。

Q3履歴選択のphantomは別残件のまま。今回は既存submit gateway→legacy→PostgRESTの`emotions` INSERTが`created_at`を保持し、Q3のprofile lockへ参加しない経路を確認した。新規・過去日付入力による履歴集合の変化を保護するには、共有writer protocolの変更が必要である。§22の消費済み既存行lockで解消済みとはせず、本単位ではsource writerを変更しない。

最新weekly review（2026-10-03、§5.3・§6.6〜6.10）、恒久incident全文、current rule、PCE-3／4／5／6／8へ戻った。全体地図01のflow／coverageと01A／01B／01CのApp・入力・Piece・read/access関連fileの役割を現在docs `89e508871f2a08bfcbfa1c1285407321d784f971`で確認した。全mapping行や全sourceの再監査ではない。System Context prepareは同headのancestry条件で成立せず、許可された原典直接読取りを使用した。

`STRUCTURE_MAP_DELTA_UPDATED`として既存map・Piece入口・manifestを同期する。production router未登録、M4未適用候補、稼働DB・アプリ・main・merge・deploy・有効化への変更0。`automatic_progression=false`を維持する。


## 24. 2026-10-06 — 明示された役割へLatin人名を置換する本文修正

### 24.1 欠陥と限定した修正

§23で確認した人名残留のうち、ASCII／全角Latinの名前を既存のsource-role処理へ接続する。API対象は `ee81b49203509c92c63a776b22c54176f9f57d37`、直前の実装は `e697d4f8ece3cfcd8ea9d26cc2d9c0e2cb9ddf4d`。ひらがなまで一括拡張すると助詞や普通語の境界が崩れるため、今回は`A-Za-zＡ-Ｚａ-ｚ`だけを既存の漢字／カナ名に加えた。

| path（mashos-api） | 今回の差分 |
|---|---|
| `ai/services/ai_inference/cocolon_meaning_experience_engine/piece_source.py` | 明記された役割・ownerと人名の対応へASCII／全角Latinを接続し、混在名も全tokenとして扱う。未対応の長い名前を既知末尾として部分置換しない。 |
| `ai/tests/piece_v2/test_b08_piece_latin_role_binding.py` | 新規の合成入力検査。実CMEE／B8本文、原文と出典、役割・owner連鎖、拒否境界、普通語を確認する。 |
| `.github/workflows/piece-b2b-isolated-postgres.yml` | 既存workflowでscript／joined-kana／named-ownerの近傍3suiteと新Latin検査を実行する。 |

原文に「友人のAliceさん」と明記された場合、同じ人物への後続参照を含めて「友人」へ置換する。既存の関係語を増やしたり、誰の友人かを推測したりしない。条件、否定、未決定・留保と、明示された中間owner・関係連鎖を保持する。原文bytesとsource spanを変えず、本文側だけを既存の対応に従って変換する。

今回確認した実CMEEの合成入力と候補本文を2例示す。名前の除去に加え、関係と未決定、条件付きの否定が本文に残ることを読んだ確認であり、正式human Product Readの合格ではない。

| 合成入力 | 候補本文 |
|---|---|
| 私は友人のAliceさんと落ち着いて話したい。Aliceさんの都合はまだ分からない。 | 私は、友人と落ち着いて話したい。友人の都合はまだ分からない。 |
| 私は友人のAliceさんが来られるなら、Aliceさんと急いで話したくない。まだ、会う日は決めていない。 | 私は、友人が来られるなら、友人と急いで話したくない。まだ、会う日は決めていない。 |

大文字／小文字、全角／半角はexactな綴りごとに扱い、同一人物のaliasへ正規化しない。アクセント文字・結合文字・数字・ハイフン・アポストロフィなどを含む未対応名も、より広い候補token境界で捉えて既知の短い末尾へ切り詰めず、対応が証明できなければ候補を出さない。この拒否境界は、それらの名前を生成対象として受理することではない。完了した「さん」をハイフン・アポストロフィでつないだ未対応名も、scannerと本文置換で別人へ分割して成功させない。「さん」直後の中黒による既存の区切りは保持する。普通語については`たくさん`・`みなさん`の確認例で、人物へ読み替えず本文を保持した。

本文は既存のCMEE Piece authorからB8へ戻り、`OFFLINE_NOT_ACCEPTED`／`production_enabled=false`／record・quota effect 0を維持する。安全性stateの付与、汎用PII認識、別の生成器・人名辞書、preview発行は追加しない。

### 24.2 検証の区別

修正commit `ee81b49203509c92c63a776b22c54176f9f57d37`のGitHub Actions [run 37456010795](https://github.com/MassyuRed/mashos-api/actions/runs/37456010795)、job `112243680293`は完了／成功。**新35件＋近傍旧3suite194件＋API／DB414件＝643 PASS／0 FAIL／0 ERROR／0 SKIP**。B8 stepは229 PASS、既存警告4件は失敗と分ける。Python 3.12.14／pytest 8.4.1／psycopg 3.3.6／PostgreSQL 16.15で実行した。

同じ35件を固定したtest-only RED `71b79ae84ed8028968f509bd16c465a6a71b31cb`の[run 37455824577](https://github.com/MassyuRed/mashos-api/actions/runs/37455824577)、job `112243056826`では、新35件が33 FAIL／2 PASS、旧194件とAPI／DB414件は全PASS、ERROR／SKIP0だった。修正commitはこのREDを親とし、`piece_source.py`だけを変更。test／workflowは同じbytesのまま再実行し、新35件が全PASSとなった。最終commitの親・差分、全単位3pathのlocal／remote一致、CI logのsource／test SHA-256も確認した。中間試行の結果を最終35件へ代用していない。

対象は近傍旧3suite194件と新Latin検査、既存API／DB414件である。過去のPiece全体検査に残る133失敗は今回全再実行せず、解消済みとも扱わない。旧`explicit_role_owner`のnamed-owner拒否期待と後続`named_role_owner`の生成期待の矛盾も未解消のまま保持し、今回その旧testを変更して合格を作らない。選択した近傍回帰の成功を全Piece／全CMEE合格へ拡張しない。

新しい本文検査は合成入力から実CMEEとB8を呼ぶもので、本文生成mockではない。一方、実認証・実保存入力・公開安全性判定・端末画像・正式human Product Readの証拠ではない。Codex Workと同環境のread-only確認を、Pro／Ultra間の独立受入れへ換算しない。

### 24.3 残件と次の本線

ひらがな人名の助詞・普通語境界、第三者へのallegationを事実のように残さない変換、PCE-4全体の公開安全性判定は残る。今回のLatin名対応だけで安全性判定issuerを成立させず、永続preview発行・HTTP／RN本接続・10/03議事録§5.3の開発画面完了へ数えない。B7のvisibility／delete、RN履歴、native保存共有、refined補足、Q3の新規・過去日付入力に対する共有writer protocolも引き続き未完了である。

最新weekly reviewは2026-10-03。恒久incident全文、current rules、Piece入口／manifest、map§14・§23、PCE-4／PCE-8と実source／関連testへ戻り、今回の修正を選んだ。01の全体flowと01A／01B／01Cの関連mappingを確認したが、全mapping行・全sourceの再監査ではない。System Context prepareは既知のdescendant整合条件で成立せず、許可された原典直接読取りを継続した。

`STRUCTURE_MAP_DELTA_UPDATED`として既存map・入口・manifestを同期する。保存済みrecord、API契約、DB／migration、RN、共有source writer、Emlis／Analysis本体、production登録、main／merge／deploy／有効化への変更0。`automatic_progression=false`を維持する。


## 25. 2026-10-06 — GitHub反映済みの役割明記ひらがな名と資料同期の回復

API実装は `4033e1f323c06c4bad369b03583d5b87e84fb0d5`、先行する新規33検査は `355226b95c23d6a552ebb800332f1b75f88a6e7c`、開始点は `ee81b49203509c92c63a776b22c54176f9f57d37`。変更対象は既存 `piece_source.py` と `test_b08_piece_latin_role_binding.py` であり、今回のB7候補からこれらの内容は変更しない。

原文で関係が明記された純ひらがな＋「さん」の名前だけを関係表現に対応させる限定修正である。名前の境界、役割衝突、関係の所有者連鎖、条件・否定・未決定を対象検査で確認した。一般的な人名検出や安全性issuerの完成ではない。普通語を一律に人物扱いせず、名前そのものが主題の文や未証明の参照は拒否する。

既存FIX run `37461341829`／job `112261400773` の結果は676 PASS／0 FAIL（保存・権限・取消等414件、人名・関係262件）。新33件は受理14件・拒否19件。前回RED記録は648 PASS／28 FAILである。676 PASSはrun 37461341829固有の履歴である。後続B7 run 37533895479にはB8を含む既存工程の成功があるが、旧676へ新B7件数を足して統合件数を作らない。

- FIX: https://github.com/MassyuRed/mashos-api/actions/runs/37461341829
- RED: https://github.com/MassyuRed/mashos-api/actions/runs/37460456046
- 訂正済み記録: https://github.com/MassyuRed/mashos-api/pull/3#issuecomment-6016091963
- 旧FIXの警告はPytestCacheWarning 1件＋PydanticDeprecatedSince20 3件。初版コメントのhttpx表記は訂正済み。
- 旧FIX実装SHA-256: `f3a73e86d6af93adad8b52253c58970237af0191db7f70daff5fcf189b02c71a`
- 旧FIX検査SHA-256: `139cf3d1bd11f761566c9fa90e174a00da64590cbd307e7dec657d98bb25c162`

§24のLatin対応はその時点の履歴として残す。過去の広域133失敗は今回未再実行・未解消扱いであり、676件成功を全Piece合格へ広げない。


## 26. 2026-10-07 — B7公開切替・削除HTTPの反映と隔離PostgreSQL接続確認

### 26.1 反映済みの範囲

APIの確認済みHEADは `0c1f69ed25d6e5bb7a887c125ae900ab61ee4996`、このB7単位の開始点は `4033e1f323c06c4bad369b03583d5b87e84fb0d5`。2026-10-06の140件ローカル候補は履歴であり、現在の未反映候補ではない。既存router・store・SQLを作り直さず、未登録routerの `PATCH /emotion/piece/{piece_id}/visibility` と `DELETE /emotion/piece/{piece_id}` を既存terminalへ接続した。production登録・本番適用は行っていない。

| commit | 反映内容 |
|---|---|
| `fa92752b1c556910c972fd039e1b13e16ac1f868` | 元140件を保持し、正規化境界12件を加えたB7 HTTP検査。 |
| `8f68b44e3a64b565fb6d922b109907c639c37e85` | 公開切替・削除HTTPと正規化済み公開状態による応答照合。 |
| `093aefc5642a7d1d3fa14469a689f2b653bdfe9e3` | 既存隔離PostgreSQLへ接続するB7検査13件。 |
| `0c1f69ed25d6e5bb7a887c125ae900ab61ee4996` | 既存隔離DB workflowへのB7検査追加。 |

変更pathは `ai/services/ai_inference/api_piece_v2.py`、`ai/tests/piece_v2/test_b07_piece_v2_mutation_http.py`、`ai/tests/piece_v2/db/test_b07_piece_v2_mutation_http_native.py`、`.github/workflows/piece-b2b-isolated-postgres.yml` の4点。SQL・store・contract自体はこのB7単位で変更していない。

本人認証、expected row version、削除の同じ再送識別キーを既存terminalへ渡す。clientのowner・本文・recipe・tier・safety追加を拒否する。本文と画像設定を再生成せず、利用回数を消費・返却しない。削除前のrow取得によって削除後の同一キー再送を拒否しない。不正応答・providerの401/404・通信結果不明を成功や本人権限・不存在と誤認せず、自動再送しない。

旧候補には、保存側が空白付き公開状態を正規化して更新しても、APIが未正規化の要求と応答を比較して503とする不一致があった。既存 `normalize_visibility_scope` と同じ結果で照合する限定修正で解消した。要求と反対の公開状態の応答は引き続き拒否する。

### 26.2 検証結果と証拠の限界

2026-10-07の保存済み検証記録を反映する資料更新であり、この資料同期作業で製品検査を新しく実行した意味ではない。

- ローカルの同じ152件は、正規化修正前144 PASS／8 FAILから、修正後152 PASS／0 FAILへ変化した。旧140件を削除・緩和していない。
- [GitHub Actions run 37533895479](https://github.com/MassyuRed/mashos-api/actions/runs/37533895479)／job `112509836141`／HEAD `0c1f69ed25d6e5bb7a887c125ae900ab61ee4996` はcompleted／success。B7 HTTPは152 PASS、B7隔離native SQL接続は13 PASS。既存B2〜B8の工程も成功した。
- 今回の資料準備時にも当該jobのB7工程・既存工程のcompleted／successを再取得した。152件・13件の件数は前回の検証原記録による。再実行やCI全ログの新規取得とはしない。
- 旧676件と新B7件数を単純合算して新しい全体実行件数にしない。広域133失敗の全再実行・解消は未成立。

隔離DBでは本人／別人・不在、古い版番号、本文／recipe／quota保持、子行削除、削除receipt永続化、削除後同一キー再送、commit後ACK喪失時の自動再送なし、同時更新、実row-lock待ち後の版番号再確認、削除失敗時のrollbackを確認した。実API・store・共有HTTP client・既存SQL・使い捨てPostgreSQLを使用したが、Bearer照会とPostgREST transportは合成である。実Supabase/Auth/PostgREST、Nexus/cache非表示化、RN・端末の画像保存共有、独立Ultra受入れ・正式human Product Readを証明した結果ではない。

### 26.3 未完了・再開位置

本線は10/03週次レビュー§5.3の **保存原入力→実CMEE/B9→公開安全性の実判定→永続preview発行→同じ本文・画像設定の開発画面**。B7の確認済み実装と隔離検証を初めから作り直さない。

現在の `piece_v2_content_policy.py::check_existing_detectors` は既存detectorによる候補拒否であって、完全な公開安全性判定ではない。同owner自身がその限界を明記している。`piece_v2_preview_service.py` の内部組立物と `piece_v2_store.py::issue_piece_preview` の永続化を、仮のready/adjustedや常時成功する判定でつながない。PCE-4のS0〜S8が成立した候補だけをS9へ進める。private/planを理由に安全性を省略しない。

第三者への未確認断定、未証明の広い人名／参照境界、実安全性判定と永続preview発行・変更、HTTP/RN接続、許可されたrefined補足、Q3履歴選択集合とshared writer、Nexus/read-through非表示化、native保存共有・実機は残る。10/07の開発画面接続を本資料だけで成立扱いにせず、10/10完成も予定通りと断言しない。週次判断点の不足を残したまま、履歴拡張・画像微調整・別の周辺機能へ逸れない。

`automatic_progression=false`、Draft/default OFF、production router未登録を維持する。資料同期の準備と、remote適用・再取得の成功は別に記録する。共有DB・SQL migration・Render・RN・Emlis/Analysis・merge/deploy/activation・実ユーザーデータの変更0。B7／B8／Piece全体の完了や商品合格creditを付与しない。


## 27. 2026-10-08 — 保存参照GETからRN本文プレビューへの非稼働接続

### 27.1 現行ownerと接続範囲

| Repository / path | 現在の責務 |
|---|---|
| API `piece_v2_source_adapter.py` | `93c26f7c`で既存の保存handoffと返却前再照合からsource_refの7項目を供給。原入力・Emlis本文・Analysis推論は応答へ含めない。今回不変更。 |
| API `piece_v2_source_ref_http.py` | `0312a0fc`の別 `source_ref_router`。本人認証→UUID／query／body照合→既存adapter→7項目のclosed応答。app.pyと既存api_piece_v2.routerには未登録。 |
| API `api_piece_v2.py` | `0c6cb565`のPOST preview初回発行／同一キー再取得を維持。今回不変更。実サーバーの実効flag・登録は未完了。 |
| RN `features/piece/pieceApi.js` | 明示 `requestPieceSourceRef` GETを追加し、取得前後の本人session照合後、既存preview要求へ7項目を渡せる。POSTの要求・応答・同一キー規則を維持。InputScreenはまだ呼ばない。 |
| RN `features/piece/piecePreviewModel.js` | 正規本文・content／recipe・3hashと期限の照合。保存／export権限は付与しない。今回不変更。 |
| RN `features/piece/PieceCreateController.js` | 明示start／retry、古い要求排除、close／dispose。今回不変更。 |
| RN `screens/input/InputPieceActionArea.js`・`components/piece/PiecePreviewModal.js` | 切り離されたhostと全文閲覧。画像生成・保存・共有ではない。InputScreen未組込み。今回不変更。 |
| RN `features/piece/pieceRuntime.js`・`AppRuntimeContext.js` | `b03311fd`で8フラグの既定OFF、欠落／不正／再取得中／失敗OFF。`467cc589`で背景化時の無効化とforegroundでのbootstrap刷新。今回不変更。 |
| API `ai/tests/piece_v2/test_b05_source_ref_http_candidate.py` | 既存候補36件を実装pathへ配置。認証・保存adapter境界は代替。 |
| RN `tests/piece-v2-source-ref.test.js` | 既存候補36件を実装pathへ配置。従来の4検査ファイル203件は変更せず維持。 |

APIのpathは `ai/services/ai_inference/` 以下。RNの実装commitは `df88a0e0f46cdbfc005039177983dbec740efb3f`。先行source／consumer／B2-A／B7を再実装していない。

### 27.2 API採用と稼働権限を分ける

直前の「`GET /emotion/piece/source-ref/{saved_input_id}`を採用し、候補を非稼働コードへ反映する。実DB変更・デプロイ・有効化は含めない」という提案に続くMashの続行指示により、提示した範囲で実施した。API契約の追加は既存PCE-6 API資料§11。既存source_refの7項目、原入力のみのnormal／pre-question、本人認証・保存状態再照合、closed error、no-storeを維持する。

GETは本文生成・preview発行・record保存・quota消費・自動retryを行わない。後続のpreview POSTは別の明示操作であり、その時点の権限・版・保存状態を独立に再確認する。source_refは継続権限、eligible、flag、安全性判定またはrenderer admissionではない。

production route登録、実効flag resolverと各操作の強制、保存入力からのInputScreen導線、認証状態変更時のbootstrap刷新、PIECE_FEATURE_DISABLED連携は残る。default OFFを保ち、旧Q&Aとのuser-visible併走を作らない。

### 27.3 今回の検証と限界

HTTP36 PASS、RN239 PASS（前回203不変更＋既存source-ref候補36）。新しく36欠陥を閉じたという意味ではない。HTTPは実FastAPI／Starlette ASGIとhandlerを実行し、Bearer検証と保存adapter結果を代替する。部分materializationでは無関係なcancel storeのtop-level importをnever-call代替とした。API本体全文は `a395b19e33d9718f3e31189553fa8dcb35ef0bfa`、contract全文は `e4d20c9d0994b0a05f086ff6543de9d5cf2f31aa` と一致し、抜粋APIではない。実store／実認証／DB／CMEE生成の統合検査ではない。

ASGIのnormal／pre-questionの2応答を実ESM4モジュールへ渡し、明示POST後の既存modal全文、content payload、3hashが一致した。HTTP/session、React/RN部品と時刻は代替で、InputScreenやHermes／実機の成功ではない。VM Modulesのexperimental warningあり。旧検査の期待削除・緩和0。全repo、CI、独立review、商品受入れ、10/10目標の達成を主張しない。

### 27.4 再開位置と資料の扱い

旧source-ref HTTP／RN候補patchは過去の候補を保持したものであり、現行コードに再適用しない。旧DocSync候補もruntime2続行と本採用前の記述であり、本改訂への適用は禁止ではなく不要・不整合な再実行となる。現物と本節を優先する。

今回の構造差分は別source_ref routerと既存RN API内の明示GET。入口・本map・manifestは同じ資料変更単位で同期する。コードは先行反映済みであり、コードと同時の同期ではない。API側は別repoの先行commitとして記録し、二repoの同時原子的反映とは扱わない。全体01／01A／01B／01Cの全履歴再監査や全面再生成は行わない。System Context prepareは部分コピーにmoduleがなく失敗し、現行技術正本のdirect-original fallbackで対象現物を参照した。

次の本線はサーバー実効flag／操作時強制と保存済み入力からのInputScreen接続。native画像生成・取り出し・保存・共有、許可refined補足、保存／履歴等の後続残件は保持する。実DB・env・deploy・build・依存追加・main／merge・有効化・実ユーザーデータ・Emlis／Analysisの変更0。`automatic_progression=false`。


## 28. 2026-10-09 — 認証通知と既存bootstrapの接続

### 28.1 今回の差分と既存owner

コード反映先は `1492c9c875485809789b4ebaf7fa33403b2ea2fe`。source／testの2pathを先に反映し、資料はこの後続commitで同期する。同じ作業単位内の別commitであり、同時原子的反映とは扱わない。

| Path | 今回の責務・境界 |
|---|---|
| `AppRuntimeContext.js` | 既存Supabase clientの `onAuthStateChange` を購読。認証通知を受けたら8つのPiece表示フラグと進行中の古いbootstrap結果を無効化し、active時だけ通知後に既存bootstrapを再取得する。 |
| `lib/supabase.ts` | 既存clientを参照するだけ。client／Auth設定／保存先／資格情報／依存版を変更しない。 |
| `tests/piece-v2-runtime.test.js` | 既存41件の本文・期待値を保持し、認証イベント／予約timerのharnessを追加。新21件で同期無効化、古い応答・timer、背景化、重複、失敗、破棄／effect再設定と既存本文hostへの影響を検査する。 |
| `App.js`・`AuthContext.js`・`runtime/AppRuntimeBootstrapGate.js` | 参照のみ。provider順序、認証状態の所有者、初期bootstrap gateと子画面の位置は不変更。 |
| 既存Piece API／model／controller／host／modal | 参照のみ。認証通知からpreview発行・再送・保存・画像出力を呼ばない。 |

これはPCE-7 feature flag設計§12に既存の認証状態刷新を接続した限定差分である。新しい認証の正本、外部client、flag resolver、専用bootstrap routeを作らない。共有 `/app/bootstrap` の再取得は非Piece metadataにも及ぶ。成功時の他機能の更新を隠して「Pieceだけの通信」とは呼ばない。入口・本map・manifestへ前回source-ref／runtimeの未同期差分も同じ資料変更単位で反映する。全体01／01A／01B／01Cは既存owner参照として使用し、全歴史を再生成していない。

### 28.2 動作と検証範囲

認証通知の種類やsession本文から有効・権限・プランを推論しない。通知直後に既存の表示判定がOFFを読み、HTTPはコールバックの外へ遅延する。連続通知は予約を置き換え、手動／foregroundのbootstrapが先行すれば予約を取り消す。背景化・破棄でも取り消し、取消済みcallbackは次の予約を消したりHTTPを開始したりできない。破棄で中断した予約・進行中取得はeffectの再設定で必要な一回を再開する。取得失敗はOFFのままで自動retryをしない。

Node v22.16.0の対象5suiteは260 PASS／FAIL0／SKIP0／cancelled0。既存239件は変更なし、新21件。最初の20件は未修正時16 FAIL／4 PASS、旧runtime41件は成功。追加timer回帰1件は初版実装で61 PASS／1 FAILのREDから最終修正で成功した。新検査を期待値の緩和で通していない。再実行や別コピーのpatch replayを件数へ加算しない。

既存本文hostとの合成接続で、認証通知→本文非表示→bootstrap成功後も本文を復活させず、明示操作を待つことを確認した。React hooks／JSX、認証通知／timer、HTTPとnative部品は代替であり、実React reconciliation、Hermes、Supabase Auth、実HTTP／DB、OS、端末、CI、独立review、商品受入れの成功ではない。今回HTTP36件やAPI側の生成検査を再実行した意味でもない。

### 28.3 現在の再開位置

前回のsource-ref GETとRN受取のコードは反映済みのまま、再適用しない。認証通知後のbootstrap刷新のコード差分は本節、前回までのforegroundとGETの実装履歴は§27と既存handoffを参照する。次は同じ保存入力→preview→開発画面のサーバー実効flag供給・操作時強制、InputScreen接続、PIECE_FEATURE_DISABLED連携。参照値や通知をeligible／enabledに昇格させない。

System Context prepareは今回も部分コピーの `tools.cocolon_context` 不在で不成立。現行技術入口が許可する原典直接読取りを用いた。恒久incident、作業規則・Rule18、最新10/03週次方針と関連設計／map／現物を確認したが、全歴史地図・全sourceの新規監査を主張しない。

前回の入口・map・manifestの未反映は今回の同期対象へ含めるが、更新準備とGitHubの反映後確認を混同しない。実DB・env・deploy・build・新依存・main／merge・有効化・実ユーザーデータ・旧Q&A・Emlis／Analysis変更0。実認証／端末の一往復、native画像生成／保存／共有、商品受入れ、10/10目標の達成は未完了。`automatic_progression=false`。

## 29. 2026-10-09 — 開発プレビューの停止応答と既存runtimeへの接続

既存PCE-7 §12の `PIECE_FEATURE_DISABLED` 受取りを、既存API→controller→InputPieceActionArea→AppRuntimeContextへつないだ。新しい公開route、flag resolver、event bus、認証ownerは追加しない。InputScreen未組込み・サーバー未登録の開発コードである。

| Path | 今回の差分 |
|---|---|
| `features/piece/pieceApi.js` | source GET／preview POSTでexact503・code単独の停止応答を通常の通信失敗と区別する。要求・source_ref・同一キー・本文／recipe／3hashは不変更。 |
| `features/piece/PieceCreateController.js` | 停止応答を同じ要求に保持し、明示closeや同じcontextの再設定で再試行可能へ戻さない。現在の要求だけが停止通知を一度発行する。 |
| `screens/input/InputPieceActionArea.js` | 既存AppRuntimeContextをclass contextTypeで参照。現在の停止通知でmodalを閉じ、既存refreshAppRuntimeを一度呼ぶ。古いprops／背景／破棄後の応答を採用しない。 |
| `AppRuntimeContext.js` | 既存Contextのnamed exportだけ追加。再取得・認証・foreground処理、provider配置・非Piece既定値は不変更。 |
| `tests/piece-v2-feature-disabled.test.js` | 追加22検査。停止と通信失敗、古い応答、再取得成功／失敗、同じ要求の再試行抑止を検査する。 |
| `tests/piece-v2-preview-display.test.js` | 既存harnessへContextの代替値を一つ追加。旧検査本文・期待値は不変更。 |

停止時は「Pieceは現在利用できません。」とし、再試行ボタン・本文・保存／exportを出さない。既存bootstrap再取得はPiece表示flagを同期OFFにし、正常な再取得後も生成は別の明示操作である。通常の通信失敗では既存の同じ本文・同じキーによる明示再試行を保持する。共有bootstrapの他機能metadata再取得は既存どおり行う。

検証はNode v22.16.0、対象6suite282 PASS／FAIL0／SKIP0／cancelled0。同じ最終22検査を旧4sourceへ戻して実行すると追加11 PASS／11 FAIL、旧260件は成功。初回の22失敗は新規検査harnessのAbortController不足でNONCREDITとして分離し、因果REDへ含めない。別コピーへの差分再適用と全文一致・282 PASSも確認した。ESMの実7moduleを連結し同一Context参照を確認したが、React・Auth・HTTP・timer・native部品は代替で、実React／Hermes／Auth／DB／端末／CI／独立review／商品受入れの成功ではない。

今回の503は停止コードのRN受取側の限定対応であり、サーバーの発行statusや実効flag制御の検証ではない。source GETの停止コードは読めるが、GETの画面callerは未接続。次の直接残件はサーバー実効flag供給・操作時強制と、本人の保存入力→InputScreen→同じpreviewの接続。native画像生成／保存／共有、capabilities／quota、実認証／DB／端末、商品受入れと10/10目標は未完了。

System Context prepareは部分コピーのmodule不足で不成立、既存正本の原典直接参照を継続した。恒久incidentを全文再読し、同じ会話で確認した作業規則・全体地図の関連役割・最新10/03週次方針と今回の対象現物を照合した。全歴史地図・全sourceの新規監査は主張しない。資料の準備とbranch反映・再取得確認は別に記録する。実DB・env・deploy・build・新依存・main／merge・有効化・実ユーザーデータ・旧Q&A・Emlis／Analysis変更0。`automatic_progression=false`。


## 30. 2026-10-09 — 中断済みB14-A実装の復元確認

### 30.1 反映済みの現在地と今回の再開

API `aa6cf858ee8d258772fc1d9b96ac5d27133c53df` は中断前の反映済みcommitで、親は `fa174b8ffd308be1374cc4bacc108e3eff0e2c6b`。再開時Cocolonは `d553a6a864e09aab87961f40a67aec557ae45f59` のままで、当該APIの資料同期は未実施だった。APIを書き直さず、現在のsource/testを復元・再検査し、本map・既存入口・manifestの同じ3点へ同期する。以下の再検査と、GitHubの資料反映後確認は区別する。

PCE-7の既存8フラグとPCE-8 B14-A ownerを使うCODE_DISABLEDのpreview sliceである。requestedは機能の要求、readyはその機能の非フラグ前提が成立したことをサーバー構成側が渡す値であり、要求・TTL・renderer・source_refからreadinessを推論しない。今回その構成をproductionへ供給する処理や環境変数は追加していない。新しい認証owner・公開管理API・flag名・依存は0。

| API path（ai/以下） | 現在の責務 |
|---|---|
| `services/ai_inference/piece_v2_runtime_control.py` | app-scopedなrequested/readyの両方が厳密なtrueのときだけ有効とし、既存PCE-7のフラグ依存も照合。欠落・不正はOFF。プロセス共通cacheやクライアントoverrideなし。 |
| `services/ai_inference/api_app_bootstrap.py` | 既存bootstrapとstartupに同じresolverの実効booleanだけを投影。非Piece情報は保持。requested/readyの内部値は返さない。 |
| `services/ai_inference/piece_v2_source_ref_http.py` | 認証後・adapter呼出前・返却前にpreview flagを照合。既存7項目のsource_refとclosed errorを保持。停止は503/PIECE_FEATURE_DISABLED。 |
| `services/ai_inference/api_piece_v2.py` | preview POSTの認証後・service前・RPC送信直前・返却前で同じflagを照合。観測済み停止をB5のエラー変換後も保持。既存要求・キー・TTL・renderer・本文projectionは保持。 |
| `tests/piece_v2/test_b14a_piece_v2_runtime_control.py` | 49件のresolver/ASGI制御検査。source/service/認証/RPC等の境界は代替。 |
| `tests/piece_v2/test_b05_source_ref_http_candidate.py` | 既存fixtureだけに明示的な合成ready/requestedを追加。従来検査本文・期待値を保持し、既存parameterが停止codeも検査。 |
| `tests/piece_v2/db/test_b05_reviewed_preview_issuance.py` | 既存隔離app fixtureへの合成ready/requestedの5行追加だけ。今回このnative DB suiteは再実行していない。 |

上記7pathの一commit比較を確認した。最初の6pathの実行用完全bytesは再取得したGit blobと一致し、追加のpure contractも既存の完全bytesを用いた。native fixtureは今回差分と対象行を確認したもので、全native suite再監査・実DB成功へ換算しない。

### 30.2 操作時の停止と未完了境界

OFFなら本人認証後に503/PIECE_FEATURE_DISABLEDを返し、原入力取得・生成service・RPCを始めない。未認証は401のまま。body受信中のOFFはservice開始を止め、生成後のOFFは未送信RPCを止める。送信済みRPCの処理中にOFFとなった場合は本文返却を抑止するが、既に送ったDB操作を取り消した・rollbackしたとはしない。自動retryは0。B5内のエラー変換や同一要求中の再ONで、いったん観測した停止を通常通信失敗へ戻さない。

制御を接続したHTTP操作はsource-ref GETとpreview POSTだけである。preview取消し・変更、保存・所有者履歴/詳細/公開切替/削除等の全操作へ制御を追加した結果ではない。既存旧Q&A・Emlis・Analysisの経路を変更していない。安全性審査・source版照合・保存済み再送・本文とrecipeの整合をフラグで代替しない。

### 30.3 再開後に実行した検査

Python3.13.5 / FastAPI0.128.2 / Starlette0.50.0 / httpx0.28.1 / pytest9.0.2でAPI2suite **86 PASS**。Nodev22.16.0で無変更RN6suite **282 PASS**、FAIL/SKIP/cancelled0。API86は従来36＋既存parameterの停止code1＋B14-A49で、86個の新規欠陥修正ではない。中断commitに記録された49件の修正前41 FAIL/8 PASSは先行実行の記録として区別し、今回新たにそのREDを実行したとはしない。

同じAPIの実ASGI応答4packet（bootstrap ON/OFF、source-ref GET停止、preview POST停止）を既存RNの実API/controller/host/runtimeへ渡した。サーバーOFF時のsource/service/RPC呼出し0、RNのプレビュー要求1回、初期を含むbootstrap取得2回、modal終了、再試行抑止、古い本文を戻さないことを確認した。source GETの停止解釈も確認したが、その画面callerは未接続。プローブの最初の失敗は公開viewに存在しないcode欄を読んだ確認スクリプトの誤りで、既存のmessage欄へ照合を修正した。製品コード・既存検査期待の修正ではなく、商品不具合として数えない。

無関係なcancel storeのtop-level importはnever-call代替、API検査ではBearer/source/service/RPCと一部projection/bootstrap依存、RNではReact/Auth/timer/通信/native部品が代替である。実React/Hermes、実Supabase/Auth/PostgREST/DB、実CMEE生成、OS/端末、CI、独立review、商品受入れの成功ではない。完全bytes一致は対象範囲の根拠であり、全repositoryのcheckout・全検査成功ではない。

### 30.4 同期・次の直接作業

今回の原典確認は恒久incident全文、現在の作業ルール入口、同じ会話で確認済みのCURRENT_RULES/Rule18・全体地図01/01A/01B/01Cの関連役割・10/03週次方針、PCE-7/PCE-8、現在のsource/test/mapへ接続した。全歴史地図の全行や全sourceの新規監査は主張しない。fresh System Context prepare成功は未成立で、既存技術正本が認める原典直接参照を使用した。部分コピーの既知のmodule不足を追加の準備工程へ拡張しない。

次の主作業は、本人の保存入力からInputScreenを通し同じpreviewを開く接続である。稼働構成のreadiness/TTL/renderer供給・ルート登録、実認証/DB/端末の一往復と必要な個別承認は別に残る。フラグだけで適格性・権限・renderer合格を作らない。取消し/保存済み等の未接続制御、capabilities/quota、native画像生成/取り出し/保存/共有、正式商品受入れも未完了。B14-A全体・B10全体・10/10目標を達成済みにしない。

API source反映は中断前、Cocolon資料は本復旧での別repository変更であり、同時原子的反映ではない。旧source-ref・認証刷新・停止受取patchを再適用せず、既存履歴と前提を保持する。実DB・env・deploy・build・依存追加・main/merge・有効化・利用者データ・旧Q&A・Emlis/Analysis変更0。`automatic_progression=false`。


## 31. 2026-10-09 — 保存入力IDから既存開発hostへのsource-ref接続

### 31.1 実装と直接の接続

Cocolon PR #30 `c1485bf13e4e3a1c57b52037cb13d802f568f308`、親 `d553a6a864e09aab87961f40a67aec557ae45f59`。API PR #3 `aa6cf858ee8d258772fc1d9b96ac5d27133c53df` は無変更。

| path（Cocolon） | 今回の変更 |
|---|---|
| `screens/input/InputPieceActionArea.js` | 既存context方式を維持し、保存入力ID・本人照合用ID・呼出し元の同一キーだけを受け取るsavedInput方式を追加。既存runtime predicate→明示source-ref GET→既存controller→別の明示preview POSTを接続。新しいcontroller、API契約、生成作者を作らない。 |
| `tests/piece-v2-saved-input-host.test.js` | 追加21件。実際の既存JS各ownerを評価し、保存参照取得とpreviewの別操作、否認、同じキー、遅着応答、runtime/背景化、同じ入力へ戻った時の表示更新を確認する。React/native/Auth/HTTP等は代替。 |

    caller-supplied saved input ID + expected owner + unchanged POST key
      -> existing current AppRuntimeContext predicate
      -> explicit GET /emotion/piece/source-ref/{saved_input_id}
      -> exact existing seven-field source_ref
      -> existing PieceCreateController context, without start
      -> separate explicit preview action
      -> existing POST /emotion/piece/preview
      -> same model / three-hash display check / full-text modal

source-ref取得前に生成CTAは出さず、取得用操作だけを置く。取得成功を安全性・保存・export権限へ変換しない。原入力・Emlis/Analysis本文・tier・quota・tokenをhostへ加えず、キーを生成・正規化・交換しない。native画像の部品ではない。InputScreenから本hostへのimport/callerは、今回もまだない。

### 31.2 状態・失敗・不変条件

同じ本人/runtime内では前のrequest/keyの対応を既存controllerへ保持し、別の保存入力を同じキーへ付け替える要求を拒否する。入力・本人・キー・runtimeの変更はrender時点で旧表示を隠し、遅いGETを新しい状態へ採用しない。背景化・unmount・取得中のcloseでは試行を無効化する。取得中の連打は一回のGETに限定する。

GETの停止は通常の通信失敗と分離し、現在の要求だけが既存bootstrapを一回再取得する。古い要求の停止は新しいアカウント/runtimeを再取得しない。失敗時の原文・認証情報・例外詳細を表示せず、既存の閉じたメッセージを使う。GETの一時失敗とPOSTの一時失敗の再試行は明示操作だけで、後者は同じ本文・キーを維持する。再取得・foreground・runtime復帰で本文を復活・再生成しない。

同じ保存入力へ戻った後に、controllerが同じcontextのため通知を省略する場合にも、sourceのready遷移自身が表示更新を通知する。追加検査で未修正版の失敗を確認して修正した。React stateはrevision/openだけで、sourceや本文を保持しない。

### 31.3 検証事実と限界

Node v22.16.0で最終7suite、303 PASS／FAIL0／SKIP0／cancelled0。既存6suite282件の全bytesは添付復旧JSONの検証済み版と一致し、変更していない。追加21件の同じ最終test bytesを元hostへ戻した再実行は21 FAIL／既存282 PASSであり、collection/import失敗ではなくcall-phaseの失敗だった。既存hostへ戻した試験後、変更済みhostを復元した。初期のUUID正規表現不備とVMを跨ぐ配列比較のtest harness不備は別の途中失敗記録で、最終の21件の原因確認とは混同しない。

実行したのは実際のPiece API/model/controller/hostのソースであるが、React reconciliation・native描画・HTTP/Auth・runtime publication・clockは代替である。成功例のsource/preview packetも合成で、実保存入力からのCMEE生成結果ではない。InputScreenのmount、実Auth/DB/端末、CI、独立review、商品受入れを実施したとはしない。前回API86件・ASGI4packetの再実行も行っていない。初期試行と最終RED/GREENのログは継続資料へ保持する。

読取りは現行作業ルール、恒久incident全文、全体地図01/01A/01B/01Cとcurrent入口の関連範囲、10/03週次のPiece主経路・完成条件、PCE-6 RN/PCE-8 B10、対象現物を照合した範囲である。全歴史地図・全sourceの新規全面監査やfresh System Context prepare成功とはしない。原典直接参照を使用し、今回prepareを実行したとは記録しない。

### 31.4 残件と次の一作業

InputScreen本体への保存成功ID・本人/観測状態・同一キーの受渡しとhostの組込みが、次の直接残件である。`screens/InputScreen.js`の `submitEmotionInput`→`submitResult.id`→既存Emlis表示経路は読み取ったが、今回は変更していない。本hostの開発用接続を、実アプリの入力選択→preview完了へ昇格させない。

稼働構成のreadiness/TTL/renderer供給・API登録、実認証/DB/端末の一往復、取消し/保存/履歴/削除等の残る操作制御、capabilities/quota、native画像生成/取り出し/保存/共有も残る。これらを削減・完了・承認済みにしない。前回の§30を含む入口・map・manifestの同期は、本候補の生成とGitHub実反映を分けて確認する。

`STRUCTURE_MAP_DELTA_UPDATED`は本hostの保存参照取得責務と現行次作業の記録を指す。新しい地図や管理機構は追加しない。GPT-6 Astra Pro / CHAT_PRO_OK、華恋単一実行。実DB・env・deploy・build・依存・main/merge・有効化・利用者データ・旧Q&A・Emlis/Analysis変更0。B10全体・Piece全体・10/10完成・正式商品受入れは未成立。`automatic_progression=false`。

## 32. 2026-10-09 — InputScreenから直前の保存入力を渡す開発経路

### 32.1 同じ未完了経路を画面へ組み込む

実装commitは `f65c19e01d630a31499414fea10fb20eecff0c5c`。§31のhost、既存source-ref GET／preview POST／本文表示を作り直さず、`screens/InputScreen.js` の保存成功 `submitResult.id` からbody-freeなsavedInputを渡す。変更する製品ソースはInputScreenのみ。新検査は `tests/piece-v2-input-screen.test.js`。本map、既存Piece入口、manifestを同じ変更範囲へ同期し、PCE-6／PCE-8の契約や旧Q&Aの公開経路は変更しない。

    InputScreenの本人入力保存成功
      -> 応答時の本人／画面生存／選択ticket／実効表示flagを照合
      -> 保存ID + 本人照合ID + 選択に固定した不透明キー
      -> 既存Emlis表示を閉じた後のHome「直前に保存した入力」
      -> 本人の明示source-ref GET（保存／terminal適格性はサーバー判断）
      -> 別の明示preview POST
      -> 既存modelの3hash照合と同じcanonical本文／画像設定表示

Emlisのopenは通信不明のreaderを表示する場合もあるため、openのbooleanや本文の存在からsource適格性を作らない。確認用の操作と、GET成功後だけの作成CTAを分離する。Emlis処理・原入力／観測本文・source_refの7項目・POST契約・画像設定の意味・本文作者は変更しない。今回の選択は直前に保存した一入力であり、履歴一覧から任意入力を選ぶ実装ではない。

### 32.2 同一要求と画面境界

キーは既存index.jsで最初に導入されるrandom-values polyfillのgetRandomValuesを使って保存選択ごとに一度作る。新依存・時刻／本人ID／保存ID由来のキー・Math.random fallbackは追加しない。キーの発行失敗ではPiece選択を作らず、入力保存の成否を変えない。GETではキーを送らず、明示POST／同一再試行へ同じキーを渡す。

InputScreenは本文でなくsavedInputとlocal lifetime／ticketだけを保持する。本人／tutorial／resetの変化はrender境界で旧選択を隠し、画面blur・破棄では遅れた保存結果を無効にする。未保存、不正ID、保存失敗・timeout、OFFでは選択しない。次の入力編集中、Emlis／旧Piece／起動／下書きmodal表示中にはhostを混在させない。hostの背景化・取消し・期限・停止応答処理は継承し、再表示で自動GET／POSTや本文復活を起こさない。

### 32.3 検証と限界

Node v22.16.0、既存7検査ファイル303件＋新規29件の計332 PASS／FAIL0／SKIP0／cancelled0。既存7ファイルおよび既存host／API／model／controller／modal／runtimeのbytesは§31の反映済み版と一致し、変更していない。最終の同じ29件を元InputScreenへ戻した比較は16 PASS／13 FAILで、既存303件は前後とも成功した。修正前の13件は画面callerがないことに結び付くcall-phase失敗で、collection失敗ではない。

最初の試行はnew29件が元画面15 PASS／14 FAIL、候補26 PASS／3 FAILだった。VMを跨いだ配列比較と、mockの下書きcallbackが毎回別identityとなる不備を新検査側だけ直した。これらを製品の欠陥解消や最終causal REDに混ぜない。保存成功→観測閉鎖→実host→GET→POST→modal全文一致、同一キー再試行、失敗／未確定入力、本人切替／ABA、離脱／破棄／reset、新入力編集中を最終集合で確認した。

全文のInputScreenをTypeScript 5.8.3でJSX／module構文変換して評価した。検査は実Piece JSを呼ぶが、React reconciliation／hooks、Home／Emlis、認証、通信、乱数、native描画、時刻は検査用代替で、source／preview packetは合成である。repositoryの指定TypeScript 5.2.2での実行、実React／Hermes、実Supabase／DB／CMEE生成、端末、全RN契約suite、CI、独立review、商品受入れは未実施。本文生成品質の新しい合格を、この画面配線検査から認定しない。

### 32.4 現在の残件と読取り

InputScreenのコード上の呼出しは本節で接続した。次の直接残件は、同じ画面が呼ぶAPIの未登録と稼働構成のreadiness／TTL／renderer供給である。実環境の適用／有効化は別承認境界で、今回実施しない。capabilities／quota、取消し・保存済み等の全操作制御、native画像生成・取り出し・保存・共有、実認証／DB／端末の一往復と正式商品受入れも残る。B10全体・Piece全体・10/10完成を認定しない。

現行前提資料・作業入口／CURRENT_RULES／Rule18、同じ会話で参照した全体地図01／01A／01B／01Cとcurrent mapの関連責務、PCE-6 RN／PCE-8 B10、最新10/03週次の主経路を継承し、今回InputScreen全文・Emlis reader・API client・index.js・package.json等を照合した。恒久incidentは今回も全文を再読。部分materializationでSystem Context prepareを一度実行したがtools.cocolon_contextがなく不成立、正本が認める原典直接参照を使用した。全歴史地図／全repoの全面新規監査ではない。

`STRUCTURE_MAP_DELTA_UPDATED`。華恋／GPT-6 Astra Pro／CHAT_PRO_OK、Rule18§0・§11.3内の単一実行。API repository・実DB・env・deploy・build・依存・main／merge・有効化・利用者データ・旧Q&A・Emlis／Analysis変更0。GitHub反映は応答だけで完了にせず、対象bytes／変更path／最終headを別途再取得して照合する。`automatic_progression=false`。

## 33. 2026-10-10 — DB4本適用済み・実接続に必要な共有API採用

### 33.1 先行実装と検証を継承する

API PR #3のheadは `e81c112900f5439a49cd99c7178c2959237984c3`、今回の資料更新前Cocolon PR #30は `bc8c2ef1a9b67a8af549251c0bda2fce45abdf95`。InputScreenの `f65c19e0` と既存hostを保持する。APIの `piece_v2_runtime_control.py::create_piece_preview_application` は、source-ref GET、preview POST、bootstrap、startupの4経路を持つ独立した開発appとして既に実装済み。旧 `register_piece_preview_routes` 候補を再適用しない。

[10/09実装記録](https://github.com/MassyuRed/mashos-api/pull/3#issuecomment-6078985237)と[CI run 37916159645](https://github.com/MassyuRed/mashos-api/actions/runs/37916159645)を再取得した。既存契約146件と実CMEE/B9→限定安全性判定→service/store→隔離PostgreSQLの13件の成功は先行実行の証拠であり、今回再実行した件数ではない。Bearer照会・保存元取得・PostgREST transport・TTL/rendererは検査用代替。RN332件も先行結果である。実Auth、実利用者の保存入力GETから同じInputScreenまでの一往復、実機画像の成功へ換算しない。

### 33.2 実DBの適用結果

同じ会話の先行工程で、`cocolon-project / oeahmpmigszggnkyiivq` を確認し、既存原典全文のままSupabase `apply_migration` を001→004の順に各1回実行した。各段階で構造・権限・履歴を確認し、最終view/ACL照合は **2026-10-10 10:46:43.976675 JST**。今回の資料同期ではDB照会・再適用を行っていない。

| 既存SQL（supabase/migrations/） | 記録されたmigration version | 状態 |
|---|---|---|
| 20260808_001_piece_v2_legacy_read_bridge.sql | 20261010014326 | 適用・確認済み |
| 20260808_002_piece_v2_foundation.sql | 20261010014413 | 適用・確認済み |
| 20260808_003_piece_v2_rls_and_staging.sql | 20261010014441 | 適用・確認済み |
| 20260808_004_piece_v2_atomic_functions.sql | 20261010014516 | 適用・確認済み |

8テーブル・2ビュー・5関数名／6シグネチャが存在し、ENABLE＋FORCE RLS、予定policy、service_role限定SELECT/EXECUTE、clientの直接アクセス禁止、constraint/index、6関数本文hashを照合済み。旧 `public.pieces` の定義・ACLは適用前と一致。履歴は既存4＋Piece4の計8件で重複なし。詳細・SQL blob・各段階の結果は[API適用記録](https://github.com/MassyuRed/mashos-api/pull/3#issuecomment-6092348061)、対応する[アプリ側記録](https://github.com/MassyuRed/Cocolon/pull/30#issuecomment-6092352103)を参照する。

対象4本の未適用は0。**古いmanifestや本mapの履歴にある未適用記述を根拠に再実行しない。** 今後DB変更が必要な場合は、その時点の実履歴・catalogと照合する。前回Chatの内部拒否理由は今も不明だが、Workの4呼出しは成功した。解除待ち・サポート回答待ちを現在のDB停止理由にしない。DB準備完了と稼働readinessを分ける。

### 33.3 設定だけでは閉じない実接続の不足

| owner | 確認した現在の構造 |
|---|---|
| Cocolon `screens/InputScreen.js` → `lib/api/home/emotionSubmitApi.js` | 入力保存は共有 `lib/apiClient.js` 経由の `/emotion/submit`。 |
| `features/piece/pieceApi.js` | source-ref／previewも同じapiFetchと既定API base。個別base指定なし。 |
| `AppRuntimeContext.js` | 表示flagは同じbaseの `/app/bootstrap` から取得。 |
| API `app.py`／`api_emotion_piece.py` | 共有appは旧 `POST /emotion/piece/preview` を登録。新source-refと新runtime stateは未供給。 |
| `piece_v2_runtime_control.py` | 専用factoryの引数供給・4経路の結線は実装済み。`/emotion/submit` は持たない。 |
| `api_contract_registry.py`／`ai/docs/PUBLIC_API_REGISTRY.md` | 共有previewの台帳は旧 `emotion.piece.preview.v1`。`middleware_api_contract.py` もこの台帳を使用する。 |

したがって専用factoryへ共通baseを付け替えるだけでは入力保存が成立せず、共有appへ新previewを後付けするだけでは同一method/pathが重複する。未呼出helperや起動CLIを増やしても解消しない。今回これらを追加していない。共有appの実際の配置状態や端末接続は、ソース読取だけでは確認済みにしない。

### 33.4 次の具体的な変更範囲と実行境界

次に必要なのはB10の実接続に関わるB12-Cの採用確認であり、以下を一組としてレビューする。

1. `app.py` と `api_emotion_piece.py` の登録構成で、入力保存・bootstrap・非Piece機能を保ち、新source-refとpreviewを同じappへ接続する。同じPOST pathのownerは1本とする。未完成の全v2 routerを登録しない。
2. `api_contract_registry.py`、`ai/docs/PUBLIC_API_REGISTRY.md`、既存契約検査を、新saved-source DTOの採用と同時に整合させる。旧v1 headerのまま新DTOを返さず、未登録routeを先に公開済み台帳へ記載しない。
3. 既存resolver/validatorへpreviewのrequested／readyと採用TTL／rendererを渡す。値・readiness根拠は未確定。DBの存在や検査用600秒／synthetic-renderer.v1を稼働承認へ流用しない。
4. 同じ接続先で入力保存・bootstrap・参照GET・preview POSTの結線、重複登録なし、OFF時停止を隔離環境で検証する。旧Q&Aの到達性変更はPCE-6 §7／§11とPCE-8 B12-Cの個別境界に従い、片側だけの変更で既存clean-cutover条件を緩めない。

上記は具体的な次変更候補であり、今回ソースへ適用・稼働承認したものではない。元の依頼は旧Q&A切替・deploy/env/activation/native build/main mergeを除外しているため、その境界を越える変更は実行しない。既存ソースが不足している箇所と、未承認／未確認の環境条件を区別する。実Auth・本人の保存入力・同じInputScreenの一往復、その後のcapabilities/quota・残る操作制御・native画像保存共有・商品受入れも未完了。

今回の変更は既存入口・本map・manifestの3資料だけ。新しい起動CLI、helper、テスト、CI、依存、API/RNソース、SQL変更は0。確認済みのDB適用結果と専用factoryを現在の入口へ反映し、次の実接続変更を確定する資料同期である。恒久incident全文、現行作業ルール、全体地図の関連owner、最新10/10 weekly review §1.4／§5.5と原典を確認。fresh System Context prepare成功、全repo全面監査、新規実機検証は主張しない。10/10週次の実機順序・12/18公開目標を維持する。

`STRUCTURE_MAP_DELTA_UPDATED`。Workの読取専用補助を用い、書込は華恋root。GitHub反映後に3path全文・変更path・PR headを再取得して照合し、両PRへ結果と再開位置を記録する。`automatic_progression=false`。

## 34. 2026-10-10 — 共有APIの切替準備・隔離検証（稼働切替なし）

### 34.1 今回の承認と反映範囲

Mashから「稼働環境は切り替えず、切替用コードの準備・隔離検証まで進めてよい」への明示承認を受けた。§33.4の「未承認」はその時点の履歴であり、この限定範囲を再承認待ちへ戻さない。APIの準備commitは `fed81845a0667d58bf84ce02dd94c700fc68d186`、最終検証commitは `875dca35c02715c8f572344c78715850862d2902`。Cocolonは `3cabfbb7a10c9fb72c27a59769b8d7b23efec0a3` を今回の資料変更のpreimageとした。

`app.py::create_application(piece_preview_configuration=...)` へ共有appの組立をまとめ、明示dictionaryを渡した場合だけ、既存 `create_piece_preview_application` を同じ共有APIの構成に使う。別base・起動CLI・別の生成serviceは追加しない。引数を省略した通常のmodule-level `app` は旧構成を維持する。空dictionaryの候補は全PieceフラグOFFであり、ONには既存requested／ready・TTL／renderer検証が必要である。検査値を稼働値に採用していない。

| owner | 今回の変更 |
|---|---|
| `app.py` | 共有登録・middleware・shutdownを同じfactoryへ集約。入力保存・bootstrap・非Piece登録を保持し、候補は既存4経路factoryを利用する。 |
| `api_emotion_piece.py` | 既定trueのpreview登録選択を追加。候補では旧previewを登録せず、同じPOST pathのownerを新handler1本にする。既存処理本体は変更しない。 |
| `api_piece_compat.py` | 候補だけ旧 `/emotion/reflection/preview` aliasを未登録404にする。旧DTOを新handlerへdelegateしない。defaultでは従来どおり。 |
| `api_contract_registry.py`／`middleware_api_contract.py` | app別の候補台帳を使い、previewを `emotion.piece.preview.v2`、source-refを `emotion.piece.source_ref.v2` とする。default台帳・policy versionは維持し、flagをOFFにしても契約をv1へ偽装しない。 |
| `ai/docs/PUBLIC_API_REGISTRY.md` | default台帳と候補の差、未登録alias、未完了のM5を明記する。 |
| 追加2検査／既存隔離workflow | shared HTTP接続・契約とnative保存・再取得を検証する。既存fixture／SQL／13件／146件は変更しない。 |

APIは上記9path、Cocolonは既存の本map・入口・manifestの3pathだけ。InputScreenと既存host・API/model/controller、CMEE/Emlis/Analysis、SQLを作り直していない。他の旧Piece／Q&A経路は候補にも残るため、**M5／B12-C全面移行完了・旧Q&A残存0ではない**。これはPCE-6 §7、PCE-7 §7〜8が区別する非稼働準備の範囲である。

### 34.2 実行した隔離検証と途中失敗

[CI run 38016668498](https://github.com/MassyuRed/mashos-api/actions/runs/38016668498) は最終commit `875dca35c02715c8f572344c78715850862d2902` でsuccess。共有HTTP新規16件＋既存公開契約10件＝26 PASS、共有native新規2 PASS。既存preview契約146件・既存composed native13件も再実行してPASS、workflow全20検査batchの合計は1,452 PASS／FAIL0／SKIP0。Python 3.12.15、pytest 8.4.1、FastAPI 0.143.0、PostgreSQL 16.15。従来のPydantic validatorとon_eventの非推奨警告は残る。サーバーlifespan方式の変更は今回行っていない。

共有HTTP検査は実app組立・middleware・submit/preview/source-ref handlerを使い、Bearer、保存元、submit command、preview service/RPC/projectionを合成で置換する。新DTO validatorは実物で、旧raw-inputの拒否・同一baseでの順序・一意登録・app間の契約とstate分離・OFF/Auth順序を確認する。

native2件は既存B5 fixtureのguard付き使い捨てPostgreSQLを使用する。Bearer・保存元IO・PostgREST transport・active-user Auth照会は合成、CMEE/B9・限定review・orchestration・response projection・native SQLは実物。本文／3hash／DB行の一致、別appへの同じキーで再取得、再生成なし・行1件・quota0、OFF時の生成／書込0を確認する。外部active-user照会はテスト境界でのみ置換し、製品middlewareは保持する。実Auth、ASGI lifespan、実利用者入力、RN実機を検証したとはしない。

最初の [run 38016471168](https://github.com/MassyuRed/mashos-api/actions/runs/38016471168) は共有app importで `FastAPI.add_event_handler` が存在しないcollection errorとなった。今回の組立変更で導入した登録方法の不備であり、安全性拒否・DB権限不足ではない。既存と同じ `app.on_event("shutdown")(handler)` に1行修正して再実行した。検査の期待値・fixtureを緩めていない。最初のnative2件は未到達であり、成功件数に含めない。

### 34.3 現在地と次の具体的対応

共有baseの構成不足に対する切替用source準備・今回の隔離検証は完了。稼働構成の採用と実機接続は未実施である。次は、採用するTTL／rendererとrequested／readyの根拠、旧経路の残存を解消するPCE-6／PCE-7 M5条件を確定し、稼働変更の許可範囲と照合する。その後の実Auth→本人の保存入力→同じInputScreenの一往復は別の実接続証拠であり、現在のCIを代用しない。capabilities/quota・他操作の全制御・native画像保存共有・商品受入れも未完了。

実DBの001〜004は§33.2の適用済み記録を保持し、今回再照会・再適用していない。対象4本の未適用0を未適用へ戻さない。今回の稼働env変更・deploy・activation・native build・main merge・利用者データ試験・旧入力削除は0。稼働環境が切り替わったとは記録しない。

現行ルール、恒久incident全文、前提／全体地図の関連owner、Piece入口・current map・manifest、最新10/10 weekly reviewと両PR記録を継承・照合した。fresh System Context prepare成功や全repoの新規全面監査は主張しない。Workの読取専用補助レビューを使用し、書込は華恋root。公開後の全文・変更path・headと両PRへの結果記録は再取得して確認する。

`STRUCTURE_MAP_DELTA_UPDATED`。B10全体・M5・Piece全体・実機プレビュー・画像保存共有の完了とはしない。`automatic_progression=false`。



## 35. 2026-10-10 — 保存・本人操作の機能停止を既存APIへ接続

### 35.1 対象と根拠

§34の次工程としてPCE-6／PCE-7の稼働条件を原典と現物で照合した。preview以外の既存保存・本人操作にはサーバー実効フラグの確認がなく、停止時にも処理へ到達できる具体的な不足があった。今回のMashのPiece続行指示、先行の非稼働切替準備・隔離検証承認、Rule18の既存設計内実装範囲に基づき、PCE-7 §5／6／9の未接続だけを補修した。分類はDIRECT_PRODUCT_OR_ACCEPTANCE_WORK／TECHNICAL_CREDIT。華恋rootが書込を担当し、補助agentは読取reviewのみ。

対象API commitは `227bacf8a1925345fc680a6b54d6e0ba484e6f27`。製品変更は `ai/services/ai_inference/api_piece_v2.py` 1file、既存B6／B7検査4file。resolver・service・store・SQL・共有app・RNは変更しない。全v2 routerと保存／本人操作は引き続き稼働app・共有preview候補に未登録であり、この変更は有効化ではない。

| 操作 | 同じresolverで要求する実効フラグ |
|---|---|
| 保存 | save（依存preview）、public指定の場合だけpublic_write（依存public_read）を追加。既存schemaで正規化した値を使い、空白付きpublicも同じ扱い。 |
| 本人履歴・詳細 | owner_read。生成・保存・公開・exportの停止とは独立。 |
| 公開範囲変更 | visibility_toggle（依存owner_read／public_read）、public対象にpublic_writeを追加。既存のprivate-target-only例外を新設しない。 |
| 本人削除 | delete（依存owner_read）。生成／保存／公開停止中でも健康な本人回復を保持。 |
| preview取消し | 新しいフラグ条件なし。既存認証・所有権・revisionと取消RPCを保持。 |

認証後・本文検証前に確認し、既存のIO注入点を使ってDB読取／書込直前と完了後、結果返却前にも確認する。一度観測したOFFを要求内で保持し、service/storeの閉じたエラー変換を通っても503／`PIECE_FEATURE_DISABLED`を返す。自動retry・取消SQL・別設定resolverは追加しない。送信済みRPCのcommitを後から取り消したとは扱わず、書込後の停止はACKを返さず状態不明を保持する。既存の共有GET transportの限定再試行は維持する。task cancellationは伝播する。

### 35.2 検証

[CI run 38017728318](https://github.com/MassyuRed/mashos-api/actions/runs/38017728318) はAPI `227bacf8a1925345fc680a6b54d6e0ba484e6f27` でsuccess。既存workflow全20検査batchは1,489 PASS／FAIL0／SKIP0（先行1,452件に今回37件追加）。Python 3.12.15、pytest 8.4.1、FastAPI 0.143.0、PostgreSQL 16.15。既存の共有候補・default契約・native接続検査も成功し、Pydantic validator／on_eventの既存非推奨警告は残る。local pytestは実行していない。

新規検査は、既定OFF・認証優先・公開のみ停止・public正規化・依存フラグ・本人回復・読取／source照合中停止・RPC送信後停止と再送なし・停止後の再ONで同要求を復活させないこと・取消し継続を確認する。native PostgreSQLではsource照合中停止によりpreviewが未消費のまま、保存RPC送信0・quota消費0であることを確認する。既存の正常系fixtureへ明示requested／readyを供給し、既存期待値とSQLは変更しない。検査用readyを稼働readyへ採用しない。

実Auth／実PostgREST／本人データ／端末の検証ではない。正式商品受入れ、B14-A全体、M5、Piece全体完成を主張しない。GitHub反映後、変更5pathの全文とcommitの変更pathを再取得して一致を確認した。

### 35.3 次の位置と維持する境界

保存・本人操作のフラグ未接続は今回の対象範囲で補修。次は同じ実機利用経路の未完成部分（capabilities／quota、保存・本人操作のRN接続、renderer／画像保存共有）を完成させ、PCE-6 M5／PCE-7 §8の一括切替条件へつなぐ。旧経路を残したままpreviewだけを有効にすることをM5成立へ読み替えない。

旧quota／publish／cancel、reflection系、Nexus旧Piece、`/piece/*`、`/mymodel/qna/*`の残存と、稼働TTL／renderer／requested／readyの採用根拠は継続残件。検査用600秒やsynthetic-rendererを稼働値にしない。稼働変更の前には対象版・設定・旧経路移行・復旧方法を具体化して既存承認境界と照合する。

DB001〜004適用済みの証拠は§33.2を維持。今回DB再照会／再適用・env／deploy／activation／native build／main merge・利用者データ試験0。Emlis／Analysis変更0。最新weekly review §5.5の実機順序と12/18公開目標を保持。

System Context prepareは実行したが、浅いcheckoutで既定の祖先commitとの連続性を証明できず終了code2となった。prepare成功とはせず、System Context入口が認める原典直接読取で、前提・全体構造／ファイル地図・current map・PCE原典・今回の実ファイルを確認した。補助機構の再開発は行わない。読取reviewで新しい検査のGET再試行回数の不一致を指摘され、共有clientの既存仕様どおりに固定してからCIへ反映した。

`STRUCTURE_MAP_DELTA_UPDATED`。現在のAPI制御責任を本mapへ反映し、入口・manifestを同じ資料更新で同期する。`automatic_progression=false`。


## 36. 2026-10-10 — 本人の保存利用枠を返すquota APIと読取専用RPC

### 36.1 実装と権限の接続

MashのPiece続行指示と既存の非稼働コード準備・隔離検証承認に基づく、PCE-3 quota §12／PCE-6 API §3／PCE-8 B5の未接続部分。API commit `d3904888f31f105b8c77bcfda9ec9cc80aa5be0b`。分類はDIRECT_PRODUCT_OR_ACCEPTANCE_WORK／TECHNICAL_CREDIT。保存利用枠の計算は既存`project_piece_quota`を再利用し、本文作者・旧quota・保存transactionを作り直さない。

| 変更owner（mashos-api） | 責任 |
|---|---|
| `ai/services/ai_inference/api_piece_v2.py` | 未登録routerの静的`GET /emotion/piece/quota`。認証由来ownerだけを使い、query／bodyを拒否、no-storeと閉じたエラーを返す。 |
| `ai/services/ai_inference/piece_v2_quota.py` | 既存投影へservice-only RPCの閉じたsnapshotを接続。失敗・欠落・不正応答を503へ閉じ、free／使用0へ偽装しない。 |
| `supabase/migrations/20261010_005_piece_v2_quota_read.sql` | 新規の非稼働SQL候補。`piece_read_quota_v2(uuid)`だけを追加する。既存テーブル・データ・ACL・RLSは変更しない。 |
| `ai/tests/piece_v2/test_b05_piece_v2_quota_api.py`／既存隔離workflow | Auth／transport合成HTTPと、既存B4使い捨てDB・SQL保存削除・実RPCへの接続検査。新しいworkflowや依存は追加しない。 |

最初の直接GET案は、読取reviewでM2〜M4がquota ledgerへservice_role SELECTを許可していないと確認して採用を中止した。fixtureの権限を緩めず、原典のservice-only RPC境界に合わせた。直接GET案はGitHub未反映・未実行であり、稼働失敗や成功検査には数えない。

新関数はSTABLE／SECURITY DEFINER、固定`search_path=pg_catalog`、`row_security=off`。適用主体にsuperuserまたはBYPASSRLSを要求し、同名関数があれば停止する。PUBLIC・anon・authenticated・その他の非owner既定EXECUTEを除去し、service_roleへだけEXECUTEを許可する。`row_security=off`自体で権限を昇格するとは扱わない。NULL／zero ownerは拒否する。通常clientがowner IDを任意指定して使えるRPCにはしない。

DBの単一`statement_timestamp()`とSTABLEの読取snapshotで、現時点の`profiles.subscription_tier`と`piece_quota_consumptions`の本人・JST月別件数を取得する。既存SQLと同じく、profileなし／null／未知プランはfree。内部snapshotはtier・count・server_nowだけで、HTTPは既存exact7 fields（contract_version／subscription_tier／month_key／save_limit／saved_count／remaining_count／can_save）に投影する。上限free5／plus30／premium無制限を維持する。削除後も残る消費行を数え、旧published行・現存Piece数から導出しない。

quotaはPCE-8 B5のpreview表示経路として既存preview_enabledに従う。これはPCE-7にquota専用の明文行があるという主張ではなく、既存役割からの技術的な対応付けである。save停止中にもpreviewの利用枠は取得できる。can_saveは回数だけの参考値であり、保存機能の有効化・source適格性・実際の保存許可ではない。最終判定は既存保存SQLが現在値で行う。認証後、RPC直前／直後、応答直前で既存停止制御を再確認し、POSTの自動再送は行わない。

### 36.2 検証と公開確認

[CI run 38018804564](https://github.com/MassyuRed/mashos-api/actions/runs/38018804564) はcommit `d3904888f31f105b8c77bcfda9ec9cc80aa5be0b` でsuccess。追加quota検査39件（native2件を含む）が成功し、既存workflow全21 batchは1,528 PASS／FAIL0／SKIP0。Python 3.12.15、pytest 8.4.1、FastAPI 0.143.0、PostgreSQL 16.15。既存Pydantic validator／on_eventの非推奨警告は残る。local pytestは未実行。

新規native検査では既存001〜004を既存fixtureどおり隔離DBへ展開後、005候補を適用する。既存tableのACL／RLSが不変であること、NOBYPASSRLSのservice_roleから関数だけを呼べること、anon／authenticatedのEXECUTE拒否、serviceのprofile／ledger直接SELECT拒否を確認する。実保存→実削除後も使用回数が1で残り、他人／別月を除外し、プラン再取得に応じ残数が変わる。RPCはREAD ONLY transactionでも実行する。

HTTP検査は公開応答exact7、Free／Plus／Premium、認証優先、client値拒否、既定OFF、実行中停止、RPC欠落／権限エラー／timeout／壊れた応答、DB時刻のJST月境界、取消し伝播を確認する。実Auth／実PostgREST transportは合成であり、本番適用・本人データ・端末検証の代用ではない。GitHub上の全5pathを全文再取得し、commitの変更pathとの一致を確認した。

### 36.3 適用状態と次の一作業

**既存001〜004は適用済み。新規005だけが稼働DB未適用。** 過去の4本を未適用へ戻さず、再実行しない。005の適用と配置／有効化は今回行っていない。稼働で利用する前に対象DBの現在構造・関数不存在・適用主体の権限を照合し、具体的な005適用について別途承認範囲を確認する。未適用RPCを呼ぶ場合は503となる。

次の一作業は、既存PCE-6のplan capabilitiesとquotaをpreview／RNの同じ契約へ接続すること。現RNはPREVIEW_FIELDS完全一致のためbackendだけへ項目を追加しない。今回の単独quota GETは稼働app・共有preview候補へ未登録で、旧quotaの契約は保持している。その後に保存／本人操作のRN、renderer／画像保存共有、M5の旧経路移行と設定採用、実Auth／同じInputScreen／実機を続ける。M5やPiece全体の完了とはしない。

今回のlive DB照会／適用、env／deploy／activation／native build／main merge・本人データ試験は0。Emlis／Analysis変更0。最新weekly review 10/10 §5.5と12/18目標は維持する。現行前提・作業ルール・恒久incident全文・全体構造／ファイル地図・Piece原典と現物を照合した。System Context prepareは新headでも祖先証明ができずcode2となり、許可された原典直接読取を使用した。読取reviewは補助agent、書込・最終確認は華恋root。`STRUCTURE_MAP_DELTA_UPDATED`／`automatic_progression=false`。


## 37. 2026-10-10 — プラン別設定と残り保存回数をpreview／RNへ接続

### 37.1 同じ応答契約での実装

API `004a85eeb7af83b68ae1c1fba42ec2d6941b6874`、RN `e5f112a826c6b99732aaaa01f365ea95114037ef`。§36.3の未完了だったPCE-6 RN flow §5のplan capability／remaining saves表示を、既存preview POSTと既存本文modalへ接続した。API片側だけの項目追加ではなく、RNのPREVIEW_FIELDS完全一致も同じ実装単位で更新する。APIは製品3file・既存検査2file、RNは製品2file・既存検査3file・対象検査workflow1file。新しい画面、controller、保存権限ownerは追加しない。

| owner path | 今回の役割 |
|---|---|
| API `api_piece_v2.py` | 認証・要求・runtime検証後、既存005 RPCでquotaを先に読み、既存生成／再取得へ期待tierを渡す。公開応答exact19にquota／plan_capabilitiesの2項目を追加。 |
| API `piece_v2_preview_service.py` | issue_originalとread_original_previewでserver-only expected_subscription_tierと現在handoffを照合。不一致はPIECE_CONFLICT。従来の再照合・SQL fenceを保持。 |
| API `piece_v2_quota.py` | 既存exact7 quotaを再利用し、PCE-6表からexact4のplan_capabilitiesを投影。 |
| RN `features/piece/pieceApi.js` | exact19と追加nested契約を検証し、tier・制限・残数・can_save算術・recipeとの整合を確認。saved_countは安全な非負整数、Premium limit／remainingはnull。 |
| RN `components/piece/PiecePreviewModal.js` | 現在の設定とは別にプランで利用できる形式／テーマ／比率／Cocolon表記、JST対象月と残回数を表示。設定変更ボタンは追加しない。 |
| `.github/workflows/piece-rn-contracts.yml` | 既存8種のPiece Node検査を対象branch／pathで実行。package.jsonと同じTypeScript 5.2.2だけを使い捨てディレクトリへ導入し、native build／deployなし。 |

capabilitiesは `format_selection`、`theme_ids`、`aspect_ratios`、`branding_modes` の4項目。Free＝fixed／soft_paper／4:5／required_small、Plus＝automatic／exact2 theme／4:5／required_subtle、Premium＝eligible_choice／exact2 theme／4:5・9:16／required_subtle・off。形式候補は既存eligible_formatsを使い、全形式を新たに適格認定しない。Plusに手動形式変更を約束しない。

quotaのRPC欠落・失敗では生成／preview書込前に503で停止する。新規発行と同じキーの再取得の両方で現在tierを照合し、再取得途中のtier変化も閉じる。quota残0はpreview生成を禁止する新条件にしない。同じキーでもquotaは再読取し、本文・payload・recipe・3hash・preview identity・expiryは保存済みのまま。追加metadataを保存artifactやhashへ混ぜず、SQL／migrationを変更しない。取得後の保存・プラン変更・月境界で表示が古くなる可能性は残り、最終保存RPCが再判定する。

preview HTTPも既存_OperationFeaturesを用い、quota IO前後・preview write前後と返却前のOFFを要求中保持する。停止後の自動再送／書込取消しはしない。RNは既存model／controller／hostをそのまま通り、本人変更・停止・閉じる・期限切れでmetadataも破棄される。quota.can_saveを画面canSave／canExportへ昇格せず、今回は両操作falseを維持する。

### 37.2 検証と限界

[API CI run 38019674020](https://github.com/MassyuRed/mashos-api/actions/runs/38019674020) は `004a85eeb7af83b68ae1c1fba42ec2d6941b6874` でsuccess、全21batch＝1,537 PASS／FAIL0／SKIP0。既存1,528件に新規9件（native7、停止制御2）を追加した。Free／Plus／Premiumのmetadata、残0でもpreview可能、同一キー再取得時のquotaだけの更新、RPC欠落で生成0、初回／再取得のtier不一致、再取得の第2handoffでのtier変化、quota読取中OFFを確認した。既存本文・hash・保存／再取得検査を維持する。native HTTP fixtureは既存001〜004の隔離DBへ005を追加し、quota RPCとpreview書込のcounter／fault注入を分けた。Python 3.12.15、pytest 8.4.1、FastAPI 0.143.0、PostgreSQL 16.15。既存非推奨警告は残る。

[RN CI run 38019722996](https://github.com/MassyuRed/Cocolon/actions/runs/38019722996) は `e5f112a826c6b99732aaaa01f365ea95114037ef` でsuccess。InputScreenを含む既存8suiteで365 PASS／FAIL0／SKIP0／cancelled0。新規33件で3plan・不正metadata・残0／無制限表示・期限切れ後非表示・操作を有効化しないことを確認した。Node 24.21.0／TypeScript 5.2.2。手元はTypeScriptがなく7suiteを実行し、最終336 PASS。最初の334 PASS／2 FAILは旧quota不存在期待とFreeの9:16成功fixtureが新契約と不整合だったため、正しいmetadata期待・Premium fixtureへ更新した。validatorを緩めていない。

APIのBearer／source／PostgREST transport、RNのReact／native／HTTP／sessionは代替境界を含む。実Auth、実PostgREST、実機画像、商品受入れの成功ではない。local pytest未実行。公開済みAPI5path・RN6pathの全文とcommit変更path集合を再取得して一致確認し、資料3pathも公開後に同じ確認を行う。

### 37.3 次の未完了と適用境界

capabilities／quotaの応答・本文画面表示を未実装へ戻さない。次は既存preview identity／revision／3hashを使う保存・本人操作のRN接続を扱う。PCE-6 §6のpreview形式／画像設定変更とprivate／public選択も未接続であり、表示した候補が操作可能とは記録しない。その後もnative画像preview／保存共有、M5旧経路移行・稼働設定採用、実Auth→同じInputScreen→端末での確認が残る。内部prepare_visual_changeを、永続previewのPATCH API実装済みへ読み替えない。

005は引き続き稼働DB未適用。preview候補も005読取が前提となり、未適用なら503。現在のAPI／RNの応答形は一組で配置する必要があるが、今回のPR反映は配置・activationではない。既存001〜004適用済みを維持し、再実行しない。稼働005適用は対象・権限を確認した具体的な別操作として扱う。

最新10/10 weekly review §5.5と12/18公開目標を保持し、今回の明示Piece指示による準備を進めた。全体設計／ファイル地図、Piece原典、現行作業ルール、恒久incident全文と現物を照合した。System Context prepareは旧HEADで祖先確認失敗、整合した67a71724ではPUBLICATION_RECOVERY_AMBIGUOUS（residual without marker）で停止。推測cleanupや生成結果の採用はせず、入口が許可する原典直接読取を継続した。fresh prepare成功・全面再監査は主張しない。

live DB照会／適用・env／deploy／activation／native build／main merge・本人データ試験は0。Emlis／Analysis製品変更0。補助agentは読取reviewのみ、書込・最終確認は華恋root。`STRUCTURE_MAP_DELTA_UPDATED`／`automatic_progression=false`。B10／Piece全体・実機利用・商品受入れ完了ではない。


## 38. 2026-10-10 — 保存済みPieceの本人履歴・詳細・公開範囲変更・削除をRNへ接続

### 38.1 再開判断と実装範囲

前回§37の次工程を実コードとPCE-5 §8へ照合し、保存前のselected text/recipe/target profileによるnative実測fitが未接続と確認した。preview/save serviceはrecipeやhashの検証を持つが、renderer_version文字列・本文hash一致をfitの代わりにはできない。従って本文modalの保存ボタンは有効化せず、独立して進められるPCE-8 B11の保存済み本人操作を今回の直接作業とした。保存の未完了を消さず、準備用transportだけを追加する迂回もしない。

MashのPiece続行指示に基づく既存設計内の可逆的RN実装・検査・GitHub反映。実行・最終統合はroot華恋、二つの補助agentは読取reviewのみ。同環境reviewであり別model Pro reviewや商品受入れとは主張しない。分類はDIRECT_PRODUCT_OR_ACCEPTANCE_WORK／TECHNICAL_CREDIT。稼働有効化・実DB変更・native build・本人データ操作・旧Q&A切替は対象外。

| owner（Cocolon） | 責任と接続 |
|---|---|
| features/piece/pieceApi.js | 既存本人history/detail/visibility/delete APIの閉じた要求・応答。既存apiFetch、送受信前後の本人照合、no-storeを使用。previewとsavedのartifact形状検証だけを共有。 |
| features/piece/piecePreviewModel.js | 既存3hash検証をsaved表示でも使える関数に抽出。previewのexpiry・quota・plan検証は維持。 |
| features/piece/pieceOwnerModel.js | PCE-8 B11指定owner。保存済み本文・payload・recipeの3hashと本人操作flagを検証。現在tier・source・preview expiryで保存済みartifactを再判定しない。 |
| features/piece/PieceOwnerHistoryController.js | PCE-8 B11指定owner。一覧/ページ送り、fresh詳細、version付き公開範囲変更、確認済み削除と同じkeyでの結果確認。競合時に詳細を再取得し、自動上書きしない。 |
| components/piece/PieceOwnerCard.js | PCE-8 B11指定owner。canonical全文、非公開/公開の文字、保存日時・形式・テーマ・比率。画像rendererとしては扱わない。 |
| screens/PieceOwnerHistoryScreen.js | PCE-8 B11指定owner。既存Auth/Runtime/Tutorial/Navigationへ接続。初回も明示読取。本人変更、flag停止、背景化、画面離脱で本文とpendingを破棄。 |
| navigation/PieceStackNavigator.js／screens/PieceHistoryMenuScreen.js | 既存履歴メニューからowner_read有効時だけ「自分のPiece」へ接続。共鳴履歴/Nexusのモデル・cacheを本人履歴へ流用しない。 |
| tests/piece-v2-owner-history.test.js／既存contracts test／既存Piece RN workflow | 合成Auth/HTTP/React/nativeによる実source確認。既存workflowにowner suiteと変更画面pathを追加。新依存・新workflowなし。 |

公開変更は本人の確認後だけ。private→publicにはpublic_writeを追加要求する。expected_row_version競合時は一回fresh詳細を読み、本人が内容を確認してから次の操作を行う。削除確認はCocolon内削除・外部画像回収不可・保存回数不返還を明記。応答不明時は同一key/versionの明示再試行だけを許し、成功ACK前に削除済み表示へ変えない。preview/save停止とowner_readを独立させる。PIECE_FEATURE_DISABLEDでは本文を閉じ既存bootstrapを一回更新する。本文やtokenを永続cache・ログ・navigation paramsへ保存しない。

### 38.2 検証状態とDB確認

初回のowner検査27件が成功し、ページ送り・不正page・二重tap/離脱・delete競合・削除flag/乱数失敗を追加した最終owner検査は32件。既存7suite336件と合わせlocal Node 24.19.0で368 PASS／FAIL0／SKIP0／cancelled0。初回の既存検査ではAPI transport call site数を1に固定した1件だけが失敗し、既存経路と新owner経路の2箇所を期待するよう更新した。既存の本人照合・閉じた契約の期待は弱めていない。追加後の最終CI結果はこの節の追記で確定する。InputScreen29件はlocal compiler不在のため未実行、既存CIのTypeScript 5.2.2で確認する。

React reconciliation・Hermes・native画像・実Auth/PostgREST/DBは合成または未実行で、端末確認・商品合格・B11全体完成ではない。今回Supabase list_migrationsだけをread-only実行し、001〜004の適用履歴を再確認した。005は履歴に未登録。本人のrecord本文読取・稼働SQL適用は0。

### 38.3 次工程と境界

次の直接残件はPCE-5の同じlayout ownerを使うnative画像プレビューと保存前fitの接続。その結果を表示中のpreview identity/revision/3hashへ結び、既存保存APIへ進める。画像capture/端末保存/外部共有、preview設定変更、M5旧経路移行と稼働設定、005適用、実Auth/端末確認は残る。本文履歴接続を新Piece全体の完成にしない。

設計図01と関連01B、全ファイルの構造地図・historical inventory、current map、作業CURRENT_RULES/Rule18/恒久incident全文、PCE-5/6/7/8、最新weekly review 10/10 §5.5を照合した。生成System Contextの過去prepare成功を継承せず、入口の原典直接読取fallbackに従いcurrent GitHubと一致するcheckoutの原典を参照した。本作業でprepare成功を主張しない。Emlis/分析の先行実機確認順と12/18公開目標を維持する。API製品・SQL・環境設定・deploy・activation・native build・main mergeは変更しない。STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。

### 38.4 GitHub反映・最終CI確認

実装と資料14fileをcommit `11b61579ff0f119bfbbf12e1fecd60354667ffb3` でPR #30へ反映。通常git pushはHTTPS認証情報なしで失敗したため、利用可能なGitHub connectorから同じ14fileをnon-force反映し、GitHub再取得で全対象bytesと変更path集合の一致を確認した。

[Piece RN CI 38021152558](https://github.com/MassyuRed/Cocolon/actions/runs/38021152558)／job 114122211809は同commitでsuccess。既存8suite365件＋今回owner32件＝**397 PASS／FAIL0／SKIP0／cancelled0**。InputScreen29件を含む。Node 24.21.0、既存TypeScript 5.2.2。local368件との差29件はInputScreenであり、API検査件数とは合算しない。最終sourceはこのCI版から変更していない。本追記と入口/manifestの結果記録だけを後続反映する。実機・画像出力・正式商品受入れは未成立。


## 39. 2026-10-10 — RN固定キャンバスの確認用プレビューとnative行寸法の接続

### 39.1 今回成立させた範囲

前回§38.3からnative画像プレビューの未実装へ進み、既存本文modalにPCE-8 B10指定の `components/piece/PieceVisualCard.js` を接続した。PCE-8 B13-C指定の `features/piece/pieceLayout.js` がPCE-5のcatalog/geometryと測定状態を保持する。`tests/piece-v2-renderer.test.js` を既存Piece RN workflowへ追加し、既存preview表示検査も実component読取へ更新する。新しいdependency、workflow、API、DB保存先は追加しない。

1080×1350／1080×1920のlogical canvasへ全文blockを描画し、表示だけ一様transformで縮小する。theme exact2、template別の整列・font候補・行高、essay段落間隔、marginとbranding予約領域は既存B9 `piece_v2_visual.py` と一致する。branding OFFでも本文領域を広げない。固定branding色を使い、確認用RN表現ではrequired_subtleにopacity 0.8を適用し、surfaceとのcontrast 3:1以上を数値確認する。system body、文字拡縮OFF、規定discrete sizeのみ、本文のtrim／正規化／省略／numberOfLinesは使用しない。既存selectableな全文と読み上げ表示を残す。

同じnative TextでonLayoutとonTextLayoutを受け、全段落と必要なCocolon表記についてline textの完全再構成、有限座標、順序、行boxの範囲と総高さを確認する。overflowなら次の規定サイズへ進み、floorでも収まらなければcanvasを取り除く。未測定canvasは透明で読み上げ対象外、8秒以内に測定が揃わなければunavailable。native eventにはpreview identity/revision/row_version/expiry/3hash/server renderer文字列に由来するkey、font候補、測定世代を結ぶ。同じartifactへ戻った場合も古い世代は使わない。props変更はrender時に旧表示を遮断し、閉じる／本人変更／背景化等は既存hostの破棄を継承する。timeout自身も世代を持ち、新候補のtimerを破棄しない。測定後stateは数値だけで、native event本文の副正本・永続cache・log・network送信を作らない。

### 39.2 保存前fitとの明確な差

**今回の成功stateは `geometry_checked` という確認用表示だけであり、PCE-5の `layout_state=fit` ではない。** RN 0.77 Text公開仕様のonTextLayoutは行寸法を返すが、glyph存在・実ink boxを保証しない。公式資料: https://reactnative.dev/docs/0.77/text 。公式sourceの個別取得は成立しなかったため、実nativeのline.text挙動も端末確認済みとはしない。textが欠落／変化したeventはunavailableになる。

Python B9のgrapheme/禁則/読取単位を守るwrapとRN native wrapの同等性、実ink欠け0、glyph availability、実機、PNG capture/export共通性は未証明。Python build_measured_layoutは現在のpreview/save製品経路から未呼出で、serverのrenderer_version文字列だけではこの穴を埋めない。prototype実装version `piece.rn_native_preview.prototype.v1` を使用し、server指定renderer対応済み・rn_renderer完成・出力PNG成功へ昇格しない。canSave／canExportはfalseを保持し、同APIへの保存操作は今回も未接続。新schemaやclient自己申告fitを保存許可へ通さない。

### 39.3 検証・review

local Node 24.19.0で既存8suite368件＋renderer新18件＝**386 PASS／FAIL0／SKIP0／cancelled0**。全format/ratio・2theme token・Free/Premium branding、複数native行の空白/混在言語/結合文字/ZWJ emojiを含む全文一致、全block待機、横/縦overflow、下限拒否、縮小transform、遅延event・props切替・同一候補へ戻る世代、期限/hash拒否、timeoutとunmountを合成eventで検査した。React/native計測・Hermes・実機・glyph/inkの実測テストではない。InputScreen29件はlocal TypeScript不在のため既存CIで確認する。

読取reviewは同環境の補助agent2名、実装／統合／検査はroot華恋。指摘された無期限計測待ちとbranding token流用を修正した。別model Pro確認や商品受入れではない。GitHub/CIの最終結果は本節へ追記する。

### 39.4 次の直接作業と稼働状態

次はこの同じnative canvasについて、glyph/inkの測定手段とgrapheme/禁則を含むlayout同等性、target renderer versionのadmissionを接続し、保存前fitを成立させる工程。その後に同じpreview identity/revision/3hashで保存操作へ進む。画像capture/端末保存/共有の依存preflight、owner/Nexusへの同じ描画接続、preview設定変更、M5の旧経路移行、005適用、実Auth/実機も残る。

既存001〜004適用済み／005稼働未適用を保持。今回はlive DB照会/適用0、API/SQL/env/deploy/activation/native build/main merge/本人データ試験0。全体設計図01/関連01Bと全ファイル構造地図、Piece current map/原典、現行作業ルールと恒久incident、最新10/10 weekly review §5.5を確認し、Emlis＋分析の先行実機順と12/18公開目標を保持した。生成System Contextの過去失敗を成功に変えず、許可された原典直接読取を使用。今回の明示Piece続行に基づく既存設計内の可逆的RN準備・GitHub反映。DIRECT_PRODUCT_OR_ACCEPTANCE_WORK／TECHNICAL_CREDIT、STRUCTURE_MAP_DELTA_UPDATED、automatic_progression=false。


### 39.5 GitHub反映と最終CI

source＋再開資料9fileをcommit `1976de5ca9f2d9c6c68b3cdfb8ca7f1bc2f19c6e` でPR #30へnon-force反映し、remote再取得で全9fileのbytesと変更path集合の一致を確認した。[Piece RN CI 38022110375](https://github.com/MassyuRed/Cocolon/actions/runs/38022110375)／job 114125130449は同commitでsuccess。InputScreen29件を含む10suite＝**415 PASS／FAIL0／SKIP0／cancelled0**（既存397＋新renderer18）。Node 24.21.0、既存TypeScript 5.2.2。local386件との差29件はInputScreenで、件数を合算しない。sourceはこのCI版から変更していない。本節・入口・manifestへの最終結果追記だけを後続反映する。実native計測・実機画像・保存前fit・商品受入れは未成立のまま。


## 40. 2026-10-10 — 実際のnative Textの描画検査を確認用プレビューへ接続

### 40.1 ownerと同一描画条件

§39の外枠測定を継承し、B13-C指定pieceRendererから、画面へmountした同じPaper Textのnative layoutを読む。新レンダリングライブラリ・別canvas・本文正本・保存APIは追加しない。RN 0.77.3の公式npm配布sourceを取得して、RCTTextView、ReactTextView、UIManagerとonTextLayoutの実装を確認した。§39.2の「個別source取得未成立」は前回の履歴であり、今回は固定versionのsource確認が成立した。端末実行済みには読み替えない。

| owner path | 今回の変更 |
|---|---|
| features/piece/pieceRenderer.js | mounted Textのtag、expected全文/fontをlocal bridgeへ渡す。exact10の数値中心応答を検査し、行末とnative grapheme境界・既存B9硬い禁則集合、描画範囲を確認する。 |
| features/piece/pieceLayout.js | 完全再構成済み行へUTF-16終端を保持。再測定では旧native検査を無効化する。 |
| components/piece/PieceVisualCard.js | 全block＋brandingの検査完了まで透明。overflowは規定sizeだけ降順、floor/不明/8秒失敗は全文表示へ戻る。native_checkedもcanSave/canExport=false。 |
| android/app/src/main/java/com/anonymous/cocolonmvp/piece/PieceTextMetricsModule.java | ReactTextViewの同じLayout/実MetricAffectingSpanのfont、ICU grapheme、切詰めなしの行末を読む。同じLayoutをoverscan付き一時Bitmapへ描画しalpha範囲を検査する。4M pixel上限、finally recycle、file/network/logなし。 |
| android/app/src/main/java/com/anonymous/cocolonmvp/MainApplication.java | 既存package listへ上記local moduleを登録する。 |
| ios/tempCocolon/PieceTextMetrics.mm | UIManagerのqueue→UI blockで同じTextKit storage/layoutを読む。全文/font/行末、composed characters、glyph0/LastResort観測とglyph bounding rectを確認する。 |
| ios/tempCocolon.xcodeproj/project.pbxproj | 上記1sourceを既存app targetに登録する。 |
| patches/react-native+0.77.3.patch | 既存patch-package運用でRCTTextViewへread-only storage/frame accessorを2つ追加する。setter/描画/測定処理は変更せず、KVCやswizzleを使わない。 |
| tests/piece-v2-renderer.test.js／tests/piece-v2-preview-display.test.js | 実JS sourceを合成native応答と測定で確認。失敗・遅延・batch queueの取り違えを追加する。 |
| .github/workflows/piece-rn-contracts.yml | 既存10suiteに加え、Androidのjavac単体source compileとiOSのclang syntax-only／固定RN patch適用を確認する。app build/signing/deployではない。 |

native pathとRN本体patchも変更範囲に含めてGitHub反映前にここへ固定する。B13-Aの未選定capture/media-save依存は導入しない。本変更は既存RN-first interface内の描画検査の具体化で、PCE-8 freeze §9のtooling substitutionとしてSTOP/保存前fit/実機受入条件を保持する。既存package.json/lock/Podfile/Gradle依存versionは不変だが、RN本体へのpatch変更はあるため「native依存ファイル変更0」とは記録しない。実バイナリへの組込みは将来のnative build時に必要で、module/accessor不存在は表示不可へ閉じる。

### 40.2 判定と非同期の境界

native応答はversion/platform/font/box/UTF-16 length/grapheme boundaries/line ends/ink/glyph_checkのexact10。本文はlocal照合だけに使用し、応答・stateに本文を複製しない。glyph_check=no_missing_observedは欠損を観測しなかった意味に限る。Android hasGlyph falseやiOS不明font/glyph、改行不一致、grapheme途中の分割、禁則違反はunavailable。妥当な複雑文字も保守的に拒否する可能性があり、missing_glyph=falseの保証にはしない。

native promiseは測定snapshot・operation identity・generationに結び、functional updater内でも再照合する。測定変更を先にqueueした後の古い成功/失敗で上書きしない。発火済みtimeoutもupdaterに世代を結び、A→B→Aの新世代を破棄しない。既存hostの本人変更/閉じる/背景化/期限切れを継承する。補助agentの読取reviewで上記batch raceとiOS addUIBlockのqueue制約を指摘され、実sourceを修正した。

### 40.3 検証と残件

local Node 24.19.0、9suite **394 PASS／FAIL0／SKIP0**。renderer26件（前回18＋今回8）を含む。固定RN 0.77.3の原本にpatchがfuzz0で適用できることを確認済み。CIのInputScreen込み検査、実SDK/固定RN定義に対するnative sourceコンパイルはGitHub反映後に確認し、結果を本節へ追記する。JS検査のReact/native応答は代替であり、ネイティブの実描画検査・Hermes・端末合格は未実施。

次はB9の読取単位/soft wrapとnative wrapの同等性、target renderer versionのadmission、実端末での同じcanvasのglyph/ink受入を揃えて保存前fitへ接続する。native_checkedをlayout_state=fitと記録せず、server renderer文字列やclient自己申告だけでは保存を許可しない。保存操作、capture/端末保存/共有、owner/Nexusの共通描画、preview設定変更、M5、005適用、実Auth/実機も残る。

全体設計図01/関連01B・全ファイル地図、現行rules/Rule18・恒久incident全文、最新weekly 10/10 §5.5を照合。Emlis＋分析の先行実機順と12/18目標を保持する。System Context prepareの既知失敗を成功にせず、許可された原典直接読取を使用した。Mashの明示Piece続行による可逆的source準備。実装/統合/書込はroot華恋、補助2名は読取review。新依存導入・API/SQL/live DB/env/deploy/activation/app native build/main merge/本人データ試験0。001〜004適用済み／005稼働未適用。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。商品全体完成ではない。


### 40.4 GitHub反映と最終CI

実装＋資料14fileは `7554b9cd716efab15e03d3c321c2ac4900da4bfb` でPR #30へnon-force反映し、remote再取得で全対象bytesと変更path集合の一致を確認した。初回CIのJS423件は成功したが、native source検査はiOSのRCTDeprecation header探索不足／AndroidのMaven artifact転送先403で停止した。製品sourceを緩めず、既存workflow1fileだけを `888723804129afe63bf35b8dac50720b2d8757ee` で修正した。iOSは固定RN同梱headerを探索へ追加し、Androidは公開Maven Central mirrorから同じ0.77.3 artifactを取得して公式Gradle metadataのSHA-256一致を必須化した。修正1fileもremote全文/path一致確認済み。

[最終CI run 38023650569](https://github.com/MassyuRed/Cocolon/actions/runs/38023650569) は `888723804129afe63bf35b8dac50720b2d8757ee` で全3job success。

| 確認 | 結果と範囲 |
|---|---|
| piece-rn-contracts／job 114129792372 | InputScreenを含む10suite **423 PASS／FAIL0／SKIP0／cancelled0**。前回415＋今回8。Node 24.21.0／TypeScript 5.2.2。local394との差29はInputScreenで、件数を合算しない。 |
| piece-android-source／job 114129792263 | javac 17.0.20.1、Android35 APIと固定RN0.77.3/既存transitive APIで新moduleをcompile成功。検査用最小classpathにAndroidX annotation定義を含めないためRestrictTo.Scopeの警告18件は残る。app全体/端末ではない。 |
| piece-ios-source／job 114129792360 | 固定RN patch適用、Apple clang17.0.0/Xcode16.4のiOS simulator SDKでObjective-C++ syntax-only成功、pbxproj plutil OK。link/signing/app build/実機ではない。 |

既存phase6-contract-guards run38023650552もsuccess。製品sourceは7554b9版から変更していない。最終結果を本map・入口・manifestへ追記して後続反映する。nativeのfont engineを実行した欠損0/描画fit、React実reconciliation、端末保存共有、商品合格は未成立。§40.3の残件を保持する。

### 40.5 2026-10-10 — 硬い禁則違反でも規定サイズで再測定する補修

再開headはCocolon `475e5711c5c8ff78a5bd510fb8ab89dba6a19ef3`、API `004a85eeb7af83b68ae1c1fba42ec2d6941b6874`。前回txtより§38〜40が進んでいたため、最新sourceを優先した。今回の未完了条件は、同じ全文が次の規定fontで描画できる場合でも、最初のhard-kinsoku違反だけで確認用画像が消えること。現componentに合成native行末を与えた検査で、期待measuringに対しunavailableとなるREDを確認した。実OSの自然改行による発生頻度は未確認であり、端末不具合を実測したとはしない。

`pieceRenderer.js`は全native応答と全行末の書記素境界を検証し終えた後、禁則違反だけを`wrapViolation`へ分類する。`PieceVisualCard.js`は全段落・brandingの検査が揃うまで透明を維持し、違反時は既存の規定font降順で再測定する。下限でも違反なら`native_kinsoku_unavailable`、欠損glyph／不正応答／書記素分割／bridge例外は従来どおり即unavailable。最初の8秒期限を更新せず、旧測定世代のevent/promiseを採用しない。本文、段落、比率、recipe、font下限は不変。可視挙動が変わるため`pieceLayout.js`の確認用prototypeを`piece.rn_native_preview.prototype.v2`へ上げる。保存recordのrenderer versionは変えない。

既存renderer検査へ5件追加し、行頭句読点／行末開き括弧→次候補で全文表示、3formatの全規定サイズ不成立、期限維持、禁則と不正情報の混在、遅れた禁則応答の無効化を検証した。local Node 24.19.0で9suite **399 PASS／FAIL0／SKIP0／cancelled0**（renderer31）。InputScreen29件はlocal compiler不在のため既存CIで確認する。React/nativeは合成境界であり、実機・Hermes・フォントengineを実行した検査ではない。読取補助reviewで具体blockerなし、別model Pro審査や商品合格ではない。

分類はOBSERVED_BLOCKER_MINIMAL_FIX／LEVEL_2相当の既存設計内補修。Mashの明示Piece続行・Work選択と既存可逆的実装/GitHub反映範囲に基づき、root華恋が製品3file・既存test1file・既存資料3fileを統合する。新しい検証system・dependencyは追加しない。完成条件はこの因果箇所の補修・対象回帰・remote確認、打切り条件は本文/品質条件変更や実機受入れなしでは成立できない追加範囲。今回は禁則を解決した候補だけ確認用表示に進め、soft hintを硬い禁止条件に変えない。構成owner・外部契約の差分はなく`STRUCTURE_MAP_DELTA_NONE`、primaryはTECHNICAL_CREDIT。実行環境はWork、確認不能なPro/Ultra名称や独立審査の成立を推定しない。

全体設計図01/関連01Bのファイル関係地図、current map、Piece原典PCE-5/PCE-8、現行ruleと恒久incident全文、weekly 10/10 §5.5を照合。System Context prepareは475e571が保存基準a77b79の子孫でないと報告して停止したため、生成結果を採用せず許可された原典直接読取を使用した。新しいcontext再構築は行わない。Supabase migration履歴のみread-onlyで確認し、001〜004登録済み／005未登録。本人本文・API製品・SQL・DB適用・env/deploy/activation/app native build/main mergeは変更0。

**次は引き続きB9の読取単位・soft-wrapとnative選択処理の接続、target renderer admission、同canvasの実機glyph/ink確認。** 現native応答には代替行候補の実測がないため、行末validatorだけでB9同等性とはしない。今回もnative_checkedは保存前fitではなく、canSave/canExport=false。保存接続、capture/共有、設定変更、M5、005適用、実Auth/実機を残す。weekly§5.5の先行Emlis＋分析実機順、12/18目標、automatic_progression=falseを維持する。


§40.5結果：source `01088f7a69828c08a8c9ec0a98536f47efab0772`、[CI run38024570077](https://github.com/MassyuRed/Cocolon/actions/runs/38024570077) の全3job成功。JS job114132549261はInputScreenを含む10file **428 PASS／FAIL0／SKIP0／cancelled0**。Android job114132549134はjavac17.0.20.1で単体source compile成功（従来のannotation不足警告18件）、iOS job114132549290は固定RN patch適用・clang17 syntax-only・pbxproj検査成功。既存phase6-contract-guards run38024570014もsuccess。GitHubから再取得したsource7fileの全bytes・変更path集合・親headと、入口のmanifest hashを照合済み。後続はこの結果の資料3fileだけを反映する。native source、workflow、依存は今回変更しておらず、実機・保存前fit・商品受入れの成立は主張しない。

## 41. 2026-10-10 — 保存済み本人詳細で同じ確認用canvasを使う（未配置）

### 41.1 今回の直接作業とowner

§40.3に残る本人詳細への共通描画接続を実装した。B9 soft-wrap同等性と保存前fitは未完了のまま保持し、その成立を偽らず、独立して進められる保存済み詳細の確認用表示へ同じcanvasを接続する。別の画像renderer・本文・API・状態controllerを作らない。

| path | 責任・変更 |
|---|---|
| `features/piece/pieceLayout.js` | saved専用入口で既存readPieceOwnerDisplayの閉じた契約と3hashを再確認。previewと共通のcatalog/geometryへ渡す。saved identityをpreviewと別namespaceにし、piece/public ID・row_version・saved_at・3hash・rendererへ測定を結ぶ。 |
| `components/piece/PieceVisualCard.js` | displayまたはsavedRecordの一方だけを受け、同じText・native検査・サイズ候補・timeoutを使用。未対応時は画像を除き、全文への案内を表示する。 |
| `screens/PieceOwnerHistoryScreen.js` | 本人APIから検証済みのfresh詳細だけへ共通componentを置く。一覧は全文cardを維持し、全件native測定を開始しない。 |
| `tests/piece-v2-renderer.test.js` / `tests/piece-v2-owner-history.test.js` | 共通geometry、保存済みの期限/現在plan非依存、3hash/lifecycle/未知renderer、詳細限定表示、本人/背景/停止/操作中の非表示、古いnative結果の拒否を確認。 |

保存済みをpreviewへ偽装しない。保存時の合法なtheme/ratio/branding・全文・段落を保持し、現在plan・quota・期限・sourceの再判定を加えない。本人切替、背景化、離脱、停止、履歴再読、公開変更・削除開始時のrecord破棄は既存host/controllerをそのまま使用する。本文のselect/読み上げと本人操作を残す。

PCE-5再現性§7〜8に従い、保存rendererが実装済み`piece.rn_native_preview.prototype.v2`に一致する場合だけ確認用canvasへ渡す。設計例の`piece.rn_renderer.v1`や任意の過去版は非対応のままで、latest外観へ置き換えない。これは保存用renderer admissionではなく、既存prototypeへの限定接続である。実保存recordに対応versionが存在することは確認していない。native_checked、no_missing_observedを保存前fit・欠け0保証・PNG成功へ変換せず、canSave/canExport=falseを保持する。

### 41.2 検証と実行境界

local Node24.19.0で既存9suite **405 PASS／FAIL0／SKIP0**（並行補修後399＋今回6、renderer34・owner35）。React/HTTP/Auth/native応答は合成代替であり、font engine/実React/端末の実行ではない。初回の検査組立は未追加symbol参照で失敗し、causal RED creditにしていない。全10suiteのlocal試行はInputScreenの既存TypeScriptが環境に無く収集で失敗したため、9suite結果と分けた。InputScreen込みの既存CIを反映後に確認する。製品依存の追加はない。

root華恋が実装・確認・書込を担当。補助2名の読取でdirect sliceとsaved/renderer境界を検討し、実diffの読取reviewに具体的blockerなし。正式な別model Pro/Ultra受入れではない。全体構造01/関連01B・全file tree/対象map、前提資料・作業ルール・恒久incident、最新weekly§5.5を確認した。System Context prepareはmaterial ancestry不一致で終了し、正本が許可する原典直接読取を使用した。generated成功と扱わない。

範囲は製品JS3＋既存test2＋既存資料3の計8file。API/SQL/native source/RN patch/依存/稼働DB/env/deploy/activation/app build/main mergeを変更しない。weekly§5.5の先行実機順序・12/18公開目標、001〜004適用済み／005稼働未適用を継承する。今回DB再照会はしていない。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。

反映直前にremoteが`01088f7a69828c08a8c9ec0a98536f47efab0772`へ進んだため、§40.5の禁則再測定・prototype v2・追加5検査を保持して統合した。保存版も実装中のv2一致だけを対応対象とし、v1をv2外観へ置き換えない。統合後9suite405 PASSを確認した。保存済みfixtureの旧v1指定による途中2失敗はv2へ合わせて修正し、旧v1拒否検査も保持した。上流の結果記録`231000211e5a8f4347b7221e7ac4cc34af133464`も取り込み、履歴を保持した。

### 41.3 再開位置

本線は§40.3のB9読取単位/soft-wrapと実native metricsの同等性、target renderer admission・実機描画、保存前fit→同じpreviewの保存接続。保存済み詳細の共通canvas接続を作り直さない。capture/端末保存/共有・Nexus共通描画・preview設定変更・M5・005稼働適用・実Auth/実機は残る。本変更を全保存renderer対応やPiece全体完成にしない。

### 41.4 GitHub最終検証

製品source `631873265959a3a3c4ff0949744b9c1cb342f193` を上流最終記録2310002の子としてnon-force反映した。対象8fileをGitHubから全文再取得して検査済みlocalとのbytes一致、変更path集合の完全一致、親headを確認済み。上流§40.5と結果記録を保持し、統合後の読取補助reviewにも具体的blockerなし。

[CI run38024824965](https://github.com/MassyuRed/Cocolon/actions/runs/38024824965) は全3job成功。JS job114133332822はNode24.21.0／TypeScript5.2.2でInputScreenを含む10file **434 PASS／FAIL0／SKIP0／cancelled0**（上流428＋今回6、local405との差29はInputScreen）。Android job114133332833はjavac17.0.20.1で単体source compile成功、既存のannotation不足警告18件を保持。iOS job114133332925は固定RN patch適用・clang17 syntax-only・pbxproj検査成功。既存phase6-contract-guards run38024825008もsuccess。app build・実機描画・保存前fit・商品受入れは未成立。

後続反映は本map・Piece入口・manifestの結果記録3fileのみ。現在のsourceを繰り返し作り直さず、§41.3の残件から再開する。対応prototype v2を持つ実保存recordは未確認で、旧v1を代替描画しない。


## 42. 2026-10-10 — native候補実測とB9の行選択を確認用canvasへ接続

### 42.1 作業根拠とowner

再開headはCocolon `a53c6d1b4847283449007f8091d0294317f89fad`、API `004a85eeb7af83b68ae1c1fba42ec2d6941b6874`。Mashの明示Piece続行に従い、§41.3のB9接続残件を進めた。APIの既存`piece_v2_layout.py`を原本として読み、B9自体の新仕様・別render ownerを作らない。全体設計図01/01B・current map、current rules/Rule18・恒久incident、weekly10/10 §5.5を照合した。System Context prepareはlocal祖先不一致で失敗し、入口が許可する原典直接読取を使用した。成功扱いにせず、Emlis＋分析の先行実機順と12/18目標を維持する。

| owner path | 今回の変更 |
|---|---|
| features/piece/pieceMeasuredWrap.js | 新規。実測済み候補表を厳密に検証し、既存Python B9と同じ順序の比較・高さ制約で段落ごとの行を選ぶ純粋関数。 |
| features/piece/pieceLayout.js | planning段階と選択済み行の固定lineHeight/段落gapを導入。再改行を拒否し、prototypeをv3へ更新。 |
| features/piece/pieceRenderer.js | mounted Textから候補計測を要求し、exact7の応答metadataを検証するlocal bridge。 |
| components/piece/PieceVisualCard.js | 同じfontのprobe→候補実測→B9行選択→各行の実描画→全行とbrandingの既存native検査へ接続。previewと本人詳細で共通利用。 |
| android/app/src/main/java/com/anonymous/cocolonmvp/piece/PieceTextMetricsModule.java | 実ReactTextViewのTextPaintと有効font spanを取得し、専用background workerで全候補のadvance/inkを測定する。 |
| ios/tempCocolon/PieceTextMetrics.mm | 同じTextKit storageのimmutable snapshotを取り、background CoreTextで全候補のadvance/inkを測定する。 |
| tests/piece-v2-measured-wrap.test.js／tests/fixtures/piece-b9-wrap-oracle.json | Python B9由来の合成oracleと不正候補表の検査。CIでPython実行は不要。 |
| tests/piece-v2-renderer.test.js | 実componentのplanning、font再試行、identity/期限/世代、行配置、既に欠けたTextを位置移動で受理しない境界を検査。 |
| .github/workflows/piece-rn-contracts.yml | 既存JS jobへ上記suiteとfixtureのpath triggerを追加。既存Android/iOS source jobを継承する。 |

製品source6、test2＋fixture1、既存workflow1、資料3の計13path。RN0.77.3既存patch/Paper/local moduleを使用し、依存・本体patch・native登録・API/SQL契約を追加変更しない。実装補助2名がplannerとoracleを分担し、root華恋が原本照合・native/UI実装・統合・相互reviewの修正・書込を担う。同環境の補助reviewであり、別modelの正式受入れではない。

### 42.2 候補計測と選択

protocolは`piece.native_candidates.v1`。UI側では同じmounted Textの全文/fontを照合してsnapshotだけを取り、候補の二次元計測はUI queue外で行う。OSの書記素境界を使い、段落最大420書記素、全文UTF-16長/文字サイズの上限、native処理8秒上限を検査する。各連続部分文字列のadvanceとink座標を返し、全n(n+1)/2候補が一つずつ揃うことをJSで確認する。不明なfont/span/glyph・欠落/重複候補・非有限値・書記素途中の分割は表示不可。文字数比例などの推測幅を補わず、本文をnetwork/log/fileへ出力しない。

既存B9の漢字・カタカナrun、仮名付着/bridge、幅に収まる連結、連体語・視点語・長い仮名/競合する仮名・数値期間、硬い禁則、空白保持を移植した。比較tupleの優先順はcohesion＋singleton＋long-kana orphan、行数、ASCII空白split、script/sokuon split、sentence-head orphan、kana attachment、short bridge、余白二乗和。Python3.12/Unicode15.0の文字分類を固定し、NFCは比較だけに使う。本文・測定文字列を正規化しない。まず制約なし最適行を求め、高さに収まらなければ同じfontで段落共通の行数予算を再配分し、それでも不成立のときだけ次の規定fontへ進む。

選んだ各行を個別のTextへ渡すため、本文へ改行文字を追加しない。元段落のgapを保ち、実Textが再び複数行へ折り返した場合は受理しない。probe・行・brandingのrefを分け、世代を更新してremountする。全工程は元の8秒deadlineを継承し、font変更で延長しない。候補/最終検査promiseはidentity・operation・snapshot・絶対期限を再確認し、古い成功/失敗やqueue済み更新を新しい描画へ流用しない。

### 42.3 最終描画の境界

候補のadvance/inkは行選択用で、実描画の合格証拠ではない。全行を既存Android raster／iOS TextKit検査へ再度渡し、全文・font・書記素・禁則・glyph・実ink・brandingを確認する。各Text自身のbox内に収まるinkだけを行slot内で揃える。Text内部ですでにclipしたinkをText全体の位置移動で回復したとは扱わず、bodyにもnative overflowの次サイズ／下限失敗を適用する。負の張出し等によって、内容が妥当でも現native Text構造では確認画像を出せない場合が残る。

挙動変更により確認用versionは`piece.rn_native_preview.prototype.v3`。保存済み表示はexact v3のみで、旧v1/v2や未知rendererを最新外観に置き換えない。実保存recordに対応versionが存在するかは未確認。native_checkedは確認用に限り、canSave/canExport=false。OS font・fallback・書記素version・実React/native再描画・性能を実端末で受け入れた結果ではなく、B9のnative描画全体同等性、保存renderer admission、保存前fitは未成立。

### 42.4 検証と次工程

local Node24.19.0の10suite **449 PASS／FAIL0／SKIP0／cancelled0**。renderer39件、追加planner39件（Python原本由来oracle25例を含む）。oracleは合成計測であり、font engineの端末実測ではない。oracle生成元は上記API head、Python3.12.14/Unicode15.0.0をfixtureに記録した。InputScreen29件はlocal TypeScript欠落のため未実行。InputScreen込みCIとAndroid/iOS source compileの最終結果は§42.5。

同環境reviewが指摘した、既にclipしたTextを移動して受理する問題と、最終promiseが8秒後にtimer callbackより先に完了する問題は、各回帰検査の因果REDを確認して製品sourceを修正し、上記449件で成功した。途中の旧自然改行fixture/時刻設定を新しいplanningと元deadlineへ適合させた結果も含む。実機上の症状再現・解消とは記録しない。

次は選択済み行を含む同じcanvasについて実端末のglyph/ink/性能とnative B9描画同等性を確認し、対象renderer admission・保存前fitを揃えて既存保存APIへ接続する。planner、本人詳細の共通canvas、quota/owner APIを再実装しない。capture/端末保存/共有、Nexus共通描画、preview設定変更、M5/稼働構成、005、実Authも残る。今回DB query/apply・env/deploy/activation/app native build/main merge/本人データ試験0。001〜004適用済み、005稼働未適用を継承。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。商品全体完成ではない。


### 42.5 GitHub反映と最終CI

source＋資料13pathは `c77f3aed07ce8514d7505bc169d00a4114804904` で既存Draft PR #30へnon-force反映した。GitHub再取得で全13fileの全文bytes、変更path集合、親`a53c6d1`、PR headの一致を確認済み。[CI run 38026057042](https://github.com/MassyuRed/Cocolon/actions/runs/38026057042) は同じsource headで全3job success。

| 確認 | 結果と範囲 |
|---|---|
| piece-rn-contracts／job114137021092 | InputScreenを含む11suite **478 PASS／FAIL0／SKIP0／cancelled0**。前回434＋今回44。Node24.21.0／TypeScript5.2.2。local449との差29はInputScreenで、合算しない。 |
| piece-android-source／job114137021304 | Android35 API／固定RN0.77.3に対するjavac17.0.20.1の単体source compile成功。既存の最小classpathによるAndroidX annotation不足警告18件を保持。 |
| piece-ios-source／job114137021280 | RN0.77.3の既存patch適用、Apple clang17.0.0／Xcode16.4／iOS simulator SDKのObjective-C++ syntax-only成功、pbxproj plutil OK。 |

既存phase6-contract-guards run38026057020もsuccess。CIでnative font engine自体を実行したわけではなく、app link/build/signing/実機・保存前fit・正式renderer admissionは未成立。今回の最終結果を本map・入口・manifestへ同期し、製品sourceを変えずに後続の資料commitで反映する。§42.3〜42.4の描画上の限界と残件を維持する。

## 43. 2026-10-10 — 発行済みpreviewの画像設定だけをrevision付きで更新

### 43.1 作業根拠と変更owner

Mashの明示Piece続行に従い、§42.4の設定変更残件を進めた。再開headはCocolon `48f0263cb3043f681abde3f4230d1d083bff7b56`、API `004a85eeb7af83b68ae1c1fba42ec2d6941b6874`。既存の発行前画像設定変更は永続previewの更新APIではなく、別POSTで本文を再生成する代用をしない。PCE-6のpreview PATCH設計とB5-B/B10、全体設計図01/01B・current rules/Rule18・恒久incident・週次10/10 §5.5を照合し、12/18目標とEmlis＋分析の先行実機順を継承した。System Context prepareはlocal祖先不一致で失敗し、入口が許可する原典読取を行った。

| owner path（mashos-api） | 変更 |
|---|---|
| ai/services/ai_inference/api_piece_v2.py | 既存full routerへvisual-only PATCH。認証→feature→closed request→quota/tier→service→既存exact19投影。default/shared/専用preview factoryには未登録。 |
| ai/services/ai_inference/piece_v2_preview_service.py | owned exact20 recordを読み、現source/tier/形式・安全性を再確認して既存recipe builderを再利用。元POSTのrev>1再読は現在recipeを返す。 |
| ai/services/ai_inference/piece_v2_store.py | server-only snapshot/recipe/sourceを8引数RPCへ渡す。成功応答のbody/期限/rendererと期待revisionを検証。 |
| supabase/migrations/20261010050940_piece_v2_preview_visual_change.sql | CLI migration newで生成した追加source。既存M4に揃えたrow/source/profile/thread/context lock、revision CAS、待機後期限確認、service_roleだけEXECUTE。 |
| ai/tests/piece_v2/test_b05_preview_visual_mutation.py | 実CMEE fixtureと実reviewer、合成Auth/DB/transportによるservice/HTTP検査。 |
| ai/tests/piece_v2/db/test_b05_preview_visual_mutation_native.py | 既存disposable native PostgreSQL fixtureを使う同時更新・lock wait・ACL・rollback検査。 |
| .github/workflows/piece-b2b-isolated-postgres.yml | 既存隔離workflowへ上記2suiteとpath triggerを追加。新workflow/依存なし。 |

API7path（製品Python3、SQL1、test2、既存workflow1）、Cocolon資料3path。同環境補助2名が新test/SQLと差分reviewを分担し、rootがAPI/service/store・統合・全文review・GitHub反映を担った。別modelの正式受入れではない。Supabase/PG skillsを読み、CLI生成・既存lock順序を使用した。live Supabase操作は行っていない。

### 43.2 画像設定変更の契約と回収

`PATCH /emotion/piece/preview/{preview_id}` のexact2は `expected_preview_revision` と `visual_selection`。後者は既存 `theme_id` / `aspect_ratio` / `branding_mode` のexact3、nullは現在tierの既定選択。client本文・形式・recipe・owner/tier・TTL・renderer・新Idempotency-Key・queryは受け付けない。本文・payload/各hash・format/eligible formats・safety・renderer・source lineage・preview ID・元request hash・expiryは保持する。更新列はrecipe/hash、preview_revision/row_version各+1、updated_atの5列。保存回数/消費履歴/予約lockは変更せず、同じ設定を指定した場合も受理された更新は版を進める。

owned rowの3hashを検証し、現original handoffの所有者/観測lineageとquota由来tierを照合、現tierで同じ形式が使えることを検査する。新画像設定は既存build_visual_recipeへ渡し、現在sourceと本文についてauthorを再実行しない既存reviewerを通す。stored ready/adjustedとreviewerのready/transformedが不一致なら拒否し、本文や安全状態を変更して続行しない。sourceを再照合してからserver snapshotをSQLへ渡す。

通信応答が不明でも自動でPATCHを繰り返さない。commit済みなら旧revisionはSTALEとなる。元POSTの同key/同request hashでのread-only回収は更新後のrecipe/revisionを返し、元の画像設定へ戻したり本文を再生成したりしない。revision1の元選択照合は保持。現tierで現在の形式/recipeが使えない場合は閉じた既存エラーとなる。将来のRN接続では新keyで再生成する代わりにこの回収経路を扱う。

### 43.3 DBと稼働境界

新 `piece_mutate_preview_visual_v2` はservice_role専用。preview FOR UPDATE→original SHARE→profile SHARE→thread SHARE→既存Q3順のhistory/feedback lockを取り、server読取時のexact20 snapshotとsource expectationを比較する。expires_atの同一時刻表記差だけを許容し、それ以外は完全一致。全lock待機後のclockでoriginal/historyの可視期限とpreview期限を再検査し、同時更新・保存・取消しへ古いrevisionを持ち越さない。既存table ACL/RLS/関数・default privilegesは変更せず、新関数に継承された他role権限を剥がす。既存同名関数があれば移行を拒否する。

今回の追加はsource-only。稼働001〜004は先行適用済みで再適用しない。未適用は `20261010_005_piece_v2_quota_read.sql` と `20261010050940_piece_v2_preview_visual_change.sql` の2本。既存004を編集せず、profile/元入力のschemaや運用権限を広げない。default/shared/専用preview factoryの登録、RN selector、形式変更、実Auth/PostgREST/端末接続は未実装または未確認のまま。source上のPATCH存在を利用可能な画面と扱わない。

### 43.4 検証と次工程

API source `4fcb140b778850a1b7a5a65d8e0a26005b3a24c4` を既存Draft PR #3へnon-force反映し、remote全7fileの全文bytes・変更path集合・親`004a85ee`を確認した。local Python3.12.14の新規service/HTTPは **74 PASS／FAIL0**。既存非DB5fileの回帰は **216 PASS／4 deselected**。最初はDB専用4件がlocal PGlite/native PostgreSQL未用意でsetup errorとなったため、DB成功として数えず、再実行では該当4件を明示除外した。新native47件はcollection後、以下の隔離PostgreSQL CIでも全件成功した。合成fixtureのfull lineage不足とPYTHONPATHなしのimport設定不足は新test内で補修し、CI同等invokeの74 PASSを確認した。

[隔離CI run38027073893](https://github.com/MassyuRed/mashos-api/actions/runs/38027073893)／job114140066988は同じsource head `4fcb140b778850a1b7a5a65d8e0a26005b3a24c4` をcheckoutし、全step success。23回のpytest実行は **1,658 PASS／FAIL0／SKIP0**（既存1,537＋新service/HTTP74＋新native47）。Python3.12.15／pytest8.4.1／psycopg3.3.6／PostgreSQL16.15、FastAPI0.143.0／Starlette1.7.0／Pydantic2.14.0／httpx0.28.1。logから実行sourceと各件数を照合した。

新native47件で同revision並行更新の片側STALE、旧save/取消しrevision拒否、新revisionの保存接続、owner/期限/全snapshot/recipe制約、preview・original・profile・thread・history source/thread・feedbackの7箇所で実lock待機を観測してcommit/rollbackを検査した。preview/historyが待機中に期限切れとなる例、service_role ACLとtable/default ACL保持、既存関数拒否、更新失敗のrollbackも成功。合成source/recordと隔離native PostgreSQLによる結果であり、live Supabase/Auth/PostgREST/端末の受入れではない。

既存quota native2件はこのCIのquota39 PASSに含む。localで未実行だった既存PGlite専用2件はこのworkflow対象外であり、今回PASSへ読み替えない。既存Pydantic root_validator／FastAPI on_eventの非推奨警告を保持。callback/HTTP境界は代替を含み、本文安全性全般・native描画・保存fitの承認ではない。

次はこのPATCHのRN画像設定操作・current revision/再取得/中断との接続。並行して先行native B9の実端末描画同等性・glyph/ink/性能、renderer admission、保存前fit→保存が必要。形式変更、capture/画像保存共有、Nexus、M5/設定供給、上記2 migration適用、実Authが残る。既存B9選択器・preview factory・owner/quota/save基盤を作り直さない。§42の478 PASS・native source compileは今回再実行せず先行証拠として保持。今回RN/native source・新依存・live DB query/apply・env/deploy/activation/app build/main merge・本人データ試験0。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false、商品全体完成ではない。


## 44. 2026-10-10 — 発行済みPieceの画像設定をRN画面へ接続（未配置）

### 44.1 根拠と実装範囲

MashのPiece続行指示から、§43の最初の残件である既存PATCHの画面接続を実施。開始headはCocolon `584d9788d7d78b14a10f7b09d07fd3a1d8e8e5e7`、API `4fcb140b778850a1b7a5a65d8e0a26005b3a24c4`。txtの423件時点より新しいGitHubを採用した。前提資料・作業ルール/Rule18・恒久incident・Karen-Diary、全体設計/ファイル地図01/01B・対象current map・PCE-6 RN/API契約、weekly10/10 §5.5と12/18目標を確認。System Context prepareは祖先不一致で失敗し、入口の原典読取fallbackを使用した。Workでの既存承認範囲のRN実装（LEVEL_2相当、DIRECT_PRODUCT_OR_ACCEPTANCE_WORK）。root華恋が単一write owner、補助agentはread-only API調査と差分review。別modelのPro/Ultra正式受入れとは扱わない。

| Cocolon owner | 変更内容 |
|---|---|
| `features/piece/pieceApi.js` | 既存認証transport・厳密応答readerへvisual-only PATCHを接続。exact2 body、preview ID/revision照合、前後の本人確認、再送なし。 |
| `features/piece/PieceCreateController.js` | 現候補と画面世代を照合し、変更中は旧候補を隠す。本文/3hash/期限/renderer/非選択recipe保持とrevision増分を確認。不明結果は元POST/keyで明示回収。 |
| `features/piece/piecePreviewModel.js` | 既存hash/expiry検証を保持し、更新中・再取得・変更告知とbody-freeな表示ticketを渡す。保存/export許可はfalse。 |
| `components/piece/PiecePreviewModal.js` | 現capabilitiesに含むテーマ・比率・表記の選択操作、選択状態、変更告知、明示再取得ボタン。Free固定項目を無理に選択させず、形式変更は未接続。 |
| 配色選択（11/4 実装候補） | `features/piece/piecePalette.js` の12配色を作成時の色見本、本人履歴の配色名、描画で共有。対応iOSのPlus／Premiumだけ既存2組に10組を追加。APIは `X-Piece-Palette: 2` で対応を判断し、既存PATCHとレシピのテーマIDを使用。旧レシピ・旧画像の配色は維持。Freeの固定テーマは選択欄なし。 |
| `screens/input/InputPieceActionArea.js` | 現owner/source/runtime/foreground/openの確認後だけ設定操作を既存controllerへ渡す。 |
| `tests/piece-v2-contracts.test.js` / `tests/piece-v2-preview-display.test.js` | 上記transport・実host/controller/display sourceの回帰を既存suiteへ追加。 |

変更しない設定は現在recipeの具体値を送る（nullで既定値へ戻さない）。元POSTの凍結request/keyは書き換えない。PATCH応答の紛失・不正ACK・STALE/CONFLICTでは旧候補を操作可能に戻さず、同じPOST/keyの回収だけを明示操作で許可する。回収の同revisionは元recipe一致、進んだrevisionはrow_version同増分・本文/期限等保持を要件とする。閉じる/背景化/本人やsource変更/破棄で遅延応答を棄却し、同候補を再表示しても旧ボタンcallbackを表示ticketで拒否する。変更後は既存canvasが新revision/recipe hashで再測定する。

### 44.2 検証と限界

local Node24.19.0、既存test compiler TypeScript5.2.2を一時検査用directoryに準備。`NODE_PATH=… node --test tests/piece-v2-*.test.js` のInputScreen込み11suite **520 PASS／FAIL0／SKIP0／cancelled0**（既存478＋追加42）。本文保持、3項目の連続変更、二重押下、lost commit前後、STALE/CONFLICT、不正hash/本文/ID/期限/renderer/recipe/版、旧世代callback、owner/背景/close/disable/unmount、期限切れ、回収の古い/異なる候補拒否を確認した。新依存/lockfile変更なし。

途中の初回195件では設定ボタン未提供を前提にした既存4assertionが失敗し、保存/export無効を保持したまま今回の選択UIに更新した。新規bad-hash回収テストの1失敗はlocal検証例外を不明応答として扱う修正で解消。read-only reviewで再表示後の旧callbackがPATCHできることを実harnessで再現し、表示ticket照合と2回帰を追加して解消した。最初の全suite実行では既存TypeScript不足のcollection1件が失敗し、検査用の既存固定compilerを用意した後に全520件を実行した。これら途中失敗をPASSへ合算しない。

HTTP/Auth/React/nativeは合成・代替を含む。実native測定の再実行、実機・稼働API/Supabase往復・商品受入れではない。既存native sourceは変更なし。最終差分reviewで具体的blockerなし。GitHub CIと反映後確認は後続の最終確認欄に記録する。

### 44.3 稼働境界と次の直接作業

Supabaseはproject metadataとmigration履歴の読取のみ。001〜004の登録済みを確認し、再適用なし。005 quotaとvisual変更SQLは履歴未登録のまま。DB query/write/apply、環境変数、deploy、activation、native app build、main mergeは0。API・SQL・native source・新ライブラリ変更0。保存前fit未成立のためcanSave/canExport=falseを保持する。

次は、今回のPATCHを既存preview/shared候補factoryの明示構成に含める接続準備と、その隔離往復確認。既存の生成/保存/rendererを作り直さない。稼働配置に必要な追加2本のmigration・設定採用は個別境界を維持し、001〜004を再実行しない。native B9実端末描画同等性・glyph/ink/性能とrenderer admission→保存前fit→保存、形式変更、capture/共有、Nexus、M5/実Authも残る。Pieceの全内容完成を実機確認の前提にせず、準備した利用経路ごとに確認する。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。


### 44.4 GitHub反映・CI最終確認

source `ef4806198352c3dde1a084d2eeb343fdb5f40c56`（親 `584d9788d7d78b14a10f7b09d07fd3a1d8e8e5e7`）の対象10fileをGitHubから再取得し、全文・変更path集合・親headを照合した。通常git pushの認証が利用できなかったため、既存GitHub connectorのtree/commit/refでexpected head一致・force=falseにより反映した。local treeとremote treeは一致。既存draft PR #30を継続し、API headは変更していない。

[Piece CI 38028229338](https://github.com/MassyuRed/Cocolon/actions/runs/38028229338)は全3job成功。`piece-rn-contracts`はInputScreen込み11suite **520 PASS／FAIL0／SKIP0／cancelled0**。Android単体javac source compile、iOS clang syntax-only・既存patch適用・pbxproj検査も成功。[既存contract guards 38028229336](https://github.com/MassyuRed/Cocolon/actions/runs/38028229336)もsuccess。local520件とCI520件は同じ検査を別環境で実行した結果であり、合算しない。

Androidのannotation不足に由来する既存`Scope.LIBRARY_GROUP_PREFIX`警告18件を保持。nativeソース検査は実端末での描画・app build・商品受入れを証明しない。今回の画像設定操作sourceは反映済みで、§44.3の稼働登録・実機・保存前fit・保存共有等は残る。この最終追記は入口・map・manifestの3資料だけで、検証済みsource/testを変更しない。


## 45. 2026-10-10 — 画像設定変更を既存preview構成へ登録（未配置）

### 45.1 目的・実装owner

MashのPiece続行指示により§44.3の最初の残件を実施。Cocolon開始head `b5c09914c2a88f9c6d2af00fea890211a00015b5`、API開始head `4fcb140b778850a1b7a5a65d8e0a26005b3a24c4`。全体設計／地図・前提・作業rule/Rule18・恒久incident全文・Karen-Diary・weekly10/10 §5.5・Piece原典を継承確認し、同じ内容を再生成しない設定操作を、実際に呼べるAPI構成へつなげた。System Context prepareはb5c0991でも祖先不一致によりcode2。入口の原典直接読取を使用し、凍結済みSystem Contextを変更していない。

Workでの既存承認範囲の実装（LEVEL_2相当、DIRECT_PRODUCT_OR_ACCEPTANCE_WORK）。root華恋が単一write owner、補助agentは既存接続調査と差分read-only review。別modelの独立Pro/Ultra受入れとは扱わない。既存preview factoryを再実装せず、新runtime／依存／自動有効化を加えない。

| mashos-api owner | 今回の変更 |
|---|---|
| `ai/services/ai_inference/piece_v2_runtime_control.py` | 既存`mutate_preview_visual`を`PATCH /emotion/piece/preview/{preview_id}`へ直接登録。専用構成は従来4route＋PATCHの5route。既存shared候補は同factoryを継承。full Piece routerをmountしない。 |
| `ai/services/ai_inference/api_contract_registry.py` | candidate専用registryに`emotion.piece.preview.visual.v2`を追加し、既存middlewareがそのappだけの応答headerを選択。default registryとpolicy versionは不変。 |
| `ai/tests/piece_v2/test_b14a_piece_preview_composition.py` / `test_b12_shared_preview_composition.py` | handler同一性・重複なし・default/旧経路不変、auth→OFF、候補だけのheader、無効時のIOなし。 |
| `ai/tests/piece_v2/db/test_b10_preview_application_native.py` | 既存の4route固定検査をPATCH追加の5routeへ更新。既存生成検査は維持。 |
| `ai/tests/piece_v2/db/test_b12_shared_preview_native.py` | 既存native fixtureを使い、両構成で3tierの生成→PATCH→旧revision拒否→元POST再取得、review後停止・commit後停止・ACK消失の回収を追加。 |

製品は2file、testは4file。`app.py`／middleware／既定app／旧Q&A／API・DBのDTO／SQL source／RN・native sourceは変更0。専用previewで同じpathへの未登録DELETEは404から405になるが、DELETE handlerを公開したわけではない。shared候補のdefault route集合差分は既存source-ref追加・旧preview alias除外に今回PATCHを加えたものだけ。

### 45.2 検証と反映

local Python3.12.14、pytest8.4.1、FastAPI0.143.0、Starlette1.7.0、Pydantic2.14.0、httpx0.28.1、psycopg3.3.6。既存requirementsを一時venvに導入し、製品requirements／lockfile変更なし。B14 runtime/composition、source-ref、shared composition、visual mutationの5fileは **243 PASS／FAIL0／SKIP0**。初回は旧DELETE404固定の1件が405となり、未登録methodの現挙動へ期待を直した（242 PASS/1 FAILから全243 PASS）。reader等は既存fixtureのmodule stubに実importを戻し、製品handlerを検査都合で変更していない。

localにはnative PostgreSQLがなく、新native12件はcollect-onlyでは合格にしない。GitHubの既存隔離workflowで実行確認した（下記§45.4）。read-only reviewの指摘はnative transport fixtureのSQL例外に`code=P0001`が欠けていた1点で、既存HTTP readerと同じcode/messageへ補修済み。製品の追加blockerなし。

API source `f1762879d7983adc6b4f9b5728791d6404dbbe88` をGitHub connectorでexpected parent一致・force=falseによりPR #3へ反映。対象6fileのremote全文・変更path集合・親head（4fcb140）を照合済み。CI最終結果は次の確認欄へ記録する。

初回[CI38029047086](https://github.com/MassyuRed/mashos-api/actions/runs/38029047086)は既存を含む1,663 PASS、新native12件がsetup時の`PIECE_PREVIEW_VISUAL_PRECONDITION`でFAIL。再利用したB5 fixtureがQ2だけを適用し、visual SQLの前提であるQ3の`emlis_frame_feedback`／`emlis_thread_context`がなかった。新fixture内だけに既存Q3 migrationを先行適用する修正を`d5731750b9cf4018de9af454e93184f011e32f17`（test1fileのみ）で反映した。製品2file・既存SQL・期待する本文/版/権限条件は変えていない。read-only reviewでも原因と最小修正範囲を確認。初回FAILを後続PASSへ合算しない。

### 45.3 残る利用経路と稼働境界

次はnative B9の実端末描画同等性・glyph/ink/性能、正式renderer admission、保存前fit→保存の接続。画像を測れたことだけで保存可にしない。形式変更、capture/画像保存共有、Nexus、保存等のAPI構成への接続、M5/実Auth・稼働設定も残る。今回のfactory/PATCH登録を次回再実装しない。

稼働利用には既存005 quotaとvisual変更SQLの追加2本、サーバー設定採用、共有候補の配置境界が残る。001〜004は先行履歴確認の適用済みを保持し再適用しない。今回Supabase/live DB読取・書込・migration適用、env/deploy/activation、native app build、main merge、本人データ操作は0。隔離PostgreSQLの操作を稼働DB適用と混同しない。実Auth/PostgREST・実機・商品受入れは未確認。weekly§5.5の実機確認順序と12/18公開目標を維持し、Pieceの全内容完成を実機確認の前提にしない。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。


### 45.4 最終CI・反映後確認

検査用準備を補ったhead `d5731750b9cf4018de9af454e93184f011e32f17` の[隔離CI38029243416](https://github.com/MassyuRed/mashos-api/actions/runs/38029243416)／job `114146515867`は全工程success、重複しない23回の検査集合で **1,675 PASS／FAIL0／SKIP0**（先行1,658＋source5＋新native12）。local243件と初回CIは合算しない。Python3.12.15、PostgreSQL16.15、pytest8.4.1、psycopg3.3.6。既存Pydantic root_validator／FastAPI on_eventの非推奨警告を保持する。

両factoryのFree/Plus/Premiumで実生成・実bounded review・実SQLを通し、画像設定だけの変更後に本文/期限/renderer保持、revision増分、旧版拒否、元request/key再取得、追加authorなし・保存回数消費なしを確認した。review後停止はSQL未送信、commit後停止とACK消失はcommit済み行を保持し、再起動した構成の元POST/keyからその版を回収する。native追加12件は最終14件（既存2含む）として成功。Auth・保存source・PostgREST transportは代替で、実ユーザーや端末の受入れではない。

最終API headから対象全6fileを再取得し、今回の最終内容と一致確認。初回6path＋補修1pathの変更集合、各commitの親headも照合済み。製品2fileは最初のf176287から不変で、補修は検査用DB準備4行だけ。この資料更新はCocolonの入口・map・manifestの3fileで、RN/native/test sourceやweeklyの方針を変更しない。§45.3の実機・保存前fit・稼働採用へ戻り、同じ接続準備を繰り返さない。


## 46. 2026-10-10 — 候補を取り消す操作を画面から接続（未配置）

### 46.1 直接の残件と実装owner

MashのPiece続行指示により、rendererの実機確認とは独立して実装できる、PCE3/PCE6の明示取消を接続した。全体設計・全ファイル地図・Piece原典・最新weekly §5.5と前回引き継ぎを照合し、恒久incident全文を再読。開始headはRN `237aae1a485564554747fbdcf842e992fe5825b0`／API `d5731750b9cf4018de9af454e93184f011e32f17`。System Context prepareは同RN headで既知の祖先不一致code2となり、既存入口の原典直接読取を使用した。WorkでのLEVEL_2相当の直接製品作業。root華恋が単一write owner、補助agentは読取reviewのみ。別modelによる正式Pro/Ultra受入れではない。

| 既存owner | 今回の変更 |
|---|---|
| RN `features/piece/pieceApi.js` | 認証済みDELETE。bodyはexpected_preview_revisionのみ、成功は既存exact5項目。前後の本人照合、closed error、abort、no-store。同ID/revisionの明示再試行だけを許し、新key・POST回収なし。 |
| RN `features/piece/PieceCreateController.js` | 現在の表示ticket・ID/revision/hash・期限で初回取消をbind。処理開始で本文を破棄し、取消対象ID/revision/rowVersionだけを保持。成功rowVersion+1を照合。unknownだけ同DELETE再試行、STALEの自動付替えなし。 |
| RN `features/piece/piecePreviewModel.js` / `components/piece/PiecePreviewModal.js` | 「候補を取り消す」、取消中、結果不明の再試行、取消完了の表示。成功後は保存回数未消費を示し、同じ候補を復活させない。通常の閉じる/戻るはDELETEしない。 |
| RN `screens/input/InputPieceActionArea.js` / `screens/InputScreen.js` | 同じsaved ID/owner/keyの取消だけruntime OFFで非表示のまま保持し、fresh runtime復帰後に本人が再試行。親はruntime OFFだけでhostをunmountしない。本人/入力/key変更（OFF中A→B→A含む）、画面離脱、unmountは破棄。通常preview本文の破棄は継承。 |
| API `ai/services/ai_inference/piece_v2_runtime_control.py` / `api_contract_registry.py` | 既存cancel_previewを専用preview/shared候補へ直接登録し、candidate専用contract headerを追加。専用構成は6route。生成停止後も既存の本人・revision照合による取消を維持。save flagや新flagを追加しない。 |

RN製品6＋test4、API製品2＋test4。既存取消HTTP handler/store/SQL、native renderer、依存、default app/registryは変更0。本文・形式変更、保存、画像出力を同時に有効化しない。

### 46.2 検証・review・反映

RN source `ae389bf40dba9d8a0e3d5457895922d2b8fd3442`、API source `7a4d16a8ad6c23b130f883797d3846f3049c8e23`。GitHub connectorのexpected parent一致・force=falseで既存draft PR #30/#3へ反映し、全16fileのremote全文・変更path集合・親head/treeを確認した。

RN localはNode24.19.0／既存TypeScript5.2.2でInputScreenを含む11suite **545 PASS／FAIL0／SKIP0**（先行520＋今回25）。API localの両compositionは **84 PASS**。API [隔離CI38030365374](https://github.com/MassyuRed/mashos-api/actions/runs/38030365374)／job114149821874は23集合 **1,682 PASS／FAIL0／SKIP0**（先行1,675＋source4＋native4−旧DELETE未登録固定1）。localとCIを合算しない。Python3.12.15／PostgreSQL16.15。既存Pydantic/FastAPI非推奨警告を保持。

両factoryで実生成→画像設定変更revision2→古いrevision取消拒否→正しいrevision取消row3を通し、生成OFF・ACK消失・元期限後の同DELETE再取得、追加author/保存回数消費0を実SQLで確認した。Auth/source/HTTP transportは検査用代替。RNは実JSを使うがReact/native/clock/runtime通知/Authは代替で、実端末・live Auth/PostgREST受入れではない。

read-only reviewでsaved-input背景時の取消破棄、runtime OFF中のA→B→A見逃し、親InputScreenのOFF unmountを特定し、上表の保持と破棄境界を補修した。最終read-only reviewに追加blockerなし。途中のlocal検査ではtransport呼出箇所の旧固定数、VM realmの配列比較を修正。fixture抽出より前へ置いた新検査の多重登録は末尾へ移動し、途中694件を成果件数に使わない。545件は重複解消後の最終集合である。

### 46.3 残件・稼働境界

次はnative B9実端末の描画同等性・glyph/ink/性能、renderer admission、保存前fit→保存。形式変更、capture/画像保存共有、Nexus、保存等のAPI構成、M5/実Auth・稼働設定も未完了。今回の取消接続や画像設定PATCH登録を次回作り直さない。runtime OFF中は取消ボタンも非表示であり、本文や権限を復元していない。取消identityはメモリだけで、画面離脱・アプリ再起動を越える永続回収は今回の範囲外。

Supabase操作・live DB書込/追加migration適用、env/deploy/activation、native app build、main mergeは0。001〜004適用済みは先行確認を継承し、005 quotaとvisual変更SQLの追加2本は未適用のまま。weekly §5.5の実機確認順序と12/18公開目標を維持し、全内容完成をPiece実機確認の前提にしない。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。


### 46.4 最終RN CI

RN source `ae389bf40dba9d8a0e3d5457895922d2b8fd3442` の[CI38030732508](https://github.com/MassyuRed/Cocolon/actions/runs/38030732508)は全3job成功。Node24.21.0／TypeScript5.2.2でInputScreen込み11suite **545 PASS／FAIL0／SKIP0**（job114150944944）。Android単体source compile（114150944831）、iOS syntax-only/既存patch/pbxproj（114150945057）も成功。[既存contract guards38030732449](https://github.com/MassyuRed/Cocolon/actions/runs/38030732449)もsuccess。Android既存annotation警告18件を維持。native app build・実端末描画・保存前fitの成功ではない。local545件をCI545件へ合算しない。§46.3の残件を保持し、今回の検証済み製品source/testは資料同期で変更しない。

## 47. 2026-10-10 — 保存済みPieceの本人向け一覧・詳細を候補構成へ接続（未配置）

### 47.1 製品上の残件と既存owner

保存したPieceを後で読み返すため、PCE6の既存GETとPCE7 §5〜7の独立したowner_read制御を、すでにある専用preview/shared候補へ登録した。RNの既存履歴・詳細、本文/画像設定のprojectionは再実装しない。native renderer admissionに依存しない保存済みデータの読取を進め、実機・保存前fitの未達は維持する。

開始headはCocolon `d1122f299c81d4b6a0fe7f0ebe02d422d6635240`／API `7a4d16a8ad6c23b130f883797d3846f3049c8e23`。全体設計・全ファイル地図・現行入口・Piece原典・前回txt・最新weekly §5.5・恒久incident全文を照合。System Context prepareは既知の祖先不一致code2のため、既存入口に従って原典を直接読んだ。WorkでのLEVEL_2相当の直接製品作業、root華恋が単一write owner、補助agentは同環境の読取reviewのみ。別modelによる正式Pro/Ultra受入れではない。

| 既存owner | 今回の変更と意味 |
|---|---|
| API `ai/services/ai_inference/piece_v2_runtime_control.py` | 既存owner_history/owner_detailをGET `/emotion/piece/history`・`/emotion/piece/{piece_id}`へ登録。`owner_read_requested` / `owner_read_ready` は両方が厳密にTrueの場合だけ有効。preview・TTL・現rendererとは独立し、既定OFF。専用構成は8route。 |
| API `ai/services/ai_inference/app.py` | shared候補では同じdetail route objectを静的routeの後へ移し、既存GET `/emotion/piece/quota`を先に選ぶ。UUIDと`piece:<UUID>`の両方を保持。default appの登録は変更しない。 |
| API `ai/services/ai_inference/api_contract_registry.py` | 明示candidateだけにhistory.v2/detail.v2のcontract headerを追加。既定registry・quota.v1は保持。 |
| 既存 `api_piece_v2.py` / `piece_v2_owner_service.py` | 今回変更なし。認証→独立flag→入力検証→owner/saved限定SELECT→保存時artifactのhash/closed projection→応答直前flag確認を再利用。現プラン判定・元入力の再読・本文再生成・書込なし。 |
| API検査4file | `test_b14a_piece_preview_composition.py`、`test_b12_shared_preview_composition.py`、`db/test_b10_preview_application_native.py`、`db/test_b12_shared_preview_native.py`。既存fixtureとworkflowを使用。 |

### 47.2 確認結果と限界

API製品commit `eabcd21ba7b8f079a89346c40ca94ff88b167ac2`、最終head `d7e1cabf6f3f622f7e0f042d137eb1c29237dd42`（後者はnative検査docstringの合成artifact範囲を明記しただけ）。全7fileのremote全文、初回7path＋補修1path、各commitの親headを照合した。

local関連5fileは **223 PASS／FAIL0／4 deselected**。4件は既存B7 native専用検査で、localにはPostgreSQLを用意せず既存隔離CIへ委ねた。初回の4file検査は旧route件数6の期待が1 FAIL（177 PASS）となり8へ補修。読取reviewで検出したgeneric detailによるquota遮蔽は、sharedの登録順変更と回帰検査で解消。新native2件は合成本文・recipe・rendererを実SQLで保存し実projectionで再読する。新2件そのものをCMEE生成/reviewの検査とは数えない。

最終headの[隔離CI38034228175](https://github.com/MassyuRed/mashos-api/actions/runs/38034228175)／job `114161231439` は全工程success。重複しない23回の検査集合で **1,717 PASS／FAIL0／SKIP0**。shared native検査20件（今回owner読取2件を含む）も成功。Python3.12.15／PostgreSQL16.15／pytest8.4.1／psycopg3.3.6。local223件や先行commitのCIを加算しない。

本人のprivate/public履歴とページング、UUID/public ID両方の詳細、別owner/未保存の非表示、保存後の現tier不明でも本文・recipe・renderer保持、DB/回数変更なし、IO後停止時の本文遮断を確認した。Auth/HTTP transportとartifact準備は代替を含む。実Auth/PostgREST・実データ・端末・商品受入れを意味しない。既存Pydantic root_validator／FastAPI on_eventの非推奨警告は維持。

### 47.3 再開位置と稼働境界

次はnative B9の実端末描画同等性・glyph/ink/性能、renderer admission→保存前fit→保存。形式変更、capture/画像保存共有、Nexus、保存・公開切替・削除等の候補API接続、quota v2採用、M5/実Auth・稼働設定が残る。今回のowner GET登録・preview取消・画像設定接続を作り直さない。Piece V2のsave/visibility/delete/public/exportは今回の構成で有効化できない。

今回の変更はAPI製品3file＋test4file、Cocolon入口/map/manifest3file。RN/native/SQL・新依存・稼働DB書込・env/deploy/activation/app build/main mergeは0。Supabase project状態とmigration履歴だけを読取り、001〜004適用済み、005 quotaとvisual変更SQLの2本未適用を再確認した。weekly §5.5の実機確認順序と12/18公開目標を維持し、Pieceの全内容完成を実機確認の前提にしない。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。


## 48. 2026-10-10 — 保存済み本人Pieceの削除を候補構成へ接続（未配置）

### 48.1 直接の残件と変更owner

保存済みPieceを本人が取り消せる利用経路の残件として、PCE3のowner deleteとPCE6の既存DELETEを、専用preview/shared候補へ登録した。PCE7 §5〜7・§11のowner_read＋deleteだけの回復状態を保持する。RN `PieceOwnerHistoryController` の削除/同key再試行、HTTP `owner_delete`、store、SQLのpurge/receiptは実装済みのため再実装しない。保存や公開切替の前提を緩めない。

開始headはCocolon `7037539bec710522c2fd01de10f7a92a4d9cf12c`／API `a90d590bb66e4cecc87e5da9c5f5b1859d387686`。前回txt、全体設計01/01B、国家システム02、全ファイル地図とcurrent map、Piece原典、最新weekly §5.5、作業ルールと恒久incident全文を確認。System Context prepareは祖先不一致code2のため、既存入口の原典直接読取へ戻った。Workでの既存承認範囲内LEVEL_2相当の直接製品作業。root華恋が単一writer、補助agentは同環境read-only review。別modelによる正式受入れとは扱わない。

| 既存owner | 今回の変更 |
|---|---|
| API `ai/services/ai_inference/piece_v2_runtime_control.py` | 既存 `owner_delete` をDELETE `/emotion/piece/{piece_id}`へ登録。`owner_delete_requested` / `owner_delete_ready`を両方厳密Trueで採用し、既存resolverのowner_read依存を維持。専用構成は9route。TTL/rendererや生成の準備を削除条件にしない。 |
| API `ai/services/ai_inference/api_contract_registry.py` | candidate専用 `emotion.piece.delete.v2` headerを登録。default registryは変更しない。 |
| 既存 `app.py` / `api_piece_v2.py` / `piece_v2_store.py` / atomic SQL | 変更なし。既存factory引数転送、認証→実効flag→closed request→owner/version/key照合、IO前後の停止確認、atomic purgeとbody-free receiptを再利用。 |
| 既存test4file | `test_b14a_piece_preview_composition.py`、`test_b12_shared_preview_composition.py`、`db/test_b10_preview_application_native.py`、`db/test_b12_shared_preview_native.py`。既存workflowで検証する。 |

### 48.2 検証と反映

API `fd15babe24e8dbcb28e0b20f5cf7960385106130`、製品2＋test3をPR #3へ反映し、全5fileのremote全文・変更path集合・親headを照合。local関連4fileは **370 PASS／FAIL0／SKIP0**。Python3.12.14、pytest8.4.1、FastAPI0.143.0、Starlette1.7.0、Pydantic2.14.0、httpx0.28.1。初回の収集はsource import path不足で1 ERROR、製品/testを緩めず探索pathを明示した。既存Pydantic/FastAPI非推奨警告を保持。native test追記時の既存関数末尾の位置は実行前に確認し元の関数へ保持した。

両候補で認証優先・default OFF・strict bool・owner_read依存、UUID/public ID両方、同key/RPC引数、bootstrapの実効flagを検査。新native6件は、合成保存artifactを実SQLで削除し、他人404・古い版409・停止時SQL0・commit後停止/ACK消失・同key receipt回収・削除後GET/履歴非表示・子state purge・quota不返却・旧data不変を対象とする。初回[隔離CI38043904568](https://github.com/MassyuRed/mashos-api/actions/runs/38043904568)／job114189457494は既存B10の厳密route集合にDELETEを追加し忘れたため6 FAILとなった。製品を変更せず、期待経路1行を `5773dbf3794090b4cee64ef5843f52b78e88cfad` で補った。再実行[CI38044205689](https://github.com/MassyuRed/mashos-api/actions/runs/38044205689)／job114190332088は全工程success。重複しない23検査集合で **1,759 PASS／FAIL0／SKIP0**（先行1,717＋strict flag32＋HTTP4＋bootstrap1＋native6−旧未登録DELETE固定1）。新native6件を含むshared native26件、既存B10の13件も成功。Python3.12.15／PostgreSQL16.15／pytest8.4.1／psycopg3.3.6。最終全6fileのremote全文、初回5pathと補修1path、各commitの親headを照合済み。local370件と初回CIは最終CIへ加算しない。

同環境read-only差分reviewに具体的blockerなし。sharedの既存静的GET/POSTはmethod完全一致で選ばれ、generic DELETEは遮蔽しないためapp.pyは変更不要。合成Auth/artifact/PostgREST transportを含み、live Auth/Supabase・実データ・RN実機・商品受入れではない。

### 48.3 残件と稼働境界

次はnative B9の実端末描画同等性・glyph/ink/性能、renderer admission→保存前fit→保存。形式変更、capture/画像保存共有、Nexus、保存/公開切替の候補API接続、quota v2採用、M5/実Auth・稼働設定が残る。今回のDELETE登録、owner GET・候補取消・visual PATCHは再実装しない。保存・public・visibility・exportの有効化は今回0。canSave/canExport=falseのRN境界を維持。

Supabase project metadataとmigration履歴の読取で001〜004適用済み、005 quotaとvisual変更SQLの追加2本未適用を確認。稼働DB query/write/apply、利用者データ削除、env/deploy/activation、native app build、main mergeは0。RN/native/SQL/依存・workflow変更0。weekly §5.5の実機確認順序と12/18公開目標を維持し、Piece全内容完成を実機確認の前提へ追加しない。TECHNICAL_CREDIT（local接続・隔離実SQL検証）／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。


## 49. 2026-10-10 — プレビューと同じ保存回数を候補APIから取得（未配置）

### 49.1 残件と実装owner

MashのPiece続行指示に基づき、§48.3に残るquota v2候補採用を進めた。プレビューのquotaは保存回数だが、shared候補の独立GETは旧公開回数だった。既存のV2読取handler/SQLを同じ候補へ登録し、取得する回数の意味をそろえる。RN操作を新設せず、保存許可・native fitの成立とは分離する。PCE6のsave quota、PCE8/B5と既存preview flagの境界を保持。

開始headはCocolon `d461873a59df8fed0f4b4569ea999628d7bd0fc5`／API `5773dbf3794090b4cee64ef5843f52b78e88cfad`。同会話の必須資料読取を継承し、現行ルール、設計01/01B・ファイル地図/current map、Piece入口/原典、weekly 10/10 §5.5と最新PR headを照合。System Context prepareはd461873の祖先不一致code2で、原典直接読取を使用した。DIRECT_PRODUCT_OR_ACCEPTANCE_WORK、Workの既存非稼働切替準備・隔離検証範囲。root華恋が単一writer、補助agentは同環境read-only review。独立modelによる正式商品受入れではない。

| 既存owner | 今回の変更 |
|---|---|
| `ai/services/ai_inference/piece_v2_runtime_control.py` | 既存 `api_piece_v2.read_quota` をGET `/emotion/piece/quota`へ直接登録し、generic owner GETより先に選ぶ。専用構成10route。既存preview flagを使い、新flagを追加しない。 |
| `ai/services/ai_inference/api_emotion_piece.py` / `api_piece_compat.py` | 両登録関数へ既定Trueの `include_quota`。旧quota本体と旧reflection quota aliasを個別に登録選択できるようにする。旧aliasは公開回数のDTOで、新保存回数へ委譲しない。 |
| `ai/services/ai_inference/app.py` | 明示candidateだけ両include_quota=False。factoryのV2 GETを一つだけ保持し、defaultは旧DTOと旧aliasを維持。既存publish/cancel/Homeの旧quota owner等は変更せず、M5完了としない。 |
| `ai/services/ai_inference/api_contract_registry.py` | candidateだけ `emotion.piece.quota.v2`。旧quota v1とreflection quota aliasをcandidate registryから除外。既定registryは保持。 |
| 既存test4file | `test_b14a_piece_preview_composition.py`、`test_b12_shared_preview_composition.py`、`db/test_b10_preview_application_native.py`、`db/test_b12_shared_preview_native.py`。新source接続7件とnative8件。 |

HTTP `read_quota`、`piece_v2_quota`、既存005、認証・flagのIO前後照合・closed応答・server JST月/本人/現tier集計は変更しない。回数を予約/消費せず、生成・保存・本人データ操作へ置換しない。RPC不在や読取失敗を旧回数やfree/0へfallbackしない。

### 49.2 検証と反映

API source `6384f8b165337a47adf052e3ccc4f2fe3a2a28c3`、製品5＋test4。local既存control/dedicated/shared compositionの3fileで **211 PASS／FAIL0／SKIP0**。Python3.12.14／pytest8.4.1。既存FastAPI/Pydantic非推奨警告131件を保持。default2構成で旧quota本体/aliasの実handlerと旧DTOを確認し、候補ではV2 handler同一性、旧alias404、auth先行・default OFF・不正body/queryのIO0・IO後停止・保存flag OFFを確認した。

新native8件は両factoryを通し、Free上限到達・Plus・Premiumの6件で実SQL読取、同じpreview内quotaとの一致、GET前後のrecord/消費履歴/profile不変、回数上限でもpreview可能、新しい使用回数の再取得、旧data不変を確認した。追加2件は005 RPC欠落時に503となり生成や保存へ進まないことを確認した。既存B10経路集合も10routeへ更新。[隔離CI38045414597](https://github.com/MassyuRed/mashos-api/actions/runs/38045414597)／job114193834651は全工程success。23の重複しない検査集合で **1,774 PASS／FAIL0／SKIP0**（先行1,759＋composition7＋native8）。shared composition110件、shared native34件を含む。Python3.12.15／PostgreSQL16.15／pytest8.4.1／psycopg3.3.6。全9fileのremote全文・変更path集合・親headを照合済み。localとCIを合算しない。

同環境read-only reviewで具体的blockerなし。fixtureのSQL/tier準備、RPC回数4回、旧aliasのDTO不一致と候補限定除外を照合済み。Auth/source/PostgREST transportは合成であり、実Auth・稼働Supabase・RN実機・商品受入れを意味しない。

### 49.3 再開位置と稼働境界

次はnative B9実端末の描画同等性・glyph/ink/性能とrenderer admission→保存前fit→保存。形式変更、capture/画像保存共有、Nexus v2公開読取、保存/公開切替の候補API構成、M5/実Auth・稼働設定が残る。今回完了したquota v2候補登録を繰り返さず、005の稼働適用と採用は別残件として保持する。owner GET/DELETE・preview取消・visual PATCHも再実装しない。

公開切替は現resolverでowner_read AND public_readが必要で、public指定時はpublic_write（save/preview/public_read依存）も要求する。現公開読取は旧Q&Aのownerであるため、visibility requested/readyだけを追加して成立扱いにしない。private対象だけの例外やpublic_readの準備済み捏造も行わない。今回の回数表示からcanSave/canExportを有効化しない。

Supabase操作・live DB query/write/apply、env/deploy/activation、native app build、main mergeは0。RN/native/SQL/依存/workflow変更0。001〜004適用済み、005 quotaとvisual変更SQLの稼働未適用は先行確認を継承し、再照会や再適用はしていない。weekly §5.5・12/18公開目標を維持し、Piece全内容完成を実機確認の前提へ追加しない。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。


## 50. 2026-10-11 — 同じプレビューの非公開保存を候補APIへ接続（未配置）

### 50.1 残件と実装owner

MashのPiece残件続行指示に基づき、§49.3の保存API構成を接続した。既存save handler/service/store/SQLは実装済みで、専用preview/shared候補から呼べなかった。今回は同じプレビューをprivateで保存する候補接続に限定し、端末描画・保存前fitや公開読取の準備済みを捏造しない。

開始headはCocolon `16c6275f694a33200a6fc7cc1961be5b9c1bc0e6`／API `6384f8b165337a47adf052e3ccc4f2fe3a2a28c3`。添付の前回作業txt、全体設計01/01B・全ファイル地図とcurrent map、Piece入口/manifestとPCE6・PCE7・PCE8/B6、最新weekly 10/10 §5.5と§4.7、作業ルールと恒久incidentを確認した。System Context prepareはworkspace配下のmashos-api不在でcode2となり、原典の直接読取を使用。Workの既存非稼働実装/隔離検証範囲、root華恋が単一writer、補助agentは同環境read-only review。独立modelの正式商品受入れとは扱わない。

| 既存owner | 今回の変更 |
|---|---|
| `ai/services/ai_inference/piece_v2_runtime_control.py` | 既存 `api_piece_v2.save_preview` を `POST /emotion/piece/save` へ直接登録。専用構成11route。`save_requested` / `save_ready` を両方 `is True` で採用し、既存resolverの実効preview依存を保持。defaultはFalse。 |
| `ai/services/ai_inference/api_contract_registry.py` | candidateだけ `emotion.piece.save.v2` を追加。default registryとpolicy versionは保持。 |
| 既存 `app.py` / `api_piece_v2.py` / `piece_v2_save_service.py` / store / atomic SQL | 変更なし。既存factory転送、認証→実効flag→closed request、owner/version/3hash・source/tier再照合、IO前後の停止、原子保存/消費と同key receipt再取得を再利用する。 |
| 既存test4file | `test_b14a_piece_preview_composition.py`、`test_b12_shared_preview_composition.py`、`db/test_b10_preview_application_native.py`、`db/test_b12_shared_preview_native.py`。経路一覧更新とstrict flag、生成previewから保存/再取得/復旧するnative12件を追加。 |

public_write/public_read/visibility/exportは今回の引数で準備済みにならない。public指定は既存handlerが拒否する。quota.can_saveやrenderer文字列・テスト成功をsave_readyやnative admissionへ転用しない。既存default appと旧経路、RN、native、SQL、依存定義・workflowは変更しない。

### 50.2 検証と反映

API source `6b901a1df0037c047513e794624917a09b0f3ac4`、製品2＋test4を既存Draft PR #3へ反映。local control/dedicated/source-ref/shared/registryの5fileは **261 PASS／FAIL0／SKIP0**。Python3.12.14／pytest9.1.1／FastAPI0.142.2／Starlette1.7.0／Pydantic2.14.0／httpx0.28.1。既存非推奨警告181件を保持する。最初はlocal環境のPyJWT欠落で収集1 ERROR、続く専用検査はsource module stubが保存用型を隠したため2 FAIL／147 PASS。scratchに既存実行依存を補い、testで実save moduleをfixture置換前に読み込むように修正。製品・入力判定・失敗条件は緩めていない。

両候補で独立したstrict save pairとpreview依存、認証優先・default OFF、bootstrapの実効flag、candidate contractとdefault registry不変を確認。新native12件は実CMEE生成/既存bounded review→SQL preview発行から、private保存・同key receipt再取得・本人詳細で本文/3hash/payload/recipe/renderer一致・他人404・旧data不変・消費1回を検査する。stale/hash/public拒否、load後停止時RPC0、commit後停止/ACK消失時503→同keyで同じ消費ID回収・別key409を含む。保存後のsource再照会禁止はfixtureで検出し、実原入力削除や実プラン変更を実施したとは扱わない。

[隔離CI38089343394](https://github.com/MassyuRed/mashos-api/actions/runs/38089343394)／job114322377201は全工程success。重複しない23検査集合で **1,789 PASS／FAIL0／SKIP0**（先行1,774＋composition純増3＋native12）。専用/source-ref/control149件、shared/registry112件、shared native46件を含む。Python3.12.15／PostgreSQL16.15／pytest8.4.1／psycopg3.3.6／FastAPI0.143.0。全6fileのremote全文・変更path集合・親headを照合済み。localとCIの件数は合算しない。同環境read-only reviewにblocking指摘なし。reviewで本人詳細の必須field欠落を許さない比較へ改善した。Auth/source/PostgREST transportは合成、生成・review・projection・PostgreSQLの保存/再取得は実コードであり、live Auth/Supabase・RN実機・商品受入れではない。

### 50.3 再開位置と稼働境界

次はnative B9実端末の描画同等性・glyph/ink/性能、renderer admission→保存前fit→RN保存操作。形式変更、capture/画像保存共有、Nexus v2公開読取/公開切替、M5/実Auth・稼働設定が残る。private saveの候補API構成は今回の接続を使い、quota・owner GET/DELETE・preview取消/visual PATCHとともに再実装しない。公開切替のowner_read/public_read/public_write依存を保持し、未接続の公開読取をready扱いしない。

Supabase project metadataとmigration履歴の読取で001〜004適用済み、005 quotaとvisual変更SQLの追加2本未適用を確認。live DB query/write/apply、env/deploy/activation、native app build、main mergeは0。RN canSave/canExport=falseを維持する。weekly §5.5の実機確認順序と12/18公開目標を保持し、Piece全内容完成を実機確認の前提へ追加しない。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。


## 51. 2026-10-11 — RNの保存通信と同keyでの結果受取（操作未接続）

### 51.1 残件と既存owner

MashのPiece残件続行指示に基づくB10の通信接続。前回の§50で候補APIへ登録した保存処理に対して、RN側のHTTP ownerが未実装だった。既読の全体設計・全ファイル地図・前回txtと最新weekly10/10 §5.5を引き継ぎ、今回もCURRENT_RULES・必読incident全文・§50、PCE6 RN flow/clean cutover、PCE5保存前fit、PCE8 B10と現行sourceを照合した。開始Cocolon `6e601b40ed675c99801ba84f4e5994eb0fc701c6`、API `6b901a1df0037c047513e794624917a09b0f3ac4`。root華恋が単一writer、補助agentは同環境read-only reviewであり、独立modelによる正式商品受入れではない。

| 既存owner | 今回の変更・責務 |
|---|---|
| `features/piece/pieceApi.js` | `requestPieceSave` を追加。既存shared auth transportへPOST `/emotion/piece/save`。exact5 identity/version/hashにvisibilityだけを追加し、省略/nullはprivate。本文/recipe/fit/権限の混入を拒否。callerのowner/key/requestを最初のawait前に固定。 |
| 同保存transport | HTTP前後の本人再照合、各await境界のabort、no-store、closed errorとexact7 receipt。piece ID・消費UUID・保存状態・正数版・日時・replay boolを検査し、detached frozen receiptを返す。自動再送・別key発行・生成/expiryによる再取得阻害を追加しない。 |
| `tests/piece-v2-contracts.test.js` | 実moduleでprivate既定・要求snapshot・不正入力/receipt・本人切替・abort・未知結果から同key再取得・現在visibility/versionの保持・quota errorのpreview隔離を追加。 |
| `PieceCreateController.js` / `piecePreviewModel.js` / `PiecePreviewModal.js` / native renderer | 変更なし。保存操作・native fit/admissionは接続していない。quota表示、`native_checked`、renderer文字列から保存許可を作らず、canSave/canExport=falseを保持する。 |

初回receiptは要求visibility一致が必要。正規same-key replayは既存atomic SQLとB4検査に従い、現在のprivate/public・row versionを受け取り、古い公開範囲へ戻さない。public要求の契約は受け付けるが許可は推測せず、前回の候補APIが返すfeature-disabled等を保持する。保存上限の固定文言を追加し、previewではquotaコードを一時利用不可へ閉じる。保存済み本文や生エラーをログ/永続領域へ出さない。

### 51.2 検証と反映

source `ca4ce05cf1f62ed5fad3a0a72733e2956d8ae0a7`、製品1＋test1を既存Draft PR #30へ反映。全2fileのremote全文・変更path集合・親head一致を確認済み。local Node24.19.0／既存TypeScript5.2.2でInputScreen込み既存11suite **557 PASS／FAIL0／SKIP0**（先行545＋追加12、contracts126）。既存test compilerはscratchに補い、repositoryの依存定義は変更しない。先行targeted125 PASS後、read-only reviewで正規replayのvisibility equality過剰制約を発見し修正。正規public replay/version3/同consumptionの回帰1件と不正enum拒否を追加した。再reviewでblocking指摘なし。検査の途中FAILは0。[CI38090399330](https://github.com/MassyuRed/Cocolon/actions/runs/38090399330)／job114325475500も同じ11suite **557 PASS／FAIL0／SKIP0**。Node24.21.0／TypeScript5.2.2。Android source compile job114325475644、iOS syntax-only/既存patch/pbxproj job114325475560はsuccess。Androidには既存のannotation不足警告18件（Scope.LIBRARY_GROUP_PREFIX）があり、native app buildや端末実行を意味しない。既存contract guardsとread-only workflow policy/exact Draft pytest/terminal Step7も全success。localとの合算なし。

Auth/HTTP/React/nativeは合成を含む。通信の要求固定・結果検証を確認する検査であり、実native描画、実Auth/PostgREST、SQL実行、保存ボタン経路、商品受入れの証拠ではない。§50のAPI隔離CI1,789件は先行証拠として保持し、今回の557件へ合算しない。

### 51.3 再開位置と稼働境界

次は既存native B9の実端末描画同等性・glyph/ink/性能、renderer admission→保存前fit→controller/modalの同preview保存操作。新transportを利用し、同key/要求保持・未知結果・停止・本人切替を画面状態へ結ぶ。今回の通信ownerや§50の候補APIを再実装しない。形式変更、capture/画像保存共有、Nexus v2公開読取/公開切替、M5/実Auth・稼働構成が残る。

API/native/SQL/依存定義/workflow変更0、Supabase操作0、env/deploy/activation/native app build/main merge0。001〜004適用済み、005 quotaとvisual変更SQLの2本未適用は§50の先行確認を継承し、今回再照会したとは扱わない。weekly §5.5の実機順序と12/18公開目標を保持し、Piece全内容完成を実機確認の前提へ追加しない。TECHNICAL_CREDIT／STRUCTURE_MAP_DELTA_UPDATED／automatic_progression=false。


## 52. 2026-10-11 — B13-A画像保存・共有依存の導入候補（未導入）

### 52.1 現在の残件と今回の範囲

開始Cocolon `163b9aff9d3ba8c0c4b5f13c9383361b90db4e77`、API `6b901a1df0037c047513e794624917a09b0f3ac4`。全体設計・全ファイル地図・前回txtの既読を引き継ぎ、CURRENT_RULES、必読incident全文、最新weekly10/10 §5.4–5.5、PCE5画像/export契約、PCE6 RN flow、PCE8 B10/B13-A/Cと環境ledger、現行sourceを照合した。全sourceの再監査ではない。Mashの今回の明示対象はPieceであり、週次の先行実機対象・12/18目標を変更しない。

§51の保存通信は既存ownerを利用する。`native_checked` は現prototypeの測定結果で、正式renderer admission／保存前fitではない。APIのsave-readyもnative admissionを認定しない。quotaや文字列の一致だけでcanSave/canExportを有効にしない。端末確認を合成検査へ置き換えず、既存の別残件B13-A（読取と導入判断準備）を進めた。

`package.json` にcapture/share/camera-roll/file-accessは現在ない。RN0.77.3／React18.3.1／両OS旧architecture、iOS15.1、Android minSdk24／compileSdk35／AGP8.9.0を維持する導入候補とする。以下はソースと宣言上の整合確認であり、この組合せのnative build成功は未確認。

### 52.2 直接依存4件の固定候補と一次資料

| 用途・package固定版 | 固定source（tag対応commit） | 採用理由・制約 |
|---|---|---|
| PNG capture：`react-native-view-shot` **5.1.1** | [v5.1.1](https://github.com/gre/react-native-view-shot/tree/b92795723f4aba2538d10b121f872493bd1c7d2e) | packageはReact>=18／RN>=0.76、Node>=20.19.4／npm>=10。旧architectureのsourceあり。v6系はRN>=0.80のため採用しない。5.1.1 releaseは2026-06-20。 |
| OS共有：`react-native-share` **12.3.1** | [v12.3.1](https://github.com/react-native-share/react-native-share/tree/7a429e6a6199e55dad9fbfc6b46fd7a5c25f9970) | PNGのローカルfile共有に限定。Node>=16、旧architectureのsourceあり。releaseは2026-05-04。RN core ShareのAndroidは画像file共有を満たさないため使用。 |
| 写真へ保存：`@react-native-camera-roll/camera-roll` **7.10.2** | [v7.10.2](https://github.com/react-native-cameraroll/react-native-cameraroll/tree/e56436f1d3e0a7b95d392e9a7c2c3d8c066731c7) | Node>=18.17、RN>=0.59宣言。iOS add-only、Android29以上MediaStoreのsave sourceを確認。releaseは2025-08-06。 |
| 一時file管理：`react-native-file-access` **3.2.0** | [v3.2.0](https://github.com/alpha0010/react-native-file-access/tree/e8c8816f8732457ae49e034eda0e8c0123fd3b42) | 規定filenameで内部CacheDirへcp、SHA-256、限定dirのls/unlinkに使用。README上の旧architecture対応3.x。4.xは旧architectureを廃止しており代用しない。3.2.0 releaseは2025-08-22。下記AGP互換patchが必要。 |

4件ともpackageのlicense宣言はMIT。公開release日時・指定tagの実sourceを確認したが、将来の保守やnative適合を保証する評価ではない。直接JS依存を完全一致版（`^`/`~`なし）にし、承認後のinstall時にregistry integrityと全推移依存をlockへ固定する。view-shotにはhtml2canvas、RNFA podspecには版未指定のZIPFoundationがある。「native追加も4個だけ」とは扱わない。

3依存のみでraw captureを直接渡す案では規定filename・内部cache・限定清掃を満たせない。特にview-shotのiOSはfileNameを使わず、Androidは空き容量により外部cacheを選ぶ。一方shareの標準FileProviderにはexternal-cache-pathがない。4件目はこの差を吸収するfile管理ownerであり、hashのためだけに導入するものではない。backend/hybridへの切替やRN本体upgradeは提案に含めない。

### 52.3 承認後の変更箇所・実装条件・戻し方

| 変更候補path | 具体的内容 |
|---|---|
| `package.json` / `package-lock.json` | 上記直接4件を完全一致版で追加。既存依存を一括更新しない。推移依存とintegrity差分を確認。 |
| `.github/workflows/ios-build.yml` | 現Node18を、既存RN source CIでも使用した**24.21.0**へ固定し、view-shot engine条件を満たす。workflow編集とdispatchは別。 |
| `ios/Podfile` / `ios/Podfile.lock` | autolinkとlock差分を確認。RNFAでfile-space/timestamp APIを使用しないため `$RNFANoPrivacyAPI = true` を設定。ZIPFoundation等の実際の版はinstall後に記録。 |
| `ios/tempCocolon/Info.plist` | `NSPhotoLibraryAddUsageDescription`＝「Pieceの画像を写真ライブラリに保存するために使用します。」を追加。album指定なしのadd-only保存を用いる。 |
| `patches/react-native-file-access+3.2.0.patch` | 既存patch-packageでAGP8.9対応を限定補修：`namespace "com.alpha0010.fs"`、`buildFeatures { buildConfig = true }`、library manifestのpackage属性をnamespaceへ移す。現3.2.0にはnamespace/buildConfig有効化がなく、無修正の適合とは扱えない。適用後の実compileで確認する。 |
| `android/app/src/main/res/xml/share_download_paths.xml` | library resourceをapp側で上書きし、共有対象を `<cache-path name="piece_export" path="piece-export/" />` に限定。外部cache全体やapp cache rootを公開対象にしない。 |
| `features/piece/pieceExport.js` / `components/piece/PieceExportCanvas.js` と既存visual/owner UI | PCE8 B13-Cの既存owner計画に沿ってcapture・端末保存・共有を接続。すでに存在するrenderer/layoutを新規再実装しない。操作停止・本人切替・古い描画結果の破棄は既存契約を継承。 |

想定file経路は、同一の保存済みPiece/recipe/hashからPNGをcaptureし、`Dirs.CacheDir/piece-export/<session-random>/` へコピーしてPCE5の `cocolon-piece_<piece-uuid-no-hyphen>_<visual-recipe-hash-first12>_<ratio-token>.png` を付ける。そのコピーのSHA-256を計算し、同じbytesを共有／写真保存へ渡す。本文・画像bytes・temp pathを監視ログやサーバーreceiptへ入れない。raw captureの戻り値はそのまま保持し、URI正規化した共有用値とは分けて `releaseCapture` に返す（iOSはraw pathを前提とする）。

端末権限は保存操作時に限る。iOSは写真への追加権限で、一覧読取権限を要求しない。Android29以上はこの自作画像のMediaStore追加、24–28は既存WRITE_EXTERNAL_STORAGEの実行時権限を利用する。画像一覧読取・個別SNSの追加queries・base64共有を導入しない。既存の無関係なmanifest権限整理は今回範囲外。

以下は実装・端末確認で閉じる必要があり、preflightで解消済みにしない。

- **共有file寿命**：Androidのshare成功callbackは共有先選択時にも返る。外部appの読み終わりではないため、成功直後のfinallyでunlinkしない。共有session終了・次回起動時の限定清掃へ結び、共有先の読取を壊さない条件を実機で確認する。OS復帰だけを読取完了の証明にも使わない。未定の保持時間を契約へ追加しない。
- **capture直後の異常終了**：cp→release前に終了すると、元のcache root／iOS ReactNative tmpへraw PNGが残り得る。`piece-export/` の清掃だけでは回収できない。capture出力を専用領域へ限定する小さなview-shot patch等の実装を検討し、必要差分を記録・検証する。app cache全体やReactNative共用tmpを削除しない。未解決のままexportを有効化しない。
- **native適合と描画**：4件同時autolink、RNFA patch、PNG寸法/透過/字体・同一canvas、保存権限拒否、共有中の中断・本人変更・再起動を実nativeで確認する。現prototype v3の `native_checked` を正式fit/admissionへ読み替えない。
- **B13-B receipt**：同じ保存record/hashに束縛したbody-free export receiptのbackend残件を保持する。クライアントのhash計算だけでreceipt保存・正式export完了とは扱わない。

導入は依存/native設定とexport実装の差分を分けて確認可能にする。失敗時は今回追加した依存・lock・plist/provider・patch・workflow差分とexport配線だけを戻し、既存保存通信とrendererを保持する。featureは既定OFFを維持し、DBや保存済みPieceを移行しない。すでに端末写真／共有先へ出たコピーの回収はできない。既存iOS workflowはTestFlight uploadまで行うため、compile確認のつもりでdispatchしない。

### 52.4 今回の結果と再開位置

入口§48・本節・manifestの3資料だけを更新。製品source/API/SQL/native設定/lock/workflow変更0、新依存install0、新規test実行0、Supabase操作0、env/deploy/activation/native app build/main merge0。先行RN557 PASS／API1,789 PASSは今回再実行していない。001〜004適用済み、005 quota／visual変更SQL未適用も先行証拠を継承する。rootが一次資料を読み、同環境read-only補助reviewでRNFAのAGP設定不足・共有callbackとraw cleanupの限界を追加した。独立modelの正式受入れではない。

**次の個別判断は上記4依存と列挙したnative設定／互換修正の導入**。PCE8 B13-Aはread-only、B13-CはB13-A承認後だけpackage/native依存を変更する指定であり、weekly§5.4でも新依存は承認範囲を個別に照合する。今回の一般的な続行指示を、この新しい具体構成の導入承認へ自動換算しない。承認後は同じ資料調査を繰り返さず、lock固定・必要互換修正・B13-Cの画像保存共有source準備へ進む。現段階はSOURCE_REVIEWED_PINNED_PROPOSAL、native適合済みでもB13完了でもない。

§51.3の本線（実機native B9描画同等性/glyph/ink/性能・renderer admission→保存前fit→同previewの保存操作）と、形式変更、Nexus公開読取/切替、M5/実Auth/稼働配置は残る。画像共有の全完成をPieceの実機確認に対する追加前提へしない。導入承認に本番flag変更・API配置・TestFlight配布・DB適用を含めない。BLOCKER_NARROWED／STRUCTURE_MAP_DELTA_UPDATED（導入候補と実在ownerの区別）／automatic_progression=false。


## 53. 2026-10-11 — B13-Cの固定依存と画像書出しprototype

### 53.1 目的・範囲

§52の具体的な4依存導入案を記した添付「前回作業内容(20261010-223724).txt」を参照する今回の「Pieceの残件作業を進めて」に沿って、提案済みの可逆な導入・source準備を実施した。導入案の再提示を繰り返さず進める指示として扱い、本番有効化・DB適用・配布は含めない。基準RN head `69039eab15a501ff724543a863bda431eea640f5`／API `6b901a1df0037c047513e794624917a09b0f3ac4`。旧§52は導入前の履歴。本節が現状owner。

### 53.2 実在ownerと経路

| 実在path | 今回の役割 |
| --- | --- |
| `package.json` / `package-lock.json` | view-shot5.1.1・share12.3.1・camera-roll7.10.2・file-access3.2.0をexact固定。取得integrityを確認。推移5件追加。既存package版・integrity・optional peerを保持。 |
| `ios/Podfile` / `ios/tempCocolon/Info.plist` | RNFA未使用privacy API除外、写真への追加のみの用途説明。RN0.77.3・旧architecture・iOS15.1を保持。Pod lockはCI38093232063のCocoaPods1.17.0実出力を採用（§53.5）。 |
| `.github/workflows/ios-build.yml` | Node24.19.0とnpm ciへ変更。TestFlight workflowはdispatchしていない。 |
| `.github/workflows/piece-rn-contracts.yml` | 既存JS検査へexport suiteを追加。依存／Podfile／patch差分時だけmacOSでnpm ci→pod install→lock artifactを取得。署名・app build・配布なし。 |
| `patches/react-native-file-access+3.2.0.patch` | AGP8.9用namespace／buildConfig／library manifest補修。 |
| `patches/react-native-view-shot+5.1.1.patch` | `cocolonPieceCache`限定でinternal CacheDir/piece-captureにrawを保存。専用rawのcanonical parentを検査してrelease。iOSはscale1／standard rangeで指定pixel寸法を保持。通常captureは保持。 |
| `patches/@react-native-camera-roll+camera-roll+7.10.2.patch` | `cocolonAddOnly`＋local PNG＋photo＋album空だけ、performChanges成功後のPHAsset再読取を省略してsaved:trueを返す。既存saveAssetの挙動は保持。 |
| `android/app/src/main/res/xml/share_download_paths.xml` | RNShareのFileProvider resourceをinternal cache `piece-export/`だけへ限定。raw用piece-captureは共有対象外。 |
| `components/piece/PieceVisualCard.js` | 既存計測／row／catalogを再利用。export専用時だけ固定幅1080・scale1、内側canvas ref、保存済み同key/native_checkedのcapture targetと失効検査。通常previewとcanSave/canExport=falseは保持。 |
| `components/piece/PieceExportCanvas.js` | 保存済みrecordを上記cardへ渡す薄いwrapper。別rendererを作らない。製品UIからのmountなし。 |
| `features/piece/pieceExport.js` | 本人detail再取得→3hash／保存recipe／prototype v3検査→同keyの内側canvas capture→専用session copy→PNG prefix／寸法／SHA-256→写真またはshare。本文／URIをreceipt・logへ送らない。 |
| `tests/piece-v2-export.test.js` / `tests/piece-v2-renderer.test.js` | 実JS sourceと代替native/OS境界で失効・二重操作・bytes変化・権限拒否・cleanup範囲・固定canvasを検査。 |

copy名はPCE5の `cocolon-piece_<uuid-no-hyphen>_<recipe-hash-first12>_<ratio-token>.png`。random session下の同bytesを使い、native操作直前までruntime／本人／disposeを検査。非同期検証の前に操作を予約し二重save/shareを拒否。操作中disposeでは読取中copyを消さず、保存完了後またはhandoff前失敗に限定して回収する。rawはcapture後releaseし、異常終了残存は次JS processの初回capture準備時に専用名前だけ回収する。共用cache・写真libraryは削除しない。

iOSは固定旧architectureの `NativeModules.RNCCameraRoll.saveToCameraRoll` を上記opt-inで呼ぶ。Android29以上は権限追加なし、24–28は保存直前だけ既存WRITE権限を要求。share callbackは送信成功や受信完了ではなく `share_result_returned` として返す。ローカルcandidate metadataは正式receiptではない。

### 53.3 検証と限界

local Node24.19.0／npm11.9.0で固定lockのクリーンnpm ci成功、新3patchと既存有効patchが再適用された。既存の古いslider/svg patchをpostinstallが除外する動作と既存deprecation warningは継承。plist/XML/JSONをparseし、既存依存の版変更・削除0を照合。JSはInputScreen込み12suite **570 PASS／FAIL0／SKIP0**（先行557＋追加13）。native/OS/filesystem/Auth/HTTPの代替を含み、実native受入れと合算しない。

同環境read-only分担reviewで、export時Text onLayoutを止める誤配置、iOS写真保存後のPHAsset読取、share直前await復帰時の再確認不足を検出して修正し、回帰検査を追加。途中のexport検査1FAILは既存hash不一致の安全なエラーcodeに対するtest期待を補正したもの。検証不足を成功扱いする変更なし。補修後のnative source reviewに追加重大指摘なし。

現在のネイティブ適合はsource review・patch適用・Pod解決まで（§53.5）。app compile、sRGB/PNG実bytes、実字体／glyph／ink／性能、実写真の追加権限、共有先の読取継続は実行結果なし。system_context prepareはshallow cloneの祖先判定で停止したため、canonical入口・全体設計／file map・最新weeklyと本Piece原本を直接読んで進めた。

### 53.4 再開位置

- Pod解決／autolink／実lock反映は§53.5で完了。次は4依存のnative compileと端末上のcapture・写真保存・共有を確認する。
- 共有copyはhandoff後（失敗・取消を含む）に削除せず保持する。外部読取終了を推測しない回収条件／次回起動時限定回収は未接続。任意TTLを新設しない。これを理由にtemp cleanup完成とは扱わない。
- 正式renderer admission／保存前fit後に既存保存controller／UIとexport hostを接続する。現prototypeのnative_checked・hash確認だけで操作を有効化しない。B13-B body-free receiptはbackend未接続。
- 本線のnative B9実機描画受入れ→保存前fit→同preview保存、および形式変更、Nexus公開読取／切替、M5／実Auth／稼働構成を残す。画像共有の全完成を初回実機確認への追加前提にしない。

Supabase project／migration履歴読取で001〜004適用済み、005 quotaとvisual変更SQL未登録を再確認。API/SQL source変更・DB書込・env/deploy/activation・TestFlight配布・main merge0。weekly§5.5・12/18目標・automatic_progression=falseを維持。


### 53.5 GitHub検証と実生成Pod lock

source `d9debbff318441f3064ae87c3b725ffd2454ae52` の18fileをremote全文・変更path集合・親headで照合した。通常git pushは認証情報がなく終了128となったため、接続済GitHubのGit Dataで同じtreeを反映した（local treeとremote tree一致）。[CI38093232063](https://github.com/MassyuRed/Cocolon/actions/runs/38093232063)は全4job success：JS12suite **570 PASS／FAIL0／SKIP0**（Node24.21.0/TS5.2.2）、既存Android Piece bridge単体compile、既存iOS Piece source syntax-only、新Pod jobのnpm ci／3新patch／4依存autolink／pod install／plist lint。localとCIを合算しない。既存contract guardsとread-only workflow policyもsuccess。

Pod jobはNode24.19.0／CocoaPods1.17.0、99 total Podsを解決。artifact `11684881687` のzip SHA256 `39d7411bb1eef2e785c885d870bf1e489106b4288fb596e997bd112eb80321fa`を検証し、実出力68,710bytesを `ios/Podfile.lock` へ反映。追加はRNShare12.3.1／ReactNativeFileAccess3.2.0／camera-roll7.10.2／view-shot5.1.1／ZIPFoundation0.9.20。既存158 Pod identitiesの版／依存edge／external source変更・削除0。CocoaPods1.16.2→1.17.0と既存spec checksum69件の再計算は実出力を保持し、手で旧checksumへ戻さない。Podfile checksumも実bytesと一致。lockの独立read-only reviewで重大指摘なし。

これは依存解決と既存bridge source検査の成功であり、追加4依存を含むapp/native compile、実機画像・OS保存共有、renderer fit/admissionを合格にしない。§53.4の残件と製品UI非接続を維持する。


## 54. 2026-10-11 — 導入したnative依存を実コンパイルする

### 54.1 範囲・実在owner

直前head `e5980b4ee1d8164fc2eca73b7a12d1e0269566d7`、入口§49／本map§53、最新weekly§5.4／5.5から再開。依存解決だけでは未確認だった4ライブラリの実compileを、既存 `.github/workflows/piece-rn-contracts.yml` で行う。iOSはPods projectのview-shot／RNShare／camera-roll／ReactNativeFileAccessと必要な依存だけをarm64 simulator向けにbuildする。Androidは既存Gradle/autolinkで同4ライブラリのJava・Kotlin compile taskだけを実行。root Gradleがapp設定を評価するため、CI内だけで既存tracked key.propertiesを内容非出力で退避し、既存tracked debug.keystoreの公開debug設定へ一時置換して終了時に原本を復元する。本番鍵・秘密情報・署名taskを使わない。app assemble/archive、TestFlight／Play配布、env／DB／flag変更を含めない。native検査は依存／platform設定変更時に限定し、通常のJS変更ごとに全native buildを増やさない。

`features/piece/pieceExport.js` のraw cache初期化も補修する。RNFA3.2.0 Android実sourceでは既存directoryへのmkdirはEEXISTで失敗する。従来の無条件mkdirは再起動後のcapture準備・残存raw回収を止めるため、未存在時だけ作成し、既存時もtype=directoryを確認して既存の限定清掃へ進む。`tests/piece-v2-export.test.js` の代替filesystemを同挙動へ合わせ、再起動後の既存directory成功・1process1回清掃と、同pathがfileのときの操作拒否を追加した。local export14 PASS／FAIL0／SKIP0。native実行結果ではない。

本作業は既存画像書出しの端末到達に必要な互換確認と観測済み不具合の最小修正。同環境read-only分担で両OSの対象／コマンドと既存sourceを確認し、rootだけが変更する。source/model reviewを実端末の受入れへ換算しない。system_context prepareは今回もshallow cloneの祖先判定でexit2だったためcanonical原本を直接参照。全体設計／file map・current rules・恒久incident全文・weekly・Pieceのcurrent ownerを照合し、過去のQ&A設計を現行へ戻さない。

### 54.2 実コンパイルと回帰の結果

source `198e8ba06a0c2da41ebad761e98d182f3bc96f8f`（6file）とCI補修 `e4f498426ef69f8a0f5acba2039f1adcd79c5ad1`（workflow1file）をDraft PR #30へ反映し、それぞれremote全文・親head・変更path集合を照合した。[CI38094296963](https://github.com/MassyuRed/Cocolon/actions/runs/38094296963)は最新source e4f4984で**全5job success**。localとCIを合算しない。

| 検査 | 実結果・証拠範囲 |
| --- | --- |
| JS12suite | local／CIとも **572 PASS／FAIL0／SKIP0**。先行570＋再起動2件。HTTP/Auth/React/native代替を含む。CI job114336895200。 |
| iOS export Pods | job114336895163。Node24.19.0、固定lockのnpm ci・3patch再適用・pod install・Podfile.lock差分0・plist lint成功。Pods projectの4targetをDebug／arm64／iphonesimulatorで実buildし、compile step success。RNViewShot.mm／RNShare.mm／RNCCameraRoll.mm／FileAccess.swiftのcompiler出力を確認。必要なRN等の依存buildを含む。 |
| Android export libraries | job114336895237。Node24.19.0／Temurin17.0.20／Gradle8.11.1。view-shot・share・camera-roll・file-accessのcompileDebugJavaWithJavac、file-accessのcompileDebugKotlinの5taskすべて実行成功。BUILD SUCCESSFUL in 4m 43s／43 actionable tasks: 43 executed。app task・assemble・署名・publishは実行していない。 |
| 既存bridge source | piece-android-source／piece-ios-sourceともsuccess。従来の単体javac／syntax-only・patch・pbxproj検査であり、上記4依存の実buildとは別。 |

初回[CI38094134300](https://github.com/MassyuRed/Cocolon/actions/runs/38094134300)のAndroidは、tracked key.propertiesの存在を想定していない `test ! -e key.properties` がGradle実行前にexit1となった。compile不適合ではない。既存fileを内容非出力で退避し、公開debug設定だけへ一時置換、EXITで原本復元するe4f4984へ補修して成功した。既存鍵の値・ファイル自体の変更は今回差分に含めない。初回iOSもsuccessだが、受入れ証拠は両OSが揃った最新runを用いる。

iOS logはcompiler warning130行を含む。既存依存のdeprecated API・nullability／型・format警告とRN/Pods script phaseの出力未定義などで、error0。AndroidはJavaのdeprecated／uncheckedとRNFA Kotlinのdeprecated3件を含む。新たなwarning抑制や依存の一括更新は加えていない。同環境read-only分担で実logと対象範囲を照合し、独立modelの正式商品受入れとは扱わない。

### 54.3 再開位置

4依存は固定構成で両OSのlibrary compileまで確認できた。次は**端末上のB9描画同等性・glyph/ink/性能、PNG実bytes／寸法／色、写真への追加権限と保存、共有先の読取継続**。app全体build・実端末動作は今回未確認。正式renderer admission→保存前fit→既存保存controller／export hostのUI接続が残り、canSave/canExport=falseとprototype v3を維持する。ライブラリcompile成功で操作を有効化しない。

共有copy回収・B13-B body-free receipt・形式変更・Nexus公開読取／切替・M5／実Auth／稼働構成も残る。画像共有の全完成を初回実機確認への追加前提にしない。API/SQL/native library patch／依存版の追加変更0、Supabase操作・DB書込・env/deploy/activation・app build・署名／配布・main merge0。weekly§5.5・12/18目標を維持。STRUCTURE_MAP_DELTA_UPDATED（再起動動作と両OS検証範囲）／automatic_progression=false。


## 55. 2026-10-11 — iOS共有session終了後のcopy回収

### 55.1 直接作業・判断根拠

基準head `0892b49913557cfeb258a66e3923b057e6b515aa`、入口§50／本map§54と最新weekly§5.5から再開。PCE5 `Piece_Export_Owner_Comparison_20260808.md` §12が定めるshare/save completion後の一時file回収のうち、iOSで終了を確認できる共有sessionを実装対象にした。DIRECT_PRODUCT_OR_ACCEPTANCE_WORK／既存設計内の可逆なsource補修。root一人がsource1・test1・資料3を編集し、同環境read-only補助reviewを使用する。別modelの正式受入れとはしない。

[AppleのcompletionWithItemsHandler仕様](https://developer.apple.com/documentation/uikit/uiactivityviewcontroller/completionwithitemshandler-swift.property?changes=_9)は、選択serviceのdata操作終了またはview controllerのdismiss時にfinal resultを返す。固定 `react-native-share@12.3.1` の `ios/RNShare.mm` はこのcallbackからsuccess booleanをresolveし、`src/index.tsx` はsuccess=falseをdismissedAction=trueへ正規化する。今回呼ぶ通常Share.openはsaveToFiles／shareSingleを使わない。この実sourceと仕様を照合し、iOSの正規resolveをlocal共有session終了として回収へ使う。相手への送信・配達・受信成功を認定するものではない。

Androidの同版TargetChosenReceiverは共有先選択時にsuccess=trueを返すため、同条件での削除はできない。PCE5のapp start時stale cleanupはcandidateであり、再起動を読取終了へ読み替える条件ではない。従来§53.4のhandoff後一律保持は本節のiOS正規終了だけ更新し、Android・未知／例外・異常終了残存は保持する。任意TTLや新しい回収契約を追加しない。

### 55.2 実在owner・動作と検証

| path | 変更内容 |
| --- | --- |
| `features/piece/pieceExport.js` | iOSのsuccess=trueかつdismissedAction未付与、又はsuccess=falseかつdismissedAction=trueのときだけhandedOffを解除し、既存finallyから専用session directoryを回収。取消はbody-free `cancelled`、その他は既存 `share_result_returned`。未知・矛盾・reject・Androidはcopy保持。 |
| `tests/piece-v2-export.test.js` | iOS成功／取消終了前のdisposeと本人変更、終了後だけの限定削除・再dispose、Android取消の分類と保持、未知／矛盾した応答、cleanup失敗時の結果保持と再共有拒否を追加。既存の二重操作検査はAndroid正規successで保持を確認。 |

新5件を加えた修正前export検査は **15 PASS／4 FAIL**、原因は未実装の回収・取消分類。source補修後 **19 PASS／FAIL0／SKIP0**。local全12suiteは **577 PASS／FAIL0／SKIP0**。API/Auth/React/native/filesystem/OSは代替を含み、実native share callbackや外部appで観測した結果ではない。CIの実結果は§55.4に記録する。

補助reviewで、確定した取消結果がfinallyのcleanup例外で上書きされる不具合を検出した。追加条件で19件中18 PASS／1 FAILを確認後、共有結果の確定後はoutcomeを保持し、後片付けの失敗だけbody-free `cleanup_failed:true` を付けるよう補修した。確定前の失敗は既存coarse errorを維持する。file pathやnative exceptionを出さず、同じassetを再共有しない。取消を共有失敗metricへ変換せず、画像送信成功や正式receiptを新設しない。今回のnative source／依存／workflow変更は0で、前回CI38094296963の両OS library compile成功を今回の再実行結果へ換算しない。

### 55.3 残る直接経路

次は正式renderer admissionと保存前fit、既存保存controller／export hostのUI接続、および端末B9描画／PNG実bytes／写真保存共有の確認。`PieceExportCanvas` と `preparePieceExportPrototype` に製品callerがない状態を保持している。simulator appを起動するだけではこの経路へ到達しない。隔離描画用entryの調査では、cardからpieceApi→apiClient→Supabaseの間接初期化と、AppDelegateのFirebase初期化を確認した。entry差替えだけを通信隔離済みとせず、今回新しいharness／native app buildは追加していない。この調査を新しい恒久Gateや初回実機確認の追加前提にしない。

Android／結果不明／異常終了後の共有copy回収、B13-B receipt、形式変更、Nexus公開読取／切替、M5／実Auth／稼働構成も残る。canSave/canExport=false、prototype v3を維持。画像共有の全完成を初回実機確認までの追加前提にしない。API／SQL／Supabase操作・DB書込・env/deploy/activation・署名／配布・main merge0。全体設計・file map・作業ルール・恒久incident全文を参照し、system_context prepareはshallow clone祖先判定exit2のためcanonical原本を直接確認した。weekly§5.5・12/18目標・automatic_progression=falseを維持。STRUCTURE_MAP_DELTA_UPDATED（一時file lifecycle）。


### 55.4 GitHub最終確認

source `1c6fbd3d4787e5fbd5a06d9eed92344f6e452800` の製品1＋test1＋資料3をGitHubへ反映し、全5fileのremote全文・変更path集合・親headを照合した。[CI38095920492](https://github.com/MassyuRed/Cocolon/actions/runs/38095920492)のJS job114341668316は **577 PASS／FAIL0／SKIP0**。既存Android bridge source compile／iOS source syntax・patch検査もsuccess。workflow全5jobはsuccessだが、export Pods／Android4依存のcompile stepは依存差分がないためscopeどおり**skip**。今回はnative libraryを再compileしたとはせず、前回run38094296963の成功と区別する。

同環境read-only差分reviewで指摘された取消とcleanup失敗の混同は修正済みで、最終差分に追加重大指摘なし。current entry§51／manifest v50へ同期した。実機・画像・写真保存・共有先受信・正式fit/admission・製品UI接続の受入れは未成立のまま、今回の共有session回収と分ける。

## 56. 2026-10-11 — 既存保存controllerの状態管理

### 56.1 現在地と変更owner

基準head `eb24b240af9315739019ce216ae06d76d9c30020`、入口§51／本map§55と添付前回txtから再開。全体設計・全ファイル地図・最新weekly10/10 §5.5・PCE5の描画再現契約・PCE6の保存flow・PCE8の既存ownerを確認した。既存save通信はあるがcontrollerの保存状態が欠けていたため、今回はその直接実装を進めた。実機と正式renderer admissionが未完了のため、画面操作の有効化は行わない。

| path | 今回の変更 |
| --- | --- |
| `features/piece/PieceCreateController.js` | 既存APIを使うsavePreviewと保存中／結果不明／保存完了を追加。厳密なsaveEnabledと将来hostのisSaveAdmitted=trueを要し、既定では送信しない。表示token、preview ID/revision/3hash、期限を検査してprivate要求と明示keyを固定する。 |
| `tests/piece-v2-state-models.test.js` | 追加15件。未許可／未admissionの送信拒否、要求固定、ACK不明から同key再確認、期限後回収、重複操作拒否、close／本人・入力変更／無効化／dispose、同期再入、既知拒否、feature-disabled刷新を検査。admission callbackは合成で、正式rendererの証拠ではない。 |

save開始時はpreview本文を破棄する。結果不明は明示retryだけで同じ要求を確認し、期限が過ぎてもkeyを更新しない。close後も本文を含まない保存要求／receiptを保持してpreview POSTへ戻さない。saveEnabledのみの取消は中断と再送停止、全体無効化・owner/source変更・disposeは要求を破棄する。初回保存はprivate、正規replayは既存APIが検証した現在visibility／row versionを保持する。保存後owner detailの再取得は将来の画面接続で行う。

### 56.2 検証と証拠範囲

Node24.19.0／TypeScript5.2.2で既存12suiteは **592 PASS／FAIL0／SKIP0**。先行577＋追加15で、localとCIは合算しない。最初の全件実行はこのscratch環境のTypeScript不足によりInputScreen suiteのmodule-loadが失敗したため、作業用directoryへ既存固定版5.2.2を用意して全件再実行した。repoのpackage／lock変更はない。

同環境read-only分担reviewが、save許可取消のabort通知から同期retryすると旧許可で再送できる順序を検出した。saveEnabledを先に更新してからabortするよう補修し、同期abort listenerの回帰検査を追加した。別modelの正式受入れではない。作業区分はDIRECT_PRODUCT_OR_ACCEPTANCE_WORK、環境記録はCODEX_WORK_WITH_SAME_ENVIRONMENT_READ_ONLY_SUBAGENT_REVIEW_NOT_PRO_ULTRA_ACCEPTANCE。

HTTP/Auth/React/nativeは代替を含み、実DB保存・端末描画／画像・正式fit/admissionの成功を示さない。既存の両OS library compile成功は前回証拠であり、今回sourceはnative／依存を変更していない。

### 56.3 次の直接経路と未接続範囲

正式B9実機描画同等性・glyph/ink/性能→renderer admission→保存前fit→既存controllerの保存画面接続が本線。今回のisSaveAdmittedは将来の正式判定を受け取る未接続口であり、判定ownerや商品合格条件を置き換えない。表示model／modalは今回のsave状態に未対応。hostで実効save flag、foreground/runtime失効、保存後owner detail再取得を接続する作業が残る。現行のcanSave/canExport=falseを保持する。

画像PNG／写真権限・保存／共有の実端末確認、Android・結果不明／異常終了時の共有copy回収、receipt、形式変更、Nexus公開読取／切替、M5／実Auth／稼働構成も残る。画像共有の全完成を初回実機確認の追加前提にしない。既存controller・save API・原子保存SQLを再実装しない。

Supabase projectはACTIVE_HEALTHY、Piece001〜004は適用済み、005 quotaとvisual変更SQLはmigration履歴に未適用。今回読取のみでDB書込0。API／SQL／native／依存／workflow変更・env/deploy/activation・app build・署名／配布・main merge0。system_context prepareは部分取得環境のtask_profiles.json不足でexit2のため、指定されたcanonical原本の直接参照へ切り替えた。最新weekly§5.5・12/18目標・automatic_progression=falseを維持。STRUCTURE_MAP_DELTA_UPDATED（保存要求と結果のlifecycle）。GitHub／CI結果は§59.4を参照する。



### 56.4 GitHub最終確認

source `9aca322808cbf877e883feab8f235ec1ab7a61a5` の製品1＋test1＋資料3をDraft PR #30へ反映し、5fileのremote全文・変更path集合・基準headとの親子関係を照合した。[CI38099147844](https://github.com/MassyuRed/Cocolon/actions/runs/38099147844)は**全5job success**。JS job114351256203は **592 PASS／FAIL0／SKIP0**。既存Android bridge source compileとiOS source syntax／patch検査もsuccess。依存差分がないためexport Pods／Android4依存compile stepはscopeどおりskipであり、前回library compile証拠を今回の実行結果へ換算しない。

同環境read-only reviewで許可取消と同期abort retryの修正成立を再確認し、追加重大指摘なし。entry§52／manifest v51へ結果を同期。保存状態の制御は実装済みだが、正式admission・表示model／modal・保存後owner再取得・実機／商品受入れは未完了のまま区別する。

## 57. 2026-10-11 — 保存状態の画面表示と中断後の結果確認

### 57.1 直接変更と既存owner

基準head `a5381afeabd56ce5fb98a2df39d7558f18c1bf6e`／入口§52／本map§56から継続。全体設計・全ファイル地図・作業ルール・恒久incident全文・最新weekly10/10 §5.5・PCE5描画契約・PCE6の保存flowを参照した。前回の保存controllerに対して、表示modelがsavedを未知状態に変え、hostが背景化で保存intentを失っていたため、その既存画面経路を直接接続した。

| path | 変更内容 |
| --- | --- |
| `features/piece/piecePreviewModel.js` | save loading/retryとsavedを表示へ投影。本文やsaved receiptを画面へコピーせず、canSave/canExport=falseを維持。 |
| `components/piece/PiecePreviewModal.js` | 保存中・同じ要求での結果確認・保存完了の文言と見出し。保存結果表示中に保存不可の説明を重ねない。初回保存buttonは追加しない。 |
| `screens/input/InputPieceActionArea.js` | close後の結果確認と保存完了表示。同一owner/input/keyでの背景・runtime停止／復帰。saveの厳密flag監視、別選択の破棄、結果不明中のsource GET／preview POSTへの戻りを禁止。 |
| `features/piece/PieceCreateController.js` | 既存intentのsetSaveAvailabilityを追加。許可を先に更新してabortし、再開は明示retryのみ。同一contextのsave flagだけの変更では通常previewを保持する。 |
| `tests/piece-v2-preview-display.test.js`／`tests/piece-v2-saved-input-host.test.js` | 実際のcontroller→display→modal→host sourceを使って保存表示・同key回収・背景復帰・本人/input/key切替・厳密flagと既定未admissionを検査。React/native/HTTP/Auth/admissionは代替である。 |

初回saveを実行する製品UIはまだない。今回検査だけで合成admissionから保存状態を作り、表示と結果回収の実sourceを通した。正式renderer判定・実際の保存操作の有効化・実機商品受入れへ換算しない。

### 57.2 レビューと検証

同環境read-only reviewで二つの問題を検出し修正した。①背景中はgetViewがhiddenでretryKindを隠すため、同runtimeで入力／keyを切り替えると旧save intentを保持し得た。hidden状態の別選択は明示clearへ進め、A→B／A→B→Aを検査した。②save flagだけの変化が通常previewを消していた。同一contextのflag変更だけを限定処理し、本文／ticket／source readyを保持する。runtime自体の新publicationでは従来どおりpreviewを破棄する。

context modeでも背景中のsave flag変更が保存intentを消さないよう、既存save／cancelの停止・復帰を先に扱うよう修正し、同じURL/bodyによる結果回収を検査した。

local既存12suiteは **611 PASS／FAIL0／SKIP0**（先行592＋追加19）。Node24.19.0／既存TypeScript5.2.2。環境区分はCODEX_WORK_WITH_SAME_ENVIRONMENT_READ_ONLY_SUBAGENT_REVIEW_NOT_PRO_ULTRA_ACCEPTANCE、作業区分はDIRECT_PRODUCT_OR_ACCEPTANCE_WORK。正式な別model商品受入れではない。CIの確定結果は以下へ追記する。

### 57.3 再開位置

B9実端末描画同等性・glyph/ink/性能→正式renderer admission→保存前fit→初回保存buttonと保存後本人detail取得が残る。今回のdisplayと保存結果回収、前回controller/save APIは再実装しない。画像PNG／写真権限・保存／共有の実機、Android・結果不明／異常終了時の共有copy回収、receipt、形式変更、Nexus公開読取／切替、M5／実Auth／稼働構成は継承する。

canSave/canExport=false。画像共有の全完成を初回実機確認へ追加しない。今回はAPI／SQL／native／依存／workflow変更、Supabase操作・DB書込、env/deploy/activation、app build・署名／配布・main merge0。前回確認の001〜004適用済み／追加2本未適用を継承し、今回DB再検査とはしない。weekly§5.5・2026年12月18日目標・automatic_progression=falseを維持。STRUCTURE_MAP_DELTA_UPDATED（保存状態の表示とhost中断／復帰）。

### 57.4 GitHub最終確認

source `703c60b05ffa5851ade5eb366c24c74a4c90a19a` の製品4＋test2＋資料3をDraft PR #30へ反映し、全9fileのremote全文・変更path集合・親headを照合した。[CI38100005424](https://github.com/MassyuRed/Cocolon/actions/runs/38100005424)は**全5job success**。JS job114353801014は **611 PASS／FAIL0／SKIP0**。local611件との合算はしない。既存Android bridge source compileとiOS source syntax／patch検査もsuccess。export Pods／Android4依存compile stepは依存差分がなくscopeどおりskipであり、今回の実native再buildではない。

read-only reviewのhidden選択切替・save flagだけの通常preview破棄・context mode背景中のintent破棄の3指摘は補修済み。限定再確認で追加指摘なし。入口§53／manifest v52へ同期した。保存結果の表示と回収導線は接続したが、初回保存buttonと正式admission、保存後本人detail再取得、実機確認は未完了。


## 58. 2026-10-11 — 保存確認から既存本人detailへの接続

### 58.1 直接変更と既存owner

基準head `5aa8878aebdffdbc9a1cb0b74d94a7a5b2980134`／入口§53／本map§57から継続。全体設計・全ファイル地図・作業ルール・恒久incident全文・最新weekly10/10 §5.5・PCE5/PCE6の保存／再取得契約を参照した。前回txtと既読資料の履歴を引き継ぎ、既存の保存receipt、Pieceタブ、owner GETと表示cardをつないだ。新しい画面・API・controllerは追加しない。

| path | 変更内容 |
| --- | --- |
| `screens/InputScreen.js` | 既存navigationをInputPieceActionAreaへ渡す。保存入力の3字段は維持。 |
| `screens/input/InputPieceActionArea.js` | saved状態の「保存したPieceを確認」。同一receipt、本人／入力binding、foregroundと厳密owner-read flagを確認し、close後も再確認してPieceタブの既存owner画面へ進む。 |
| `components/piece/PiecePreviewModal.js` | saved時だけ同じ確認操作を表示。初回保存buttonは追加しない。 |
| `features/piece/PieceOwnerHistoryController.js` | contextに束縛した保存IDだけは履歴一覧取得なしに既存detail GETで読める。通信中／無効時の読取は状態変更前に拒否し、削除intentを保持。 |
| `screens/PieceOwnerHistoryScreen.js` | routeの閉じた2字段（pieceId/expectedUserId）と現在本人を照合。対象ごとのfresh GET→既存検証済みrecord→PieceVisualCard/PieceOwnerCard。本人・対象・背景／無効化で旧本文を破棄。復帰だけでは既取得対象を自動再読せず、明示読取を用意。 |
| `screens/PieceHistoryMenuScreen.js` | 通常の本人履歴入口はsavedPiece=nullで保存直後の対象を消す。戻る操作も対象paramを消す。 |
| `tests/piece-v2-preview-display.test.js`／`tests/piece-v2-owner-history.test.js`／`tests/piece-v2-input-screen.test.js` | 実sourceの保存確認→navigation→fresh owner GET→検証済み表示、closed route、stale操作、本人／対象変更・hash不一致／削除済み、通常履歴への復帰、同key削除回収を検査。 |

画面間に本文、recipe、quota、sourceや新しいhash契約を追加しない。取得先は保存時artifactと既存の本人認証・ID／3hash検証を使い、現preview／save flagや再生成を読取条件にしない。保存元の初回saveは依然未接続で、検査だけが合成admissionを注入する。

### 58.2 レビューと検証

同環境read-only reviewで、保存対象IDを直接読めるようにした結果、古い読取callbackがDELETE通信中にdeletion intentを消し得る点を検出。openDetailの冒頭で無効／通信中を拒否し、DELETE応答保留→同ID読取→503→同key/body削除回収を検査した。限定再確認で追加の重大指摘なし。実savedInputモードから確認操作までの検査も追加した。

local既存12suite **634 PASS／FAIL0／SKIP0**（先行611＋追加23）、Node24.19.0／TypeScript5.2.2。追加検査作成時にVMのAbortController供給不足とnavigation検査変数／期待URLを補修し、最終全件を実行した。製品判定は緩めていない。React/native/navigation/HTTP/Auth/admissionは代替で、実React Navigation runtime・実Auth・端末保存の受入れではない。環境区分CODEX_WORK_WITH_SAME_ENVIRONMENT_READ_ONLY_SUBAGENT_REVIEW_NOT_PRO_ULTRA_ACCEPTANCE、作業区分DIRECT_PRODUCT_OR_ACCEPTANCE_WORK。CIの確定結果は以下へ追記する。

### 58.3 再開位置

B9実端末描画同等性・glyph/ink/性能→正式renderer admission→保存前fit→初回保存buttonが残る。今回の保存後本人detail接続、保存結果表示／同key回収、既存controller/APIを再実装しない。PNG／写真権限・保存／共有の実機、Android・結果不明／異常終了時の共有copy回収、receipt、形式変更、Nexus公開読取／切替、M5／実Auth／稼働構成は継承する。

canSave/canExport=false。画像共有の全完成を初回実機確認へ追加しない。今回はAPI／SQL／native／依存／workflow変更、Supabase操作・DB書込、env/deploy/activation、app build・署名／配布・main merge0。001〜004適用済み／追加2本未適用は先行確認を継承し、今回DB再検査とはしない。weekly§5.5・2026年12月18日目標・automatic_progression=falseを維持。STRUCTURE_MAP_DELTA_UPDATED（保存確認から既存本人detailへ）。

### 58.4 GitHub最終確認

source `7bd593040bc6ab317def5f0f209ca8cbb720d7af` の製品6＋test3＋資料3をDraft PR #30へ反映し、全12fileのremote全文・変更path集合・親headを照合した。[CI38101826766](https://github.com/MassyuRed/Cocolon/actions/runs/38101826766)は**全5job success**。JS job114359158646は **634 PASS／FAIL0／SKIP0**、Node24.21.0／TypeScript5.2.2。local634件との合算はしない。既存Android bridge source compileとiOS source syntax／patch検査もsuccess。export Pods／Android4依存compile stepは依存差分がなくscopeどおりskipであり、今回の実native再buildではない。

入口§54／manifest v53へ同期した。保存後本人detailの再取得・検証・表示はコード接続済み。初回保存button・正式admission・実機受入れは未完了。

## 59. 2026-10-11 — 写真保存後の成功結果を失敗へ変えない

### 59.1 対象と修正

基準head `d00a51124e55d61da316aa9b89864b8fdb5cca08`／入口§54／本map§58と添付txtから継続。前提資料・作業ルール／恒久incident全文、全体設計01とファイル／国家flow02・current map、最新weekly10/10 §5.5、PCE5/PCE6/PCE8と現sourceを参照した。初回保存の正式admissionが未成立なのを確認し、合成判定で有効化せず、既存画像保存処理で実測できた成功結果の上書きを直接補修した。

| path | 修正内容 |
| --- | --- |
| `features/piece/pieceExport.js` | 写真保存がnativeで確定した後の`current()`による失敗化を除去し、一時画像cleanupの失敗を`cleanup_failed: true`へ分離。OS呼出し前の本人／runtime／bytes／権限／dispose確認と一回限りの制御は保持。 |
| `tests/piece-v2-export.test.js` | 両OSの成功後cleanup失敗、保存中の本人失効・dispose、native拒否＋cleanup失敗、送信前本人失効、iOS不正ackの9検査を追加。 |

保存成功はiOSの`result.saved === true`、Androidの既存`saveAsset` resolveでのみ確定。nativeが失敗／結果不明の場合は成功へ変換しない。OS呼出し後に画面や本人が変わっても、既に保存された写真を保存されなかったと扱わない。返す結果は本文・pathを含まず、将来host側で古い画面への表示を防ぐ責務を残す。copyは処理中に削除せず、終了後にその操作のdirectoryだけを回収する。

### 59.2 検証

新検査を先に実行して28件中 **24 PASS／4 FAIL**、修正後 **28 PASS／FAIL0**。local既存12suiteは **643 PASS／FAIL0／SKIP0**（634＋追加9）、Node24.19.0／既存TypeScript5.2.2。native／OS／filesystemは代替であり、実機での保存成功ではない。同環境read-only差分reviewで重大指摘なし。CODEX_WORK_WITH_SAME_ENVIRONMENT_READ_ONLY_SUBAGENT_REVIEW_NOT_PRO_ULTRA_ACCEPTANCE。OBSERVED_BLOCKER_MINIMAL_FIX／TECHNICAL_CREDIT。正式rendererや商品合格へ換算しない。

### 59.3 再開位置と境界

B9実端末描画同等性・glyph/ink/性能→正式renderer admission→保存前fit→初回保存buttonが本線の未完了として残る。現`PieceVisualCard`はprototype v3/native_checkedであり、hostへの正式admission供給なし。今回新しい判定口・controller・feature flag・authorityは追加しない。`canSave/canExport=false`。保存後本人detail・保存結果表示／同key回収と今回の写真結果保持を再実装しない。

PNG／写真権限・保存／共有の実機、Android・結果不明／異常終了後の共有copy回収、receipt、形式変更、Nexus公開読取／切替、M5／実Auth／稼働構成は継承する。画像共有の全完成を初回実機確認に追加しない。実機へ進むには対象版と利用経路をそろえる必要がある。既存`ios-build.yml`はTestFlight送信まで行うため描画調査だけの目的ではdispatchしていない。

Supabaseはprojectとmigration履歴を今回読取。ACTIVE_HEALTHY、Piece001〜004登録済み、quota005とvisual変更の追加2本未登録を確認。DB書込・API／SQL／native／依存／workflow変更・env/deploy/activation・app build・署名／配布・main merge0。weekly§5.5と2026年12月18日公開目標、automatic_progression=falseを維持。STRUCTURE_MAP_DELTA_UPDATED（写真保存結果とcleanupの責務）。GitHub／CI結果は§59.4を参照する。

### 59.4 GitHub／CI確認と同期

source `1df91cc74b92e59d9ac6bba126a2c8fbfa696e84` の製品1＋test1＋資料3をDraft PR #30へ反映し、全5fileのremote全文・変更path集合・親headを照合した。[CI38102760544](https://github.com/MassyuRed/Cocolon/actions/runs/38102760544)は**全5job success**。JS job114361926045は **643 PASS／FAIL0／SKIP0**、Node24.21.0／TypeScript5.2.2。local643件との合算はしない。Android bridge source compileとiOS source syntax／patch検査もsuccess。export Pods／Android4依存compile stepは依存差分がなくscopeどおりskipであり、今回の実native再buildではない。

入口§55／manifest v54へ同期した。写真保存成功後の失敗化はコード修正済み。初回保存button・正式renderer admission・保存前fit・実機受入れは未完了。

## 60. 2026-10-11 — InputScreenの通常Piece操作を保存入力へ一本化

### 60.1 対象と変更

基準Cocolon `63e161965cfbba61d525dc82396eeefb0527cfc7`／API `6b901a1df0037c047513e794624917a09b0f3ac4`。全体設計・全ファイル地図・前回txt・恒久incidentの同会話読取を継承し、CURRENT_RULES／Rule18 §11.3、入口§55／本map§59、weekly10/10 §5.5、PCE5／PCE6 RN flow・clean-cutoverとPCE8 B12-C、現物を照合した。§34の「非稼働切替準備・隔離検証」承認内のDIRECT_PRODUCT_OR_ACCEPTANCE_WORK。root華恋が単一writer、同環境read-only補助reviewを使用し、独立Pro/Ultra正式受入れとは扱わない。

既存V2 hostは保存ID→source-ref GET→明示preview→native確認用画像まで接続されていたが、並行して通常入力の旧buttonがraw memo/emotionsを同じpreview URLへ送っていた。新共有API構成はflag OFFでも契約をv1へ戻さないため、flagだけで旧buttonを再露出する案は採用しない。新flag／判定器／保存口は追加しない。

| path | 変更 |
| --- | --- |
| `screens/InputScreen.js` | 旧preview/publish/cancel importと実ユーザー通信分岐、不要loading/quota stateを除去。旧modalはtutorialだけ。通常入力保存→Emlis→既存saved-input hostを保持。 |
| `screens/input/InputActionArea.js` | 旧buttonをtutorialだけに限定。通常入力は保存buttonを使用し、V2 OFF時も旧通信へ戻らない。 |
| `tests/piece-v2-input-screen.test.js` | 実InputActionAreaも描画し、ON/OFF時の旧操作不在、raw HTTP不在、tutorial維持、owner/mode/reset後の古いcallback・継続処理拒否の11件を追加。 |
| `tests/rn-screen-contracts.test.js` | 旧通信・旧publish toastを必須にしていた期待だけを現V2 ownerへ更新。既存入力保存／Emlis観測状態の検査は保持。 |

TutorialContextのseedは既存ローカル処理。固定sample・step7の操作・説明後の遷移は変えず、既存pieceInputLifetimeに属するcallbackを操作前とawait後に照合する。本人／tutorial／resetが変わった古い処理が次画面を開かない。

### 60.2 検証

入力画面42件はRed **34 PASS／8 FAIL**、修正後42 PASS。local Piece既存12suite **654 PASS／FAIL0／SKIP0**（643＋追加11）。既存screen/IAP/themeは別集合 **77 PASS／FAIL0／SKIP0**。Node24.19.0／TypeScript5.2.2。React/hooks、native、Auth、HTTPは代替で、端末描画や稼働APIの成功ではない。既存保存入力→previewの往復も同じsuiteで保持。同環境read-only差分reviewで修正必須の指摘なし。

### 60.3 再開位置と境界

通常入力側の旧通信衝突はsourceで除去した。旧tutorialのQ&A sample、Nexus等の旧reader、既定APIとM5全面は残る。この候補版を配布してもV2構成／flagが供給されなければ通常Piece入口は現れず、旧APIへ代替しない。稼働API構成・必要migration・対象アプリ版をそろえた実Auth／本人入力の利用確認は未実施。現行の非稼働準備を配置・配布の許可へ読み替えない。

本線はB9実端末描画同等性・glyph/ink/性能→正式renderer admission→保存前fit→初回保存。保存結果表示／本人detail／写真保存結果保持を再実装しない。形式変更、画像保存／共有の実機、Nexus公開読取／切替、M5残差を継承。共有全完成を初回実機確認の前提に追加しない。今回API／SQL／native／依存／workflow／Supabase操作・DB書込・env/deploy/activation・app build・署名／配布・main merge0。weekly§5.5・12/18目標・automatic_progression=false。STRUCTURE_MAP_DELTA_UPDATED（通常InputScreenの呼出しowner）。

### 60.4 GitHub／CI確認と同期

source `e9045aaa7be8b74b37e484c64661e19ba1ea2bcf` の製品2＋test2＋資料3をDraft PR #30へ反映し、全7fileのremote全文・変更path集合・親headを照合した。[CI38103585515](https://github.com/MassyuRed/Cocolon/actions/runs/38103585515)は**全5job success**。JS job114364337316は **654 PASS／FAIL0／SKIP0**、Node24.21.0／TypeScript5.2.2。local654件との合算はせず、別のscreen/IAP/theme77件はlocal結果だけ。Android bridge source compileとiOS source syntax／patch検査もsuccess。export Pods／Android依存compile stepは依存差分がなくscopeどおりskip。

入口§56／manifest v55へ同期した。通常入力の旧通信を取り除いたsource準備に限る。チュートリアル・Nexus等を含む全面M5、API稼働構成、実機描画受入れ、保存前fit・初回保存は未完了。


## 61. 2026-10-11 — Nexus通常入口から本人保存履歴へ接続

### 61.1 対象と変更

基準Cocolon `351c42c59d5e8b0083c14a66caaef87d2702911f`／API `6b901a1df0037c047513e794624917a09b0f3ac4` をremoteで確認。全体設計・全ファイル地図・前回txt・CURRENT_RULES／Rule18 §11.3・恒久incident・PCE5／PCE6／PCE8の同会話読取を継承し、最新weekly10/10 §5.5・入口§56／本map§60・現物経路を照合した。既承認の非稼働準備内のDIRECT_PRODUCT_OR_ACCEPTANCE_WORK。root華恋の単一writer、同環境read-only補助reviewであり、独立Pro/Ultra正式受入れではない。

通常入口 `PieceEntryScreen` はlinkPayloadがなければNexusを表示し、既存本人履歴menuは通常導線に存在しなかった。保存直後detailから離れた後も、自分の保存済みPieceを開く入口が必要だった。Nexus内部のhistory tabの表示名は「共鳴」のため、そこへ混在させず見出し直下へ独立入口を置く。

| path | 変更と責務 |
| --- | --- |
| `screens/NexusScreen.js` | 既存AppRuntimeのowner-read厳密true・認証初期化完了・本人あり・非tutorialで入口を許可。本人／可否の変更で古いcallbackを失効させ、blur／unmountも照合。既存 `PieceOwnerHistory` へ `{ savedPiece: null }` を渡す。 |
| `screens/nexus/NexusHeader.js` | 既存header行・titleRef・guide/follow/refreshを保持し、その下へ既存CocolonPressableとTextの「自分のPieceを開く」を追加。通常の各tab共通、旧feedのloading/errorから独立。 |
| `tests/piece-v2-owner-history.test.js` | 実Screen/Headerの入口から既存本人host/APIの専用GETまで確認。flag・認証・tutorialでの不在、本人／可否の往復後の古いcallback、blur/unmount、feedエラー独立の13件を追加。 |

到着先のowner controller／履歴APIは既存のまま。`savedPiece: null` は保存直後detail対象を解除し、本人一覧は既存「保存済みPieceを読み込む」で `/emotion/piece/history?limit=20` をGETする。本人履歴を旧公開feedの自分filterで代用せず、本文をnavigation paramsに載せない。新flag／API／checker／controllerは追加しない。

### 61.2 検証

owner-history61件はRed **54 PASS／7 FAIL**、Green61 PASS。local Piece既存12suite **667 PASS／FAIL0／SKIP0**（先行654＋13）。既存screen/IAP/themeは別集合 **77 PASS／FAIL0／SKIP0**。Node24.19.0／TypeScript5.2.2。React/hooks・native・Auth・HTTPと旧feedは明示的な代替で、実機／稼働環境の成功ではない。同環境read-only差分reviewの修正必須指摘0。

### 61.3 再開位置と境界

通常入力のV2一本化（§60）、保存結果表示／同key再確認／保存直後本人detail、写真保存結果保持を継承し再実装しない。本線はB9実端末描画同等性・glyph/ink/性能→正式renderer admission→保存前fit→初回保存。prototype native_checkedを正式admissionへ昇格させない。今回の入口も既存owner-read有効時のコード準備で、実Auth／稼働API／対象アプリをそろえた利用確認は未実施。

形式変更、画像保存／共有の実機、Nexus公開読取／切替、tutorial・旧APIを含むM5残差は継承する。read-only調査ではAPI shared候補に旧publish/cancelとreflection互換aliasの計4write routeが意図的に保持されている。候補構成での旧write除去と既存registry整合は別の残件で、今回は変更しない。画像共有全完成を初回実機確認の前提に追加しない。

API／SQL／native／依存／workflow／Supabase操作・DB書込・env/deploy/activation・app build・署名／配布・main merge0。weekly§5.5・2026年12月18日公開目標・automatic_progression=false。STRUCTURE_MAP_DELTA_UPDATED（通常Nexusから本人履歴への呼出し経路）。

### 61.4 GitHub／CI確認と同期

source `d866dc081bfc8f9cbae3bfb21bb2777b74b1ff63` の製品2＋test1をDraft PR #30へ反映し、全3fileのremote全文・変更path集合・親headを照合した。[CI38104312149](https://github.com/MassyuRed/Cocolon/actions/runs/38104312149)は**全5job success**。JS job114366443700は **667 PASS／FAIL0／SKIP0**、Node24.21.0／TypeScript5.2.2。local667件と合算せず、別のscreen/IAP/theme77件はlocal結果だけ。Android bridge source compileとiOS source syntax／patch検査もsuccess。export Pods／Android依存compile stepは依存差分がなくscopeどおりskipで、今回の実native再buildではない。

既存入口§57／本map§61／manifest v56を別の資料commitで同じPRへ同期する。通常入口の接続と既存本人読取のsource検査を完了した範囲に限り、API稼働構成、実機受入れ、保存前fit・初回保存、全面M5は未完了。


## 62. 2026-10-13 — 反映済みAPIと初回保存Modal準備を現在地へ同期

### 62.1 反映済みsourceと検証

### 反映済みの範囲

API `804beca66f9f02e18dc4522232478466f4d52b13` は `ai/services/ai_inference/app.py` と `api_contract_registry.py` を変更した。`piece_preview_configuration` が明示されたshared V2候補に限り、旧POST `/emotion/piece/publish`、`/emotion/piece/cancel`、`/emotion/reflection/publish`、`/emotion/reflection/cancel` を除去する。V2へのalias化やredirectはせず、既定のlegacy構成と対象外のNexus/Q&A経路は保持する。この差分とPR #3のheadを再取得して確認した。稼働切替・M5全面完了・今回のAPI検査再実行を意味しない。同じ4経路除去を再実装しない。

RN `d9ccbc1d62851f7792c2384497ee817171c45ee1` は既存 `components/piece/PiecePreviewModal.js` に `onSave` を追加した。received/hash-verified preview、厳密な `display.canSave === true`、表示token、callbackがそろった場合だけ初回保存操作を表示し、固定した候補ID・revision・recipe hashと同じtokenを渡す。Modal自身は保存許可・保存key・本文・HTTPを生成しない。保存結果、同一保存要求の再確認、取消、保存直後の本人詳細は保持する。前回の未反映patchを再適用しない。

### 既存検証の記録と限界

同commitの `tests/piece-v2-initial-save-modal.test.js` は通常のNode source-VM方式で42件を検査する。前回確認済みの同じ42件は変更前38 PASS／4 FAIL、変更後42 PASS／FAIL0／SKIP0。既存 `.github/workflows/piece-rn-contracts.yml` へこの検査を追加し、run `38345010905` のJS job `115124267331` はNode24.21.0／TypeScript5.2.2で709 PASS／FAIL0／SKIP0。709には42を含み、合算しない。これは実際のモジュールを用いた合成React/native/Auth/HTTP境界の検査であり、端末・稼働DB・商品受入れではない。この文書同期で新しい商品検査を実行したとはしない。

2026-10-13の追加取得では、同runのiOS source、Android source、Android export libraryの各jobもsuccess。Android export job `115124268056` の4 library compile stepは完了。iOS export Pods job `115124267502` は最終取得時点でin_progressのため、run全体成功・iOS export library compile完了を認定しない。以前の「export2 job未確認」は当時の記録として保持する。

### 62.2 文書同期の範囲

既存入口§58、本map§62、manifest v57を同期する。既存本文・過去の履歴を保持し、currentの案内と実装状態だけを更新する。3資料の全文とGit blob識別値を既存v56と照合したうえで変更し、入口/mapの新しい全文からmanifestのhashとbyte数を計算する。製品コード・契約・検査基準の変更は0。GitHub反映後の確認は既存PR #30へ記録する。STRUCTURE_MAP_DELTA_UPDATED（反映済みsourceの現在地同期）。

### 62.3 再開位置と未完了

`features/piece/piecePreviewModel.js::readPiecePreviewDisplay` は現在も `canSave:false`。`screens/input/InputPieceActionArea.js` は初回 `onSave` と正式な `isSaveAdmitted` を供給していない。既存 `PieceCreateController.savePreview(identity, displayToken, idempotencyKey)` は再照合・単一要求・保存結果保持を実装済みだが、正式な供給元との接続が残る。`PieceVisualCard` の `native_checked` とローカルcapture targetは正式renderer admissionではない。quota、flag、hash、version文字列、合成テストを正式な描画合格へ置き換えない。

本線はB9の実機描画同等性・glyph/ink/性能、正式renderer admission、保存直前のfit、同じ候補/token/keyによる初回保存の親画面接続。既存保存controller・結果再確認・本人詳細・Nexus本人履歴入口・写真保存結果保持を再実装しない。画像保存共有、形式変更、Nexus公開読取/切替、tutorial/旧APIを含むM5残差、稼働接続は引き続き未完了。画像共有の全完成を初回実機確認の追加前提にしない。

最新weekly `Cocolon_Weekly_Review_20261010.md` §5.5、公開目標2026-12-18、default OFF、Draft/open/unmerged、automatic_progression=falseを維持する。この同期は既に反映したsourceと現在地の文書同期であり、稼働DB・env・deploy・activation・native app build・署名・配布・main mergeへの効果は0。実機未確認だけでなく実装未接続が残るため、単にMashの確認待ちとはしない。


## 63. 2026-10-13 — 条件付き初回保存host接続

### 反映した製品接続

RN commit `f026adb805ae6795845e22bef14edb6ee301becd`。既存 `screens/input/InputPieceActionArea.js` が、`PiecePreviewModal.onSave` から既存 `PieceCreateController.savePreview(identity, displayToken, idempotencyKey)` へつながる。別途供給される同期・副作用なしの `isSaveAdmitted(preview, displayToken)` が厳密にtrueを返す場合だけ、host側の表示へ初回保存を許可する。本文hash・候補ID/revision・recipe hash・表示token・期限・本人/source/key・画面状態・runtime/save flag・判定供給元を再照合する。共有display readerの `canSave:false` とnative prototypeの非正式状態は変更しない。

保存keyは明示した初回操作で既存random-values基盤から16byteを生成する。本文・本人ID・保存入力ID・preview keyを流用しない。乱数取得失敗は本文や例外詳細を含まない再試行案内とし、previewを保持する。二重押下は単一要求に限定し、結果不明時は既存controllerが保持する同じ要求・同じkeyで再確認する。判定・乱数処理中に画面や候補が変わっても古い保存を送らない。保存API、保存結果保持、取消、本人詳細、Nexus本人履歴、画像export処理は再実装しない。

構造差分：既存InputScreen → InputPieceActionArea → PiecePreviewModalという表示経路に、条件付きの明示保存 → 既存PieceCreateController → 既存private save transportという操作接続を追加した。新しいAPI、DB、画像renderer、権限、データ契約は追加しない。STRUCTURE_MAP_DELTA_UPDATED。

### 今回確認した検査と限界

新しい `tests/piece-v2-initial-save-host.test.js` は30件のhost単体検査と8件の既存実モジュール接続検査。既存 `tests/piece-v2-initial-save-modal.test.js` の42件は変更せず、末尾で新検査を読み込む。既存CIの対象コマンド・基準・workflowは変更していない。

同じhost単体30件を、元sourceのGit blob `16ce6b3d66bd6ddfb6bafd8b234c5ea85397f3b3` と照合した作業コピーで実行：変更前9 PASS／21 FAIL、変更後30 PASS／FAIL0／SKIP0（Node22.16.0）。GitHub Actions run `38353118223`、JS job `115149790070` は正確な `f026adb` head・Node24.21.0・TypeScript5.2.2で747 PASS／FAIL0／SKIP0。完了ログを取得し、新規38件と既存709件が含まれることを確認した。38件や単体30件を747へ重複加算しない。

8件の接続検査では実際のAPI/model/controller/host/Modalを使い、保存済みsourceの明示GET → 別操作でpreview → 初回保存ボタン → private save → 保存結果表示、および結果不明時のruntime停止・復帰後の同一要求/key再確認を通した。ただしReact/native/Auth/HTTP/runtime/乱数・正式判定は合成境界である。端末描画・稼働API/DB保存・正式なrenderer合格・商品受入れを意味しない。この資料同期は検査の再実行ではない。Native job全体の完了はこのJSログから推測せず、既存PR #30の追加確認記録に分離する。

### 63.1 再開位置と未完了

`InputPieceActionArea` の条件付き初回保存接続は再実装しない。現在の `InputScreen` は正式な `isSaveAdmitted` を供給していないため、通常アプリから初回保存できる完成状態ではない。`PieceVisualCard.native_checked`、quota、flag、hash、renderer version文字列、今回の合成trueを正式描画合格へ置き換えない。

次はB9の実機描画同等性・glyph/ink/性能、正式renderer admissionの供給元、保存直前のfitと同じ候補/tokenへの結合、通常画面での初回保存・本人詳細の確認。画像保存共有・形式変更・Nexus公開読取/切替・tutorial/旧APIを含むM5残差・稼働接続も未完了。画像共有の全完成を初回実機確認の追加前提にしない。単にMashの実機確認待ちとはしない。

最新weekly `Cocolon_Weekly_Review_20261010.md` §5.5、2026-12-18公開目標、default OFF、Draft/open/unmerged、automatic_progression=falseを維持する。今回の稼働DB・env・deploy・activation・native app build・署名・配布・main mergeへの効果は0。既存API `804beca` の候補構成限定の旧4write除去と通常legacy構成保持を継承し、API変更・検査再実行は行っていない。


## 64. 2026-10-13 — iOS native描画検査の未判定を解消

### 64.1 今回の差分と検証

基準head `06935d2fa8e5f8fa30fb6c58fe9569e02c876f95` の前回run `38357241932` はsimulator起動完了後に検査結果が出ずcancelledとなり、44件は未判定だった。今回source `502c87527b3a28961ae3138754fe46d3cb731e08` は `tests/native/piece-text-metrics-ios.mm` に段階出力・stdout非buffer化・main開始後90秒のalarmだけを追加した。44件のfixture・判定式・合格基準、製品 `PieceTextMetrics.mm`、workflowは保持した。view/font/layout生成やcallbackの停止を推測で修正していない。

[run38362941699](https://github.com/MassyuRed/Cocolon/actions/runs/38362941699)のsource headと完了ログを照合した。

| 対象 | 結果と範囲 |
| --- | --- |
| iOS job `115181218478` | iOS 26.2 (23C54) simulator。`NATIVE_CHECKS=44 PASS=44 FAIL=0 SKIP=0`。10種の文字fixtureの候補計測・mounted inspection・独立rasterのink包囲、grapheme境界、拒否条件、420文字候補を確認。実UIKit/TextKit/CoreText、RN bridge/view境界は代替。 |
| 420文字候補計測 | `max420_candidate_elapsed_ms=1703.604`。候補計測単体であり、全行の描画・inspect・配置を含む全体時間や実機性能合格ではない。 |
| JS job `115181218644` | 747 PASS／FAIL0／SKIP0。44件とは別集合。既存747へ新規件数を加算しない。 |
| Android bridge job `115181218427` | source compile success。Android端末描画の確認ではない。 |
| export Android／iOS Pods jobs `115181218327`／`115181218474` | job success。ただし今回の依存差分はなくlibrary compile stepはscopeどおりskip。前回のlibrary compile成功と今回の再実行を混同しない。 |

起動完了ログ07:33:06.811 UTCから最初のmain出力07:34:42.118 UTCまで約95.307秒のログ上の間隔がある。ログ配送も含み得るため起動処理だけの所要時間とは断定しない。alarmはmainの中で開始するため、この間隔やmain以前を制限しない。今回はalarm発火なく全検査が完了し、前回の停止は再現しなかった。停止原因の確定や製品側の不具合修正を主張しない。同環境read-only補助reviewも同結論であり、独立Pro/Ultra正式受入れではない。

### 64.2 再開位置

既存 `components/piece/PieceVisualCard.js` を実RNで描画し、同じ本文・recipeによる候補計測→B9行選択→全行の最終検査→固定canvas配置と全体処理時間を確認する。既存PCE-5/PCE-7の段落・branding・長文を含める。shim検査では実mounted Text・全体画像の配置・実機性能を代替できない。起動診断や別validatorを追加し続けず、この既存製品経路へ戻る。

確認したrendererに基づく正式判定と保存直前fitを同じpreview/tokenへ結び、既存 `isSaveAdmitted` と初回保存host/controllerへ接続する。`native_checked`と今回の44 PASSだけでは許可しない。通常InputScreenへの正式判定供給、通常アプリの初回保存、実機受入れは未完了。既存結果表示・同key再確認・本人detailを再実装しない。画像保存共有、形式変更、Nexus公開切替、M5残差、稼働構成も継承し、共有全完成を初回実機確認の前提にしない。

全体設計・全ファイル地図・最新weekly10/10 §5.5を原本確認した。SystemContext prepareは基準commitの祖先条件で終了したため、既定の原本直接読取へ戻し、凍結済みcontextを更新していない。入口§60／本map§64／manifest v59へ今回の結果と再開点を同期する。製品構造変更はない（STRUCTURE_MAP_DELTA_NONE）。API `804beca`、host `f026adb`、公開目標2026-12-18、Draft/open/unmerged、default OFF、automatic_progression=falseを継承。製品source・API・DB・env・deploy・activation・native app build・署名／配布・main mergeへの変更は0。


## 65. 2026-10-13 — 実RNのPiece全体描画へ進行（再検査時の配置保持を検証中）

### 65.1 変更対象と範囲

`2c7c554cf51cff38efc84a99df80565f736fe9d9` の5pathをremote全文・blob・変更path集合・親headで照合した。rootが実装・反映し、補助agentは同環境read-only reviewのみ。製品実装の追加や正式受入れではなく、既存の全体描画経路を実行する直接検証である。

| path | 今回の役割 |
| --- | --- |
| `tests/native/piece-rn-canvas-fixtures.cjs` | 既存のclosed preview fixtureを再利用し、合成本文・hash・recipeとsaved packetを構成。5ケース全てを実parser/hash/layoutへ入力できることをlocal確認。 |
| `tests/native/piece-rn-canvas-entry.js` | 実PieceVisualCardをmountし、段落、Unicode／中央揃え、宣言／brandingなし、上限420文字、保存済みcanvasの5ケースを順に実行。計測値やnative_checkedを代入しない。 |
| `tests/native/piece-rn-canvas-ios.m` | 既存hosted XCTestへ実RCTBridge／RCTRootViewと結果通知moduleを接続。実Text本文・全行の最終ink位置・canvas寸法を確認し、PNG／JSONを残す。 |
| `tests/native/run-piece-rn-canvas-ios.sh` | CI disposable checkoutでだけblank AppDelegateと専用bundleを使い、通常Firebase/index起動を避ける。検査用MetroはapiClientだけを拒否用の代替へ向ける。製品Piece/RN/native計測を保持して署名なしsimulator実行。 |
| `.github/workflows/piece-rn-contracts.yml` | 描画関連差分に限る `piece-ios-rn-canvas` jobを既存CIへ追加。既存JS747／native44のfixture・判定式は保持。 |

UI/Auth/APIの全体結合や本文生成品質は対象外。画像は合成本文の実描画であり、Cocolonが入力から生成したPieceという意味ではない。既存Welcome testは変更せず、今回のtestだけを選択する。test hostはbuildするが、製品appの署名・配布・稼働切替ではない。製品source・API・DB・既存契約の変更0、STRUCTURE_MAP_DELTA_NONE。

### 65.2 初回実行の結果

[run38366036318](https://github.com/MassyuRed/Cocolon/actions/runs/38366036318)、source `2c7c554`。JS job `115191277405` は747 PASS／FAIL0／SKIP0。native job `115191277325` は44 PASS／FAIL0／SKIP0、420文字候補単体1,838.164ms。Android source jobとexport2jobもsuccessで、今回は両OSの4 library compile stepを実行した。実RN5ケースとは別集合であり合算しない。

実RN job `115191277280` は35分上限でcancelled。専用bundleは07:59:32 UTC、Pod installは08:01:24、simulator起動完了は08:03:43。native compileの警告が08:31まで続き、08:32にapp側build script、08:33にcancelが記録された。取得した完了ログにcompile error・XCTest実行結果・PIECE_RN_CASEはなく、5ケースのJSON／PNGも未取得。描画失敗の根因や製品不具合を確定したとはしない。artifact `11797978324` はbuild log／途中xcresultの保存であり、描画成功の証拠ではない。

### 65.3 実行阻害への最小修正と再開位置

`5c501d9eaed60257b202de418c936a1f7acb3bf6` はworkflowと既存runner scriptの2pathだけを変更した。build-for-testingを先に完了し、simulator起動後に同じscheme／configuration／destination／derivedDataPathでtest-without-buildingを実行する。通常iOS buildの直近成功run `38041653252` と同じmacos-26へ合わせ、job上限を45分にした。メモリ／CPU競合が確定原因だとは主張せず、simulatorと初回buildの同時実行を除く。描画の8秒期限、5ケースの入力・判定基準、製品sourceは不変。

[run38370766662](https://github.com/MassyuRed/Cocolon/actions/runs/38370766662)の実RN job `115206230614` は08:42:07 UTCにbuild前のPodfile.lock完全照合で停止した。完了ログの差分は66個のSPEC CHECKSUMS値のみで、PODS／DEPENDENCIES／EXTERNAL SOURCES／PODFILE CHECKSUM／COCOAPODSの差分はない。環境要因は未特定で、製品依存を更新したりlock検証を緩和したりしない。XCTest／5ケースJSON／PNGは未実行・未取得。

`5c685b4b658f5e08ed78039ea3ecd68761582e79` の変更は実RN jobのrunnerをmacos-15へ戻す1行だけ。初回にlock完全一致を確認した環境を使い、build先行・45分・8秒描画期限・fixture／判定・lock完全照合を保持する。3source commitのremote全文・blob・変更path・親headを確認済み。同環境read-only補助reviewに追加の重大懸念はなく、独立Pro正式reviewとはしない。

[run38371898401](https://github.com/MassyuRed/Cocolon/actions/runs/38371898401)、source `5c685b4`、実RN job `115210663296` は当初checkpointで実行中だった。完了後の結果と修正は§65.4へ進む。

その後の本線は実機を含むrenderer確認→正式renderer判定供給→保存直前fit→同じpreview/tokenによる既存初回保存hostへの結合。`native_checked`単独で保存を有効にせず、既存host/controller／本人detail／結果再確認を再実装しない。weekly10/10 §5.5、12/18目標、default OFF、Draft/open/unmergedを維持する。SystemContext prepareは祖先条件で終了し、原本直接読取を使用した。


### 65.4 実RN起動後の検査停止と修正

run `38371898401` は08:52:37 UTCにbuild開始、09:02:12にbuild完了、09:03:32にtest開始。xcresultを含むartifact `11799973603`（SHA256 `19a5a4111389bb2a10e903be17dcef55f8817c6d8209d562dccc9663f3346501`）を取得・検証し、圧縮されたtest stdout／resultを実読した。XCTest1件は実行されたが、90秒timeoutとreports 0／期待5の2失敗。JSは09:05:51.484に起動し、同51.894〜51.900に検査用 `PieceCanvasTest.capture` のnull NSNumber引数がRNで拒否された。method実行前に中断されPromiseが完了せず、失敗結果も記録されなかった。5ケースJSON／PNGはない。これは描画合格ではなく、nullになった元の製品状態もまだ不明である。

同stdoutにはapp.debug.dylibとtest binary間で `RCTBridge`／`RCTUIManager`／`RCTTextView` を含む781件のObjC class重複があった。null tagの確定原因とはしないが、hosted testが別のRN runtimeを重ねる構成は取り除く。

source `1667ecd64a10345987b5fcb7be307f9ee315a0a1` は既存test3pathのみ。

- entry.jsは非正整数tagをcaptureへ渡さず、既存recordでphase／reason／capture_errorを保持して次へ進む。native capture引数はnonnullを明示。実finishCaseのlocal再現では変更前pending／record0、変更後finished／record1／次index1。境界は合成で、描画成功の検査とは別。
- runnerはPod install後の完全lock照合を維持し、disposable projectのtest targetだけ `OTHER_LDFLAGS=['-lc++']` に置き換える。header/module検索・BUNDLE_LOADER／TEST_HOST・app側のPodリンクは保持。build/test共通 `ENABLE_DEBUG_DYLIB=NO` でhostの通常実行fileへ解決する。Podfile・依存version・製品projectをrepository上で変更しない。
- 完了xcresultの要約を既存build logにも出す。検査終了コード、8秒描画期限、5入力と元assertionは変えない。重複リンク除去の実効性は次runで確認する。

同source3pathはremote全文・blob・変更path・親headを照合した。補助agentは同環境read-only reviewであり独立Pro正式reviewではない。前runの既存検査はJS747 PASS／native44 PASS、両OS source／export library compile成功。420文字のnative候補単体2,327.948msは全体描画時間へ換算しない。

[run38375322124](https://github.com/MassyuRed/Cocolon/actions/runs/38375322124) は完了した。5ケースの実結果と再開位置は§65.5。

保存側の具体的な未接続は、Modalから実Cardのmount／計測世代／plan／最終inspectionを同じpreview／displayTokenへ結ぶ部分と、InputScreenの正式判定供給である。保存直前にselected candidateのtext＋recipe＋target profileとの一致とfitを再確認し、既存host/controllerへ渡す。同期isSaveAdmittedのrender呼出し内でnative処理を起動しない。毎tapの全420文字候補再計測・別registry・TTLは要件ではない。現prototype previewが異なるrenderer文字列を受ける挙動は既存検査の意図した範囲であり、保存済みv3 pinとの違いを今の確定不具合にしない。正式renderer対応範囲・実機受入れ・通常アプリ保存は残る。


### 65.5 全体描画4ケース確認と420文字の実失敗

source `1667ecd` の実RN job `115222124418` はbuild開始09:21:55 UTC／完了09:31:07、XCTest実行1件／assertion失敗5件でfailureとなった。5件のassertion失敗は全て420文字ケースに属する。artifact `11801923146`（74,429,169 bytes、SHA256 `aaa4b8ec0446335aacba0ab2ca5cc801b949f22270d44d0da41447bb9ba6311e`）を取得・digest検証し、results.json全5件、PNG4枚、圧縮xcresult内のstdoutを実読した。今回stdoutのObjC class重複警告は0件で、5ケースともreportが完了した。

| 合成ケース | 実RN全体時間 | 結果 |
| --- | ---: | --- |
| essay_paragraphs | 524.520ms | native_checked、本文保持、1080×1350、実Text／ink／margin確認、PNGあり |
| quote_unicode | 674.117ms | native_checked、結合文字・ZWJ・modifier・旗・前後空白保持、1080×1920、PNGあり |
| declaration_no_brand | 252.164ms | native_checked、本文保持、brandingなし、1080×1920、PNGあり |
| essay_max420 | 8,094.264ms | unavailable／measurement_timeout、size_index=0、planなし、PNGなし |
| saved_essay_canvas | 302.969ms | native_checked、本文保持、1080×1350、PNGあり |

4枚は本文の切れ・重なり、余白、段落、brandingの有無を目視確認した。保存済みfixtureはpreview短文と同じ行構成だった。これは合成fixtureのisolated simulator描画であり、生成品質・物理端末・通常Auth/API接続・保存許可を証明しない。全ケースcanSave／canExport=falseを保持した。

420文字は最初の成功planがcommitされる前の時間切れ。既存timeout処理はplanを消さないため、最終行の描画／inspect以前が調査対象になる。既存native44の最大試験は「あ」×420の候補計測だけで、今回の混在文やbridge転送／JS plannerと同じ条件ではない。このrunのJS job `115222124794` は747 PASS／FAIL0／SKIP0、native job `115222124342` は44 PASS／FAIL0／SKIP0、同質420文字の候補単体1,546.229ms。Android sourceはsuccess。export2jobはsuccessだがlibrary compile stepは依存差分なしでskip。

source `545c7cc3476bdcd84e88624d29137e51089169d6` はtest2pathだけを変更した。実RN entryにnative候補呼出の開始／解決・拒否／所要時間／返却行数とphase遷移を記録し、元の値・エラーは保持する。localでは同一値／同一errorをそのまま返すことを確認した。既存native44は保持し、RNと同じ混在文420文字の候補計測を1件追加した。文字数・8秒期限・描画assertionは緩和しない。製品source変更なし、STRUCTURE_MAP_DELTA_NONE。

[run38379288880](https://github.com/MassyuRed/Cocolon/actions/runs/38379288880)、実RN job `115235392066` は調査の再実行中。native job `115235392168` は09:54:32.890 UTCの最初のview_initから戻らず、09:56:02.885に90秒alarmで終了した。assertion開始前なので追加した混在文の計測も未実行であり、45件失敗・候補計測が遅いという意味ではない。実RN jobの結果を先に読み、必要ならworkflow完了後にnative jobを再実行する（稼働中のjob再実行APIはalready runningで拒否された）。次は実際に得られた段階時間から遅い処理を特定して修正し、同じ420文字で全体描画を確認する。候補計測の単体合格を全体合格へ置き換えない。その後の正式renderer供給・保存直前fit・通常画面の初回保存・実機確認は§65.4末尾を継承する。


### 65.6 混在文420文字のnative候補計測timeoutへの修正

source `545c7cc` のrun `38379288880` attempt1／実RN job `115235392066` はfailure。artifact `11803229117`（82,070,853 bytes、SHA256 `ace2d00d8c2e1a7198b702172eddf02f7fffd1b6bbc17c9f9dda7655a0b87553`）のdigestを確認し、5ケースJSONとstdoutを実読した。短文733.504ms／宣言251.408ms／保存済み335.541msはnative_checked。420文字は8,095.284ms、size0、候補Promise pending、planなしでtimeoutとなった。同Promiseの後続拒否ログは8,056.495msで、JS plannerには到達していない。

Unicodeは候補75.690msで返却され、一度2,915.187msでnative_checkedになったが、撮影時3,110.054msではgeometry_checked／inspectionなし／canvas無効となり、PNGも黒い状態を目視確認した。前runの4ケース成功を撤回する意味ではなく、今回のrunは3ケース成功である。検査は最初のready観測から2RAFを待つだけで、その間のsnapshot変更を再確認していなかった。製品は変更されたgeometryを再検査する設計で、同sourceの局所再現でも有効なline幅変更→geometry_checked→native_checkedへ復帰した。永久loop・文字位置調整の不具合はまだ確定していない。製品の配置・許容誤差を推測で変更しない。

workflow完了後にnative jobを1回だけ再実行し、attempt2 job `115244155034` はassertionまで完了した。`NATIVE_CHECKS=45 PASS=44 FAIL=1 SKIP=0`。既存「あ」420文字は2,049.657msで通過し、追加した同じ混在文420文字は8,000.101msでnative候補の期限に達した。よって今回の混在文は、bridge転送やJS plannerを除いても候補計測だけで8秒を使い切る。attempt1のview初期化停止とは別問題である。

source `6d20e1c10c427850cec5c2b8567e74507dbad631` の変更は3path。

- 製品 `ios/tempCocolon/PieceTextMetrics.mm`：1回のimmutable snapshot内で、文字と全attributesが完全一致するsubstringの検証済み5数値だけを再利用する。文字列だけが同じ場合は再利用しない。全88,410候補と順序、start/end、全文glyph検査、数値・空白inkの検証、各候補の8秒判定を保持する。保持keyは16,384件／合計4,194,304 UTF-16 unitsまでで、超過時は登録せず従来計算へ戻る。これは文字部分の論理予算であり、Foundation全体のRSS上限ではない。別本文／font／callへのcache持越しはない。
- `tests/native/piece-text-metrics-ios.mm`：既存45assertionを保持し、10種の文字fixtureと2種の420文字に旧方式の独立したuncached計算を追加。全候補5数値のdouble bit列を完全比較する。同じ文字に異なるkern／baseline／同サイズ別fontを設定した例も比較する。計13追加、計58assertionの実行結果は次runで確認する。
- `tests/native/piece-rn-canvas-entry.js`：2RAF後にも同じCard／measurement参照であることを確認し、変わっていれば元の開始時刻のままpollへ戻す。8秒の描画assertion、10秒の最終打切り、5入力を保持。局所実行で再検査中は撮影せず、安定後に撮影し、10秒を超えた場合は失敗結果の確定へ進むことを確認した。

local既存renderer／B9 suitesは79 PASS／FAIL0／SKIP0、diff checkも通過。nativeAPI shape／数値意味／font候補／描画配置・recipeは変更していない。renderer prototype.v3とnative_candidates.v1を保持し、全候補数値同値と実画像は次runで確認する。同環境read-only補助reviewに重大指摘なし。独立Pro受入れとはしない。

[run38383082112](https://github.com/MassyuRed/Cocolon/actions/runs/38383082112)のJS job `115248073281` は747 PASS／FAIL0／SKIP0、Android source compileはsuccess。export2jobは依存差分なしでlibrary compile stepをskipした。native job `115248073323` はcompileを通過したが、10:27:43.078 UTCの最初のview_initから戻らず、10:29:13.022に90秒alarmで終了。assertion／追加したuncached比較は未実行であり、58件失敗とはしない。実RN job `115248073429` は実行中。次は全5ケースの安定した描画と8秒以内の全体時間を実読し、workflow完了後にnative単体jobを再実行して58件のbit同値・混在420文字単体時間を確認する。反復する合成文章での改善を任意の420文字・実機性能の全面保証へ広げない。画像、正式renderer supplier、保存直前fit、通常InputScreen保存、実機受入れは確認範囲を分けて進める。


### 65.7 配置の往復を修正、混在420文字の遅延は残件

source `6d20e1c` のrun `38383082112`／実RN job `115248073429` はfailure。buildは10:41:27 UTCに完了し、1 XCTest／8 assertion失敗だった。artifact `11805871191`（58,701,324 bytes、SHA256 `ce21d642cb21454e202987537cd977d12823c393dd53e1c1c6430ec4e69d35b1`）を取得・digest検証し、5件のJSONとtest stdoutを実読した。RN class重複警告は0件。結果は次のとおり。

| ケース | 全体時間 | 結果 |
| --- | ---: | --- |
| essay_paragraphs | 1,182.574ms | native_checked／本文・canvas有効 |
| quote_unicode | 10,087.829ms | geometry_checked／canvas無効、PNGは黒い状態 |
| declaration_no_brand | 398.010ms | native_checked／本文・canvas有効 |
| essay_max420 | 8,115.294ms | unavailable／measurement_timeout、size0・planなし |
| saved_essay_canvas | 460.985ms | native_checked／本文・canvas有効 |

420文字の候補Promiseは撮影時pending、後続ログで8,164.338msの拒否。重複substring再利用だけではこの混在文の期限超過を解消できていない。native単体をworkflow終了後に1回再実行したattempt2 job `115257949909` は58件まで到達し、56 PASS／2 FAIL／SKIP0。「あ」420文字は236.812ms、全88,410候補の旧計算とのbit同値も通過。混在420文字は8,000.993msでtimeoutとなり、完全候補取得とその同値比較の2件が失敗した。10種の小fixtureと属性差分fixtureの同値比較は通過しているが、全対象の数値同値確認完了とはしない。初回のview_init停止の原因が解決したという意味でもない。

引用は候補134.225ms、一度481.089msでnative_checkedになった後、10秒にわたりgeometry_checkedとnative_checkedを繰り返した。現Cardは再検査に入るとcomposition topと本文left/topを未配置位置へ戻すため、metrics変更→位置リセット→再配置という往復が成立する。実RNで変わった個々のmetric fieldまでは未特定だが、同じ製品sourceの局所回帰検査でrow left 0.5→0、親top 864→108への変更を確認した。

source `f7a4c61d4d30c8e7ab360f59f508d20e5d4692c8` は3path。

- `PieceVisualCard.js` は同じ計測世代のrowOffsetsがある間、再検査中もその配置とplan.totalHeightによる中央位置を維持する。opacity・captureは引き続きnative_checked時だけ。変更metricsの失効・fresh native inspection・font fallback／入力変更時の配置破棄を保持。成功時の配置式と数値契約は同じで、prototype.v3を変更しない。
- 既存renderer testへ位置保持・再検査・重複イベント不変の1件を追加し、fallback／入力変更でoffsetが破棄されることも確認。変更前は位置保持でFAIL、変更後は既存renderer／B9合わせて80 PASS／FAIL0／SKIP0。
- 既存native testの製品source include区間だけ、CoreTextのline生成・typographic bounds・image boundsを同じ引数と戻り値のまま集計する。混在420文字の呼出だけ回数・UTF16総量・経過時間を出力し、旧方式の独立oracle前にwrapperを解除する。58 assertion・8秒期限・製品API／ログは変更しない。計時の小さな追加負荷を含むため、数値はこの検査条件の内訳として扱う。全体typesetter共有はsubstring文脈が変わるため未採用。

同source3pathのremote全文・blob・親head・変更pathを確認済み。同環境read-only補助reviewで重大指摘なし、独立Pro正式受入れとはしない。[run38387379229](https://github.com/MassyuRed/Cocolon/actions/runs/38387379229)のJS job `115262373822` は748 PASS／FAIL0／SKIP0。実RN job `115262373746`／native job `115262373836` は検証中。次は引用の安定画像と全体時間、420文字のCoreText内訳を読み、実測に基づく修正へ進む。正式renderer supplier・保存直前fit・通常初回保存・実機受入れは残る。別のhost/controller・registry・TTLを新設しない。weekly10/10 §5.5と12/18目標、default OFF、Draft/open/unmergedを継承する。


### 65.8 引用の安定描画を確認、完全属性比較の反復を削減

source `f7a4c61d4d30c8e7ab360f59f508d20e5d4692c8` の[run38387379229](https://github.com/MassyuRed/Cocolon/actions/runs/38387379229)、実RN job `115262373746` は完了した。artifact `11808745059`（57,112,509 bytes、SHA256 `065ca59bda5a2ef06fb7aa2ca5286331942752194b68c10fae2a2470a2e25396`）を取得・digest確認し、5ケースJSON／stdout／4枚PNGを実読した。1 XCTestのassertion失敗は5件で全て420文字に属し、RN class重複警告は0件。

| 合成ケース | 実RN全体時間 | 結果 |
| --- | ---: | --- |
| essay_paragraphs | 691.321ms | native_checked、本文保持、canvas有効、PNG確認 |
| quote_unicode | 478.033ms | native_checked、本文保持、canvas有効、PNG確認 |
| declaration_no_brand | 780.121ms | native_checked、本文保持、brandingなし、PNG確認 |
| essay_max420 | 8,088.625ms | unavailable／measurement_timeout、size0、planなし、PNGなし |
| saved_essay_canvas | 453.478ms | native_checked、本文保持、canvas有効、PNG確認 |

引用は348.264msでnative_checkedに達し、撮影直前の同snapshot確認を通過した。再検査の間も同じ世代の配置を保持する修正の効果をこの合成ケースで確認した。表示・captureはnative_checkedが必要なままで、新入力／font fallbackでは配置を捨てる。全4画像の本文・余白・段落・brandingを目視確認した。全ケースのcanSave/canExportはfalse。物理端末・生成品質・通常Auth/API・保存受入れへは昇格しない。

同runのnative job `115262373836` は58件中56 PASS／2 FAIL／SKIP0。「あ」420文字332.079msと旧計算との全候補比較は通過したが、混在420文字8,001.779msは計測・比較の2件が失敗した。test内だけの集計はCTLine作成11,382回（全文glyph用1回を含む）、入力計2,320,415 UTF-16 units、作成2,476.134ms／幅0.574ms／ink731.323ms。残る時間にはそれ以外の処理・待機も含むため、Foundation比較だけの時間とは断定しない。JS job `115262373822` は748 PASS／FAIL0／SKIP0、Android source成功。export2jobのlibrary compileは依存差分なしでskip。

source `ff386719fcd6bddb4809d6557901c148d61298b4` は、snapshotの全属性が一様なら候補文字列の一致だけで再利用できる経路を追加した。[run38388545601](https://github.com/MassyuRed/Cocolon/actions/runs/38388545601)のnative job `115266259806` は58件中56 PASS／2 FAIL／SKIP0。「あ」420文字213.867msは同値比較まで通過、混在文は8,000.106msで時間切れだった。作成11,382回／入力2,320,415 units、作成2,055.185ms／幅0.402ms／ink625.585ms。JS job `115266259743` は748 PASS／FAIL0／SKIP0。同sourceの実RN job `115266259476` も完了し、artifact `11809335326`（57,472,181 bytes、SHA256 `95df5a66dc1db88dea7eb080d7c8bec5a16b1ac1452bb46cfe38552c4e6869ae`）のdigest・5件JSON・stdoutを確認した。短文1,067.216ms／引用1,328.172ms／宣言401.977ms／保存済み603.690msはnative_checked・本文保持・canvas有効、引用PNGも目視確認した。混在420文字は8,115.135msでsize0／候補pendingのままtimeout、後続候補拒否8,314.234ms。1 XCTest／assertion失敗5件、class重複警告0件。これらはff版の結果で、70a版の全体結果ではない。

source `70a597384009c26ccd9c0826422b0ee8058edc58` はnative計測とnative検査の2path。immutable snapshot内の完全な属性辞書をNSDictionaryの同値で分類し、UTF-16位置ごとのID列を作る。キャッシュ命中には長さ・範囲・生UTF-16列・全属性ID列の完全一致を要求し、同じ文字でも属性が異なれば従来の独立CTLine計算を行う。未命中時の元substring、CoreText入力、5数値、88,410候補の順序、glyph／有限値／空白ink検査、8秒判定、cache上限は保持する。renderer出力契約を変更しないためprototype.v3を維持する。保存済みrecipeを最新rendererへ読み替えない。

native検査へ、kern／baseline／同サイズ別fontを含む非均一属性列を別位置に反復したfixtureの全候補bit同値比較を1件追加（計59件）。同じ環境のread-only確認で境界・完全属性同値・vector寿命・未命中計算の保持を確認したが、独立Pro/Ultra受入れではない。remote exact bytes/blob・2path・parent・Draft headを照合済み。[run38390527878](https://github.com/MassyuRed/Cocolon/actions/runs/38390527878)のJS job `115272925683` は748 PASS／FAIL0／SKIP0。native job `115272925963` は完了ログで **59 PASS／FAIL0／SKIP0** を確認した。「あ」420文字165.636ms、混在420文字3,045.567msで候補を返し、両方の全88,410候補5数値が旧計算とbit同値だった。10種の小fixture、異なる属性、反復する非均一属性も同値比較を通過した。混在文のprofileは作成11,382回／2,320,415 units、作成1,466.394ms／幅0.244ms／ink409.609ms。native計測段階の期限超過はこの実行で解消した。simulator環境差を含むため改善時間の全てを属性処理だけへ帰属させない。実RN job `115272925790` の全体5ケースは確認中。

次は同sourceの実RN完了結果を読み、420文字の候補bridge転送・B9・font試行・最終inspect／配置まで含む全体時間を判定する。native単体での期限超過解消を、全体8秒・全5ケース合格・任意420文字性能へ読み替えない。正式renderer supplier、保存直前fit、同じpreview/tokenと通常初回保存、実機受入れは残る。既存保存処理の再実装や共有全完成を追加前提にしない。weekly10/10 §5.5・12/18目標、default OFF、Draft/open/unmergedを継承。STRUCTURE_MAP_DELTA_NONE。DB/env/deploy/署名/配布/main mergeへの効果は0。


### 65.9 計測値を変えずにnative候補の受渡しを削減

前回source `70a597384009c26ccd9c0826422b0ee8058edc58` の[run38390527878](https://github.com/MassyuRed/Cocolon/actions/runs/38390527878)、実RN job115272925790は完了し、保存された5ケースJSONを実読した。

| 合成ケース | 実RN全体時間 | 結果 |
| --- | ---: | --- |
| essay_paragraphs | 974.235ms | native_checked、本文保持 |
| quote_unicode | 668.122ms | native_checked、本文保持 |
| declaration_no_brand | 420.115ms | native_checked、本文保持 |
| essay_max420 | 8,776.295ms | unavailable／measurement_timeout、size0、plan・PNGなし |
| saved_essay_canvas | 437.084ms | native_checked、本文保持 |

混在420文字の48pt候補呼出は7,878.5245msで88,410行を返したが、全体時計の8,727.017ms時点でunavailableへ遷移した。候補呼出時計と全体時計の開始点は異なるため、差だけでB9処理時間を求めない。単体native59全PASS・混在3,045.567ms・旧全候補bit同値の事実は維持するが、実RN5ケース合格ではない。従来の「native計測が未返却」の原因区間を、この版へそのまま引き継がない。

source `b6a135613c7f443e61740c02873d26424208d8ac` は製品2＋test3の5path。`ios/tempCocolon/PieceTextMetrics.mm` が、従来の7数値／行をそのままlittle-endian Float64の連続byte列へ格納してbase64化する。全88,410行は4,950,960byteで、数値object約619,000個をbridgeで逐次変換する必要を除く。完全属性比較のcache、未命中CoreText入力、全文glyph検査、候補順序、8秒期限は保持する。内部responseをpiece.native_candidates.v2とし、`features/piece/pieceRenderer.js` が長さ・文字集合・paddingを検証して元の行へbit同値で復元する。既存B9が全境界・候補網羅・数値を検証する。Android既存v1を受け、renderer recipeはprototype.v3のまま。正式admissionの追加ではない。

`tests/native/piece-text-metrics-ios.mm` はv2を従来行列へ復元して既存59判定と独立uncached bit比較を実行する。`tests/native/piece-rn-canvas-entry.js` はv2の行数／versionを記録するだけでresponseを加工しない。`tests/piece-v2-renderer.test.js` に独立Bufferによるbit復元（負のzero・subnormalを含む）、v1/v2の同じ改行・最終検査、破損payload拒否の3検査を追加。local83 PASS／FAIL0／SKIP0、diff check成功。同環境read-only reviewで重大指摘なし。独立Pro/実機受入れではない。

[run38433766446](https://github.com/MassyuRed/Cocolon/actions/runs/38433766446)のJS job115422361691は751 PASS／FAIL0／SKIP0。Android source成功、export両jobのlibrary compileは依存差分なしでskip。iOS source job115422361806はcompile成功後、最初のview_initで90秒alarmとなり59判定未実行（製品候補計測へ未到達）。実RN job115422361678は確認中。成功した単体結果を流用せず、実RN完了後に停止した単体jobだけを再実行する。sourceはfresh remote全文・exact5path・parent603cb2a・Draft branch headを照合済み。

次は同sourceの実RN5ケース、全体8秒、本文保持、画像を確認し、旧数値との同値をnative単体で確認する。短縮や全5ケース合格を未確認で認定しない。正式renderer supplier、保存直前fit、通常InputScreenの初回保存、実機受入れは未完了。weekly10/10 §5.5・12/18目標、default OFF、Draft/open/unmergedを継承。STRUCTURE_MAP_DELTA_NONE。稼働DB/env/deploy/署名/配布/main mergeへの効果は0。


### 65.10 全体timeoutの残存を確認、独立候補を最大4並列で計測

source `b6a1356` の[run38433766446](https://github.com/MassyuRed/Cocolon/actions/runs/38433766446)・実RN job115422361678は完了。artifact11833417176（62,536,858 bytes、SHA256 `58054a255f6daa9486c8772e87a41f7ecbd2e2a372c935af0ccb6e12e9627e1b`）を取得してdigest照合し、5件のJSON・4枚PNGを実読した。段落1,165.085ms、引用447.894ms、宣言419.396ms、保存済み334.674msはnative_checked／本文保持、本文配置・余白・brandingの画像を確認した。全canSave/canExport=false。

混在420文字は48ptの全88,410候補を5,917.120msで受け取り、全体7,611.359msにplanning:1へ進んだ。44pt候補はpendingのまま、全体8,052.404msでunavailable:1、撮影時8,111.817ms。plan・PNGはなく、全5ケース合格ではない。以前の候補返却7,878.525msより今回の観測値は短いが、別runner／実行差を含み、差の全量を受渡しだけの効果と断定しない。decode・B9・次fontを含む全体性能の未達が残る。iOS単体job115422361806は最初のview_initで90秒alarm、59判定未実行。JS751件は全PASS。run中の単体job再実行はGitHubから「runが実行中」と拒否され、再実行効果は0。現在は次sourceのnative59を優先する。

source `6be0bed18fa33d5414d4834bf29ecc8b6d25c6d5` は製品1＋test2。`PieceTextMetrics.mm` 内で、元のstart/end順・生UTF-16列・全属性ID列・16,384key／4Mi UTF-16上限を保持して代表jobを作成する。失敗時やcache不一致時の候補を省略せず、同じsubstringを独立計測する。少量は1worker、256job以上は最大4workerとし、各workerが専用のsubstringとCTLineで従来の5数値を計算する。UIKit/TextKitはUI上でsnapshot作成まで、workerへはimmutable snapshotを渡す。各workerの書込先は別slot。全workerが終了するまでbufferを保持し、元順で全7数値をbyte列へ復元する。期限は分類・計測・再展開で同じ単一8秒を共用し、failureをatomic集約して一度だけ拒否する。

CoreTextの個別関数のthread safetyとlayout objectを各操作内へ隔離する条件は[Apple公式Core Text](https://developer.apple.com/documentation/CoreText)を確認した。既存native59の旧uncached比較は変更せず、test-only profile集計をatomic化した。集計されたCoreText時間は並列処理の操作時間の和であり、全体wall-clockへ加算しない。実RN entryは実adapterと実B9を一度だけ呼び、戻り値・例外を変えずに時間を別配列へ記録する。追加dependency、font近似、候補省略、B9 score、recipe prototype.v3、最終inspection、描画8秒の変更は0。

local83 PASS／FAIL0／SKIP0、diff check成功。同環境のread-only reviewに重大指摘なし。source exact3fileのfresh remote全文・blob・path集合・parent96baac7を照合した。[run38437753643](https://github.com/MassyuRed/Cocolon/actions/runs/38437753643)のnative job115436093723と実RN job115436093716は確認中。native59のbit同値、混在420文字の4fontを含む全体時間、全5画像を実結果で判定する。

正式renderer supplier／保存直前fit／通常InputScreen初回保存／実機受入れは未完了。次の接続ownerはCardの同一mount/世代/plan/inspection→Modalの同じpreview/token→hostの既存isSaveAdmitted→InputScreenの正式supplier。既存Controller/API保存は再実装しない。これらを今回のnative_checkedで正式受入れしたとはしない。weekly10/10 §5.5と12/18目標を継承。default OFF、Draft/open/unmerged、STRUCTURE_MAP_DELTA_NONE、稼働DB/env/deploy/署名/配布/main merge効果0。

§65.10 native確認：同source/runのnative job115436093723は59 PASS／FAIL0／SKIP0。混在420文字4,524.926ms・全88,410候補bit同値、「あ」420文字633.233ms、非均一属性反復を含む全14fixtureの旧計算比較を通過した。CoreText集計は作成11,382回／2,320,415 UTF-16 units／作成4,330.487ms／幅0.767ms／ink1,175.945ms。並列操作の時間の和であり、wall-clockや単独の短縮効果ではない。JS job115436093608は751 PASS／FAIL0／SKIP0。実RN job115436093716は確認中で、全体8秒・全5ケース・実機・正式受入れはまだ未成立。


### 65.11 48pt候補・復元・B9の実時間を分離し、完全一致処理の重複を削減

source `6be0bed` のrun38437753643／実RN job115436093716はfailureで完了。artifact11834343516（61,099,781 bytes、SHA256 `2700b138e79a7ea69abcdad24f7892c9d05206ab8f3019b8e8235dcc03424d5b`）を取得・digest検証し、5件JSONと4枚PNGを実読した。

| 合成ケース | 全体時間 | 実結果 |
| --- | ---: | --- |
| essay_paragraphs | 1,034.884ms | native_checked、本文保持・canvas有効、PNG確認 |
| quote_unicode | 505.629ms | native_checked、本文保持・canvas有効、PNG確認 |
| declaration_no_brand | 344.842ms | native_checked、本文保持・brandingなし、PNG確認 |
| essay_max420 | 8,095.899ms | unavailable／measurement_timeout、size1、plan・PNGなし |
| saved_essay_canvas | 2,470.387ms | native_checked、本文保持・canvas有効、PNG確認 |

4画像の本文・段落・余白・brandingを確認し、全ケースcanSave/canExport=false。420文字は48ptの全88,410候補を4,707.749msで受信、adapter処理全体5,864.281ms、B9は601.744msでnofit。全体6,582.341msで44ptへ移行し、その候補がpendingのまま8,048.404msでunavailableとなった。adapterとnativeの差約1,156.532msには復号・復元と周辺実行を含み、純粋なbase64時間と断定しない。native59とJS751の通過は§65.10末尾のとおり。全体合格は未成立。4font直列の残費用もあり、B9だけの削減を解決とは扱わない。

source `b46f4537582a047d25339abcf005ca9d85a7f1d0` の変更は既存6path。

- `ios/tempCocolon/PieceTextMetrics.mm`：全候補ごとのNSString substring key生成をやめ、prefixからrange hashを算出する。候補bucketは長さ・生UTF-16・全属性IDを照合し、hash衝突だけでは共有しない。16,384代表／4Mi UTF-16の上限と未登録rangeの通常計算を保持。同じ文字で別属性の代表も区別する。CoreText計算・専用layout object・最大4worker・単一deadlineは維持。
- 同nativeと`features/piece/pieceRenderer.js`：内部候補`piece.native_candidates.v3`は代表ごとの5 Float64と全start/end順のuint32参照をlittle-endianで送る。JSはcount上限、厳密byte長とbase64、全参照範囲、全代表の使用を確認し、元の全7数値行を復元する。代表11,381件ならbinaryは4,950,960→808,880 bytes。ただし代表数は入力に依存し、この縮小率を全420文字へ一般化しない。v1/v2受容・B9全metric検証を保持する。
- `features/piece/pieceMeasuredWrap.js`：全blockContext検証後、実測range・ink高さ・禁則から最小行数を求める。段落gap込みでも高さに収まらない場合だけnullとし、可能な場合は従来のhint／score／constrained DPを実行する。幅の単調性、文字数、font間の比例換算では候補を省略しない。
- `tests/native/piece-text-metrics-ios.mm`はv3を独立decodeして従来59assertion・uncached全候補bit比較へ渡す。`tests/native/piece-rn-canvas-entry.js`はv3行数と代表数を記録する。`tests/piece-v2-renderer.test.js`へ数値bit・同じplanner結果・不正参照／未使用代表／破損payload拒否を3件追加。native assertion・実RN5入力・8秒期限は緩和しない。

local renderer/B9 86 PASS／FAIL0／SKIP0、diff check成功。Python owner oracleと、非単調幅・ink・禁則を含む合成2,000graphで旧B9との結果一致を確認した。これを実機性能へ換算しない。同環境read-only補助reviewに重大指摘なし。source exact6pathのfresh remote全文・blob・親51ca57b・変更pathを照合済み。[run38441898578](https://github.com/MassyuRed/Cocolon/actions/runs/38441898578)はnative59と実RN5ケースを検証中。次は同じ420文字の全候補同値・全体時間と5画像を読む。

正式renderer supplier／保存直前fit／通常InputScreen初回保存／実機受入れのownerは§65.10末尾を継承する。既存host/controller/API保存を再実装しない。weekly10/10 §5.5・12/18目標、default OFF、Draft/open/unmerged、STRUCTURE_MAP_DELTA_NONE、DB/env/deploy/署名/配布/main merge効果0。

§65.11 検査途中：run38441898578のJS job115450309138は754 PASS／FAIL0／SKIP0。native単体job115450309219はコンパイル後17:54:22 UTCの最初のview_initで止まり、17:55:53に90秒alarmで終了した。59assertion開始前で、計測値の比較結果はない。実RN job115450308931は進行中。workflow完了後に単体jobを再実行する。

§65.11 実RN完了：同sourceのattempt1 job115450308931はfailureで終了。artifact11838285425（56,532,504 bytes、SHA256 `bbd8fc59986e9be5bbaab4258d0a664270ba07a39ced1c1bca85d5fde12c179f`）を取得・digest検証し、5件JSON・4枚PNG・xcresult stdoutを実読した。1 XCTest／assertion失敗5件はすべて420文字に属し、RN ObjC class重複警告は0件。短文810.885ms、引用396.497ms、宣言1,083.560ms、保存済み1,327.600msはnative_checked／本文保持／canvas有効。4画像の本文・段落・余白・brandingを目視確認。全canSave/canExport=false。

| 420文字のfont | native候補呼出 | adapter全体（nativeを含む） | B9 | 結果 |
| --- | ---: | ---: | ---: | --- |
| 48pt | 2,793.299ms | 3,039.565ms | 292.267ms | 全88,410候補／11,381代表、nofit |
| 44pt | 3,280.519ms | 3,543.499ms | 217.106ms | 全88,410候補／11,381代表、nofit |
| 40pt | pending | pending | 未到達 | shared deadline到達 |

全体3,443.392msで44pt、7,288.208msで40ptへ進み、8,052.320msでunavailable:2。最終reportは8,113.899ms、measurement_timeout、plan・PNGなし。各段階の相対時計と全体時計は別起点で、adapterへnativeを重ねて加算しない。48ptで観測したadapterとnativeの差は246.266ms（前R11は1,156.532ms）、B9は292.267ms（前601.744ms）。別runner差も含むので、各変更単独の改善率には換算しない。内部payloadのbinary 808,880 bytesは返却された11,381代表から確認できる。全体描画成功・任意420文字・物理端末性能は未成立。

残る主対象はfontごとのnative候補呼出の反復である。文字数・TextKit標準行数・font間の比例幅から48/44/40を飛ばす方法は、独立substringのB9結果を保証しないため採らない。実mount済みの各fontを先行計測して採用判定だけ元順に保つ案は未採用であり、実装する場合は総worker数の上限・同じpreview世代・同じ全体deadline・全候補数値を守って別途実結果を確認する必要がある。既存全体timerの延長や初期fontの近似変更では埋めない。

親workflow完了後にnative単体jobだけを再実行した。attempt2 job115462431082は進行中で、元の59assertion・独立uncached bit比較を維持している。attempt1のview_init停止は最初のUIView生成中で、UIFont取得・R12計測・semaphore待ちの前。standalone executableのUIKit起動条件が通常アプリと異なるが、停止stackがないため原因確定とはしない。実RNの4ケース通過を、未完了の全候補数値比較へ読み替えない。

§65.11 native再実行完了：attempt2 job115462431082は59 PASS／FAIL0／SKIP0。v3を検査側で独立decodeし、混在420文字の全88,410候補と非均一属性を含む14fixtureすべてで旧uncached計測とのbit一致を確認した。「あ」420文字368.540ms、混在420文字7,974.885ms（単体検査の候補呼出・decodeを含む時計）。CoreTextの操作時間の和は作成6,981.997ms／幅0.922ms／ink1,692.260ms、11,382作成／2,320,415 UTF-16 units。並列操作の和をwall-clockへ加算せず、この別runnerの単体値を実RN性能へ換算しない。初期化停止の原因解消を意味せず、今回の再実行は全判定まで到達したという結果である。JS754件とnative59件は通過したが、実RNは4ケース成功・420文字は40pt候補中の全体timeoutが残る。次の本線はこの反復計測を全体8秒へ収める修正であり、その後の正式renderer供給・保存直前fit・通常初回保存・実機受入れは未完了。


### 65.12 次fontの実測を先行させ、採用順と総worker上限を保持

source `ecfda5730681ade9374cfcbfcd6916e187b8fb26` は既存製品2path・test2pathの変更です。前回の混在420文字は全体8,113.899msで40pt候補待ちのtimeoutでした。

- `components/piece/PieceVisualCard.js`：現在fontの全段落を先に発行し、実mount済みの次font一段だけを先行計測します。同じ入力batchのpromiseを引き継ぎ、48→44→40→36ptの採用順、元の全体8秒、全候補、本文、最終inspectionを保持します。別入力・A→B→A・unmount・期限後の結果を採用せず、先行fontの失敗はそのfontが必要になった時だけ反映します。
- `ios/tempCocolon/PieceTextMetrics.mm`：module横断の共有serial queueに候補呼出を載せ、各呼出内の最大4workerを保持します。前fontのJS復元/B9中に次fontを計測できます。queue待ちでnative期限を延長せず、開始直後も期限を確認します。CoreText計算・候補値・v3転送・属性比較を変更しません。
- `tests/piece-v2-renderer.test.js`：先行完了でも順序保持、段落順、再計測不要、失敗の遅延反映、世代/期限失効、固定export canvasを4検査で確認。localの既存13suiteは758 PASS／FAIL0／SKIP0。最初の追加検査1件のVM配列比較を補正して最終成功しました。実RN性能の代用ではありません。
- `tests/native/piece-text-metrics-ios.mm`：独立decoderを既存検査と共用し、別module・別fontの同時要求3判定を追加。先行59判定・全候補の旧uncached bit比較は保持します。

4pathのremote全文・親head・変更pathを照合しました。同環境read-only補助reviewに重大指摘なし。[run38470057115](https://github.com/MassyuRed/Cocolon/actions/runs/38470057115)の実RN job115546511987、native job115546512207で検証中です。最新の次作業はこのrunの完了結果・全候補比較・5ケースの時間/画像を読むことです。未完了runを成功へ換算しません。

STRUCTURE_MAP_DELTA_NONE（既存Cardと計測ownerの内部順序のみ）。weekly10/10 §5.5、12/18目標、default OFF、Draft/open/unmergedを保持。API/DB/依存/workflow/本番有効化/配布/main mergeの変更0。正式renderer supplier→保存直前fit→通常初回保存→実機受入れはこの描画確認後の残件です。


§65.12 追加修正：source `f882601c115bd075d1379a09837d4d9043caa6e1` は既存製品2pathです。`PieceVisualCard.js` の先行probeのReact keyを入力keyに結び、同じ寸法の別入力でもonLayoutを取り直します。`pieceRenderer.js` はv3代表値を一度だけFloat64へ復号し、全候補の7数値行へコピーします。混在420文字の11,381代表ではFloat64読取が442,050回から56,905回、追加typed bufferは455,240 bytesです。全88,410候補、参照と全代表使用の検証、符号付き0／subnormalを含む有限値、B9全数値検証、font順、8秒を保持します。local13suiteは758 PASS／FAIL0／SKIP0。2pathのremote全文・親head・変更pathを照合済みです。

先行source `ecfda573` のnative job115546512207は62 PASS／FAIL0／SKIP0、混在420文字を含む旧uncached全候補比較と別module/48・44ptの3追加判定が成功しました。単体混在420文字は2,575.993msであり、実RN全体時間ではありません。GitHub JS job115546512276は758 PASS／FAIL0／SKIP0。先行実RN job115546511987はまだ進行中です。最新sourceの[run38472162457](https://github.com/MassyuRed/Cocolon/actions/runs/38472162457)、実RN job115553723490の5件JSON／PNGと全体時間を次に確認します。未完了runを成功へ換算しません。


### 65.13 実RN期限超過の内訳と完全属性の部分文字列作成

先行source `ecfda573` の[run38470057115](https://github.com/MassyuRed/Cocolon/actions/runs/38470057115)は完了しました。短文1,368.814ms／引用1,636.797ms／宣言299.457ms／保存済み5,483.014msはnative_checked、本文保持・native_canvas_valid・4枚PNGの本文／余白／brandingを確認しました。artifact11851834939（59,317,729 bytes、SHA256 `24acbe0b0ea8452b4ee7cdd5c75a9c6a692e73957722cb0e984e5dcba411468d`）のdigestを照合済みです。

420文字は8,089.435msでmeasurement_timeout、40ptのsize2、plan／PNGなし。48pt候補3,126.507ms／adapter3,393.581ms／B9不成立242.812ms、44pt候補6,687.866ms／adapter6,940.100ms／B9不成立224.464msでした。44pt呼出時間にはqueue待ちが含まれ、単純加算しません。44ptへの状態移行は3,766.830ms、40ptへ7,301.694ms。40／36ptも先行発行済みですが期限内に解決しませんでした。保存済みcaseの候補待ち約5.2秒は、直前の未完了候補が共有queueに残ることと整合しますが、単独原因確定とはしません。

source `f882601c` のnative job115553723717は62 PASS／FAIL0／SKIP0、GitHub JS job115553723621は758 PASS／FAIL0／SKIP0。実RN job115553723490は検証中です。source `59f7fa7d38ac8ac1aff90da5c05943047ea0bc82` は既存native検査1pathだけの観測拡張で、製品sourceを変更しません。run38473518272／job115558365099は62 PASS／FAIL0／SKIP0。混在420文字の時計は2,083.495ms（検査decode含む）、queue0.015ms、glyph＋分類48.232ms、worker実時間1,676.862ms、pack＋resolve19.645ms、検査decode337.325msでした。worker内累積はCoreText作成1,817.048ms／ink485.550ms／generic部分文字列1,126.983ms／release154.248ms、時計取得8.555ms（199,584回）。累積を実時間へ加算／4で除算して未計測時間と断定しません。時計poll頻度の変更は採用せず、実測で支配的なworker処理を対象にしました。

最新source `785c37a950932af96eb39c92dc721aa6dc8e02fd` は製品1＋test1の2pathです。`ios/tempCocolon/PieceTextMetrics.mm` は既存の完全属性dictionary分類が1種類だけの場合、同じUTF-16 substringとdictionary全体からimmutable NSAttributedStringを直接作ります。複数属性の場合は元のattributedSubstringFromRange経路を保持します。文字・全属性・全候補・CoreText式・4worker・font順・8秒を維持し、font比例や候補省略を使いません。`tests/native/piece-text-metrics-ios.mm` は全文uniformのkern／baselineOffset／monospaced fontの独立uncached bit比較を1件追加し、未到達phaseの時計はNaNとしました。計測名generic_substring_sum_msは旧経路だけを表し、新規文字列生成コストはworker実時間で読みます。

2pathのremote全文・親head・変更pathを確認済みです。最新[run38474295233](https://github.com/MassyuRed/Cocolon/actions/runs/38474295233)のnative job115561053058（期待63判定）と実RN job115561052750（5ケース）を次に確認します。全体8秒や高速化を未確認で成功扱いしません。正式renderer supplier→保存直前fit→同じpreview/tokenの通常初回保存→実機受入れは未完了です。既存host/controller/API保存を再実装せず、この描画確認後に接続を進めます。weekly10/10 §5.5・12/18目標、default OFF、Draft/open/unmerged、STRUCTURE_MAP_DELTA_NONE、DB/env/deploy/署名/配布/main merge効果0を保持します。


### 65.14 複数属性の計測データをworkerごとに独立

source `785c37a9` のrun38474295233はnative job115561053058で63 PASS／FAIL0／SKIP0、JS job115561053139で758 PASS／FAIL0／SKIP0でした。uniformなkern／baselineOffset／monospaced fontを含む全候補の旧uncached bit比較が通過しました。ただしmixed420は複数属性で、このuniform経路の対象ではありません。単体mixed420は3,011.834ms（検査decode含む）、worker実時間2,709.033ms、generic部分文字列の累積2,107.025ms。別runnerの時間差を修正単独の効果へ換算しません。

同runの実RN job115561052750は短文514.682ms／引用340.039ms／宣言251.090ms／保存済み1,923.948msでnative_checked・本文保持・native_canvas_valid。artifact11854250812（62,494,151 bytes、SHA256 `7c9d05af18a36a315b0453b3b9d74c58916f712a24924c01650e05e4036dae35`）のdigest、5件JSON、4枚PNGの本文／余白／brandingを確認しました。420文字は8,056.995msのmeasurement_timeoutで36pt（size3）待ち、plan／PNGなし。48／44／40ptの各88,410行・11,381代表値は返りましたがB9は不成立でした。native呼出は2,581.425／4,771.826／4,114.919msで、後続はqueue待ちを含むため加算しません。先行f882のrun38472162457も4件成功・420文字8,079.121ms（size1）で未解決です。

source `5ef1e0301fec0e8ab87290829dffe4883baee0b9` は複数属性の全runをCF内部データへ一度転記し、その部分文字列を使う製品1＋test1pathの修正でした。JS758件は通過しましたが、run38475623262／native job115565457508は55 PASSの後、mixed420 candidate_call中にsignal11／exit139となり、63判定を完走していません。高速化・計測値同値の成功へ換算しません。公開Swift corelibsのCFRunArray読取に内部位置cacheの無ロック更新を確認しましたが、その公開実装と当該iOSの一致やcrashの直接原因は未確定です。

最新source `ec5db637523c047a67a427c69f88d5685e3e4fa5` は既存 `ios/tempCocolon/PieceTextMetrics.mm` の1pathだけです。並列開始前に、各worker専用のCFデータをCreateMutable→全文→全属性run→immutable化で別々に構築します。同じimmutableオブジェクトのcopyだけでは独立とみなしません。workerは専用snapshotから候補を作るため、substring作成時に共有CF run-arrayを読みません。文字・全属性・全候補・CoreText式・48→44→40→36pt・総4worker・元の8秒期限・最終inspectionを保持します。native63判定は変更していません。

remote全文・親5ef1・変更1pathは一致確認済み。同環境read-only補助reviewに重大指摘なし。run38476571738のJS job115568602141は758 PASS／FAIL0／SKIP0。native job115568602020（期待63判定）と実RN job115568602208（5ケース）の結果を次に確認します。正式renderer supplier→保存直前fit→同じpreview/tokenの通常初回保存→実機受入れは描画確認後の残件です。weekly10/10 §5.5・12/18目標、default OFF、Draft/open/unmerged、STRUCTURE_MAP_DELTA_NONE、DB/env/deploy/署名/配布/main merge効果0を保持します。

§65.14 native再検証：source ec5db637／run38476571738／job115568602020は63 PASS／FAIL0／SKIP0。混在420文字の全88,410候補、非均一属性、uniform全属性、別module/2fontを含む旧uncached bit比較を完走し、今回のcrashは再発しませんでした。混在420文字は2,898.438ms（検査decode500.362msを含む）、queue0.045ms、glyph＋分類85.379ms、worker実時間2,273.151ms、pack＋resolve33.396ms。累積はCF部分文字列472.582ms／generic部分文字列0ms／CoreText作成3,487.415ms／ink910.367ms。「あ」420文字887.024ms。並列累積や別runner差を性能証明へ換算せず、実RN全体8秒は未確認です。

§65.14 実RN完了：source ec5db637／[run38476571738](https://github.com/MassyuRed/Cocolon/actions/runs/38476571738)／job115568602208は完了しました。短文2,024.390ms／引用1,433.250ms／宣言256.899ms／保存済み249.688msはnative_checked、本文保持、native_canvas_valid。artifact11856136762（56,143,057 bytes、SHA256 `4ae72dec7bd3b48b82e70421f8c1fe3a3df2cd718ae08f6f7e2af8ea6708225e`）のdigestを照合し、5件JSONと4枚PNGの本文／余白／brandingを確認しました。

420文字は8,118.417msのmeasurement_timeout、size3、plan／PNGなし。48→44→40→36ptの全native候補・全adapterはresolvedで、各88,410行・11,381代表値が返りました。48ptのnative1,583.702ms／adapter1,745.653ms、44pt3,271.316／3,448.172ms、40pt3,352.568／3,591.154ms、36pt4,002.509／4,164.934ms。後続の呼出時間はqueue待ちを含み、合計時間として加算しません。48／44／40ptのB9は216.672／247.412／254.773msで不成立。stateは44ptへ2,065.573ms、40ptへ3,815.238ms、36ptへ6,008.826ms、unavailableへ8,087.806msでした。36ptのB9記録はなく、adapter返却後の同じdeadline確認で採用されていません。36pt B9の処理が遅いと確定した結果ではありません。

旧共有CF版source5ef1のrun38475623262／RN job115565457118も完了し、joblogにsignal segvを確認しました。最初の3ケースだけが完了し、420以降は未完了です。symbolicated stackはjoblogになく、内部cache競合は引き続き仮説です。最新ec5db637はnative63件を完走し実RN全5ケースの結果を返し、今回のcrashは再発しませんでした。ただし全5ケース合格・全体8秒の達成ではありません。旧profile-only source59f7の実RNも4件成功・420文字8,094.463ms（size1）のtimeoutでした。

次の本線は、全4fontのnative反復と最後の候補復号をさらに短縮し、36ptのB9・実Text描画・最終inspectionの時間を同じ8秒内に確保することです。全候補、bit同値、font順、全体deadlineを緩和しません。未測定のworker数変更・font間比例・候補省略を解決策として採用していません。現在sourceのJS758／native63は成功ですが、実RN全体は4成功・420文字未解消です。保存接続へはまだ進めません。正式renderer supplier→保存直前fit→通常初回保存→実機受入れのownerは§65.10を継承し、既存host/controller/API保存を再実装しません。default OFF、canSave/canExport=false、Draft/open/unmerged、STRUCTURE_MAP_DELTA_NONEを保持します。

### 65.15 JS復号とB9境界判定の反復削減

source `f93f9108cc8e3fb798ebc0fb99dd8e916d57a145` は `features/piece/pieceRenderer.js`、`features/piece/pieceMeasuredWrap.js` と対応test2pathです。base64の末尾処理を最後のquartetへ分離し、B9の禁則を段落境界ごとに一度計算して最短行数・wrap探索で再利用します。全候補・Float64値・全row検証・DP順序・得点式・終端例外を保持し、欠損metricの拒否を明確にしました。native／worker数／font順／8秒／最終inspection／workflow／依存は変更0。

local13suiteは763 PASS／FAIL0／SKIP0。padding全形のbit同値、途中各位置の不正文字、逆順tableで全oracle一致、全数値slotの欠損／不正拒否、段落端の禁則例外を確認しました。4pathのGitHub全文・親fa862606・変更path集合は一致確認済み。同環境read-only補助reviewに重大指摘なし。詳細は入口§67です。

[run38480929335](https://github.com/MassyuRed/Cocolon/actions/runs/38480929335)は完了。JS job115583042448は763 PASS、native job115583042506は63 PASS、各FAIL0／SKIP0。実RN job115583041976は4成功・420文字timeoutでfailure。5件JSONと4 PNGを取得し、ZIP artifact11857877697のSHA-256 `35819bfdeb5797986444e52efad4cee504e20978d4ae543990ce48995c1ac7ab` を照合しました（期限2026-10-20）。成功4件の本文・native text・寸法・inkと実画像を確認。essay1,243.988ms／quote584.907ms／declaration377.571ms／saved3,295.463ms。

420文字は8,113.969ms、size2、plan／PNGなし。48／44ptは各88,410行・11,381代表値が返り、native2,680.218／5,728.085ms、adapter2,898.100／5,975.691ms、B9 137.328／175.843ms。40／36ptは保存traceでpending、B9未実行です。呼出時間はqueue待ちを含み、加算しません。前runとの比較だけでJS変更の速度効果・退行とは断定せず、今回のJS短縮だけでは不足という結果です。native単体mixed420は2,837.208msで全候補bit同値成功、workers wall2,214.111ms。native sourceの変更はありません。

入口§67.1に全結果・artifact identity・read-only worker配分調査・保存supplierの一次定義を記録しました。既存4workerのUTF16量差は最大3で、長さの偏りを理由に方式や数を変える根拠はありません。次は既存 `ios/tempCocolon/PieceTextMetrics.mm` の同一属性substring／CoreText行作成の反復を、既存profileとbit同値を保って直接短縮し、同じ実RN5ケースで8秒・最終inspectionを確認すること。JS検査成功を420文字解消へ変換しません。primary outcome=BLOCKER_NARROWED。

正式renderer供給→保存直前fit→通常初回保存→実機受入れは描画確認後の残件。Card→Modal→既存host判定が接続箇所で、prototype native_checked・例示versionを正式採用の根拠にしません。STRUCTURE_MAP_DELTA_NONE（既存内部処理のみ）、default OFF、canSave/canExport=false、Draft/open/unmerged、DB/env/deploy/署名/配布/main merge効果0を保持します。

### 65.16 独立候補を段落ごとに束ねたCoreText計測

source `015dda53ece8a65dbc3ce374e9fc814a4c1840a3` は既存 `ios/tempCocolon/PieceTextMetrics.mm` と `tests/native/piece-text-metrics-ios.mm` の2pathです。420文字が全体8秒で停止する残件に対し、候補ごとのCoreText初期化をまとめる内部実装を検証します。

- 各worker専用のattributed batchへ、元の独立substringと完全属性をそのまま転記し、候補間へU+2029を置きます。1batchは最大16,384 UTF16単位・256候補。separatorをcandidate range・本文・返却値へ含めず、各rangeをCTTypesetterCreateLineで計測します。全候補表、v3 Float64転送、B9、4worker、48→44→40→36pt、元の8秒、最終mounted Text inspectionは維持します。
- typesetterとCF storageをworker専有にし、早期returnを含む所有期間を明示しました。旧独立CTLineとの全range・全5metricのbit一致を採用条件のまま保持します。段落全体のsubstring contextを共有する方式ではありませんが、separatorによる影響がないと未検証で決めません。
- 既存native63判定を保持し、Latin合字／Arabic／Hebrew／bidi混在／絵文字／属性の全候補比較6件と、batch先頭・中間・末尾／前後neighbor／末尾separator有無の直接比較5件を追加。tab・改行・未閉鎖bidiは直接CoreText比較へ分離し、製品のglyph判定を弱めません。期待74判定、alarm90秒は不変です。新typesetter作成・行作成のprofileを別々に計上します。

local既存13suiteは763 PASS／FAIL0／SKIP0。GitHub [run38485611654](https://github.com/MassyuRed/Cocolon/actions/runs/38485611654) のJS job115598400212も763 PASS／FAIL0／SKIP0（Node24.21.0／TypeScript5.2.2）。source2pathのremote全文・親071f3d8・変更path集合は一致確認済み。同環境の独立補助reviewで、範囲対応・属性・worker所有・deadlineに静的blockerなし。別modelのreview実績へ換算しません。

native job115598400327は最初のCASE japaneseのSTAGE view_initで停止し、90秒alarm／signal14／exit142で終了しました。STAGE view_ready・candidate_call・最初のassertionへ到達しておらず、今回の計測変更の同値／性能は未検証です。同じsourceの単体jobだけを再実行する要求は、並行する実RN job115598400455が実行中のためGitHubに拒否されました（workflow already running）。実RN完了後に単体jobを一度再実行して確認します。実RN job115598400455は検証中です。全候補bit一致、5ケースの本文・最終inspection・PNG・8秒を実結果で判断します。候補の高速化や420文字の解消はまだ未確認です。正式renderer供給→保存直前fit→同じpreview/tokenの初回保存→実機受入れは未完了です。

STRUCTURE_MAP_DELTA_NONE（既存native内部実装と対応検査のみ）。全体設計・全file地図・最新weekly10/10 §5.5・12/18目標を確認済み。default OFF、canSave/canExport=false、Draft/open/unmerged、DB/env/deploy/署名/配布/main merge効果0を保持します。

### 65.16.1 batch方式の完了結果 — 不採用

source015dda53／run38485611654のnative再実行job115604411027は74判定中72 PASS／2 FAIL／SKIP0。「あ」8文字のadvanceで1 ULP、未閉鎖bidiのbatch中間位置でinkLeft不一致があり、方式は不採用です。mixed420だけの全行一致を採用へ換算しません。実RN job115598400455は4成功・420文字8,098.169msのtimeout（size2、plan／PNGなし）。artifact11859539554のdigest、5件JSONと4枚PNGを確認しました。JS763成功。全数値bits・profile・artifact identity・時間の内訳は入口§68.1です。

### 65.17 開始位置ごとの再利用案も不採用

source69f9f2cdのsuffix方式は、同native blobのf782ac64／run38488895460／native再実行job115610828443で74判定中66 PASS／8 FAIL／SKIP0でした。元からのspaces・「あ」420と、今回追加のLatin／Hebrew／Arabic／bidi混在／段落属性で全行bit不一致があり、直接suffix whitespace比較も失敗しました。初回2jobのview_init停止と、この実際の不一致を区別します。全bitsとprofileは入口§69.1です。

不採用source69f9f2cdの実RN run38488415449／job115607570709は5ケース成功。420文字5,806.998ms、36pt・18行、最終inspectionとPNGまで完了しました。他4件は920.549／481.021／680.611／319.225ms。artifact11860684136のdigest、5件JSON・native text・寸法と5枚PNGを華恋が確認しました（詳細・identityは入口§69.2）。数値一致条件を満たさないため、この描画成功を現行製品の420文字解消へ換算しません。製品処理は§65.19で復元しました。

### 65.18 書き出し初期整理失敗後の明示再試行

sourcef782ac64の変更はpieceExport.js＋export testの2path。失敗したrawCleanup Promiseを永久保持して再試行できない不具合を修正しました。同一Promiseのreject時だけ破棄し、次の明示prepareで再試行します。成功後one-time、同時pending共有、cleanup完了前capture禁止、owner/current確認、owned raw名の範囲を保持します。

追加3件は修正前FAILを確認し、修正後対象31 PASS。local14ファイル成功、GitHub run38488895460／job115609133612の既存13suiteは766 PASS／FAIL0／SKIP0。remote全文・親・変更2path一致と同環境read-only reviewを確認済み。実OS保存の受入れではありません。同runのRN jobはscope skipであり新描画証拠にはしません。詳細は入口§70。

420文字描画→正式renderer供給→保存直前fit→同じpreview/tokenの初回保存→実機受入れは未完了です。STRUCTURE_MAP_DELTA_NONE、default OFF、canSave/canExport=false、Draft/open/unmerged、DB/env/deploy/署名/配布/main merge効果0を保持します。

### 65.19 独立計測の復元とUIKit単体検査の通常起動

source562e6a38は既存native製品／native検査／workflowの3pathです。製品nativeをbaseline071f3d8のblob `4dbe6cb1c50f216acad2a2d3f091ca5c0a1bddf8` と完全一致へ復元。原63判定と追加6件の全行oracleを保持し、撤回方式だけの直接5件とprofileを削除しました。追加6とhostを除く逆変換で原63 sourceのbyte一致を確認しています。

検査をUIKit専用.appのUIApplicationMain→active後one-shot main queue実行へ変更。mainから90秒alarmを保持し、延長・assertion省略・自動retryなし。workflowはnative単体stepだけを変更し、launch終了codeと69件全成功のsummary完全一致1行を必須化しました。依存・署名追加なし。同環境read-only review、local構文／plist／完走guard、remote3path全文・親・path集合を確認済みです。

最新run38490317258／native job115613701492は通常UIKit起動で69 PASS／FAIL0／SKIP0、JS job115613701632は766 PASS／FAIL0／SKIP0。ログ上はmainから29.854秒で全検査が完了し、今回のview_init停止は再発しませんでした。mixed420単体2,248.797msは検査decode込みであり実RN全体の成功ではありません。export Pods job115613701452／Android job115613701590は4部品の実compileに成功。実RN job115613701309も完了し、4成功・420文字timeoutでfailureでした。詳細は入口§71.1〜71.2と本節末尾。書き出し再試行修正は§65.18のJS766成功を維持します。420文字は未解消で、次は全候補先行計測の処理量とnative-JS境界を設計段階から検討します。候補契約・比較基準を実装だけで黙って変えず、本文・段落保持、離散font順、8秒、実Text最終inspectionを維持します。正式renderer供給・保存直前fit・通常初回保存・実機受入れは未完了です。STRUCTURE_MAP_DELTA_NONE、default OFF、canSave/canExport=false、Draft/open/unmerged、DB/env/deploy/署名/配布/main merge効果0を保持します。

最新の実RN job115613701309は4ケースnative_checked・420文字measurement_timeoutでfailureになりました。essay650.189／quote545.958／declaration1,135.125／saved408.752ms。4件の本文・native text・画像寸法とPNGを確認済みです。420文字は全4fontの候補が返り、36ptのB9 fit=true、trace上で7,984.063msにmeasuringを観測しましたが、最終inspection・PNGへ到達せず9,227.129msでtimeoutです。reportのplan=nullだけを根拠に「plan未成立」とはしません。8秒deadlineは変更していません。artifact11862032995のZIP／JSON digest照合・5件JSON・4枚PNG確認済み。詳細とidentityは入口§71.2です。native69／JS766／Android source／export Pods／export Androidは成功、workflow全体はRN failureです。

次の設計要件は、計測対象の文字列と前後文脈を実際に描画する行と一致させ、全候補先行計測の処理量を見直す際にowner／native-JS境界／候補契約／5doubleのbit比較基準を先に整理することです。独立計測との差を許容して速度だけを採用しません。本文・段落保持、離散font順、4worker上限、8秒、最終inspectionを維持します。現行nativeはbaseline071f3d8と同一であり、420文字・正式renderer供給・保存直前fit・通常初回保存・物理実機受入れは未完了です。

### 65.20 最終描画検査を同じsnapshotでまとめて依頼

source `f49238acc8a94f4560af4918effa31b428919c9f` は既存Cardとrenderer testの2pathです。選択した全行・brandingのnode/generationと期待値を先に固定し、逐次awaitをPromise.allへ変更。nativeは既存UIManager上のread-only検査のままです。全結果の順序、全件完了前非表示、1件失敗時拒否、current／元8秒／setState照合を保持します。全候補・独立CoreText・5double・B9・font順・4worker・保存許可は不変です。

local対象55件、既存14ファイル806件が成功。CIの13ファイルとの差はinitial-save-host38件。同環境read-only差分reviewとremote2path全文・親・変更集合の一致を確認しました。run38495258157のJS115629460888は768 PASS／FAIL0／SKIP0、Android source115629460943は実compile成功、phase6 guards38495258123も成功。export Pods／Androidはcompile stepをscope skip。native115629460966も全行bit比較を含む69 PASS／FAIL0／SKIP0。実RN job115629460856は4成功・420文字timeoutでfailureとして完了。420文字解消へ換算しません。根拠と再開位置は入口§72。

候補処理を減らす別契約案と初回保存の接続不足は同節の未採用調査として記録。現在のv3・全行oracleを黙って変更せず、prototype native_checkedを正式rendererへ昇格しません。正式renderer供給・保存直前fit・初回保存・物理実機受入れは未完了。STRUCTURE_MAP_DELTA_NONE、default OFF、canSave/canExport=false、Draft/open/unmerged、DB/env/deploy/署名/配布/main merge効果0。

#### 65.20.1 実RNの完了結果

sourcef49238ac／run38495258157／job115629460856は4ケースnative_checked、420文字measurement_timeoutでfailure。essay1,902.520／quote631.281／declaration345.065／saved1,205.142msの本文一致・native text・全inspection・画像寸法と4枚PNGを確認しました。420文字は8,100.109ms、36ptのnative／adapterがreport時pending、B9・最終inspection・PNGなし。今回は最終検査の前で期限へ到達しています。前回36pt fit成立との実行環境差を今回変更の改善／悪化と断定せず、候補計測量と返却／復号を次の優先課題とします。全5件canSave/canExport=false。artifact11864476166のZIP／JSON digestを照合済みです。各font時間・state・失敗範囲・identityは入口§72.1を参照。正式renderer・保存前fit・初回保存・物理実機受入れは未完了です。

### 65.21 保存前fitのローカル証拠を既存初回保存hostへ接続

P-W1（weekly20261017 §5.6）の通常preview→明示保存→同owner履歴／詳細が製品の到達先です。今回の責任追加は、`components/piece/PieceVisualCard.js` → `components/piece/PiecePreviewModal.js` → `screens/input/InputPieceActionArea.js` の既存3owner間です。新owner／API／workflowはありません。

| owner | 今回の責任と境界 |
|---|---|
| PieceVisualCard | 現在のmount・token・binding・generation・plan・全最終inspection・Text node・canvasを束ねるローカルhandleを供給。公開は同期isCurrentだけ。tokenだけの変更もcanvasをremountし旧証拠を永久失効。正式renderer許可は供給しない |
| PiecePreviewModal | stable onSaveFitChangeをCardへ渡す。fitからcanSaveを作らない |
| InputPieceActionArea | 現在preview/tokenに対するlocal fitと外部正式supplierの両方を保存境界で厳密照合。render時のprovider／handleを押下へ束縛。旧取消通知・旧button・entropy中の差替えで新候補を保存しない |
| piecePreviewModel | 同一SHA-256計算の内部確保・呼出しを削減。UTF-8／canonicalization／hash検証／expiryは維持。cacheや検証省略なし |

handleは本文・行文字列・native node・metricsを公開せず、controllerの意図・保存HTTP・永続receiptに追加しません。listener取消時の親の再変更を再照合。未知の保存結果の再試行は、既存の同一要求・同一keyを保持し、新しいfitを要求して回復を閉ざしません。Cardの説明は画像レイアウト、保存利用可否の説明は親が担当します。

source検査はlocal14ファイル833 PASS／FAIL0／SKIP0。modalに含まれるhost43件の別起動を除くCI13ファイルは790件に対応します。既存実RN5件へ固定token／実handle現在性／別token拒否／saved時handle不在のstrict assertionを追加し、元の本文・inspection・PNG・8秒・canSave/canExport=falseを維持して検証しました。結果は§65.21.1です。source検査の成功を実端末通常保存の成功へ換算しません。

直前native source b3fdafaf／run39171059794は69 PASS／FAIL0／SKIP0。実RNは通常4件の本文・inspection・PNGを確認した一方、420文字は8,332.374msでtimeout、B9は48／44ptのみ完了、40ptはadapter完了でもB9未完了、36pt候補pending、最終inspection／PNGなしです。華恋が4枚を開いて確認し、ZIP／JSON digestも照合済み。workerごとのattributed buffer構築削減は全行5double bit条件を維持し、batch／suffix typesetter再利用は復活させません。詳細とartifact identityは入口§73.1です。

正式InputScreen supplierは未接続、prototype/native_checkedは正式admissionではありません。APIのdefault appはlegacy、明示candidate compositionの稼働は未確認。DB metadata照合でpiece_read_quota_v2とpiece_mutate_preview_visual_v2は同名overloadも含め不在でした。前者は新規preview生成前のquota読取りに必要、後者はvisual PATCH用。通常保存POSTは既存M4 piece_save_v2でquota再照合します。未適用SQL2本と具体的な残件は入口§73.3へ集約します。

このwrite unitで構造mapを更新。全体設計01・全file地図01A–Cと最新weekly10/17を確認済みです。通常初回保存・同owner再表示・P-W2画像保存／共有・P-W3物理実機受入れは未完了。default OFF、Draft/open/unmerged、DB/env/deploy/署名/配布/main merge効果0。再開は入口§73と本節、manifest next_groupを使います。

### 65.21.1 source90cbd707の実測確定と次の境界

source90cbd707／[run39177257042](https://github.com/MassyuRed/Cocolon/actions/runs/39177257042) はJS790 PASS、native69 PASS（全行5double bit比較を含む）、Android source compileと既存guard5workflow成功。export Pods／Android compileはscope skipです。実RNは420文字timeoutでfailure／exit65でした。

essay／quote／declarationの3preview fixtureはnative_checkedとなり、実mountしたCardのhandleが現在preview/tokenを受理し別tokenを拒否。saved essayもnative_checkedですがhandleは不在です。Card単体を直接mountする実RN harnessの証拠であり、Modal／host／InputScreen経由の通常保存操作は未確認です。Card→Modal→hostの接続は既存JS source検査で確認。全5件canSave／canExport=falseを保持します。

華恋が成功4 PNGを開き、本文・段落・文字欠け・余白・brandingを確認しました。420文字は8,284.257msでmeasurement_timeout、size1、48ptのB9だけ完了してfit=false。44pt候補は解決済みでもB9未完了、40ptは候補pending、36ptは要求traceなし、最終inspection／PNGなしです。artifact12155650678のZIP／JSON照合を含む正確な結果と検証範囲は入口§73.4です。別runnerの時間差を速度改善へ換算しません。

正式supplier・必要なDB関数と明示candidate compositionの稼働・通常初回保存→同owner履歴／詳細・P-W2／P-W3は未完了。現行全候補／5double契約内で8秒を解消する追加案は未確定です。幅超過行ink省略は未採用の契約変更案で、失敗したbatch／suffix方式は復活させません。

既存API SQL2本の対象project・pinned source／blob・signature・効果・依存metadataを入口§73.5へ具体化しました。quota読取りは初回previewに必要、visual変更はPATCH用。新規DB適用はrule18 §0(4)／§11.3のsource委任外で未実施。2本の限定適用候補には正式採用・env／deployを含めません。この最終write unitは入口／本map／manifestの3文書だけで、source／test／workflow変更0、live効果0です。

### 65.21.2 承認済SQL2本の稼働DB適用とmetadata確認を完了

2026-10-19 JST、Mash様の§73.5の2本限定承認により、cocolon-project（oeahmpmigszggnkyiivq）へAPI source a536e50ee284785f585ac73329ef2947dca8bba9の既存SQLを改変せず各1回適用しました。migrationは20261019021118 piece_v2_quota_read、20261019021121 piece_v2_preview_visual_change。関数本文・引数・設定・新規履歴のSQL全文が原文に一致しました。適用scopeと実結果の正本は入口§73.6、machine-readableな現在値はmanifest v76です。

| live DB owner | 現在の責任と境界 |
|---|---|
| public.piece_read_quota_v2(uuid) | 初回preview発行前にownerのtierとJST当月保存消費数を読む。STABLE／SECURITY DEFINER／search_path=pg_catalog／row_security=off |
| public.piece_mutate_preview_visual_v2(uuid,uuid,bigint,jsonb,jsonb,text,text,jsonb) | 未保存private previewのvisual PATCH用。VOLATILE／SECURITY DEFINER／search_path=pg_catalog。本文・期限・quota・保存済みrecordの変更はしない |

両方とも所有者を除くEXECUTEはservice_roleのみで、anon／authenticatedは実効権限もfalse。既存9 function overload、6依存tableの列構成・ACL・RLS・policy、24 default ACLは適用前と一致。migrationは既存8件＋今回2件＝10件、うちPiece分は6件です。既存M4の4本を再適用せず、個人のPiece行の読書きや新関数の業務呼出しも行っていません。

これにより前節までの2 RPC未作成は解消しました。正式InputScreen supplier・明示candidate APIの稼働・通常初回保存→同owner再表示、420文字の最終描画、P-W2／P-W3は未完了です。DB適用をrenderer採用・通常保存の製品受入れへ換算しません。source／test／workflow／SQL原文変更0、DB関数追加2、env／deploy／署名／配布／main merge効果0。再開時はこの適用済み2本を繰り返さず、入口§73.6とmanifest next_groupを使います。

### 65.22 保存確定後のFEATURE停止から同じ要求で結果を回収

入口§74はweekly20261017 §5.6 P-W1の既存保存回収契約を修復します。既存`features/piece/PieceCreateController.js`は、保存がcommitしていても返り得るFEATURE_DISABLEDの後にbody-free保存要求／元keyを保持し、save種別を維持してsource GETへ戻る表示を防ぎます。既存`screens/input/InputPieceActionArea.js`は同owner・保存入力ID・元keyの新runtime publicationだけを伝え、preview/saveがstrict trueに復帰したとき、元要求の明示確認を可能にします。背景復帰や同runtimeのsave-only flag変更ではserver停止を解除しません。

選択変更・一般disable・unmountによる破棄、Authの前後照合、初回保存の正式supplier＋local fitは維持します。API、bootstrap wire、DB永続fieldの変更はありません。STRUCTURE_MAP_DELTA_NONE。owner配置は既存のままで、ここには内部lifecycle修復と実結果だけを追加します。

source修正前の追加4原因検査は意図どおりFAIL。修復後は追加3 controller＋9 hostを含む既存13file802 PASS／FAIL0／SKIP0。localはNode24.19.0・TypeScript5.2.2・test-isolation=noneです。hostの3復帰分岐で元body/keyの保存回収→同owner詳細GET→本文／recipe／hash一致を確認しました。React／HTTP／Auth／admissionは代替境界のため、実端末・実DBの通常保存合格とは扱いません。GitHub読戻しとCIは入口§74.3に追記します。

§65.21.2のDB2関数は適用済みのままで再適用0。420文字は入口§73.4の8,284.257ms timeout・最終inspection／PNGなしを維持します。幅超過行だけink取得を省くiOS preview専用v4の限定候補は入口§74.4に未承認・未実装として具体化しました。計測契約の変更を含むため、正式採用や実行へ自動進行しません。正式renderer supplier・candidate runtime・通常初回保存→同owner再表示・P-W2／P-W3は未完了です。

#### 65.22.1 修復sourceと標準CIの確認を完了

source [5c44b252f049a973de29b37f2fb8dba93548cca0](https://github.com/MassyuRed/Cocolon/commit/5c44b252f049a973de29b37f2fb8dba93548cca0)の既存7pathを全件読戻し、内容／blob／変更集合／headを確認しました。[run39197238380](https://github.com/MassyuRed/Cocolon/actions/runs/39197238380)はCI JS802 PASS、実TextKit／CoreText69 PASS、iOS source／Android source compile成功で完了。既存guard5runもsuccessです。native69は従来の全候補・5doubleのuncached一致を含みます。

今回の差分は保存controller／hostなので、実RN canvasとexport Pod／Android依存compile stepはscope skipです。job successをその実行成功へ換算しません。420文字の最終描画は未解消、正式supplier・candidate runtime・通常初回保存の実機受入れ・P-W2／P-W3も未完了です。詳細なjob identityと検査範囲は入口§74.3.1、未承認v4候補は§74.4、manifest v78を参照します。この追加checkpointは既存記録3pathのみでsource／test／live追加効果0です。

### 65.23 承認済みiOS preview専用v4の幅付き計測経路

入口§75の明示承認により、既存5製品owner内でpreview専用v4を実装しました。開始headはfab912241599d42a6c1706ab8cd29342666be990。全体設計01・全file地図01A〜C・最新weekly10/17・rules・対象原文の最新blob一致を確認し、このwrite unitで版の分岐と幅付きwireを地図へ反映します。

| owner path | 現在の責任と境界 |
|---|---|
| features/piece/pieceLayout.js | v3定数を維持し、明示v4定数と内部candidateProfileを追加。iOS previewだけv4。saved v4／Android v4／preview v4 export canvasを拒否。keyも版へ束縛 |
| components/piece/PieceVisualCard.js | 現在fontと次fontを共通measureCandidateBlocksでprofile／contentWidthへ束縛。版変更で旧binding・batch・fitを失効。全体8秒、最終Text inspection、local handleの同一preview/token判定を維持 |
| ios/tempCocolon/PieceTextMetrics.mm | 新measureCandidatesForWidthと旧measureCandidatesが既存候補本体を共有。全独立CTLine・全advance・全range・完全属性dedup・最大4workerを維持。v4だけstrict advance>Wのink取得を省略 |
| features/piece/pieceRenderer.js | v4の厳密11field、同じ幅、tag0/full5・tag1/advanceの可変長LE record、全u32参照・全代表使用を検査。v4 version／contentWidthをB9へ保持し、fallbackなし |
| features/piece/pieceMeasuredWrap.js | input profile＝v4 tableと幅の完全一致を要求。fits／protectViewpoint／wrapSolutions／minimumMeasuredLineCountでoverflowを明示除外。fullだけを従来score／高さ計算へ渡す |

v4の省略行は[start,end,advance,width_overflow]でink slotを持ちません。全行のadvanceとfull行の5doubleはbit比較の対象です。旧v3では未選択の幅超過行でも不正inkを拒否しますが、v4はそのinkを取得せず異常を検出しません。これは承認された契約差で、旧版と同じ受入れと表現しません。advance==Wはfullを維持します。

localは既存13file839 PASS／FAIL0／SKIP0、追加37件。元B9 oracle25件のexpectedは無変更で、v4の全plan同値を確認。元native69と独立oracleを保持し、追加28を含む97判定を既存workflowへ接続しました。既存実RN5fixtureはpreview4件だけ明示v4、saved v3、全文420文字・recipe・hash・最終inspection・PNG・8秒・canSave／canExport=falseを維持。source公開後のCI／実RN結果と採否は次節および入口§75.2〜75.3に保持します。

限定実RNの420文字は元8秒内に成立せず、v4未採用として記録しました。同source再実行や期限延長・worker増加・追加省略・batch／suffix再利用へ拡張しません。正式supplier・candidate API稼働・通常初回保存→同owner履歴／詳細・P-W2／P-W3は未完了。API／DB書込／flag／env／deploy／署名／配布／main merge効果0、default OFFとDraft/open/unmergedを維持します。

### 65.23.1 v4の限定検証完了・420文字未成立による未採用

source `b4467a77877dd936c29845f2977a06bd61df84c1`の変更14pathをGitHub全内容・blob・差分path集合で照合しました。[run39205556730](https://github.com/MassyuRed/Cocolon/actions/runs/39205556730)はJS839／native97・iOS製品source／Android source・iOS4Pod／Android4libraryの実compileが成功。実RN job117907499684は420文字timeoutによりexit65、run全体はfailureです。nativeは元69判定・独立uncached oracleを保持した97判定で、全range／advanceおよびfull5doubleのbit一致とv4固有境界を確認しました。

実RNのessay_paragraphs・quote_unicode・declaration_no_brandは明示preview v4、saved_essay_canvasは従来saved v3で成功。4枚PNGを目視し、前回run39177257042の対応画像とbytesが一致しました。本文・段落・最終inspectionも成立し、preview成功3件のlocal fitは同tokenだけtrue、savedはhandleなし、全5件canSave／canExport=falseです。direct-Card simulatorの確認を通常InputScreen保存や実機受入れへ換算しません。

essay_max420はreport elapsed8,069.796msでmeasurement_timeout。48／44／40ptのv4・W888応答とB9 fit=falseを確認し、36ptはnative／adapter待ちでB9・最終inspection・完成PNGへ未到達でした。8,069.796msはtimeout観測であり描画完了時間ではありません。全420文字blocksは保持。native単体の計時や前回runとの違いを実RNの因果的改善へ換算しません。詳細の5case結果・trace・artifact digestは入口§75.2とmanifestのios_preview_v4_20261019がownerです。

承認された限定作業は終了し、v4 sourceは未採用候補としてDraftに残ります。停止後は既存資料3点の更新だけで、source追加変更・同source再実行0です。P-W1の未完了は420文字を元8秒で成立させる方式の判断、正式supplier、candidate API稼働、通常初回保存→同owner再表示です。P-W2／P-W3、保存回収source5c44b252、適用済みPiece6migrationを保持し、自動進行・基盤再実装・migration再適用へ進めません。

### 65.24 420文字の新方式候補と通常保存への未接続箇所 — 実装前

入口§76が今回の具体案ownerです。開始・反映前Cocolon head321ef6f64fe837019c7e6989c89e5d634ef2a224、API head a536e50ee284785f585ac73329ef2947dca8bba9。全体設計01・全file地図01A〜C・最新weekly20261017と原文を照合しました。v4の§65.23.1の停止・未採用は維持し、製品／test／workflowはsource b4467a77から変更していません。今回のcreditはBLOCKER_NARROWEDです。

| owner path | 確認した残件と、未承認候補の責任 |
|---|---|
| ios/tempCocolon/PieceTextMetrics.mm | 現v4は代表ごとの独立CTLine作成が残る。v5候補はworker専有suffixで探索用5値を得て、既存final inspectionで作成する独立CTLineから選択行の5値も取得する |
| features/piece/pieceRenderer.js／pieceMeasuredWrap.js | v5の探索tableと選択行inspectionを別versionで厳密に受理する候補。B9の式・順序を保っても、入力寸法の変更で語群分割保護・改行・font・fitが旧版と変わり得る |
| components/piece/PieceVisualCard.js | 選択済みgroupsの実Textを独立寸法とTextKitの両方で検査する候補。位置は既存TextKit値を使い、同font再planは加えない。binding／node／generation／token／元8秒を維持 |
| features/piece/pieceLayout.js | 新preview v5をiOSだけへ明示分岐する候補。現在savedはv3だけで、正式保存へ進むには採用版のsaved再表示も必要 |
| screens/InputScreen.js → screens/input/InputPieceActionArea.js | 通常mountへ正式isSaveAdmittedが未供給。既存local fitと採用renderer supplierの両方を同じpreviewへ結ぶ必要がある |
| features/piece/PieceCreateController.js／pieceApi.js → screens/PieceOwnerHistoryScreen.js | 既存保存・同一key回収・同owner detail GETを活かす。新controller／DTO／schemaの再作成は不要 |
| features/piece/pieceExport.js／通常本人詳細 | 現exportの版はv3で、通常詳細へ呼出し未接続。P-W2で採用版の同一savedRecordから既存exportへ接続 |
| API app.py／piece_v2_runtime_control.py | candidate factoryと明示TTL／renderer構成は実装済み。default appの生成だけでcandidate稼働を証明できず、実配置・実効flag・対象RN版の確認が残る |

v5候補はpiece.rn_native_preview.prototype.v5／piece.native_candidates.v5／piece.native_selected_line.v1を別版とし、全range・完全substring／全属性・列挙順・cache予算を固定します。hitは保持済み最初の代表suffix、missは当該rangeのsuffixという探索値であり、各rangeの独立値ではありません。cache予算も見た目に影響し得る仕様です。全代表5doubleを返し、v4のink省略を混ぜません。実際に表示する行はstrict幅／高さ、全文・段落・glyph・禁則・own viewのink・再wrap拒否を確認します。詳細のwire、属性、座標、検証path、負例、STOPは入口§76.3〜76.5に集約します。

この案は未選択候補の独立異常全数検出と旧B9の最適選択同値を維持しません。旧suffixの5,806.998msは検討根拠だけで、新sourceの速度・受入れ結果ではありません。旧97判定と25caseの期待値を維持した新検査、旧不一致入力の描画確認、既存実RN5fixture一度の限定確認を行うかがMash判断点です。420のnative_checked・全inspection・同token local fitが既存report.elapsed_msの8秒以内に成立しない、同状態のPNGを取得・確認できない、明白な崩れ、現在mountへの束縛不成立なら未採用で終了します。現harnessはreportの後でcaptureするため、PNGファイル生成時間を8秒以内と実測したことにはしません。

今回source変更・test実行・DB書込・業務RPC・flag／env／deploy／署名・配布・main merge効果0。Supabase確認はmigration履歴の全10件・Piece6件までで、再適用・実稼働確認ではありません。正式supplier、同採用版saved再表示、candidate稼働、通常保存、P-W2／P-W3の残件を保持します。Rule18 §0(4)／§11.3に従い、新契約の実装前で判断を求め、v4承認の再取得やSTOP解除へ置き換えません。


### 65.25 承認されたiOS preview v5の探索と選択行検査 — source実装

STRUCTURE_MAP_DELTA_PRESENT。新しい製品file／公開HTTP DTO／DBは追加せず、既存5owner内のpreview版・native method・検査責任を更新しました。開始head9d9f0b7d17b988bd5f1c64431edf88681df917f7、API a536e50ee284785f585ac73329ef2947dca8bba9。承認・境界・全検査集合・停止条件のownerは入口§77、P-W1記録はweekly §5.6.5です。

| 現owner | 今回追加した責任 |
|---|---|
| ios/tempCocolon/PieceTextMetrics.mm | measureExplorationCandidatesは完全text／点属性・列挙・保持予算を固定したsuffix代表全5値をv5 exact9で返す。inspectSelectedLineは実Textの既存独立CTLineから5値を再利用取得し、TextKitと合わせたexact11を返す |
| features/piece/pieceRenderer.js | v5候補、新選択行inspection exact40byteの厳密decoder。旧版との相互混入・無効値・複数lineを拒否。独立寸法とTextKit座標を区別 |
| features/piece/pieceMeasuredWrap.js | 新tableとpreview v5を双方向に一致させる。既存B9の式・順序・25case期待値を保持。v5の探索nullはこの文脈tableの結果であり独立行の不可能性ではない |
| components/piece/PieceVisualCard.js | v5だけ新methodを使い、全採用行のstrict幅／高さ・branding40・同mount束縛を検査。位置は従来TextKit値。geometry超過のみ次の既定font、無効値は全画像不可。元8秒・同font再planなし |
| features/piece/pieceLayout.js | preview v5をiOSだけに分離。保存済みv5／export v5／Android v5を拒否。旧v3／v4経路を保持 |

検査は既存6fileと既存workflowに追加。local／CI JS880 passed、旧test本文・独立oracle・元RN5入力の保護を原文比較しました。nativeは旧97＋新32の計129 PASS。実RNは元Card5＋追加Card3＋raw3を別分母として次節に記録します。rawの下限未満入力を保存可能なPieceへ装わず、nativeの混font旧属性も原条件では拒否を維持します。予算検査の2件は短い実CTLineによる参照検査で、描画・速度の成功に数えません。

v5は改行・font・fitが変わり得る承認済み候補であり、正式採用は未成立です。§76.5の元8秒・同状態PNG・既存成功入力／旧差分入力の品質・現在mountへの束縛での一度の判断は次節で完了しました。P-W1の正式supplier、同採用版saved再表示、candidate稼働、通常初回保存→同owner再表示、P-W2／P-W3は残件。既存保存回収・Piece6migrationの再実装／再適用は行いません。

### 65.25.1 v5の一度の実結果 — mixed420達成、RTL未達により未採用STOP

source `b983da2d3ba5ffd7d9f78a2b9e8d2b0574b5b5b1`／tree `5efe974d8c39cdac75cf23fe6fb67d2986407ae8` の[run39227065284](https://github.com/MassyuRed/Cocolon/actions/runs/39227065284)、attempt1を全件回収しました。local／CI JS880、native旧97＋新32=129、iOS／Android／既存export依存compileは成功です。実RN job117975813409は全11reportを収集してexit65／failure。sourceの16pathのremote全内容・差分集合を照合済みで、以後の変更は入口・manifest・本map・最新weeklyの結果記録だけです。

| 元の分母 | 実結果と責任境界 |
|---|---|
| 元Card5 | 5成功。420文字も6,763.778ms・36pt18行・本文18＋branding1の新inspection・同token fit・1080×1350 PNGを確認。preview4はfit=true／wrong-token=false、saved v3はhandleなし |
| 追加Card3 | Latinとあ420が成功、あ420は2,693.200ms・36pt17行。Arabicは72→64→56ptのB9一行・geometry_checked後、336.643msでnative_ink_overflow、PNGなし |
| raw診断3 | 空白入力1成功、Hebrew／mixed bidi2不成立。後者2 PNGはあるがTextKit local左端−11.0390625／−22.4765625でown-view／margin境界に反し、Card・保存fitへ数えない |

取得artifact12176407319の61,628,295bytes／SHA256 `3bf6346a0984baeacec610da152cd8b93bdeeb26c8df0e35cd7b5193e36fe36e`、results.json117,389bytes／SHA256 `ad07db9c6349e1d5042f3a505529b54ab7d2962f1a6f6804fb5a65f79e47831c` を照合し、全11reportがjob logと一致。10 PNG（成功Card7・成功raw1・失敗raw2）を目視し、旧成功4枚は前回記録のdigestとも一致しました。画像・全計時・native旧8入力の差は入口§77.2〜77.3とmanifest v5 ownerを参照します。reportはlocal fit確認後・PNG capture前の時刻で、PNG生成自体の8秒達成を主張しません。

Arabicは新inspectionが返った後のoverflow分岐で拒否されています。失敗時の値が残らないため、TextKit own-view、既存配置幅／高さ、新独立幅／高さのうちどれが直接原因か、本文／brandingのどちらかは未特定です。inspection=[]を未検査とせず、探索値を最終値の代用にしません。raw失敗2件もnative_textsは原文と一致し、body_preserved=falseはcatchの失敗flagです。旧sourceで同じ追加入力・実RN条件が成功していた証拠はなく、新規回帰の原因をv5だけへ帰属させません。

**V5_UNADOPTED_STOP。** mixed420の条件は達成しましたが、追加RTLまで含む承認済み描画検証は揃わず、正式採用へ進めません。元の契約差を保った技術的な成果を残し、結果後の製品／test／workflow追加変更0・同source再実RN0で限定作業を閉じます。次の製品読取はRTLの実Text属性・TextKit境界と既存配置条件。P-W1の正式supplier→InputScreen、同採用版saved再表示、candidate runtime／flag／TTL／rendererとRN版、通常保存→同owner再表示は依然未完了です。API／DB／設定／deploy／署名・配布／main merge効果0、物理実機・商品受入れfalse、automatic_progression=false。

### 65.26 明示iOS preview v6 — RTLの実Text描画領域修復

STRUCTURE_MAP_DELTA_PRESENT。開始head b91cf471、実行owner華恋、現指示とRule18 LEVEL_2に基づく既存契約内の横方向修復。入口§78がscope/STOP/result owner、weekly §5.6.6がP-W1記録、manifestのios_preview_v6_20261019が機械読取ownerです。

| 既存file | 今回の責任差 |
|---|---|
| components/piece/PieceVisualCard.js | v6選択済み本文だけに横padding=margin/外幅1080を設定。raw inkを配置時だけ内側座標へ戻し、外側leftを同量補正。v6の候補呼出しは既存v5 option、選択行検査は既存v1 |
| features/piece/pieceLayout.js | 明示iOS preview v6の版/bindingを追加。実測outer box幅1080と既存inner幅888/864を区別。saved/export v6は不許可 |
| features/piece/pieceMeasuredWrap.js | v6 profileから既存native_candidates.v5 tableを受ける対応だけ追加。全range、B9選択、探索方式、独立値の意味を維持 |
| tests/piece-v2-renderer.test.js | 旧880を保持する全suiteにv6回帰8を追加、local888成功 |
| tests/native/piece-rn-canvas-entry.js・fixtures.cjs・ios.m | 同11fixtureのpreview版と横配置を更新。実native内幅、元余白、旧assertionを保持し、既存拒否inspectionの観測を追加 |

native製品source/decoder/workflow/DB/APIは変更なし。probe/prefetch/branding、縦方向、全文/glyph/一行、own-view raw ink、元本文幅、独立5値、同node/token/generation、元8秒を維持。新source一度の実RNとPNGは未確認であり、修復成立/正式admission/通常保存のcreditはまだない。旧65.25/65.25.1はv5の履歴結果です。
### 65.26.1 v6の一度の結果・縦方向の未達を次の再開位置へ固定

[source0033ee36](https://github.com/MassyuRed/Cocolon/commit/0033ee3662b7ae76db8efa0c2cadf177be7776ca)／[run39254155962 attempt1](https://github.com/MassyuRed/Cocolon/actions/runs/39254155962)で、local／CI JS888、native129（旧97含む）、iOS／Android source compileが成功。export依存compileは変更なしでSKIPです。実RN job118065114426は11件回収してfailure、元Card3/5・補足Card0/3・raw3/3。sourceと11pathをremote全内容照合済みです。§65.26の未確認はsource時点の記録で、ここを現在の採否に使います。

| 現在の責任箇所 | 結果と次の扱い |
|---|---|
| PieceVisualCard.jsのv6 selected body Text | 外幅1080・横paddingでraw Hebrew／mixedのown-view左負値を解消。実raw view1080×75／内幅888を確認。追加height=lineHeightは自然Text計測経路も変えるため、従前と同じ実高さを保つという説明は撤回 |
| features/piece/pieceRenderer.jsの既存decoder（今回未変更） | native wireとの整合後、onLayout snapshot boxでstrictなink包含を判定。quote／Latin／両420は下端だけ超過。失敗時wire高さは未記録なので、実UIView.boundsも同じ微小値だったとは断定しない |
| 既存pinned RN／Yoga | 固定幅・固定高では自然measureを省く。自然measureのpixel切上げ＋0.001と、絶対上下端の丸め差を確認。固定heightが微小不足を露出した説明はsource支持の原因候補で、単独解除による治癒は未実証 |
| 既存RN TextKit／PieceTextMetrics | Arabicは最小56ptでlogical行高76に対しTextKit高84.51171875。独立CTLine高57.61328125は収まるが代用不可。次はusedRect／glyph bounding rect／baseline／fallbackの実描画因果を確認 |
| 既存RN harness | 同operationの最終拒否値を保持し、成功3 Card＋raw3のみ6 PNGを生成。失敗5 Cardに画像なし。全report／hash／画像目視範囲は入口78.3とmanifestに集約 |

両420は36pt18行／17行まで進み、本文・groups・独立5値・正規化TextKit inkはv5最終値と同じですが、行index1/4/8/14のsnapshot高が56を微小に下回り、ink下端56をstrict比較で拒否しました。quoteは86.99998474121094<87、Latinは75.99998474121094<76です。Arabicは微小差とは別に8.51171875の行高超過があり、正確なbox高76だけでは解消しません。essay／declarationの成功時fontも44／56ptへfallbackしたため、旧表示維持の成立ではありません。元8秒未満の失敗を時間内描画成功へ換算しません。

V6_UNADOPTED_STOP。raw RTLの改善は診断の部分成果です。成功preview2件の同token fitとsaved v3は、通常InputScreen保存・saved v6・正式admissionの証拠ではありません。全CardのcanSave/canExport=false。次の最初の作業は上記縦描画／実測boxの修復で、その後に既存renderer ownerの採用版・saved再表示・InputScreen→host正式admission・既存controller/API→同owner詳細/履歴を接続します。source準備に物理実機を前置する追加gateは設けず、商品採用・稼働切替は未完了のままです。

結果同期は既存4文書だけ。製品／test／workflow追加変更、同source再実行、DB/API/flag/env/deploy/署名/配布/main merge効果0。STRUCTURE_MAP_DELTA_PRESENTのownerは本節、詳細とSTOPは入口78.3〜78.4、P-W1はweekly5.6.6、機械読取はmanifest v85のios_preview_v6_20261019です。
### 65.27 明示iOS preview v7 — 固定height解除とArabicの元描画operation観測

STRUCTURE_MAP_DELTA_PRESENT。開始head c0576dbd、10/20の新指示とRule18 LEVEL_2に基づく既存契約内修復です。scopeは入口§79、P-W1はweekly §5.6.7、機械読取ownerはmanifest v86のios_preview_v7_20261020です。

| 既存file | 今回の責任差 |
|---|---|
| components/piece/PieceVisualCard.js | v7本文Textのheightを省略してRN自然計測へ戻す。v6は固定高を維持。横padding/外幅1080/内幅888・864/parent行高/位置計算は保持 |
| features/piece/pieceLayout.js | 明示v7のiOS preview/bindingとouter box対応。自然box高とlogical行高の既存0.5整合条件を維持。saved/export/Android v7は拒否 |
| features/piece/pieceMeasuredWrap.js | v7→既存v5候補tableの対応のみ。全range/B9/独立値契約は保持 |
| tests/piece-v2-renderer.test.js | 旧888＋v7回帰8でlocal896成功。自然view内でもlogical行高超過を拒否し、旧版・current node/token/generation・元期限を確認 |
| tests/native/piece-rn-canvas-entry.js・fixtures.cjs | 同11caseのpreview版をv7へ変更し、rawの自然高さを製品へ揃える。本文/recipe/分母・元8秒・保存fit条件は保持 |
| tests/native/piece-rn-canvas-ios.m | v7の実view/contentFrame/container高を照合し、logical ink高とown-viewをstrict確認。Arabicのみ元selected resolver内で同viewの属性/baseline/glyph geometryを既存reportへ記録 |

native製品source/decoder/pinned RN/workflow/DB/APIは未変更。元inspect/resolveは各一度でwire無変更、追加CTLine/別UIBlock/再layoutなし。Arabicの直接原因や自然高さによる修復成立は未確認です。新source一度の実RNで基準Card5・補足Card3・raw3・同状態PNGを照合します。raw診断や合成検査を通常保存へ換算せず、正式renderer/saved版/既存InputScreen-host/API保存再表示の残件を保持します。
### 65.27.1 v7結果 — 自然高さ回復と残る二つの未達

[source0b24ce7d](https://github.com/MassyuRed/Cocolon/commit/0b24ce7dc44cafa72666b266325c20dedab5e097)／[run39333428161 attempt1](https://github.com/MassyuRed/Cocolon/actions/runs/39333428161)の実装11pathをremote全内容照合済み。local／CI JS896、旧97を含むnative129、iOS／Android source compileは成功し、export依存compileは変更なしでSKIPです。実RN job118336948201はfailure。全11reportがartifactとlogで一致し、PNG10枚を原寸目視しました。§65.27の結果待ちは実装時点の記録です。

| 既存の責任箇所 | 実結果・残る作業 |
|---|---|
| PieceVisualCard.jsの明示v7 selected Text | 自然高さが回復。quote／Latin／両420のown-view拒否を解消。両420の旧失敗行で実view約56.333に同じink高56が収まり、logical行高・独立値・全本文を保持 |
| 既存layout/B9／native decoder | essay48pt5行／quote80pt3行／declaration72pt5行／Latin72pt1行へ回復。判定を緩和していない。元の全range／全font／選択行検査は維持 |
| 既存RN／TextKit／PieceTextMetrics | Arabicは自然view高76.33332824707031でもbbox高84.51171875が超過。14 Arabic glyphが共通の個別bbox、spaceは高76。baselineはArabic属性fontの行高とexact整合。実画素の超過／共通bboxの意味は未確定で、ここが次の描画修復owner |
| 既存CardとRN harnessの時間条件 | mixed420はnative_checked初観測7948.190166ms、同snapshot安定確認＋fit照合後report8018.126875ms。後者が従来の受入境界で不合格。処理別cost未観測で、2RAF／fitだけの責任とは断定不可 |
| 既存InputScreen→InputPieceActionArea | 局所fit経路は既存Card→Modal→hostに存在。正式isSaveAdmitted供給がまだないため、採用renderer版を既存ownerで確定して接続する |
| 既存saved reader／layout owner | v3だけ。採用版の許可version・saved key・実描画profileを揃える必要がある。allowlistだけを変更し旧版で描く接続は不可 |
| 既存PieceCreateController／pieceApi／owner画面 | 初回POST saveと同owner詳細GET／履歴sourceは実在。新controller／DTOを増設せず、採用版・formal admission・既存稼働設定を整合させ、通常保存→再表示を実証する |

元Card5はgeometry5/5でも、時間超過1件を含む全条件4/5。補足Card2/3、raw診断3/3で、Card7PNG＋raw3PNGです。native_checked preview6件のlocal fitのうち全条件合格は5件、mixed420は時間未達、Arabicとsaved v3はhandleなし。全CardのcanSave／canExportはfalseで、rawに保存／fit欄はありません。10枚生成や局所fitをformal admissionへ換算しません。

Arabicの同operation観測は72／64／56ptで保持し、元wireのbox／ink／独立5値を照合しました。56ptのbaseline3.21875は(76−Arabic font行高69.5625)/2に一致します。14 glyphの個別bboxが全て同じ大きな高さを持つため、実描画範囲との関係を確認する必要があります。CTLineの独立高57.61328125への置換や、logical行高／own-view許容差の変更で通しません。

V7_UNADOPTED_STOP。10/20方式判断は不採用であり、10/22通常保存・10/23共有確認の達成は未成立です。次は既存native描画範囲の修復とmixed420の最終照合込み8秒を同条件で満たす実処理改善。正式renderer・saved版・admission・通常保存再表示のsource準備へ物理端末の追加事前gateは設けません。実稼働のflags／TTL／renderer／認証round-tripと商品受入れは別途未検証です。

STRUCTURE_MAP_DELTA_PRESENTの結果ownerは本節、詳細・未加工reportとhashは入口79.3〜79.4／manifest v87、日程影響はweekly5.6.7です。結果同期は既存4文書だけで、製品／test／workflow追加変更・同source再実行・期限／条件緩和・API／DB／flag／env／deploy／署名／配布／main merge効果0です。

### 65.28 v8 — 表示を保つ内部処理短縮とArabic同layout描画の診断

入口§80／weekly§5.6.8／manifest v88が今回の再開ownerです。旧v7不採用の二つの未達に対し、LEVEL_2の既存owner修復を実施します。

| owner | source差分と責任 |
|---|---|
| components/piece/PieceVisualCard.js | inactive／対象外phase／同snapshot検査済みの早期return、planning時measure除外をprepareの前へ移す。実採用・render・fitのhash／expiry／binding再検証は保持 |
| features/piece/pieceMeasuredWrap.js | 全range検証時に禁則と幅が適合するendを記録し、DPの重複除外判定を短縮。昇順tie・B9 score・高さ制約・全range検証を保持 |
| features/piece/pieceLayout.js | 明示v8をv7同等の自然高・横padding・iOS previewへ対応。keyはv8固有、native候補v5／selected-line v1を維持。saved／export／Android v8は未提供 |
| tests/native/piece-rn-canvas-ios.m | 元Arabic selected operation内で同TextStorage／layoutの透明expanded／view-clipped PNGを描画。前後属性・geometry一致を記録し、元wireと判定は変更しない |
| tests/native/piece-rn-canvas-entry.js・fixtures.cjs | 同11caseのpreview識別をv8へ。本文／recipe／分母／最終照合込み8秒は保持 |
| tests/piece-v2-renderer.test.js・piece-v2-measured-wrap.test.js | v8の版境界、同描画・最終fit、旧結果失効、Python B9全caseと逆順rowを確認。前回local11 suite797＋再開後2 suite103で全13 suite900 PASS |

新native計測契約やfont／catalog変更はありません。透明PNGは診断であり、完成Cardではありません。新source一度の既存CIで全13 JS suite／native129／source compile／全11reportとPNGを照合します。この段階は実RN結果待ちで、420時間合格・Arabic修復・正式renderer・通常保存は未成立です。既適用DB6 migrationをSupabaseの履歴から確認し、再適用していません。

通常InputScreenの正式isSaveAdmitted供給と採用版のsaved key／profile整合、既存controller・owner GETでの保存再表示がP-W1に残ります。物理端末の新しい事前gateは設けません。API／DB／flags／env／deploy／署名／配布／main mergeへの今回効果0です。

### 65.28.1 v8結果 — 420の時間条件達成とArabic計測契約の判断点

[source ef96dc5b](https://github.com/MassyuRed/Cocolon/commit/ef96dc5b152d0ad2cc5bb8dd8a83ed988ba259f0)／[run39368845949 attempt1](https://github.com/MassyuRed/Cocolon/actions/runs/39368845949)を一度確認しました。branch ref・製品3／test5／資料4の計12pathだけの差分と全12fileのremote全文一致を確認済みです。§65.28の結果待ちはsource時点の履歴で、現在の採否は本節です。

| 現在の責任owner | 実結果と次の扱い |
|---|---|
| PieceVisualCard／pieceMeasuredWrapの同契約短縮 | mixed420は8018.126875→5172.852042ms、あ420は3904.686458→2452.123250ms。本文／全range／font順／B9選択／独立5値／全geometry／最終2RAF・fit時刻は維持。通常PNG10枚はv7とバイト同一 |
| JavaScript／source compile | CI全13 suite900 PASS、FAIL／SKIP／CANCEL0。iOS Objective-C++構文・project lint、Android source compile成功。export依存compileは変更なしでSKIP |
| native単体harness | legacy97 summary＋追加18 PASS行の115まで。14件と最終129 summaryなし、exit1。具体終了原因未確定。製品native／test／shim／workflowは同版であり、過去129を今回へ流用しない |
| 実RN harness／画像 | baseline5/5・補足2/3・raw3/3。1 XCTestにArabicの7 assertion失敗、exit65、0 unexpected。Card7＋raw3＋Arabic診断6の16PNGと全11reportを取得・hash照合 |
| RN／TextKitのArabic描画 | 72／64／56ptの同layout・scale1 alpha全画素はown-view内、expanded／view-clippedはbyte同一。TextKit bbox高108.80078125／96.65625／84.51171875はlogical98／87／76を超過。現v1拒否は保持し、完成Arabic Cardとfitはない |
| 新しい計測契約の候補owner | 既存PieceTextMetrics／renderer／Card／layoutに限定したselected_line.v2／preview v9案。局所alphaで配置案を作り、同node/token/generationと最終canvas相対位置で再検査してからnative_checked／fitへ渡す。未実装・未承認 |
| 既存通常保存owner | 採用renderer、同版saved version/key/profile、InputScreen→既存hostの正式isSaveAdmitted、既存controller/APIでの通常保存→同owner GET／履歴が未完了 |

成功preview6件は同token fit=true／wrong-token=false／keys=[isCurrent]で全て8秒内。saved v3にfitはなく、全Card8件のcanSave／canExportはfalse、rawに保存／fit欄はありません。Arabic診断は非表示状態を迂回した局所描画で、完成Card・最終配置・全倍率・物理端末受入れの証拠にはしません。既存Cardはnative_checked遷移でrowOffsetsを反映し、onLayoutがx/yを保持しないため、新契約では位置変更後の実画素位相を見逃さない設計が必要です。

新案はTextKit bboxによる明文の拒否／配置条件を置き換えます。Rule18 §0(4)・§11.3 LEVEL_3と入口§76.3(6)／§77の承認範囲に基づき、この差だけをMashの具体判断とします。GitHub書込や結果保存を再承認事項にしません。入口§80.7に既存15path、元8秒内の追加draw／scan／位置検査、有限bitmap・外縁・allocation・空画素・stale拒否、旧版／候補全range／独立5値保持、一度の新source検証、完了／STOP／費用を具体化しました。新helper／controller／DTO／workflowは増設しません。

**V8_UNADOPTED_STOP。** 今回の限定実装・反映・結果確認は完了し、mixed420の元8秒条件は達成しました。Arabic拒否とnative14件未確認を残すため正式採用はしません。結果同期は既存4文書、source後の製品／test／workflow追加変更・同source再実行・DB再適用・API／flag／env／deploy／署名／配布／main merge効果0。詳細は入口80.4〜80.7、未加工report・PNG hash・画素解析はmanifest v89、日程はweekly5.6.8です。STRUCTURE_MAP_DELTA_PRESENTを維持します。


### 65.29 v9 — 承認された同layout alpha計測と最終位置の再検査（source時点、結果は65.29.1）

Mashの10/20 14:31:53 JSTの明示承認と14:55:34 JSTの継続指示を受け、入口§80.7のLEVEL_3契約差を既存15pathへ実装しました。source基点は076c0edef425e071c297da2b366776d3e0cf6cd5、writerは華恋／GPT-6 Astra Pro／CHAT_PRO_OKのrootだけです。旧§65.28.1の未承認状態は履歴で、現在の再開点は本節／入口§81です。

| 現在のowner | 実装と未確認範囲 |
|---|---|
| PieceTextMetrics | 明示selected_line.v2に同TextStorage/layout/container/glyphのscale1 alpha>0 inkを追加。18field wire、local tokenのplaced時消費、厳密な同一性・4Mpixel/4096辺/32MiB provider上限、空・外縁・変化・元wall/monotonic期限を検査。旧v1は保持 |
| pieceRenderer | v2を閉じたschemaで復号し、stage・tag・canvas・frame・token・独立5値・元deadlineを照合 |
| PieceVisualCard | local→既存composition/rowのtranslation→2RAF→placed→native_checked／fit。同Textのprops・boundsを配置で変更せず、epoch・onLayout x/y・同mount/tokenを同期検査。元8秒を終端のisCurrentまで維持 |
| pieceLayout／pieceMeasuredWrap | iOS preview v9を明示追加。候補v5・B9全range/font/score/tie・本文・独立5値・strict own-view/logical高・元余白は保持。v9 saved/export/Androidは拒否 |
| 既存検査owner | local13file915 PASS／0 FAIL。旧900＋JS15。native旧129＋追加46、11実RN reportと画像は未実行で、この後の既存CI1回で確認 |
| 正式保存owner | renderer採用・同版saved version/key/profile・InputScreen→既存hostの正式isSaveAdmitted・通常保存→同owner GET/履歴は未完了 |

局所画素から配置を一度決め、実配置後のfractional phaseで同じ行を再描画します。own-viewとlogical高はstrict、canvas余白だけ元±0.5を維持し、bodyはbranding zoneを侵しません。配置後不適合では元font catalogへ戻り、位置変化を繰り返すloopを作りません。全physical scaleの受入れとは区別します。

旧native115 PASSの未完走原因は未確定のまま、該当budget検査に段階出力を加えました。旧129の分母・90秒alarmを維持します。新旧native、Arabic完成Card、両420、同mount/token fit、全11report・画像・元8秒のいずれか未達なら未採用の結果を記録して停止し、同source再実行はしません。反映／CIの未実行項目は結果節で更新します。

STRUCTURE_MAP_DELTA_PRESENT。製品5／検査6／資料4、workflow・新helper/service/dependency・API/DB/runtime/deploy/署名/配布/main merge変更0。全path/hashはmanifest ios_preview_v9_20261020、承認・具体実装・最終local結果は入口81、予定はweekly5.6.9を参照します。

#### 65.29.1 一度の検証結果と未採用の停止点

source `bac29a1d9bf9879cb7d12de79d7d124c892257fb`／tree `3c18da98792c5ffeed78a28c4a4258457acd4593`を既存branchへ反映し、15path全文を照合済みです。[CI run39381252246](https://github.com/MassyuRed/Cocolon/actions/runs/39381252246) attempt1はfailure、実行15:35:21〜15:58:27 JST。JS915件とAndroid source、iOS syntax／pbxproj lintは成功。iOS standaloneはPiecePixelCanvasFrameが新たに使うCATransform3DGetAffineTransform／CATransform3DIsAffineを既存link commandで解決できず、旧129＋新46が全件未実行です。旧v8の115 PASS停止とは別の実装不備で、原因解消とは扱いません。export依存compileはscope skipです。

実RN job118490626609はsuccess、baseline5／補足3／raw3の全11report・11PNGを取得しました。Arabicは72pt・200.255958ms、混在420は36pt18行・5533.207459ms、あ420は36pt17行・3399.713625ms。全11本文・報告値の包含・元8秒、preview7の同token fit／wrong-token拒否は成立。saved v3・rawの権限境界と全CardのcanSave／canExport=falseを維持します。全本文・行数・B9探索を保持した一方、v9のrow縦配置は変わり、v8とPNG byte同一はsaved／raw spacesの2枚だけです。両420を速度改善とは表現しません。

Arabicのplaced offscreen alphaはcanvas[374,601,707,676]、最終layer PNG本文は[374,600,706,676]です。後者もstrict view／logical rowに入りますが、端の1pixel差の原因は未特定。現oracleのexact一致対象はwire対raw offscreenで、最終PNGとのexact一致は検証していません。fixed scale1の限定結果であり、全physical条件・通常保存の受入れではありません。

全native検査未達のSTOPにより、v9未採用・承認済み限定単位終了です。結果更新は既存資料4pathだけ、source/test/workflowの追加変更・再実行0。次の最小修復案は同関数内で16成分を直接比較してtranslationだけを許し、外部2関数への依存を除くこと（未適用）。これと旧129＋新46の計175件完走、PNG境界差の品質確認は残件です。正式admission／同採用版saved再表示／InputScreen正式supplier／通常保存→同owner再表示も未完了。完全report・hash・各時刻・停止判断は入口81.4〜81.6とmanifest v91のios_preview_v9_20261020へ同期します。

### 65.30 v9の同契約リンク修復と完成layer診断（source時点）

10/20 16:54:36 JSTの新継続指示で、入口§81.6の未適用修復を既存PieceTextMetrics.mmへ適用しました。外部CATransform3D関数を同関数内の16成分比較へ替え、translationだけを許す条件、canvas内sublayer／canvas自身以外のlayer、既存UIView affine／convertPointを保持します。新framework・workflowを追加しません。

既存piece-rn-canvas-ios.mは、元Arabic完成PNGの保存後に同じText layerのphase0／最終小数phaseを透明scale1で観測します。既存direct-glyph oracle・元PNG・元8秒・valid・11fixture・assertionは変更せず、判定とlayer合成の1px差を原因のある段階へ切り分ける診断だけを追加します。旧129＋新46と全11描画の新source CI1回は未実施です。旧run39381252246は再試行しません。

STRUCTURE_MAP_DELTA_NONE。製品1・検証1・既存資料4、計6path。開始73f600db、API a536e50e、writerは華恋／GPT-6 Astra Pro／CHAT_PRO_OK。Supabase履歴は全10・Piece6適用済みをread-only再確認し、DB/API/runtime/deploy/署名/配布/main merge変更0です。正式renderer、同版saved、InputScreenの正式provider、通常保存→同owner GET／履歴は未完了。境界・検証結果のownerは入口§82、manifest ios_preview_v9_link_repair_20261020、weekly §5.6.10です。

#### 65.30.1 結果：リンク修復済み、native起動境界と実layer包含が残る

source972205c858ecfd3ab36f83e078c4d6c2c6a13ee7の6path全文読戻しとrun39392217445 attempt1の一度の観測を完了しました。iOS syntax/project/standalone linkとAndroid source compileは成功、JS915・実RN baseline5/5／補足3/3／raw3/3が成功。元11PNGは旧v9とバイト同一で、mixed420は4916.761542ms、あ420は2591.970250ms、Arabic72ptは192.152958msです。元8秒はcapture前までの既存report条件として維持します。

全体CIはcancelledです。native175件はmain／PASS／summaryの観測0で全件未検証。bootstatus Finished後、10分取消境界付近にsimctl -308 server diedがあり、installとlaunchのどちらで止まったか、エラーが原因か終了の結果かは未確定です。旧リンク不整合は解消しましたが、旧v8のbudget原因まで解明したことにはしません。

Arabicではdirect placed[374,601,707,676]に対し、同Text layer単独placedと完成PNGは[374,600,706,676]です。zero-phase localでも同方向の差が再現し、差がText layer描画経路ですでに発生することを確認しました。scale3／linearを観測しても個別因果は未分離で、opacity0の製品placed時点のbacking有効性も未確認です。このfixtureは実view／論理行／本文余白内ですが、全入力のstrict包含保証や正式採用は未成立です。

現在の最初の未完了は、既存native workflowのinstall／launch到達点の区別と175件完走、および既存placed ownerでの実layer包含保証です。具体的な未適用案は入口§82.5、lossless証拠はmanifest v93のios_preview_v9_link_repair_20261020へ固定しました。InputScreenのisSaveAdmitted供給、採用版saved再表示、通常初回保存→同owner GET／履歴は引き続き残っています。新route／DTO／admission／設定／DB apply／main mergeは0、結果反映は既存4資料のみ、STRUCTURE_MAP_DELTA_NONEです。

### 65.31 native install／launch境界の診断を再開（source時点）

10/20 18:22:22 JSTの再開指示と前回結果head21ad068／tree16bf672をfresh照合し、入口§82.5の3marker案を新しい限定単位として進めます。既存workflowのbootstatus正常帰還後／install正常帰還後／launch status採取後へHOST_STAGEだけを追加し、installとlaunchの未識別を解消します。前回run39392217445のcancel・全175未検証・STOPは履歴として保持します。

変更は既存workflow1＋既存資料4の5path、新file0、製品／test差分0、STRUCTURE_MAP_DELTA_NONEです。job10分・main後alarm90秒・旧97＋追加32＋v9追加46・比較式・元8秒を維持し、新sourceの既存push CIは一度のみ。workflow自身の変更によりRN canvasと両export依存compileも既存scopeで起動予定です。filter変更で回避しません。現在ownerはmanifest ios_preview_v9_native_stage_20261020、入口§83、weekly §5.6.11です。

華恋root／GPT-6 Astra Pro／CHAT_PRO_OKが単一writer。新CIはsource時点で未実施で、native175成功・v9採用には未換算。実layer包含・正式admission・採用版saved・InputScreen供給・通常保存→本人履歴は未完了です。DB／runtime／署名／配布／deploy／main merge変更0を保持します。

#### 65.31.1 結果：起動境界を通過、v9 testのWindow不整合を特定

source5fa54927477364af61dab989021d0f511d8c9994の5path全文読戻しと一度のCI39402186101 attempt1を確認しました。全体はfailure。install／launch／mainは到達し、旧97＋v5追加32の129個別PASSと両budget完了を観測しました。v9最初のfixtureのaddSubviewで、RCTTextView.windowが未mount時に(UIWindow *)selfを返すことに整合するisTrackingKeyboard未定義例外が発生。追加46件とV9／最終native summaryは未検証・欠落で、175完走は未成立です。元job10分・main後90秒・175条件は不変です。

JS915／Android sourceは成功。実RN11/11条件・元PNG11枚、元PNGの前回bytes一致11/11を記録しました。export Pods=success、Android=successで、今回は依存compileも実行対象です。物理端末の保存／共有や正式renderer採用へは換算しません。

現在の最小修復候補はtest .mm内でv9だけ実Windowを要求し、旧129のsynthetic windowとdetached rejectionを保つことです（入口§83.4、未適用）。次にopacity0時点の実layer包含、正式admission・採用版saved・InputScreen供給・通常保存→本人履歴が残ります。今回のprimaryはBLOCKER_NARROWED、v9未採用を維持します。現在ownerは入口§83.3〜83.6／本map§65.31.1／weekly§5.6.11.1／manifest v95です。新旧bundleで今回の元PNGを復元できる証拠参照を保存し、旧ownerは変更しません。結果4資料、追加source／test／workflow／CI／DB／runtime／deploy0、STRUCTURE_MAP_DELTA_NONEです。

### 65.32 Pieceモデル制限解除とv9テスト用Window修復（source時点）

Mashの2026-10-20明示決定でPiece残件のPro限定を解除し、Rule18 §0Aへ集約しました。品質・承認範囲・他中核の条件は維持します。入口§83.4の未適用案を、test .mmのclass extension/getter/v9Viewだけへ実装しました。旧129件は既定NOの旧式、v9追加46件だけ実UIWindowへ限定し、fixture・assertion・oracle・分母・期限・製品sourceは不変です。

現在ownerは入口§84、weekly §5.6.12、manifest v96。新sourceの一度の既存push CIはsource時点で未実行です。実layer包含・正式admission・通常保存は未完了、STRUCTURE_MAP_DELTA_NONE。root単一writer、PIECE_WORK_ALLOWED、API/DB/依存/deploy/main merge変更0。

#### 65.32.1 途中保存：v9全46を含むnative175件完走、CIは非成功

source9de5a87の13pathをGitHub全文照合。run39430845624でnative175 unique PASS／FAIL0、3summary、mainから39.800秒、launch0、検査step successを確認しました。前回のWindow例外は解消しています。一方job全体cancelled（10分4秒、理由未確定）を維持し、CI全体GREENへ変換しません。JS915・Android source success、export依存compileはscope skip。実RNは同じrunで継続中、途中のnative原物はmanifest v97へ保存しました。入口§84.2、weekly§5.6.12.1。実layer包含・正式admission・通常保存は未完了です。

#### 65.32.2 最終結果：native175完走・実RN11条件を確認、v9正式採用は未完了

同run39430845624 attempt1の実RN canvasはsuccess、11report/11PNGが揃い全既存条件成立。59local/placed組・preview7同token fit・Card8保存/export falseを確認。両420は最終reportまで5053.088/2370.564ms、Arabic179.209ms。PNG11枚は保存済み旧link-repair原物とbyte一致、今回のreportは新規です。全11一覧とArabic/420原寸を目視し、原物をmanifest v98へ可逆保存しました。

native175 unique PASS／FAIL0・検査step successとjob/CI全体cancelled（理由未確定）を区別。Window例外解消は限定TECHNICAL_CREDIT、正式採用/通常保存ではありません。次は既存実RN placed成功callbackのresolve直前に、opacity0の同Text/tag/token/配置の自然なlayer状態を読むことです。drawGlyphsと完成後layer診断の差、本文/branding境界・縮小経路・正式admissionが残ります。再CI/追加source変更0、currentは入口§84.2〜84.4／weekly§5.6.12.2／manifest v98、STRUCTURE_MAP_DELTA_NONE。

### 65.33 配置後の自然なText model-layer状態の観測（source時点）

前回§65.32.2/入口§84.4の次作業として、既存RN harnessのArabic placed成功callbackの先頭へmetadata-only観測を追加しました。geometry reader/resolveより前に公開contents・同じText/canvas/tag/token/配置・ancestor opacity・期限・読取前後identityを記録し、自然な状態を強制更新しません。nil/opaqueのどちらも画素は未観測です。既存wire/oracle/11fixture/assertion/175分母/元8秒/native90秒/job10分は維持します。

source時点の一度のCIは未実行。製品source・route・型・依存・API/DB/runtime/deploy/main merge変更0、STRUCTURE_MAP_DELTA_NONE。6既存path、root単一writer/PIECE_WORK_ALLOWED。current ownerはmanifest ios_preview_v9_placed_layer_20261021、入口§85、weekly§5.6.13。前回175/RN11結果は履歴として継承し、新成功へ流用しません。実画素包含・body/branding縮小・正式admission・採用版saved/InputScreen供給・通常保存→本人履歴は未完了です。

#### 65.33.1 結果：自然contentsはnonnull、元画素は未観測

source623662bの6path全文と変更集合を照合し、run39502473690 attempt1は27分59秒、全6job/CI success。JS915/native175 unique PASS・FAIL0/Android source/実RN11条件・PNG11が成立しました。export依存compileはscope skip。59組・preview7同token fit・Card8保存/export false・旧saved v3境界を維持。mixed420/あ420は5356.544/2790.863ms、Arabic181.273ms、capture前の元8秒内です。PNG11は旧原物とbyte一致、今回固有reportと全6jobログ・xcodebuild/xcresult原物をmanifest v100へ可逆保存しました。

Arabic72ptのplaced callbackでcanvas alpha/opacity0、Text opacity1、same Text/storage/layout/container/tag/canvas/token/frame、前後state一致、残期限7864.397ms、観測0.265ms。公開contentsはnonnull/class __NSCFType、scale3、needsDisplay/layout=falseです。CGImage型・画素は未確認、NOT_PERFORMEDを維持します。完成後layerとdirect wireの1px差は未解消です。

primary=BLOCKER_NARROWED、v9未採用・通常保存未完了。次の未実施案は同callbackで同layerを公開renderInContextにより外部RGBA contextへ写す診断（入口§85.3）。型推定・強制更新・wire採用・表示変更はせず、前後state/期限を照合し、未成立はそのまま保存します。別bitmap表示v10は新契約の比較案として保留し、自動採用しません。結果は既存5資料のみ、追加source/CI/DB/API/runtime/deploy/main0、STRUCTURE_MAP_DELTA_NONEです。


#### 65.34 配置直後layerの外部RGBA合成（2026-10-21、結果未実行）

入口§86／weekly§5.6.14／manifest v101。source parent 4c711ab5b0f759dedf2f21d1a9893668fd4a16e3の次として、既存harnessのArabic72pt・同placed callbackへ一回の外部renderInContext合成を追加。1536×512/RGBA8/sRGB/stride6144/pad160/scale1、同じ小数位相でraw原物とalpha境界、前後state/identity/期限を採取します。元wire・oracle・175分母・8秒/native90秒/job上限は保持。不成立はそのまま記録し、強制更新・別描画・再試行・正式admissionへ変換しません。

root単一writer/PIECE_WORK_ALLOWED、harness＋既存5資料の6path、製品/API/DB/依存/workflow/表示契約0、STRUCTURE_MAP_DELTA_NONE。新source CIは一度だけ、現時点未実行。前回結果の再利用を新成功へ数えず、実layer包含・v9正式採用・採用版saved/InputScreen供給・通常保存→本人履歴は未完了。原典直接読取によるContext fallbackと詳細scope/STOPは入口§86へ記録。


##### 65.34.1 途中保存：source1f168d19、native175・JS915成功

全6path読戻し一致。同じrun39509902845 attempt1でnative175 unique PASS/FAIL0・3summary/launch0・main約58.300秒、JS915成功。取得済み5job元ログはmanifest v102のinterim bundleに保存。実RN/配置直後raw画素・CI全体は進行中で未確認。入口§86.1/weekly§5.6.14.1、追加source・再CI・DB/deploy/main0。STRUCTURE_MAP_DELTA_NONE、正式採用・通常保存は未完了です。


##### 65.34.2 最終結果：同callback layer/完成PNGの境界一致、directだけ各1px過小

入口§86.2〜86.3/weekly§5.6.14.2/manifest v103。source1f168d19の一度のrun39509902845は20分59秒、全6job/CI success。JS915/native175 unique PASS/FAIL0/RN11条件成立、元PNG11は旧原物とbyte一致。mixed420/あ420は4437.769/2376.193ms、Arabic204.392ms。59組、preview7 same-token fit/全Card8保存export false・旧saved v3境界を保持しました。

Arabic72pt一件の配置直後raw RGBAを保存・独立走査。valid/前後同一・clean・残期限内、観測10.113ms。外部layer範囲[98.3905029296875,21.5,430.3905029296875,97.5]は完成後layerと元PNGのRGB差分に一致し、direct wireだけtop/right各1px狭いことを確認しました。物理画面/全画素/一般入力の保証へ拡張しません。原artifact65memberは同manifest final bundle54member＋immutable旧PNG11参照、全6jobログ等で復元できます。

BLOCKER_NARROWED、包含判定の修復・正式採用・通常保存は未完了。次は既存inspector/Cardで非clip意図描画と実layerを扱う修復設計を確定。union v3案は契約差があり未承認、native-scaleのclip残差も未解決のため正式採用へ使いません。metadata/raw採取は繰り返さず、詳細は入口§86.3。結果5資料のみ、追加source/再CI/API/DB/deploy/main0、STRUCTURE_MAP_DELTA_NONE。


#### 65.35 2026-10-21 — 実layer包含の修復仕様を確定（実装判断待ち）

入口§87／weekly§5.6.15／manifest v104。v2成功inkを変えない追加rejectだけではCardの配置・本文/branding論理高/余白・次fontを一体修復できないため、旧v2を保持する別preview containment.prototype.v1＋selected_line.v3を具体化。direct1、同paint native-scale非clip参照（実行時にclip参照と自然layerのalpha occupancy対応を検証、nativecell射影＋filter込みlogical合成）、自然layerの3成分unionを20fieldで渡す案です。nativegridはview0、local phase0→placed実小数位相、検証済みoverflowだけ既存次font、未準備/不一致/期限はunavailable。branding28/40/opacity0.8固定、branding自体の縮小は追加しません。

既存19path・元8秒/native90秒/4096・4Mpixel/provider32MiBを保持し同時保有32MiBをpreflight、新native20を旧175に追加予定。一度の既存CI、既存RN11＋cliptrap/opacity追加2条件と画像の可視差、旧版保存/export拒否を確認する具体条件は入口§87.2〜87.4。上流RN全文blob47632aa確認、全体地図/tree1909/materialized38原典照合。新ink/wire/profileだけRule18§11.3 LEVEL_3未承認、製品/test/workflow/CI効果0、資料5fileのみ。現v9未採用・正式renderer/通常保存/本人履歴未完了、STRUCTURE_MAP_DELTA_NONE・automatic_progression=false。旧metadata/raw診断の再実行は次作業にしません。


#### 65.36 2026-10-21 — 承認済み包含候補のsource実装

入口§88/weekly§5.6.16/manifest v105。Mashの「いいよ、進めて。」で§87新契約/19path/元8秒/一度CIを承認。旧v2/v9を保持し、containment.prototype.v1→selected_line.v3の20field/direct＋native非clip(実cell射影＋filter)＋自然layer unionをCard配置/論理高/余白/次fontへ接続しました。RN同paint共有/専用plain gate、nativegrid0、自然contents同一性、runtime clipped-reference全alpha occupancy照合、provider所有権とatomic32MiB、各stage2RAFと元期限を保持。fractional viewのclip参照は元boundsで同paintを直接clipしてからfilterへ通します。branding28/40/.8固定。通常表示やsaved/exportを新rendererへ変更しません。

JS元915＋18=933 PASS/FAIL0、14.436秒。旧native175＋新20=195、実RN元11＋synthetic cliptrap/branding2=13は未実行。新参照/fixtureに既存OS QuartzCoreをstandalone link明示、時間や外部依存増加0。次は一度の既存CIと原物/画像/期限の結果回収、未達は未採用STOP。STRUCTURE_MAP_DELTA_PRESENTは同RN Text内のprofile/計測契約/paint責務だけ、新file/API/DB0。正式採用・通常保存・本人履歴未完了、automatic_progression=false。


#### 65.36.1 途中結果：native195成功、実RN継続

入口§88.4／manifest v106。source9b0abded/treeb83d10e5の19path全文一致。CI39523761970 attempt1でJS933・native195unique（旧129＋v9 46＋新20）/FAIL0、main→summary41.425065秒・元90秒内。Android sourceと両export compileを含む5/6job成功、実RN13/PNG/元8秒は継続中・未確認。原ログ5jobを可逆保存、source/test/workflow追加編集と再CI0。正式採用・通常保存・本人履歴は未完了、automatic_progression=false。


#### 65.36.2 最終結果：RN test build失敗、13条件未検証

入口§88.5／manifest v107。source9b0abded、一度CI39523761970 attempt1はfailure。JS933・native195unique/FAIL0・旧90秒内41.425065秒と他3compile job成功。実RN test902行のXCTAssertEqualObjects内inline配列commaがmacro引数を分割しbuild exit65、13条件は全未検証、report/PNG0。元8秒/画素/fit成立は今回未確認。第2引数を丸括弧で囲む同一1行の最小修復案を入口へ記録したが未適用。source凍結/再実行0、未採用STOP、primary BLOCKER_NARROWED。全6job原ログ/唯一のRN xcodebuild.log/ZIP/metadataを可逆保存。正式renderer/採用saved/InputScreen正式供給/通常保存→本人履歴は未完了、automatic_progression=false。


### 65.37 2026-10-21 — 実RN test構文の最小修復、新source検証

入口§89／map§65.37／weekly§5.6.17／manifest v108。前回test902の第2引数全体を括弧で囲む1行だけ修復。今回のMash明示続行指示＋current next workを根拠とする新しい限定単位で、旧失敗/閉鎖は不変。cppの修正前3引数エラー→修正後2引数展開と独立read-only reviewを確認。新source一度CIはsource時点で未実行。JS933/native195/実RN13/全画像・元8秒/90秒の実結果を確認し、未達なら未採用STOP。正式採用/通常保存・本人再表示は未完了。STRUCTURE_MAP_DELTA_NONE、製品/fixture/workflow/API/DB/runtime/依存/deploy/main変更0、automatic_progression=false。


#### 65.37.1 途中結果：native195成功、実RN継続中

入口§89.3／manifest v109。source fbf9c233eef738329456780b9fd1b79b89a78134/tree ea8517feの全6pathをGitHub全文照合。一度CI39544012216 attempt1でJS933 PASS/FAIL0/SKIP0/15,862.724ms、native195個別/195unique/重複0/FAIL0・4summary一致・launch0。main04:32:01.205044Z→最終summary04:32:32.348149Z＝31.143105秒で元90秒内。Android source成功、export2jobはscope skipによるsuccessで依存compileを今回実行したとは扱わない。実RNは継続中、13条件/PNG/8秒は未確認。5job原ログ・run/job metadata・独立集計をmanifestへ可逆保存。source/test/workflow追加変更・再CI0、STRUCTURE_MAP_DELTA_NONE、正式採用/通常保存・本人履歴は未完了、automatic_progression=false。


#### 65.37.2 最終結果：build修復後、preview8はlocal拒否で未採用

入口§89.4／manifest v110。source fbf9c233、一度CI39544012216 attempt1はfailure（19分49秒）。test macro build停止は解消し全13reportへ到達。JS933/native195unique・FAIL0/31.143秒成功。旧saved1/raw3/controlled fault1は成立、PNG5。既存4PNGはbyte/全画素一致。新preview8はv3 local inspector/decoder拒否でplaced前に停止、具体guardは未確定。全13report<8秒でも420完成/採用の合格にはしない。全6jobログ/元13report/PNG5/解析をmanifest、55MBの元artifact全体も永続保存済み。次は同一失敗local操作のnative/decoder拒否を分ける最小診断（未実施）。primary BLOCKER_NARROWED、新候補未採用STOP、正式admission/saved reader/InputScreen正式供給/通常保存→本人履歴・実機は未完了。source/test/workflow追加変更・同source再実行0、結果5資料のみ、STRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


### 65.38 新preview local拒否のtest-only診断開始

入口§90／manifest v111。新依頼のLEVEL2 test-only原因診断。既存test3＋資料5の8path、製品source変更0。元native一回とdecoder一回のraw/reject/adapter結果を分離、CI隔離copyへ元59guardのTLS first-stageを注入しcallback同threadで照合。failed reportにも保存。全13fixture/assertion、元8秒/90秒、条件式/return/wire/draw/row/fontを維持。新source CI一回のみ、同source再実行0。現時点未実行、原因未確定、既存failure保持・新候補未採用。通常保存等は未完了、STRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


#### 65.38.1 最終結果：test-only拒否診断の原物確定

入口§90.2／manifest v112。source ae77b721、一度CI39548735598 attempt1はfailure。JS933/native195成功、実RN13条件到達。旧saved1/raw3/controlled fault1は成立しPNG5は前回原物とbyte/全RGBA画素一致。新preview8はnative拒否を再現し、7条件は原line488のalpha occupancy不一致（stage38）、quoteは原line260のPieceRasterPlan複合制約（stage15、具体operand未確定）へ分離。native65uniqueの対応は全件一致、37resolve/28reject。JS/adapterは30resolve/16reject/19pending、native成功後のadapter拒否0。元本文/13fixture/assertion/8秒/90秒と製品処理は不変。診断単位は未採用STOP、プレビュー修復・正式採用・通常保存は未完了。 次の未実施：自然layerと参照が同じ描画gridを使う根拠を整えて7条件の画素不一致を修復し、quoteは同一操作でPieceRasterPlanへ渡った寸法/scaleと拒否operandを確定する。元guard/8秒/90秒/4096辺/4Mpixel/32MiBを緩めず、新source一度CIで全13条件を検証する。今回この修復・追加観測・追加CIは未実施。 診断単位は未採用STOP、STRUCTURE_MAP_DELTA_NONE、正式採用・通常保存未完了、automatic_progression=false。


### 65.39 自然drawRectの実gridに参照を合わせる修復

入口§91／manifest v113。自然drawRectの実bitmap/CTM6値/clip/source snapshotへ既存v3参照を束縛。自然格子位相と元bitmap→bounds写像を再現、clipped実寸と元全alpha一致guardを維持。旧grid0仮定の内部修復。quoteは同呼出しの拒否operandをtest-onlyで記録。既存製品2/検査4/資料5の11path、全13fixture/XCTest判定/195分母/元8秒/90秒/4096/4M/32MiBは不変。JS933成功、実iOSは新source一度CIで未確認。root単一writer、3独立read-only review。正式renderer/通常保存/本人履歴・実機未完了、STRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


#### 65.39.1 途中checkpoint：新v3 native正常local未成立

入口§91.3／manifest v114。source dfd656c7、11path読戻し一致。一度CI39555207737 attempt1、JS933/旧native175/iOS・Android source/両export compile成功。新v3は10PASS/10FAIL、成功local共通経路が未成立で原因未確定。拒否10成功を個別fault到達へ換算しない。native main→summary29.414833秒/launch0。実RN13/PNG/8秒/quote operandは継続中・未確認、元5job原ログを可逆保存。source追加変更/同source再実行0、新候補未採用、正式admission/通常保存未完了、automatic_progression=false。


#### 65.39.2 最終結果：自然contextのbitmap前提不成立、未採用STOP

入口§91.4／manifest v115。一度CI39555207737 attempt1はfailure（source dfd656c7）。JS933/旧native175/実compile成功、新v3 10PASS/10FAIL、native計185unique PASS/10FAIL。実RN保存JSON8件＝保存済み1 native_checked＋新preview7 unavailable。56境界は全新stage20でraster未到達。自然context照会0/0からnil snapshot→stage20の因果をrawspaces tag827で確認し、CGBitmap前提不成立を確定（自然backing0pxとはしない）。全56件の自然contextは未保存。quote旧stage15/旧7alpha不一致は未解決。9件目rawspacesはlog/PNGのみ、非有限frameとJSON欠落は観測、JSONエラー/90秒timeoutの直接因果は未記録。後続4条件未到達、13完遂とはしない。PNG2件は前回byte/全RGBA一致。全6job原ログ/2PNG/元JSON/xcresult等13memberをmanifestへ可逆保存、GitHub ZIP原物971memberもSHA256照合・保全。候補は未採用STOP、PRIMARY_OUTCOME=BLOCKER_NARROWED、正式admission/通常保存未完了。source追加編集/同source再実行0、STRUCTURE_MAP_DELTA_NONE。次はbitmap前提を除く実grid候補成立確認と既存harnessの非有限値記録修復（未実施、元guard/分母/期限/資源維持）。


CURRENT_RULES R10.2の「同じblocker familyで2回連続STOP」に従い、DETOUR_RISK_STOPとして追加開発・再試行を停止します。本来の完了条件は元13条件の本文画像を成立させることです。今回増えた証拠はbitmap前提不成立と記録欠落の範囲だけで、商品品質creditは増えていません。次の推奨経路exact1は、元の全画素guardを維持した製品grid直接修復と既存harnessの欠落修復を一体の最小作業へ戻すこと（未実施）。追加helper/診断family/恒久checkerを挟まず、同じ失敗sourceを再実行しません。


#### 65.40 本文画像の直接修復：公開CGImage寸法と既存記録欠落修復

入口§92／manifest v116。今回のMash継続指示＋Rule18 LEVEL2で、§91.4の製品grid直接修復と既存harness記録修復を同一単位で実装。自然contextのbitmap仮定を除き、CTM/clip/source保持＋同じclean contentsのCFtype確認後CGImage実寸を使用、grid/contents/寸法を同一性へ束縛。未知type拒否、元全alpha比較/wire20/13条件/native195/8秒90秒/資源不変。非有限frameは既存PieceFiniteでnull/invalid、JSON/atomic保存失敗・例外記録とcallback完了を維持し二重reportを防ぐ。元assertion111行順序不変＋保存確認1件。5source＋5docs、新file/依存/workflow/API/DB/deploy/main0。JS933成功11,918.940381ms、最初のcompiler参照不足は既存5.2.2のNODE_PATH設定へ修復。patch/observer65字句復元/独立review2成功は実RN成功ではない。新source一度CIは未実行、旧7alpha不一致/quote制約・正式admission/通常保存は未解決。失敗sourceの再実行0、追加helper/診断family0、STRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


#### 65.40.1 途中結果：新v3 10FAIL、原物確認継続

入口§92.1／manifest v117。source14a1286e6265a1194ad83873693afd9cf6680e24/tree9edc6fc27e56e1a5e06f04064263ad98153de0ec、全10path remote全文一致。一度CI39565918631 attempt1でJS933と旧native175成功、新v3 20は10PASS/10FAIL、計185unique PASS/10FAIL。成功想定8＋成功localを前提とする2が未成立。拒否想定10成功を各fault到達証明へ換算しない。iOSsource/RNpatch/Androidsource/Androidexport実compile成功。standaloneは具体拒否位置/contents型未記録で、非CGImageが原因とはまだ確定しない。実RN13/元PNG/画素比較/quote旧制約は同run継続中・未確認。完了4jobのdecoded原ログ/metadata/集計をmanifestへ可逆保存。今回も候補未採用、source/test/workflow追加変更・同source再実行0、正式admission/通常保存/実機は未完了、STRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


#### 65.40.2 最終結果：記録欠落修復、CGImage前提は実RN不成立

入口§92.2／manifest v118。source14a1286e、一度CI39565918631 attempt1はfailure（21分31秒）。JS933/旧native175/実compile成功、新v3 10PASS/10FAIL、native計185unique PASS/10FAIL・43.604826秒。診断は元13names同順/重複0/strict JSON保存へ修復、null4値＋invalidを記録、保存エラー/90秒expectation timeout失敗なし。新preview8 unavailable、保存済み1のみnative_checked、raw3＋trap measurement_unavailableで製品未合格。62native拒否＝snapshot複合guard6件(stage20、項目未識別)＋非CGImage contents56件(stage23、実型未記録)。寸法/raster/alphaへ未到達、quote4件もstage23、旧alpha7/quote制約は未解決。5PNGは前回byte/全RGBA一致。保存済みは本文5行＋branding1Text＝6Text（旧91.4本文6行の誤記訂正）。全6job原ログ/元JSON/xcresult/5PNG等17memberと元ZIP1010memberを保全。候補未採用DETOUR_RISK_STOP、次はCGImage前提を除く実grid/忠実性比較の直接設計（未実施、元guard/資源/分母/期限維持）。source追加変更/同source再実行0、正式admission/通常保存未完了、STRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


#### 65.41 2026-10-22 — backing実寸依存を除く別候補の比較契約案（未実装）

入口§93／manifest v119。§92.2の次作業である直接修復設計を進め、opaque自然contentsの実寸取得を前提にしない別preview containment.prototype.v2／selected_line.v4案を具体化した。自然RN Textは維持し、Bを観測CTM由来の独立S倍意図描画＋公開filter参照、Cを自然layer実合成と分離。A/B/C厳密unionを維持する一方、忠実性比較をnativeSから出力logical1の全alpha占有一致へ変える。自然backingの非clip写像同値性・nativeSと同じ検出感度は保証しない。旧v3/containment.v1は保持し、新しい品質／comparator差分としてRule18§11.3 LEVEL3の判断前に実装しない。

新候補profileは旧175＋別V4 20＝195。旧V3 20本体/期待値/10FAIL原物を保存し、このprofileでは旧V3 20未実行と明記する。分母不変・旧失敗修復済みとは呼ばず、workflow/test選択変更も承認差分。元13条件、8秒/90秒、4096/4Mpixel/同時保有32MiB、source/token、本文/段落/font順は維持。snapshot6は原因未確定のまま同じ自然draw前後の対応を確認し、不一致は拒否。新source一度CI/未達STOP、追加診断CI/同source再実行0。既存20path（製品6/検査8/workflow1/資料5）、新tracked file0、通常保存/正式admissionへの自動進行0。詳細な式・境界・未保証・検証計画は入口§93。

今回実施は資料5fileのみ、製品/test/workflow変更・新CI・DB書込み0。Supabase project一覧readでACTIVE_HEALTHY。旧run39565918631のfailure/旧v3 10FAIL/未採用DETOUR_RISK_STOPを維持。候補未承認、STRUCTURE_MAP_DELTA_NONE、formal_admission/product_acceptance/normal_save_reopen_complete/can_save/can_export/automatic_progression=false。通常保存→本人履歴/詳細は未完了。


#### 65.42 2026-10-22 — 承認済みlogical1比較v4を実装（CI前）

入口§94／manifest v120。Mash「進めていいよ。」により§93の比較grid/B意味/新profile195/20pathと一度CIを実装。新preview containment.prototype.v2→JS V4閉schema/原8秒wall+performance→native inspectSelectedLineV4→観測CTM q格子の独立B/自然layer C/所有A→logical1全alpha占有比較→厳密union→同token最終fitという別候補の責務を既存owner内に追加した。旧v2/v9/saved/V3 helpers/decoder/bridge/20期待は保持。bitmap表示への置換なし。snapshotは別before/after観測と12bit stable mask、V4全live providerは共有32MiBへ予約する。Aの所有context化は旧Aとのlocal/placed全positive同値をCIで確認する。

新profileは旧175＋新V4 20、旧V3 20は明示未実行。元13入力/names/旧savedを保持。local JS949（旧933+新16）全成功、RN patch exact dry-run/bash/YAML/Python構文・104markerの全文復元成功。UIKit compile/画像/13条件/8秒実成立は未確認。一度CIのsourceを反映して全20fileを読戻した後、その一回の結果だけを記録する。未達は候補未採用STOP、結果後source追加修正/同source再実行なし。

STRUCTURE_MAP_DELTA_PRESENT（既存owner内の別候補/独立比較座標/source観測/期限責務を反映）。API/DB/依存/本番/署名/配布/deploy/main0。formal_admission/product_acceptance/normal_save_reopen_complete/can_save/can_export/automatic_progression=false。P-W1通常保存→本人詳細/履歴、P-W2画像保存/共有、P-W3実機受入れは未完了。


##### 65.42.1 source照合と一度CI開始（2026-10-22）

入口§94.4／manifest v121。source87335f4f/tree8846d921の全20path全文一致を確認、一度CI39683393855 attempt1実行中。source/test/workflow固定・追加変更/同source再実行0。JS949はlocalのみ、native新195/実RN13/画像/期限の結果は未確定。候補未採用、通常保存/正式admissionは未完了、automatic_progression=false。STRUCTURE_MAP_DELTA_NONE（今回checkpointは結果資料5fileだけ）。


##### 65.42.2 途中：新V4 1PASS/19FAIL、実RN継続

入口§94.5／manifest v122。同source87335f4f、一度CI39683393855 attempt1でJS949/Android source/Android export実compile成功。iOS syntax/patch成功、旧native175成功、新V4 1PASS/19FAIL（正常controlを含む）、計176unique PASS/19FAIL・重複0・旧V3 20未実行。main→summary42.039325秒/元90秒内。standalone拒否stageは未記録で原因を推定しない。実RN13/PNGとiOS exportは継続中、完了4job原ログを保存。新候補未採用、source/test/workflow固定/追加変更/同source再実行0、通常保存/正式admission未完了、automatic_progression=false。今回結果5資料のみ、STRUCTURE_MAP_DELTA_NONE。


##### 65.42.3 最終：実装＋一度CI完了、logical1新候補未採用STOP

入口§94.6／manifest v123。同source87335f4fの唯一のCI39683393855 attempt1は全6job終了/failure。JS949・旧native175・Android source・export Android4library/Pods4library実compile成功。新V4は1PASS/19FAIL、計195unique＝176PASS/19FAIL、旧V3 20明示未実行。native main→summary42.039325秒/元90秒内。実RN13元names/順序/入力を保存したが、新preview8はunavailable/完成PNG0/fit0、旧saved1だけnative_checked、raw4はmeasurement_unavailable。Card9すべて保存/export/fitfalse。raw4のbody_preserved=falseは既存catchflagで、native Text元本文一致を別確認済み。

native原境界62local拒否の61件はstage83の全logical1占有不一致、quote80ptの1件は3481×1285＝4,473,085画素/元4M超過（stage15/mask256、辺4096/32MiB超過ではない）。全62snapshot記録は一致。比較の差座標/alpha/geometry operand未記録で根因は未確定、standalone19FAILへ同原因を一括流用しない。早い拒否を8秒/420/最終fit成功へ換算しない。原PNG5は前回とbytes/全RGBA一致しroot目視済み、旧saved/raw表示を新候補成功に加算しない。全6元ログ・元13report/PNG5・stage map・xcresult root・独立レビュー・全archive member台帳をmanifestへ可逆保存、完全xcresultを含む原ZIP59,523,256byte/1020member/SHA256一致も保存済み。

承認された実装/一度CIの単位は完了、validation_success=false/unadopted=true/DETOUR_RISK_STOPを維持。source/test/workflow固定、追加修正/同source再実行/追加CI0。次の未完exact1は既存logical1参照合成と自然layerの対応を直接修復する具体案の設計（案未成立、未実装・未実行）。正式admission/通常保存→同owner再表示/写真保存共有/実機受入れと10/22保存目標は未完了。今回結果5資料のみSTRUCTURE_MAP_DELTA_NONE、商品品質credit0、automatic_progression=false。


##### 65.43 出力logical1比較の直接修復を再解析、限定診断案は未承認

入口§95／manifest v124。current head e4107a28・source87335f4fの旧failure/未採用/DETOUR_RISK_STOPは維持。q/CTM式は整合し、Y符号/反転の確定修復は見つからない。自然/参照contents方向・CGImage補間の対応と、first mismatch cell/双方占有/両scan範囲/geometryが未照合。これらを原因と断定せず、製品修復0。

既存runner1だけにtest-only scalar観測を補う未適用案を準備。新描画/scan/pixel buffer/wait0、TLS≤1KiB、元guard104/reset3/比較式/NOと製品全文逆射影・runner後半一致を局所確認、ObjC++/CIは未実行。提案bytes/patch/レビューを既存manifestへ可逆保存。旧§93の診断専用CI追加禁止とR1.5の単独診断unit禁止に対する今回限り例外がMash判断であり、既存LEVEL2として自律実行しない。承認後は新test commitの既存CI一回のみ、元13入力/195期待/全上限を維持し、原物保存後停止。原因特定/修復/採用の保証なし。旧counter1と新counter0を分け、同SHA再実行違反が起きたとは扱わない。

今回は資料4fileのみ、source/test/workflow/CI0、STRUCTURE_MAP_DELTA_NONE（実構造不変、pending判断案内のみ）。PRIMARY_OUTCOME=ADMINISTRATIVE_ONLY・商品品質credit0。P-W1通常保存/本人再表示、P-W2保存共有、P-W3実機と10/22保存目標は未完了、automatic_progression=false。


##### 65.44 Mash承認済みoperand観測を適用、新test source準備

入口§96／manifest v125。Mashが§95の原因調査限定・記録追加＋CI一回と、診断専用CI/R1.5単独診断の今回限り例外を明示承認。旧counter1/failureを保持し、新counterは別管理する。承認runner19,974byte/SHA07700096…/blob2e2f952…を保存bundleから一致確認して適用、元nativeSHA6250785…/製品/patch/fixture/workflow/期待195/元13入力/全上限は不変更。test-only参照観測1＋first mismatch観測1、104guard/3resetと元比較/NO/paint/scan/buffer維持。

新sourceの既存push CI一回だけ、compile/infra/記録不足でも再実行0。旧62call/61stage83を分母へ固定せず、同call identity/整数indices/alpha-bit不一致/有限geometryを実数で判定する。全job元ログ・元report/画像/map/原物保存後停止し、製品修復・次CIへ自動進行しない。現在CI未実行、観測取得・UIKit成功は未確認。runner1＋資料4の計5path、新tracked0、STRUCTURE_MAP_DELTA_NONE。商品品質credit0、P-W1通常保存/本人再表示は未完了、automatic_progression=false。


##### 65.44.1 承認source全文照合、一度CI開始

入口§96.3／manifest v126。source a79773bd/tree0b6d7acaの承認5path全remote全文一致。診断CI39692007906 attempt1は10/22 08:13:35 JST開始、新counter1/上限1、rerun0。旧run39683393855 counter1/failureは保持。全6jobと同call operand/元13report/画像は実行中・未確定。既存phase6 guard run39692007783は別のcontract-guards 1job。以後コード固定、結果回収・原物保存だけを続け、製品修復/再CI/採用へ自動進行しない。checkpoint資料4のみSTRUCTURE_MAP_DELTA_NONE、商品品質credit0、P-W1通常保存/本人再表示未完了。


##### 65.44.2 途中：5job完了、単体新V4は1PASS/19FAIL

入口§96.4／manifest v127。同CI39692007906 attempt1、JS949PASS/Android source成功。iOS compile成功、旧native175PASS＋新V4 1PASS/19FAIL＝195unique、旧V3 20明示未実行、37.68472秒/90秒内。単体19FAIL原因は今回operand未取得のため未確定。export2job successはpath条件skipであり、4library実compile/Pod解決を今回成功扱いしない。既存guard1job success。元5job＋guardログ/metadata/native集計を可逆保存。実RN canvas/元13report/画像/operandは実行中。source固定、新counter1/上限1・rerun0、資料4fileだけSTRUCTURE_MAP_DELTA_NONE、商品品質credit0、通常保存/本人再表示未完了。


##### 65.44.3 最終：原因調査＋CI一回終了、operand61件成立、製品失敗STOP

入口§96.5／manifest v128。承認source a79773bdの唯一CI39692007906 attempt1は全6job終了/failure。JS949/旧native175/Android source成功、新V4 1PASS/19FAIL、旧V3 20明示未実行。export2jobはnative工程skipで新compile証拠なし。実RN元13names/順序/入力保持、新preview8 unavailable/PNG0/fit0、旧saved1 native_checked、raw4 measurement_unavailable。原PNG5は前回bytes/全RGBA一致・root目視済み。

実境界62local拒否中stage83の61件は同call scalar全valid。最初の差は全61でactual alpha1〜9>0/参照非占有。自然bbox topは参照−1cell、heightは59件+2/2件+1、全bbox包含だが全mask包含は未証明。両contentsAreFlipped=true/geometryFlipped=false、scale3/opacity一致、q/CTM式残差0。反転flag不一致や一律Y移動だけで説明する根拠はなく、参照補間falseの因果/自然backing処理は未確定。残1件はquote80pt stage15、4,473,085pixel/4M超過、比較未到達。閾値/上限/期待値/期限の緩和0。

全6元ログ＋guard1job元ログ、元report/PNG/map/xcresult root/全archive台帳/独立レビュー等を可逆保存。完全原ZIP58,482,322byte/994memberもSHA256一致で保存済み。旧run大bundleは全文照合済み固定98b0e3f0の同pointerへ保持。observation_success=trueと元CI/product failureを分離。原因調査の承認単位完了、新counter1/上限1・rerun0・source追加修正0、資料4のみSTRUCTURE_MAP_DELTA_NONE。BLOCKER_NARROWED・商品品質credit0、通常保存/本人再表示と10/22目標未完。直接修復案未成立・未実装、追加修復/CI/診断familyへ自動進行せず停止。


##### 65.45 V4参照の補間指定を揃える直接修復候補（未適用）

入口§97/manifest v129。旧§96の一回診断結果/失敗/counter1を保持し、新しい続行指示から直接修復候補を作成。native helperの補間引数を既定falseにしV4二参照だけtrue、旧V3はfalseを維持する。実測61件の薄い輪郭差と整合する修復仮説で、原因確定/修復済みではない。自然Text/backing非読取・全alpha>0完全一致/union/入力/195期待/元全上限を維持する。filter後Bによりfont/配置が変わり得る。quote80pt4M拒否と単体19FAILの未特定原因は残る。

候補source全文96,744byte/SHA f3dadd39…、runnerはhash pin一箇所だけの19,974byte/SHA d71f0677…、patch/局所確認/補助reviewをmanifestへ可逆保存。bash/Python/build注釈逆射影/104guard全式順序/3resetを確認、ObjC++/UIKit/CI未実行。旧診断承認を新source修復/次CIへ流用せず、Rule18§11.3と入口§96の消費済み単回停止境界に基づき、候補適用＋新sourceの既存CI一回を具体判断待ちとする。新診断family/条件緩和は提案しない。承認後scopeはnative1/runner1/資料4の計6path、新tracked0、rerun0、結果保存後停止。

今回資料4fileのみ、tracked製品/test/workflow/CI/DB/API0。STRUCTURE_MAP_DELTA_NONE、ADMINISTRATIVE_ONLY、商品品質credit0。P-W1通常保存/同owner再表示・P-W2共有・P-W3実機/10月管理点は未達のまま、formal_admission/can_save/can_export/automatic_progression=false。


##### 65.46 承認済みV4参照補間修復を適用、新source準備

入口§98/manifest v130。Mashが§97の具体候補適用＋新source一度CIを明示承認。開始c79c06aa、API a536e50e、fresh98file/blobとbundle6member一致を確認し、承認native f3dadd39…/96,744byte、runner d71f0677…/19,974byteをそのまま適用。V4二参照だけ補間true、V3false、runnerはnative hash pinだけ。全alpha>0占有比較/195期待/元13条件/全上限は維持する。

新sourceの既存CIを一回だけ、rerun0・結果後追加修正0。現在CI未実行、ObjC++/UIKit/画像/fit未確認、quote4M拒否と単体19FAILの個別原因未特定は残る。旧診断counter1/failureを保持。承認6path（native1/runner1/資料4）、新tracked0、workflow/test/fixture/DB/API0、STRUCTURE_MAP_DELTA_NONE。正式admission/通常保存/同owner再表示/画像保存共有/実機未完、商品品質credit0、automatic_progression=false。


##### 65.46.1 承認source全6fileを照合、一度CI開始

入口§98.3/manifest v131。承認source66be9cbe/tree f9dddc8aの全6file remote全文一致、changed paths一致。一度CI39704913859 attempt1は10/22 10:18:28 JST開始、新counter1/上限1・rerun0。旧失敗counter不変。全6jobの最終結果/元13report/画像/alpha対応は未確定。source/test/workflow固定、checkpoint資料4fileのみSTRUCTURE_MAP_DELTA_NONE、商品品質credit0、通常保存/本人再表示未完。


##### 65.46.2 途中：旧native175成功、新V4は1成功/19失敗

入口§98.4/manifest v132。唯一CI39704913859 attempt1でJS949/Android source/旧native175成功。新V4 1PASS/19FAIL（計195unique）、旧V3 20明示未実行、iOS compile成功。export2jobは主要native工程skipで新compile証拠なし。5job＋既存guard原logs/metadata/集計を可逆保存。実RN13/画像/alpha比較/fitは同run継続中。source固定、counter1/上限1・rerun0・追加修正0、資料4fileだけSTRUCTURE_MAP_DELTA_NONE、商品品質credit0、通常保存未完。


##### 65.46.2.1 途中記録の読戻し容量を縮小、原物保持

入口§98.4.1/manifest v133。途中manifest8,388,394byteが全文取得Transport closed二回のため、旧runの既照合raw bundleだけを固定c79c06aa/blob542f7267同pointerへ保持し、今回5job＋guard原logsは直接内包する。checkpoint内bundle重複を同manifest pointerへ整理。旧/新原物のbytes/hashは不変、source/runner/CI追加0。実RNは同run継続中。


##### 65.46.3 最終：承認修復＋一度CI完了、補間有効でも占有不一致、未採用STOP

入口§98.5/manifest v134。承認source66be9cbeの唯一CI39704913859 attempt1は全6job終了/failure。JS949/旧native175/Android source成功、新V4 1PASS/19FAIL、旧V3 20未実行。export2job主要native工程skip。実RN13件の新preview8は全unavailable/PNG0/fit0、旧saved1のみnative_checked、raw3+trap1はmeasurement_unavailable。stage83の61件すべてで補間trueと不一致を実測し、初差はactual0/ref有52・actual有/ref無9へ変化。27件はbbox同一でもmask不一致、単純な補間flag変更では修復できない。quote4M拒否継続。全6＋guard元logs/元report/PNG/map/xcresult JSON/台帳/解析を可逆保存、完全原ZIP55,728,124byte/998memberもdigest一致で保存済み。新counter1/上限1・rerun0・追加修正0。BLOCKER_NARROWEDは試した単一修正の不足確認だけ、商品品質credit0。候補未採用/DETOUR_RISK_STOP、通常保存/本人再表示/実機未完、資料4fileのみSTRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


##### 65.47 2026-10-22 — 同一bitmap表示への方式判断案（未実装）

入口§99／manifest v135に新方式の具体判断案を保存。現証拠から座標/clip/CG stateの一意な修復は確定できず、推測flag/追加診断CIを止める。推奨は新iOS piece.rn_bitmap_preview.prototype.v1：最終logical1の透明text/branding bitmapを検査し、同じ不変CGImageをnative viewへ直接表示する。旧自然Text/nativeS参照と同じ品質・契約とは認定せず、見え方/比較方法変更はRule18§11.3 LEVEL3の判断対象。小数位相一回/整数移植/透明段階の全画素保持/同image layer全cell一致、元8秒/90秒/4096辺/4Mpixel/32MiBを固定。既存18path限定の製品実装＋一度CIが候補（未承認、今回source/CI0）。旧195期待/RN13を維持して新group8画像＋raw3＋host拒否を別評価し、未達は一回で未採用STOP。後日再表示は保存text/recipe/renderer版から再構築、各transaction内で画像同一；PNG永続化/API/DB追加なし。正式admission/通常保存/本人再表示/写真共有/実機受入れ未完、商品credit0、DETOUR_RISK_STOP/automatic_progression=false。


##### 65.48 承認済みbitmap実装の途中保存

Mashが入口§99の新bitmap方式・18path限定実装・新source CI一回を明示承認。入口§100/manifest v136に実装途中の14 source/test全文をlossless bundleで保持した。native所有image/view・decoder・B9/Card接続を実装中、関連旧JS362 PASS。新group追加/実iOS compile/画像は未確認、CI0/上限1。active remote sourceは未変更、WIP未採用。次は付随検査確定→許可source反映と一度CI→元画像/結果確認。元上限・旧195/RN13・正式admission/通常保存/共有/実機未完を保持する。


##### 65.49 bitmap実装確定と責務地図

入口§101／manifest v137。承認済みbitmap方式の製品5＋付随test9を確定し、既存push CI一回へ進む。STRUCTURE_MAP_DELTA_PRESENT、既存native file内に所有bitmap/layer/view/manager、JS renderer/Cardへ新profileの非表示測定Text→同CGImage表示→全cell検査と失効を接続。新file0。旧native195・旧RN13保持、新native44期待／別RN12。local既存CI対象957 PASS、JSX parse0、pin/104guard/旧fixture同一を確認。実iOS成功は未確認、CI0/上限1。正式admission/保存/export/通常保存再表示は未完、未達時STOP。


##### 65.50 bitmap新source CI一回を開始

新source15b0a62a・許可18blob全文とchanged setをreadback一致確認。既存CI39717661329 attempt1起動、bitmap単位1/上限1消費。source固定、結果/全新画像回収中。成功未主張、未達なら未採用STOP、追加CI不可。正式admission/保存/export false。


##### 65.51 一度CI途中結果：JS957成功／新native group開始時例外

source15b0a62a/CI39717661329 attempt1継続。JS957 PASS、iOS source/standalone compile成功。旧native129+V946成功、V4既知19FAIL。新bitmap groupは最初のaddSubview時RCTTextView isTrackingKeyboard例外、新44判定は未実行。実RN/画像待ち。CI1/上限1、修正/再CIなし、未採用を保持。


##### 65.52 bitmap一度CI完了：新実RN12成立／native44未検証で未採用STOP

入口§104／manifest v140。source15b0a62aの一度CI39717661329はfailure、1/上限1で閉じた。限定TECHNICAL_CREDIT：新実RN12（preview8＋raw3＋crop期待拒否1）成立、新22PNG、420は6.719/3.903秒、全cell/fit/本文保持。新standalone44は製品描画前のfake-window fixture例外で未検証。旧native195は176/19、旧RN13と5PNGは前回同じ。原ZIP63,808,871B/1071membersを保持、画像目視と独立照合を記録。未採用STOP、正式admission/保存/export/実機未完、source修正/追加CI0。

## 65.53. 2026-10-22 — 新bitmap native44のWindow前提修復候補（未適用）

入口§105／weekly§5.6.33／manifest v141。前回新RN12条件と両420の元8秒内は再確認、native44は製品描画前の検証用RCTTextView.windowがselfをUIWindow*として返すmount区間で例外。既存test fileの新group内4地点だけ、addSubview前にfixtureRequiresRealWindow=YESを設定する候補を準備した。Unicode/fault/overlap/fractionalすべてを含み、旧group/製品source/全判定/期限/資源は維持。四代入の逆射影で元全文一致、read-only独立review指摘なし。UIKitでの修復成功は未検証。

今回記録4fileだけ、active source/CI0。消費済み§99一回の再利用はRule18§11.3で禁止されるため、新5path単位（test1＋結果資料4）と既存CI一回はMash判断待ち。旧native195/旧V3別20未実行・旧RN群を保持、新44/44とRN12条件を別評価。旧失敗が残ればCI全体failure。未達時の追加修正/再CI/自動採用は0。STRUCTURE_MAP_DELTA_NONE、正式admission/通常保存→本人履歴・詳細/共有/実機は未完、商品credit0。候補全文復元patchとbase/candidate台帳はmanifestのios_bitmap_native_window_repair_proposal_20261022。詳細と承認理由は入口§105。


## 65.54. 2026-10-22 — 承認済み新bitmap native fixture Window修復を適用

入口§106／weekly§5.6.34／manifest v142。Mashが§105の四地点修復＋新source既存CI一回を明示承認。既存testのrunBitmapChecks内だけ、Unicode/fault/overlap second/fractional mount前にfixtureRequiresRealWindow=YESを設定した。候補blob a63e6a46e1b7554e4b0033c8c31a47988b1872f3のbytesを適用し、旧group/全判定/分母/製品/runner/workflow/元8秒90秒/資源は維持。read-only独立review指摘なし。新source pushによる既存CI一回、結果後追加修正/再CI0。現在結果未確認、新44/新RN12を旧失敗と別記録する。STRUCTURE_MAP_DELTA_NONE、正式admission/通常保存→本人履歴詳細/共有/実機は未完、automatic_progression=false。


### 65.54.1 Window修復sourceと一度CIを固定

入口§107／weekly§5.6.34.1／manifest v143。承認source c43a8ae6の全5path全文と変更集合一致を確認。一度CI39727150432 attempt1開始、新counter1/上限1。旧counter/failure維持、source固定・追加修正/再CI0。新44/RN12結果は未確定、正式admission/通常保存/本人再表示未完。今回checkpoint資料4のみSTRUCTURE_MAP_DELTA_NONE。


### 65.54.2 途中：新native44/44、実RNは継続中

入口§108／weekly§5.6.34.2／manifest v144。source c43a8ae6の一度CI39727150432でWindow例外が解消、新bitmap個別44/44・重複0、約36.506秒/元90秒内。旧175成功＋V4 1PASS/19FAIL、計239unique＝220PASS/19FAIL、旧V3別20未実行。native jobは旧失敗によりfailure。JS957/Android source成功。新RN12/画像/両420は同run継続中・未確定。原5job logs等を可逆保存、source固定・再CI/追加修復0。正式admission/通常保存未完、結果4資料のみSTRUCTURE_MAP_DELTA_NONE。


### 65.54.3 最終：新44/44・RN12成立、正式採用/保存は未完

入口§109／weekly§5.6.34.3／manifest v145。source c43a8ae6の唯一CI39727150432 attempt1全6job完了/failure。Window例外は解消、新bitmap個別44全成功/欠落重複0、main→summary36.505744秒。旧175成功＋V4 1PASS19FAIL、native計239unique/220PASS19FAIL、旧V3別20未実行。JS957/Androidsource/iOS compile成功。新RN12全source条件成立、preview8/raw3/crop失効1、両420は3880.234417/2360.958ms・36pt・元8秒内。新22＋旧5の全27PNGは前回byte/RGBA一致。XCTest2method/失敗1、59 failure summaryは全て旧method。旧失敗を新成功へ相殺しない。

原ZIP65,532,011byte/1073memberはdigest照合・全文保存済、全6logs/元JSON/独立監査/PNG台帳等18memberをmanifestへ可逆保存。限定TECHNICAL_CREDIT、bounded_work_complete/validation_success=true、product_credit0。source追加修復/再CI0、結果4資料のみSTRUCTURE_MAP_DELTA_NONE。正式admission/採用版saved profile→InputScreen正式保存条件/同preview fit→既存保存API→本人履歴詳細と、共有/実機は未完。今回単位終了、automatic_progression=false。


## 65.55. 2026-10-22 — 明示iOS bitmap版の保存接続source準備

入口§110／weekly§5.6.35。新外部版 `piece.rn_bitmap_renderer.ios.v1` を、検証済み内部profile `piece.rn_bitmap_preview.prototype.v1` へ明示対応させる。`pieceLayout.js` はpreview/savedの別identity keyと同じbitmap再構築を担当し、savedへpreview期限/tokenを作らない。旧v3/旧prototype/未知版の境界を維持する。`pieceRenderer.js` の純粋predicateをInputScreen→既存hostへ供給し、host/controllerのowner/flag/quota/同mount-token fitと保存直前再確認は変えない。

Card構築・最終adoptionは元8秒、preview fitも元8秒。新明示版savedだけ完成時に構築timerを解除し、同じimmutable画像を8秒後も保持する。期限外完了救済/再起算0、saved fit発行0、画像構成/window/source変化の失効とprovider共有budgetは維持。新版exportは閉じ、旧export3を保つ。native/API/DB/env/flag/deploy変更0。

LEVEL2の新しいsource接続単位で、前回closed CIは再利用しない。旧native195/新44、旧RN13＋bitmap12を維持、新preview8/saved8/crop1＋saved完了後8秒超保持を付随検査する。local964 PASS/FAIL0/SKIP0/cancel0、新source既存CI一回はPENDING、rerun/結果後修復0。STRUCTURE_MAP_DELTA_PRESENT、source段階をlive保存/本人再表示・共有・実機の商品完成へしない。


### 65.55.1 明示版source固定、一度CI開始

入口§110.1/weekly§5.6.35.1/manifest v147。source55430e4eの21path全文・変更集合一致、唯一CI39734534523 attempt1開始、counter1/上限1。JS964成功、iOS/RN新17条件は未確定。source固定、追加修復/再CI0。旧原物4bundleは全文照合済v146同pointerへ保持し、元bytes/hash不変。checkpoint資料4のみSTRUCTURE_MAP_DELTA_NONE。live保存再表示/共有/実機/商品採用は未完。


### 65.55.2 最終：明示版保存接続sourceと実RN17成立

入口§110.2/weekly§5.6.35.2/manifest v148。source55430e4eの唯一CI39734534523 attempt1は全体failure、新source14は開始後不変。新実RN17条件は全成立（preview8/saved8/crop拒否1）、savedはfitなし・元開始8103.191ms後も同imageを保持。4つの420構築は6283.610/6482.381/3495.471/3777.398ms、全36pt/元8秒内。新32PNGは8組preview/savedおよび同入力既存bitmapに全byte/RGBA一致。旧13＋bitmap12の39項目、旧27PNGも前回一致。

新native44/44 uniquePASS、旧195=176PASS19FAIL/旧V3別20未実行。JS local/CIとも964PASS（重複加算なし）。XCTest3method/失敗1、59summaryは全て旧method。原ZIP70,304,655B/1118memberをdigest一致保存、6原logs/元JSON/各監査等23memberと59PNG原ZIPmember参照をmanifestへ可逆保存。SOURCE_CONNECTION_TECHNICAL_CREDIT/限定validation_success=true、runtime通常保存/本人再表示・新版export・実機・商品採用は未完。API/DB/env/deploy0、追加CI/修復0。結果資料4のみSTRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


### 65.56 P-W2：通常本人詳細→同じ保存Pieceの全画像書出しsource

weekly§5.6.1が明記するP-W2独立準備の並行範囲で、既存通常本人詳細→同じ保存recordのfresh GET→固定全canvas→既存PNG/Photos/Shareのsourceを接続した。LEVEL2/Rule18§0A、実行はroot華恋一人、補助担当はread-only。API/DTO/DB/flag/env/deploy/署名配布/実Photos/Share/main merge効果0。新controller/subsystem/dependencyは追加しない。P-W1を共有完成へ置換しない。

`PieceOwnerHistoryScreen`既存hostはowner-read/exportのstrict実効flagと本人/focus/foreground/表示recordを確認し、明示準備操作でだけexport ownerを読み込む。fresh detailのpiece ID/row version/3hash/rendererは表示対象と一致必須。offscreenに既存PieceExportCanvasをmountし、current target完成後に写真保存/共有を明示操作へ結ぶ。二重操作、本人/flag/対象/背景化/履歴/削除/公開範囲変更/unmountで旧attemptを破棄し、遅いcaptureはdisposeする。初期native unavailableも通知して再準備を可能にする。成功・取消・失敗メッセージは元record/contextにだけ表示する。Share外部読取中のcopy保全とPhotos保存確定後のcleanup失敗の扱いは既存export ownerを維持する。

新明示iOS版savedだけをexportCanvasへ接続する。prototype/未知版/Android新bitmapは拒否し、旧v3の描画/capture方法は保持する。capture targetは同じ全logical canvas、bitmap node/artifact token/binding、snapshot/generation/inspection/record keyへ束縛し、保存用fitや新期限を作らない。完成済みsavedは元8秒後も保持するが、構築8秒/preview fit期限は変えない。export candidate metadataのrendererは実保存版を保持する。

native clearからJS通知までの間や、撮影中の子消失を拒否するため、既存view-shot Piece専用optionへprivate token/binding二項を追加した。公開API/DTO/DB変更ではない。iOS同一main blockで、bitmap descendant厳密1個と現native token/binding/configを撮影前後に照合する。欠落/複数/不一致はlegacyへfallbackせず拒否。bitmapだけを撮ると背景/枠が消えるため、全canvasを保持する。新bitmapのみ既存useRenderInContext=trueで同じlayer画像を撮り、offscreen drawViewHierarchyのblank-success問題を回避する。旧v3 callerは従来方法のまま。

localは既存CI同一13suite979 PASS/FAIL0/SKIP0/cancel0（17,401.43458ms）。新しい意味のない全suite再検査ではなく、接続/lifecycle/native identity条件を確認する。新JS検査とVM import補正、初期unavailable/terminal messageのreview補修を含む。JSX parse0error、runner bash syntax成功、pinned view-shot5.1.1原sourceへのpatch dry-run成功。旧RN13/bitmap12/admitted17のfixture JSON bytesを前回固定sourceへ完全一致確認。旧native195/新44と旧RN失敗期待を削らない。

新sourceで既存CIを一度だけ行い、新group14＝正常saved8＋clear/removed/token/binding/multiple/during拒否6を別判定する。正常は通常hostと同じoffscreen geometryで実view-shotを通し、全canvas PNGを同じsaved native像とRGBA比較する。初回完成後8秒超のcaptureも確認する。旧groupとは分母/結果を混同しない。新compile/runtime/PNG/拒否条件の未達は原actualを保存して停止し、CI後修復・追加CIへ自動進行しない。現時点CI未実行/counter0上限1、native/実PNGの成功は未主張。

STRUCTURE_MAP_DELTA_PRESENT。全変更pathはmanifest同単位を正本とする。P-W1の実Auth通常保存、P-W2の実OS写真保存/共有とAndroid新版、backend書出しreceipt、P-W3本人実機/商品受入れは残る。今回のsource準備を全体完成・稼働有効化と呼ばない。前回CI39734534523はclosed/failure/消費1を保持する。automatic_progression=false。


#### 65.56.1 新source一度CI開始

source fbf0deaec8679ebf6a58f53e0702d2e437318680/tree26d330c5の変更20pathをGitHubから全文read-backし、changed set/blob SHA/bytes一致。大きいmanifestはfetch_blob全文で確認。一度CI39750366489 attempt1が起動し、counter1/上限1を消費した。source固定、結果/原画像回収だけを進める。新export14/native44/JS979は未確定、旧期待を維持し、追加修復/再CI/稼働有効化0。


#### 65.56.2 一度CI停止と末尾LF1byte修復候補

入口§111.2/112、manifest v150。CI39750366489/sourcefbf0deaeのJS979/Android source成功、実RN・export nativeはroot編集patchのparse不備でbuild前停止。最終空行がhunk contextとして余分に数えられた。新export14/PNGは未実行、CI後source変更0。旧群結果と混同しない。

末尾LF1byteだけを除く9,359byte/hashcc46937cの候補をmanifestへ全文保持。package-lock完全一致の実patch-package8.0.1 parserで元失敗/候補4file9hunk成功、pinned view-shot5.1.1全4file適用・修復前後の適用後bytes完全一致を確認。新規source・期待変更なし。Rule18§11.3の消費済み単位repair境界により、既存patch1＋結果資料4の限定適用と新source CI一回はMash判断待ち。BLOCKER_NARROWED/未採用、追加修復/再CI/稼働/DB/実OS/実機0。STRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


最終原物追補：CI39750366489は全6job終了/failure（17:47:17〜17:58:52 JST）。新bitmap native44はunique44全PASS。旧195は176PASS/19FAIL、旧V3別20は明示未実行。新export14とPNGはinstall前停止で未実行。全6job原logs/run/job/artifact0 metadata・元local失敗/最終979・fixture比較・pinned parser integrity/修復候補/全4file一致等20memberをmanifest同単位のfinal_evidence_bundleへ可逆保存する。sourceはCI開始後不変更、counter1/上限1、追加CI0。


### 65.57 承認済み末尾LF1byte修復の独立単位

入口§113/weekly§5.6.37/manifest v151。Mashの続行指示により§112の具体修復＋新source CI一回を採用。patch9,360→9,359B、末尾LFだけ除去、pinned parser4file/9hunkと全4file適用後byte不変を独立確認。既存patch＋資料4の5path、logic/test/workflow/依存変更0、STRUCTURE_MAP_DELTA_NONE。今回counter0/上限1、旧run39750366489消費1/failureを維持、Actions rerun0。新export8PNG＋拒否6はCI待ち。追加修復/再CI/稼働有効化0、P-W1本人実Auth保存再表示・実OS/実機/商品採用は未完。


#### 65.57.1 最終：LF修復完了／未escape + の起動条件でPiece CI未実行

入口§113.1/114、weekly§5.6.37.1、manifest v152。source5a9812bd/tree8ed9ba1aの5path全文/SHA一致。末尾LF1byte修復は成立。一般5run successだがPiece CI登録0、今回sourcepush1/CI executions0/rerun0、新export14/PNG未実行。workflow pathsのpatch名`+`がliteral escapeされず今回差分に一致しないことを公式仕様と照合。承認済み5pathにはworkflowを含まずworkflow変更0を維持した。次の具体候補は当該1行をsingle quote＋\+へ修復し既存CI一回、未承認/未適用。製品logic/job/期待/依存不変。旧39750366489失敗/消費1保持、BLOCKER_NARROWED、validation_success=false、追加修復/稼働/実OS/実機0。STRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


### 65.58 承認済みCI起動条件の1行修復

入口§115/weekly§5.6.38/manifest v153。Mashの§114明示承認に基づき、既存workflow paths内のpatch名一項目だけをsingle quote＋\+へ修復。全candidate bytesは承認案hash1349c188と一致、YAML object差は一scalarだけ、全job不変。workflow＋資料4の5path、製品logic/test/fixture/期待/依存変更0、STRUCTURE_MAP_DELTA_NONE。新source既存CI一回はPENDING、今回counter0/上限1/rerun0。旧39750366489消費1/failureとLF修復push1/CI0を保持。旧195/新44/RN13/12/17と新export正常8PNG/拒否6を元条件で分離判定する。追加修復/再CI/稼働/実OS/実機0、商品未完、automatic_progression=false。


#### 65.58.1 source固定、一度CI開始

入口§115.1/weekly5.6.38.1/manifest v154。source d2e1244cの5pathを全文・SHA照合、唯一CI39780623108 attempt1開始、今回counter1/上限1/rerun0。全6job実行中、新export14/PNGは未確定、追加修復/再CI/有効化0。checkpoint資料4のみSTRUCTURE_MAP_DELTA_NONE、automatic_progression=false。


#### 65.58.2 最終：新8PNG/拒否6成立、旧失敗を保持

入口§115.2/weekly5.6.38.2/manifest v155。唯一CI39780623108/source d2e1244c/attempt1は全体failure、今回counter1上限1/rerun0/source修復0。新export14は全成立、8PNGは全canvas oracleへbytes/RGBA一致、拒否6（実mutation4を含む）成立。元開始8112.953ms後も同saved像を撮影、全構築8秒内。旧13/12/17の39項目・旧59PNG一致、全83PNG decode可。JS979/新native44成功、旧native195=176PASS19FAIL、旧V3別20未実行。XCTest4method/失敗1、59summaryは旧methodのみ。両OS export実compile成功。71,895,632B原ZIP/1129memberをdigest一致で全文保存、6logs/4report/各監査等をmanifestへ可逆保存。TECHNICAL_CREDIT/限定validation_success=true、product_credit0。P-W1稼働本人保存/実OS/実機未完、今回単位終了。結果4資料のみSTRUCTURE_MAP_DELTA_NONE、automatic_progression=false。

## 65.59 2026-10-23 — P-W1を阻む稼働版差とPiece限定API候補

現在の未完了ownerは入口§116、weekly§5.6.39、manifest v156。既承認workspaceのRender readでlive5c8bd8e5/dep-db50bcd9fdbs73b5dgn0、起動app:app、autoDeploy offを確認。live明示candidateにはsave/quota/delete登録がなく、後続PR3にある既存5sourceの接続が未配置だった。SupabaseのPiece8tableはRLS enabled、8RPC signatureはpostgres/service_roleのみEXECUTE。業務RPC/本人row操作/再migration/配置は行っていない。

配置候補[API Draft PR4](https://github.com/MassyuRed/mashos-api/pull/4)はliveを親に、最新a536e50eのPiece製品5+test4を全byte同一で移した08875643。Emlis/Analysis後続変更は混ぜず、従来の開発正本PR3/PR30は維持。既存責務は下表、STRUCTURE_MAP_DELTA_NONE。

| 既存owner | 今回の候補に含む責務 |
|---|---|
| app.py | 明示構成だけ旧Piece/reflection quotaとpublish/cancel四writeを除外、既定legacy/OFFは維持 |
| piece_v2_runtime_control.py | preview/save/owner-read/owner-deleteのstrict requested/ready pair、既存handler登録。TTL/rendererの既定なし |
| api_contract_registry.py | 明示candidateのsave/quota/delete契約。既定公開registryは維持 |
| api_emotion_piece.py / api_piece_compat.py | candidateだけ旧quotaの登録を除外 |
| 対応既存4test / 既存隔離workflow | 同じ候補のdefault/candidate、実service/隔離SQL一往復。Auth/source/HTTPは合成、live本人成功ではない |

最初のref作成でCI0、既存workflowを比較用baseへのPR発火へ結び直し、CI39803099295 attempt1はsuccess、23 invocation合計1793 PASS/FAIL0/SKIP0。合成merge407bf140のtreeは候補08875643と同一。実CMEE/隔離SQL、Auth/source/HTTPは合成。原logはmanifestで可逆保存、詳細は入口§116.4。旧native/RN失敗と前回新export8/拒否6の範囲を変更しない。

次は同候補の稼働採用値（提案TTL600秒/明示iOS版、preview/save/read/deleteのみ、public/export OFF）と起動構成変更の個別承認。600秒は新提案で、native8秒や完成saved保持とは別。readyはDB定義/CIだけで自動認定しない。有効化は同APIの全認証sessionへ及び、保存1件上限はowner限定ではない。技術的ready不足時は承認後も未有効化で停止する。通常本人Authでprivate保存→同owner履歴/詳細は未完。P-W2実Photos/Share/Android/backend receipt、P-W3実機受入れ、M5全体は残る。配置・設定・DB・実user操作・商品採用0、automatic_progression=false。

## 65.60 2026-10-23 — 承認済みprivate稼働設定と監視の既存privacy修復

入口§117、weekly§5.6.40、manifest v157がcurrent。MashはTTL600秒/明示iOS版/private preview-save-owner-read-delete/全認証sessionへの既存API配置・有効化を明示承認した。public/visibility/export OFFを維持し、同じ承認を再要求しない。

配置前のsource点検で、既存middleware_request_perf.pyがPiece URLのrecord/source/preview IDをmetrics/serialized logへ渡す経路を確認。実漏出は未観測。同owner内の開始時固定path→終了時code-owned template又は固定fallback→metrics後再上書きだけを修復した。非Piece挙動は維持。既存B12 testに実metrics/実JSON loggerの12caseを追加、新factory/helper/file/依存/API/DTO/DB/RNは0。起動構成にはUvicorn access_log=False/httpx WARNINGを明示するが、ベンダー全ログの保証ではない。

PR4候補3577d7fdは08875643から2pathだけを修復。live基点の計11path（製品6/test4/workflow1）、全2pathをGitHub全文読戻し一致。唯一CI39858883604 attempt1はsuccess、原23summary合計1805 PASS/FAIL0/SKIP0（shared/default128/native persistence46）。合成merge0689de53はheadと同tree。Auth/source/HTTPは合成、本人往復未確認。旧1793成功を今回へ転用しない。privacy修復はPR4限定、PR3@a536e50eは未変更で後続への戻し込みは未実施。source/test/監視の既存責務を増設しないためSTRUCTURE_MAP_DELTA_NONE。

Renderはlive5c8bd8e5/app:app/autoDeploy offのまま。現在のpluginはcommit指定deploy/startCommand更新に非対応、CLI/設定済keyもない。汎用main deploy/env更新を使わず、ブラウザtoolが要求するfallback切替の許可前はUIへ入らない。配置・有効化承認は成立済み、実行経路だけ未成立。次は対応する既存Dashboardで承認済みcommandとexact sourceを適用し、実効flag/認証拒否/本人往復を段階ごとに確認すること。現在は未配置/未有効化/実Auth未確認、実OS・本人受入れも未完。automatic_progression=false。


## 65.61 2026-10-23 — 既存APIのprivate構成を稼働へ反映

入口§118、weekly§5.6.41、manifest v158がcurrent。Mashのbrowser fallback承認・本人認証後、既存service srv-d4ppfpm3jp1c73952bj0の起動commandを承認全文へSave Changes、保存直後にdeploy0/autoDeploy offを読み戻した。Manual Deploy→Deploy a specific commitで完全SHA3577d7fdを一度指定。deploy dep-dbd8hjoae00c73firbt0は07:06:07開始、07:07:33 JST Live、旧5c8bd8e5はdeactivated。linked mainは変更せず、実checkout SHAとstartup/Liveでidentityを確認した。

稼働ownerは既存app.create_application(piece_preview_configuration=...)→piece_v2_runtime_control→既存各handler。TTL600秒/piece.rn_bitmap_renderer.ios.v1/private preview-save-owner-read-deleteの明示構成を採用。保存・quota・owner-read/delete・preview visual/cancelの既存compositionを稼働へ接続した。source責務/API/DTO/DB/RNの新設0、STRUCTURE_MAP_DELTA_NONE。default app:app自体はsource上legacy/OFFであり、production起動構成と混同しない。

GET /healthz200、/app/bootstrap200とPiece8flag一致（private4true/public-write-read-visibility-export4false）、未認証/emotion/piece/history401 PIECE_AUTH_REQUIRED/no-store/Bearerを確認。TTL/rendererはcommand readback根拠、実Auth/DB業務往復は未確認。現在は同API全認証sessionへ有効化済みであり、owner限定ではない。本人通常保存1件→履歴/詳細、実OS/端末・商品受入れ、P-W2/P-W3/M5独立残件を保持。privacy2pathはPR4だけにありPR3へ未戻し込み。今回source/CI追加0、設定保存1/配置1、DB/本人row/main merge/新service/料金0、product_credit0、automatic_progression=false。


## 65.62 2026-10-23 — API privacy正本同期とiOS本人保存の配布差

現在ownerは入口§119/weekly5.6.42/manifest v159。PR3@a536の既存middleware/testを本番3577と同一blobへ戻し込み、3084c99e/treeeb57c8b6へ反映。差分2pathだけ、全文readback一致。唯一既存push CI39864098163は23summary合計1805 PASS/FAIL0/ERROR0/SKIP0（shared/default128/native46）、実Authは合成。原logをmanifestへ可逆保存。新helper/依存/workflow/公開契約/DB/RN変更0、STRUCTURE_MAP_DELTA_NONE。Live3577/承認構成は監視readで不変、今回再配置0。

最新iOS TestFlight成功38041653252/source55142229（番号式6501）には、current InputScreenの正式bitmap eligibility供給・host保存接続がない。current87151は同接続と新iOS bitmapを持つ。比較全146path中、製品/native/依存は既存29pathでPiece系であり、これに加えiOS workflow1が変わる。App/AppRuntime/navigation/Emlis・Analysis componentは同blob、共有RN native Text patchを含む影響はゼロとしない。既存最新sourceをbranch agent/piece-testflight-private-20261023@87151へ固定し、GitHub ref一致を確認した。source変更/専用RN描画CI追加0。branch作成に伴う既存phase6自動CI39864428434は119 PASS/5警告でsuccess、描画/署名/配布なし。

次は同branchに既存ios-build.ymlを一度dispatchし、署名Archive/IPA/TestFlight送信まで進める個別承認の判断。GitHub pluginにdispatchがないため画面操作案。現在dispatch/署名/送信0、App Store公開/Android/API/DB/flags変更0。実Auth本人保存/再読・実OS/端末/商品受入れ、P-W2/P-W3/M5は未完。source pinを新しい事前gateや商品creditへ変換しない。automatic_progression=false。


資料反映4571の既存自動検査5件は3成功/2失敗。System Context2件（39865542760/39865542717）は各225 PASS/1 FAIL、変更していないtestのseed期待[8,5]と現profile[1,8,5]の不一致。未修復/再試行0、Piece CI1805やRN描画へ合算しない。詳細・原logは入口§119.5/manifest。最終docs補正のみ[skip ci]。


## 2026-10-23 — Piece P4：承認済み限定offline意味snapshot

新piece_semantic_admission.pyがP1元7field／receiptを再束縛し、P01の6claim／5文／2関係と全選択をimmutable snapshotへ保持。Engineの明示offline Piece inputだけが既存source／compiler／唯一作者／author-free policyのprivate armへ接続する。既存B8／public lifecycle／DB／RN／renderer／fit／exportは未接続・変更0。Emlis／Analysisのsource資格を拡大しない。

出力は原文二段落の保持で、選択不安を本文へ補わず、一般文章整形・商品合格とはしない。private caller-managedの意味／plan／完成本文serialize/reload、意味保存後の作者例外と明示再開、完成本文の非再生成を確認。対象7file339成功、34subtestsは加算しない。実sourceはAPI4fd8db4、全file01A末尾、型05#cmee-p4-actual-types、仕様03#cmee-p4-implemented、結果trial§11／JSON。STRUCTURE_MAP_DELTA_PRESENT、新private dataclass10・例外2（旧共有logical registry不変）。限定TECHNICAL_CREDIT、商品0／正式0/3／candidate_ready=false／automatic_progression=false。通常接続・モデル・P5・一般文章品質は別残件。


<a id="photo-purpose-20261101"></a>
## 2026-11-01 — 6601のApple処理拒否と写真目的文の修復

6601はUpload job成功後、Apple processing90683でNSPhotoLibraryUsageDescription不足となり配布不可。Info.plistへ既存Add keyと同じ保存用途説明を追加。CameraRollのcocolonAddOnly:trueと保存後PHAsset再読をしない既存patchは維持し、写真一覧/撮影/権限要求の機能は追加しない。

既存ios-build.ymlはArchive直後に実app Info.plistの写真Usage/Add両keyが非空stringか検査し、欠落時はIPA/Upload前に停止する。source plist解析、workflow順序、binary archive fixtureで正常/Usage欠落拒否を局所確認。b8a43e5aの#67/6701で実署名Archive検査・IPA/Uploadが成功し、Apple処理も通過。暗号化情報保存後、既存内部グループでテスト中、Mashの6701起動を確認した。Pieceの保存/再読/OS出力の実機確認は未完。Emlis初回保存/再読と混同しない。実結果は第9回weekly§37へ。STRUCTURE_MAP_DELTA_NONE（目的文と既存配布検査の補正、新route/API/DBなし）。


<a id="response-piece-entry-20261101"></a>
## 2026-11-01 — 応答popupからPiece作成へ

Mash明示指示はweekly第9回§38。通常応答表示を「Emlisからの応答」/「応答内容」、説明/履歴展開/保存状況buttonなし、操作は「ピースの作成」「閉じる」へ。問い/回答/訂正は廃止せず必要状態に保持。閉じるは元画面のまま。Pieceは新しい通常作成画面へ、表示中の保存入力ID/本人/opaque keyだけを渡し、既存のpreview/明示保存を使う。Emlis生成本文は本人sourceにしない。

| owner | 今回の責務 |
|---|---|
| screens/input/EmlisThreadModal.js | 入力/履歴共用の指定表示、通常2操作、保存ID/本人/keyだけの明示Piece作成要求、native dismiss後の引継ぎ |
| screens/PieceCreateScreen.js（新規）/navigation/PieceStackNavigator.js | PieceCreate route、本人/focus/runtimeと一回要求の管理。flag更新中は同keyの保存/取消回復hostを維持 |
| screens/input/InputPieceActionArea.js | 既存saved-input/renderer/controllerを再利用し、明示要求だけsource GET→previewへ。通常mount/復帰では作らない |
| screens/InputScreen.js / screens/AnalysisHistoryScreen.js / screens/AnalysisScreen.js | 両入口から現在の保存IDとnavigationを渡す。閉じるだけなら元画面を保持 |
| API piece_v2_source_adapter.py | natural FINALのreceiptと成功finishを照合し、意味checkpointを捏造せず元入力だけPieceへ渡す |
| API supabase/migrations/20261101022630_piece_natural_reply_context.sql | 既存issue/save/visual-changeの自然profileだけ保存cohort/権利と同期。旧Q3/lock/clock/ACL/枠は保持 |


API1296eaeaを指定配置済み（dep-dbjafelg1s2s73f6mah0/02:46:53 UTC Live）。実DBへnatural補正migrationを適用し、3RPCのservice_role限定・保存値read_only・health/bootstrap200を確認。native recipientは意図的にMEANING_UPDATEなしのため、natural専用の保存receipt/source/context/FINAL/同attempt成功終了を照合する。意味/analysisを生成済みに偽装しない。旧Q3とnaturalの保存cohortを分け、関連履歴の編集/削除時は拒否する。RN対象209、API/実SQL175成功。RNef9f7bfc/6801はArchive/IPA/Upload成功、Apple処理通過・暗号化情報保存後、既存内部グループでテスト中。Mashは6801の応答UIを確認済み。Pieceはsource-ref200後preview422・時計と見出しの重なりを受領。既存PiecePreviewModal内のProvider/SafeAreaView全4edgeと案内文を修復し、局所231 PASS。新配布/本人座標確認と生成未完成はweekly§39で区別する。旧V4 metrics19失敗は未解消、全CI成功とはしない。GPUはMash停止報告、華恋の再起動0。STRUCTURE_MAP_DELTA_PRESENT（新RN作成screen/routeと自然profileの既存handoff整合、公開wire/table追加なし）。


11/1後続§39：STRUCTURE_MAP_DELTA_NONE。変更ownerは既存components/piece/PiecePreviewModal.jsと既存test2。Modal専用Providerを設け、header/scroll/footerを同じ安全領域内に保つ。新route/renderer/意味/API/DB/依存の変更なし。一般入力へのPiece生成は有限作者の対応不足を残し、表示修復を生成完成へ数えない。


<a id="piece-first-image-save-completion-20261101"></a>
## 2026-11-01 — 保存した感情選択からの画像化・保存一巡

Mashの「完成まで進めて」に基づく変更。詳細は最新weekly第9回§40。保存原本の選択済み感情が特定の本文文型を要求されていた拒否原因を再現し、通常の本人選択そのものを意味根拠へ接続する。GPU/別作者/原文画像fallbackは使わない。

| 既存owner | 今回の責務 |
|---|---|
| API cocolon_meaning_experience_engine/piece_source.py | private PieceSelectionEvidenceを追加。保存JSONのrecord hash・field/index・raw値を本文spanと分離。emotionsとemotion_detailsを同一感情nodeへまとめ、本文で既に同等表現済みなら旧node/ID/本文を維持 |
| API cocolon_meaning_experience_engine/piece_v1c.py | 既存planにSOURCE_RECORDED_FEELING、唯一作者に記録時の本人感情/選択強度を追加。元memo/actionの全命題/順序は保持。感情はshort_essayの根拠になり、意思を創作してdeclarationにはしない |
| API piece_v2_content_policy.py | 保存snapshotからの再導出とauthor-free本文検査で全選択/全原文を照合。選択の削除/重複/別感情/強度変更/恒常化/原因・意思追加を拒否 |
| RN components/piece/PieceVisualCard.js | 明示piece.rn_bitmap_renderer.ios.v1だけ完成採用proofを同artifactへ保持。構築/初回最終採用は元8秒。完成後の閲覧/保存fitは元source expires_atと全identityで判定し、600秒以内に読んで保存できる。prototypeの8秒、saved画像保持、期限外完了拒否は維持 |

公開API/7field source-ref/DB schema/保存枠/owner/receipt/CAS/依存/native描画は不変。新fileなし、STRUCTURE_MAP_DELTA_PRESENT（private選択根拠と既存renderer保持）。本文の曖昧な感情言及や句点なし等の一般文法対応、4B接続、Android/商品受入れの完了へ拡張しない。

局所検証：API6file557 PASS、自然profileの生成→実PGlite preview/visual-change/private保存/同内容再読と元source失効の7 PASS、RN renderer/保存host/exportの251 PASS。反復実行は加算しない。本人対象記録もprivate CPUで生成し本文実読済み、公開testは架空記録。実Auth/実OS/iPhoneの画像保存一巡は配布後に本人確認する。旧native V4 19失敗は未解消。稼働/配布結果はweekly§40へ記録する。


<a id="piece-user-text-only-20261101"></a>
## 2026-11-01 — 画像本文はユーザーが書いた文章だけ

Mashは7001で画像生成・一覧表示・スマホ写真フォルダへの保存成功を確認した。今回、感情選択から「記録時には〜」等の文章を付加しないよう明示し、新規ビルド不要と指定した。以後の新規作成は、ユーザー本文を必要に応じて整形した文章だけを画像へ載せる。本人が元から本文に書いた感情・否定・時点は保持する。

API piece_source.pyの選択JSON根拠はprivate selection_contextsへ分離し、可視graph/owner/planの命題にはしない。原recordへの束縛と変更検知を維持する。piece_v1c.pyの唯一作者は元memo/actionだけを整形し、metadataからの追加節を廃止。piece_v2_content_policy.pyの独立検査は余分な節/段落を拒否する。短い完成文もpaddingなしで扱うためshort_essay下限は非空（1..420正規化字/最大6文、1..3段落）。非表示選択だけで名詞断片を完成文へ昇格しない。quote/declarationの制約、既存安全/owner/source/枠/receiptは保持する。

既存保存済みrecord/本文/hash/端末画像を移行・書換しない。RN製品source/公開wire/DB schema/依存変更0、7001を継続し署名build追加0。STRUCTURE_MAP_DELTA_PRESENT（private選択contextと可視本文の分離）。最新の検証・API配置結果はweekly第9回§41へ記録する。Share送信/Android/一般日本語品質/全機能受入れを本人の今回確認へ含めない。


<a id="piece-brand-emlis-build-required-20261101"></a>
## 2026-11-01 — 画像下部のEmlis表記への変更要求

最新weekly第9回§42。Mashの希望はCocolon→Emlis、新規buildなし。現7001ではCard/line検査/native renderBitmapCanvasがCocolonを固定し、サーバー設定による文字列差替えはないため即時反映不可。次回buildにまとめる未実装項目として保持し、今回製品source/稼働/DB/buildは変更しない。

owner：components/piece/PieceVisualCard.js、features/piece/pieceLayout.js、features/piece/pieceApi.js、ios/tempCocolon/PieceTextMetrics.mm。ブランドidentityを変える際はAPI piece_v2_visual.py/保存recipe/DB piece_records_recipe_shapeの旧版互換も整合させる。既存7001はCocolonのまま、希望表記Emlisは未反映。STRUCTURE_MAP_DELTA_NONE（read-only診断・変更要求の記録）。


## 2026-11-01 §43 — 画像ブランドの版互換

public renderer `piece.rn_bitmap_renderer.ios.v1`はCocolon、`.ios.v2`はEmlis。どちらも内部測定profile `piece.rn_bitmap_preview.prototype.v1`を使い、保存payload/recipe/hashとは独立にrenderer版を保存する。既存 `cocolon_text_mark`/version1は内部recipe識別子として維持し、DB migrationなし。

RN pieceApiはPieceTextMetricsのcompiled `bitmapRendererVersion`がios.v2の場合のみheaderを付ける。API api_piece_v2の既存runtime v1を既定とし、exact headerの場合だけpreferred v2/allowed(v1,v2)。missing/unknownは既定版。初回発行・保存済みpreview再読・visual・saveのserviceが版を検査し、same-key replayや並行発行結果をv2へ書き換えない。旧7001はv1を継続し、未知v2保存recordの画像は拒否する既存境界を維持する。

RN layoutのbrandingTextが表示・計測・文字数照合を統一し、native brand rowはCocolon/Emlisの二値のみ。Card完成保持/save admission/export native token/binding/useRenderInContextは二版共通。構築/初回採用8秒・source期限/owner/recipe/bitmap同一性を緩めない。対象API255成功（native SQL11はこのローカル実行では除外）、新JS保持/出力試験と起動試験を実施。実native画素/新iPhone結果は別確認。STRUCTURE_MAP_DELTA_PRESENT。


<a id="piece-format-language-export-20261104"></a>
## 2026-11-04 — 形式選択、本文の対応範囲と書き出し記録

| 既存経路 | 差分 |
|---|---|
| 作成モーダル → `InputPieceActionArea` → `PieceCreateController` | Premiumの適格な形式を明示選択。既存POSTへ同じ保存sourceと現在の配色・比率・ロゴを渡し、別の候補を取得する。古い保存操作は失効。結果不明は同じキーで再確認でき、前候補が有効な間は戻れる。期限切れは選択形式と最後の画像設定を保ち、同じ記録から明示作り直し。 |
| APIのPiece原文 → CMEE → 独立本文検査 | 明示本人topic後の水平空白も既存の時点副詞の開始位置として読む。単一の「！」「!」でもtopic照合だけ同幅の句点viewを使い、「これから＋繰返し／数値期間」の原文・記号・空白・根拠位置を保持する。任意の指示語・期間文法や未保存literalの受理へ広げない。有限評価の「が」前後の水平空白は対象・述語の外のseparatorへ分け、対象内部・否定・過去・留保と名詞参照を保つ。焦点構文の主体「が」は変更しない。既存の直接構文は「を」前後のSPACE／TAB／全角SPACEを対象・述語の外の区切りとして読み、後続の名詞参照を維持する。構造化本文の区切りは既存方針で整え、原文・内部空白・scalar／UTF8根拠とKEEPの空白は保持する。原文で時点・主体・否定・強度が異なる感情と、選択感情を分離する。明示的な動作名を伴う一部の「する。」と、対象が書かれた丁寧過去形で最後の句点が省略された場合を受け付ける。本文の書き足しなし。自己理解の単独選択でも、全行が明示的な丁寧体過去の動作文なら本文をそのまま使う。 |
| 本人詳細 → `PieceVisualCard` → `pieceExport.js` | この端末で描画できない版は本文・削除を残して画像の制限を案内する。検査済みの文字ノードが差し替われば旧画像を持ち出せない。安全に削除できる一時ファイルだけ、削除失敗後に再処理する。削除済みの直接遷移先を再読候補に出さない。 |
| 対応iOS → `pieceExportPngProfile.js` → `POST /emotion/piece/{piece_id}/export-receipt` | 寸法・sRGB・ハッシュを確認し、OSへ渡す前の書き出し記録を作る。APIとSQLは本人、保存版、ハッシュ、形式を再照合する。同一キー・同一内容の再試行は同じ記録。画像本体・ファイル位置・共有先・OS結果は送らない。既定無効。 |

前提となる配色移行は `20261103235434_piece_v2_expand_visual_palette.sql`。書き出し記録の移行は `20261104002458_piece_v2_export_receipt.sql`。今回の候補は本番未適用・未配置・未ビルド。Androidの新規画像作成と、今回のiOS実機確認は別残件。詳細は[週次レビュー](../weekly_reviews/Cocolon_Weekly_Review_20261031.md#piece-sustained-session-20261104)。

<a id="piece-recovery-language-20261104"></a>
## 2026-11-04 — 保存・削除結果の確認、履歴再読、本文とPNGの補修

| 既存経路 | 差分 |
|---|---|
| `PieceCreateController` → `InputPieceActionArea` | 保存APIが409の期限切れを返した場合、同じ記録・形式・画像設定から明示的に作り直せる。同じ記録で一時的にアプリを離れた場合も、本文を保持せず再開操作だけを出せる。保存結果が不明な間は元の保存キーを維持する。 |
| `PieceOwnerHistoryController` → `pieceApi` → `PieceOwnerHistoryScreen` | 同じ本人と対象で削除の確認情報をメモリに保持。再試行は同じキーを使う。履歴の続きが一時失敗したときは確認済みの一覧と取得位置を保持し、取得後に並びとID重複を検査する。200応答の本文受信失敗も本人・中断の再確認後に同じ保持へ接続する。不正JSONや既知のHTTP拒否を一時通信失敗として保持しない。本人・権限の切替や壊れた応答では旧内容を表示しない。 |
| `piece_v2_generation.py` → CMEE・独立本文検査 | 「送り・読み・開け・終え」の丁寧過去と否定を、書かれた対象・成立した文の条件で追加する。末尾の句点を補わない。自己理解で同じ文に句点がある場合も原文を保持。疑問、未完の条件、別欄で補った断片は対象外。 |
| `pieceExport.js` → `pieceExportPngProfile.js` | 従来の書き出しでも寸法とPNGの末尾を照合し、途中で切れた画像は写真保存・共有へ渡さない。書き出し記録のsRGB条件は維持。 |
| `pieceRenderer.js` → `PieceCreateScreen`・入力／記録の作成入口 | 現端末に既存iOS bitmap用ブリッジが揃っている場合だけ作成を開始。本人履歴のアクセスと既存保存画像の扱いは従来の判定を使う。 |

既存のRN画面、API、SQLを使用。新規Android描画の採用、実機の写真保存・外部共有、配布と本番適用は別の残件。検証結果は[週次レビュー§142](../weekly_reviews/Cocolon_Weekly_Review_20261031.md#piece-recovery-language-20261104)。

<a id="piece-navigation-android-language-20261104"></a>
## 2026-11-04 — 作成画面の再入場、Android既存描画と本文の追加対応

| 既存経路 | 差分 |
|---|---|
| `MainTabs` → 入力の作成入口／`PieceCreateScreen` → `InputPieceActionArea` → `PieceCreateController` | 画面を離れても、同じアカウント・保存入力の結果不明な保存は、元の要求とキーで明示的に確認できる。同じ要求を確認できる場合は新しい作成を自動開始しない。サーバーからの保存停止は新しい稼働設定で保存が許可されるまで引き継ぐ。原文・画像は保持せず、アカウントが変われば確認情報を破棄する。期限切れが確定した保存・取消では最後の画像設定から作り直す。 |
| Android `PieceTextMetricsModule.java` → `pieceRenderer.js` → B9 | 保存済み画像の折り返し計測を既存の一括形式で返す。全候補の順序、計測値、文字検査、旧描画版を保持。420文字の上限では候補88,410個を個別のブリッジ配列にしない。 |
| Android `react-native-view-shot` patch → `pieceExport.js` | Pieceの一時PNGは対象view解決と作業開始の後に作る。描画・圧縮・ファイル書き込み・通知が失敗した場合は、その処理で作ったファイルを削除する。成功したファイルは既存の保存／共有経路へ渡す。 |
| `piece_v2_generation.py` → `piece_v2_content_policy.py` | 「始めました／始めませんでした」と、既知の動詞の前に明記された一部の日付表現を追加。条件付きの比喩など、CMEEが採用した明示主語・述語・条件を独立検査でも原文に照合する。条件の差替え、主語の削除、述語の差替えは拒否する。 |

Androidの新規画像作成は引き続き別残件。既存のAndroid文字検査は配置前の各行、既存の書き出しは端末の画素密度で全体を描いてから縮小する。新規作成の候補には、配置後の検査と同じ描画を固定寸法で出力する経路が必要。旧版の保存画像には保存時の版を使用する。検証と今回の反映範囲は[週次レビュー§143](../weekly_reviews/Cocolon_Weekly_Review_20261031.md#piece-navigation-android-language-20261104)。


<a id="piece-android-bitmap-prototype-20261104"></a>
## 2026-11-04 — Androidの固定寸法描画・PNG試作と本文の追加対応

| 経路 | 差分 |
|---|---|
| 検証専用 `PieceVisualCard` → `pieceLayout.js` → `pieceRenderer.js` | Androidの明示的な検証入口で、版 `piece.rn_android_bitmap_preview.prototype.v1` と本文・内容・レシピの3ハッシュが一致するプレビューを受け取る。既存の折り返し計測から選んだ行を、画像の本文領域と同じ幅でマウントする。通常の作成・保存・本人詳細の出力判定は既存版を使用する。 |
| `PieceTextMetricsModule.java` → `PieceAndroidBitmapCanvas` | マウントされたPaperの文字レイアウトを使用。各行の文字と余白を照合し、実際の行の開始位置を基準にレシピの配置へ置き直す。小数座標で配置した後の画素が本文・ブランドの各領域内に収まることを検査する。検査を通った画素を、1080×1350または1080×1920の一枚の不透明Bitmapへ合成する。 |
| `PieceAndroidBitmapCanvas.onDraw` → `captureAndroidBitmapCanvas` | 同じBitmapを表示とPNG圧縮に使う。描画・対象・紐付けが有効な場合のみ、アプリ内の一時ファイルへ出力する。対象の差替え、離脱、モジュール終了や失敗で取得が無効になったファイルを削除する。 |
| `piece_v2_generation.py` → CMEE・独立本文検査 | 明記された対象を伴う「受け取りました／受け取りませんでした」「閉めました／閉めませんでした」を既存の動作文に追加。既知の日付表現や自己理解モードの原文保持を適用し、疑問・未成立の条件・別欄で補った断片は引き続き拒否する。 |

まとめビルドでAndroidを確認する場合は、リポジトリのルートから `PIECE_RN_ANDROID_BITMAP_GROUP=1 node tests/native/piece-rn-canvas-fixtures.cjs > tests/native/piece-rn-android-bitmap-fixtures.json` で合成8ケースを生成する。検証用checkoutの `index.js` を一時的に `import './tests/native/piece-rn-android-bitmap-entry';` として、既存のPaper Android手順で起動する。生成JSONと入口の差替えは検証用checkoutだけに置く。検証画面はPNGの寸法と構造、ハッシュを確認し、取得したファイルを解放する。最終画像の原寸目視、描画時間、sRGB、写真保存・共有、通常保存・本人再表示の受入れはまとめビルド後の範囲。既存配布物・稼働設定・公開API・DBスキーマへの反映は未実施。[週次レビュー§144](../weekly_reviews/Cocolon_Weekly_Review_20261031.md#piece-android-bitmap-prototype-20261104)


<a id="piece-paragraph-os-result-srgb-20261104"></a>
## 2026-11-04 — 原文の段落、OS操作結果の再確認、Android PNG色特性

| 経路 | 差分 |
|---|---|
| 保存原入力 → Piece source・plan・独立本文検査 | 同じ欄の成立済みの行を、それぞれ既存の段落へ入れる。句点なしの明確な動作文も各行で照合し、語句や句点を追加しない。句点付きの完成文の改行も保持する。3段落・6文・420文字を越えれば拒否し、段落を連結して収めない。原入力の別欄、未完の行、未解決の指示語を補わない。 |
| 本人詳細 → pieceExport → Photos／Share → 明示再読 | 端末側の処理へ渡した後に画面が一時停止しても、本人・Piece・保存版・本文等のハッシュ・権限へ結び付いた処理状態と結果だけを保持する。本文・画像・描画対象は既存どおり破棄。稼働設定の再確認後に同じ本人レコードを明示的に取得した場合だけ結果を表示する。処理中は同じ画像操作を二重開始しない。本人・画面・保存版・確定した権限が変われば保持情報を破棄する。 |
| Android試作Bitmap → PNG → 既存PNG検査 | Android 7の出力はIHDRの寸法・RGB・CRCを照合し、標準sRGB宣言を補う。エンコーダーの元の画像データは変更しない。Android 8以降は不透明sRGB Bitmapを明示作成する。検証専用画面は既存のsRGB検査に不透明RGB指定を渡し、透明度を持つPNGも拒否する。 |

OSへ渡す前に確認が途切れた操作と、OSへ渡した後の結果不明を区別する。後者は成功へ変換せず、写真アプリ等で結果を確認できる案内を出す。共有先や外部の送信完了は保持・判定しない。ビルド、端末の権限ダイアログ・共有画面、AndroidのPNG実出力・描画時間・通常保存への採用は確認が残る。[週次レビュー§145](../weekly_reviews/Cocolon_Weekly_Review_20261031.md#piece-paragraph-os-result-srgb-20261104)

<a id="piece-source-delete-exclamation-20261104"></a>
<a id="piece-literal-save-detail-cache-20261104"></a>
<a id="piece-question-boundary-share-result-20261104"></a>
<a id="piece-literal-reservation-recovery-20261104"></a>
<a id="piece-one-hour-finite-format-20261104"></a>
## 2026-11-04 — 保存元・形式・詳細の復帰、原文・留保と共有結果の保持

| 既存経路 | 現在の責務 |
|---|---|
| `InputPieceActionArea` → 保存入力GET → `PieceCreateController` → preview | 保存元GETは既存APIのrequest-local停止判定を共用し、adapter読取中の停止を成功時・失敗時とも既存の停止codeへ閉じる。 preview作成・画像設定PATCH・保存POSTのservice全体にも同じ判定を適用し、内部の保存元確認失敗が重なっても停止通知を失わない。RNの既存runtime再確認へ接続し、旧入力拒否を残さず、再許可後もGETを自動送信しない。保存権限停止に伴うsetContextの中断は、変更／不正／無効／競合contextを確定してからabortする。同一contextを維持する枝だけ保存要求を保持して中断し、同期abort callbackの新しい本人・入力・停止状態を外側の旧contextで上書きしない。保存元取得・作成の確定した競合だけを明示再取得へ進め、新しい作成キーでGETと作成を分ける。閉じても古い参照の通常作成へ戻さない。結果不明の作成・画像変更・保存・取消は元の要求とキーを保持する。前候補へ戻れない元POSTが確定CONFLICT・FORMAT_NOT_ELIGIBLE・VISUAL_SELECTION_NOT_ALLOWEDを返した場合は、通常の保存入力GETの再確認を出す。現在プランで選択形式・画像設定が拒否されても、GET成功だけでは作成せず、別の明示操作で新しいキー・既定設定のPOSTへ進む。PATCH自身の拒否と結果不明・保存／取消はこの解除に含めず、元の要求とキーを保持する。元POSTの確定source・形式・画像設定拒否は、閉じた後も本文なしで保持し、同じ本人・保存入力・元キーの画面移動・稼働設定更新・アプリ休止では新しい操作tokenへ更新する。別本人・入力・元キーと画面破棄では破棄し、同期通知中に選ばれた新しい入力の状態を外側の復帰処理で上書きしない。復帰通知中に画面が破棄された場合も旧controllerを再利用しない。作成目的の保存入力GETは、その取得自身の成功と既存context世代に連続操作を束縛する。中断・拒否された旧取得や、成功返却後に閉じた／切り替えた旧作成処理が、新しいGETだけの再確認結果をPOSTへ進めない。通常の作成操作と、再確認GET後の別の明示作成は維持する。GETも409／422なら確定失効として表示し、自動再作成しない。 明示選択形式のPOSTは、処理中／結果不明と受信確定後の一時休止で、同じホスト・本人・保存ID・元キーに限り本文なしの選択要求とキーを保持する。復帰時の自動GET／POSTはなく、本人の明示操作で同じPOSTを確認する。client設定OFF中は非表示・通信なし。現在APIのAuth／Feature拒否と、本人・保存ID・元キー変更・画面破棄の確定境界は維持する。 |
| `MainTabs`の既存保存復旧情報 → 作成ホスト | 保存枠の確定拒否も元の保存要求とキーで明示再試行できる。既存の本人・入力ごとの復旧情報に本文なしの拒否状態だけを保持し、新しい画面からも未保存と結果不明を区別する。再試行を開始した後の応答消失は結果不明へ戻す。プランやsource変更の現在の適格判定を迂回しない。 |
| `PieceOwnerHistoryScreen` → `PieceOwnerHistoryController` → GET／DELETE | 詳細GETの一時失敗と通信中のアプリ一時停止・稼働設定読込みでは、同じ本人・画面の選択IDと既知の公開変更案内だけを本文なしで保持し、復帰後に同じIDを明示再取得できる。保持状態を組み立ててから旧通信をabortし、同期的な本人切替で旧IDを書き戻さない。旧ボタンのtokenと遅延応答は失効し、自動GETは行わない。古い本文・行版を表示せず、成功後に最新詳細と変更案内を表示する。visibility PATCHの応答消失・通信中の一時休止も、同じIDと不明案内だけを保持して明示GETへ進む。PATCHを再送せず、GET成功時も未確認の変更成功案内を出さず現在の公開範囲を表示する。削除結果不明は従来どおり同じ要求・キーを一時停止と設定再読込を越えて保持し、詳細再取得より優先する。本人・対象・確定した読取／削除権限の変更や画面破棄は既存の破棄条件を使う。 |
| 保存原入力 → CMEE `piece_source.py`・`piece_v1c.py` → 独立本文検査 | 11/9の補助経路AR-04では、保存済み有効mode内の全文読取済み・明示本人・相手1／対象1が書かれた「頼む／相談する／伝える」の肯否過去を既存KEEPへ限定接続。伝えるの曖昧な「に」受動は拒否を維持し、相談から承諾・助言・解決、伝達から理解を足さない。原文・二欄・留保・時点・否定を保持し宣言へ昇格しない。今回新8本文、旧10不変／拒否2、3351局所PASS。実service／既存review＋隔離SQLで18作品をpreview→保存→非生成owner再読し、本文・recipe・renderer等12field同一／保存消費各1を確認。API作業source f3b5e93e・未配置。合成Auth／先行Emlis provider・SQL callbackであり、一般本文／refined／実DB／native画像・実機の完成ではない。 回収元は既存CMEE natural_reply_meaningの有限節／格／能受動reader。旧KEEP作者と独立保持検査を通し、source／意味型／公開payloadは変えない。検査は既存`ai/tests/test_cmee_piece_finite_request_reuse.py`と新`ai/tests/test_cmee_piece_request_saved_pipeline.py`。既存preview／save／ownerの配線は新設せず、その一巡へ新本文を適用する。[実結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md)。 有効な保存元モードと各文の有限終端を確認する。明示一人称・既存感情label／degree・「感じ」の丁寧8形を、自己理解でも既存KEEP／宣言不適格へ接続する。選択bindingと共用するprivate matcherの現在肯定1形は句点に固定し、本文保持の否定／過去／感嘆符を現在の選択根拠にしない。保存済み有効mode内に限り、無selection・未保存source・別主体・問い／引用／条件・無句点／未知活用へ拡張しない。既存の動作文・明示一人称の自己表現は、単一の「！」「!」も含め原文・証拠位置を保持する。自己表現と完成動作に添えた既存の留保を同じ有限判定で保持し、主体・欄・段落・順序を結び替えない。既知動詞の句点・感嘆符付き「ます／ません」と、既存の肯定・句点付き「する。」を自己理解でも扱う。既存留保の丁寧否定「分かりません／わかりません／とは限りません」と各過去形、「迷っている」を同じ原文保持経路で扱う。保存済み有効modeのliteral fallbackでは、「まだ＋単一読点（、／，／,）＋任意の水平空白＋決めて＋いません／いませんでした／いない／いなかった＋単一終端」に限り、既存の有限留保として原文を保持する。globalな不確定cue・作者・意味型・形式は変更せず、「読む日は」等の対象挿入や自由な前後節は新たに受理しない。新しい活用経路は問いcueも局所検査し、全体の不確定判定や作者を変更しない。既存のdirect／focal／本人評価とそれらのscope構文は単一の「。／！／!」で認識し、原文・意味node・scalar／UTF8根拠を正規化しない。既存の条件・理由・譲歩・時点に含まれる自己topicも、単一の「！」「!」を句点と同じUnicode scalar 1文字分の照合用viewで読み、source・唯一作者・独立本文検査を同じ境界へ接続する。原語・元記号・主体・否定とscalar／UTF8根拠を保持する。願望と比喩が曖昧なliteral感嘆符は原文の全順序を保ち、新たな願望判定・意味型・宣言適格を足さない。焦点・本人評価の「のは＋既存読点」直後の水平空白は対象captureから外し、裸名詞・既存参照の誤拒否を解消する。新しいgap armは空白や読点の途中で止めず、旧0gapの読点扱いを変更しない。対象内部の空白・元fieldと各参照／評価／scopeの座標は保持する。直接wishの既存dutyでも、直接構文が成立した場合は唯一作者が同じ対象／述語の境界を使い、独立検査と不一致の本文を出さない。意味・dutyとliteral感嘆符のKEEP優先は変えない。本人topic内の既存operator字面＋直後読点と既存wish末尾を、単一の「！」「!」も句点と同じUnicode scalar 1文字分の終端viewで読み、SOURCE_FIRST_PERSON_TOPICの作者・独立本文検査へ接続する。同じtopicの最終operator読点後にも既存の空述語拒否集合を適用する。形式一覧のauthor-free検査も共通の有限判定を使い、本文を再生成せずshort_essayのofferだけを受ける。同一本人scopeの前節では、本文先頭に完全な「どうしても／どうやっても」があり、直後が非ひらがなか末尾の場合、その語内の「も」だけを参加者照合から除く。後続のは／が／も・読点・依存／伝聞と既存の疑問・空本文／bare述語の拒否は保ち、原文・scope型・本人評価／焦点の根拠座標を維持する。「は」や省略可能な読点の後にSPACE／TAB／全角SPACEがある同じ既存構文も、副詞の照合viewだけで水平空白を除いて読む。原文・根拠座標と副詞のない従来枝は変更しない。新armの疑問判定は既存の有限留保と共用し、一般の副詞・助詞解析へ広げない。typed scope・新しい条件命題を追加せず、単純literal感嘆符のKEEPを維持する。既存の原文KEEPでも、両節の明示一人称が同じで、既存の有限留保末尾・既存operatorと直後読点・完成した自己表現を照合できる場合だけ、同じ短文エッセイの形式制約へ接続する。原文・意味型・duty・願望／比喩の未分類は保ち、新しいsource受理は足さない。異なる本人表記・無読点・未知活用や未証明の境界は今回の制約に含めない。「さよなら」の語内「なら＋読点」も旧句点topicと同じ表面上の境界に揃う限界があり、条件の意味証明・一般言語理解とはしない。KEEP・読点なし・読点前gap・未受理sourceの正の文法は変更しない。本人評価・焦点構文の対象内にも、有限な留保表現・漢字動作名の「する」・明示の「が／は／も＋ある／ない」と既存の条件／理由／譲歩operator＋直後の読点がある場合は、同じ短文エッセイだけの形式制約を適用する。型付きscopeを追加せず、書かれた条件と本文・根拠を保持する。名詞・地名内部の「なら／ので」、読点なし・読点前の空白、未証明の語尾は新しい判定に含めない。唯一作者の既存編集後に非KEEP文の元記号を復元し、独立検査も元記号を要求する。既存literal自己表現の感嘆符文はKEEPを優先し、既存の原文・宣言不適格を保護する。構造化表現は既存句点版と同じ明示性・時制・留保条件で形式を判定し、感嘆符自体を強い意思の根拠にしない。先行文が原文保持KEEPの場合は、後続の参照付き自己表現の明示一人称を残し、本人topic省略による独立検査不一致を防ぐ。既存の本人評価・直接wish・焦点構文では、検証済み対象全体が「分から／わから＋ない／なかった」「迷って＋いる／いた」「まだ決め＋ていない／ていなかった」と「こと／もの／時間」に完全一致する場合、その対象内の語を本人の判断に付く留保と誤認しない。対象を保持したまま既存の宣言形式を選べる。自由な前後文脈・読点・条件・たぶん／おそらくと、評価やwish自身の否定・過去・留保は従来どおり制限し、一般の名詞句・「とき」へ広げない。既存role bindingは、名前labelの値となる役割付き名前・inlineの名前付き所有者も完全なphrase先頭で照合し、名前自体を役割へ置換して意味を変えない。同じlabelの「が／も」は名前直後の有限copula、「を」は直後の「に＋有限のする／願望／否定・過去形」を単一終端まで確認した場合だけ同じidentity拒否へつなぐ。recipientとして名前を聞く・伝える・相談する通常参照は保ち、旧「は」判定の範囲と動作を変更しない。新たなlabel／正の文法・命名の一般理解は追加しない。名前labelと「は」前後・既存identity operator前の水平空白でも名前自体の話題を拒否し、氏名と有限な名付け／名づけの表記を同じ拒否へつなぐ。命名の名詞用法を会話topicにする通常参照は維持する。既存ひらがなの集合・親族語拒否に漢字14表記を完全一致で同期し、皆川さん等の部分一致は拒否しない。新たな名前辞書・集合作者・一般命名grammarは作らない。非過去の無句点、未知stem、一般copula、留保単独へ拡張しない。空述語を拒否し、願望・比喩の分類、新しい関係や宣言適格を作らない。 |
| 保存原入力 → `piece_v2_generation.py` → 既存CMEE・独立本文検査 | 既知stemの過去形と、明示終端でのみ許す非過去を同じ既存readerで照合し、原文を変えない。新たな非過去・plain-suru経路では、助詞だけで終わる未確認の対象や未完の条件・伝聞を受理しない。「ほとんどの」「どこにも／どこにでも」「どうしても／どうやっても」の非疑問を保持。誰／だれ＋助詞の「も／でも」も直後が非ひらがなか末尾の場合だけ不定表現とし、もらった／もぐった等の語頭を助詞とみなさない。曖昧なひらがな続きと「どこからも／どこででも」は追加対応に含めない。既存の感情選択経路全体の一般文法を完全判定する変更ではない。 |
| `pieceExport` → `PieceOwnerHistoryHost` → 通常履歴／保存直後詳細 | 画像準備とOSへ渡す直前のexport GET・書き出し記録POSTが確定停止を返す場合は、その停止情報を一時画像の削除失敗でも保持し、画像操作を止めて既存の稼働設定再確認へつなぐ。同じ設定のまま準備を繰り返さず、再許可後も自動再送しない。停止処理の同期abortで本人・対象・無効化・画面破棄が選ばれた場合、旧通知や新しい本人への設定再読を戻さない。背景化後の遅い停止も処理中のまま残さず、OS開始後の完了・結果不明は維持する。検証済みのPiece専用non-base64 file URIの共有は、最終の本人・保存版・canvas照合から同じ同期処理内で既存`NativeModules.RNShare.open`を開始する。固定RNShare wrapper内のAndroid base64判定待ちを挟まず、待機中に失効した画像の遅延共有を防ぐ。両OSの既存option・返値整形、OS開始後の結果不明と一時コピー寿命は保持する。nativeが完了・取消を確定できない共有応答では、画面がactiveのままでも既存の結果不明案内を出す。成功や共有画面の終了へ変換しない。同じ保存版の明示再読にも結果を保持し、二重共有と外部参照中のコピー削除を行わない。 |
| iOS view-shotのPiece専用一時PNG → `pieceExport` | 非atomicな書込みの失敗時は、その処理で作った途中pathをnative側で削除する。URIを得ていないJSはOSへ渡さず、元の失敗を表示する。通常caller・書込み成功の経路を保持する。 |

| 詳細と画像準備の既存接続 | 責務 |
|---|---|
| `PieceOwnerHistoryHost` → export準備 → 既存本人detail GET | 画像準備の版・hash・rendererが表示中の詳細と異なる場合、旧版での準備を停止し、同じPieceを明示再読する。準備API応答の本文・保存版を自動採用せず、詳細GET成功後の別操作で画像を準備する。通常履歴でも現在表示中の同じIDだけを再読できる。一時失敗時は旧本文を落とし、既存同一ID再試行へ進む。本人・対象・権限・画面・削除結果不明の境界を越えない。 |

本文・否定・記号・段落・同文の重複は原文どおり保持する。既存の完成動作文では「を」の前後にSPACE／TAB／全角SPACEがあっても、既知の動詞と有限活用を照合用viewで読める。「何 を／なに を」の同じ空白は既存の疑問cueを隠さず拒否する。原文の空白・否定・句読点・欄と根拠はそのまま保持し、改行・NBSP・未知動詞・疑問・未完の文は新たに許可しない。比喩等も新しい願望へ解釈せず、語彙の品詞や一般文法を完全判定する仕組みは追加していない。新しい意味型・語彙辞書・API・DB・描画版なし。ビルド、本番配置、DB適用、端末操作は未実施。Androidの通常作成・保存への採用とOS操作の受入れは残る。[週次レビュー§170](../weekly_reviews/Cocolon_Weekly_Review_20261031.md#piece-before-object-particle-pause-20261105)


<a id="piece-subscriber-visual-settings-prebuild-20261107"></a>
## 2026-11-07 — 画像設定の新権利・ロック案内と旧client互換（候補）

| owner | 今回の責務・境界 |
|---|---|
| RN PiecePreviewModal | 全12色の見本、Free初期2色以外の鍵、Free比率／ロゴのグレーと案内popup。権利外操作は変更要求を送らず、candidate identity／visualToken／保存判定を維持 |
| RN pieceApi | 対応clientのheader3交渉、新しいtier別完全caps組と旧caps組を厳密受理。Free暗色required_smallの保存再読。異なる権利組の混在は拒否 |
| API api_piece_v2／quota／visual | server tierでFree初期2色／加入者12色・両比率・ロゴ有無を判定。Premium本文形式選択とquotaは保持。無指定／2に新capsを強制しない |
| API owner_service | 新Free暗色を解釈できない旧clientだけ、そのrecipeを既存queryのLIMIT／keyset前で除外し、受信後も照合。旧paid暗色・header2の12色と新clientの全再読を保持 |
| 既存未適用palette SQL | 保存recipe CHECKのテーマを12色へ、required_smallを初期2色・4:5へ拡張。旧保存物・権限・RLSを変更しない |
| 共通UI | CocolonButtonの右下12指定を削除、radius999で大ボタンをカプセルへ。Account検索／Piece保存の局所overrideも修正。入力・作品の論理canvasは不変 |

API候補は5065730ead6fc97a47a03858d0707bbf3e1c568c、本番liveは2c259f0e。配色SQLと新receipt SQLは本番未適用、receipt readinessは無効のまま。次はSQL→API指定配置→必要確認→一回のまとめbuild・実機。分析は通常finiteの限定改善をAPI配置で反映し、研究4Bを自動採用しない。保存済みcurrentの再利用と月次当時版を区別する。

詳細な新プラン正本は [visual recipe §6](../../Cocolon_Piece/pce5_visual_recipe_export/Piece_Visual_Recipe_Contract_20260808.md#6-plan-matrix)、全結果・未確認・次操作は [第10回§12](../weekly_reviews/Cocolon_Weekly_Review_20261107.md#piece-ui-prebuild-preparation-20261107)。STRUCTURE_MAP_DELTA_PRESENT（既存画像設定権利・対応交渉・owner互換の限定拡張）。今回のcode候補を本番・build・実機受入れへ換算しない。


## 2026-11-07 — 全残件再点検：原入力全次元と本人操作・旧公開互換

現Piece関連96file（RN41／API46／SQL9、計42,010行）を全文照合。9場面の単独／全複数、通常5感情各3強度／自己理解、二欄の配置を組み合わせた320合成入力で、元7field・座標・選択／強度の保持と、本文へのmetadata自動追記0を確認。本文は二欄原文だけという11/1決定を維持し、一般日本語理解の合格にはしない。

`PieceLibraryScreen.js` は共鳴POSTだけでなく既読副作用のあるdetail GET／一覧・未読等も開始owner・auth世代・signalへ束縛し、古い選択・応答の混入を防ぐ。旧recommendのprofile照合が失敗／不正の場合を公開許可へ変換しない。旧公開metricのread-modify-write競合と公開ID別名を、既存table／本人照合・旧alias互換を保って修復中。新table・公開機能の有効化・既存反応の一括移行はしない。

全API Piece試験のCPU再検査は11,516 PASS／161 FAIL／ERROR・SKIP0、native17 deselected。161は後続の本文仕様（反復一人称の省略、短い完成文の非padding、後続文法、過去形保持）と旧期待の不一致として個別分離。期待改変・skip／xfailは0で、全成功とは報告しない。native・実DB・実機の成功へ換算しない。追加修復の検証・反映、既存失敗の詳細は第10回§15へ。iOS7501とMashの大ボタン／Piece今回確認は保持し、この後の修復全体を実機確認済みとはしない。

旧公開互換の修復を確定し、API6385606a（親6657a9cf）へ20pathを保存・全bytes/SHA/親/tree/path/PR3 head一致確認。source許可後のcanonical/旧aliasは `piece_generated_identity.py`、型別lookupは`piece_generated_access.py`、全aliasの既読/反応/metric再読は `piece_public_read_store.py`／service、状態とcounter同transactionは `api_piece_runtime.py` と新SQL `20261107040354_piece_legacy_metrics_atomic.sql` → `20261107040430_piece_legacy_reaction_alias.sql`。新table／一括移行／V2公開有効化0。rootのPiece174＋follow6は180 PASS／FAIL・SKIP0。既存PostgreSQL16 CIに独立接続9件を追加して実行中、DB適用／配置は未実施。広域CPUの11,516成功／161旧期待不一致はdbディレクトリを対象外にした実行で、その中のnative17もdeselected。全native試験が17件だけとはしない。


## 2026-11-07 — 全残件再点検の最終追加修復・反映記録への接続

旧公開source／canonical／aliasの許可と原子更新をAPI6385606a以後の候補へ保存した。実DBにはmetrics_atomic→reaction_aliasの順で適用、実登録版20261107045211／20261107045213。2関数原文・SECURITY INVOKER・search_path・service_roleのみのアプリ実行権と既存4tableのRLS／既存CRUDを照合。個人row取得／DML／一括移行／新table／V2 public有効化0。API30c7の既存PostgreSQL16 CI42340598228は全step成功し、新独立接続9、入力材料等108、B12 native46の実成功を確認。RNの入力／Piece／owner回帰21suiteは1547 PASS、Linux CIでも1380＋167 PASS／skip0。iOS7601は既存内部グループTestingだが、今回追加修復の本人一巡受入れは未確認。旧未採用V4単体19失敗／Canvas stage83は未解消で、通常bitmap v1/v2の結果へ混ぜない。

この追記より前の候補／未配置／点検中の記述は当時の履歴。最新source・全CIの実結果・配置と配布・未確認は[第10回§15.10](../weekly_reviews/Cocolon_Weekly_Review_20261107.md#input-contract-repair-final-20261107)を参照する。7,817blob一致を全意味読了とせず、一般意味品質・保存currentの本人再解析・月次当時版の保持・実環境受入れをそれぞれ区別する。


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
## 2026-11-09 — AR-04 Pieceの4B候補を既存CMEE・保存へ接続

API `95e1b5d6c6d68b17fadaae3c982ebaa87eed1d79`、設計先行差分`b2d33ace47a09fc070759775f9bf008cb74a1781`。通常／明示選択refinedの保存sourceを`PIECE_MODEL_BODY`へfreezeし、専用promptのstrict `body_blocks`候補を受領、既存Engineのsemantic_input→CMEE本文意味保持→B8→author-free Safety→B9→通常preview／saveへ接続した。新`PieceModelInputV1`はprivateで、既存PreparedRequest／CandidateReceiptを再利用する。モデルにplan・format・権利・Safetyを決めさせない。

初期modelはshort_essay単独、既存有限source／plan資格と全文保持を確認できる範囲に限る。旧作者との完全一致をmodel armだけ除き、格・voice・否定・時点・留保・感情所有・追加／欠落を検査する。既知の常体／丁寧体差、独立SELF節順、閉じたSELF省略を許容する。実名抽象化・参照・scopeは既存S7を迂回しない。未知書換えは採用しない。一般自由文を4Bへ全面委譲した実装ではなく、AR-01反転・一般再構成は残る。

既存共有4B natural/base経路をPiece専用promptで使い、Analysis adapterや旧Q&A composerを使わない。`PIECE_MODEL_SOURCE=shared_4b.v1`明示選択、default/offは既存作者を保持。provider失敗時の有限作者fallback・自動retryはない。期限240秒／2048token／送信64KiB／受信256KiB。RNはpreview POSTのみ250秒にし、source GET／再読／PATCH・owner切替／cancel境界を維持した。

同processで重なる同owner/key/request/source/runtimeだけ取得を共有し、SQL ACK待機中まで一時receipt leaseを保持する。別指紋は競合、各callerのsource／tier／runtimeを再検証し、cancel済みcallerへlate結果を返さない。全caller cancelなら取得をcancelする。SQLが保存の正本であり、他process間のexactly-onceや永続予約を主張しない。保存後の再読、visual変更、save再送は4B／旧作者を呼ばない。公開wire／DB列／recipe／本文版は変更なし。

CPUの対象17suiteは854 PASS、追加有限scope＋独立変異＋並行処理は70 PASS（集合重複を合算しない）、provider／runtime再確認70 PASS、Safety互換8 PASS。RN6suite490 PASS。normal3planでは旧作者と異なる本文「私は同僚に資料の確認を頼んだ。」が既存隔離SQL保存・再読まで固定され、実Q2 A/C保存補足も別sourceのままmodel receipt→visual変更→保存／再読へ通った。各モデルtransportは初回1回、quota消費1、原入力／Emlis thread/eventsは不変。ここまでのprovider応答は合成固定値で、実4Bの呼出し実績と分ける。

途中のmodel保存5失敗はSavedOriginalの属性名接続を修正して全5成功。広い再検査のnative DB192 setup errorはlocal PostgreSQL未設定による対象選択ミスで、nonnative集合へ修正した。eligibleからshort_essay単独を許容するSafety互換1件を明示変更し、旧有限writerの全3format保持と本文変異拒否を検査した。既知の旧161失敗、前回native V4の同19失敗、live migration／配置／統合配布／同版native画像・本人端末の未完了を今回成功へ含めない。GPU実測結果は直下の実測欄に追記する。

STRUCTURE_MAP_DELTA_PRESENT。詳細設計は補助経路活用設計§7.1、全file対応は01A末尾。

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
## AR-04 原文の評価・留保を4B作者へ接続

**11/9・AR-04続行（`674b5225f841a7dd1d41cbbd88395d2acebb3e42`）：** 既存の本人評価frame・公開役割bindingを、原requestとPreparedRequestの再導出一致を確認したうえで欄別の生成条件へ投影し、設定された4B候補取得へ接続した。原文・SYSTEM・本文の採否検査は保持し、期待正文の注入・生成後修補・追加推論はない。固定affb重みの16材料（前回失敗2＋一人称6対照＋新規架空8）を各2条件で実生成し、同じCMEEの採用は11→14。評価述語欠落2と二欄の「まだ」欠落1を修復、一人称6対照は本文byte同一。氏名残存2は拒否を維持。隔離SQL96試行は旧33保存／15拒否、新42保存／6拒否、保存後0生成。新重み・通常selectorは未採用／OFF、GPUは元base／既存Analysisへ復元しhealth・前後control一致。一般品質・氏名抽象化・同版画像／通常統合・本人端末、AR-01反転と他ARは未完了。

`piece_model_source.py`の既存意味frame投影と、`piece_v2_preview_service.py`のtrusted source request接続を利用する。新規は`test_piece_model_authoring_constraints.py`／`test_piece_model_authoring_application.py`の2testで、source資格・本文採否・公開DTO／DB／RNは拡張しない。関連756 PASS、5path反映。詳細は既存trialの同anchor。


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
## 2026-11-09 AR-04 全文有限動作の生成条件 — Piece差分

**11/9・AR-04最新：** API `39e31584`。既存の有限節／活用／格読取を、全文が既知動作であるsource partの生成条件へ接続。異なる一人称が続く二動作の第二否定を修復し、固定e924の同18材料は14→15採用。最終隔離SQL108は旧42保存／12拒否、新45保存／9拒否、保存後0再生成。途中の受動時点・別欄評価の退行を避け、受動欄／混在partは元条件を維持する。評価の過去時点・未決定対象の2rawと、模型作りのsource資格外は残る。新学習0・重み不変・通常未採用／selector OFF。GPU元提供PID36489へ復元、healthとEmlis／Analysis前後control一致。本番・本人端末・一般品質・AR全体完了ではない。

`piece_model_source._source_action_constraint`は、既存`piece_source._finite_self_person_action_account`の全文資格と`natural_reply_meaning._clauses/_FORMS/_arguments`の一意な完全節読取を再利用する。各source partの全sentenceが既知の明示SELF・頼む／相談する／伝えるの事実過去として成立した場合だけ、欄別`control.authoring_constraints.field_slots.<key>.required_actions`へ本人表記、原文活用形／述語、肯否、時点、事実性、voice、相対日、格と相手／対象、scalar範囲を渡す。受動文を含むfieldでは全動作条件を追加せず、同partの別fieldは独立させる。評価・感情・opaque文・未決定を含む混在partは従前の送信内容を保持し、既存の名前・評価条件も失わない。原requestからのPreparedRequest再導出一致、原入力7fieldと本人補足の分離、SYSTEM、条件なし既定送信bytes、独立採否／S7、保存後非生成再読、公開DTO／DB、selector既定OFFは維持する。期待正文、生成後修補、新しい受理文法、別作者は追加しない。

| Repository/path | 今回の現責務 |
|---|---|
| API `ai/services/ai_inference/piece_model_source.py` | 原request／PreparedRequest一致と全source partの完全有限動作被覆を確認し、受動fieldを除く欄へ動作条件を投影。混在partの旧送信内容を維持 |
| API `ai/tests/test_piece_model_authoring_constraints.py` | 六一人称・動作ごとの肯否、完全節／欄境界、受動field抑止、混在partで旧条件保持、source改変拒否を確認 |

開始版651f1f38に対する最終製品差分は上記既存2pathだけ。途中の`piece_v2_content_policy.py` helper抽出は撤回し同版へ復元、採否検査・公開型・DB・RN・新作者は不変。最終17file940 PASS／47.98秒・既存warning1。最終Piece CI42635458286はcompleted／success（2026-11-09T14:35:18Z）、model17file940 PASS／35.39秒・既存warning1。Analysisは最終headの変更pathでは起動対象外。STRUCTURE_MAP_DELTA_PRESENT。新規fileの追加や全repository意味監査ではない。

最終の同18材料・108隔離SQLと、累計53 HTTP／最終追加0 HTTPの由来、途中不採用・残差は[実結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-finite-action-source-conditions-20261109)とweekly§50へ戻る。

今回の全文有限動作条件と保存結果を継承し、評価の過去時点・未決定対象・混在文章の意味保持を改善する。同じ条件追加の周回や保存e924の完了48更新を再実行せず、教示と意味単位の不足へ戻る。模型作りの名詞形対応外はmodel誤生成と分けてsource側へ残す。一般再構成・同版画像／通常統合・本人端末、新候補の通常採用は未完了。AR-01の役割反転と他ARの新規活用も継続残件。


<a id="piece-activity-source-natural-narrator-20261110"></a>
## 2026-11-10 AR-04 — 活動名source資格と候補の本人語り

**11/10・AR-04最新：** API625b470で、既存自己評価の対象資格へ漢字／カタカナstem＋「作り」の活動名を限定接続。同じ保存5b1の26rawは25→26採用、新78隔離SQLは78保存／0拒否。固定重み・同26USERへ文体指示一文だけを加えた実4B比較ではFRESH12の不自然な「おれが、」が原焦点語順へ戻り、意味保持のまま自然さを局所改善。他25rawは同一、新26採用／新78保存。指示一文を既存候補promptへ反映した最終APIはc70671a8。現送信との完全一致は25例、FRESH03の新source条件付きUSERは実4B未確認。追加学習0・通常重み未採用／selector OFF、一般文章品質・同版画像／通常統合・本人端末・AR全体は未完了。

既存`piece_source._personal_evaluation_shapes`のbare自己評価（`は`／`にとって`）だけへ、既存`_SIMPLE_NOUN`で全文照合できる漢字／カタカナstem＋「作り」の活動名を限定追加。stem中の何／誰、空stem、助詞・有限節・参照・内部空白・引用・曖昧なが焦点は新armへ入れない。対象名詞句全体・本人表記・評価base／程度／肯否／時点／留保・原文／根拠座標を保持し、「模型を作った」等の実行済み行動には変換しない。共有の名詞文法・公開型／DB・独立CMEE／S7・原入力と本人補足・保存後非生成の責務は維持する。

既存`piece_model_source.SYSTEM_MESSAGE`へ実比較した共通一文を接続し、作者・受領／意味検査・保存のownerは維持する。実比較は全26の旧USERを固定した診断である。現在のcandidate SYSTEMとは全26一致し、現在のsourceから導出したUSERとも25例がbyte一致する。FRESH03だけは今回source資格が成立して評価条件が追加され、旧USERでの実生成／意味検査／保存は確認したが、新USERによる実4B生成は未確認。診断再受領の26／保存78を通常アプリ経路の成立へ換算しない。selector OFF／5b1通常重み未採用を維持する。

STRUCTURE_MAP_DELTA_PRESENT。API625b470＋c70671a8の累積5pathは01Aの同anchorへ。source再受領26／SQL78と新文体raw26／SQL78を分離し、未実施の一般文章・native画像・本人端末へ拡張しない。最終model17fileは1000 PASS／87.28秒・既存warning1、新活動名37 PASS／2.70秒。合計1037はこの二つの非重複集合だけで、旧2file再確認309 PASS／1 FAILを加算しない。既存`test_short_bare_input_is_not_padded_to_satisfy_a_format`は、短い「僕は絵が好き。」を拒否する旧期待に対し本文を生成して失敗する。開始c9の同source関数へ戻した実testも同じ失敗で、期待変更・skip／xfailは行わず既存残件へ記録した。最終API c70671a8のPiece CI42721103246は全39step success（model1000 PASS／57.25秒、活動名37 PASS／2.28秒）。source625b470のAnalysis CI42720193625は全19step success。最終promptのみのpathはAnalysis起動対象外であり、最終API同headのAnalysis成功とは呼ばない。

[実結果・次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-activity-source-natural-narrator-20261110)。次は、新資格FRESH03を含む現在の生成条件と候補本文の一致を通常経路で確認し、意味保持済み候補の同版画像・保存再読へ接続する。FRESH07の常体／丁寧体混在等は一般文章品質の残件として保持する。今回の一文比較を周回せず、第三学習・重み通常採用へ自動進行しない。AR-01の役割反転と他ARの残件も継続する。


<a id="piece-current-wire-register-native-20261110"></a>
## 2026-11-10 現行FRESH03と同版本文／native検証

FRESH03の残っていた現行USERを実4B一回で確認し、既存の正しい本人本文とCMEE採用を保持、free／plus／premiumで隔離保存再読した。通常のsource／PreparedRequest／messages builderを使用したがtransportはdirect HTTP、保存は合成Auth／等価合成IDのPGliteであり、live統合ではない。別の文末統一一文は同26rawが全一致で効果なし、不採用。既存SYSTEM、有限読取、採否、保存後非生成の責務は不変。実31HTTP（Piece27＋control4）・187.4602546秒、元提供41729へ復元・health／前後control一致。新SQL3＋78＝81全保存、quota各1・原入力／Emlis不変・保存後0生成。

API fce72bccの旧短文1期待と後続4da69cdeの近傍3期待を、既決1..420文字・水増しなしへ整合。累積は既存4test＋workflowの5pathのみ。前段関連1142 PASSと現行選択41 PASSは別集合。全4file384 PASS／2 FAILで、残る過去参照のSELF表記／modal採否2期待は修正前fceでも同一失敗を確認し変更しない。RN4424976bのnative fixture／host／renderer test4pathへ同じ現行FRESH03保存preview／detailを接続し、旧fixture／legacy入力を保持。local1428 PASSはrenderer183を含む。fce版API CI42725970549は全39工程success、最終API4da69cdeのCI42727546907も全39工程success（model1000＋選択41）。Analysisは同headの変更path対象外で未実行。native CI42726292049の現行FRESH03 preview／saved／export Card／view-shot PNG4は1080×1350、byte／RGBA一致。本文2文・Emlisロゴを目視し、欠け／overflowなしを同作品の範囲で確認。canvas全体は旧WholeCanvasの失敗継続、ios-sourceはsimctl障害cancelled。製品renderer修正・全native合格・本人端末確認へ換算しない。

STRUCTURE_MAP_DELTA_NONE。通常重み未採用／selector OFF、追加学習・本番反映・署名配布・本人端末0、正式0/3。次のAR-04は、受動依頼と能動否定が同欄にあるFRESH07型の文末混在を、既存4B作者の自然文実現で改善する単位へ進む。保存5b1の原教師24行は全文確認済みでtargetは全て常体、明示受動依頼の丁寧体→常体と同欄の能動否定を組み合わせた例はなかった。この限定された教材被覆と実raw・既存の活用／同義表現知識から生成側の改修箇所を選び、同source前後・別題材・既成功対照を既存CMEE／保存再読まで確認する。原因・学習要否は未確定で、SYSTEM指示周回・生成後補修・第三学習／通常重み採用を自動実行しない。通常統合／本人端末・一般品質、旧canvas失敗／ios-source起動障害、AR-01反転と他ARも残件として保持する。 [実結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-current-wire-register-native-20261110)。


<a id="piece-register-coverage-learning-result-20261110"></a>
## 2026-11-10 既存4B作者の文末実現 — 2教材置換と同34比較

既存trainer／scope／SYSTEMを維持したfresh24行・48更新の一回比較で、既存作者からの実rawが5組変化した。文末混在3と受動表現1の修復を確認、単文1の常体化だけは品質改善へ加算しない。全34のCMEEは32→33、既知25rawを含む他29はbyte一致。受動否定を能動へ変える1例は残り、独立読解でも意味不一致、既存CMEEの拒否を維持する。source／readerを広げず、新作者・raw修補・fallbackはない。

実HTTP46、新SQL126は117保存／9拒否、旧基準78は再資格化のみ・再実行0。保存本文／recipe・quota各1・原入力／Emlis不変、保存後0生成。全工程482.039299秒、元提供42764へ復元・health／前後control一致。合成Auth／等価合成IDの隔離SQLでありliveアプリ一往復ではない。新c634は通常未採用／selector OFF。前回の旧5b1 FRESH03画像一致を、新c634のnative画像確認へ変換しない。今回新重みの画像／本人端末・一般品質／正式0/3は未完了。製品source差分・新pytest／CI0、STRUCTURE_MAP_DELTA_NONE。

次のAR-04は、REGISTER_HELD03に残る「頼まれなかった」という受動否定を能動否定へ変える生成を、既存4B作者の自然文実現側で改善する。本人が依頼を受けた側であることと、その依頼の非発生、原文の相手／対象・過去・本人表記を保持し、同入力前後・能受動／肯否の別題材・今回の成功対照を既存CMEE／保存再読まで比較する。今回の2教師・48更新・完了比較を繰り返さず、原因や次の改修方法を未検証のまま断定しない。CMEE緩和・raw修補・SYSTEM指示周回・追加学習／通常採用の自動実行はしない。新c634候補の同版画像・通常統合／本人端末・一般品質、旧native失敗、AR-01反転と他ARも残件として保持する。 [全実結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-register-coverage-learning-result-20261110)。


<a id="piece-negative-passive-order-result-20261110"></a>
## 2026-11-10 否定受動の文順だけの候補比較 — 全実験失敗

既存24行中23行・訓練SYSTEMとtrainer／scopeを保持し、ROLEFIT10のsource／target各2文順だけを反転したfresh48更新。fitは完了、比較は残時間条件で候補37／38取得の後に打切り、B2 after欠測・全実験FAILED_NOT_ADOPTED。paired37のCMEE36→35、35raw不変、FRESH12の言換えのみは品質改善へ加算せず、H03の能受動逆転未修復・A2過去消失の退行1で新8044不採用。

実45HTTP、新SQL123＝114保存／9拒否、旧102再実行0。本文／recipe等・quota各1・原入力／Emlis不変、保存後0生成。隔離合成SQLでlive Auth／DB／本人端末ではない。全工程485.889660秒、元提供43443へ復元・health／前後control一致。製品source／SYSTEM／reader・保存契約追加変更0、新pytest／CI0、STRUCTURE_MAP_DELTA_NONE。c634研究基準を保持し通常selector OFF、新8044／c634画像・本人端末未確認。前回の5b1画像一致を新重みへ移さない。

次のAR-04は、通常未採用のc634研究基準を保持し、既存4B作者で依頼の受け手・否定・過去を同時に保つ自然文実現の改修設計へ進む。REGISTER_HELD03とB2基準に残る受動否定→能動への逆転、A2の過去→非過去退行を対象に、相手／対象・本人表記・別欄と既成功文を保持する。文順だけの一回fitは不採用で閉じ、同fit反復・時間延長・欠測補完／追加生成・8044の次初期値／通常採用を自動実行しない。CMEE緩和・raw修補・SYSTEM指示周回は行わない。一般品質・採用候補の同版画像／通常統合・本人端末、旧native失敗、AR-01反転と他ARは残件として保持する。 [全実結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-negative-passive-order-result-20261110)。


<a id="piece-passive-role-conditions-result-20261110"></a>
## 2026-11-10 受動fieldのsource役割条件 — 本文2件修復と同版保存

API1ce24b8cのpiece_model_sourceで、既存finite意味witnessの役割・肯否・過去とsource_literalを、当該source part全体が完全被覆された受動含有fieldへ投影する。同fieldの各eventを別のsource／scalar範囲へ束縛し、active-only・非有限混在、曖昧受動への動作条件追加拒否、独立CMEE／S7・保存責務を保持。新source文法・期待正文・別作者／raw修補・SYSTEM変更はない。

固定c634・46材料のCMEE44→46、H03／B2の受動否定だけを修復、他44raw同一。新SQL162全保存・選択preview＝保存行＝detailの本文／recipe等一致、quota各1・原入力／Emlis不変、保存後0生成。旧114は再実行0、合成Auth／等価合成IDの隔離PGliteでlive確認ではない。実58 HTTP／学習0・317.279043秒、元提供44511へ復元・health／前後control一致。[Piece CI42748647756](https://github.com/MassyuRed/mashos-api/actions/runs/42748647756)は全工程success（job129606715349／head1ce24b8c、03:24:22Z完了）。STRUCTURE_MAP_DELTA_PRESENT（private生成入力の境界拡張のみ、新owner／公開・保存契約追加0）。c634通常未採用／selector OFF、同版画像／本人端末未確認、旧5b1画像と8044欠測は別履歴として保持する。

次のAR-04は、今回確認した有限意味条件と同一本文／recipeを保ち、preview／保存・画像の同版整合と、別材料での自然さ・単独伝達／一般本文品質を既存商品経路で確認する。c634は通常未採用の研究基準、selector OFFを維持し、通常重み採用・live配置／本人端末／署名buildへ自動進行しない。全量source資格、混在partの旧条件、本人表記・欄／補足分離、独立CMEE／保存責務を維持する。旧8044の失敗とB2欠測は閉じた履歴であり補完のため再起動しない。一般品質・正式0/3、AR-01反転と他ARは未完了として保持する。 [全実結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-passive-role-conditions-result-20261110)。

## 2026-11-10 c634同版native画像の有限確認

**11/10・AR-04最新：** API1ce24b8cの受動役割条件とc634の46件採用・新SQL162保存を継承。RN54113b85の実React Native／iOS simulatorで、修復2件・混在1件・refined1件の4作品について、preview／saved／export Card／view-shotの各4枚・計16PNGが作品ごとにbyte／RGBA一致。文字・否定・段落・Emlisロゴの欠けを目視で認めなかった。初回FRESH15 preview欠測はtest fixtureのFreeテーマ一覧不足を修復、初回既存15枚も最終とbyte一致。canvasは3method成功／旧WholeCanvas1失敗、ios-sourceのV4 19失敗を保持し、全CI成功とはしない。c634通常未採用／selector OFF・live0、一般品質・通常統合／本人端末・正式0/3は未完了。

既存canonical→visual_recipe→PieceVisualCard→保存表示／exportの責務は不変。通常3作品とrefined FRESH15の選択済みrevision2だけを、隔離SQL原本から既存native hostへ接続した。初回palette不備の修正はtest fixtureとtestのみ、製品renderer変更0、STRUCTURE_MAP_DELTA_NONE。実画像4作品を再目視し、16PNGの作品内一致を再確認。旧実Q2の別refined・全46作品・通常統合／本人端末は今回の成功へ含めない。[実結果・全CI失敗の範囲](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-c634-native-same-version-20261110)。

次のAR-04は、同版画像を確認した4作品と保存済み46本文・有限意味条件を継承し、別材料での自然さ・単独伝達／一般本文品質を既存商品経路で確認・改善する。4作品の画像一致を全46作品や一般品質へ広げず、通常統合／本人端末・残るnative検査失敗は別の未完了として保持する。c634は通常未採用の研究基準、selector OFFを維持し、通常重み採用・live配置／本人端末／署名buildへ自動進行しない。全量source資格、混在partの旧条件、本人表記・欄／補足分離、独立CMEE／保存責務を維持する。旧8044の失敗とB2欠測は閉じた履歴であり補完のため再起動しない。同じfitやSYSTEM指示の周回、欠測補完の追加生成は行わない。一般品質・正式0/3、AR-01反転と他ARは未完了として保持する。


<a id="piece-general-prose-register-20261110"></a>
## 2026-11-10 既存model S7比較 — 完全本人文と場所等の未決定対象

**11/10・AR-04最新：** 固定c634・追加学習0で新しい架空8入力を確認し、source資格5／資格外3を分離。資格5＋既使用対照2の実4B7応答を無修補で再受領し、API209b4a27の既存S7 model比較で、完全な本人表記・対象を保つ「たいです／たい」と未決定の場所等の文体差を限定接続、CMEE4→6採用／7。新規5は2→4採用、対照2と旧46本文は不変。新隔離SQL21は18保存／3拒否、保存後0生成。17file1082 PASS／既存warning1。反復表現、理由文1の未判定、source資格外3は残る。元GPU提供46144へ復元・health／前後control一致、c634通常未採用／selector OFF・正式0/3。

API209b4a27の差分は既存policy／対応testの2pathだけ。完全な明示本人文の末尾「です」と、source全体をanchor保持する「決めていません／決めていない」を比較し、対象・本人・肯否・時点・留保・終端の差は拒否。scope対応を先に検査し、native既定・source資格・SYSTEM／raw／重み・保存責務を保持。STRUCTURE_MAP_DELTA_NONE。[実結果・初回失敗・回帰・保存・復元](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-general-prose-register-20261110)。

次のAR-04は、保存済みc634の新5応答・対照2と旧46、今回のsource資格外3・CMEE未判定1を引き継ぎ、理由・修飾を含む一般文の読取不足と「選ぶ時間を選びたい」の不自然な反復を別の原因として改善する。未判定を意味改変と呼ばず、source／rawの書換えや本人への質問で解析不足を埋めない。同版画像の確認は前回4作品だけで、今回の新5入力（候補本文）へ転用しない。通常統合／本人端末、WholeCanvas／V4の既存失敗、一般品質・AR-01反転と他ARは未完了。c634は通常未採用・selector OFFを維持し、追加fit／通常採用／live配置／署名buildへ自動進行しない。


<a id="piece-literal-reason-register-20261110"></a>
## 11/10 AR-04 — 理由KEEPの完全字面と既知copulaの照合

固定c634の保存済み7rawを追加生成0で再受領し、理由・本人評価を丸ごと保持する既存S7のmodel専用KEEP比較をAPI0c6ad819で限定修復。GENERAL02は未判定→採用となり同7件は6→7採用、旧46の判定／本文と全8入力のsource資格5／資格外3は不変。新隔離SQL21は全保存・保存後0生成、関連17file1129 PASS／既存warning1。原文／raw・source文法・通常selectorは不変、追加学習・GPU操作・live／実DB／build0。反復、引用／修飾等のsource資格外3、一般品質・通常統合／本人端末・正式0/3は残る。

STRUCTURE_MAP_DELTA_NONE（既存S7内のmodel比較のみ）。[原本・全結果](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-literal-reason-register-20261110)。

次のAR-04は、保存済みc634の同7応答と旧46、source資格外3を引き継ぐ。今回のopaque KEEP比較は、完全な同一理由前提／ので／対象／評価語・強調／終端を保持し、肯定非過去の「です／だ」と同一文の同表記本人省略だけを扱う。理由一般の型付き意味理解・否定／過去／推量の拡張とはしない。残る「選ぶ時間を選びたい」の反復、修飾付き評価対象と引用の資格不足を別原因として既存商品ownerで改善する。source／rawの書換えや質問で解析不足を埋めず、通常採用／追加fit／live／署名buildへ自動進行しない。同版画像は前回4作品だけで今回7件への転用不可。


<a id="piece-focal-order-preparation-20261110"></a>
## 11/10 AR-04 — 焦点語順の反復対策候補・実比較未実行

焦点語順を保つ生成条件の候補1baa7977をAPI別branch `agent/piece-focal-order-candidate-20261110`へ保存。既存の資格済み無scope焦点構文から、原文／本人・述語・対象と範囲を同欄の既存条件へ投影し、語順変換に伴う反復を減らす案。関連1158 PASS＋追加operator4 PASS、旧53rawの判定／本文不変。通常API作業正本は0c6ad819のまま。実4B比較用の架空4入力＋実行コードのRunpod送信は自動承認審査で拒否され、upload／新生成／GPU切替0・品質改善未確認。

STRUCTURE_MAP_DELTA_PRESENT_CANDIDATE_ONLY（既存private生成条件境界のみ、通常正本未反映）。[候補・全結果と再開点](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-focal-order-preparation-20261110)。

次は、保存した13,753byteの比較用ZIP（架空新2＋既使用2・比較コード）を既存Runpod f1lle4xwq3wjlnへ送信し、同c634のbefore4／after4と既存提供の前後control4、計最大12HTTP・600秒／復元枠120秒で一回比較する。現在はこの送信・実行への明示承認待ちであり、uploadも生成も再試行していない。原文／raw修補、SYSTEM変更、学習／新レンタル／通常採用／live／実DB／buildは0。修飾付き評価・引用のsource資格外3、一般品質・通常統合／本人端末と他ARは引き続き未完。


<a id="piece-focal-order-actual-20261110"></a>
## 11/10 AR-04 — 実比較完了・焦点条件候補は不採用

承認済みの焦点語順条件を同c634で実比較（架空4入力×前後＝8応答、control4、115.70秒）したが、反復修復0/3・元焦点語順の実現0/4。各版CMEE3/4、FOCAL02の格不成立は両版停止。候補1baa7977は不採用、通常API正本0c6ad819と元提供を維持。隔離保存は24試行＝18保存・非生成再読／6事前拒否。

原提供の復帰と通常／分析control前後一致。追加学習／新weights／retry0。STRUCTURE_MAP_DELTA_NONE_FOR_NORMAL、通常branch／selector／live／実DB／buildの変更0。[全結果と次の作業](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-focal-order-actual-20261110)。

次は既存private保存先から、c634を作った原24教材のsource／messages／target・既存trainer・48更新記録を取得し、焦点構文・活動を含む名詞化対象・格・否定／時点／留保・述語重複の被覆を全24行で監査する。現在のcheckpointにはこの原24教材とfit trainerがなく、被覆件数・原因・次のfit行数はまだ不明。今回の評価4入力を教師へ流用せず、別題材の自然な焦点語順／成立する直接語順を教える最小の学習候補へ戻す。今回の条件追加だけでは改善しなかった事実を保持し、prompt一般や学習原因全体へは断定しない。反復目的のS7緩和や不正raw修補は行わない。修飾・引用のsource資格外3、一般品質、通常統合・本人端末、他ARは未完。


<a id="piece-focal-target-teachers-20261110"></a>
## 11/10 AR-04 — 原24教材監査と希望3targetの最小比較候補

c634の原24教材・元trainer・実48更新・保存weightsを回収照合。焦点source13行は全て直接語順targetで、元語順target0／同述語反復0／大切にしたい0を確認。希望3行のtargetだけを自然な元焦点語順へ変え、全source/messages・他21行を保持した学習比較候補を準備。CPU同意味3／誤意味拒否7・別題材評価4の資格確認済み。新GPU学習／生成／upload0、効果未確認。通常API0c6ad819と1baa不採用を維持。

通常商品source・owner／公開／保存／DB／RN差分0、STRUCTURE_MAP_DELTA_NONE。今回のCPU資格確認・準備を自然さ改善へ換算しない。[原本・候補・再開点](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-focal-target-teachers-20261110)。

次は凍結39792byteの3member ZIP（原24のtarget3だけ変更・架空評価16・一回実行コード）を既存Runpodへ送信し、元trainerのfresh base/config・24行48更新で一回比較する段階。全24の訓練SYSTEM／USERと原入力・他21object、seed20261109／LR1e-4／scopeは不変。新評価4基準＋候補16＋元提供前後control4の最大24HTTP、学習300秒／全600秒・復元120秒、旧c634基準12はexact wire/revisionを確認した原本再利用。前回の4入力・学習0の完了runを再使用せず、今回の具体ファイル送信・学習実行を確認してから進む。通常採用／selector／live／実DB／build0。


<a id="piece-focal-target-learning-result-20261110"></a>
## 11/10 AR-04 — target3の一回学習で反復6・格1を修復

希望3targetの語順だけを変える一回48更新を完了。同16入力の比較で旧反復3＋新反復3を全修復、格不成立1も修復し、CMEE15→16/16。保持8に観測した意味退行0。隔離SQL96は旧45保存／3拒否・新48保存、保存後0生成。全403.40秒で元提供復元・通常／分析control raw前後一致。新f6dae重みと全原本を保存、通常API0c6／selector OFF・本番未反映を維持。

旧作者・期待正文注入・raw修補・意味検査変更なし。新f6daeは研究候補、商品source差分0・STRUCTURE_MAP_DELTA_NONE。[全実結果・限界と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-focal-target-learning-result-20261110)。

次は今回f6daeを保存した研究比較候補として保持し、残るsource資格外3（修飾付き対象・引用）を既存reader／意味型から必要最小の読取へ接続する。原文の対象全体、誰の引用か、肯否・時点・留保を保つ正負例と、広い本人文章での全量source資格・自然な本文・保存再読を確認する。新f6daeで旧53全件の回帰や一般品質、同版画像／通常統合・本人端末は未確認。完了した3target／48更新・24HTTP比較を再実行せず、1baa条件追加も不採用のまま。通常採用／selector有効化／live／実DB／buildの自動実行0。


<a id="piece-modified-preference-reader-20261110"></a>
## 11/10 AR-04 — 修飾付き好み対象を既存readerへ限定接続

API4f343deで、既存の名詞句readerを本人の「は」好み評価へ限定再利用し、修飾付き対象「一人の食事」「静かな朝食」を全体のまま接続。元8sourceの資格は5→7、引用1は拒否維持。保存済み実4B69照合行のmessages／採否／本文を0生成で維持。新2の独立CPU作文は3plan計6保存・再読、保存済みf6dae16応答は別に48保存・再読。新2の実4B応答は未取得。通常モデル／selector OFF・本番未反映を維持。

STRUCTURE_MAP_DELTA_PRESENT：既存source資格とmodel専用S7の接続範囲を変更。`ai/services/ai_inference/cocolon_meaning_experience_engine/piece_source.py`の`_modified_preference_nominal`は既存`emlis_ai_grounded_observation_plan._WISH_OBJECT_NOMINAL_SOURCE`を再利用し、字面を限定した「静かな」を加え、完全targetを既存`personal_evaluations`へ渡す。`ai/services/ai_inference/piece_v2_content_policy.py`の既存`same_evaluation`／S7内で、明示時間文脈付きの本人「は」好み評価だけを内側の既存typed keyで比較する。新owner／公開DTO／DB・保存schema／API入口／RN追加0。共用`_SIMPLE_NOUN`、他のfocal／価値／動作構文、native既定比較、旧作者fallbackは変更しない。

最終20file1367 PASS／FAIL・skip0、既存warning1。新規81件はsource36＋model45、修正した旧短文期待1件を含むfocused82 PASS。API4f343deのPiece／Analysis CIはattempt1で全成功。Piece run42784359892／job129721787981は全39step成功（model17file1174 PASS、境界選択78 PASS／420 deselected）。Analysis run42784359662／job129721783644は全19step成功。対象head一致、追加実行／rerun0。 [実確認と残件](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-modified-preference-reader-20261110)。

次は引用GENERAL07について、旧引用境界readerと既存人物／評価意味型を照合し、友人の発言・本人の経験と気持ちを分離して原文全体を保持する最小接続を進める。今回資格化したGENERAL01／08の実4B本文と、広い本人文章の意味保持・自然な語りは未確認。前回f6daeは研究候補のまま保持し、完了した48更新／24HTTP比較を再実行しない。引用一般・新f6daeで旧53全件の生成回帰・一般品質・同版画像／通常統合／本人端末は未完。今回の69行再照合は異なる保存済みcohortの照合で、新f6daeによる69生成ではない。1baa条件追加は不採用、通常モデル採用／selector有効化／live／実DB／buildの自動実行0。


<a id="piece-single-quote-context-reader-20261110"></a>
## 11/10 AR-04 — 一組の引用を既存literal経路へ接続

APId7442335で旧引用境界readerをPieceの原sourceへ限定接続。GENERAL07の引用・発言者・くれた・否定条件・可能形・過去感情を既存KEEPで全量保持し、元8sourceの資格7→8。引用内の既存scanner認識名は話者をまたぐ役割誤継承を防ぐため拒否、引用外の既存公開役割は維持。保存済み実4B69照合行のmessages／採否／本文を0生成で維持。直近残件3の独立CPU作文を3plan計9保存・再読。新3の実4B応答は未取得。f6dae研究候補／通常selector OFF・本番未反映を維持。

STRUCTURE_MAP_DELTA_PRESENT：既存source受理境界の変更。`ai/services/ai_inference/piece_v2_generation.py::_sentences`から、既存`emlis_ai_grounded_sentence_surface._body_primary_quote_spans`を再利用する。一組の非empty「」と既存stopで完結する引用外lineだけを通し、内部stop文字`。！？!?`・CR/LF、空／不整合／複数／多重・別quote種は未対応。`ai/services/ai_inference/cocolon_meaning_experience_engine/piece_source.py::_role_bindings`では、既存name scanと引用spanの重なりを確認し、引用内の人名をglobal aliasへ渡さない。既存plan／KEEP作者／S7 literal比較・Safety・保存consumerを変更せず利用。新意味型／公開DTO／保存schema／DB／API入口／RN／作者／checker追加0。

最終関連31file5176 PASS／FAIL・skip0、既存warning1。新quote52件と既存境界等を含む補正focused125 PASS。APId7442335のPiece／Analysis CIは対象head一致・attempt1で全成功。Piece run42799640908／job129773578374は全39step成功（model主要1226 PASS、境界選択78 PASS／420 deselected）。Analysis run42799640715／job129773579066は全19step成功。追加実行／rerun0。 [全結果と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-single-quote-context-reader-20261110)。

次はsource資格化したGENERAL01／07／08の新しい実4B応答を確認し、完全対象・本人表記・時点／肯否・引用と外側の発言者／感情・自然な本文・同版保存を照合する。同3の原7項目・prepared identity・現行builderの送信messagesはprivateに準備済みだが未送信。CPU作文の採用を実モデル改善と呼ばない。引用一般の言い換え、引用内の名前・複数／多重・内部stop／CR/LF、広い一般文章、新f6daeで旧53全件の生成回帰、同版画像／通常統合／本人端末は未完。完了済み48更新／24HTTP比較を再実行せず、1baa条件追加も不採用。通常採用／selector有効化／live／実DB／buildの自動実行0。


<a id="piece-model3-inference-result-20261110"></a>
## 11/10 AR-04 — 実4B新3と時間scope内の同本人継続

API2ec79ad0で時点付き本人「は」好み評価の同本人省略を既存S7継続へ接続。明示承認後、保存f6daeで新3＋保持2の実4B本文を1回・学習0で確認。GENERAL01の自然な2文目省略が旧比較で保留されたため、同block・隣接・同じ本人表記の既存条件だけを再利用し、5/5採用・3plan計15保存／非生成再読。保持2の前回request／raw／revisionと凍結69照合行の採否／本文／messagesは不変。9HTTP・97.268秒で元提供復元／health／前後control一致。f6dae研究候補・通常selector OFF、本番未反映。

STRUCTURE_MAP_DELTA_PRESENT：既存のモデル本文比較境界だけの変更。`ai/services/ai_inference/piece_v2_content_policy.py::validate_source_meaning_preservation` のSOURCE_EXPLICIT_TIME_CONTEXT分岐で、PERSONAL_PREFERENCEかつconstruction=はの既存絞込みを保ち、計算済みsame_authorによるoptional_prefixを既存same_evaluationへ渡す。新しい語り手推論やsource受理armを作らず、原time外側の全文anchor・全対象・肯否／時点／程度／留保・にとってを維持。商品source1path、`ai/tests/test_piece_model_temporal_self_omission.py` 新規29件、`ai/tests/test_piece_model_prose_register.py` の旧省略negativeをpositiveへ整合、`.github/workflows/piece-b2b-isolated-postgres.yml` の既存実行step／path filterへ新testを追加。新意味型／公開DTO／保存schema／DB／API入口／RN／作者／checkerなし。

関連32file5205 PASS、FAIL／skip0、既存warning1。新しい本人継続境界29件を含む。API2ec79ad0のPiece／Analysis CIは対象head一致・attempt1で全成功。Piece run42809225286／job129806123954は全39step成功（model主要1255 PASS、境界選択78 PASS／420 deselected）。Analysis run42809225253／job129806123443は全19step成功。追加実行／rerun0。 [全結果と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-model3-inference-result-20261110)。

次は広い文章での反復・理由／引用などの残件を、既存資産を再利用して進める。今回の新3の実4B・同版保存は完了したため未取得へ戻さない。新3に旧c634のbaselineはなく、f6daeの改善率／学習効果や一般品質の合格に換算しない。引用一般の言換え・複数／多重・内部stop／CR/LF・引用内認識名、新f6daeによる旧53全件の生成回帰、同版画像／通常統合／本人端末は未完。完了済み今回9HTTP／前回48更新は再実行しない。通常採用／selector有効化／Render／live DB／RN／buildの自動変更0。


<a id="piece-quote-internal-stops-20261110"></a>
## 11/10 AR-04 — 引用対応文分割をsource／S7へ再利用

API5816f2d0で既存の引用対応文分割をPiece source／S7へ再利用し、一組の「」内の句点・疑問符・感嘆符を完全なKEEPとして保持。固定CPU4例は受付不可→採用、3plan計12保存／非生成再読。凍結実4B69照合行と、別照合した直近5応答の採否／本文／messagesは不変。Unicode空白の既存互換も保持。追加GPU生成／学習0、f6dae研究候補・通常selector OFF、本番未反映。

STRUCTURE_MAP_DELTA_PRESENT：既存source受理とS7の文境界だけを拡張。`ai/services/ai_inference/piece_v2_generation.py::_sentences`と`ai/services/ai_inference/piece_v2_content_policy.py::validate_source_meaning_preservation`が、既存`emlis_ai_grounded_sentence_surface._body_sentence_spans`を呼ぶ。引用内stopを外側文の境界にせず、元の全文slice・引用者／外側の感情・欄／段落・scalar／UTF-8根拠を維持し、S7は全block被覆・node数・literal KEEP照合を続ける。既存helper／Emlis本体・名前binding・意味型・公開DTO／保存schema／DB／API入口／RN／SYSTEM・通常selectorは変更しない。一組の非empty「」・引用外完全文に限定し、420字とraw stop上限6、引用内CR/LF・複数／多重・別quote種・認識名の拒否を保つ。Unicode空白U+00A0／U+2002／U+2003は候補側もcursorからspan終端までを保持し、正規化で消さない。

最終関連32file5263 PASS、FAIL／error／skip0、既存warning1。固定CPU4例は親2ecで全拒否→全採用、3plan計12保存／非生成再読・原入力／Emlis不変。凍結実4B69行と直近5応答の採否／本文／messagesを追加生成0で維持。最終focused393、別source／空白2file2421は同検証の重複を含むため加算しない。初回の旧拒否期待3失敗のlog／XMLを保持。独立reviewで見つかったUnicode空白退行と、補正testのblock期待・環境不足の経過も記録し、最終検証で成功を確認。新規実4B応答／学習／GPU操作／本番変更0。

API5816f2d0の[Piece CI42813970927](https://github.com/MassyuRed/mashos-api/actions/runs/42813970927)と[Analysis CI42813971055](https://github.com/MassyuRed/mashos-api/actions/runs/42813971055)は、対象head一致・attempt1で全工程success。Piece job129822209000／39step、Analysis job129822209316／19stepを確認。追加run／rerun0。通常配置を行うworkflowではない。

次は、今回資格化した引用内stopを持つ新4例の実4B本文と、引用を含む理由・希望の自然な実現を確認する。新4＋保持1のcurrent builder送信材料はprivateに準備済みだが、未送信・実行runner未準備。今回の固定CPU本文を実4B品質改善へ換算しない。一組引用の字面保持は確認したが、引用一般の言換え・複数／多重・引用内CR/LF・引用内認識名、理由一般の型付き意味理解、広い一般文章、新f6daeによる旧53全件の生成回帰、同版画像／通常統合／本人端末は未完。前回の新3実4B／15保存と9HTTP・48更新は完了済みとして継承し、再実行しない。通常採用／selector有効化／Render／live DB／RN／buildの自動変更0。


<a id="piece-quote-context-conditions-20261110"></a>
## 11/10 AR-04 — 引用の字面保持を生成側へ渡す候補

APIa67fb6f2で、既存KEEPの引用範囲を欄別4B生成条件へ投影する候補を反映。引用内の全字面・句読点／強調と同欄の引用外本人表記を保持する条件を渡す。SYSTEM・既定messages・source資格・S7は不変。関連32file5287 PASS、保存済み実5の4採用／1拒否と既存69行の採否／本文／messagesを維持。新4B効果は未確認、13,723byteの比較packetは未送信・未実行。f6dae研究候補・通常selector OFF・本番未反映。

STRUCTURE_MAP_DELTA_PRESENT_CANDIDATE_ONLY：既存`ai/services/ai_inference/piece_model_source.py::_authoring_constraints`が、資格済みsource planの`KEEP_COMPLETE_SOURCE_CONTEXT` dutyと既存`emlis_ai_grounded_sentence_surface._body_primary_quote_spans`を再利用する。part別planに対応する元引用のかぎ括弧込みliteralとfield内scalar範囲を、明示opt-in時だけ既存欄条件の`literal_quotes`へ投影。引用のある欄だけに`quote_context_instruction`を付け、引用内文字／記号数と同欄のliteral内の引用外一人称表記を保つ。原文／PreparedRequest／ID／SYSTEMは不変、別欄／段落／原入力と補足を混ぜない。新しいreader・意味型・作者・checker・公開DTO／保存schema・DB・API入口・RN・rendererは追加せず、S7や不正rawの修補は行わない。

変更は商品1pathと既存test2path（`ai/tests/test_piece_model_authoring_constraints.py`、`ai/tests/test_piece_model_authoring_application.py`）だけ。関連32file5287 PASS、FAIL／error／skip0、既存warning1。新24件は引用のexact字面／field座標、非引用／既定OFF不変、段落とrefinedのpart別plan、公開役割、資格外引用の拒否、configured MockTransportへの1取得伝達、句点化・強調削減・本人省略・話者／感情変異の拒否を確認する。初回focused137 PASSは最終回帰と重複するため加算しない。保存済み実5rawの採否と本文は4採用／1拒否を維持し、元の69照合行も採否／本文／messagesを0生成で維持。新5送信候補は原7項目・prepared ID／JSON・SYSTEM／field_slotsを維持し、引用条件だけが追加される。今回の新しい実モデル本文・同版画像／端末検証・live DBは0。

APIa67fb6f2の[Piece CI42826604954](https://github.com/MassyuRed/mashos-api/actions/runs/42826604954)は対象head一致・attempt1で全工程success。job129865467629／39stepを確認。追加run／rerun0。今回の変更pathでAnalysis workflowの新runはなく、Analysis・通常配置の新成功は主張しない。

次は変更した欄別条件で、既取得5入力（問題QUOTE-RUN1＋保持4）を同じf6daeで一回・学習0で比較する。前回の同5rawを旧条件baselineとして再利用し、旧条件の追加生成は0。新packet13,723byte／2member、SHA256 `f5a7989570d95dc2b3d9dcacf65f6bc1978eeab7be80fef383dbe62a7a240cde`。5候補＋通常／Analysis前後control4の最大9HTTP、Piece1load、再試行0、復元込み600秒／復元予約120秒。既存Pod f1lle4xwq3wjlnへ新packet送信と、元提供を同じ状態へ戻すための起動環境全体（認証情報を含み得る）の同Pod内一時読取・再利用は今回の具体確認後に行う。前回の消費済み一回承認へ遡及させず、今回は送信／新生成／停止／起動環境読取0。引用だけ直っても本人省略が残れば採用へ格上げせず、同じS7・全本文読取・3plan保存再読で判定する。広い引用／理由の型付き読取・一般品質・同版画像／通常統合／本人端末と他ARは未完。通常採用／selector有効化／Render／live DB／RN／buildの自動変更0。


<a id="piece-quote-context-actual-result-20261110"></a>
## 11/10 AR-04 — 引用欄条件の実比較・5採用と15保存

承認済みの引用条件比較を同f6daeで一回・学習0で実行。前回失敗したQUOTE-RUNは引用の強調と引用外の本人表記を両方保持し、不採用→採用へ回復。保持4のraw／全responseは完全一致、全5採用・3plan計15保存／非生成再読。9HTTP・102.873秒で元提供のargs／env／cwdを復元し、healthと通常／Analysisの前後response完全一致。APIa67fb6f2／f6dae研究候補・通常selector OFF、本番未反映。

13,723byte／SHA256 `f5a7989570d95dc2b3d9dcacf65f6bc1978eeab7be80fef383dbe62a7a240cde`の新packet送信と、起動環境全体の同Pod内一時読取・再利用についてMashが具体承認した後、既存Runpod f1lle4xwq3wjlnへ送信。元と異なる5入力を増やさず、既取得同5source・同SYSTEM・同重み／revision・同生成設定で、既存USERの引用欄条件だけを変更した。旧5rawをbaselineとして再利用し、旧条件の新生成0。候補5＋通常／Analysis前後control4の実9HTTP、Piece1load、追加学習／新weights／retry0。全600秒／復元予約120秒の枠内で102.872737秒、停止前の最大入力1849token＋生成予約2048は8192以内。元起動引数・全environment・cwd・credentials・既存source／adapter／weightsを保持し、前後controlの全response bytes一致と独立health200を確認。環境値を意図的に表示／直列化せず、原本は既知2API鍵のscanを通過。今回の一回承認は消費済みで、恒久許可／他payload／再実行へ拡張しない。

| 実比較 | 結果 | 確認した範囲 |
|---|---|---|
| QUOTE-RUN | 旧不採用→新採用 | 引用内の二重感嘆符と、引用外の明示本人表記をともに原文どおり保持 |
| QUOTE-STOP／QUESTION | 保持・採用 | 旧raw／全responseと完全一致。引用内stop・発言者・外側本人の経験と過去感情を維持 |
| QUOTE-PARAGRAPH | 保持・採用 | 旧raw／全responseと完全一致。引用段落と本人感情段落を別slotで維持 |
| GENERAL07 | 保持・採用 | 旧request材料は引用条件追加以外exact、旧raw／全response／revision／usageは完全一致 |

rootと独立担当が全5原文・旧新10本文を全読。引用の話者・言ってくれた方向、外側の否定条件／可能形・経験と過去感情・段落を保持し、意味追加や役割反転を認めなかった。既存S7を緩めず、全rawを無修補で判定して5/5採用。全5はsource段落の字面維持であり、新しい一般文章編集品質の合格にはしない。引用と本人表記の条件を同時追加した一回比較なので各条件の単独効果は未分離。新入力への一般化・学習能力・複数回の安定性・速度改善は未証明。

無修補の新5rawを既存consumerへ厳密再bindした隔離SQLはFree／Plus／Premium計15/15保存・同／新serviceで非生成再読。保存後生成0、原入力／Emlis不変、旧作者fallback禁止を確認。GPU側元ID／日時と別の同内容synthetic ID／日時を使う隔離検証であり、live Supabase／実Auth／実端末／native画像の確認ではない。STRUCTURE_MAP_DELTA_NONE（既存a67fb6f2の生成条件の実比較のみ）。今回の商品source／source文法／S7／DB／RN／renderer／通常selector差分0。新pytest／CI実行0、前回a67fb6f2の5287 PASSとPiece CI42826604954／39step全成功を継承。凍結69は前回照合済みとして継承し、今回新規生成／再照合とはしない。

次は引用を含む理由・希望の読取を、既存意味型・引用境界・欄別条件から必要最小で進める。今回の対象5の実4B取得・強調／本人表記回復・同版保存15は完了として引き継ぐ。引用一般の言換え／複数・多重／引用内CRLF／認識名、理由一般の型付き読取、広い一般文章・新f6daeの旧53全生成回帰、同版画像／通常統合／本人端末、AR-01と他ARは未完。今回9HTTPと完了済み48更新を再実行せず、新しいfitやGPU比較を自動選定しない。通常モデル採用／selector有効化／Render／live DB／RN／buildの自動変更0。


<a id="piece-quoted-outer-scope-reader-20261110"></a>
## 11/10 AR-04 — 引用外の理由・本人表記だけを既存scopeへ束縛

APIc34b820bで、引用内の接続詞・一人称を外側の理由／希望へ誤束縛する読取を修復。引用外の既存scope境界だけを原文上へ束縛し、既存scoped dutyの前提内引用にも生成条件を渡す。固定CPU新2は1件の資格拒否を回復し、1件の誤った引用内scopeを外側へ訂正、3plan計6保存／非生成再読。新46を含む39file5729 PASS／既存3 FAIL、親a67でも同3失敗。前回実5と既存69行の採否／本文／messagesは不変。新2の実4Bは未取得、13,703byte比較packet未送信。f6dae研究候補・通常selector OFF、本番未反映。

STRUCTURE_MAP_DELTA_PRESENT：既存`cocolon_meaning_experience_engine/piece_source.py`の`_scoped_expression_match`は、引用がなければ旧`_SCOPED_EXPRESSION.fullmatch`をそのまま返す。引用時は既存`_body_primary_quote_spans`と既存`_SCOPE_RELATIONS`から引用外の接続詞位置を選び、元patternの前提長だけをその位置へ制約して原文上でfullmatchし、一意な外側境界へ束縛する。元の非empty前提を保つためposition>0を必須とし、各group・scalar／UTF-8根拠を元文字列のまま保持。引用外のSELF言及だけを既存同本人検査へ渡す。`piece_v1c.py`と`piece_v2_content_policy.py`の既存読取・S7再導出も同ownerへ揃える。`piece_model_source.py`は既存`literal_quotes`を、資格済みscoped dutyの前提範囲内にある引用へだけ追加投影。引用者の一人称・理由・希望を外側本人へ昇格しない。新意味型／公開DTO／DB／保存schema／作者／checker・通常selectorは追加しない。

固定CPU新2の比較では、引用内に本人表記があるため旧資格拒否された例は新資格成立→同じ原文本文で既存CMEE採用。引用内外に理由がある例は旧scopeが引用内部で切れていたものを、外側の発言全体＋接続詞と外側の本人の希望へ訂正し、全文を保持して採用。明示原入力7項目の保存consumerを通した新2×3planの6保存・同／新serviceの非生成再読、原入力／Emlis不変・quota各1を確認。ここでの本文は独立固定CPU材料で、実4Bの品質改善とは呼ばない。原文／PreparedRequest・欄／段落／元と補足・話者と引用literal・否定／希望／時点の既存境界、quote／declarationへの切出し禁止を保つ。

最終39file5732件は5729 PASS／3 FAIL、error／skip0、既存warning1。新46件は全成功し、引用内外の接続詞／SELF、focal／評価、scope根拠、別欄／refined、空前提拒否、変異拒否と6保存を含む。追加で広く確認した旧scope2fileでは、無引用の時点付きfocal・本人concession付きfocal・理由付き本人価値の3つの旧negative期待が失敗。a67 exact overlayの同2fileも100 PASS／同じ3 FAILで、失敗IDが全一致した。今回この既存3件の期待値や無引用契約を変更せず、5729 PASSだけで全GREENとはしない。初回新test45 PASSと最終46、親100 PASSは重複・別条件のため加算しない。独立reviewで見つかった空前提受理の候補不具合はposition>0で修正し、新negativeを含む最終回帰で確認。前回実4B5行と既存69照合行の採否／全文／messagesを追加生成0で維持した。

APIc34b820bの[Piece CI42835666538](https://github.com/MassyuRed/mashos-api/actions/runs/42835666538)と[Analysis CI42835666566](https://github.com/MassyuRed/mashos-api/actions/runs/42835666566)は対象head一致・attempt1で全工程success。Piece job129897056145／39step、Analysis job129897056096／19stepを確認。追加run／rerun0。両CI成功を、別に広げたlocal39fileの既存3失敗の解消とは呼ばない。通常配置を行うworkflowではない。

次は新2（SCOPE-QUOTE-SELF／REASON）＋保持3（QUOTE-RUN／PARAGRAPH／GENERAL07）の実4B本文と、同じ5のCMEE採否・3plan保存再読を一回・学習0で確認する。原7項目・prepared ID／JSON・現builder送信messagesを固定。保持3は前回case objectと全messagesがexactで、新2に旧モデル生成baselineはない。13,703byte／2memberの架空入力と既存runner流用ZIP、SHA256 `78a97b3546c754be3b54fa7ad813859c4056ce1e67122eb4ba9d40e6a9d83ac1`は未送信／未実行。候補5＋通常／Analysis前後control4の最大9HTTP、Piece1load、学習／新weights／retry0、復元込み600秒／復元予約120秒。新packet送信と認証情報を含み得る起動環境全体の同Pod内一時読取・復元再利用は今回の具体確認後に行い、消費済み前回承認を再利用しない。前回の5採用／15保存／102.873秒復元は完了として継承。一般理由／引用・非transitive希望の文体差／広い文章、新f6daeの旧53生成回帰、同版画像／通常統合／本人端末、既存3失敗と他ARは未完。新GPU／追加学習／通常採用／Render／live DB／RN／buildの自動実行0。

<a id="piece-quoted-outer-scope-actual-20261111"></a>
## 11/11 AR-04 — 引用外scopeの実4B本文・保存再読

APIc34b820bの引用外scope修復を、明示承認された新2＋保持3の実4Bで一回確認。5/5採用、3plan計15保存・非生成再読、保持3の全request／raw／response完全一致。9HTTP・学習／retry0、101.508秒で元提供のargs／env／cwdを復元し、通常／Analysis前後response一致・health200。新2に旧モデル生成baselineはなく、原文保持の確認を一般作文品質の改善率へ換算しない。既存3失敗・同版画像／通常統合／本人端末は残件。f6dae研究候補・通常selector OFF、本番未反映。

新2は引用内の話者・理由と外側の本人希望を全量保持。華恋と独立担当が全5本文を読み、意味の追加／退行は見られないが、全slot原文保持のため一般作文品質の改善とはしない。新2の旧model比較はなく、保持3は既露出。今回商品source／test／CI変更0、STRUCTURE_MAP_DELTA_NONE。c34読取修復の責務差分と既存3失敗は前節の履歴を維持する。

次は引用・理由の一般読取、非transitive希望の文体差と広い一般文章を、既存source／意味型／欄別生成条件と保存済み実本文から進める。今回の新2実4B・保持3照合・15保存再読は完了として継承し、この9HTTPを再実行しない。新2の旧model baseline、広い一般品質、新f6daeの旧53全生成回帰、同版画像／通常統合／本人端末、既存無引用3失敗、AR-01と他ARは未完。新しいGPU実行・追加学習・通常採用・selector有効化・Render／live DB／RN／buildを今回の承認から自動実行しない。

詳細：[実原本・15保存・限界](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-quoted-outer-scope-actual-20261111)。

<a id="piece-scoped-self-register-20261111"></a>
## 11/11 AR-04 — 理由付き本人希望の文体比較を既存S7へ接続

APIa4bbe636で、既資格の理由／条件／譲歩付き本人希望の原順・全字面を保つ文体比較を修復。固定CPU新3の同じ常体候補は0→3採用、原文対照3・意味変異33拒否を維持し、3plan計9保存／非生成再読。原7項目・prepared／messages・source意味／根拠／planは前後一致、前回の実5本文も0生成で維持。新80成功、関連39fileの重複除外5812件は5809 PASS／既存3 FAIL。両CI成功。新3の実4Bは未取得、13,619byte比較packetは未送信。f6dae研究候補・通常selector OFF、本番未反映。

既存piece_v2_content_policy.pyのmodel専用S7で、原文の全外側prefixと明示本人を維持した内側全文を、既存same_literal_self_registerへ接続。元prefixの区切り・空白も正規化しない。source資格／型／作者／生成条件／SYSTEM／公開・保存契約／DB／RN／通常selectorは不変。STRUCTURE_MAP_DELTA_NONE。固定CPU3と隔離保存9は実4B品質改善・本人受入れではなく、前回実5／15保存の完了と区別する。

次はSCOPED-REGISTER-RAIN／NEGATIVE／QUOTEDの新3と、前回SCOPE-QUOTE-REASON／QUOTE-RUNの保持2を、保存f6daeで一回・追加学習0の実4B比較へ通す。各source7項目・prepared ID／JSON・現builder messagesを固定し、保持2は前回全requestとexact、新3には旧model生成baselineがない。凍結13,619byte／2member、SHA256 `63f90d0a3512a17355aa2a145f04a7cb5decc04fe0924e241031efe94a608693`。候補5＋通常／Analysis前後control4の最大9HTTP、Piece1load、学習／新weights／retry0、復元込み600秒／復元予約120秒。新packetの送信と、認証情報を含み得る起動環境全体の同Pod内一時読取・復元再利用は今回の具体承認後に限る。前回の一回承認は消費済みで再利用せず、現在は新送信／新GPU実行／新環境読取0。前回の実5／15保存／101.508秒復元は完了として継承する。

詳細：[文体比較・実証範囲・残差](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scoped-self-register-20261111)。

<a id="piece-scoped-self-register-actual-20261111"></a>
## 11/11 AR-04 — 理由付き本人希望の実4B採用回復・保存と復元

承認済み新3＋保持2を保存f6daeで一回・追加学習0の実4B確認。同じ実5rawを旧c34／現a4で比較し、採用2→5（新3の文体差0→3回復、保持2不変）。source意味・plan・prepared／messagesは両版一致、全5の3plan計15保存・非生成再読成功。9HTTP・96.028秒で元提供args／env／cwdを復元、通常／Analysis前後response一致・health200。新3は末尾「です」除去だけを保持し、旧model生成baselineや一般作文改善率はない。APIa4bbe636・f6dae研究候補、通常selector OFF、本番未反映。

新3は末尾「です」の除去だけの実本文で、理由・本人・否定希望・引用を保持。保持2は前回全request／raw／responseと一致した。source意味／根拠／plan／prepared／messagesは旧c34と現a4で一致し、同じrawだけの読取差を確認。新3の旧model生成baselineや一般作文改善率はない。今回はsource／test／CI変更0、STRUCTURE_MAP_DELTA_NONE。既存3失敗・同版画像／通常統合／実機等は残る。

次は、既資格のliteral扱い「休みたい／読みたい」が原順のまま止まる残差を、既存source／scope／本人全文の保持とnative／canonical互換を維持して最小修復する。理由付き好みの文体差、前置canonical側の文体差、引用／理由一般、広い文章、新f6daeの旧53全生成回帰、同版画像／通常統合／本人端末、既存無引用3失敗と他ARは未完。今回の新3実4B・保持2照合・15保存・96.028秒復元は完了として継承し、この9HTTPを再実行しない。今回の具体一回承認は消費済み。新しいfit／GPU比較／通常モデル採用／selector有効化／Render／live DB／RN／buildを自動実行しない。

詳細：[実原本・15保存・限界](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scoped-self-register-actual-20261111)。


<a id="piece-literal-scoped-register-20261111"></a>
## 11/11 AR-04 — literal本人文章の原順・文体比較と次の一回準備

API48bb559aで、既資格literal本人文章「休みたい／読みたい」の原順・全文保持を既存model文体比較へ接続。固定CPU新3は同じ候補0→3採用、意味変異26拒否、前回実5の採否／本文／意味／plan／prepared／messages不変、3plan計9保存・非生成再読。専用548成功、関連39fileは5910 PASS／既存3 FAIL。独立CPU404例では退行0・意味変異33拒否、native／canonical不変。新3実4Bは未取得、13,684byte比較packetは未送信・今回の具体承認待ち。f6dae研究候補・通常selector OFF、本番未反映。

次は、この新3（REST-REASON／READ-CONDITION／READ-QUOTED）＋保持2（SCOPE-QUOTE-REASON／QUOTE-RUN）を、保存f6daeで一回・追加学習0の実4B比較へ通す。固定13,684byte／2member、SHA256 `2ed594826530120ff502019b2f3a4e49b39ea894546e9dbc1baffb00fd51d82d`。候補5＋通常／Analysis前後control4の最大9HTTP、Piece1load、学習／新weights／retry0、復元込み600秒／復元予約120秒。新packet送信と、認証情報を含み得る起動環境全体の同Pod内一時読取・復元再利用は今回の具体承認後に限る。前回の一回承認は消費済みで再利用せず、新送信／新GPU実行／新環境読取0。PID62196は前回復元時の履歴値で、現在の再確認値ではない。前回の実5／15保存／96.028秒復元は完了として継承し、旧runnerを再実行しない。

詳細：[literal原順比較・実証範囲・残差](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-literal-scoped-register-20261111)。


<a id="piece-literal-scoped-register-preflight-failed-20261111"></a>
## 11/11 AR-04 — 一回事前確認の失敗と既存Python指定の修正案

承認済み13,684byte・新3＋保持2のrunnerを一回起動したが、親launcherが稼働用venvではなくsystem Pythonを使ったため、transformers import前の事前確認でModuleNotFoundError、0.088435秒で失敗終了。モデルHTTP／Piece load／学習／提供停止／復元操作は0。元PID62196・args／env／cwd一致、runner health正常と独立health200を確認。新3本文・今回のCMEE採否／保存は未取得。既存稼働Pythonでtransformers／torchの所在を確認し、同じpacketを変えず起動指定だけ直す一回案を準備。再実行は未承認・未実行。API48bb559a・通常selector OFF・本番未反映。

次は、同じ新3＋保持2・同じ13,684byte packet（SHA256 `2ed594826530120ff502019b2f3a4e49b39ea894546e9dbc1baffb00fd51d82d`）を、既存稼働用 `/workspace/cocolon_venv/bin/python`で起動する一回修正案の具体承認後に進める。新root `/workspace/ar04-literal-scoped-register-pythonfix-20261111`を使い、今回の失敗root／原本は変更しない。新しいlauncherだけを送って同Pod上の既存packetを再利用し、runner／wire／原入力／prepared／messages／SYSTEM／生成条件は変更しない。候補5＋通常／Analysis前後control4の最大9HTTP、Piece1load、追加学習／新weights／retry0、復元込み600秒設定・復元予約120秒。認証情報を含み得る全起動環境の同Pod内一時読取・復元再利用も次の一回承認へ含め、今回の承認を再利用しない。

詳細：[事前確認失敗・起動修正案](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-literal-scoped-register-preflight-failed-20261111)。


<a id="piece-literal-scoped-register-actual-20261111"></a>
## 11/11 AR-04 — 稼働用Pythonでの実4B比較・15保存と復元

別の具体承認後、既存稼働Pythonから同じ新3＋保持2を保存f6daeで一回・追加学習0の実4B確認。同じ実5rawの採用は旧a4の2→現48の5（literal原順の新3だけ0→3回復、保持2の全request／raw／response不変）。意味／plan／prepared／messagesは前後一致、全5×3planの15保存・非生成再読成功。9HTTP・97.008秒で元提供へ復元、args／env／cwd・通常／Analysis前後全response一致、独立health200。先行のsystem Python失敗は閉じた原本として保持。API48bb559a・f6dae研究候補・通常selector OFF、本番未反映。

次は、既存の理由付き好み／評価文の原順・文体差の残差へ戻り、source資格・外側scope・本人全文とnative／canonical互換を維持して原因を確認する。前置canonicalの文体差、引用／理由一般、広い文章、新f6daeの旧53全生成回帰、同版画像／通常統合／本人端末、既存無引用3失敗と他ARも未完。今回の新3実4B・保持2照合・15保存・97.008秒復元は完了とし、このrunnerを再実行しない。今回の一回承認も消費済み。新しいfit／GPU比較／通常モデル採用／selector有効化／Render／live DB／RN／buildは自動実行しない。

詳細：[実4B本文・保存・限界](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-literal-scoped-register-actual-20261111)。


<a id="piece-scoped-evaluation-register-prepared-20261111"></a>
## 11/11 AR-04 — 理由・条件・譲歩付き評価の文体比較

API5f3a8d5aで、既資格の理由／条件／譲歩付き本人評価の文体比較を既存S7へ接続。固定CPU新3の同じ常体候補は0→3採用、意味変異41拒否・前回実5本文を追加生成0で保持し、3plan計9保存／非生成再読。source資格／意味／根拠／plan／prepared／messages・native既存比較は維持。新66成功、関連39file5979件は5976 PASS／既存3 FAIL、Piece CI成功・Analysis CI実行中。新3実4Bは未取得。13,983byte比較packet＋2,505byte launcherを稼働用Python指定で準備したが、未送信／未実行。f6dae研究候補・通常selector OFF、本番未反映。

次は新3（PREFERENCE-REASON／VALUE-CONDITION／PREFERENCE-QUOTED-CONCESSION）＋保持2（SCOPE-QUOTE-REASON／QUOTE-RUN）を、保存f6dae・既存稼働用Pythonで一回・追加学習0の実4B比較へ通す。合計16,488byte（packet13,983＋launcher2,505）、packet SHA256 `52ccec341c8aa437a30a4e4afca826559c9c0d6004a50152367d592f9f7f7fb6`。候補5＋通常／Analysis前後control4の最大9HTTP、Piece1load、学習／新weights／retry0、復元込み600秒／復元予約120秒。新packet／launcher送信と、認証情報を含み得る起動環境全体の同Pod内一時読取・復元再利用は、この新3の具体承認後に行う。前回承認は完了済みで再利用せず、新送信／GPU実行／環境読取0。前回実5／15保存／97.008秒復元は完了として継承する。前置canonical／元focal語順の文体差、引用／理由一般、広い文章、新f6daeの旧53生成回帰、同版画像／通常統合／本人端末、既存3失敗と他ARは未完。新fit／通常採用／selector有効化／Render／live DB／RN／buildの自動実行0。

詳細：[修復・検証・未実行範囲](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scoped-evaluation-register-prepared-20261111)。


<a id="piece-scoped-evaluation-register-actual-20261111"></a>
## 11/11 AR-04 — 評価文体の実4B採用回復・15保存と復元

具体承認後、保存f6dae・稼働用Pythonで新3＋保持2を一回・学習0の実4B比較。同じ実5rawの採用は旧48の2→現5fの5、評価文体の新3だけ0→3回復。保持2の全request／raw／responseは前回と完全一致。source意味／plan／prepared／messages不変、15保存・非生成再読成功。9HTTP・96.967秒で元提供へ復元、args／全env／cwd・通常／Analysis前後全response一致、独立health200。API5f3a8d5aのPiece／Analysis両CI成功も確認。今回はsource／test変更・新CI実行0。f6dae研究候補・通常selector OFF、本番未反映。

次は本人前置canonical側の文体差を、保存済み本文と既存source／scope／比較条件から切り分け、原順での今回回復を退行させず進める。評価の元focal語順、引用／理由一般、広い文章、新f6daeの旧53全生成回帰、同版画像／通常統合／本人端末、既存無引用3失敗と他ARは未完。今回の新3実4B・保持2照合・15保存・96.967秒復元は完了とし、このrunnerを再実行しない。今回の一回承認は消費済み。新しいfit／GPU比較／通常採用／selector有効化／Render／live DB／RN／buildは自動実行しない。

詳細：[実本文・保存・限界](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scoped-evaluation-register-actual-20261111)。


## 11/11 AR-04 — 本人前置語順の文体比較を既存S7へ接続

APIeb9cdacdで、既資格の本人文章について、既存の本人前置語順と敬体／常体の差を同じmodel専用比較へ接続。固定CPU新3は0→3採用、3plan計9保存・非生成再読。原7項目／source意味／plan／prepared／messagesとnative全結果は前後一致、前回実4B5件も全結果を維持。追加145検査は全成功、関連39fileは重複除外6124件中6121成功・以前と同じ3失敗。新GPU生成・学習0。f6dae研究候補・通常selector OFF・本番未反映。

本人前置＋文体差の比較修復・固定CPU3件と9保存は完了。次は同じ条件の新規実4B本文での確認と、元focal語順・引用／理由一般などの残差を既存の比較と保存経路で進める。今回、新たなGPU packetの送信・起動・提供停止・起動環境読取・学習・通常採用は行っていない。以前の一回実行は完了済みで再実行しない。広い文章、新f6daeによる旧53全生成回帰、同版画像／通常統合／本人端末、既存3失敗、AR-01と他ARは未完。 [同一材料・保存・限界](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-canonical-fronted-register-20261111)。



<a id="piece-evaluation-focal-register-20261111"></a>
## 11/11 AR-04 — 評価の元焦点語順を保持

API8329a828で、既資格の本人評価を元の焦点語順のまま敬体／常体比較へ接続。固定CPU新3は0→3採用、3plan計9保存・非生成再読。原7項目／source意味／plan／prepared／messages・native全結果と前回実4B5件は維持。新71全成功、関連39fileは6192成功／既存同3失敗。独立27例で退行0。新GPU生成・学習0、f6dae研究候補・通常selector OFF・本番未反映。

次は未実行の本人前置3＋評価焦点3と保持2の計8材料を、一回の実4B比較へまとめて通す。送信候補17,151byte（packet14,702＋launcher2,449）・最大12HTTP・Piece1load・学習／retry0、復元枠を含む600秒の期限設定／復元予約120秒。既存Podへの新packet送信と、認証情報を含み得る全起動環境の同Pod内一時読取・復元再利用は今回の具体承認後に限る。旧実行の一回承認は完了済みで再利用しない。

API8329a828のPiece CI42943673831／job130271199367は全39工程、Analysis CI42943673837／job130271199286は全19工程、双方attempt1・successをfresh確認。追加run／rerun0。 前セッションのAPIeb9cdacdは、Piece CI42936880945全39工程／Analysis CI42936880940全19工程がattempt1・success。反映済みsource3と資料7の全blob／本文をfresh照合し、中断時に未保存だったprivate比較原本を保全した。

[原因・同一候補・保存・未実行範囲](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-evaluation-focal-register-20261111)。


<a id="piece-combined-register-actual-20261111"></a>
## 11/11 AR-04 — 実8応答・24保存と提供復元

API8329a828の本人前置3＋元評価焦点3＋保持2を、具体承認後に保存f6daeで一回・学習0の実4B確認。同じ8rawの旧eb9→現8329採用は6→8、元焦点2だけ回復、保持2の全request／raw／response不変。全8×3planの24保存・非生成再読。12HTTP・103.914秒で元提供args／env／cwdを復元し、通常／Analysis前後response一致・独立health200。Piece／Analysis両CI成功。本人前置3の実rawは前提先行で、その本人前置形自体は未実証。f6dae研究候補・通常selector OFF、本番未反映。

次は一般文章の自然さ・反復・引用／理由等の残差を、元教材・保存済み実本文と既存source／生成条件から切り分ける。今回の8実応答・24保存・103.914秒復元は完了し、この12HTTPと過去の完了済みrunを再実行しない。今回の一回承認は消費済み。新fit／GPU比較を自動選定せず、通常モデル採用／selector有効化／Render／live DB／RN／buildは自動実行しない。

API8329a828のPiece CI42943673831／job130271199367は全39工程、Analysis CI42943673837／job130271199286は全19工程、双方attempt1・successをfresh確認。追加run／rerun0。 [実原本・意味比較・保存・限界](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-combined-register-actual-20261111)。


<a id="piece-breadth53-inference-prepared-20261111"></a>
## 11/11 AR-04 — 旧53照合行の現f6dae比較を準備

旧53照合行を51完全一致要求へ集約し、現f6daeで取得済み10要求を再利用。未取得41＋保持確認2の無学習比較を準備した。全69旧rawの現8329採否／本文と、原source／prepared／messagesは不変。送信候補31,961byte・最大43 Piece／47HTTP、復元枠込み600秒設定。新送信／環境読取／モデル呼出0・具体承認待ち。直近実8応答・24保存・103.914秒復元は完了として継承。通常selector OFF・AR-04未完。

次は旧53照合行の未取得41要求＋既存f6dae保持確認2を、保存f6dae・既存稼働用Pythonで一回・追加学習0の実4B比較へ通す案。packet／launcher合計31,961byte、候補最大43＋通常／Analysis前後control4＝最大47HTTP、復元枠込み600秒設定／復元予約120秒。既存Podへの新送信と、認証情報を含み得る全起動環境の同Pod内一時読取・復元再利用は、この新しい43要求案の具体承認後に限る。480秒のwork期限で途中結果を保持して復元へ戻るため、全43完了を保証しない。前回の一回承認は消費済みで、完了済み8応答の12HTTPを再実行しない。新fit／通常採用／selector有効化／Render／live DB／RN／buildの自動実行0。

全ファイル地図／商品ownerの追加変更なし（STRUCTURE_MAP_DELTA_NONE）。今回の商品source／test／新CI要求0。準備を広い文章品質・正式受入れへ加点しない。 [原本・重複除去・具体packet・次の評価](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-breadth53-inference-prepared-20261111)。


<a id="piece-breadth53-current4b-actual-20261111"></a>
## 11/11 AR-04 — 旧53実生成回帰・51採用と153保存

具体承認後、保存f6daeで未取得41要求＋保持2を一回・学習0で実4B確認。43候補／47HTTP・265.692秒で元提供へ復元、args／全env／cwd・通常／Analysis前後全response一致、独立healthz200／PID一致。既存10を戻した全51要求（旧53照合行）は51採用・3plan計153保存／非生成再読。保持2は前回全応答と同一。原source／prepared／messages・raw不変。全51本文のroot／独立読取で明確な新意味変異は見られず、一人称反復等の文章上の残差は保持。旧53回帰の未取得は0。f6dae研究候補・通常selector OFF・AR-04未完。

次は今回未被覆の理由／譲歩付き完了動作・引用・長い文章の読取と文章化を、元教材・保存済み実本文と既存のfinite動作／source scopeから切り分ける。理由／譲歩付き完了動作は全文KEEPに留まるCPU例があるが、このfamilyの現f6dae実失敗は未確認で、追加学習を選ぶ根拠にはしない。今回の旧53全生成回帰・実43候補・153保存・265.692秒提供復元は完了として継承し、完了runを再実行しない。今回の具体一回承認は消費済み。新GPU／fit／SYSTEM周回・通常採用／selector有効化／Render／live DB／RN／buildを自動実行しない。 本人前置形そのものの実raw、理由／引用と完了動作の一般読取、広い編集品質、同版画像／通常統合／本人端末、既存無引用3失敗とAR-01／他ARは未完。

全ファイル地図／商品ownerの追加変更なし（STRUCTURE_MAP_DELTA_NONE）。商品source／test／新CI要求0。広い文章品質・正式受入れへの加点なし。 [実原本・意味比較・保存と限界](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-breadth53-current4b-actual-20261111)。


<a id="piece-scoped-finite-action-20261111"></a>
## 11/11 AR-04 — 理由／譲歩付き完了動作を接続（実行前の記録・後続実測で更新済み）

API400912d8で、既存finite対人動作読取を明示理由／譲歩のscope・生成条件・S7へ接続。nativeは原文KEEP／非宣言を維持し、内側の能動事実過去だけ同じ意味の敬常体を比較する。固定CPU新6は0→6採用（2mode計0→12）、3plan18保存／非生成再読。保存済み実4B59要求のsource意味／plan／prepared／messages／採否／本文は不変。新71・既存関連1479成功。新6の実model rawは未取得、追加GPU／学習0。約18KBの新6＋保持2比較は未送信／未実行・具体承認待ち。f6dae研究候補・通常selector OFF・AR-04未完。

API400912d8のPiece CI42958167751はattempt1・success、Analysis CI42958167864はattempt1・success。追加run／rerun要求0。

次は、この新6（理由／譲歩付き能動事実過去）＋保持2（SCOPE-QUOTE-REASON／QUOTE-RUN）を、保存f6dae・既存稼働用Pythonで一回・追加学習0の実4B確認へ通す。合計17,929byte（packet15,480＋launcher2,449）、8候補＋通常／Analysis前後control4の最大12 chat HTTP、Piece1load・retry／新weights0、復元枠込み600秒の期限設定／復元予約120秒。新packet／launcher送信と、認証情報を含み得る全起動環境の同Pod内一時読取・復元再利用は、この新材料の具体承認後に限る。64834は前回復元時のPIDで現在のfresh確認値ではない。前回の43候補／47HTTP・265.692秒復元・51要求153保存は完了で、消費済み一回承認を再利用しない。新fit／通常採用／selector有効化／Render／live DB／RN／buildの自動実行0。 受動、引用／名前／外側SELF／複数operatorを含む完了動作、条件・日時の新接続、本人前置形の実raw、長い文章と広い編集品質、同版画像／通常統合／本人端末、既存無引用3失敗とAR-01／他ARは未完。

STRUCTURE_MAP_DELTA_PRESENT：既存source資格・scope／model比較・欄別生成条件を拡張。新公開型／route／DB／作者／controllerなし。 [原因・同一候補・保存・実model未実施範囲](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scoped-finite-action-20261111)。

ファイル地図差分：既存`piece_source.py::_scoped_finite_self_person_action/_expression_scopes`、`piece_v1c.py::compile_piece_artifact_plan`、`piece_v2_content_policy.py`のS7 KEEP model比較、`piece_model_source.py::_authoring_constraints`を更新。新`ai/tests/test_piece_model_scoped_action.py`と既存`.github/workflows/piece-b2b-isolated-postgres.yml`のpath/run2行を追加。原source／PreparedRequestと公開API・DBの所有者は維持する。


<a id="piece-scoped-finite-action-actual-20261111"></a>
## 11/11 AR-04 — 完了動作の実8・復元と残る前提変異（指示修正前の実測記録）

API400912d8の新6＋保持2を保存f6daeで承認済み一回実行。Piece8／12HTTP、追加学習・retry0、復元込み106.495秒。元args／全環境／cwdと既存source・adapter不変、通常／Analysis前後の全response一致、独立health200／PID一致。新6は5採用・1拒否、保持2は採用かつ前回全response一致。採用計7×3plan21保存・非生成再読、不採用1×3plan3保存前拒否。残る1は外側の「重なっている」→「重なった」の時制・相の変異。実raw／期待値の修補0、通常selector OFF・AR-04未完。

既存API400912d8のPiece CI42958167751／Analysis CI42958167864は両方attempt1・successの完了結果を継承。今回API source変更0・CI追加run／rerun0。

次は、ACTION-REASON-CONSULTで外側の継続状態が過去事象へ変わった実rawを起点に、既存source_scope生成条件が前提全量の保持を4Bへ伝える接続を点検し、既存ownerの因果箇所だけを修正する。source全文や期待値を出力へ寄せず、S7の不採用を緩めず、新しい作者・別経路・Gateを増やさない。今回の17,929byte送信・全環境同Pod一時読取／復元再利用・一回承認は完了して消費済み。自動GPU再試行／追加学習／新weights／通常採用／selector有効化／Render／live DB／RN／build／配布0。次のGPU比較は未準備・未承認で、自動反復しない。 新familyの全6成立、広い文章編集品質、本人前置形、長文、同版画像／通常統合／本人端末、既存無引用3失敗、AR-01／他ARは未完。

NO_STRUCTURE_MAP_DELTA：今回の実行・読取・保存でsource owner／公開型／route／DB／作者／controllerの変更なし。API400912d8の既存ファイル地図と責務境界を継承し、実測現在地・残件だけを更新。限定TECHNICAL_CREDIT、human acceptance追加0。 [実8の詳細と残る前提変異](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scoped-finite-action-actual-20261111)。


<a id="piece-scope-prefix-instruction-20261111"></a>
## 11/11 AR-04 — 外側前提と内側過去を分ける生成指示（実行前の記録・比較完了）

API74dff9a7で既存scoped_action_instructionだけを修正。source_scope.prefix_literalを同じsource・欄の対応動作直前で逐字保持し、外側の継続状態を内側の完了過去へ合わせないと明示。S7・source読取／資格／投影・SYSTEM・原7項目／preparedは不変。実失敗raw1例を既存変異testへ追加し関連242成功。保存済み67行／65固有要求はsource／plan／prepared／旧raw採否／本文不変、指示変更6行だけ・61行messages一致。前回actual5/6＋保持2、21保存／3拒否・106.495秒復元を完了として継承。新指示の実4B品質は未測定、今回GPU／SQL0。失敗1＋同系5＋引用保持2の約18KB比較を準備、未送信／未実行・具体承認待ち。selector OFF・AR-04未完。

API74dff9a7のPiece CI42963237980はattempt1・success。同headで今回起動を確認した対象はPiece。Analysis CI400912d8のsuccessは過去完了として継承し、74dff9a7の実行結果へ読み替えない。追加dispatch／rerun0。

次は、同じ入力の失敗1例＋同系保持5例＋引用保持2例を、生成指示だけ修正したAPI74dff9a7のmessagesで、保存f6dae・既存稼働用Pythonへ一回通す。新しい架空入力0、原7項目／prepared／SYSTEM／生成設定は同一、引用2の全messagesも同一。合計18,068byte（packet15,631＋launcher2,437）、最大8候補＋通常／Analysis前後4の12HTTP、Piece1load、追加学習／新weights／retry0。復元枠込み600秒／予約120秒。送信と、認証情報を含み得る全起動環境の同Pod内一時読取・復元再利用はこの新一回の具体承認後に限る。PID65745は前回復元時の履歴でfresh確認値ではなく、元identity不一致なら停止前に中断。前回の17,929byte・12HTTP・106.495秒の一回承認は完了・消費済みで再利用しない。通常採用／selector有効化／Render／live DB／RN／build／配布の自動実行0。

外側前提の時制・継続相の実改善、全6成立、広い文章編集品質、本人前置形・長文、同版画像／通常統合／本人端末、既存無引用3失敗、AR-01／他ARは未完。

NO_STRUCTURE_MAP_DELTA：既存build_piece_model_messagesの指示文だけと、既存変異test1例の追加。source owner／scope投影／S7／公開型／route／DB／作者／controllerの責務・ファイル地図は継承。限定TECHNICAL_CREDIT、商品品質delta未測定・human acceptance追加0。 [原因・変更範囲と次の一回](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scope-prefix-instruction-20261111)。


<a id="piece-scope-prefix-actual-20261111"></a>
## 11/11 AR-04 — 指示明確化の実比較は改善なし・実24教材を回収（直前の実測・回収記録）

API74dff9a7の前提指示を実4Bの同じ8入力で一回確認し、全8raw／全responseが前回と一致、可視品質改善0。失敗1は「予定が重なっている」→「重なった」のまま拒否。同系6は5採用／1拒否、引用保持2採用。21隔離保存・非生成再読／3保存前拒否、追加学習・retry0、復元込み107.324秒。元args／環境／cwd・source／adapter保持、通常／Analysis前後全response一致、独立health200／PID66367一致。保存済みf6dae実24教材を回収・照合し、今回の継続前提＋完了動作の直接対0、同型の誤教師0を確認。ただし原因／新学習必要性は未確定。追加prompt試行は止め、次は評価8と分離した教材補完案へ。通常selector OFF・AR-04未完。

API74dff9a7のPiece CI42963237980（39step、attempt1・success）を完了として継承。今回source/test変更0・新CI／dispatch／rerun0。Analysis400912d8の過去successを74dの実行へ読み替えない。

次は、回収済みf6daeの実24教材で未カバーだった「ので／けれど／けれども」の外側継続前提＋内側完了動作について、既存教材・生成読取ownerを再利用した最小の教材補完案を作る。現在の評価8を教師へ移さず、独立した語彙・場面で対照を用意して既存source/S7で意味・肯否・時制・相を確認する段階とし、追加学習の必要性・実施はまだ決定しない。同じprompt追記、source／期待値／raw修補、S7緩和、別作者／経路／Gate追加は行わない。今回18,068byte送信・全環境同Pod一時読取／復元再利用・一回実行の承認は完了・消費済み。次のGPU／fit／新weights／再試行は未準備・未承認で自動実行0。通常採用／selector有効化／Render／live DB／RN／build／配布0。 この1例の時制・相変異、今回family全6成立、広い文章編集品質、本人前置形・長文、同版画像／通常統合／本人端末、既存無引用3失敗、AR-01／他ARは未完。

NO_STRUCTURE_MAP_DELTA：今回は実行・読取・private教材回収・状態更新だけでsource／test／公開型／route／DB／作者／controllerに変更なし。primary BLOCKER_NARROWED、可視品質改善0・human acceptance追加0。 [実測・教材範囲と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scope-prefix-actual-20261111)。


<a id="piece-scope-teacher-complement-20261111"></a>
## 11/11 AR-04 — 独立12件の教材補完案・既存24件保持（補完案確認の完了記録）

評価8と分離した架空の対照教材12件（6対）を補完案として作成。外側の進行形／過去形だけを変え、内側の本人・相手・対象・肯否・過去動作を固定。既存24行を変更せず36行案へ結合。新12件は現source/S7のCPU確認で受理、外側表現・肯否・相手を変えた36候補は拒否。旧24件は再実行していない。評価原文・評価出力との完全一致0。モデル／GPU／SQL／追加学習0、学習要否は未決定。直前の実4Bは同系5/6＋引用2採用のまま、前提の進行形を過去形へ変えた1失敗が残る。通常selector OFF・AR-04未完。

API74dff9a7は変更なし。既存Piece CI42963237980（39step、attempt1・success）を継承し、今回source/test変更・新CI・dispatch・rerun0。

次は、独立12＋保持24の36行補完案を前提に、既存作者で未解消の前提変異へ対処する実モデル試験が必要か、必要なら比較対象・保持評価・上限を具体化する。教材とS7の整合確認を実4Bの改善や追加学習の必要性へ読み替えない。評価8は教師から除外し、同じprompt追記、source／期待値／raw修補、S7緩和、別作者／経路／Gate追加は行わない。前回18,068byte送信・全環境同Pod一時読取／復元再利用の一回は完了・消費済み。新GPU／fit／新weights／再試行の実行準備・承認はなく自動実行0。通常採用／Render／live DB／RN／build／配布0。

NO_STRUCTURE_MAP_DELTA：今回の教材補完案とCPU確認は既存source／意味／準備／受領／S7を再利用し、新公開型・route・DB・作者・controller・Gateを追加していない。商品上の可視改善は未測定・human acceptance追加0、AR-04の未完を維持する。 [教材補完案・確認範囲と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scope-teacher-complement-20261111)。


<a id="piece-scope-complement-fit-prepared-20261111"></a>
## 11/11 AR-04 — 独立補完36件・72更新の比較を準備（実行前の記録・一回完了）

独立12＋保持24の36件で、新しい候補を元baseから72更新（各2回）だけ学習し、未解消1を含む既存8＋独立保持8の計16件を比較する一回を準備。旧f6dae実測16はcurrent messages／生成設定一致を照合し再利用、最大20HTTP。送信55,014byte、fit最大360秒・候補用105秒先取り・復元120秒を含む全体600秒。API9b1b7bb8の既存trainerを36明示時だけ最大72へ限定拡張し、既定24/48を保持。CPU28成功・既存CI42969704329成功。Pod送信・環境読取・GPU・fitは未実行、新学習を含む実行承認待ち。通常selector OFF・AR-04未完。

API9b1b7bb861a8efa359c780895b3d2ed5d8b802dbのsource/test計2pathはremote全文・blob・変更path・head一致を確認。CPU trainer28成功（既存warning1）、既存Piece CI42969704329／job130355058089・attempt1・全39step success。追加dispatch/rerun0。

次は準備済みの36件/72更新・候補16/最大20HTTP・55,014byte・復元枠込み600秒の一回について、新しい学習と起動環境全体の同Pod内一時読取／復元再利用をMashに確認する。過去の推論一回承認は追加学習なしで完了・消費済みのため、新fitへ流用しない。承認後も元PID/args/env/cwd/source/weightsとcached tokenizerの全36教材・評価16件を停止前確認し、不一致／期限不足は実行を進めず、完了した72更新だけを評価する。新重みの通常採用、selector有効化、Render、live DB、RN、build、配布へ自動進行しない。

NO_STRUCTURE_MAP_DELTA：既存training ownerの限定引数拡張であり、新しい公開型・route・DB・作者・controller・Gateは追加しない。意味読取・準備・生成・受領・S7・保存の担当は不変。学習比較が準備できた段階で、モデル改善・商品品質credit・human acceptance追加は0。 [準備・比較範囲と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scope-complement-fit-prepared-20261111)。


<a id="piece-scope-complement-fit-actual-20261111"></a>
## 11/11 AR-04 — fresh36/72候補の前提変異1件回復・実16と48保存

承認済み36件/72更新のfresh候補a1dfを一回作成し、残っていた「予定が重なっている」→「重なった」の前提変異1件が回復。既存8＋保持8の実16は全件意味採用、他15rawは旧f6daeとbyte同一。48隔離保存・非生成再読成功。20HTTP・復元込み464.290秒、元args/env/cwd・source/Analysis・旧weights保持、通常/Analysis前後全response一致、独立health200/PID67361一致。fit319.087秒、retry0。新重みは検証用・通常selector OFF。今回16の限定改善であり、旧65全体・実機・一般品質・AR-04完了ではない。

API9b1b7bb8のCPU trainer28成功と既存Piece CI42969704329/job130355058089・attempt1・全39step successは準備時の完了として継承。今回source/test変更0、新CI/dispatch/rerun0。

次は保存済み新a1df候補について、旧65固有要求のうち今回とcurrent messagesが一致する16を除いた未確認49要求を既存wireから比較対象として具体化し、広い本文・欄混合・refinedの退行を先に確認する。今回完了した36/72学習・16生成を繰り返さず、追加fitへ自動進行しない。承認済み55,014byte送信・全環境同Pod内一時読取/復元再利用の一回は完了・消費済み。新GPU試行・通常採用・selector有効化・Render・live DB・RN・build・配布は未承認/未実行として区別する。

NO_STRUCTURE_MAP_DELTA：今回source/test/公開型/route/DB/作者/controller/Gateに変更なし。primary TECHNICAL_CREDIT、検証候補で1件の可視意味保持改善を確認、正式商品credit/human acceptance追加0。 [実16・48保存・復元と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-scope-complement-fit-actual-20261111)。


<a id="piece-a1df-remaining49-prepared-20261111"></a>
## 11/11 AR-04 — 保存a1df候補の残49要求を比較準備（実行前の記録・一回完了）

保存a1df候補の未確認49要求を具体化。既存67行をcurrent messagesで65要求へ一意化し、実測済み16を除外。現API9b1bで全49のsource／meaning／plan／prepared／messagesと旧rawのCMEE/S7採否・本文一致をCPU確認。通常47／補足2、1slot39／2slot10。送信36,384byte、候補49＋前後対照4・最大53HTTP、学習0・復元枠120秒込み全体600秒・retry0の一回比較を準備。Pod送信・環境読取・GPU・SQLは未実行、今回分の具体承認待ち。a1df実確認は16/65のまま、通常selector OFF・AR-04未完。

前回の16/65実確認と48保存は完了として継承。今回49の新モデル出力・保存・一般品質は未確認。完了済みの学習・16生成を再実行しない。承認後は保存a1dfによる未確認49だけを一回比較し、無修補受領・全本文の原文対照・採用artifactの既存隔離保存／非生成再読へ進める。通常採用・selector・Render・live DB・RN・build・配布は未実行。

NO_STRUCTURE_MAP_DELTA：source/test/公開型/route/DB/作者/controller/Gateは不変。今回の旧raw照合・実行準備を新候補品質改善やAR-04完了へ数えない。 [49要求の準備・比較範囲と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-a1df-remaining49-prepared-20261111)。


<a id="piece-a1df-remaining49-actual-20261111"></a>
## 11/11 AR-04 — 残49実比較・過去好み1件退行、通常採用は保留

保存a1dfの残49要求を一回・学習0で実生成。53HTTPは全200/stop、復元込み274.959660秒・retry0。現CMEE/S7は48採用/1拒否、144隔離保存・非生成再読/3保存前拒否。47rawは旧f6daeと同一、B53-009は本人再掲のみ、B53-051は「農作業が好きだった」→「好きだ」の時制退行で不採用。前回16と合わせた65要求は64採用/1拒否、62raw同一/3変化。前回の前提回復1件は維持したが別の過去形を失い、通常採用へ進めない。元提供PID68559・引数/環境/作業場所・source/Analysis/旧重み保持、通常/Analysis前後全response一致、独立health200/PID一致。通常selector OFF・AR-04未完。

今回の候補49/全53HTTPは完了し、前回16と合わせて既存65固有要求を実確認済み。051の原文/旧新rawに明示された過去→現在の変更を、source資格外やreaderだけの不具合へ読み替えず、通常採用は保留する。CPU照合で051の過去はsource/wireともPASTと確認し、故障を送信後の文章化へ限定。既存36に直接の肯定過去好み教師はないが、原因や追加学習の必要性とは断定しない。次は評価051を教師へ移さず、独立した時制/肯否/欄配置の対照を具体化し、前回回復も保つ最小修正へ戻す。追加fit/GPU/retry、source/raw修補、S7緩和、通常採用/selector、Render、live DB、RN/build/配布は自動実行しない。

NO_STRUCTURE_MAP_DELTA：source/test/公開型/route/DB/作者/controller/Gateは不変。実行と保存は成立したが、候補の全品質改善・AR-04完了・商品受入れは未成立。 [実49・時制退行・144保存と次](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-a1df-remaining49-actual-20261111)。


> **11/15の採用状態：** 下段11/12は隔離比較当時の履歴。現在は研究3646と同一のclip参照修復を通常`PieceTextMetrics.mm`と既存runnerへ採用し、通常7568f6f0で元V4 20/20・小数24/24・既存native／bitmap群の成功を確認。統合canvasはWholeCanvasの4Mi上限と新たなretained-card Aの候補探索拒否で2method失敗、画像全体は未完。通常bitmapのprofile選択・作者・保存契約は変更0、WholeCanvas残差は別に保持する。 [現行の結果と境界§9.70](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-v4-normal-adoption-20261115)。

<a id="piece-v4-inverse-clip-support-20261112"></a>
## 11/12 AR-04 — 小数寸法のclip支持・逆写像配置の隔離比較

研究3646a285／source8c5eのrun43100979745は成功。clipのq支持をCqへ逆写像し、boundsへ伸縮せず配置する候補で、実RN由来高さのstandalone3形状×8対照=24/24（48call、非整列3／clip差2）を確認。途中clip/bounds変更6件は到達1／stage73で拒否、元195・別AR04_4／bitmap44も成功。初回runのstdout欠落は観測fileの先行保存で解消。通常.mm581/pinは不変・未採用、selector OFF・AR-04未完。次は同候補のactual RN自然描画／local／placed／元期限・PNGを既存harnessで照合する。

研究4pathの候補実装と観測保存をGitHubへ保持した。通常作業側の製品.mm581／pin／公開型・route・DB・作者・renderer責務は変更0（STRUCTURE_MAP_DELTA_NONE）。既存ファイル地図の責務は継承する。候補の詳細・初回記録欠落と保存修復・数値は[既存trial](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-v4-inverse-clip-support-20261112)を参照。


<a id="piece-model-evaluation-continuity-20261112"></a>
### 11/12 同本人評価の省略読取・既存ownerの動作差分

| 既存file | 今回の責務・検証 |
|---|---|
| `ai/services/ai_inference/piece_v2_content_policy.py` | 同block・同じ本人表記の既存SELF継続内で完全な評価readerを先に試し、評価対象「が」の誤主語判定を避ける。不成立時の従来処理とsource全key比較を維持。 |
| `ai/tests/test_piece_model_finite_scope.py` | 新29case。本人・欄・段落・補足・視点・対象・全評価operatorをengine全体で対照。 |
| `ai/tests/piece_v2/test_b05_piece_model_evaluation_pipeline.py` | 修正した固定候補を既存の保存／再送／同一本人service再作成後の再読testへ追加し、3planで確認。 |

STRUCTURE_MAP_DELTA_NONE。新file／owner／公開型／DB／作者／文法／S7の責務変更はない。 [実装・合成CPU検証・限界](../observation_learning/trials/2026-11-08-auxiliary-asset-reuse-ar01/piece_request_account_reuse_review.md#piece-model-evaluation-continuity-20261112)。実4B・本番・本人端末の検証へ換算しない。


<a id="piece-qualified-source-checkpoint-prepared-20261113"></a>
### 11/13 — 同じ適格sourceからの生成・保存を支えるtest-only責務

API d86f1eb2の既存SQL bridge／Databaseは明示checkpointをdump/loadし、normal/refined helperは取得前prepareと同source finishに分離。新 `ai/tests/piece_v2/test_b05_piece_qualified_checkpoint.py` と既存model保存testが、DBを終了・復元しても七項目・ID／時刻・ADDevent・source_ref・prepared／messagesを保持して保存・非生成再読するCPU責務を確認する。通常owner／公開contract／source資格／S7／rendererは不変。実行前資料と同sourceの実4B取得は[詳細設計§9.24](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-qualified-source-checkpoint-prepared-20261113>)。新fileは01Aの既存API model接続表へ追加。STRUCTURE_MAP_DELTA_NONE_FOR_PRODUCT、FILE_MAP_DELTA_TEST_SUPPORT。


<a id="piece-qualified-source-actual3-saved-20261113"></a>
## 11/13 AR-04 — 資格固定の実3件を同source保存・非生成再読へ接続

承認38,631byteの一回は完了・消費済み。候補3＋前後4の7生成、学習／retry0、復元込み114.971199秒。元PID79715→80025、引数／全環境／cwd／既存2鍵・source／両adapter不変、通常／Analysisの前後全response一致を確認。正規資格を先に成立させた同じFree3源泉・checkpoint・prepared／messagesへ無修補で受領し、3/3の既存CMEE／S7採用→preview／save→新serviceのowner非生成再読に到達。元source／Emlis不変、quota各1、本文／payload／recipe／renderer／hash一致。旧rawのsource付替え・S7緩和・有限作者fallback0、保存中の追加モデルcall0。

normal2 rawは既知の前回実rawと一致し、新たな編集改善・未見holdout・因果A/Bには加算しない。段落は主に常体化、二欄は役割化・本人反復省略・評価語順整理、refinedは原入力と実Q2 ADD回答を別blockのまま保持。Auth／先行Emlisは合成、DBは隔離PGlite。既存研究branchの36335452を基に、研究source22e96b4c81481e7d93ba9656a576a6098c6db667で既存fixtureと同一XCTest methodの2fileだけを新3件／9frameへ変更した。本文・source_ref・回答identity・保存receipt／detail・8項目artifactと3hashを保持し、block数は1／2／2。製品・renderer・他method・8秒／90秒guard・閉5API transportは不変。16field内部previewは既存public mapperと明示Free quota／capabilityを使って19fieldへ投影した。テスト用previewの期限だけ2099年へ投影し、原記録や実TTL更新を主張しない。owner detailを既存export応答形へ投影する閉local transport／合成sessionであり、live API／Authや独立HTTP export取得の実証ではない。

[研究native初回CI43347803091](https://github.com/MassyuRed/Cocolon/actions/runs/43347803091)／source22e96b4c／job131631270210はattempt1・TEST BUILD FAILED／exit65。追加した1393行のXCTAssertEqualObjectsへcommaを含むObjC messageを直入れし、macro引数が分断されたこちらの構文ミスだった。XCTest開始0、9frame／画像／書出し0。phase6の別run43347803088成功をnative成功へ混ぜない。artifact14003561243（26,743byte、SHA256 `3adeef9e56855f7c7cb14264fd34596ff9648619bb5c7e0496c48f14f60aba7b`）と全logを保持した。先の独立静的reviewもこの不具合を見落としており、静的成功をcompile成功にしない。

研究修正source `24f7ba8bbccb14bdbb14bd4ff67754a235e42347` は文字列生成を直前のNSString変数へ分けた旧1行→新2行だけ。fixture／期待値／9報告／block1・2・2／renderer／PNG／8秒・90秒guardは不変。全文差分・独立再確認・GitHub readbackと1path一致を確認した。[修正版の既存native CI43350232403](https://github.com/MassyuRed/Cocolon/actions/runs/43350232403)／job131639242393はexact source・attempt1・全実工程success、XCTest既存1method成功。phase6別run43350232521もsuccessだが件数を混ぜない。既存継続指示・設計§12・Rule18§11.3の同test目的内の内部修正として実行し、消費済みPod一回承認は流用していない。新renderer／controller／workflow／job／追加GPU／再生成0。

取得artifact14003928740（2,476,902byte、SHA256 `ecb5d40e3513890768ecd1c8da8d6c524587faf3f6e741a56e08b9888c71e8ed`）の全54memberを保存。実9reportは同source SQL保存3件の本文・8項目artifact・3hashと完全一致し、各作品のpreview／saved／export PNGがbyte一致、実view-shot書出しも画素・asset SHA一致。全9は534.73〜2609.01msで元8秒内。native close ACK→navigate→saved mount、各閉5API／合成session10／source・回答identity／scope破棄も一致した。独立確認と代表3画像の全本文目視で、可視の欠落・重なりは見つからなかった。

自然描画参照PNGと画像全体のRGBAは9/9で異なる。既存instrumentationのnative canvas／全cell判定成功、同版PNG／実書出し一致と混同せず、自然参照画像全体の完全一致は未成立と記録する。これを新Gateにせず、旧V4失敗・製品renderer未採用・正式受入れ未完を維持する。合成Auth／閉transport／隔離SQL／研究iOS／preview期限投影の限定であり、実Auth/API/DB・本人端末・Photos/Shareの証明ではない。

STRUCTURE_MAP_DELTA_NONE_FOR_PRODUCT。API d86f1eb2と既存CI43343955206を継承し、今回API source／test・公開型／route／DB／作者／renderer／selector変更0。通常option／selector OFF、一般編集品質・live／本人端末・正式受入れ0/3・AR-04／他AR／全補助経路は未完。[実原本・同source保存・画像の範囲](<../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-qualified-source-actual3-saved-20261113>)。

<a id="piece-natural-single-answer-connection-20261113"></a>
## 2026-11-13 — naturalの実一回答をPieceへ渡す既存接続の修復

**11/13・現naturalの実一回答をPieceへ渡す接続抜けを修復：** 画面で選べるCOMPLETED/REFINEDの一回答が、旧finite専用のAPI/SQL検査で拒否されていた。原入力と実ANSWERを別sourceのまま既存Pieceへ接続し、3plan×自然終了/本人終了の6経路で生成候補・保存・同一版の非生成再読、quota各1を確認。消費した履歴は新しい7記録で置換せず、改変・削除時は拒否する。新71件は分割実行で全成功、既存248件も成功。提供文とPiece HTTPは合成・DBは隔離PGliteであり、新実4B・live DB・Render・RN/build/本人端末の成功ではない。 [実装 f7b44e0e](https://github.com/MassyuRed/mashos-api/commit/f7b44e0eb12db168120a0fab5c12e51181db9bfe)。API source adapterのnatural分岐と新SQLの3操作を接続。初期naturalの旧checkpointを要求せず、原入力と実一回答だけを現ownerで再導出する。保存時cohortを別履歴へ置換せず、同作品のrecipe/rendererを保持する。RN/renderer変更0。

前回§9.34の新10b563候補不採用・通常model selector OFFを維持する。今回の一回答接続と、AI応答への二欄訂正・複数回答・REVISE/WITHDRAWの伝播は別範囲で、後者は未接続。一般的な応答/編集品質、同じ新本文の端末画像/書出し、全補助経路の受入れは未完。GPU・学習・本番SQL適用・Render配置・RN変更・新build/配布は0。

STRUCTURE_MAP_DELTA_PRESENT。詳細・責務/全71内訳・合成限界・次は[詳細設計§9.35](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-natural-single-answer-connection-20261113)を正本とする。API f7b44e0eのPiece CI [43400087856](https://github.com/MassyuRed/mashos-api/actions/runs/43400087856)とAnalysis CI [43400087749](https://github.com/MassyuRed/mashos-api/actions/runs/43400087749)は、ともにattempt1で全工程成功。手動dispatch/rerun0、実DB未適用。


<a id="piece-natural-answer-active-source-20261114"></a>
## 2026-11-14 — 自然一回答REVISE／WITHDRAWの有効sourceを既存Pieceへ接続

以前は自然Q3の真正一回答が共有意味ownerで解決済みでも、PieceのADD限定検査で停止した。API [75e526d1](https://github.com/MassyuRed/mashos-api/commit/75e526d1a90b969643211b3512b59826e78adbfd)は、保存checkpointを原入力・実QUESTION／ANSWER・contextから再導出してexact照合し、一回答／MATERIAL_UPDATE／EXPLICIT_CORRECTION／RESOLVEDだけを通す。対象は元memo／memo_actionの独立した完全文SELF node一つ、原時点と正確な原節anchor、残存原意味がある場合に限る。REVISEの新節も実ANSWER内の独立完全文SELFで、一般自由文訂正・解釈訂正OPERATION・多段／複数対象・依存を跨ぐ更新へ広げない。

| 既存owner | 今回の責任 |
|---|---|
| `piece_v2_source_adapter.py`／`piece_refined.py` | 前者はexact共有checkpointとoperation／範囲を既存`PieceSavedRefinedHandoff`へ、後者は既存`PieceRefinedSourceSnapshot`の`original_active_ranges`／`supplemental_active_range`へ保持 |
| `piece_refined.py`／`piece_source.py` | 前者が新private `PieceActiveOriginalMeaning` exact1を定義・構築・再検証し、後者の既存readerが受理する。全原文と残存nodeを分離し、元source・欄hash・絶対scalar／UTF8座標は不変 |
| `piece_v1c.py`／`preparation_sources.py` | 元原欄の残存意味＋実回答の新節を既存唯一作者へ渡す。WITHDRAWではsupplemental Noneとし、実ANSWERはcontrol／lineageに保持 |
| `piece_model_source.py`／`piece_v2_content_policy.py` | model wireには有効範囲だけを渡し、独立S7は残存完全文literalを確認。旧節を跨ぐ連結を使わない |
| `piece_v2_safety_review.py` | 元原文・実ANSWER全文の安全確認を継承し、supplemental Noneを扱う |
| preview／save service・`piece_v2_store.py`と既存SQL3関数 | 既存expected source state JSONの任意exact `meaning_checkpoint` objectを検査・移管し、locked sourceへ照合。生成後／保存前の変更と偽ADDへのすり替えを拒否 |

codeのprefixは`ai/services/ai_inference/`、CMEE側はその下の`cocolon_meaning_experience_engine/`。全17pathは[01Bの地図](../01B_cocolon_overall_structure_analysis_piece_emotionlog_ranking.md#piece-natural-answer-active-source-files-20261114)。共有ownerが既に述語・完全文を証明した差替え節だけ、末尾句点を補うgrammar-only viewで既存Piece文法へ接続する。句点を元literal／根拠／座標へ付加せず、未証明断片を文へ昇格しない。別の残存範囲を連結した架空sourceやslotは作らず、同一原欄内の別範囲は同じslot内で区別する。

原入力／ANSWERの全原文、source_ref七項目、既存作者・形式選択・最大3text slot・PUBLIC7参照・source_lineage・recipe／renderer・旧ADD・最新第2／3回答の独立ADDは保持。新公開route／DTO／top-level RPC引数／table／RN sourceは追加しない。migration filename `20261114051948_piece_natural_answer_active_source.sql`の実適用履歴versionは`20261114054136`。通常DB／APIとworkerは同75e526d1で反映済み、両CI成功までのbounded technical unitはCLOSED。新しいPiece実4B3件・同実本文の保存再読／画像、一般編集品質・通常本人一巡・正式受入れは未完であり、合成provider／隔離SQL成功を代用しない。研究selector／重み・RN／rendererは変更せず、build／TestFlight／本人実機保留を継承する。STRUCTURE_MAP_DELTA_PRESENT。通常配置・証跡消失・送付前停止と再開先は[補助設計§9.58](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-natural-answer-active-source-20261114)。


## 2026-11-15 — 先行本人訂正・撤回を後続回答のPiece sourceへ渡す

自然Q3の2／3prefixについて、既存 `piece_v2_source_adapter.py` が全request／checkpointを原保存chainから再導出する。残る原入力の節、失効していない先行REVISEの置換節、明示選択した最新補足をそれぞれの実source envelopeと絶対範囲のまま既存 `piece_refined.py`→`preparation_sources.py`→唯一作者へ渡す。無関係な先行ADD、失効節、訂正locatorの旧引用は作者本文へ追加しない。原入力七項目／全ANSWER／lineage／source identityは保持し、AI応答・Analysis推定を本人sourceへ使わない。

`piece_model_source.py` は同じ分離sourceをprivate作者材料へ投影。`piece_v2_store.py` とmigration `20261114190006_piece_natural_effective_round_sources.sql` は、preview発行／見た目変更／保存の既存3RPCへ `meaning_checkpoints` 全件のsource lock再照合を接続する。旧単一checkpoint／ADD契約・公開署名・ACL／RLS・tableは不変。3body block超過・原入力active節0・未解決／複数操作混在等は引き続き拒否し、全多段・一般訂正・任意回答集合の完成としない。

既存Piece CI `piece-b2b-isolated-postgres.yml` にsource-contract／SQL-fenceの2検証fileを登録し、既存suiteの途中取消を解消するためCI job枠のみ10→20分へ変更する。製品生成／GPU上限・採否・runtimeは変えない。

通常作者と保存再読の隔離検証を、新実4B・同版native画像・本人一巡と分ける。GPU生成／学習／再試行0、研究selector／重み未採用。今回の採用commit・最終回帰・migration／通常反映・残差は[補助設計§9.68](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-effective-round-sources-and-if-saved-marker-20261115)。

**追加CI観測（source b2ac790）：** [既存RN CI43634012760](https://github.com/MassyuRed/Cocolon/actions/runs/43634012760)のRN契約は1,790件成功。一方、iOS V4 native検査は20件中1成功／19失敗でworkflow全体はfailureとなった。今回の通常DB／API能力の検証と区別し、このheadの画像合格は未認定・原因未解決とする。過去commitの限定画像成功記録は維持する。native source変更0・再実行0、build／TestFlight／本人実機保留。失敗直接根拠・artifact・変更path比較は[補助設計§9.68](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-effective-round-sources-and-if-saved-marker-20261115)。

STRUCTURE_MAP_DELTA_PRESENT：共有Emlis有効意味から既存Pieceのsource／plan／SQL保存境界への受渡し拡張。新作者・新source保存基盤・公開wire・RN rendererを追加しない。build／TestFlight／本人実機保留を継承。


## 2026-11-15 — 実回答と、その後の本人訂正を同じPieceへ明示選択

実ANSWER1〜3件を持つ完了natural threadで、選択した最新回答と、その後のproperな本人訂正を現在のCORRECTED OBSへ束縛する。各回答／訂正は原入力とは別の実envelope・元scalar／UTF8根拠を保持する。最新回答は既存readerで読める独立ADD、または原入力の完全な節へのREVISE／WITHDRAWを対象にする。先行REVISEの有効置換は保持し、先行独立ADDの本文は作者へ連結しない。読める先行ADDは既存shared compatibility検査へ残す。opaqueな先行ADDは履歴controlだけ、opaqueな選択最新回答は拒否する。訂正は全回答の後で、異なる原入力の完全な節への単一REVISE／WITHDRAWに限定する。回答と原入力の対象が曖昧な場合、既撤回節の復活、回答／置換節への再訂正は拒否する。

併存時のsemantic rolesは`[original_input,supplemental_answer,interpretation_correction]`、controlsは`[emlis_observation_result,question_need_decision,ai_interpretation_target]`。公開source-refは既存7keysのまま、corrected stageに実QUESTION eventと明示選択した最新ANSWERのidentityを条件付きpairで持つ。最新CORRECTED OBSも同時に固定する。privateな`answer_sources`／`answer_checkpoints`はproper訂正fenceの内側に保持し、公開DTOや外側の`meaning_checkpoint(s)`へ混ぜない。ANSWER0のfield／bytes／identityは追加fieldなしで継承する。

原七項目・原active nonempty・最大3body block・short_essay・権利／quota・既存唯一作者と独立S7を維持する。回答上限1〜3を訂正回数の上限へ流用しない。原入力・全実回答・全本人説明を全文safety検査し、AI対象引用・質問本文・失効節・選択外ADDを作者の事実へ戻さない。RNは回答と全説明を表示し、GET前・取得中・preview・結果不明save復元で最新ANSWERと最新OBSの両identityを保持する。既存の補助なし／回答だけ／ANSWER0訂正の経路は維持する。

API `24bc228dbf54abc983906323c0ae7d937fae1fd6`／RN `70527711e92821c0ae6f8704be5331f6c8011147`をsource反映済み。通常DBへmigration20261115011424を適用し、API／workerとも24bc228dでLive、Piece／AnalysisとRNのCI成功を確認した。併存経路の通常DB／API反映と対応RN sourceの限定単位は完了。§9.71のANSWER0経路と通常d10c3f86の先行完了を維持する。 実4B・新native画像・本人端末の成功へ換算しない。検証・通常適用の終状態は[補助設計§9.72](../designs/cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md#piece-answer-corrections-normal-rollout-20261115)へ集約する。STRUCTURE_MAP_DELTA_PRESENT（既存corrected sourceへの実回答partition・条件付きpair接続）。

<a id="linked-piece-text-20261220"></a>
## 12/20　出来事の間隔と、段落をまたぐ説明

受付の `piece_source.py` は、従来の選択が成立しなかった場合に限り、行動と明示的な説明を連続する原文から読む。二つの決定を別の段落に書いた場合は、同じ一人称と共通する目的語があり、どちらにも動機が記され、両方が一緒に収まる場合を扱う。別の選択や撤回を捨てて一方だけに絞らない。`preparation_sources.py` は改行を含む元の位置から各段落の範囲を作る。`piece_model_source.py` から `piece_9b_json.py` を呼び、対象の文字が1種類だけ含まれる長い思考欄では、9Bが一字を複数に分ける漢字を同じ文字を表すJSONの表記にする。送った内容をJSONとして読むと元の漢字に一致する。欠損した出力を後から原文で補う処理はない。従来の内容照合・保存・再読を通す。 [実際の入力と比較結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-linked-accounts-20261220)。

<a id="repeated-split-kanji-20261220"></a>
## 12/20　複数の漢字を含む長文と、時間を添えた行動

受付で本人の長文をピースにするとき、9Bが一文字を分割する漢字が何種類もある場合を扱う。例えば「苺の刺繍を入れた栞」では、以前は「苺」で文章が止まった。複数の文字をJSONのエスケープにするだけでは、別の字や余分な空白が出たため採用しなかった。

- `piece_9b_json.py` は思考欄だけから選んだ連続する段落のうち、対象の漢字が1種類なら従来のJSON表記、複数なら文字ごとの符号位置を使う。変えるのはモデルに送る本文の表記だけ。本文に元から同じ記法があるときは変換しない。分類や他の欄には適用しない。
- `piece_semantic_admission.py` は全欄の文字・位置・順序が一致するときだけ、生成された記号を一字ずつ元の漢字に戻して本文を審査する。受信した応答自体はそのまま保つ。省略、入れ替え、途中停止、原文の意味を変えた出力を補完しない。
- `piece_source.py` は従来の選択を優先する。追加で、行動の前にある「朝一番に」「昼休みに」などの時点を保持し、別段落で同じ行動を明記した理由と照合する。「写真に残す」と「写真を撮る」のように同じ記録媒体を異なる形で書いた二つの判断も、両方に本人の理由があり、取り消しや別人の話でないときに扱う。 [本文・図と保存結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-repeated-actions-20261220)。

<a id="piece-contact-turns-20261220"></a>
## 12/20　同じ時間帯の連絡と、相談中に交代した役割

長い思考欄で本人が指定した箇所や従来の中心場面がない場合、本人の連続した段落にある二つの連絡、または互いに相談した一続きのやりとりを扱う。何回目・何通目の説明かが原文に明記された場合、二つを分離せず、二度目の説明が先でも順番を保つ。相手に相談したこと、相手から相談されたこと、各自がどう聞いたかを一緒に残す。相談の交代と一致した「その後、」も残す。前後の段落や行動欄に訂正、別の説明、他人の発言などがあれば、途中だけを選ばない。回数を通数と読み替えず、曖昧な対応を作らない。複数種類の漢字と中点・星印が含まれる例でも表示と保存の段落、文字位置と元の入力を照合した。 [入力例と保存・再読の結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-contact-turns-20261220)

<a id="piece-multiple-turns-20261220"></a>
## 12/20　何度も行ったことのうち、一部の理由だけを書いた場合

長文から選ぶ場面を、回数・通数を明記した繰り返しの連絡、同じものの読み返し・見直し・確認、相談する側が何度も入れ替わる会話にも広げた。三回以上のうち、理由を二回目しか書いていなくても、本人が記した全体の回数と二回目の理由を残す。先に三回目を書いていても並べ替えない。繰り返しを文章ごとに書いたときは、時点・人・方法・「もう一度」などの表現を照合する。会話は誰が相談し、誰がどう聞いたかを最後まで確認し、一部分だけを抜き出さない。回数が矛盾する、同じ番号に複数の説明がある、後で訂正している場合には通さない。本文の上限は従来どおり。

9Bが数字の表記やその前後の空白を変えた場合、数字の値、単位、各欄の全文が一致するときだけ元の表記を使う。二段落全てを順番どおり一つの欄へ連結し次の欄に区切り記号しか出さなかった場合、元の段落境界で生成文を分ける。受信した原文を保存し、一文字でも欠けていれば補完しない。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-multiple-turns-20261220)

<a id="piece-shared-topics-20261220"></a>
## 12/20　同じ用件で複数の相手が登場する記録と、元の話題へ戻る記録

長い記録では、複数の人に相談した場面、それぞれから同じ相談を受けた場面、二人の名前をまとめて書いた場面について、誰に何を話し、どう応じたかを照合する。連名の場合は返事が書かれた順に読み、二人分の返事を一人に割り当てない。「同じ用件」の直前に複数の話題があるときは決めつけない。別の出来事を挟んだ「また電話した」や、「〜の話に戻って、また相談した」を、対応を確かめられるときに途中の経緯も含めて残す。回数・人物を補って書き換えない。本人が明記した中心場面の優先、相手や手段の矛盾、訂正、伝聞、文の欠落に対する検査は維持した。

9Bが一文字を複数に分けて処理する漢字について、同じ一字が何度も現れるときも、複数種類の漢字と同様に文字コードで送る。欄、位置、全文と表記が原文に一致するときだけ復元できる。本人がもともと同じ形式の記号を書いていた場合は変換しない。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-shared-topics-20261220)

<a id="piece-corrected-consultations-20261220"></a>
## 12/20　相談中の判断と、書き間違いを直した経緯を残す

同じ人に同じ件で相談した記録では、本人が決め直した経緯や、以前書いた内容の誤りを直した経緯を、原文の順にまとめて残す。合計回数だけで各回の判断や理由を補わない。長文中の引用で話し手が変わるときは、誰が何を言ったかと本人の判断を一緒に確かめられる範囲を使う。途中の発言や訂正前の一文だけを独立させない。

この選び方は、先に採用できる本人の明記がなく、周囲の段落や行動欄に競合する判断・訂正がなく、場面全体が既存の文章量に収まる場合に限る。数字の両側に空白が加わった場合、回数と単位を原文と照合し、元の表記に合わせて全欄が一致する場合だけ通常の審査へ進める。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-corrected-consultations-20261220)

<a id="piece-repeated-speech-20261220"></a>
## 12/20　同じ発言の繰り返し、再訂正、話者名の省略を含むピース

同じ人が同じ言葉を繰り返しても、一度分にまとめない。間に別の発言があればその位置も維持する。発言者の一部または全員の名前が書かれていない会話では、引用の範囲と本人の記述が分かる場合に、引用全体と本人の判断を続けて残す。発言者の名前を補った候補は採用しない。

同じ用件について本人が訂正を重ねたときは、初めの記述から最後の訂正までを一緒に扱う。独立した「訂正。」「再訂正。」は、後続する判断との対応が確かめられた並びでのみ次の文に含めて数える。本文からは取り除かない。長さの上限と、場面の外に訂正や別の判断がないかの確認は維持する。背景にある「名前が書いてあった」などの表示と、別の人が書いた記録の説明も区別する。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-repeated-speech-20261220)

<a id="piece-scoped-revisions-20261220"></a>
## 12/20　言い換えた途中の発言と、一部だけを訂正した経緯を残す

同じ人が言い換えて元の言葉に戻っても、最初と最後だけにはしない。「と母が言った」「と言ったのは姉だった」のほか、二つの引用の後の「前者は弟、後者は友人」などから発言者が分かるときは、引用の並び、説明と本人の判断を一緒に残す。紹介された順番を発言順とはみなさない。三つ、四つの発言をまとめて指す場合も、列挙した順番や「最初と最後」の説明が実際の発言数と合うかを確かめる。

複数の判断がある場面では、同じ用件と分かり、訂正する項目が明記されているかを確かめる。二つ以上あるうちどの判断を変えたかを直前の文だけで決めない。そのままの判断と理由も残し、訂正の途中を抜いた候補は採用しない。

訂正や決め直しが複数ある長文で、生成中に別の文字に変わりやすい漢字は一度しか出なくても、既存の一文字ずつ区別できる表記でモデルに渡す。全欄の文字と位置が原文に一致するときだけ元の表記に戻す。誤字の候補を原文で上書きしない。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-scoped-revisions-20261220)

<a id="piece-alternating-decisions-20261220"></a>
## 12/20　同じ言葉を別の人が使ったときも、訂正を書き足したときも、記録の順番を守る

ピースでは、言い換えの途中に入った別の人の発言を独立した一言として残す。「も」と「もう一度」を区別し、別の人が同じ言葉を使ったことを本人の繰り返しに数えない。最後の人まで話者名と前後の記述を確認する。

二つの判断を交互に二度ずつ訂正した場合や、三つの判断をそれぞれ訂正した場合は、最初の決定、変更先、理由、元の判断に戻った経緯を項目ごとに確かめ、元の並びで一緒に残す。「訂正。」が独立した行でも、次のどの項目を訂正したかを照合できたときだけ、その判断と一緒に扱う。「訂正。」「再訂正。」を最大四つ伴う場合も、本文の文字数と六文の上限は保つ。

引用後に書いた話者名をさらに訂正した場合は、説明の順番と引用数、指定された位置、訂正前の名前の一致を確認する。本人が選んだものを書いた後に追記されていても訂正を切り落とさない。話者が特定できなければ原文の一部だけを取り出さない。今回の事例では入力・観測・作成の計上・保存した本文と段落・画像の比率を再読して照合した。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-alternating-decisions-20261220)

<a id="piece-acceptance-reasons-20261220"></a>
## 12/20　依頼への返事と理由、訂正を取り消した経緯、同じ関係の二人

長い記録の中で、依頼から本人の返事までが一つの場面として読めるときは、即答、断り、保留のどれも、理由や途中の予定確認と一緒に扱う。別の段落や行動欄に「承諾したのは同僚です」「依頼はなくなった」などとあれば、一部分を切り取って本人がしたことにしない。

三つの項目を行き来して決め直した場合は、対象名と変更先を一つずつ対応させる。訂正を取り消したときは、何を取り消したのか、どの発言についてかを特定できる場合に限り、その経緯を元の順で残す。

同じ関係の二人が「同僚の田中さん」「同僚の山田さん」のように紹介された場面では、紹介順に「一人目の同僚」「二人目の同僚」として生成に渡す。先に発言した人が二人目でも番号は変えない。紹介と発言の対応が不明な場合や、引用や結論にその人の名字だけが残る場合は、この切り出し方を使わない。本人の元の記録は変えない。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-acceptance-reasons-20261220)

<a id="piece-deferred-replies-20261220"></a>
## 12/20　保留から翌日の返事まで、三人の会話、短くても文の多い記録

頼まれたときに返事を保留し、後で引き受けたり断ったりしたときは、途中で予定を確かめたことや、それぞれの理由も含めて一つの場面として扱う。思考欄の依頼に対し、行動欄に本人の返事がある場合も、同じ依頼と分かれば両方を残す。行動欄で先の記述を撤回している場合に、元の判断だけをピースにしない。

文字数が少なくても、全文の文数が上限を超えれば、長文と同じように一つの場面を探す。元の段落を途中で切らず、別の段落や行動にある訂正や「妹の話だった」などの説明を切り離さない。複数の判断を交互に訂正して項目名が省略されても、変更前の内容が現時点の一項目だけに当てはまれば、その項目を更新する。

同じ関係の三人を名前で紹介した会話では、先に話した人の順にかかわらず、紹介順で「一人目の同僚」から「三人目の同僚」までを使う。短い会話でも同じ置き換えを生成前に行う。この形式の話者を区別できない場合や、紹介された人の名字が引用中に残る場合は、名前入りの原文でやり直さない。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-deferred-replies-20261220)

<a id="piece-paired-requests-20261221"></a>
## 12/21　依頼された二つの用件と片方だけの訂正

一度に二つの用件を頼まれた場合と、別々に頼まれた二つの用件に対する本人の返事を扱う。用件の順と返事の順が逆でも、本人が何を引き受け、何を断ったのかを、書かれた順に残す。「冊子の校正」を後で「校正」と略した場合は、指す用件が一つに決まることを確かめる。

「どちらも引き受けた。翌日、先約と重なったので、会場の片付けだけ断った。」とあれば、両方を受けたことも、後から片方の返事だけを変えたことも本人の言葉のまま残す。「訂正」と書いた場合に、時間がたって考えが変わったとは言い換えない。

長い思考欄の中から一場面を選んだときも、行動欄の返事が同じ二つの用件に対応すれば、該当段落と行動欄を一緒にピースにできる。本人が書いた理由を別人のものと訂正している、予想だと補足している、どちらの用件の訂正か特定できない、といった場合に、先に書いた部分だけを残さない。 [新規入力と検証結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-paired-requests-20261221)

<a id="piece-request-groups-20261221"></a>
## 12/21　短い日記と、頼まれた内容が変わる記録

日記では「やっと終わった〜！」「まだよく分からない」のような短い一言も、その人が書いた範囲でピースにできる。思考欄の「またやっちゃった…」に行動欄で「と同僚が言った」と続くときは、最初の一言だけを本人の言葉として切り出さない。

三つの用件を別の順に答えた場合、同じ用件を別の人から頼まれた場合、翌日になって依頼自体が変わった場合に、元の言葉と順序を残す。まだ返事をしていないことも表せる。相手と返事の対応が決まらない場合に推測で補わない。句点なしで二欄に分かれる記録は、各欄の文の境界が分かる場合を対象にした。

[検証の範囲と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-request-groups-20261221)

<a id="piece-diary-conversations-20261221"></a>
## 12/21　日常の一言と、複数の人が言い直す場面

「朝からバタバタだった」「おいしかったなあ」「気にしすぎたかな…」のような語尾を残す。省略した言葉を補って結論を作らない。「ちょっとだけやるつもりだったのに。」と「本を一冊読み切った。」は、思考と行動を二段落に分ける。行動が本人の説明を補うか、独立した別の出来事かを確かめる。句点があっても、続く欄で他人の発言と分かったときは最初の文だけを切り取らない。

長い記録では、同じ場面で二人、三人と発言者が変わったり、同じ人が別の人の発言を挟んで言い直したりしたときも、選んだ場面の順序を保つ。本人が司会と受付への返事を交互に変えれば、それぞれの前後をたどる。後段や行動欄の再訂正を取り落とす場合、古い判断だけで確定しない。

[今回の検証と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-diary-conversations-20261221)

<a id="piece-omitted-speakers-20261221"></a>
## 12/21　名前のない発言、途中の出来事、選び直しを含むピース

会話の途中から話した人の名前がなくなっても、発言の原文と順序は残す。直前に話した人や本人の言葉だと推測しない。時刻や行き先を選び直したときは、前の判断と最後の判断を別々に残す。間に起きた出来事を、本人が書いていない理由に直さない。

長い入力では、原文の中で一続きの場面を特定できれば、その部分をピースにできる。思考欄と行動欄に分かれた記録では、考え直した結果や保留を落とさない。通常観測後の短い感想で、生成時に行動欄の全文が感想の前にも重なった場合は、双方の原文と区切りが完全に一致するときに限り一度だけ表示する。本人が実際に書いた繰り返しは残す。

[検証結果と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-omitted-speakers-20261221)

<a id="piece-everyday-answers-20261221"></a>
## 12/21　短い日常の記録、行動欄だけの記録、話した人が分からない会話

「お腹いっぱい」「うれしかった😊」のように、それだけで意味が通る短い原文を使える。思考と行動の両方があるときは片方を捨てない。「参加するつもりだった」と「返事を保留したけど、翌日断った」が並べば、参加したことにはしない。行動欄だけに完結した行動が複数書かれていれば、文や改行で区切られた一つひとつについて、本人の行動と確認できるか、順序や肯否が変わっていないかを確かめる。

長い記録では、会話の最初から話した人が分からなくても、相談と本人の最終判断がひと続きで分かる部分を扱う。引用が最大6か所ある場合も、誰の言葉かを推測で書き足さない。複数の判断があるときは、どちらを訂正したか確認する。

iOSの作成画面では、プラン変更で過去の観測が見えないときも、サーバーが元の記録だけでの作成を明示的に許可し、本人の回答や訂正がない場合に作成できるようにした。送信時にもう一度権限と版を確かめる。端末への反映は次回配布時。

[検証結果と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-everyday-answers-20261221)

<a id="piece-corrected-answers-20261221"></a>
## 12/21　日常のひと言、本人の判断の続き、回答したあとに訂正した記録

「なんだかそわそわする」のように句点がなくても、ひとまとまりの気持ちとして読める原文を扱う。「模様替え」の「様」や「何となく」の「何」は、気持ちと行動の両方が最後まで確かめられたときに限って人名の敬称や疑問の始まりと区別する。思考と行動のつながりが確認できる場合は別々の段落に残す。原文にない理由は足さない。独立した行動は従来どおり本文に混ぜない。

長い相談の中で、本人が選んだ対象を主語なしで変更したときは、どの判断の続きかを確認する。複数の役目を頼まれて一方だけを断り直したときは、他方を撤回したことにしない。途中で別の人の判断に移ったときや訂正の対象を識別できないときは、本人が決めたことに置き換えない。

問いに回答してから観測を訂正した場合、最初の観測が回答後に一度だけ出る方式と、初めにも観測がある旧方式を区別する。最後に選んだ回答と本人の訂正を確認して使う。作成・見た目の変更・保存のすべてで、投稿者、記録、問いと回答、観測と訂正の順序や版を照合する。旧方式の照合、再送時の扱い、公開範囲は変えない。

[検証結果と残件](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-cmee-corrected-pieces-20261221)

<a id="piece-changed-plans-20261221"></a>
### 12/21　返事を変えた経緯と、返事の理由を訂正した記録

同じ依頼で、本人が一度返事をしたあと「翌日、午後が空いたので、引き受けた」と続けた場合、元の依頼から後の返事までを原文の順に残す。「訂正、断ったのは本番が試験と重なったからだ」のように、返事は変えず理由だけ言い直す場合も、訂正を落として切り出さない。同じ役目に結びつかない場合、別人の返事、迷っているだけの記述は完了した返事に補わない。

「眠れなかった」「なんとなく不安」などの短文が、候補の照合で「文の途中」とされる範囲を縮小。短文をそのまま保存する処理は従来どおり。思考と行動を分けて入力した場合は両方を順に残す。

[検証と反映結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-reply-and-reason-20261221)

<a id="piece-targeted-answer-revisions-20261221"></a>
### 12/21　依頼の理由を一つ直したとき、問いに答えた後で訂正したとき

- 一つの記録に二つ以上の依頼がある場合、相手と用件、実際の返事、訂正前に書かれた理由を照合する。本文中の訂正は、どの記述を直したかが分かるよう、該当する一連の文を訂正まで残す。本人が行動欄に続きを書いた場合も同じ。長文の前後にある無関係な段落は取り込まない。
- 観測後に本人が回答の全文を指定して直した場合、引用された古い回答や訂正の操作文を作品には載せない。取り消した回答も除く。元の記録と、含める対象のほかの回答は保持する。同じ言葉の候補が二つある場合や他人の発言には、推測で変更を加えない。
- Premiumで途中の回答を訂正し、最後に選んだ回答を残すと、思考、行動、選択した回答、訂正後の言葉の四つが必要になる。元の思考が句点・感嘆符で完結しており、思考と行動をそれぞれ全文照合できる場合に限り、最初の二つを一段落にする。生成先と公開本文は最大三欄。脱落、順序変更、重複や加筆を受け入れない。
- [検証と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-targeted-answer-revisions-20261221)

<a id="piece-daily-choices-and-limits-20261221"></a>
### 12/21　日常の状態、迷いと実際の行動を一緒に残す

- 思考欄の「時間がなかったので、」と行動欄の「弁当を買った。」は、一文として表示する。接続の表現がなければ二段落に分け、理由を補わない。試着、下書き、まだ決めていないことも本人の言葉で残す。
- 原文の二欄の範囲と生成候補が一致し、余分な文字が末尾の句点だけのときは、生成時に増えた句点を取り除く。対象は対応を確認できる日常の記述に限る。別人の行動、実名を含む文、抜けた行動、推測で加えた理由はこの処理で採用しない。
- [新規60件の比較と通常反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-daily-choices-and-limits-20261221)

<a id="piece-common-condition-or-choice-20261221"></a>
### 12/21　昨日と今日、前回と今回の選択を残す

- 一つの記録に二つの場面を書いたとき、理由が同じでも行動が違えば、それぞれの行動を残す。同じ行動でも理由や目的が違うときは、それぞれの理由を残す。思考欄が途中で終わり、行動欄がその続きなら、本人の接続表現を保ったままつなぐ。二つの欄が独立していれば段落を分ける。
- 本人が同じ人から二度依頼や誘いを受け、前回と今回に異なる返事をした場合は、二度の返事として扱う。相手や対象、時点が明確な場合に限定し、撤回・訂正・他者の返事をこの扱いに含めない。
- 9Bが最初の場面の接続表現直後にある読点を一つだけ落とした際、原文二欄の範囲、両方の場面、行動と残りの全文が一致すれば原文の読点を戻す。主語や行動、時点の変更は認めない。
- [入力の組み方、108件の結果と反映](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-common-condition-or-choice-20261221)

<a id="piece-reasons-from-answers-20261221"></a>
### 12/21　理由の一部訂正と、問いへの本人回答

- 元の記録に同じ行動の二つまたは三つの理由を併記し、一つだけ訂正した場合、本文には本人の記述と訂正の順序を残す。理由を再訂正するときには、直前まで有効だった言葉と照合する。
- 同じ依頼・誘いに前回と今回で異なる返事をしたとき、発行した問いが今回の返事を指し、選択した初回回答がその理由を述べていれば、主語が省かれた「先約があったからです。」も使える。問いや観測の文章は本人の言葉として使わない。
- Premiumで二つの理由の一つを引用して直した場合、選択した訂正から新しい記述の範囲だけを使う。訂正後に本人が希望を答えたときには、原文二欄を順に一段落とし、訂正後の理由と最後の回答を別段落で示す。引用された旧理由や選択していない独立した回答を公開文に加えない。作成・外観変更・保存で同じ問答と現在の根拠を照合する。
- [実9Bと隔離DBの結果、反映と切り戻し](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-reasons-from-answers-and-single-edits-20261221)

<a id="piece-daily-checks-20261221"></a>
### 12/21　迷っている間の行動と、理由を言い直した記録

- 食事、移動、外出、片付け、買い物などで、何を迷ったかと、実際に行った確認を二欄ともピースに残す。「時刻表を見た。」からバスに乗ったとは判断しない。結論や「まだ決めていない」も、書いてあればそのまま残す。
- 本人が一つの行動の理由を一つずつ直す場合は、現時点の理由と訂正対象を照合する。思考欄と行動欄にまたがる言い直しも、本人が書いた順序で示す。訂正済みの古い理由や対象の異なる記述を根拠に置き換えない。
- [全プランの保存・再読結果](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-daily-checks-and-revised-reasons-20261221)

<a id="piece-open-choices-and-replies-20261221"></a>
### 12/21　やりたかったことと実際の結果

思考欄に「日記を書きたかった。」、行動欄に「書けなかった。」と書いたとき、目的語をもう一度書いていなくても両方を残す。短い記録で句点がない場合も扱う。本人が「けど」「のに」と書いた場合だけ文をつなぎ、それ以外は段落を分ける。

「読まなかった」と「読めなかった」を区別する。対象の違う行動、別人の行動や、結果が書かれていない場合に、同じ試みの結果とは扱わない。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-open-choices-and-replies-20261221)

<a id="piece-drafts-and-considering-20261221"></a>
### 12/21　返信を書くことと送ること

本人が「どう返事をしたらいいか分からない」「何度も書き直したけど、まだ送れていない」と書いた場合、両方を保存する。「何度も」は返信の書き直しの文として確かめられたときに回数を表す。質問や別人の行動を本人の記述に変えない。

下書きの保存、消去、送らなかったこと、送れなかったこと、後で送ると決めたこと、実際に送ったことをそれぞれ原文どおりに残す。書き手が接続表現を使っているときは二欄をつなぎ、それ以外は二段落を保つ。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-drafts-and-considering-20261221)

<a id="piece-activity-place-and-time-20261221"></a>
### 12/21　行動のあとに本人が感じたことを残す

「なんとなくもやもやしていた」「散歩したけど、気分は晴れなかった。」のように、行動欄に本人の行動とその後の気持ちが一緒に書かれることがある。一連の経験として読み、手前の気持ちだけをピースにして終えない。「コーヒーを飲んでも、眠気が取れなかった」のように変わらなかったことや、かえって疲れたことも残す。

二欄が「ので」「なくて、」などで続いていればつなぎ、独立した文は段落を分ける。主体・時点・行動が確認できる部分に限る。別人の言葉や予定から本人の経験を作らない。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-activity-place-and-time-20261221)

<a id="piece-paused-activities-and-changed-plans-20261221"></a>
### 12/21　途中で切り上げたこと、続きの予定、実際の再開

「今夜は眠かったので、」「映画を途中で止めた。続きは明日見ることにした。」なら、今の状態、やめたこと、先の予定を一緒に残す。洗濯物の半分だけ畳んだこと、本を途中まで読んだことも行動。完了とみなさず、実際に休んだ後で勉強を再開した記録とは区別する。

独立した二段落を生成モデルが返すとき、元になかった末尾の句点だけが足された場合は、両欄の本文・出典・引用範囲を照合した上で原文に戻す。本人が付けた句点は残す。内容や主体が変わっていたら、句読点の違いとしては扱わない。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-paused-activities-and-changed-plans-20261221)

<a id="piece-retry-and-contact-20261221"></a>
### 12/21　初めての挑戦や再挑戦で、予想と試した結果を区別する

「自分には無理だと思ってた」「久しぶりにギターを弾いてみたら、少しだけ弾けた」なら、予想と行動と結果を二欄から受け取る。「久しぶりに」「少しだけ」を残す。「前はうまくできなかったので、」「もう一度ピアノを弾いてみた。今回は最後まで弾けた。」なら、前回と今回を取り違えずにつなぐ。

試してもできなかった、前ほど楽しくなかった場合もピースに残す。結果がなければ成功を補わない。試した本人、行動の対象、動詞と結果を照合し、別の人の行動、初めてと前回の矛盾、別の行動にしか結びつかない結果をこの処理に通さない。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-retry-and-contact-20261221)

<a id="piece-measured-activities-and-contact-times-20261221"></a>
### 12/21　日記の行動に含まれる時間や量を原文どおり残す

「時間がなくて、」と「本を２ページしか読めなかった。」の両欄がそろった記録では、量と「しか読めなかった」までを残す。「５分だけ」「十五分ほど」「20分くらい」も、本人が書いた範囲で残す。ピースを作るとき、本文の前半だけで完了しない。

モデルの返した数字の幅や周囲の空白だけが違う場合、記録の出所、欄名、全文の位置と文字、組み合わせが一致し、対象の数量表現であれば、本人の書いた行動欄に戻して保存する。数そのもの、桁の区切り、単位、符号、行動の変更を許可しない。今回の対象は日記の二欄に書かれた読書、運動、学習や練習など。元記録、観測、回数処理を変更しない。

[試験と反映の記録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md#emlis-measured-activities-and-contact-times-20261221)
