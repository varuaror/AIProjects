{
  const $ = s => document.querySelector(s);

  /* Every demo starts from its beginning once most of it is in view, and goes back to the beginning when it has left. */
  const demo = (box, start, reset) => {
    let on = false;
    new IntersectionObserver(seen => {
      const { isIntersecting, intersectionRect: r, boundingClientRect: b, rootBounds } = seen[seen.length - 1];
      const most = r.height >= .6 * Math.min(b.height, rootBounds ? rootBounds.height : innerHeight);
      if (!on && isIntersecting && most) { on = true; start(); }
      else if (on && !isIntersecting) { on = false; reset(); }
    }, { threshold: Array.from({ length: 21 }, (_, n) => n / 20) }).observe(box);
  };
  /* For the demos made of steps: one step every so often, but not in a hidden tab */
  const stepped = (box, every, next, reset) => {
    let timer;
    demo(box, () => { timer = setInterval(() => { if (!document.hidden) next(); }, every); }, () => { clearInterval(timer); reset(); });
  };

  /* My Driving: the three steps play by themselves, one every 1.5 seconds */
  const EVERY = 1500;
  const list = $("#scenes"), steps = [...list.children], screens = [...$("#phone").children];
  const turnOn = (all, n) => all.forEach((x, i) => x.classList.toggle("on", i === n));
  const park = () => {
    const on = list.querySelector(".on");
    list.style.setProperty("--y", on.offsetTop + on.offsetHeight / 2 + "px");
  };
  let step = 0, brake;
  const show = n => {
    step = n;
    turnOn(steps, step);
    turnOn(screens, step);
    park();
    // The camera banner turns green halfway through its turn, as it does when you slow down.
    clearTimeout(brake);
    if (step === 2) brake = setTimeout(() => turnOn(screens, 3), EVERY / 2);
  };
  new ResizeObserver(park).observe(list);
  // For people who asked for less motion, style.css drops the gliding and fading.
  stepped($("#phone"), EVERY, () => show((step + 1) % steps.length), () => show(0));

  /* ColorGrade: the whole photo changes from look to look */
  const looks = [...$("#grades").children];
  let look = 0;
  stepped($("#grades"), 2000, () => turnOn(looks, look = (look + 1) % looks.length), () => turnOn(looks, look = 0));

  /* Vinyl Playlist Maker: the Mass Effect Trilogy box set, its first real job. Six of the 85 songs go through each step:
     tracklist, the JSON file, the Spotify API requests, the playlist. Place on the record, song, album in the file, album found, time. */
  const SONGS = [
    [1, "Uncharted Worlds", "Mass Effect", "Mass Effect", "1:15"],
    [28, "Miranda", "Mass Effect 2", "Trilogy Collection Bonus Tracks", "1:40"],
    [40, "Suicide Mission", "Mass Effect 2", "Mass Effect 2", "4:46"],
    [51, "Leaving Earth", "Mass Effect 3", "Mass Effect 3", "2:04"],
    [53, "I Am Alive And I Am Not Alone", "Mass Effect 3", "Mass Effect 3: Extended Cut", "1:51"],
    [81, "Farewell and Into the Inevitable", "Mass Effect 3", "Mass Effect 3: Citadel", "2:01"]
  ];
  const cover = n => `<i class="art" style="background-position:${n * 20}% 0"></i>`;
  const FLOW = [
    ["Tracklist", 18, ([place, song]) => `<span>${place}. ${song}</span>`],
    ["JSON", 20, ([, song, album]) => `<span>{ <u>"title"</u>: "${song}", <u>"album"</u>: "${album}" }</span>`],
    ["Spotify API", 30, ([, song, album]) => `<b>GET</b><span>/search?q=track:"${song}" album:"${album}"</span>`],
    ["Playlist", 36, ([, song, , found, time], n) => `${cover(n)}<span>${song}<small>${found}</small></span><em>${time}</em>`]
  ];
  const maker = $("#maker");
  let stage = 0, beat = 0;
  maker.innerHTML = `<ol class="flow">${FLOW.map(([label]) => `<li>${label}</li>`).join("")}</ol>
    <div class="record"><div class="sleeve"><img src="img/cover-mass-effect.webp" width="300" height="300" alt=""></div><div><small>Vinyl box set</small><b>Mass Effect Trilogy</b><small class="count"></small></div><div class="play"></div></div>
    <ol class="songs">${"<li></li>".repeat(SONGS.length)}</ol>`;
  const rows = maker.querySelectorAll(".songs li"), count = maker.querySelector(".count");
  const enter = () => {
    maker.className = "maker step" + stage;
    maker.querySelectorAll(".flow li").forEach((li, n) => li.classList.toggle("on", n <= stage));
    if (!stage) count.textContent = "85 songs";
  };
  const play = () => {
    if (!beat) enter();
    if (rows[beat]) { rows[beat].className = "in"; rows[beat].innerHTML = FLOW[stage][2](SONGS[beat], beat); }
    if (rows[beat - 4]) rows[beat - 4].className = "";
    if (stage === 2) {   // each request comes back with the album its song is on
      if (rows[beat - 6]) rows[beat - 6].insertAdjacentHTML("beforeend", cover(beat - 6));
      if (beat === 14) count.textContent = "81 found on 14 albums";
    }
    if (++beat === FLOW[stage][1]) { beat = 0; stage = (stage + 1) % FLOW.length; }
  };
  const rewind = () => { stage = beat = 0; rows.forEach(row => row.replaceChildren()); enter(); };
  rewind();
  stepped(maker, 120, play, rewind);

  /* The recordings: the phone cut on narrow screens. Each is fetched a little before it is reached, so it can start at once. */
  const cut = matchMedia("(max-width: 640px)").matches ? "phone" : "wide";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fetchFilm = v => { if (!v.src) { v.preload = "auto"; v.src = `video/${v.dataset.film}-${cut}.mp4`; } };
  const near = new IntersectionObserver(seen => seen.forEach(({ target, isIntersecting }) => isIntersecting && fetchFilm(target)), { rootMargin: "600px" });
  document.querySelectorAll(".film").forEach(v => {
    v.poster = `video/${v.dataset.film}-${cut}.webp`;
    near.observe(v);
    if (still) { v.controls = true; return; }
    // Some phones refuse to start a video by themselves, for example in Low Power Mode: offer the play button.
    demo(v, () => { fetchFilm(v); v.play().catch(e => { if (e.name === "NotAllowedError") v.controls = true; }); }, () => { v.pause(); v.currentTime = 0; });
  });
}
