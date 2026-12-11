import {createCombat,playerAction,enemyAction} from '../core/combat.js';
import {testD20} from '../core/dice.js';
const $=id=>document.getElementById(id);
const classes={
 Guerrier:{icon:'🛡️',hp:76,attack:12,mana:4,skill:'Frappe d’Atlas',skillIcon:'💥',cost:2,damage:26,fx:'atlas',status:'weaken',desc:'26 dégâts · affaiblit · 2 mana',image:'guerrier'},
 Mage:{icon:'🧙',hp:55,attack:10,mana:7,skill:'Boule de feu',skillIcon:'🔥',cost:3,damage:23,fx:'fire',status:'burn',desc:'23 dégâts · brûlure · 3 mana',image:'mage'},
 Voleur:{icon:'🥷',hp:64,attack:13,mana:5,skill:'Lame de l’ombre',skillIcon:'🗡️',cost:2,damage:30,fx:'shadow',status:null,desc:'30 dégâts · 2 mana',image:'voleur'}
};
let combat,busy=false,generation=0,consumablesOpen=false,finishedShown=false;
// V033_EXPEDITION_BRIDGE : state passed by the exploration controller.
let expeditionCombat=false;
// TURN_PACING_V0321: presentation delays only; combat rules stay unchanged.
const pace={announce:800,playerImpact:1100,transition:450,enemyWindup:950,enemyImpact:850,return:850};
function showTurn(kind,text){const banner=$('turnBanner');banner.className='turnBanner '+kind;$('turnIcon').textContent=kind==='enemy'?'👹':kind==='transition'?'⌛':'⚔️';$('turnText').textContent=text;}
async function pauseTurn(ms,token){await delay(ms);return token===generation;}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function config(){return classes[$('classSelect').value]||classes.Guerrier;}
function resetVisuals(){for(const id of ['hero','foe'])$(id).classList.remove('cast','strike','hit','fallen','winner');$('skillFx').className='skillFx';$('heroFloats').replaceChildren();$('foeFloats').replaceChildren();}
function newCombat(){if(expeditionCombat)return;expeditionCombat=false;generation++;showTurn('player','Tour du '+$('classSelect').value);busy=false;finishedShown=false;consumablesOpen=false;$('consumablesMenu').hidden=true;$('diceModal').hidden=true;$('resultModal').hidden=true;resetVisuals();const c=config();
 combat=createCombat({name:$('classSelect').value,hp:c.hp,maxHp:c.hp,attack:c.attack,mana:c.mana,maxMana:c.mana,potions:2,manaPotions:1},{name:'Gobelin',hp:48,maxHp:48,attack:9});
 $('heroImage').src=`public/assets/${c.image}.png`;$('heroImage').alt=`${combat.hero.name} médiéval`;$('heroName').textContent=`${c.icon} ${combat.hero.name}`;
 $('attackDesc').textContent=`${c.attack} dégâts · gratuit`;$('skillTitle').textContent=`${c.skillIcon} ${c.skill}`;$('skillDesc').textContent=c.desc;
 combat.log.push(`${combat.hero.name} rencontre un gobelin dans la clairière.`);render();}
function render(){const h=combat.hero,e=combat.enemy,c=config();
 $('heroHpText').textContent=`❤️ Vie : ${h.hp} / ${h.maxHp}`;$('heroHpBar').style.width=`${100*h.hp/h.maxHp}%`;
 $('manaText').textContent=`🔷 Mana : ${h.mana} / ${h.maxMana}`;$('manaBar').style.width=`${100*h.mana/h.maxMana}%`;
 $('foeHpText').textContent=`❤️ Gobelin : ${e.hp} / ${e.maxHp}`;$('foeHpBar').style.width=`${100*e.hp/e.maxHp}%`;
 $('potionText').textContent=`🧪 Santé : ${h.potions} · 🔷 Mana : ${h.manaPotions}`;
 $('turnLabel').textContent=combat.finished?'Fin du combat':combat.turn==='hero'?'🎯 À toi de jouer':'👹 Tour du gobelin';
 $('status').textContent=combat.finished?combat.winner==='hero'?'🏆 Victoire !':combat.winner==='enemy'?'💀 Défaite !':'🏃 Fuite réussie.':busy?'Le gobelin prépare sa réponse…':'Choisis une action.';
 for(const b of document.querySelectorAll('[data-action]')){const a=b.dataset.action;b.disabled=busy||combat.finished||combat.turn!=='hero'||a==='skill'&&h.mana<c.cost||a==='potion'&&(h.potions===0||h.hp===h.maxHp)||a==='manaPotion'&&(h.manaPotions===0||h.mana===h.maxMana);}
 $('consumablesToggle').disabled=busy||combat.finished||combat.turn!=='hero';$('consumablesMenu').hidden=!consumablesOpen;
 const log=$('log');log.replaceChildren();combat.log.slice(-14).forEach(text=>{const li=document.createElement('li');li.textContent=text;log.append(li)});log.scrollTop=log.scrollHeight;
}
function floatAt(id,text,type){const span=document.createElement('span');span.className=`floatNumber ${type}`;span.textContent=text;$(id).append(span);setTimeout(()=>span.remove(),1050);}
function animate(id,cls,ms=650){const el=$(id);el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),ms);}
function skillEffect(name){const fx=$('skillFx');fx.className='skillFx';void fx.offsetWidth;fx.classList.add(name);setTimeout(()=>fx.className='skillFx',700);}
async function finishIfNeeded(current){if(current!==generation||!combat.finished||finishedShown)return;finishedShown=true;consumablesOpen=false;render();
 const winner=combat.winner;if(winner==='hero'){$('foe').classList.add('fallen');$('hero').classList.add('winner');}else if(winner==='enemy'){$('hero').classList.add('fallen');$('foe').classList.add('winner');}
 await delay(850);if(current!==generation)return;
 $('resultIcon').textContent=winner==='hero'?'🏆':winner==='enemy'?'💀':'🏃';$('resultTitle').textContent=winner==='hero'?'Victoire !':winner==='enemy'?'Défaite…':'Fuite réussie';
 $('resultDetail').textContent=winner==='hero'?`${combat.hero.name} a vaincu le gobelin en ${combat.round} tour(s).`:winner==='enemy'?'Ton héros est tombé. Une nouvelle tentative ?':'Tu as quitté le combat.';
 $('resultModal').hidden=false; if(expeditionCombat){$('resultRestart').textContent='🗺️ Retour à la carte';}
}
async function enemyTurn(current){
 if(current!==generation||combat.finished)return;
 showTurn('transition','Le tour change…');render();
 if(!await pauseTurn(pace.transition,current))return;
 showTurn('enemy','Tour du Gobelin');render();
 if(!await pauseTurn(pace.announce,current))return;
 animate('foe','enemyAttack',1000);
 if(!await pauseTurn(pace.enemyWindup,current))return;
 const hp=combat.hero.hp,foeHp=combat.enemy.hp;
 enemyAction(combat);animate('hero','hit',300);
 floatAt('heroFloats','-'+(hp-combat.hero.hp),'damage');
 if(combat.enemy.hp<foeHp){floatAt('foeFloats','-'+(foeHp-combat.enemy.hp),'damage');skillEffect('fire');}
 render();
 if(!await pauseTurn(pace.enemyImpact,current))return;
 if(!combat.finished){showTurn('transition','Prépare ton action…');if(!await pauseTurn(pace.return,current))return;showTurn('player','Tour du '+combat.hero.name);}
}
async function perform(action){
 if(busy||combat.finished||combat.turn!=='hero')return;
 const current=generation,c=config();if(action==='flee'){await rollFlee(current);return;}
 const spec=action==='skill'?{type:'skill',cost:c.cost,damage:c.damage,name:c.skill,status:c.status,duration:2}:action==='potion'?{type:'potion',heal:30}:action==='manaPotion'?{type:'manaPotion',restore:3}:{type:action};
 const hp=combat.hero.hp,mana=combat.hero.mana,enemyHp=combat.enemy.hp;
 const result=playerAction(combat,spec);if(!result.ok){$('status').textContent=result.reason;return;}
 busy=true;consumablesOpen=false;showTurn('player','Action de '+combat.hero.name);
 if(action==='attack'||action==='skill'){animate('hero',action==='skill'?'cast':'strike');animate('foe','hit',250);floatAt('foeFloats','-'+(enemyHp-combat.enemy.hp),'damage');if(action==='skill')skillEffect(c.fx);}
 if(action==='potion')floatAt('heroFloats','+'+(combat.hero.hp-hp),'heal');
 if(action==='manaPotion')floatAt('heroFloats','+'+(combat.hero.mana-mana)+' mana','mana');
 if(action==='skill')floatAt('heroFloats','-'+c.cost+' mana','mana');
 render();if(!await pauseTurn(pace.playerImpact,current))return;
 if(!combat.finished)await enemyTurn(current);
 if(current!==generation)return;busy=false;render();await finishIfNeeded(current);
}
async function rollFlee(current){busy=true;const modal=$('diceModal'),num=$('diceNumber'),btn=$('diceContinue');modal.hidden=false;btn.disabled=true;num.classList.add('rolling');$('diceResult').textContent='Difficulté 12 · Dextérité +1';const result=testD20(1,12);for(let i=0;i<13;i++){await delay(65);if(current!==generation)return;num.textContent=1+Math.floor(Math.random()*20);}num.textContent=result.roll;num.classList.remove('rolling');$('diceResult').textContent=result.roll+' + 1 = '+result.total+' · '+(result.success?'✅ Fuite réussie':'❌ Fuite ratée');btn.disabled=false;btn.hidden=true;let closed=false;const close=async()=>{if(closed||current!==generation)return;closed=true;modal.hidden=true;modal.removeEventListener('click',onClick);playerAction(combat,{type:'flee',success:result.success});render();if(!combat.finished)await enemyTurn(current);if(current!==generation)return;busy=false;render();await finishIfNeeded(current);};const onClick=()=>{void close()};modal.addEventListener('click',onClick);btn.onclick=close;setTimeout(()=>{void close()},2000);}
$('consumablesToggle').addEventListener('click',()=>{if(busy||combat.finished)return;consumablesOpen=!consumablesOpen;render()});$('consumablesBack').addEventListener('click',()=>{consumablesOpen=false;render()});
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>perform(b.dataset.action)));
$('classSelect').addEventListener('change',()=>{if(!expeditionCombat)newCombat()});$('restart').addEventListener('click',()=>{if(window.restartExpedition){generation++;expeditionCombat=false;$('resultModal').hidden=true;window.restartExpedition();}else newCombat()});$('resultRestart').addEventListener('click',()=>{if(expeditionCombat){const outcome={winner:combat.winner,hero:{...combat.hero}};expeditionCombat=false;$('classSelect').disabled=false;$('resultModal').hidden=true;window.dispatchEvent(new CustomEvent('arena:expeditionFinished',{detail:outcome}));}else newCombat()});newCombat();

window.startExpeditionCombat=function(hero,enemy){expeditionCombat=false;$('classSelect').disabled=false;$('classSelect').value=hero.name==='Mage'||hero.name==='Voleur'||hero.name==='Guerrier'?hero.name:(hero.className||hero.heroClass||window.expeditionHeroClass||'Guerrier');newCombat();expeditionCombat=true;$('classSelect').disabled=true;combat.hero={...combat.hero,...hero};$('heroName').textContent=(config().icon||'⚔️')+' '+(hero.nickname||hero.name);$('classSelect').disabled=true;combat.enemy={...combat.enemy,...enemy,maxHp:enemy.hp};combat.log=[`Un ${enemy.name} apparaît.`];finishedShown=false;render();};
