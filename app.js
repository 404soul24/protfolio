const GITHUB_USER = "404soul24";
const API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`;

// Pin specific repos by name (case-insensitive) to show them first.
// Leave empty to show everything, most recently updated first.
const PINNED_REPOS = [];

const MAX_PROJECTS = 12;

const list = document.getElementById("project-list");
const statusEl = document.getElementById("projects-status");
const countEl = document.getElementById("projects-count");

const byUpdated = (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at);

function orderRepos(repos) {
  const usable = repos.filter((repo) => !repo.fork).sort(byUpdated);

  const pinned = [];
  for (const name of PINNED_REPOS) {
    const match = usable.find(
      (repo) => repo.name.toLowerCase() === String(name).toLowerCase()
    );
    if (match && !pinned.includes(match)) pinned.push(match);
  }

  return [...pinned, ...usable.filter((repo) => !pinned.includes(repo))];
}

function buildRow(repo, index) {
  const item = document.createElement("li");
  item.className = "project";
  item.style.setProperty("--i", Math.min(index, 8));

  const row = document.createElement("div");
  row.className = "project__row";

  const mark = document.createElement("span");
  mark.className = "project__mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = repo.name.trim().charAt(0).toUpperCase();

  const body = document.createElement("div");
  body.className = "project__body";

  const title = document.createElement("div");
  title.className = "project__title";

  const name = document.createElement("h3");
  name.className = "project__name";
  const link = document.createElement("a");
  link.href = repo.html_url;
  link.textContent = repo.name;
  name.append(link);

  const stars = document.createElement("span");
  stars.className = "project__stars";
  stars.textContent = `★ ${repo.stargazers_count}`;
  stars.setAttribute(
    "aria-label",
    `${repo.stargazers_count} ${repo.stargazers_count === 1 ? "star" : "stars"}`
  );

  title.append(name, stars);

  const desc = document.createElement("p");
  desc.className = "project__desc";
  if (repo.description) {
    desc.textContent = repo.description;
    desc.title = repo.description;
  } else {
    desc.classList.add("project__desc--empty");
    desc.textContent = "No description yet.";
  }

  body.append(title, desc);

  const arrow = document.createElement("span");
  arrow.className = "project__arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";

  row.append(mark, body, arrow);
  item.append(row);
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

    const ordered = orderRepos(repos);
    const shown = ordered.slice(0, MAX_PROJECTS);

    if (shown.length === 0) {
      showMessage("No public projects to show yet.");
      return;
    }

    list.replaceChildren(...shown.map(buildRow));
    countEl.textContent = `${shown.length} / ${ordered.length}`;
    showMessage("");
  } catch (error) {
    console.error(error);
    showMessage(
      error.shown
        ? error.message
        : "Projects can't load right now. Check your connection and try again.",
      true
    );
  } finally {
    list.setAttribute("aria-busy", "false");
  }
}

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

loadProjects();
