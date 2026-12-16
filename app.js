const GITHUB_USER = "404soul24";
const API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`;

// Pin specific repos by name (case-insensitive) to show them first.
// Leave empty to show everything, most recently updated first.
const PINNED_REPOS = [];

const MAX_PROJECTS = 12;

const grid = document.getElementById("project-grid");
const statusEl = document.getElementById("projects-status");

const relativeDate = (iso) => {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "";
  const days = Math.round((then - Date.now()) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (Math.abs(days) < 30) return rtf.format(days, "day");
  const months = Math.round(days / 30);
  if (Math.abs(months) < 18) return rtf.format(months, "month");
  return rtf.format(Math.round(days / 365), "year");
};

const byUpdated = (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at);

function selectRepos(repos) {
  const usable = repos.filter((repo) => !repo.fork).sort(byUpdated);

  const pinned = [];
  for (const name of PINNED_REPOS) {
    const match = usable.find(
      (repo) => repo.name.toLowerCase() === String(name).toLowerCase()
    );
    if (match && !pinned.includes(match)) pinned.push(match);
  }

  const rest = usable.filter((repo) => !pinned.includes(repo));
  return [...pinned, ...rest].slice(0, MAX_PROJECTS);
}

function buildCard(repo) {
  const item = document.createElement("li");
  item.className = "card";

  const title = document.createElement("h3");
  const link = document.createElement("a");
  link.href = repo.html_url;
  link.textContent = repo.name;
  title.append(link);

  const desc = document.createElement("p");
  desc.className = "card__desc";
  if (repo.description) {
    desc.textContent = repo.description;
  } else {
    desc.classList.add("card__desc--empty");
    desc.textContent = "No description yet — browse the code on GitHub.";
  }

  const meta = document.createElement("ul");
  meta.className = "card__meta";

  if (repo.language) {
    const lang = document.createElement("li");
    const dot = document.createElement("span");
    dot.className = "lang-dot";
    dot.setAttribute("aria-hidden", "true");
    lang.append(dot, document.createTextNode(repo.language));
    meta.append(lang);
  }

  const stars = document.createElement("li");
  stars.className = "star";
  stars.textContent = `★ ${repo.stargazers_count}`;
  stars.setAttribute("aria-label", `${repo.stargazers_count} stars`);
  meta.append(stars);

  const when = relativeDate(repo.pushed_at);
  if (when) {
    const updated = document.createElement("li");
    const time = document.createElement("time");
    time.dateTime = repo.pushed_at;
    time.textContent = `Updated ${when}`;
    updated.append(time);
    meta.append(updated);
  }

  item.append(title, desc, meta);
  return item;
}

function showMessage(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle("status--error", isError);
}

async function loadProjects() {
  try {
    const response = await fetch(API_URL, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (!response.ok) {
      const reason =
        response.status === 403
          ? "GitHub's API rate limit is reached"
          : `GitHub returned an error (${response.status})`;
      throw Object.assign(
        new Error(`${reason}, so projects can't load right now.`),
        { shown: true }
      );
    }

    const repos = await response.json();
    if (!Array.isArray(repos)) {
      throw Object.assign(new Error("Unexpected response from GitHub."), { shown: true });
    }

    const shown = selectRepos(repos);
    if (shown.length === 0) {
      showMessage("No public projects to show yet — the GitHub profile has the rest.");
      return;
    }

    grid.replaceChildren(...shown.map(buildCard));
    showMessage("");
  } catch (error) {
    console.error(error);
    showMessage(
      error.shown
        ? error.message
        : "Projects can't load right now — check your connection and try again.",
      true
    );
  }
}

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

loadProjects();
