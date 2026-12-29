{
  const $ = s => document.querySelector(s);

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

  /* ColorGrade: the whole photo changes from look to look */
  const looks = [...$("#grades").children];
  let look = 0;
  setInterval(() => { if (!document.hidden) turnOn(looks, look = (look + 1) % looks.length) }, 2000);

  /* Vinyl Playlist Maker: two records it has really done. The same songs go through each step:
     tracklist, the JSON file, the Spotify API requests, the playlist. */
  const RECORDS = [
    ["fallout", "Fallout Season 2", "Ramin Djawadi", "28 of 28 songs", [["Codex Is Clear", "1:13"], ["A Lot of Earning Potential", "3:31"], ["Stay Behind Me", "3:03"], ["Empathy Is Like Mud", "2:32"], ["Just Getting Started", "3:03"], ["Progress Marches On", "2:10"]]],
    ["witcher", "The Witcher: Season 1", "Sonya Belousova, Giona Ostinelli", "27 of 28 songs", [["Geralt Of Rivia", "1:52"], ["Toss A Coin To Your Witcher", "3:10"], ["Happy Childhoods Make For Dull Company", "3:16"], ["They're Alive", "1:42"], ["The Time of Axe and Sword Is Now", "4:57"], ["I'm Helping the Idiot", "2:45"]]]
  ];
  const FLOW = [
    ["Tracklist", 16, (song, time, n) => `<span>${n}. ${song}</span>`],
    ["JSON", 18, song => `<span>{ <u>"title"</u>: "${song}" }</span>`],
    ["Spotify API", 26, song => `<b>GET</b><span>/search?q=track:"${song}"</span>`],
    ["Playlist", 30, (song, time, n) => `<i>${n}</i><span>${song}</span><em>${time}</em>`]
  ];
  const maker = $("#maker");
  let record = 0, stage = 0, beat = 0;
  const lay = () => {
    const [art, name, by, , songs] = RECORDS[record];
    maker.innerHTML = `<ol class="flow">${FLOW.map(([label]) => `<li>${label}</li>`).join("")}</ol>
      <div class="record"><div class="sleeve"><img src="img/cover-${art}.webp" width="300" height="300" alt=""></div><div><small>${by}</small><b>${name}</b><small class="count">28 songs</small></div><div class="play"></div></div>
      <ol class="songs">${songs.map(() => "<li></li>").join("")}</ol>`;
  };
  const play = () => {
    const [, , , found, songs] = RECORDS[record], rows = maker.querySelectorAll(".songs li");
    if (!beat) {
      maker.className = "maker step" + stage;
      maker.querySelectorAll(".flow li").forEach((li, n) => li.classList.toggle("on", n <= stage));
    }
    if (rows[beat]) { rows[beat].className = "in"; rows[beat].innerHTML = FLOW[stage][2](...songs[beat], beat + 1); }
    if (stage === 2) {   // each request comes back with its song
      const back = rows[beat - 5];
      if (back) back.insertAdjacentHTML("beforeend", "<i>✓</i>");
      if (beat === 14) maker.querySelector(".count").textContent = found + " found";
    }
    rows.forEach((row, n) => { if (n === beat - 4) row.className = ""; });
    if (++beat < FLOW[stage][1]) return;
    beat = 0;
    if (++stage === FLOW.length) { stage = 0; record = (record + 1) % RECORDS.length; lay(); }
  };
  lay(); play();
  setInterval(() => { if (!document.hidden) play(); }, 120);

  /* The recordings: the phone cut on narrow screens, playing only while in view */
  const cut = matchMedia("(max-width: 640px)").matches ? "phone" : "wide";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const watch = new IntersectionObserver(seen => seen.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) return v.pause();
    if (!v.src) v.src = `video/${v.dataset.film}-${cut}.mp4`;
    // Some phones refuse to start a video by themselves, for example in Low Power Mode: offer the play button.
    v.play().catch(() => { v.controls = !document.hidden });
  }), { rootMargin: "200px" });
  document.querySelectorAll(".film").forEach(v => {
    v.poster = `video/${v.dataset.film}-${cut}.webp`;
    if (still) { v.controls = true; v.src = `video/${v.dataset.film}-${cut}.mp4`; }
    else watch.observe(v);
  });
}
