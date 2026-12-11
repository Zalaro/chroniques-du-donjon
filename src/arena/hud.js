// V0.34 - Presentation uniquement. Aucun calcul de combat modifie.
const el=id=>document.getElementById(id);
const original=el('expeditionStats');const header=el('resourceHeader');const layout=el('expeditionLayout');const creation=el('heroCreation');
function sync(){header.hidden=!creation.hidden;

 const text=original?.textContent||'';
 const parts=text.split(' · ');
 const find=(mark)=>parts.find(x=>x.includes(mark))||'';
 el('hudFloor').textContent=find('🏰')||'🏰 Étage 1';el('hudGold').textContent=find('🪙')||'🪙 0 or';el('hudXp').textContent=find('⭐')||'⭐ 0 XP';
 const hp=find('❤️'),mana=parts.find(x=>x.includes('🔷')&&!x.includes('🧪'))||'';
 el('hudHpText').textContent=hp||'❤️ Vie';el('hudManaText').textContent=mana||'🔷 Mana';
 function fill(text,id){const m=text.match(/(\d+)\s*\/\s*(\d+)/);el(id).style.width=m&&Number(m[2])>0?Math.max(0,Math.min(100,100*Number(m[1])/Number(m[2])))+'%':'0%'}
 fill(hp,'hudHpBar');fill(mana,'hudManaBar');
 el('hudPotions').textContent=parts.find(x=>x.includes('🧪')&&!x.includes('🔷'))||'🧪 0';el('hudManaPotions').textContent=parts.find(x=>x.includes('🔷🧪'))||'🔹 0';
 const merchant=el('shopList'),section=el('merchantSection');if(section&&merchant)section.hidden=merchant.textContent.includes('Trouve une salle marchande.')||!merchant.textContent.trim();
 const slots=el('equipmentList');const buttons=slots?.querySelectorAll('button')||[];for(const [id,index] of [['slotWeapon',0],['slotArmor',1]]){const target=el(id);if(!target)continue;const b=buttons[index];if(b){target.title=b.title||b.textContent;target.classList.add('occupied')}else{target.classList.remove('occupied')}}
}
new MutationObserver(sync).observe(original,{subtree:true,childList:true,characterData:true});
const shop=el('shopList');if(shop)new MutationObserver(sync).observe(shop,{subtree:true,childList:true,characterData:true});
const inventory=el('equipmentList');if(inventory)new MutationObserver(sync).observe(inventory,{subtree:true,childList:true,characterData:true});
sync();

