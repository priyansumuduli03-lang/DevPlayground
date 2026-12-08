import { useEffect, useRef, useState } from "react";

import {
  SandpackProvider,
  SandpackLayout,
  SandpackPreview,
  SandpackConsole,
} from "@codesandbox/sandpack-react";

function LivePreview({ files }) {
  const [activeTab, setActiveTab] = useState("preview");
  const [previewHeight, setPreviewHeight] = useState(50);

  const containerRef = useRef(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (!draggingRef.current || !containerRef.current) return;

      const bounds = containerRef.current.getBoundingClientRect();

      const height =
        ((event.clientY - bounds.top) / bounds.height) * 100;

      setPreviewHeight(Math.min(90, Math.max(20, height)));
    };

    const handlePointerUp = () => {
      draggingRef.current = false;
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  const handleDragStart = (event) => {
    event.preventDefault();
    draggingRef.current = true;
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#171923] overflow-hidden">

      {/* HEADER */}
      <div className="h-11 px-4 flex items-center justify-between bg-[#1e2230] border-b border-gray-700 shrink-0">
        <div className="flex items-center gap-5">
          <button
            onClick={() => setActiveTab("preview")}
            className={`h-11 text-sm border-b-2 ${
              activeTab === "preview"
                ? "text-white border-indigo-500"
                : "text-gray-400 border-transparent"
            }`}
          >
            Live Preview
          </button>

          <button
            onClick={() => setActiveTab("console")}
            className={`h-11 text-sm border-b-2 ${
              activeTab === "console"
                ? "text-white border-indigo-500"
                : "text-gray-400 border-transparent"
            }`}
          >
            Console
          </button>
        </div>

        <span className="text-xs text-green-400">● Running</span>
      </div>

      {/* SANDPACK PROVIDER - KEEP MOUNTED */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <SandpackProvider
          template="react"
          files={files}
          customSetup={{
            entry: "/index.js",
            dependencies: {
              tailwindcss: "3.4.17",
              postcss: "8.4.49",
              autoprefixer: "10.4.20",
            },
          }}
          theme="dark"
          options={{
            autorun: true,
            recompileMode: "delayed",
            recompileDelay: 500,
            activeFile: "/App.js",
            showNavigator: false,
            externalResources: ["https://cdn.tailwindcss.com"],
          }}
        >
          <SandpackLayout
            style={{
              height: "100%",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              border: "none",
              borderRadius: 0,
            }}
          >
            {/* PREVIEW - ALWAYS MOUNTED */}
            <div
              ref={containerRef}
              className="w-full h-full flex-col overflow-hidden"
              style={{
                display: activeTab === "preview" ? "flex" : "none",
              }}
            >
              <div
                className="w-full shrink-0 overflow-hidden"
                style={{ height: `${previewHeight}%` }}
              >
                <SandpackPreview
                  showNavigator={false}
                  showRefreshButton={true}
                  showOpenInCodeSandbox={false}
                  showSandpackErrorOverlay={true}
                  style={{
                    height: "100%",
                    width: "100%",
                  }}
                />
              </div>

              {/* RESIZE HANDLE */}
              <div
                onPointerDown={handleDragStart}
                className="h-3 w-full shrink-0 flex items-center justify-center cursor-row-resize bg-[#171923] hover:bg-indigo-500"
                style={{
                  touchAction: "none",
                  userSelect: "none",
                }}
                title="Drag up or down to resize preview"
              >
                <div className="h-1 w-16 rounded-full bg-gray-500" />
              </div>

              {/* LOWER GRAY AREA */}
              <div className="flex-1 min-h-0 bg-[#171923]" />
            </div>

            {/* CONSOLE - ALWAYS MOUNTED */}
            <div
              className="w-full h-full overflow-auto"
              style={{
                display: activeTab === "console" ? "block" : "none",
              }}
            >
              <SandpackConsole
                showHeader={true}
                showSyntaxError={true}
                showResetConsoleButton={true}
                showRestartButton={true}
                resetOnPreviewRestart={true}
                style={{
                  height: "100%",
                  width: "100%",
                }}
              />
            </div>
          </SandpackLayout>
        </SandpackProvider>
      </div>
    </div>
  );
}

export default LivePreview;
