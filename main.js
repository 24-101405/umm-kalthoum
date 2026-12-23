
(() => {
    function init() {
        const $ = s => document.querySelector(s);
        const $$ = s => [...document.querySelectorAll(s)];
        const body = document.body;
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const finePointer = matchMedia("(pointer: fine)").matches;
        const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
        const preloader = $("#preloader");
        const standalone = body.classList.contains("preloader-standalone");

        function startPreloader() {
            if (!preloader) {
                body.classList.remove("loading");
                body.classList.add("ready");
                return;
            }

            const bar = $("#loading-bar");
            const number = $("#loading-number");
            const started = performance.now();
            let finished = false;
            let timer;
            let fallback;

            body.classList.add("loading");

            function progress(value) {
                if (bar) bar.style.width = value + "%";
                if (number) number.textContent = Math.floor(value) + "%";
            }

            function finish() {
                if (finished) return;
                finished = true;
                clearInterval(timer);
                clearTimeout(fallback);
                progress(100);

                setTimeout(() => {
                    body.classList.remove("loading");

                    if (standalone) {
                        if (number) number.textContent = "READY";
                        return;
                    }

                    body.classList.add("ready");

                    if (!reduced) {
                        preloader.classList.add("curtain-exit");
                    }

                    setTimeout(() => {
                        preloader.classList.add("finished");
                        preloader.setAttribute("aria-hidden", "true");
                        preloader.style.display = "none";
                        window.dispatchEvent(new Event("resize"));
                    }, reduced ? 0 : 1250);
                }, reduced ? 0 : 180);
            }

            timer = setInterval(() => {
                progress(Math.min(94, (performance.now() - started) / 18));
            }, 65);

            fallback = setTimeout(finish, standalone ? 1800 : 4000);

            if (!standalone) {
                const loaded = () => setTimeout(
                    finish,
                    Math.max(
                        0,
                        (reduced ? 0 : 1250) - (performance.now() - started)
                    )
                );

                if (document.readyState === "complete") {
                    loaded();
                } else {
                    window.addEventListener("load", loaded, { once: true });
                }
            }
        }

        startPreloader();

        $$(".reveal").forEach(el => el.classList.add("visible"));

        function add(parent, selector, markup) {
            const container = $(parent);

            if (container && !container.querySelector(selector)) {
                container.insertAdjacentHTML("beforeend", markup);
            }
        }

        add(".hero-composition", ".hero-archive-fragment", `
            <figure class="hero-archive-fragment" aria-hidden="true">
                <img src="assets/images/concert.jpg" alt="">
                <span lang="ar">حفلات الزمن الجميل</span>
            </figure>

            <div class="hero-date-stamp" aria-hidden="true">
                <span>CAIRO RADIO</span>
                <strong>1934</strong>
                <span>إذاعة القاهرة</span>
            </div>

            <div class="hero-ink-circle" aria-hidden="true"></div>

            <div class="hero-star star-two" aria-hidden="true">✷</div>

            <div class="hero-paper-strip" lang="ar" aria-hidden="true">
                القاهرة — موسيقى — طرب
            </div>
        `);

        add("#collage-board", ".collage-film", `
            <div class="collage-film collage-layer" data-depth="10" aria-hidden="true">
                <img src="assets/images/young.jpg" alt="">
                <img src="assets/images/concert.jpg" alt="">
                <img src="assets/images/portrait.jpg" alt="">
            </div>

            <div class="collage-cutout-text" lang="ar" aria-hidden="true">
                <span>ليلة</span>
                <span>من</span>
                <span>العمر</span>
            </div>

            <figure class="collage-photo-extra collage-layer" data-depth="14" aria-hidden="true">
                <img src="assets/images/portrait.jpg" alt="">
                <span>أم كلثوم</span>
            </figure>

            <div class="collage-type-strip" lang="ar" aria-hidden="true">
                الفن الذي لا يموت
            </div>

            <div class="collage-tape" aria-hidden="true"></div>

            <div class="collage-star" aria-hidden="true">✷</div>
        `);

        add(".fact-section", ".fact-newsprint", `
            <div class="fact-newsprint" aria-hidden="true"></div>
            <div class="fact-record" aria-hidden="true"></div>
            <img class="fact-mic" src="assets/images/microphone.png" alt="">
        `);

        const menu = $("#menu-toggle");
        const navigation = $("#navigation");

        function closeMenu() {
            menu?.classList.remove("active");
            navigation?.classList.remove("open");
            menu?.setAttribute("aria-expanded", "false");
        }

        menu?.addEventListener("click", () => {
            const open = navigation?.classList.toggle("open");

            menu.classList.toggle("active", Boolean(open));
            menu.setAttribute("aria-expanded", String(Boolean(open)));
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") closeMenu();
        });

        document.addEventListener("click", event => {
            if (
                menu &&
                navigation &&
                !menu.contains(event.target) &&
                !navigation.contains(event.target)
            ) {
                closeMenu();
            }
        });

        const track = $("#timeline-track");
        const section = $(".timeline-section");
        const prev = $("#timeline-prev");
        const next = $("#timeline-next");
        const progressBar = $("#timeline-progress-bar");

        let stage;
        let pinned = false;
        let distance = 0;
        let offset = 0;

        function measureTimeline() {
            if (!track || !section) return;

            if (!stage) {
                stage = document.createElement("div");
                stage.className = "timeline-stage";
                section.before(stage);
                stage.append(section);
            }

            distance = Math.max(0, track.scrollWidth - track.clientWidth);

            const height = section.offsetHeight;

            pinned =
                !reduced &&
                finePointer &&
                innerWidth >= 1024 &&
                innerHeight >= 600 &&
                distance > 0 &&
                height <= innerHeight + 500;

            offset = Math.max(0, height - innerHeight);

            stage.classList.toggle("pinned", pinned);
            section.classList.toggle("scroll-timeline", pinned);

            stage.style.height = pinned
                ? height + distance + "px"
                : "";

            section.style.top = pinned
                ? -offset + "px"
                : "";

            updateTimeline();
        }

        function timelineStart() {
            return stage.getBoundingClientRect().top + scrollY + offset;
        }

        function updateTimeline() {
            if (!track) return;

            const max = Math.max(
                0,
                track.scrollWidth - track.clientWidth
            );

            if (progressBar) {
                progressBar.style.width =
                    (max ? clamp(track.scrollLeft / max) * 100 : 100) + "%";
            }

            if (prev) {
                prev.disabled = track.scrollLeft <= 2;
            }

            if (next) {
                next.disabled = track.scrollLeft >= max - 2;
            }
        }

        function moveTimeline(direction) {
            if (!track) return;

            const first = track.querySelector(".timeline-event");
            const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
            const amount = first ? first.offsetWidth + gap : 300;

            const max = Math.max(
                0,
                track.scrollWidth - track.clientWidth
            );

            const target = clamp(
                track.scrollLeft + direction * amount,
                0,
                max
            );

            if (pinned) {
                window.scrollTo({
                    top: timelineStart() + target,
                    behavior: "smooth"
                });
            } else {
                track.scrollTo({
                    left: target,
                    behavior: reduced ? "auto" : "smooth"
                });
            }
        }

        prev?.addEventListener("click", () => moveTimeline(-1));

        next?.addEventListener("click", () => moveTimeline(1));

        track?.addEventListener("scroll", updateTimeline, {
            passive: true
        });

        track?.addEventListener("keydown", event => {
            if (
                event.key === "ArrowLeft" ||
                event.key === "ArrowRight"
            ) {
                event.preventDefault();

                moveTimeline(
                    event.key === "ArrowRight" ? 1 : -1
                );
            }
        });

        const board = $("#collage-board");

        let pointer = { x: 0, y: 0 };
        let frame = 0;

        const groups = [];

        function group(selector, entries, mode = "enter") {
            const root = $(selector);

            if (!root) return;

            const items = entries.flatMap(
                ([s, x, y, scale = 1, delay = 0]) =>
                    [...root.querySelectorAll(s)].map(el => ({
                        el,
                        x,
                        y,
                        scale,
                        delay
                    }))
            );

            groups.push({ root, items, mode });
        }

        group(".hero-composition", [
            [".hero-portrait", 0, 95, 1.08],
            [".hero-arabic", 65, -90, 1.08],
            [".hero-newspaper", -35, 120],
            [".hero-record", 70, -85],
            [".hero-caption", -65, -35],
            [".hero-ticket", -40, 70],
            [".hero-archive-fragment", -65, -55],
            [".hero-date-stamp", 25, -65],
            [".hero-star", 40, 80],
            [".hero-paper-strip", 70, 25]
        ], "exit");

        group(".story-visual", [
            [".story-news-fragment", -100, -60],
            [".story-paper", 35, 75],
            [".young-photo", -85, 65, .92, .05],
            [".story-secondary", 80, -50, .95, .14],
            [".story-cutout-letter", -50, 75, .8],
            [".story-postmark", 15, -75, 1.35, .2],
            [".story-tape", -45, -20, .7, .25]
        ]);

        group("#collage-board", [
            [".collage-newspaper", -140, -45],
            [".collage-circle", 30, 80, .65],
            [".collage-film", 100, -55],
            [".collage-concert", -100, -55, .94, .06],
            [".collage-word", 70, -80, 1.2],
            [".collage-vinyl", 130, 65, .85, .1],
            [".collage-portrait", 0, 100, .93, .12],
            [".collage-orchestra", 100, 60, .92, .18],
            [".collage-photo-extra", 110, -25, .94, .15],
            [".collage-cutout-text", -80, 30, .92, .2],
            [".collage-ticket", -70, 70, .96, .18],
            [".collage-handkerchief", -70, 50],
            [".collage-type-strip", 70, -30, .92, .2],
            [".collage-star", 20, -100, .7],
            [".collage-sticker", 35, -65, 1.3, .25]
        ]);

        group(".album-display", [
            [".album-back-one", -90, 90, .95],
            [".album-back-two", 80, 60, .95, .06],
            [".album-back-three", -35, 85, .95, .08],
            [".album-cover", -35, 45, .98, .12],
            [".album-vinyl", -100, 0, .95, .2],
            [".album-price-tag", 40, -45, 1.3, .25]
        ]);

        group(".fact-section", [
            [".fact-newsprint", 90, 50],
            [".fact-record", 100, -20],
            [".fact-portrait", 100, 70, .95],
            [".fact-mic", 60, 80, .9]
        ]);

        group(".footer-collage", [
            [".footer-newspaper", -85, -45],
            [".footer-sun", 20, 55, .75],
            [".footer-giant-text", -90, -50],
            [".footer-record", 120, 35, .85],
            [".footer-portrait", 0, 100, .95, .1],
            [".footer-ticket", -60, 70, .95, .18],
            [".footer-star", 40, -70, .65, .2]
        ]);

        function draw() {
            frame = 0;

            if (
                pinned &&
                !body.classList.contains("loading")
            ) {
                track.scrollLeft = clamp(
                    scrollY - timelineStart(),
                    0,
                    distance
                );

                updateTimeline();
            }

            if (reduced) return;

            const strength = innerWidth < 701 ? .4 : 1;

            groups.forEach(({ root, items, mode }) => {
                const rect = root.getBoundingClientRect();

                const raw = mode === "exit"
                    ? clamp(-rect.top / Math.max(rect.height, 1))
                    : clamp(
                        (innerHeight * .9 - rect.top) /
                        (innerHeight * .68)
                    );

                items.forEach(({ el, x, y, scale, delay }) => {
                    const t = mode === "exit"
                        ? raw
                        : 1 - clamp((raw - delay) / (1 - delay));

                    const ease = t * t;

                    const depth = Number(el.dataset.depth || 0);

                    const px = root === board
                        ? pointer.x * depth
                        : 0;

                    const py = root === board
                        ? pointer.y * depth
                        : 0;

                    el.style.translate =
                        (x * ease * strength + px) + "px " +
                        (y * ease * strength + py) + "px";

                    el.style.scale = String(
                        1 + (scale - 1) * ease * strength
                    );
                });
            });

            $$(".paper-turn").forEach(el => {
                const rect = el.getBoundingClientRect();

                const p = clamp(
                    (innerHeight - rect.top) /
                    (innerHeight * .65)
                );

                el.style.setProperty(
                    "--turn",
                    (1 - p) * 45 + "px"
                );
            });
        }

        function schedule() {
            if (!frame) {
                frame = requestAnimationFrame(draw);
            }
        }

        if (board && finePointer && !reduced) {
            board.addEventListener("pointermove", event => {
                const rect = board.getBoundingClientRect();

                pointer.x =
                    ((event.clientX - rect.left) / rect.width - .5) * 2;

                pointer.y =
                    ((event.clientY - rect.top) / rect.height - .5) * 2;

                schedule();
            });

            board.addEventListener("pointerleave", () => {
                pointer = { x: 0, y: 0 };
                schedule();
            });
        }

        [
            ".story",
            ".collage-section",
            ".timeline-section",
            ".music-section",
            ".fact-section",
            ".site-footer"
        ].forEach(selector => {
            $(selector)?.classList.add("paper-turn");
        });

        function resize() {
            if (innerWidth > 700) {
                closeMenu();
            }

            measureTimeline();
            schedule();
        }

        window.addEventListener("scroll", schedule, {
            passive: true
        });

        window.addEventListener("resize", resize);

        window.addEventListener("load", resize, {
            once: true
        });

        if (document.fonts) {
            document.fonts.ready.then(resize);
        }

        resize();

        $$('a[href^="#"]').forEach(link => {
            link.addEventListener("click", event => {
                const id = link.getAttribute("href").slice(1);

                const target = document.getElementById(id);

                if (!target) return;

                event.preventDefault();

                closeMenu();

                (
                    target === section && stage
                        ? stage
                        : target
                ).scrollIntoView({
                    behavior: reduced ? "auto" : "smooth",
                    block: "start"
                });

                history.replaceState(null, "", "#" + id);
            });
        });

        const songs = $$(".track");
        const albumImage = $("#album-image");

        let albumTimer;

        songs.forEach(song => {
            song.addEventListener("click", () => {
                songs.forEach(item => {
                    item.classList.toggle(
                        "active",
                        item === song
                    );

                    item.setAttribute(
                        "aria-pressed",
                        String(item === song)
                    );
                });

                const {
                    album,
                    title,
                    year,
                    description
                } = song.dataset;

                const values = {
                    "#album-title": title,
                    "#album-number": String(album).padStart(3, "0"),
                    "#album-year": year,
                    "#album-description": description
                };

                Object.entries(values).forEach(([selector, value]) => {
                    const el = $(selector);

                    if (el) {
                        el.textContent = value;
                    }
                });

                if (albumImage && album) {
                    clearTimeout(albumTimer);

                    albumImage.style.opacity = ".4";

                    albumTimer = setTimeout(() => {
                        albumImage.src =
                            "assets/images/album-" + album + ".jpg";

                        albumImage.alt =
                            title + " record artwork";

                        albumImage.style.opacity = "1";
                    }, reduced ? 0 : 180);
                }
            });
        });

        const audio = $("#background-audio");
        const toggle = $("#audio-toggle");
        const status = $("#audio-status");

        if (audio && toggle) {
            audio.volume = .2;
            audio.loop = true;

            const update = () => {
                const playing = !audio.paused;

                body.classList.toggle(
                    "music-playing",
                    playing
                );

                toggle.setAttribute(
                    "aria-pressed",
                    String(playing)
                );

                toggle.setAttribute(
                    "aria-label",
                    playing
                        ? "Pause background music"
                        : "Play background music"
                );

                toggle.innerHTML =
                    '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="' +
                    (
                        playing
                            ? "M6 5h4v14H6zm8 0h4v14h-4z"
                            : "M8 5v14l11-7z"
                    ) +
                    '"></path></svg>';

                if (status) {
                    status.textContent =
                        playing ? "ON AIR" : "SOUND OFF";
                }
            };

            toggle.addEventListener("click", async () => {
                try {
                    if (audio.paused) {
                        await audio.play();
                    } else {
                        audio.pause();
                    }
                } catch {
                    if (status) {
                        status.textContent = "AUDIO UNAVAILABLE";
                    }
                }
            });

            ["play", "pause", "ended"].forEach(event => {
                audio.addEventListener(event, update);
            });

            audio.addEventListener("error", () => {
                update();

                if (status) {
                    status.textContent = "AUDIO UNAVAILABLE";
                }
            });

            update();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, {
            once: true
        });
    } else {
        init();
    }
})();
