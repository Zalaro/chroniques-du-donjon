import test from 'node:test';
import assert from 'node:assert/strict';
import {createExpedition,expeditionStats,equipItem,shopStock,buyFromShop} from '../src/core/expedition.js';
import {createCombat,playerAction,enemyAction} from '../src/core/combat.js';

test('arme achetée et équipée augmente réellement les dégâts',()=>{
 const s=createExpedition('Guerrier',()=>0.4);const shop=s.map.rooms.findIndex(x=>x?.type==='shop');
 assert.ok(shop>=0);s.map.pos=shop;s.gold=100;
 assert.equal(buyFromShop(s,'blade'),true);
 assert.equal(equipItem(s,s.inventory[0].instanceId),true);
 const stats=expeditionStats(s);
 assert.equal(stats.attack,s.hero.attack+4);
 const fight=createCombat({...s.hero,attack:stats.attack},{name:'Gobelin',hp:40,attack:9});
 playerAction(fight,{type:'attack'});
 assert.equal(fight.enemy.hp,40-stats.attack);
});

test('armure réduit les dégâts reçus, sans les rendre négatifs',()=>{
 const s=createExpedition('Mage',()=>0.4);s.gold=100;
 s.map.pos=s.map.rooms.findIndex(x=>x?.type==='shop');
 buyFromShop(s,'mail');equipItem(s,s.inventory[0].instanceId);
 assert.equal(expeditionStats(s).defense,8);
 const fight=createCombat({...s.hero,defense:8},{name:'Gobelin',hp:30,attack:9});
 playerAction(fight,{type:'defend'});enemyAction(fight);
 assert.equal(fight.hero.hp,s.hero.hp-1);
});

test('statistiques de classe lisibles et ressources conservées',()=>{
 const s=createExpedition('Voleur',()=>0.4);s.hero.hp=18;s.hero.mana=2;
 const stats=expeditionStats(s);
 assert.equal(stats.hp,18);assert.equal(stats.mana,2);
 assert.equal(stats.dexterity,4);assert.equal(stats.criticalChance,20);
 assert.equal(stats.weapon,'Aucune');
});
