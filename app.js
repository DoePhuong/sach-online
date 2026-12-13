(function () {
  "use strict";

  const CONFIG = window.LIBRARY_CONFIG || {
    pdfSource: "assets/library-sample.pdf",
    loanDays: 14,
    storageKey: "book_concept_demo_v1"
  };

  const BOOKS = Array.isArray(window.DEFAULT_BOOKS) ? window.DEFAULT_BOOKS : [];

  const state = {
    filter: "all",
    activeBookId: null,
    pdfPreviewOpen: false,
    selectedRating: 5,
    loans: {},
    userReviews: {}
  };

  let memoryFallback = null;
  let toastTimer = null;

  const dom = {
    grid: document.getElementById("books-grid"),
    emptyState: document.getElementById("empty-state"),
    emptyMessage: document.getElementById("empty-state-message"),
    emptyResetBtn: document.getElementById("empty-reset-filter-btn"),
    borrowedCount: document.getElementById("borrowed-count"),
    countAll: document.getElementById("count-all"),
    countAvailable: document.getElementById("count-available"),
    countBorrowed: document.getElementById("count-borrowed"),
    pdfSourceLabel: document.getElementById("pdf-source-label"),
    filterTabs: Array.from(document.querySelectorAll(".filter-tab")),
    resetDemoBtn: document.getElementById("reset-demo-btn"),
    modalBackdrop: document.getElementById("book-modal-backdrop"),
    modalDialog: document.getElementById("book-modal"),
    modalBody: document.getElementById("modal-body"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    toast: document.getElementById("toast")
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "--/--/----";
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  }

  function loadPersistedState() {
    try {
      const raw = window.localStorage.getItem(CONFIG.storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state.loans = parsed.loans && typeof parsed.loans === "object" ? parsed.loans : {};
        state.userReviews =
          parsed.userReviews && typeof parsed.userReviews === "object" ? parsed.userReviews : {};
      }
    } catch (_err) {
      if (memoryFallback) {
        state.loans = memoryFallback.loans;
        state.userReviews = memoryFallback.userReviews;
      }
    }
  }

  function savePersistedState() {
    const payload = {
      loans: state.loans,
      userReviews: state.userReviews
    };
    memoryFallback = payload;
    try {
      window.localStorage.setItem(CONFIG.storageKey, JSON.stringify(payload));
    } catch (_err) {
      // Fallback gracefully when storage is unavailable
    }
  }

  function resetDemoState() {
    state.loans = {};
    state.userReviews = {};
    state.pdfPreviewOpen = false;
    state.filter = "all";
    memoryFallback = null;
    try {
      window.localStorage.removeItem(CONFIG.storageKey);
    } catch (_err) {
      // Ignore storage removal errors
    }
    syncFilterTabs();
    renderBooks();
    if (state.activeBookId) {
      renderModal(state.activeBookId);
    }
    showToast("Đã khôi phục dữ liệu demo về trạng thái mặc định.");
  }

  function getBookById(bookId) {
    return BOOKS.find((book) => book.id === bookId) || null;
  }

  function getLoanInfo(bookId) {
    return state.loans[bookId] || null;
  }

  function getAllReviews(book) {
    const base = Array.isArray(book.reviews) ? book.reviews : [];
    const custom = Array.isArray(state.userReviews[book.id]) ? state.userReviews[book.id] : [];
    return [...custom, ...base];
  }

  function getRatingSummary(reviews) {
    if (!reviews.length) {
      return { average: 0, text: "Chưa có", count: 0 };
    }
    const sum = reviews.reduce((acc, item) => acc + Number(item.rating || 0), 0);
    const average = sum / reviews.length;
    return {
      average,
      text: average.toFixed(1),
      count: reviews.length
    };
  }

  function getPdfPageUrl(book) {
    const page = Number(book.pdfPage) > 0 ? Number(book.pdfPage) : 1;
    return `${CONFIG.pdfSource}#page=${page}`;
  }

  function renderCoverMarkup(book) {
    const palette = book.coverPalette || {
      bg: "#8C3B2B",
      accent: "#E8C589",
      text: "#FFF9F0"
    };
    return `
      <div class="book-cover" style="background-color: ${escapeHtml(palette.bg)}; color: ${escapeHtml(palette.text)};">
        <div>
          <div class="cover-top-tag" style="color: ${escapeHtml(palette.accent)};">
            ${escapeHtml(book.genre)}
          </div>
          <div class="cover-title">${escapeHtml(book.title)}</div>
          <div class="cover-author">${escapeHtml(book.author)}</div>
        </div>
        <div class="cover-footer">
          <span>PDF #${escapeHtml(book.pdfPage)}</span>
          <span>${escapeHtml(book.year)}</span>
        </div>
      </div>
    `;
  }

  function renderStars(rating) {
    const rounded = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return "★".repeat(rounded) + "☆".repeat(5 - rounded);
  }

  function updateCounters() {
    const total = BOOKS.length;
    const borrowedTotal = BOOKS.filter((b) => Boolean(getLoanInfo(b.id))).length;
    const availableTotal = total - borrowedTotal;

    dom.borrowedCount.textContent = `${borrowedTotal} / ${total}`;
    dom.countAll.textContent = String(total);
    dom.countAvailable.textContent = String(availableTotal);
    dom.countBorrowed.textContent = String(borrowedTotal);
  }

  function syncFilterTabs() {
    dom.filterTabs.forEach((tab) => {
      const isMatch = tab.dataset.filter === state.filter;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", isMatch ? "true" : "false");
    });
  }

  function renderBooks() {
    updateCounters();

    const filtered = BOOKS.filter((book) => {
      const isBorrowed = Boolean(getLoanInfo(book.id));
      if (state.filter === "available") return !isBorrowed;
      if (state.filter === "borrowed") return isBorrowed;
      return true;
    });

    if (!filtered.length) {
      dom.grid.innerHTML = "";
      dom.emptyState.hidden = false;
      dom.emptyMessage.textContent =
        state.filter === "borrowed"
          ? "Bạn chưa mượn quyển sách nào. Hãy chọn \"Mượn sách\" ở danh sách để trải nghiệm."
          : "Tất cả các sách hiện đều đang được mượn.";
      return;
    }

    dom.emptyState.hidden = true;
    dom.grid.innerHTML = filtered
      .map((book) => {
        const loan = getLoanInfo(book.id);
        const isBorrowed = Boolean(loan);
        const reviews = getAllReviews(book);
        const rating = getRatingSummary(reviews);

        return `
          <article class="book-card" data-book-id="${escapeHtml(book.id)}">
            <button
              class="book-cover-btn"
              type="button"
              data-action="open-detail"
              data-book-id="${escapeHtml(book.id)}"
              aria-label="Xem chi tiết và review sách ${escapeHtml(book.title)}"
            >
              ${renderCoverMarkup(book)}
            </button>

            <div class="card-body">
              <div class="card-meta-row">
                <span class="status-badge ${isBorrowed ? "is-borrowed" : "is-available"}">
                  ${isBorrowed ? "Đang mượn" : "Có sẵn"}
                </span>
                <span class="rating-pill" title="Điểm đánh giá trung bình">
                  <span class="star" aria-hidden="true">★</span>
                  <span>${escapeHtml(rating.text)}</span>
                  <span>(${escapeHtml(rating.count)} review)</span>
                </span>
              </div>

              <button
                class="card-title-btn"
                type="button"
                data-action="open-detail"
                data-book-id="${escapeHtml(book.id)}"
              >
                ${escapeHtml(book.title)}
              </button>
              <p class="card-author">${escapeHtml(book.author)} • ${escapeHtml(book.pages)} trang</p>
              <p class="card-summary">${escapeHtml(book.summary)}</p>

              ${
                isBorrowed
                  ? `<div class="loan-info-strip">
                      <span>Ngày mượn: <strong>${escapeHtml(formatDate(loan.borrowedAt))}</strong></span>
                      <span>Hạn trả giả định: <strong>${escapeHtml(formatDate(loan.dueAt))}</strong></span>
                    </div>`
                  : ""
              }

              <div class="card-actions">
                <button
                  class="btn btn-secondary"
                  type="button"
                  data-action="open-detail"
                  data-book-id="${escapeHtml(book.id)}"
                >
                  Xem review
                </button>
                <button
                  class="btn ${isBorrowed ? "btn-return" : "btn-primary"}"
                  type="button"
                  data-action="toggle-loan"
                  data-book-id="${escapeHtml(book.id)}"
                >
                  ${isBorrowed ? "Trả sách" : "Mượn sách"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderModal(bookId) {
    const book = getBookById(bookId);
    if (!book) return;

    const loan = getLoanInfo(book.id);
    const isBorrowed = Boolean(loan);
    const reviews = getAllReviews(book);
    const rating = getRatingSummary(reviews);
    const pdfUrl = getPdfPageUrl(book);

    dom.modalBody.innerHTML = `
      <div class="modal-hero">
        <div>${renderCoverMarkup(book)}</div>
        <div>
          <div class="modal-meta-badges">
            <span class="status-badge ${isBorrowed ? "is-borrowed" : "is-available"}">
              ${isBorrowed ? "Đang mượn" : "Có sẵn"}
            </span>
            <span class="genre-pill">${escapeHtml(book.genre)}</span>
            <span class="genre-pill">Trang PDF #${escapeHtml(book.pdfPage)}</span>
          </div>

          <h2 id="modal-book-title" class="modal-title">${escapeHtml(book.title)}</h2>
          <p class="modal-subtitle">${escapeHtml(book.subtitle)}</p>
          <p class="modal-author-line">
            Tác giả: <strong>${escapeHtml(book.author)}</strong> • Xuất bản: ${escapeHtml(book.year)} • ${escapeHtml(book.pages)} trang
          </p>

          <blockquote class="modal-quote">“${escapeHtml(book.editorialQuote)}”</blockquote>
          <p class="modal-summary">${escapeHtml(book.summary)}</p>
        </div>
      </div>

      <div class="modal-action-panel">
        <div class="action-status-info">
          <strong>${isBorrowed ? "Bạn đang mượn quyển sách này" : "Sách đang có sẵn để mượn"}</strong>
          <span>
            ${
              isBorrowed
                ? `Mượn ngày ${escapeHtml(formatDate(loan.borrowedAt))} • Hạn trả ${escapeHtml(formatDate(loan.dueAt))}`
                : "Bấm Mượn sách để ghi nhận lượt mượn và mở khóa bản PDF nguồn."
            }
          </span>
        </div>

        <div class="action-buttons-group">
          <button
            class="btn ${isBorrowed ? "btn-return" : "btn-primary"}"
            type="button"
            data-action="toggle-loan"
            data-book-id="${escapeHtml(book.id)}"
          >
            ${isBorrowed ? "Trả sách" : "Mượn sách"}
          </button>

          ${
            isBorrowed
              ? `<button
                  class="btn btn-pdf"
                  type="button"
                  data-action="toggle-pdf"
                  data-book-id="${escapeHtml(book.id)}"
                >
                  ${state.pdfPreviewOpen ? "Ẩn bản PDF" : `Xem bản PDF (Trang ${escapeHtml(book.pdfPage)})`}
                </button>`
              : `<button
                  class="btn btn-secondary"
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="Mượn sách để mở bản PDF"
                >
                  🔒 Xem bản PDF (Trang ${escapeHtml(book.pdfPage)})
                </button>`
          }
        </div>

        ${
          !isBorrowed
            ? `<p class="pdf-hint">Gợi ý: Nút <strong>Xem bản PDF</strong> đang khóa. Hãy bấm <strong>Mượn sách</strong> để mở khóa tệp PDF nguồn.</p>`
            : ""
        }
      </div>

      ${
        isBorrowed && state.pdfPreviewOpen
          ? `<div class="pdf-viewer-box">
              <div class="pdf-viewer-bar">
                <span>Đang xem: <code>${escapeHtml(pdfUrl)}</code></span>
                <a href="${escapeHtml(pdfUrl)}" target="_blank" rel="noopener noreferrer">
                  Mở PDF ở tab mới ↗
                </a>
              </div>
              <iframe
                class="pdf-iframe"
                src="${escapeHtml(pdfUrl)}"
                title="Bản xem trước PDF sách ${escapeHtml(book.title)}"
              ></iframe>
            </div>`
          : ""
      }

      <section class="reviews-section" aria-label="Review sách">
        <div class="reviews-header">
          <h3>Review từ bạn đọc</h3>
          <span class="reviews-stats">
            ★ ${escapeHtml(rating.text)} / 5 (${escapeHtml(rating.count)} đánh giá)
          </span>
        </div>

        <div class="reviews-list">
          ${reviews
            .map(
              (rev) => `
              <article class="review-item">
                <div class="review-top">
                  <div class="review-author-wrap">
                    <strong>${escapeHtml(rev.author)}</strong>
                    <span class="review-tag ${rev.isSample ? "" : "is-user"}">
                      ${rev.isSample ? escapeHtml(rev.role || "Review mẫu") : "Bạn vừa thêm"}
                    </span>
                  </div>
                  <span class="review-stars" aria-label="${escapeHtml(rev.rating)} trên 5 sao">
                    ${renderStars(rev.rating)}
                  </span>
                </div>
                <p class="review-comment">${escapeHtml(rev.comment)}</p>
                <span class="review-date">${escapeHtml(rev.date)}</span>
              </article>
            `
            )
            .join("")}
        </div>

        <form id="review-form" class="review-form" data-book-id="${escapeHtml(book.id)}" novalidate>
          <h4>Viết review của bạn</h4>
          <div class="form-row">
            <div class="form-field">
              <label for="reviewer-name">Tên hiển thị (không bắt buộc)</label>
              <input
                id="reviewer-name"
                name="author"
                type="text"
                maxlength="50"
                placeholder="VD: Minh Tú (mặc định: Bạn đọc)"
              />
            </div>

            <div class="form-field">
              <label>Đánh giá sao</label>
              <div class="star-picker" role="radiogroup" aria-label="Chọn số sao từ 1 đến 5">
                ${[1, 2, 3, 4, 5]
                  .map(
                    (star) => `
                    <button
                      type="button"
                      class="star-btn ${star <= state.selectedRating ? "is-filled" : ""}"
                      data-action="pick-star"
                      data-rating="${star}"
                      aria-label="${star} sao"
                    >
                      ★
                    </button>
                  `
                  )
                  .join("")}
              </div>
            </div>
          </div>

          <div class="form-field">
            <label for="reviewer-comment">Cảm nhận của bạn về quyển sách</label>
            <textarea
              id="reviewer-comment"
              name="comment"
              rows="3"
              maxlength="600"
              placeholder="Chia sẻ điều bạn tâm đắc hoặc góc nhìn của bạn về cuốn sách..."
              required
            ></textarea>
          </div>

          <div class="form-footer">
            <p id="review-form-error" class="form-error" aria-live="polite"></p>
            <button class="btn btn-primary" type="submit">Gửi review</button>
          </div>
        </form>
      </section>
    `;
  }

  function openBookModal(bookId) {
    state.activeBookId = bookId;
    state.pdfPreviewOpen = false;
    state.selectedRating = 5;
    renderModal(bookId);
    dom.modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    dom.modalCloseBtn.focus();
  }

  function closeBookModal() {
    state.activeBookId = null;
    state.pdfPreviewOpen = false;
    dom.modalBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  function toggleLoan(bookId) {
    const book = getBookById(bookId);
    if (!book) return;

    if (state.loans[bookId]) {
      delete state.loans[bookId];
      if (state.activeBookId === bookId) {
        state.pdfPreviewOpen = false;
      }
      savePersistedState();
      renderBooks();
      if (state.activeBookId === bookId) {
        renderModal(bookId);
      }
      showToast(`Đã trả sách "${book.title}". Bản PDF đã khóa lại.`);
      return;
    }

    const now = new Date();
    const due = new Date(now.getTime() + CONFIG.loanDays * 24 * 60 * 60 * 1000);
    state.loans[bookId] = {
      borrowedAt: now.toISOString(),
      dueAt: due.toISOString()
    };

    savePersistedState();
    renderBooks();
    if (state.activeBookId === bookId) {
      renderModal(bookId);
    }
    showToast(`Đã mượn "${book.title}". Bản PDF đã được mở khóa!`);
  }

  function handleReviewSubmit(form) {
    const bookId = form.dataset.bookId;
    const book = getBookById(bookId);
    if (!book) return;

    const nameInput = form.querySelector("#reviewer-name");
    const commentInput = form.querySelector("#reviewer-comment");
    const errorEl = form.querySelector("#review-form-error");

    const comment = (commentInput?.value || "").trim();
    const author = (nameInput?.value || "").trim() || "Bạn đọc";

    if (!comment) {
      if (errorEl) {
        errorEl.textContent = "Vui lòng nhập nội dung review trước khi gửi.";
      }
      commentInput?.focus();
      return;
    }

    const newReview = {
      id: `user-rev-${Date.now()}`,
      author,
      rating: state.selectedRating,
      date: formatDate(new Date().toISOString()),
      comment,
      isSample: false
    };

    if (!Array.isArray(state.userReviews[bookId])) {
      state.userReviews[bookId] = [];
    }
    state.userReviews[bookId].unshift(newReview);
    savePersistedState();

    state.selectedRating = 5;
    renderBooks();
    renderModal(bookId);
    showToast(`Đã lưu review mới cho "${book.title}".`);
  }

  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      dom.toast.hidden = true;
    }, 3000);
  }

  function bindEvents() {
    dom.filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        state.filter = tab.dataset.filter || "all";
        syncFilterTabs();
        renderBooks();
      });
    });

    dom.emptyResetBtn.addEventListener("click", () => {
      state.filter = "all";
      syncFilterTabs();
      renderBooks();
    });

    dom.resetDemoBtn.addEventListener("click", resetDemoState);

    document.addEventListener("click", (event) => {
      const actionEl = event.target.closest("[data-action]");
      if (!actionEl) return;

      const action = actionEl.dataset.action;
      const bookId = actionEl.dataset.bookId;

      if (action === "open-detail" && bookId) {
        openBookModal(bookId);
      } else if (action === "toggle-loan" && bookId) {
        toggleLoan(bookId);
      } else if (action === "toggle-pdf" && bookId) {
        if (getLoanInfo(bookId)) {
          state.pdfPreviewOpen = !state.pdfPreviewOpen;
          renderModal(bookId);
        }
      } else if (action === "pick-star") {
        const rating = Number(actionEl.dataset.rating);
        if (rating >= 1 && rating <= 5) {
          state.selectedRating = rating;
          const picker = actionEl.closest(".star-picker");
          if (picker) {
            picker.querySelectorAll(".star-btn").forEach((btn) => {
              btn.classList.toggle("is-filled", Number(btn.dataset.rating) <= rating);
            });
          }
        }
      }
    });

    dom.modalBody.addEventListener("submit", (event) => {
      if (event.target && event.target.id === "review-form") {
        event.preventDefault();
        handleReviewSubmit(event.target);
      }
    });

    dom.modalCloseBtn.addEventListener("click", closeBookModal);

    dom.modalBackdrop.addEventListener("click", (event) => {
      if (event.target === dom.modalBackdrop) {
        closeBookModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !dom.modalBackdrop.hidden) {
        closeBookModal();
      }
    });
  }

  function init() {
    if (dom.pdfSourceLabel) {
      dom.pdfSourceLabel.textContent = CONFIG.pdfSource;
    }
    loadPersistedState();
    bindEvents();
    syncFilterTabs();
    renderBooks();
  }

  init();
})();
