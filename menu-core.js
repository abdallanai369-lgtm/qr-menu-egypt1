/* QR Menu Egypt: encode/decode a menu into a URL-safe string (no server). */
(function(g){
function b64u(bytes){var s="";for(var i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function unb64u(t){t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";var s=atob(t),b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b}
async function pipe(bytes,stream){var w=stream.writable.getWriter();w.write(bytes);w.close();return new Uint8Array(await new Response(stream.readable).arrayBuffer())}
var HAS=typeof CompressionStream==="function"&&typeof DecompressionStream==="function";
g.MenuCore={
 clean:function(m){
  var t=function(v,n){return String(v==null?"":v).replace(/[\u0000-\u001f]/g," ").trim().slice(0,n)};
  var out={n:t(m.n,60),w:String(m.w||"").replace(/\D/g,"").slice(0,15),c:t(m.c,10)||"ج.م",g:[]};
  (m.g||[]).slice(0,30).forEach(function(c){
   var items=(c.i||[]).slice(0,80).map(function(i){return [t(i[0],70),t(i[1],12),t(i[2],140)]}).filter(function(i){return i[0]});
   if(items.length||t(c.t,40))out.g.push({t:t(c.t,40)||"المنيو",i:items});
  });
  return out;
 },
 encode:async function(m){
  var raw=new TextEncoder().encode(JSON.stringify(m));
  if(HAS){try{var z=await pipe(raw,new CompressionStream("deflate-raw"));if(z.length<raw.length)return "1"+b64u(z)}catch(e){}}
  return "0"+b64u(raw);
 },
 decode:async function(s){
  if(!s||!/^[01][A-Za-z0-9_-]+$/.test(s))throw new Error("bad");
  var bytes=unb64u(s.slice(1));
  if(s[0]==="1"){if(!HAS)throw new Error("nocompress");bytes=await pipe(bytes,new DecompressionStream("deflate-raw"))}
  var m=JSON.parse(new TextDecoder().decode(bytes));
  return g.MenuCore.clean(m);
 },
 esc:function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})},
 normWa:function(v){var d=String(v||"").replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(/\D/g,"");if(/^0?1[0125]\d{8}$/.test(d))return "20"+d.replace(/^0/,"");if(/^201[0125]\d{8}$/.test(d))return d;return ""}
};
})(window);
