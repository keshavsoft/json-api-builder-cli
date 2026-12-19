import createTreeEditor from "./tree/index.js";

const startFunc = async ({ treeJson }) => {
    const treeEditor = await createTreeEditor({ treeJson });
    return {
        tree: treeEditor
    };
};

export default startFunc;
