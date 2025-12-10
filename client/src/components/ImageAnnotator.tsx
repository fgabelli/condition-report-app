import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { 
  ArrowRight, Circle, Square, Minus, Type, Highlighter, 
  Undo2, Redo2, Trash2, Download, ZoomIn, ZoomOut
} from "lucide-react";
import { ANNOTATION_COLORS } from "@shared/constants";
import { nanoid } from "nanoid";

export type AnnotationType = "arrow" | "circle" | "rectangle" | "line" | "text" | "highlighter";

export interface Annotation {
  id: string;
  type: AnnotationType;
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  width?: number;
  height?: number;
  radius?: number;
  color: string;
  strokeWidth?: number;
  text?: string;
}

interface ImageAnnotatorProps {
  imageUrl: string;
  annotations: Annotation[];
  onAnnotationsChange: (annotations: Annotation[]) => void;
  readOnly?: boolean;
}

const TOOLS: { type: AnnotationType; icon: React.ReactNode; label: string }[] = [
  { type: "arrow", icon: <ArrowRight className="h-4 w-4" />, label: "Freccia" },
  { type: "circle", icon: <Circle className="h-4 w-4" />, label: "Cerchio" },
  { type: "rectangle", icon: <Square className="h-4 w-4" />, label: "Rettangolo" },
  { type: "line", icon: <Minus className="h-4 w-4" />, label: "Linea" },
  { type: "text", icon: <Type className="h-4 w-4" />, label: "Testo" },
  { type: "highlighter", icon: <Highlighter className="h-4 w-4" />, label: "Evidenziatore" },
];

export function ImageAnnotator({ 
  imageUrl, 
  annotations, 
  onAnnotationsChange,
  readOnly = false 
}: ImageAnnotatorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedTool, setSelectedTool] = useState<AnnotationType>("arrow");
  const [selectedColor, setSelectedColor] = useState<string>(ANNOTATION_COLORS[0]);
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentAnnotation, setCurrentAnnotation] = useState<Annotation | null>(null);
  const [history, setHistory] = useState<Annotation[][]>([annotations]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [textInput, setTextInput] = useState("");
  const [textPosition, setTextPosition] = useState<{ x: number; y: number } | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Load image
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
    };
    img.src = imageUrl;
  }, [imageUrl]);

  // Draw canvas
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const img = imageRef.current;
    
    if (!canvas || !ctx || !img || !imageLoaded) return;

    canvas.width = img.width * zoom;
    canvas.height = img.height * zoom;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Draw annotations
    const allAnnotations = currentAnnotation 
      ? [...annotations, currentAnnotation] 
      : annotations;

    allAnnotations.forEach(ann => {
      ctx.strokeStyle = ann.color;
      ctx.fillStyle = ann.color;
      ctx.lineWidth = (ann.strokeWidth || strokeWidth) * zoom;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const x = ann.x * zoom;
      const y = ann.y * zoom;
      const x2 = (ann.x2 || 0) * zoom;
      const y2 = (ann.y2 || 0) * zoom;

      switch (ann.type) {
        case "arrow":
          drawArrow(ctx, x, y, x2, y2);
          break;
        case "circle":
          const radius = ann.radius ? ann.radius * zoom : Math.sqrt((x2 - x) ** 2 + (y2 - y) ** 2);
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.stroke();
          break;
        case "rectangle":
          ctx.strokeRect(x, y, x2 - x, y2 - y);
          break;
        case "line":
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          break;
        case "text":
          ctx.font = `${16 * zoom}px Arial`;
          ctx.fillText(ann.text || "", x, y);
          break;
        case "highlighter":
          ctx.globalAlpha = 0.3;
          ctx.fillRect(x, y, x2 - x, y2 - y);
          ctx.globalAlpha = 1;
          break;
      }
    });
  }, [annotations, currentAnnotation, imageLoaded, zoom, strokeWidth]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const drawArrow = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
    const headLength = 15 * zoom;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLength * Math.cos(angle - Math.PI / 6), y2 - headLength * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLength * Math.cos(angle + Math.PI / 6), y2 - headLength * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
  };

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / zoom,
      y: (e.clientY - rect.top) / zoom,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    const pos = getMousePos(e);
    
    if (selectedTool === "text") {
      setTextPosition(pos);
      return;
    }
    
    setIsDrawing(true);
    setCurrentAnnotation({
      id: nanoid(),
      type: selectedTool,
      x: pos.x,
      y: pos.y,
      x2: pos.x,
      y2: pos.y,
      color: selectedColor,
      strokeWidth,
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentAnnotation || readOnly) return;
    const pos = getMousePos(e);
    
    setCurrentAnnotation(prev => prev ? {
      ...prev,
      x2: pos.x,
      y2: pos.y,
      radius: selectedTool === "circle" 
        ? Math.sqrt((pos.x - prev.x) ** 2 + (pos.y - prev.y) ** 2)
        : undefined,
    } : null);
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentAnnotation || readOnly) return;
    setIsDrawing(false);
    
    const newAnnotations = [...annotations, currentAnnotation];
    onAnnotationsChange(newAnnotations);
    
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newAnnotations);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    
    setCurrentAnnotation(null);
  };

  const handleTextSubmit = () => {
    if (!textPosition || !textInput.trim()) {
      setTextPosition(null);
      setTextInput("");
      return;
    }
    
    const newAnnotation: Annotation = {
      id: nanoid(),
      type: "text",
      x: textPosition.x,
      y: textPosition.y,
      color: selectedColor,
      text: textInput,
    };
    
    const newAnnotations = [...annotations, newAnnotation];
    onAnnotationsChange(newAnnotations);
    
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newAnnotations);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    
    setTextPosition(null);
    setTextInput("");
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      onAnnotationsChange(history[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      onAnnotationsChange(history[historyIndex + 1]);
    }
  };

  const clearAll = () => {
    onAnnotationsChange([]);
    const newHistory = [...history, []];
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const downloadAnnotated = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const link = document.createElement("a");
    link.download = "annotated-image.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (!imageLoaded) {
    return (
      <div className="flex items-center justify-center h-64 bg-muted rounded-lg">
        <span className="text-muted-foreground">Caricamento immagine...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2 p-2 bg-muted rounded-lg">
          {/* Tools */}
          <div className="flex gap-1 border-r pr-2 mr-2">
            {TOOLS.map(tool => (
              <Button
                key={tool.type}
                variant={selectedTool === tool.type ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedTool(tool.type)}
                title={tool.label}
              >
                {tool.icon}
              </Button>
            ))}
          </div>

          {/* Colors */}
          <div className="flex gap-1 border-r pr-2 mr-2">
            {ANNOTATION_COLORS.map(color => (
              <button
                key={color}
                className={`w-6 h-6 rounded-full border-2 ${
                  selectedColor === color ? "border-primary" : "border-transparent"
                }`}
                style={{ backgroundColor: color }}
                onClick={() => setSelectedColor(color)}
              />
            ))}
          </div>

          {/* Stroke width */}
          <div className="flex items-center gap-2 border-r pr-2 mr-2 min-w-[120px]">
            <span className="text-xs text-muted-foreground">Spessore:</span>
            <Slider
              value={[strokeWidth]}
              onValueChange={([v]) => setStrokeWidth(v)}
              min={1}
              max={10}
              step={1}
              className="w-20"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={undo} disabled={historyIndex === 0}>
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={redo} disabled={historyIndex >= history.length - 1}>
              <Redo2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setZoom(z => Math.min(2, z + 0.25))}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={downloadAnnotated}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Text input popup */}
      {textPosition && (
        <div 
          className="absolute z-10 bg-background border rounded-lg p-2 shadow-lg"
          style={{ 
            left: textPosition.x * zoom + (containerRef.current?.offsetLeft || 0),
            top: textPosition.y * zoom + (containerRef.current?.offsetTop || 0),
          }}
        >
          <Input
            autoFocus
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTextSubmit();
              if (e.key === "Escape") {
                setTextPosition(null);
                setTextInput("");
              }
            }}
            placeholder="Inserisci testo..."
            className="w-48"
          />
          <div className="flex gap-2 mt-2">
            <Button size="sm" onClick={handleTextSubmit}>OK</Button>
            <Button size="sm" variant="ghost" onClick={() => {
              setTextPosition(null);
              setTextInput("");
            }}>Annulla</Button>
          </div>
        </div>
      )}

      {/* Canvas */}
      <div ref={containerRef} className="overflow-auto border rounded-lg bg-muted/50 max-h-[600px]">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={readOnly ? "cursor-default" : "cursor-crosshair"}
        />
      </div>
    </div>
  );
}
