// Self-contained lens test. Source photographs stay inside the browser.
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const board=$('board'),layer=document.createElement('canvas'),art=layer.getContext('2d',{alpha:false});
 let out=$('view'),draw,frame,source,sky,rect;
 let pause=matchMedia('(prefers-reduced-motion: reduce)').matches,original=false,dirty=true,version=0;
 const value=id=>+$(id).value,mark=()=>{dirty=true};
 const ranges=[...document.querySelectorAll('input[type=range]')];
 function settings(){
   for(const r of ranges)r.previousElementSibling.value=r.value+(r.id==='tilt'?'°':r.id==='speed'?' 倍':'%');
   $('pause').setAttribute('aria-pressed',String(pause));
   $('pause').textContent=pause?'继续飘动':'暂停飘动';
   $('compare').setAttribute('aria-pressed',String(original));
   $('compare').textContent=original?'返回效果':'查看原图';
   mark()
 }
 // Render a single opaque image through the exact same post process as the valley.
 function pipeline(){
  let gl=out.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true});
  if(gl)try{
   const compile=(kind,src)=>{
    let s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
   };
   const triangle=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,triangle);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(0);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   const opt=createLens(gl,0,triangle,compile);
   draw=plane=>{opt.begin();opt.finish(layer,plane)};
   return
  }catch(e){
    const spare=out.cloneNode(false);out.replaceWith(spare);out=spare;
    console.warn('正在使用平面画布',e)
  }
  const g=out.getContext('2d'),lens=createCanvasLens();
  draw=plane=>lens(g,layer,plane)
 }
 pipeline();
 board.addEventListener('webglcontextlost',e=>e.preventDefault(),true);
 board.addEventListener('webglcontextrestored',()=>{pipeline();mark()},true);
 function size(){
   if(!rect)return;
   const w=rect[2],h=rect[3],ratio=Math.min(board.clientWidth/w,board.clientHeight/h);
   out.style.width=w*ratio+'px';out.style.height=h*ratio+'px'
 }
 new ResizeObserver(size).observe(board);
 function choose(image,example){
   source=image;
   rect=example?[0,802,1530,1035]:[0,0,image.naturalWidth,image.naturalHeight];
   const w=rect[2],h=rect[3],s=Math.min(1,2400/Math.max(w,h),Math.sqrt(3100000/(w*h)));
   out.width=layer.width=Math.max(1,Math.round(w*s));out.height=layer.height=Math.max(1,Math.round(h*s));
   board.classList.toggle('portrait',w<h);size();
   const layout=[[742,296,310,11,.1,.88,0],[126,1380,310,14,.14,.82,1],[10,515,241,7,.08,.62,2],[940,1600,242,8,.087,.64,2]];
   sky=new CloudDrift(1000,1000*h/w,layout);
   original=false;settings()
 }
 const slope=()=>Math.tan(value('tilt')*Math.PI/180)*out.width/out.height;
 function render(){
   if(!source)return;
   const s=layer.width/1000,h=layer.height/s;
   art.setTransform(1,0,0,1,0,0);art.fillStyle='#f6f1df';art.fillRect(0,0,layer.width,layer.height);
   art.drawImage(source,...rect,0,0,layer.width,layer.height);
   if(!original&&value('cloud')){
     art.save();art.scale(s,s);art.globalAlpha=value('cloud')*.01;
     sky.shade(art,0,h);sky.draw(art,0,h);art.restore()
   }
   draw({y:value('focus')*.01,tilt:slope(),band:value('band')*.005,amount:original?0:value('blur')*.01});dirty=false
 }
 let last=0;
 function tick(now){
   frame=requestAnimationFrame(tick);
   const dt=Math.min(.05,(now-last)*.001);last=now;
   if(document.hidden||!source)return;
   if(!pause&&!original&&value('cloud')&&value('speed')&&dt>0){sky.update(dt*value('speed'));dirty=true}
   if(dirty)render()
 }
 for(const r of ranges)r.oninput=()=>{original=false;settings()};
 $('reset').onclick=()=>{for(const r of ranges)r.value=r.defaultValue;original=false;settings()};
 $('pause').onclick=()=>{pause=!pause;settings()};
 $('compare').onclick=()=>{original=!original;settings()};
 $('save').onclick=()=>{
   if(!source)return;
   render();out.toBlob(blob=>{
    if(!blob){$('msg').textContent='画面未能保存，请换用较小的图片。';return}
    const link=document.createElement('a'),url=URL.createObjectURL(blob);
    link.href=url;link.download='微缩取景.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
   })
 };
 let holding=null;
 function aim(e){
   const b=out.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
   $('focus').value=Math.round(100*(y-(x-.5)*slope()));
   original=false;settings()
 }
 board.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||e.target!==out||!source)return;
   holding=e.pointerId;board.setPointerCapture(holding);aim(e)
 };
 board.onpointermove=e=>{if(e.pointerId===holding)aim(e)};
 board.onlostpointercapture=()=>holding=null;
 const load=async(file=null)=>{
   const token=++version;
   let url;
   try{
     if(file&&!/^image\/(?:jpeg|png|webp|avif)$/.test(file.type))throw Error('format');
     const img=new Image();
     img.src=file?(url=URL.createObjectURL(file)):'__PICTURE__';
     await img.decode();if(version!==token)return;
     choose(img,!file);
     if(file)$('msg').textContent='已载入本地图片。轻点画面对焦，可保存 '+out.width+' × '+out.height+' 的 PNG。'
   }catch(err){if(token===version)$('msg').textContent='暂时无法读取这张图片，请换用 JPG、PNG、WebP 或 AVIF 文件。'}
   finally{if(url)URL.revokeObjectURL(url)}
 };
 $('open').onclick=()=>$('file').click();
 $('file').onchange=()=>{const f=$('file').files[0];if(f)load(f);$('file').value=''};
 window.ondragover=e=>{e.preventDefault();board.classList.add('drag')};
 window.ondragleave=e=>{if(!e.relatedTarget)board.classList.remove('drag')};
 window.ondrop=e=>{e.preventDefault();board.classList.remove('drag');const f=e.dataTransfer.files[0];if(f)load(f)};
 settings();load();frame=requestAnimationFrame(tick)
})();
