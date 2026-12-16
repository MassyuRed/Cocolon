# Emlis｜Render から Google Cloud への移行前設計

2026年12月16日・日本時間 ｜ 東京で日記・返事・集計の復旧を確認。GitHub で自動引き継ぎを確認。通知の未着に残件 ｜ Web 先行公開と、その後のアプリ運営

**公開状況**　Mash 確認。12月16日時点で Emlis は未リリース、一般利用者は0人。Web 版を先に公開する。初回公開用の接続先を確定してから公開するので、旧アプリ利用者への更新案内や互換用の Render 維持は不要。検証データや登録済みの通知先は、一般利用者数とは別に保全・照合する。

**判断**　東京の Cloud Run に API・常駐ワーカー・定時処理を分けて移す。先に、入力受付の直後にサーバーが終了しても、後から返事を読める仕組みを検証する。ここが移行の成否を決める。Google Cloud の利用条件を確認し、実データを扱う準備が整うまでは架空入力で進める。

**12月16日の検証結果**　移行準備の6項目を隔離環境で検証。対象561件を手元と [GitHub](https://github.com/MassyuRed/mashos-api/actions/runs/49730644311) で確認した。API、ワーカー、通知、日次の各コンテナが起動した。**本番切替は保留。** [検証範囲と残件](#latest)を参照。

**今回の範囲**　検証用プロジェクトの請求先を接続済み。[GitHub からの照会](#github-read)、[東京での4処理の個別起動](#tokyo-start)、[単発ジョブでの復旧試験](#tokyo-flow)、[独立した4処理と専用データベースの連携](#tokyo-link)、[サーバー交換・データベース再起動と旧版への切り戻し](#tokyo-recovery)を完了。対象のサービス、ジョブ、イメージ、専用の Cloud SQL とパスワードを削除した。続いて[通知と日次集計の途中停止](#tokyo-durable)も東京で確認し、試験用の資源を削除した。集計は再計算と一致した。通知は重複を防ぐために結果を確定できないものを保留し、未着の例が残った。続く[自動引き継ぎ](#tokyo-failover)は GitHub で確認した。本番データ、実際の推論や通知は使っていない。本番の稼働版を維持し、一般公開・販売開始は行っていない。

| Mash が判断する点 | 推奨案 | 先に確認すること |
|---|---|---|
| どこまで動かすか | Render の稼働中 4 件を移す。停止中 1 件は停止を維持 | 初回公開用 Web、検証端末、通知、購入イベントの宛先も調べる |
| 何を残すか | Supabase の認証・DB、Runpod の推論、Vercel の Web、Stripe とストア決済を継続 | 保存先は移さない。必要な処理状態の記録には DB の追加変更があり得る |
| 華恋が継続運用できるか | GitHub から、承認した版だけを短時間の権限で配備する | 照会と試験版の起動・削除は成功。別の版への更新と前版への復旧を実証する |
| いつ切り替えるか | 未公開のまま旧処理を止めて、新しい処理を順に起動 | 実データの利用条件、二重実行防止、復旧先、実機試験がそろってから |

[現在の構成](#inventory) ・ [設計](#runtime) ・ [運用権限](#access) ・ [契約と保護](#privacy) ・ [接続先](#switches) ・ [試験](#tests) ・ [切替と復旧](#cutover) ・ [照会文](#inquiry) ・ [準備の実施記録](#progress) ・ [最新の移行判断](#latest)

<a id="inventory"></a>
## 1. 現在動いているものと移行先

12月16日の Render は全件が米国 Virginia、Python 実行。下表の版は [mashos-api](https://github.com/MassyuRed/mashos-api) の配備済みコミット。定時処理にはそれぞれ独自の版がある。最初の比較はこの組み合わせを基準にする。

| Render の名前 | 観測した状態・版 | Google Cloud 東京（`asia-northeast1`）の候補 |
|---|---|---|
| `mashos-api` | 1 CPU・2 GiB × 1、[840c2559](https://github.com/MassyuRed/mashos-api/commit/840c25594baa0281d8619dcec27465ed8da77ebd) | Cloud Run サービス。Web・アプリ・決済通知の受付 |
| `mashos-astor-worker` | 1 CPU・2 GiB × 1、[840c2559](https://github.com/MassyuRed/mashos-api/commit/840c25594baa0281d8619dcec27465ed8da77ebd) | Cloud Run ワーカープール。待ち仕事を取得して実行 |
| `report-distribution-push` | 5分おき、[72f867ef](https://github.com/MassyuRed/mashos-api/commit/72f867ef110c7b33831cad55d68bc58db9182521) | Cloud Scheduler → Cloud Run ジョブ。`report_distribution_push 300` |
| `daily-rollover` | UTC 15時＝日本時間毎日0時、[599b1537](https://github.com/MassyuRed/mashos-api/commit/599b153762a0c4627f7393b31858b137b9cae798) | 同上。`rollover`。日曜・月初の処理も照合 |
| `today-question-push` | **停止中**。最終配備 [497f7008](https://github.com/MassyuRed/mashos-api/commit/497f7008fec8935885d09d2e430499892189b5bb) | 定時起動を作らない。`today_question_push 300` の記録のみ保管 |

自動配備が有効なのは `daily-rollover` のみ。作業直前に全件の版、起動方法、停止状態、設定名、次回実行時刻を控える。定時処理の版を更新する場合は移行と分けて差分を試験する。

**どこを情報が通るか**　端末から API へ届く本人の文章・行動・感情・強度・役割・回答を、権限と機能に応じて処理する。履歴や生成結果は Supabase 東京（`ap-northeast-1`）に残る。推論時に必要な範囲は Runpod Secure Cloud のスウェーデン（`EU-SE-1`、A5000 1台）へ渡る。生成結果と問いへの回答を保存し、本人が読み直す。本人が投稿を選んだピースの公開と、元の非公開記録を区別する。

- Supabase は確認時に正常。Edge Functions 0件、`pg_cron`・`pg_net` は未導入。public の関数本文・トリガー引数から `onrender.com` の直接記述は見つからなかった。動的に作る URL、認証メール、外部管理画面は別途確認する。
- API・ワーカー・配信・日次・停止中の順に Render 直設定の名前は 63・21・4・2・4 件。共有設定やファイルを含む総数ではない。配信側の直設定は FCM と Supabase 関連で、Web Push 用 VAPID は見当たらない。実際の送信担当を追跡し、鍵の配布先を増やさない。
- 配信は直近25回、日次は直近7回が成功。12月14日15時46分と51分に配信候補の取得で 502 があり、15時55分に回復した。原因は未確定。ジョブの終了結果に加え、候補取得数、処理件数、失敗数と未処理の経過時間を見る。

<a id="runtime"></a>
## 2. 作り替える箇所と残す動作

### 2.1 入力保存から初回の返事まで

現行は [初回応答の受付](https://github.com/MassyuRed/mashos-api/blob/840c25594baa0281d8619dcec27465ed8da77ebd/ai/services/ai_inference/emlis_ai_reply_service.py#L160-L174) が `thread_reply_pending` を返し、[同じプロセス内のタスク](https://github.com/MassyuRed/mashos-api/blob/840c25594baa0281d8619dcec27465ed8da77ebd/ai/services/ai_inference/emlis_thread_factory.py#L48-L67) が後から初回生成を進める経路を持つ。[入力後処理](https://github.com/MassyuRed/mashos-api/blob/840c25594baa0281d8619dcec27465ed8da77ebd/ai/services/ai_inference/api_emotion_submit.py#L2173-L2234) にも非同期の起動がある。既存のワーカーがまだ取得できない段階で API が止まると、入力だけ残り、読み直しても生成を開始しないおそれがある。

**設計案**　API が受付完了を返す時点で、次に何をすべきかを DB から復元可能にする。既存の状態・キュー・排他処理を先に確認し、不足がある箇所だけを追加する。

| 止まった場所 | 再開時の動作 | してはいけないこと |
|---|---|---|
| 入力保存から仕事の登録まで | 保存と仕事の記録を一つの DB 処理で確定するか、保存済みの未登録分を検出して補う。入力・処理種別・対象版で一意にする | 受付だけ成功させて仕事をメモリだけに残す |
| 取得後、推論呼出し前 | ワーカーが期限付きで担当を確保。期限切れ・未呼出しを確認して再取得。古い担当からの書込みを拒否 | 新旧ワーカーが同時に同じ仕事を進める |
| `CALL_STARTED` 後、結果不明 | 保存状態と照合し、不明分を隔離・通知。回復方法を決め、画面の待機を有限にする | 推論済みか不明なものを自動で再送する |
| 完了後・回答後・削除後 | 本人、対象版、権限、削除状態を確定直前に照合。保存済みは同じ結果を返す | GET・プラン変更での再生成、古い結果の上書き、削除した本文の復活 |

入力後の集計・キュー登録、回答・削除後のマップ更新、最終利用時刻の更新も一覧化する。欠落すると本人の表示や権限に影響するものを優先する。状態追加は旧版でも読める形にし、旧版へ戻す前に新形式の未処理分を照合する。

### 2.2 実行単位と初期設定

| 単位 | 最初の設定案 | 合格の目安 |
|---|---|---|
| API | 1 vCPU・2 GiB、最小1・最大1を起点に、リクエスト終了後も CPU を割り当てるインスタンス単位課金。タイムアウト仮値300秒 | 画面を閉じても完了し、再起動を挟んでも処理の所在を確認できる。並列数は実測で調整 |
| 常駐ワーカー | 1 vCPU・2 GiB、手動で1台。検証前・退避時は0台 | 取得停止、実行中の処理の完了、再開を確認。終了シグナル後の短い猶予に長い推論を依存させない |
| 定時処理 | 1ジョブにつき1タスク、並列1、初回はタスク再試行0。Scheduler 側も再試行を別に設定。UTC で `*/5 * * * *` と `0 15 * * *` | 起動が重なっても対象日・種類・宛先等の処理済み記録で重複を防ぐ。失敗だけを特定して再実行できる |

最小1台でも同じプロセスの生存は保証されない。ワーカーの古い仕事を回収する待ち時間はコード上の既定が900秒。実効値、実行時間、期限延長、停止後の回収条件を照合する。Scheduler は専用の実行主体から Cloud Run v2 の `jobs.run` を OAuth で呼ぶ。起動の受付、ジョブの終了、DB への反映、配信結果を別々に記録する。[配信の現行版](https://github.com/MassyuRed/mashos-api/blob/72f867ef110c7b33831cad55d68bc58db9182521/ai/services/ai_inference/app.py#L1407-L1420) は処理結果を出力して正常終了する経路があり、[日次の現行版](https://github.com/MassyuRed/mashos-api/blob/599b153762a0c4627f7393b31858b137b9cae798/ai/services/ai_inference/app.py#L1345-L1354) は月次の一部の失敗を終了コードに反映する。各配備版で件数と失敗状態を拾い、ログ出力は識別情報を取り除く。

参考　[CPU と課金](https://docs.cloud.google.com/run/docs/configuring/billing-settings) ・ [コンテナ終了時の挙動](https://docs.cloud.google.com/run/docs/container-contract) ・ [東京でのワーカープール](https://docs.cloud.google.com/run/docs/deploy-worker-pools) ・ [台数調整](https://docs.cloud.google.com/run/docs/configuring/workerpools/manual-scaling) ・ [定時実行](https://docs.cloud.google.com/run/docs/execute/jobs-on-schedule) ・ [Scheduler の再配信](https://docs.cloud.google.com/scheduler/docs/overview)

### 2.3 同じ版を同じ設定で動かせるようにする

1. 配備済み API 版に Dockerfile は見当たらない。各配備版から Python・ライブラリ・起動方法を再現するコンテナを作り、依存版を固定。Artifact Registry に保存し、ビルド元の完全なコミット ID と生成物の識別子（digest）を対応付ける。検証済みの同じ生成物を本番へ昇格する。
2. API の作業場所は `ai/services/ai_inference`。直下の `requirements.txt` にはルートと差があり `jsonschema>=4.21.1` を含む。現行と同じ `create_application(piece_preview_configuration=…)` を起動用モジュールに明示する。Uvicorn は `0.0.0.0`、実行時の `PORT` を使用。アクセスログ無効・httpx は WARNING を再現する。
3. ピースのプレビュー、保存、本人再読、画像化、本人削除の要求・準備設定、600秒の期限、`piece.rn_bitmap_renderer.ios.v1` を維持する。公開用 `PIECE_V2_PUBLICATION_ENABLED` と `PIECE_V2_PUBLICATION_READY` は独立に照合する。単純な `app:app` 起動で機能が欠けないか確認する。
4. ワーカーと定時処理はリポジトリ直下の依存を使う。ワーカーは `python ai/services/ai_inference/astor_worker.py`、定時処理は `python ai/services/ai_inference/app.py` に表の引数を渡す。アプリが HTTP を待たなくてよい実行形態を使う。
5. `COCOLON_EMLIS_THREAD_MODE` とリリース許可、観測・自然応答それぞれのモデル設定を照合。モード欠落で旧経路へ戻るのを防ぐ。書込みを止める際は保存済みの訂正を読める `read_only` を検討し、他の書込みも個別に止める。`/healthz` だけで合格にしない。

<a id="access"></a>
## 3. 華恋が継続して配備・確認する方法

**第一候補は GitHub Actions と Google Cloud の短時間認証。** GitHub に「指定した版を検査・配備する手順」を保存し、実行中だけ Google が対象の作業に必要な権限を発行する。長期間使える Google の秘密鍵をチャットに渡す必要がない。初回は本番への自動反映を無効にする。

| 方法 | 今回確認できたこと | 判断 |
|---|---|---|
| ChatGPT の既存プラグイン | この作業環境とカタログでは Cloud Run 一式を扱う専用連携を確認できなかった。Google Drive や Gmail の接続からは権限を引き継げない | GitHub を通して検証先の照会と試験版の起動・削除に成功。専用プラグインによる直接操作は未検証 |
| Google 公式の MCP（AI と外部ツールの接続規格） | Cloud Run 専用はサービスの照会・一覧・配備に対応。公開された5操作にはワーカープール・定時処理・権限管理が含まれない。より広い Google Cloud CLI 用はプレビューで認証・課金操作等に制限あり | Google の ChatGPT 向け手順は Business を指定。OpenAI のフル対応は Web 版 Business・Enterprise・Edu 向け。今の環境での直接接続を前提にせず、プラン変更は保留 |
| GitHub Actions | 華恋が移行準備ブランチに[自動試験](https://github.com/MassyuRed/mashos-api/blob/1d950f0cc33909ca6aefa6543b6389bf53c7298c/.github/workflows/emlis-cloud-run-smoke.yml)を登録し、対象ファイルの更新で起動して結果を取得した。手動起動は未検証 | GitHub 内だけの起動試験にはリポジトリの読取りのみ許可。Google への照会専用・東京での起動試験専用にそれぞれ独立した認証を設定した |

<a id="github-read"></a>
### 検証先の読み取り

12月16日、[初回の照会ジョブ](https://github.com/MassyuRed/mashos-api/actions/runs/49733144070/attempts/1)で GitHub が発行した情報を照合した。初回は Google と通信していない。検証用の GitHub 環境を新設し、移行準備ブランチ1本からだけ使えるようにした。公開資料には接続先の番号を載せない。

[初期設定と確認の手順](https://github.com/MassyuRed/mashos-api/blob/9d5c2ff51eb110aa8c77f51e33a83e0bc7d68701/ops/cloud_run/SANDBOX.md)では、Google が許可するのは検証先のプロジェクト情報の照会1項目。担当者・リポジトリ・ブランチ・環境・実行ファイル・版を限定する。許可は設定時から24時間。認証用の設定は期限後も残る。配備、課金、権限追加、秘密値の読出しを許可しない。初期設定の模擬試験13件は §11 の561件と別に実施。

**12月16日15時27分（日本時間）、[Google への照会に成功](https://github.com/MassyuRed/mashos-api/actions/runs/49733144070/job/153209653463)。** Mash が Cloud Shell で認証と読み取り権限を設定。華恋が検証専用環境に接続先番号を非公開で登録し、初回と同じ版 `c918348d` で再実行した。Google が認証を受け入れ、対象の番号・ID・表示名と ACTIVE を確認。権限10項目のうち、基本情報の取得だけ許可。権限変更、プロジェクト更新、ロール作成、実行アカウントの使用、API 有効化、サービス作成、ジョブ実行、秘密値の取得、イメージの登録の9項目は許可されていない。公開ログに対象の番号と ID は含まれていない。

照会用権限は2026年12月17日15時25分11秒まで。GitHub 上での修正作業はこの権限が切れても続けられる。

<a id="tokyo-start"></a>
### 東京での初回起動と削除

**12月16日15時56分52秒、[4処理の起動と削除を確認](https://github.com/MassyuRed/mashos-api/actions/runs/49736778342/job/153220960410)。** Mash が Cloud Shell で試験用の初期設定を行い、華恋が GitHub から東京の検証先へ配備し、結果を確認した。GitHub の実行1は外部登録前の検査だけ。実行2が Google Cloud での初回に当たり、成功したため失敗時の再試行は使わず終了した。

| 項目 | 確認できたこと |
|---|---|
| 受付 | 内部限定・呼出し権限の確認有効・最小0台・最大1台。起動確認用の `/healthz` が通過した。日記を受け付ける経路は開いていない |
| 返事の準備・通知・日次集計 | それぞれ起動検査を1回だけ実行し、失敗・再試行なし。常駐、定時実行、外部 AI への送信、実配信、集計の保存は行っていない |
| 後片付け | サービス1件とジョブ3件の削除を確認。今回の4イメージはタグ・版の両方が削除後の照会で404。試験後の Render は4件とも第1節と同じ版で live |
| 費用 | 無料枠・クレジット適用前の見積もりは1回約3〜5円。残高・実際の利用料・請求額は未確認。見積もりは上限ではない |

**試験用の権限は2027年1月15日15時45分44秒まで。** 1回の認証は各10分。初回起動用の許可は指定した実行の試行2・3に絞り、成功後は再試行を使わず終了。下記の復旧試験で許可条件を置き換えた。期限は延長していない。新しい修正版の配備や本番更新には利用できず、定期実行も設定していない。

初回設定で保管場所への期限付き権限が拒否されたため、[再設定用の固定版](https://github.com/MassyuRed/mashos-api/blob/704e8f6883f90e7c4aeae5ca5fdd49fcfbf6278f/ops/cloud_run/tokyo_setup.py)では、ほかの保管場所がないことを確認して検証プロジェクト単位で同じ期限を適用した。期間中は新たな保管場所にも権限が及ぶため、本番資材を置かない。試験後も専用保管場所、実行用4アカウントと管理作業用2アカウント、有効化した API、認証設定、期限付きの割り当てが残る。[実行時刻とイメージの照合値](https://github.com/MassyuRed/mashos-api/blob/ab09a7723da1c0588756503ac769d43bd05c25fe/ops/cloud_run/SANDBOX.md#東京での初回起動試験)を参照。

<a id="tokyo-flow"></a>
### 日記の受付・返事の保存と中断からの復旧

12月16日16時20分、[GitHub 内の26件](https://github.com/MassyuRed/mashos-api/actions/runs/49742432106/job/153234034310)で対象の試験イメージを確認。これは検証用プログラムの試験であり、本番の認証や実際の9Bの応答品質を含まない。Mash が [Cloud Shell の設定](https://github.com/MassyuRed/mashos-api/blob/5dcaa0bf80844b958dbfd64f646815f26e1bba58/ops/cloud_run/flow_setup.py)を実行し、旧試験だけの許可条件を今回の版・実行番号・試行2へ置き換えた。権限の追加・期限の延長はない。

**[東京の単発ジョブ](https://github.com/MassyuRed/mashos-api/actions/runs/49742432106/job/153236807988)も26件の検査を終えて正常終了した。** 16時30分42秒に1タスクの成功、16時30分48秒にジョブの削除、16時30分51秒にイメージの削除を確認。失敗・再試行なし。[各試験の対象と結果](https://github.com/MassyuRed/mashos-api/blob/f2356c63b86278322cc78246f38e160028220dd2/ops/cloud_run/FLOW.md)を参照。GitHub 側で件数、東京側では同じイメージが全件通過した場合の終了値を確認した。

1つのジョブ内で受付とワーカーを別のプロセスに分離し、親側の試験 DB を維持した。日次と配信は独立に確認した。ジョブ全体の消失、別のマシンへの引継ぎ、実際の外部送信は対象外。試験後も Render の4件は第1節の版で稼働中。費用は無料分を引く前の見積もり約2円で、実際の請求額とクレジット残高は未確認。

| 試験 | 結果と判断 |
|---|---|
| 同じ日記を2度送信 | Free・Plus・Premiumで、受付成功直後に受付処理を強制終了。別の担当が返事を保存した時点でも強制終了。再度起動して同じ送信番号で送信し、日記・観測応答は各1件。通常・読取専用とも本人が同じ履歴を再読。他人は404 |
| 通知と集計 | Plusは通知許可1人・停止1人のうち許可した人だけを対象に予約。非公開のFree・Premiumでは予約なし。集計はFree4種類、Plus・Premium各5種類を予約。実際の送達や全件の集計完了は未確認 |
| AI への送信時に中断 | 送信前なら引継ぎ。呼出し開始後で結果不明のときは自動再送を止めた。照合して本人に結果を返す方法は残る |
| 日次集計の再実行 | 日曜が月初のケースで、週次の予約だけに失敗すると全体再実行で完了済みの日次まで再登録された。試作では開始前の失敗分だけを補い、日次・月次は維持 |
| 通知の再実行 | 配信停止中の4種類は0件。仮の配信対象で送信後に処理済みと記録できなかった場合と同時起動の両方で、模擬送信が各2回になった。試作では各1回で保留。実際の利用者に二重配信されたという報告ではない |

**別の環境での照合**　[2接続の競合](https://github.com/MassyuRed/mashos-api/actions/runs/49743357214/job/153237036785)では、通知と日次について、先行の開始が未確定の間に後続が待ち、確定時には後続が止まり、取消時には後続だけが引き継いだ。手元では5感情と3段階の強度、9カテゴリ、自己理解、通知・再送を Web の選択処理から検証。非公開は API で別に確認。関連する既存の287件には旧版の問題再現を含むため、移行可否は件数だけで決めない。

<a id="tokyo-link"></a>
### 東京の4処理と専用データベースの連携

**構成**　[試験専用の版](https://github.com/MassyuRed/mashos-api/commit/dc00a9113d93247f9325734cdaeae297d85fe226)で、受付・返事・通知・日次集計を4つの独立した Cloud Run ジョブ、データベースを別の Cloud Run サービスにした。受付と返事は実際の処理を子プロセスで動かし、強制終了後に新しい子プロセスで続ける。ジョブの親が HTTPS を通じて同じデータベースを使う。処理間で識別子などを引き継ぎ、本文や感情はデータベースから読み直す。各ジョブは1タスク、最長7分、再試行0回。

**事前確認**　[GitHub での試行1](https://github.com/MassyuRed/mashos-api/actions/runs/49757948488/job/153285372632)は17時56分9秒に4処理とも成功。試験専用の認証を付けない操作は403。Mash が [Cloud Shell で実行先を試行2に指定](https://github.com/MassyuRed/mashos-api/blob/f1d5dafb350510ef04bc69d0bc40631d333f3b38/ops/cloud_run/link_setup.py)。4処理に与えた呼出し権限はこの試験のホスト名1件に限定し、12月16日18時57分20秒まで。従来の権限は2027年1月15日15時45分44秒までで、延長なし。標準アドレスにはインターネットから到達できる。Google の認証に加え、試験ごとに作る担当別の照合値と、事前に認めた63種類の操作だけを使う。

**[東京での試行2は4処理すべて成功](https://github.com/MassyuRed/mashos-api/actions/runs/49757948488/job/153288180831)。** 18時01分57秒にデータベース用サービスの起動を確認。18時02分28秒から32秒に4件を開始し、18時05分04秒までに各1タスク成功、失敗・再試行0件を確認した。[構成、試験方法、削除記録](https://github.com/MassyuRed/mashos-api/blob/1decb2eab93806979298382b082c73cc78153754/ops/cloud_run/LINK.md)を参照。

| 対象 | 同じ検証用データベースを使って確認した結果 |
|---|---|
| Free・Plus・Premium | 受付成功直後と返事保存直後の中断から復旧。同じ送信番号で再送しても日記・観測応答は各1件。本人は通常と読取専用の両方で同じ内容を再読。他人は404 |
| 通知 | Plus の許可1人・停止1人のうち、許可した人だけに感情ログ、Web とアプリの通知予約が各1件。非公開かつ通知希望なしの Free・Premium には予約なし。定期レポートは候補なしを模擬し、送信0件 |
| 日次集計 | Plus の同じ日記を本人・公開状態・日本時間の日付で取得。強さ「中」の平穏1件が重み2、平穏の割合100％になった |

**後片付け**　18時05分33秒までに4ジョブ、40秒にデータベース用サービス、45秒に登録イメージのタグ・版の削除を確認した。試験後も専用の保管場所、アカウント、期限付きの設定、ログは残る。試験前後で Render の4処理の配備版は同じ。Emlis の本番機能、公開・販売、利用者向けの仕様に変更はない。無料分適用前の見積りは約3〜9円。実請求額は未確認。

**確認の限界**　専用データベースにはメモリ内で動く PGlite 0.5.8 を使い、処理順を決めた。利用者本人の認証と AI の返事は模擬。外部の端末からの受付、9B の回答品質、実際の通知、日次集計の保存と配信、常駐ワーカーの交替、データベースの再起動後の復旧、実際の Supabase 経由での同時処理はこの試験には含めない。この後、[独立した PostgreSQL で切り戻しと復旧を検証](#tokyo-recovery)した。

<a id="tokyo-recovery"></a>
### 受付と返事のサーバー交換、データベース再起動と旧版への切り戻し

**何を調べるか**　[独立した4処理の連携](#tokyo-link)では、一時的なデータベースを動かしたまま受付と返事の子プロセスを止めた。今回は保存先を独立した PostgreSQL 17 とし、受付・返事・復旧・旧版・新版を別々に起動する。各担当が終了した後に次の担当が接続する。日記・返事の履歴・処理状態・予約の照合値と、本人が読み直した内容を検査する。3つの日記はすべて非公開にし、問いの受信と通知はオフにする。

**事前試験**　手元の PostgreSQL 17.12 で返事の保存直後にデータベースを即時停止し、再起動後に復旧・旧版への切替・新版への復帰を確認した。[GitHub の試行1](https://github.com/MassyuRed/mashos-api/actions/runs/49762511903/job/153300694286)では独立したデータベースのコンテナを強制終了し、同じディスクで起動。18時21分53秒に5段階がすべて成功した。ここまで Google への接続はない。

**[東京の試行2で5段階が成功](https://github.com/MassyuRed/mashos-api/actions/runs/49762511903/job/153304606025)。** 失敗と再試行はどちらも0回。検証専用の Cloud SQL 1台を東京に作成し、各ジョブを終了・削除してから次を起動した。18時39分09秒に PostgreSQL の管理機能による再起動を確認し、復旧担当が起動時刻の変化も照合した。[実行順と時刻、照合範囲、後片付け](https://github.com/MassyuRed/mashos-api/blob/f25140c98b0f50d2de0c1f030ced17c7037962be/ops/cloud_run/RECOVERY.md)を参照。

| 確認したこと | 判定 |
|---|---|
| Free・Plus・Premium の受付と返事 | 3人の日記と模擬の返事が各1件。前のサーバーを使わず、復旧後に未処理の分だけ進めた。再送しても記録や返事は増えず、通常と読取専用の両方で本人が同じ内容を再読できた。本人以外からの読出しは404 |
| 保護を加えた旧版 | 書込み用関数15本とトリガー6本を止め、読取り2本を維持。再送3件と新規3件を保存前に503で止めた。本人は保存済みの記録と返事を引き続き読めた。旧版で入力を受け続ける方式は未検証 |
| 新版への復帰 | 書込み権限とトリガーを戻し、再送、既存履歴と予約の照合、本人の再読、他人の閲覧拒否を再確認 |
| 手元で追加した強制終了 | 取引の確定前に1回、確定後に成功を伝える前に受付側3回・返事側3回、DB 接続元を強制終了。未確定分は日記、送信番号、処理依頼に残らず再送できた。確定分は DB の即時停止と再起動後も各1件を維持 |

**削除と費用**　18時42分42秒までに5ジョブ、18時44分45秒に試験専用の Cloud SQL とパスワード、48秒にイメージのタグと版の削除を確認。無料分適用前の試算は約3〜9円、請求額は未確認。追加の権限は12月16日20時23分26秒が期限。従来の期限は2027年1月15日15時45分44秒のまま。設定や権限の定義、実行アカウント、保管場所、ログ、有効にした管理機能は残る。試験前後で本番 Render の4処理は同じ版。利用者向けの仕様、公開、販売に変更はない。

**再構築時の差**　同じ梱包元の照合値で試行1と試行2のイメージの表示サイズに差が出た。試行2で再検査してから同じイメージを東京の5ジョブに指定した。再構築時にサイズが異なる理由は未確認。基礎イメージや OS のパッケージの版も固定して調べる。

**範囲**　[試験対象の版](https://github.com/MassyuRed/mashos-api/commit/c017bf94706dab290322f07cb2f889a70b2b00aa)は検証専用。利用者の認証と AI の応答は模擬。管理型 PostgreSQL では試験用の実行ロールに13表だけのアクセス方針を設定する。本番 Supabase での認証・権限・同時利用、9B の応答品質、通知の実送信、常駐時の自動交替は別に確認する。集計結果の保存・再読と模擬の受付記録の照合は[次の試験](#tokyo-durable)で確認した。

<a id="tokyo-durable"></a>
### 通知と日次集計の途中停止

**事前試験**　[検証版](https://github.com/MassyuRed/mashos-api/commit/14ce155a8168f6c198559dc3d8d272898002ddbd)を使い、[GitHub](https://github.com/MassyuRed/mashos-api/actions/runs/49770416278/job/153327459051)で日次集計・定時配信・感情通知の3処理を、準備・確定前の中断・確定後の中断・再起動後の再開の4段階で確認した。全12項目が合格。事前試験では PostgreSQL 17 を強制停止し、同じ保存領域から再起動した。

**東京での結果**　[東京の1回の実行](https://github.com/MassyuRed/mashos-api/actions/runs/49770416278/job/153341655362)で4段階すべてが成功。検証用 Cloud SQL 1台に3つの保存先を分け、送信・保存の前後で6つの子プロセスを強制終了した。Cloud SQL は19時38分57秒に管理機能で再起動を確認した。再開後に集計と受付記録を照合し、4つのジョブ、試験用のデータベース、専用パスワード、イメージとタグの削除を19時42分18秒までに確認した。各ジョブの再試行は0回。従来の30日間の期限を延長していない。

**移行判断**　集計結果は維持できた。通知は同じ宛先への再送を防ぐ一方、受け付けられていないものが残る。Webの処理全体が完了していても、宛先別の受付状況を照合する必要がある。実際の通知先で使える証拠と、証拠がない場合の扱いは未確定で、実機への到達は確認していない。事前試験と東京向け再構築で元のファイルとパッケージ一覧は一致したが、表示サイズの差は原因未確定。東京では再検査した同一の版を4段階で使った。

| 処理 | 確認できたこと | 残る確認 |
|---|---|---|
| 日次・週次・月次 | 内部用と公開用を合わせた6件が再計算と一致した。日次の内部用しか保存されていない場合も、その記録を変えずに不足分を補えた | 再計算時にも後続処理の予約関数は呼ばれる。実際のキューでの重複抑止と、複数のワーカーによる引継ぎを確認する |
| 定時配信 | 送信後に応答を失う場合と配信履歴だけを保存した場合の2例で、従来の処理順では模擬受付が各2回、履歴は各1行になった。試作では証拠が一致した2件だけを補い、4件を保留した | 現在停止中の4種類は送信なし。試験専用の配信種別で再現した。実際の送信先で同じ証拠が得られるかを確認する |
| 感情通知 | アプリ5件、Web6登録を検査。模擬受付は同じ通知・送信先で各1回以下。中断したWeb通知で未着手の別登録だけを処理した。予約後の拒否も維持した | 受付直前に止めたアプリ・Web各1件は未受付。受付後の中断と見分けられないため自動再送しない。Webの処理全体が完了しても、送信先別の未確認分が残る |

[検査条件と処理ごとの記録](https://github.com/MassyuRed/mashos-api/blob/1803bff2d76e47d2efb2ef39789ae7056275c8c7/ops/cloud_run/DURABLE.md)を参照。模擬受付によって二重送信の危険を確かめた。実際の利用者での発生、端末への到達、通知先での照合は確認していない。試験用の表と対策は本番に適用しない。

**手元の追加検査**　[完了済みの後続分析を再登録する試験](https://github.com/MassyuRed/mashos-api/blob/0a4e7a3f0f660395eef251b3fbe27ed763354ed7/ops/cloud_run/durable_local.py)では、現在の予約関数に同じ依頼を再度渡すと日・週・月の3件が完了から待機に戻った。同じ依頼の完了記録を保持し、配信元や入力の照合値が違う場合は区別する試作で3件とも完了を維持した。集計の保存は維持できている。実際の分析や配信が二重に行われたことは確認していない。記録の欠損や不整合を意図的に作った試験では、集計6件と定時配信5件の異常がすべて検査で止まり、元の状態に戻すと再び合格した。

<a id="tokyo-failover"></a>
### 担当の突然停止と待機側への引き継ぎ

**事前試験**　[検証版](https://github.com/MassyuRed/mashos-api/commit/b5fb2b567fbdd227b2c466189a240fd5cd5e9017)を[GitHub の隔離環境](https://github.com/MassyuRed/mashos-api/actions/runs/49780309852/job/153361563419)で実行し、3処理を4段階で確認した。12項目すべて合格。担当側と待機側が同時に稼働し、先に待機側が処理を取得できなかったことを確認した。担当コンテナを強制終了すると、待機側が自分で担当権を取得した。未確定の完了記録は消え、旧担当による遅れた書き込みは拒否された。データベースの再起動、待機側への交替指示、同じジョブのやり直しは行っていない。

**手元での追加検査**　担当側と待機側の起動順を変えた2回と、主処理が異常終了する1回で自動交替を確認した。検査用の記録を意図的に変えた30条件はすべて拒否し、前後の正常な記録は受け入れた。

**東京**　この引き継ぎは未実施。前回の許可は前回の検証版に限定されている。

| 対象 | 検証版で確かめたこと | 今後の確認 |
|---|---|---|
| 集計後の分析 | 日・週・月の完了済み3件は2経路から依頼されても完了のまま残った。集計6件も維持。実行中の再依頼、同時登録、受付応答の消失を検査した | 完了行は模擬。遅れた追加情報や矛盾は別に記録する。実際の分析と配信までの連携を確かめる |
| 定時配信 | 予約後の中断は待機側が引き継いだ。送信許可は同時に2件求めても1件。受付記録の一致した1件は再送せずに確定し、不明な4件は保留した | 停止中の4種類は送信なし。試験専用の送信先と同じ照合が実事業者で可能かは未確認 |
| 感情通知 | 送信開始前のアプリ・Web通知を引き継いだ。模擬送信12回で同一通知・同一宛先の重複は0件。許可のある6条件は一覧から各1件を読めた。ブロック、非公開への変更、ミュート後は送信も読出しも拒否した | 結果不明はアプリとWeb各3件。模擬受付側の記録では4件は受付済み、2件は未受付。自動再送はせず、未着の危険は残る |

[試験の条件と記録](https://github.com/MassyuRed/mashos-api/blob/a57c8761524a0c2a064f45a1e83f88215ef575b6/ops/cloud_run/FAILOVER.md)を参照。試験専用の担当交替処理を使い、送信の各段階を模擬してから主処理を止めた。実端末への到達、常駐ワーカーでの交替、接続だけが失われて旧担当が生き続ける場合は未検証。切替は保留を維持する。

### 初回の担当と実証順序

1. **Mash と確認すること**　検証用プロジェクトは作成済み。次に Google の管理アカウント、本番用プロジェクト、支払い先、予算通知先、使用するドメイン。既存 Firebase の所有・用途を確認し、アプリ通知のためのプロジェクトを不用意に変更しない。本人ログインや契約同意が必要な画面では Mash が対応する。
2. **初期管理者が設定すること**　必要な API、予算通知、Artifact Registry、Secret Manager、実行主体（プログラムごとのサービスアカウント）、GitHub からの認証を検証用から準備。Workload Identity Federation で所有者・リポジトリの数値 ID、許可したブランチとワークフロー、環境を制限する。対象は配備元 `MassyuRed/mashos-api`。外部 PR や資料更新で配備権限を与えない。
3. **華恋が準備すること**　コンテナ、設定名と用途の対応、テスト、配備・復旧の手順。GitHub の認証処理を必要なジョブに限定し `contents: read` と `id-token: write` を使用。ビルド、配備、API、ワーカー、各定時処理、起動担当を分離。配備担当には対象だけの更新と指定した実行主体の使用を許可し、管理者権限や秘密値の一覧取得を与えない。
4. **実証すること**　① 検証先の名前と稼働版を読む → ② 架空データだけで検証版を配備 → ③ 配備結果とエラー件数を GitHub で確認 → ④ 前版へ戻して同じ検査を実行。未許可の環境・版は拒否されることも試す。各段階で誰が操作し、どこで本人の承認が要ったかを残す。
5. **実証後**　対象版・環境・処理を明記した手動起動を基本とする。検証環境は必要なら承認した配備指定ファイルの変更時だけ起動できるようにする。本番は確認済みの digest と前版を表示し、承認後に進める。任意のコマンドや秘密値を入力できる仕組みは作らない。

参考　[Google の ChatGPT 接続条件](https://docs.cloud.google.com/mcp/configure-mcp-ai-application?hl=en) ・ [OpenAI の対応範囲](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) ・ [Cloud Run の操作一覧](https://docs.cloud.google.com/run/docs/reference/mcp) ・ [CLI 連携](https://docs.cloud.google.com/sdk/use-gcloud-mcp) と [制限](https://docs.cloud.google.com/sdk/reference/mcp) ・ [GitHub からの短時間認証](https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines)

<a id="privacy"></a>
## 4. 本人の文章を扱う前の確認

**東京に置くのは API・ワーカー・定時処理。** スウェーデンでの推論は残る。ログ、バックアップ、障害対応で担当者がアクセスする国も確認が必要。サービス会社が契約上引き受ける範囲と、Emlis が利用者へ説明して個人情報を扱える条件を分けて記録する。

| 項目 | 12月16日時点 | 次に必要な記録 |
|---|---|---|
| Google Cloud | 日本の個人情報窓口へ再送し、Google LLC の国内代理人が受信を確認。Google へ転送予定 | [照会内容](#inquiry)について、データ保護担当からの回答・該当条項・対象サービス・必要設定を記録する。通常の日記と病名や治療が自発的に書かれた場合を分ける |
| Render | 今回の利用条件に関する確答を確認できていない | 利用が認められない場合は実データの中継・比較・復旧先から外す。検証用の端末からの送信も点検する |
| Runpod | DPA（データ処理に関する契約）は署名済み。健康情報が含まれ得る旨の初回連絡で通知要件を満たすか追加照会済み | 回答と必要な書面を保管。実際に送る前に扱える根拠を文書化し、必要な通知を完了。診断目的がなくても自由記述に含まれ得る |
| Emlis・他の委託先 | Supabase 東京を継続。Web、通知、決済の送信内容も確認対象 | サービスごとに情報の種類・目的・保存場所・国外からの取扱い・再委託先・期間・削除・問い合わせ先を整理。取得と国外での取扱いの根拠、必要な本人説明・同意と記録方法を確認する |

Free でも本人の文章を処理する。一般購入の停止だけではこの確認は完了しない。英語対応や新しい国での販売時は、提供対象国、実際の利用地域、契約主体、保存・送信先の変化を再点検する。移行時に公開地域を拡大しない。

### 秘密情報とログ

- Render の直設定、共有グループ、秘密ファイル、外部の送信先制限を用途ごとに照合。移行台帳には設定名・対象・受渡方法・必須条件・確認結果だけを残す。API、ワーカー、配信、日次の実行主体には各自が使うシークレットだけを読ませ、参照バージョンを固定する。
- FCM、Apple、Google Play の証明書・鍵、`/etc/secrets` 前提を確認。Google の実行権限は実行主体で渡す。別用途の鍵ファイルが必要なら専用のパスに読み取り専用で渡す。検証用と本番用を分離する。
- アプリ、Cloud Run の自動リクエストログ、例外、監視、ビルドログのすべてで、本文・回答・認証ヘッダー・署名・決済本文・URL 中の個人識別子を点検。保存前の除外や経路変更を使い、架空の目印が残らないか試す。ログの保存先・閲覧者・保持期間も決める。
- 外部サービスに送信元 IP の制限がある場合だけ固定出口の構成と費用を追加する。通知本文や監視通知に日記原文を載せない。

参考　[Google Cloud のデータ処理条件](https://cloud.google.com/terms/data-processing-addendum) ・ [秘密情報の渡し方](https://docs.cloud.google.com/run/docs/configuring/secrets) ・ [Cloud Run のログ](https://docs.cloud.google.com/run/docs/logging)

<a id="switches"></a>
## 5. 接続先を替える場所

**推奨**　管理する独自ドメイン配下に API 用の固定名を用意する。候補は `api.emlis.app`。使用状況と DNS 権限は未確認。検証は一時 URL で始め、固定名の証明書・HTTPS 経路・費用を確認してから本番の宛先を決める。外部 HTTPS ロードバランサーを使う場合は既定 URL からの迂回も防ぐ。

| 対象 | 変更・確認するもの | 見落とした場合 |
|---|---|---|
| [Web 検証版](https://github.com/MassyuRed/emlis-web/tree/3a10213d2a7879df3b51b836c687aac8537b7330) | `app/app/client.ts` の `NEXT_PUBLIC_EMLIS_API_URL`、`layout.tsx` の先行接続、`app/u/public-profile.ts` のサーバー側候補と既定値。Vercel で再ビルド | 新しい画面でも古い JS や Render の既定値が使われる。Web は API のリダイレクトを拒否する |
| [公式サイト](https://github.com/MassyuRed/emlis-web/tree/4f25efa8aafaefe3a02a12cf680423f3f867790c) | `MASHOS_PUBLIC_API_BASE_URL` と `MASHOS_API_BASE_URL`、`app/u/[friend_code]/page.tsx` と `opengraph-image.tsx`。公開サイトと検証版の設定・配備を別々に確認 | 本人画面が動いても公開プロフィールや共有画像だけが失敗する |
| [iOS・Android](https://github.com/MassyuRed/Cocolon/blob/743df6d6423a20c629587636543add1a66ab4494/lib/compat/legacyWireContracts.js) | `EXPO_PUBLIC_API_BASE_URL`、`EXPO_PUBLIC_PIECE_API_URL`、`EXPO_PUBLIC_ANALYSIS_API_URL`、`EXPO_PUBLIC_MYMODEL_API_URL`、`lib/iap/iapService.js` の既定値とビルド設定。初回配布物に新 API の宛先を組み込む | 各 OS の初回公開前に、審査・配布用ビルドと実機の接続先を確認。Web の切替に一般利用者の端末更新待ちはない |
| 認証・PWA・通知 | Web の公開元、manifest の ID と範囲、VAPID 鍵と連絡先、`EMLIS_WEB_PUSH_ALLOWED_USER_IDS` を維持。Supabase の確認・再設定リンク、サービスワーカー、開きっぱなしの画面、再読込も試す | 再ログイン、再登録や通知重複、検証対象外への誤送信 |
| API の入口 | `MYMODEL_CORS_ORIGINS` に許可する Web 側の配信元を設定。`Authorization`、`X-Platform`、`Idempotency-Key` とピース・わたしマップ用ヘッダーを含む事前確認を試す。利用者認証、公開経路、署名付き通知、内部処理を区分 | ブラウザだけが失敗する、または内部処理が公開される。CORS は本人確認の代用にならない |
| 配信元の説明 | 両 Web 版 `app/privacy/page.tsx` の米国 Render 表記、アプリから開くポリシー、利用規約、サポート、`/subscription/bootstrap` のリンク。実際の併存・切替日に合わせて改訂 | 表示内容と実際に処理する会社・国が食い違う |

コード、ビルド後の JS・アプリ、テスト・監視・運用スクリプトに残る `onrender.com` と `RENDER_EXTERNAL_URL` を棚卸しする。実機の通信先でも検証する。初回配布する版には Render の既定 URL を残さず、公開用の接続先未設定をビルド時に検出する。Mash の検証用端末で古い版を引き続き使う場合だけ、新しいテスト版に入れ替える。

### 決済通知は購入ボタンと分けて切り替える

- **Stripe**　今回の接続先はサンドボックス。本番の通知先、購読イベント、直近の失敗は本番管理画面で再確認する。[受信処理](https://github.com/MassyuRed/mashos-api/blob/840c25594baa0281d8619dcec27465ed8da77ebd/ai/services/ai_inference/api_stripe_web.py#L666) は `POST /subscription/web/webhook`。署名検証まで元のリクエスト本文を保つ。既存宛先の URL 編集と新規宛先の追加を区別し、新規なら専用の署名鍵を用意する。現実装は受信先ごとに一つの鍵を想定。旧鍵で新しい宛先を検証しない。
- **販売状態**　`EMLIS_STRIPE_ENABLED` を一律に無効にすると通知まで 503 になり得る。`EMLIS_STRIPE_CHECKOUT_ENABLED`、`EMLIS_STRIPE_PREMIUM_CHECKOUT_ENABLED` は一般販売停止を維持。`EMLIS_STRIPE_ACCOUNT_DELETE_GUARD` と Web の戻り先 `EMLIS_STRIPE_WEB_ORIGIN` を照合。購入・解約・返金・未払い・遅延・重複・逆順を架空決済で試し、イベント ID と `emlis_stripe_apply_subscription` の結果を突き合わせる。販売開始や特商法表示の変更は別判断。
- **ストア**　Google Play は `/subscription/webhooks/google`、Pub/Sub の送信先・期待する宛先（`COCOLON_IAP_GOOGLE_PUBSUB_AUDIENCE`）・送信主体または中継認証を一組で照合。Apple は `/subscription/webhooks/apple` と `/subscription/webhooks/apple/sandbox` の登録先を本番・試験ごとに確認する。`COCOLON_IAP_PUBLIC_API_BASE_URL` を明示し、Render が自動設定する URL への依存を外す。
- **切替中**　有効な受信先、最後に反映したイベント、未配信分を控える。新しい受信先の署名・権限反映を確認し、未達だけを照合・再送する。旧環境と新環境の両方が無条件で利用権を更新しないようにする。[Stripe の受信仕様](https://docs.stripe.com/webhooks)

<a id="tests"></a>
## 6. 移行を許可できるか判断する試験

**検証環境**　最初はローカルの隔離 DB、推論の代替応答、架空決済、通知の受け皿を使う。Google 側も本番と別の接続先であることを起動時に確認する。実 GPU、外部の検証環境、実機通知を使う段階は利用範囲と費用を確定してから進める。実際の日記の複製や本番キューの消費を試験に使わない。

| 試験 | 合格条件 |
|---|---|
| 接続・権限 | 移行直前の版で再計測する。現基準は公開2経路が200、未認証5経路が401、廃止3経路が410。本文と権限も一致。他人の非公開記録は取得不可 |
| 入力と停止 | 思考・行動・5種の感情と強度・役割・非公開、強度を伴わない自己理解を試す。受付直後に画面を閉じ、追加アクセスなしで保存。登録前後、推論中、保存直後に検証用プロセスを強制終了し、欠落・二重確定・未処理の放置がない |
| CMEE・EmlisAI | Free は当回のみで問いなし。Plus は関連履歴と最大1問。Premium は関連履歴・わたしマップと最大3問。回答が十分なら途中で終了。呼び名、本人と他人、予定と実行、見送り、感情の強弱を混同せず、診断や記録にない断定がない。再読で保存文を維持 |
| 問い・分析 | テーマと Premium のふりかえり、2回答の反映、わたしマップ本文・根拠・図の線、もしもルートの条件を守る3案と選択・メモ、こころグラフの期間と日付境界。既存データを一括再生成しない |
| ピースと公開範囲 | 生成、期限前後、保存、本人再読、画像化、本人が選択した投稿、共鳴・通知・履歴、削除、ブロックを Web・両 OS で確認。非公開入力や別人の情報を露出させない |
| アカウント・課金 | アカウント作成、別ブラウザの一回限りの再設定、プロフィール、通報、退会時の購読確認。未入金で昇格せず、通知を繰り返しても利用権は一度だけ反映。一般購入と Premium の一般選択を開けない |
| 配信・日次 | 専用端末のみに各1回。候補0件、取得失敗、同時起動、日曜・月初が重なる日を模擬し、集計・マップ・通知に重複や漏れがない。停止中の配信は0回 |
| 速度と費用 | 同じ架空入力・同じ推論条件で1人、10人、100人の順に比較。先頭・中央値・遅い側の95％点・全員完了、失敗、キューの最長待ち時間、DB・推論通信を分けて集計。1人・10人の悪化を100人の平均で隠さない |

Web の待ち時間は通常30秒、テーマ140秒、もしもルート220秒、ピース250秒の経路がある。サーバーの300秒だけでは間に合わない。端末のタイムアウト後に結果が残った場合の再取得、再送の重複防止も試す。9B の生成文は文面の完全一致だけで採点せず、保存後の再読では同じ文が返ることを確認する。

**中止基準**　権限外の閲覧、未入金の昇格、二重処理、本文のログ流出、入力や回答の欠落は1件でも切替中止。旧版から続く失敗は別表に記録し、新規の失敗は解消または原因と影響を確認して再判定する。直近議事録に残る旧試験5件と実機未確認分を合格扱いにしない。

<a id="cutover"></a>
## 7. 実施順と切り戻し

| 順番 | 作業 | 次へ進む条件 |
|---|---|---|
| 1　先行して進める | Google の正式窓口を確認。並行して既存タスクの登録・回収経路を追い、現行版で架空入力の基準結果を取る | 未処理の検出方法、復旧方法、未回答の契約事項が明確 |
| 2　隔離環境で再現 | 各版のコンテナ、秘密値を含まない設定一覧、停止・再開試験を作る | 実データや新規クラウド課金なしで、同じ起動方法と処理結果を再現 |
| 3　検証用 Google Cloud | GitHub からの照会、東京での個別起動、単発ジョブ内の復旧、[独立した4処理と検証 DB の連携](#tokyo-link)、[サーバーの交換・DB 再起動・旧版への切り戻し](#tokyo-recovery)、[通知・集計の中断と復旧](#tokyo-durable)、試験後の削除を完了。定時実行なし | 常駐時の連携、修正版への更新と復旧、ログ、予算管理と接続先の分離を確認 |
| 4　通し試験 | 架空データで第6節を実施。Web、決済・通知の試験先を接続。Google 側の復旧版へ戻す。両 OS は各初回リリースまでに実機を検査 | 試験結果、費用見込み、残件、公開説明、実データの取扱条件、復旧先を確認 |
| 5　本番の準備 | 本番に候補版と復旧版を用意。利用者の受付は閉じ、定時起動は停止、ワーカー0台のまま。両方の配備版・設定版・送信先を記録 | 切替時間、担当、停止条件、復旧手段を確認。実際に使う処理の契約や動作に未解決があれば該当する公開を保留 |
| 6　担当交代 | 下記の順で実施。切替前後の件数と時刻を控える | 新規入力、保存済みの再読、通知、署名検証、配備した版が一致 |
| 7　安定確認 | 5分配信を複数回と日本時間0時の日次を少なくとも1回確認。翌日も旧 URL、未達、重複、料金、処理遅延を点検 | 未達イベントの対処、外部の宛先、復旧期間を確認後、旧権限の失効・Render の縮退や解約を別途判断 |

### 切替当日

1. 日本時間0時付近を避ける。版の更新と新規書込みをいったん止める。決済通知は別扱いにし、受信を継続するか送信元での再送を確保する。
2. 旧定時起動を止め、最終完了の対象日・配信枠・未達分を控える。旧 API 内の非同期処理、キュー待機、実行中、結果不明、期限切れを照合。解消できない件があれば交代を止める。
3. 旧ワーカーの新規取得を停止し、実行中0件と旧プロセス停止を確認。新ワーカーを1台だけ開始し、対象 DB と取得状況を確認。新旧を同時に本番キューにつながない。
4. 新 API の認証・公開・廃止経路を確認。固定名、検証 Web、決済通知先を切り替え、検証アカウントで入力・再読を確認。両 OS は各初回配布物を作るときに新しい宛先を確認する。
5. 次の未処理枠から定時起動を一つずつ有効化。空白時間の処理は対象を照合して必要分だけ補う。検証用の受付範囲まで戻し、一般公開・一般販売の停止は保つ。

### 障害時

| 障害 | 先に止めるもの | 復旧方法 |
|---|---|---|
| API の応答・認証・権限異常 | 影響する新規受付 | Google 側で確認済みの前リビジョンに通信を戻す。初回移行では先に現行相当の復旧版を用意。安全な版がなければメンテナンスを維持 |
| ワーカーの滞留・重複 | 新しい仕事の取得 | 実行中を照合して新しい版の台数を0にし、復旧版を1台へ。API の通信切替だけでは戻らない |
| 定時処理の失敗・誤配信 | 該当 Scheduler と未完了の送信 | 前のジョブ定義・版へ戻し、処理記録を見て欠けた対象だけを補う |
| 決済通知の不一致 | 購入受付、誤った利用権の確定 | 受信経路と対応する署名鍵・宛先設定を一組で復旧。決済会社の事実とイベント ID を照合し、未達分だけ再処理 |

**復旧時も保存済みの入力と購入記録を守る。** 送信番号を使う Web の導入後は、[旧版へ戻す前の条件](#rollback-20261216)を確認する。 DB 全体を過去時点に巻き戻さない。Render に実データを渡す条件が成立していない場合は旧環境への転送を行わない。安全な復旧先がなければ受付を止め、保存済みデータを保全してから修復する。

### 費用と運用記録

- 常時1台ずつの案では、30日稼働で API とワーカーがそれぞれ720時間。計1,440 vCPU 時間・2,880 GiB 時間。5分配信は8,640回、日次は30回。待機中も費用が生じる。1台構成は移行比較の出発点で、障害耐性や将来の必要台数は負荷試験後に決める。
- [東京の料金](https://cloud.google.com/run/pricing)でサービスとワーカープールを分け、定時処理、外部通信、ログ、ビルド・保管、秘密情報、固定 IP やロードバランサー、検証環境、Render と併存する日数を加算。既存の GPU・DB 費は別計上。初回は長期割引を前提にしない。予算通知に加えて最大台数と検証終了時の停止手順を決める。
- 配備記録に日時、環境、処理名、元コミット、digest、設定の版、件数、最長待ち時間、エラー分類、前版、復旧結果を残す。公開資料や議事録に本文、秘密値、本人識別子を載せない。

<a id="inquiry"></a>
## 8. Google Cloud への照会と転送依頼

[コンプライアンス・データ保護窓口](https://support.google.com/cloud/contact/dpo?hl=en)は対象のプロジェクト番号を要求する。対象がまだなければ[導入前の相談窓口](https://cloud.google.com/contact?hl=ja)で担当部署への取次ぎを依頼する。無関係なプロジェクト番号や実際の利用者の文章は送らない。初回メールの窓口は正式な法的通知に限られ、導入相談フォームは今回の作業環境では HTTP 403。12月16日11時47分（日本時間）、[Google 公式の日本向け個人情報窓口](https://cloud.google.com/terms/cloud-privacy-notice?hl=ja)に再送した。下記の4項目に加え、運用・障害・サポート記録に含まれる情報、閲覧、保持、国外での取扱いを照会し、顧客データと契約に関する質問は担当への転送か案内を依頼した。国内代理人の自動返信は受信確認と転送予定の案内で、催促は不要とのこと。転送完了、契約担当の受理、利用許可は未確認。以下は照会の基になった英文。

> **Emlis — pre-deployment questions about Cloud Run and Japan’s APPI**
>
> We are preparing a consumer journaling service in Japan. We plan to run an API, a background worker and scheduled jobs using Cloud Run services, worker pools and jobs in Tokyo. Our primary database is in Japan and a separate inference provider processes selected content in Sweden.
>
> Users enter personal reflections and emotions. We do not provide medical diagnosis or treatment or request medical records. Users may voluntarily mention a diagnosed condition or treatment. Could you route the following questions to the Google Cloud team responsible for contractual and data protection matters?
>
> 1. Under the standard terms, may these services process ordinary reflections and incidental references to a diagnosis or treatment? Please distinguish transient processing, storage and logging.
> 2. What safeguards, advance notices or additional agreements, if any, are required before such text reaches each service?
> 3. Does the Cloud Data Processing Addendum apply to all three services for a Japanese customer without a separate signature or opt-in? Which entities, countries and subprocessors may be involved, including support access and logs?
> 4. Are request or response bodies retained outside customer-configured logging? Please describe retention periods, available controls and how to receive subprocessor change notices.
>
> Please reply in writing with applicable terms and documentation. This is an inquiry only. Please leave our account, plan and services unchanged.

## 9. 判断の基礎にした資料

[製品全体と現状](../00_cocolon_current_product_and_state.md) ・ [12月16日までの議事録](../weekly_reviews/Cocolon_Weekly_Review_20261128.md) ・ [CMEE 補助経路活用の詳細設計](cmee/Cocolon_CMEE_AuxiliaryAsset_Reuse_ImplementationDesign_20261108.md) ・ [観測と構造分析の理論本文](cmee/Cocolon_Karen_Observation_and_Structural_Analysis.md)

現行の情報の流れは [入力・保存](../02A_cocolon_national_system_input_save_dispatch.md)、[ワーカー・公開・読出し](../02B_cocolon_national_system_snapshot_worker_publish_read.md)、[境界の検証](../02C_cocolon_contract_boundary_validation.md) と実装を照合した。上記の配備版と、Render・Supabase・Runpod の確認時点の状態を基準にする。検証用プロジェクトの状態と請求の無効は Mash の実行画面で確認した。Google Cloud の本番環境、各社の本番通知先、端末での切替結果は未確認。

<a id="progress"></a>
## 10. 12月16日　最初の検証記録

[検証手順とコード](https://github.com/MassyuRed/mashos-api/blob/4ca5c2691daa76403a74a7203cc6bddb5e7fada3/ops/cloud_run/README.md) を配備版 `840c2559` から分けた専用ブランチに保存した。最初の変更は `ops/cloud_run` 配下のみ。本番用の DB 定義、アプリ本体、既存の配備設定は変更していない。

| 実施したこと | 結果と残る課題 |
|---|---|
| 起動準備 | API とワーカーを版ごとに抽出し、ローカルの Python で読込みを確認。API はヘルス確認200、本人の履歴は未認証401、ピース設定を確認。ワーカーの実キュー取得、Docker イメージのビルド・起動は未実施 |
| 受付後の中断 | 架空の Free 入力で HTTP 200 と待機表示の後、初回処理の直前に子プロセスを終了。再起動後も入力あり、返事は0件、再試行不可。通常完了時は二重予約でも模擬推論・保存が各1回 |
| 復旧の試作 | 一時 DB で入力と仕事の同時登録、取消時に両方消えること、期限後の引継ぎ、古い担当の書込み拒否、推論開始後の自動再送禁止、保存済みの返事の再読を確認。実際の複数接続は作業環境のソケット作成制限で未検証 |
| 配信・日次 | 異なる配備版の起動処理を取り出し、模擬結果と月初の日曜の境界を確認。配信の一部失敗でも終了コードが0になり、識別子を出力し得る。両処理の版全体の起動確認は残る |
| 情報の保護 | 感情メモをローカルに追記する処理と、DB 接続不可時のファイル代替を確認。検証用イメージの定義は非 root・データ領域書込制限を指定。実データ投入前にアプリ側でも不要な保存を外し、配信ログを件数だけに制限する |
| 接続先 | 公式 Web の公開プロフィール・共有画像、検証 Web のプロフィールで Render の既定 URL を再確認。モバイルと API の参照も検出。ソース上の候補であり、個々の実際の通信先はビルド後に確認 |

隔離試験の合計は18件通過、別の同時取得試験1件は未実施。現行の欠落や通知の部分失敗を再現できた試験も通過数に含む。既存の Pydantic の廃止予告警告が1件。外部 AI、実通知、本番 DB、決済は試験に使っていない。

その後に実施した試験と、現在の残件は次節に記載する。

<a id="latest"></a>
## 11. 12月16日　最新の検証結果と移行判断

**Google Cloud への移行準備を続ける。** 現時点で Render が必要と判断する根拠はない。Google 側から届いたのは受信と転送予定を知らせる自動返信まで。日記や健康に関する記載の取扱条件は未確認。未公開・一般利用者0人・一般販売停止の前提は変わらない。

[手順と結果](https://github.com/MassyuRed/mashos-api/blob/ab09a7723da1c0588756503ac769d43bd05c25fe/ops/cloud_run/README.md)を移行準備用ブランチに保存。前段の404件と中断時の557件は経過であり、以下の件数へ加算しない。最初の557件を再検査した後、時差を含む非公開の抜粋、権限の復帰、再構築待ち、別の日記の削除の4件で問題を再現。修正し、現行の利用者権限に合わせた組合せ試験も追加した。

### 6項目の隔離試験と実環境に残る確認

[修正版](https://github.com/MassyuRed/mashos-api/commit/11b120a4ffbe665d1ee22c262d68d0b30418406f) で555件通過、手元で省いた同時接続6件は [GitHub Actions](https://github.com/MassyuRed/mashos-api/actions/runs/49730644311) で通過。合計561件。6件は同時取得、2担当による1・10・100件の処理、分析と非公開・訂正・削除の競合、送信番号の期限と削除の競合。4処理のコンテナ起動、Web の確認は別枠。従来の問題の再現を含み、実際の100人の応答時間は評価していない。Pydantic の廃止予告あり。日記・通知と外部サービスの通信には架空データと模擬応答を使用した。

| 確認したこと | 隔離環境での結果 | 本番移行までに残ること |
|---|---|---|
| [通知の結果が不明](https://github.com/MassyuRed/mashos-api/blob/de06298776188c32ef6020c4e549365ed1198d5a/ops/cloud_run/NOTIFICATION_PREP.md) | 端末単位で照合。受付前の中断を特定できた分だけ個別復旧、送信結果が不明なら再送しない | 通常処理への接続、通知事業者との照合、実機到達 |
| [通知の設定](https://github.com/MassyuRed/mashos-api/blob/de06298776188c32ef6020c4e549365ed1198d5a/ops/cloud_run/notification_reconcile_settings.py) | 本番 DB の設定と参照先は読み取り比較で一致。重複・欠けなし。検証では許可対象や署名鍵、時刻の差を検知 | 配備後に旧・新の実効値と同意の変更を照合 |
| [非公開・訂正・削除と構造分析](https://github.com/MassyuRed/mashos-api/blob/de06298776188c32ef6020c4e549365ed1198d5a/ops/cloud_run/PRIVACY_PREP.md) | 古い担当の上書きを拒否。旧行の現地時刻と時差を保持する抜粋も照合し、対応が曖昧なら公開しない。再構築待ちでは旧版へ戻さない | 古い直接更新の廃止、再構築、既存の派生データへの反映 |
| [アクセス制限](https://github.com/MassyuRed/mashos-api/blob/de06298776188c32ef6020c4e549365ed1198d5a/ops/cloud_run/tests/test_combined_access.py) | 本番で読んだ本人限定の閲覧・削除と構造分析の制限を再現。2度の切替でも管理者用関数の権限を一般処理に付与しない | 実ログイン、API と DB 全体の権限、実際の所有者を確認 |
| [Web の確認待ち](https://github.com/MassyuRed/mashos-api/blob/de06298776188c32ef6020c4e549365ed1198d5a/ops/cloud_run/WEB_PREP.md) | 送信後に同じブラウザで確認待ち1件を復元。自動再送なし。同時刻・同じ本文でも感情、強さ、分類、非公開が異なる日記を削除しても保持 | 送信前の下書きはメモリ内のみ。別端末での復元、実認証・実通信は範囲外 |
| [削除後の番号](https://github.com/MassyuRed/mashos-api/blob/de06298776188c32ef6020c4e549365ed1198d5a/ops/cloud_run/RETENTION_PREP.md) | 新番号は発行から48時間の試案。削除時に日記 ID と照合値を消し、同一番号での再登録を拒否。旧番号は発行日不明のため退会まで保持 | 期間の決定、期限後の整理、旧番号の受付終了方針 |

[非公開の Web 移行用差分](https://github.com/MassyuRed/emlis-web/tree/ed648cc1293c2faf2c38700374e227a479bf5bf8/ops/cloud_run)は通常配備と分けて保存した。検証用 Web は静的32ページ、試験18件、Chromium で再起動と画面の確認を実施。公式サイトは共有表示3件と静的20ページ。再検証では外部フォントの取得ができず、前回取得したフォントで Webpack を使用。認証完了と共有ページの引数を Next.js 16 の型に揃えた。双方の検証用配布物から旧ホストの記述は検出されなかった。実際の配信元・宛先は変更していない。

Render の4処理は第1節の版と一致。停止中の問い通知も維持。Google の日記取扱条件、Render の取扱条件、推論先の追加確認、決済時の表示について、今回の確認では判断を変える返信はなかった。既存の移行可否の定期確認は継続する。

### 検証専用プロジェクトと自動試験

作成直後の請求未接続から、Mash が検証用プロジェクトへ既存請求先を関連付けた。12月16日の Cloud Shell の再照会で対象 ID、ACTIVE、請求の True、サービスの表示なし、完了表示を確認。請求先の接続とクレジット残高・実請求額の確認は別。作業ブラウザの管理画面は HTTP 403。この時点では本人の Cloud Shell からの照会に成功。続いて [GitHub からも照会に成功](#github-read)した。既存のアプリ通知・購入用プロジェクトは変更していない。初回の[起動試験](https://github.com/MassyuRed/mashos-api/actions/runs/49725337322)に続き、14時59分に[修正版の起動試験](https://github.com/MassyuRed/mashos-api/actions/runs/49730644311)が完了。試験用 ZIP の手動実行は不要。

| 対象 | 試験で確認した範囲 | 残る確認 |
|---|---|---|
| [DB の同時取得](https://github.com/MassyuRed/mashos-api/blob/eeb7180b4f750fc46a72c087beba025d1ead272a/ops/cloud_run/tests/test_claim_race.py) | PostgreSQL 17 の別々の2接続が同じ仕事を待つ状態を作った。初回と期限切れ後に各1人だけが取得。前の担当の保存は拒否し、推論の開始記録後は再取得を止めた | 隔離 DB 内の復旧モデルでの結果。実際の権限と処理全体での競合、継続負荷を確認 |
| API | 検証用の差分を適用したアプリで起動確認200、認証のない履歴読出し401。コンテナの検証専用 HTTP 受付では起動確認200、日記の受付404 | 東京での起動は確認済み。本人認証、ログ、業務用の通信経路を確認 |
| ワーカー | 依存ライブラリと処理の読込みを確認して終了 | 待機、引継ぎ、強制停止と再開を確認 |
| 通知・日次の2件 | 各配備版の起動処理を確認して終了。実配信・集計なし | 架空の送信先と時刻で結果を確認。停止中の別の通知は起動しない |

[東京で最初に使う設定の生成処理](https://github.com/MassyuRed/mashos-api/blob/eeb7180b4f750fc46a72c087beba025d1ead272a/ops/cloud_run/sandbox_plan.py)を用意した。検証用の ID を照合し、認証した照会で同じ ID と ACTIVE 状態が返った場合に限り、その応答のプロジェクト番号を使う。各イメージの digest を指定し、内部向けの API 1件、単発の起動確認用ジョブ3件を作る設定を出力する。ジョブの定期起動と再試行は無効。常駐ワーカーはこの段階では動かさない。

[試験手順と範囲](https://github.com/MassyuRed/mashos-api/blob/ab09a7723da1c0588756503ac769d43bd05c25fe/ops/cloud_run/SANDBOX.md)に従い、照会、梱包、起動、設定作成、権限と削除に関するローカル試験104件が通過。以前の88件や他の試験と重なるため合算しない。ローカルでは Google の応答を模擬した。別途、[東京での実行](#tokyo-start)で設定を Cloud Run v2 用に変換し、4種類のイメージの登録、個別起動と削除を確認した。

### 入力直後に中断した場合

| 場面 | 試作で確認した動作 | 本番切替までに残る確認 |
|---|---|---|
| [日記保存後・API の返答前に強制終了](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_post_save.py) | 対象の入力に対して初回応答と後処理を同じ取引で予約。Plus の架空入力を保存した後、別プロセスで初回応答、入力後処理、既存の集計を同時に待ち受けた。返事は1件だけ保存・再読。集計5種類を予約し、構造分析の加算は1回で、通知オフも維持 | 試験は同じ DB へ順番に接続。実環境での同時実行、日記の削除との競合、集計の最終反映を確認 |
| [Web が同じ日記を再送](https://github.com/MassyuRed/mashos-api/blob/de06298776188c32ef6020c4e549365ed1198d5a/ops/cloud_run/tests/web_submission.mjs) | [検証版](https://github.com/MassyuRed/emlis-web/tree/ed648cc1293c2faf2c38700374e227a479bf5bf8/ops/cloud_run)の通信切断後に同じ送信番号・本文・時刻で再送し、日記・返事を各1件に保った。ブラウザ再起動後も同じ番号を確認 | 変更は隔離コピーのみ。実機、実際の履歴検索と接続先の切替を試す。別端末での新規入力に番号は引き継がれない |
| [返事の予約だけ失敗](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/atomic_save.sql) | 日記を保持し、待機中と表示しない。失敗の記録が残った場合は本人、入力、設定、プランと期限が一致するものを指定し、予約を1回だけ復旧。試験期限は5分。対象外、変更、削除、期限切れでは復旧しない | 失敗の検出と復旧手順が必要。失敗記録も残らない場合は自動復旧できない。過去の日記の一括再生成は禁止 |
| [Plus・Premium の初回処理が中断](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_paid_reclaim.py) | 初回の状態を保存した直後に例外を起こし、AI 送信前の引継ぎを確認。入力、参照した履歴、本人の訂正、実効プランが変わった場合は古い内容で生成しない。問いや返事が確定済みなら再送しない | 実際の同時回答と利用権変更を確認 |
| [AI へ送信した後の停止](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_post_dispatch.py) | 全プランで送信直後、受領の記録後、本文保存後を比較した。確定済みの本文のみを再読。未確定の場合は試行期限後に待機を終了し、旧担当からの遅れた書込みと自動再送を拒否。復帰時には原因別に隔離 | 外部 AI の実行結果そのものが不明な場合がある。保存が確定しない分の調査と本人への案内、遅延時の実機確認が必要 |
| [Web の応答表示](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/web_thread_read.mjs) | 3プランの読取結果を検証版の表示判定に渡し、生成中から保存済み本文、または「応答を確認する」の案内へ移れることを確認。未確定文は表示しない | 実ブラウザで待機期限前後の再読、画面復帰、通信切断を試す。自動更新の停止後は手動の再確認が必要になり得る |
| [既存会話](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_coexist.py)と[通常の生成を行わない場合](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_safety_model.py) | 以前の会話を新しい予約の対象に入れず、再読・回答・簡単な訂正を確認。安全上の判定で通常モデルを呼ばないケースでも、終了後に再送しない | 既存のデータ量、再生成を伴う訂正、実ログイン、プランごとの履歴・問い・回答の保存を確認 |

### 保存後の集計・通知を移す条件

[処理別の記録](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/effects.sql)は本文を複製しない。同じ日記の同じ処理は1件に限定する。新しい保存経路でのみ、API 内の同じ後処理の起動を止める。入力自体を優先するため、後処理の予約だけに失敗した場合は、失敗記録と本人・内容が一致し、他の予約がない場合に限って復旧する。復旧記録も失われた場合に過去の日記をまとめて再処理しない。

| 処理 | 結果が分からない場合の扱い |
|---|---|
| [5種の集計](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_aggregate_jobs.py) | わたしマップまたは既存レポート、分析用データ、感情集計、アカウント状態、全体の日次集計。予約先への登録と処理済みの記録を一緒に確定する。1種類だけ未登録なら、その分だけを再取得する。既存の再試行上限・優先度・待機期限、手動のマップ生成、混雑時の待機を保つ |
| [感情通知の予約](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_notification_jobs.py)・[ワーカーからの実行](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_notification_handoff.py) | 感情ログ、Web 通知、アプリ通知、再集計と完了記録を一括で確定。途中で設定が変わったり、Web 通知の作成だけ失敗したりした場合は予約をまとめて取り消す。確定後に応答を失っても予約は増えない。自己理解の入力と日記本文は送らない |
| [アプリ通知の送信前確認](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_notification_current.py) | 元の日記を削除・変更した場合や、受信拒否・ブロック・期限切れ・照会不能を検知した場合は送信処理を呼ばない。送信開始後の結果不明や一部成功は自動再送しない。実際の端末への到着は未検証 |
| [構造分析](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_pattern_jobs.py) | 既存の辞書と計算方法を使い、計算開始時と確定時の記録を照合。対象が変われば古い結果を書き込まない。件数2・平均強度1.5に強度3の1件を追加。保存直前の中断、確定後の応答消失のどちらも最終結果は件数3・平均2 |

新方式の通知予約と構造分析は、DB に登録できなかった分だけを再取得できる。試験では担当が処理を開始してから60秒を期限とし、取得は最大3回とした。通知の予約とアプリ通知の送信前確認は初回予約から5分以内と仮定。外部送信を繰り返してよい時間ではない。旧方式で成否不明になった分は個別に照合する。

**通知の注意点**　非公開の入力で本人が明示的に感情の通知を希望した場合、従来どおり感情と強さは感情ログとアプリ通知の対象になり、Web 通知は対象外。既存の Web 通知は日時で元の入力を照合するため、同時刻の別の入力や時差表記で対象が曖昧なときは予約を保留する。公開前に画面の説明と照合し、送信前の最終確認より後の変更と、削除後に既存の感情ログをどう扱うかを検証する。

<a id="rollback-20261216"></a>

### 旧版へ戻す前の条件

**新しい受付を閉じ、新旧のワーカーを同時に動かさない。** 定時処理と旧 API 内の処理も含めて停止を確認し、決済通知の受信経路を確保する。旧 API は新しい送信番号を無視する。旧ワーカーは途中で止まった通知を再取得できる。先に新 API を用意し、旧ワーカーを止めてから新形式の通知を登録する。Web で送信番号を使うのは API の対応後にする。

| 確認した場面 | 切り戻しに使う判断 |
|---|---|
| [既存の記録が入った DB](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_cutover.py) | 本番 Supabase は日記・会話等の7表に加え、構造分析・通知関連の定義と権限を読み取った。日記・会話・プラン判定10本、分析トリガー関数4本、通知とブロック関連6本の本文の照合値が隔離 DB と一致した。日記や利用者のデータは取得していない。公開関数を作ると匿名・ログイン済みの両方に実行権が付く設定を再現し、追加する17本すべてで両者からの実行を拒否した |
| [従来の履歴](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_stage_scope.py) | 過去の履歴に同じ処理段階が重複している例で、以前の試作は導入に失敗した。新たに対象になった記録だけ重複を防ぎ、過去の入力を再登録しない。本番に重複があるかは調べていない |
| [保存が確定する前後](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_cutover_postgres.py) | PostgreSQL 17.12 で日記の保存中と通知の予約中は切り戻しを中止。確定後も未完了の予約があれば保留する。保存自体を取り消した場合は日記、予約、送信番号が一緒に消える。通知予約を確定した場合と、いったん取り消してから予約した場合のどちらでも、感情ログと Web 通知イベントは各1件、処理依頼は計3件。切替の途中でわざと失敗させた試験では、部分的な変更は残らなかった |
| [回答待ちと削除](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/cutover_fixture.py) | 追加した書込み用関数10本と内部関数の実行権、会話用トリガー6本の動作を一時停止。読取り2本と保存記録を残す。旧版で Plus の問いに回答し、再移行しても同じ履歴を読めた。別の日記を旧版で削除し、元の送信番号で再登録できないことと、関連する分析・もしもルートの削除動作を確認した。分析の参照先は試験に必要な列に限った |
| [旧 API への再送](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_key_rollback.py) | 以前の版では同じ日記が2件になった。[復旧用 API](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/rollback_key_guard.patch) は送信番号付きの再送・新規入力を保存前に止める。復旧中は該当 Web の新しい入力も止まる。送信番号を外してやり直さない |
| [時刻と保存確認](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/web_rollback.mjs) | 時差情報のない履歴を UTC として照合し、東京・ロサンゼルス・UTC で試験。時刻や内容に差がある場合や、同じ候補が複数ある場合は確定扱いしない。入力画面と依存ファイルの型検査を通過。[日次集計の試作](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_submission_time.py) で時差付き入力の日付が前後にずれる問題も修正した |
| [通知の二重送信](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_notification_rollback.py) | 旧版では上限1回の通知も再取得できた。未処理の通知や新形式の成否不明の送信があれば旧ワーカーへの切替を保留。検証では集計だけに対象を限定し、通知処理の自動追加を止めた場合に再取得を防げた。送達の有無は別途照合する |
| [Web 通知の端末別判定](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/web_push_state.sql)・[試験](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_web_push_state.py) | 親の処理が完了でも、端末別に未処理・中断・結果不明・再試行上限・失敗・記録不一致が残れば保留。判定に必要な行が見えない場合も止める。出力は件数と真偽値。通知事業者の受付から端末表示までは判断できない。複数端末の一部の登録と配信履歴が一緒に消えている場合、残る記録だけでは元の配信先すべてを復元できない |

試作は架空のデータ専用。フォロー関係と通知設定の参照先は簡略化した。切り戻し時は、試作で追加した関数のうち15本の処理を止め、保存済みの記録を読める2本を残す。実際の DB 全体の複製、実通信、クラウド間の切替は行っていない。旧版への切り戻しは、保存先の DB を維持して実行するプログラムを戻すことを指す。旧処理を動かす場所も、日記を扱える条件を満たす必要がある。

### 動作環境と運用の確認

- **4処理の起動**　API・ワーカー・通知配信・日次集計は稼働中の版に合わせ、ローカルの依存ライブラリを各70、66、50、56個に絞って起動入口を確認した。切り戻し用 API も70個の依存で起動確認した。通常の起動コマンドを試作から外し、誤配備を防いだ。
- **[常駐ワーカー](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_initial_worker_loop.py)**　既存の集計、初回応答、入力後処理の停止を連動。処理中の猶予は仮に7秒。停止通知は登録した関数の呼出しで模擬した。処理時間、同時負荷、実際の強制停止を確認する。API から移すキュー設定、観測モード、集計ごとの有効化・待機時間、日次のタイムゾーンと集計用 ID、通知の配信設定を照合する。
- **[Web の配信元](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_cors_candidate.py)**　許可した HTTPS 配信元で送信番号と既存機能のヘッダーを確認した。候補の API は設定漏れ・ワイルドカード・不正な一覧では配信元情報付きの通信を拒否する。配信元情報のない通信用の認証・署名検証は別途必要。
- **[DB の競合](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_claim_prepared.py)**　PostgreSQL 17.12 で未確定の取引を残し、別のプロセスから初回取得、期限切れ後の再取得、送信開始時のロック、確定・取消を確認した。API とワーカーの引継ぎは同じ試験用 DB に順番に接続。独立した2接続の同時取得は上記の GitHub 試験で別途確認した。
- **[ログ](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_submit_logging.py)・[定時処理](https://github.com/MassyuRed/mashos-api/blob/bd657869f0117a193fbdaf8afeb118c361a4b7ab/ops/cloud_run/tests/test_cron_candidate.py)**　日記のファイル追記、代替保存を止め、保存失敗・読出し再試行・件数取得失敗のログを比較。配信設定を取得できない場合は保留し、送信後の記録失敗を識別。日次・週次・月次の失敗を検出。クラウド側の記録と実通知は未確認。

### 判断を進める順番

1. **手元の準備**　上記6項目の隔離試験まで完了。通知の実送信・設定移管、旧更新処理の廃止、実環境の権限と実機での確認、期限の確定は本番への適用前に行う。隔離 SQL は本番に適用しない。
2. **東京で行う試験**　[検証用 PostgreSQL を使ったサーバー交換、再起動と切り戻し](#tokyo-recovery)まで完了。[日次集計の保存・再読と、通知の送信結果が不明な場合の照合](#tokyo-durable)も東京で架空データを使って確認した。[担当交替と後続分析の重複抑止](#tokyo-failover)は GitHub で確認し、東京での検証を待つ。実通知の照合と未着の扱い、常駐ワーカーの自動交替、実環境に近い連携も残る。実際の接続先、試験専用権限と費用を事前に確認する。本人認証や追加費用が必要になる前に Mash に伝える。
3. **本番切替**　[照会](#inquiry)への回答を含む取扱条件、第6・7節の試験、初回 Web 配布物、外部通知先、復旧先を確認してから判断する。iOS・Android の接続は各版の初回公開前に確認する。

[Cloud Run の終了猶予](https://docs.cloud.google.com/run/docs/container-contract)は10秒。処理の途中で停止しても入力や返事を失わないことを試す。[常駐ワーカー](https://docs.cloud.google.com/run/docs/deploy-worker-pools)で計画停止時の猶予が足りなければ、ワーカーのみを [Compute Engine](https://docs.cloud.google.com/compute/docs/instances/graceful-shutdown-overview) に移す案も比較する。突発停止への備えはどちらでも必要。Google Cloud 内の代替構成でも必須条件が満たせず、Render がその条件と契約条件を満たすと確認できた場合に、Render の継続が必要と判断する。
