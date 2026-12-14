import fs from 'node:fs';
const origin=new URL(process.argv[2]||'https://invalid.example');
if(origin.protocol!=='https:'||origin.hostname==='invalid.example'||origin.pathname!=='/'||origin.search||origin.hash)throw Error('Supply the verified production HTTPS origin');
const routes=JSON.parse(fs.readFileSync('seo/routes.json','utf8'));
for(const {url} of routes){const file=url==='/'?'index.html':url.slice(1)+'index.html';let s=fs.readFileSync(file,'utf8');s=s.replace(/(<link rel="canonical" href=")[^"]+/g,'$1'+origin.origin+url).replace(/(<meta property="og:url" content=")[^"]+/g,'$1'+origin.origin+url);s=s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(_,raw)=>{const walk=(x)=>Array.isArray(x)?x.map(walk):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,typeof v==='string'&&['@id','url','item','logo','mainEntityOfPage'].includes(k)&&v.startsWith('/')?origin.origin+v:walk(v)])):x;return '<script type="application/ld+json">'+JSON.stringify(walk(JSON.parse(raw)))+'</script>'});fs.writeFileSync(file,s)}
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(r=>'  <url><loc>'+origin.origin+r.url+'</loc></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync('robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin.origin+'/sitemap.xml\n');
