
import { useRef, useState } from "react";
import JSZip from "jszip";

import Navbar from "./components/Navbar";
import FileExplorer from "./components/FileExplorer";
import CodeEditor from "./components/CodeEditor";
import LivePreview from "./components/LivePreview";

import usePlayground from "./hooks/usePlayground";

function App() {
  const [isDark, setIsDark] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState("react-starter");
  const [editorWidth, setEditorWidth] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const fileInputRef = useRef(null);
  const workspaceRef = useRef(null);

  const {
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
  } = usePlayground();

  // SHOW NOTIFICATION
  const showNotice = (type, message) => {
    setNotice({ type, message });
  };

  // DOWNLOAD PROJECT AS ZIP
  const handleDownload = async () => {
    if (isDownloading) return;

    try {
      setIsDownloading(true);

      if (!Object.keys(files).length) {
        throw new Error("There are no project files to download.");
      }

      const zip = new JSZip();

      Object.entries(files).forEach(([filePath, content]) => {
        const cleanPath = filePath.replace(/^\/+/, "");

        if (cleanPath) {
          zip.file(cleanPath, content);
        }
      });

      folders.forEach((folderPath) => {
        const cleanPath = folderPath.replace(/^\/+|\/+$/g, "");

        if (cleanPath) {
          zip.folder(cleanPath);
        }
      });

      const blob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "devplayground-project.zip";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Allow the browser to begin downloading before revoking the URL.
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      showNotice("success", "Project ZIP downloaded successfully.");
    } catch (error) {
      console.error("ZIP download failed:", error);

      showNotice(
        "error",
        error.message || "Unable to download your project."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  // OPEN ZIP FILE PICKER
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  // IMPORT PROJECT FROM ZIP
  const handleImportChange = async (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    try {
      setIsImporting(true);

      if (!selectedFile.name.toLowerCase().endsWith(".zip")) {
        throw new Error("Invalid file. Please select a ZIP file.");
      }

      if (selectedFile.size === 0) {
        throw new Error("The selected ZIP file is empty.");
      }

      const zip = await JSZip.loadAsync(selectedFile, {
        checkCRC32: true,
      });

      const importedFiles = {};
      const importedFolders = [];

      for (const entry of Object.values(zip.files)) {
        const cleanPath = entry.name
          .replace(/\\/g, "/")
          .replace(/^\/+/, "")
          .replace(/\/+$/, "");

        if (!cleanPath) continue;

        // Ignore common operating-system metadata.
        if (
          cleanPath.startsWith("__MACOSX/") ||
          cleanPath === ".DS_Store"
        ) {
          continue;
        }

        if (entry.dir) {
          importedFolders.push(cleanPath);
        } else {
          importedFiles[cleanPath] = await entry.async("string");
        }
      }

      if (Object.keys(importedFiles).length === 0) {
        throw new Error(
          "No project files found. Please select a ZIP containing source files."
        );
      }

      handleImportProject(importedFiles, importedFolders);

      showNotice("success", "Project imported successfully.");
    } catch (error) {
      console.error("Project import failed:", error);

      showNotice(
        "error",
        error.message || "Unable to import this ZIP file."
      );
    } finally {
      setIsImporting(false);
      event.target.value = "";
    }
  };

  // LOAD SELECTED TEMPLATE
  const handleTemplateLoad = () => {
    try {
      handleLoadTemplate(selectedTemplate);

      showNotice("success", "Template loaded successfully.");
    } catch (error) {
      console.error("Template loading failed:", error);

      showNotice(
        "error",
        error.message || "Unable to load the selected template."
      );
    }
  };

  // RESIZE EDITOR AND PREVIEW
  const handleDividerPointerDown = (event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  const handleDividerPointerMove = (event) => {
    if (!isDragging || !workspaceRef.current) return;

    const rect = workspaceRef.current.getBoundingClientRect();
    const newWidth = ((event.clientX - rect.left) / rect.width) * 100;

    setEditorWidth(Math.min(75, Math.max(25, newWidth)));
  };

  const handleDividerPointerUp = (event) => {
    setIsDragging(false);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#171923]">
      <Navbar
        isDark={isDark}
        setIsDark={setIsDark}
        onReset={handleReset}
        onDownload={handleDownload}
      />

      {/* NOTIFICATION */}
      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`px-4 py-3 text-sm flex items-center justify-between ${
            notice.type === "error"
              ? "bg-red-900/80 text-red-200 border-b border-red-700"
              : "bg-green-900/60 text-green-200 border-b border-green-700"
          }`}
        >
          <span>{notice.message}</span>

          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-4 font-bold hover:opacity-70"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* PROJECT TOOLS */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#202432] border-b border-gray-700">
        <span className="text-sm text-gray-400">
          Import or start a project
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedTemplate}
            onChange={(event) => setSelectedTemplate(event.target.value)}
            className="bg-[#171923] text-white border border-gray-600 rounded-md px-3 py-2 text-sm outline-none"
          >
            <option value="react-starter">React Starter</option>
            <option value="component-starter">React Components</option>
            <option value="blank-project">Blank Project</option>
          </select>

          <button
            type="button"
            onClick={handleTemplateLoad}
            className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            Load Template
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,application/zip"
            className="hidden"
            onChange={handleImportChange}
          />

          <button
            type="button"
            onClick={handleImportClick}
            disabled={isImporting}
            className="px-4 py-2 rounded-md bg-gray-600 hover:bg-gray-700 disabled:opacity-50 text-white text-sm font-medium"
          >
            {isImporting ? "Importing..." : "Import Project"}
          </button>
        </div>
      </div>

      {/* MAIN WORKSPACE */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <FileExplorer
          files={files}
          folders={folders}
          activeFile={activeFile}
          setActiveFile={setActiveFile}
          onAddFile={handleAddFile}
          onAddFolder={handleAddFolder}
          onRenameFile={handleRenameFile}
          onDeleteFile={handleDeleteFile}
          onRenameFolder={handleRenameFolder}
          onDeleteFolder={handleDeleteFolder}
          onMoveFile={handleMoveFile}
        />

        <main
          ref={workspaceRef}
          className="flex flex-1 min-w-0 min-h-0 overflow-hidden"
        >
          {/* CODE EDITOR */}
          <section
            className="min-h-0 overflow-hidden border-r border-gray-700"
            style={{
              width: `${editorWidth}%`,
              flexShrink: 0,
            }}
          >
            <CodeEditor
              activeFile={activeFile}
              code={files[activeFile] ?? ""}
              onChange={handleCodeChange}
              isDark={isDark}
            />
          </section>

          {/* RESIZABLE DIVIDER */}
          <div
            role="separator"
            aria-label="Resize editor and preview panels"
            aria-orientation="vertical"
            aria-valuenow={Math.round(editorWidth)}
            tabIndex={0}
            onPointerDown={handleDividerPointerDown}
            onPointerMove={handleDividerPointerMove}
            onPointerUp={handleDividerPointerUp}
            onPointerCancel={handleDividerPointerUp}
            className={`w-1.5 flex-shrink-0 cursor-col-resize transition-colors ${
              isDragging
                ? "bg-indigo-500"
                : "bg-gray-700 hover:bg-indigo-500"
            }`}
            style={{ touchAction: "none" }}
          />

          {/* LIVE PREVIEW */}
          <section className="flex-1 min-w-0 min-h-0 overflow-hidden">
            <LivePreview files={files} />
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
