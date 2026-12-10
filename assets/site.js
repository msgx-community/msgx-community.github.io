const API = "https://msgx-community.0648235014zaza.workers.dev";
const KEY = "msgx_discord_session";

// OAuth returns the signed session in the URL fragment. Capture it before
// any page-specific account check runs, then remove it from browser history.
const returned = new URLSearchParams(location.hash.slice(1)).get("msgx_session");
if (returned) {
  localStorage.setItem(KEY, returned);
  history.replaceState(null, document.title, location.pathname + location.search);
}

const nav = document.querySelector("nav");
const menu = document.getElementById("menu");
menu?.addEventListener("click", () => nav?.classList.toggle("open"));
nav?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

const login = document.getElementById("loginBtn");
const trigger = document.getElementById("accountTrigger");
const drop = document.getElementById("accountMenu");
trigger?.addEventListener("click", () => drop?.classList.toggle("open"));
document.addEventListener("click", e => {
  if (!e.target.closest(".auth-area")) drop?.classList.remove("open");
});

document.getElementById("logoutBtn")?.addEventListener("click", () => {
  localStorage.removeItem(KEY);
  location.reload();
});

async function account() {
  const token = localStorage.getItem(KEY);
  if (!token) return;
  try {
    const response = await fetch(API + "/api/me", {
      headers: { Accept: "application/json", Authorization: "Bearer " + token },
      cache: "no-store"
    });
    if (response.status === 401) {
      localStorage.removeItem(KEY);
      return;
    }
    if (!response.ok) throw new Error("Account verification failed: " + response.status);
    const data = await response.json();
    if (!data.authenticated || !data.user) {
      localStorage.removeItem(KEY);
      return;
    }
    const user = data.user;
    if (login) login.style.display = "none";
    if (trigger) {
      trigger.style.display = "inline-flex";
      const avatar = trigger.querySelector("img");
      const name = trigger.querySelector("span");
      if (avatar) avatar.src = user.avatar_url || "https://cdn.discordapp.com/embed/avatars/0.png";
      if (name) name.textContent = user.global_name || user.username || "Discord User";
    }
    const accountName = document.getElementById("accountName");
    if (accountName) accountName.textContent = user.global_name || user.username || "Discord User";
  } catch (error) {
    console.warn("MSGX account verification unavailable:", error);
  }
}
account();

// Keep the MSGX Discord server icon in sync with the current server profile image.
async function refreshGuildIcon() {
  const img = document.querySelector(".discord-guild-icon");
  if (!img) return;
  try {
    const response = await fetch("https://discord.com/api/v10/invites/7d3FGRpRw?with_counts=true", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    const guild = data.guild;
    if (!guild?.id || !guild?.icon) return;
    const ext = guild.icon.startsWith("a_") ? "gif" : "png";
    img.src = "https://cdn.discordapp.com/icons/" + guild.id + "/" + guild.icon + "." + ext + "?size=256";
  } catch (error) {
    console.info("MSGX guild icon refresh skipped.");
  }
}
refreshGuildIcon();
setInterval(refreshGuildIcon, 300000);
