import {
  Code2,
  RotateCcw,
  Moon,
  Sun,
  Download
} from "lucide-react";

function Navbar({ isDark, setIsDark, onReset, onDownload }) {
  return (
    <nav className="h-16 bg-[#171923] border-b border-gray-700 px-5 flex items-center justify-between text-white shrink-0">

      <div className="flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <Code2 size={22} />
        </div>

        <div>
          <h1 className="font-bold text-lg">
            DevPlayground
          </h1>

          <p className="text-xs text-gray-400">
            Online React Editor
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">

        <button
          onClick={onDownload}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-sm"
          title="Download project backup"
        >
          <Download size={16} />
          <span className="hidden sm:inline">Download</span>
        </button>

        <button
          onClick={onReset}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-sm"
        >
          <RotateCcw size={16} />
          Reset
        </button>

        <button
          onClick={() => setIsDark(!isDark)}
          className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600"
          title="Toggle editor theme"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="hidden md:flex items-center gap-2 text-sm text-green-400">
          <span className="w-2 h-2 rounded-full bg-green-400"></span>
          Ready
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
