import { state } from "../state/gameState.js";
import { createExhaustLockTokenCard, getBoardSlots, getRemainingResources, isOnlineRoomActive, } from "../game/queries.js";
import { getNextTimeSlotPosition } from "../game/board.js";
import { rerenderArena } from "../ui/arenaRenderer.js";
import { playGameSound } from "../audio/gameAudio.js";
import { sendPayDebt } from "../online/socketClient.js";
export function addLocalDebtOrExhaustToken(params) {
    var _a;
    if (params.coinDebt > 0) {
        state.localCoinDebt += params.coinDebt;
    }
    if (params.staminaDebt <= 0)
        return;
    const nextPosition = getNextTimeSlotPosition(params.rowIndex, params.colIndex);
    if (!nextPosition)
        return;
    if (((_a = getBoardSlots()[nextPosition.rowIndex]) === null || _a === void 0 ? void 0 : _a[nextPosition.colIndex]) !== null) {
        return;
    }
    getBoardSlots()[nextPosition.rowIndex][nextPosition.colIndex] =
        createExhaustLockTokenCard({
            rowIndex: nextPosition.rowIndex,
            colIndex: nextPosition.colIndex,
            sourceCardName: params.card.name,
        });
}
export function payLocalDebtToken(rowIndex, colIndex, card) {
    var _a;
    const token = card;
    const debtAmount = (_a = token.debtAmount) !== null && _a !== void 0 ? _a : 0;
    const remaining = getRemainingResources();
    if (debtAmount <= 0)
        return;
    if (remaining.coin < debtAmount) {
        alert(`Không đủ xu để trả nợ. Cần ${debtAmount} xu.`);
        return;
    }
    state.eventResourceModifier = Object.assign(Object.assign({}, state.eventResourceModifier), { coin: state.eventResourceModifier.coin - debtAmount });
    getBoardSlots()[rowIndex][colIndex] = null;
    playGameSound("eventPromo");
    rerenderArena();
}
export function payDebtToken(rowIndex, colIndex, card) {
    if (colIndex !== state.currentDayIndex) {
        state.focusedBoardCard = card;
        state.focusedBoardPosition = { rowIndex, colIndex };
        rerenderArena();
        return;
    }
    if (isOnlineRoomActive()) {
        sendPayDebt({
            rowIndex,
            colIndex,
        });
        return;
    }
    payLocalDebtToken(rowIndex, colIndex, card);
}
export function clearLocalGeneratedTokenForReturnedCard(rowIndex, colIndex, card) {
    var _a, _b;
    const nextPosition = getNextTimeSlotPosition(rowIndex, colIndex);
    if (!nextPosition)
        return;
    const nextCell = (_b = (_a = getBoardSlots()[nextPosition.rowIndex]) === null || _a === void 0 ? void 0 : _a[nextPosition.colIndex]) !== null && _b !== void 0 ? _b : null;
    const token = nextCell;
    if (token &&
        token.boardTokenType === "lock" &&
        token.sourceCardName === card.name) {
        getBoardSlots()[nextPosition.rowIndex][nextPosition.colIndex] = null;
    }
}
