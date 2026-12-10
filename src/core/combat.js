// Premier noyau de combat au tour par tour, indépendant de l'interface.
export function createCombat(hero,enemy){return {hero:{...hero},enemy:{...enemy},turn:'hero',finished:false,log:[]};}
export function playerAction(combat,action){
 if(combat.finished||combat.turn!=='hero')return {ok:false,reason:'Action indisponible'};
 const h=combat.hero,e=combat.enemy;
 if(action.type==='attack')e.hp=Math.max(0,e.hp-(h.attack||0));
 else if(action.type==='skill'){
  if(h.mana<(action.cost||0))return {ok:false,reason:'Mana insuffisant'};
  h.mana-=action.cost||0;e.hp=Math.max(0,e.hp-(action.damage||0));
 }else if(action.type==='defend')h.defending=true;
 else if(action.type==='potion'){
  if((h.potions||0)<1)return {ok:false,reason:'Aucune potion'};
  h.potions--;h.hp=Math.min(h.maxHp,h.hp+(action.heal||30));
 }else return {ok:false,reason:'Action inconnue'};
 combat.log.push(action.type);
 if(e.hp<=0){combat.finished=true;combat.winner='hero';return {ok:true};}
 combat.turn='enemy';return {ok:true};
}
export function enemyAction(combat){if(combat.finished||combat.turn!=='enemy')return false;
 const h=combat.hero;const amount=Math.max(0,combat.enemy.attack-(h.defending?Math.ceil(combat.enemy.attack*.5):0));
 h.hp=Math.max(0,h.hp-amount);h.defending=false;
 if(h.hp===0){combat.finished=true;combat.winner='enemy';}else combat.turn='hero';return true;
}
