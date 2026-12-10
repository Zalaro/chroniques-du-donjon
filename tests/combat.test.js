import test from 'node:test';import assert from 'node:assert/strict';import {createCombat,playerAction,enemyAction} from '../src/core/combat.js';import {testD20} from '../src/core/dice.js';
const make=()=>createCombat({name:'Guerrier',hp:70,maxHp:70,attack:12,mana:4,potions:2},{name:'Gobelin',hp:45,maxHp:45,attack:9});
test('attaque de base et alternance des tours',()=>{let c=make();assert.equal(playerAction(c,{type:'attack'}).ok,true);assert.equal(c.enemy.hp,33);assert.equal(c.turn,'enemy');enemyAction(c);assert.equal(c.hero.hp,61);assert.equal(c.turn,'hero')});
test('compétence consomme le mana et inflige les dégâts',()=>{let c=make();playerAction(c,{type:'skill',cost:2,damage:26});assert.equal(c.hero.mana,2);assert.equal(c.enemy.hp,19)});
test('mana insuffisant ne consomme pas le tour',()=>{let c=make();assert.equal(playerAction(c,{type:'skill',cost:9}).ok,false);assert.equal(c.turn,'hero')});
test('défense réduit les dégâts puis disparaît',()=>{let c=make();playerAction(c,{type:'defend'});enemyAction(c);assert.equal(c.hero.hp,65);assert.equal(c.hero.defending,false)});
test('potion soigne sans dépasser la vie maximale',()=>{let c=make();c.hero.hp=55;playerAction(c,{type:'potion',heal:30});assert.equal(c.hero.hp,70);assert.equal(c.hero.potions,1)});
test('potion impossible à pleine vie',()=>{let c=make();assert.equal(playerAction(c,{type:'potion'}).ok,false);assert.equal(c.turn,'hero')});
test('victoire empêche les nouvelles actions',()=>{let c=make();playerAction(c,{type:'skill',cost:2,damage:100});assert.equal(c.winner,'hero');assert.equal(playerAction(c,{type:'attack'}).ok,false)});
test('défaite arrête le combat',()=>{let c=make();c.hero.hp=2;playerAction(c,{type:'attack'});enemyAction(c);assert.equal(c.winner,'enemy')});
test('D20 1 critique échoue et 20 réussit',()=>{assert.equal(testD20(30,2,()=>0).success,false);assert.equal(testD20(0,30,()=>.999).success,true)});
test('fuite réussie clôt le combat',()=>{let c=make();playerAction(c,{type:'flee',success:true});assert.equal(c.winner,'fled')});

test('potion de mana consomme une charge et ne dépasse pas le maximum',()=>{let c=make();c.hero.maxMana=4;c.hero.mana=1;c.hero.manaPotions=1;assert.equal(playerAction(c,{type:'manaPotion',restore:3}).ok,true);assert.equal(c.hero.mana,4);assert.equal(c.hero.manaPotions,0);});
test('potion de mana indisponible à réserve pleine',()=>{let c=make();c.hero.maxMana=4;c.hero.manaPotions=1;assert.equal(playerAction(c,{type:'manaPotion'}).ok,false);assert.equal(c.turn,'hero');});

test('brûlure inflige des dégâts après la riposte ennemie',()=>{const c=make();playerAction(c,{type:'skill',cost:2,damage:10,status:'burn',duration:2});const hp=c.enemy.hp;enemyAction(c);assert.equal(c.enemy.hp,hp-5);assert.equal(c.enemy.burn,1);});
test('affaiblissement réduit les dégâts du tour suivant',()=>{const c=make();playerAction(c,{type:'skill',cost:2,damage:10,status:'weaken',duration:1});enemyAction(c);assert.equal(c.hero.hp,64);});
test('brûlure peut terminer le combat',()=>{const c=make();c.enemy.hp=15;playerAction(c,{type:'skill',cost:2,damage:10,status:'burn',duration:2});enemyAction(c);assert.equal(c.winner,'hero');});
