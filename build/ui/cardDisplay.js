import { getCardTagKeys } from "../game/board.js";
function getTextFitClass(text, baseClass, mediumThreshold, longThreshold) {
    const len = text.trim().length;
    if (len >= longThreshold)
        return `${baseClass} ${baseClass}--xs`;
    if (len >= mediumThreshold)
        return `${baseClass} ${baseClass}--sm`;
    return baseClass;
}
function getHandTitleClass(name) {
    return getTextFitClass(name, "hand-card__name", 16, 23);
}
function getHandCityClass(city) {
    return getTextFitClass(city, "hand-card__city", 18, 28);
}
function getBoardTitleClass(name) {
    return getTextFitClass(name, "board-mini__name", 12, 18);
}
function getBoardCityClass(city) {
    return getTextFitClass(city, "board-mini__city", 12, 21);
}
function getBoardDisplayName(card) {
    var _a;
    return ((_a = card.shortName) === null || _a === void 0 ? void 0 : _a.trim()) || card.name;
}
function getBoardDisplayCity(card) {
    var _a;
    return ((_a = card.shortCity) === null || _a === void 0 ? void 0 : _a.trim()) || card.city;
}
function getBoardTokenType(card) {
    var _a;
    return (_a = card === null || card === void 0 ? void 0 : card.boardTokenType) !== null && _a !== void 0 ? _a : null;
}
function isBoardDebtToken(card) {
    return getBoardTokenType(card) === "debt";
}
function isBoardLockToken(card) {
    return getBoardTokenType(card) === "lock";
}
function getFocusedTitleClass(name) {
    return getTextFitClass(name, "focused-card__name", 18, 25);
}
function getFocusedCityClass(city) {
    return getTextFitClass(city, "focused-card__city", 18, 28);
}
function getCardBonusBadge(card) {
    var _a;
    const tagKeys = getCardTagKeys(card);
    if (((_a = card.onPlayEffect) === null || _a === void 0 ? void 0 : _a.has_effect) &&
        card.onPlayEffect.effect_type === "GAIN_VP") {
        return `+${card.onPlayEffect.effect_value} VP`;
    }
    if (tagKeys.includes("FOOD")) {
        return "+5 VP";
    }
    if (tagKeys.includes("CULTURE")) {
        return "+8 VP";
    }
    if (tagKeys.includes("ACTION")) {
        return "+10 VP";
    }
    return "";
}
function stripCardText(value) {
    return value
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}
function getDraftPrimaryTag(card) {
    var _a, _b, _c, _d;
    /*
      Không chỉ dựa vào card.tags, vì nếu mapper/data build bị lệch thì tag chính có thể sai.
      ID thật của bộ card có prefix rất rõ:
      SG_FOOD_..., SG_CULT_..., SG_ACT_..., SG_UTIL_...
      Ưu tiên đọc prefix ID trước để draft không bao giờ gom nhầm hết về FOOD.
    */
    const rawId = String((_b = (_a = card.id) !== null && _a !== void 0 ? _a : card.card_id) !== null && _b !== void 0 ? _b : "").toUpperCase();
    if (rawId.includes("_CULT_") || rawId.startsWith("SG_CULT"))
        return "CULTURE";
    if (rawId.includes("_ACT_") || rawId.startsWith("SG_ACT"))
        return "ACTION";
    if (rawId.includes("_UTIL_") || rawId.startsWith("SG_UTIL"))
        return "UTILITY";
    if (rawId.includes("_FOOD_") || rawId.startsWith("SG_FOOD"))
        return "FOOD";
    const tags = ((_c = card.tags) !== null && _c !== void 0 ? _c : []).map((tag) => String(tag).toUpperCase());
    if (tags.includes("CULTURE"))
        return "CULTURE";
    if (tags.includes("ACTION"))
        return "ACTION";
    if (tags.includes("UTILITY"))
        return "UTILITY";
    if (tags.includes("FOOD"))
        return "FOOD";
    const fallbackTag = String((_d = card.tag) !== null && _d !== void 0 ? _d : "").toUpperCase();
    if (fallbackTag === "CULTURE")
        return "CULTURE";
    if (fallbackTag === "ACTION")
        return "ACTION";
    if (fallbackTag === "UTILITY")
        return "UTILITY";
    if (fallbackTag === "FOOD")
        return "FOOD";
    return "UNKNOWN";
}
function formatTurnTimer(seconds) {
    const safeSeconds = Math.max(0, seconds);
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;
    const secondsText = remainingSeconds < 10
        ? `0${remainingSeconds}`
        : `${remainingSeconds}`;
    return `${minutes}:${secondsText}`;
}
function formatSignedVP(value) {
    if (value > 0)
        return `+${value} VP`;
    if (value < 0)
        return `${value} VP`;
    return "0 VP";
}
export { formatSignedVP, formatTurnTimer, getBoardCityClass, getBoardDisplayCity, getBoardDisplayName, getBoardTitleClass, getBoardTokenType, getCardBonusBadge, getDraftPrimaryTag, getFocusedCityClass, getFocusedTitleClass, getHandCityClass, getHandTitleClass, getTextFitClass, isBoardDebtToken, isBoardLockToken, stripCardText, };
