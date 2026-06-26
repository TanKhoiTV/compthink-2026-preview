import { state } from "../state/gameState.js";
import { getConfirmedPickedDraftCards, getCurrentDraftPlayer, getDraftCenterRenderPool, getDraftHandDisplayCards, getDraftLeftoverReturnCards, getDraftSelectedCard, getOnlineSelfDraftPool, isDraftPickTimerFrozen, isOnlineRoomActive, shouldHideDraftPoolSlot, shouldShowDraftLeftoverReturn, shouldShowDraftPickPool, shouldShowDraftWaitBanner, } from "../game/queries.js";
import { getBoardDisplayName, getHandCityClass, getHandTitleClass, } from "./cardDisplay.js";
import { renderHandCard } from "./cardRender.js";
import { images } from "../data/images.js";
import { DRAFT_CENTER_DEAL_STEP_MS, getDraftCenterDealDurationMs, } from "../game/constants.js";
// ── Data ──────────────────────────────────────────────────────
const DRAFT_PICKED_FAN_LAYOUT = {
    1: [{ rotate: 0, ty: -6 }],
    2: [
        { rotate: -16, ty: -4 },
        { rotate: 16, ty: -4 },
    ],
    3: [
        { rotate: -18, ty: -5 },
        { rotate: 0, ty: -10 },
        { rotate: 18, ty: -5 },
    ],
    4: [
        { rotate: -20, ty: -3 },
        { rotate: -8, ty: -8 },
        { rotate: 8, ty: -8 },
        { rotate: 20, ty: -3 },
    ],
    5: [
        { rotate: -18, ty: -2 },
        { rotate: -9, ty: -7 },
        { rotate: 0, ty: -11 },
        { rotate: 9, ty: -7 },
        { rotate: 18, ty: -2 },
    ],
};
// ── Internal helpers ──────────────────────────────────────────
function getDraftCenterDealCardCount() {
    var _a, _b, _c, _d, _e;
    if (isOnlineRoomActive()) {
        const pool = (_c = (_b = (_a = state.onlineDraftDisplayPool) !== null && _a !== void 0 ? _a : state.onlineDraftPendingPool) !== null && _b !== void 0 ? _b : getOnlineSelfDraftPool()) !== null && _c !== void 0 ? _c : [];
        return Math.max(1, pool.length);
    }
    const renderPool = getDraftCenterRenderPool();
    if (renderPool.length > 0)
        return renderPool.length;
    const localPool = (_e = (_d = getCurrentDraftPlayer()) === null || _d === void 0 ? void 0 : _d.pool) !== null && _e !== void 0 ? _e : [];
    return Math.max(1, localPool.length);
}
function getDraftFanSlotLayout(count, slotIndex) {
    var _a, _b;
    return ((_b = (_a = DRAFT_PICKED_FAN_LAYOUT[count]) === null || _a === void 0 ? void 0 : _a[slotIndex - 1]) !== null && _b !== void 0 ? _b : { rotate: 0, ty: 0 });
}
function computeDraftHandSlotRect(count, slotIndex) {
    const cardsEl = document.querySelector(".player-hand__cards--draft");
    if (!cardsEl || count < 1 || slotIndex < 1 || slotIndex > count)
        return null;
    const layout = getDraftFanSlotLayout(count, slotIndex);
    const { cardW, cardH, stepX } = readDraftHandCardMetrics();
    const containerRect = cardsEl.getBoundingClientRect();
    const totalWidth = cardW + (count - 1) * stepX;
    const firstLeft = containerRect.left + (containerRect.width - totalWidth) / 2;
    const slotLeft = firstLeft + (slotIndex - 1) * stepX;
    const slotTop = containerRect.bottom - cardH - 4 + layout.ty;
    return new DOMRect(slotLeft, slotTop, cardW, cardH);
}
function parseDraftHandSlotMeta(cardEl) {
    const slotMatch = cardEl.className.match(/hand-card--picked-slot-(\d)/);
    const parent = cardEl.closest("[class*='picked-count-']");
    const countMatch = parent === null || parent === void 0 ? void 0 : parent.className.match(/picked-count-(\d)/);
    if (!slotMatch || !countMatch)
        return null;
    return {
        count: parseInt(countMatch[1], 10),
        slotIndex: parseInt(slotMatch[1], 10),
    };
}
function renderPickedDraftCard(card, index, options) {
    const pendingClass = (options === null || options === void 0 ? void 0 : options.isPending) ? " hand-card--picked-pending" : "";
    const hiddenClass = (options === null || options === void 0 ? void 0 : options.hiddenForMeasure)
        ? " hand-card--picked-pending-hidden"
        : "";
    return `
    <article
      class="hand-card hand-card--${card.rarity} hand-card--picked-draft hand-card--picked-slot-${index + 1}${pendingClass}${hiddenClass}"
      data-draft-hand-card-id="${card.id}"
    >
      <div class="hand-card__header">
        <div class="hand-card__title-block">
          <h3 class="${getHandTitleClass(card.name)}">${card.name}</h3>
          <div class="${getHandCityClass(card.city)}">📍 ${card.city}</div>
        </div>

        <div class="hand-card__vp">${card.vp}</div>
      </div>

      <div class="hand-card__image" style="background-image: url('${card.image}'), url('${images.food}')">
        <div class="hand-card__icons">
          <span>${card.icon}</span>
          <span>★</span>
        </div>
      </div>

      <div class="hand-card__content">
        <div class="hand-card__meta-row">
          <span class="hand-card__rarity">${card.rarityLabel}</span>
          <span class="hand-card__tag">${card.tagLabel}</span>
        </div>

        <p>${card.description}</p>

        <div class="hand-card__bonus">
          ${card.bonusText}
        </div>
      </div>

      <div class="hand-card__footer">
        <div>
          <span>GOLD</span>
          <strong>${card.coin}</strong>
        </div>

        <div>
          <span>STAMINA</span>
          <strong>${card.stamina}</strong>
        </div>
      </div>
    </article>
  `;
}
// ── Exported render/data functions ────────────────────────────
export function getDraftCenterDealDurationForCurrentPool() {
    return getDraftCenterDealDurationMs(getDraftCenterDealCardCount());
}
export function renderDraftHandTopMeta() {
    var _a;
    const activePlayer = getCurrentDraftPlayer();
    const activePool = (_a = activePlayer === null || activePlayer === void 0 ? void 0 : activePlayer.pool) !== null && _a !== void 0 ? _a : [];
    const selectedCard = getDraftSelectedCard();
    return `
    <div class="draft-hand-meta">
      <div class="draft-hand-meta__info">
        <span>Vòng ${state.draftRound}/5</span>
        <strong>${selectedCard ? getBoardDisplayName(selectedCard) : "Bấm 1 lá để chọn"}</strong>
        <em>
          ${state.isInitialDealInProgress
        ? "Đang phát bài vào tay..."
        : state.isPassingDraftCards
            ? "Đang chuyền bài còn lại vào lượt kế tiếp..."
            : selectedCard
                ? "Đã chọn. Hết giờ mới chuyền bài."
                : activePool.length > 0
                    ? "Bấm để chọn, giữ 0.5s để xem lớn."
                    : "Đang chuẩn bị bài..."}
        </em>
      </div>

      <div class="draft-hand-meta__wait">
        <span>Chờ hết giờ</span>
      </div>
    </div>
  `;
}
export function getDraftHandDisplayCount() {
    return getDraftHandDisplayCards().length;
}
export function readDraftHandCardMetrics() {
    const root = document.documentElement;
    const handCardW = parseFloat(getComputedStyle(root).getPropertyValue("--hand-card-w")) || 158;
    const handCardH = parseFloat(getComputedStyle(root).getPropertyValue("--hand-card-h")) || 218;
    const cardW = handCardW * 0.84;
    const cardH = handCardH * 0.84;
    const stepX = handCardW * 0.46;
    return { handCardW, handCardH, cardW, cardH, stepX };
}
export function getDraftHandFlyTargetForPending() {
    const count = getDraftHandDisplayCount();
    const slotIndex = count;
    const rect = computeDraftHandSlotRect(count, slotIndex);
    if (!rect)
        return null;
    return {
        rect,
        rotate: getDraftFanSlotLayout(count, slotIndex).rotate,
    };
}
export function getDraftHandFlySourceFromElement(cardEl) {
    const meta = parseDraftHandSlotMeta(cardEl);
    if (!meta)
        return null;
    const rect = computeDraftHandSlotRect(meta.count, meta.slotIndex);
    if (!rect)
        return null;
    return {
        rect,
        rotate: getDraftFanSlotLayout(meta.count, meta.slotIndex).rotate,
    };
}
export function getDraftCenterCardWrapper(cardId) {
    var _a;
    const card = document.querySelector(`.draft-center-card[data-draft-card-id="${cardId}"]`);
    return ((_a = card === null || card === void 0 ? void 0 : card.closest(".draft-center-card-wrapper")) !== null && _a !== void 0 ? _a : null);
}
export function getDraftPendingHandSlotRect() {
    var _a, _b, _c;
    const slot = (_b = (_a = document.querySelector(".hand-card--picked-pending:not(.hand-card--picked-pending-hidden)")) !== null && _a !== void 0 ? _a : document.querySelector(".hand-card--picked-pending-hidden")) !== null && _b !== void 0 ? _b : document.querySelector(".hand-card--picked-pending");
    const rect = (_c = slot === null || slot === void 0 ? void 0 : slot.getBoundingClientRect()) !== null && _c !== void 0 ? _c : null;
    if (!rect || rect.width <= 0 || rect.height <= 0) {
        return null;
    }
    return rect;
}
export function getDraftHandFallbackSlotRect() {
    const cardsEl = document.querySelector(".player-hand__cards--draft");
    if (!cardsEl)
        return null;
    const handRect = cardsEl.getBoundingClientRect();
    const cardWidth = cardsEl.clientWidth > 0 ? cardsEl.clientWidth * 0.12 : 132;
    const cardHeight = cardWidth * 1.38;
    return new DOMRect(handRect.left + handRect.width / 2 - cardWidth / 2, handRect.bottom - cardHeight - 8, cardWidth, cardHeight);
}
export function renderPickedDraftCards(options) {
    const confirmedIds = new Set(getConfirmedPickedDraftCards().map((card) => card.id));
    return getDraftHandDisplayCards()
        .map((card, index) => renderPickedDraftCard(card, index, {
        isPending: card.id === state.draftHandPendingCardId &&
            !confirmedIds.has(card.id),
        hiddenForMeasure: (options === null || options === void 0 ? void 0 : options.hiddenPendingMeasure) &&
            card.id === state.draftHandPendingCardId,
    }))
        .join("");
}
export function getDraftTimerDisplayLabel() {
    if (isDraftPickTimerFrozen())
        return "Chia bài";
    return `${state.draftPickSecondsLeft}s`;
}
export function isDraftTimerDanger() {
    return !isDraftPickTimerFrozen() && state.draftPickSecondsLeft <= 3;
}
export function renderDraftCenterOverlay() {
    if (!state.isDraftPhase)
        return "";
    if (!shouldShowDraftPickPool())
        return "";
    const activePool = getDraftCenterRenderPool();
    if (activePool.length === 0) {
        return `
      <div class="draft-center-overlay">
        <p style="color:#fff5d1; font-size:1.2rem;">Đang chuẩn bị bài...</p>
      </div>
    `;
    }
    const topRow = activePool.slice(0, 4);
    const bottomRow = activePool.slice(4);
    const renderRow = (cards, startIndex) => {
        return cards
            .map((card, idx) => {
            const index = startIndex + idx;
            const globalSlot = startIndex + idx + 1;
            const isFlownToHand = shouldHideDraftPoolSlot(card.id);
            const poolPickDisabled = state.isPassingDraftCards ||
                state.isDraftPoolCollapsed ||
                state.isDraftPoolCollapseAnimating;
            const pickButton = poolPickDisabled ? "" : `
          <button class="draft-center-btn" data-draft-card-id="${card.id}">
            CHỌN
          </button>
        `;
            return `
        <div class="draft-center-card-wrapper draft-center-card-wrapper--slot-${globalSlot} ${isFlownToHand ? "draft-center-card-wrapper--flown-to-hand" : ""}" style="--draft-deal-delay: ${(globalSlot - 1) * DRAFT_CENTER_DEAL_STEP_MS}ms">
          <div class="draft-center-card" data-draft-card-id="${card.id}">
            ${renderHandCard(card, index, true)}
          </div>
          ${pickButton}
        </div>
      `;
        })
            .join("");
    };
    const overlayModifierClass = [
        state.isPassingDraftCards && !state.isOnlineFinalDraftReturnAnimating
            ? "draft-center-overlay--passing"
            : "",
        state.isDraftCenterDealing || state.isInitialDealInProgress
            ? "draft-center-overlay--dealing"
            : "",
        state.isDraftPoolCollapsed && !state.isDraftPoolCollapseAnimating
            ? "draft-center-overlay--collapsed"
            : "",
        state.draftPoolCollapseAnimMode === "collapse"
            ? "draft-center-overlay--collapsing"
            : "",
        state.draftPoolCollapseAnimMode === "expand"
            ? "draft-center-overlay--expanding"
            : "",
    ]
        .filter(Boolean)
        .join(" ");
    return `
    <div class="draft-center-overlay ${overlayModifierClass}">
      <div class="draft-center-container">
        <div class="draft-center-row" style="display: flex; flex-direction: row; gap: 12px; justify-content: center;">${renderRow(topRow, 0)}</div>
        <div class="draft-center-row" style="display: flex; flex-direction: row; gap: 12px; justify-content: center;">${renderRow(bottomRow, 4)}</div>
      </div>
      ${shouldShowDraftWaitBanner()
        ? '<div class="draft-center-wait-banner">Đang chờ đối thủ...</div>'
        : ""}
    </div>
  `;
}
export function renderDraftLeftoverReturnOverlay() {
    if (!shouldShowDraftLeftoverReturn())
        return "";
    const cards = getDraftLeftoverReturnCards();
    const cardHtml = cards
        .map((card, index) => {
        const slot = index + 1;
        return `
        <div class="draft-center-card-wrapper draft-center-card-wrapper--return draft-center-card-wrapper--return-${slot}">
          <div class="draft-center-card">
            ${renderHandCard(card, index, true)}
          </div>
        </div>
      `;
    })
        .join("");
    return `
    <div class="draft-center-overlay draft-center-overlay--returning">
      <div class="draft-center-container draft-center-container--return">
        ${cardHtml}
      </div>
    </div>
  `;
}
