# Emlis 初版 ストア申告と画面の確認項目

配布候補のアプリ、公開文書、運用を照合して、提出画面に入力する申告を確定します。コードの照合はログイン画面を作り直した `2c975c4` とiOSのマニフェストを追記した `c73252f`、購入通知を検証するAPI `42592e3` を基準にしています。

## データの申告候補

| 確認できた処理 | Apple App Privacy の入力候補 | Google Play Data Safety の入力候補 |
| --- | --- | --- |
| 登録メール、アカウントID、表示名、共有IDをSupabaseとプロフィールに保存する | メールアドレス、ユーザーID。アプリの機能に使用し、アカウントに紐づく。表示名はスクリーンネームとして照合する | メールアドレス、ユーザーID。アカウント管理・アプリの機能 |
| 選んだ感情・強さ、思考・行動・回答を保存し、本人の履歴を応答・分析・Pieceの処理に使う | その他のユーザーコンテンツ。アプリの機能とパーソナライズに使用し、アカウントに紐づく | その他のユーザー作成コンテンツ。アプリの機能とパーソナライズ |
| フォロー・公開設定・投稿・共鳴・既読・利用枠をアカウントに紐づけて保存する | 製品の操作。アプリの機能に使用し、アカウントに紐づく | アプリでの操作。アプリの機能 |
| 通知登録時、Firebaseのトークン、OS、更新時刻を本人のプロフィールへ送る。感情通知の送信時は送信者の表示名と選んだ感情、受信者のアカウントIDと通知用トークンを配信に使う | デバイスID。アプリの機能に使用し、アカウントに紐づく。Firebase SDK自身の収集は別途集計する | デバイスまたはその他のID。アプリの機能。通知の選択状態とSDKの自動初期化を確認して必須・任意を確定する |
| Plusの購入・復元で商品ID、ストアの取引参照情報、プランをサーバーに送り、本人の利用権を更新する | 購入履歴。アプリの機能に使用し、アカウントに紐づく | 購入履歴。アプリの機能。ストアに入力する支払情報と、アプリが受け取る検証情報を区別する |
| Pieceを端末上で描画して写真ライブラリに保存できる。書き出し時は照合情報を送る場合がある | 画像本体の収集は、書き出し照合情報とは別に最終候補で確認する | 端末内の処理、外部共有の操作、サーバーへの書き出し照合情報を別々に確認する |
| サポートメール、サーバーログ、バックアップ、外部処理先 | サポートと診断情報の収集範囲、委託先の取扱い、保持・消去手順を確定する | 同じ項目に加え、収集・共有・転送中の暗号化・削除依頼が、配布するアプリ全体でどうなっているかを確定する |

フォロワーに公開する操作と、外部のサービス事業者へデータを送る処理は区別します。Google Playの共有の回答は、処理の委託、利用者が始める公開、事業者独自の利用の有無を照合して確定します。感情の選択と自由記述は確認済みの収集対象です。健康情報の分類、SDKによる診断情報の収集、広告・トラッキングに該当する追加の利用は、アプリとSDKの設定・実際の送信・外部処理先の取扱いから判定します。

Appleは、アプリ自身が収集するデータ種別をプライバシーマニフェストに記載し、SDK自身の収集にはSDK側のマニフェストを使います。`c73252f` の `ios/tempCocolon/PrivacyInfo.xcprivacy` に、確認済みのアプリ自身の収集6種別を記載しました。配布候補のXcodeプライバシーレポートとApp Store Connectの申告を照合します。 [Appleのデータ種別](https://developer.apple.com/documentation/bundleresources/app-privacy-configuration/nsprivacycollecteddatatypes/nsprivacycollecteddatatype) · [Appleの記載方法](https://developer.apple.com/documentation/technotes/tn3184-adding-data-collection-details-to-your-privacy-manifest) · [FirebaseのiOSでの収集](https://firebase.google.com/docs/ios/app-store-data-collection)

## ストアとアプリ内の画面

| 画面 | 照合する内容 |
| --- | --- |
| App Store ConnectのApp Privacy | 公開プライバシーポリシー、収集の有無、用途、本人との紐づき、トラッキング。SDKのプライバシーマニフェストと申告を照合 |
| App Store Connectのバージョン・審査情報 | サポートURL、説明・検索語、現行端末の画像、年齢区分、非公開の審査連絡先。サインイン済みの機能へ進める期限切れのない審査専用の架空アカウントと操作手順 |
| Play Consoleのアプリのコンテンツ | プライバシーポリシー、Data Safetyの収集・共有・保護・削除、アカウント削除を受け付ける公開URL、アプリへのアクセス手順。コンテンツ評価・対象ユーザー・広告・健康アプリの既存申告を照合 |
| Play Consoleのメイン掲載情報 | アプリ名と説明、連絡先、512×512のアイコン、1024×500のフィーチャーグラフィック、実画面2枚以上。掲載文と撮影順は掲載文案に記載 |
| アプリの登録・生成 | 規約とプライバシーポリシーを登録前に表示。投稿前に規約への同意が成立する経路と記録を確認。外部処理先に個人データを送る場合の説明と同意は、送信前に対象・目的・処理先が伝わる画面で確認 |
| アプリの応答・投稿・設定 | 生成内容と投稿をアプリ内で通報し、必要に応じて利用者をブロックできる導線と、運営への到達を確認。設定の公開文書リンクとアカウント削除、アプリ外の削除申請が通常の利用者から届くことを確認 |

本番の購読設定が返す規約・プライバシーポリシー・サポートは現行のNotion 3ページです。匿名でのHTTP応答は3件とも200で、見出し・本文・連絡先は端末のブラウザで表示を確認します。アプリ外の削除申請には `https://emlis.app/account-deletion` を使います。日本語・英語の本文、申請窓口、ホームからのリンクをログアウト状態で確認済みです。

## 審査担当者に渡す操作案内

Emlisは、感情を選び、日々の出来事を自分の言葉で記録するアプリです。審査用アカウントのメールアドレス・パスワードは非公開のアクセス欄をご確認ください。

1. ログイン後、ホームで感情を選び、思ったこと・したことを入力します。「この内容でOK」で記録を送り、EmlisAIの応答を確認できます。
2. 「分析」から「こころグラフ」を開くと、記録した感情を振り返れます。
3. 記録の応答からPieceを作成し、非公開で保存できます。「ピース」→「自分のピースを開く」から、保存したPieceを確認できます。
4. 「設定」の下部に利用規約、プライバシーポリシー、サポートがあります。「設定」→「その他」にはパスワード変更とアカウント削除があります。

審査用の架空アカウントはメール認証を済ませ、両OSの候補でログインと上の操作を確認してから、ログイン情報を各ストアの非公開欄に入力します。退会の実行は別の架空アカウントで確認します。Plusの審査経路は有料機能・復元・失効の実確認後に追記します。 [Appleの審査用アクセス要件](https://developer.apple.com/app-store/review/guidelines/)

## 照合に使った資料

- Emlisの認証・Piece・通知の実装。 [アプリ `2c975c4`](https://github.com/MassyuRed/Cocolon/commit/2c975c465089fd25e5c2629103bd261a9cdfd744)
- 現行の削除実装とWeb候補。 [削除API](https://github.com/MassyuRed/mashos-api/blob/42592e3176f983d3331253efc92aab16c71c5e62/ai/services/ai_inference/account_delete_service.py) · [本番の退会案内](https://emlis.app/account-deletion)
- Appleの申告・審査要件。 [App Privacy](https://developer.apple.com/app-store/app-privacy-details/) · [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) · [プラットフォームバージョン情報](https://developer.apple.com/jp/help/app-store-connect/reference/app-information/platform-version-information)
- Google Playの申告・審査要件。 [Data Safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=ja) · [アカウント削除](https://support.google.com/googleplay/android-developer/answer/13327111?hl=ja) · [ユーザーデータ](https://support.google.com/googleplay/android-developer/answer/10144311?hl=ja) · [生成AI](https://support.google.com/googleplay/android-developer/answer/13985936?hl=ja) · [ユーザー投稿](https://support.google.com/googleplay/android-developer/answer/9876937?hl=ja)
- Google Playの健康アプリ申告は、健康機能がない場合も対象です。掲載文・アプリが扱うデータ・提供する機能を申告区分に照合します。 [健康アプリの申告](https://support.google.com/googleplay/android-developer/answer/14738291?hl=ja)
