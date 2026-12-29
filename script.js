{
  const $ = s => document.querySelector(s);
  const html = document.documentElement;

  // key, name, two swatch colors, description, page color
  const GRADES = [
    ["noir", "Showroom Noir", "#171417", "#f26a21", "Dark and moody, with deep cool blacks and muted greens. Best for garages, night and overcast days.", "#171417"],
    ["crest", "Crest Sundown", "#0d1433", "#f8c21c", "Deep dusk: gold yellows, cobalt blues, inky blacks and a quiet navy sky. Best for sunset and dark roads.", "#0d1433"],
    ["brickhouse", "Vintage Brickhouse", "#3f6268", "#e6b23c", "Faded film, with teal-charcoal blacks and golden midtones. Best for brick, city streets and classic cars.", "#23383b"],
    ["magazine", "Daylight Magazine", "#5b74b5", "#ffd60a", "Crisp, high-contrast sun with slate-blue skies and golden yellow. Best for hard daylight and mountains.", "#33446f"],
    ["pch", "PCH Sunshine", "#46b4d6", "#ffdc14", "Bright, clean coastal daylight with a cyan sky and warm asphalt. Best for blue skies and open road.", "#7cc7df"]
  ];

  const SCENES = [
    ["vibe", "Say the drive you want", "“Two hours of ocean and mountains, no freeways, coffee halfway.” You get a real route back.", "The app with a loop through the Santa Monica Mountains, made from a typed request"],
    ["enthusiast", "See what the good road costs", "One switch compares the quickest way with the enjoyable one, in minutes.", "The app comparing a regular route with an enthusiast route to Malibu Pier"],
    ["red", "Hear about the camera in time", "Red with a repeating sound while you’re over the limit, green once you slow down.", "The app’s red speed camera banner: 46 mph in a 35 zone"]
  ];

  const GUIDE = "https://ladrivestuff.github.io/20YearsOfMaranello/";
  const FROM = 2004, TO = 2027;
  // lane, then rows of [name, page, first year, last year, engine]
  const LANES = [
    ["Mid-engine", [["F430", "f430", 2004, 2009, "v8"], ["458", "458", 2009, 2015, "v8"], ["488", "488", 2015, 2020, "v8"], ["296", "296", 2021, 2027, "v6"]], [["F8", "f8", 2019, 2023, "v8"]]],
    ["Flagship and hypercar", [["LaFerrari", "laferrari", 2013, 2020, "v12"], ["F80", "f80", 2024, 2027, "v6"]], [["SF90", "sf90", 2019, 2025, "v8"], ["849", "849", 2025, 2027, "v8"]]],
    ["Front V12", [["599", "599", 2006, 2012, "v12"], ["F12", "f12", 2012, 2017, "v12"], ["812", "812", 2017, 2023, "v12"], ["12Cilindri", "12cilindri", 2024, 2027, "v12"]]],
    ["Front V8 GT", [["California", "california", 2008, 2017, "v8"], ["Portofino", "portofino", 2017, 2023, "v8"], ["Amalfi", "amalfi", 2025, 2027, "v8"]], [["Roma", "roma", 2019, 2025, "v8"]]],
    ["Four seats and SUV", [["612 Scaglietti", "612", 2004, 2011, "v12"], ["FF", "ff", 2011, 2016, "v12"], ["GTC4Lusso", "gtc4lusso", 2016, 2020, "v12"], ["Purosangue", "purosangue", 2022, 2027, "v12"]]],
    ["Icona", [["Monza SP", "monza", 2018, 2022, "v12"]], [["Daytona SP3", "sp3", 2021, 2025, "v12"]]],
    ["Electric", [["Luce", "luce", 2025, 2027, "ev", 2026]]]
  ];

  const file = (key, w) => `img/${key}-${w}.webp`;
  const set = key => `${file(key, 800)} 800w, ${file(key, 1500)} 1500w`;

  // Swap a picture only once the next one is ready, so nothing flashes.
  const swap = (img, change) => {
    const next = img.cloneNode();
    next.removeAttribute("loading");
    next.className = "";
    change(next);
    img.wanted = next;
    const show = () => {
      if (img.wanted !== next) return;
      change(img);
      img.classList.remove("in");
      void img.offsetWidth;
      img.classList.add("in");
    };
    next.decode().then(show, show);
  };

  /* Grades: hero buttons, slices and page colors all follow one choice */
  $(".grades").innerHTML = GRADES.map(([key, name, a, b]) =>
    `<button type="button" data-key="${key}"><i style="--a:${a};--b:${b}"></i>${name}</button>`).join("");
  $("#slices").innerHTML = GRADES.map(([key, name], n) =>
    `<button type="button" data-key="${key}" style="--n:${n}"><img src="${file(key, 1500)}" srcset="${set(key)}" sizes="100vw" loading="lazy" alt=""><span>${name}</span></button>`).join("");

  const heroPhoto = $("#shot img");
  let shown = "pch";
  const paint = key => {
    const [, name, , , about, color] = GRADES.find(g => g[0] === key);
    html.dataset.grade = key;
    $("meta[name=theme-color]").content = color;
    document.querySelectorAll("[data-key]").forEach(b => b.setAttribute("aria-pressed", b.dataset.key === key));
    $("#look").innerHTML = `<b>${name}.</b> ${about}`;
    if (key !== shown) swap(heroPhoto, i => { i.srcset = set(key); i.src = file(key, 1500) });
    shown = key;
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-key]");
    if (!b) return;
    paint(b.dataset.key);
    try { localStorage.setItem("grade", b.dataset.key) } catch {}
  });
  paint(html.dataset.grade);

  /* My Driving: three screens on one phone */
  const screen = $("#screen"), scenes = $(".scenes");
  scenes.innerHTML = SCENES.map(([key, title, text], n) =>
    `<button type="button" data-scene="${n}" aria-pressed="${!n}"><b>${title}</b>${text}</button>`).join("");
  screen.alt = SCENES[0][3];
  let timer;
  const show = (key, alt) => swap(screen, i => { i.src = `img/drive-${key}.webp`; i.alt = alt });
  scenes.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const [key, , , alt] = SCENES[b.dataset.scene];
    scenes.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    clearTimeout(timer);
    show(key, alt);
    // The camera banner turns green a moment later, as it does when you slow down.
    if (key === "red") timer = setTimeout(() => show("green", "The same banner in green: 32 mph in a 35 zone"), 2200);
  });

  /* Maranello: the guide's timeline, every bar a link */
  const at = y => (y - FROM) / (TO - FROM) * 100;
  $("#years").innerHTML =
    `<div class="axis"><span></span><div>${[2004, 2007, 2010, 2013, 2016, 2019, 2022, 2025].map(y => `<span style="left:${at(y)}%">${y}</span>`).join("")}</div></div>` +
    LANES.map(([lane, ...rows]) => `<div class="lane"><span>${lane}</span><div class="rows">${rows.map(row => `<div class="row">${row.map(([name, id, a, b, type, real]) =>
      `<a class="${type}" href="${GUIDE}${id}/" title="${name}, ${b === TO ? "since " + (real || a) : a + " to " + b}" style="left:${at(a)}%;width:calc(${at(b) - at(a)}% - 3px)">${name}</a>`).join("")}</div>`).join("")}</div></div>`).join("");
}
