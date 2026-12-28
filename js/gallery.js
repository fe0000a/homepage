const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const viewer = document.getElementById("viewer");
const viewerMedia = viewer.querySelector(".media");
const viewerCaption = viewer.querySelector("p");
const reversedWorks = [...works].reverse(); // 元の works を変更せずに逆順化
let shown = reversedWorks;
let current = 0;

const isVideo = work => /\.(mp4|webm)$/i.test(work.file);

function createMedia(work, large) {
    const video = isVideo(work);
    const useThumb = video && !large && Boolean(work.thumb); // 一覧でサムネイル指定がある動画
    const el = document.createElement(video && !useThumb ? "video" : "img");
    const src = `image/gallery/${useThumb ? work.thumb : work.file}`;

    if (video && !useThumb) {
        el.src = large ? src : src + "#t=0.1";
        el.preload = "metadata";
        el.playsInline = true;
        el.muted = !large;
        el.controls = large;
        el.setAttribute("aria-label", work.title);
    } else {
        el.src = src;
        el.alt = work.title;
        if (!large) el.loading = "lazy";
    }
    return el;
}

function render(tag) {
    shown = tag ? reversedWorks.filter(w => w.tags.includes(tag)) : reversedWorks;
    grid.replaceChildren(...shown.map((work, i) => {
        const button = document.createElement("button");
        button.className = "work";
        button.style.animationDelay = `${i * 60}ms`;
        button.append(createMedia(work, false));
        if (isVideo(work)) button.classList.add("is-video");
        button.setAttribute("aria-label", work.title);
        button.addEventListener("click", () => {
            show(i);
            viewer.showModal();
        });
        return button;
    }));
}

function show(i) {
    current = (i + shown.length) % shown.length;
    const work = shown[current];
    const media = createMedia(work, true);
    viewerMedia.replaceChildren(media);
    viewerCaption.textContent = `${work.title} ${work.tags.map(t => "#" + t).join(" ")}`;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        media.animate([{ opacity: 0 }, { opacity: 1 }], 300);
    }
}

const tags = [...new Set(reversedWorks.flatMap(w => w.tags))];
["", ...tags].forEach(tag => {
    const button = document.createElement("button");
    button.textContent = tag ? "#" + tag : "すべて";
    button.setAttribute("aria-pressed", String(tag === ""));
    button.addEventListener("click", () => {
        for (const b of filters.children) b.setAttribute("aria-pressed", String(b === button));
        render(tag);
    });
    filters.append(button);
});

document.getElementById("prev").addEventListener("click", () => show(current - 1));
document.getElementById("next").addEventListener("click", () => show(current + 1));
document.getElementById("close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener("keydown", e => {
    if (e.target.tagName === "VIDEO") return;
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
});

viewer.addEventListener("close", () => viewerMedia.replaceChildren());

render("");
