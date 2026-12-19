(() => {
  const enabled = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
  if (!enabled.matches) return
  const ring = document.createElement('div')
  const dot = document.createElement('div')
  ring.className = 'custom-cursor'
  dot.className = 'custom-cursor-dot'
  ring.innerHTML = '<span class="cursor-view-label">View<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M1 11 11 1M2 1h9v9"/></svg></span>'
  for (const el of [ring,dot]) {
    el.setAttribute('aria-hidden','true')
    el.style.display = 'none'
    document.body.append(el)
  }
  const work = document.querySelector('iframe#work')
  let x, y, tx, ty, frame, visible=false, preview=false
  function follow(){
    const speed = preview ? .30 : .16
    x += (tx-x)*speed
    y += (ty-y)*speed
    ring.style.left = x+'px'
    ring.style.top = y+'px'
    frame = Math.hypot(tx-x,ty-y)>.1 ? requestAnimationFrame(follow) : 0
  }
  function hide(){
    visible=false
    document.documentElement.classList.remove('ring-on')
    work?.contentDocument?.documentElement.classList.remove('ring-on')
    ring.style.display=dot.style.display='none'
    cancelAnimationFrame(frame)
    frame=0
  }
  function update(){
    if(!visible)return
    let el=document.elementFromPoint(tx,ty)
    preview=false
    if(work && el===work && work.contentDocument){
      const rect=work.getBoundingClientRect()
      const cx=tx-rect.left, cy=ty-rect.top
      el=work.contentDocument.elementFromPoint(cx,cy)
      preview=!!work.contentWindow.previewAt?.(cx,cy)
    }
    const active=!preview && !!el?.closest('a,button,summary,input,select,textarea,u[tabindex],[role=button],[role=slider],article')
    for(const item of [ring,dot]){
      item.classList.toggle('active',active)
      item.classList.toggle('is-work-card',preview)
    }
  }
  function move(e){
    if(!enabled.matches || e.pointerType!=='mouse')return hide()
    const rect=e.view===window?null:work.getBoundingClientRect()
    tx=e.clientX+(rect?.left||0)
    ty=e.clientY+(rect?.top||0)
    if(!visible){
      visible=true
      x=tx
      y=ty
      document.documentElement.classList.add('ring-on')
      work?.contentDocument?.documentElement.classList.add('ring-on')
      ring.style.display=dot.style.display='flex'
    }
    dot.style.left=tx+'px'
    dot.style.top=ty+'px'
    update()
    if(!frame)follow()
  }
  function bind(doc){
    doc.addEventListener('pointermove',move,true)
    doc.addEventListener('pointerdown',move,true)
    doc.addEventListener('pointerleave',hide)
  }
  function bindWork(){
    const doc=work.contentDocument
    if(!doc?.head || doc.getElementById('cursor-style'))return
    const style=doc.createElement('style')
    style.id='cursor-style'
    style.textContent='html.ring-on,html.ring-on *{cursor:none!important}'
    doc.head.append(style)
    bind(doc)
  }
  bind(document)
  if(work){bindWork();work.addEventListener('load',bindWork)}
  window.addEventListener('scroll',update,{passive:true})
  window.addEventListener('blur',hide)
  window.addEventListener('pagehide',hide)
  enabled.addEventListener('change',hide)
})()
