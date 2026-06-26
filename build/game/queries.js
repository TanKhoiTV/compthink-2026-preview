import { onlineClientState } from "../online/socketClient.js";
import { currentPlayerId, initialDeck, playerIds, state, } from "../state/gameState.js";
import { calculateScoreBreakdown as calculateScoreBreakdownFromCards, } from "./scoring.js";
import { getCurrentDayPlacedCards as getCurrentDayPlacedCardsFromSlots, } from "./board.js";
import { getRemainingResources as getRemainingResourcesFromTotals } from "./resources.js";
import { HAND_SIZE, STARTING_COIN, STARTING_STAMINA } from "./constants.js";
import { getActiveDraftPlayerIndex, getCurrentDraftPlayer as getCurrentDraftPlayerFromDraft, } from "./draft.js";
import { getBoardDisplayName } from "../ui/cardDisplay.js";
const FALLBACK_CARD_IMAGE = "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=80";
// ── Local helpers ──
export function getOnlinePlayer(playerId) {
    var _a;
    if (!playerId || !onlineClientState.roomState)
        return null;
    return (_a = onlineClientState.roomState.players[playerId]) !== null && _a !== void 0 ? _a : null;
}
export function getOnlineSelfState() {
    var _a, _b;
    return (_b = (_a = onlineClientState.roomState) === null || _a === void 0 ? void 0 : _a.self) !== null && _b !== void 0 ? _b : null;
}
export function getOnlinePlayerBoard(playerId) {
    var _a, _b;
    return (_b = (_a = getOnlinePlayer(playerId)) === null || _a === void 0 ? void 0 : _a.board) !== null && _b !== void 0 ? _b : null;
}
function getCurrentOnlinePlayerId() {
    var _a;
    return (_a = onlineClientState.playerId) !== null && _a !== void 0 ? _a : currentPlayerId;
}
function getOnlineScoreForPlayer(playerId) {
    var _a, _b;
    if (!playerId || !onlineClientState.roomState)
        return null;
    return (_b = (_a = onlineClientState.roomState.players[playerId]) === null || _a === void 0 ? void 0 : _a.score) !== null && _b !== void 0 ? _b : null;
}
function getKnownOnlineCardById(cardId) {
    var _a, _b, _c, _d, _e, _f;
    const onlineSelf = getOnlineSelfState();
    const allKnownCards = [
        ...((_a = state.onlineDraftDisplayPool) !== null && _a !== void 0 ? _a : []),
        ...((_b = state.onlineDraftPendingPool) !== null && _b !== void 0 ? _b : []),
        ...((_c = onlineSelf === null || onlineSelf === void 0 ? void 0 : onlineSelf.draftPool) !== null && _c !== void 0 ? _c : []),
        ...((_d = onlineSelf === null || onlineSelf === void 0 ? void 0 : onlineSelf.pickedDraftCards) !== null && _d !== void 0 ? _d : []),
        ...((_e = onlineSelf === null || onlineSelf === void 0 ? void 0 : onlineSelf.hand) !== null && _e !== void 0 ? _e : []),
        ...state.playerHand,
        ...initialDeck,
    ];
    return (_f = allKnownCards.find((card) => card.id === cardId)) !== null && _f !== void 0 ? _f : null;
}
function createDebtTokenCard(params) {
    return {
        id: `debt_token_${params.rowIndex}_${params.colIndex}_${Date.now()}`,
        name: params.lockedReason ? "Nợ + Kiệt sức" : "Token Nợ",
        shortName: params.lockedReason ? "Nợ + Kiệt sức" : "Token Nợ",
        city: `Trả ${params.amount} xu`,
        shortCity: `Trả ${params.amount} xu`,
        image: FALLBACK_CARD_IMAGE,
        rarity: "common",
        rarityLabel: "!",
        vp: 0,
        coin: 0,
        stamina: 0,
        tag: "utility",
        tagLabel: "Nợ",
        tags: ["UTILITY"],
        icon: "💸",
        description: `Bấm để trả ${params.amount} xu. Nếu không trả trước khi hết ngày sẽ bị -20 VP.`,
        bonusText: "Không trả nợ: -20 VP",
        boardTokenType: "debt",
        debtAmount: params.amount,
        lockedReason: params.lockedReason,
        sourceCardName: params.sourceCardName,
    };
}
export function createExhaustLockTokenCard(params) {
    return {
        id: `exhaust_lock_${params.rowIndex}_${params.colIndex}_${Date.now()}`,
        name: "Bị khóa",
        shortName: "Bị khóa",
        city: "Kiệt sức",
        shortCity: "Kiệt sức",
        image: FALLBACK_CARD_IMAGE,
        rarity: "common",
        rarityLabel: "!",
        vp: 0,
        coin: 0,
        stamina: 0,
        tag: "utility",
        tagLabel: "Khóa",
        tags: ["UTILITY"],
        icon: "🔒",
        description: `Ô này bị khóa vì đã vay thể lực ở ${params.sourceCardName}.`,
        bonusText: "Không thể xếp bài vào ô này.",
        boardTokenType: "lock",
        lockedReason: "Kiệt sức",
        sourceCardName: params.sourceCardName,
    };
}
function createCardFromPublicBoardCell(cell) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const knownCard = getKnownOnlineCardById(cell.cardId);
    if (knownCard && !cell.type) {
        return knownCard;
    }
    if (cell.type === "debt") {
        return Object.assign(Object.assign({}, createDebtTokenCard({
            rowIndex: 0,
            colIndex: 0,
            amount: (_a = cell.debtAmount) !== null && _a !== void 0 ? _a : 0,
            sourceCardName: (_c = (_b = cell.sourceCardName) !== null && _b !== void 0 ? _b : cell.name) !== null && _c !== void 0 ? _c : "Lá đã vay",
            lockedReason: cell.lockedReason,
        })), { id: cell.cardId });
    }
    if (cell.type === "lock") {
        return Object.assign(Object.assign({}, createExhaustLockTokenCard({
            rowIndex: 0,
            colIndex: 0,
            sourceCardName: (_e = (_d = cell.sourceCardName) !== null && _d !== void 0 ? _d : cell.name) !== null && _e !== void 0 ? _e : "Lá đã vay thể lực",
        })), { id: cell.cardId });
    }
    const fallbackName = (_f = cell.name) !== null && _f !== void 0 ? _f : cell.cardId;
    const normalizedTag = cell.tag || "food";
    return {
        id: cell.cardId,
        name: fallbackName,
        shortName: fallbackName,
        city: "",
        shortCity: "",
        image: (_g = cell.image) !== null && _g !== void 0 ? _g : FALLBACK_CARD_IMAGE,
        rarity: "common",
        rarityLabel: "★",
        vp: cell.vp,
        coin: (_h = cell.coin) !== null && _h !== void 0 ? _h : 0,
        stamina: (_j = cell.stamina) !== null && _j !== void 0 ? _j : 0,
        tag: normalizedTag,
        tagLabel: normalizedTag,
        tags: [normalizedTag.toUpperCase()],
        icon: cell.icon,
        description: "",
        bonusText: "",
    };
}
function convertOnlineBoardToBoardSlots(playerId) {
    const onlineBoard = getOnlinePlayerBoard(playerId);
    if (!onlineBoard)
        return null;
    return onlineBoard.map((row) => {
        return row.map((cell) => {
            if (!cell)
                return null;
            return createCardFromPublicBoardCell(cell);
        });
    });
}
export function getCurrentDayPlacedCards(dayIndex = state.currentDayIndex) {
    return getCurrentDayPlacedCardsFromSlots(getBoardSlots(), dayIndex);
}
export function getSelfPlanningConfirmLockSignature() {
    var _a, _b, _c;
    const playerId = onlineClientState.playerId;
    const roomState = onlineClientState.roomState;
    if (!playerId || !roomState) {
        return "";
    }
    const handIds = ((_a = roomState.self.hand) !== null && _a !== void 0 ? _a : []).map((card) => card.id).join(",");
    const dayIndex = roomState.dayIndex;
    const board = (_c = (_b = roomState.players[playerId]) === null || _b === void 0 ? void 0 : _b.board) !== null && _c !== void 0 ? _c : [];
    const dayBoard = board
        .map((row) => row[dayIndex])
        .map((cell) => { var _a; return (_a = cell === null || cell === void 0 ? void 0 : cell.cardId) !== null && _a !== void 0 ? _a : "-"; })
        .join(",");
    return `${dayIndex}|${handIds}|${dayBoard}`;
}
export function getSimulationEventResourceModifier(result) {
    if (!result) {
        return {
            coin: 0,
            stamina: 0,
        };
    }
    return result.replaySteps.reduce((sum, step) => {
        var _a;
        return {
            coin: sum.coin,
            stamina: sum.stamina + ((_a = step.eventStaminaDelta) !== null && _a !== void 0 ? _a : 0),
        };
    }, {
        coin: 0,
        stamina: 0,
    });
}
// ── Online room state ──
export function isOnlineRoomActive() {
    return Boolean(onlineClientState.roomId &&
        onlineClientState.playerId &&
        onlineClientState.roomState);
}
export function getDisplayPlayerName() {
    var _a, _b;
    const selfPlayerId = (_a = onlineClientState.playerId) !== null && _a !== void 0 ? _a : currentPlayerId;
    const onlineSelf = getOnlinePlayer(selfPlayerId);
    return (_b = onlineSelf === null || onlineSelf === void 0 ? void 0 : onlineSelf.name) !== null && _b !== void 0 ? _b : "Player";
}
export function getOnlineSelfPublicPlayer() {
    var _a;
    const selfPlayerId = onlineClientState.playerId;
    if (!selfPlayerId || !onlineClientState.roomState)
        return null;
    return (_a = onlineClientState.roomState.players[selfPlayerId]) !== null && _a !== void 0 ? _a : null;
}
// ── Online rankings ──
export function getOnlineSelfScore() {
    var _a;
    return getOnlineScoreForPlayer((_a = onlineClientState.playerId) !== null && _a !== void 0 ? _a : currentPlayerId);
}
export function getOnlineFinalRankings() {
    const roomState = onlineClientState.roomState;
    if (!roomState)
        return [];
    return playerIds
        .map((playerId) => {
        const player = roomState.players[playerId];
        return {
            playerId,
            name: player.name,
            score: player.score,
            coin: player.coin,
            stamina: player.stamina,
            usedSlots: player.usedSlots,
            isConnected: player.isConnected,
        };
    })
        .sort((first, second) => {
        if (second.score !== first.score)
            return second.score - first.score;
        if (second.coin !== first.coin)
            return second.coin - first.coin;
        return second.stamina - first.stamina;
    });
}
export function getMidGameRankings() {
    const roomState = onlineClientState.roomState;
    if (!roomState)
        return [];
    return playerIds
        .map((playerId) => {
        var _a, _b, _c, _d, _e, _f, _g;
        const player = roomState.players[playerId];
        return {
            playerId,
            name: (_a = player === null || player === void 0 ? void 0 : player.name) !== null && _a !== void 0 ? _a : playerId.toUpperCase(),
            score: (_b = player === null || player === void 0 ? void 0 : player.score) !== null && _b !== void 0 ? _b : 0,
            coin: (_c = player === null || player === void 0 ? void 0 : player.coin) !== null && _c !== void 0 ? _c : STARTING_COIN,
            stamina: (_d = player === null || player === void 0 ? void 0 : player.stamina) !== null && _d !== void 0 ? _d : STARTING_STAMINA,
            usedSlots: (_e = player === null || player === void 0 ? void 0 : player.usedSlots) !== null && _e !== void 0 ? _e : 0,
            isConnected: (_f = player === null || player === void 0 ? void 0 : player.isConnected) !== null && _f !== void 0 ? _f : false,
            hasJoined: (_g = player === null || player === void 0 ? void 0 : player.hasJoined) !== null && _g !== void 0 ? _g : false,
        };
    })
        .filter((player) => player.hasJoined || player.isConnected)
        .sort((a, b) => {
        if (b.score !== a.score)
            return b.score - a.score;
        if (b.usedSlots !== a.usedSlots)
            return b.usedSlots - a.usedSlots;
        return a.playerId.localeCompare(b.playerId);
    });
}
export function isOnlinePlanningPhase() {
    var _a;
    return (isOnlineRoomActive() && ((_a = onlineClientState.roomState) === null || _a === void 0 ? void 0 : _a.phase) === "planning");
}
export function isSelfPlanningConfirmed() {
    const playerId = onlineClientState.playerId;
    const roomState = onlineClientState.roomState;
    if (!playerId || !(roomState === null || roomState === void 0 ? void 0 : roomState.players[playerId])) {
        return false;
    }
    if (roomState.players[playerId].planningConfirmed === true) {
        return true;
    }
    return (state.selfPlanningConfirmPending &&
        state.planningConfirmLockSignature !== "" &&
        state.planningConfirmLockSignature === getSelfPlanningConfirmLockSignature());
}
export function isDraftDealVisualActive() {
    return (state.isDraftCenterDealing ||
        state.isInitialDealInProgress ||
        Date.now() < state.draftDealVisualEndsAt);
}
// ── Board slots ──
export function getBoardSlots() {
    if (isOnlineRoomActive()) {
        const onlineBoard = convertOnlineBoardToBoardSlots(getCurrentOnlinePlayerId());
        if (onlineBoard) {
            return onlineBoard;
        }
    }
    return state.playerBoards[currentPlayerId];
}
// ── Score breakdown ──
function calculateScoreBreakdown() {
    return calculateScoreBreakdownFromCards({
        placedCards: getCurrentDayPlacedCards(),
        getBoardDisplayName,
    });
}
export function getCurrentScoreBreakdown() {
    if (!state.simulationResult) {
        return calculateScoreBreakdown();
    }
    return {
        baseVP: state.simulationResult.baseVP,
        bonusVP: state.simulationResult.bonusVP,
        totalVP: state.simulationResult.finalVP,
        spentCoin: state.simulationResult.spentCoin,
        spentStamina: state.simulationResult.spentStamina +
            getSimulationEventStaminaPenalty(state.simulationResult),
        usedSlots: state.simulationResult.usedSlots,
        lines: state.simulationResult.lines,
    };
}
export function getBoardTotals() {
    const breakdown = state.simulationResult
        ? getCurrentScoreBreakdown()
        : calculateScoreBreakdown();
    return {
        // Điểm chỉ cộng vào tổng sau khi replay ngày hiện tại chạy xong.
        vp: state.accumulatedVP,
        coin: breakdown.spentCoin,
        stamina: breakdown.spentStamina,
        usedSlots: breakdown.usedSlots,
    };
}
// ── Resources ──
export function getRemainingResources() {
    /*
      Online phải lấy trực tiếp coin/stamina từ server state.
      Trước đó hàm này vẫn tính STARTING - cost trên board nên discard ở server đã cộng tài nguyên
      nhưng UI orb không đổi.
    */
    if (isOnlineRoomActive()) {
        const onlineSelf = getOnlineSelfPublicPlayer();
        if (onlineSelf) {
            return {
                coin: onlineSelf.coin,
                stamina: onlineSelf.stamina,
            };
        }
    }
    const remaining = getRemainingResourcesFromTotals({
        totals: getBoardTotals(),
        startingCoin: STARTING_COIN,
        startingStamina: STARTING_STAMINA,
    });
    return {
        coin: remaining.coin +
            state.discardedResourceBonus.coin +
            state.eventResourceModifier.coin,
        stamina: remaining.stamina +
            state.discardedResourceBonus.stamina +
            state.eventResourceModifier.stamina,
    };
}
// ── Stamin penalty ──
export function getSimulationEventStaminaPenalty(result) {
    const modifier = getSimulationEventResourceModifier(result);
    return Math.abs(Math.min(0, modifier.stamina));
}
// ── Online self hand ──
export function getOnlineSelfHand() {
    var _a, _b;
    return (_b = (_a = getOnlineSelfState()) === null || _a === void 0 ? void 0 : _a.hand) !== null && _b !== void 0 ? _b : null;
}
// ── Draft pool pass ──
export function isOnlineInterRoundPoolPassActive() {
    return state.isPassingDraftCards && !state.isOnlineFinalDraftReturnAnimating;
}
export function getPickedDraftCount() {
    var _a, _b, _c, _d, _e, _f;
    if (isOnlineRoomActive()) {
        return (_c = (_b = (_a = getOnlineSelfState()) === null || _a === void 0 ? void 0 : _a.pickedDraftCards) === null || _b === void 0 ? void 0 : _b.length) !== null && _c !== void 0 ? _c : 0;
    }
    return ((_f = (_e = (_d = getCurrentDraftPlayerFromDraft(state.draftPlayers, getActiveDraftPlayerIndex())) === null || _d === void 0 ? void 0 : _d.picked) === null || _e === void 0 ? void 0 : _e.length) !== null && _f !== void 0 ? _f : 0);
}
export function shouldShowDraftPickPool() {
    var _a, _b;
    if (!state.isDraftPhase)
        return false;
    if (state.isOnlineFinalDraftReturnAnimating)
        return false;
    if (isOnlineInterRoundPoolPassActive()) {
        const passPool = (_a = state.onlineDraftPassSnapshotPool) !== null && _a !== void 0 ? _a : state.onlineDraftDisplayPool;
        if (passPool === null || passPool === void 0 ? void 0 : passPool.length)
            return true;
    }
    if (state.isPassingDraftCards && ((_b = state.draftPassDisplayPool) === null || _b === void 0 ? void 0 : _b.length)) {
        return true;
    }
    if (getPickedDraftCount() >= HAND_SIZE)
        return false;
    return true;
}
export function isDraftPoolToggleBlocked() {
    return (state.isDraftPoolCollapseAnimating ||
        state.isDraftPickFlying ||
        state.isPassingDraftCards ||
        state.isOnlineFinalDraftReturnAnimating);
}
// ── Planning confirm progress ──
export function getServerPlanningConfirmProgress() {
    const roomState = onlineClientState.roomState;
    if (!roomState) {
        return { total: 0, confirmed: 0 };
    }
    const connectedPlayerIds = playerIds.filter((playerId) => {
        const player = roomState.players[playerId];
        return (player === null || player === void 0 ? void 0 : player.isConnected) === true && (player === null || player === void 0 ? void 0 : player.hasJoined) === true;
    });
    const confirmedCount = connectedPlayerIds.filter((playerId) => {
        var _a;
        return ((_a = roomState.players[playerId]) === null || _a === void 0 ? void 0 : _a.planningConfirmed) === true;
    }).length;
    return {
        total: connectedPlayerIds.length,
        confirmed: confirmedCount,
    };
}
export function getPlanningConfirmStatusLabel() {
    var _a, _b;
    const roomState = onlineClientState.roomState;
    const serverProgress = getServerPlanningConfirmProgress();
    if ((roomState === null || roomState === void 0 ? void 0 : roomState.phase) === "simulation") {
        return "Đang quét...";
    }
    if (serverProgress.total <= 0) {
        return "";
    }
    const selfServerConfirmed = ((_b = roomState === null || roomState === void 0 ? void 0 : roomState.players[(_a = onlineClientState.playerId) !== null && _a !== void 0 ? _a : "p1"]) === null || _b === void 0 ? void 0 : _b.planningConfirmed) === true;
    if (isSelfPlanningConfirmed() && !selfServerConfirmed) {
        if (state.planningConfirmRetryCount > 8) {
            if (serverProgress.total <= 1) {
                return "Không kết nối server • chạy: cd TREKPOLOGY/server && npm start";
            }
            return "Không nhận phản hồi server • thử reload trang";
        }
        if (serverProgress.total <= 1) {
            return "Đã xác nhận • đang chạy lịch trình...";
        }
        if (serverProgress.total > 1) {
            const waitingCount = Math.max(0, serverProgress.total - serverProgress.confirmed - 1);
            return `Đã xác nhận • chờ ${waitingCount} người (${serverProgress.confirmed + 1}/${serverProgress.total})`;
        }
        return "Đã xác nhận • đang đồng bộ server...";
    }
    if (serverProgress.confirmed >= serverProgress.total) {
        return "Đủ người xác nhận • đang quét...";
    }
    if (isSelfPlanningConfirmed()) {
        const waitingCount = serverProgress.total - serverProgress.confirmed;
        return `Đã xác nhận • chờ ${waitingCount} người (${serverProgress.confirmed}/${serverProgress.total})`;
    }
    if (serverProgress.total > 1) {
        return `Cần tất cả online xác nhận (${serverProgress.confirmed}/${serverProgress.total})`;
    }
    return "";
}
// ── Draft queries ──
// ── Internal helpers ──
function getOnlineSelectedDraftCardId() {
    var _a, _b;
    return (_b = (_a = getOnlineSelfState()) === null || _a === void 0 ? void 0 : _a.selectedDraftCardId) !== null && _b !== void 0 ? _b : null;
}
function getDraftVisualSelectedCardId() {
    var _a;
    return (_a = getOnlineSelectedDraftCardId()) !== null && _a !== void 0 ? _a : state.draftSelectedCardId;
}
export function getOnlineSelfDraftPool() {
    var _a, _b;
    return ((_b = (_a = getOnlineSelfState()) === null || _a === void 0 ? void 0 : _a.draftPool) !== null && _b !== void 0 ? _b : null);
}
export function getOnlineDraftDisplayPool() {
    var _a, _b;
    if (!isOnlineRoomActive())
        return null;
    const serverPool = getOnlineSelfDraftPool();
    /*
      Fix online draft bị mất bài ở tab khác:
      server vẫn có state.self.draftPool nhưng client đôi khi đang giữ
      state.onlineDraftDisplayPool rỗng/null do animation/pass state. Khi đó UI không render bài,
      dù hết giờ server vẫn auto-pick được. Luôn fallback về serverPool nếu có bài.
    */
    if (state.isPassingDraftCards && !state.isOnlineFinalDraftReturnAnimating) {
        const passPool = (_a = state.onlineDraftPassSnapshotPool) !== null && _a !== void 0 ? _a : state.onlineDraftDisplayPool;
        if (passPool && passPool.length > 0) {
            return passPool;
        }
        return passPool !== null && passPool !== void 0 ? passPool : serverPool;
    }
    if ((state.isInitialDealInProgress || state.isDraftCenterDealing) &&
        state.onlineDraftDisplayPool &&
        state.onlineDraftDisplayPool.length > 0) {
        return state.onlineDraftDisplayPool;
    }
    if (state.onlineDraftDisplayPool && state.onlineDraftDisplayPool.length > 0) {
        return state.onlineDraftDisplayPool;
    }
    if (serverPool && serverPool.length > 0) {
        state.onlineDraftDisplayPool = [...serverPool];
        return state.onlineDraftDisplayPool;
    }
    return (_b = state.onlineDraftDisplayPool) !== null && _b !== void 0 ? _b : serverPool;
}
export function getCurrentDraftPlayer() {
    return getCurrentDraftPlayerFromDraft(state.draftPlayers, getActiveDraftPlayerIndex());
}
export function shouldShowDraftWaitBanner() {
    if (!state.isDraftPhase ||
        isDraftDealVisualActive() ||
        state.isPassingDraftCards) {
        return false;
    }
    if (!state.draftHandPendingCardId)
        return false;
    if (!isOnlineRoomActive())
        return false;
    const connectedCount = playerIds.filter((playerId) => {
        var _a, _b;
        return (_b = (_a = onlineClientState.roomState) === null || _a === void 0 ? void 0 : _a.players[playerId]) === null || _b === void 0 ? void 0 : _b.isConnected;
    }).length;
    return connectedCount > 1;
}
export function getConfirmedPickedDraftCards() {
    var _a, _b, _c, _d;
    if (isOnlineRoomActive()) {
        return ((_b = (_a = getOnlineSelfState()) === null || _a === void 0 ? void 0 : _a.pickedDraftCards) !== null && _b !== void 0 ? _b : []);
    }
    return (_d = (_c = getCurrentDraftPlayer()) === null || _c === void 0 ? void 0 : _c.picked) !== null && _d !== void 0 ? _d : [];
}
export function findCardInDraftPool(cardId) {
    var _a, _b, _c, _d;
    const pool = isOnlineRoomActive()
        ? ((_a = getOnlineDraftDisplayPool()) !== null && _a !== void 0 ? _a : [])
        : ((_c = (_b = getCurrentDraftPlayer()) === null || _b === void 0 ? void 0 : _b.pool) !== null && _c !== void 0 ? _c : []);
    return (_d = pool.find((card) => card.id === cardId)) !== null && _d !== void 0 ? _d : null;
}
export function getDraftHandDisplayCards() {
    const confirmed = getConfirmedPickedDraftCards();
    const pendingId = state.draftHandPendingCardId;
    if (!pendingId || confirmed.some((card) => card.id === pendingId)) {
        return confirmed;
    }
    const pendingCard = findCardInDraftPool(pendingId);
    return pendingCard ? [...confirmed, pendingCard] : confirmed;
}
export function getDraftCenterRenderPool() {
    var _a, _b, _c, _d, _e;
    if (isOnlineRoomActive()) {
        if (isOnlineInterRoundPoolPassActive()) {
            return ((_b = (_a = state.onlineDraftPassSnapshotPool) !== null && _a !== void 0 ? _a : state.onlineDraftDisplayPool) !== null && _b !== void 0 ? _b : []);
        }
        return (_c = getOnlineDraftDisplayPool()) !== null && _c !== void 0 ? _c : [];
    }
    if (state.isPassingDraftCards && state.draftPassDisplayPool) {
        return state.draftPassDisplayPool;
    }
    return (_e = (_d = getCurrentDraftPlayer()) === null || _d === void 0 ? void 0 : _d.pool) !== null && _e !== void 0 ? _e : [];
}
export function shouldShowDraftLeftoverReturn() {
    return state.isOnlineFinalDraftReturnAnimating && state.isPassingDraftCards;
}
export function getDraftLeftoverReturnCards() {
    var _a, _b, _c;
    const pool = (_a = getOnlineDraftDisplayPool()) !== null && _a !== void 0 ? _a : [];
    const pickedIds = new Set(((_c = (_b = getOnlineSelfState()) === null || _b === void 0 ? void 0 : _b.pickedDraftCards) !== null && _c !== void 0 ? _c : []).map((card) => card.id));
    return pool.filter((card) => !pickedIds.has(card.id));
}
export function isDraftPickTimerFrozen() {
    var _a, _b;
    const hold = (_b = (_a = onlineClientState.roomState) === null || _a === void 0 ? void 0 : _a.draftTimerHold) !== null && _b !== void 0 ? _b : 0;
    if (isOnlineRoomActive()) {
        const serverPool = getOnlineSelfDraftPool();
        const animationExpired = state.draftDealVisualEndsAt > 0 &&
            Date.now() > state.draftDealVisualEndsAt + 180;
        if ((serverPool === null || serverPool === void 0 ? void 0 : serverPool.length) && animationExpired) {
            return hold > 0;
        }
    }
    return (state.isDraftCenterDealing ||
        state.isInitialDealInProgress ||
        state.isPassingDraftCards ||
        hold > 0 ||
        Date.now() < state.draftDealVisualEndsAt);
}
export function getDraftSelectedCard() {
    var _a, _b;
    if (isOnlineRoomActive()) {
        const onlinePool = getOnlineDraftDisplayPool();
        const selectedId = getDraftVisualSelectedCardId();
        if (!onlinePool || !selectedId)
            return null;
        return (_a = onlinePool.find((card) => card.id === selectedId)) !== null && _a !== void 0 ? _a : null;
    }
    const currentPlayer = getCurrentDraftPlayer();
    if (!currentPlayer || !state.draftSelectedCardId)
        return null;
    return ((_b = currentPlayer.pool.find((card) => card.id === state.draftSelectedCardId)) !== null && _b !== void 0 ? _b : null);
}
export function shouldHideDraftPoolSlot(cardId) {
    if (isDraftDealVisualActive()) {
        return (cardId === state.draftHandPendingCardId ||
            cardId === state.draftPoolFlyReturnCardId);
    }
    if (cardId === state.draftHandPendingCardId ||
        cardId === state.draftPoolFlyReturnCardId) {
        return true;
    }
    /*
      Online draft giữ display pool cũ trong lúc pass animation.
      Lá vừa pick đã nằm trên tay nhưng vẫn còn trong display pool → ẩn slot
      cho tới khi pool mới được apply sau animation.
    */
    if (state.isPassingDraftCards || state.isOnlineFinalDraftReturnAnimating) {
        return getConfirmedPickedDraftCards().some((card) => card.id === cardId);
    }
    return false;
}
export function isSinglePlayerLocalDraftMode() {
    /*
      Local/offline hiện chỉ có 1 người thật. Các người chơi còn lại chỉ là bot preview,
      nên không nên dùng cơ chế draft chuyền bài 4 người cho chế độ này.
      Online 2/3/4 người vẫn giữ draft chuyền bài bình thường từ server.
    */
    return !isOnlineRoomActive();
}
