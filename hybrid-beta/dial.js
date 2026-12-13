  function windSvg() {
    const label=(x,y,n,size=5.8)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#ecf4f8" font-family="system-ui" font-weight="650" font-size="${size}">${n}</text>`
    let s='<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" rx="6" fill="#07151e"/>'
    for(const [a,b,color] of [[-60,-25,'#d33e46'],[25,60,'#2cb477']])
      s+=`<path d="${arc(50,50,43,a,b)}" stroke="${color}" stroke-width="6" fill="none"/>`
    for(let a=-180;a<180;a+=5){
      const big=a%30===0,[x,y]=pol(50,50,big?37:a%10===0?40:43,a),[u,v]=pol(50,50,46,a)
      s+=`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="#e8f4fa" stroke-width="${big?1.35:.55}"/>`
      if(big){const [tx,ty]=pol(50,50,31,a);s+=label(tx,ty+2,Math.abs(a))}
    }
    s+='<path d="M50 25 Q55 34 54 46 H46 Q45 34 50 25Z" fill="none" stroke="#688594" stroke-width=".8"/>'
    s+='<rect x="34" y="55" width="32" height="13" rx="1.8" fill="#c6d5bd"/>'
    s+='<text class="wLcd" x="50" y="64" fill="#101819" font-size="9" font-weight="700" text-anchor="middle" font-family="monospace">--.-</text><text class="wUnit" x="64" y="67" font-size="2.8" text-anchor="end">KTS</text>'
    s+='<text class="wMode" x="50" y="74" fill="#ffc365" font-size="4.3" font-weight="750" text-anchor="middle" font-family="system-ui">TRUE</text>'
    return s+'<g class="wNeedle"><path d="M48.4 48 L50 4 L51.6 48Z" fill="#ffb952"/></g><circle cx="50" cy="50" r="3.3" fill="#32495b" stroke="#a9bfce" stroke-width=".7"/></svg>'
  }
