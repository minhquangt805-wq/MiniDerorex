"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FlipHorizontal2,
  Flower2,
  Gift,
  Layers,
  Maximize2,
  Minus,
  Moon,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  ShoppingCart,
  Sun,
  Trash2,
  Undo2,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  BOUQUET_ADDONS,
  BOUQUET_PRESETS,
  FLOWER_STEMS,
  PlacedStem,
  WRAPPING_PAPERS,
  autoArrangeStems,
  computeNaturalStemRotation,
  getPaperById,
  getStemById,
} from "@/data/bouquetBuilder";
import { formatVND } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "./ModalDialog";

const DRAG_THRESHOLD_PX = 4;
const MAX_HISTORY = 30;
const STAGE_TILT_DEG = -8;
const STAGE_TILT_RAD = (STAGE_TILT_DEG * Math.PI) / 180;

const FAIRY_LIGHTS_POINTS = [
  { x: 35, y: 26, size: 11 },
  { x: 43, y: 22, size: 9 },
  { x: 52, y: 28, size: 12 },
  { x: 61, y: 24, size: 10 },
  { x: 66, y: 33, size: 9 },
  { x: 36, y: 37, size: 10 },
  { x: 45, y: 39, size: 12 },
  { x: 56, y: 40, size: 11 },
  { x: 49, y: 18, size: 9 },
  { x: 40, y: 32, size: 10 },
  { x: 62, y: 38, size: 10 },
];

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function makeUid(): string {
  return `st_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function getDepthBrightness(zIndex: number, nightMode: boolean): number {
  const base = zIndex < 18 ? 0.92 : zIndex < 34 ? 0.99 : 1.03;
  return nightMode ? base * 0.92 : base;
}

/**
 * Converts viewport pointer coordinates into local (0..100%) stage coordinates,
 * compensating accurately for the -8deg tabletop bouquet lay angle.
 */
function clientToStagePercent(
  clientX: number,
  clientY: number,
  stageEl: HTMLElement,
  angled: boolean
): { x: number; y: number } {
  const rect = stageEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;

  if (!angled) {
    return {
      x: (dx / rect.width + 0.5) * 100,
      y: (dy / rect.height + 0.5) * 100,
    };
  }

  // Un-rotate pointer vector by -STAGE_TILT_RAD (+8deg) and account for bounding box expansion
  const cosA = Math.cos(-STAGE_TILT_RAD);
  const sinA = Math.sin(-STAGE_TILT_RAD);
  const scaleFactor =
    Math.abs(Math.cos(STAGE_TILT_RAD)) + Math.abs(Math.sin(STAGE_TILT_RAD));
  const innerW = rect.width / scaleFactor;
  const innerH = rect.height / scaleFactor;
  const localX = dx * cosA - dy * sinA;
  const localY = dx * sinA + dy * cosA;

  return {
    x: (localX / innerW + 0.5) * 100,
    y: (localY / innerH + 0.5) * 100,
  };
}

/** Golden hand-drawn curling yarn accent beneath "Tự mix bó hoa" */
function GoldenYarnSwirl() {
  return (
    <svg
      viewBox="0 0 260 44"
      fill="none"
      aria-hidden="true"
      className="mt-1 h-9 w-[230px] sm:w-[255px]"
    >
      <path
        d="M6 12C56 14 96 34 156 34C188 34 218 28 214 16C211 7 195 9 194 19C193 30 218 35 254 27"
        stroke="#E3AA38"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

const INITIAL_PRESET = BOUQUET_PRESETS[0];

export function BouquetBuilderStudio({
  onOpenWholesale,
}: {
  onOpenWholesale?: () => void;
}) {
  const { addCustomBouquetToCart, showToast } = useStore();

  const [leftTab, setLeftTab] = useState<"paper" | "preset">("preset");
  const [activePresetId, setActivePresetId] = useState<string>(
    INITIAL_PRESET.id
  );
  const [paperId, setPaperId] = useState<string>(INITIAL_PRESET.paperId);
  const [addonIds, setAddonIds] = useState<string[]>(INITIAL_PRESET.addonIds);
  const [placedStems, setPlacedStems] = useState<PlacedStem[]>(() =>
    INITIAL_PRESET.stems.map((s) => ({ ...s, uid: makeUid() }))
  );
  const [bouquetQty, setBouquetQty] = useState<number>(1);
  const [addonsExpanded, setAddonsExpanded] = useState<boolean>(false);

  const [undoStack, setUndoStack] = useState<PlacedStem[][]>([]);
  const [redoStack, setRedoStack] = useState<PlacedStem[][]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [isDragOverStage, setIsDragOverStage] = useState(false);
  const [draggingUid, setDraggingUid] = useState<string | null>(null);
  const [enable3DDepth] = useState(true);
  const [naturalStemAngle] = useState(true);
  const [angledLay, setAngledLay] = useState(true);
  const [nightMode, setNightMode] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [bouquetTitle, setBouquetTitle] = useState(
    `Bó Hoa ${INITIAL_PRESET.name} — DecoreX`
  );
  const [cardMessage, setCardMessage] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewPngUrl, setPreviewPngUrl] = useState<string | null>(null);
  const [isRenderingPreview, setIsRenderingPreview] = useState(false);

  // Flower carousel state (5 pages of 3 stems = 15 stems)
  const carouselRef = useRef<HTMLDivElement>(null);
  const totalPages = Math.ceil(FLOWER_STEMS.length / 3);
  const [carouselPage, setCarouselPage] = useState(0);
  const [carouselStatus, setCarouselStatus] = useState("");
  const pendingPageRef = useRef<number | null>(null);
  const settledPageRef = useRef<number>(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const announceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragSnapshotRef = useRef<PlacedStem[] | null>(null);
  const dragSessionRef = useRef<{
    uid: string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    offsetPctX: number;
    offsetPctY: number;
    hasMoved: boolean;
  } | null>(null);

  const selectedPaper = getPaperById(paperId);
  const hasFairyLights = addonIds.includes("den-led");
  const hasClearBag = addonIds.includes("tui-kinh");

  const announce = useCallback((msg: string) => {
    setLiveAnnouncement("");
    if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    requestAnimationFrame(() => {
      setLiveAnnouncement(msg);
      announceTimerRef.current = setTimeout(() => setLiveAnnouncement(""), 1400);
    });
  }, []);

  // Carousel scroll tracking & settled-scroll polite status (modern-web-guidance: carousel)
  useEffect(() => {
    const track = carouselRef.current;
    if (!track) return;

    let rafId = 0;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    const computePage = () => {
      const pageWidth = Math.max(1, track.clientWidth);
      return clamp(
        Math.round(track.scrollLeft / pageWidth),
        0,
        totalPages - 1
      );
    };

    const onScroll = () => {
      if (pendingPageRef.current !== null) return;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const nextPage = computePage();
        setCarouselPage((prev) => (prev === nextPage ? prev : nextPage));
      });
    };

    const onSettle = () => {
      const settled = computePage();
      pendingPageRef.current = null;
      setCarouselPage(settled);
      if (settled !== settledPageRef.current) {
        settledPageRef.current = settled;
        setCarouselStatus(`Trang hoa ${settled + 1} trên ${totalPages}`);
      }
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    const supportsScrollEnd = "onscrollend" in window;
    const onDebouncedScroll = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(onSettle, 140);
    };

    if (supportsScrollEnd) {
      track.addEventListener("scrollend", onSettle);
    } else {
      track.addEventListener("scroll", onDebouncedScroll, { passive: true });
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (debounceTimer) clearTimeout(debounceTimer);
      track.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", onSettle);
      } else {
        track.removeEventListener("scroll", onDebouncedScroll);
      }
    };
  }, [totalPages]);

  const scrollToCarouselPage = (targetPage: number) => {
    const track = carouselRef.current;
    if (!track) return;
    const wrapped = ((targetPage % totalPages) + totalPages) % totalPages;
    pendingPageRef.current = wrapped;
    setCarouselPage(wrapped);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: wrapped * (track.clientWidth + 10.4),
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const commitStems = useCallback(
    (updater: (prev: PlacedStem[]) => PlacedStem[]) => {
      setPlacedStems((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        setUndoStack((h) => [...h.slice(-(MAX_HISTORY - 1)), prev]);
        setRedoStack([]);
        return next;
      });
    },
    []
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prevSnapshot = undoStack[undoStack.length - 1];
    setUndoStack((h) => h.slice(0, -1));
    setRedoStack((r) => [...r, placedStems]);
    setPlacedStems(prevSnapshot);
    setSelectedUid(null);
    announce("Đã hoàn tác bước vừa rồi");
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextSnapshot = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((h) => [...h, placedStems]);
    setPlacedStems(nextSnapshot);
    setSelectedUid(null);
    announce("Đã khôi phục bước vừa hoàn tác");
  };

  const toggleAddon = (id: string) => {
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleNightMode = () => {
    setNightMode((prev) => {
      const next = !prev;
      if (next && !addonIds.includes("den-led")) {
        setAddonIds((a) => [...a, "den-led"]);
        showToast("Đã bật kèm Dây đèn LED đom đóm để ngắm ánh sáng buổi tối!");
      }
      return next;
    });
  };

  const addStem = useCallback(
    (stemId: string, dropX?: number, dropY?: number) => {
      const def = getStemById(stemId);
      if (!def) return;

      let createdUid = "";
      commitStems((prev) => {
        const count = prev.length;
        const spreadOffsets = [0, -9, 9, -15, 15, -5, 5, -12, 12, -17, 17];
        const offset = spreadOffsets[count % spreadOffsets.length];
        const existingCharms = prev.filter(
          (s) => getStemById(s.stemId)?.category === "charm"
        ).length;
        const defaultX =
          def.category === "charm"
            ? clamp(
                50 +
                  (existingCharms % 2 === 0
                    ? 0
                    : existingCharms % 4 === 1
                      ? -7
                      : 7),
                38,
                62
              )
            : clamp(50 + offset, 30, 70);
        const defaultY =
          def.category === "charm"
            ? 32
            : def.id === "la-khuynh-diep"
              ? 20
              : clamp(21 + Math.floor(count / 4) * 6, 18, 36);

        const finalX = dropX !== undefined ? clamp(dropX, 24, 76) : defaultX;
        const finalY = dropY !== undefined ? clamp(dropY, 14, 45) : defaultY;
        const autoTilt = computeNaturalStemRotation(
          finalX,
          finalY,
          def.category === "charm"
        );
        const maxZ = prev.reduce((m, s) => Math.max(m, s.zIndex), 18);
        const nextZ =
          def.id === "la-khuynh-diep"
            ? 12
            : def.category === "charm"
              ? Math.min(68, Math.max(58, maxZ + 2))
              : Math.min(54, maxZ + 1);

        const newItem: PlacedStem = {
          uid: makeUid(),
          stemId,
          x: Math.round(finalX * 10) / 10,
          y: Math.round(finalY * 10) / 10,
          rotation: autoTilt,
          scale: def.defaultScale,
          zIndex: nextZ,
          flipX: finalX > 52,
        };
        createdUid = newItem.uid;
        return [...prev, newItem];
      });
      if (createdUid) setSelectedUid(createdUid);
      announce(`Đã cắm thêm ${def.shortName} vào bó hoa`);
    },
    [announce, commitStems]
  );

  const removeOneStemByType = (stemId: string) => {
    commitStems((prev) => {
      const lastIdx = [...prev]
        .map((s, i) => (s.stemId === stemId ? i : -1))
        .filter((i) => i >= 0)
        .pop();
      if (lastIdx === undefined) return prev;
      return prev.filter((_, idx) => idx !== lastIdx);
    });
    announce("Đã bớt 1 nhành khỏi bó hoa");
  };

  const moveStemTo = useCallback(
    (uid: string, nextX: number, nextY: number, recordHistory = false) => {
      const applyMove = (prev: PlacedStem[]) =>
        prev.map((s) => {
          if (s.uid !== uid) return s;
          const clampedX = Math.round(clamp(nextX, 22, 78) * 10) / 10;
          const clampedY = Math.round(clamp(nextY, 12, 48) * 10) / 10;
          const def = getStemById(s.stemId);
          return {
            ...s,
            x: clampedX,
            y: clampedY,
            rotation: naturalStemAngle
              ? computeNaturalStemRotation(
                  clampedX,
                  clampedY,
                  def?.category === "charm"
                )
              : s.rotation,
          };
        });

      if (recordHistory) {
        commitStems(applyMove);
      } else {
        setPlacedStems(applyMove);
      }
    },
    [naturalStemAngle, commitStems]
  );

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enable3DDepth || draggingUid || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rx: Number((-ny * 4.2).toFixed(2)),
      ry: Number((nx * 5.8).toFixed(2)),
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const handleCatalogDragStart = (
    e: React.DragEvent<HTMLElement>,
    stemId: string
  ) => {
    e.dataTransfer.setData("text/plain", stemId);
    e.dataTransfer.effectAllowed = "copy";
  };

  const handleStageDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    if (!isDragOverStage) setIsDragOverStage(true);
  };

  const handleStageDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOverStage(false);
    }
  };

  const handleStageDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverStage(false);
    const stemId = e.dataTransfer.getData("text/plain");
    if (!stemId || !stageRef.current) return;

    const pt = clientToStagePercent(
      e.clientX,
      e.clientY,
      stageRef.current,
      angledLay
    );
    addStem(stemId, pt.x, pt.y - 4);
  };

  const handleStemPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    stem: PlacedStem
  ) => {
    if (e.button !== 0 || !stageRef.current) return;
    e.stopPropagation();
    setSelectedUid(stem.uid);

    const pt = clientToStagePercent(
      e.clientX,
      e.clientY,
      stageRef.current,
      angledLay
    );

    dragSnapshotRef.current = placedStems;
    dragSessionRef.current = {
      uid: stem.uid,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      offsetPctX: pt.x - stem.x,
      offsetPctY: pt.y - stem.y,
      hasMoved: false,
    };

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStemPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const session = dragSessionRef.current;
    if (!session || !stageRef.current) return;
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;

    const dx = e.clientX - session.startClientX;
    const dy = e.clientY - session.startClientY;
    if (!session.hasMoved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;

    if (!session.hasMoved) {
      session.hasMoved = true;
      setDraggingUid(session.uid);
      setTilt({ rx: 0, ry: 0 });
    }

    const pt = clientToStagePercent(
      e.clientX,
      e.clientY,
      stageRef.current,
      angledLay
    );
    moveStemTo(
      session.uid,
      pt.x - session.offsetPctX,
      pt.y - session.offsetPctY,
      false
    );
  };

  const handleStemLostCapture = () => {
    const session = dragSessionRef.current;
    if (session?.hasMoved && dragSnapshotRef.current) {
      const beforeDrag = dragSnapshotRef.current;
      setUndoStack((h) => [...h.slice(-(MAX_HISTORY - 1)), beforeDrag]);
      setRedoStack([]);
    }
    dragSnapshotRef.current = null;
    dragSessionRef.current = null;
    setDraggingUid(null);
  };

  const handleStemKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    stem: PlacedStem
  ) => {
    const step = 2.5;
    const def = getStemById(stem.stemId);
    const label = def?.shortName || "Cành hoa";

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveStemTo(stem.uid, stem.x - step, stem.y, true);
      announce(`${label} di chuyển sang trái`);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      moveStemTo(stem.uid, stem.x + step, stem.y, true);
      announce(`${label} di chuyển sang phải`);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveStemTo(stem.uid, stem.x, stem.y - step, true);
      announce(`${label} di chuyển lên trên`);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      moveStemTo(stem.uid, stem.x, stem.y + step, true);
      announce(`${label} di chuyển xuống dưới`);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      removePlacedStem(stem.uid);
    }
  };

  const updateSelectedStem = (updater: (s: PlacedStem) => PlacedStem) => {
    if (!selectedUid) return;
    commitStems((prev) =>
      prev.map((s) => (s.uid === selectedUid ? updater(s) : s))
    );
  };

  const removePlacedStem = (uid: string) => {
    commitStems((prev) => prev.filter((s) => s.uid !== uid));
    setSelectedUid((curr) => (curr === uid ? null : curr));
    announce("Đã bỏ nhành hoa khỏi bó");
  };

  const duplicateSelectedStem = () => {
    const target = placedStems.find((s) => s.uid === selectedUid);
    if (!target) return;
    const nextX = clamp(target.x + 6, 24, 76);
    const nextY = clamp(target.y + 2, 14, 46);
    const def = getStemById(target.stemId);
    const clone: PlacedStem = {
      ...target,
      uid: makeUid(),
      x: nextX,
      y: nextY,
      rotation: naturalStemAngle
        ? computeNaturalStemRotation(nextX, nextY, def?.category === "charm")
        : clamp(target.rotation + 8, -40, 40),
      zIndex: Math.min(68, target.zIndex + 2),
    };
    commitStems((prev) => [...prev, clone]);
    setSelectedUid(clone.uid);
  };

  const handleAutoArrange = () => {
    commitStems((prev) => autoArrangeStems(prev));
    showToast("Đã tự động xếp bó hoa dáng tròn tự nhiên chuẩn tiệm!");
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = BOUQUET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setPaperId(preset.paperId);
    setAddonIds(preset.addonIds);
    commitStems(() => preset.stems.map((s) => ({ ...s, uid: makeUid() })));
    setSelectedUid(null);
    setBouquetTitle(`Bó Hoa ${preset.name} — DecoreX`);
    showToast(`Đã chọn mẫu "${preset.name}" — bạn tự do thêm bớt hoa nhé!`);
  };

  const stemCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const st of placedStems) {
      counts[st.stemId] = (counts[st.stemId] || 0) + 1;
    }
    return counts;
  }, [placedStems]);

  const pricing = useMemo(() => {
    const stemRows = Object.entries(stemCounts)
      .map(([id, qty]) => {
        const def = getStemById(id);
        if (!def) return null;
        return {
          id,
          name: def.shortName,
          qty,
          unitPrice: def.price,
          subtotal: def.price * qty,
        };
      })
      .filter((r): r is NonNullable<typeof r> => Boolean(r));

    const stemsTotal = stemRows.reduce((s, r) => s + r.subtotal, 0);
    const addonsSelected = BOUQUET_ADDONS.filter((a) =>
      addonIds.includes(a.id)
    );
    const addonsTotal = addonsSelected.reduce((s, a) => s + a.price, 0);
    const unitTotal = selectedPaper.price + stemsTotal + addonsTotal;

    return {
      stemRows,
      stemsTotal,
      addonsSelected,
      addonsTotal,
      unitTotal,
      grandTotal: unitTotal * bouquetQty,
    };
  }, [stemCounts, selectedPaper, addonIds, bouquetQty]);

  const selectedStemObj =
    placedStems.find((s) => s.uid === selectedUid) || null;
  const selectedStemDef = selectedStemObj
    ? getStemById(selectedStemObj.stemId)
    : null;

  const renderPhotorealPng = useCallback(
    async (size = 1440): Promise<string> => {
      try {
        const S = size;
        const canvas = document.createElement("canvas");
        canvas.width = S;
        canvas.height = S;
        const ctx = canvas.getContext("2d");
        if (!ctx) return "/images/hero/decorex-sunlit-editorial.jpg";

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        const bgGrad = ctx.createRadialGradient(
          S * 0.5,
          S * 0.4,
          S * 0.04,
          S * 0.5,
          S * 0.5,
          S * 0.68
        );
        if (nightMode) {
          bgGrad.addColorStop(0, "#382C25");
          bgGrad.addColorStop(1, "#1A1410");
        } else {
          bgGrad.addColorStop(0, "#FFFDFB");
          bgGrad.addColorStop(0.65, "#F3ECE1");
          bgGrad.addColorStop(1, "#E7DDD0");
        }
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, S, S);

        const [backImg, frontImg] = await Promise.all([
          loadImg(selectedPaper.backImage),
          loadImg(selectedPaper.frontImage),
        ]);

        ctx.save();
        ctx.shadowColor = "rgba(44, 32, 22, 0.16)";
        ctx.shadowBlur = S * 0.024;
        ctx.shadowOffsetY = S * 0.012;
        ctx.drawImage(backImg, S * 0.02, S * 0.04, S * 0.96, S * 0.96);
        ctx.restore();

        ctx.save();
        const aoGrad = ctx.createRadialGradient(
          S * 0.5,
          S * 0.47,
          S * 0.02,
          S * 0.5,
          S * 0.47,
          S * 0.22
        );
        aoGrad.addColorStop(0, "rgba(38, 24, 14, 0.34)");
        aoGrad.addColorStop(0.55, "rgba(44, 28, 16, 0.15)");
        aoGrad.addColorStop(1, "rgba(44, 28, 16, 0)");
        ctx.fillStyle = aoGrad;
        ctx.beginPath();
        ctx.ellipse(S * 0.5, S * 0.47, S * 0.2, S * 0.17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(S, 0);
        ctx.lineTo(S, S * 0.43);
        ctx.lineTo(S * 0.66, S * 0.46);
        ctx.lineTo(S * 0.58, S * 0.6);
        ctx.lineTo(S * 0.5, S * 0.7);
        ctx.lineTo(S * 0.42, S * 0.6);
        ctx.lineTo(S * 0.34, S * 0.46);
        ctx.lineTo(0, S * 0.43);
        ctx.closePath();
        ctx.clip();

        const sorted = [...placedStems].sort((a, b) => a.zIndex - b.zIndex);
        const uniqueUrls = Array.from(
          new Set(
            sorted
              .map((s) => getStemById(s.stemId)?.imageUrl)
              .filter((u): u is string => Boolean(u))
          )
        );
        const loadedMap = new Map<string, HTMLImageElement>();
        await Promise.all(
          uniqueUrls.map(async (url) => {
            loadedMap.set(url, await loadImg(url));
          })
        );

        for (const st of sorted) {
          const def = getStemById(st.stemId);
          if (!def) continue;
          const img = loadedMap.get(def.imageUrl);
          if (!img) continue;

          const drawW = (def.widthPct / 100) * S * st.scale;
          const drawH =
            drawW * (img.naturalHeight / Math.max(1, img.naturalWidth));
          const cx = (st.x / 100) * S;
          const cy = (st.y / 100) * S;
          const bright = getDepthBrightness(st.zIndex, nightMode);

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((st.rotation * Math.PI) / 180);
          if (st.flipX) ctx.scale(-1, 1);
          ctx.filter = `brightness(${bright.toFixed(2)}) contrast(1.02)`;
          ctx.shadowColor =
            st.zIndex >= 38
              ? "rgba(38, 24, 16, 0.30)"
              : "rgba(38, 24, 16, 0.22)";
          ctx.shadowBlur = S * 0.015;
          ctx.shadowOffsetX = (st.flipX ? -1 : 1) * S * 0.003;
          ctx.shadowOffsetY = S * 0.008;
          ctx.drawImage(img, -drawW / 2, -drawH * 0.22, drawW, drawH);
          ctx.restore();
        }

        const lipGrad = ctx.createLinearGradient(0, S * 0.38, 0, S * 0.56);
        lipGrad.addColorStop(0, "rgba(38, 24, 14, 0)");
        lipGrad.addColorStop(0.55, "rgba(38, 24, 14, 0.22)");
        lipGrad.addColorStop(1, "rgba(38, 24, 14, 0.36)");
        ctx.fillStyle = lipGrad;
        ctx.fillRect(S * 0.28, S * 0.38, S * 0.44, S * 0.24);
        ctx.restore();

        ctx.save();
        ctx.shadowColor = "rgba(38, 26, 18, 0.22)";
        ctx.shadowBlur = S * 0.018;
        ctx.shadowOffsetY = S * 0.006;
        ctx.drawImage(frontImg, S * 0.02, S * 0.04, S * 0.96, S * 0.96);
        ctx.restore();

        if (hasFairyLights) {
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          for (const pt of FAIRY_LIGHTS_POINTS) {
            const lx = (pt.x / 100) * S;
            const ly = (pt.y / 100) * S;
            const rad = (pt.size / 960) * S * 3.8;
            const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
            g.addColorStop(0, "rgba(255, 252, 224, 0.98)");
            g.addColorStop(0.3, "rgba(255, 214, 120, 0.72)");
            g.addColorStop(1, "rgba(255, 175, 70, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(lx, ly, rad, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        ctx.fillStyle = nightMode
          ? "rgba(245, 235, 220, 0.65)"
          : "rgba(120, 102, 86, 0.75)";
        ctx.font = `italic ${Math.round(S * 0.022)}px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.fillText("DecoreX • Bó Hoa Len Tự Thiết Kế", S / 2, S - S * 0.022);

        return canvas.toDataURL("image/png");
      } catch {
        return "/images/hero/decorex-sunlit-editorial.jpg";
      }
    },
    [placedStems, selectedPaper, hasFairyLights, nightMode]
  );

  const handleOpenZoomPreview = async () => {
    if (placedStems.length === 0) {
      showToast("Hãy cắm ít nhất 1 nhành hoa trước khi phóng to soi nét nhé!");
      return;
    }
    setIsRenderingPreview(true);
    setPreviewOpen(true);
    const dataUrl = await renderPhotorealPng(1440);
    setPreviewPngUrl(dataUrl);
    setIsRenderingPreview(false);
  };

  const handleDownloadPng = async () => {
    if (placedStems.length === 0) {
      showToast("Hãy kéo ít nhất 1 nhành hoa vào bó trước khi tải ảnh nhé!");
      return;
    }
    const dataUrl = await renderPhotorealPng(1440);
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "bo-hoa-len-decorex-hd.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast("Đã lưu ảnh bó hoa len HD sắc nét (1440×1440 PNG) về máy!");
  };

  const handleAddBouquetToCart = async () => {
    if (placedStems.length === 0) {
      showToast("Bạn hãy chọn ít nhất 1 nhành hoa ở khung phải để tạo bó nhé!");
      return;
    }

    const previewDataUrl = await renderPhotorealPng(960);
    const stemSummary = pricing.stemRows
      .map((r) => `${r.qty}× ${r.name}`)
      .join(", ");
    const addonSummary =
      pricing.addonsSelected.length > 0
        ? ` • ${pricing.addonsSelected.map((a) => a.name).join(", ")}`
        : "";
    const recipeSummary = `${stemSummary}${addonSummary}`;

    addCustomBouquetToCart({
      name: bouquetTitle.trim() || "Bó Hoa Len Tự Thiết Kế DecoreX",
      image: previewDataUrl,
      price: pricing.unitTotal,
      paperName: selectedPaper.name,
      paperColorHex: selectedPaper.outerColor,
      recipeSummary,
      cardMessage,
      quantity: bouquetQty,
      openDrawer: true,
    });
  };

  return (
    <div className="relative">
      <div className="visually-hidden" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* ============================================================
          3-COLUMN LIQUID-GLASS EDITORIAL BOUQUET STUDIO (Matches Reference Screen 1)
          ============================================================ */}
      <div className="grid items-center gap-6 lg:grid-cols-12 xl:gap-8">
        {/* ============================================================
            LEFT COLUMN: SERIF DISPLAY TITLE + LIQUID-GLASS PAPER/PRESET SELECTOR
            ============================================================ */}
        <aside className="order-2 space-y-3 lg:order-1 lg:col-span-3">
          {/* Editorial Display Heading + Golden Curling Yarn Thread */}
          <div className="pl-1">
            <h1 className="font-display text-[46px] font-bold italic leading-[0.95] tracking-[-0.02em] text-[#4B0E36] sm:text-[56px]">
              <span className="block">Tự mix</span>
              <span className="block pl-7 sm:pl-9">bó hoa</span>
            </h1>
            <GoldenYarnSwirl />
          </div>

          {/* Left Liquid-Glass Panel */}
          <div className="liquid-glass-card p-3.5 sm:p-4">
            {/* 2 Square-Rounded Tabs: Giấy gói | Chọn mẫu */}
            <div
              role="tablist"
              aria-label="Chọn giấy gói hoặc mẫu bó hoa gợi ý"
              className="grid grid-cols-2 gap-2.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === "paper"}
                onClick={() => setLeftTab("paper")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-[16px] py-3 text-[13.5px] font-semibold transition-all ${
                  leftTab === "paper"
                    ? "bg-[#560D3D] text-[#FFFDFB] shadow-[0_8px_22px_rgba(86,13,61,0.28)]"
                    : "border border-white/60 bg-white/25 text-[#4B0E36] hover:bg-white/45"
                }`}
              >
                <Layers strokeWidth={1.7} className="h-5 w-5" />
                <span>Giấy gói</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={leftTab === "preset"}
                onClick={() => setLeftTab("preset")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-[16px] py-3 text-[13.5px] font-semibold transition-all ${
                  leftTab === "preset"
                    ? "bg-[#560D3D] text-[#FFFDFB] shadow-[0_8px_22px_rgba(86,13,61,0.28)]"
                    : "border border-white/60 bg-white/25 text-[#4B0E36] hover:bg-white/45"
                }`}
              >
                <Flower2 strokeWidth={1.7} className="h-5 w-5" />
                <span>Chọn mẫu</span>
              </button>
            </div>

            {/* Option Rows with Golden Thumbnail Glow & Concentric Radio Dots */}
            <div className="no-scrollbar mt-3 max-h-[300px] space-y-2.5 overflow-y-auto pr-0.5">
              {leftTab === "preset"
                ? BOUQUET_PRESETS.map((preset) => {
                    const active = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset.id)}
                        aria-pressed={active}
                        className="liquid-glass-subcard flex w-full items-center justify-between gap-3 p-2 pr-3.5 text-left hover:bg-white/45"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`h-[68px] w-[78px] shrink-0 overflow-hidden rounded-[12px] bg-white/75 transition-all ${
                              active
                                ? "ring-2 ring-[#F2C14E] shadow-[0_0_16px_rgba(242,193,78,0.68)]"
                                : "border border-white/80"
                            }`}
                          >
                            <img
                              src={preset.thumbnail}
                              alt={preset.name}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-[#4B0E36]">
                              {preset.name}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] font-medium text-[#4B0E36]/75">
                              {preset.subtitle}
                            </p>
                          </div>
                        </div>

                        {/* Concentric Mulberry + Gold Radio Indicator */}
                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all ${
                            active
                              ? "bg-[#560D3D] shadow-xs"
                              : "border-[1.6px] border-[#560D3D]/80 bg-transparent"
                          }`}
                        >
                          {active && (
                            <span className="h-2 w-2 rounded-full bg-[#F2C14E]" />
                          )}
                        </span>
                      </button>
                    );
                  })
                : WRAPPING_PAPERS.map((paper) => {
                    const active = paper.id === paperId;
                    return (
                      <button
                        key={paper.id}
                        type="button"
                        onClick={() => setPaperId(paper.id)}
                        aria-pressed={active}
                        className="liquid-glass-subcard flex w-full items-center justify-between gap-3 p-2 pr-3.5 text-left hover:bg-white/45"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`h-[68px] w-[78px] shrink-0 overflow-hidden rounded-[12px] bg-[#FFFDFB]/85 p-1 transition-all ${
                              active
                                ? "ring-2 ring-[#F2C14E] shadow-[0_0_16px_rgba(242,193,78,0.68)]"
                                : "border border-white/80"
                            }`}
                          >
                            <img
                              src={paper.frontImage}
                              alt={paper.name}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-contain"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-[#4B0E36]">
                              {paper.name}
                            </p>
                            <p className="mt-0.5 text-[11.5px] font-semibold text-[#4B0E36]/80">
                              +{formatVND(paper.price)}
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all ${
                            active
                              ? "bg-[#560D3D] shadow-xs"
                              : "border-[1.6px] border-[#560D3D]/80 bg-transparent"
                          }`}
                        >
                          {active && (
                            <span className="h-2 w-2 rounded-full bg-[#F2C14E]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
            </div>
          </div>
        </aside>

        {/* ============================================================
            CENTER COLUMN: FRAMELESS REAL CROCHET BOUQUET OVER SUNLIT LINEN CLOTH
            ============================================================ */}
        <section className="order-1 flex flex-col items-center lg:order-2 lg:col-span-5">
          {/* Interactive Frameless Bouquet Stage */}
          <div
            ref={stageRef}
            onDragOver={handleStageDragOver}
            onDragLeave={handleStageDragLeave}
            onDrop={handleStageDrop}
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            onClick={() => setSelectedUid(null)}
            style={{
              perspective: "1100px",
              transform: angledLay ? `rotate(${STAGE_TILT_DEG}deg)` : "none",
            }}
            className={`isolate relative mx-auto aspect-square w-full max-w-[490px] select-none transition-transform duration-300 ${
              nightMode
                ? "rounded-full bg-[radial-gradient(circle_at_50%_48%,rgba(44,24,38,0.88)_0%,rgba(28,14,24,0.68)_54%,rgba(28,14,24,0)_76%)]"
                : ""
            } ${
              isDragOverStage
                ? "rounded-3xl ring-2 ring-dashed ring-[#560D3D]/65"
                : ""
            }`}
          >
            {/* Realistic diagonal tabletop cast shadow directly onto the lilac linen cloth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[16%] bottom-[4%] top-[16%] -z-10 rounded-[46%] bg-[#3B102B]/26 blur-2xl"
            />

            {/* 3D Depth Parallax Wrapper */}
            <div
              style={{
                transform: enable3DDepth
                  ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                  : "none",
                transformStyle: "preserve-3d",
                transition: draggingUid
                  ? "none"
                  : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="relative h-full w-full"
            >
              {/* LAYER 0: CRISP BACK WRAPPING PAPER */}
              <img
                src={selectedPaper.backImage}
                alt={selectedPaper.name}
                width={1080}
                height={1080}
                fetchPriority="high"
                draggable={false}
                style={{
                  transform: enable3DDepth ? "translateZ(-22px)" : "none",
                }}
                className="pointer-events-none absolute inset-x-0 bottom-0 top-[2%] h-[96%] w-full select-none object-contain drop-shadow-[-12px_22px_24px_rgba(48,18,36,0.28)]"
              />

              {/* LAYER 0.5: INNER CONE POCKET AMBIENT OCCLUSION */}
              <div
                aria-hidden="true"
                style={{
                  transform: enable3DDepth ? "translateZ(-10px)" : "none",
                  background:
                    "radial-gradient(ellipse 36% 28% at 50% 47%, rgba(36,22,12,0.32) 0%, rgba(44,28,16,0.14) 55%, rgba(44,28,16,0) 100%)",
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* LAYER 1: CRISP MACRO CROCHET STEMS */}
              <div
                style={{
                  clipPath:
                    "polygon(0% 0%, 100% 0%, 100% 43%, 66% 46%, 58% 60%, 50% 70%, 42% 60%, 34% 46%, 0% 43%)",
                  transformStyle: "preserve-3d",
                }}
                className="absolute inset-0"
              >
                {placedStems.map((stem) => {
                  const def = getStemById(stem.stemId);
                  if (!def) return null;
                  const isSelected = stem.uid === selectedUid;
                  const isDragging = stem.uid === draggingUid;
                  const zDepthPx = Math.round(((stem.zIndex - 24) / 36) * 24);
                  const bright = getDepthBrightness(stem.zIndex, nightMode);
                  const baseFilter = isSelected
                    ? `brightness(${Math.max(1.03, bright).toFixed(2)}) drop-shadow(0 0 6px rgba(255,244,200,0.96)) drop-shadow(0 0 12px rgba(227,170,56,0.9))`
                    : `brightness(${bright.toFixed(2)}) contrast(1.03) drop-shadow(${stem.flipX ? "-2px" : "2px"} ${stem.zIndex >= 38 ? "9px 10px rgba(38,24,16,0.30)" : "7px 8px rgba(38,24,16,0.23)"})`;

                  return (
                    <button
                      key={stem.uid}
                      type="button"
                      aria-label={`${def.name}. Kéo thả hoặc dùng phím mũi tên để di chuyển.`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedUid(stem.uid);
                      }}
                      onPointerDown={(e) => handleStemPointerDown(e, stem)}
                      onPointerMove={handleStemPointerMove}
                      onLostPointerCapture={handleStemLostCapture}
                      onKeyDown={(e) => handleStemKeyDown(e, stem)}
                      style={{
                        left: `${stem.x}%`,
                        top: `${stem.y}%`,
                        width: `${def.widthPct}%`,
                        zIndex: stem.zIndex,
                        transform: `translate(-50%, -22%) ${
                          enable3DDepth ? `translateZ(${zDepthPx}px)` : ""
                        } rotate(${stem.rotation}deg) scale(${
                          stem.flipX ? -stem.scale : stem.scale
                        }, ${stem.scale})`,
                      }}
                      className={`stem-drag-handle absolute origin-[50%_22%] focus:outline-none ${
                        isDragging ? "dragging" : ""
                      }`}
                    >
                      <img
                        src={def.imageUrl}
                        alt={def.name}
                        draggable={false}
                        style={{ filter: baseFilter }}
                        className="pointer-events-none h-auto w-full select-none object-contain transition-[filter] duration-150"
                      />
                    </button>
                  );
                })}

                {/* LAYER 1.5: FRONT V-NECK PAPER RIM CONTACT SHADOW */}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(38,24,14,0) 36%, rgba(38,24,14,0.18) 50%, rgba(38,24,14,0.32) 64%)",
                  }}
                  className="pointer-events-none absolute inset-x-[27%] inset-y-0 z-[72]"
                />
              </div>

              {/* LAYER 2: FRONT CONE FLAPS + REAL SATIN RIBBON BOW */}
              <img
                src={selectedPaper.frontImage}
                alt=""
                aria-hidden="true"
                width={1080}
                height={1080}
                draggable={false}
                style={{
                  transform: enable3DDepth ? "translateZ(34px)" : "none",
                }}
                className="pointer-events-none absolute inset-x-0 bottom-0 top-[2%] z-[80] h-[96%] w-full select-none object-contain drop-shadow-[0_12px_20px_rgba(38,20,30,0.22)]"
              />

              {/* LAYER 3: BOKEH FAIRY LIGHTS */}
              {hasFairyLights && (
                <div
                  aria-hidden="true"
                  style={{
                    transform: enable3DDepth ? "translateZ(42px)" : "none",
                  }}
                  className="pointer-events-none absolute inset-0 z-[85]"
                >
                  {FAIRY_LIGHTS_POINTS.map((pt, i) => (
                    <span
                      key={i}
                      style={{
                        left: `${pt.x}%`,
                        top: `${pt.y}%`,
                        width: `${pt.size * (nightMode ? 3.4 : 2.3)}px`,
                        height: `${pt.size * (nightMode ? 3.4 : 2.3)}px`,
                        background:
                          "radial-gradient(circle, rgba(255,253,232,0.98) 0%, rgba(255,219,128,0.75) 32%, rgba(255,180,75,0) 72%)",
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
                    />
                  ))}
                </div>
              )}

              {/* LAYER 4: OPTIONAL CLEAR GIFT BAG SHIMMER */}
              {hasClearBag && (
                <div
                  aria-hidden="true"
                  style={{
                    transform: enable3DDepth ? "translateZ(46px)" : "none",
                  }}
                  className="pointer-events-none absolute inset-x-[15%] bottom-[2%] top-[24%] z-[88] rounded-xl border border-white/60 bg-gradient-to-br from-white/20 via-transparent to-white/10 shadow-[inset_0_0_24px_rgba(255,255,255,0.35)]"
                />
              )}
            </div>

            {isDragOverStage && (
              <div className="pointer-events-none absolute inset-x-10 top-12 z-[95] rounded-full bg-[#560D3D] px-4 py-2 text-center text-xs font-semibold text-white shadow-lg">
                Thả tay để cắm nhành hoa len vào bó ✨
              </div>
            )}

            {placedStems.length === 0 && (
              <div className="liquid-glass-card pointer-events-none absolute inset-x-10 top-[24%] z-[90] px-4 py-4 text-center">
                <p className="font-display text-xl font-bold text-[#4B0E36]">
                  Bấm chọn hoặc kéo hoa thả vào bó
                </p>
                <p className="mt-1 text-xs text-[#4B0E36]/80">
                  Từng nhành hoa len thật sẽ tự nghiêng góc cắm gọn vào phễu giấy
                </p>
              </div>
            )}
          </div>

          {/* Discreet Floating Liquid-Glass Studio Utility Pill Bar */}
          <div className="liquid-glass-nav-pill mt-1 flex flex-wrap items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs">
            <button
              type="button"
              onClick={handleAutoArrange}
              className="inline-flex items-center gap-1 rounded-full bg-[#560D3D] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#3E082B]"
            >
              <Wand2 className="h-3 w-3 text-[#F2C14E]" />
              <span>Tự xếp</span>
            </button>
            <button
              type="button"
              onClick={toggleNightMode}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                nightMode
                  ? "bg-[#4B0E36] text-[#FFE8A3]"
                  : "text-[#4B0E36] hover:bg-white/50"
              }`}
            >
              {nightMode ? (
                <Sun className="h-3 w-3" />
              ) : (
                <Moon className="h-3 w-3" />
              )}
              <span>{nightMode ? "Ban ngày" : "Đèn đêm"}</span>
            </button>
            <button
              type="button"
              onClick={() => setAngledLay((v) => !v)}
              className="rounded-full px-2 py-1 text-[11px] font-medium text-[#4B0E36] hover:bg-white/50"
              title="Đổi góc đặt nghiêng tự nhiên hoặc dựng đứng"
            >
              {angledLay ? "Dựng thẳng" : "Đặt nghiêng"}
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              aria-label="Hoàn tác"
              title="Hoàn tác"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/50 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              aria-label="Làm lại"
              title="Làm lại"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/50 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleOpenZoomPreview}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-[#4B0E36] hover:bg-white/50"
              title="Phóng to soi từng mũi len (1440×1440)"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Soi nét</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              aria-label="Tải ảnh PNG HD"
              title="Tải ảnh PNG HD"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/50"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Contextual Selected Stem Mini Inspector (only appears when clicking a placed flower) */}
          {selectedStemObj && selectedStemDef && (
            <div className="liquid-glass-card mt-2.5 flex flex-wrap items-center justify-center gap-1.5 px-3.5 py-2 text-xs">
              <span className="mr-1 font-semibold text-[#4B0E36]">
                {selectedStemDef.shortName}:
              </span>
              <button
                type="button"
                aria-label="Lật chiều cành hoa"
                title="Lật chiều"
                onClick={() =>
                  updateSelectedStem((s) => ({ ...s, flipX: !s.flipX }))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Xoay trái"
                title="Xoay trái"
                onClick={() =>
                  updateSelectedStem((s) => ({
                    ...s,
                    rotation: clamp(s.rotation - 8, -42, 42),
                  }))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Xoay phải"
                title="Xoay phải"
                onClick={() =>
                  updateSelectedStem((s) => ({
                    ...s,
                    rotation: clamp(s.rotation + 8, -42, 42),
                  }))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Thu nhỏ"
                title="Thu nhỏ"
                onClick={() =>
                  updateSelectedStem((s) => ({
                    ...s,
                    scale:
                      Math.round(clamp(s.scale - 0.08, 0.72, 1.32) * 100) / 100,
                  }))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Phóng to"
                title="Phóng to"
                onClick={() =>
                  updateSelectedStem((s) => ({
                    ...s,
                    scale:
                      Math.round(clamp(s.scale + 0.08, 0.72, 1.32) * 100) / 100,
                  }))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Đưa lên lớp trước"
                title="Lớp trước"
                onClick={() =>
                  updateSelectedStem((s) => ({
                    ...s,
                    zIndex: Math.min(68, s.zIndex + 5),
                  }))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Đẩy ra lớp sau"
                title="Lớp sau"
                onClick={() =>
                  updateSelectedStem((s) => ({
                    ...s,
                    zIndex: Math.max(5, s.zIndex - 5),
                  }))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Nhích trái"
                onClick={() =>
                  moveStemTo(
                    selectedStemObj.uid,
                    selectedStemObj.x - 2.5,
                    selectedStemObj.y,
                    true
                  )
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <ArrowLeft className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Nhích phải"
                onClick={() =>
                  moveStemTo(
                    selectedStemObj.uid,
                    selectedStemObj.x + 2.5,
                    selectedStemObj.y,
                    true
                  )
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <ArrowRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Nhân đôi cành hoa"
                title="Nhân đôi"
                onClick={duplicateSelectedStem}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#4B0E36] hover:bg-white/75"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Xóa cành hoa"
                title="Xóa cành"
                onClick={() => removePlacedStem(selectedStemObj.uid)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/75 bg-white/45 text-[#991B1B] hover:bg-[#FEF2F2]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </section>

        {/* ============================================================
            RIGHT COLUMN: LIQUID-GLASS FLOWER PICKER + OPTIONS + QUANTITY & CART CTA
            ============================================================ */}
        <aside className="order-3 lg:col-span-4">
          <div className="liquid-glass-card p-5 sm:p-6">
            {/* 1. Accessible Swipeable 3-Up Flower Stem Carousel */}
            <section
              aria-roledescription="carousel"
              aria-label="Chọn nhành hoa len thêm vào bó"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[21px] font-bold leading-snug text-[#4B0E36] sm:text-[23px]">
                  Chọn hoa{" "}
                  <span className="font-sans text-[15px] font-medium text-[#4B0E36]/85">
                    (thêm vào bó)
                  </span>
                </h2>

                <div className="flex items-center gap-1">
                  {carouselPage > 0 && (
                    <button
                      type="button"
                      onClick={() => scrollToCarouselPage(carouselPage - 1)}
                      aria-label="Xem nhóm hoa trước"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/45"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => scrollToCarouselPage(carouselPage + 1)}
                    aria-label="Xem nhóm hoa tiếp theo"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/45"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* 3-Up Snap Track: Tulip Kem | Tulip Hồng | Hoa hướng dương first */}
              <div
                ref={carouselRef}
                role="group"
                aria-label="15 mẫu nhành hoa và thú len"
                className="stem-carousel-track no-scrollbar mt-3.5"
              >
                {FLOWER_STEMS.map((stem, idx) => {
                  const qty = stemCounts[stem.id] || 0;
                  return (
                    <div
                      key={stem.id}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${idx + 1} trên ${FLOWER_STEMS.length}: ${stem.shortName}`}
                      draggable
                      onDragStart={(e) => handleCatalogDragStart(e, stem.id)}
                      className="flex flex-col items-center"
                    >
                      <div className="liquid-glass-subcard group relative flex h-[116px] w-full items-start justify-center overflow-hidden p-1.5 transition-transform hover:-translate-y-0.5">
                        {qty > 0 && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeOneStemByType(stem.id);
                              }}
                              aria-label={`Bớt 1 ${stem.shortName}`}
                              className="absolute left-1.5 top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#4B0E36] hover:bg-white"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="pointer-events-none absolute right-1.5 top-1.5 z-10 rounded-full bg-[#560D3D] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              ×{qty}
                            </span>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => addStem(stem.id)}
                          aria-label={`Thêm ${stem.name} (${formatVND(stem.price)}) vào bó hoa`}
                          className="flex h-full w-full items-start justify-center overflow-hidden pt-1"
                        >
                          <img
                            src={stem.imageUrl}
                            alt={stem.name}
                            loading={idx < 6 ? "eager" : "lazy"}
                            decoding="async"
                            draggable={false}
                            className="pointer-events-none h-[156px] w-auto max-w-none select-none object-contain object-top drop-shadow-[0_8px_10px_rgba(58,20,42,0.20)] transition-transform duration-200 group-hover:scale-105"
                          />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => addStem(stem.id)}
                        className="mt-2 text-center text-[13px] font-semibold leading-tight text-[#4B0E36] hover:underline"
                      >
                        {stem.shortName}
                      </button>
                    </div>
                  );
                })}
              </div>

              <p className="visually-hidden" role="status" aria-live="polite">
                {carouselStatus}
              </p>

              {/* Page Marker Dots (non-color-only active affordance via pill width) */}
              <nav
                aria-label="Chọn trang nhành hoa"
                className="mt-2.5 flex items-center justify-center gap-1"
              >
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const active = idx === carouselPage;
                  return (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Đến trang hoa ${idx + 1}`}
                      aria-current={active ? "true" : undefined}
                      onClick={() => scrollToCarouselPage(idx)}
                      className="inline-flex h-6 w-6 items-center justify-center"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all ${
                          active
                            ? "w-4 bg-[#560D3D]"
                            : "w-1.5 bg-[#560D3D]/30 hover:bg-[#560D3D]/55"
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>
            </section>

            {/* Hairline Glass Divider */}
            <hr className="my-3.5 border-white/60" />

            {/* 2. Expandable "Tùy chọn bổ sung >" Row */}
            <div>
              <button
                type="button"
                onClick={() => setAddonsExpanded((v) => !v)}
                aria-expanded={addonsExpanded}
                className="flex w-full items-center justify-between py-1 text-left"
              >
                <span className="font-display text-[21px] font-bold text-[#4B0E36] sm:text-[22px]">
                  Tùy chọn bổ sung
                </span>
                <ChevronRight
                  className={`h-5 w-5 text-[#4B0E36] transition-transform duration-200 ${
                    addonsExpanded ? "rotate-90" : ""
                  }`}
                />
              </button>

              {addonsExpanded && (
                <div className="mt-3 space-y-2.5 rounded-2xl border border-white/65 bg-white/30 p-3 text-xs text-[#4B0E36]">
                  {BOUQUET_ADDONS.map((addon) => {
                    const checked = addonIds.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2 py-1.5 hover:bg-white/40"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="h-4 w-4 accent-[#560D3D]"
                          />
                          <span>{addon.name}</span>
                        </span>
                        <span className="font-semibold">
                          +{formatVND(addon.price)}
                        </span>
                      </label>
                    );
                  })}

                  <div className="border-t border-white/55 pt-2">
                    <label
                      htmlFor="custom-bouquet-card"
                      className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold"
                    >
                      <Gift className="h-3.5 w-3.5" />
                      <span>Lời nhắn viết tay lên thiệp (miễn phí)</span>
                    </label>
                    <input
                      id="custom-bouquet-card"
                      type="text"
                      maxLength={140}
                      value={cardMessage}
                      onChange={(e) => setCardMessage(e.target.value)}
                      placeholder="Nhập lời chúc gửi kèm bó hoa..."
                      className="liquid-glass-input !py-2 !text-xs"
                    />
                  </div>

                  <div className="border-t border-white/55 pt-2 text-[11.5px] text-[#4B0E36]/85">
                    <p className="font-semibold text-[#4B0E36]">
                      Chi tiết bó ({placedStems.length} nhành):
                    </p>
                    <p className="mt-0.5 leading-relaxed">
                      {selectedPaper.name} ({formatVND(selectedPaper.price)})
                      {pricing.stemRows.map(
                        (r) => ` • ${r.qty}× ${r.name}`
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Quantity Stepper Pill + Live Bold Price */}
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/35 px-2.5 py-1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]">
                <button
                  type="button"
                  onClick={() => setBouquetQty((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng bó hoa"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/55"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-6 text-center text-[15px] font-bold text-[#4B0E36]">
                  {bouquetQty}
                </span>
                <button
                  type="button"
                  onClick={() => setBouquetQty((q) => Math.min(20, q + 1))}
                  aria-label="Tăng số lượng bó hoa"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/55"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <span className="text-[26px] font-bold tracking-tight text-[#4B0E36] sm:text-[28px]">
                {formatVND(pricing.grandTotal)}
              </span>
            </div>

            {/* 4. Deep Mulberry Primary Add-to-Cart Button */}
            <button
              type="button"
              onClick={handleAddBouquetToCart}
              className="btn-plum-solid mt-4 flex w-full items-center justify-center gap-2.5 py-3.5 text-[15.5px] font-semibold"
            >
              <ShoppingCart strokeWidth={1.85} className="h-[19px] w-[19px]" />
              <span>Thêm vào giỏ</span>
            </button>
          </div>

          {onOpenWholesale && (
            <div className="mt-2.5 text-right">
              <button
                type="button"
                onClick={onOpenWholesale}
                className="rounded-full bg-white/55 px-3 py-1 text-[11.5px] font-semibold text-[#4B0E36] underline decoration-[#4B0E36]/45 underline-offset-3 backdrop-blur-md hover:bg-white/80"
              >
                Đặt sỉ móc khóa / quà sự kiện số lượng lớn →
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* ============================================================
          HIGH-RESOLUTION 1440×1440 ZOOM INSPECTOR MODAL
          ============================================================ */}
      <ModalDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        ariaLabel="Xem cận cảnh độ nét bó hoa len tự thiết kế"
        variant="center"
        className="!max-w-2xl"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#EAE0D6] pb-3">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#4B0E36]">
                Soi Cận Từng Mũi Móc Len (1440×1440 HD)
              </h3>
              <p className="text-xs text-[#8F7484]">
                {selectedPaper.name} • {placedStems.length} nhành hoa len •{" "}
                {formatVND(pricing.unitTotal)}
              </p>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => setPreviewOpen(false)}
              aria-label="Đóng cửa sổ xem lớn"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE0D6] bg-[#FFFDFB] text-[#4B0E36] hover:border-[#4B0E36]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-[#EAE0D6] bg-[#FBF6F0]">
            {isRenderingPreview ? (
              <div className="flex aspect-square items-center justify-center text-sm font-medium text-[#8F7484]">
                Đang kết xuất ảnh bó hoa HD 1440×1440px...
              </div>
            ) : previewPngUrl ? (
              <img
                src={previewPngUrl}
                alt="Bó hoa len tự thiết kế độ phân giải cao"
                className="aspect-square h-auto w-full object-contain"
              />
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9B3BF] bg-[#FFFDFB] px-4 py-2.5 text-xs font-semibold text-[#4B0E36] hover:border-[#4B0E36]"
            >
              <Download className="h-4 w-4" />
              <span>Tải ảnh PNG 1440×1440</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPreviewOpen(false);
                handleAddBouquetToCart();
              }}
              className="btn-plum-solid inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Thêm vào giỏ ({formatVND(pricing.grandTotal)})</span>
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
