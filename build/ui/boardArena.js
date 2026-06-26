import { state } from "../state/gameState.js";
import { getBoardSlots, getCurrentDraftPlayer, getOnlineSelfDraftPool, getOnlineSelfHand, isOnlineRoomActive, } from "../game/queries.js";
import { stripCardText } from "./cardDisplay.js";
import { getCurrentReplayStep } from "./renderHelpers.js";
import { getBoardCardByPosition as getBoardCardByPositionFromSlots, getCardTagKeys, getPlacedCards as getPlacedCardsFromSlots, } from "../game/board.js";
// ── Board cell helpers ────────────────────────────────────────
export function isLastPlacedBoardCell(rowIndex, colIndex) {
    return (state.lastPlacedBoardPosition !== null &&
        state.lastPlacedBoardPosition.rowIndex === rowIndex &&
        state.lastPlacedBoardPosition.colIndex === colIndex);
}
export function getPlacedCards() {
    return getPlacedCardsFromSlots(getBoardSlots());
}
export function getHandCardById(id) {
    var _a, _b, _c, _d, _e, _f, _g;
    if (!id)
        return null;
    if (isOnlineRoomActive()) {
        const onlineDraftCard = (_b = (_a = getOnlineSelfDraftPool()) === null || _a === void 0 ? void 0 : _a.find((card) => card.id === id)) !== null && _b !== void 0 ? _b : null;
        if (onlineDraftCard) {
            return onlineDraftCard;
        }
        const onlineHandCard = (_d = (_c = getOnlineSelfHand()) === null || _c === void 0 ? void 0 : _c.find((card) => card.id === id)) !== null && _d !== void 0 ? _d : null;
        if (onlineHandCard) {
            return onlineHandCard;
        }
    }
    if (state.isDraftPhase) {
        const draftCard = (_f = (_e = getCurrentDraftPlayer()) === null || _e === void 0 ? void 0 : _e.pool.find((card) => card.id === id)) !== null && _f !== void 0 ? _f : null;
        if (draftCard) {
            return draftCard;
        }
    }
    return (_g = state.playerHand.find((card) => card.id === id)) !== null && _g !== void 0 ? _g : null;
}
export function getBoardCardByPosition(rowIndex, colIndex) {
    return getBoardCardByPositionFromSlots(getBoardSlots(), rowIndex, colIndex);
}
export function getUtilityPlacementEffect(card) {
    var _a;
    const effect = card.onPlayEffect;
    const tags = getCardTagKeys(card);
    const isUtilityCard = tags.includes("UTILITY") ||
        String(card.tag || "").toLowerCase() === "utility" ||
        stripCardText(card.tagLabel || "")
            .toLowerCase()
            .includes("tiện ích");
    const fullText = stripCardText([
        card.name,
        card.shortName || "",
        card.description || "",
        card.bonusText || "",
        card.tagLabel || "",
    ].join(" ")).toLowerCase();
    const explicitValue = Number((_a = effect === null || effect === void 0 ? void 0 : effect.effect_value) !== null && _a !== void 0 ? _a : 0);
    const numberMatch = fullText.match(/(?:\+|nhận|hoi|hồi|cộng|thêm)\s*(\d+)/i);
    const inferredValue = numberMatch ? Number(numberMatch[1]) : 1;
    const value = explicitValue > 0 ? explicitValue : inferredValue;
    if (effect === null || effect === void 0 ? void 0 : effect.has_effect) {
        if (effect.effect_type === "RECOVER_XU") {
            return {
                type: "coin",
                value,
                label: `+${value} Xu`,
                icon: "🪙",
            };
        }
        if (effect.effect_type === "RECOVER_LA") {
            return {
                type: "stamina",
                value,
                label: `+${value} Thể lực`,
                icon: "⚡",
            };
        }
        if (effect.effect_type === "GAIN_VP") {
            return {
                type: "vp",
                value,
                label: `+${value} VP`,
                icon: "★",
            };
        }
    }
    /*
    Fallback cho data utility nếu mapper/server chưa truyền onPlayEffect.
    Đọc mô tả/bonus để vẫn hiện đúng hiệu ứng.
  */
    if (!isUtilityCard)
        return null;
    if (fullText.includes("xu") ||
        fullText.includes("tiền") ||
        fullText.includes("coin") ||
        fullText.includes("gold")) {
        return {
            type: "coin",
            value,
            label: `+${value} Xu`,
            icon: "🪙",
        };
    }
    if (fullText.includes("thể lực") ||
        fullText.includes("the luc") ||
        fullText.includes("năng lượng") ||
        fullText.includes("nang luong") ||
        fullText.includes("stamina") ||
        fullText.includes("nl")) {
        return {
            type: "stamina",
            value,
            label: `+${value} Thể lực`,
            icon: "⚡",
        };
    }
    if (fullText.includes("vp") ||
        fullText.includes("điểm") ||
        fullText.includes("diem")) {
        return {
            type: "vp",
            value,
            label: `+${value} VP`,
            icon: "★",
        };
    }
    return {
        type: "vp",
        value,
        label: `+${value} VP`,
        icon: "★",
    };
}
export function renderUtilityEffectFlash(rowIndex, colIndex) {
    if (!state.lastUtilityEffectFlash ||
        state.lastUtilityEffectFlash.rowIndex !== rowIndex ||
        state.lastUtilityEffectFlash.colIndex !== colIndex) {
        return "";
    }
    const { type, value } = state.lastUtilityEffectFlash;
    const icon = type === "coin" ? "🪙" : type === "stamina" ? "⚡" : "★";
    const label = type === "coin"
        ? `+${value} Xu`
        : type === "stamina"
            ? `+${value} Thể lực`
            : `+${value} VP`;
    return `
    <div class="utility-effect-pop utility-effect-pop--${type}" aria-hidden="true">
      <div class="utility-effect-pop__burst"></div>
      <div class="utility-effect-pop__icon">${icon}</div>
      <div class="utility-effect-pop__label">${label}</div>
      <div class="utility-effect-pop__spark utility-effect-pop__spark--1"></div>
      <div class="utility-effect-pop__spark utility-effect-pop__spark--2"></div>
      <div class="utility-effect-pop__spark utility-effect-pop__spark--3"></div>
    </div>
  `;
}
export function getReplayStepForBoardCell(rowIndex, colIndex) {
    var _a;
    if (!state.simulationResult)
        return null;
    const stepIndex = state.simulationResult.replaySteps.findIndex((step) => step.rowIndex === rowIndex && step.dayIndex === colIndex);
    if (stepIndex < 0 || stepIndex > state.simulationReplayIndex) {
        return null;
    }
    return (_a = state.simulationResult.replaySteps[stepIndex]) !== null && _a !== void 0 ? _a : null;
}
export function getBoardCellReplayClass(rowIndex, colIndex) {
    if (!state.simulationResult || colIndex !== state.currentDayIndex)
        return "";
    const currentStep = getCurrentReplayStep();
    const isCurrent = (currentStep === null || currentStep === void 0 ? void 0 : currentStep.rowIndex) === rowIndex && (currentStep === null || currentStep === void 0 ? void 0 : currentStep.dayIndex) === colIndex;
    const stepIndex = state.simulationResult.replaySteps.findIndex((step) => step.rowIndex === rowIndex && step.dayIndex === colIndex);
    const step = stepIndex >= 0 ? state.simulationResult.replaySteps[stepIndex] : null;
    const isProcessed = stepIndex >= 0 && stepIndex < state.simulationReplayIndex;
    const eventClass = (step === null || step === void 0 ? void 0 : step.eventType) && stepIndex <= state.simulationReplayIndex
        ? `board-cell--event-${step.eventType}`
        : "";
    if (isCurrent)
        return `board-cell--replay-current ${eventClass}`.trim();
    if (isProcessed)
        return `board-cell--replay-done ${eventClass}`.trim();
    return "board-cell--replay-pending";
}
