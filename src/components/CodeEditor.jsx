import Editor from "@monaco-editor/react";

function CodeEditor({
  activeFile,
  code,
  onChange,
  isDark
}) {
  const fileName = activeFile.split("/").pop();

  const getLanguage = () => {
    if (fileName.endsWith(".css")) return "css";
    if (fileName.endsWith(".json")) return "json";

    if (
      fileName.endsWith(".js") ||
      fileName.endsWith(".jsx")
    ) {
      return "javascript";
    }

    return "plaintext";
  };

  return (
    <div className="h-full flex flex-col bg-[#171923]">

      <div className="h-10 px-4 flex items-center justify-between border-b border-gray-700 text-sm text-gray-300 shrink-0">
        <span>{fileName}</span>

        <span className="text-xs text-gray-500">
          {getLanguage().toUpperCase()}
        </span>
      </div>

      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={getLanguage()}
          theme={isDark ? "vs-dark" : "light"}
          value={code}
          onChange={(value) => onChange(value || "")}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            automaticLayout: true,
            wordWrap: "on",
            scrollBeyondLastLine: false,
            tabSize: 2,
            padding: { top: 16 },
            fontFamily: "Consolas, monospace"
          }}
        />
      </div>

    </div>
  );
}

export default CodeEditor;
