{
  const $ = s => document.querySelector(s);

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

  /* My Driving: the three steps play by themselves, one every 1.5 seconds */
  const EVERY = 1500;
  const list = $("#scenes"), steps = [...list.children], screens = [...$("#phone").children];
  const turnOn = (all, n) => all.forEach((x, i) => x.classList.toggle("on", i === n));
  const park = () => {
    const on = list.querySelector(".on");
    list.style.setProperty("--y", on.offsetTop + on.offsetHeight / 2 + "px");
  };
  let step = 0, brake;
  const drive = () => {
    step = (step + 1) % steps.length;
    turnOn(steps, step);
    turnOn(screens, step);
    park();
    // The camera banner turns green halfway through its turn, as it does when you slow down.
    clearTimeout(brake);
    if (step === 2) brake = setTimeout(() => turnOn(screens, 3), EVERY / 2);
  };
  new ResizeObserver(park).observe(list);
  // Always running, except in a hidden tab. For people who asked for less motion, style.css drops the gliding and fading.
  setInterval(() => { if (!document.hidden) drive() }, EVERY);

  /* Maranello: the guide's timeline, every bar a link */
  const at = y => (y - FROM) / (TO - FROM) * 100;
  $("#years").innerHTML =
    `<div class="axis"><span></span><div>${[2004, 2007, 2010, 2013, 2016, 2019, 2022, 2025].map(y => `<span style="left:${at(y)}%">${y}</span>`).join("")}</div></div>` +
    LANES.map(([lane, ...rows]) => `<div class="lane"><span>${lane}</span><div class="rows">${rows.map(row => `<div class="row">${row.map(([name, id, a, b, type, real]) =>
      `<a class="${type}" href="${GUIDE}${id}/" title="${name}, ${b === TO ? "since " + (real || a) : a + " to " + b}" style="left:${at(a)}%;width:calc(${at(b) - at(a)}% - 3px)">${name}</a>`).join("")}</div>`).join("")}</div></div>`).join("");

  /* The two demos below tell a short story in steps, then start over */
  const play = (el, steps, every) => {
    let n = 0;
    setInterval(() => {
      if (document.hidden) return;
      n = (n + 1) % steps;
      for (let i = 1; i < steps; i++) el.classList.toggle("s" + i, i <= n);
    }, every);
  };
  const svg = (box, body) => `<svg viewBox="0 0 ${box}" aria-hidden="true">${body}</svg>`;

  /* VinylFinder: made-up records with drawn covers */
  const COVERS = [
    ["Starfall Station", "Original Soundtrack", "$38.00", `<path fill="#1b2350" d="M0 0h90v90H0z"/><circle cx="45" cy="50" r="22" fill="#fb923c"/><path d="M8 60Q45 34 82 42" stroke="#f6f3ea" stroke-width="4" fill="none"/><g fill="#f6f3ea"><circle cx="18" cy="20" r="2"/><circle cx="68" cy="14" r="1.5"/><circle cx="76" cy="70" r="2"/><circle cx="34" cy="12" r="1.2"/></g>`],
    ["The Clockmaker", "Original Score", "$42.00", `<path fill="#3a2f5b" d="M0 0h90v90H0z"/><circle cx="45" cy="45" r="28" fill="none" stroke="#e5c07b" stroke-width="5"/><path d="M45 26v19l13 9" stroke="#f6f3ea" stroke-width="4" fill="none"/>`, `<i class="tag right pre">PRE-ORDER</i>`],
    ["Night Ferry", "Mara Lindqvist", "$29.00", `<path fill="#0f3d4c" d="M0 0h90v90H0z"/><circle cx="64" cy="24" r="10" fill="#f3e3b3"/><path fill="#7cc7df" d="M0 58q11-7 22 0t23 0 22 0 23 0v32H0z"/><path fill="#1f6b80" d="M0 70q11-7 22 0t23 0 22 0 23 0v20H0z"/>`],
    ["Moss & Motors", "The Lantern Club", "$34.00", `<path fill="#e9dfc7" d="M0 0h90v90H0z"/><path fill="#3f6b4a" d="M0 90a45 45 0 0 1 90 0z"/><path fill="#c2410c" d="M20 45a25 25 0 0 1 50 0z"/>`],
    ["Paper Tigers", "Oda Kestrel Trio", "$26.00", `<path fill="#c0392b" d="M0 0h90v90H0z"/><g fill="#f6f3ea"><path d="M0 12l90 14v8L0 24zM0 38l90 6v8L0 50zM0 64l90-4v8L0 76z"/></g>`, `<i class="tag right out">SOLD OUT</i>`],
    ["Low Tide Radio", "Halcyon Drive", "$31.00", `<path fill="#f0b8a8" d="M0 0h90v90H0z"/><circle cx="45" cy="45" r="30" fill="#e8674f"/><g fill="#f0b8a8"><path d="M10 48h70v4H10zM10 57h70v5H10zM10 67h70v7H10z"/></g>`]
  ];
  const TRACKS = [["Docking Lights", "2:41"], ["Orbit Waltz", "3:18"], ["Quiet Airlock", "1:56"], ["Home by Starfall", "4:07"]];
  $("#vf").innerHTML =
    `<div class="bar"><b>🎵 VinylFinder</b><span>Search artist or title…</span></div><div class="load"><i></i></div>
    <div class="tiles">${COVERS.map(([title, artist, price, art, tag = ""], i) =>
      `<div class="tile${i ? "" : " fresh"}${tag.includes("SOLD") ? " sold" : ""}">${svg("90 90", art)}${i ? tag : `<i class="tag">NEW</i><i class="plus"></i>`}<p><small>${artist}</small><b>${title}</b>${price}</p></div>`).join("")}</div>
    <div class="toast">Added to your Collection</div>
    <div class="sheet">${svg("100 100", `<circle cx="50" cy="50" r="49" fill="#0b0b0a"/><g fill="none" stroke="#3a3733"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="35"/><circle cx="50" cy="50" r="28"/></g><path d="M14 36a39 39 0 0 1 22-22" stroke="#8b857b" stroke-width="3" fill="none"/><circle cx="50" cy="50" r="19" fill="#fb923c"/><path d="M38 50h7M55 50h7" stroke="#1b2350" stroke-width="3"/><circle cx="50" cy="50" r="3" fill="#0b0b0a"/>`)}
      <div><small>Spotify playlist</small><br><b>Starfall Station</b><ol>${TRACKS.map(([t, time], n) => `<li style="--n:${n}"><span>${t}</span>${time}</li>`).join("")}</ol></div></div>`;
  play($("#vf"), 5, 1700);

  /* PlaceFinder: a made-up home listed on two sites */
  const house = svg("150 96", `<path fill="#cfe6ee" d="M0 0h150v96H0z"/><circle cx="124" cy="20" r="9" fill="#ffd97a"/><path fill="#9cc3a0" d="M0 74q40-16 80-4t70-4v30H0z"/><path fill="#f7f1e4" d="M42 42h66v42H42z"/><path fill="#b4553c" d="M34 44 75 16l41 28z"/><path fill="#0f766e" d="M68 60h14v24H68z"/><path fill="#7db4c6" d="M49 54h12v12H49zM89 54h12v12H89z"/><g fill="#4d8a5c"><circle cx="22" cy="66" r="13"/><circle cx="130" cy="68" r="11"/></g><path fill="#6b4a35" d="M20 74h4v14h-4zM128 74h4v14h-4z"/>`);
  const home = (cls, tags, sites) => `<div class="home ${cls}">${house}${tags}<div><p class="rent"><span class="now"></span><s>$3,350</s></p><p>2 bd · 2 ba · 1,040 sq ft</p><small>1420 Juniper Ct</small>${sites.map(x => `<span class="site">${x}</span>`).join("")}</div></div>`;
  $("#pf").innerHTML =
    `<div class="bar"><b>PlaceFinder</b><span>Search address, building…</span></div>
    <div class="board">${home("first", `<i class="tag">NEW</i><i class="tag drop">↓ $150</i>`, ["Site A", "Site B"])}${home("second", `<i class="tag">NEW</i>`, ["Site B"])}
      <div class="score"><div><b>Checklist <em>80% match</em></b><ul class="checks">${[["In-unit laundry", 1], ["Parking", 1], ["Pets welcome", 1], ["Balcony", 0], ["Dishwasher", 1]].map(([t, yes], n) => `<li${yes ? ` class="yes"` : ""} style="--n:${n}">${t}</li>`).join("")}</ul></div>
      <div class="drive"><b>Commute</b><ul><li>Work <span>14 min</span></li><li>Coast <span>22 min</span></li></ul></div></div></div>`;
  play($("#pf"), 5, 1900);
}
