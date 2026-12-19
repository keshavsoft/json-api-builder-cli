import MonacoEditor from "../../../monaco/MonacoEditor.js";

const startFunc = async (initialResult = {}) => {
    const editor = new MonacoEditor({
        elementId: "resultJsonEditorId",
        language: "json",
        value: JSON.stringify(initialResult, null, 2)
    });

    return editor.initialize();
};

export default startFunc;
