(() => {
  const grid = document.getElementById("repo-grid");
  if (!grid) return;

  const loading = document.getElementById("repo-loading");
  const error = document.getElementById("repo-error");
  const empty = document.getElementById("repo-empty");
  const filters = document.getElementById("repo-filters");
  const reposCount = document.getElementById("stat-repos");
  const starsCount = document.getElementById("stat-stars");
  const languagesCount = document.getElementById("stat-langs");
  let repositories = [];
  let activeFilter = "all";

  const pinned = [
    "RView", "quantile-regression-presentation-v2", "noqte-maks",
    "Data-Analysis-Project", "university-simulation-project", "ml-course-maktabkhooneh"
  ];

  const safeRepositoryUrl = value => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname === "github.com" &&
        url.pathname.split("/").filter(Boolean).length >= 2 ? url.href : null;
    } catch { return null; }
  };

  const safeHomepageUrl = value => {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase();
      return url.protocol === "https:" &&
        (host === "amiralisatvati.github.io" || host.endsWith(".github.io")) ? url.href : null;
    } catch { return null; }
  };

  const languageGroup = repo => {
    const language = repo.language || "";
    if (["R", "Python", "HTML"].includes(language)) return language;
    return "other";
  };

  const addTag = (container, text) => {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = text;
    container.appendChild(tag);
  };

  const makeCard = repo => {
    const card = document.createElement("article");
    card.className = "page-card";
    const title = document.createElement("h3");
    const description = document.createElement("p");
    const tags = document.createElement("div");
    const actions = document.createElement("div");
    const meta = document.createElement("p");
    tags.className = "tag-row";
    actions.className = "card-actions";
    meta.className = "meta";
    title.textContent = repo.name || "Untitled repository";
    description.textContent = repo.description || "No description has been added yet.";
    addTag(tags, repo.language || "Language not specified");
    addTag(tags, repo.fork ? "Fork" : "Original repository");
    meta.textContent = [
      "★ " + (Number(repo.stargazers_count) || 0),
      "⑂ " + (Number(repo.forks_count) || 0),
      repo.pushed_at ? "Updated " + new Date(repo.pushed_at).toLocaleDateString() : ""
    ].filter(Boolean).join(" · ");

    const sourceUrl = safeRepositoryUrl(repo.html_url);
    if (sourceUrl) {
      const source = document.createElement("a");
      source.className = "btn p";
      source.href = sourceUrl;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.textContent = "Source code ↗";
      actions.appendChild(source);
    }

    const homepageUrl = safeHomepageUrl(repo.homepage || "");
    if (homepageUrl) {
      const demo = document.createElement("a");
      demo.className = "btn";
      demo.href = homepageUrl;
      demo.target = "_blank";
      demo.rel = "noopener noreferrer";
      demo.textContent = "Live demo ↗";
      actions.appendChild(demo);
    }
    card.append(title, description, tags, meta, actions);
    return card;
  };

  const render = () => {
    grid.replaceChildren();
    const filtered = repositories.filter(repo =>
      activeFilter === "all" || languageGroup(repo) === activeFilter
    );
    filtered.forEach(repo => grid.appendChild(makeCard(repo)));
    empty.hidden = filtered.length !== 0;
  };

  if (filters) {
    filters.addEventListener("click", event => {
      const button = event.target.closest("button[data-filter]");
      if (!button) return;
      activeFilter = button.dataset.filter;
      filters.querySelectorAll("button").forEach(item => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      render();
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  fetch("https://api.github.com/users/amiralisatvati/repos?type=owner&sort=updated&per_page=100", {
    headers: { Accept: "application/vnd.github+json" }
  })
    .then(response => {
      if (!response.ok) throw new Error("GitHub API returned " + response.status);
      return response.json();
    })
    .then(data => {
      if (!Array.isArray(data)) throw new Error("Unexpected GitHub response.");
      repositories = data.filter(repo => !repo.fork && repo.name !== "amiralisatvati.github.io");
      repositories.sort((a, b) => {
        const ai = pinned.indexOf(a.name), bi = pinned.indexOf(b.name);
        if (ai !== -1 || bi !== -1) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
        return new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0);
      });
      if (reposCount) reposCount.textContent = String(repositories.length);
      if (starsCount) starsCount.textContent = String(repositories.reduce((sum, repo) => sum + (Number(repo.stargazers_count) || 0), 0));
      if (languagesCount) languagesCount.textContent = String(new Set(repositories.map(repo => repo.language).filter(Boolean)).size);
      if (loading) loading.hidden = true;
      render();
    })
    .catch(() => {
      if (loading) loading.hidden = true;
      if (error) {
        error.hidden = false;
        error.textContent = "GitHub data could not be loaded at the moment. The featured projects above remain available; browse the public profile directly.";
        const link = document.createElement("a");
        link.href = "https://github.com/amiralisatvati?tab=repositories";
        link.textContent = " Open GitHub profile ↗";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        error.appendChild(link);
      }
    });
})();
