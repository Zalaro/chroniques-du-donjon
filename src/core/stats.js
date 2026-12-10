// Calculs purs : aucune dépendance au DOM, aucun stockage.
export const SLOTS = ['weapon','armor','helmet','boots','accessory'];
export function calculateStats(hero, catalogue = {blessings: []}) {
  const base = hero.base ?? {hp: 70,attack: 10,armor: 0,mana: 5};
  const equipped = hero.equipment ?? {};
  const boons = (hero.blessings ?? []).map(id => catalogue.blessings?.find(b => b.id === id)).filter(Boolean);
  const bonus = effect => boons.filter(b => b.effect === effect).reduce((n,b) => n+b.value,0);
  const item = key => equipped[key] ?? {};
  return {
    maxHp: Math.max(1,base.hp + bonus('sante') + (hero.level-1||0)*8),
    attack: Math.max(0,base.attack + bonus('attaque') + (item('weapon').bonus||0) + (item('accessory').bonus||0)),
    armor: Math.max(0,base.armor + (item('armor').bonus||0)+(item('helmet').bonus||0)+(item('boots').bonus||0)),
    maxMana: Math.max(0,base.mana+bonus('mana_max')),
    criticalChance: Math.max(0,Math.min(100,(base.crit||0)+(item('accessory').crit||0)+bonus('chance_critique')))
  };
}
