import MonacoEditor from "../../../monaco/MonacoEditor.js";

const startFunc = async ({ treeJson }) => {
    const editor = new MonacoEditor({
        elementId: "treeEditorId",
        language: "json",
        value: JSON.stringify(treeJson, null, 2),
        theme: "vs",
        options: {
            readOnly: false,
            fontSize: 13
        }
    });

    await editor.initialize();
    return editor;
};

export default startFunc;
