export function d20(random=Math.random){return Math.min(20,Math.max(1,Math.floor(random()*20)+1));}
export function testD20(bonus,dc,random=Math.random){const roll=d20(random);return {roll,bonus,total:roll+bonus,success:roll===20||(roll!==1&&roll+bonus>=dc)};}
