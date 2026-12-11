import {skills} from '../data/skills.js';
import {gainXp,currentLevelReward,chooseLevelReward} from '../core/progression.js';
const $=id=>document.getElementById(id);
const labels={common:'Commune',uncommon:'Peu commune',rare:'Rare',epic:'Épique',legendary:'Légendaire'};
function description(skill){return skill.effects.map(e=>({heal:'Soin',mana:'Mana',damage:'Dégâts',crit:'Critique',thorns:'Renvoi',burnBonus:'Brûlure',revive:'Résurrection'}[e.type]||e.type)+' +'+e.value).join(' · ')}
export function mountLevelUI({getSession,save,refresh}){
 const overlay=document.createElement('div');overlay.id='levelOverlay';overlay.className='levelOverlay';overlay.hidden=true;
 overlay.innerHTML='<div class="levelDialog"><div class="levelStar">✦</div><h2 id="levelTitle">Niveau supérieur !</h2><p>Choisis une compétence pour ton héros</p><div id="levelCards" class="levelCards"></div></div>';
 document.body.append(overlay);
 function show(){const state=getSession();const reward=currentLevelReward(state);if(!reward){overlay.hidden=true;return}overlay.hidden=false;const cards=$('levelCards');cards.replaceChildren();$('levelTitle').textContent='✨ Niveau '+reward.level+' !';for(const id of reward.options){const skill=skills.find(s=>s.id===id);if(!skill)continue;const button=document.createElement('button');button.className='levelCard '+skill.rarity;button.type='button';const title=document.createElement('strong');title.textContent=skill.icon+' '+skill.name;const rarity=document.createElement('small');rarity.textContent=labels[skill.rarity];const effect=document.createElement('span');effect.textContent=description(skill);const cost=document.createElement('small');cost.textContent=skill.type==='active'?'Actif · '+(skill.cost||0)+' mana':'Passif';button.append(title,rarity,effect,cost);button.onclick=()=>{if(chooseLevelReward(state,id)){save();refresh();show()}};cards.append(button)}}
 return {award(amount){const state=getSession();const n=gainXp(state,amount);save();refresh();if(n||currentLevelReward(state))show();return n},show};
}
