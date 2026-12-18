"use strict";

(() => {
    const config = window.OMNIEDITOR_SITE_CONFIG || {};
    const packages = document.getElementById("packages");
    const downloadIcon = document.getElementById("package-icon").content.firstElementChild;
    const viewer = document.getElementById("viewer");
    const original = document.getElementById("original");
    const previews = Array.from(document.querySelectorAll(".gallery a"));

    // Only the isolated update rehearsal may use relative, unencrypted ZIP links.
    function releaseUrl(platform) {
        const value = config.downloads?.[platform];
        if (typeof value !== "string" || !value) return null;
        try {
            const url = new URL(value, location.href);
            const local = value.startsWith("./downloads/") && url.origin === location.origin
                && url.protocol === "http:" && url.hostname === "127.0.0.1";
            return url.protocol === "https:" || local ? url.href : null;
        } catch { return null; }
    }

    function refreshVersion() {
        const english = document.documentElement.lang === "en";
        const version = config.version || "";
        document.getElementById("version").textContent = english
            ? version.replace("精简预览版", "Compact preview") || "Choose your OS and processor"
            : version || "请选择操作系统与处理器";
        for (const note of packages.querySelectorAll('[aria-disabled="true"] small')) {
            note.textContent = english ? "Not available" : "暂未发布";
        }
    }
    for (const link of packages.querySelectorAll("[data-platform]")) {
        const platform = link.dataset.platform;
        const url = releaseUrl(platform);
        const note = document.createElement("small");
        link.append(note);
        if (!url) {
            link.setAttribute("aria-disabled", "true");
            continue;
        }
        link.href = url;
        const bytes = config.sizes?.[platform];
        note.textContent = Number.isSafeInteger(bytes) && bytes > 0
            ? (bytes / 1_048_576).toFixed(1) + " MiB" : "ZIP";
        link.append(downloadIcon.cloneNode(true));
    }
    refreshVersion();
    packages.hidden = false;

    if (config.version && /^\d+\.\d+\.\d+$/.test(config.version)) {
        const release = document.querySelector(".current-release");
        release.querySelector("a").href = "https://github.com/Wick-Zhang/omnieditor-site/releases/tag/v" + config.version;
        release.querySelector(".release-number").textContent = "OmniEditor " + config.version;
        release.hidden = false;
    }

    const preview = document.querySelector("#showcase .preview img");
    const caption = document.querySelector("figcaption span");
    const gallery = document.querySelector(".gallery");
    const enlarged = viewer.querySelector("img");
    const counter = viewer.querySelector(".viewer-controls span");
    let current = previews.findIndex(link => link.hasAttribute("aria-current"));

    function selectPreview(index) {
        current = (index + previews.length) % previews.length;
        const link = previews[current];
        for (const item of previews) item.removeAttribute("aria-current");
        link.setAttribute("aria-current", "true");
        for (const zoom of document.querySelectorAll("#showcase [data-zoom]")) zoom.href = link.href;
        preview.src = link.href;
        preview.alt = "OmniEditor · " + link.textContent;
        caption.textContent = link.dataset.description;
        original.href = enlarged.src = link.href;
        enlarged.alt = preview.alt;
        document.getElementById("viewer-title").textContent = link.textContent;
        counter.textContent = (current + 1) + " / " + previews.length;
    }

    document.addEventListener("omnieditor:language", () => {
        refreshVersion();
        selectPreview(current);
    });

    function unmodified(event) {
        return !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
    }
    previews.forEach((link, index) => {
        link.addEventListener("click", event => {
            if (!unmodified(event)) return;
            event.preventDefault();
            selectPreview(index);
        });
    });
    for (const link of document.querySelectorAll("[data-zoom]")) {
        if (!viewer.showModal) continue;
        link.setAttribute("aria-haspopup", "dialog");
        link.addEventListener("click", event => {
            if (!unmodified(event)) return;
            event.preventDefault();
            selectPreview(current);
            viewer.showModal();
        });
    }
    const frame = document.querySelector("#showcase .preview-frame");
    if (frame) {
        for (const button of frame.querySelectorAll("[data-step]")) {
            button.hidden = false;
            button.addEventListener("click", () => selectPreview(current + Number(button.dataset.step)));
        }
    }
    for (const region of [gallery, viewer, frame].filter(Boolean)) {
        region.addEventListener("keydown", event => {
            if (!unmodified(event) || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            selectPreview(current + (event.key === "ArrowRight" ? 1 : -1));
            if (region === gallery) previews[current].focus();
        });
    }
    const [previous, next] = viewer.querySelectorAll(".viewer-controls button");
    previous.addEventListener("click", () => selectPreview(current - 1));
    next.addEventListener("click", () => selectPreview(current + 1));
    viewer.querySelector(".dialog-head button").addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", event => {
        if (event.target !== viewer) return;
        const bounds = viewer.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right
            || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
    });

    const install = document.getElementById("install");
    if (location.hash === "#install") install.open = true;
})();
