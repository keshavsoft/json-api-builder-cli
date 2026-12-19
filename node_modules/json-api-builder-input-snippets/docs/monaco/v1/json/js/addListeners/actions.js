import { JSONPath } from "https://cdn.jsdelivr.net/npm/jsonpath-plus@10.3.0/+esm";
import getSuggestions from "./suggestions.js";

let context = {};
let activeIndex = -1;
let currentSuggestions = [];

const getInputEl = () => document.getElementById("jsonPathInputId");
const getListEl = () => document.getElementById("jsonPathSuggestionsId");
const getMatchCountEl = () => document.getElementById("matchCountId");
const getSelectedPathEl = () => document.getElementById("selectedPathId");

const copyWithFeedback = async (text, targetEl) => {
    await navigator.clipboard.writeText(text);
    const originalText = targetEl.textContent;
    targetEl.textContent = "Copied!";
    window.setTimeout(() => { targetEl.textContent = originalText; }, 1200);
};

const parseFullJson = () => JSON.parse(context.editors.fullJson.get());

const setMatchBadge = (text, tone = "light") => {
    const badge = getMatchCountEl();
    if (!badge) return;
    badge.textContent = text;
    badge.className = `badge rounded-pill border match-count-badge text-bg-${tone}`;
};

const closeSuggestions = () => {
    const input = getInputEl();
    const list = getListEl();
    activeIndex = -1;
    currentSuggestions = [];
    if (list) {
        list.hidden = true;
        list.replaceChildren();
    }
    if (input) {
        input.setAttribute("aria-expanded", "false");
        input.removeAttribute("aria-activedescendant");
    }
};

const highlightOption = (nextIndex) => {
    const input = getInputEl();
    const list = getListEl();
    if (!list || currentSuggestions.length === 0) return;

    const options = Array.from(list.querySelectorAll(".jsonpath-option"));
    activeIndex = (nextIndex + options.length) % options.length;

    options.forEach((opt, idx) => {
        const isActive = idx === activeIndex;
        opt.classList.toggle("is-active", isActive);
        opt.setAttribute("aria-selected", String(isActive));
        if (isActive) {
            input?.setAttribute("aria-activedescendant", opt.id);
            opt.scrollIntoView({ block: "nearest" });
        }
    });
};

const renderSuggestions = (items) => {
    const input = getInputEl();
    const list = getListEl();
    if (!input || !list) return;

    currentSuggestions = items;
    activeIndex = -1;
    list.replaceChildren();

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

    list.append(fragment);
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    input.removeAttribute("aria-activedescendant");
};

const updateSuggestions = () => {
    const input = getInputEl();
    if (!input) return;

    try {
        renderSuggestions(getSuggestions(parseFullJson(), input.value));
    } catch {
        closeSuggestions();
    }
};

const runQuery = ({ strict = true } = {}) => {
    const input = getInputEl();
    if (!input) return;

    const jsonPath = input.value.trim();
    if (!jsonPath) {
        setMatchBadge("enter path", "light");
        return;
    }

    let fullJson;
    try {
        fullJson = parseFullJson();
    } catch (err) {
        setMatchBadge("invalid json", "danger");
        if (strict) context.editors.resultJson.set(`Invalid JSON:\n${err.message}`);
        return;
    }

    if (jsonPath.endsWith(".") || jsonPath.endsWith("[")) {
        setMatchBadge("choose key", "light");
        return;
    }

    try {
        const matches = JSONPath({ path: jsonPath, json: fullJson });
        const output = matches.length === 1 ? matches[0] : matches;
        context.editors.resultJson.set(JSON.stringify(output, null, 2));
        getSelectedPathEl().textContent = jsonPath;

        if (matches.length === 0) setMatchBadge("0 matches", "warning");
        else if (matches.length === 1) setMatchBadge("1 match", "success");
        else setMatchBadge(`${matches.length} matches`, "primary");
    } catch (err) {
        setMatchBadge("invalid path", "danger");
        if (strict) context.editors.resultJson.set(`Invalid JSONPath:\n${err.message}`);
    }
};

const applySuggestionPath = (path) => {
    const input = getInputEl();
    if (!input || !path) return;
    input.value = path;
    runQuery({ strict: false });
    updateSuggestions();
    input.focus();
};

export const actions = {
    setContext: (nextContext) => {
        context = nextContext;
    },

    queryJsonPathAction: () => {
        runQuery({ strict: true });
        closeSuggestions();
    },

    copyResultAction: (_event, matchElement) => {
        copyWithFeedback(context.editors.resultJson.get(), matchElement);
    },

    jsonPathFocusAction: () => {
        updateSuggestions();
    },

    jsonPathInputAction: () => {
        updateSuggestions();
        runQuery({ strict: false });
    },

    jsonPathKeydownAction: (event) => {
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
                applySuggestionPath(currentSuggestions[activeIndex].path);
                return;
            }
            runQuery({ strict: true });
            closeSuggestions();
        } else if (event.key === "Tab" && currentSuggestions.length > 0 && activeIndex >= 0) {
            event.preventDefault();
            applySuggestionPath(currentSuggestions[activeIndex].path);
        } else if (event.key === "Escape") {
            closeSuggestions();
        }
    },

    selectSuggestionAction: (_event, matchElement) => {
        applySuggestionPath(matchElement.dataset.path);
    },

    handleDocumentPointerDownAction: (event) => {
        if (!event.target?.closest?.(".jsonpath-combobox")) {
            closeSuggestions();
        }
    }
};

export default actions;
