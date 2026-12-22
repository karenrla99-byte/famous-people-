/** 앱 전체를 파일 하나(HTML)로 묶는다: npm run preview:html → preview/빛나는-사람들-미리보기.html */
import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'

const out = await build({
  logLevel: 'warn',
  build: { write: false, assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 100_000, rolldownOptions: { output: { codeSplitting: false } } },
})
const files = (Array.isArray(out) ? out[0] : out).output
const js = files.filter((f) => f.type === 'chunk')
if (js.length !== 1) throw new Error(`스크립트가 하나로 묶이지 않았어요 (${js.length}개)`)
const css = files.filter((f) => f.fileName.endsWith('.css')).map((f) => f.source).join('\n')
const icon = Buffer.from(await readFile('public/favicon.svg')).toString('base64')
const html = `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${icon}" />
    <title>빛나는 사람들</title>
    <style>${css}</style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module">${js[0].code.replaceAll('</script', '<\\/script')}</script>
  </body>
</html>
`
await writeFile('preview/빛나는-사람들-미리보기.html', html)
console.log('preview/빛나는-사람들-미리보기.html', `${(html.length / 1e6).toFixed(1)}MB`)
