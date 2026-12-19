(()=>{
 const loc=document.querySelector('.location'),original=loc.innerHTML
 document.querySelectorAll('.soc').forEach((link,i)=>{
 const present=()=>{const title=document.createElement('b');title.textContent=link.ariaLabel;title.style.color=link.style.getPropertyValue('--brand');loc.replaceChildren(title,['@experimenting_art_','/harshadhor19ae','/in/harshadhore09','@harshadhore0'][i])}
 const reset=()=>{loc.innerHTML=original}
 link.addEventListener('mouseenter',present);link.addEventListener('focus',present);link.addEventListener('mouseleave',reset);link.addEventListener('blur',reset)
 })
})()
