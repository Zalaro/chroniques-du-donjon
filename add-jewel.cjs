// Ajoute un bijou testable sans modifier la carte ni le combat.
const fs=require('node:fs'),path=require('node:path');
const root=process.cwd(),core=path.join(root,'src/core/expedition.js'),html=path.join(root,'index.html');
if(!fs.existsSync(core)||!fs.existsSync(html))throw Error('Projet introuvable');
let c=fs.readFileSync(core,'utf8'),h=fs.readFileSync(html,'utf8');
if(c.includes('CDD_JEWEL_V0342')){console.log('Déjà appliqué');process.exit(0)}
if(!c.includes('export function shopStock')||!c.includes('export function expeditionStats'))throw Error('Version du moteur incompatible');
if(!h.includes('id="slotAccessory"'))throw Error('Emplacement bijou introuvable');
// Le moteur equipment.js gère déjà accessory. Ajouter un bijou au stock existant.
const anchor=/room\.stock\s*=\s*\[([\s\S]*?)\];/;
if(!anchor.test(c))throw Error('Stock marchand introuvable. Aucun fichier modifié.');
c=c.replace(anchor,(full,items)=>'room.stock=['+items+`,{id:'copper-ring',name:'Anneau de cuivre',icon:'💍',slot:'accessory',bonus:2,crit:0,price:15,sold:false}]; // CDD_JEWEL_V0342`);
// Les nouveaux achats doivent garder un identifiant unique.
if(!c.includes('accessory?.bonus'))console.log('Note : vérifier que expeditionStats additionne le bonus accessoire à attack.');
fs.copyFileSync(core,core+'.bak-jewel');fs.writeFileSync(core,c);
console.log('Anneau de cuivre ajouté au marchand (15 or).');
