/* The rectangles are annotated once per photograph, not detected on a visitor's device. */
const fitHeroCopy = (() => {
  const overlap = (a,b,gap=0) => a.left < b.right+gap && a.right > b.left-gap &&
    a.top < b.bottom+gap && a.bottom > b.top-gap;
  const move = (r,x,y) => ({left:r.left+x,right:r.right+x,top:r.top+y,bottom:r.bottom+y});
  const clamp = (n,low,high) => Math.min(high,Math.max(low,n));
  const range = node => {
    const ink = document.createRange();
    ink.selectNodeContents(node);
    return [...ink.getClientRects()];
  };
  const visible = node => node.getClientRects().length && getComputedStyle(node).visibility === 'visible';
  const coordinate = (probe,value,space) => {
    probe.style.top = value.replace(/(-?[\d.]+)%/g,(_,percent)=>`${Number(percent)*space/100}px`);
    return parseFloat(getComputedStyle(probe).top);
  };
  const choices = (base,min,max,extras) =>
    [...new Set([base,min,max,...extras].map(value=>clamp(value,min,max)))];

  return (slide,url) => {
    const name = new URL(url,location.href).pathname.split('/').pop();
    const annotation = heroRegions[name];
    if (!annotation) return;
    const photo = slide.querySelector('picture img');
    const copy = slide.querySelector('.cover-copy');
    slide.style.removeProperty('--hero-photo-position');
    copy.classList.remove('hero-copy-adjusted','hero-copy-compact');
    for (const prop of ['--hero-copy-width','--hero-copy-x','--hero-copy-y']) copy.style.removeProperty(prop);
    if (slide.hidden) slide.setAttribute('data-hero-measure','');
    try {
      const image = photo.getBoundingClientRect();
      const [sourceWidth,sourceHeight,areas] = annotation;
      const scale = Math.max(image.width/sourceWidth,image.height/sourceHeight);
      const w = sourceWidth*scale, h = sourceHeight*scale;
      const free = [image.width-w,image.height-h];
      const selection = getComputedStyle(photo).objectPosition.match(/^(\S+) (.+)$/);
      const probe = document.createElement('i');
      probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
      document.body.append(probe);
      const [baseX,baseY] = selection.slice(1).map((part,i)=>coordinate(probe,part,free[i]));
      probe.remove();
      const controls = document.querySelector('.cover-controls').getBoundingClientRect();
      const navigation = [...document.querySelectorAll('.site-header:not(.scrolled) .masthead .brand,.site-header:not(.scrolled) .menu-toggle,.site-header:not(.scrolled) .header-actions .btn,.site-header:not(.scrolled) #site-nav>ul>li>a')].filter(visible).map(n=>n.getBoundingClientRect());
      const fixed = [controls,...navigation];
      const features = areas.map(([x0,y0,x1,y1])=>({
        left:image.left+x0*w,right:image.left+x1*w,top:image.top+y0*h,bottom:image.top+y1*h,
      }));
      const projected = (x,y) => features.map(f=>move(f,x,y));
      const baseFeatures = projected(baseX,baseY);
      const usable = r => overlap(r,image) && r.right-r.left >= 1 && r.bottom-r.top >= 1;
      const fullyVisible = r => r.left>=image.left-1 && r.right<=image.right+1 && r.top>=image.top-1 && r.bottom<=image.bottom+1;
      const textBoxes = () => [...copy.querySelectorAll('h1,h2,p,a')]
        .flatMap(n=>n.matches('a')?[n.getBoundingClientRect()]:range(n))
        .filter(r=>r.width&&r.height);
      const collides = (rects,face,gap) => rects.some(rect=>face.some(f=>overlap(rect,f,gap)));
      const initial = textBoxes();
      const chromeGap = 6;
      if (!initial.length) return;
      if (!collides(initial,fixed,chromeGap) && !collides([...initial,...fixed],baseFeatures.filter(usable),2)) return;

      const originalVisible = baseFeatures.filter(fullyVisible).length;
      const photoChoices = [];
      const stops = space => [space*.25,space*.5,space*.75];
      const xs = choices(baseX,Math.min(free[0],0),0,stops(free[0]));
      const ys = choices(baseY,Math.min(free[1],0),0,[
        ...stops(free[1]),
        ...features.flatMap(f=>fixed.flatMap(r=>[r.top-f.bottom-3,r.bottom-f.top+3])),
      ]);
      for(const x of xs) for(const y of ys){
        const all = projected(x,y);
        const f = all.filter(usable);
        if(collides(fixed,f,2)) continue;
        const hidden = Math.max(0,originalVisible-all.filter(fullyVisible).length);
        const cost = hidden*150 + Math.abs(x-baseX)*.8 + Math.abs(y-baseY)*.75;
        photoChoices.push({x,y,f,cost});
      }
      photoChoices.sort((a,b)=>a.cost-b.cost);
      let best;
      const margin = image.width<700?16:Math.min(32,image.width*.04);
      const navBottom = Math.max(image.top,...navigation.map(n=>n.bottom))+chromeGap;
      const minY = navBottom;
      const maxY = controls.top-7;
      const widths = [0,Math.min(420,image.width*.38),Math.min(315,image.width*.31),Math.min(250,image.width*.28)];
      for(const width of widths){
        if(width){
          copy.classList.add('hero-copy-compact');
          copy.style.setProperty('--hero-copy-width',width+'px');
        }
        const rects = width?textBoxes():initial;
        const bounds = {
          left:Math.min(...rects.map(r=>r.left)),right:Math.max(...rects.map(r=>r.right)),
          top:Math.min(...rects.map(r=>r.top)),bottom:Math.max(...rects.map(r=>r.bottom)),
        };
        const left = image.left+margin-bounds.left, right=image.right-margin-bounds.right;
        const top = minY-bounds.top, bottom = maxY-bounds.bottom;
        if(left>right||top>bottom) continue;
        for(const crop of photoChoices){
          const cost = crop.cost+(width?36:0);
          if(best && cost>=best.cost) break;
          const xValues=choices(0,left,right,crop.f.flatMap(f=>[f.left-bounds.right-3,f.right-bounds.left+3]));
          for(const x of xValues){
            const aligned=rects.map(r=>move(r,x,0));
            const rowConflicts = crop.f.flatMap(f=>aligned.filter(r=>r.left<f.right+2&&r.right>f.left-2)
              .map(r=>[f.top-r.bottom-3,f.bottom-r.top+3]));
            const yValues=choices(0,top,bottom,rowConflicts.flat());
            for(const y of yValues){
              const total=cost+Math.abs(x)*1.07+Math.abs(y);
              if(best && total>=best.cost) continue;
              const placed=aligned.map(r=>move(r,0,y));
              if(!collides(placed,fixed,chromeGap) && !collides(placed,crop.f,2)){
                best={...crop,dx:x,dy:y,width,cost:total};
              }
            }
          }
        }
      }
      copy.style.removeProperty('--hero-copy-width');
      copy.classList.remove('hero-copy-adjusted','hero-copy-compact');
      if (!best) return;
      if (Math.abs(best.x-baseX)>.1||Math.abs(best.y-baseY)>.1)
        slide.style.setProperty('--hero-photo-position',`${best.x}px ${best.y}px`);
      if(best.width||best.dx||best.dy){
        copy.classList.add('hero-copy-adjusted');
        if(best.width){
          copy.classList.add('hero-copy-compact');
          copy.style.setProperty('--hero-copy-width',best.width+'px');
        }
        copy.style.setProperty('--hero-copy-x',best.dx+'px');
        copy.style.setProperty('--hero-copy-y',best.dy+'px');
      }
    } finally {
      slide.removeAttribute('data-hero-measure');
    }
  };
})();
