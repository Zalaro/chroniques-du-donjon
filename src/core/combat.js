// Moteur pur : aucune dépendance au navigateur.
export function createCombat(hero,enemy){return {hero:{...hero},enemy:{...enemy},turn:'hero',finished:false,winner:null,log:[],round:1};}
export function playerAction(c,a){
 if(c.finished||c.turn!=='hero')return {ok:false,reason:'Ce n’est pas ton tour.'};
 const h=c.hero,e=c.enemy;let message='';
 if(a.type==='attack'){const dmg=Math.max(1,h.attack||0);e.hp=Math.max(0,e.hp-dmg);message=`${h.name} inflige ${dmg} dégâts.`;}
 else if(a.type==='skill'){const cost=a.cost??2;if(h.mana<cost)return {ok:false,reason:'Mana insuffisant.'};h.mana-=cost;const dmg=Math.max(1,a.damage??Math.round(h.attack*2.5));e.hp=Math.max(0,e.hp-dmg);if(a.status==='burn'&&e.hp>0)e.burn=Math.max(e.burn||0,a.duration||2);if(a.status==='weaken'&&e.hp>0)e.weaken=Math.max(e.weaken||0,a.duration||1);message=`${a.name||'Frappe d’Atlas'} : ${dmg} dégâts !`+(a.status==='burn'?' 🔥 Brûlure !':a.status==='weaken'?' 🛡️ Ennemi affaibli !':'');}
 else if(a.type==='manaPotion'){if((h.manaPotions||0)<1)return {ok:false,reason:'Plus de potion de mana.'};if(h.mana>=h.maxMana)return {ok:false,reason:'Mana déjà au maximum.'};h.manaPotions--;const before=h.mana;h.mana=Math.min(h.maxMana,h.mana+(a.restore??3));message=`${h.name} récupère ${h.mana-before} mana.`;}
 else if(a.type==='defend'){h.defending=true;message=`${h.name} se protège pour la prochaine attaque.`;}
 else if(a.type==='potion'){if(h.potions<1)return {ok:false,reason:'Plus de potion.'};if(h.hp>=h.maxHp)return {ok:false,reason:'La vie est déjà au maximum.'};h.potions--;const before=h.hp;h.hp=Math.min(h.maxHp,h.hp+(a.heal??30));message=`${h.name} récupère ${h.hp-before} PV.`;}
 else if(a.type==='flee'){if(a.success){c.finished=true;c.winner='fled';message='Fuite réussie !';}else message='Impossible de fuir !';}
 else return {ok:false,reason:'Action inconnue.'};
 c.log.push(message);
 if(e.hp<=0){c.finished=true;c.winner='hero';c.log.push('Victoire !');}
 if(!c.finished)c.turn='enemy';return {ok:true,message};
}
export function enemyAction(c){
 if(c.finished||c.turn!=='enemy')return {ok:false,reason:'Ce n’est pas le tour ennemi.'};
 const h=c.hero,e=c.enemy;const base=Math.max(1,(e.attack||1)-(e.weaken?3:0)),guarded=h.defending?Math.ceil(base*.5):base,dmg=Math.max(1,guarded-(h.defense??0));if(e.weaken)e.weaken--;
 h.hp=Math.max(0,h.hp-dmg);h.defending=false;
 const message=`${e.name} inflige ${dmg} dégâts${dmg<base?' (défense)':''}.`;c.log.push(message);
 if(h.hp<=0){c.finished=true;c.winner='enemy';c.log.push('Défaite…');}else if(e.burn>0){e.burn--;const burn=Math.min(e.hp,5);e.hp-=burn;c.log.push(`🔥 Brûlure : ${burn} dégâts.`);if(e.hp<=0){c.finished=true;c.winner='hero';c.log.push('Victoire !');}else{c.turn='hero';c.round++;}}else{c.turn='hero';c.round++;}
 return {ok:true,message};
}
