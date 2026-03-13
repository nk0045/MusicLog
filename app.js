const API_BASE_URL = "http://localhost:4000/api";
const TOKEN_KEY = "musiclog-token";

const songGrid = document.getElementById("song-grid");
const diaryList = document.getElementById("diary-list");
const diaryCount = document.getElementById("diary-count");
const songTemplate = document.getElementById("song-card-template");
const diaryTemplate = document.getElementById("diary-item-template");

const usernameInput = document.getElementById("username-input");
const emailInput = document.getElementById("email-input");
const passwordInput = document.getElementById("password-input");
const registerBtn = document.getElementById("register-btn");
const loginBtn = document.getElementById("login-btn");
const logoutBtn = document.getElementById("logout-btn");
const authStatus = document.getElementById("auth-status");
const authMessage = document.getElementById("auth-message");

let songs = [];
let diaryEntries = [];
let token = localStorage.getItem(TOKEN_KEY) || "";
let currentUser = null;

registerBtn.addEventListener("click", () => handleRegister());
loginBtn.addEventListener("click", () => handleLogin());
logoutBtn.addEventListener("click", handleLogout);

authInit();

async function authInit() {
  setAuthMessage("");
  await loadSongs();

  if (!token) {
    applyAuthState();
    renderSongs();
    renderDiary();
    return;
  }

  try {
    const response = await apiFetch("/auth/me", { method: "GET" }, true);
    currentUser = response.user;
    await loadDiary();
  } catch {
    token = "";
    localStorage.removeItem(TOKEN_KEY);
    currentUser = null;
  }

  applyAuthState();
  renderSongs();
  renderDiary();
}

async function loadSongs() {
  try {
    const response = await apiFetch("/songs", { method: "GET" }, false);
    songs = response.songs || [];
  } catch {
    songs = [];
    setAuthMessage("Could not load songs. Ensure backend is running on port 4000.");
  }
}

async function loadDiary() {
  if (!token) {
    diaryEntries = [];
    return;
  }

  const response = await apiFetch("/diary", { method: "GET" }, true);
  diaryEntries = response.diary || [];
}

async function handleRegister() {
  const username = usernameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!username || !email || !password) {
    setAuthMessage("Username, email, and password are required for registration.");
    return;
  }

  try {
    const response = await apiFetch(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ username, email, password })
      },
      false
    );

    setSession(response.token, response.user);
    await loadDiary();
    applyAuthState();
    renderSongs();
    renderDiary();
    setAuthMessage("Registration successful.");
  } catch (error) {
    setAuthMessage(error.message);
  }
}

async function handleLogin() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    setAuthMessage("Email and password are required for login.");
    return;
  }

  try {
    const response = await apiFetch(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password })
      },
      false
    );

    setSession(response.token, response.user);
    await loadDiary();
    applyAuthState();
    renderSongs();
    renderDiary();
    setAuthMessage("Logged in successfully.");
  } catch (error) {
    setAuthMessage(error.message);
  }
}

function handleLogout() {
  token = "";
  currentUser = null;
  diaryEntries = [];
  localStorage.removeItem(TOKEN_KEY);
  applyAuthState();
  renderSongs();
  renderDiary();
  setAuthMessage("Logged out.");
}

function setSession(nextToken, user) {
  token = nextToken;
  currentUser = user;
  localStorage.setItem(TOKEN_KEY, token);
}

function applyAuthState() {
  authStatus.textContent = currentUser
    ? `Logged in as ${currentUser.username}`
    : "Not logged in";

  logoutBtn.disabled = !currentUser;
}

function renderSongs() {
  songGrid.innerHTML = "";

  if (!songs.length) {
    songGrid.innerHTML = '<p class="empty-state">No songs available yet. Run `npm run seed` if needed.</p>';
    return;
  }

  const diaryMap = new Map(diaryEntries.map((entry) => [entry.songId, entry]));

  songs.forEach((song) => {
    const node = songTemplate.content.cloneNode(true);
    const cover = node.querySelector(".cover");
    const title = node.querySelector(".song-title");
    const meta = node.querySelector(".song-meta");
    const select = node.querySelector(".rating-select");

    cover.src = song.coverUrl;
    cover.alt = `${song.title} cover art`;
    title.textContent = song.title;
    meta.textContent = `${song.artist} · ${song.year}`;

    const existing = diaryMap.get(song.songId);
    if (existing) {
      select.value = String(existing.rating);
    }

    select.disabled = !currentUser;

    select.addEventListener("change", async () => {
      if (!currentUser) {
        select.value = "";
        setAuthMessage("Login first to add ratings to your diary.");
        return;
      }

      try {
        if (!select.value) {
          await apiFetch(`/ratings/${song.songId}`, { method: "DELETE" }, true);
        } else {
          await apiFetch(
            `/ratings/${song.songId}`,
            {
              method: "PUT",
              body: JSON.stringify({ rating: Number(select.value) })
            },
            true
          );
        }

        await loadDiary();
        renderSongs();
        renderDiary();
        setAuthMessage("Diary updated.");
      } catch (error) {
        setAuthMessage(error.message);
      }
    });

    songGrid.appendChild(node);
  });
}

function renderDiary() {
  const entries = [...diaryEntries].sort((a, b) => new Date(b.loggedAt) - new Date(a.loggedAt));

  diaryCount.textContent = `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;

  if (!entries.length) {
    diaryList.innerHTML = currentUser
      ? '<p class="empty-state">No diary entries yet. Rate a song above to log your first listen.</p>'
      : '<p class="empty-state">Login to start building your diary.</p>';
    return;
  }

  diaryList.innerHTML = "";

  entries.forEach((entry) => {
    const node = diaryTemplate.content.cloneNode(true);
    const cover = node.querySelector(".diary-cover");
    const title = node.querySelector(".diary-title");
    const meta = node.querySelector(".diary-meta");
    const log = node.querySelector(".diary-log");
    const rating = node.querySelector(".diary-rating");

    cover.src = entry.coverUrl;
    cover.alt = `${entry.title} cover art`;
    title.textContent = entry.title;
    meta.textContent = `${entry.artist} · ${entry.album}`;
    log.textContent = `Logged ${formatDate(entry.loggedAt)}`;
    rating.textContent = `${entry.rating}★`;

    diaryList.appendChild(node);
  });
}

function setAuthMessage(message) {
  authMessage.textContent = message;
}

async function apiFetch(path, options = {}, withAuth = false) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (withAuth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "Request failed.");
  }

  return payload;
}

function formatDate(iso) {
  const date = new Date(iso);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}
