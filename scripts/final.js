(()=>{
    function initAbout() {
      const wrap = document.querySelector('#about .wrap');
      if (!wrap) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      /* --- 1. Margin notes on "say" / "actually do" / "business metrics demand" --- */
      const note = document.createElement('div');
      note.className = 'margin-note';
      note.id = 'aboutNote';
      note.setAttribute('role', 'tooltip');
      document.body.appendChild(note);

      const label = document.createElement('b');
      const copy = document.createElement('span');

      wrap.querySelectorAll('.say-word, .do-word, .measure-word').forEach(w => {
        const place = (x, y) => {
          note.style.left = Math.max(12, Math.min(x, window.innerWidth - 284)) + 'px';
          note.style.top = Math.max(12, Math.min(y, window.innerHeight - 160)) + 'px';
        };
        const setContent = () => {
          label.textContent = w.dataset.tag || '';
          copy.textContent = w.dataset.note || '';
          note.replaceChildren(label, copy);
        };
        const showAt = (e) => {
          setContent();
          note.classList.add('on');
          place(e.clientX + 16, e.clientY + 18);
        };
        const showAtWord = () => {
          setContent();
          note.classList.add('on');
          const pos = () => {
            const r = w.getBoundingClientRect();
            place(r.left, r.bottom + 12);
          };
          pos();
          // the browser scrolls the newly focused word into view after this event
          requestAnimationFrame(pos);
        };
        const hide = () => note.classList.remove('on');

        w.addEventListener('mouseenter', showAt);
        w.addEventListener('mousemove', (e) => place(e.clientX + 16, e.clientY + 18));
        w.addEventListener('mouseleave', hide);
        w.addEventListener('focus', showAtWord);
        w.addEventListener('blur', hide);
      });

      /* --- 2. Rubber-stamp eyebrow (flips journal page number) --- */
      const stamp = document.getElementById('journalStamp');
      const page = document.getElementById('stampPage');
      let pg = 3;
      if (stamp) {
        const stampHit = () => {
          pg = pg >= 12 ? 1 : pg + 1;
          page.textContent = 'pg ' + String(pg).padStart(2, '0');
          stamp.classList.remove('stamped');
          void stamp.offsetWidth;
          stamp.classList.add('stamped');
          setTimeout(() => stamp.classList.remove('stamped'), 900);
        };
        stamp.addEventListener('click', stampHit);
        stamp.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          stampHit();
        });
      }

      /* --- 3. Wipe reveal: starts closed, drag right to uncover --- */
      const box = document.getElementById('gapBox');
      if (box) {
        const inner  = box.querySelector('.gapbox-inner');
        const said   = document.getElementById('gapSaid');
        const did    = document.getElementById('gapDid');
        const didIn  = did.querySelector('.gap-did-inner');
        const handle = document.getElementById('gapHandle');
        let dragging = false, pct = 0;

        function syncWidth() {
          const w = inner.clientWidth;
          didIn.style.width = w + 'px';
          const h = Math.max(132, (said ? said.offsetHeight : 0) + 2, didIn.offsetHeight + 2);
          const minH = h + 'px';
          if (inner.style.minHeight !== minH) inner.style.minHeight = minH;
        }
        function setPos(v) {
          pct = Math.max(0, Math.min(100, v));
          inner.setAttribute('aria-valuenow',Math.round(pct));did.style.width = pct + '%';
          handle.style.left = pct + '%';
        }
        function fromEvent(e) {
          const r = inner.getBoundingClientRect();
          const cx = e.touches ? e.touches[0].clientX : e.clientX;
          setPos(((cx - r.left) / r.width) * 100);
          box.classList.add('touched');
        }

        syncWidth();
        setPos(0);                       // start closed: "stated" reads in full
        window.addEventListener('resize', () => { syncWidth(); setPos(pct); });
        if ('ResizeObserver' in window) new ResizeObserver(() => { syncWidth(); setPos(pct); }).observe(box);
        document.fonts && document.fonts.ready.then(syncWidth);

        inner.addEventListener('pointerdown', (e) => {
          dragging = true; inner.classList.add('dragging');
          inner.setPointerCapture(e.pointerId); fromEvent(e);
        });
        inner.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
        ['pointerup', 'pointercancel'].forEach(ev =>
          inner.addEventListener(ev, () => { dragging = false; inner.classList.remove('dragging'); }));

        // keyboard
        inner.tabIndex = 0;
        inner.setAttribute('role', 'slider');
        inner.setAttribute('aria-label', 'Reveal observed behaviour over stated behaviour');
        inner.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowLeft')  { setPos(pct - 6); box.classList.add('touched'); e.preventDefault(); }
          if (e.key === 'ArrowRight') { setPos(pct + 6); box.classList.add('touched'); e.preventDefault(); }
        });

        // on first view, sweep open then settle back so the gesture is obvious
        const nudge = new IntersectionObserver((en) => {
          if (!en[0].isIntersecting || box.classList.contains('touched')) return;
          nudge.disconnect();
          if (reduce) { setPos(50); return; }
          setTimeout(() => {
            if (box.classList.contains('touched')) return;
            setPos(62);
            setTimeout(() => { if (!box.classList.contains('touched')) setPos(0); }, 1100);
          }, 420);
        }, { threshold: 0.5 });
        nudge.observe(box);
      }

      /* --- 4. Sprout that grows as you water it --- */
      const sprout = document.getElementById('grow');
      if (sprout) {
        const emoji = document.getElementById('sproutEmoji');
        const pill = document.getElementById('growthPill');
        const stages = [
          { e: '🌱', n: 'open to roles' },    { e: '🌿', n: 'product & ux' },
          { e: '🪴', n: 'behaviour design' }, { e: '🌳', n: 'design research' },
          { e: '🌸', n: 'IIT Delhi M.Des' }
        ];
        let s = 0;
        sprout.addEventListener('click', () => {
          s = (s + 1) % stages.length;
          emoji.textContent = stages[s].e;
          pill.textContent = stages[s].n;
          sprout.title = stages[s].n + ', grow me';
          sprout.setAttribute('aria-label', 'Sprout. Stage: ' + stages[s].n + '. Click to grow.');
          sprout.classList.remove('grow'); void sprout.offsetWidth; sprout.classList.add('grow');
          if (reduce) return;
          // little leaf burst
          const r = sprout.getBoundingClientRect();
          for (let i = 0; i < 7; i++) {
            const p = document.createElement('span');
            p.textContent = ['🍃', '✦', '·'][i % 3];
            p.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;
              font-size:${9 + Math.random() * 9}px;pointer-events:none;z-index:9999;
              transition:transform .9s cubic-bezier(.22,1,.36,1),opacity .9s ease;`;
            document.body.appendChild(p);
            const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, d = 40 + Math.random() * 50;
            requestAnimationFrame(() => {
              p.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) rotate(${Math.random() * 300 - 150}deg)`;
              p.style.opacity = '0';
            });
            setTimeout(() => p.remove(), 950);
          }
        });
      }
      /* --- 6. 3D tilt on the profile card --- */
      const card = document.getElementById('aboutCard');
      if (card && !reduce) {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
          const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
          card.style.boxShadow = '0 26px 50px rgba(43,34,40,.13)';
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
          card.style.boxShadow = '';
        });
      }

      /* --- 7. Staggered entrance --- */
      [document.getElementById('journalStamp'),
       wrap.querySelector('h2'),
       ...wrap.querySelectorAll(':scope > div > p'),
       document.getElementById('gapBox'),
       card].forEach((el, i) => {
        if (!el) return;
        el.classList.add('about-rise');
        el.style.animationDelay = (100 + i * 120) + 'ms';
      });
      const io = new IntersectionObserver(en => {
        en.forEach(x => { if (x.isIntersecting) { wrap.classList.add('in'); io.disconnect(); } });
      }, { threshold: 0.15 });
      io.observe(wrap);
    }
    function initSocials() {
      const wrap = document.getElementById('socials');
      if (!wrap) return;
      const readout = document.getElementById('socReadout');
      const nameEl = document.getElementById('socName');
      const handleEl = document.getElementById('socHandle');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const defName = nameEl.textContent;
      const defHandle = handleEl.textContent;
      let resetTimer;

      wrap.querySelectorAll('.soc').forEach(el => {
        // magnetic pull
        el.addEventListener('mousemove', (e) => {
          if (reduce) return;
          const r = el.getBoundingClientRect();
          const x = (e.clientX - (r.left + r.width / 2)) * 0.35;
          const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
          el.style.transform = `translate(${x}px, ${y - 6}px) rotate(-4deg)`;
        });

        const enter = () => {
          clearTimeout(resetTimer);
          readout.style.setProperty('--soc', getComputedStyle(el).getPropertyValue('--soc'));
          readout.classList.add('live');
          nameEl.textContent = el.dataset.name;
          handleEl.textContent = el.dataset.handle;
        }; el.onmouseenter=el.onfocus=enter;

        el.onmouseleave=el.onblur=() => {
          el.style.transform = '';
          resetTimer = setTimeout(() => {
            readout.classList.remove('live');
            nameEl.textContent = defName;
            handleEl.textContent = defHandle;
          }, 260);
        };
      });

      // staggered pop-in when the row scrolls into view
      if(reduce)return; const icons = [...wrap.querySelectorAll('.soc')];
      icons.forEach(i => { i.style.opacity = '0'; i.style.transform = 'translateY(14px) scale(.85)'; });
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          icons.forEach((ic, k) => {
            setTimeout(() => {
              ic.style.transition = 'opacity .45s ease, transform .55s cubic-bezier(.3,1.5,.5,1), color .3s ease, border-color .3s ease, box-shadow .35s ease';
              ic.style.opacity = '1';
              ic.style.transform = '';
            }, k * 70);
          });
          io.disconnect();
        });
      }, { threshold: 0.3 });
      io.observe(wrap);
    }

initAbout()
initSocials()
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const grid=document.querySelector('.chips')
function attach(chip){
        // magnetic drift
        chip.addEventListener('mousemove', (e) => {
          if (reduce) return;
          const r = chip.getBoundingClientRect();
          const x = (e.clientX - (r.left + r.width / 2)) * 0.22;
          const y = (e.clientY - (r.top + r.height / 2)) * 0.22;
          chip.style.transform = `translate(${x}px, ${y - 4}px)`;
        });
        chip.addEventListener('mouseout', () => { chip.style.transform = ''; });

 chip.addEventListener('click',()=>{
 if(!chip.classList.contains('active'))return
          if (reduce) return;
          // little spark burst in the category colour
          const r = chip.getBoundingClientRect();
          for (let i = 0; i < 9; i++) {
            const p = document.createElement('span');
            p.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;
              width:5px;height:5px;border-radius:50%;pointer-events:none;z-index:9999;
              background:${getComputedStyle(chip).getPropertyValue('--dot')};
              transition:transform .75s cubic-bezier(.22,1,.36,1),opacity .75s ease;`;
            document.body.appendChild(p);
            const a = Math.random() * Math.PI * 2, d = 34 + Math.random() * 46;
            requestAnimationFrame(() => {
              p.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px)`;
              p.style.opacity = '0';
            });
            setTimeout(() => p.remove(), 800);
          }
        });

}
function reveal(){
 [...grid.children].forEach((chip,i)=>{
  attach(chip)
  if(!reduce)chip.animate([{opacity:0,transform:'translateY(14px) scale(.9)'},{opacity:1,transform:'none'}],{duration:500,delay:i*45,easing:'cubic-bezier(.3,1.5,.5,1)',fill:'backwards'})
 })
}
const io=new IntersectionObserver(entries=>{
 if(!entries[0].isIntersecting)return
 io.disconnect()
 reveal()
 new MutationObserver(reveal).observe(grid,{childList:true})
},{threshold:.18})
io.observe(grid)
if(!reduce){
 const note=document.querySelector('#note')
 new MutationObserver(()=>note.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})).observe(note,{childList:true})
 document.querySelectorAll('.profile details').forEach(d=>d.addEventListener('toggle',()=>{
 if(d.open)d.querySelectorAll(':scope > :not(summary)').forEach(el=>el.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'}))
 }))
}
})()

// Use the top of Home as the origin even when accordions change section heights.
;(()=>{
 const home=document.querySelector('#home')
 const work=document.querySelector('iframe#work')
 const sections=[...document.querySelectorAll('body>section,body>footer'),work]
 const desktop=matchMedia('(min-width:701px)')
 function align(){
  const width=home.clientWidth
  const cell=width>1150?Math.min(60,width/24):60
  const x=desktop.matches?width/2-12*cell:(width/2)%cell
  const top=home.getBoundingClientRect().top
  for(const section of sections){
   const frame=section===work
   const doc=frame?work.contentDocument:null
   const target=frame?doc?.documentElement:section
   if(!target)continue
   const y=(top-section.getBoundingClientRect().top)%cell
   for(const [key,value] of Object.entries({'--cell':cell,'--origin-x':x,'--origin-y':y})){
    target.style.setProperty(key,value+'px')

   }
   if(frame && doc.body && !doc.querySelector('body>i') && desktop.matches){
    for(const mark of doc.querySelectorAll('main>i'))doc.body.append(mark.cloneNode())
   }
   if(!desktop.matches && (!frame||doc.body)){
    const host=frame?doc.body:section
    let layer=host.querySelector(':scope > .phone-stars')
    if(!layer){
     layer=host.ownerDocument.createElement('div')
     layer.className='phone-stars'
     layer.setAttribute('aria-hidden','true')
     host.prepend(layer)
    }
    layer.style.backgroundPosition=(x-15)+'px '+(y-15)+'px'
   }
   const marks=frame?doc.querySelectorAll('body>i'):section.querySelectorAll(':scope > .cross')
   for(const mark of marks){
    if(!desktop.matches){mark.style.display=frame?'none':'';mark.style.translate='';continue}
    const left=parseFloat(mark.style.left)+17
    const row=(parseFloat(mark.style.top)+17)/60
    mark.style.display=''
    mark.style.translate=(x+left*cell/60-left)+'px '+(y+row*(cell-60))+'px'
   }
  }
 }
 const observer=new ResizeObserver(align)
 for(const el of [...sections,document.querySelector('.band')])observer.observe(el)
 work.addEventListener('load',align)
 window.addEventListener('resize',align)
 align()
})()
