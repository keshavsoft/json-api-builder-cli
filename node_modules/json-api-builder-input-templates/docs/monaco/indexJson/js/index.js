import MonacoEditor from "../../shared/MonacoEditor.js";
import { JSONPath } from "https://cdn.jsdelivr.net/npm/jsonpath-plus@10.3.0/+esm";
import getSuggestions from "./suggestions.js";

const bundleUrl = "../../json/v1/index.json";

const start = async () => {
    const response = await fetch(bundleUrl);
    if (!response.ok) {
        throw new Error(`Failed to load ${bundleUrl}: ${response.status}`);
    }
    const indexJson = await response.json();

    const inputEl = document.getElementById("jsonPathInputId");
    const listEl = document.getElementById("jsonPathSuggestionsId");
    const showBtn = document.getElementById("queryJsonPathButtonId");
    const copyBtn = document.getElementById("copyResultButtonId");
    const selectedPathEl = document.getElementById("selectedPathId");
    const matchCountEl = document.getElementById("matchCountId");

    const requestedPath = new URLSearchParams(window.location.search).get("jsonPath");
    if (requestedPath) inputEl.value = requestedPath;

    const fullJsonEditor = await new MonacoEditor({
        elementId: "fullJsonEditorId",
        language: "json",
        value: JSON.stringify(indexJson, null, 2)
    }).initialize();

    const resultJsonEditor = await new MonacoEditor({
        elementId: "resultJsonEditorId",
        language: "json",
        value: ""
    }).initialize();

    let activeIndex = -1;
    let currentSuggestions = [];

    const setMatchBadge = (text, tone = "light") => {
        matchCountEl.textContent = text;
        matchCountEl.className = `badge rounded-pill border match-count-badge text-bg-${tone}`;
    };

    const closeSuggestions = () => {
        activeIndex = -1;
        currentSuggestions = [];
        listEl.hidden = true;
        listEl.replaceChildren();
        inputEl.setAttribute("aria-expanded", "false");
        inputEl.removeAttribute("aria-activedescendant");
    };

    const highlightOption = (nextIndex) => {
        if (currentSuggestions.length === 0) return;
        const options = Array.from(listEl.querySelectorAll(".jsonpath-option"));
        activeIndex = (nextIndex + options.length) % options.length;
        options.forEach((opt, idx) => {
            const isActive = idx === activeIndex;
            opt.classList.toggle("is-active", isActive);
            opt.setAttribute("aria-selected", String(isActive));
            if (isActive) {
                inputEl.setAttribute("aria-activedescendant", opt.id);
                opt.scrollIntoView({ block: "nearest" });
            }
        });
    };

    const renderSuggestions = (items) => {
        currentSuggestions = items;
        activeIndex = -1;
        listEl.replaceChildren();

        if (items.length === 0) {
            closeSuggestions();
            return;
        }

        const fragment = document.createDocumentFragment();
        items.forEach((item, idx) => {
            const li = document.createElement("li");
            li.id = `jsonPathOption-${idx}`;
            li.className = "jsonpath-option";
            li.setAttribute("role", "option");
            li.setAttribute("aria-selected", "false");
            li.dataset.path = item.path;

            const label = document.createElement("span");
            label.className = "jsonpath-option-label";
            label.textContent = item.label;

            const hint = document.createElement("span");
            hint.className = "jsonpath-option-hint";
            hint.textContent = item.hint;

            li.append(label, hint);
            fragment.append(li);
        });

        listEl.append(fragment);
        listEl.hidden = false;
        inputEl.setAttribute("aria-expanded", "true");
        inputEl.removeAttribute("aria-activedescendant");
    };

    const updateSuggestions = () => {
        try {
            const parsed = JSON.parse(fullJsonEditor.getValue());
            renderSuggestions(getSuggestions(parsed, inputEl.value));
        } catch {
            closeSuggestions();
        }
    };

    const runQuery = ({ strict = true } = {}) => {
        const jsonPath = inputEl.value.trim();
        if (!jsonPath) {
            setMatchBadge("enter path", "light");
            return;
        }

        let parsed;
        try {
            parsed = JSON.parse(fullJsonEditor.getValue());
        } catch (err) {
            setMatchBadge("invalid json", "danger");
            if (strict) resultJsonEditor.setValue(`Invalid JSON:\n${err.message}`);
            return;
        }

        if (jsonPath.endsWith(".") || jsonPath.endsWith("[")) {
            setMatchBadge("choose key", "light");
            return;
        }

        try {
            const matches = JSONPath({ path: jsonPath, json: parsed });
            const output = matches.length === 1 ? matches[0] : matches;
            resultJsonEditor.setValue(JSON.stringify(output, null, 2));
            selectedPathEl.textContent = jsonPath;

            if (matches.length === 0) setMatchBadge("0 matches", "warning");
            else if (matches.length === 1) setMatchBadge("1 match", "success");
            else setMatchBadge(`${matches.length} matches`, "primary");
        } catch (err) {
            setMatchBadge("invalid path", "danger");
            if (strict) resultJsonEditor.setValue(`Invalid JSONPath:\n${err.message}`);
        }
    };

    const applySuggestion = (path) => {
        if (!path) return;
        inputEl.value = path;
        runQuery({ strict: false });
        updateSuggestions();
        inputEl.focus();
    };

    inputEl.addEventListener("focusin", updateSuggestions);
    inputEl.addEventListener("input", () => {
        updateSuggestions();
        runQuery({ strict: false });
    });
    inputEl.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            if (currentSuggestions.length === 0) updateSuggestions();
            highlightOption(activeIndex + 1);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            if (currentSuggestions.length === 0) updateSuggestions();
            highlightOption(activeIndex <= 0 ? currentSuggestions.length - 1 : activeIndex - 1);
        } else if (event.key === "Enter") {
            event.preventDefault();
            if (activeIndex >= 0 && currentSuggestions[activeIndex]) {
                applySuggestion(currentSuggestions[activeIndex].path);
                return;
            }
            runQuery({ strict: true });
            closeSuggestions();
        } else if (event.key === "Tab" && currentSuggestions.length > 0 && activeIndex >= 0) {
            event.preventDefault();
            applySuggestion(currentSuggestions[activeIndex].path);
        } else if (event.key === "Escape") {
            closeSuggestions();
        }
    });

    listEl.addEventListener("click", (event) => {
        const option = event.target.closest(".jsonpath-option");
        if (option) applySuggestion(option.dataset.path);
    });

    document.addEventListener("pointerdown", (event) => {
        if (!event.target.closest(".jsonpath-combobox")) closeSuggestions();
    });

    showBtn.addEventListener("click", () => {
        runQuery({ strict: true });
        closeSuggestions();
    });

    copyBtn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(resultJsonEditor.getValue());
        const prev = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        window.setTimeout(() => { copyBtn.textContent = prev; }, 1200);
    });

    runQuery({ strict: true });
    closeSuggestions();
};

start().catch((err) => {
    console.error(err);
});
