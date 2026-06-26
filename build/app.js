var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var _a, _b;
import { images } from "./data/images.js";
import { renderMapSelectionScreen } from "./ui/mapSelection.js";
import { initDashboardHub, renderDashboard, } from "./ui/dashboard.js";
import { initHelpBubbleDelegation, } from "./ui/HelpBubble.js";
import { initOnboardingModalDelegation, renderOnboardingModal, syncOnboardingAutoOpen, } from "./ui/OnboardingModal.js";
import { formatTurnTimer, getBoardDisplayName, getDraftPrimaryTag, isBoardDebtToken, isBoardLockToken, } from "./ui/cardDisplay.js";
import { getDraftCenterCardWrapper, getDraftCenterDealDurationForCurrentPool, getDraftHandDisplayCount, getDraftHandFallbackSlotRect, getDraftHandFlySourceFromElement, getDraftHandFlyTargetForPending, getDraftPendingHandSlotRect, getDraftTimerDisplayLabel, isDraftTimerDanger, readDraftHandCardMetrics, renderPickedDraftCards, } from "./ui/draftArena.js";
import { getBoardCardByPosition, getHandCardById, } from "./ui/boardArena.js";
import { clearLocalGeneratedTokenForReturnedCard, payDebtToken, } from "./actions/debtTokens.js";
import { canDiscardHandCard, canPlaceOnBoardCell, placeHandCardOnBoard, placeSelectedHandCard, } from "./actions/cardPlacement.js";
import { authClientState, clearSavedOnlineSession, confirmOnlineDraftPick, confirmOnlinePlanning, createOnlineRoom, getSavedOnlineSession, initOnlineClient, joinOnlineRoom, leaveOnlineRoom, loginAccount, logoutAccount, onlineClientState, reconnectOnlineRoom, registerAccount, selectOnlineDraftCard, sendDiscardCard, sendPayDebt, sendReturnBoardCard, setOnlineReady, startOnlineGame, } from "./online/socketClient.js";
import { DRAFT_PASS_ANIMATION_MS, DRAFT_PICK_SECONDS, getDraftCenterDealDurationMs, HAND_SIZE, PHASE_DAYS, PLAYER_COUNT, rows, TURN_DURATION_SECONDS, } from "./game/constants.js";
import { countCardsWithTag, createEmptyBoardSlots, getCardTagKeys, getCurrentDayPlacedCards as getCurrentDayPlacedCardsFromSlots, } from "./game/board.js";
import { createDailyDraftPlayers as createDailyDraftPlayersFromDeck, getActiveDraftPlayerIndex, pickRandomCard, rotateDraftPoolsClockwise as rotateDraftPoolsClockwiseList, } from "./game/draft.js";
import { buildSimulationReplaySteps as buildSimulationReplayStepsFromBoard, calculateSimulationResult as calculateSimulationResultFromBoard, } from "./game/scoring.js";
import { drawDailyHandFromDeck as drawDailyHandFromDeckFromState, returnUnplayedHandToDeck as returnUnplayedHandToDeckFromState, shuffleCards as shuffleCardsList, } from "./game/deck.js";
import { getCardAffordability as getCardAffordabilityFromResources, getCardAffordabilityMessage as getCardAffordabilityMessageFromResources, } from "./game/resources.js";
import { DRAFT_STARTING_POOL_SIZE } from "./game/constants.js";
import { currentPlayerId, initialDeck, playerIds, state, } from "./state/gameState.js";
import { findCardInDraftPool, getBoardSlots, getCurrentDraftPlayer, getDraftSelectedCard, getOnlineDraftDisplayPool, getOnlinePlayerBoard, getOnlineSelfDraftPool, getOnlineSelfHand, getOnlineSelfPublicPlayer, getPlanningConfirmStatusLabel, getRemainingResources, getSelfPlanningConfirmLockSignature, getSimulationEventResourceModifier, isDraftDealVisualActive, isDraftPickTimerFrozen, isDraftPoolToggleBlocked, isOnlineInterRoundPoolPassActive, isOnlinePlanningPhase, isOnlineRoomActive, isSelfPlanningConfirmed, isSinglePlayerLocalDraftMode, shouldHideDraftPoolSlot, shouldShowDraftPickPool, shouldShowDraftWaitBanner, } from "./game/queries.js";
import { placeNextRealtimeBotMove, startRealtimeBotPlacement, stopBotPlacementTimer, } from "./game/botPlacement.js";
import { renderDeckPilePanel, renderMidGameRankingModal, } from "./ui/renderHelpers.js";
import { applyLobbyBackground, renderOnlineEntryScreen, renderOnlineLobbyRoomScreen, renderOnlineRoomMenu, renderSaigonCollageBackground, setupSaigonCollageHover, } from "./ui/screens.js";
import { getLeftSidePlayersToRender, getRightSidePlayersToRender, renderPlayer, renderSidePlayerSpacers, } from "./ui/sidePlayerBoards.js";
const app = document.getElementById("app");
import { playGameSound, setupGameAudioDelegation, } from "./audio/gameAudio.js";
import { playSimulationScanSoundForCurrentStep, renderInGameMusicControl, setInGameBackgroundMusicVolume, setupInGameMusicDelegation, stopOutsideBackgroundMedia, syncInGameBackgroundMusic, toggleInGameBackgroundMusic, } from "./audio/inGameMusic.js";
import { getCurrentCoinDebtAmount, getCurrentDayLabel, renderDebtSealGlyph, } from "./ui/renderHelpers.js";
import { renderMainArena } from "./ui/arena.js";
import { rerenderArena, restartDraftCenterDealVisuals, } from "./ui/arenaRenderer.js";
// Moved to ui/sidePlayerBoards.ts
const fallbackHandCards = [
    {
        id: "fallback_coffee",
        name: "Cà Phê Trứng",
        shortName: "Cà Phê Trứng",
        city: "Hà Nội",
        shortCity: "Hà Nội",
        image: images.coffee,
        rarity: "uncommon",
        rarityLabel: "★★",
        vp: 12,
        coin: 30,
        stamina: 5,
        tag: "food",
        tagLabel: "Ẩm thực",
        icon: "☕",
        description: "Một ly cà phê trứng béo mịn, rất hợp để mở đầu hành trình khám phá phố cổ Hà Nội.",
        bonusText: "Nếu có 2 tag Ẩm thực: +5 VP",
    },
    {
        id: "fallback_bridge",
        name: "Cầu Vàng",
        shortName: "Cầu Vàng",
        city: "Đà Nẵng",
        shortCity: "Đà Nẵng",
        image: images.bridge,
        rarity: "epic",
        rarityLabel: "★★★★",
        vp: 45,
        coin: 150,
        stamina: 35,
        tag: "culture",
        tagLabel: "Văn hóa",
        icon: "🏛️",
        description: "Băng qua cây cầu trên mây với khung cảnh ngoạn mục, một điểm đến có giá trị cao.",
        bonusText: "Nếu có 3 tag Văn hóa: +15 VP",
    },
    {
        id: "fallback_cruise",
        name: "Du Thuyền Hạ Long",
        shortName: "Du Thuyền",
        city: "Quảng Ninh",
        shortCity: "Quảng Ninh",
        image: images.sea,
        rarity: "legendary",
        rarityLabel: "★★★★★",
        vp: 85,
        coin: 400,
        stamina: 60,
        tag: "nature",
        tagLabel: "Thiên nhiên",
        icon: "⛵",
        description: "Khám phá vịnh Hạ Long giữa những dãy núi đá vôi kỳ vĩ, điểm cao nhưng tốn tài nguyên.",
        bonusText: "Nếu có 4 lá khác nhau: +30 VP",
    },
    {
        id: "fallback_banhmi",
        name: "Bánh Mì Huỳnh Hoa",
        shortName: "Bánh Mì",
        city: "Sài Gòn",
        shortCity: "Sài Gòn",
        image: images.food,
        rarity: "common",
        rarityLabel: "★",
        vp: 14,
        coin: 28,
        stamina: 4,
        tag: "food",
        tagLabel: "Ẩm thực",
        icon: "🥖",
        description: "Một món ăn đường phố nổi tiếng, rẻ, dễ ghép combo với các điểm ẩm thực khác.",
        bonusText: "Nếu đi cùng 1 lá Ẩm thực khác: +4 VP",
    },
    {
        id: "fallback_night_market",
        name: "Chợ Đêm Đà Lạt",
        shortName: "Chợ Đêm",
        city: "Đà Lạt",
        shortCity: "Đà Lạt",
        image: images.night,
        rarity: "common",
        rarityLabel: "★",
        vp: 15,
        coin: 32,
        stamina: 6,
        tag: "night",
        tagLabel: "Buổi tối",
        icon: "🌙",
        description: "Không khí nhộn nhịp về đêm, phù hợp nối chuỗi lịch trình tối và tạo điểm ổn định.",
        bonusText: "Nếu đi sau 1 lá buổi Tối: +6 VP",
    },
];
function preloadCardImages(cards) {
    for (const card of cards) {
        if (!card.image)
            continue;
        const image = new Image();
        image.src = card.image;
    }
}
function preloadDraftImages() {
    const draftCards = [];
    for (const player of state.draftPlayers) {
        draftCards.push(...player.pool);
        draftCards.push(...player.picked);
    }
    preloadCardImages(draftCards);
}
function shuffleCards(cards) {
    return shuffleCardsList(cards);
}
function drawDailyHandFromDeck() {
    const result = drawDailyHandFromDeckFromState({
        deck: state.deck,
        handSize: HAND_SIZE,
        shuffleCards,
    });
    state.deck = result.deck;
    return result.hand;
}
function returnUnplayedHandToDeck() {
    const result = returnUnplayedHandToDeckFromState({
        deck: state.deck,
        playerHand: state.playerHand,
        shuffleCards,
    });
    state.deck = result.deck;
    state.playerHand = result.playerHand;
}
// Moved to game/queries.ts
function getDraftPoolSignature(cards) {
    return (cards !== null && cards !== void 0 ? cards : []).map((card) => card.id).join(",");
}
function setOnlineDraftDisplayPoolFromServer() {
    const serverPool = getOnlineSelfDraftPool();
    state.onlineDraftDisplayPool = serverPool ? [...serverPool] : null;
    state.onlineDraftPendingPool = null;
}
function recoverOnlineDraftDisplayAfterTabVisible(reason = "visible-sync") {
    var _a, _b, _c;
    if (!isOnlineRoomActive())
        return false;
    const roomState = onlineClientState.roomState;
    if (!roomState || roomState.phase !== "draft")
        return false;
    const serverPool = getOnlineSelfDraftPool();
    if (!serverPool || serverPool.length === 0)
        return false;
    const visiblePool = (_b = (_a = state.onlineDraftDisplayPool) !== null && _a !== void 0 ? _a : state.onlineDraftPassSnapshotPool) !== null && _b !== void 0 ? _b : state.onlineDraftPendingPool;
    const hasVisibleCards = !!visiblePool && visiblePool.length > 0;
    const animationExpired = state.draftDealVisualEndsAt > 0 &&
        Date.now() > state.draftDealVisualEndsAt + 180;
    const visualDealStillRunning = state.isInitialDealInProgress ||
        state.isDraftCenterDealing ||
        state.isPassingDraftCards ||
        Date.now() < state.draftDealVisualEndsAt;
    const staleAnimation = animationExpired && visualDealStillRunning;
    /*
    Khi tab bị background, browser pause timer/animation.
    Nếu focus lại mà server đang có pool thật, ưu tiên hiện bài ngay,
    không chạy animation chia bài muộn ở tab đó nữa.
  */
    if (hasVisibleCards && !staleAnimation && !visualDealStillRunning) {
        return false;
    }
    clearOnlineDraftAnimationTimer();
    clearDraftCenterDealAnimation();
    state.onlineDraftDisplayPool = [...serverPool];
    state.onlineDraftPassSnapshotPool = null;
    state.onlineDraftPendingPool = null;
    state.draftHandPendingCardId = null;
    state.draftPoolFlyReturnCardId = null;
    state.isPassingDraftCards = false;
    state.isInitialDealInProgress = false;
    state.shouldActivateOnlineDealAnimation = false;
    state.shouldActivateOnlinePassAnimation = false;
    state.draftDealVisualEndsAt = 0;
    state.draftSelectedCardId = (_c = roomState.self.selectedDraftCardId) !== null && _c !== void 0 ? _c : null;
    state.lastOnlineRenderSignature = "";
    console.debug(`[DRAFT SYNC] recovered draft pool after tab visible: ${reason}`, {
        poolSize: serverPool.length,
        timer: roomState.timer,
        round: state.draftRound,
    });
    return true;
}
function syncOnlineDraftDisplayAfterTabVisible() {
    if (document.visibilityState !== "visible")
        return;
    if (recoverOnlineDraftDisplayAfterTabVisible("visibility/focus")) {
        rerenderGameShell();
    }
}
// Moved to ui/draftArena.ts
function completeOnlineDraftPoolPassAndDeal() {
    var _a, _b, _c, _d;
    state.onlineDraftAnimationTimerId = null;
    if (!((_a = state.onlineDraftPendingPool) === null || _a === void 0 ? void 0 : _a.length)) {
        if (state.onlinePassCompleteRetryCount < 40) {
            state.onlinePassCompleteRetryCount += 1;
            state.onlineDraftAnimationTimerId = window.setTimeout(completeOnlineDraftPoolPassAndDeal, 100);
            return;
        }
        setOnlineDraftDisplayPoolFromServer();
    }
    else {
        state.onlinePassCompleteRetryCount = 0;
        state.onlineDraftDisplayPool = [...state.onlineDraftPendingPool];
        state.onlineDraftPendingPool = null;
    }
    state.onlineDraftPassSnapshotPool = null;
    state.draftHandPendingCardId = null;
    state.draftPoolFlyReturnCardId = null;
    state.isPassingDraftCards = false;
    resetDraftPoolCollapseState();
    state.isInitialDealInProgress = true;
    const roomState = onlineClientState.roomState;
    state.draftSelectedCardId = (_b = roomState === null || roomState === void 0 ? void 0 : roomState.self.selectedDraftCardId) !== null && _b !== void 0 ? _b : null;
    const dealMs = getDraftCenterDealDurationMs(Math.max(1, (_d = (_c = state.onlineDraftDisplayPool) === null || _c === void 0 ? void 0 : _c.length) !== null && _d !== void 0 ? _d : 0));
    state.isDraftCenterDealing = true;
    state.draftDealVisualEndsAt = Date.now() + dealMs;
    state.lastOnlineRenderSignature = "";
    rerenderGameShell();
    startDraftCenterDealAnimation(dealMs);
    state.onlineDraftAnimationTimerId = window.setTimeout(() => {
        finishOnlineDraftDealVisualOnly();
    }, dealMs);
}
function beginOnlineDraftPoolPass(snapshotPool, nextServerPool) {
    if (state.isOnlineFinalDraftReturnAnimating || !state.isDraftPhase)
        return;
    if (snapshotPool.length === 0)
        return;
    if (state.isPassingDraftCards) {
        if (nextServerPool === null || nextServerPool === void 0 ? void 0 : nextServerPool.length) {
            state.onlineDraftPendingPool = [...nextServerPool];
        }
        return;
    }
    clearOnlineDraftAnimationTimer();
    state.onlinePassCompleteRetryCount = 0;
    state.onlineDraftPassSnapshotPool = [...snapshotPool];
    if (nextServerPool === null || nextServerPool === void 0 ? void 0 : nextServerPool.length) {
        state.onlineDraftPendingPool = [...nextServerPool];
    }
    state.draftSelectedCardId = null;
    state.draftPoolFlyReturnCardId = null;
    resetDraftPoolCollapseState();
    state.shouldActivateOnlineDealAnimation = false;
    state.shouldActivateOnlinePassAnimation = true;
    state.isInitialDealInProgress = false;
    state.isPassingDraftCards = true;
    state.onlineDraftAnimationTimerId = window.setTimeout(() => {
        completeOnlineDraftPoolPassAndDeal();
    }, DRAFT_PASS_ANIMATION_MS);
}
// Moved to game/queries.ts
function getDraftPoolHighlightedCardId() {
    // Pool không hiển thị trạng thái "đã chọn" — lá pending nằm trên tay, slot pool bị ẩn.
    return null;
}
// Moved to game/queries.ts
function getConnectedLobbyPlayers() {
    const roomState = onlineClientState.roomState;
    if (!roomState)
        return [];
    return playerIds
        .map((playerId) => roomState.players[playerId])
        .filter((player) => player.isConnected);
}
function canCurrentPlayerStartRoom() {
    const roomState = onlineClientState.roomState;
    if (!roomState || roomState.phase !== "lobby")
        return false;
    if (onlineClientState.playerId !== "p1")
        return false;
    const connectedPlayers = getConnectedLobbyPlayers();
    return (connectedPlayers.length > 0 &&
        connectedPlayers.every((player) => player.isReady));
}
function applyOnlineRoomStateToLocal() {
    var _a, _b, _c, _d, _e, _f, _g;
    const roomState = onlineClientState.roomState;
    if (!roomState)
        return;
    syncSelfPlanningConfirmLockFromServer();
    state.phaseNumber = (_a = state.phaseNumber) !== null && _a !== void 0 ? _a : state.phaseNumber;
    state.currentDayIndex = Math.max(0, Math.min(PHASE_DAYS - 1, roomState.dayIndex));
    const onlineSelfPublicState = roomState.players[(_b = onlineClientState.playerId) !== null && _b !== void 0 ? _b : currentPlayerId];
    if (onlineSelfPublicState) {
        state.accumulatedVP = onlineSelfPublicState.score;
    }
    rememberCurrentCertificatePhase();
    state.isDraftPhase = roomState.phase === "draft";
    state.isSimulationMode =
        roomState.phase === "simulation" ||
            roomState.phase === "result" ||
            roomState.phase === "gameover";
    state.isReplayComplete =
        roomState.phase === "result" || roomState.phase === "gameover";
    state.draftRound = state.draftRound;
    state.draftPickSecondsLeft = roomState.timer;
    state.remainingTurnSeconds = roomState.timer;
    if (isOnlineRoomActive()) {
        stopDraftTimer();
        stopTurnTimer();
        stopBotPlacementTimer();
    }
    const serverDraftPool = (_c = roomState.self.draftPool) !== null && _c !== void 0 ? _c : [];
    const onlinePoolSignature = getDraftPoolSignature(serverDraftPool);
    const hasDisplayPool = state.onlineDraftDisplayPool !== null &&
        state.onlineDraftDisplayPool.length > 0;
    if (isOnlineRoomActive()) {
        const enteredDraft = roomState.phase === "draft" && state.lastOnlineAnimationPhase !== "draft";
        const pickedDraftCount = (_e = (_d = roomState.self.pickedDraftCards) === null || _d === void 0 ? void 0 : _d.length) !== null && _e !== void 0 ? _e : 0;
        const pickedIncreased = pickedDraftCount > state.lastOnlinePickedDraftCount;
        const draftRoundAdvanced = state.draftRound > state.lastOnlineAnimationDraftRound;
        /*
      Online draft tách 3 việc:
      - server pool: dữ liệu thật mới nhất
      - display pool: pool đang render trên màn hình
      - pending pool: pool mới chờ animation pass xong mới apply
      Như vậy lượt 2/3/4/5 có thể chạy animation trả bài vào state.deck trước,
      rồi mới hiện pool tiếp theo. Lượt 1 cũng không bị full rerender/reset khi chọn.
    */
        if (enteredDraft) {
            clearOnlineDraftAnimationTimer();
            resetDraftPoolCollapseState();
            state.draftHandPendingCardId = null;
            state.draftPoolFlyReturnCardId = null;
            state.onlineDraftPassSnapshotPool = null;
            setOnlineDraftDisplayPoolFromServer();
            /*
        Nếu tab đang ở background hoặc mình quay lại khi lượt draft đã chạy vài giây,
        KHÔNG chạy lại animation chia bài từ đầu. Nếu chạy lại, tab đó sẽ kẹt
        "Đang chia bài..." và không render pool chọn bài, dù server vẫn có bài.
      */
            const shouldSkipOnlineDealAnimation = document.visibilityState !== "visible" ||
                roomState.timer < DRAFT_PICK_SECONDS - 1;
            state.shouldActivateOnlineDealAnimation = !shouldSkipOnlineDealAnimation;
            state.shouldActivateOnlinePassAnimation = false;
            state.isInitialDealInProgress = !shouldSkipOnlineDealAnimation;
            state.isPassingDraftCards = false;
            state.hasPlayedOnlinePlanningDealAfterDraft = false;
            if (shouldSkipOnlineDealAnimation) {
                state.isDraftCenterDealing = false;
                state.draftDealVisualEndsAt = 0;
                state.onlineDraftAnimationTimerId = null;
            }
            else {
                const dealMs = getDraftCenterDealDurationMs(Math.max(1, serverDraftPool.length));
                state.onlineDraftAnimationTimerId = window.setTimeout(() => {
                    finishOnlineDraftDealVisualOnly();
                }, dealMs);
            }
        }
        else if (roomState.phase === "draft" &&
            state.lastOnlineAnimationPhase === "draft" &&
            (pickedIncreased || draftRoundAdvanced)) {
            if (state.isPassingDraftCards &&
                !state.isOnlineFinalDraftReturnAnimating) {
                if (serverDraftPool.length > 0) {
                    state.onlineDraftPendingPool = [...serverDraftPool];
                }
                if (pickedIncreased && !state.isDraftPickFlying) {
                    state.draftHandPendingCardId = null;
                    state.draftPoolFlyReturnCardId = null;
                }
            }
            else if (!state.isOnlineFinalDraftReturnAnimating) {
                const snapshot = (_g = (_f = state.onlineDraftDisplayPool) !== null && _f !== void 0 ? _f : state.onlineDraftPassSnapshotPool) !== null && _g !== void 0 ? _g : (serverDraftPool.length > 0 ? [...serverDraftPool] : null);
                if (snapshot === null || snapshot === void 0 ? void 0 : snapshot.length) {
                    beginOnlineDraftPoolPass(snapshot, serverDraftPool);
                }
                else if (!hasDisplayPool) {
                    setOnlineDraftDisplayPoolFromServer();
                }
            }
        }
        else if (roomState.phase === "draft" &&
            serverDraftPool.length > 0 &&
            (!state.onlineDraftDisplayPool ||
                state.onlineDraftDisplayPool.length === 0)) {
            setOnlineDraftDisplayPoolFromServer();
        }
        else if (roomState.phase === "draft" && !hasDisplayPool) {
            setOnlineDraftDisplayPoolFromServer();
        }
        const isEnteringPlanningAfterDraft = roomState.phase === "planning" &&
            state.lastOnlineAnimationPhase === "draft" &&
            state.onlineDraftDisplayPool !== null &&
            state.onlineDraftDisplayPool.length > 0 &&
            !state.isOnlineFinalDraftReturnAnimating &&
            state.onlineFinalDraftReturnTimerId === null;
        if (isEnteringPlanningAfterDraft) {
            /*
        Lượt draft cuối: server đã chuyển sang planning, nhưng client giữ lại
        2 lá dư trong state.onlineDraftDisplayPool thêm 1 nhịp để chạy animation:
        gom bài -> bay vào state.deck. Không xóa display pool ngay.
      */
            clearOnlineDraftAnimationTimer();
            state.isOnlineFinalDraftReturnAnimating = true;
            state.isDraftPhase = true;
            state.isSimulationMode = false;
            state.isPassingDraftCards = true;
            state.isInitialDealInProgress = false;
            state.shouldActivateOnlinePassAnimation = true;
            state.shouldActivateOnlineDealAnimation = false;
            state.onlineFinalDraftReturnTimerId = window.setTimeout(() => {
                state.isOnlineFinalDraftReturnAnimating = false;
                state.isPassingDraftCards = false;
                state.onlineDraftDisplayPool = null;
                state.onlineDraftPendingPool = null;
                state.onlineFinalDraftReturnTimerId = null;
                state.lastOnlineRenderSignature = "";
                /*
          Sau khi 2 lá dư gom và bay về state.deck, mới hiện hand planning
          bằng animation chia bài bình thường.
        */
                playOnlinePlanningHandDealAfterDraft();
            }, 1550);
        }
        if (roomState.phase !== "draft" &&
            !state.isOnlineFinalDraftReturnAnimating) {
            clearOnlineDraftAnimationTimer();
            state.onlineDraftDisplayPool = null;
            state.onlineDraftPassSnapshotPool = null;
            state.onlineDraftPendingPool = null;
            state.shouldActivateOnlineDealAnimation = false;
            state.shouldActivateOnlinePassAnimation = false;
            state.isInitialDealInProgress = false;
            state.isPassingDraftCards = false;
        }
        if (pickedDraftCount > state.lastOnlinePickedDraftCount &&
            !state.isDraftPickFlying &&
            !state.isPassingDraftCards) {
            state.draftHandPendingCardId = null;
            state.draftPoolFlyReturnCardId = null;
        }
        state.lastOnlinePickedDraftCount = pickedDraftCount;
        state.lastOnlineAnimationPhase = roomState.phase;
        state.lastOnlineAnimationDraftRound = state.draftRound;
        state.lastOnlineAnimationPoolSignature = onlinePoolSignature;
    }
    const shouldPlayPlanningDealFallback = isOnlineRoomActive() &&
        roomState.phase === "planning" &&
        state.lastOnlineAnimationPhase === "draft" &&
        !state.isOnlineFinalDraftReturnAnimating &&
        !state.hasPlayedOnlinePlanningDealAfterDraft;
    if (shouldPlayPlanningDealFallback) {
        playOnlinePlanningHandDealAfterDraft();
        return;
    }
    if (roomState.phase === "planning" &&
        !state.isOnlineFinalDraftReturnAnimating) {
        const onlineHand = getOnlineSelfHand();
        if (onlineHand) {
            state.playerHand = [...onlineHand];
        }
        updatePlanningConfirmButtonVisualOnly();
    }
    if (roomState.phase === "draft") {
        state.playerHand = [];
        if (!state.isDraftPickFlying) {
            state.draftSelectedCardId = roomState.self.selectedDraftCardId;
            if (roomState.self.selectedDraftCardId &&
                !state.draftHandPendingCardId &&
                !isDraftDealVisualActive()) {
                state.draftHandPendingCardId = roomState.self.selectedDraftCardId;
            }
        }
        if (!isDraftDealVisualActive() && !state.isDraftPickFlying) {
            updateDraftHandVisualOnly();
            updateDraftPoolFlownVisualOnly();
            updateDraftSelectedVisualOnly();
        }
    }
    if (roomState.phase === "simulation" || roomState.phase === "result") {
        if (isOnlineRoomActive() && !state.hasStartedOnlineSimulationReplay) {
            runOnlineSimulationReplay();
            return;
        }
        if (!state.simulationResult) {
            state.simulationResult = calculateSimulationResult();
            state.simulationReplayIndex = 0;
        }
    }
    else {
        state.simulationResult = null;
        state.simulationReplayIndex = 0;
        state.isReplayComplete = false;
        state.hasStartedOnlineSimulationReplay = false;
        state.hasAppliedSimulationScore = false;
    }
}
function getCurrentDayPlacedCards(dayIndex = state.currentDayIndex) {
    return getCurrentDayPlacedCardsFromSlots(getBoardSlots(), dayIndex);
}
function setCurrentPlayerBoard(nextBoard) {
    state.playerBoards[currentPlayerId] = nextBoard;
}
function stopSimulationReplayTimer() {
    if (state.simulationReplayTimerId !== null) {
        window.clearInterval(state.simulationReplayTimerId);
        state.simulationReplayTimerId = null;
    }
}
// Moved to audio/inGameMusic.ts
function buildSimulationReplaySteps() {
    return buildSimulationReplayStepsFromBoard({
        boardSlots: getBoardSlots(),
        currentDayIndex: state.currentDayIndex,
        dayLabel: getCurrentDayLabel(),
        rows,
        getCardTagKeys,
        countCardsWithTag,
        getCurrentDayPlacedCards,
    });
}
function calculateSimulationResult() {
    return calculateSimulationResultFromBoard({
        boardSlots: getBoardSlots(),
        currentDayIndex: state.currentDayIndex,
        dayLabel: getCurrentDayLabel(),
        rows,
        getBoardDisplayName,
        getCardTagKeys,
        countCardsWithTag,
        getCurrentDayPlacedCards,
    });
}
// Moved to ui/sidePlayerBoards.ts
function getCardAffordability(card) {
    return getCardAffordabilityFromResources({
        card,
        remaining: getRemainingResources(),
    });
}
function getCardAffordabilityMessage(card) {
    return getCardAffordabilityMessageFromResources(getCardAffordability(card));
}
function drawNextCard() {
    const nextCard = state.deck.shift();
    if (nextCard) {
        state.playerHand.push(nextCard);
    }
}
// Moved to actions/cardPlacement.ts
// Moved to game/board.ts
// Moved to actions/debtTokens.ts
// Moved to ui/boardArena.ts
// Moved to actions/utilityEffects.ts
// Moved to ui/boardArena.ts
function measureDraftPendingHandSlotRect() {
    return __awaiter(this, void 0, void 0, function* () {
        for (let attempt = 0; attempt < 4; attempt++) {
            if (attempt > 0) {
                yield new Promise((resolve) => {
                    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
                });
            }
            updateDraftHandVisualOnly({ hiddenPendingMeasure: true });
            const cardsEl = document.querySelector(".player-hand__cards--draft");
            if (cardsEl) {
                void cardsEl.offsetHeight;
            }
            const target = getDraftHandFlyTargetForPending();
            if (target)
                return target.rect;
            const rect = getDraftPendingHandSlotRect();
            if (rect)
                return rect;
        }
        return getDraftHandFallbackSlotRect();
    });
}
function revertDraftPickFlyToHand(cardId) {
    var _a;
    state.draftHandPendingCardId = null;
    if (state.draftSelectedCardId === cardId) {
        state.draftSelectedCardId = null;
    }
    (_a = getDraftCenterCardWrapper(cardId)) === null || _a === void 0 ? void 0 : _a.classList.remove("draft-center-card-wrapper--flown-to-hand");
    updateDraftPoolFlownVisualOnly();
    updateDraftHandVisualOnly();
    updateDraftConfirmButtonVisualOnly();
}
// Moved to ui/draftArena.ts
function updateDraftConfirmButtonVisualOnly() {
    if (!state.isDraftPhase)
        return;
    const button = document.querySelector(".state.deck-pile-panel__draft-confirm");
    if (!button)
        return;
    const canConfirm = !!(state.draftHandPendingCardId || state.draftSelectedCardId) &&
        !state.isDraftPickFlying &&
        !state.isPassingDraftCards &&
        !isDraftDealVisualActive() &&
        !state.isDraftPoolCollapseAnimating;
    button.disabled = !canConfirm;
}
function updatePlanningConfirmButtonVisualOnly() {
    if (!isOnlinePlanningPhase())
        return;
    const button = document.querySelector(".state.deck-pile-panel__planning-confirm");
    if (!button)
        return;
    const confirmed = isSelfPlanningConfirmed();
    button.disabled = confirmed;
    button.textContent = confirmed ? "Đã xác nhận" : "Xác nhận";
    const statusElement = document.querySelector(".state.deck-pile-panel__planning-status");
    if (statusElement) {
        statusElement.textContent = getPlanningConfirmStatusLabel();
    }
}
function resetDraftPoolCollapseState() {
    if (state.draftPoolCollapseTimerId !== null) {
        window.clearTimeout(state.draftPoolCollapseTimerId);
        state.draftPoolCollapseTimerId = null;
    }
    state.isDraftPoolCollapsed = false;
    state.isDraftPoolCollapseAnimating = false;
    state.draftPoolCollapseAnimMode = null;
}
function updateDraftPoolToggleVisualOnly() {
    const button = document.querySelector(".state.deck-pile-panel__pool-toggle");
    if (!button)
        return;
    button.textContent = state.isDraftPoolCollapsed ? "Mở pool" : "Thu gọn";
    button.disabled = isDraftPoolToggleBlocked();
    button.title = state.isDraftPoolCollapsed
        ? "Hiện lại pool chọn bài"
        : "Thu gọn pool để xem bàn cờ";
}
function getDraftCenterPickOverlayElement() {
    return document.querySelector(".draft-center-overlay:not(.draft-center-overlay--returning)");
}
function activateDraftCenterPoolDeckFlyAnimation(mode) {
    var _a;
    const overlayElement = getDraftCenterPickOverlayElement();
    const deckStackElement = document.querySelector(".state.deck-card-stack");
    if (!overlayElement || !deckStackElement)
        return false;
    const poolCards = Array.from(overlayElement.querySelectorAll(".draft-center-card-wrapper:not(.draft-center-card-wrapper--flown-to-hand)"));
    if (poolCards.length === 0)
        return false;
    overlayElement.classList.remove("draft-center-overlay--collapsed", "draft-center-overlay--collapsing", "draft-center-overlay--expanding", "pass-active");
    const overlayRect = overlayElement.getBoundingClientRect();
    const deckRect = deckStackElement.getBoundingClientRect();
    const gatherCenterX = overlayRect.left + overlayRect.width * 0.5;
    const gatherCenterY = overlayRect.top + overlayRect.height * 0.38;
    const deckInsertX = deckRect.left + deckRect.width * 0.34;
    const deckInsertY = deckRect.top + deckRect.height * 0.54;
    applyDraftReturnGatherVars(poolCards, gatherCenterX, gatherCenterY, deckInsertX, deckInsertY);
    (_a = deckStackElement
        .closest(".state.deck-pile-panel")) === null || _a === void 0 ? void 0 : _a.classList.add("state.deck-receiving");
    overlayElement.classList.add(mode === "collapse"
        ? "draft-center-overlay--collapsing"
        : "draft-center-overlay--expanding", "pass-active");
    return true;
}
function finishDraftPoolCollapseAnimation() {
    var _a;
    state.draftPoolCollapseTimerId = null;
    state.isDraftPoolCollapseAnimating = false;
    state.draftPoolCollapseAnimMode = null;
    state.isDraftPoolCollapsed = true;
    const overlayElement = getDraftCenterPickOverlayElement();
    overlayElement === null || overlayElement === void 0 ? void 0 : overlayElement.classList.remove("draft-center-overlay--collapsing", "pass-active");
    overlayElement === null || overlayElement === void 0 ? void 0 : overlayElement.classList.add("draft-center-overlay--collapsed");
    (_a = document
        .querySelector(".state.deck-pile-panel")) === null || _a === void 0 ? void 0 : _a.classList.remove("state.deck-receiving");
    updateDraftPoolToggleVisualOnly();
    updateDraftConfirmButtonVisualOnly();
}
function finishDraftPoolExpandAnimation() {
    var _a;
    state.draftPoolCollapseTimerId = null;
    state.isDraftPoolCollapseAnimating = false;
    state.draftPoolCollapseAnimMode = null;
    state.isDraftPoolCollapsed = false;
    const overlayElement = getDraftCenterPickOverlayElement();
    overlayElement === null || overlayElement === void 0 ? void 0 : overlayElement.classList.remove("draft-center-overlay--expanding", "draft-center-overlay--collapsed", "pass-active");
    (_a = document
        .querySelector(".state.deck-pile-panel")) === null || _a === void 0 ? void 0 : _a.classList.remove("state.deck-receiving");
    updateDraftPoolToggleVisualOnly();
    updateDraftConfirmButtonVisualOnly();
}
function collapseDraftPoolVisual() {
    if (isDraftPoolToggleBlocked() || state.isDraftPoolCollapsed)
        return;
    state.isDraftPoolCollapseAnimating = true;
    state.draftPoolCollapseAnimMode = "collapse";
    updateDraftPoolToggleVisualOnly();
    updateDraftConfirmButtonVisualOnly();
    playGameSound("returnDeck");
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            if (!activateDraftCenterPoolDeckFlyAnimation("collapse")) {
                finishDraftPoolCollapseAnimation();
            }
        });
    });
    state.draftPoolCollapseTimerId = window.setTimeout(() => {
        finishDraftPoolCollapseAnimation();
    }, DRAFT_POOL_COLLAPSE_MS);
}
function expandDraftPoolVisual() {
    if (isDraftPoolToggleBlocked() || !state.isDraftPoolCollapsed)
        return;
    state.isDraftPoolCollapsed = false;
    state.isDraftPoolCollapseAnimating = true;
    state.draftPoolCollapseAnimMode = "expand";
    const overlayElement = getDraftCenterPickOverlayElement();
    overlayElement === null || overlayElement === void 0 ? void 0 : overlayElement.classList.remove("draft-center-overlay--collapsed");
    updateDraftPoolToggleVisualOnly();
    updateDraftConfirmButtonVisualOnly();
    playGameSound("cardSelect");
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            if (!activateDraftCenterPoolDeckFlyAnimation("expand")) {
                finishDraftPoolExpandAnimation();
            }
        });
    });
    state.draftPoolCollapseTimerId = window.setTimeout(() => {
        finishDraftPoolExpandAnimation();
    }, DRAFT_POOL_COLLAPSE_MS);
}
function toggleDraftPoolCollapse() {
    if (!state.isDraftPhase ||
        !shouldShowDraftPickPool() ||
        isDraftPoolToggleBlocked()) {
        return;
    }
    if (state.isDraftPoolCollapsed) {
        expandDraftPoolVisual();
    }
    else {
        collapseDraftPoolVisual();
    }
}
// Moved to game/queries.ts
function updateDraftTimerDisplayVisualOnly() {
    const meta = document.querySelector(".player-hand__meta");
    if (!meta || !state.isDraftPhase)
        return;
    meta.textContent = isDraftPickTimerFrozen()
        ? "Đang chia bài..."
        : `Còn ${getDraftTimerDisplayLabel()} • ${state.isPassingDraftCards ? "Đang chuyền bài..." : "bấm 1 lá để chọn"}`;
    meta.classList.toggle("player-hand__meta--danger", isDraftTimerDanger());
}
function getOnlineBoardForPlayer(playerId) {
    return getOnlinePlayerBoard(playerId);
}
// Moved to ui/sidePlayerBoards.ts
function shuffleValues(values) {
    const shuffled = [...values];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        const temp = shuffled[index];
        shuffled[index] = shuffled[randomIndex];
        shuffled[randomIndex] = temp;
    }
    return shuffled;
}
function getDraftTagCounts(cards) {
    return cards.reduce((counts, card) => {
        var _a;
        const tag = getDraftPrimaryTag(card);
        counts[tag] = ((_a = counts[tag]) !== null && _a !== void 0 ? _a : 0) + 1;
        return counts;
    }, {});
}
function takeOneCardFromBucket(buckets, tag, selectedCards, selectedIds, count) {
    if (selectedCards.length >= count)
        return;
    const bucket = buckets.get(tag);
    if (!bucket || bucket.length === 0)
        return;
    const nextCard = bucket.shift();
    if (!nextCard || selectedIds.has(nextCard.id))
        return;
    selectedCards.push(nextCard);
    selectedIds.add(nextCard.id);
}
function getSinglePlayerDraftQuota(count) {
    /*
    Pool 7 lá mong muốn:
    2 FOOD, 2 CULTURE, 2 ACTION, 1 UTILITY.
    Thứ tự được shuffle để vị trí lá trên fan bài vẫn tự nhiên.
  */
    const baseQuota = [
        "FOOD",
        "CULTURE",
        "ACTION",
        "UTILITY",
        "FOOD",
        "CULTURE",
        "ACTION",
    ];
    if (count <= baseQuota.length) {
        return shuffleValues(baseQuota.slice(0, count));
    }
    const quota = [...baseQuota];
    const fillOrder = ["FOOD", "CULTURE", "ACTION", "UTILITY"];
    while (quota.length < count) {
        quota.push(fillOrder[quota.length % fillOrder.length]);
    }
    return shuffleValues(quota);
}
function drawRandomCardsFromDeck(count) {
    var _a;
    if (count <= 0 || state.deck.length === 0)
        return [];
    /*
    Sửa lỗi roll toàn Ẩm thực:
    - Trước đây có thể tag bị đọc sai hoặc lấy theo thứ tự state.deck.
    - Bản này bucket theo prefix ID thật + quota cứng.
    - Nếu state.deck còn CULTURE/ACTION/UTILITY thì pool 7 lá không thể toàn FOOD.
  */
    const shuffledDeck = shuffleCards(state.deck);
    const buckets = new Map();
    for (const card of shuffledDeck) {
        const tag = getDraftPrimaryTag(card);
        const bucket = (_a = buckets.get(tag)) !== null && _a !== void 0 ? _a : [];
        bucket.push(card);
        buckets.set(tag, bucket);
    }
    for (const [tag, bucket] of buckets.entries()) {
        buckets.set(tag, shuffleValues(bucket));
    }
    const selectedCards = [];
    const selectedIds = new Set();
    const quota = getSinglePlayerDraftQuota(count);
    for (const tag of quota) {
        takeOneCardFromBucket(buckets, tag, selectedCards, selectedIds, count);
    }
    /*
    Nếu một nhóm hết bài thì bù bằng nhóm còn lại, nhưng vẫn đi vòng qua nhiều tag
    thay vì lấy nguyên một cụm FOOD.
  */
    const fallbackOrder = shuffleValues([
        "CULTURE",
        "ACTION",
        "UTILITY",
        "FOOD",
        "UNKNOWN",
    ]);
    while (selectedCards.length < count) {
        let pickedThisRound = false;
        for (const tag of fallbackOrder) {
            const before = selectedCards.length;
            takeOneCardFromBucket(buckets, tag, selectedCards, selectedIds, count);
            if (selectedCards.length > before) {
                pickedThisRound = true;
            }
            if (selectedCards.length >= count)
                break;
        }
        if (!pickedThisRound)
            break;
    }
    state.deck = shuffledDeck.filter((card) => !selectedIds.has(card.id));
    console.log("[Draft] state.deck tag counts before draw:", getDraftTagCounts(shuffledDeck));
    console.log("[Draft] single-player pool:", selectedCards.map((card) => `${card.id}:${getDraftPrimaryTag(card)}`));
    console.log("[Draft] single-player pool tag counts:", getDraftTagCounts(selectedCards));
    return selectedCards;
}
function createSinglePlayerDraftPlayers() {
    const names = ["Cường", "An", "Minh", "Khánh"];
    const activeIndex = getActiveDraftPlayerIndex();
    const playerPool = drawRandomCardsFromDeck(DRAFT_STARTING_POOL_SIZE);
    return names.map((name, index) => {
        return {
            name,
            pool: index === activeIndex ? playerPool : [],
            picked: [],
        };
    });
}
function resetSinglePlayerDraftPool() {
    if (!isSinglePlayerLocalDraftMode())
        return;
    const activeIndex = getActiveDraftPlayerIndex();
    const currentPlayer = getCurrentDraftPlayer();
    if (!currentPlayer)
        return;
    /*
    Chơi 1 người đúng yêu cầu:
    - Lượt 1: random 7 lá.
    - Pick xong 1 lá: trả 6 lá còn lại về state.deck.
    - Lượt 2: random lại 6 lá mới.
    - Lượt 3: random lại 5 lá mới.
    - Lượt 4: random lại 4 lá mới.
    - Lượt 5: random lại 3 lá mới.
    => Không giữ pool cũ, nhưng số lá giảm dần theo số lá đã pick.
  */
    if (currentPlayer.pool.length > 0) {
        state.deck = shuffleCards([...state.deck, ...currentPlayer.pool]);
    }
    const nextPoolSize = Math.max(DRAFT_STARTING_POOL_SIZE - currentPlayer.picked.length, DRAFT_STARTING_POOL_SIZE - HAND_SIZE + 1);
    const nextPool = drawRandomCardsFromDeck(nextPoolSize);
    state.draftPlayers = state.draftPlayers.map((player, index) => {
        if (index !== activeIndex)
            return player;
        return Object.assign(Object.assign({}, player), { pool: nextPool });
    });
}
function createDailyDraftPlayers() {
    if (isSinglePlayerLocalDraftMode()) {
        return createSinglePlayerDraftPlayers();
    }
    const result = createDailyDraftPlayersFromDeck({
        deck: state.deck,
        initialDeck,
        handSize: DRAFT_STARTING_POOL_SIZE,
        playerCount: PLAYER_COUNT,
        shuffleCards,
    });
    state.deck = result.deck;
    return result.draftPlayers;
}
function stopDraftTimer() {
    if (state.draftTimerId !== null) {
        window.clearInterval(state.draftTimerId);
        state.draftTimerId = null;
    }
}
function startDraftTimer() {
    stopDraftTimer();
    if (isOnlineRoomActive())
        return;
    if (!state.isDraftPhase || state.isPassingDraftCards)
        return;
    state.draftTimerId = window.setInterval(() => {
        state.draftPickSecondsLeft -= 1;
        if (state.draftPickSecondsLeft <= 0) {
            state.draftPickSecondsLeft = 0;
            autoPickDraftCard();
            return;
        }
        if (state.isDraftPoolCollapseAnimating) {
            updateDraftTimerDisplayVisualOnly();
            return;
        }
        rerenderArena();
    }, 1000);
}
function initializeDailyDraftPhase() {
    clearDayAdvanceTimer();
    clearDailyDealTimer();
    stopTurnTimer();
    stopSimulationReplayTimer();
    stopDraftTimer();
    stopBotPlacementTimer();
    state.draftPlayers = createDailyDraftPlayers();
    preloadDraftImages();
    state.draftSelectedCardId = null;
    state.draftHandPendingCardId = null;
    state.draftPoolFlyReturnCardId = null;
    state.lastOnlinePickedDraftCount = 0;
    state.draftPickSecondsLeft = DRAFT_PICK_SECONDS;
    state.isPassingDraftCards = false;
    resetDraftPoolCollapseState();
    state.draftPassDisplayPool = null;
    state.draftRound = 1;
    state.lastDraftPickResults = [];
    state.playerHand = [];
    state.isDraftPhase = true;
    state.isInitialDealInProgress = false;
    state.isSimulationMode = false;
    state.simulationResult = null;
    state.simulationReplayIndex = 0;
    state.isReplayComplete = false;
    state.hasAppliedSimulationScore = false;
    state.remainingTurnSeconds = TURN_DURATION_SECONDS;
    state.selectedHandCardId = null;
    state.draggedHandCardId = null;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.lastPlacedBoardPosition = null;
    state.suppressNextClick = false;
    playDraftDealAnimationAndStartTimer();
}
// Moved to game/queries.ts
function rotateDraftPoolsClockwise() {
    state.draftPlayers = rotateDraftPoolsClockwiseList(state.draftPlayers);
}
function completeDailyDraftPhase() {
    stopDraftTimer();
    clearDailyDealTimer();
    const currentPlayer = getCurrentDraftPlayer();
    /*
    Draft 7 pick 5:
    - Người chơi giữ đúng 5 lá đã pick.
    - 2 lá dư trong pool được trả lại state.deck và shuffle lại.
  */
    const leftoverDraftCards = state.draftPlayers.reduce((cards, player) => {
        cards.push(...player.pool);
        return cards;
    }, []);
    if (leftoverDraftCards.length > 0) {
        state.deck = shuffleCards([...state.deck, ...leftoverDraftCards]);
    }
    state.playerHand = currentPlayer
        ? currentPlayer.picked.slice(0, HAND_SIZE)
        : [];
    state.isDraftPhase = false;
    state.isPassingDraftCards = false;
    state.draftSelectedCardId = null;
    state.draftPickSecondsLeft = 0;
    state.lastDraftPickResults = [];
    state.isInitialDealInProgress = true;
    rerenderArena();
    finishDailyDealAndStartTimer();
}
function finishDraftPick(cardId) {
    var _a;
    if (!state.isDraftPhase || state.isPassingDraftCards)
        return;
    const activeIndex = getActiveDraftPlayerIndex();
    const pickResults = [];
    if (isSinglePlayerLocalDraftMode()) {
        const currentPlayer = getCurrentDraftPlayer();
        if (!currentPlayer || currentPlayer.pool.length === 0) {
            completeDailyDraftPhase();
            return;
        }
        const chosenCard = (_a = currentPlayer.pool.find((card) => card.id === cardId)) !== null && _a !== void 0 ? _a : pickRandomCard(currentPlayer.pool);
        if (!chosenCard) {
            completeDailyDraftPhase();
            return;
        }
        pickResults.push({
            playerIndex: activeIndex,
            pickedCard: chosenCard,
        });
        state.draftPassDisplayPool = [...currentPlayer.pool];
        state.draftPlayers = state.draftPlayers.map((player, playerIndex) => {
            if (playerIndex !== activeIndex)
                return player;
            return Object.assign(Object.assign({}, player), { picked: [...player.picked, chosenCard], pool: player.pool.filter((card) => card.id !== chosenCard.id) });
        });
        state.lastDraftPickResults = pickResults;
        state.draftSelectedCardId = null;
        state.draftHandPendingCardId = null;
        state.draftPoolFlyReturnCardId = null;
        state.isPassingDraftCards = true;
        stopDraftTimer();
        rerenderArena();
        activateDraftCenterPoolPassAnimation();
        window.setTimeout(() => {
            state.draftPassDisplayPool = null;
            const nextCurrentPlayer = getCurrentDraftPlayer();
            if (!nextCurrentPlayer || nextCurrentPlayer.picked.length >= HAND_SIZE) {
                state.isPassingDraftCards = false;
                completeDailyDraftPhase();
                return;
            }
            /*
        Chơi 1 người: mỗi lượt random lại pool mới, nhưng size giảm dần.
        7 lá -> pick -> random 6 lá -> pick -> random 5 lá -> ... -> đủ 5 lá.
      */
            resetSinglePlayerDraftPool();
            preloadDraftImages();
            state.draftRound += 1;
            state.draftPickSecondsLeft = DRAFT_PICK_SECONDS;
            state.isPassingDraftCards = false;
            state.lastDraftPickResults = [];
            playDraftDealAnimationAndStartTimer();
        }, DRAFT_PASS_ANIMATION_MS);
        return;
    }
    const currentPlayerBeforePass = getCurrentDraftPlayer();
    state.draftPassDisplayPool = currentPlayerBeforePass
        ? [...currentPlayerBeforePass.pool]
        : null;
    state.draftPlayers = state.draftPlayers.map((player, playerIndex) => {
        var _a;
        if (player.pool.length === 0)
            return player;
        const chosenCard = playerIndex === activeIndex
            ? ((_a = player.pool.find((card) => card.id === cardId)) !== null && _a !== void 0 ? _a : pickRandomCard(player.pool))
            : pickRandomCard(player.pool);
        if (!chosenCard)
            return player;
        pickResults.push({
            playerIndex,
            pickedCard: chosenCard,
        });
        return Object.assign(Object.assign({}, player), { picked: [...player.picked, chosenCard], pool: player.pool.filter((card) => card.id !== chosenCard.id) });
    });
    state.lastDraftPickResults = pickResults;
    state.draftSelectedCardId = null;
    state.draftHandPendingCardId = null;
    state.draftPoolFlyReturnCardId = null;
    state.isPassingDraftCards = true;
    stopDraftTimer();
    rerenderArena();
    activateDraftCenterPoolPassAnimation();
    window.setTimeout(() => {
        state.draftPassDisplayPool = null;
        const currentPlayer = getCurrentDraftPlayer();
        /*
      Draft mới: phát 7 lá, nhưng chỉ pick đủ 5 lá.
      Khi đã đủ 5 lá thì trả 2 lá dư còn lại về state.deck, không cần draft tới khi pool rỗng.
    */
        if (!currentPlayer || currentPlayer.picked.length >= HAND_SIZE) {
            state.isPassingDraftCards = false;
            completeDailyDraftPhase();
            return;
        }
        rotateDraftPoolsClockwise();
        preloadDraftImages();
        state.draftRound += 1;
        state.draftPickSecondsLeft = DRAFT_PICK_SECONDS;
        state.isPassingDraftCards = false;
        state.lastDraftPickResults = [];
        playDraftDealAnimationAndStartTimer();
    }, DRAFT_PASS_ANIMATION_MS);
}
function autoPickDraftCard() {
    var _a;
    const currentPlayer = getCurrentDraftPlayer();
    if (!currentPlayer || currentPlayer.picked.length >= HAND_SIZE) {
        completeDailyDraftPhase();
        return;
    }
    finishDraftPick((_a = state.draftSelectedCardId) !== null && _a !== void 0 ? _a : null);
}
function getDraftStatusText() {
    if (state.isPassingDraftCards) {
        return isSinglePlayerLocalDraftMode()
            ? "Đang đổi pool mới ngẫu nhiên cho lượt kế tiếp"
            : "Đang truyền bài còn lại theo chiều kim đồng hồ";
    }
    return isSinglePlayerLocalDraftMode()
        ? "Chọn 1 lá để giữ. Sau mỗi lượt, pool sẽ random lá mới."
        : "Chọn 1 lá để giữ. Hết 10s hệ thống sẽ chọn ngẫu nhiên.";
}
// Moved to ui/cardRender.ts
function updateDraftSelectedVisualOnly() {
    updateDraftPoolFlownVisualOnly();
    const selectedCard = getDraftSelectedCard();
    const titleElement = document.querySelector(".draft-hand-meta__info strong");
    if (titleElement) {
        titleElement.textContent = selectedCard
            ? getBoardDisplayName(selectedCard)
            : "Bấm 1 lá để chọn";
    }
    const hintElement = document.querySelector(".draft-hand-meta__info em");
    if (hintElement) {
        hintElement.textContent = selectedCard
            ? "Đã chọn. Bấm lại lá đó để hủy chọn."
            : "Bấm để chọn, giữ 0.5s để xem lớn.";
    }
    const waitBanner = document.querySelector(".draft-center-wait-banner");
    if (waitBanner) {
        waitBanner.style.display = shouldShowDraftWaitBanner() ? "" : "none";
    }
    updateDraftConfirmButtonVisualOnly();
}
function removeDraftPickFlyLayer() {
    document
        .querySelectorAll(".draft-pick-fly-layer")
        .forEach((element) => element.remove());
}
function ensureDraftPickFlyLayer() {
    let layer = document.querySelector(".draft-pick-fly-layer");
    if (!layer) {
        layer = document.createElement("div");
        layer.className = "draft-pick-fly-layer";
        document.body.appendChild(layer);
    }
    return layer;
}
function clampDraftPickFlyScale(scale) {
    return Math.max(0.85, Math.min(1.2, scale));
}
function computeDraftPickFlyScaleEnd(fromRect, toRect) {
    if (fromRect.width <= 0)
        return 1;
    return clampDraftPickFlyScale(toRect.width / fromRect.width);
}
// Moved to game/queries.ts
function animateDraftPickFly(fromRect, toRect, sourceInnerHtml, scaleEnd, options) {
    var _a, _b, _c, _d, _e;
    const layer = ensureDraftPickFlyLayer();
    const { cardW, cardH } = readDraftHandCardMetrics();
    const flyWidth = (_a = options === null || options === void 0 ? void 0 : options.flyWidth) !== null && _a !== void 0 ? _a : cardW;
    const flyHeight = (_b = options === null || options === void 0 ? void 0 : options.flyHeight) !== null && _b !== void 0 ? _b : cardH;
    const fromCx = fromRect.left + fromRect.width / 2;
    const fromCy = fromRect.top + fromRect.height / 2;
    const toCx = toRect.left + toRect.width / 2;
    const toCy = toRect.top + toRect.height / 2;
    const scaleStart = (_c = options === null || options === void 0 ? void 0 : options.scaleStart) !== null && _c !== void 0 ? _c : 1;
    const rotateStart = (_d = options === null || options === void 0 ? void 0 : options.rotateStart) !== null && _d !== void 0 ? _d : 0;
    const rotateEnd = (_e = options === null || options === void 0 ? void 0 : options.rotateEnd) !== null && _e !== void 0 ? _e : 0;
    const fly = document.createElement("div");
    fly.className = "draft-pick-fly-card";
    if ((options === null || options === void 0 ? void 0 : options.direction) === "to-pool") {
        fly.classList.add("draft-pick-fly-card--to-pool");
    }
    fly.style.left = `${fromCx - flyWidth / 2}px`;
    fly.style.top = `${fromCy - flyHeight / 2}px`;
    fly.style.width = `${flyWidth}px`;
    fly.style.height = `${flyHeight}px`;
    fly.style.setProperty("--fly-dx", `${toCx - fromCx}px`);
    fly.style.setProperty("--fly-dy", `${toCy - fromCy}px`);
    fly.style.setProperty("--fly-scale-start", String(scaleStart));
    fly.style.setProperty("--fly-scale-end", String(scaleEnd));
    fly.style.setProperty("--fly-rotate-start", `${rotateStart}deg`);
    fly.style.setProperty("--fly-rotate-end", `${rotateEnd}deg`);
    fly.innerHTML = sourceInnerHtml;
    layer.appendChild(fly);
    void fly.offsetHeight;
    fly.classList.add("draft-pick-fly-card--animating");
    return new Promise((resolve) => {
        let settled = false;
        const finish = () => {
            if (settled)
                return;
            settled = true;
            fly.remove();
            if (layer.childElementCount === 0) {
                layer.remove();
            }
            resolve();
        };
        fly.addEventListener("animationend", finish, { once: true });
        window.setTimeout(finish, DRAFT_PICK_FLY_MS + 100);
    });
}
function playDraftPickFlyToHand(cardId) {
    return __awaiter(this, void 0, void 0, function* () {
        const card = findCardInDraftPool(cardId);
        if (!card) {
            revertDraftPickFlyToHand(cardId);
            return;
        }
        const wrapper = getDraftCenterCardWrapper(cardId);
        const poolCard = wrapper === null || wrapper === void 0 ? void 0 : wrapper.querySelector(".hand-card");
        const fromRect = poolCard === null || poolCard === void 0 ? void 0 : poolCard.getBoundingClientRect();
        const sourceHtml = poolCard === null || poolCard === void 0 ? void 0 : poolCard.outerHTML;
        if (!fromRect ||
            !sourceHtml ||
            !poolCard ||
            !wrapper ||
            fromRect.width <= 0 ||
            fromRect.height <= 0) {
            revertDraftPickFlyToHand(cardId);
            return;
        }
        state.draftHandPendingCardId = cardId;
        wrapper.classList.add("draft-center-card-wrapper--flown-to-hand");
        updateDraftPoolFlownVisualOnly();
        updateDraftHandVisualOnly({ hiddenPendingMeasure: true });
        yield new Promise((resolve) => {
            window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
        });
        const toTarget = getDraftHandFlyTargetForPending();
        if (!toTarget) {
            revertDraftPickFlyToHand(cardId);
            return;
        }
        const poolScaleStart = clampDraftPickFlyScale(fromRect.width / readDraftHandCardMetrics().cardW);
        yield animateDraftPickFly(fromRect, toTarget.rect, sourceHtml, DRAFT_HAND_PICK_SCALE, {
            direction: "to-hand",
            scaleStart: poolScaleStart,
            rotateStart: 0,
            rotateEnd: toTarget.rotate,
            flyWidth: readDraftHandCardMetrics().cardW,
            flyHeight: readDraftHandCardMetrics().cardH,
        });
        updateDraftHandVisualOnly();
    });
}
function playDraftPickFlyToPool(cardId) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b, _c;
        const handCard = document.querySelector(`[data-draft-hand-card-id="${cardId}"]`);
        const sourceInnerHtml = handCard === null || handCard === void 0 ? void 0 : handCard.outerHTML;
        const handFlySource = handCard
            ? getDraftHandFlySourceFromElement(handCard)
            : null;
        const fromRect = (_a = handFlySource === null || handFlySource === void 0 ? void 0 : handFlySource.rect) !== null && _a !== void 0 ? _a : handCard === null || handCard === void 0 ? void 0 : handCard.getBoundingClientRect();
        if (!fromRect ||
            !sourceInnerHtml ||
            !handCard ||
            fromRect.width <= 0 ||
            fromRect.height <= 0) {
            return;
        }
        handCard.classList.add("hand-card--picked-pending-hidden");
        state.draftPoolFlyReturnCardId = cardId;
        updateDraftPoolFlownVisualOnly();
        const wrapper = getDraftCenterCardWrapper(cardId);
        const poolCard = wrapper === null || wrapper === void 0 ? void 0 : wrapper.querySelector(".hand-card");
        const poolTargetRect = (_b = poolCard === null || poolCard === void 0 ? void 0 : poolCard.getBoundingClientRect()) !== null && _b !== void 0 ? _b : wrapper === null || wrapper === void 0 ? void 0 : wrapper.getBoundingClientRect();
        if (!poolTargetRect) {
            state.draftHandPendingCardId = null;
            state.draftPoolFlyReturnCardId = null;
            updateDraftHandVisualOnly();
            updateDraftPoolFlownVisualOnly();
            return;
        }
        const { cardW, cardH } = readDraftHandCardMetrics();
        const poolScaleEnd = clampDraftPickFlyScale(poolTargetRect.width / cardW);
        try {
            yield animateDraftPickFly(fromRect, poolTargetRect, sourceInnerHtml, poolScaleEnd, {
                direction: "to-pool",
                scaleStart: DRAFT_HAND_PICK_SCALE,
                rotateStart: (_c = handFlySource === null || handFlySource === void 0 ? void 0 : handFlySource.rotate) !== null && _c !== void 0 ? _c : 0,
                rotateEnd: 0,
                flyWidth: cardW,
                flyHeight: cardH,
            });
        }
        finally {
            state.draftHandPendingCardId = null;
            state.draftPoolFlyReturnCardId = null;
            updateDraftHandVisualOnly();
            updateDraftPoolFlownVisualOnly();
        }
    });
}
function playDraftPickSwap(fromCardId, toCardId) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        const fromHandEl = document.querySelector(`[data-draft-hand-card-id="${fromCardId}"]`);
        const fromHandFlySource = fromHandEl
            ? getDraftHandFlySourceFromElement(fromHandEl)
            : null;
        const fromRect = (_a = fromHandFlySource === null || fromHandFlySource === void 0 ? void 0 : fromHandFlySource.rect) !== null && _a !== void 0 ? _a : fromHandEl === null || fromHandEl === void 0 ? void 0 : fromHandEl.getBoundingClientRect();
        const fromHtml = fromHandEl === null || fromHandEl === void 0 ? void 0 : fromHandEl.outerHTML;
        const toPoolWrapper = getDraftCenterCardWrapper(toCardId);
        const toPoolCard = toPoolWrapper === null || toPoolWrapper === void 0 ? void 0 : toPoolWrapper.querySelector(".hand-card");
        const toPoolRect = toPoolCard === null || toPoolCard === void 0 ? void 0 : toPoolCard.getBoundingClientRect();
        const toPoolHtml = toPoolCard === null || toPoolCard === void 0 ? void 0 : toPoolCard.outerHTML;
        const fromPoolWrapper = getDraftCenterCardWrapper(fromCardId);
        const fromPoolCard = fromPoolWrapper === null || fromPoolWrapper === void 0 ? void 0 : fromPoolWrapper.querySelector(".hand-card");
        const fromPoolRect = fromPoolCard === null || fromPoolCard === void 0 ? void 0 : fromPoolCard.getBoundingClientRect();
        const fromPoolHtml = fromPoolCard === null || fromPoolCard === void 0 ? void 0 : fromPoolCard.outerHTML;
        if (!fromRect ||
            !fromHtml ||
            !toPoolRect ||
            !toPoolHtml ||
            !fromPoolRect ||
            !fromPoolHtml ||
            !fromHandEl ||
            fromRect.width <= 0 ||
            toPoolRect.width <= 0 ||
            fromPoolRect.width <= 0) {
            return;
        }
        fromHandEl.classList.add("hand-card--picked-pending-hidden");
        state.draftHandPendingCardId = toCardId;
        state.draftPoolFlyReturnCardId = fromCardId;
        updateDraftPoolFlownVisualOnly();
        updateDraftHandVisualOnly({ hiddenPendingMeasure: true });
        yield new Promise((resolve) => {
            window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
        });
        const toHandTarget = getDraftHandFlyTargetForPending();
        if (!toHandTarget) {
            fromHandEl.classList.remove("hand-card--picked-pending-hidden");
            state.draftHandPendingCardId = fromCardId;
            state.draftPoolFlyReturnCardId = null;
            updateDraftPoolFlownVisualOnly();
            updateDraftHandVisualOnly();
            return;
        }
        const { cardW, cardH } = readDraftHandCardMetrics();
        const returnScaleEnd = clampDraftPickFlyScale(fromPoolRect.width / cardW);
        const poolPickScaleStart = clampDraftPickFlyScale(toPoolRect.width / cardW);
        try {
            yield Promise.all([
                animateDraftPickFly(fromRect, fromPoolRect, fromHtml, returnScaleEnd, {
                    direction: "to-pool",
                    scaleStart: DRAFT_HAND_PICK_SCALE,
                    rotateStart: (_b = fromHandFlySource === null || fromHandFlySource === void 0 ? void 0 : fromHandFlySource.rotate) !== null && _b !== void 0 ? _b : 0,
                    rotateEnd: 0,
                    flyWidth: cardW,
                    flyHeight: cardH,
                }),
                animateDraftPickFly(toPoolRect, toHandTarget.rect, toPoolHtml, DRAFT_HAND_PICK_SCALE, {
                    scaleStart: poolPickScaleStart,
                    rotateStart: 0,
                    rotateEnd: toHandTarget.rotate,
                    flyWidth: cardW,
                    flyHeight: cardH,
                }),
            ]);
        }
        finally {
            state.draftPoolFlyReturnCardId = null;
            updateDraftHandVisualOnly();
            updateDraftPoolFlownVisualOnly();
        }
    });
}
function updateDraftHandVisualOnly(options) {
    const cardsEl = document.querySelector(".player-hand__cards--draft");
    if (!cardsEl)
        return;
    const count = getDraftHandDisplayCount();
    cardsEl.className = `player-hand__cards player-hand__cards--draft player-hand__cards--picked player-hand__cards--picked-count-${count}`;
    cardsEl.innerHTML = renderPickedDraftCards(options);
}
function updateDraftPoolFlownVisualOnly() {
    document.querySelectorAll(".draft-center-card-wrapper").forEach((wrapper) => {
        const cardEl = wrapper.querySelector(".draft-center-card[data-draft-card-id]");
        const cardId = cardEl === null || cardEl === void 0 ? void 0 : cardEl.dataset.draftCardId;
        if (!cardId)
            return;
        wrapper.classList.remove("draft-center-card-wrapper--selected");
        wrapper.classList.toggle("draft-center-card-wrapper--flown-to-hand", shouldHideDraftPoolSlot(cardId));
        cardEl.style.removeProperty("z-index");
        cardEl.style.removeProperty("isolation");
        const innerCard = cardEl.querySelector(".hand-card");
        innerCard === null || innerCard === void 0 ? void 0 : innerCard.classList.remove("hand-card--draft-selected");
        innerCard === null || innerCard === void 0 ? void 0 : innerCard.style.removeProperty("z-index");
        innerCard === null || innerCard === void 0 ? void 0 : innerCard.style.removeProperty("position");
        const button = wrapper.querySelector(".draft-center-btn");
        if (button) {
            button.textContent = "CHỌN";
            button.classList.remove("daily-draft-card--selected");
            button.style.removeProperty("z-index");
            button.style.removeProperty("isolation");
        }
    });
}
function handleDraftPickSelectionChange(prevPending, nextSelected, cardId) {
    return __awaiter(this, void 0, void 0, function* () {
        state.isDraftPickFlying = true;
        let didChangeHand = false;
        try {
            if (!nextSelected) {
                if (prevPending) {
                    yield playDraftPickFlyToPool(prevPending);
                    didChangeHand = true;
                }
            }
            else if (!prevPending) {
                yield playDraftPickFlyToHand(nextSelected);
                didChangeHand = state.draftHandPendingCardId === nextSelected;
            }
            else if (prevPending !== nextSelected) {
                yield playDraftPickSwap(prevPending, nextSelected);
                didChangeHand = state.draftHandPendingCardId === nextSelected;
            }
            if (didChangeHand) {
                updateDraftHandVisualOnly();
            }
            updateDraftSelectedVisualOnly();
            if (isOnlineRoomActive()) {
                selectOnlineDraftCard(cardId);
            }
        }
        finally {
            state.isDraftPickFlying = false;
            updateDraftConfirmButtonVisualOnly();
            updateDraftPoolToggleVisualOnly();
        }
    });
}
function selectDraftCard(cardId) {
    if (!state.isDraftPhase)
        return;
    if (state.isDraftPickFlying ||
        state.isPassingDraftCards ||
        isDraftDealVisualActive() ||
        state.isDraftPoolCollapsed ||
        state.isDraftPoolCollapseAnimating) {
        return;
    }
    if (state.suppressNextClick) {
        state.suppressNextClick = false;
        if (state.focusedHandCardId ||
            state.focusedBoardCard ||
            state.focusedBoardPosition) {
            return;
        }
    }
    const prevPending = state.draftHandPendingCardId;
    const nextSelected = state.draftSelectedCardId === cardId ? null : cardId;
    playGameSound("cardSelect");
    state.draftSelectedCardId = nextSelected;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    if (nextSelected && !prevPending) {
        state.draftHandPendingCardId = nextSelected;
        updateDraftPoolFlownVisualOnly();
        updateDraftHandVisualOnly({ hiddenPendingMeasure: true });
        updateDraftConfirmButtonVisualOnly();
    }
    void handleDraftPickSelectionChange(prevPending, nextSelected, cardId);
}
function confirmDraftPick() {
    var _a;
    if (!state.isDraftPhase)
        return;
    if (state.isDraftPickFlying ||
        state.isPassingDraftCards ||
        !(state.draftHandPendingCardId || state.draftSelectedCardId)) {
        return;
    }
    const cardId = (_a = state.draftSelectedCardId) !== null && _a !== void 0 ? _a : state.draftHandPendingCardId;
    if (!cardId)
        return;
    if (isOnlineRoomActive()) {
        confirmOnlineDraftPick();
        return;
    }
    finishDraftPick(cardId);
}
function resetSelfPlanningConfirmLock() {
    state.selfPlanningConfirmPending = false;
    state.planningConfirmLockSignature = "";
    state.planningConfirmRetryCount = 0;
    if (state.planningConfirmRetryTimerId !== null) {
        window.clearTimeout(state.planningConfirmRetryTimerId);
        state.planningConfirmRetryTimerId = null;
    }
}
function hasServerAckedPlanningConfirm() {
    var _a;
    const playerId = onlineClientState.playerId;
    const roomState = onlineClientState.roomState;
    if (!playerId || !roomState) {
        return false;
    }
    if (roomState.phase === "simulation" || roomState.phase === "result") {
        return true;
    }
    return ((_a = roomState.players[playerId]) === null || _a === void 0 ? void 0 : _a.planningConfirmed) === true;
}
function schedulePlanningConfirmRetry() {
    if (state.planningConfirmRetryTimerId !== null)
        return;
    if (!state.selfPlanningConfirmPending || !isOnlinePlanningPhase())
        return;
    if (hasServerAckedPlanningConfirm()) {
        resetSelfPlanningConfirmLock();
        return;
    }
    state.planningConfirmRetryTimerId = window.setTimeout(() => {
        state.planningConfirmRetryTimerId = null;
        if (!state.selfPlanningConfirmPending ||
            !isOnlinePlanningPhase() ||
            hasServerAckedPlanningConfirm()) {
            resetSelfPlanningConfirmLock();
            updatePlanningConfirmButtonVisualOnly();
            return;
        }
        state.planningConfirmRetryCount += 1;
        if (state.planningConfirmRetryCount > 8) {
            updatePlanningConfirmButtonVisualOnly();
            return;
        }
        try {
            confirmOnlinePlanning();
        }
        catch (_a) {
            resetSelfPlanningConfirmLock();
            updatePlanningConfirmButtonVisualOnly();
            return;
        }
        schedulePlanningConfirmRetry();
    }, 2000);
}
function syncSelfPlanningConfirmLockFromServer() {
    var _a;
    const roomState = onlineClientState.roomState;
    const playerId = onlineClientState.playerId;
    if (!roomState || !playerId) {
        resetSelfPlanningConfirmLock();
        return;
    }
    if (roomState.phase !== "planning") {
        resetSelfPlanningConfirmLock();
        state.lastOnlinePlanningDayIndex = null;
        return;
    }
    if (state.lastOnlinePlanningDayIndex !== null &&
        state.lastOnlinePlanningDayIndex !== roomState.dayIndex) {
        resetSelfPlanningConfirmLock();
    }
    state.lastOnlinePlanningDayIndex = roomState.dayIndex;
    if (((_a = roomState.players[playerId]) === null || _a === void 0 ? void 0 : _a.planningConfirmed) === true) {
        resetSelfPlanningConfirmLock();
        return;
    }
    if (state.selfPlanningConfirmPending) {
        schedulePlanningConfirmRetry();
    }
    if (state.selfPlanningConfirmPending &&
        state.planningConfirmLockSignature !== getSelfPlanningConfirmLockSignature()) {
        resetSelfPlanningConfirmLock();
    }
}
function confirmPlanningPick() {
    if (!isOnlinePlanningPhase())
        return;
    if (isSelfPlanningConfirmed())
        return;
    state.selfPlanningConfirmPending = true;
    state.planningConfirmLockSignature = getSelfPlanningConfirmLockSignature();
    state.planningConfirmRetryCount = 0;
    try {
        confirmOnlinePlanning();
    }
    catch (error) {
        resetSelfPlanningConfirmLock();
        const message = error instanceof Error ? error.message : "Không gửi được xác nhận.";
        alert(message);
        updatePlanningConfirmButtonVisualOnly();
        return;
    }
    updatePlanningConfirmButtonVisualOnly();
    schedulePlanningConfirmRetry();
}
function selectHandCard(cardId) {
    if (state.isDraftPhase ||
        state.isSimulationMode ||
        state.isInitialDealInProgress) {
        return;
    }
    if (state.suppressNextClick) {
        state.suppressNextClick = false;
        return;
    }
    playGameSound("cardSelect");
    state.selectedHandCardId =
        state.selectedHandCardId === cardId ? null : cardId;
    state.draggedHandCardId = null;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    rerenderGameShell();
}
function clearSelectedHandCard() {
    if (state.isDraftPhase)
        return;
    state.selectedHandCardId = null;
    state.draggedHandCardId = null;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    rerenderArena();
}
function stopTurnTimer() {
    if (state.turnTimerId !== null) {
        window.clearInterval(state.turnTimerId);
        state.turnTimerId = null;
    }
}
function startTurnTimer() {
    stopTurnTimer();
    if (isOnlineRoomActive())
        return;
    if (state.isSimulationMode || state.isDraftPhase)
        return;
    state.turnTimerId = window.setInterval(() => {
        state.remainingTurnSeconds -= 1;
        if (state.remainingTurnSeconds <= 0) {
            state.remainingTurnSeconds = 0;
            stopTurnTimer();
            runSystemSimulation();
            return;
        }
        rerenderArena();
    }, 1000);
}
function clearDayAdvanceTimer() {
    if (state.dayAdvanceTimerId !== null) {
        window.clearTimeout(state.dayAdvanceTimerId);
        state.dayAdvanceTimerId = null;
    }
}
function clearDailyDealTimer() {
    if (state.dailyDealTimerId !== null) {
        window.clearTimeout(state.dailyDealTimerId);
        state.dailyDealTimerId = null;
    }
}
function activateDraftDealAnimation() {
    startDraftCenterDealAnimation(getDraftCenterDealDurationForCurrentPool());
}
function ensureOnlineDraftDealAnimationStarted() {
    if (!isOnlineRoomActive() ||
        !state.isDraftPhase ||
        !state.isInitialDealInProgress) {
        return;
    }
    const handElement = document.querySelector(".player-hand--draft.player-hand--dealing");
    if (!handElement || handElement.classList.contains("deal-active"))
        return;
    handElement.classList.add("deal-active");
}
function applyDraftReturnGatherVars(cards, gatherCenterX, gatherCenterY, deckInsertX, deckInsertY) {
    cards.forEach((card, index) => {
        const cardRect = card.getBoundingClientRect();
        const cardCenterX = cardRect.left + cardRect.width * 0.5;
        const cardCenterY = cardRect.top + cardRect.height * 0.5;
        const stackOffset = index - (cards.length - 1) / 2;
        const gatherX = gatherCenterX - cardCenterX + stackOffset * 5;
        const gatherY = gatherCenterY - cardCenterY + Math.abs(stackOffset) * 3;
        const deckX = deckInsertX - cardCenterX + stackOffset * 2;
        const deckY = deckInsertY - cardCenterY + stackOffset * 2;
        const arc1X = gatherX + (deckX - gatherX) * 0.34;
        const arc1Y = Math.min(gatherY, deckY) - 150 - Math.abs(stackOffset) * 7;
        const arc2X = gatherX + (deckX - gatherX) * 0.72;
        const arc2Y = Math.min(gatherY, deckY) - 185 - Math.abs(stackOffset) * 5;
        card.style.setProperty("--gather-x", `${gatherX}px`);
        card.style.setProperty("--gather-y", `${gatherY}px`);
        card.style.setProperty("--gather-r", `${stackOffset * 4}deg`);
        card.style.setProperty("--arc1-x", `${arc1X}px`);
        card.style.setProperty("--arc1-y", `${arc1Y}px`);
        card.style.setProperty("--arc2-x", `${arc2X}px`);
        card.style.setProperty("--arc2-y", `${arc2Y}px`);
        card.style.setProperty("--state.deck-in-x", `${deckX}px`);
        card.style.setProperty("--state.deck-in-y", `${deckY}px`);
        card.style.setProperty("--state.deck-r", `${-6 + stackOffset * 3}deg`);
    });
}
function activateDraftCenterPoolPassAnimation() {
    playGameSound("returnDeck");
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            var _a, _b;
            const overlayElement = (_a = document.querySelector(".draft-center-overlay--passing:not(.draft-center-overlay--returning)")) !== null && _a !== void 0 ? _a : document.querySelector(".draft-center-overlay:not(.draft-center-overlay--returning)");
            const deckStackElement = document.querySelector(".state.deck-card-stack");
            if (!overlayElement || !deckStackElement)
                return;
            const passingCards = Array.from(overlayElement.querySelectorAll(".draft-center-card-wrapper:not(.draft-center-card-wrapper--flown-to-hand)"));
            if (passingCards.length === 0)
                return;
            overlayElement.classList.add("draft-center-overlay--passing");
            const overlayRect = overlayElement.getBoundingClientRect();
            const deckRect = deckStackElement.getBoundingClientRect();
            const gatherCenterX = overlayRect.left + overlayRect.width * 0.5;
            const gatherCenterY = overlayRect.top + overlayRect.height * 0.38;
            const deckInsertX = deckRect.left + deckRect.width * 0.34;
            const deckInsertY = deckRect.top + deckRect.height * 0.54;
            applyDraftReturnGatherVars(passingCards, gatherCenterX, gatherCenterY, deckInsertX, deckInsertY);
            (_b = deckStackElement
                .closest(".state.deck-pile-panel")) === null || _b === void 0 ? void 0 : _b.classList.add("state.deck-receiving");
            overlayElement.classList.add("pass-active");
        });
    });
}
function activateDraftPassAnimation() {
    playGameSound("returnDeck");
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            var _a;
            const handCardsElement = document.querySelector(".player-hand__cards.is-passing");
            const deckStackElement = document.querySelector(".state.deck-card-stack");
            if (!handCardsElement || !deckStackElement)
                return;
            const passingCards = Array.from(handCardsElement.querySelectorAll(".draft-deal-slot:not(.daily-draft-card--selected)"));
            const handRect = handCardsElement.getBoundingClientRect();
            const deckRect = deckStackElement.getBoundingClientRect();
            // Điểm gom: ngay phía trên trung tâm fan bài hiện tại.
            const gatherCenterX = handRect.left + handRect.width * 0.5;
            const gatherCenterY = handRect.top + handRect.height * 0.38;
            // Điểm đút vào deck: mép trái/giữa của sấp bài bên phải.
            // Dùng getBoundingClientRect nên nó tự đúng theo màn hình, không còn bay vào khoảng trắng.
            const deckInsertX = deckRect.left + deckRect.width * 0.34;
            const deckInsertY = deckRect.top + deckRect.height * 0.54;
            passingCards.forEach((card, index) => {
                const cardRect = card.getBoundingClientRect();
                const cardCenterX = cardRect.left + cardRect.width * 0.5;
                const cardCenterY = cardRect.top + cardRect.height * 0.5;
                const stackOffset = index - (passingCards.length - 1) / 2;
                const gatherX = gatherCenterX - cardCenterX + stackOffset * 5;
                const gatherY = gatherCenterY - cardCenterY + Math.abs(stackOffset) * 3;
                const deckX = deckInsertX - cardCenterX + stackOffset * 2;
                const deckY = deckInsertY - cardCenterY + stackOffset * 2;
                /*
          Quỹ đạo kiểu Slay the Spire:
          sau khi gom, cụm bài vòng lên trên rồi mới rơi vào state.deck.
          Tính control points theo vị trí thật của state.deck để không bay vào khoảng trắng.
        */
                const arc1X = gatherX + (deckX - gatherX) * 0.34;
                const arc1Y = Math.min(gatherY, deckY) - 150 - Math.abs(stackOffset) * 7;
                const arc2X = gatherX + (deckX - gatherX) * 0.72;
                const arc2Y = Math.min(gatherY, deckY) - 185 - Math.abs(stackOffset) * 5;
                card.style.setProperty("--gather-x", `${gatherX}px`);
                card.style.setProperty("--gather-y", `${gatherY}px`);
                card.style.setProperty("--gather-r", `${stackOffset * 4}deg`);
                card.style.setProperty("--arc1-x", `${arc1X}px`);
                card.style.setProperty("--arc1-y", `${arc1Y}px`);
                card.style.setProperty("--arc2-x", `${arc2X}px`);
                card.style.setProperty("--arc2-y", `${arc2Y}px`);
                card.style.setProperty("--state.deck-in-x", `${deckX}px`);
                card.style.setProperty("--state.deck-in-y", `${deckY}px`);
                card.style.setProperty("--state.deck-r", `${-6 + stackOffset * 3}deg`);
            });
            (_a = deckStackElement
                .closest(".state.deck-pile-panel")) === null || _a === void 0 ? void 0 : _a.classList.add("state.deck-receiving");
            handCardsElement.classList.add("pass-active");
        });
    });
}
function activateDraftCenterReturnAnimation() {
    playGameSound("returnDeck");
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            var _a;
            const overlayElement = document.querySelector(".draft-center-overlay--returning");
            const deckStackElement = document.querySelector(".state.deck-card-stack");
            if (!overlayElement || !deckStackElement)
                return;
            const returnCards = Array.from(overlayElement.querySelectorAll(".draft-center-card-wrapper--return"));
            const overlayRect = overlayElement.getBoundingClientRect();
            const deckRect = deckStackElement.getBoundingClientRect();
            const gatherCenterX = overlayRect.left + overlayRect.width * 0.5;
            const gatherCenterY = overlayRect.top + overlayRect.height * 0.38;
            const deckInsertX = deckRect.left + deckRect.width * 0.34;
            const deckInsertY = deckRect.top + deckRect.height * 0.54;
            applyDraftReturnGatherVars(returnCards, gatherCenterX, gatherCenterY, deckInsertX, deckInsertY);
            (_a = deckStackElement
                .closest(".state.deck-pile-panel")) === null || _a === void 0 ? void 0 : _a.classList.add("state.deck-receiving");
            overlayElement.classList.add("pass-active");
        });
    });
}
function finishDraftDealWithoutFullRerender() {
    state.isInitialDealInProgress = false;
    state.dailyDealTimerId = null;
    clearDraftCenterDealAnimation();
    state.draftDealVisualEndsAt = 0;
    const handElement = document.querySelector(".player-hand");
    handElement === null || handElement === void 0 ? void 0 : handElement.classList.remove("player-hand--dealing", "is-dealing", "deal-active");
    const handMeta = handElement === null || handElement === void 0 ? void 0 : handElement.querySelector(".player-hand__meta");
    if (handMeta) {
        handMeta.textContent = isDraftPickTimerFrozen()
            ? "Đang chia bài..."
            : `Còn ${getDraftTimerDisplayLabel()} • bấm 1 lá để chọn`;
    }
    const draftInfo = handElement === null || handElement === void 0 ? void 0 : handElement.querySelector(".draft-hand-meta__info em");
    if (draftInfo) {
        draftInfo.textContent = "Nếu không chọn, hết giờ sẽ chọn ngẫu nhiên.";
    }
    startDraftTimer();
    updateDraftPoolToggleVisualOnly();
}
function finishOnlineDraftDealVisualOnly() {
    state.isInitialDealInProgress = false;
    state.onlineDraftAnimationTimerId = null;
    clearDraftCenterDealAnimation();
    state.draftDealVisualEndsAt = 0;
    const handElement = document.querySelector(".player-hand");
    handElement === null || handElement === void 0 ? void 0 : handElement.classList.remove("player-hand--dealing", "is-dealing", "deal-active");
    const handMeta = handElement === null || handElement === void 0 ? void 0 : handElement.querySelector(".player-hand__meta");
    if (handMeta) {
        handMeta.textContent = isDraftPickTimerFrozen()
            ? "Đang chia bài..."
            : `Còn ${getDraftTimerDisplayLabel()} • bấm 1 lá để chọn`;
    }
    const draftInfo = handElement === null || handElement === void 0 ? void 0 : handElement.querySelector(".draft-hand-meta__info em");
    if (draftInfo) {
        draftInfo.textContent = "Bấm để chọn, giữ 0.5s để xem lớn.";
    }
    updateDraftSelectedVisualOnly();
    updateDraftConfirmButtonVisualOnly();
    updateDraftPoolToggleVisualOnly();
}
function playOnlinePlanningHandDealAfterDraft() {
    const onlineHand = getOnlineSelfHand();
    if (onlineHand) {
        state.playerHand = [...onlineHand];
    }
    state.isDraftPhase = false;
    state.isSimulationMode = false;
    state.isPassingDraftCards = false;
    state.isInitialDealInProgress = true;
    state.hasPlayedOnlinePlanningDealAfterDraft = true;
    playGameSound("deal");
    rerenderGameShell();
    /*
    Tránh giật:
    Sau khi render hand planning để chạy animation, khóa render signature ngay.
    Nếu không, socket update planning kế tiếp có thể rerender lại giữa animation,
    nhìn như card bị snap/giật.
  */
    state.lastOnlineRenderSignature = getOnlineRenderSignature();
    window.requestAnimationFrame(() => {
        const handElement = document.querySelector(".player-hand:not(.player-hand--draft)");
        handElement === null || handElement === void 0 ? void 0 : handElement.classList.add("planning-deal-active");
    });
    window.setTimeout(() => {
        state.isInitialDealInProgress = false;
        const handElement = document.querySelector(".player-hand");
        handElement === null || handElement === void 0 ? void 0 : handElement.classList.remove("player-hand--dealing", "is-dealing", "deal-active", "planning-deal-active");
        const handMeta = handElement === null || handElement === void 0 ? void 0 : handElement.querySelector(".player-hand__meta");
        if (handMeta) {
            handMeta.textContent = "Giữ 0.5s để xem lớn";
        }
    }, 1760);
}
function playDraftDealAnimationAndStartTimer() {
    stopDraftTimer();
    clearDailyDealTimer();
    resetDraftPoolCollapseState();
    state.isInitialDealInProgress = true;
    state.draftSelectedCardId = null;
    rerenderArena();
    const dealMs = getDraftCenterDealDurationForCurrentPool();
    startDraftCenterDealAnimation(dealMs);
    /*
    CSS draft deal: animation chạy trên từng wrapper theo số lá pool hiện tại.
    Không rerender toàn arena ở frame cuối; chỉ gỡ class để tránh snap/jank.
  */
    state.dailyDealTimerId = window.setTimeout(() => {
        finishDraftDealWithoutFullRerender();
    }, dealMs);
}
function finishDailyDealAndStartTimer() {
    clearDailyDealTimer();
    state.dailyDealTimerId = window.setTimeout(() => {
        state.isInitialDealInProgress = false;
        state.dailyDealTimerId = null;
        const handElement = document.querySelector(".player-hand");
        handElement === null || handElement === void 0 ? void 0 : handElement.classList.remove("player-hand--dealing", "is-dealing", "deal-active");
        const handMeta = handElement === null || handElement === void 0 ? void 0 : handElement.querySelector(".player-hand__meta");
        if (handMeta) {
            handMeta.textContent = "Giữ 0.5s để xem lớn";
        }
        startTurnTimer();
        if (!state.isDraftPhase && !state.isSimulationMode) {
            startRealtimeBotPlacement();
            window.setTimeout(() => {
                placeNextRealtimeBotMove();
            }, 250);
        }
    }, 1320);
}
function startNextDayOrPhase() {
    clearDayAdvanceTimer();
    clearDailyDealTimer();
    stopSimulationReplayTimer();
    stopTurnTimer();
    stopBotPlacementTimer();
    returnUnplayedHandToDeck();
    if (state.currentDayIndex >= PHASE_DAYS - 1) {
        if (!state.hasAppliedFinalCoinDebtPenalty && state.localCoinDebt > 0) {
            state.accumulatedVP -= state.localCoinDebt * 10;
            state.hasAppliedFinalCoinDebtPenalty = true;
        }
        state.phaseNumber += 1;
        state.currentDayIndex = 0;
        state.playerBoards = {
            p1: createEmptyBoardSlots(),
            p2: createEmptyBoardSlots(),
            p3: createEmptyBoardSlots(),
            p4: createEmptyBoardSlots(),
        };
        state.botPlacedDays = {
            p1: new Set(),
            p2: new Set(),
            p3: new Set(),
            p4: new Set(),
        };
        state.deck = shuffleCards(initialDeck);
        state.discardedResourceBonus = {
            coin: 0,
            stamina: 0,
        };
        state.eventResourceModifier = {
            coin: 0,
            stamina: 0,
        };
        state.localCoinDebt = 0;
        state.hasAppliedFinalCoinDebtPenalty = false;
    }
    else {
        state.currentDayIndex += 1;
    }
    state.isSimulationMode = false;
    state.simulationResult = null;
    state.simulationReplayIndex = 0;
    state.isReplayComplete = false;
    state.hasAppliedSimulationScore = false;
    state.remainingTurnSeconds = TURN_DURATION_SECONDS;
    state.selectedHandCardId = null;
    state.draggedHandCardId = null;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.lastPlacedBoardPosition = null;
    state.suppressNextClick = false;
}
function applyDailyScoreOnce() {
    if (!state.simulationResult || state.hasAppliedSimulationScore)
        return;
    const eventModifier = getSimulationEventResourceModifier(state.simulationResult);
    /*
    Event giờ ảnh hưởng thật:
    - VP: cộng/trừ thông qua state.simulationResult.finalVP.
    - Thể lực: eventStaminaDelta âm sẽ trừ vào tài nguyên còn lại của phase.
  */
    // finalVP có thể âm. Dùng += để âm sẽ trừ trực tiếp khỏi tổng phase.
    state.accumulatedVP += state.simulationResult.finalVP;
    state.eventResourceModifier = {
        coin: state.eventResourceModifier.coin + eventModifier.coin,
        stamina: state.eventResourceModifier.stamina + eventModifier.stamina,
    };
    state.hasAppliedSimulationScore = true;
}
function runSystemSimulation() {
    clearHoldTimer();
    clearCustomHandDragVisuals();
    stopBotPlacementTimer();
    state.selectedHandCardId = null;
    state.draggedHandCardId = null;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.suppressNextClick = false;
    state.simulationResult = calculateSimulationResult();
    state.simulationReplayIndex = 0;
    state.isReplayComplete = false;
    state.isSimulationMode = true;
    playSimulationScanSoundForCurrentStep();
    stopTurnTimer();
    stopSimulationReplayTimer();
    state.simulationReplayTimerId = window.setInterval(() => {
        if (!state.simulationResult)
            return;
        if (state.simulationReplayIndex >=
            state.simulationResult.replaySteps.length - 1) {
            state.simulationReplayIndex =
                state.simulationResult.replaySteps.length - 1;
            state.isReplayComplete = true;
            applyDailyScoreOnce();
            stopSimulationReplayTimer();
            rerenderArena();
            clearDayAdvanceTimer();
            state.dayAdvanceTimerId = window.setTimeout(() => {
                startNextDayOrPhase();
            }, 1800);
            return;
        }
        state.simulationReplayIndex += 1;
        playSimulationScanSoundForCurrentStep();
        rerenderArena();
    }, 850);
    rerenderArena();
}
function runOnlineSimulationReplay() {
    clearHoldTimer();
    clearCustomHandDragVisuals();
    stopBotPlacementTimer();
    stopTurnTimer();
    stopSimulationReplayTimer();
    state.selectedHandCardId = null;
    state.draggedHandCardId = null;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.suppressNextClick = false;
    state.simulationResult = calculateSimulationResult();
    state.simulationReplayIndex = 0;
    state.isReplayComplete = false;
    state.isSimulationMode = true;
    state.hasStartedOnlineSimulationReplay = true;
    playSimulationScanSoundForCurrentStep();
    state.simulationReplayTimerId = window.setInterval(() => {
        if (!state.simulationResult)
            return;
        if (state.simulationReplayIndex >=
            state.simulationResult.replaySteps.length - 1) {
            state.simulationReplayIndex =
                state.simulationResult.replaySteps.length - 1;
            state.isReplayComplete = true;
            /*
        Online: điểm do server cộng khi phase chuyển từ simulation sang result.
        Client chỉ replay animation, không tự cộng điểm để tránh lệch giữa các máy.
      */
            stopSimulationReplayTimer();
            rerenderGameShell();
            return;
        }
        state.simulationReplayIndex += 1;
        playSimulationScanSoundForCurrentStep();
        rerenderGameShell();
    }, 850);
    rerenderGameShell();
}
function resetTurnForPrototype() {
    stopBotPlacementTimer();
    state.isSimulationMode = false;
    state.simulationResult = null;
    state.simulationReplayIndex = 0;
    state.isReplayComplete = false;
    state.hasAppliedSimulationScore = false;
    state.remainingTurnSeconds = TURN_DURATION_SECONDS;
    clearDayAdvanceTimer();
    clearDailyDealTimer();
    state.isInitialDealInProgress = false;
    stopSimulationReplayTimer();
    state.selectedHandCardId = null;
    state.draggedHandCardId = null;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.suppressNextClick = false;
    rerenderArena();
    startTurnTimer();
}
import { copyTravelTimelineToClipboard, downloadTravelCertificateHtml, downloadTravelTimeline, rememberCurrentCertificatePhase, } from "./export/certificate.js";
// Moved to ui/boardArena.ts
function openDebtTokenModal() {
    if (getCurrentCoinDebtAmount() <= 0)
        return;
    state.isDebtTokenModalOpen = true;
    state.debtTokenModalNotice = "";
    rerenderGameShell();
}
function closeDebtTokenModal() {
    state.isDebtTokenModalOpen = false;
    state.debtTokenModalNotice = "";
    rerenderGameShell();
}
function payCurrentCoinDebt() {
    const debtAmount = getCurrentCoinDebtAmount();
    if (debtAmount <= 0) {
        closeDebtTokenModal();
        return;
    }
    if (isOnlineRoomActive()) {
        sendPayDebt();
        closeDebtTokenModal();
        return;
    }
    const remaining = getRemainingResources();
    const payableAmount = Math.min(remaining.coin, state.localCoinDebt);
    if (payableAmount <= 0) {
        state.debtTokenModalNotice = "Bạn chưa có xu để trả nợ lúc này.";
        rerenderGameShell();
        return;
    }
    state.localCoinDebt = Math.max(0, state.localCoinDebt - payableAmount);
    state.eventResourceModifier = Object.assign(Object.assign({}, state.eventResourceModifier), { coin: state.eventResourceModifier.coin - payableAmount });
    state.debtTokenModalNotice =
        state.localCoinDebt > 0
            ? `Đã trả ${payableAmount} xu. Hiện còn nợ ${state.localCoinDebt} xu.`
            : `Đã trả hết nợ (${payableAmount} xu).`;
    playGameSound("eventPromo");
    if (state.localCoinDebt <= 0) {
        closeDebtTokenModal();
        return;
    }
    rerenderGameShell();
}
function renderDebtTokenModal() {
    if (!state.isDebtTokenModalOpen)
        return "";
    const debtAmount = getCurrentCoinDebtAmount();
    const remainingCoin = getRemainingResources().coin;
    const totalPenalty = debtAmount * 10;
    return `
    <div
      class="effect-token-modal-backdrop"
      onclick="event.stopPropagation(); window.closeDebtTokenModal()"
    >
      <section
        class="effect-token-modal effect-token-modal--debt"
        onclick="event.stopPropagation()"
      >
        <button
          type="button"
          class="effect-token-modal__close"
          onclick="event.stopPropagation(); window.closeDebtTokenModal()"
          aria-label="Đóng cửa sổ token nợ"
          title="Đóng"
        >
          ✕
        </button>

        <div class="effect-token-modal__header">
          <div class="effect-token-modal__seal-preview">
            <span class="player-effect-seal player-effect-seal--debt player-effect-seal--preview">
              <span class="player-effect-seal__surface">
                <span class="player-effect-seal__ring"></span>
                <span class="player-effect-seal__glyph player-effect-seal__glyph--debt" aria-hidden="true">${renderDebtSealGlyph()}</span>
              </span>

              <span class="player-effect-seal__count">${debtAmount}</span>
            </span>
          </div>

          <div class="effect-token-modal__title-wrap">
            <span class="effect-token-modal__eyebrow">TOKEN NỢ</span>
            <h3>Nợ ${debtAmount} xu</h3>
            <p>Cuối game nếu chưa trả: <strong>-${totalPenalty} VP</strong></p>
          </div>
        </div>

        <div class="effect-token-modal__body">
          <div class="effect-token-modal__info">
            <div>
              <span>Hiện đang nợ</span>
              <strong>${debtAmount} xu</strong>
            </div>
            <div>
              <span>Xu hiện có</span>
              <strong>${remainingCoin} xu</strong>
            </div>
          </div>

          <p class="effect-token-modal__desc">
            Bấm trả nợ để thanh toán số xu hiện đang nợ. Nếu kết thúc game mà vẫn còn nợ,
            bạn sẽ bị trừ tổng cộng <strong>-${totalPenalty} VP</strong>.
          </p>

          ${state.debtTokenModalNotice
        ? `<div class="effect-token-modal__notice">${state.debtTokenModalNotice}</div>`
        : ""}
        </div>

        <div class="effect-token-modal__footer">
          <button
            type="button"
            class="effect-token-modal__ghost"
            onclick="event.stopPropagation(); window.closeDebtTokenModal()"
          >
            Đóng
          </button>

          <button
            type="button"
            class="effect-token-modal__primary ${remainingCoin <= 0 ? "is-disabled" : ""}"
            onclick="event.stopPropagation(); window.payCoinDebtFromModal()"
          >
            Trả nợ
          </button>
        </div>
      </section>
    </div>
  `;
}
// Moved to ui/arena.ts
function clearHoldTimer() {
    if (state.holdTimer !== null) {
        window.clearTimeout(state.holdTimer);
        state.holdTimer = null;
    }
}
// Moved to ui/arenaRenderer.ts
// Moved to actions/cardPlacement.ts
// Moved to actions/cardPlacement.ts
function returnFocusedBoardCardToHand() {
    var _a;
    if (state.isSimulationMode)
        return;
    if (!state.focusedBoardPosition)
        return;
    const { rowIndex, colIndex } = state.focusedBoardPosition;
    if (colIndex !== state.currentDayIndex)
        return;
    const card = (_a = getBoardSlots()[rowIndex]) === null || _a === void 0 ? void 0 : _a[colIndex];
    if (!card || isBoardDebtToken(card) || isBoardLockToken(card))
        return;
    /*
    Online board là state từ server. Không được chỉ set null trên client,
    vì lần nhận room:state tiếp theo server sẽ gửi lại lá đó và nó hiện lại.
    Phải gửi event lên server để xóa ô thật.
  */
    if (isOnlineRoomActive()) {
        sendReturnBoardCard({
            rowIndex,
            colIndex,
        });
        state.focusedHandCardId = null;
        state.focusedBoardCard = null;
        state.focusedBoardPosition = null;
        state.lastPlacedBoardPosition = null;
        state.selectedHandCardId = null;
        state.suppressNextClick = false;
        return;
    }
    getBoardSlots()[rowIndex][colIndex] = null;
    clearLocalGeneratedTokenForReturnedCard(rowIndex, colIndex, card);
    /*
    Hand UI hiện được thiết kế đẹp nhất cho 5 lá.
    Khi đặt bài xuống board, game đã tự rút thêm 1 lá từ state.deck để bù hand.
    Vì vậy nếu rút lá từ board về tay mà chỉ push(card), hand sẽ thành 6 lá
    và fan-layout bị tràn/cứng như ảnh bạn gửi.

    Cách xử lý prototype:
    - Rút lá board về tay.
    - Nếu hand đang đủ 5 lá, trả lá cuối cùng của hand về đầu state.deck.
    - Hand luôn giữ tối đa 5 lá, layout không bị vỡ.
  */
    state.playerHand.unshift(card);
    while (state.playerHand.length > HAND_SIZE) {
        const overflowCard = state.playerHand.pop();
        if (overflowCard) {
            state.deck.unshift(overflowCard);
        }
    }
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.lastPlacedBoardPosition = null;
    state.selectedHandCardId = null;
    state.suppressNextClick = false;
    rerenderArena();
}
function beginHandCardVisualDrag(event) {
    if (!state.handPointerDragState || state.handPointerDragState.isDragging) {
        return;
    }
    clearHoldTimer();
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.suppressNextClick = false;
    const { source } = state.handPointerDragState;
    const rect = source.getBoundingClientRect();
    const clone = source.cloneNode(true);
    clone.classList.add("hand-card--drag-clone");
    clone.classList.remove("hand-card--selected");
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.left = `${rect.left}px`;
    clone.style.top = `${rect.top}px`;
    clone.style.transform = "none";
    clone.style.pointerEvents = "none";
    document.body.appendChild(clone);
    source.classList.add("hand-card--drag-source-hidden");
    state.handPointerDragState.clone = clone;
    state.handPointerDragState.offsetX = event.clientX - rect.left;
    state.handPointerDragState.offsetY = event.clientY - rect.top;
    state.handPointerDragState.isDragging = true;
    state.didMoveHandPointerDrag = true;
    state.draggedHandCardId = state.handPointerDragState.id;
    state.selectedHandCardId = state.handPointerDragState.id;
    updateHandCardDragPosition(event);
}
function updateHandCardDragPosition(event) {
    var _a;
    if (!((_a = state.handPointerDragState) === null || _a === void 0 ? void 0 : _a.clone))
        return;
    state.handPointerDragState.clone.style.left = `${event.clientX - state.handPointerDragState.offsetX}px`;
    state.handPointerDragState.clone.style.top = `${event.clientY - state.handPointerDragState.offsetY}px`;
}
function getDropCellFromPointer(event) {
    const element = document.elementFromPoint(event.clientX, event.clientY);
    return element === null || element === void 0 ? void 0 : element.closest("[data-board-drop-cell='true']");
}
function getDeckDiscardTargetFromPointer(event) {
    const element = document.elementFromPoint(event.clientX, event.clientY);
    return element === null || element === void 0 ? void 0 : element.closest("[data-discard-drop-zone='true']");
}
function clearDeckDiscardHoverClass() {
    document
        .querySelectorAll(".state.deck-pile-panel--discard-hover")
        .forEach((element) => {
        element.classList.remove("state.deck-pile-panel--discard-hover");
        delete element.dataset.discardCoin;
        delete element.dataset.discardStamina;
    });
}
// Moved to actions/cardPlacement.ts
function discardHandCardToDeck(cardId) {
    if (!canDiscardHandCard())
        return;
    const handIndex = state.playerHand.findIndex((card) => card.id === cardId);
    if (handIndex === -1)
        return;
    const selectedCard = state.playerHand[handIndex];
    playGameSound("returnDeck");
    if (isOnlineRoomActive()) {
        const roomState = onlineClientState.roomState;
        const selfPlayerId = onlineClientState.playerId;
        /*
      Optimistic update để UI đổi ngay:
      - remove lá khỏi hand
      - cộng coin/stamina trên public player
      Server vẫn là nguồn chính, room:roomState gửi về sẽ xác nhận lại.
    */
        if (roomState && selfPlayerId) {
            const onlineHandIndex = roomState.self.hand.findIndex((card) => card.id === selectedCard.id);
            if (onlineHandIndex >= 0) {
                roomState.self.hand.splice(onlineHandIndex, 1);
            }
            const publicSelf = roomState.players[selfPlayerId];
            if (publicSelf) {
                publicSelf.coin += selectedCard.coin;
                publicSelf.stamina += selectedCard.stamina;
            }
            state.playerHand = [...roomState.self.hand];
        }
        sendDiscardCard({
            cardId: selectedCard.id,
            coin: selectedCard.coin,
            stamina: selectedCard.stamina,
            name: selectedCard.name,
        });
        state.selectedHandCardId = null;
        state.draggedHandCardId = null;
        state.focusedHandCardId = null;
        state.focusedBoardCard = null;
        state.focusedBoardPosition = null;
        state.suppressNextClick = false;
        rerenderGameShell();
        return;
    }
    state.playerHand.splice(handIndex, 1);
    state.discardedResourceBonus = {
        coin: state.discardedResourceBonus.coin + selectedCard.coin,
        stamina: state.discardedResourceBonus.stamina + selectedCard.stamina,
    };
    state.selectedHandCardId = null;
    state.draggedHandCardId = null;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.suppressNextClick = false;
    rerenderArena();
}
function clearCustomHandDragVisuals() {
    var _a, _b, _c;
    clearBoardDragHoverClass();
    clearDeckDiscardHoverClass();
    if ((_a = state.handPointerDragState) === null || _a === void 0 ? void 0 : _a.source) {
        state.handPointerDragState.source.classList.remove("hand-card--drag-source-hidden");
    }
    (_c = (_b = state.handPointerDragState) === null || _b === void 0 ? void 0 : _b.clone) === null || _c === void 0 ? void 0 : _c.remove();
    state.handPointerDragState = null;
    state.draggedHandCardId = null;
    // Valid Slot Highlight Remove
    document
        .querySelectorAll(".board-cell--placeable")
        .forEach((el) => el.classList.remove("board-cell--placeable"));
}
function handleHandPointerMove(event) {
    var _a, _b, _c;
    if (!state.handPointerDragState)
        return;
    const distanceX = event.clientX - state.handPointerDragState.startX;
    const distanceY = event.clientY - state.handPointerDragState.startY;
    const distance = Math.hypot(distanceX, distanceY);
    if (!state.handPointerDragState.isDragging && distance >= 8) {
        clearHoldTimer();
        beginHandCardVisualDrag(event);
    }
    if (!((_a = state.handPointerDragState) === null || _a === void 0 ? void 0 : _a.isDragging))
        return;
    event.preventDefault();
    updateHandCardDragPosition(event);
    clearBoardDragHoverClass();
    clearDeckDiscardHoverClass();
    const discardTarget = getDeckDiscardTargetFromPointer(event);
    if (discardTarget && canDiscardHandCard()) {
        const draggedDiscardCard = getHandCardById(state.draggedHandCardId);
        discardTarget.classList.add("state.deck-pile-panel--discard-hover");
        discardTarget.dataset.discardCoin = String((_b = draggedDiscardCard === null || draggedDiscardCard === void 0 ? void 0 : draggedDiscardCard.coin) !== null && _b !== void 0 ? _b : 0);
        discardTarget.dataset.discardStamina = String((_c = draggedDiscardCard === null || draggedDiscardCard === void 0 ? void 0 : draggedDiscardCard.stamina) !== null && _c !== void 0 ? _c : 0);
        return;
    }
    const dropCell = getDropCellFromPointer(event);
    if (!dropCell)
        return;
    const rowIndex = Number(dropCell.dataset.rowIndex);
    const colIndex = Number(dropCell.dataset.colIndex);
    const draggedCard = getHandCardById(state.draggedHandCardId);
    if (Number.isInteger(rowIndex) &&
        Number.isInteger(colIndex) &&
        canPlaceOnBoardCell(rowIndex, colIndex) &&
        draggedCard) {
        /*
      Cho phép thả cả khi không đủ xu/thể lực.
      Khi đặt xuống, game sẽ tự tạo token Nợ / Kiệt sức ở ngày hôm sau.
    */
        dropCell.classList.add("board-cell--drag-hover");
    }
    else {
        dropCell.classList.add("board-cell--drag-invalid");
    }
}
function handleHandPointerUp(event) {
    document.removeEventListener("pointermove", handleHandPointerMove);
    document.removeEventListener("pointerup", handleHandPointerUp);
    document.removeEventListener("pointercancel", handleHandPointerCancel);
    const dragState = state.handPointerDragState;
    const wasDragging = (dragState === null || dragState === void 0 ? void 0 : dragState.isDragging) === true;
    clearHoldTimer();
    if (!dragState)
        return;
    if (wasDragging) {
        const dropCell = getDropCellFromPointer(event);
        const discardTarget = getDeckDiscardTargetFromPointer(event);
        const rowIndex = Number(dropCell === null || dropCell === void 0 ? void 0 : dropCell.dataset.rowIndex);
        const colIndex = Number(dropCell === null || dropCell === void 0 ? void 0 : dropCell.dataset.colIndex);
        const cardId = dragState.id;
        clearCustomHandDragVisuals();
        state.suppressNextClick = true;
        window.setTimeout(() => {
            state.suppressNextClick = false;
        }, 0);
        const draggedCard = getHandCardById(cardId);
        if (discardTarget && draggedCard && canDiscardHandCard()) {
            discardHandCardToDeck(cardId);
            return;
        }
        if (dropCell &&
            Number.isInteger(rowIndex) &&
            Number.isInteger(colIndex) &&
            canPlaceOnBoardCell(rowIndex, colIndex) &&
            draggedCard) {
            placeHandCardOnBoard(cardId, rowIndex, colIndex);
            return;
        }
        if (dropCell && Number.isInteger(rowIndex) && Number.isInteger(colIndex)) {
            triggerResourceRejectedFeedback(rowIndex, colIndex);
        }
        else {
            triggerResourceRejectedFeedback();
        }
        state.selectedHandCardId = null;
        rerenderArena();
        return;
    }
    clearCustomHandDragVisuals();
}
function handleHandPointerCancel() {
    document.removeEventListener("pointermove", handleHandPointerMove);
    document.removeEventListener("pointerup", handleHandPointerUp);
    document.removeEventListener("pointercancel", handleHandPointerCancel);
    clearHoldTimer();
    clearCustomHandDragVisuals();
    state.selectedHandCardId = null;
    state.suppressNextClick = false;
    rerenderArena();
}
function triggerResourceRejectedFeedback(rowIndex, colIndex) {
    playGameSound("reject");
    const target = rowIndex !== undefined && colIndex !== undefined
        ? document.querySelector(`[data-row-index="${rowIndex}"][data-col-index="${colIndex}"]`)
        : document.querySelector(".arena");
    target === null || target === void 0 ? void 0 : target.classList.add("resource-rejected-feedback");
    window.setTimeout(() => {
        target === null || target === void 0 ? void 0 : target.classList.remove("resource-rejected-feedback");
    }, 380);
}
function getDraggedCardIdFromEvent(event) {
    var _a;
    const fromDataTransfer = (_a = event.dataTransfer) === null || _a === void 0 ? void 0 : _a.getData("text/plain");
    return fromDataTransfer || state.draggedHandCardId;
}
function clearBoardDragHoverClass() {
    document
        .querySelectorAll(".board-cell--drag-hover, .board-cell--drag-invalid")
        .forEach((element) => {
        element.classList.remove("board-cell--drag-hover");
        element.classList.remove("board-cell--drag-invalid");
    });
}
window.startDragHandCard = (event, id) => {
    var _a;
    clearHoldTimer();
    /*
    Không rerender ở dragstart.
    Nếu rerender tại đây, DOM của lá đang bị kéo sẽ bị thay mới ngay lập tức,
    khiến trình duyệt hủy thao tác drag nên bạn sẽ thấy "không kéo được".
  */
    state.draggedHandCardId = id;
    state.selectedHandCardId = id;
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.suppressNextClick = true;
    (_a = event.dataTransfer) === null || _a === void 0 ? void 0 : _a.setData("text/plain", id);
    if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
    }
};
window.endDragHandCard = () => {
    clearHoldTimer();
    clearBoardDragHoverClass();
    state.draggedHandCardId = null;
    window.setTimeout(() => {
        state.suppressNextClick = false;
    }, 0);
};
window.handleBoardCellDragOver = (event, rowIndex, colIndex) => {
    if (!state.draggedHandCardId)
        return;
    if (getBoardSlots()[rowIndex][colIndex] !== null)
        return;
    if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
    }
    const target = event.currentTarget;
    target === null || target === void 0 ? void 0 : target.classList.add("board-cell--drag-hover");
};
window.handleBoardCellDragLeave = (event) => {
    const target = event.currentTarget;
    target === null || target === void 0 ? void 0 : target.classList.remove("board-cell--drag-hover");
};
window.dropHandCardOnBoard = (event, rowIndex, colIndex) => {
    clearHoldTimer();
    clearBoardDragHoverClass();
    const cardId = getDraggedCardIdFromEvent(event);
    state.draggedHandCardId = null;
    if (!cardId)
        return;
    const card = getHandCardById(cardId);
    if (!canPlaceOnBoardCell(rowIndex, colIndex) || !card) {
        triggerResourceRejectedFeedback(rowIndex, colIndex);
        return;
    }
    placeHandCardOnBoard(cardId, rowIndex, colIndex);
};
window.startHandPointerDrag = (event, id) => {
    if (state.isInitialDealInProgress)
        return;
    if (state.isSimulationMode)
        return;
    if (event.button !== 0)
        return;
    state.didMoveHandPointerDrag = false;
    state.lastPointerDownCardId = id;
    const card = getHandCardById(id);
    /*
    Không chặn card thiếu tài nguyên nữa.
    Thiếu xu/thể lực vẫn được chọn/kéo để tạo cơ chế Nợ / Kiệt sức.
  */
    if (!card)
        return;
    clearCustomHandDragVisuals();
    const source = event.currentTarget;
    if (!source)
        return;
    state.handPointerDragState = {
        id,
        source,
        clone: null,
        startX: event.clientX,
        startY: event.clientY,
        offsetX: 0,
        offsetY: 0,
        isDragging: false,
    };
    document.addEventListener("pointermove", handleHandPointerMove);
    document.addEventListener("pointerup", handleHandPointerUp);
    document.addEventListener("pointercancel", handleHandPointerCancel);
    // Valid Slot Highlight
    document.querySelectorAll(".board-cell").forEach((el) => {
        const r = parseInt(el.getAttribute("data-row-index") || "-1");
        const c = parseInt(el.getAttribute("data-col-index") || "-1");
        if (r >= 0 && c >= 0 && canPlaceOnBoardCell(r, c)) {
            el.classList.add("board-cell--placeable");
        }
    });
};
window.openDebtTokenModal = () => {
    openDebtTokenModal();
};
window.closeDebtTokenModal = () => {
    closeDebtTokenModal();
};
window.payCoinDebtFromModal = () => {
    payCurrentCoinDebt();
};
window.selectDraftCard = selectDraftCard;
window.confirmDraftPick = confirmDraftPick;
globalThis.confirmDraftPick = confirmDraftPick;
window.confirmPlanningPick = confirmPlanningPick;
globalThis.confirmPlanningPick = confirmPlanningPick;
window.toggleDraftPoolCollapse = toggleDraftPoolCollapse;
globalThis.toggleDraftPoolCollapse = toggleDraftPoolCollapse;
window.startHoldHandCard = (id) => {
    if (state.isPassingDraftCards || state.isInitialDealInProgress)
        return;
    clearHoldTimer();
    state.holdTimer = window.setTimeout(() => {
        state.focusedHandCardId = id;
        state.focusedBoardCard = null;
        state.focusedBoardPosition = null;
        state.suppressNextClick = true;
        clearHoldTimer();
        rerenderArena();
    }, 500);
};
window.cancelHoldHandCard = () => {
    clearHoldTimer();
};
window.clearSelectedHandCard = () => {
    clearHoldTimer();
    if (state.selectedHandCardId === null)
        return;
    state.selectedHandCardId = null;
    rerenderArena();
};
window.handleBoardCellClick = (rowIndex, colIndex) => {
    clearHoldTimer();
    const card = getBoardCardByPosition(rowIndex, colIndex);
    if (card) {
        if (isBoardDebtToken(card)) {
            if (!state.isDraftPhase &&
                !state.isInitialDealInProgress &&
                colIndex === state.currentDayIndex &&
                state.selectedHandCardId) {
                placeSelectedHandCard(rowIndex, colIndex);
                return;
            }
            payDebtToken(rowIndex, colIndex, card);
            return;
        }
        clearCustomHandDragVisuals();
        state.focusedHandCardId = null;
        state.focusedBoardCard = card;
        state.focusedBoardPosition = { rowIndex, colIndex };
        state.selectedHandCardId = null;
        state.suppressNextClick = false;
        rerenderArena();
        return;
    }
    if (!state.isDraftPhase &&
        !state.isInitialDealInProgress &&
        colIndex === state.currentDayIndex) {
        placeSelectedHandCard(rowIndex, colIndex);
    }
};
window.focusBoardCard = (rowIndex, colIndex) => {
    const card = getBoardCardByPosition(rowIndex, colIndex);
    if (!card)
        return;
    state.focusedHandCardId = null;
    state.focusedBoardCard = card;
    state.focusedBoardPosition = { rowIndex, colIndex };
    state.selectedHandCardId = null;
    state.suppressNextClick = false;
    rerenderArena();
};
window.runSimulation = () => {
    runSystemSimulation();
};
window.resetSimulation = () => {
    resetTurnForPrototype();
};
window.returnFocusedBoardCardToHand = () => {
    returnFocusedBoardCardToHand();
};
window.closeFocusedHandCard = () => {
    clearHoldTimer();
    state.focusedHandCardId = null;
    state.focusedBoardCard = null;
    state.focusedBoardPosition = null;
    state.draggedHandCardId = null;
    state.suppressNextClick = false;
    rerenderArena();
};
// Moved to ui/sidePlayerBoards.ts
// Background smoke video reference (shared between gotoMapSelection and rerenderGameShell)
function transitionToScreen(newScreen) {
    if (newScreen !== "dashboard") {
        stopOutsideBackgroundMedia();
    }
    if (!document.startViewTransition) {
        state.currentAppScreen = newScreen;
        rerenderGameShell();
        return;
    }
    document.startViewTransition(() => {
        state.currentAppScreen = newScreen;
        rerenderGameShell();
    });
}
window.gotoMapSelection = () => {
    if (state.isTransitioning)
        return;
    if (!authClientState.user) {
        window.focusHubAuthPanel();
        setAuthStatus("Đăng nhập hoặc đăng ký để bắt đầu hành trình.");
        return;
    }
    state.isTransitioning = true;
    // 1. Create overlay video — plays from beginning (smoke effect)
    const vid = document.createElement("video");
    vid.src = "./assets/chuyencanh.mp4";
    vid.muted = true;
    vid.playsInline = true;
    vid.style.cssText = [
        "position:fixed",
        "inset:0",
        "width:100%",
        "height:100%",
        "object-fit:cover",
        "z-index:9999",
        "pointer-events:auto",
        "opacity:0",
        "transition:opacity 0.4s ease",
    ].join(";");
    document.body.appendChild(vid);
    // Fade in the video overlay
    vid.playbackRate = 1.75;
    void vid.play().catch(() => {
        vid.muted = true;
        vid.playbackRate = 1.75;
        void vid.play();
    });
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            vid.style.opacity = "1";
        });
    });
    let transitioned = false;
    vid.addEventListener("timeupdate", () => {
        // 2. When smoke covers screen (~3.5s), swap to map selection
        if (!transitioned && vid.currentTime >= 3.5) {
            transitioned = true;
            state.isTransitioning = false;
            state.bgSmokeVideo = vid;
            // Remove from body — rerenderGameShell will re-insert it into the screen
            document.body.removeChild(vid);
            vid.style.cssText = [
                "position:absolute",
                "inset:0",
                "width:100%",
                "height:100%",
                "object-fit:cover",
                "z-index:0",
                "pointer-events:none",
                "opacity:1",
            ].join(";");
            state.currentAppScreen = "map_selection";
            rerenderGameShell();
            // 3. Animate map card columns in — staggered slide from right
            requestAnimationFrame(() => {
                const cols = document.querySelectorAll(".map-card-col");
                cols.forEach((el, i) => {
                    setTimeout(() => el.classList.add("map-card-col--slide-in"), 200 + i * 140);
                });
            });
        }
        // 4. Loop from second 5 to avoid smoke replaying
        if (vid.duration && vid.currentTime >= vid.duration - 0.5) {
            vid.currentTime = 5;
        }
    });
};
window.gotoOnlineLobby = () => {
    if (!authClientState.user) {
        window.focusHubAuthPanel();
        setAuthStatus("Đăng nhập hoặc đăng ký để bắt đầu hành trình.");
        return;
    }
    transitionToScreen("lobby");
};
window.gotoDashboard = () => {
    // Remove background video cleanly
    if (state.bgSmokeVideo) {
        state.bgSmokeVideo.pause();
        state.bgSmokeVideo.remove();
        state.bgSmokeVideo = null;
    }
    transitionToScreen("dashboard");
};
window.switchHubAuthTab = (tab) => {
    document.querySelectorAll("[data-hub-auth-tab]").forEach((element) => {
        element.classList.toggle("is-active", element.dataset.hubAuthTab === tab);
    });
    document.querySelectorAll("[data-hub-auth-panel]").forEach((element) => {
        element.classList.toggle("is-active", element.dataset.hubAuthPanel === tab);
    });
};
window.focusHubAuthPanel = () => {
    const authPanel = document.getElementById("hub-auth");
    if (!authPanel) {
        state.currentAppScreen = "dashboard";
        rerenderGameShell();
        window.requestAnimationFrame(() => {
            window.focusHubAuthPanel();
        });
        return;
    }
    authPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    authPanel.classList.remove("hub-auth--pulse");
    window.requestAnimationFrame(() => {
        authPanel.classList.add("hub-auth--pulse");
    });
    const firstInput = authPanel.querySelector("input");
    firstInput === null || firstInput === void 0 ? void 0 : firstInput.focus();
};
window.startOfflineGame = () => {
    alert("Chế độ chơi offline (Bot) đang được phát triển!");
};
function triggerCinematicLobbyToGameTransition() {
    console.log("TRIGGERING CINEMATIC TRANSITION!");
    state.isCinematicTransitioning = true;
    const blocker = document.createElement("div");
    blocker.id = "cinematic-blocker";
    blocker.style.cssText =
        "position:fixed;inset:0;z-index:99999999;cursor:wait;";
    blocker.addEventListener("mousedown", (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    blocker.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    blocker.addEventListener("touchstart", (e) => {
        e.preventDefault();
        e.stopPropagation();
    }, { passive: false });
    document.body.appendChild(blocker);
    const lobbyCard = document.querySelector(".online-lobby-card");
    if (lobbyCard)
        lobbyCard.classList.add("is-exiting");
    const video = document.getElementById("cinematic-transition-video");
    const overlay = document.getElementById("white-flash-overlay");
    if (!video || !overlay) {
        console.warn("Missing video or overlay for cinematic transition.");
        state.isCinematicTransitioning = false;
        rerenderGameShell();
        return;
    }
    setTimeout(() => {
        video.style.display = "block";
        video.style.pointerEvents = "none";
        video.currentTime = 0;
        // Play with sound, fallback to muted if autoplay blocked
        video.play().catch((e) => {
            console.warn("Video play failed with sound, attempting muted.", e);
            video.muted = true;
            video.play().catch((err) => {
                console.error("Video play failed completely.", err);
            });
        });
        video.onpause = () => {
            if (state.isCinematicTransitioning) {
                console.warn("Video paused unexpectedly, resuming...");
                video.play().catch((err) => console.error(err));
            }
        };
        const finishTransition = () => {
            if (!state.isCinematicTransitioning)
                return;
            state.isCinematicTransitioning = false;
            overlay.style.display = "block";
            overlay.style.opacity = "1";
            video.style.display = "none";
            video.ontimeupdate = null; // cleanup
            const b = document.getElementById("cinematic-blocker");
            if (b)
                b.remove();
            rerenderGameShell();
            const gameShell = document.querySelector(".game-shell");
            if (gameShell) {
                gameShell.classList.add("is-zooming-in");
            }
            setTimeout(() => {
                overlay.style.opacity = "0";
                setTimeout(() => {
                    overlay.style.display = "none";
                    if (gameShell) {
                        gameShell.classList.remove("is-zooming-in");
                    }
                }, 1500);
            }, 50);
        };
        video.onended = finishTransition;
        // Add timeupdate as a reliable way to detect video end for corrupted AI videos
        video.ontimeupdate = () => {
            if (video.duration && video.currentTime >= video.duration - 0.2) {
                finishTransition();
            }
        };
        // Fallback if video fails to play or gets stuck completely
        setTimeout(() => {
            if (state.isCinematicTransitioning) {
                console.warn("Cinematic transition video timeout fallback.");
                finishTransition();
            }
        }, 20000); // Increased to 20s to allow longer videos
    }, 400);
}
function renderWithGlobalOverlays(content) {
    return `${content}${renderOnboardingModal()}`;
}
function renderGameShell() {
    var _a, _b;
    if (!authClientState.isReady) {
        return renderWithGlobalOverlays(renderDashboard(true));
    }
    if (!isOnlineRoomActive()) {
        if (!authClientState.user || state.currentAppScreen === "dashboard") {
            state.currentAppScreen = "dashboard";
            return renderWithGlobalOverlays(renderDashboard());
        }
        if (state.currentAppScreen === "map_selection") {
            return renderWithGlobalOverlays(renderMapSelectionScreen());
        }
        return renderWithGlobalOverlays(renderOnlineEntryScreen());
    }
    if (((_a = onlineClientState.roomState) === null || _a === void 0 ? void 0 : _a.phase) === "lobby") {
        return renderWithGlobalOverlays(renderOnlineLobbyRoomScreen(onlineClientState.roomState, getOnlineSelfPublicPlayer(), onlineClientState.playerId, canCurrentPlayerStartRoom(), playerIds));
    }
    const leftPlayers = getLeftSidePlayersToRender();
    const rightPlayers = getRightSidePlayersToRender();
    return renderWithGlobalOverlays(`
    <div class="game-shell">
      ${renderSaigonCollageBackground()}
      ${renderOnlineRoomMenu({
        isRoomActive: isOnlineRoomActive(),
        roomId: onlineClientState.roomId,
        roomPhase: (_b = onlineClientState.roomState) === null || _b === void 0 ? void 0 : _b.phase,
        renderInGameMusicControl,
    })}
      ${renderMidGameRankingModal()}
      ${renderDebtTokenModal()}

      <aside class="players-column players-column--left">
        ${leftPlayers.map(renderPlayer).join("")}
        ${renderSidePlayerSpacers(2 - leftPlayers.length)}
      </aside>

      ${renderMainArena()}

      <aside class="players-column players-column--right">
        ${rightPlayers.map(renderPlayer).join("")}
        ${renderSidePlayerSpacers(1 - rightPlayers.length)}
        ${renderDeckPilePanel()}
      </aside>
    </div>
  `);
}
window.rerenderGameShell = rerenderGameShell;
function rerenderGameShell() {
    var _a;
    stopOutsideBackgroundMedia();
    syncOnboardingAutoOpen(authClientState.isReady);
    app.innerHTML = renderGameShell();
    applyLobbyBackground(app, isOnlineRoomActive(), (_a = onlineClientState.roomState) === null || _a === void 0 ? void 0 : _a.phase);
    setupSaigonCollageHover();
    syncInGameBackgroundMusic();
    initDashboardHub();
    // Re-insert background video into map selection screen if it exists
    if (state.currentAppScreen === "map_selection" && state.bgSmokeVideo) {
        const screen = document.querySelector(".map-selection-screen");
        if (screen && screen.firstChild) {
            screen.insertBefore(state.bgSmokeVideo, screen.firstChild);
        }
    }
    if (isDraftDealVisualActive()) {
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
                restartDraftCenterDealVisuals();
            });
        });
    }
}
const DRAFT_PICK_FLY_MS = 750;
const DRAFT_POOL_COLLAPSE_MS = 1350;
const DRAFT_HAND_PICK_SCALE = 0.84;
// Moved to ui/arenaRenderer.ts
function clearDraftCenterDealAnimation() {
    var _a;
    state.draftCenterDealGeneration += 1;
    if (state.draftCenterDealEndTimerId !== null) {
        window.clearTimeout(state.draftCenterDealEndTimerId);
        state.draftCenterDealEndTimerId = null;
    }
    state.isDraftCenterDealing = false;
    (_a = document
        .querySelector(".draft-center-overlay")) === null || _a === void 0 ? void 0 : _a.classList.remove("draft-center-overlay--dealing");
}
function getDraftCenterPoolSignature() {
    var _a, _b, _c, _d;
    const pool = isOnlineRoomActive()
        ? ((_b = (_a = getOnlineDraftDisplayPool()) !== null && _a !== void 0 ? _a : getOnlineSelfDraftPool()) !== null && _b !== void 0 ? _b : [])
        : ((_d = (_c = getCurrentDraftPlayer()) === null || _c === void 0 ? void 0 : _c.pool) !== null && _d !== void 0 ? _d : []);
    return pool.map((c) => c.id).join(",");
}
function startDraftCenterDealAnimation(durationMs = getDraftCenterDealDurationForCurrentPool()) {
    if (state.draftCenterDealEndTimerId !== null) {
        window.clearTimeout(state.draftCenterDealEndTimerId);
        state.draftCenterDealEndTimerId = null;
    }
    const generation = ++state.draftCenterDealGeneration;
    state.isDraftCenterDealing = true;
    state.draftDealVisualEndsAt = Date.now() + durationMs;
    playGameSound("deal");
    const activate = () => {
        if (generation !== state.draftCenterDealGeneration)
            return;
        restartDraftCenterDealVisuals();
    };
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(activate);
    });
    state.draftCenterDealEndTimerId = window.setTimeout(() => {
        var _a;
        if (generation !== state.draftCenterDealGeneration)
            return;
        state.draftCenterDealEndTimerId = null;
        state.isDraftCenterDealing = false;
        (_a = document
            .querySelector(".draft-center-overlay")) === null || _a === void 0 ? void 0 : _a.classList.remove("draft-center-overlay--dealing");
    }, durationMs);
}
function clearOnlineDraftAnimationTimer() {
    if (state.onlineDraftAnimationTimerId !== null) {
        window.clearTimeout(state.onlineDraftAnimationTimerId);
        state.onlineDraftAnimationTimerId = null;
    }
    if (state.onlineFinalDraftReturnTimerId !== null) {
        window.clearTimeout(state.onlineFinalDraftReturnTimerId);
        state.onlineFinalDraftReturnTimerId = null;
    }
    clearDraftCenterDealAnimation();
}
function getOnlineRenderSignature() {
    var _a;
    const roomState = onlineClientState.roomState;
    if (!roomState)
        return "offline";
    const self = roomState.self;
    const playersSignature = playerIds
        .map((playerId) => {
        const player = roomState.players[playerId];
        const boardSignature = player.board
            .map((row) => row
            .map((cell) => {
            if (!cell)
                return "-";
            return `${cell.cardId}:${cell.tag}:${cell.icon}:${cell.vp}`;
        })
            .join(","))
            .join("|");
        return [
            playerId,
            player.name,
            player.score,
            player.coin,
            player.stamina,
            player.usedSlots,
            player.isConnected ? "1" : "0",
            player.isReady ? "1" : "0",
            player.planningConfirmed ? "1" : "0",
            boardSignature,
        ].join("~");
    })
        .join("||");
    return [
        roomState.phase,
        (_a = state.phaseNumber) !== null && _a !== void 0 ? _a : 1,
        roomState.dayIndex,
        state.draftRound,
        roomState.timer,
        self.draftPool.map((card) => card.id).join(","),
        self.pickedDraftCards.map((card) => card.id).join(","),
        self.hand.map((card) => card.id).join(","),
        playersSignature,
    ].join("##");
}
function updateOnlineTimerOnly() {
    const roomState = onlineClientState.roomState;
    const timerElement = document.querySelector(".score-breakdown__timer");
    const timerValueElement = timerElement === null || timerElement === void 0 ? void 0 : timerElement.querySelector("strong");
    if (!roomState || !timerElement || !timerValueElement)
        return;
    if (roomState.phase === "draft") {
        timerValueElement.textContent = getDraftTimerDisplayLabel();
        timerElement.classList.toggle("score-breakdown__timer--danger", !isDraftPickTimerFrozen() && state.draftPickSecondsLeft <= 3);
        updateDraftTimerDisplayVisualOnly();
        updateDraftPoolToggleVisualOnly();
        return;
    }
    if (roomState.phase === "planning") {
        timerValueElement.textContent = formatTurnTimer(roomState.timer);
        timerElement.classList.toggle("score-breakdown__timer--danger", roomState.timer <= 10);
        updatePlanningConfirmButtonVisualOnly();
        return;
    }
    if (roomState.phase === "gameover") {
        timerValueElement.textContent = `${roomState.timer}s`;
        timerElement.classList.toggle("score-breakdown__timer--danger", roomState.timer <= 3);
    }
}
function renderAfterOnlineStateChange() {
    var _a, _b;
    const nextSignature = getOnlineRenderSignature();
    const currentPhase = (_b = (_a = onlineClientState.roomState) === null || _a === void 0 ? void 0 : _a.phase) !== null && _b !== void 0 ? _b : null;
    if (nextSignature !== state.lastOnlineRenderSignature) {
        console.log("Signature changed:", state.lastOnlineRenderSignature, "=>", nextSignature);
        state.lastOnlineRenderSignature = nextSignature;
        if (state.lastOnlinePhase === "lobby" && currentPhase === "cinematic") {
            state.lastOnlinePhase = currentPhase;
            triggerCinematicLobbyToGameTransition();
            return;
        }
        state.lastOnlinePhase = currentPhase;
        const shouldDeferRerenderForActiveDeal = (isDraftDealVisualActive() || state.isDraftPickFlying) &&
            !state.shouldActivateOnlineDealAnimation &&
            !state.shouldActivateOnlinePassAnimation;
        const shouldDeferRerenderForDraftTransition = (state.isPassingDraftCards ||
            state.isInitialDealInProgress ||
            state.isDraftCenterDealing) &&
            !state.shouldActivateOnlinePassAnimation &&
            !state.shouldActivateOnlineDealAnimation;
        const passVisualRunning = isOnlineInterRoundPoolPassActive() &&
            document.querySelector(".draft-center-overlay--passing.pass-active");
        const poolCollapseVisualRunning = state.isDraftPoolCollapseAnimating &&
            document.querySelector(".draft-center-overlay--collapsing.pass-active, .draft-center-overlay--expanding.pass-active");
        if (!state.isCinematicTransitioning) {
            if (shouldDeferRerenderForActiveDeal ||
                shouldDeferRerenderForDraftTransition) {
                updateDraftSelectedVisualOnly();
                updateDraftHandVisualOnly();
                updateDraftPoolFlownVisualOnly();
                updateOnlineTimerOnly();
                updateDraftConfirmButtonVisualOnly();
            }
            else if ((passVisualRunning || poolCollapseVisualRunning) &&
                !state.shouldActivateOnlinePassAnimation &&
                !state.shouldActivateOnlineDealAnimation) {
                updateOnlineTimerOnly();
                updateDraftPoolToggleVisualOnly();
            }
            else {
                rerenderGameShell();
            }
        }
        if (state.shouldActivateOnlineDealAnimation) {
            state.shouldActivateOnlineDealAnimation = false;
            startDraftCenterDealAnimation(getDraftCenterDealDurationForCurrentPool());
        }
        if (state.shouldActivateOnlinePassAnimation) {
            state.shouldActivateOnlinePassAnimation = false;
            if (state.isOnlineFinalDraftReturnAnimating) {
                activateDraftCenterReturnAnimation();
            }
            else {
                activateDraftCenterPoolPassAnimation();
            }
        }
        return;
    }
    updateOnlineTimerOnly();
}
rerenderGameShell();
state.lastOnlineRenderSignature = getOnlineRenderSignature();
state.lastOnlinePhase = (_b = (_a = onlineClientState.roomState) === null || _a === void 0 ? void 0 : _a.phase) !== null && _b !== void 0 ? _b : null;
function setupCardClickDelegation() {
    let holdStartX = 0;
    let holdStartY = 0;
    let holdCardId = null;
    let holdMode = null;
    let didOpenHoldPreview = false;
    let skipNextDraftClick = false;
    function clearDelegatedHold() {
        clearHoldTimer();
        holdCardId = null;
        holdMode = null;
        didOpenHoldPreview = false;
    }
    document.addEventListener("pointerdown", (event) => {
        var _a, _b;
        const target = event.target;
        if (!target)
            return;
        const draftCardElement = target.closest("[data-draft-card-id]");
        const handCardElement = target.closest("[data-hand-card-id]");
        let nextCardId = null;
        let nextMode = null;
        if (state.isDraftPhase && draftCardElement) {
            nextCardId = (_a = draftCardElement.dataset.draftCardId) !== null && _a !== void 0 ? _a : null;
            nextMode = "draft";
        }
        else if (!state.isDraftPhase &&
            !state.isSimulationMode &&
            handCardElement) {
            nextCardId = (_b = handCardElement.dataset.handCardId) !== null && _b !== void 0 ? _b : null;
            nextMode = "hand";
        }
        if (!nextCardId || !nextMode)
            return;
        holdCardId = nextCardId;
        holdMode = nextMode;
        didOpenHoldPreview = false;
        holdStartX = event.clientX;
        holdStartY = event.clientY;
        clearHoldTimer();
        if (nextMode === "draft" && !state.isPassingDraftCards) {
            /*
    Online/offline draft chọn ngay từ pointerdown.
    Lượt 1 đang có deal animation nên browser click có thể bị mất;
    pointerdown ổn định hơn và vẫn giữ được hold preview.
  */
            skipNextDraftClick = true;
            selectDraftCard(nextCardId);
        }
        state.holdTimer = window.setTimeout(() => {
            if (!holdCardId)
                return;
            didOpenHoldPreview = true;
            state.focusedHandCardId = holdCardId;
            state.focusedBoardCard = null;
            state.focusedBoardPosition = null;
            state.suppressNextClick = true;
            rerenderGameShell();
        }, 500);
    }, true);
    document.addEventListener("pointermove", (event) => {
        if (!holdCardId || state.holdTimer === null)
            return;
        const distance = Math.hypot(event.clientX - holdStartX, event.clientY - holdStartY);
        if (distance > 8) {
            clearDelegatedHold();
        }
    }, true);
    document.addEventListener("pointerup", (event) => {
        const cardId = holdCardId;
        const mode = holdMode;
        const openedPreview = didOpenHoldPreview;
        const distance = Math.hypot(event.clientX - holdStartX, event.clientY - holdStartY);
        clearDelegatedHold();
        /*
  Draft đã chọn ở pointerdown để không bị mất click trong animation dealing.
  Pointerup chỉ dọn hold state, không select lần nữa để tránh toggle ngược.
*/
        if (mode === "draft" &&
            cardId &&
            !openedPreview &&
            distance <= 8 &&
            state.isDraftPhase) {
            event.preventDefault();
            event.stopPropagation();
        }
    }, true);
    document.addEventListener("pointercancel", () => {
        clearDelegatedHold();
    }, true);
    document.addEventListener("click", (event) => {
        const target = event.target;
        if (!target)
            return;
        const draftCardElement = target.closest("[data-draft-card-id]");
        if (draftCardElement && state.isDraftPhase) {
            event.preventDefault();
            event.stopPropagation();
            if (skipNextDraftClick) {
                skipNextDraftClick = false;
                return;
            }
            const cardId = draftCardElement.dataset.draftCardId;
            if (cardId) {
                selectDraftCard(cardId);
            }
            return;
        }
        const handCardElement = target.closest("[data-hand-card-id]");
        if (handCardElement && !state.isDraftPhase) {
            event.preventDefault();
            event.stopPropagation();
            const cardId = handCardElement.dataset.handCardId;
            if (cardId) {
                selectHandCard(cardId);
            }
        }
    }, true);
}
setupCardClickDelegation();
setupAuthFormDelegation();
setupGameAudioDelegation();
setupInGameMusicDelegation();
initHelpBubbleDelegation();
initOnboardingModalDelegation();
initOnlineClient(() => {
    applyOnlineRoomStateToLocal();
    renderAfterOnlineStateChange();
}, () => {
    resetSelfPlanningConfirmLock();
    updatePlanningConfirmButtonVisualOnly();
});
window.createOnlineRoom = (playerName = "An") => {
    createOnlineRoom(playerName);
};
window.joinOnlineRoom = (roomId, playerName = "Player") => {
    joinOnlineRoom(roomId, playerName);
};
window.startOnlineGame = () => {
    startOnlineGame();
};
window.selectDraftCard = selectDraftCard;
window.selectHandCard = selectHandCard;
window.clearSelectedHandCard = clearSelectedHandCard;
function setAuthStatus(message, isError = false) {
    var _a;
    const statusElement = (_a = document.querySelector("#hub-auth-status")) !== null && _a !== void 0 ? _a : document.querySelector("#auth-status");
    if (!statusElement)
        return;
    statusElement.textContent = message;
    statusElement.classList.toggle("hub-auth__status--error", isError);
    statusElement.classList.toggle("hub-auth__status--success", Boolean(message) && !isError);
    statusElement.classList.toggle("auth-card__status--error", isError);
    statusElement.classList.toggle("auth-card__status--success", Boolean(message) && !isError);
}
function setupAuthFormDelegation() {
    document.addEventListener("submit", (event) => {
        const form = event.target;
        if (!form)
            return;
        if (form.id === "auth-login-form" || form.id === "hub-auth-login-form") {
            event.preventDefault();
            event.stopPropagation();
            window.loginFromAuthScreen();
            return;
        }
        if (form.id === "auth-register-form" ||
            form.id === "hub-auth-register-form") {
            event.preventDefault();
            event.stopPropagation();
            window.registerFromAuthScreen();
        }
    }, true);
}
window.loginFromAuthScreen = () => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const usernameInput = (_a = document.querySelector("#hub-auth-login-username")) !== null && _a !== void 0 ? _a : document.querySelector("#auth-login-username");
    const passwordInput = (_b = document.querySelector("#hub-auth-login-password")) !== null && _b !== void 0 ? _b : document.querySelector("#auth-login-password");
    setAuthStatus("Đang đăng nhập...");
    try {
        yield loginAccount({
            username: (_c = usernameInput === null || usernameInput === void 0 ? void 0 : usernameInput.value.trim()) !== null && _c !== void 0 ? _c : "",
            password: (_d = passwordInput === null || passwordInput === void 0 ? void 0 : passwordInput.value) !== null && _d !== void 0 ? _d : "",
        });
        setAuthStatus("Đăng nhập thành công.");
        rerenderGameShell();
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Đăng nhập thất bại.";
        setAuthStatus(message, true);
        alert(message);
    }
});
window.registerFromAuthScreen = () => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e;
    const displayNameInput = (_a = document.querySelector("#hub-auth-register-display-name")) !== null && _a !== void 0 ? _a : document.querySelector("#auth-register-display-name");
    const usernameInput = (_b = document.querySelector("#hub-auth-register-username")) !== null && _b !== void 0 ? _b : document.querySelector("#auth-register-username");
    const passwordInput = (_c = document.querySelector("#hub-auth-register-password")) !== null && _c !== void 0 ? _c : document.querySelector("#auth-register-password");
    setAuthStatus("Đang tạo tài khoản...");
    try {
        yield registerAccount({
            displayName: (displayNameInput === null || displayNameInput === void 0 ? void 0 : displayNameInput.value.trim()) || undefined,
            username: (_d = usernameInput === null || usernameInput === void 0 ? void 0 : usernameInput.value.trim()) !== null && _d !== void 0 ? _d : "",
            password: (_e = passwordInput === null || passwordInput === void 0 ? void 0 : passwordInput.value) !== null && _e !== void 0 ? _e : "",
        });
        setAuthStatus("Tạo tài khoản thành công.");
        rerenderGameShell();
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Đăng ký thất bại.";
        setAuthStatus(message, true);
        alert(message);
    }
});
window.logoutFromAuthScreen = () => {
    logoutAccount();
    onlineClientState.roomId = null;
    onlineClientState.playerId = null;
    onlineClientState.roomState = null;
    state.currentAppScreen = "dashboard";
    rerenderGameShell();
};
window.createRoomFromLobby = () => {
    var _a, _b;
    stopOutsideBackgroundMedia();
    const input = document.querySelector("#lobby-create-name");
    const playerName = (input === null || input === void 0 ? void 0 : input.value.trim()) ||
        ((_a = authClientState.user) === null || _a === void 0 ? void 0 : _a.displayName) ||
        ((_b = authClientState.user) === null || _b === void 0 ? void 0 : _b.username) ||
        "An";
    createOnlineRoom(playerName);
};
window.joinRoomFromLobby = () => {
    stopOutsideBackgroundMedia();
    const nameInput = document.querySelector("#lobby-join-name");
    const roomInput = document.querySelector("#lobby-room-code");
    const playerName = (nameInput === null || nameInput === void 0 ? void 0 : nameInput.value.trim()) || "Player";
    const roomId = roomInput === null || roomInput === void 0 ? void 0 : roomInput.value.trim().toUpperCase();
    if (!roomId) {
        alert("Nhập room code trước.");
        return;
    }
    joinOnlineRoom(roomId, playerName);
};
window.reconnectSavedRoomFromLobby = () => {
    stopOutsideBackgroundMedia();
    const savedSession = getSavedOnlineSession();
    if (!savedSession)
        return;
    reconnectOnlineRoom(savedSession.roomId, savedSession.playerId, savedSession.playerName);
};
window.clearSavedRoomFromLobby = () => {
    clearSavedOnlineSession();
    rerenderGameShell();
};
window.toggleReadyFromLobby = () => {
    const selfPlayer = getOnlineSelfPublicPlayer();
    if (!selfPlayer ||
        !onlineClientState.playerId ||
        !onlineClientState.roomState) {
        return;
    }
    const nextReadyState = !selfPlayer.isReady;
    /*
    Cập nhật tạm local để bấm thấy đổi ngay.
    Server vẫn là nguồn chính; room:state gửi về sẽ xác nhận lại.
  */
    onlineClientState.roomState.players[onlineClientState.playerId].isReady =
        nextReadyState;
    rerenderGameShell();
    setOnlineReady(nextReadyState);
};
window.leaveRoomFromLobby = () => {
    leaveOnlineRoom();
    rerenderGameShell();
};
window.copyRoomCodeFromLobby = () => __awaiter(void 0, void 0, void 0, function* () {
    const roomId = onlineClientState.roomId;
    if (!roomId)
        return;
    try {
        yield navigator.clipboard.writeText(roomId);
        alert(`Đã copy room code: ${roomId}`);
    }
    catch (_a) {
        prompt("Copy room code:", roomId);
    }
});
window.openMidGameRanking = () => {
    state.isMidGameRankingOpen = true;
    rerenderGameShell();
};
window.closeMidGameRanking = () => {
    state.isMidGameRankingOpen = false;
    rerenderGameShell();
};
window.downloadTravelCertificateHtml = () => {
    downloadTravelCertificateHtml();
};
window.downloadTravelTimelineTxt = () => {
    downloadTravelTimeline("txt");
};
window.downloadTravelTimelineJson = () => {
    downloadTravelTimeline("json");
};
window.copyTravelTimeline = () => {
    copyTravelTimelineToClipboard();
};
window.debugOnlineBoards = () => {
    const roomState = onlineClientState.roomState;
    if (!roomState) {
        console.log("No online room state.");
        return null;
    }
    const result = {};
    for (const playerId of playerIds) {
        const player = roomState.players[playerId];
        const filledCells = [];
        for (let rowIndex = 0; rowIndex < player.board.length; rowIndex += 1) {
            const row = player.board[rowIndex];
            for (let colIndex = 0; colIndex < row.length; colIndex += 1) {
                const cell = row[colIndex];
                if (!cell)
                    continue;
                filledCells.push({
                    rowIndex,
                    colIndex,
                    cardId: cell.cardId,
                    tag: cell.tag,
                    icon: cell.icon,
                    vp: cell.vp,
                });
            }
        }
        result[playerId] = {
            name: player.name,
            connected: player.isConnected,
            usedSlots: player.usedSlots,
            filledCells,
        };
    }
    console.table(playerIds.map((playerId) => ({
        playerId,
        name: result[playerId].name,
        connected: result[playerId].connected,
        usedSlots: result[playerId].usedSlots,
        filled: result[playerId].filledCells.length,
    })));
    console.log(result);
    return result;
};
window.onlineClientState = onlineClientState;
window.debugOnlineScores = () => {
    const roomState = onlineClientState.roomState;
    if (!state) {
        console.log("No online room state.");
        return null;
    }
    const result = playerIds.map((playerId) => {
        const player = roomState.players[playerId];
        return {
            playerId,
            name: player.name,
            score: player.score,
            coin: player.coin,
            stamina: player.stamina,
            usedSlots: player.usedSlots,
            connected: player.isConnected,
            ready: player.isReady,
            joined: player.hasJoined,
        };
    });
    console.table(result);
    return result;
};
globalThis.createOnlineRoom = window.createOnlineRoom;
globalThis.joinOnlineRoom = window.joinOnlineRoom;
globalThis.startOnlineGame = window.startOnlineGame;
globalThis.selectDraftCard = window.selectDraftCard;
globalThis.selectHandCard = window.selectHandCard;
globalThis.clearSelectedHandCard = window.clearSelectedHandCard;
globalThis.loginFromAuthScreen = window.loginFromAuthScreen;
globalThis.registerFromAuthScreen = window.registerFromAuthScreen;
globalThis.logoutFromAuthScreen = window.logoutFromAuthScreen;
globalThis.forceLogoutAuth = window.logoutFromAuthScreen;
globalThis.createRoomFromLobby = window.createRoomFromLobby;
globalThis.joinRoomFromLobby = window.joinRoomFromLobby;
globalThis.reconnectSavedRoomFromLobby = window.reconnectSavedRoomFromLobby;
globalThis.clearSavedRoomFromLobby = window.clearSavedRoomFromLobby;
globalThis.toggleReadyFromLobby = window.toggleReadyFromLobby;
globalThis.copyRoomCodeFromLobby = window.copyRoomCodeFromLobby;
globalThis.leaveRoomFromLobby = window.leaveRoomFromLobby;
globalThis.onlineClientState = onlineClientState;
globalThis.openMidGameRanking = window.openMidGameRanking;
globalThis.closeMidGameRanking = window.closeMidGameRanking;
globalThis.downloadTravelCertificateHtml = window.downloadTravelCertificateHtml;
globalThis.toggleInGameBackgroundMusic = toggleInGameBackgroundMusic;
globalThis.setInGameBackgroundMusicVolume =
    setInGameBackgroundMusicVolume;
globalThis.downloadTravelTimelineTxt = window.downloadTravelTimelineTxt;
globalThis.downloadTravelTimelineJson = window.downloadTravelTimelineJson;
globalThis.copyTravelTimeline = window.copyTravelTimeline;
globalThis.playGameSound = playGameSound;
globalThis.debugOnlineBoards = window.debugOnlineBoards;
globalThis.selectDraftCard = window.selectDraftCard;
document.addEventListener("visibilitychange", syncOnlineDraftDisplayAfterTabVisible);
window.addEventListener("focus", syncOnlineDraftDisplayAfterTabVisible);
rerenderGameShell();
