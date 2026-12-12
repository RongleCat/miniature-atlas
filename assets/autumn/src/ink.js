(()=>{
 const symbols={
 tour:'M12 2a10 10 0 1 1-.1 0M16.5 7.5L14 14l-6.5 2.5L10 10Z M10.3 10.3L14 14',
 upper:'M2 15l6-11 5 8 3-5 6 9M6 8l2 2 2-2M3 19c4-1 7-3 11-2s4 3 7 2M5 22h14',
 center:'M2 7h20M2 10h20M4 4v4M9 4v4M15 4v4M20 4v4M3 10v9h3c0-9 12-9 12 0h3v-9M7 21q2-2 5-1t5 0',
 lower:'M3 12V9l6-6 6 6v4M2 10l7-7 7 7M7 13V9h4v4M17 11l3-7 3 7h-6M20 11v3M2 16q3-1 5 0t5 0 5 0 5 0M3 20q2-1 5 0t5 0 5 0 4 0',
 mute:'M11 4L6 9H3v6h3l5 5zM16 9l6 6M22 9l-6 6',
 volume:'M10 4L5 9H2v6h3l5 5zM14 8q4 4 0 8M17.5 4.8q7.3 7.2 0 14.4',
 wind:'M2 8h11a3 3 0 1 0-3-3M4 12h15a3 3 0 1 0-2.5-4.7M2 16h10a3 3 0 1 1-2.9 3.4',
 rain:'M5 14a4.3 4.3 0 0 1 .4-8.4 6.1 6.1 0 0 1 11.4 1.2A3.8 3.8 0 1 1 19 14ZM7 16l-2 4M12 16l-2.7 5.5M17 16l-2 4',
 moon:'M20.5 15.1A9 9 0 0 1 9 3.5a9.2 9.2 0 1 0 11.5 11.6ZM18 2l.8 2.8L21 6l-2.2.7L18 10l-.8-3.3L15 6l2.2-1.2Z',
 sun:'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 lens:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.62 12l-2.31 4H9.69l-2.31-4 2.31-4h4.62zm-2.31-4L11 2.25M16.62 12l3.3-5.72M14.31 16h6.63M9.69 16L13 21.75M7.38 12l-3.3 5.72M9.69 8H3.06',
 pause:'M8 5v14M16 5v14M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 play:'M9.5 6.8l8 5.2-8 5.2zM22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 full:'M3 9V4h6M15 4h6v5M3 15v5h6M21 15v5h-6',
 shrink:'M9 3v6H3M21 9h-6V3M3 15h6v6M15 21v-6h6',
 notes:'M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15M5 9l4 1M5 12l4 1M15 10l4-1M15 13l4-1',
 move:'M8 5l4-4 4 4M12 2v19M8 18l4 4 4-4M4 9v6M20 9v6',
 close:'M5 5l14 14M19 5L5 19',
 fox:'M4 11L3 3l6 4c2-1 4-1 6 0l6-4-1 8 2 4-5 2-5 4-5-4-5-2 2-4M3 14q5-2 9 6 4-8 9-6M7 11l1 1M17 11l-1 1M11 17h2',
 falls:'M2 5q4-2 9-1t9 0M4 9h3l-2 6M12 6v5M16 8l2 7M2 19q3-4 6-2 3-5 7 0 4-3 7 2M4 21h16',
 bell:'M12 2v2M5 14q2-2 2-6a5 5 0 0 1 10 0q0 4 2 6zM10 16q2 2 4 0M12 18l1 4M3 7v4M21 7v4',
 bird:'M3 12l3-2q2-5 6-1L22 3q-1 6-4 9l3 6-6-2Q7 21 6 12ZM9 10h.1M10 17v3M13 17v3',
 boat:'M2 12l11 3 9-4-6 8H8zM8 12l4-8 4 9M3 21q2-1 5 0t5 0 5 0 4 0',
 butterfly:'M12 11Q4 0 2 6q-1 6 5 7-5 3-2 6 4 3 7-5 3 8 7 5 3-3-2-6 6-1 5-7-2-6-10 5ZM12 11l-2-8M12 11l2-8',
 train:'M4 18V7h6v6h9l2 2v3ZM3 6h8M14 12V8h4v4M14 5q0-2 2-2h5M9 19a2 2 0 1 1-4 0M19 19a2 2 0 1 1-4 0M2 22h20',
 station:'M4 10v9h16v-9M2 10l5-6h10l5 6zM2 22h20M9 19v-6h6v6M12 4V2',
 fish:'M3 12C6 6 13 5 17 10l5-3v10l-5-3c-4 5-11 4-14-2ZM8 11h.2M11 8q3 4 0 8M10 5l5-2M12 19l3 2',
 home:'M4 11v9h16v-9M2 12l10-9 10 9M17 6V3h3v6M9 20v-7h6v7',
 pumpkin:'M12 7q-11-4-10 6t10 7q10 3 10-7T12 7ZM12 7c-6-2-6 13 0 13s6-15 0-13V3L9 2',
 lotus:'M12 16Q5 13 12 3q7 10 0 13ZM9 10L3 8q0 9 9 10 9-1 9-10l-6 2M3 21q2-1 5 0t5 0 5 0 4 0'
 };
 window.glyph=(i)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="'+symbols[i]+'"/></svg>';
 document.querySelectorAll('.sprig').forEach(e=>e.innerHTML='<svg viewBox="0 0 70 30" aria-hidden="true"><path d="M4 20 Q29 19 57 11 M28 17L19 10 M40 15L35 9 M31 17L27 21 M50 13L46 19" fill="none" stroke="currentColor"/><path d="M22 13 Q12 14 10 6 Q21 7 22 13M37 12Q28 10 28 3Q36 4 37 12M29 19 Q20 18 17 25Q27 26 29 19M47 17Q39 17 37 25Q46 24 47 17" fill="#bd7139"/><circle cx="53" cy="12" r="2.4" fill="#b23d22"/><circle cx="58" cy="10" r="1.8" fill="#d98126"/></svg>');
 function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
 // A fixed deckled paper aperture. No per-frame pixel work.
 window.paper=(w,h)=>{
  const rnd=random(620),el=document.getElementById('page'),vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
  el.width=vw;el.height=vh;
  const g=el.getContext('2d');
  const square=document.createElement('canvas');square.width=square.height=296;
  const ctx=square.getContext('2d'),tex=ctx.createImageData(296,296);
  for(let i=0;i<tex.data.length;i+=4){let v=rnd()>.54?55:255;
   tex.data[i]=v;tex.data[i+1]=v*.93;tex.data[i+2]=v*.81;tex.data[i+3]=rnd()*11
  }ctx.putImageData(tex,0,0);g.fillStyle=g.createPattern(square,'repeat');g.fillRect(0,0,vw,vh);
  for(let n=0;n<vw*vh/3200;n++){
    let x=rnd()*vw,y=rnd()*vh;g.strokeStyle='rgba(146,99,52,'+(.025+.13*rnd())+')';
    g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd()*4-2,y+rnd()*5-2.5);g.stroke()
  }
  const frame=document.createElement('canvas'),cw=frame.width=Math.round(w*1.35),ch=frame.height=Math.round(h*1.35);
  const fg=frame.getContext('2d'),di=fg.createImageData(cw,ch),m=di.data;
  const q=Math.min(1,cw/890),sx=new Float32Array(cw),sy=new Float32Array(ch);
  for(let i=0;i<cw;i++)sx[i]=Math.sin(i/13)*1.4+Math.sin(i/4)*.67+Math.sin(i/38)*2+Math.sin(i/121)*1.6;
  for(let i=0;i<ch;i++)sy[i]=Math.sin(i/8)*1.1+Math.sin(i/3)*.5+Math.sin(i/37)*2.5+Math.sin(i/110)*1.8;
  for(let y=0;y<ch;y++){const dy=Math.min(y,ch-1-y);
   for(let x=0;x<cw;x++){
    const i=(y*cw+x)*4,dx=Math.min(x,cw-1-x);
    if(dx>60&&dy>60){m[i+3]=255;continue}
    const r=44*q,dist=dx<r&&dy<r?r-Math.hypot(r-dx,r-dy):Math.min(dx,dy);
    const tooth=(dx<dy?sy[y]*(x<cw/2?1:-1):sx[x]*(y<ch/2?1:-1));
    m[i+3]=255*((dist/q+tooth+5.5*rnd()-9.8)/4.6);
   }}
  fg.putImageData(di,0,0);
  const land=document.getElementById('land');land.style.maskImage='url('+frame.toDataURL()+')';land.style.webkitMaskImage=land.style.maskImage;
 };
})();
