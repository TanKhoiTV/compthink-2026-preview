import { state } from "../state/gameState.js";
import { getUtilityPlacementEffect } from "../ui/boardArena.js";
import { rerenderArena } from "../ui/arenaRenderer.js";
import { playGameSound } from "../audio/gameAudio.js";
export function triggerUtilityEffectFlash(params) {
    const flashId = Date.now();
    state.lastUtilityEffectFlash = Object.assign(Object.assign({}, params), { id: flashId });
    state.resourceOrbFlashType = params.type;
    window.setTimeout(() => {
        var _a;
        if (((_a = state.lastUtilityEffectFlash) === null || _a === void 0 ? void 0 : _a.id) === flashId) {
            state.lastUtilityEffectFlash = null;
        }
        if (state.resourceOrbFlashType === params.type) {
            state.resourceOrbFlashType = null;
        }
        rerenderArena();
    }, 1050);
}
export function applyUtilityPlacementEffect(card, rowIndex, colIndex) {
    const effect = getUtilityPlacementEffect(card);
    if (!effect)
        return false;
    if (effect.type === "coin") {
        state.eventResourceModifier = Object.assign(Object.assign({}, state.eventResourceModifier), { coin: state.eventResourceModifier.coin + effect.value });
        playGameSound("eventPromo");
    }
    else if (effect.type === "stamina") {
        state.eventResourceModifier = Object.assign(Object.assign({}, state.eventResourceModifier), { stamina: state.eventResourceModifier.stamina + effect.value });
        playGameSound("eventPromo");
    }
    else if (effect.type === "vp") {
        state.accumulatedVP += effect.value;
        playGameSound("eventPromo");
    }
    triggerUtilityEffectFlash({
        rowIndex,
        colIndex,
        type: effect.type,
        value: effect.value,
    });
    return true;
}
