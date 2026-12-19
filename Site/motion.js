'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const player = one('video'), play = one('.play'), seek = one('.filmbar input');
const stage = one('.stage'), stack = one('.stack'), thumbs = all('.thumbs button');
let current = 0, touchStart, swiped = false, revision = 0;
function stamp(seconds) {
  return '00:' + String(Math.floor(seconds)).padStart(2,'0');
}
function progress() {
  seek.value = player.currentTime;
  seek.style.setProperty('--played', 100 * player.currentTime / 8 + '%');
  one('#time').textContent = stamp(player.currentTime) + ' / 00:08';
}
function playing() {
  play.setAttribute('aria-label', player.paused ? 'Play scene' : 'Pause scene');
  one('.play path').setAttribute('d',player.paused ? 'M7 6Q7 2 11 4L26 13Q29 15 26 17L11 26Q7 28 7 24Z' : 'M6 5H12V25H6ZM18 5H24V25H18Z');
}
function start() {
  const request = ++revision;
  player.muted = true;
  one('#scene').textContent = thumbs[current].getAttribute('aria-label');
  player.play().catch(error => {
    if (request !== revision || error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError') {
      one('#scene').textContent = 'Tap to play';
    } else {
      one('#scene').textContent = 'Unable to load scene · Retry';
      player.load();
    }
    playing();
  });
}
function toggle() {
  if (player.paused) start();
  else { revision++; player.pause(); }
}
function select(index) {
  revision++;
  current = (index + thumbs.length) % thumbs.length;
  const name = thumbs[current].getAttribute('aria-label');
  thumbs.forEach((b,i) => b.setAttribute('aria-pressed',i===current));
  player.pause();
  player.poster = 'art/' + current + '.jpg';
  for (const source of player.querySelectorAll('source')) {
    source.src = 'art/' + current + (source.type === 'video/mp4' ? '.mp4' : '.webm');
  }
  player.load();
  player.setAttribute('aria-label',name + ' motion study');
  stack.style.setProperty('--art','url(' + player.poster + ')');
  one('#scene').textContent = name;
  progress();
  if (!reduced.matches) one('.front').animate([
    {transform:'rotateY(-12deg) translateX(4%)',opacity:.55},{transform:'none',opacity:1}
  ],{duration:540,easing:'cubic-bezier(.2,.8,.2,1)'});
  start();
}
one('.front').onclick = event => {
  if (event.target.closest('input') || (swiped && event.detail > 0)) return;
  toggle();
};
player.onpause = player.onplay = playing;
player.ontimeupdate = progress;
seek.oninput = () => {player.currentTime = Number(seek.value);progress()};
thumbs.forEach((b,i)=>b.onclick=()=>select(i));
all('.controls button').forEach((b,i)=>b.onclick=()=>select(current + (i ? 1 : -1)));
stage.onpointerdown = e => {
  swiped = false;
  touchStart = e.pointerType === 'touch' && !e.target.closest('button,input') ? e.clientX : undefined;
};
stage.onpointerup = e => {
  const dx = e.clientX - touchStart;
  if (Math.abs(dx) > 42) { swiped = true; select(current + (dx < 0 ? 1 : -1)); }
  touchStart = undefined;
};
stage.onpointermove = e => {
  if (reduced.matches || e.pointerType !== 'mouse') return;
  const rect = stage.getBoundingClientRect();
  stack.style.setProperty('--ry', ((e.clientX-rect.left)/rect.width-.5)*12+'deg');
  stack.style.setProperty('--rx', (.5-(e.clientY-rect.top)/rect.height)*10+'deg');
};
stage.onpointerleave = () => {stack.style.removeProperty('--rx');stack.style.removeProperty('--ry')};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { revision++; player.pause(); }
});
const labels=['Original · 90.42 MB','Limit · 25 MB','Verified · 22.28 MB'];
const articles=all('article');
let previous=-1, pending=false;
function scrollFrame(){
  pending=false;
  const step=Math.max(0,articles.filter(a=>a.getBoundingClientRect().top < innerHeight*.56).length-1);
  if (step!==previous) {
    previous=step;
    one('#stepLabel').textContent=labels[step];
    one('.mini').style.width=[91,76,67][step]+'%';
  }
  const amount=reduced.matches?0:Math.min(1,Math.max(0,scrollY/stage.offsetHeight));
  one('.back').style.transform='translate3d('+8*(1-amount)+'%,'+(-9*(1-amount))+'%,-95px) rotate('+9*(1-amount)+'deg)';
  one('.middle').style.transform='translate3d('+4*(1-amount)+'%,'+(-5*(1-amount))+'%,-48px) rotate('+4*(1-amount)+'deg)';
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(scrollFrame)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
reduced.onchange=()=>{stage.onpointerleave();schedule()};scrollFrame();
const choices=all('.choices button'), duration=one('#duration');
function estimate(){
  const mb=parseInt(choices.find(b=>b.getAttribute('aria-pressed')==='true').textContent,10);
  const rate=Math.floor(mb*8000000*.94/Number(duration.value))-96000;
  one('#seconds').value=duration.value+' s';
  one('#rate').value=rate<180000?'Too small':(rate/1e6).toFixed(2)+' Mbps';
  const edge=rate>=4000000?1920:rate>=1500000?1280:rate>=600000?854:640;
  one('#edge').textContent=rate<180000?'Increase the limit or shorten the video.':'Up to '+edge+' px on the long edge.';
}
duration.oninput=estimate;
choices.forEach(b=>b.onclick=()=>{choices.forEach(x=>x.setAttribute('aria-pressed',x===b));estimate()});
estimate();
