import {
    buyFromShop,
    createExpedition,
    encounter,
    equipItem,
    nextFloor,
    repairItem,
    repairPrice,
    sellItem,
    settleCombat,
    shopStock,
    expeditionStats
} from '../core/expedition.js';
import {canMove} from '../core/exploration.js';
import {ensureEquipment, equip, unequip} from '../core/equipment.js';
import {renderEquipment} from './equipment-ui.js';
import {connectProgression} from './progression-bridge.js';

const el = id => document.getElementById(id);
let session = null;
const progression = connectProgression({
    getSession: () => session,
    save: () => save(),
    refresh: () => draw()
});
// V0334_RESTART : confirmation de nouvelle expédition depuis la carte.
// V0333_RESTART : nouvelle expédition depuis la carte ou l'arène.
// V0332_HERO_LOCK : classe et nom choisis une fois par expédition.
function updateCreation() {
    const creating = session?.mode === 'creation';
    el('heroCreation').hidden = !creating;
    el('expeditionLayout').hidden = creating;
    el('restartFromMap').hidden = creating;
    el('restartConfirm').hidden = true;
}

const icons = {start: '🏘️', fight: '⚔️', boss: '🐉', treasure: '🎁', rest: '🔥', shop: '🏪'};

function message(text) {
    el('expeditionMessage').textContent = text
}

function save() {
    try {
        localStorage.setItem('cdd-expedition-v033', JSON.stringify(session))
    } catch {
    }
}

// V0335_SHOP : stock, équipement et achat dans la carte.
// V0336_SHOP_UI : panneaux compacts et actions séparées.
let shopTab = 'buy';

function itemIcon(item) {
    return item.slot === 'weapon' ? '⚔️' : item.slot === 'armor' ? '🛡️' : item.id === 'mana' ? '🔷' : '🧪'
}

function itemDetails(item) {
    return item.slot === 'weapon' ? 'Attaque +' + item.bonus : item.slot === 'armor' ? 'Armure +' + item.bonus : item.id === 'mana' ? '+3 mana' : '+30 PV'
}

function card(item, action, disabled = false, owned = false) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'shopCard';
    b.disabled = disabled;
    b.title = item.name + ' · ' + itemDetails(item);
    const icon = document.createElement('span');
    icon.className = 'shopIcon';
    icon.textContent = itemIcon(item);
    const label = document.createElement('span');
    label.className = 'shopLabel';
    label.textContent = item.name;
    const cost = document.createElement('span');
    cost.className = 'shopCost';
    cost.textContent = !owned && item.price != null ? item.price + ' 🪙' : '';
    b.append(icon, label, cost);
    b.onclick = action;
    return b
}

function drawInventory() {
    const root = el('equipmentList'), shop = el('shopList');
    root.replaceChildren();
    shop.replaceChildren();
    for (const item of session.inventory || []) {
        const worn = session.equipment?.[item.slot]?.instanceId === item.instanceId;
        root.append(card(item, () => {
            if (equip(session, item.instanceId)) {
                message('Équipé : ' + item.name);
                draw();
                save();
            }
        }, worn, true))
    }
    const stock = shopStock(session);
    if (!stock) {
        shop.textContent = '🏪 Trouve une salle marchande.';
        return
    }
    const tabs = document.createElement('div');
    tabs.className = 'shopTabs';
    for (const [id, label] of [['buy', '🛒 Acheter'], ['sell', '💰 Vendre'], ['repair', '🔨 Réparer']]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.className = shopTab === id ? 'active' : '';
        b.onclick = () => {
            shopTab = id;
            drawInventory()
        };
        tabs.append(b)
    }
    shop.append(tabs);
    const list = document.createElement('div');
    list.className = 'shopGrid';
    shop.append(list);
    if (shopTab === 'buy') {
        for (const item of stock) list.append(card(item, () => {
            if (buyFromShop(session, item.id)) {
                message('Achat : ' + item.name);
                draw();
                save()
            }
        }, item.sold || session.gold < item.price));
    } else if (shopTab === 'sell') {
        for (const item of session.inventory || []) {
            const price = Math.max(1, Math.floor((item.bonus || 2) * 2));
            list.append(card({...item, price}, () => {
                if (sellItem(session, item.instanceId)) {
                    message('Vendu : ' + item.name);
                    draw();
                    save()
                }
            }))
        }
    } else {
        for (const item of session.inventory || []) {
            const price = repairPrice(item);
            list.append(card({...item, price}, () => {
                if (repairItem(session, item.instanceId)) {
                    message('Réparé : ' + item.name);
                    draw();
                    save()
                }
            }, (item.durability ?? 100) >= 100 || session.gold < price))
        }
    }
}

// Vue des caractéristiques : les règles restent dans core/expedition.js.
function drawStats() {
    const stats=expeditionStats(session),root=el('heroStatsGrid');
    root.replaceChildren();
    const entries=[
        ['❤️','Vie',`${stats.hp}/${stats.maxHp}`],['🔷','Mana',`${stats.mana}/${stats.maxMana}`],
        ['⚔️','Attaque',stats.attack],['🛡️','Défense',stats.defense],
        ['🎯','Critique',`${stats.criticalChance} %`],['💨','Esquive',`${stats.dodge} %`],
        ['💪','Force',stats.strength],['🏃','Dextérité',stats.dexterity],
        ['🧠','Intelligence',stats.intelligence],['❤️','Constitution',stats.constitution],
        ['🗣️','Charisme',stats.charisma],['📈','Expérience',stats.xp],
        ['🧪','Potions de vie',stats.potions],['🔹','Potions de mana',stats.manaPotions]
    ];
    for(const [icon,label,value] of entries){
        const cell=document.createElement('div');cell.className='heroStat';
        const name=document.createElement('small');name.textContent=icon+' '+label;
        const amount=document.createElement('strong');amount.textContent=value;
        cell.append(name,amount);root.append(cell);
    }
}

function draw() {
    drawInventory();
    renderEquipment(session);
    drawStats();
    const board = el('expeditionMap');
    board.replaceChildren();
    for (let i = 0; i < session.map.rooms.length; i++) {
        const room = session.map.rooms[i], b = document.createElement('button');
        b.type = 'button';
        b.className = 'room ' + (!room ? 'wall' : session.map.pos === i ? 'current' : room.cleared ? 'cleared' : '');
        b.textContent = !room ? '' : session.map.pos === i ? '🟩' : room.visited || canMove(session.map, i) ? icons[room.type] : '❔';
        b.disabled = !canMove(session.map, i) || session.mode !== 'map';
        b.title = room?.type || 'Mur';
        b.addEventListener('click', () => visit(i));
        board.append(b)
    }
    el('expeditionStats').textContent = '🏰 Étage ' + session.map.floor + ' · 🪙 ' + session.gold + ' or · ⭐ ' + session.xp + ' XP · ❤️ ' + session.hero.hp + '/' + session.hero.maxHp + ' · 🔷 ' + session.hero.mana + '/' + session.hero.maxMana + ' · 🧪 ' + session.hero.potions + ' · 🔷🧪 ' + (session.hero.manaPotions || 0);
    el('floorNext').hidden = session.mode !== 'floorClear';
    el('expeditionStart').hidden = session.mode !== 'dead';
}

function showMap() {
    el('expeditionView').hidden = false;
    el('combatView').hidden = true;
    updateCreation();
    draw();
    save()
}

function visit(i) {
    const previous = session.map.pos;
    const e = encounter(session, i);
    if (e && (e.type === 'fight' || e.type === 'boss')) session.lastSafePos = previous;
    if (!e) return;
    if (e.type === 'fight' || e.type === 'boss') {
        save();
        el('expeditionView').hidden = true;
        el('combatView').hidden = false;
        window.expeditionHeroClass = session.heroClass;
        const stats=expeditionStats(session);
        window.startExpeditionCombat({...session.hero,attack:stats.attack,defense:stats.defense}, e.enemy);
        message('Un adversaire apparaît !');
    } else {
        message(e.type === 'shop' ? '🏪 Le marchand te propose ses marchandises.' : e.type === 'treasure' ? '🎁 Coffre : +12 or.' : e.type === 'rest' ? '🔥 Repos : +18 PV.' : 'Salle déjà explorée.');
        showMap()
    }
}

function fresh() {
    session = createExpedition(el('creationClass').value);
    session.hero.nickname = el('heroNickname').value.trim() || session.heroClass;
    session.hero.name = session.hero.nickname;
    el('expeditionClass').value = session.heroClass;
    message('Bienvenue ' + session.hero.nickname + ' ! Trouve le gardien.');
    showMap()
}

// Gestion centralisée des équipements
window.addEventListener('cdd:equipment-action', ({detail}) => {
    if (!session) return;

    ensureEquipment(session);

    let changed = false;

    if (detail.type === 'equip') {
        changed = equip(session, detail.id);
    }

    if (detail.type === 'unequip') {
        changed = unequip(session, detail.slot);
    }

    if (changed) {
        draw();
        save();
    }
});

window.addEventListener('arena:expeditionFinished', ev => {
    if (!session) return;
    const status = settleCombat(session, ev.detail);
    if (status === 'floorClear') message('🏆 Gardien vaincu ! Tu peux descendre à l’étage suivant.'); else if (status === 'fled') message('🏃 Fuite réussie : la salle reste dangereuse. Tu dois vaincre son occupant pour avancer.'); else if (status === 'dead') message('💀 Expédition terminée. Recommence avec un nouveau héros.'); else message('✅ Victoire : or et expérience gagnés.');
    showMap()
});

function restartExpedition() {
    session = createExpedition('Guerrier');
    session.mode = 'creation';
    el('heroNickname').value = '';
    el('creationClass').value = 'Guerrier';
    showMap()
}

window.restartExpedition = restartExpedition;
el('expeditionStart').addEventListener('click', restartExpedition);
el('confirmHero').addEventListener('click', fresh);
el('restartFromMap').addEventListener('click', () => {
    el('restartConfirm').hidden = false
});
el('restartNo').addEventListener('click', () => {
    el('restartConfirm').hidden = true
});
el('restartYes').addEventListener('click', () => {
    el('restartConfirm').hidden = true;
    restartExpedition()
});
el('floorNext').addEventListener('click', () => {
    if (nextFloor(session)) {
        message('Nouvel étage ! La moitié de ta vie maximale a été restaurée.');
        showMap()
    }
});
try {
    const saved = JSON.parse(localStorage.getItem('cdd-expedition-v033'));
    if (saved?.map?.rooms?.length === 49 && saved.hero) {
        session = saved;
        session.mode = session.mode === 'combat' ? 'map' : session.mode
    }
} catch {
}
if (!session) {
    session = createExpedition('Guerrier');
    session.inventory ??= [];
    session.equipment ??= {weapon: null, armor: null};
    session.mode = 'creation';
}
if (!Number.isInteger(session.lastSafePos)) session.lastSafePos = 24;
el('expeditionClass').value = session.heroClass;
el('creationClass').value = session.heroClass;
el('heroNickname').value = session.hero.nickname || '';
showMap();
