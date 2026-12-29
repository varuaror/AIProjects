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
