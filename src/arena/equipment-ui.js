// Affichage unique des cinq emplacements et du sac. La session reste au contrôleur.
import {SLOTS,ensureEquipment,isEquipped} from '../core/equipment.js';
const ids={weapon:'slotWeapon',armor:'slotArmor',helmet:'slotHelmet',boots:'slotBoots',accessory:'slotAccessory'};
const icons={weapon:'⚔️',armor:'🛡️',helmet:'🪖',boots:'🥾',accessory:'💍'};
const names={weapon:'Arme',armor:'Armure',helmet:'Casque',boots:'Bottes',accessory:'Bijou'};
const $=id=>document.getElementById(id);
const send=(type,detail)=>window.dispatchEvent(new CustomEvent('cdd:equipment-action',{detail:{type,...detail}}));
export function renderEquipment(session){
 ensureEquipment(session);
 const root=$('equipmentList');if(!root)return;
 root.replaceChildren();root.classList.add('equipmentIconGrid');
 for(const slot of SLOTS){
  const button=$(ids[slot]);if(!button)continue;
  const item=session.equipment[slot];button.replaceChildren();button.classList.toggle('occupied',!!item);
  const icon=document.createElement('span');icon.className='equipSymbol';icon.textContent=item?.icon||icons[slot];
  const title=document.createElement('strong');title.className='equipName';title.textContent=item?.name||names[slot];
  const status=document.createElement('small');status.className=item?'equipStatus equippedStatus':'equipStatus';status.textContent=item?'✓ Équipé · Retirer':'Emplacement vide';
  button.append(icon,title,status);button.title=item?`${item.name} · +${item.bonus||0} · Durabilité ${item.durability??100}% · Cliquer pour retirer`:names[slot]+' vide';
  button.disabled=!item;button.onclick=()=>send('unequip',{slot});
 }
 for(const item of session.inventory){
  const equipped=isEquipped(session,item),button=document.createElement('button');button.type='button';
  button.className='inventoryIcon'+(equipped?' equipped':'');
  const icon=document.createElement('span');icon.className='itemIcon';icon.textContent=item.icon||icons[item.slot]||'🎒';
  const name=document.createElement('small');name.className='itemName';name.textContent=item.name;
  const status=document.createElement('small');status.className='itemStatus';status.textContent=equipped?'✓ Équipé':'Équiper';
  button.append(icon,name,status);button.title=`${item.name} · +${item.bonus||0} · Durabilité ${item.durability??100}%`;
  button.setAttribute('aria-label',button.title+(equipped?' · Déjà équipé':' · Cliquer pour équiper'));
  button.disabled=equipped;button.onclick=()=>send('equip',{id:item.instanceId??item.id});root.append(button);
 }
}
