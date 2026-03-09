# REDUCTION_TECDEBT_LOG.md

技術的負債の解消作業ログ

---

## 2026-03-08: `apps/backend/dist/` の git 追跡解除

### 背景

`apps/backend/.gitignore` に `/dist` が記載されているにもかかわらず、過去のコミットで `dist/` 配下のビルド成果物がリポジトリに追加されていた。
その結果、ビルド実行のたびにファイルが「変更あり」として検出される状態になっていた。

### 実施内容

```bash
git rm -r --cached apps/backend/dist/
```

インデックスから削除されたファイル（16件）:

- `apps/backend/dist/prisma/seed.d.ts`
- `apps/backend/dist/prisma/seed.js`
- `apps/backend/dist/prisma/seed.js.map`
- `apps/backend/dist/src/app.module.d.ts`
- `apps/backend/dist/src/app.module.js`
- `apps/backend/dist/src/app.module.js.map`
- `apps/backend/dist/src/main.d.ts`
- `apps/backend/dist/src/main.js`
- `apps/backend/dist/src/main.js.map`
- `apps/backend/dist/src/prisma.service.d.ts`
- `apps/backend/dist/src/prisma.service.js`
- `apps/backend/dist/src/prisma.service.js.map`
- `apps/backend/dist/src/utils/geo.d.ts`
- `apps/backend/dist/src/utils/geo.js`
- `apps/backend/dist/src/utils/geo.js.map`
- `apps/backend/dist/tsconfig.build.tsbuildinfo`

### 結果

- ローカルの `dist/` ファイルは残存（削除していない）
- `apps/backend/.gitignore` の `/dist` 設定により、以降は追跡対象外となる
- `git status` でビルド成果物が「変更あり」として表示されなくなった
