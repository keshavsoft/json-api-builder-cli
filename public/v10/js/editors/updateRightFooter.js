export function updateRightFooter({ fileName, content, language }) {
    const fileEl = document.getElementById("rightFooterFileId");
    const metaEl = document.getElementById("rightFooterMetaId");
    const lineCount = content ? content.split(/\r?\n/).length : 0;
    const lineLabel = lineCount === 1 ? "line" : "lines";

    if (fileEl) fileEl.textContent = fileName;
    if (metaEl) metaEl.textContent = `${lineCount} ${lineLabel} · ${language}`;
}
