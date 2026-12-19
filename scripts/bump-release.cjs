// Run before publishing changes to the homepage or its styles and scripts.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const file = path.join(root,'index.html')
const manifest = path.join(root,'release.json')
const { release } = JSON.parse(fs.readFileSync(manifest,'utf8'))
const next = release + 1
const html = fs.readFileSync(file,'utf8')
if (!html.includes('const release = '+release+';')) throw Error('Release mismatch')
fs.writeFileSync(file, html.replace('const release = '+release+';', 'const release = '+next+';')
  .replace(/(assets\/(?:type|final|mobile|motion|project-transition|cursor)\.css|scripts\/(?:final|project-transition|cursor)\.js)\?r=\d+/g, '$1?r='+next))
fs.writeFileSync(manifest, JSON.stringify({release:next})+'\n')
