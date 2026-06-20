# RevelConnect — Demo

インターネット回線を使ったブラウザ通話サービスの **UIデモ**です。
[QlickLinQ](https://qlicklinq.languageone.qac.jp/language1/) のような「ブラウザの発信ボタンからオペレーターへつながる」体験を、[株式会社Revelknack](https://revelknack.com/) のブランドイメージ（シアン／アクアブルー）で再現しています。

> ⚠️ これはデモです。実際の電話発信・VoIP通信は行いません。発信〜通話〜切断の **画面遷移と挙動のみ** を再現しています。

## 特長

- **発信 → 呼出中 → 通話中 → 切断** の疑似ステートマシン（通話時間カウンター付き）
- 呼出音・接続音は Web Audio API で生成（音声ファイル不要）
- ミュート／キーパッドのUI、利用環境・注意事項モーダル
- 東京・大阪の電話お問合せ、関連リンク
- Revelknack ブランド準拠（`Exo 2` + `Noto Sans JP`、`#0096C7` 系グラデーション）
- レスポンシブ対応・`prefers-reduced-motion` 配慮

## 技術スタック

- 静的 **HTML / CSS / JavaScript**（ビルド不要・依存ゼロ）

## 動かし方

ローカルでファイルを開くだけで動作します。

```bash
# どちらでもOK
# 1) ファイルを直接ブラウザで開く
#    index.html をダブルクリック

# 2) 簡易サーバーで開く（推奨：Web Audioが安定）
python -m http.server 8000
# → http://localhost:8000
```

## GitHub Pages での公開

1. このリポジトリを GitHub に push
2. Settings → Pages → Branch を `main` / `(root)` に設定
3. 数分後に `https://<user>.github.io/revelconnect-demo/` で公開

## ファイル構成

```
revelconnect-demo/
├── index.html   # 画面構造
├── styles.css   # ブランドスタイル
├── app.js       # 通話デモのロジック
└── README.md
```

## ブランドカラー

| 用途 | 色 |
| --- | --- |
| Primary | `#0096C7` |
| Light | `#48CAE4` / `#ADE8F4` |
| Dark (Ink) | `#023E58` / `#011E30` |

---

Powered by [株式会社Revelknack](https://revelknack.com/)
