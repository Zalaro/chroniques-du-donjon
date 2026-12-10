export function acceptQuest(state,definition,maxActive=1){
 state.quests??=[];state.questHistory??=[];
 if(state.quests.length>=maxActive)return {ok:false,reason:'Limite de quêtes actives'};
 if([...state.quests,...state.questHistory].some(q=>q.id===definition.id))return {ok:false,reason:'Quête déjà connue'};
 state.quests.push({...definition,progress:0,status:'active'});return {ok:true};
}
export function progressQuest(state,id,amount=1){const q=state.quests?.find(q=>q.id===id);if(!q||q.status!=='active')return false;q.progress=Math.min(q.goal,q.progress+Math.max(0,amount));if(q.progress>=q.goal)q.status='ready';return true;}
export function claimQuest(state,id){const i=state.quests?.findIndex(q=>q.id===id)??-1;if(i<0)return false;const q=state.quests[i];if(q.status!=='ready')return false;state.gold+=(q.reward?.gold||0);state.keys+=(q.reward?.keys||0);q.status='completed';state.questHistory??=[];state.questHistory.push(q);state.quests.splice(i,1);return true;}
