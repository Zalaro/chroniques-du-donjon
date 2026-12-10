export function resolveOnce(room,action,handler){
 room.resolvedActions??=[];
 if(room.resolvedActions.includes(action))return {ok:false,reason:'Action déjà effectuée'};
 const result=handler();if(result?.ok===false)return result;
 room.resolvedActions.push(action);return {ok:true,result};
}
export function rollD20(random=Math.random){const value=Math.floor(random()*20)+1;return Math.max(1,Math.min(20,value));}
export function checkD20(attributeBonus,difficulty,random=Math.random){const roll=rollD20(random);return {roll,bonus:attributeBonus,total:roll+attributeBonus,success:roll===20||(roll!==1&&roll+attributeBonus>=difficulty)};}
