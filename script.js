{
  const $ = s => document.querySelector(s);

  /* Every demo starts from its beginning once most of it is in view, and goes back to the beginning when it has left.
     Where the words come first and the picture sits below them, "whole" is the part of the page that holds both. */
  const demo = (box, start, reset, whole = box) => {
    let on = false;
    const stop = () => { if (on) { on = false; reset(); } };
    new IntersectionObserver(seen => {
      const { isIntersecting, intersectionRect: r, boundingClientRect: b, rootBounds } = seen[seen.length - 1];
      const most = r.height >= .6 * Math.min(b.height, rootBounds ? rootBounds.height : innerHeight);
      if (!on && isIntersecting && most) { on = true; start(); }
      else if (whole === box && !isIntersecting) stop();
    }, { threshold: Array.from({ length: 21 }, (_, n) => n / 20) }).observe(box);
    if (whole !== box) new IntersectionObserver(seen => { if (!seen[seen.length - 1].isIntersecting) stop(); }).observe(whole);
  };
  /* For the demos made of steps: one step every so often, but not in a hidden tab */
  const stepped = (box, every, next, reset, whole) => {
    let timer;
    demo(box, () => { box.classList.add("playing"); timer = setInterval(() => { if (!document.hidden) next(); }, every); }, () => { box.classList.remove("playing"); clearInterval(timer); reset(); }, whole);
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
  stepped(list, EVERY, () => show((step + 1) % steps.length), () => show(0), list.closest(".two"));

  /* ColorGrade: the whole photo changes from look to look */
  const looks = [...$("#grades").children];
  // One bar per look: the current one fills up until the photo changes
  $("#grades").insertAdjacentHTML("beforeend", `<ol class="bars" aria-hidden="true">${"<li></li>".repeat(looks.length)}</ol>`);
  const bars = [...$("#grades .bars").children];
  let look = 0;
  const wear = n => { look = n; turnOn(looks, n); turnOn(bars, n); bars.forEach((bar, i) => bar.classList.toggle("done", i < n)); };
  wear(0);
  stepped($("#grades"), 2000, () => wear((look + 1) % looks.length), () => wear(0));

  /* Agent-to-agent photos: the real F8 shoot. One request, the prompts Claude typed into Gemini, the renders, and the check
     that sent one back. That one was the last of the five; it plays first here to make the point early, and "…" marks what was cut. Who is talking, the words, the picture they lead to, its place in the set. */
  const SHOOT = [
    ["Me", "Can you generate me a 5-image photoshoot set for: F8 in white with the Italian stripes down the middle with red interior"],
    ["Claude", "… same white paint, same green, white and red center stripe with thin gray pinstripes, same wheels, same red interior. It is driving on a winding canyon road at golden hour. Side-on tracking shot with a slight front angle, car sharp, wheels spinning, background and road in motion blur. Warm backlight along the roofline, stripe visible on hood and roof, red interior visible through the side window, driver only a dark silhouette. 70mm lens. Photorealistic, no text. Landscape 3:2.", "5a", 0],
    ["Claude", "The light is lovely, but the car looks nearly parked and the stripe looks faded. I’d redo it with stronger motion blur and a bolder stripe."],
    ["Claude", "… moving fast. Panning photograph at 1/30 second shutter speed: the car body is sharp, the wheel spokes are blurred into spinning discs, and the road, guardrail and canyon hillside are smeared into strong horizontal motion streaks. Front three-quarter tracking view from a slightly raised camera car, so the bold, saturated green, white and red center stripe is clearly visible on the hood and roof … Same gloss white paint, silver wheels, yellow calipers and red interior, with a driver as a dark silhouette behind the wheel. Winding canyon road at golden hour, warm backlight along the roofline. Photorealistic, no text. Landscape 3:2.", "5", 0],
    ["Claude", "Generate an image: Photorealistic automotive photograph of a Ferrari F8 Tributo coupe in gloss white (Bianco Avus). A narrow Italian tricolore stripe, green, white and red in equal bands, with thin dark gray pinstripes on both edges of the white band, runs down the exact center of the car from the nose over the hood, roof and engine cover. Rich red leather interior visible through the glass. Silver forged wheels, yellow brake calipers. Low front three-quarter view on an empty coastal highway, bright late-morning sun, cyan sky, ocean behind. 50mm lens, crisp reflections, accurate factory body proportions, no text, no people. Landscape 3:2.", "1", 1],
    ["Claude", "Generate a new image of the same exact car as the image above: same white paint, same green, white and red center stripe with thin gray pinstripes, same wheels, same red interior. High view from directly in front, looking down the center line, with the stripe running unbroken from nose to roof. Dark clean asphalt, symmetrical composition, soft overcast light, 35mm lens. Photorealistic, no text, no people. Landscape 3:2.", "2", 2],
    ["Claude", "Generate a new image of the same exact car as the first image in this chat: same white paint, same green, white and red center stripe with thin gray pinstripes, same wheels, same red interior. Low rear three-quarter view in a dark concrete showroom, one large overhead softbox tracing the roofline, the F8 Tributo’s four round tail lights glowing, louvered clear engine cover with the stripe continuing over it. Deep blacks, muted tones, 85mm lens. Photorealistic, no text, no people. Landscape 3:2.", "3", 3],
    ["Claude", "Generate a new image of the same exact car as the first image in this chat, driver’s door open, camera at door height looking into the cabin. Rich red leather seats, door panels and lower dash, black upper dash, carbon fiber trim, Ferrari F8 Tributo flat-bottom steering wheel with paddle shifters, white door edge in the foreground. Soft window light, 35mm lens, visible leather grain and stitching. Photorealistic, no people. Landscape 3:2.", "4", 4]
  ];
  const shoot = $("#shoot"), sizes = "(max-width: 860px) 92vw, 800px";
  const picture = n => `<img src="img/f8-${n}-640.webp" srcset="img/f8-${n}-640.webp 640w, img/f8-${n}.webp 1248w" sizes="${sizes}" width="1248" height="832" loading="lazy" alt="">`;
  shoot.innerHTML = `<div class="talk"><ol class="who"><li>Me</li><li>Claude</li><li>Gemini</li></ol>
      <div class="lines">${SHOOT.map(([, words]) => `<p>${words.split(" ").map(w => `<span>${w} </span>`).join("")}</p>`).join("")}</div></div>
    <div class="set"><div class="frame">${SHOOT.map(([, , n]) => n ? picture(n) : "").join("")}</div>
      <ol class="strip">${"<li></li>".repeat(5)}</ol></div>`;
  const all = s => [...shoot.querySelectorAll(s)];
  const people = all(".who li"), lines = all(".lines p").map(p => [p, [...p.children]]), frame = shoot.querySelector(".frame"), shots = all(".frame img"), strip = all(".strip li");
  const renders = SHOOT.filter(s => s[2]);
  let line = 0, tick = 0;
  const speaks = name => people.forEach(li => li.classList.toggle("on", li.textContent === name));
  const shootStart = () => {
    line = tick = 0;
    speaks("Me"); turnOn(shots, -1); turnOn(strip, -1); frame.classList.remove("busy");
    strip.forEach(li => li.replaceChildren());
    lines.forEach(([p, words]) => { p.classList.remove("on"); words.forEach(w => w.classList.remove("on")); });
  };
  const shootOn = () => {
    const [name, , n, place] = SHOOT[line], words = lines[line][1];
    const type = line ? 12 : 10, wait = n ? 8 : 0, hold = line === SHOOT.length - 1 ? 40 : line === 2 ? 20 : line === 3 ? 18 : n ? 11 : 8;
    if (!tick) { speaks(name); turnOn(lines.map(l => l[0]), line); }
    if (tick <= type) words.forEach((w, i) => w.classList.toggle("on", i < words.length * tick / type));
    if (n && tick === type) { speaks("Gemini"); frame.classList.add("busy"); turnOn(strip, place); }
    if (n && tick === type + wait) {
      frame.classList.remove("busy"); turnOn(shots, renders.indexOf(SHOOT[line]));
      strip[place].innerHTML = `<img src="img/f8-${n}-640.webp" width="640" height="427" alt="">`;
    }
    if (++tick > type + wait + hold) { tick = 0; line++; if (line === SHOOT.length) shootStart(); }
  };
  shootStart();
  stepped(shoot, 100, shootOn, shootStart);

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
