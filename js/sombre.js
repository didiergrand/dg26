(function(){
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var w=[].slice.call(document.querySelectorAll('.rot span')),i=0;
  if(w.length&&!calm) setInterval(function(){w[i].classList.remove('on');i=(i+1)%w.length;w[i].classList.add('on')},2600);
  var c=document.querySelector('.car');
  if(c) document.querySelectorAll('.ctl button').forEach(function(b){b.onclick=function(){c.scrollBy({left:b.dataset.d*(c.children[0].offsetWidth+14),behavior:calm?'auto':'smooth'})}});
  var l=document.querySelector('.logos');
  if(l){var p=l.querySelector('.pause');p.onclick=function(){p.textContent=l.classList.toggle('stop')?'Lecture':'Pause'}}
  var m=document.querySelector('.mm');
  m.addEventListener('click',function(e){if(e.target.tagName==='A')m.open=false});
})();
