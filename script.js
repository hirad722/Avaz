/* =====================================
   AVIZ MARKETPLACE - نسخه کامل
===================================== */

const $ = id => document.getElementById(id);

const uid = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
};

const readData = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

let user = readData("aviz_user", null);
let ads = readData("aviz_ads", []);
let favorites = readData("aviz_favorites", []);
let chats = readData("aviz_chats", {});
let currentAd = null;
let currentChatKey = null;
let selectedMedia = [];
let currentCategory = "همه";
let currentPage = "home";
let authMode = "signup";
let pendingFavoriteId = null;

/* =====================================
   SUBCATEGORIES DATA
===================================== */

const subCategories = {
  "موبایل": [
    "گوشی هوشمند",
    "تبلت",
    "لوازم جانبی موبایل",
    "ساعت هوشمند",
    "قطعات موبایل"
  ],
  "دیجیتال": [
    "لپ‌تاپ",
    "کامپیوتر",
    "کنسول بازی",
    "دوربین عکاسی",
    "هدفون و اسپیکر",
    "لوازم جانبی کامپیوتر",
    "تلویزیون و مانیتور"
  ],
  "خانه": [
    "مبلمان",
    "لوازم آشپزخانه",
    "لوازم برقی خانگی",
    "دکوراسیون",
    "فرش و موکت",
    "لوازم خواب"
  ],
  "پوشاک": [
    "پوشاک مردانه",
    "پوشاک زنانه",
    "پوشاک بچگانه",
    "کفش",
    "کیف و اکسسوری",
    "ساعت و زیورآلات"
  ],
  "وسایل نقلیه": [
    "خودرو سواری",
    "موتورسیکلت",
    "دوچرخه",
    "وسایل نقلیه سنگین",
    "قطعات و لوازم خودرو"
  ],
  "املاک": [
    "فروش آپارتمان",
    "اجاره آپارتمان",
    "فروش ویلا",
    "اجاره ویلا",
    "فروش زمین",
    "فروش مغازه",
    "فروش اداری"
  ],
  "خدمات": [
    "خدمات منزل",
    "خدمات خودرو",
    "خدمات آموزشی",
    "خدمات فنی و حرفه‌ای",
    "خدمات درمانی",
    "خدمات زیبایی و آرایشی",
    "خدمات IT و دیجیتال",
    "رویدادها و مراسم"
  ]
};

/* =====================================
   CATEGORY KEYWORDS
===================================== */

const categoryKeywords = {
  "موبایل": [
    "گوشی", "آیفون", "iphone", "سامسونگ", "شیائومی", "xiaomi",
    "موبایل", "تبلت", "ipad", "ساعت هوشمند", "earbuds", "ایرپاد",
    "گلکسی", "galaxy", "پیکسل", "pixel", "هواوی", "huawei", "نوکیا"
  ],
  "دیجیتال": [
    "لپ‌تاپ", "لپ تاپ", "laptop", "کامپیوتر", "pc",
    "کنسول", "ps4", "ps5", "playstation", "xbox",
    "دوربین", "دوربین عکاسی", "canon", "nikon", "سونی", "sony",
    "هدفون", "headphone", "اسپیکر", "speaker", "تلویزیون", "tv",
    "مانیتور", "monitor", "کیبورد", "keyboard", "ماوس", "mouse"
  ],
  "خانه": [
    "مبلمان", "مبل", "کاناپه", "میز", "صندلی", "آشپزخانه",
    "لوازم آشپزخانه", "یخچال", "ماشین لباسشویی", "لباسشویی",
    "ظرفشویی", "فر", "مایکروویو", "جاروبرقی", "فرش", "موکت",
    "پرده", "دکوراسیون", "لوستر", "تخت", "کمد"
  ],
  "پوشاک": [
    "پوشاک", "لباس", "تیشرت", "شلوار", "پیراهن", "کت", "کاپشن",
    "کفش", "کتانی", "بوت", "کیف", "کوله", "کمربند", "ساعت",
    "عینک", "زیورآلات", "طلا", "نقره", "انگشتر", "گردنبند"
  ],
  "وسایل نقلیه": [
    "خودرو", "ماشین", "بنز", "bmw", "بی ام و", "بی‌ام‌و", "پژو",
    "سمند", "دنا", "پراید", "تیبا", "ساینا", "کوییک", "شاهین",
    "تویوتا", "هیوندای", "کیا", "نیسان", "مزدا", "رنو",
    "موتور", "موتورسیکلت", "دوچرخه", "کامیون", "وانت"
  ],
  "املاک": [
    "آپارتمان", "خانه", "ویلا", "زمین", "کلنگی", "مغازه",
    "مستغلات", "اداری", "تجاری", "مسکونی", "فروش", "اجاره",
    "رهن", "ودیعه", "متراژ", "خواب", "پارکینگ", "انباری"
  ],
  "خدمات": [
    "خدمات", "تعمیر", "نصب", "سرویس", "نظافت", "نقاشی", "بنا",
    "لوله‌کشی", "برقکاری", "بنایی", "آموزش", "تدریس", "کلاس",
    "درمان", "پزشک", "دندانپزشکی", "زیبایی", "آرایش", "ماساژ",
    "عکاسی", "تولیدی", "پذیرایی", "مراسم", "طراحی سایت",
    "برنامه‌نویسی", "دیجیتال مارکتینگ", "سئو"
  ]
};

/* =====================================
   تشخیص تطابق دسته‌بندی
===================================== */

function checkCategoryMatch(category, subCategory, title, description) {
  if (!category) return { match: true, warnings: [] };

  const text = `${title} ${description}`.toLowerCase();
  const keywords = categoryKeywords[category] || [];

  const foundInCategory = keywords.some(kw => text.includes(kw.toLowerCase()));

  let foundInSub = true;
  if (subCategory) {
    const subKeywords = subCategory.split(" ").filter(w => w.length > 2);
    foundInSub = subKeywords.some(kw => text.includes(kw.toLowerCase()));
  }

  const warnings = [];

  if (!foundInCategory) {
    warnings.push(`هیچ کلمه‌ای مرتبط با دسته «${category}» در عنوان یا توضیحات پیدا نشد.`);
  }

  if (subCategory && !foundInSub) {
    warnings.push(`زیر‌دسته «${subCategory}» با متن آگهی هم‌خوانی ندارد.`);
  }

  const otherCategories = Object.keys(categoryKeywords).filter(c => c !== category);

  for (const otherCat of otherCategories) {
    const otherKws = categoryKeywords[otherCat] || [];
    const foundOther = otherKws.some(kw => text.includes(kw.toLowerCase()));
    if (foundOther && !foundInCategory) {
      warnings.push(`به نظر می‌رسد این آگهی متعلق به دسته «${otherCat}» باشد، نه «${category}».`);
      break;
    }
  }

  return {
    match: warnings.length === 0,
    warnings
  };
}

function populateSubCategories(category) {
  const box = $("subCategoryBox");
  const select = $("adSubCategory");

  if (!box || !select) return;

  if (!category || !subCategories[category]) {
    box.hidden = true;
    select.innerHTML = "";
    return;
  }

  const subs = subCategories[category];
  select.innerHTML = `<option value="">انتخاب زیر‌دسته (اختیاری)</option>` +
    subs.map(s => `<option>${s}</option>`).join("");

  box.hidden = false;
  box.style.display = "flex";
}

function showMatchWarning() {
  const warningBox = $("matchWarning");
  if (!warningBox) return;

  const category = $("adCategory")?.value || "";
  const subCategory = $("adSubCategory")?.value || "";
  const title = $("adTitle")?.value.trim() || "";
  const description = $("adDescription")?.value.trim() || "";

  if (!category || (!title && !description)) {
    warningBox.hidden = true;
    return;
  }

  const result = checkCategoryMatch(category, subCategory, title, description);

  if (result.match) {
    warningBox.hidden = false;
    warningBox.className = "match-warning ok";
    warningBox.innerHTML = `<strong>✓ دسته‌بندی با متن آگهی هم‌خوانی دارد</strong>`;
  } else {
    warningBox.hidden = false;
    warningBox.className = "match-warning warn";
    warningBox.innerHTML = `
      <strong>⚠ هشدار تطابق دسته‌بندی</strong>
      <ul>${result.warnings.map(w => `<li>${w}</li>`).join("")}</ul>
    `;
  }
}

/* =====================================
   STORAGE
===================================== */

function saveUser() {
  try {
    localStorage.setItem("aviz_user", JSON.stringify(user));
  } catch {
    showToast("خطا در ذخیره پروفایل");
  }
}

function saveAds() {
  try {
    localStorage.setItem("aviz_ads", JSON.stringify(ads));
    return true;
  } catch (err) {
    if (err.name === "QuotaExceededError" || err.code === 22) {
      showToast("فضای ذخیره‌سازی پر شد! آگهی‌های قدیمی را حذف کن.");
    } else {
      showToast("خطا در ذخیره آگهی");
    }
    return false;
  }
}

function saveFavorites() {
  try {
    localStorage.setItem("aviz_favorites", JSON.stringify(favorites));
  } catch {
    showToast("خطا در ذخیره علاقه‌مندی‌ها");
  }
}

function saveChats() {
  try {
    localStorage.setItem("aviz_chats", JSON.stringify(chats));
  } catch {
    showToast("خطا در ذخیره پیام‌ها");
  }
}

/* =====================================
   HELPERS
===================================== */

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[c]);
}

function formatPrice(price) {
  const n = Number(price);
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("fa-IR") + " تومان";
}

function formatRelativeTime(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "همین حالا";
  if (m < 60) return `${m} دقیقه پیش`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ساعت پیش`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} روز پیش`;
  return new Date(ts).toLocaleDateString("fa-IR");
}

function showToast(message) {
  let toast = $("avizToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "avizToast";

    Object.assign(toast.style, {
      position: "fixed",
      bottom: "90px",
      left: "50%",
      transform: "translateX(-50%)",
      background: "#7928df",
      color: "white",
      padding: "13px 22px",
      borderRadius: "15px",
      zIndex: "999999",
      fontSize: "14px",
      boxShadow: "0 5px 25px #0005",
      maxWidth: "90%",
      textAlign: "center",
      transition: "opacity .3s"
    });

    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(toast.timer);

  toast.timer = setTimeout(() => {
    toast.style.display = "none";
  }, 2500);
}

function requireLogin(afterAction) {
  if (user) return true;
  if (typeof afterAction === "function") {
    pendingFavoriteId = afterAction;
  }
  openModal("authModal");
  return false;
}

/* =====================================
   MODALS
===================================== */

function openModal(id) {
  const modal = $(id);
  if (!modal) return;
  modal.classList.add("show");
}

function closeModal(id) {
  const modal = $(id);
  if (!modal) return;
  modal.classList.remove("show");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    const modal = button.closest(".modal");
    if (modal) modal.classList.remove("show");
  });
});

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.classList.remove("show");
    }
  });
});

/* =====================================
   NAVIGATION
===================================== */

const pages = ["home", "detail", "favoritesPage", "conversationsPage", "chatPage"];

function showPage(page) {
  if (!pages.includes(page)) return;

  pages.forEach(id => {
    const element = $(id);
    if (element) {
      element.hidden = id !== page;
    }
  });

  currentPage = page;

  if (page === "home") renderAds();
  if (page === "favoritesPage") renderFavorites();
  if (page === "conversationsPage") renderConversations();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav [data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-back]").forEach(button => {
  button.addEventListener("click", () => showPage("home"));
});

if ($("chatBack")) {
  $("chatBack").addEventListener("click", () => {
    showPage("conversationsPage");
  });
}

/* =====================================
   AUTHENTICATION
===================================== */

function setAuthMode(mode) {
  authMode = mode;

  if ($("authTitle")) {
    $("authTitle").textContent =
      mode === "signup" ? "ساخت حساب آویز" : "ورود به آویز";
  }

  if ($("switchAuth")) {
    $("switchAuth").textContent =
      mode === "signup"
        ? "قبلاً حساب دارم؟ ورود"
        : "حساب ندارم؟ ثبت‌نام";
  }

  if ($("signup")) {
    $("signup").hidden = mode === "login";
  }

  if ($("name")) {
    $("name").required = mode === "signup";
    $("name").disabled = mode !== "signup";
  }
}

if ($("switchAuth")) {
  $("switchAuth").addEventListener("click", () => {
    setAuthMode(authMode === "signup" ? "login" : "signup");
  });
}

if ($("authForm")) {
  $("authForm").addEventListener("submit", async event => {
    event.preventDefault();

    const phone = $("phone").value.trim();
    const name = $("name").value.trim();

    if (!/^(\+98|0098|98|0)?9\d{9}$/.test(phone)) {
      showToast("شماره موبایل معتبر وارد کن");
      return;
    }

    let avatar = "";

    const avatarFile = $("avatarFile")?.files[0];

    if (authMode === "signup") {
      if (!name) {
        showToast("نامت را وارد کن");
        return;
      }

      const accounts = readData("aviz_accounts", []);

      if (accounts.some(item => item.phone === phone)) {
        showToast("این شماره قبلاً ثبت شده است");
        return;
      }

      if (avatarFile) {
        if (!avatarFile.type.startsWith("image/")) {
          showToast("فقط عکس انتخاب کن");
          return;
        }
        try {
          avatar = await fileToDataURL(avatarFile);
        } catch {
          showToast("خطا در بارگذاری عکس");
          return;
        }
      }

      user = {
        id: uid(),
        phone,
        name,
        avatar,
        createdAt: Date.now()
      };

      accounts.push(user);
      localStorage.setItem("aviz_accounts", JSON.stringify(accounts));
    } else {
      const accounts = readData("aviz_accounts", []);
      const account = accounts.find(item => item.phone === phone);

      if (!account) {
        showToast("حسابی با این شماره پیدا نشد");
        return;
      }

      user = account;
    }

    saveUser();
    updateProfile();
    closeModal("authModal");

    if (pendingFavoriteId) {
      const id = pendingFavoriteId;
      pendingFavoriteId = null;
      toggleFavorite(id);
    }

    showToast("خوش آمدی به آویز 💜");
    renderAds();
    renderConversations();
  });
}

/* =====================================
   PROFILE
===================================== */

function updateProfile() {
  if ($("accountBtn")) {
    $("accountBtn").innerHTML = user?.avatar
      ? `<img src="${user.avatar}" alt="پروفایل">`
      : "♙";
  }

  if ($("profileInfo")) {
    $("profileInfo").innerHTML = user ? `
      <div class="seller-information">
        ${user.avatar
          ? `<img src="${user.avatar}" alt="">`
          : `<div class="avatar-placeholder">👤</div>`}
        <div>
          <strong>${escapeHTML(user.name)}</strong>
          <p>${escapeHTML(user.phone)}</p>
        </div>
      </div>
    ` : "وارد حساب خود شوید";
  }
}

function openProfile() {
  if (!requireLogin()) return;
  updateProfile();
  openModal("profileModal");
}

$("accountBtn")?.addEventListener("click", () => {
  user ? openProfile() : openModal("authModal");
});

$("navProfile")?.addEventListener("click", () => {
  user ? openProfile() : openModal("authModal");
});

$("editProfile")?.addEventListener("click", () => {
  if (!user) return;

  let modal = $("editProfileModal");

  if (!modal) {
    modal = document.createElement("div");
    modal.id = "editProfileModal";
    modal.className = "modal";

    modal.innerHTML = `
      <div class="modal-box">
        <button class="close" id="closeEditProfile">×</button>
        <h2>ویرایش پروفایل</h2>
        <form id="editProfileForm">
          <label>نام</label>
          <input id="editName" maxlength="40" required>
          <label>شماره تلفن</label>
          <input id="editPhone" type="tel" required>
          <label>عکس پروفایل</label>
          <input id="editAvatar" type="file" accept="image/*">
          <button class="primary full">ذخیره تغییرات</button>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    $("closeEditProfile").onclick = () => closeModal("editProfileModal");

    modal.addEventListener("click", e => {
      if (e.target === modal) closeModal("editProfileModal");
    });
  }

  $("editName").value = user.name;
  $("editPhone").value = user.phone;
  $("editAvatar").value = "";

  openModal("editProfileModal");
});

document.addEventListener("submit", async event => {
  if (event.target.id !== "editProfileForm") return;
  event.preventDefault();

  if (!user) return;

  const name = $("editName").value.trim();
  const phone = $("editPhone").value.trim();
  const avatarFile = $("editAvatar").files[0];

  if (!name) {
    showToast("نام را وارد کن");
    return;
  }

  if (!/^(\+98|0098|98|0)?9\d{9}$/.test(phone)) {
    showToast("شماره موبایل معتبر نیست");
    return;
  }

  const accounts = readData("aviz_accounts", []);

  if (accounts.some(a => a.phone === phone && a.id !== user.id)) {
    showToast("این شماره متعلق به حساب دیگری است");
    return;
  }

  let newAvatar = user.avatar;

  if (avatarFile) {
    if (!avatarFile.type.startsWith("image/")) {
      showToast("فقط عکس انتخاب کن");
      return;
    }
    try {
      newAvatar = await fileToDataURL(avatarFile);
    } catch {
      showToast("خطا در بارگذاری عکس");
      return;
    }
  }

  user.name = name;
  user.phone = phone;
  user.avatar = newAvatar;

  const index = accounts.findIndex(a => a.id === user.id);
  if (index !== -1) accounts[index] = user;
  localStorage.setItem("aviz_accounts", JSON.stringify(accounts));

  ads.forEach(ad => {
    if (ad.sellerId === user.id) {
      ad.sellerName = user.name;
      ad.sellerPhone = user.phone;
      ad.sellerAvatar = user.avatar || "";
    }
  });

  saveUser();
  saveAds();
  updateProfile();
  renderAds();

  closeModal("editProfileModal");
  showToast("پروفایل به‌روزرسانی شد ✓");
});

$("logout")?.addEventListener("click", () => {
  if (!confirm("از حساب خارج می‌شوی؟")) return;

  user = null;
  localStorage.removeItem("aviz_user");

  closeModal("profileModal");
  updateProfile();

  showToast("با موفقیت خارج شدی");
  renderAds();
});

/* =====================================
   MY ADS
===================================== */

$("myAds")?.addEventListener("click", () => {
  if (!requireLogin()) return;

  closeModal("profileModal");

  let container = $("myAdsContainer");

  if (!container) {
    container = document.createElement("div");
    container.id = "myAdsContainer";
    container.className = "modal";

    container.innerHTML = `
      <div class="modal-box">
        <button class="close" id="closeMyAds">×</button>
        <h2>آگهی‌های من</h2>
        <div id="myAdsList" class="conversation-list"></div>
      </div>
    `;

    document.body.appendChild(container);

    $("closeMyAds").onclick = () => closeModal("myAdsContainer");

    container.addEventListener("click", e => {
      if (e.target === container) closeModal("myAdsContainer");
    });
  }

  const mine = ads.filter(ad => ad.sellerId === user.id);

  $("myAdsList").innerHTML = mine.length
    ? mine.map(ad => `
      <div class="conversation-item">
        <strong>${escapeHTML(ad.title)}</strong>
        <p>${formatPrice(ad.price)} — ${escapeHTML(ad.category)}${ad.subCategory ? ` / ${escapeHTML(ad.subCategory)}` : ""}</p>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button data-open-ad="${ad.id}" style="flex:1;padding:8px;border-radius:9px;background:transparent;color:var(--purple2);border:1px solid var(--purple);cursor:pointer">
            مشاهده
          </button>
          <button data-del-ad="${ad.id}" style="flex:1;padding:8px;border-radius:9px;background:transparent;color:var(--danger);border:1px solid var(--danger);cursor:pointer">
            حذف
          </button>
        </div>
      </div>
    `).join("")
    : "<p class='empty'>هنوز آگهی ثبت نکرده‌ای.</p>";

  openModal("myAdsContainer");
});

document.addEventListener("click", e => {
  const openBtn = e.target.closest("[data-open-ad]");
  if (openBtn) {
    const id = openBtn.dataset.openAd;
    closeModal("myAdsContainer");
    openAd(id);
    return;
  }

  const delBtn = e.target.closest("[data-del-ad]");
  if (delBtn) {
    deleteAd(delBtn.dataset.delAd);
    return;
  }
});

/* =====================================
   THEME
===================================== */

function applyTheme() {
  const dark = localStorage.getItem("aviz_theme") !== "light";
  document.body.classList.toggle("light", !dark);
  if ($("darkMode")) $("darkMode").checked = dark;
}

$("settings")?.addEventListener("click", () => {
  closeModal("profileModal");
  openModal("settingsModal");
  applyTheme();
});

$("darkMode")?.addEventListener("change", () => {
  localStorage.setItem("aviz_theme", $("darkMode").checked ? "dark" : "light");
  applyTheme();
});

/* =====================================
   FILE HELPERS
===================================== */

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/* =====================================
   INDEXEDDB
===================================== */

const DB_NAME = "AVIZ_DATABASE";
const DB_STORE = "media";

function openDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB پشتیبانی نمی‌شود"));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveBlob(id, blob) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).put(blob, id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

async function getBlob(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const request = db.transaction(DB_STORE).objectStore(DB_STORE).get(id);
    request.onsuccess = () => { db.close(); resolve(request.result); };
    request.onerror = () => { db.close(); reject(request.error); };
  });
}

async function deleteBlob(id) {
  try {
    const db = await openDB();
    return new Promise(resolve => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).delete(id);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => { db.close(); resolve(); };
    });
  } catch {
    // ignore
  }
}

/* =====================================
   ADD AD
===================================== */

function openAddForm() {
  if (!requireLogin()) return;

  selectedMedia.forEach(item => URL.revokeObjectURL(item.preview));
  selectedMedia = [];

  $("adForm")?.reset();

  if ($("mediaPreview")) $("mediaPreview").innerHTML = "";
  if ($("locationStatus")) $("locationStatus").textContent = "موقعیت انتخاب نشده است.";
  if ($("adLat")) $("adLat").value = "";
  if ($("adLng")) $("adLng").value = "";
  if ($("subCategoryBox")) $("subCategoryBox").hidden = true;
  if ($("matchWarning")) $("matchWarning").hidden = true;

  openModal("adModal");
}

$("addBtn")?.addEventListener("click", openAddForm);
$("navAdd")?.addEventListener("click", openAddForm);

/* =====================================
   زیر‌دسته‌بندی و تطابق (Event Listeners)
===================================== */

$("adCategory")?.addEventListener("change", () => {
  populateSubCategories($("adCategory").value);
  showMatchWarning();
});

$("adSubCategory")?.addEventListener("change", showMatchWarning);

let titleTimer, descTimer;

$("adTitle")?.addEventListener("input", () => {
  clearTimeout(titleTimer);
  titleTimer = setTimeout(showMatchWarning, 400);
});

$("adDescription")?.addEventListener("input", () => {
  clearTimeout(descTimer);
  descTimer = setTimeout(showMatchWarning, 400);
});

/* =====================================
   GPS
===================================== */

$("getLocation")?.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showToast("GPS پشتیبانی نمی‌شود");
    return;
  }

  $("locationStatus").textContent = "در حال دریافت موقعیت...";

  navigator.geolocation.getCurrentPosition(
    position => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
        showToast("موقعیت نامعتبر است");
        return;
      }

      $("adLat").value = lat;
      $("adLng").value = lng;
      $("locationStatus").textContent = "✓ لوکیشن انتخاب شد";
      showToast("موقعیت مکانی ثبت شد");
    },
    () => {
      $("locationStatus").textContent = "دریافت موقعیت ناموفق بود";
      showToast("اجازه دسترسی به GPS را بررسی کن");
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
});

/* =====================================
   MEDIA UPLOAD
===================================== */

$("mediaFiles")?.addEventListener("change", event => {
  const files = Array.from(event.target.files || []);

  if (selectedMedia.length + files.length > 10) {
    showToast("حداکثر ۱۰ فایل انتخاب کن");
    event.target.value = "";
    return;
  }

  files.forEach(file => {
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) return;

    if (file.size > 100 * 1024 * 1024) {
      showToast("حجم هر فایل باید کمتر از ۱۰۰ مگابایت باشد");
      return;
    }

    selectedMedia.push({
      id: uid(),
      file,
      type: file.type.startsWith("video/") ? "video" : "image",
      preview: URL.createObjectURL(file)
    });
  });

  renderPreview();
  event.target.value = "";
});

function renderPreview() {
  const box = $("mediaPreview");
  if (!box) return;

  box.innerHTML = "";

  selectedMedia.forEach(item => {
    const element = document.createElement("div");
    element.className = "preview-item";

    const media = document.createElement(item.type === "video" ? "video" : "img");
    media.src = item.preview;

    if (item.type === "video") {
      media.controls = true;
      media.playsInline = true;
    }

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";

    remove.onclick = () => {
      URL.revokeObjectURL(item.preview);
      selectedMedia = selectedMedia.filter(m => m.id !== item.id);
      renderPreview();
    };

    element.append(media, remove);
    box.appendChild(element);
  });
}

/* =====================================
   PUBLISH AD
===================================== */

$("adForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!requireLogin()) return;

  const title = $("adTitle").value.trim();
  const category = $("adCategory").value;
  const subCategory = $("adSubCategory")?.value || "";
  const price = Number($("adPrice").value);
  const description = $("adDescription").value.trim();
  const lat = $("adLat").value;
  const lng = $("adLng").value;

  if (!title || !category || !description) {
    showToast("اطلاعات آگهی را کامل کن");
    return;
  }

  if (!Number.isFinite(price) || price < 0) {
    showToast("قیمت معتبر وارد کن");
    return;
  }

  if (!lat || !lng) {
    showToast("ابتدا لوکیشن را انتخاب کن");
    return;
  }

  // بررسی تطابق دسته‌بندی (اختیاری — فقط هشدار)
  const match = checkCategoryMatch(category, subCategory, title, description);

  if (!match.match) {
    const proceed = confirm(
      `⚠ هشدار: دسته‌بندی انتخابی با متن آگهی هم‌خوانی ندارد.\n\n` +
      match.warnings.map(w => "• " + w).join("\n") +
      `\n\nآیا با این وجود می‌خواهی آگهی را منتشر کنی؟`
    );
    if (!proceed) return;
  }

  const submitBtn = event.submitter || event.target.querySelector("button[type=submit], button.primary");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "در حال انتشار...";
  }

  const id = uid();
  const media = [];

  try {
    for (const item of selectedMedia) {
      await saveBlob(item.id, item.file);
      media.push({ id: item.id, type: item.type });
    }
  } catch (err) {
    showToast("خطا در ذخیره عکس یا ویدیو");
    for (const item of media) await deleteBlob(item.id);
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "انتشار آگهی";
    }
    return;
  }

  const ad = {
    id,
    adNumber: "AVZ-" + Date.now().toString().slice(-8) + "-" + Math.random().toString(36).slice(2, 5).toUpperCase(),
    title,
    category,
    subCategory,
    price,
    description,
    media,
    lat,
    lng,
    sellerId: user.id,
    sellerName: user.name,
    sellerPhone: user.phone,
    sellerAvatar: user.avatar || "",
    createdAt: Date.now()
  };

  ads.unshift(ad);

  if (!saveAds()) {
    ads.shift();
    for (const item of media) await deleteBlob(item.id);
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "انتشار آگهی";
    }
    return;
  }

  selectedMedia.forEach(item => URL.revokeObjectURL(item.preview));
  selectedMedia = [];

  $("adForm").reset();
  $("mediaPreview").innerHTML = "";
  if ($("subCategoryBox")) $("subCategoryBox").hidden = true;
  if ($("matchWarning")) $("matchWarning").hidden = true;

  closeModal("adModal");

  renderAds();
  updateProfile();
  showPage("home");

  showToast("آگهی با موفقیت منتشر شد! 💜");
});

/* =====================================
   AD CARDS
===================================== */

const imageCache = {};

async function getAdImage(ad) {
  const firstImage = ad.media?.find(item => item.type === "image");
  if (!firstImage) return "";

  if (firstImage.data) return firstImage.data;

  if (imageCache[firstImage.id]) return imageCache[firstImage.id];

  try {
    const blob = await getBlob(firstImage.id);
    if (!blob) return "";
    const url = URL.createObjectURL(blob);
    imageCache[firstImage.id] = url;
    return url;
  } catch {
    return "";
  }
}

async function renderAds() {
  const container = $("ads");
  if (!container) return;

  const search = $("search")?.value.trim().toLowerCase() || "";
  const sort = $("sort")?.value || "new";

  let result = [...ads];

  if (currentCategory !== "همه") {
    result = result.filter(ad => ad.category === currentCategory);
  }

  if (search) {
    result = result.filter(ad =>
      `${ad.title} ${ad.description} ${ad.category} ${ad.subCategory || ""}`
        .toLowerCase().includes(search)
    );
  }

  if (sort === "new") result.sort((a, b) => b.createdAt - a.createdAt);
  if (sort === "cheap") result.sort((a, b) => a.price - b.price);
  if (sort === "expensive") result.sort((a, b) => b.price - a.price);

  $("empty").hidden = result.length !== 0;

  const cards = await Promise.all(result.map(async ad => {
    const image = await getAdImage(ad);
    const favorite = favorites.includes(ad.id);

    return `
      <article class="ad-card" data-id="${ad.id}">
        <div class="ad-card-image">
          ${image
            ? `<img src="${image}" alt="${escapeHTML(ad.title)}" loading="lazy">`
            : `<div class="no-image">📦</div>`}
          <button class="favorite-btn ${favorite ? "active" : ""}" data-fav="${ad.id}">
            ${favorite ? "♥" : "♡"}
          </button>
        </div>
        <div class="ad-card-info">
          <h3>${escapeHTML(ad.title)}</h3>
          <strong>${formatPrice(ad.price)}</strong>
          <p>${escapeHTML(ad.category)}${ad.subCategory ? `<span class="sub-cat">${escapeHTML(ad.subCategory)}</span>` : ""}</p>
          <small>${formatRelativeTime(ad.createdAt)}</small>
        </div>
      </article>
    `;
  }));

  container.innerHTML = cards.join("");
}

document.addEventListener("click", event => {
  const favBtn = event.target.closest("[data-fav]");
  if (favBtn) {
    event.stopPropagation();
    toggleFavorite(favBtn.dataset.fav);
    return;
  }

  const card = event.target.closest(".ad-card");
  if (card) {
    openAd(card.dataset.id);
  }
});

/* =====================================
   SEARCH & CATEGORY
===================================== */

let searchTimer;

$("search")?.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(renderAds, 250);
});

$("sort")?.addEventListener("change", renderAds);

document.querySelectorAll("[data-cat]").forEach(button => {
  button.addEventListener("click", () => {
    currentCategory = button.dataset.cat;
    document.querySelectorAll("[data-cat]").forEach(item => {
      item.classList.toggle("active", item === button);
    });
    renderAds();
  });
});

/* =====================================
   AD DETAILS
===================================== */

let detailBlobUrls = [];

function cleanupDetailBlobUrls() {
  detailBlobUrls.forEach(url => URL.revokeObjectURL(url));
  detailBlobUrls = [];
}

async function openAd(id) {
  const ad = ads.find(item => item.id === id);
  if (!ad) {
    showToast("این آگهی دیگر موجود نیست");
    return;
  }

  currentAd = ad;
  cleanupDetailBlobUrls();

  const content = $("detailContent");
  if (!content) return;

  content.innerHTML = `<p class="empty">در حال بارگذاری...</p>`;

  let gallery = "";

  for (const item of ad.media || []) {
    if (item.type === "image") {
      let src = "";
      if (item.data) {
        src = item.data;
      } else {
        try {
          const blob = await getBlob(item.id);
          if (blob) {
            src = URL.createObjectURL(blob);
            detailBlobUrls.push(src);
          }
        } catch {}
      }
      if (src) {
        gallery += `<img class="detail-media" src="${src}" alt="${escapeHTML(ad.title)}" loading="lazy">`;
      }
    }

    if (item.type === "video") {
      try {
        const blob = await getBlob(item.id);
        if (blob) {
          const url = URL.createObjectURL(blob);
          detailBlobUrls.push(url);
          gallery += `
            <video class="detail-media" controls playsinline preload="metadata">
              <source src="${url}">
            </video>
          `;
        }
      } catch {}
    }
  }

  if (!gallery) {
    gallery = `<div class="no-image" style="height:250px;border-radius:14px">📦</div>`;
  }

  const isMine = user && user.id === ad.sellerId;
  const favorite = favorites.includes(ad.id);

  const mapLink = ad.lat && ad.lng
    ? `https://www.google.com/maps?q=${encodeURIComponent(ad.lat + "," + ad.lng)}`
    : "";

  content.innerHTML = `
    <div class="detail-gallery">${gallery}</div>

    <div class="detail-main">
      <h2>${escapeHTML(ad.title)}</h2>

      <h2 class="detail-price">${formatPrice(ad.price)}</h2>

      <h3>توضیحات آگهی</h3>

      <p class="detail-description">${escapeHTML(ad.description)}</p>

      <div class="ad-information">
        <p>دسته‌بندی: ${escapeHTML(ad.category)}${ad.subCategory ? ` / ${escapeHTML(ad.subCategory)}` : ""}</p>
        <p>شماره آگهی: <strong>${escapeHTML(ad.adNumber)}</strong></p>
        <p>تاریخ ثبت: ${new Date(ad.createdAt).toLocaleDateString("fa-IR")}</p>
        ${mapLink ? `<p><a href="${mapLink}" target="_blank" rel="noopener">📍 مشاهده لوکیشن</a></p>` : ""}
      </div>

      <div class="seller-box">
        <h3>اطلاعات فروشنده</h3>
        <div class="seller-information">
          ${ad.sellerAvatar
            ? `<img src="${ad.sellerAvatar}" alt="فروشنده">`
            : `<div class="avatar-placeholder">👤</div>`}
          <div>
            <strong>${escapeHTML(ad.sellerName)}</strong>
            <p>${escapeHTML(ad.sellerPhone)}</p>
          </div>
        </div>

        <div class="seller-actions">
          <a class="call-seller" href="tel:${escapeHTML(ad.sellerPhone)}">☎ تماس</a>
          ${!isMine ? `<button class="chat-btn" data-chat="${ad.id}">💬 چت با فروشنده</button>` : ""}
        </div>
      </div>

      <div class="detail-actions">
        <button data-fav="${ad.id}">
          ${favorite ? "♥ حذف از علاقه‌مندی‌ها" : "♡ افزودن به علاقه‌مندی‌ها"}
        </button>
        ${isMine ? `<button class="danger-btn" data-del="${ad.id}">حذف آگهی</button>` : ""}
      </div>
    </div>
  `;

  showPage("detail");
}

document.addEventListener("click", event => {
  const chatBtn = event.target.closest("[data-chat]");
  if (chatBtn) {
    openChat(chatBtn.dataset.chat);
    return;
  }

  const delBtn = event.target.closest("[data-del]");
  if (delBtn) {
    deleteAd(delBtn.dataset.del);
    return;
  }
});

/* =====================================
   DELETE AD
===================================== */

async function deleteAd(id) {
  const ad = ads.find(item => item.id === id);

  if (!ad || !user || ad.sellerId !== user.id) {
    showToast("اجازه حذف این آگهی را نداری");
    return;
  }

  if (!confirm("آیا از حذف آگهی مطمئنی؟")) return;

  for (const item of ad.media || []) {
    await deleteBlob(item.id);
  }

  Object.keys(chats).forEach(key => {
    if (key.startsWith(id + "::")) {
      delete chats[key];
    }
  });

  ads = ads.filter(item => item.id !== id);
  favorites = favorites.filter(item => item !== id);

  saveAds();
  saveFavorites();
  saveChats();

  renderAds();
  renderFavorites();
  renderConversations();
  updateProfile();

  closeModal("myAdsContainer");
  showPage("home");

  showToast("آگهی حذف شد");
}

/* =====================================
   FAVORITES
===================================== */

function toggleFavorite(id) {
  if (!user) {
    pendingFavoriteId = id;
    openModal("authModal");
    return;
  }

  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
    showToast("از علاقه‌مندی‌ها حذف شد");
  } else {
    favorites.push(id);
    showToast("به علاقه‌مندی‌ها اضافه شد 💜");
  }

  saveFavorites();

  if (currentAd?.id === id && currentPage === "detail") {
    openAd(id);
  } else {
    renderAds();
    renderFavorites();
  }
}

async function renderFavorites() {
  const container = $("favoriteAds");
  if (!container) return;

  const list = ads.filter(ad => favorites.includes(ad.id));

  if (!list.length) {
    container.innerHTML = "<p class='empty'>هنوز آگهی موردعلاقه‌ای نداری.</p>";
    return;
  }

  const cards = await Promise.all(list.map(async ad => {
    const image = await getAdImage(ad);
    return `
      <article class="ad-card" data-id="${ad.id}">
        <div class="ad-card-image">
          ${image ? `<img src="${image}" alt="" loading="lazy">` : `<div class="no-image">📦</div>`}
        </div>
        <div class="ad-card-info">
          <h3>${escapeHTML(ad.title)}</h3>
          <strong>${formatPrice(ad.price)}</strong>
        </div>
      </article>
    `;
  }));

  container.innerHTML = cards.join("");
}

/* =====================================
   CHAT SYSTEM
===================================== */

function chatKey(adId, buyerId) {
  return `${adId}::${buyerId}`;
}

function openChat(adId) {
  if (!requireLogin()) return;

  const ad = ads.find(item => item.id === adId);
  if (!ad) {
    showToast("این آگهی دیگر موجود نیست");
    return;
  }

  if (ad.sellerId === user.id) {
    showToast("این آگهی متعلق به خودت است");
    return;
  }

  const key = chatKey(ad.id, user.id);
  currentChatKey = key;

  if (!chats[key]) chats[key] = [];

  $("chatTitle").textContent = ad.title;
  showPage("chatPage");
  renderMessages();
}

function renderMessages() {
  const container = $("messages");
  if (!container || !currentChatKey) return;

  const messages = chats[currentChatKey] || [];

  if (!messages.length) {
    container.innerHTML = `<p class="empty">هنوز پیامی نداری. اولین پیام را بفرست!</p>`;
    return;
  }

  const [adId] = currentChatKey.split("::");
  const ad = ads.find(a => a.id === adId);
  const isSellerView = user && ad && ad.sellerId === user.id;

  container.innerHTML = messages.map(message => {
    const isMine = message.senderId === user.id;
    const senderLabel = isSellerView
      ? (isMine ? "شما (فروشنده)" : "خریدار")
      : (isMine ? "شما" : "فروشنده");

    return `
      <div class="message ${isMine ? "my-message" : "other-message"}">
        <div>${escapeHTML(message.text)}</div>
        <small>${senderLabel} — ${new Date(message.createdAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}</small>
      </div>
    `;
  }).join("");

  container.scrollTop = container.scrollHeight;
}

$("chatForm")?.addEventListener("submit", event => {
  event.preventDefault();

  if (!requireLogin() || !currentChatKey) return;

  const input = $("chatInput");
  const text = input.value.trim();

  if (!text) return;

  if (!chats[currentChatKey]) chats[currentChatKey] = [];

  chats[currentChatKey].push({
    id: uid(),
    senderId: user.id,
    text,
    createdAt: Date.now()
  });

  saveChats();
  input.value = "";
  renderMessages();
});

/* =====================================
   CONVERSATIONS
===================================== */

function renderConversations() {
  const container = $("conversationList");
  if (!container) return;

  if (!user) {
    container.innerHTML = "<p class='empty'>برای مشاهده چت‌ها وارد شو.</p>";
    return;
  }

  const threadKeys = Object.keys(chats).filter(key => {
    const [adId, buyerId] = key.split("::");
    const ad = ads.find(a => a.id === adId);
    if (!ad) return false;
    return ad.sellerId === user.id || buyerId === user.id;
  });

  if (!threadKeys.length) {
    container.innerHTML = "<p class='empty'>هنوز گفت‌وگویی نداری.</p>";
    return;
  }

  threadKeys.sort((a, b) => {
    const la = chats[a]?.[chats[a].length - 1]?.createdAt || 0;
    const lb = chats[b]?.[chats[b].length - 1]?.createdAt || 0;
    return lb - la;
  });

  container.innerHTML = threadKeys.map(key => {
    const [adId, buyerId] = key.split("::");
    const ad = ads.find(a => a.id === adId);
    if (!ad) return "";

    const messages = chats[key] || [];
    const last = messages[messages.length - 1];
    const accounts = readData("aviz_accounts", []);
    const buyer = accounts.find(a => a.id === buyerId);
    const isSellerView = ad.sellerId === user.id;

    const title = isSellerView
      ? `${ad.title} — با ${buyer?.name || "خریدار"}`
      : ad.title;

    return `
      <div class="conversation-item" data-thread="${key}">
        <strong>${escapeHTML(title)}</strong>
        <p>${last ? escapeHTML(last.text) : "برای شروع گفتگو کلیک کن"}</p>
      </div>
    `;
  }).join("");
}

document.addEventListener("click", event => {
  const thread = event.target.closest("[data-thread]");
  if (!thread) return;
  openConversation(thread.dataset.thread);
});

function openConversation(key) {
  if (!requireLogin()) return;

  const [adId] = key.split("::");
  const ad = ads.find(item => item.id === adId);

  if (!ad) {
    showToast("این آگهی دیگر موجود نیست");
    return;
  }

  currentChatKey = key;
  $("chatTitle").textContent = ad.title;

  showPage("chatPage");
  renderMessages();
}

/* =====================================
   START APP
===================================== */

function startApp() {
  applyTheme();
  updateProfile();
  setAuthMode("signup");

  renderAds();
  renderFavorites();
  renderConversations();

  showPage("home");
}

startApp();