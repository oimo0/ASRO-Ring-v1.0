# Room Ring v1.0 (experimental)
ASROが開発する独自の円形コード。QRコード・AI・外部JSライブラリ不使用。中央のRoomロゴは提供画像をベクトル化。
- [技術仕様](docs/spec.md)
- [検証・制約・特許調査](docs/quality.md)
- ローカル: `python3 -m http.server 8000` → http://localhost:8000
- テスト: `node tests/core.mjs && node tests/image.mjs`
- Pages: Settings → Pages → Source: GitHub Actions. ActionsのTest and publish Room Ringを実行。自動テスト通過後のみデプロイ。
- SDK: lib/core.mjs (encode/decode), lib/encoder.mjs (svg/png), lib/scanner.mjs (scanImageData/scanCanvas)。
- 容量57 UTF-8 bytes。コードは秘密情報を保護しない。Room/Platで利用する際はサーバー側の期限付きトークン検証を推奨。
- ソースの公開はライセンス付与を意味しない。ライセンスは所有者の決定待ち。

- Motion: 18秒/周の回転表示、中央ロゴ固定、アニメーションSVG保存、12フレームの自己検証。既存のv1.0復号器を使用。
