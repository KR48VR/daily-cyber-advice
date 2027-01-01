const TABS = ["advice", "incidents"];

function currentTab() {
  const hash = (location.hash || "#advice").replace("#", "");
  return TABS.includes(hash) ? hash : "advice";
}

function showTab(tab) {
  TABS.forEach((name) => {
    const panel = document.getElementById(`panel-${name}`);
    const link = document.getElementById(`tab-${name}`);
    const active = name === tab;
    panel.hidden = !active;
    if (active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  document.title = tab === "incidents" ? "Incidents · Daily Cyber Advice" : "Daily Cyber Advice";
}

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([key, value]) => {
    if (key === "className") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  });
  (children || []).forEach((child) => node.append(child));
  return node;
}

function link(href, text) {
  return el("a", { href, rel: "noopener noreferrer", text });
}

async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch (err) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    button.textContent = ok ? "Copied" : "Copy failed";
  }
  window.setTimeout(() => {
    button.textContent = "Copy prompt";
  }, 2000);
}

function renderAdvice(data) {
  const site = data.site;
  document.getElementById("tagline").textContent = site.tagline;
  const author = document.getElementById("author-link");
  author.href = site.author.profileUrl;
  author.textContent = `${site.author.creditName}, ${site.author.displayName} (@${site.author.handle})`;
  document.getElementById("overview-text").textContent = site.overview;
  document.getElementById("intro-link").href = site.intro.url;
  document.getElementById("last-checked").textContent = site.lastChecked;
  document.getElementById("day-count").textContent = String(data.days.length);
  document.getElementById("last-checked-note").textContent = site.lastCheckedNote;
  document.getElementById("disclaimer").textContent = site.disclaimer;

  const quote = document.getElementById("intro-quote");
  document.getElementById("intro-quote-text").textContent = site.intro.quote;
  document.getElementById("intro-quote-link").href = site.intro.url;
  quote.hidden = false;

  const days = [...data.days].sort((a, b) => b.day - a.day);
  const root = document.getElementById("days");
  root.replaceChildren();
  days.forEach((day) => root.append(renderDay(day)));
}

function renderDay(day) {
  const card = el("article", { className: "card", id: `day-${day.day}` });
  card.append(
    el("div", { className: "kicker" }, [
      el("span", { className: "pill", text: `Day ${day.day}` }),
      el("span", { className: "pill", text: day.difficulty }),
      el("span", { className: "pill", text: day.timeEstimate }),
    ])
  );
  card.append(el("h3", { text: day.summary }));
  card.append(
    el("p", { className: "muted", text: `${day.date.labelSgt} · ${day.date.labelUtc}` })
  );

  const quote = el("blockquote", { className: "quote" });
  quote.append(el("p", { text: day.quote.text }));
  const footer = el("footer");
  const quoteLabel = day.quote.attribution.startsWith("Excerpt from ")
    ? `${day.quote.attribution}. Read the full original post`
    : `${day.quote.attribution}, original post`;
  footer.append(link(day.quote.url, quoteLabel));
  (day.additionalPosts || []).forEach((post) => {
    footer.append(document.createTextNode(" · "));
    footer.append(link(post.url, post.title));
  });
  quote.append(footer);
  card.append(quote);

  card.append(el("h4", { text: "Why it matters" }));
  card.append(el("p", { text: day.whyItMatters }));

  const practice = el("div", { className: "practice" });
  practice.append(stepBlock("Household or individual", day.practice.household));
  practice.append(stepBlock("Small business or IT team", day.practice.smallBusiness));
  card.append(practice);

  card.append(el("h4", { text: "Official documentation" }));
  const links = el("ul", { className: "links" });
  day.links.forEach((item) => {
    const li = el("li");
    const label = item.title.toLowerCase().startsWith(item.vendor.toLowerCase())
      ? item.title
      : `${item.vendor}: ${item.title}`;
    li.append(link(item.url, label));
    links.append(li);
  });
  card.append(links);

  if (day.prompt) {
    const box = el("div", { className: "prompt-box" });
    box.append(el("h4", { text: "Suggested prompt" }));
    box.append(el("pre", { text: day.prompt }));
    const button = el("button", { className: "copy", type: "button", text: "Copy prompt" });
    button.addEventListener("click", () => copyText(day.prompt, button));
    box.append(button);
    card.append(box);
  }
  return card;
}

function stepBlock(title, steps) {
  const block = el("div");
  block.append(el("h4", { text: title }));
  const list = el("ol");
  steps.forEach((step) => list.append(el("li", { text: step })));
  block.append(list);
  return block;
}

function renderTrackers(data) {
  document.getElementById("coverage-answer").textContent = data.answer;
  document.getElementById("coverage-detail").textContent = data.detail;
  const root = document.getElementById("trackers");
  root.replaceChildren();
  data.trackers.forEach((tracker) => {
    const card = el("article", { className: "tracker" });
    card.append(el("p", { className: "pill", text: tracker.scope }));
    card.append(el("h3", {}, [link(tracker.url, tracker.name)]));
    card.append(el("p", { text: tracker.covers }));
    card.append(el("p", { text: `Updates: ${tracker.updates}` }));
    card.append(el("p", { text: `Method: ${tracker.method}` }));
    card.append(el("p", { text: `Gaps: ${tracker.gaps}` }));
    root.append(card);
  });

  document.getElementById("crosscheck-intro").textContent = data.crosscheck.intro;
  const table = document.getElementById("crosscheck-table");
  const thead = table.querySelector("thead");
  const tbody = table.querySelector("tbody");
  const headRow = el("tr");
  headRow.append(el("th", { text: "Incident" }));
  data.crosscheck.columns.forEach((col) => headRow.append(el("th", { text: col })));
  thead.replaceChildren(headRow);
  tbody.replaceChildren();
  data.crosscheck.rows.forEach((row) => {
    const tr = el("tr");
    tr.append(el("th", { text: row.incident }));
    row.results.forEach((result) => {
      const cls = result === "Yes" ? "yes" : result === "No" ? "no" : "partial";
      tr.append(el("td", { className: cls, text: result }));
    });
    tbody.append(tr);
  });
}

function renderIncidentLog(rootId, noteId, updatedId, data, curatedLabel) {
  document.getElementById(noteId).textContent = data.note;
  document.getElementById(updatedId).textContent = `Last updated ${data.lastUpdated}`;
  const root = document.getElementById(rootId);
  root.replaceChildren();
  if (curatedLabel) {
    root.append(el("p", { className: "note", text: curatedLabel }));
  }
  const incidents = [...data.incidents].sort((a, b) => b.dateDisclosed.localeCompare(a.dateDisclosed));
  incidents.forEach((item) => root.append(renderIncident(item)));
}

function renderIncident(item) {
  const card = el("article", { className: "incident" });
  card.append(el("h3", { text: item.organisation }));
  card.append(el("p", { text: item.whatHappened }));
  const meta = el("ul");
  meta.append(el("li", { text: `Disclosed: ${item.dateDisclosed}` }));
  meta.append(el("li", { text: `Detected: ${item.dateDetected || "Not stated"}` }));
  meta.append(el("li", { text: `Scale: ${item.scale}` }));
  meta.append(el("li", { text: `Data types: ${item.dataTypes.join("; ")}` }));
  meta.append(el("li", { text: `Status: ${item.status}` }));
  if (item.whySignificant) {
    meta.append(el("li", { text: `Why it is included: ${item.whySignificant}` }));
  }
  card.append(meta);
  const sources = el("ul", { className: "links" });
  item.sources.forEach((source) => {
    const li = el("li");
    li.append(link(source.url, source.title));
    sources.append(li);
  });
  card.append(el("h4", { text: "Sources" }));
  card.append(sources);
  return card;
}

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.json();
}

async function boot() {
  showTab(currentTab());
  window.addEventListener("hashchange", () => showTab(currentTab()));
  if (!location.hash) history.replaceState(null, "", "#advice");

  try {
    const advice = await loadJson("advice.json");
    renderAdvice(advice);
  } catch (err) {
    document.getElementById("advice-status").textContent = "The advice record could not be loaded.";
  }

  try {
    const [trackers, sg, globalLog] = await Promise.all([
      loadJson("trackers.json"),
      loadJson("incidents-sg.json"),
      loadJson("incidents-global.json"),
    ]);
    renderTrackers(trackers);
    renderIncidentLog("sg-incidents", "sg-note", "sg-updated", sg);
    renderIncidentLog(
      "global-incidents",
      "global-note",
      "global-updated",
      globalLog,
      "Curated selection, not a complete count. Use the trackers above for the wider public record."
    );
  } catch (err) {
    document.getElementById("incidents-status").textContent = "The incident logs could not be loaded.";
  }
}

boot();
