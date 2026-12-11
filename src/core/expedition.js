// Session d'expedition independante de l'interface.
import {createFloor,move} from './exploration.js';
export function createExpedition(heroClass,random=Math.random){const defs={Guerrier:{hp:76,mana:4,attack:12},Mage:{hp:55,mana:7,attack:10},Voleur:{hp:64,mana:5,attack:13}};const c=defs[heroClass]||defs.Guerrier;return {heroClass,hero:{name:heroClass,hp:c.hp,maxHp:c.hp,mana:c.mana,maxMana:c.mana,attack:c.attack,potions:2,manaPotions:1},gold:0,xp:0,level:1,cleared:0,mode:'map',inventory:[],equipment:{weapon:null,armor:null},map:createFloor(1,random)};}
export function encounter(session,to){if(!move(session.map,to))return null;const room=session.map.rooms[to];if(room.cleared)return {type:'cleared'};if(room.type==='fight'||room.type==='boss'){session.lastSafePos=session.lastSafePos??24;}if(room.type==='fight'||room.type==='boss'){session.mode='combat';session.combatRoom=to;return{type:room.type,enemy:{name:room.type==='boss'?'Gardien gobelin':'Gobelin',hp:room.type==='boss'?(session.map.floor===1?55:70+session.map.floor*10):42,attack:room.type==='boss'?(session.map.floor===1?9:10+session.map.floor):8}}}if(room.type==='shop'){session.mode='map';return{type:'shop'}}if(room.type==='treasure'){room.cleared=true;session.gold+=12;return{type:'treasure',gold:12}}if(room.type==='rest'){room.cleared=true;session.hero.hp=Math.min(session.hero.maxHp,session.hero.hp+18);return{type:'rest',heal:18}}return{type:'cleared'};}
export function settleCombat(session,result){session.hero={...session.hero,hp:result.hero.hp,mana:result.hero.mana,potions:result.hero.potions,manaPotions:result.hero.manaPotions};// V0331_FLEE: fleeing keeps the enemy and room uncleared.
if(result.winner==='fled'){session.mode='map';session.blockedRoom=session.map.pos;session.map.pos=session.lastSafePos??24;session.combatRoom=null;return 'fled'}if(result.winner==='hero'){const room=session.map.rooms[session.map.pos];if(!room.cleared){room.cleared=true;session.gold+=room.type==='boss'?30:8;session.xp+=room.type==='boss'?30:12;session.cleared++;}session.blockedRoom=null;session.lastSafePos=session.map.pos;session.combatRoom=null;session.mode=room.type==='boss'?'floorClear':'map';return session.mode;}session.mode='dead';return 'dead'}
export function nextFloor(session,random=Math.random){if(session.mode!=='floorClear')return false;session.map=createFloor(session.map.floor+1,random);session.lastSafePos=24;session.blockedRoom=null;session.hero.hp=Math.min(session.hero.maxHp,session.hero.hp+Math.ceil(session.hero.maxHp*.5));session.mode='map';return true}

// Boutique déterministe par salle : achats persistants, équipement unique.
export function shopStock(session){const room=session.map.rooms[session.map.pos];if(!room||room.type!=='shop')return null;if(!room.stock)room.stock=[{id:'blade',name:'Épée du garde',slot:'weapon',bonus:4,price:20,sold:false},{id:'mail',name:'Cuir renforcé',slot:'armor',bonus:8,price:24,sold:false},{id:'health',name:'Potion de santé',slot:'consumable',price:15,sold:false},{id:'mana',name:'Potion de mana',slot:'consumable',price:18,sold:false}];return room.stock;}
export function buyFromShop(session,id){const stock=shopStock(session),it=stock?.find(i=>i.id===id);if(!it||it.sold||session.gold<it.price)return false;session.gold-=it.price;it.sold=true;if(id==='health')session.hero.potions++;else if(id==='mana')session.hero.manaPotions++;else session.inventory.push({...it,instanceId:session.map.floor+'-'+id});return true;}
export function equipItem(session,instanceId){const item=session.inventory.find(i=>i.instanceId===instanceId);if(!item||!['weapon','armor'].includes(item.slot))return false;session.equipment[item.slot]=item;return true;}

export function sellItem(session,id){const i=session.inventory.findIndex(x=>x.instanceId===id);if(i<0)return false;const item=session.inventory[i];if(session.equipment?.[item.slot]?.instanceId===id)session.equipment[item.slot]=null;session.gold+=Math.max(1,Math.floor((item.bonus||2)*2));session.inventory.splice(i,1);return true;}
export function repairPrice(item){return Math.max(1,Math.ceil((100-(item.durability??100))*.3));}
export function repairItem(session,id){const item=session.inventory.find(x=>x.instanceId===id);if(!item)return false;const price=repairPrice(item);if((item.durability??100)>=100||session.gold<price)return false;session.gold-=price;item.durability=100;return true;}

// Statistiques de l'expédition : fonction pure, utilisée par l'interface et le combat.
export function expeditionStats(session) {
  const hero=session.hero??{}, equipment=session.equipment??{};
  const weapon=equipment.weapon??{}, armor=equipment.armor??{};
  const baseAttributes={
    Guerrier:{force:4,dexterity:1,intelligence:0,constitution:3,charisma:1,crit:5,dodge:0},
    Mage:{force:0,dexterity:1,intelligence:4,constitution:0,charisma:2,crit:5,dodge:5},
    Voleur:{force:1,dexterity:4,intelligence:1,constitution:1,charisma:2,crit:20,dodge:15}
  }[session.heroClass]??{};
  return {
    name:hero.nickname||hero.name||session.heroClass,
    level:session.level??1,xp:session.xp??0,gold:session.gold??0,
    hp:hero.hp??0,maxHp:hero.maxHp??1,
    mana:hero.mana??0,maxMana:hero.maxMana??0,
    attack:(hero.attack??0)+(weapon.bonus??0)+(equipment.accessory?.bonus??0),
    defense:(hero.defense??0)+(armor.bonus??0)+(equipment.helmet?.bonus??0)+(equipment.boots?.bonus??0),
    criticalChance:(hero.criticalChance??baseAttributes.crit??0)+(equipment.accessory?.crit??0),
    dodge:hero.dodge??baseAttributes.dodge??0,
    strength:hero.strength??baseAttributes.force??0,
    dexterity:hero.dexterity??baseAttributes.dexterity??0,
    intelligence:hero.intelligence??baseAttributes.intelligence??0,
    constitution:hero.constitution??baseAttributes.constitution??0,
    charisma:hero.charisma??baseAttributes.charisma??0,
    potions:hero.potions??0,manaPotions:hero.manaPotions??0,
    weapon:weapon.name||'Aucune',armor:armor.name||'Aucune'
  };
}
