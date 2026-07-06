import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Save, Download, Undo2, Redo2, ZoomIn, ZoomOut,
  Move, Type, Image, Square, QrCode, Upload, Trash2,
  Layers, Settings, Palette, AlignLeft, AlignCenter, AlignRight,
  Bold, Italic, Underline, ChevronDown, ChevronRight,
  Plus, GripVertical, Eye, EyeOff, Lock, Unlock,
  Minus, Maximize2, Grid3X3, MousePointer2,
  FileText, Award
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router";
import { useAuth } from "@/hooks/use-auth";

type ElementType = "text" | "image" | "shape" | "qr" | "signature" | "logo";

interface EditorElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  content: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  fontStyle: string;
  textAlign: string;
  color: string;
  backgroundColor: string;
  borderWidth: number;
  borderColor: string;
  borderRadius: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  letterSpacing: number;
  lineHeight: number;
  locked: boolean;
  visible: boolean;
  zIndex: number;
}

const defaultElements: EditorElement[] = [
  {
    id: "header-text",
    type: "text",
    x: 120, y: 60,
    width: 480, height: 50,
    rotation: 0, opacity: 1,
    content: "CERTIFICATE OF COMPLETION",
    fontSize: 28, fontFamily: "Plus Jakarta Sans",
    fontWeight: "700", fontStyle: "normal",
    textAlign: "center",
    color: "#1a1a1a", backgroundColor: "transparent",
    borderWidth: 0, borderColor: "#000", borderRadius: 0,
    shadowColor: "transparent", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    letterSpacing: 4, lineHeight: 1.4,
    locked: false, visible: true, zIndex: 1,
  },
  {
    id: "subtitle-text",
    type: "text",
    x: 120, y: 130,
    width: 480, height: 30,
    rotation: 0, opacity: 0.8,
    content: "This is to certify that",
    fontSize: 14, fontFamily: "Inter",
    fontWeight: "400", fontStyle: "normal",
    textAlign: "center",
    color: "#666666", backgroundColor: "transparent",
    borderWidth: 0, borderColor: "#000", borderRadius: 0,
    shadowColor: "transparent", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    letterSpacing: 0, lineHeight: 1.4,
    locked: false, visible: true, zIndex: 1,
  },
  {
    id: "name-text",
    type: "text",
    x: 120, y: 180,
    width: 480, height: 50,
    rotation: 0, opacity: 1,
    content: "{recipient_name}",
    fontSize: 26, fontFamily: "Plus Jakarta Sans",
    fontWeight: "600", fontStyle: "normal",
    textAlign: "center",
    color: "#7A0C12", backgroundColor: "transparent",
    borderWidth: 0, borderColor: "#000", borderRadius: 0,
    shadowColor: "transparent", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    letterSpacing: 0, lineHeight: 1.4,
    locked: false, visible: true, zIndex: 2,
  },
  {
    id: "event-text",
    type: "text",
    x: 120, y: 240,
    width: 480, height: 40,
    rotation: 0, opacity: 1,
    content: "has successfully completed {event_name}",
    fontSize: 14, fontFamily: "Inter",
    fontWeight: "400", fontStyle: "normal",
    textAlign: "center",
    color: "#444444", backgroundColor: "transparent",
    borderWidth: 0, borderColor: "#000", borderRadius: 0,
    shadowColor: "transparent", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    letterSpacing: 0, lineHeight: 1.4,
    locked: false, visible: true, zIndex: 1,
  },
  {
    id: "date-text",
    type: "text",
    x: 120, y: 320,
    width: 480, height: 20,
    rotation: 0, opacity: 0.6,
    content: "Issued on: {issue_date}",
    fontSize: 12, fontFamily: "Inter",
    fontWeight: "400", fontStyle: "normal",
    textAlign: "center",
    color: "#888888", backgroundColor: "transparent",
    borderWidth: 0, borderColor: "#000", borderRadius: 0,
    shadowColor: "transparent", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    letterSpacing: 0, lineHeight: 1.4,
    locked: false, visible: true, zIndex: 1,
  },
  {
    id: "qr-element",
    type: "qr",
    x: 560, y: 40,
    width: 56, height: 56,
    rotation: 0, opacity: 1,
    content: "{verification_url}",
    fontSize: 8, fontFamily: "Inter",
    fontWeight: "400", fontStyle: "normal",
    textAlign: "center",
    color: "#000000", backgroundColor: "#FFFFFF",
    borderWidth: 1, borderColor: "#DDD", borderRadius: 4,
    shadowColor: "transparent", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    letterSpacing: 0, lineHeight: 1.2,
    locked: false, visible: true, zIndex: 3,
  },
  {
    id: "logo-element",
    type: "logo",
    x: 50, y: 40,
    width: 48, height: 48,
    rotation: 0, opacity: 1,
    content: "CB",
    fontSize: 18, fontFamily: "Plus Jakarta Sans",
    fontWeight: "700", fontStyle: "normal",
    textAlign: "center",
    color: "#FFFFFF", backgroundColor: "#7A0C12",
    borderWidth: 0, borderColor: "#000", borderRadius: 8,
    shadowColor: "transparent", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    letterSpacing: 0, lineHeight: 1.2,
    locked: false, visible: true, zIndex: 3,
  },
];

const fontFamilies = ["Inter", "Plus Jakarta Sans", "Georgia", "Times New Roman", "Courier New", "Arial"];
const fontWeights = ["300", "400", "500", "600", "700", "800"];
const colors = [
  "#000000", "#1a1a1a", "#444444", "#666666", "#888888", "#AAAAAA",
  "#7A0C12", "#C62828", "#DC2626", "#2563EB", "#059669", "#D97706",
  "#7C3AED", "#FFFFFF",
];

export default function CertificateEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();

  const [elements, setElements] = useState<EditorElement[]>(defaultElements);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [history, setHistory] = useState<EditorElement[][]>([defaultElements]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [activeTool, setActiveTool] = useState<"select" | "text" | "image" | "shape" | "qr">("select");
  const [showLayers, setShowLayers] = useState(true);
  const [showProperties, setShowProperties] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasBg, setCanvasBg] = useState("#FFFFFF");
  const [canvasWidth, setCanvasWidth] = useState(700);
  const [canvasHeight, setCanvasHeight] = useState(450);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [snapToGrid, setSnapToGrid] = useState(true);

  const selectedElement = elements.find((el) => el.id === selectedId);

  const addToHistory = useCallback((newElements: EditorElement[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push([...newElements]);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const updateElement = (id: string, updates: Partial<EditorElement>) => {
    const newElements = elements.map((el) =>
      el.id === id ? { ...el, ...updates } : el
    );
    setElements(newElements);
  };

  const updateElementWithHistory = (id: string, updates: Partial<EditorElement>) => {
    const newElements = elements.map((el) =>
      el.id === id ? { ...el, ...updates } : el
    );
    setElements(newElements);
    addToHistory(newElements);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current || (e.target as HTMLElement).classList.contains("canvas-area")) {
      setSelectedId(null);
      setSelectedIds(new Set());
    }
  };

  const handleElementMouseDown = (e: React.MouseEvent, elementId: string) => {
    e.stopPropagation();
    const el = elements.find((el) => el.id === elementId);
    if (!el || el.locked) return;

    setSelectedId(elementId);
    setIsDragging(true);
    setDragOffset({ x: e.clientX - el.x * (zoom / 100), y: e.clientY - el.y * (zoom / 100) });
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedId) return;
    const el = elements.find((el) => el.id === selectedId);
    if (!el) return;

    const scale = zoom / 100;
    let newX = (e.clientX - dragOffset.x) / scale;
    let newY = (e.clientY - dragOffset.y) / scale;

    if (snapToGrid) {
      newX = Math.round(newX / 10) * 10;
      newY = Math.round(newY / 10) * 10;
    }

    newX = Math.max(0, Math.min(newX, canvasWidth - el.width));
    newY = Math.max(0, Math.min(newY, canvasHeight - el.height));

    updateElement(selectedId, { x: newX, y: newY });
  };

  const handleCanvasMouseUp = () => {
    if (isDragging && selectedId) {
      addToHistory(elements);
    }
    setIsDragging(false);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setElements([...history[newIndex]]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setElements([...history[newIndex]]);
    }
  };

  const addElement = (type: ElementType) => {
    const newId = `element-${Date.now()}`;
    const newEl: EditorElement = {
      id: newId,
      type,
      x: 100, y: 100,
      width: type === "qr" ? 60 : type === "text" ? 400 : 100,
      height: type === "qr" ? 60 : type === "text" ? 40 : 100,
      rotation: 0, opacity: 1,
      content: type === "text" ? "Double click to edit" : type === "qr" ? "{verification_url}" : "",
      fontSize: type === "text" ? 16 : 12,
      fontFamily: "Inter",
      fontWeight: "400", fontStyle: "normal",
      textAlign: "center",
      color: "#000000", backgroundColor: "transparent",
      borderWidth: 0, borderColor: "#000", borderRadius: 0,
      shadowColor: "transparent", shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
      letterSpacing: 0, lineHeight: 1.4,
      locked: false, visible: true, zIndex: elements.length + 1,
    };
    const newElements = [...elements, newEl];
    setElements(newElements);
    setSelectedId(newId);
    addToHistory(newElements);
    setActiveTool("select");
  };

  const deleteElement = () => {
    if (!selectedId) return;
    const newElements = elements.filter((el) => el.id !== selectedId);
    setElements(newElements);
    setSelectedId(null);
    addToHistory(newElements);
  };

  const bringForward = () => {
    if (!selectedId) return;
    const idx = elements.findIndex((el) => el.id === selectedId);
    if (idx < elements.length - 1) {
      const newElements = [...elements];
      const temp = newElements[idx].zIndex;
      newElements[idx].zIndex = newElements[idx + 1].zIndex;
      newElements[idx + 1].zIndex = temp;
      [newElements[idx], newElements[idx + 1]] = [newElements[idx + 1], newElements[idx]];
      setElements(newElements);
      addToHistory(newElements);
    }
  };

  const sendBackward = () => {
    if (!selectedId) return;
    const idx = elements.findIndex((el) => el.id === selectedId);
    if (idx > 0) {
      const newElements = [...elements];
      const temp = newElements[idx].zIndex;
      newElements[idx].zIndex = newElements[idx - 1].zIndex;
      newElements[idx - 1].zIndex = temp;
      [newElements[idx], newElements[idx - 1]] = [newElements[idx - 1], newElements[idx]];
      setElements(newElements);
      addToHistory(newElements);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Delete" || e.key === "Backspace") {
      if (selectedId && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        deleteElement();
      }
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "y") {
      e.preventDefault();
      redo();
    }
  }, [selectedId, elements]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const renderElementContent = (el: EditorElement) => {
    switch (el.type) {
      case "text":
        return (
          <span
            style={{
              fontSize: el.fontSize,
              fontFamily: el.fontFamily,
              fontWeight: el.fontWeight,
              fontStyle: el.fontStyle,
              textAlign: el.textAlign as any,
              color: el.color,
              letterSpacing: el.letterSpacing,
              lineHeight: el.lineHeight,
            }}
            className="w-full h-full flex items-center overflow-hidden"
          >
            {el.content}
          </span>
        );
      case "qr":
        return (
          <div className="w-full h-full flex items-center justify-center bg-white rounded-sm">
            <div className="grid grid-cols-5 gap-0.5 w-3/4 h-3/4">
              {Array.from({ length: 25 }).map((_, i) => (
                <div
                  key={i}
                  className={`${[0,1,2,3,4,5,9,10,14,15,19,20,21,22,23,24].includes(i) ? "bg-black" : "bg-white"}`}
                />
              ))}
            </div>
          </div>
        );
      case "logo":
        return (
          <div className="w-full h-full flex items-center justify-center text-white font-bold"
            style={{ backgroundColor: "#7A0C12", borderRadius: el.borderRadius }}
          >
            {el.content}
          </div>
        );
      case "image":
        return (
          <div className="w-full h-full flex items-center justify-center bg-zinc-100 text-zinc-400 rounded">
            <Image className="w-6 h-6" />
          </div>
        );
      case "shape":
        return (
          <div className="w-full h-full" style={{ backgroundColor: el.backgroundColor || "#EEE", borderRadius: el.borderRadius }} />
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-screen bg-[#0A0A0A] flex flex-col">
      {/* Top Toolbar */}
      <div className="h-14 border-b border-white/[0.06] flex items-center justify-between px-4 bg-[#0A0A0A] shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard/templates")} className="p-2 rounded-lg hover:bg-white/[0.04] text-white/50 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-white/[0.06]" />
          <div className="flex items-center gap-1">
            <button onClick={undo} disabled={historyIndex === 0} className="p-2 rounded-lg hover:bg-white/[0.04] text-white/50 hover:text-white transition-colors disabled:opacity-30">
              <Undo2 className="w-4 h-4" />
            </button>
            <button onClick={redo} disabled={historyIndex >= history.length - 1} className="p-2 rounded-lg hover:bg-white/[0.04] text-white/50 hover:text-white transition-colors disabled:opacity-30">
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
          <div className="w-px h-5 bg-white/[0.06]" />
          {/* Tools */}
          <div className="flex items-center gap-1 bg-white/[0.04] rounded-xl p-1">
            {[
              { tool: "select", icon: MousePointer2 },
              { tool: "text", icon: Type },
              { tool: "image", icon: Image },
              { tool: "shape", icon: Square },
              { tool: "qr", icon: QrCode },
            ].map(({ tool, icon: Icon }) => (
              <button
                key={tool}
                onClick={() => setActiveTool(tool as any)}
                className={`p-2 rounded-lg transition-all ${
                  activeTool === tool ? "bg-[#7A0C12]/20 text-[#7A0C12]" : "text-white/40 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
          <div className="w-px h-5 bg-white/[0.06]" />
          <div className="flex items-center gap-1">
            <span className="text-xs text-white/40 mr-2">Canvas:</span>
            <button
              onClick={() => setCanvasBg("#FFFFFF")}
              className={`w-5 h-5 rounded border ${canvasBg === "#FFFFFF" ? "border-[#7A0C12] ring-1 ring-[#7A0C12]" : "border-white/[0.12]"} bg-white`}
            />
            <button
              onClick={() => setCanvasBg("#F8F8F8")}
              className={`w-5 h-5 rounded border ${canvasBg === "#F8F8F8" ? "border-[#7A0C12] ring-1 ring-[#7A0C12]" : "border-white/[0.12]"}`}
              style={{ background: "#F8F8F8" }}
            />
            <button
              onClick={() => setCanvasBg("#FFF8E7")}
              className={`w-5 h-5 rounded border ${canvasBg === "#FFF8E7" ? "border-[#7A0C12] ring-1 ring-[#7A0C12]" : "border-white/[0.12]"}`}
              style={{ background: "#FFF8E7" }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button onClick={() => setZoom(Math.max(25, zoom - 10))} className="p-1.5 rounded hover:bg-white/[0.04] text-white/40 hover:text-white">
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs text-white/50 w-10 text-center">{zoom}%</span>
            <button onClick={() => setZoom(Math.min(200, zoom + 10))} className="p-1.5 rounded hover:bg-white/[0.04] text-white/40 hover:text-white">
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setZoom(100)} className="p-1.5 rounded ml-1 hover:bg-white/[0.04] text-white/30 hover:text-white">
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
          <div className="w-px h-5 bg-white/[0.06]" />
          <button
            onClick={() => setSnapToGrid(!snapToGrid)}
            className={`p-2 rounded-lg transition-colors ${
              snapToGrid ? "bg-[#7A0C12]/10 text-[#7A0C12]" : "text-white/30 hover:text-white hover:bg-white/[0.04]"
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <Button className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-9 text-xs px-4">
            <Save className="w-3.5 h-3.5 mr-1.5" />
            Save
          </Button>
        </div>
      </div>

      {/* Main Editor Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Elements / Layers */}
        <div className="w-56 border-r border-white/[0.06] flex flex-col bg-[#0A0A0A] shrink-0">
          <div className="h-10 flex items-center border-b border-white/[0.06]">
            <button
              onClick={() => setShowLayers(true)}
              className={`flex-1 h-full text-xs font-medium transition-colors ${
                showLayers ? "text-white border-b-2 border-[#7A0C12]" : "text-white/30 hover:text-white/50"
              }`}
            >
              Elements
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {/* Add Element Buttons */}
            <button onClick={() => addElement("text")} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/[0.04] text-white/60 hover:text-white text-xs transition-colors">
              <Type className="w-3.5 h-3.5" />
              Add Text
            </button>
            <button onClick={() => addElement("qr")} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/[0.04] text-white/60 hover:text-white text-xs transition-colors">
              <QrCode className="w-3.5 h-3.5" />
              Add QR Code
            </button>
            <button onClick={() => addElement("image")} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/[0.04] text-white/60 hover:text-white text-xs transition-colors">
              <Image className="w-3.5 h-3.5" />
              Add Image
            </button>
            <button onClick={() => addElement("shape")} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/[0.04] text-white/60 hover:text-white text-xs transition-colors">
              <Square className="w-3.5 h-3.5" />
              Add Shape
            </button>
            <div className="h-px bg-white/[0.06] my-2" />
            {/* Layer list */}
            <div className="space-y-0.5">
              {[...elements].reverse().map((el) => (
                <div
                  key={el.id}
                  onClick={() => setSelectedId(el.id)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-colors text-xs ${
                    selectedId === el.id ? "bg-[#7A0C12]/10 text-white" : "text-white/40 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); updateElementWithHistory(el.id, { visible: !el.visible }); }}
                    className={`${el.visible ? "text-white/40" : "text-white/20"}`}
                  >
                    {el.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>
                  <GripVertical className="w-3 h-3 shrink-0 text-white/20" />
                  <span className="truncate flex-1 capitalize">{el.type}: {el.content.substring(0, 20)}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); updateElementWithHistory(el.id, { locked: !el.locked }); }}
                    className={`${el.locked ? "text-amber-400" : "text-white/20 hover:text-white/40"}`}
                  >
                    {el.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div
          ref={canvasRef}
          className="flex-1 flex items-center justify-center bg-[#0A0A0A] bg-[radial-gradient(ellipse_at_center,_rgba(122,12,18,0.03)_0%,_transparent_70%)] overflow-auto"
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
          onClick={handleCanvasClick}
        >
          <div
            className="relative shadow-2xl"
            style={{
              width: canvasWidth * (zoom / 100),
              height: canvasHeight * (zoom / 100),
              backgroundColor: canvasBg,
              borderRadius: 4,
            }}
          >
            {/* Grid overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: snapToGrid
                  ? `radial-gradient(circle, rgba(0,0,0,0.06) 0.5px, transparent 0.5px)`
                  : "none",
                backgroundSize: `${10 * (zoom / 100)}px ${10 * (zoom / 100)}px`,
              }}
            />
            {/* Elements */}
            {elements
              .filter((el) => el.visible)
              .sort((a, b) => a.zIndex - b.zIndex)
              .map((el) => (
                <div
                  key={el.id}
                  onMouseDown={(e) => handleElementMouseDown(e, el.id)}
                  className={`absolute cursor-move transition-shadow ${
                    selectedId === el.id ? "ring-2 ring-[#7A0C12]/60 ring-offset-1 ring-offset-transparent" : ""
                  }`}
                  style={{
                    left: el.x * (zoom / 100),
                    top: el.y * (zoom / 100),
                    width: el.width * (zoom / 100),
                    height: el.height * (zoom / 100),
                    opacity: el.opacity,
                    transform: `rotate(${el.rotation}deg)`,
                    zIndex: el.zIndex,
                    boxShadow: el.shadowBlur ? `${el.shadowOffsetX}px ${el.shadowOffsetY}px ${el.shadowBlur}px ${el.shadowColor}` : "none",
                  }}
                >
                  {renderElementContent(el)}
                  {/* Resize handles */}
                  {selectedId === el.id && (
                    <>
                      <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-white border-2 border-[#7A0C12] rounded-sm cursor-nw-resize" />
                      <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-white border-2 border-[#7A0C12] rounded-sm cursor-ne-resize" />
                      <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 bg-white border-2 border-[#7A0C12] rounded-sm cursor-sw-resize" />
                      <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-white border-2 border-[#7A0C12] rounded-sm cursor-se-resize" />
                    </>
                  )}
                </div>
              ))}
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        {selectedElement && (
          <div className="w-64 border-l border-white/[0.06] bg-[#0A0A0A] overflow-y-auto shrink-0">
            <div className="h-10 flex items-center border-b border-white/[0.06] px-4">
              <span className="text-xs font-medium text-white capitalize">
                {selectedElement.type} Properties
              </span>
            </div>
            <div className="p-4 space-y-5">
              {/* Content */}
              {selectedElement.type === "text" && (
                <div className="space-y-2">
                  <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Content</label>
                  <textarea
                    value={selectedElement.content}
                    onChange={(e) => updateElementWithHistory(selectedElement.id, { content: e.target.value })}
                    className="w-full h-20 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 placeholder:text-white/20 outline-none focus:border-[#7A0C12]/50 resize-none"
                  />
                </div>
              )}

              {/* Position */}
              <div className="space-y-2">
                <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Position</label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-white/30">X</span>
                    <input
                      type="number"
                      value={Math.round(selectedElement.x)}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { x: Number(e.target.value) })}
                      className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-white/30">Y</span>
                    <input
                      type="number"
                      value={Math.round(selectedElement.y)}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { y: Number(e.target.value) })}
                      className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                    />
                  </div>
                </div>
              </div>

              {/* Size */}
              <div className="space-y-2">
                <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Size</label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-white/30">Width</span>
                    <input
                      type="number"
                      value={Math.round(selectedElement.width)}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { width: Number(e.target.value) })}
                      className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-white/30">Height</span>
                    <input
                      type="number"
                      value={Math.round(selectedElement.height)}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { height: Number(e.target.value) })}
                      className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                    />
                  </div>
                </div>
              </div>

              {/* Rotation & Opacity */}
              <div className="space-y-2">
                <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Transform</label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-white/30">Rotation</span>
                    <input
                      type="number"
                      value={selectedElement.rotation}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { rotation: Number(e.target.value) })}
                      className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-white/30">Opacity</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={selectedElement.opacity}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { opacity: Number(e.target.value) })}
                      className="w-full h-8 accent-[#7A0C12]"
                    />
                  </div>
                </div>
              </div>

              {/* Typography */}
              {selectedElement.type === "text" && (
                <>
                  <div className="space-y-2">
                    <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Font</label>
                    <select
                      value={selectedElement.fontFamily}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { fontFamily: e.target.value })}
                      className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                    >
                      {fontFamilies.map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Style</label>
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedElement.fontWeight}
                        onChange={(e) => updateElementWithHistory(selectedElement.id, { fontWeight: e.target.value })}
                        className="flex-1 h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                      >
                        {fontWeights.map((w) => (
                          <option key={w} value={w}>{w}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={selectedElement.fontSize}
                        onChange={(e) => updateElementWithHistory(selectedElement.id, { fontSize: Number(e.target.value) })}
                        className="w-16 h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Alignment</label>
                    <div className="flex gap-1">
                      {[
                        { align: "left", icon: AlignLeft },
                        { align: "center", icon: AlignCenter },
                        { align: "right", icon: AlignRight },
                      ].map(({ align, icon: Icon }) => (
                        <button
                          key={align}
                          onClick={() => updateElementWithHistory(selectedElement.id, { textAlign: align })}
                          className={`p-1.5 rounded-lg transition-colors ${
                            selectedElement.textAlign === align
                              ? "bg-[#7A0C12]/10 text-[#7A0C12]"
                              : "text-white/30 hover:text-white hover:bg-white/[0.04]"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Letter Spacing</label>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.5"
                      value={selectedElement.letterSpacing}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { letterSpacing: Number(e.target.value) })}
                      className="w-full h-8 accent-[#7A0C12]"
                    />
                  </div>
                </>
              )}

              {/* Color */}
              <div className="space-y-2">
                <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">
                  {selectedElement.type === "text" ? "Text Color" : "Background"}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        if (selectedElement.type === "text") {
                          updateElementWithHistory(selectedElement.id, { color: c });
                        } else {
                          updateElementWithHistory(selectedElement.id, { backgroundColor: c });
                        }
                      }}
                      className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 ${
                        (selectedElement.type === "text" ? selectedElement.color : selectedElement.backgroundColor) === c
                          ? "border-white ring-1 ring-white scale-110"
                          : "border-white/[0.12]"
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Border */}
              <div className="space-y-2">
                <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Border</label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-white/30">Width</span>
                    <input
                      type="number"
                      value={selectedElement.borderWidth}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { borderWidth: Number(e.target.value) })}
                      className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-white/30">Radius</span>
                    <input
                      type="number"
                      value={selectedElement.borderRadius}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { borderRadius: Number(e.target.value) })}
                      className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                    />
                  </div>
                </div>
              </div>

              {/* Shadow */}
              <div className="space-y-2">
                <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Shadow</label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-white/30">Blur</span>
                    <input
                      type="number"
                      value={selectedElement.shadowBlur}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { shadowBlur: Number(e.target.value) })}
                      className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 outline-none focus:border-[#7A0C12]/50"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-white/30">Color</span>
                    <input
                      type="color"
                      value={selectedElement.shadowColor === "transparent" ? "#000000" : selectedElement.shadowColor}
                      onChange={(e) => updateElementWithHistory(selectedElement.id, { shadowColor: e.target.value })}
                      className="w-full h-8 rounded-lg bg-white/[0.04] border border-white/[0.06]"
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                <div className="flex gap-2">
                  <button onClick={bringForward} className="flex-1 px-3 py-2 rounded-xl border border-white/[0.06] text-xs text-white/50 hover:text-white hover:bg-white/[0.04] transition-colors">
                    Bring Forward
                  </button>
                  <button onClick={sendBackward} className="flex-1 px-3 py-2 rounded-xl border border-white/[0.06] text-xs text-white/50 hover:text-white hover:bg-white/[0.04] transition-colors">
                    Send Backward
                  </button>
                </div>
                <button
                  onClick={deleteElement}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-red-500/20 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Element
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="h-8 border-t border-white/[0.06] flex items-center justify-between px-4 bg-[#0A0A0A] shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-white/30">{canvasWidth} × {canvasHeight}px</span>
          <span className="text-[10px] text-white/20">•</span>
          <span className="text-[10px] text-white/30">{elements.length} elements</span>
          {selectedElement && (
            <>
              <span className="text-[10px] text-white/20">•</span>
              <span className="text-[10px] text-white/30 capitalize">{selectedElement.type} selected</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-white/20">
            {historyIndex > 0 ? `${historyIndex} undo` : "No changes"}
          </span>
        </div>
      </div>
    </div>
  );
}
