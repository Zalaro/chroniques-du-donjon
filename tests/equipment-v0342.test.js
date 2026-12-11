import test from 'node:test';import assert from 'node:assert/strict';import {SLOTS,ensureEquipment,equip,unequip,isEquipped,equipmentBonuses} from '../src/core/equipment.js';
test('cinq emplacements disponibles',()=>{const s={};ensureEquipment(s);assert.deepEqual(Object.keys(s.equipment),SLOTS)});
for(const slot of SLOTS)test(slot+' équiper puis retirer',()=>{const item={instanceId:slot,slot,bonus:4};const s={inventory:[item]};assert.equal(equip(s,slot),true);assert.equal(isEquipped(s,item),true);assert.equal(unequip(s,slot),true);assert.equal(s.inventory.length,1);assert.equal(isEquipped(s,item),false)});
test('remplacement sans perte',()=>{const a={instanceId:'a',slot:'weapon',bonus:2},b={instanceId:'b',slot:'weapon',bonus:7},s={inventory:[a,b]};equip(s,'a');equip(s,'b');assert.equal(s.inventory.length,2);assert.equal(equipmentBonuses(s).attack,7)});
test('bonus des cinq emplacements',()=>{const s={inventory:SLOTS.map((slot,i)=>({instanceId:String(i),slot,bonus:5}))};for(let i=0;i<5;i++)equip(s,String(i));assert.equal(equipmentBonuses(s).attack,10);assert.equal(equipmentBonuses(s).armor,15)});
test('objet inconnu refusé',()=>assert.equal(equip({inventory:[]},'absent'),false));
