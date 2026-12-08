import { useEffect, useState } from "react";

import {
  Files,
  FileCode,
  FileJson,
  FileText,
  FilePlus,
  FolderPlus,
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Pencil,
  Trash2,
} from "lucide-react";

// Get parent folder from a file/folder path
const getParentPath = (path) => {
  const index = path.lastIndexOf("/");
  return index <= 0 ? "" : path.substring(0, index);
};

// Get name from path
const getName = (path) => path.split("/").pop();

// File icon
function FileIcon({ path }) {
  if (path.endsWith(".css")) {
    return <FileText size={16} className="text-blue-400 shrink-0" />;
  }

  if (path.endsWith(".json")) {
    return <FileJson size={16} className="text-yellow-400 shrink-0" />;
  }

  return <FileCode size={16} className="text-yellow-400 shrink-0" />;
}

function FileExplorer({
  files,
  folders,
  activeFile,
  setActiveFile,
  onAddFile,
  onAddFolder,
  onRenameFile,
  onDeleteFile,
  onRenameFolder,
  onDeleteFolder,
  onMoveFile,
}) {
  const [selectedFolder, setSelectedFolder] = useState("");

  const [draggedFile, setDraggedFile] = useState(null);

  const [dropTarget, setDropTarget] = useState(null);

  const [expandedFolders, setExpandedFolders] = useState(
    () => new Set(folders)
  );

  // Automatically expand newly created folders
  useEffect(() => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);

      folders.forEach((folder) => {
        if (!prev.has(folder) && !prev.has(getParentPath(folder))) {
          next.add(folder);
        }
      });

      return next;
    });
  }, [folders]);

  // Clear selected folder if it no longer exists
  useEffect(() => {
    if (selectedFolder && !folders.includes(selectedFolder)) {
      setSelectedFolder("");
    }
  }, [folders, selectedFolder]);

  // Select and expand folder
  const toggleFolder = (folder) => {
    setSelectedFolder(folder);

    setExpandedFolders((prev) => {
      const next = new Set(prev);

      if (next.has(folder)) {
        next.delete(folder);
      } else {
        next.add(folder);
      }

      return next;
    });
  };

  // Select file and its parent folder
  const handleFileClick = (path) => {
    setActiveFile(path);
    setSelectedFolder(getParentPath(path));
  };

  // Start dragging a file
  const handleDragStart = (e, path) => {
    setDraggedFile(path);

    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", path);
  };

  // Handle drag over folder/root
  const handleDragOver = (e, targetFolder) => {
    e.preventDefault();
    e.stopPropagation();

    e.dataTransfer.dropEffect = "move";

    setDropTarget(targetFolder);
  };

  // Move dropped file
  const handleDrop = (e, targetFolder) => {
    e.preventDefault();
    e.stopPropagation();

    const sourcePath =
      e.dataTransfer.getData("text/plain") || draggedFile;

    if (!sourcePath) return;

    if (typeof onMoveFile === "function") {
      onMoveFile(sourcePath, targetFolder);
    }

    setDraggedFile(null);
    setDropTarget(null);

    setSelectedFolder(targetFolder);

    // Expand destination folder
    if (targetFolder) {
      setExpandedFolders((prev) => {
        const next = new Set(prev);
        next.add(targetFolder);
        return next;
      });
    }
  };

  // Clean drag state
  const handleDragEnd = () => {
    setDraggedFile(null);
    setDropTarget(null);
  };

  // Render folder recursively
  const renderFolder = (folder, depth = 0) => {
    const isExpanded = expandedFolders.has(folder);

    const isSelected = selectedFolder === folder;

    const isDropTarget = dropTarget === folder;

    const folderName = getName(folder);

    // Direct child folders
    const childFolders = folders
      .filter((item) => getParentPath(item) === folder)
      .sort();

    // Direct child files
    const childFiles = Object.keys(files)
      .filter((path) => getParentPath(path) === folder)
      .sort();

    return (
      <div key={folder}>
        {/* Folder row */}
        <div
          onClick={() => toggleFolder(folder)}
          onDragOver={(e) => handleDragOver(e, folder)}
          onDragLeave={() => setDropTarget(null)}
          onDrop={(e) => handleDrop(e, folder)}
          style={{
            paddingLeft: `${depth * 16 + 8}px`,
          }}
          className={`group flex items-center gap-2 px-2 py-2 rounded-md cursor-pointer border transition-colors ${
            isDropTarget
              ? "bg-indigo-600/40 border-indigo-400"
              : isSelected
              ? "bg-indigo-600/30 border-transparent text-white"
              : "border-transparent text-gray-300 hover:bg-gray-700"
          }`}
        >
          {isExpanded ? (
            <ChevronDown size={14} />
          ) : (
            <ChevronRight size={14} />
          )}

          {isExpanded ? (
            <FolderOpen
              size={17}
              className="text-yellow-400 shrink-0"
            />
          ) : (
            <Folder
              size={17}
              className="text-yellow-400 shrink-0"
            />
          )}

          <span className="flex-1 text-sm truncate">
            {folderName}
          </span>

          {/* Folder actions */}
          <div
            className="hidden group-hover:flex gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              title="Rename folder"
              onClick={() => onRenameFolder(folder)}
              className="hover:text-blue-400"
            >
              <Pencil size={13} />
            </button>

            <button
              title="Delete folder"
              onClick={() => onDeleteFolder(folder)}
              className="hover:text-red-400"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Folder contents */}
        {isExpanded && (
          <div>
            {/* Nested folders */}
            {childFolders.map((child) =>
              renderFolder(child, depth + 1)
            )}

            {/* Files inside folder */}
            {childFiles.map((path) => (
              <div
                key={path}
                draggable
                onDragStart={(e) => handleDragStart(e, path)}
                onDragEnd={handleDragEnd}
                onClick={() => handleFileClick(path)}
                style={{
                  paddingLeft: `${(depth + 1) * 16 + 24}px`,
                }}
                className={`group flex items-center gap-2 px-2 py-2 rounded-md cursor-grab active:cursor-grabbing text-sm transition-colors ${
                  activeFile === path
                    ? "bg-indigo-600/30 text-white"
                    : "text-gray-400 hover:bg-gray-700"
                } ${
                  draggedFile === path ? "opacity-40" : ""
                }`}
              >
                <FileIcon path={path} />

                <span className="flex-1 truncate">
                  {getName(path)}
                </span>

                {/* File actions */}
                <div
                  className="hidden group-hover:flex gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    title="Rename file"
                    onClick={() => onRenameFile(path)}
                    className="hover:text-blue-400"
                  >
                    <Pencil size={13} />
                  </button>

                  <button
                    title="Delete file"
                    onClick={() => onDeleteFile(path)}
                    className="hover:text-red-400"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Root-level files
  const rootFiles = Object.keys(files)
    .filter((path) => getParentPath(path) === "")
    .sort();

  // Root-level folders
  const rootFolders = folders
    .filter((folder) => getParentPath(folder) === "")
    .sort();

  return (
    <aside className="w-56 bg-[#1e2230] border-r border-gray-700 text-white shrink-0 flex flex-col">

      {/* Explorer header */}
      <div className="p-4 border-b border-gray-700 flex items-center gap-2">
        <Files size={18} />

        <h2 className="text-xs font-bold tracking-wider">
          EXPLORER
        </h2>
      </div>

      {/* Project actions */}
      <div className="px-3 py-3 flex items-center justify-between">
        <p className="text-xs text-gray-400 font-semibold">
          PROJECT FILES
        </p>

        <div className="flex gap-3">
          <button
            title={
              selectedFolder
                ? `New file inside ${selectedFolder}`
                : "New File"
            }
            onClick={() => onAddFile(selectedFolder)}
            className="text-gray-400 hover:text-white"
          >
            <FilePlus size={17} />
          </button>

          <button
            title={
              selectedFolder
                ? `New folder inside ${selectedFolder}`
                : "New Folder"
            }
            onClick={() => onAddFolder(selectedFolder)}
            className="text-gray-400 hover:text-white"
          >
            <FolderPlus size={17} />
          </button>
        </div>
      </div>

      {/* File tree and root drop area */}
      <div
        className={`flex-1 overflow-y-auto px-2 pb-4 transition-colors ${
          dropTarget === ""
            ? "bg-indigo-600/10"
            : ""
        }`}
        onDragOver={(e) => handleDragOver(e, "")}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setDropTarget(null);
          }
        }}
        onDrop={(e) => handleDrop(e, "")}
      >
        {/* Root folders */}
        {rootFolders.map((folder) =>
          renderFolder(folder)
        )}

        {/* Root files */}
        {rootFiles.map((path) => (
          <div
            key={path}
            draggable
            onDragStart={(e) => handleDragStart(e, path)}
            onDragEnd={handleDragEnd}
            onClick={() => handleFileClick(path)}
            className={`group flex items-center gap-2 px-2 py-2 rounded-md cursor-grab active:cursor-grabbing text-sm transition-colors ${
              activeFile === path
                ? "bg-indigo-600/30 text-white"
                : "text-gray-400 hover:bg-gray-700"
            } ${
              draggedFile === path ? "opacity-40" : ""
            }`}
          >
            <FileIcon path={path} />

            <span className="flex-1 truncate">
              {getName(path)}
            </span>

            {/* File actions */}
            <div
              className="hidden group-hover:flex gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                title="Rename file"
                onClick={() => onRenameFile(path)}
                className="hover:text-blue-400"
              >
                <Pencil size={13} />
              </button>

              <button
                title="Delete file"
                onClick={() => onDeleteFile(path)}
                className="hover:text-red-400"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}

        {/* Root drop area */}
        <div className="min-h-16 mt-2 rounded-md flex items-center justify-center pointer-events-none">
          <span className="text-xs text-gray-600">
            Drop files here to move to root
          </span>
        </div>
      </div>
    </aside>
  );
}

export default FileExplorer;
