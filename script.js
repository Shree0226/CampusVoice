/* =========================================
   CAMPUSVOICE - MAIN JAVASCRIPT
   ========================================= */

// 1. SUPABASE CONNECTION
const SUPABASE_URL = "https://ugsiuiuoculrdegnbrqr.supabase.co";
const SUPABASE_KEY = "sb_publishable_kuYA9v8n3iFplJjCSff7kQ_s_QqrHI0";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const LIKED_KEY = "campusVoiceLikedIds";

// 2. GET HTML ELEMENTS
const cardsContainer = document.getElementById("cards");
const announcementCount = document.getElementById("count");
const emptyMessage = document.getElementById("empty");

const modal = document.getElementById("modal");
const form = document.getElementById("announcementForm");
const formError = document.getElementById("error");

const filterButtons = document.querySelectorAll(".filter");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const authModal = document.getElementById("authModal");
const authForm = document.getElementById("authForm");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authMessage = document.getElementById("authMessage");
const authSubmit = document.getElementById("authSubmit");
const toggleAuthMode = document.getElementById("toggleAuthMode");
const signInButton = document.getElementById("signInButton");
const forgotPasswordButton = document.getElementById("forgotPasswordButton");

let announcements = [];
let selectedCategory = "All";
let isSignUpMode = false;
let likedAnnouncementIds = loadLikedIds();

// 3. LOAD LIKED ANNOUNCEMENT IDS
function loadLikedIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(LIKED_KEY) || "[]");

    return new Set(saved.map(String));
  } catch (error) {
    console.warn("Could not load liked IDs:", error);
    return new Set();
  }
}

function saveLikedIds() {
  localStorage.setItem(LIKED_KEY, JSON.stringify([...likedAnnouncementIds]));
}
async function loadMyLikedIds() {
  const { data: sessionData, error: sessionError } = await db.auth.getSession();

  if (sessionError) throw sessionError;

  if (!sessionData.session) {
    likedAnnouncementIds = new Set();
    return;
  }

  const userId = sessionData.session.user.id;

  const { data, error } = await db
    .from("announcement_likes")
    .select("announcement_id")
    .eq("user_id", userId);

  if (error) throw error;

  likedAnnouncementIds = new Set(
    data.map((like) => String(like.announcement_id)),
  );
}
// 4. LOAD ANNOUNCEMENTS FROM SUPABASE
async function loadAnnouncementsFromSupabase() {
  const { data, error } = await db
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Could not load announcements:", error.message);

    emptyMessage.textContent =
      "Could not load announcements. Please refresh the page.";
    emptyMessage.classList.remove("hidden");
    return;
  }

  announcements = data.map((item) => ({
    ...item,
    date: item.event_date,
    time: item.event_time,
    likes: Math.max(0, Number(item.likes) || 0),
  }));

  renderAnnouncements();
}

// 5. CATEGORY BADGE COLOURS
function getBadgeClasses(category) {
  if (category === "Event") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (category === "Placement") {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-indigo-50 text-indigo-700";
}

// 6. FORMAT DATE
function formatDate(dateValue) {
  if (!dateValue) return "Date not specified";

  return new Date(dateValue + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// 7. FORMAT TIME
function formatTime(timeValue) {
  if (!timeValue) return "";

  const [hours, minutes] = timeValue.split(":").map(Number);
  const date = new Date();

  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

// 8. DISPLAY ANNOUNCEMENTS
function renderAnnouncements() {
  if (
    !cardsContainer ||
    !announcementCount ||
    !emptyMessage ||
    !searchInput ||
    !sortSelect
  ) {
    console.error("One or more announcement HTML elements are missing.");
    return;
  }

  const searchText = searchInput.value.trim().toLowerCase();

  const visibleAnnouncements = announcements.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;

    const matchesSearch =
      (item.title || "").toLowerCase().includes(searchText) ||
      (item.description || "").toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });

  const sortOption = sortSelect.value;

  const collator = new Intl.Collator(undefined, {
    sensitivity: "base",
    numeric: true,
  });

  if (sortOption === "az" || sortOption === "numAsc") {
    visibleAnnouncements.sort((a, b) => collator.compare(a.title, b.title));
  } else if (sortOption === "za" || sortOption === "numDesc") {
    visibleAnnouncements.sort((a, b) => collator.compare(b.title, a.title));
  } else if (sortOption === "likes") {
    visibleAnnouncements.sort((a, b) => b.likes - a.likes);
  }

  cardsContainer.replaceChildren();

  announcementCount.textContent =
    `${visibleAnnouncements.length} announcement` +
    (visibleAnnouncements.length === 1 ? "" : "s");

  if (visibleAnnouncements.length === 0) {
    emptyMessage.textContent = searchText
      ? "No matching announcements found."
      : "No announcements in this category yet.";
  }

  emptyMessage.classList.toggle("hidden", visibleAnnouncements.length > 0);

  visibleAnnouncements.forEach((item) => {
    const card = document.createElement("article");

    card.className =
      "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md";

    const topRow = document.createElement("div");
    topRow.className = "mb-5 flex items-center justify-between gap-3";

    const badge = document.createElement("span");
    badge.className = `rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide ${getBadgeClasses(item.category)}`;
    badge.textContent = item.category;

    const typeLabel = document.createElement("span");
    typeLabel.className = "text-xs font-medium text-slate-400";

    typeLabel.textContent =
      item.category === "Academic"
        ? "Announcement"
        : item.category === "Event"
          ? "Campus life"
          : "Career update";

    topRow.append(badge, typeLabel);

    const title = document.createElement("h2");
    title.className = "text-lg font-bold text-slate-900";
    title.textContent = item.title;

    const description = document.createElement("p");
    description.className = "mt-3 text-sm leading-6 text-slate-600";
    description.textContent = item.description;

    const dateRow = document.createElement("div");
    dateRow.className =
      "mt-6 border-t border-slate-100 pt-4 text-sm font-medium text-slate-500";
    dateRow.textContent = `${formatDate(item.date)} • ${formatTime(item.time)}`;

    const likeButton = document.createElement("button");
    likeButton.type = "button";
    likeButton.className =
      "mt-4 rounded-lg border border-pink-200 px-4 py-2 text-sm font-semibold text-pink-700 hover:bg-pink-50";

    function updateLikeButton() {
      const hasLiked = likedAnnouncementIds.has(String(item.id));

      likeButton.textContent = hasLiked
        ? `♥ Unlike (${item.likes})`
        : `♡ Like (${item.likes})`;

      likeButton.setAttribute("aria-pressed", String(hasLiked));
    }

    updateLikeButton();

    likeButton.addEventListener("click", async () => {
      likeButton.disabled = true;

      try {
        const { data: sessionData, error: sessionError } =
          await db.auth.getSession();

        if (sessionError) throw sessionError;

        if (!sessionData.session) {
          openAuthModal();
          showAuthMessage("Please sign in to like announcements.", true);
          return;
        }

        const { data, error } = await db.rpc("toggle_announcement_like", {
          p_announcement_id: item.id,
        });

        if (error) throw error;

        console.log("Like function response:", data);

        if (data && data.length > 0) {
          const result = data[0];
          const id = String(result.announcement_id);

          if (result.liked) {
            likedAnnouncementIds.add(id);
          } else {
            likedAnnouncementIds.delete(id);
          }

          saveLikedIds();
        }

        await loadMyLikedIds();
        await loadAnnouncementsFromSupabase();
      } catch (error) {
        console.error("Like update failed:", error);
        alert("Could not update like: " + (error.message || "Unknown error"));
      } finally {
        likeButton.disabled = false;
      }
    });

    card.append(topRow, title, description, dateRow, likeButton);

    cardsContainer.appendChild(card);
  });
}

// 9. CATEGORY FILTERS
function setSelectedCategory(category) {
  selectedCategory = category;

  filterButtons.forEach((button) => {
    const isSelected = button.dataset.filter === category;

    button.setAttribute("aria-pressed", String(isSelected));
    button.classList.toggle("bg-indigo-600", isSelected);
    button.classList.toggle("text-white", isSelected);
    button.classList.toggle("border", !isSelected);
    button.classList.toggle("border-slate-200", !isSelected);
    button.classList.toggle("bg-white", !isSelected);
    button.classList.toggle("text-slate-700", !isSelected);
  });

  renderAnnouncements();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setSelectedCategory(button.dataset.filter);
  });
});

// 10. SEARCH AND SORT
searchInput.addEventListener("input", renderAnnouncements);
sortSelect.addEventListener("change", renderAnnouncements);

// 11. ANNOUNCEMENT MODAL
function openForm() {
  formError.classList.add("hidden");
  modal.classList.remove("hidden");
  modal.classList.add("flex");

  document.getElementById("category").focus();
}

function closeForm() {
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  form.reset();
  formError.classList.add("hidden");
}

document.getElementById("openForm").addEventListener("click", async () => {
  try {
    const { data, error } = await db.auth.getUser();

    if (error) throw error;

    if (!data.user) {
      openAuthModal();
      showAuthMessage("Please sign in to publish an announcement.", true);
      return;
    }

    openForm();
  } catch (error) {
    console.error("Could not check sign-in:", error.message);
    openAuthModal();
    showAuthMessage("Please sign in before publishing.", true);
  }
});

document.getElementById("closeForm").addEventListener("click", closeForm);
document.getElementById("cancelForm").addEventListener("click", closeForm);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeForm();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!modal.classList.contains("hidden")) closeForm();
    if (!authModal.classList.contains("hidden")) closeAuthModal();
  }
});

// 12. PUBLISH ANNOUNCEMENT
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  formError.classList.add("hidden");

  try {
    const { data: userData, error: userError } = await db.auth.getUser();

    if (userError) throw userError;

    if (!userData.user) {
      closeForm();
      openAuthModal();
      showAuthMessage("Please sign in to publish an announcement.", true);
      return;
    }

    const data = new FormData(form);

    const newAnnouncement = {
      category: data.get("category"),
      title: String(data.get("title") || "").trim(),
      description: String(data.get("description") || "").trim(),
      event_date: data.get("eventDate"),
      event_time: data.get("eventTime"),
      likes: 0,
    };

    if (
      !newAnnouncement.title ||
      !newAnnouncement.description ||
      !newAnnouncement.event_date ||
      !newAnnouncement.event_time
    ) {
      formError.textContent = "Please complete every field before publishing.";
      formError.classList.remove("hidden");
      return;
    }

    const { error } = await db.from("announcements").insert([newAnnouncement]);

    if (error) throw error;

    sortSelect.value = "default";
    searchInput.value = "";
    setSelectedCategory("All");
    closeForm();

    await loadAnnouncementsFromSupabase();
  } catch (error) {
    console.error("Publishing failed:", error.message);

    formError.textContent =
      "Could not publish. Please check your connection and try again.";
    formError.classList.remove("hidden");
  }
});

// 13. AUTHENTICATION MESSAGES
function showAuthMessage(message, isError = false) {
  authMessage.textContent = message;
  authMessage.className = isError
    ? "mt-3 text-sm text-red-600"
    : "mt-3 text-sm text-emerald-700";
}

function openAuthModal() {
  authModal.classList.remove("hidden");
  authModal.classList.add("flex");
  showAuthMessage("");
}

function closeAuthModal() {
  authModal.classList.add("hidden");
  authModal.classList.remove("flex");
  authForm.reset();
  showAuthMessage("");
}

document.getElementById("closeAuth").addEventListener("click", closeAuthModal);

signInButton.addEventListener("click", openAuthModal);

// 14. SWITCH BETWEEN SIGN IN AND SIGN UP
toggleAuthMode.addEventListener("click", () => {
  isSignUpMode = !isSignUpMode;

  authSubmit.textContent = isSignUpMode ? "Create Account" : "Sign In";

  toggleAuthMode.textContent = isSignUpMode
    ? "Already registered? Sign in"
    : "New student? Create an account";

  authPassword.autocomplete = isSignUpMode
    ? "new-password"
    : "current-password";

  showAuthMessage("");
});

// 15. SIGN IN AND SIGN UP
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  authSubmit.disabled = true;
  showAuthMessage("Please wait...");

  try {
    const email = authEmail.value.trim();
    const password = authPassword.value;

    if (isSignUpMode) {
      const { data, error } = await db.auth.signUp({
        email,
        password,
      });

      if (error) throw error;

      if (data.session) {
        showAuthMessage("Account created! You're signed in.");
      } else {
        showAuthMessage(
          "Account created! Check your email to confirm your account.",
        );
      }

      await updateAuthUI();
    } else {
      const { error } = await db.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      showAuthMessage("Signed in successfully!");
      await updateAuthUI();

      setTimeout(closeAuthModal, 1000);
    }
  } catch (error) {
    const message = (error.message || "").toLowerCase();

    if (
      message.includes("invalid login credentials") ||
      message.includes("invalid email or password")
    ) {
      showAuthMessage(
        "Incorrect email or password. Please check both and try again.",
        true,
      );
    } else if (message.includes("user already registered")) {
      showAuthMessage(
        "This email is already registered. Please sign in instead.",
        true,
      );
    } else if (message.includes("password should be at least")) {
      showAuthMessage(
        "Your password must contain at least 6 characters.",
        true,
      );
    } else if (message.includes("invalid email")) {
      showAuthMessage("Please enter a valid email address.", true);
    } else {
      showAuthMessage(
        error.message || "Something went wrong. Please try again.",
        true,
      );
    }
  } finally {
    authSubmit.disabled = false;
  }
});

// 16. FORGOT PASSWORD: SEND RESET EMAIL
if (forgotPasswordButton) {
  forgotPasswordButton.addEventListener("click", async () => {
    const email = authEmail.value.trim();

    if (!email) {
      showAuthMessage(
        "Enter your email address first, then click Forgot password.",
        true,
      );
      authEmail.focus();
      return;
    }

    forgotPasswordButton.disabled = true;
    showAuthMessage("Sending password-reset request...");

    try {
      const { error } = await db.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + window.location.pathname,
      });

      if (error) throw error;

      showAuthMessage(
        "If an account exists for this email, a reset link will be sent. Check your inbox and spam folder.",
      );
    } catch (error) {
      showAuthMessage(error.message || "Could not send the reset email.", true);
    } finally {
      forgotPasswordButton.disabled = false;
    }
  });
}

// 17. UPDATE SIGN IN / SIGN OUT BUTTON
async function updateAuthUI() {
  try {
    const { data, error } = await db.auth.getSession();

    if (error) throw error;

    const user = data.session?.user;

    signInButton.textContent = user ? "Sign Out" : "Sign In";

    signInButton.onclick = user
      ? async () => {
          const { error: signOutError } = await db.auth.signOut();

          if (signOutError) {
            console.error("Sign out failed:", signOutError.message);
            return;
          }

          window.location.reload();
        }
      : openAuthModal;
  } catch (error) {
    console.error("Authentication status error:", error.message);
    signInButton.textContent = "Sign In";
    signInButton.onclick = openAuthModal;
  }
}

db.auth.onAuthStateChange(() => {
  updateAuthUI();
});

// 18. UPDATE WEBSITE TITLE
const headerTitle = document.querySelector("header p");

if (headerTitle) {
  headerTitle.textContent = "Dr AIT Campus Voice";
}

// 19. START WEBSITE
async function startWebsite() {
  try {
    await loadMyLikedIds();
  } catch (error) {
    console.error("Could not load my likes:", error);
  }

  await loadAnnouncementsFromSupabase();
  await updateAuthUI();
}

startWebsite();

/* PASSWORD RESET FLOW */

const resetPasswordModal = document.getElementById("resetPasswordModal");

const resetPasswordForm = document.getElementById("resetPasswordForm");

const newPasswordInput = document.getElementById("newPassword");

const confirmNewPasswordInput = document.getElementById("confirmNewPassword");

const resetPasswordMessage = document.getElementById("resetPasswordMessage");

function showResetPasswordMessage(message, isError = false) {
  resetPasswordMessage.textContent = message;
  resetPasswordMessage.className = isError
    ? "text-sm text-red-600"
    : "text-sm text-emerald-700";
}

function openResetPasswordModal() {
  resetPasswordModal.classList.remove("hidden");
  resetPasswordModal.classList.add("flex");
}

// Supabase emits this event after a valid recovery link is opened.
db.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") {
    openResetPasswordModal();
  }
});

resetPasswordForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const password = newPasswordInput.value;
  const confirmation = confirmNewPasswordInput.value;

  if (password.length < 6) {
    showResetPasswordMessage(
      "Use at least 6 characters for your password.",
      true,
    );
    return;
  }

  if (password !== confirmation) {
    showResetPasswordMessage(
      "The passwords don't match. Please try again.",
      true,
    );
    return;
  }

  const button = resetPasswordForm.querySelector('button[type="submit"]');

  button.disabled = true;
  showResetPasswordMessage("Updating your password...");

  try {
    const { error } = await db.auth.updateUser({
      password: password,
    });

    if (error) throw error;

    showResetPasswordMessage(
      "Password updated successfully! You can now sign in with your new password.",
    );

    resetPasswordForm.reset();
  } catch (error) {
    console.error("Password reset failed:", error.message);

    showResetPasswordMessage(
      error.message || "Could not update your password.",
      true,
    );
  } finally {
    button.disabled = false;
  }
});
