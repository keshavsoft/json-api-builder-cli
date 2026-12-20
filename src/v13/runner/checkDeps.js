import fs from "node:fs";
import path from "node:path";

/**
 * Checks whether node_modules exists and whether all dependencies declared in package.json are installed.
 */
export function checkDeps({ rootDir }) {
    const pkgPath = path.join(rootDir, "package.json");
    if (!fs.existsSync(pkgPath)) {
        return {
            ok: false,
            hasPackageJson: false,
            hasNodeModules: false,
            total: 0,
            installed: [],
            missing: [],
            message: "No package.json found in project root."
        };
    }

    let pkg;
    try {
        pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    } catch (err) {
        return {
            ok: false,
            hasPackageJson: true,
            hasNodeModules: fs.existsSync(path.join(rootDir, "node_modules")),
            total: 0,
            installed: [],
            missing: [],
            message: `Invalid package.json: ${err.message}`
        };
    }

    const deps = Object.keys({
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {})
    });
    const nodeModulesDir = path.join(rootDir, "node_modules");
    const hasNodeModules = fs.existsSync(nodeModulesDir);

    const installed = [];
    const missing = [];

    for (const dep of deps) {
        const depPkgPath = path.join(nodeModulesDir, dep, "package.json");
        if (fs.existsSync(depPkgPath)) {
            installed.push(dep);
        } else {
            missing.push(dep);
        }
    }

    return {
        ok: hasNodeModules && missing.length === 0,
        hasPackageJson: true,
        hasNodeModules,
        total: deps.length,
        installed,
        missing
    };
}
