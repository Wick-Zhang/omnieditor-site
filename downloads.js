"use strict";
(() => {
    const panel = document.getElementById("download-list");
    const packages = panel.querySelectorAll("[data-platform]");
    let anchor;
    function close(restoreFocus = false) {
        if (!anchor) return;
        const previous = anchor;
        anchor = null;
        panel.hidden = true;
        previous.setAttribute("aria-expanded", "false");
        if (restoreFocus) previous.focus({preventScroll: true});
    }
    function position() {
        if (!anchor) return;
        const box = anchor.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return close();
        const group = anchor.closest(".platforms")?.getBoundingClientRect();
        if (group) panel.style.maxWidth = group.width + "px";
        const start = group ? box.left + (box.width - panel.offsetWidth) / 2 : box.left;
        const min = group?.left ?? 12;
        const max = (group?.right ?? document.documentElement.clientWidth - 12) - panel.offsetWidth;
        const left = Math.max(min, Math.min(start, max));
        const below = innerHeight - box.bottom - 18;
        const above = box.top - 18;
        const flip = panel.scrollHeight + 2 > below && above > below;
        panel.style.maxHeight = (flip ? above : below) + "px";
        panel.style.left = left + "px";
        panel.style.top = (flip ? box.top - 8 - panel.offsetHeight : box.bottom + 8) + "px";
    }
    function open(link) {
        close();
        anchor = link;
        const system = link.dataset.downloads;
        for (const item of packages) {
            const platform = item.dataset.platform.split("-")[0];
            item.closest("li").hidden = platform !== system;
        }
        panel.hidden = false;
        panel.scrollTop = 0;
        link.setAttribute("aria-expanded", "true");
        position();
        panel.querySelector("li:not([hidden]) a[href]")?.focus({preventScroll: true});
    }
    for (const link of document.querySelectorAll("[data-downloads]")) {
        link.setAttribute("aria-controls", panel.id);
        link.setAttribute("aria-expanded","false");
        link.addEventListener("click", event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (link === anchor) close(true);
            else open(link);
        });
        link.addEventListener("keydown", event => {
            if (event.key === "ArrowDown" || event.key === " ") {
                event.preventDefault();
                open(link);
            }
        });
    }
    const buttons = document.querySelector(".platforms");
    if (buttons) buttons.hidden = false;
    panel.addEventListener("click", event => {
        if (event.target.closest("a[href]")) close(true);
    });
    panel.addEventListener("keydown", event => {
        if (!["ArrowDown","ArrowUp","Home","End"].includes(event.key)) return;
        event.preventDefault();
        const links = [...panel.querySelectorAll("li:not([hidden]) a[href]")];
        const index = links.indexOf(document.activeElement);
        const next = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1
            : (index + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
        links[next]?.focus();
    });
    for (const type of ["pointerdown","focusin"]) {
        document.addEventListener(type, event => {
            if (anchor && !anchor.contains(event.target) && !panel.contains(event.target)) close();
        });
    }
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") close(true);
    });
    window.addEventListener("scroll",position,{passive:true});
    window.addEventListener("resize",position);
})();
