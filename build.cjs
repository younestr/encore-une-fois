const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('index.html',fs.readFileSync('layout.html','utf8').replace('GAME_VERSION',require('./package.json').version).replace('POSTER_ART',fs.readFileSync('poster.png','base64')).replace('SUIT',fs.readFileSync('suit.png','base64')).replace('FACE',fs.readFileSync('face.png','base64')).replace('GALLERY',fs.readFileSync('gallery.png','base64')).replace('ORGAN',fs.readFileSync('organ.wav','base64')).replace('BUNDLE',()=>js))
