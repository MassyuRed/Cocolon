# Emlis モバイルアプリ

React Native 版の起動ファイルは `index.js` です。画面は `App.js` と各ナビゲーターから開きます。

## 開発環境での起動

1. リポジトリのルートで `npm ci` を実行します。
2. Android または iOS の開発環境を用意し、iOS では必要に応じて `ios` で CocoaPods の依存関係をインストールします。
3. `npm start` で Metro を起動します。
4. 別のターミナルから `npm run android` または `npm run ios` を実行します。

## テスト

`npm test` で画面、購入の復元、表示テーマのテストを実行します。端末用のビルドと配布は別の手順です。
