import test from 'node:test';import assert from 'node:assert/strict';import {skills} from '../src/data/skills.js';import {offers,learn,applySkill,validateSkill} from '../src/core/skills.js';
test('catalogue valide',()=>assert.ok(skills.every(validateSkill)));
test('trois choix distincts et adaptés à la classe',()=>{const result=offers('Mage',[],()=>.4);assert.equal(result.length,3);assert.equal(new Set(result.map(x=>x.id)).size,3);assert.ok(result.every(s=>s.classes.includes('Mage')))});
test('compétence déjà possédée exclue',()=>assert.ok(!offers('Mage',['rest'],()=>.2).some(x=>x.id==='rest')));
test('restriction de classe',()=>assert.equal(learn({heroClass:'Mage'},skills.find(s=>s.id==='atlas')),false));
test('pas de doublon',()=>{const state={heroClass:'Mage'};assert.equal(learn(state,skills[0]),true);assert.equal(learn(state,skills[0]),false)});
test('soins et mana plafonnés',()=>{const h={hp:49,maxHp:50,mana:3,maxMana:5};assert.equal(applySkill(h,null,skills[0]),true);assert.equal(h.hp,50);assert.equal(h.mana,2)});
test('dégâts et consommation de mana',()=>{const h={hp:50,maxHp:50,mana:4,maxMana:5},e={hp:40};assert.equal(applySkill(h,e,skills.find(s=>s.id==='atlas')),true);assert.equal(e.hp,12);assert.equal(h.mana,1)});
