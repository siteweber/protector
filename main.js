const el=s=>document.querySelector(s),vehicle=el('#vehicle'),service=el('#service'),rim=el('#rim'),canvas=el('canvas'),ctx=canvas.getContext('2d')
let size=17,summary=''
const names=['Сезонная замена','Балансировка','Ремонт шин']
names.forEach((name,i)=>{
 service.add(new Option(name))
 const card=document.createElement('button')
 card.style.setProperty('--x',[4.4,50,95.7][i]+'%')
 card.innerHTML='<em>'+name+'<b>↗</b></em>'
 card.onclick=()=>{service.selectedIndex=i;update();el('#calc').scrollIntoView()}
 el('.cards').append(card)
})
for(let n=15;n<=22;n++){
 const b=document.createElement('button');b.textContent='R'+n
 b.onclick=()=>{size=n;update()};el('#sizes').append(b)
}
rim.innerHTML=Array.from({length:10},(_,i)=>'<path transform="rotate('+i*36+')" d="M-11 -20 L-35 -159 L-17 -162 L4 -76 L22 -163 L31 -160 L13 -25Z" fill="url(#steel)" stroke="#81909c"/>').join('')+'<circle r="35" fill="url(#steel)"/><circle r="24" fill="#12171e" stroke="#999"/><path d="M-14 -10H-4L6 0 -4 10H-14L-4 0Z M0 -10H10L20 0 10 10H0L10 0Z" fill="#ff381e"/>'
function update(){
 const i=service.selectedIndex
 const price=[2200,1000,600][i]+(size-15)*[300,100,50][i]+vehicle.selectedIndex*[400,200,100][i]
 const amount=price.toLocaleString('ru')+' ₽ / '+(i===2?'1 шина':'4 колеса')
 el('#total').textContent=amount
 el('.spec b').textContent='R'+size
 el('#wheel').style.scale=1+(size-17)*.018
 el('#sizes').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j+15===size))
 summary=names[i]+' · '+vehicle.value+' · R'+size+' · '+amount+' (пример)'
}
vehicle.onchange=service.onchange=update;update()
document.querySelectorAll('.book').forEach(b=>b.onclick=()=>openBooking(summary))
const snow=Array.from({length:175},()=>[Math.random(),Math.random(),.3+Math.random()**3*2.7])
function resize(){canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight}
addEventListener('resize',resize);resize()
let last=0
function frame(t){
 const dt=Math.min(48,t-last);last=t
 if(canvas.width&&canvas.height){
 const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#e1eeff'
 for(const f of snow){
 f[0]=(1+f[0]-dt*(.03+.048*f[2])/w)%1;f[1]=(f[1]+dt*(.035+.055*f[2])/h)%1
 ctx.globalAlpha=(f[0]<.46?.15:.34)+.08*f[2];ctx.beginPath();ctx.arc(f[0]*w,f[1]*h,f[2]*(w<650?.64:1),0,Math.PI*2);ctx.fill()
 }}
 rim.setAttribute('transform','rotate('+(scrollY*.23+t*.006)%360+')')
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
