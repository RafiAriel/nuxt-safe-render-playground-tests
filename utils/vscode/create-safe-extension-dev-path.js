const fs = require("fs");
const os = require("os");
const path = require("path");

function createSafeExtensionDevPath({ extensionRoot }) {
  const safeExtensionDevPath = path.join(
    os.tmpdir(),
    `nuxt-safe-render-extension-dev-${process.pid}`,
  );

  removeSafeExtensionDevPath(safeExtensionDevPath);

  if (process.platform === "win32") {
    fs.symlinkSync(extensionRoot, safeExtensionDevPath, "junction");
  } else {
    fs.symlinkSync(extensionRoot, safeExtensionDevPath, "dir");
  }

  return safeExtensionDevPath;
}

function removeSafeExtensionDevPath(safeExtensionDevPath) {
  if (!safeExtensionDevPath || !fs.existsSync(safeExtensionDevPath)) {
    return;
  }

  fs.rmSync(safeExtensionDevPath, {
    recursive: true,
    force: true,
  });
}

module.exports = {
  createSafeExtensionDevPath,
  removeSafeExtensionDevPath,
};
