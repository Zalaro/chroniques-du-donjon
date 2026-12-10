import {SLOTS} from './stats.js';
export function equip(state,id){
 const item=state.inventory.find(x=>x.id===id);
 if(!item||!SLOTS.includes(item.slot))return {ok:false,reason:'Objet introuvable ou emplacement invalide'};
 state.equipment[item.slot]=item;
 return {ok:true};
}
export function unequip(state,slot){if(!SLOTS.includes(slot))return false;state.equipment[slot]=null;return true;}
export function sell(state,id){
 const index=state.inventory.findIndex(x=>x.id===id);if(index<0)return false;
 const item=state.inventory[index];
 if(state.equipment[item.slot]?.id===id)state.equipment[item.slot]=null;
 state.gold+=(item.sellPrice??Math.max(1,Math.floor((item.bonus||0)*1.5)));
 state.inventory.splice(index,1);return true;
}
export function repair(state,id){
 const item=state.inventory.find(x=>x.id===id);if(!item)return false;
 const cost=Math.max(1,Math.ceil((100-(item.durability??100))*.32));
 if(state.gold<cost)return false;state.gold-=cost;item.durability=100;return true;
}
export function wearAfterCombat(state,amount=10){
 for(const item of Object.values(state.equipment)){if(!item)continue;item.durability=Math.max(0,(item.durability??100)-amount);
 if(item.durability===0){state.equipment[item.slot]=null;state.inventory=state.inventory.filter(x=>x.id!==item.id);}}
}
