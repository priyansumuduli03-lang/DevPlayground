import { useEffect, useState } from "react";

const STORAGE_KEY = "devplayground-project";

// DEFAULT PROJECT FILES

const initialFiles = {
  "/App.js": `import React from "react";

function App() {
  console.log("Hello from DevPlayground!");

  return (
    <div className="app">
      <h1>Hello, Developer! 🚀</h1>
      <p>Welcome to DevPlayground.</p>

      <button onClick={() => alert("Hello World!")}>
        Click Me
      </button>
    </div>
  );
}

export default App;`,

  "/index.js": `import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,

  "/styles.css": `body {
  margin: 0;
  font-family: Arial, sans-serif;
}

.app {
  text-align: center;
  padding: 60px 20px;
}

h1 {
  color: #4f46e5;
}

button {
  background: #4f46e5;
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 15px;
}`,
};

const protectedFiles = ["/App.js", "/index.js", "/styles.css"];

// =====================================
// PATH UTILITIES
// =====================================

const normalizePath = (path) => {
  return "/" + path.replace(/\\/g, "/").split("/").filter(Boolean).join("/");
};

const getParentFolders = (path) => {
  const parts = path.split("/").filter(Boolean);
  const folders = [];

  for (let i = 1; i < parts.length; i++) {
    folders.push("/" + parts.slice(0, i).join("/"));
  }

  return folders;
};

// =====================================
// DEFAULT FILE CONTENT
// =====================================

const getDefaultContent = (path) => {
  if (path.endsWith(".css")) {
    return "/* Add your CSS here */\n";
  }

  if (path.endsWith(".json")) {
    return `{
  "name": "my-project"
}`;
  }

  if (/\.(jsx|js)$/.test(path)) {
    return `import React from "react";

function Component() {
  return (
    <div>
      <h1>Hello World!</h1>
    </div>
  );
}

export default Component;`;
  }

  if (path.endsWith(".html")) {
    return `<!DOCTYPE html>
<html>
<head>
  <title>My Page</title>
</head>
<body>
  <h1>Hello World!</h1>
</body>
</html>`;
  }

  return "";
};

// =====================================
// LOAD PROJECT
// =====================================

const loadProject = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      const files = {
        ...initialFiles,
        ...(parsed.files || {}),
      };

      const folders = Array.isArray(parsed.folders)
        ? parsed.folders.map(normalizePath)
        : [];

      const allFolders = [
        ...folders,
        ...Object.keys(files).flatMap(getParentFolders),
      ];

      return {
        files,
        folders: [...new Set(allFolders)],
      };
    }
  } catch (error) {
    console.error("Project loading failed:", error);
  }

  return {
    files: { ...initialFiles },
    folders: [],
  };
};

// =====================================
// MAIN CUSTOM HOOK
// =====================================

function usePlayground() {
  const [project, setProject] = useState(loadProject);

  const [activeFile, setActiveFile] = useState("/App.js");

  const { files, folders } = project;

  // ===================================
  // AUTO SAVE
  // ===================================

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch (error) {
      console.error("Project saving failed:", error);
    }
  }, [project]);

  // ===================================
  // CREATE FILE
  // ===================================

  const handleAddFile = (selectedFolder = "") => {
    const name = window.prompt("Enter file name:");

    if (!name?.trim()) return;

    const cleanName = name.trim();

    if (
      /[\/\\]/.test(cleanName) ||
      cleanName === "." ||
      cleanName === ".." ||
      !/\.[a-zA-Z0-9]+$/.test(cleanName)
    ) {
      alert("Enter a valid file name with extension.");
      return;
    }

    const parent = selectedFolder ? normalizePath(selectedFolder) : "";

    if (parent && !folders.includes(parent)) {
      alert("Folder does not exist!");
      return;
    }

    const path = normalizePath(`${parent}/${cleanName}`);

    if (Object.hasOwn(files, path) || folders.includes(path)) {
      alert("File already exists!");
      return;
    }

    setProject((prev) => ({
      ...prev,
      files: {
        ...prev.files,
        [path]: getDefaultContent(path),
      },
      folders: [...new Set([...prev.folders, ...getParentFolders(path)])],
    }));

    setActiveFile(path);
  };

  // ===================================
  // CREATE FOLDER
  // ===================================

  const handleAddFolder = (selectedFolder = "") => {
    const name = window.prompt("Enter folder name:");

    if (!name?.trim()) return;

    const cleanName = name.trim();

    if (/[\/\\]/.test(cleanName) || cleanName === "." || cleanName === "..") {
      alert("Enter a valid folder name.");
      return;
    }

    const parent = selectedFolder ? normalizePath(selectedFolder) : "";

    if (parent && !folders.includes(parent)) {
      alert("Parent folder does not exist!");
      return;
    }

    const path = normalizePath(`${parent}/${cleanName}`);

    if (folders.includes(path) || Object.hasOwn(files, path)) {
      alert("Folder already exists!");
      return;
    }

    setProject((prev) => ({
      ...prev,
      folders: [...new Set([...prev.folders, ...getParentFolders(path), path])],
    }));
  };

  // ===================================
  // RENAME FILE
  // ===================================

  const handleRenameFile = (oldPath) => {
    if (protectedFiles.includes(oldPath)) {
      alert("Core React files cannot be renamed.");
      return;
    }

    const oldName = oldPath.split("/").pop();

    const parent = oldPath.substring(0, oldPath.lastIndexOf("/"));

    const newName = window.prompt("Enter new file name:", oldName);

    if (!newName?.trim()) return;

    const cleanName = newName.trim();

    if (
      /[\/\\]/.test(cleanName) ||
      cleanName === "." ||
      cleanName === ".." ||
      !/\.[a-zA-Z0-9]+$/.test(cleanName)
    ) {
      alert("Enter a valid file name.");
      return;
    }

    const newPath = normalizePath(`${parent}/${cleanName}`);

    if (
      newPath !== oldPath &&
      (Object.hasOwn(files, newPath) || folders.includes(newPath))
    ) {
      alert("A file with this name already exists!");
      return;
    }

    setProject((prev) => {
      const updatedFiles = { ...prev.files };

      updatedFiles[newPath] = updatedFiles[oldPath];

      delete updatedFiles[oldPath];

      return {
        ...prev,
        files: updatedFiles,
      };
    });

    setActiveFile(newPath);
  };

  // ===================================
  // DELETE FILE
  // ===================================

  const handleDeleteFile = (path) => {
    if (protectedFiles.includes(path)) {
      alert("Core React files cannot be deleted.");
      return;
    }

    if (!window.confirm(`Delete ${path}?`)) return;

    setProject((prev) => {
      const updatedFiles = { ...prev.files };

      delete updatedFiles[path];

      return {
        ...prev,
        files: updatedFiles,
      };
    });

    if (activeFile === path) {
      setActiveFile("/App.js");
    }
  };

  // ===================================
  // RENAME FOLDER
  // ===================================

  const handleRenameFolder = (oldFolder) => {
    const oldName = oldFolder.split("/").pop();

    const newName = window.prompt("Enter new folder name:", oldName);

    if (!newName?.trim()) return;

    const cleanName = newName.trim();

    if (/[\/\\]/.test(cleanName) || cleanName === "." || cleanName === "..") {
      alert("Invalid folder name!");
      return;
    }

    const parent = oldFolder.substring(0, oldFolder.lastIndexOf("/"));

    const newFolder = normalizePath(`${parent}/${cleanName}`);

    if (
      oldFolder === newFolder ||
      newFolder.startsWith(oldFolder + "/") ||
      folders.includes(newFolder) ||
      Object.hasOwn(files, newFolder)
    ) {
      alert("Invalid or existing folder name!");
      return;
    }

    setProject((prev) => {
      const updatedFiles = {};

      Object.entries(prev.files).forEach(([path, code]) => {
        const newPath = path.startsWith(oldFolder + "/")
          ? newFolder + path.slice(oldFolder.length)
          : path;

        updatedFiles[newPath] = code;
      });

      const updatedFolders = prev.folders.map((folder) =>
        folder === oldFolder || folder.startsWith(oldFolder + "/")
          ? newFolder + folder.slice(oldFolder.length)
          : folder,
      );

      return {
        files: updatedFiles,
        folders: [
          ...new Set([...updatedFolders, ...getParentFolders(newFolder)]),
        ],
      };
    });

    if (activeFile.startsWith(oldFolder + "/")) {
      setActiveFile(newFolder + activeFile.slice(oldFolder.length));
    }
  };

  // ===================================
  // DELETE FOLDER
  // ===================================

  const handleDeleteFolder = (folder) => {
    if (!window.confirm(`Delete ${folder} and all its contents?`)) {
      return;
    }

    if (protectedFiles.some((path) => path.startsWith(folder + "/"))) {
      alert("Folder contains protected React files!");
      return;
    }

    setProject((prev) => ({
      files: Object.fromEntries(
        Object.entries(prev.files).filter(
          ([path]) => !path.startsWith(folder + "/"),
        ),
      ),

      folders: prev.folders.filter(
        (item) => item !== folder && !item.startsWith(folder + "/"),
      ),
    }));

    if (activeFile.startsWith(folder + "/")) {
      setActiveFile("/App.js");
    }
  };

  // ===================================
  // MOVE FILE
  // ===================================

  const handleMoveFile = (oldPath, targetFolder = "") => {
    if (!Object.hasOwn(files, oldPath)) return;

    if (protectedFiles.includes(oldPath)) {
      alert("Core React files cannot be moved.");
      return;
    }

    const destination = targetFolder ? normalizePath(targetFolder) : "";

    if (destination && !folders.includes(destination)) {
      alert("Destination folder does not exist!");
      return;
    }

    const fileName = oldPath.split("/").pop();

    const newPath = normalizePath(`${destination}/${fileName}`);

    if (oldPath === newPath) return;

    if (Object.hasOwn(files, newPath) || folders.includes(newPath)) {
      alert("File already exists in destination!");
      return;
    }

    setProject((prev) => {
      const updatedFiles = { ...prev.files };

      updatedFiles[newPath] = updatedFiles[oldPath];

      delete updatedFiles[oldPath];

      return {
        ...prev,
        files: updatedFiles,
        folders: [...new Set([...prev.folders, ...getParentFolders(newPath)])],
      };
    });

    setActiveFile(newPath);
  };

  // ===================================
  // UPDATE CODE
  // ===================================

  const handleCodeChange = (newCode) => {
    setProject((prev) => ({
      ...prev,
      files: {
        ...prev.files,
        [activeFile]: newCode,
      },
    }));
  };

  // ===================================
  // RESET PROJECT
  // ===================================

  const handleReset = () => {
    const confirmReset = window.confirm(
      "Reset your entire project to default files?",
    );

    if (!confirmReset) return;

    const defaultProject = {
      files: { ...initialFiles },
      folders: [],
    };

    // Update React state immediately
    setProject(defaultProject);

    // Update LocalStorage immediately
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultProject));

    // Open the default App.js file
    setActiveFile("/App.js");
  };

  // IMPORT PROJECT
  const handleImportProject = (importedFiles, importedFolders) => {
    if (!importedFiles || typeof importedFiles !== "object") {
      alert("Invalid project files!");
      return;
    }

    const normalizedFiles = {};

    Object.entries(importedFiles).forEach(([path, content]) => {
      if (typeof content === "string") {
        const cleanPath =
          "/" + path.replace(/\\/g, "/").split("/").filter(Boolean).join("/");

        if (cleanPath !== "/") {
          normalizedFiles[cleanPath] = content;
        }
      }
    });

    if (!Object.keys(normalizedFiles).length) {
      alert("The ZIP file does not contain valid project files.");
      return;
    }

    const normalizedFolders = Array.isArray(importedFolders)
      ? importedFolders.map(normalizePath)
      : [];

    const allFolders = [
      ...normalizedFolders,
      ...Object.keys(normalizedFiles).flatMap(getParentFolders),
    ];

    const newProject = {
      files: normalizedFiles,
      folders: [...new Set(allFolders)],
    };

    setProject(newProject);
    setActiveFile(
      normalizedFiles["/App.js"] ? "/App.js" : Object.keys(normalizedFiles)[0],
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProject));

    alert("Project imported successfully!");
  };

  // LOAD PROJECT TEMPLATE
  const handleLoadTemplate = (templateName) => {
    const templates = {
      "react-starter": {
        files: {
          "/App.js": `import React from "react";

function App() {
  return (
    <div className="app">
      <h1>Hello, React Developer! 🚀</h1>
      <p>Start building your next project.</p>
    </div>
  );
}

export default App;`,

          "/index.js": `import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <App />
);`,

          "/styles.css": `body {
  margin: 0;
  font-family: Arial, sans-serif;
}

.app {
  text-align: center;
  padding: 60px 20px;
}

h1 {
  color: #4f46e5;
}`,
        },
        folders: [],
      },

      "component-starter": {
        files: {
          "/App.js": `import React from "react";
import Navbar from "./components/Navbar";
import Button from "./components/Button";

function App() {
  return (
    <div className="app">
      <Navbar />
      <h1>Component Based Project</h1>
      <Button />
    </div>
  );
}

export default App;`,

          "/index.js": `import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <App />
);`,

          "/styles.css": `body {
  margin: 0;
  font-family: Arial, sans-serif;
}

.app {
  text-align: center;
  padding: 30px;
}`,

          "/components/Navbar.jsx": `function Navbar() {
  return (
    <nav>
      <h2>My Application</h2>
    </nav>
  );
}

export default Navbar;`,

          "/components/Button.jsx": `function Button() {
  return (
    <button onClick={() => alert("Button clicked!")}>
      Click Me
    </button>
  );
}

export default Button;`,
        },
        folders: ["/components"],
      },

      "blank-project": {
        files: {
          "/App.js": `import React from "react";

function App() {
  return <div></div>;
}

export default App;`,

          "/index.js": `import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <App />
);`,

          "/styles.css": `body {
  margin: 0;
  font-family: Arial, sans-serif;
}`,
        },
        folders: [],
      },
    };

    const selectedTemplate = templates[templateName];

    if (!selectedTemplate) {
      alert("Template not found!");
      return;
    }

    if (
      !window.confirm(
        "Load this template? Your current project will be replaced.",
      )
    ) {
      return;
    }

    const newProject = {
      files: { ...selectedTemplate.files },
      folders: [...selectedTemplate.folders],
    };

    setProject(newProject);
    setActiveFile("/App.js");

    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProject));

    alert("Template loaded successfully!");
  };

  return {
    files,
    folders,
    activeFile,
    setActiveFile,

    handleAddFile,
    handleAddFolder,
    handleRenameFile,
    handleDeleteFile,
    handleRenameFolder,
    handleDeleteFolder,
    handleMoveFile,
    handleCodeChange,
    handleReset,
    handleImportProject,
    handleLoadTemplate,
  };
}

export default usePlayground;
