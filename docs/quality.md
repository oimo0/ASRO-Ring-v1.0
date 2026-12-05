# 品質と知財（実験版）
## テスト
初期測定（480×480合成画像、JS隔離ランタイム、カメラ・実機ではない）。再現コマンド: node tests/core.mjs && node tests/image.mjs。詳細は initial-results.json。
- rotation: 24/24、誤復号 0、平均 92.2 ms
- perspective: 12/12、誤復号 0、平均 100.5 ms
- blur: 10/10、誤復号 0、平均 101.8 ms
- noise: 10/10、誤復号 0、平均 83 ms
- partial: 10/10、誤復号 0、平均 79.8 ms
- negative: 12/12、誤復号 0、平均 81.2 ms
回転24角度、射影変形12条件、1回3×3平均ぼけ10件、均一加法ノイズ振幅100の10件、黒点6個欠損10件、コード無しノイズ画像12件。負例は単純で誤認率の母集団推定には使えない。マーカー欠損、大きな傾き、複雑背景、低照度、低解像度、実機・印刷、ブラウザ間差、実際のロゴを含む画像は追加検証が必要。合成テストのロゴは円で代用。150件のRS試験は0〜10バイトのランダム誤り。
## 依存とライセンス
Webサイトのランタイム外部依存ゼロ、QR実装やAI不使用。標準Web API使用。GitHub Actionsは公開アクション（checkout/setup-node/configure-pages/upload-pages-artifact/deploy-pages）を利用。公開リポジトリのライセンス付与は所有者の判断待ち。ロゴは提供素材をトレースしたもの。
## 既存特許・先行技術（2026-12-05、予備調査）
- https://patents.google.com/patent/US12229631B2/en — 同心円と点・弧の要素
- https://patents.google.com/patent/WO2024113874A1/en — 複数環のデータビット
- https://patents.google.com/patent/US11275981B2/en — 円形シンボルとアンカーマーク
- https://patents.google.com/patent/US9665816B1/en — 円形機械可読コード
- https://patents.google.com/patent/US7621459B2/en — ロケータリングとデータリング
本実装は外周4点、点の有無、独自フレーミングだが、特許非侵害・新規性・登録可能性は未確認。日本・米国ほか各国のクレーム・法的状態・ファミリーを弁理士に確認し、商用組込み前にFTO調査を行うこと。

CIには実ChromiumでPNG/SVG（実ロゴあり・なし、回転含む）の24件を追加。初期測定表には未実行のブラウザ試験を含めない。

## Motion追加
ChromiumでSVGの実アニメーション時間を24位相に固定し、取得した角度を静止SVGに反映して復号する回帰試験を追加。カメラでの実際の動体ブレやローリングシャッターを再現した試験ではない。
