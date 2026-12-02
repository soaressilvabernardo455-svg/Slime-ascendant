/* Mestre Slime — tutorial completo e acessível */
(function(root){
'use strict';
const KEY='slimeTutorialCompleted_v3';
const classes=[
 {name:'Guerreiro',role:'Equilibrado e fácil de dominar',power:'Projéteis de gosma'},
 {name:'Mago',role:'Magia e dano à distância',power:'Relâmpagos e explosões mágicas'},
 {name:'Cavaleiro',role:'Resistente e feito para a linha de frente',power:'Orbes que giram ao redor do slime'},
 {name:'Necromante',role:'Energia sombria e explosões',power:'Nova mágica e invocações especiais'},
 {name:'Curandeiro',role:'Suporte e recuperação de vida',power:'Aura de cura e dano contínuo'},
 {name:'Arqueiro',role:'Ataques rápidos e perfurantes',power:'Chuva de flechas'},
 {name:'Colosso Solar',role:'Força solar e alta resistência',power:'Meteoros explosivos em área'},
 {name:'Devorador do Vazio',role:'Poder sombrio extremo',power:'Furacões que atingem e empurram inimigos'},
 {name:'Guardião Astral',role:'Classe VIP com defesa sólida',power:'Lanças astrais perfurantes'}
];
const steps=[
 {tag:'COMEÇANDO',title:'Bem-vindo à Arena!',body:'Eu sou o Mestre Slime. Este guia rápido mostra como começar, evoluir e aproveitar os modos do Slime Ascendant.',tip:'Você pode abrir este tutorial novamente pelo botão ? no lobby.'},
 {tag:'LOBBY',title:'Prepare sua aventura',body:'No lobby, escolha a dificuldade, confira o servidor e entre em uma sala pública. Para jogar com amigos, crie uma sala privada e compartilhe o código. O modo offline funciona neste aparelho.',tip:'Se a conexão estiver instável, experimente o modo offline.'},
 {tag:'CLASSES',title:'Conheça as 9 classes',body:'Cada classe tem um estilo e um poder especial. Veja o resumo abaixo antes de escolher.',classes:true},
 {tag:'CONTROLES',title:'Movimente seu slime',body:'Durante a partida, toque e arraste na área de jogo para movimentar seu personagem. Os ataques são automáticos: concentre-se em se posicionar e evitar os inimigos.',tip:'Continue em movimento e não fique cercado.'},
 {tag:'EXPERIÊNCIA',title:'Colete XP e suba de nível',body:'Derrote inimigos e recolha as gemas de experiência que aparecem na arena. Ao subir de nível, escolha uma das opções apresentadas para fortalecer seu slime.',tip:'Leia a descrição de cada opção antes de escolher.'},
 {tag:'PODERES',title:'Monte sua combinação',body:'Combine poderes ativos com melhorias passivas. Você pode evoluir os poderes até 5/5 e as melhorias também têm níveis. Planeje a combinação de acordo com sua classe.',tip:'Alguns poderes têm efeitos especiais quando chegam ao nível máximo.'},
 {tag:'CHEFES',title:'Fique atento aos chefes',body:'Chefes aparecem durante a partida e exigem mais cuidado do que os inimigos comuns. Observe os avisos, mantenha espaço para se movimentar e aproveite as recompensas ao vencer.',tip:'Não pare de se mover quando o chefe entrar na arena.'},
 {tag:'PRONTO',title:'Sua jornada começa agora',body:'Experimente classes diferentes, melhore seus equipamentos, desbloqueie mapas e jogue com outras pessoas. Boa aventura!',tip:'Toque em Concluir para voltar ao lobby.'}
];
let initialized=false,index=0,overlay=null,button=null,previousFocus=null,lobbyObserver=null,autoShown=false;
function isLobbyVisible(){const lobby=$('m');return !!lobby&&getComputedStyle(lobby).display!=='none'&&!lobby.classList.contains('h')}
function syncLobbyVisibility(){const allowed=isLobbyVisible();if(button)button.hidden=!allowed;if(!allowed&&overlay&&!overlay.hidden)close();if(allowed&&!autoShown){let seen=false;try{seen=localStorage.getItem(KEY)==='1'}catch(e){}if(!seen){autoShown=true;window.setTimeout(()=>{if(isLobbyVisible())open(0)},250)}}}
const $=id=>document.getElementById(id);
function addStyles(){
 if($('slime-tutorial-styles'))return;
 const style=document.createElement('style');style.id='slime-tutorial-styles';
 style.textContent=`
 #slime-tutorial-btn{position:fixed!important;right:14px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 94px)!important;z-index:9999!important;width:46px!important;height:46px!important;min-height:46px!important;padding:0!important;border-radius:50%!important;display:grid!important;place-items:center!important;background:linear-gradient(145deg,#2e7545,#102619)!important;border:1px solid #b5f5c4!important;color:#effff2!important;font:900 21px system-ui!important;box-shadow:0 5px 20px #000b,0 0 18px #4ade8055!important;cursor:pointer!important}
 #slime-tutorial-btn:after{content:'Tutorial';position:absolute;right:52px;white-space:nowrap;padding:5px 8px;border-radius:8px;background:#07150d;color:#dfffe6;font:700 11px system-ui;border:1px solid #8ce5a155}
 #slime-tutorial-backdrop{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:14px;background:#020a06e8;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);overflow-y:auto}
 #slime-tutorial-backdrop[hidden]{display:none!important}
 #slime-tutorial-box{position:relative;width:min(100%,480px);max-height:min(88dvh,760px);overflow-y:auto;padding:19px;border-radius:22px;background:radial-gradient(circle at 10% 0,#28613a66,transparent 48%),linear-gradient(155deg,#142c1d,#08140d);border:1px solid #8ce5a188;color:#f1fff4;box-shadow:0 25px 70px #000d}
 .tut-head{display:flex;align-items:center;gap:12px;padding-right:35px;margin-bottom:14px}.tut-orb{width:52px;height:52px;flex:none;border-radius:17px;display:grid;place-items:center;font-size:28px;background:radial-gradient(circle at 30% 25%,#eaffef,#4ade80 42%,#14532d 100%);box-shadow:0 0 24px #4ade8055}
 .tut-kicker{font-size:10px;font-weight:900;letter-spacing:.16em;color:#9bf2b1}.tut-title{font-size:clamp(18px,5vw,22px);font-weight:900;margin-top:3px;line-height:1.2}.tut-count{font-size:11px;color:#badbc4;margin-top:4px}
 #tut-close{position:absolute;right:13px;top:13px;width:34px;height:34px;min-height:34px;border-radius:10px;border:1px solid #ffffff2b;background:#ffffff10;color:#effff2;font-size:20px}
 .tut-msg{font-size:14px;line-height:1.6;margin:0;padding:15px;border-radius:15px;background:#06150dba;border:1px solid #8ce5a133;min-height:72px}
 .tut-tip{margin-top:10px;padding:10px 12px;border-left:3px solid #8ce5a1;border-radius:8px;background:#8ce5a111;color:#c9f6d2;font-size:12px;line-height:1.45}
 .tut-class-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
 .tut-class{padding:10px;border:1px solid #8ce5a133;border-radius:12px;background:#07180f;color:#edfff1;min-width:0}
 .tut-class b{display:block;font-size:12px;color:#baf5c8;margin-bottom:4px}
 .tut-class span{display:block;font-size:11px;line-height:1.4;color:#c0d8c7}
 .tut-progress{display:flex;gap:5px;margin:15px 0}.tut-progress i{height:5px;flex:1;border-radius:8px;background:#ffffff20}.tut-progress i.on{background:linear-gradient(90deg,#4ade80,#bbf7d0)}
 .tut-actions{display:flex;gap:8px;position:sticky;bottom:-19px;padding:12px 0 0;background:linear-gradient(180deg,transparent,#0b1b11 20%)}
 .tut-actions button{min-height:42px;border-radius:12px;padding:8px 12px;border:1px solid #ffffff2b;background:#1b3926;color:#effff2;font-weight:800}
 .tut-actions #tut-next{margin-left:auto;background:linear-gradient(120deg,#86efac,#22a653);color:#062412;border-color:#c5ffd2}
 .tut-actions button:disabled{opacity:.4}
 @media(max-width:420px){#slime-tutorial-box{padding:15px}.tut-class-grid{gap:6px}.tut-class{padding:8px}.tut-actions button{padding:8px 10px}}
 @media(prefers-reduced-motion:no-preference){#slime-tutorial-box{animation:tutPop .2s ease-out}@keyframes tutPop{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}}
 @media(prefers-reduced-motion:reduce){#slime-tutorial-box{animation:none}}
 `;
 document.head.appendChild(style);
}
function render(){
 const step=steps[index];
 $('tut-kicker').textContent=step.tag;
 $('tut-title').textContent=step.title;
 $('tut-msg').textContent=step.body;
 $('tut-count').textContent='ETAPA '+(index+1)+' DE '+steps.length;
 $('tut-tip').textContent=step.tip||'';
 $('tut-tip').hidden=!step.tip;
 const grid=$('tut-class-grid');grid.hidden=!step.classes;
 grid.innerHTML=step.classes?classes.map(c=>'<div class="tut-class"><b>'+c.name+'</b><span>'+c.role+'</span><span><strong>Poder:</strong> '+c.power+'</span></div>').join(''):'';
 $('tut-prev').disabled=index===0;
 $('tut-next').textContent=index===steps.length-1?'Concluir':'Próximo';
 $('tut-progress').innerHTML=steps.map((_,i)=>'<i class="'+(i<=index?'on':'')+'"></i>').join('');
}
function open(n){
 if(!overlay||!isLobbyVisible())return;
 previousFocus=document.activeElement;
 index=Number.isInteger(n)&&n>=0&&n<steps.length?n:0;
 render();overlay.hidden=false;document.body.style.overflow='hidden';$('tut-next').focus();
}
function close(){
 if(!overlay)return;
 overlay.hidden=true;document.body.style.overflow='';
 try{localStorage.setItem(KEY,'1')}catch(e){}
 if(previousFocus&&previousFocus.focus)previousFocus.focus();
}
function next(){if(index<steps.length-1){index++;render()}else close()}
function prev(){if(index>0){index--;render()}}
function init(options){
 if(initialized){if(options&&options.open)open(0);return api;}
 if(!root.document||!document.body||!document.head)return null;
 initialized=true;addStyles();
 button=document.createElement('button');button.id='slime-tutorial-btn';button.type='button';button.textContent='?';button.setAttribute('aria-label','Abrir tutorial do Mestre Slime');button.title='Abrir tutorial';
 overlay=document.createElement('div');overlay.id='slime-tutorial-backdrop';overlay.hidden=true;
 overlay.innerHTML='<section id="slime-tutorial-box" role="dialog" aria-modal="true" aria-labelledby="tut-title"><button id="tut-close" type="button" aria-label="Fechar tutorial">×</button><div class="tut-head"><div class="tut-orb" aria-hidden="true">✦</div><div><div class="tut-kicker" id="tut-kicker"></div><div class="tut-title" id="tut-title">Mestre Slime</div><div class="tut-count" id="tut-count"></div></div></div><p class="tut-msg" id="tut-msg"></p><div class="tut-tip" id="tut-tip"></div><div class="tut-class-grid" id="tut-class-grid" hidden></div><div class="tut-progress" id="tut-progress"></div><div class="tut-actions"><button type="button" id="tut-prev">Anterior</button><button type="button" id="tut-skip">Pular tutorial</button><button type="button" id="tut-next">Próximo</button></div></section>';
 document.body.appendChild(button);document.body.appendChild(overlay);
 button.hidden=true;
 const lobby=$('m');if(lobby&&typeof MutationObserver!=='undefined'){lobbyObserver=new MutationObserver(syncLobbyVisibility);lobbyObserver.observe(lobby,{attributes:true,attributeFilter:['style','class']})}
 syncLobbyVisibility();
 button.addEventListener('click',()=>{if(isLobbyVisible())open(0)});
 $('tut-close').addEventListener('click',close);$('tut-prev').addEventListener('click',prev);$('tut-next').addEventListener('click',next);$('tut-skip').addEventListener('click',close);
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 document.addEventListener('keydown',e=>{if(overlay.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')prev()});
 const api=root.SlimeTutorial={open,close,next,prev,getStep:()=>index,steps:steps.map(s=>({title:s.title,body:s.body})),classes};
 root.initTutorial=init;
 if(options&&options.open&&isLobbyVisible())window.setTimeout(()=>open(0),150);
 return api;
}
let api=null;
root.initTutorial=init;
function boot(){api=init();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(typeof window!=='undefined'?window:globalThis);
