"use strict";

// File previews need an explicit index filename for directory links.
if (location.protocol === "file:") {
    document.addEventListener("DOMContentLoaded", () => {
        for (const link of document.querySelectorAll("a[data-directory]")) {
            const target = new URL(link.href);
            target.pathname += "index.html";
            link.href = target.href;
        }
    });
}
