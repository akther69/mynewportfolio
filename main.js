const $ = selector => document.querySelector(selector)
const menu = $('#menu'), nav = $('nav')
function toggle(open) {
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
}
menu.onclick = () => toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const art = $('.art'), scene = $('.scene')
art.onpointermove = e => {
  if(reduced.matches || e.pointerType!=='mouse') return
  const r = art.getBoundingClientRect()
  scene.style.setProperty('--x', (0.5-(e.clientY-r.top)/r.height)*15+'deg')
  scene.style.setProperty('--y', ((e.clientX-r.left)/r.width-0.5)*19+'deg')
}
art.onpointerleave = () => ['--x','--y'].forEach(k=>scene.style.removeProperty(k))
const links = [...nav.children]
const sections = [...document.querySelectorAll('section')]
function update(){
  let active = sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.33).pop()
  links.forEach(a=>{
    if(a.hash==='#'+(active?.id||'home')) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
  scene.style.setProperty('--shift',reduced.matches?'0px':Math.min(scrollY*.085,54)+'px')
}
let busy=false
addEventListener('scroll',()=>{
  if(!busy) requestAnimationFrame(()=>{update();busy=false})
  busy=true
},{passive:true})
reduced.addEventListener('change',()=>{art.onpointerleave();update()})
update()
if('IntersectionObserver' in window){
  const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('reveal')
      observer.unobserve(entry.target)
    }
  }))
  document.querySelectorAll('section h2,article,.lead').forEach(el=>observer.observe(el))
}
document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{
  const type=button.dataset.filter
  for(const el of button.parentElement.children) el.setAttribute('aria-pressed',el===button)
  document.querySelectorAll('.grid article').forEach(card=>card.hidden=type!=='all'&&!card.classList.contains(type))
})
const modal=$('dialog'),video=$('video')
document.querySelectorAll('[data-demo]').forEach(button=>button.onclick=()=>{
  $('#demoTitle').textContent=button.nextElementSibling.textContent
  video.src=button.dataset.demo+'.mp4'
  modal.showModal()
  video.play().catch(()=>{})
})
modal.onclose=()=>{video.pause();video.removeAttribute('src');video.load()}
modal.onclick=e=>{if(e.target===modal) modal.close()}
