# EndlessRunner — Web Edition

Canvas + ES modules で動く 2D エンドレスランナーです。
GitHub Pages に **PR マージごとに自動デプロイ**されます（`.github/workflows/pages.yml`）。

## 遊び方
- タップ / クリック / Space：ジャンプ
- R：リスタート

## 開発
```bash
node --check src/*.js
node --test tests/*.test.js
python3 -m http.server 8000   # http://localhost:8000
```
