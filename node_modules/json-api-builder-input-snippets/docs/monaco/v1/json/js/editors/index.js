import leftEditor from "./left/index.js";
import rightEditor from "./right/index.js";

const startFunc = async ({ indexJson }) => {
    const [fullJson, resultJson] = await Promise.all([
        leftEditor(indexJson),
        rightEditor({})
    ]);

    return {
        fullJson: {
            instance: fullJson,
            get: () => fullJson.getValue(),
            set: (val) => fullJson.setValue(val)
        },
        resultJson: {
            instance: resultJson,
            get: () => resultJson.getValue(),
            set: (val) => resultJson.setValue(val)
        }
    };
};

export default startFunc;
