// V0.34.2 - Interface d'equipement : aucun acces direct a localStorage.
// La session appartient exclusivement au controleur d'exploration.
import {SLOTS, ensureEquipment, equip, unequip, isEquipped} from '../core/equipment.js';
const ids={weapon:'slotWeapon',armor:'slotArmor',helmet:'slotHelmet',boots:'slotBoots',accessory:'slotAccessory'};
const icons={weapon:'⚔️',armor:'🛡️',helmet:'🪖',boots:'🥾',accessory:'💍'};
const $=id=>document.getElementById(id);
let currentSession=null;
function send(type,detail){window.dispatchEvent(new CustomEvent('cdd:equipment-action',{detail:{type,...detail}}));}
export function renderEquipment(session){
 currentSession=session;
 ensureEquipment(session);
 const root=$('equipmentList');if(!root)return;
 root.replaceChildren();root.classList.add('equipmentIconGrid');
 for(const item of session.inventory){
  const button=document.createElement('button');button.type='button';
  button.className='inventoryIcon'+(isEquipped(session,item)?' equipped':'');
  const icon = document.createElement('span');
  icon.className = 'itemIcon';
  icon.textContent = item.icon || icons[item.slot] || '🎒';

  const name = document.createElement('small');
  name.className = 'itemName';
  name.textContent = item.name;

  button.append(icon, name);
  button.title=`${item.name} · +${item.bonus||0} · Durabilité ${item.durability??100}%`;
  button.setAttribute('aria-label',button.title);
  button.disabled=isEquipped(session,item);
  button.onclick=()=>send('equip',{id:item.instanceId??item.id});
  root.append(button);
 }
 for(const slot of SLOTS){
  const button=$(ids[slot]);if(!button)continue;
  const item=session.equipment[slot];
  button.classList.toggle('occupied',!!item);
  button.title=item?`${item.name} · +${item.bonus||0} · Cliquer pour retirer`:`Emplacement ${slot} vide`;
  button.onclick=()=>send('unequip',{slot});
 }
}
