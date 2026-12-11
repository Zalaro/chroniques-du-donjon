import test from 'node:test';import assert from 'node:assert/strict';
import {gainXp,currentLevelReward,chooseLevelReward,xpThreshold} from '../src/core/progression.js';
test('gain niveau et trois propositions',()=>{const s={heroClass:'Mage',level:1,xp:0,skills:[]};assert.equal(gainXp(s,40,()=>.3),1);assert.equal(s.level,2);assert.equal(currentLevelReward(s).options.length,3)});
test('choix unique puis retrait de la récompense',()=>{const s={heroClass:'Guerrier',level:1,xp:0,skills:[]};gainXp(s,40,()=>.2);const id=currentLevelReward(s).options[0];assert.equal(chooseLevelReward(s,id),true);assert.equal(chooseLevelReward(s,id),false);assert.ok(s.skills.includes(id))});
test('montées multiples sans écraser les choix',()=>{const s={heroClass:'Voleur',level:1,xp:0,skills:[]};assert.equal(gainXp(s,200,()=>.5),3);assert.equal(s.pendingLevelRewards.length,3)});
test('sauvegarde JSON conserve les choix',()=>{const s={heroClass:'Mage',level:1,xp:0,skills:[]};gainXp(s,40,()=>.3);assert.deepEqual(JSON.parse(JSON.stringify(s)).pendingLevelRewards,s.pendingLevelRewards)});
test('XP négatifs refusés',()=>assert.throws(()=>gainXp({},-1)));
