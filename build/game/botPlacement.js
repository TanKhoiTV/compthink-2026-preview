import { currentPlayerId, initialDeck, playerIds, state, } from "../state/gameState.js";
import { isOnlineRoomActive } from "./queries.js";
import { rerenderArena } from "../ui/arenaRenderer.js";
function getOpponentPlayerIds() {
    return playerIds.filter((playerId) => playerId !== currentPlayerId);
}
function getFirstEmptyBoardPosition(board, preferredColIndex = state.currentDayIndex) {
    var _a;
    for (let rowIndex = 0; rowIndex < board.length; rowIndex += 1) {
        if (((_a = board[rowIndex]) === null || _a === void 0 ? void 0 : _a[preferredColIndex]) === null) {
            return {
                rowIndex,
                colIndex: preferredColIndex,
            };
        }
    }
    for (let rowIndex = 0; rowIndex < board.length; rowIndex += 1) {
        for (let colIndex = 0; colIndex < board[rowIndex].length; colIndex += 1) {
            if (board[rowIndex][colIndex] === null) {
                return {
                    rowIndex,
                    colIndex,
                };
            }
        }
    }
    return null;
}
function cloneCardForBot(card, playerId, index) {
    return Object.assign(Object.assign({}, card), { id: `${card.id}_${playerId}_${state.currentDayIndex}_${index}_${Date.now()}` });
}
function getBotSourceCards(playerId) {
    var _a;
    const draftIndexByPlayerId = {
        p1: 1,
        p2: 0,
        p3: 2,
        p4: 3,
    };
    const draftPlayer = state.draftPlayers[draftIndexByPlayerId[playerId]];
    const pickedCards = (_a = draftPlayer === null || draftPlayer === void 0 ? void 0 : draftPlayer.picked) !== null && _a !== void 0 ? _a : [];
    if (pickedCards.length > 0) {
        return pickedCards;
    }
    return initialDeck;
}
function placeOneBotCard(playerId, card, index) {
    const board = state.playerBoards[playerId];
    const position = getFirstEmptyBoardPosition(board, state.currentDayIndex);
    if (!position)
        return;
    board[position.rowIndex][position.colIndex] = cloneCardForBot(card, playerId, index);
}
function countBotCardsInCurrentDay(playerId) {
    var _a;
    let count = 0;
    const board = state.playerBoards[playerId];
    for (let rowIndex = 0; rowIndex < board.length; rowIndex += 1) {
        if (((_a = board[rowIndex]) === null || _a === void 0 ? void 0 : _a[state.currentDayIndex]) !== null) {
            count += 1;
        }
    }
    return count;
}
export function stopBotPlacementTimer() {
    if (state.botPlacementTimerId !== null) {
        window.clearInterval(state.botPlacementTimerId);
        state.botPlacementTimerId = null;
    }
}
function hasBotPlacementAvailable() {
    return getOpponentPlayerIds().some((playerId) => {
        return countBotCardsInCurrentDay(playerId) < 3;
    });
}
export function placeNextRealtimeBotMove() {
    var _a;
    if (isOnlineRoomActive()) {
        stopBotPlacementTimer();
        return;
    }
    if (state.isDraftPhase ||
        state.isSimulationMode ||
        state.isInitialDealInProgress) {
        stopBotPlacementTimer();
        return;
    }
    const opponentIds = getOpponentPlayerIds();
    const availablePlayerIds = opponentIds.filter((playerId) => {
        return countBotCardsInCurrentDay(playerId) < 3;
    });
    if (availablePlayerIds.length === 0) {
        for (const playerId of opponentIds) {
            state.botPlacedDays[playerId].add(state.currentDayIndex);
        }
        stopBotPlacementTimer();
        return;
    }
    const playerId = availablePlayerIds[Math.floor(Math.random() * availablePlayerIds.length)];
    const sourceCards = getBotSourceCards(playerId);
    const currentCount = countBotCardsInCurrentDay(playerId);
    const sourceCard = (_a = sourceCards[currentCount % Math.max(1, sourceCards.length)]) !== null && _a !== void 0 ? _a : initialDeck[0];
    if (!sourceCard) {
        stopBotPlacementTimer();
        return;
    }
    placeOneBotCard(playerId, sourceCard, currentCount);
    rerenderArena();
}
export function startRealtimeBotPlacement() {
    stopBotPlacementTimer();
    if (isOnlineRoomActive())
        return;
    if (state.isDraftPhase ||
        state.isSimulationMode ||
        state.isInitialDealInProgress) {
        return;
    }
    if (!hasBotPlacementAvailable())
        return;
    /*
    Local fake realtime:
    Cứ mỗi ~1.1s sẽ có 1 người chơi phụ xếp 1 lá.
    Khi lên online thật, đoạn này sẽ được thay bằng socket event "board:updated".
  */
    state.botPlacementTimerId = window.setInterval(() => {
        placeNextRealtimeBotMove();
    }, 1100);
}
function placeBotCardsForCurrentDay() {
    if (isOnlineRoomActive())
        return;
    /*
    Bản cũ fill bot ngay lập tức nên nhìn không giống real-time.
    Bản mới chỉ khởi động timer, bot sẽ lần lượt đặt icon lên side board.
  */
    startRealtimeBotPlacement();
}
export function placeBotCardsAfterPlayerMove(sourceCard) {
    if (isOnlineRoomActive())
        return;
    const opponentIds = getOpponentPlayerIds();
    opponentIds.forEach((playerId, index) => {
        if (countBotCardsInCurrentDay(playerId) >= 3)
            return;
        placeOneBotCard(playerId, sourceCard, index);
    });
}
