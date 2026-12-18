"use strict";
(() => {
    const storageKey = "omnieditor-site-language";
    const group = document.querySelector(".languages");
    const buttons = group.querySelectorAll("button");
    const meta = document.querySelector('meta[name="description"]');
    const title = document.title;
    const description = meta.content;

    // Keep text and attribute references so switching languages preserves focus
    // and the open FAQ items, screenshot selection and download links.
    const changes = [];
    for (const [key, attribute] of [["en", null], ["en-label", "aria-label"],
            ["en-description", "data-description"], ["en-href", "href"]]) {
        for (const node of document.querySelectorAll("[data-" + key + "]")) {
            const zh = attribute ? node.getAttribute(attribute) : node.textContent;
            const en = node.getAttribute("data-" + key);
            changes.push(english => {
                if (attribute) node.setAttribute(attribute, english ? en : zh);
                else node.textContent = english ? en : zh;
            });
        }
    }

    function switchLanguage(lang) {
        const english = lang === "en";
        document.documentElement.lang = lang;
        document.title = english ? "OmniEditor · Large file editor" : title;
        meta.content = english ? "Edit large files, long sequences and compressed text locally or over SSH. Download OmniEditor for Windows, macOS or Linux." : description;
        for (const change of changes) change(english);
        buttons.forEach(button => button.setAttribute("aria-pressed", String(button.lang === lang)));
        document.dispatchEvent(new Event("omnieditor:language"));
    }
    buttons.forEach(button => button.addEventListener("click", () => {
        switchLanguage(button.lang);
        try { localStorage.setItem(storageKey, button.lang); } catch { /* Private browsing. */ }
    }));
    let initial = "zh-CN";
    try { if (localStorage.getItem(storageKey) === "en") initial = "en"; } catch { /* Private browsing. */ }
    switchLanguage(initial);
    group.hidden = false;
})();
