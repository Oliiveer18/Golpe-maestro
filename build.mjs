// compila el juego en un unico HTML autocontenido: index.html (listo para GitHub Pages)
import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';
const lib=await build({entryPoints:['src/lib.js'],bundle:true,minify:true,format:'iife',logLevel:'warning',write:false});
const head=readFileSync('game/a_head.html','utf8');
const game=['b_core','c_sim','d_render','e_main'].map(f=>readFileSync(`game/${f}.js`,'utf8')).join('\n');
const esc=s=>s.replaceAll('</script','<\\/script');
const out=head+'<script>'+esc(lib.outputFiles[0].text)+'</script>\n<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script>\n<script>'+esc(game)+'</script></body></html>';
writeFileSync('index.html',out);
console.log('Listo: index.html',(out.length/1024|0)+' KB');
