const fs = require('node:fs')
const assert = require('node:assert/strict')
const version = require('./package.json').version
const html = fs.readFileSync('index.html','utf8')
assert.match(version,/^\d+\.\d+\.\d+$/)
assert(html.includes('id="version">v'+version+'</small>'))
for(const file of ['face.png','gallery.png','poster.png','suit.png','organ.wav']){
  assert(html.includes(fs.readFileSync(file,'base64')),file+' differs from the embedded asset')
}
const markup = html.split('<script>BUNDLE')[0].split('<script type="application/octet-stream"')[0]
assert(!/\b(?:src|href)="(?!data:)/i.test(markup),'Unexpected external asset')
console.log('Verified self-contained site v'+version)
