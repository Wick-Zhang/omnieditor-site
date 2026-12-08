"use strict";

(() => {
    const byId = (id) => document.getElementById(id);
    const tabList = byId("screenshot-tabs");
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));

    function selectScreenshot(selected) {
        for (const tab of tabs) {
            const active = tab === selected;
            tab.setAttribute("aria-selected", String(active));
            tab.tabIndex = active ? 0 : -1;
            byId(tab.getAttribute("aria-controls")).hidden = !active;
        }
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => selectScreenshot(tab));
        tab.addEventListener("keydown", (event) => {
            let target;
            switch (event.key) {
                case "ArrowRight": target = (index + 1) % tabs.length; break;
                case "ArrowLeft": target = (index + tabs.length - 1) % tabs.length; break;
                case "Home": target = 0; break;
                case "End": target = tabs.length - 1; break;
                default: return;
            }
            event.preventDefault();
            selectScreenshot(tabs[target]);
            tabs[target].focus();
        });
    });
    selectScreenshot(tabs[0]);
    tabList.hidden = false;

    function setTheme(theme) {
        const light = theme === "light";
        document.documentElement.dataset.theme = light ? "light" : "dark";
        byId("theme-toggle").setAttribute("aria-label", light ? "切换为深色主题" : "切换为浅色主题");
        document.querySelector('meta[name="theme-color"]').content = light ? "#f6f5f1" : "#1b1d20";
        try { localStorage.setItem("omnieditor-site-theme", light ? "light" : "dark"); } catch { /* file:// and private modes can deny storage. */ }
    }
    byId("theme-toggle").addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
    try { setTheme(localStorage.getItem("omnieditor-site-theme") === "light" ? "light" : "dark"); } catch { setTheme("dark"); }

    const config = window.OMNIEDITOR_SITE_CONFIG || {};
    const selector = byId("platform-select");
    const releaseButton = byId("release-button");
    // Keep an explicit platform choice: browser user agents do not reliably reveal CPU architecture.

    function selectedReleaseUrl() {
        const value = config.downloads && config.downloads[selector.value];
        if (typeof value !== "string" || !value) return null;
        try {
            const url = new URL(value, window.location.href);
            const local = value.startsWith("./downloads/") && url.origin === window.location.origin
                && url.protocol === "http:" && url.hostname === "127.0.0.1";
            return url.protocol === "https:" || local ? url.href : null;
        } catch { return null; }
    }
    function updateReleaseState() {
        const url = selectedReleaseUrl();
        releaseButton.href = url || "#release-dialog";
        byId("release-button-label").textContent = url ? "下载 OmniEditor" : "查看发布状态";
        const bytes = config.sizes?.[selector.value];
        const size = Number.isSafeInteger(bytes) && bytes > 0 ? (bytes / 1000000).toFixed(1) + " MB" : "";
        byId("release-note").textContent = url
            ? [config.version, selector.selectedOptions[0].textContent, size].filter(Boolean).join(" · ")
            : "该平台的下载地址尚未发布。";
    }
    selector.addEventListener("change", updateReleaseState);
    const dialog = byId("release-dialog");
    releaseButton.addEventListener("click", (event) => {
        if (selectedReleaseUrl()) return;
        event.preventDefault();
        byId("dialog-platform").textContent = selector.selectedOptions[0].textContent;
        dialog.showModal();
    });
    dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    updateReleaseState();
})();
