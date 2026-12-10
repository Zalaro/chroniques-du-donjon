export function validateCatalogue(c){
 if(!c||!Array.isArray(c.monsters)||!c.monsters.length||!Array.isArray(c.items)||!Array.isArray(c.blessings))return 'Catalogue incomplet';
 if(!c.monsters.every(m=>typeof m.name==='string'&&Number.isFinite(m.hp)&&m.hp>0&&Number.isFinite(m.atk)&&m.atk>=0))return 'Monstre invalide';
 if(!c.items.every(i=>typeof i.name==='string'&&['weapon','armor','helmet','boots','accessory'].includes(i.slot)&&Number.isFinite(i.bonus)))return 'Objet invalide';
 if(new Set(c.blessings.map(b=>b.id)).size!==c.blessings.length)return 'Identifiants de bénédictions dupliqués';
 return null;
}
