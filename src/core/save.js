export const SAVE_VERSION=1;
export function encodeSave(state){return JSON.stringify({schemaVersion:SAVE_VERSION,state});}
export function decodeSave(text){const data=JSON.parse(text);if(data.schemaVersion!==SAVE_VERSION||!data.state||typeof data.state!=='object')throw new Error('Sauvegarde incompatible');return data.state;}
