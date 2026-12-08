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
        const available = Boolean(selectedReleaseUrl());
        byId("release-button-label").textContent = available ? "下载 OmniEditor" : "查看发布状态";
        byId("release-note").textContent = available ? (config.version ? "版本 " + config.version + " · " : "") + selector.selectedOptions[0].textContent : "OmniEditor 桌面安装包暂未公开下载。";
    }
    selector.addEventListener("change", updateReleaseState);
    const dialog = byId("release-dialog");
    byId("release-button").addEventListener("click", () => {
        const url = selectedReleaseUrl();
        if (url) {
            window.open(url, "_blank", "noopener,noreferrer");
            return;
        }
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
