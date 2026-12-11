import {offers,learn} from './skills.js';
import {skills} from '../data/skills.js';
export function xpThreshold(level){return 40+Math.max(0,level-1)*25;}
export function gainXp(state,amount,random=Math.random,catalog=skills){
 if(!Number.isFinite(amount)||amount<0)throw Error('XP invalides');
 state.level??=1;state.xp??=0;state.skills??=[];state.pendingLevelRewards??=[];
 state.xp+=amount;
 let levels=0;
 while(state.xp>=xpThreshold(state.level)){
  state.xp-=xpThreshold(state.level);state.level++;levels++;
  state.pendingLevelRewards.push({level:state.level,options:offers(state.heroClass,state.skills,random,catalog).map(s=>s.id)});
 }
 return levels;
}
export function currentLevelReward(state){return state.pendingLevelRewards?.[0]??null;}
export function chooseLevelReward(state,id,catalog=skills){
 const reward=currentLevelReward(state);if(!reward||!reward.options.includes(id))return false;
 const skill=catalog.find(s=>s.id===id);if(!skill||!learn(state,skill))return false;
 state.pendingLevelRewards.shift();return true;
}
