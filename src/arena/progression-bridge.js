// Pont V0.35.1 : la session reste exclusivement dans expedition.js.
import {mountLevelUI} from './level-ui.js';
import {gainXp,currentLevelReward} from '../core/progression.js';
export function connectProgression({getSession,save,refresh}){
 const ui=mountLevelUI({getSession,save,refresh});
 return {
  onCombatFinished(previousXp){
   const state=getSession();
   const earned=Math.max(0,(state.xp??0)-previousXp);
   // settleCombat a déjà crédité les XP. Les transférer au moteur sans les doubler.
   state.xp=previousXp;
   if(earned>0)ui.award(earned);
   else if(currentLevelReward(state))ui.show();
   save();
  },
  resume(){if(currentLevelReward(getSession()))ui.show()}
 };
}
