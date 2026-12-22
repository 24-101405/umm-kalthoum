
document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const preloader = document.getElementById("preloader");
const loadingBar = document.getElementById("loading-bar");
const loadingNumber = document.getElementById("loading-number");
const standaloneLoader = document.body.classList.contains("preloader-standalone");

if (preloader && loadingBar && loadingNumber) {
    let progress = 0;
    let completed = false;

    const updateProgress = value => {
        progress = value;
        loadingBar.style.width = `${value}%`;
        loadingNumber.textContent = `${String(Math.floor(value)).padStart(2, "0")}%`;
    };

    const progressTimer = setInterval(() => {
        if (progress < 90) {
            updateProgress(Math.min(90, progress + Math.random() * 8));
        }
    }, 100);

    const finishLoading = () => {
        if (completed) return;

        completed = true;
        clearInterval(progressTimer);
        updateProgress(100);

        setTimeout(() => {
            if (standaloneLoader) {
                loadingNumber.textContent = "READY";
                return;
            }

            preloader.classList.add("finished");
            preloader.setAttribute("aria-hidden", "true");
            document.body.classList.remove("loading");
            document.body.classList.add("ready");
        }, reducedMotion ? 0 : 350);
    };

    if (standaloneLoader) {
        setTimeout(finishLoading, 2300);
    } else {
        const pageLoaded = new Promise(resolve => {
            if (document.readyState === "complete") {
                resolve();
            } else {
                window.addEventListener("load", resolve, { once: true });
            }
        });

        const minimumDuration = new Promise(resolve => {
            setTimeout(resolve, reducedMotion ? 0 : 1500);
        });

        Promise.all([pageLoaded, minimumDuration]).then(finishLoading);
    }
} else {
    document.body.classList.remove("loading");
    document.body.classList.add("ready");
}

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });
} else {
    revealElements.forEach(element => {
        element.classList.add("visible");
    });
}

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
    const closeMenu = () => {
        menuToggle.classList.remove("active");
        navigation.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    };

    menuToggle.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("open");

        menuToggle.classList.toggle("active", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", event => {
        if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 700) {
            closeMenu();
        }
    });
}

const collageBoard = document.getElementById("collage-board");

if (collageBoard && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const layers = collageBoard.querySelectorAll(".collage-layer");

    collageBoard.addEventListener("pointermove", event => {
        const bounds = collageBoard.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;

        layers.forEach(layer => {
            const depth = Number(layer.dataset.depth) || 10;

            layer.style.transform = `translate(${x * depth * 2}px, ${y * depth * 2}px)`;
        });
    });

    collageBoard.addEventListener("pointerleave", () => {
        layers.forEach(layer => {
            layer.style.transform = "translate(0, 0)";
        });
    });
}

const timelineTrack = document.getElementById("timeline-track");
const timelinePrev = document.getElementById("timeline-prev");
const timelineNext = document.getElementById("timeline-next");
const timelineProgress = document.getElementById("timeline-progress-bar");

if (timelineTrack && timelinePrev && timelineNext && timelineProgress) {
    const getScrollAmount = () => {
        const event = timelineTrack.querySelector(".timeline-event");
        const styles = getComputedStyle(timelineTrack);
        const gap = parseFloat(styles.columnGap || styles.gap) || 0;
        
        return event ? event.getBoundingClientRect().width + gap : 300;
    };

    const updateTimeline = () => {
        const maxScroll = timelineTrack.scrollWidth - timelineTrack.clientWidth;
        const progress = maxScroll > 0 ? timelineTrack.scrollLeft / maxScroll * 100 : 100;

        timelineProgress.style.width = `${Math.max(0, Math.min(100, progress))}%`;

        timelinePrev.disabled = timelineTrack.scrollLeft <= 2;
        timelineNext.disabled = timelineTrack.scrollLeft >= maxScroll - 2;
    };

    timelinePrev.addEventListener("click", () => {
        timelineTrack.scrollBy({
            left: -getScrollAmount(),
            behavior: reducedMotion ? "auto" : "smooth"
        });
    });

    timelineNext.addEventListener("click", () => {
        timelineTrack.scrollBy({
            left: getScrollAmount(),
            behavior: reducedMotion ? "auto" : "smooth"
        });
    });

    timelineTrack.addEventListener("scroll", updateTimeline, {
        passive: true
    });

    window.addEventListener("resize", updateTimeline);

    updateTimeline();
}

const tracks = document.querySelectorAll(".track");
const albumImage = document.getElementById("album-image");
const albumTitle = document.getElementById("album-title");
const albumNumber = document.getElementById("album-number");
const albumYear = document.getElementById("album-year");
const albumDescription = document.getElementById("album-description");

let albumTimer;

tracks.forEach(track => {
    track.addEventListener("click", () => {
        tracks.forEach(item => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        track.classList.add("active");
        track.setAttribute("aria-pressed", "true");

        const { album, title, year, description } = track.dataset;

        clearTimeout(albumTimer);

        if (albumImage) {
            albumImage.style.opacity = "0";

            albumTimer = setTimeout(() => {
                albumImage.src = `assets/images/album-${album}.jpg`;
                albumImage.alt = `${title} record artwork`;
                albumImage.style.opacity = "1";
            }, reducedMotion ? 0 : 250);
        }

        if (albumTitle) albumTitle.textContent = title;
        if (albumNumber) albumNumber.textContent = album.padStart(3, "0");
        if (albumYear) albumYear.textContent = year;
        if (albumDescription) albumDescription.textContent = description;
    });
});

const audio = document.getElementById("background-audio");
const audioToggle = document.getElementById("audio-toggle");
const audioStatus = document.getElementById("audio-status");

const playIcon = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"></path></svg>`;

const pauseIcon = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"></path></svg>`;

if (audio && audioToggle && audioStatus) {
    audio.volume = 0.2;

    const updateAudio = () => {
        const playing = !audio.paused;

        document.body.classList.toggle("music-playing", playing);

        audioToggle.innerHTML = playing ? pauseIcon : playIcon;

        audioToggle.setAttribute(
            "aria-label",
            playing ? "Pause background music" : "Play background music"
        );

        audioToggle.setAttribute("aria-pressed", String(playing));

        audioStatus.textContent = playing ? "ON AIR" : "SOUND OFF";
    };

    audioToggle.addEventListener("click", async () => {
        if (audio.paused) {
            try {
                await audio.play();
            } catch {
                audioStatus.textContent = "AUDIO UNAVAILABLE";
            }
        } else {
            audio.pause();
        }
    });

    audio.addEventListener("play", updateAudio);
    audio.addEventListener("pause", updateAudio);
    audio.addEventListener("ended", updateAudio);

    audio.addEventListener("error", () => {
        document.body.classList.remove("music-playing");
        audioToggle.innerHTML = playIcon;
        audioToggle.setAttribute("aria-pressed", "false");
        audioToggle.setAttribute("aria-label", "Play background music");
        audioStatus.textContent = "AUDIO UNAVAILABLE";
    });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const targetId = link.getAttribute("href");

        if (targetId === "#") return;

        const target = document.getElementById(targetId.slice(1));

        if (target) {
            event.preventDefault();

            target.scrollIntoView({
                behavior: reducedMotion ? "auto" : "smooth",
                block: "start"
            });

            history.replaceState(null, "", targetId);
        }
    });
});
