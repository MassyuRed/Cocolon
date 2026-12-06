# Cocolon 作業の必読入口

着手前と訂正・追加指示を受けて作業を再開する前に、Mashの最新の指示を10回以上読み直し、項目ごとに限定・保留の適用範囲を確認する。 [指示の再読ルール](https://github.com/MassyuRed/Cocolon/blob/caf09d535860123df8bcaca3a43316f9e03bdf2f/Cocolon_%E5%89%8D%E6%8F%90%E8%B3%87%E6%96%99/work_attitude_rules_for_karen/CURRENT_RULES.md#reread-latest-instructions-ten-times-20261206)

Cocolonの全作業（仕様相談・観測会・AI選定・実装・監査・文書更新を含む）では、まず `Cocolon_前提資料/work_attitude_rules_for_karen/00_read_first.txt` に従い、freshな作業ownerの [全機能・全状態の最新情報](Cocolon_前提資料/00_cocolon_current_product_and_state.md) を毎回先頭からEOFまで読む。着手前に既存資料をすべて確認し、確認できる最初の設計・実装から現在までのアプリの全履歴を原本で照合する。直近1週間や1か月だけの確認は省略に当たる。過去に成立した成果を引き継ぎ、作業後も実際の本文・図・操作で劣化の有無を確かめる。 [全作業での全履歴確認と劣化防止](https://github.com/MassyuRed/Cocolon/blob/e86a3596a5f48d435dd2d3b269b6fd09c552f276/Cocolon_%E5%89%8D%E6%8F%90%E8%B3%87%E6%96%99/work_attitude_rules_for_karen/CURRENT_RULES.md#full-history-regression-prevention-20261129)

作業ごとに最新情報への関連差分を確認し、変化した機能・決定・状態・残件・根拠だけを、当該作業と同じ変更単位で置換更新する。差分なしは既存作業記録／PR説明に理由を一行残す。現在地を履歴追記で膨らませない。

iOSの「ビルド」指示は、署名ビルドからTestFlight内部配布までを含む。既存グループ「Emlis テスト版配布」で対象ビルドの「テスト中」を確認して完了とする。 [iOSビルド・内部配布ルール](Cocolon_前提資料/work_attitude_rules_for_karen/CURRENT_RULES.md#ios-build-and-testflight-internal-distribution)

全体現在地、決定済み方針、設計・コード・稼働・本人端末・商品受入れを区別する。System Contextがstale／未選択でもfresh ownerの原本を直接読む。旧資料や固定snapshotで最新のMash明示決定を取り消さない。08はCycle001専用、07はmilestone履歴。詳細規則は既存ownerに従い、この入口から新しいcheckerや自動writerを作らない。
