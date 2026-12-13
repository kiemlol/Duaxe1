import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs'
let html=read('dist/index.html','utf8')
const data=(path,type)=>'data:'+type+';base64,'+read('dist'+path).toString('base64')
html=html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,(_,path)=>{
 let css=read('dist'+path,'utf8').replace(/url\(([^)]+)\)/g,(_,p)=>'url('+data(p,p.endsWith('.png')?'image/png':'font/'+p.split('.').pop())+')')
 return '<style>'+css+'</style>'
})
html=html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/,(_,path)=>{
 let js=read('dist'+path,'utf8').replace('/hospital.glb',data('/hospital.glb','model/gltf-binary')).replaceAll('</script','<\\/script')
 return '<script type="module">'+js+'</script>'
})
const licenses=['three','@fontsource/be-vietnam-pro','@fontsource/eb-garamond'].map(p=>read('node_modules/'+p+'/LICENSE','utf8')).join('\n')
mkdirSync('exports',{recursive:true})
writeFileSync('exports/Am-Vien.html',html+'\n<!--'+licenses+'-->')
