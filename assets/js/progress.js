(function () 
{
  "use strict";

  const board = document.getElementById("skill-board");
  if (!board) return;

  const xpTotalEl = document.getElementById("xp-total");
  const levelEl = document.getElementById("level-value");
  const rankEl = document.getElementById("rank-value");
  const barEl = document.getElementById("xp-bar");
  const barFillEl = document.getElementById("xp-bar-fill");
  const progressTextEl = document.getElementById("xp-progress-text");
  const statTotalEl = document.getElementById("stat-total");
  const statDoneEl = document.getElementById("stat-done");
  const statPercentEl = document.getElementById("stat-percent");
  const avatarEl = document.getElementById("avatar-img");
  const achievementsEl = document.getElementById("achievements-list");

  const STORAGE_KEY = "cvSkillBoardState";
  const STATUSES = ["Planuojama", "Mokomasi", "Atlikta"];

  const defaultSkills = 
  [
    { id: 1, name: "HTML pagrindai",          status: "Atlikta",    xp: 40 },
    { id: 2, name: "CSS ir maketavimas",      status: "Atlikta",    xp: 50 },
    { id: 3, name: "JavaScript pagrindai",    status: "Mokomasi",   xp: 70 },
    { id: 4, name: "Git ir GitHub",           status: "Mokomasi",   xp: 30 },
    { id: 5, name: "Bootstrap",               status: "Mokomasi",   xp: 30 },
    { id: 6, name: "Adaptyvus dizainas",      status: "Planuojama", xp: 40 },
    { id: 7, name: "DOM manipuliavimas",      status: "Planuojama", xp: 60 },
    { id: 8, name: "Svetainės prieinamumas",  status: "Planuojama", xp: 40 },
    { id: 9, name: "Investavimo pagrindai",   status: "Planuojama", xp: 20 }
  ];

  const LEVELS = 
  [
    { level: 1, min: 0,   rank: "Pradedantysis" },
    { level: 2, min: 50,  rank: "Praktikantas" },
    { level: 3, min: 150, rank: "Specialistas" },
    { level: 4, min: 300, rank: "Profesionalas" }
  ];

  const achievements = 
  [
    { name: "Įgūdžių atradėjas", text: "Atlikite bent 1 įgūdį",  check: function (s) { return s.doneCount >= 1; } },
    { name: "Įgūdžių meistras",  text: "Atlikite bent 4 įgūdžius", check: function (s) { return s.doneCount >= 4; } },
    { name: "Įgūdžių ekspertas", text: "Pasiekite 4 lygį",       check: function (s) { return s.level === 4; } }
  ];

  function loadSkills() 
  {
    const loaded = defaultSkills.map(function (skill) { return Object.assign({}, skill); });
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) 
        {
        const saved = JSON.parse(raw);
        loaded.forEach(function (skill) 
        {
          if (saved && STATUSES.indexOf(saved[skill.id]) !== -1) {
            skill.status = saved[skill.id];
          }
        });
      }
    } catch (error) 
    {
      console.warn("Nepavyko nuskaityti vietinės saugyklos, naudojami pradiniai duomenys.", error);
    }
    return loaded;
  }

  function saveSkills() 
  {
    try {
      const state = {};
      skills.forEach(function (skill) { state[skill.id] = skill.status; });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("Nepavyko išsaugoti vietinėje saugykloje.", error);
    }
  }

  let skills = loadSkills();

  function renderSkills() {
    const columns = board.querySelectorAll(".kanban-column");
    columns.forEach(function (column) 
    {
      column.querySelector(".kanban-cards").textContent = "";
    });

    skills.forEach(function (skill) 
    {
      const card = document.createElement("div");
      card.className = "skill-card";
      card.setAttribute("data-skill-id", skill.id);

      const title = document.createElement("div");
      title.className = "skill-name";
      title.textContent = skill.name;

      const xp = document.createElement("span");
      xp.className = "xp-badge";
      xp.textContent = skill.xp + " XP";

      const select = document.createElement("select");
      select.className = "skill-select";
      select.setAttribute("aria-label", "Pakeisti įgūdžio „" + skill.name + "“ būseną");
      STATUSES.forEach(function (status) 
      {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = status;
        if (status === skill.status) option.selected = true;
        select.appendChild(option);
      });
      select.addEventListener("change", function () 
      {
        changeStatus(skill.id, select.value);
      });

      card.appendChild(title);
      card.appendChild(xp);
      card.appendChild(select);

      const column = board.querySelector('.kanban-column[data-status="' + skill.status + '"]');
      column.querySelector(".kanban-cards").appendChild(card);
    });

    columns.forEach(function (column) 
    {
      const cards = column.querySelector(".kanban-cards");
      const count = cards.children.length;
      column.querySelector(".kanban-count").textContent = count;
      if (count === 0) 
    {
        const empty = document.createElement("p");
        empty.className = "kanban-empty";
        empty.textContent = "Šiame stulpelyje įgūdžių nėra";
        cards.appendChild(empty);
    }
    });
  }

  function calculateXp() 
  {
    return skills
      .filter(function (skill) { return skill.status === "Atlikta"; })
      .reduce(function (sum, skill) { return sum + skill.xp; }, 0);
  }

  function getLevelInfo(xp) 
  {
    let current = LEVELS[0];
    LEVELS.forEach(function (item) 
    {
      if (xp >= item.min) current = item;
    });
    const next = LEVELS[current.level];
    const percent = next ? ((xp - current.min) / (next.min - current.min)) * 100 : 100;
    return { level: current.level, rank: current.rank, min: current.min, next: next, percent: percent };
  }

  function updateProgress() 
  {
    const xp = calculateXp();
    const info = getLevelInfo(xp);

    xpTotalEl.textContent = xp;
    levelEl.textContent = info.level;
    rankEl.textContent = info.rank;

    barFillEl.style.width = info.percent + "%";
    barEl.setAttribute("aria-valuenow", Math.round(info.percent));

    if (info.next) {
      progressTextEl.textContent =
        (xp - info.min) + " / " + (info.next.min - info.min) + " XP iki " + info.next.level + " lygio";
    } else {
      progressTextEl.textContent = "Pasiektas aukščiausias lygis!";
    }
    return info;
  }

  function updateStats() 
  {
    const total = skills.length;
    const done = skills.filter(function (skill) { return skill.status === "Atlikta"; }).length;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    statTotalEl.textContent = total;
    statDoneEl.textContent = done;
    statPercentEl.textContent = percent + "%";
    return done;
  }

  function updateAvatar(level) 
  {
    let src;
    if (level === 1) 
    {
      src = "assets/img/avatar-lygis-1.svg";
    } else if (level === 2) 
    {
      src = "assets/img/avatar-lygis-2.svg";
    } else if (level === 3) 
    {
      src = "assets/img/avatar-lygis-3.svg";
    } else
    {
      src = "assets/img/avatar-lygis-4.svg";
    }
    avatarEl.src = src;
    avatarEl.alt = "Vartotojo ikonėlė, " + level + " lygis";
  }

  function renderAchievements(doneCount, level) 
  {
    achievementsEl.textContent = "";
    const state = { doneCount: doneCount, level: level };

    achievements.forEach(function (item) 
    {
      const unlocked = item.check(state);

      const col = document.createElement("div");
      col.className = "col-md-4";

      const card = document.createElement("div");
      card.className = "achievement " + (unlocked ? "unlocked" : "locked");

      const icon = document.createElement("i");
      icon.className = "bi " + (unlocked ? "bi-trophy-fill" : "bi-lock-fill");

      const name = document.createElement("div");
      name.className = "achievement-name";
      name.textContent = item.name;

      const text = document.createElement("div");
      text.className = "achievement-text";
      text.textContent = item.text;

      const status = document.createElement("div");
      status.className = "achievement-status";
      status.textContent = unlocked ? "Atrakinta" : "Neatrakinta";

      card.appendChild(icon);
      card.appendChild(name);
      card.appendChild(text);
      card.appendChild(status);
      col.appendChild(card);
      achievementsEl.appendChild(col);
    });
  }

  function refresh() 
  {
    renderSkills();
    const info = updateProgress();
    const done = updateStats();
    updateAvatar(info.level);
    renderAchievements(done, info.level);
  }

  function changeStatus(id, newStatus) 
  {
    const skill = skills.find(function (item) { return item.id === id; });
    if (!skill || skill.status === newStatus) return;

    skill.status = newStatus;
    saveSkills();
    refresh();

    const moved = board.querySelector('[data-skill-id="' + id + '"] select');
    if (moved) moved.focus();
  }

  refresh();
})();