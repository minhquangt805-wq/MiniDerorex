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
  Settings,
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
  HERO_DEFAULT_BOUQUET_IMAGE,
  PlacedStem,
  WRAPPING_PAPERS,
  autoArrangeStems,
  computeNaturalStemRotation,
  getPaperById,
  getStemById,
} from "@/data/bouquetBuilder";
import { SITE_CONFIG, formatVND } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "./ModalDialog";
import { GoldenBrushFlourish } from "./GoldenBrushFlourish";

const DRAG_THRESHOLD_PX = 4;
const MAX_HISTORY = 30;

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
 * Accurately maps viewport pointer coordinates into local (0..100%) stage coordinates,
 * compensating for any active stage rotation angle (e.g. -30deg laid bouquet or 0deg standing tote).
 */
function clientToStagePercent(
  clientX: number,
  clientY: number,
  stageEl: HTMLElement,
  tiltDeg: number
): { x: number; y: number } {
  const rect = stageEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;

  if (tiltDeg === 0) {
    return {
      x: (dx / rect.width + 0.5) * 100,
      y: (dy / rect.height + 0.5) * 100,
    };
  }

  const rad = (tiltDeg * Math.PI) / 180;
  const cosA = Math.cos(-rad);
  const sinA = Math.sin(-rad);
  const rotBoxFactor = Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad));
  const innerW = rect.width / rotBoxFactor;
  const innerH = rect.height / rotBoxFactor;
  const localX = dx * cosA - dy * sinA;
  const localY = dx * sinA + dy * cosA;

  return {
    x: (localX / innerW + 0.5) * 100,
    y: (localY / innerH + 0.5) * 100,
  };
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
  const [toolsOpen, setToolsOpen] = useState<boolean>(false);
  const [useHeroShowcase, setUseHeroShowcase] = useState<boolean>(true);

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
  const slotConfig = selectedPaper.slotConfig;
  const effectiveTiltDeg = angledLay ? slotConfig.defaultTiltDeg : 0;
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

  useEffect(() => {
    const track = carouselRef.current;
    if (!track) return;

    let rafId = 0;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    const computePage = () => {
      const pageWidth = Math.max(1, track.clientWidth);
      return clamp(Math.round(track.scrollLeft / pageWidth), 0, totalPages - 1);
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
    const firstSlideOfPage = track.children[wrapped * 3] as
      | HTMLElement
      | undefined;
    const targetLeft = firstSlideOfPage
      ? firstSlideOfPage.offsetLeft
      : wrapped * track.clientWidth;
    track.scrollTo({
      left: targetLeft,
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
      setUseHeroShowcase(false);

      let createdUid = "";
      commitStems((prev) => {
        const count = prev.length;
        const halfSpan = Math.round(slotConfig.xSpan / 2);
        const spreadRatios = [0, -0.52, 0.52, -0.92, 0.92, -0.28, 0.28, -0.75, 0.75, -1, 1];
        const offset = Math.round(spreadRatios[count % spreadRatios.length] * halfSpan);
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
                      ? -8
                      : 8),
                36,
                64
              )
            : clamp(50 + offset, 22, 78);
        const defaultY =
          def.category === "charm"
            ? slotConfig.yCharm
            : def.id === "la-khuynh-diep"
              ? slotConfig.yFoliage
              : clamp(
                  slotConfig.yTop + Math.floor(count / 4) * 6,
                  Math.max(10, slotConfig.yTop - 2),
                  slotConfig.yFiller + 2
                );

        const finalX = dropX !== undefined ? clamp(dropX, 20, 80) : defaultX;
        const finalY = dropY !== undefined ? clamp(dropY, 10, 45) : defaultY;
        const autoTilt = computeNaturalStemRotation(
          finalX,
          finalY,
          def.category === "charm",
          slotConfig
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
    [announce, commitStems, slotConfig]
  );

  const removeOneStemByType = (stemId: string) => {
    setUseHeroShowcase(false);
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
          const clampedX = Math.round(clamp(nextX, 18, 82) * 10) / 10;
          const clampedY = Math.round(clamp(nextY, 10, 48) * 10) / 10;
          const def = getStemById(s.stemId);
          return {
            ...s,
            x: clampedX,
            y: clampedY,
            rotation: naturalStemAngle
              ? computeNaturalStemRotation(
                  clampedX,
                  clampedY,
                  def?.category === "charm",
                  slotConfig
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
    [naturalStemAngle, commitStems, slotConfig]
  );

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enable3DDepth || draggingUid || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rx: Number((-ny * 3.8).toFixed(2)),
      ry: Number((nx * 5.2).toFixed(2)),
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
      effectiveTiltDeg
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
      effectiveTiltDeg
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
      effectiveTiltDeg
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
        ? computeNaturalStemRotation(
            nextX,
            nextY,
            def?.category === "charm",
            slotConfig
          )
        : clamp(target.rotation + 8, -40, 40),
      zIndex: Math.min(68, target.zIndex + 2),
    };
    commitStems((prev) => [...prev, clone]);
    setSelectedUid(clone.uid);
  };

  const handleSelectPaper = (newPaperId: string) => {
    const nextPaper = getPaperById(newPaperId);
    setUseHeroShowcase(false);
    setPaperId(newPaperId);
    setAngledLay(nextPaper.slotConfig.defaultTiltDeg !== 0);
    commitStems((prev) => autoArrangeStems(prev, newPaperId));
    setSelectedUid(null);
    announce(`Đã đổi giấy gói sang ${nextPaper.name}`);
  };

  const handleAutoArrange = () => {
    setUseHeroShowcase(false);
    commitStems((prev) => autoArrangeStems(prev, paperId));
    showToast(`Đã tự động xếp hoa chuẩn dáng ${selectedPaper.name}!`);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = BOUQUET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const presetPaper = getPaperById(preset.paperId);
    setActivePresetId(preset.id);
    setPaperId(preset.paperId);
    setAngledLay(presetPaper.slotConfig.defaultTiltDeg !== 0);
    setAddonIds(preset.addonIds);
    setUseHeroShowcase(preset.id === INITIAL_PRESET.id);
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

        if (useHeroShowcase) {
          const heroImg = await loadImg(HERO_DEFAULT_BOUQUET_IMAGE);
          ctx.save();
          ctx.filter = "sepia(0.06) saturate(1.08) contrast(1.02)";
          ctx.shadowColor = "rgba(45, 18, 35, 0.28)";
          ctx.shadowBlur = S * 0.028;
          ctx.shadowOffsetX = -S * 0.012;
          ctx.shadowOffsetY = S * 0.018;
          ctx.drawImage(heroImg, S * 0.03, S * 0.03, S * 0.94, S * 0.94);
          ctx.restore();

          ctx.fillStyle = nightMode
            ? "rgba(245, 235, 220, 0.65)"
            : "rgba(92, 22, 78, 0.75)";
          ctx.font = `italic ${Math.round(S * 0.022)}px Georgia, serif`;
          ctx.textAlign = "center";
          ctx.fillText("DecoreX • Bó Hoa Len Tự Thiết Kế", S / 2, S - S * 0.022);
          return canvas.toDataURL("image/png");
        }

        const [backImg, frontImg] = await Promise.all([
          loadImg(selectedPaper.backImage),
          loadImg(selectedPaper.frontImage),
        ]);

        // Layer 1: Back Wrap (warm sunlight harmony)
        ctx.save();
        ctx.filter = "sepia(0.08) saturate(1.1) contrast(1.02)";
        ctx.shadowColor = "rgba(44, 32, 22, 0.16)";
        ctx.shadowBlur = S * 0.024;
        ctx.shadowOffsetY = S * 0.012;
        ctx.drawImage(backImg, S * 0.02, S * 0.04, S * 0.96, S * 0.96);
        ctx.restore();

        // Inner pocket shadow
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

        // Layer 2: Stems clipped cleanly inside wrap throat / bag mouth
        ctx.save();
        ctx.beginPath();
        const clipPts = selectedPaper.slotConfig.canvasClipPoints;
        clipPts.forEach(([px, py], i) => {
          if (i === 0) ctx.moveTo(px * S, py * S);
          else ctx.lineTo(px * S, py * S);
        });
        ctx.closePath();
        ctx.clip();

        const sorted = [...placedStems].sort((a, b) => a.zIndex - b.zIndex);
        const customFoliageCount = sorted.filter(
          (s) => s.stemId === "la-khuynh-diep"
        ).length;
        const uniqueUrls = Array.from(
          new Set([
            ...(sorted.length > 0 && customFoliageCount < 2
              ? ["/images/builder/eucalyptus.png"]
              : []),
            ...sorted
              .map((s) => getStemById(s.stemId)?.imageUrl)
              .filter((u): u is string => Boolean(u)),
          ])
        );
        const loadedMap = new Map<string, HTMLImageElement>();
        await Promise.all(
          uniqueUrls.map(async (url) => {
            loadedMap.set(url, await loadImg(url));
          })
        );

        if (sorted.length > 0 && customFoliageCount < 2) {
          const leafImg = loadedMap.get("/images/builder/eucalyptus.png");
          if (leafImg) {
            for (const leaf of selectedPaper.slotConfig.cushionLeaves) {
              const drawW = 0.19 * S * leaf.scale;
              const drawH =
                drawW *
                (leafImg.naturalHeight / Math.max(1, leafImg.naturalWidth));
              ctx.save();
              ctx.translate((leaf.x / 100) * S, (leaf.y / 100) * S);
              ctx.rotate((leaf.rotation * Math.PI) / 180);
              if (leaf.flipX) ctx.scale(-1, 1);
              ctx.filter = `brightness(${nightMode ? "0.86" : "0.95"}) contrast(1.02)`;
              ctx.shadowColor = "rgba(38, 24, 16, 0.24)";
              ctx.shadowBlur = S * 0.014;
              ctx.shadowOffsetY = S * 0.008;
              ctx.drawImage(leafImg, -drawW / 2, -drawH * 0.22, drawW, drawH);
              ctx.restore();
            }
          }
        }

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
          ctx.filter = `sepia(0.08) saturate(1.1) brightness(${bright.toFixed(2)}) contrast(1.02)`;
          ctx.shadowColor =
            st.zIndex >= 32
              ? "rgba(58, 28, 18, 0.34)"
              : "rgba(58, 28, 18, 0.26)";
          ctx.shadowBlur = S * 0.016;
          ctx.shadowOffsetX = -S * 0.005;
          ctx.shadowOffsetY = S * 0.01;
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

        // Layer 3: Front Wrap + Ribbon Bow overlapping lower stems
        ctx.save();
        ctx.filter = "sepia(0.08) saturate(1.1) contrast(1.02)";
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
          : "rgba(92, 22, 78, 0.75)";
        ctx.font = `italic ${Math.round(S * 0.022)}px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.fillText("DecoreX • Bó Hoa Len Tự Thiết Kế", S / 2, S - S * 0.022);

        return canvas.toDataURL("image/png");
      } catch {
        return "/images/hero/decorex-sunlit-editorial.jpg";
      }
    },
    [placedStems, selectedPaper, hasFairyLights, nightMode, useHeroShowcase]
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
      customBouquet: {
        paperId: selectedPaper.id,
        stems: Object.entries(stemCounts).map(([id, quantity]) => ({
          id,
          quantity,
        })),
        addonIds,
      },
      cardMessage,
      quantity: bouquetQty,
      openDrawer: true,
    });
  };

  return (
    <div className="relative w-full">
      <div className="visually-hidden" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* ============================================================
          SINGLE-VIEWPORT 100VH 3-COLUMN GRID (768px+ NEVER DROPS OR OVERFLOWS)
          ============================================================ */}
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-4 px-4 pb-6 md:h-[calc(100vh-88px)] md:grid-cols-[250px_minmax(0,1fr)_290px] md:px-6 lg:grid-cols-[270px_minmax(0,1fr)_310px]">
        {/* ============================================================
            LEFT COLUMN: Top Serif Title + Golden Brush / Bottom Glass Card
            ============================================================ */}
        <aside className="relative z-20 order-2 flex flex-col justify-between py-2 md:order-1 md:h-full">
          <div className="pl-1 lg:pl-2">
            <h1 className="font-display text-[42px] font-bold italic leading-tight tracking-[-0.02em] text-[#5C164E] lg:text-[48px]">
              <span className="block leading-[1.03]">Tự mix</span>
              <span className="block pl-6 leading-[1.03] lg:pl-8">bó hoa</span>
            </h1>
            <GoldenBrushFlourish
              variant="under-left"
              className="-mt-1 w-[210px] lg:w-[235px]"
            />
          </div>

          <div className="glass-card mt-3 p-3 md:mt-0">
            {/* 2 Square-Rounded Tabs: Giấy gói | Chọn mẫu */}
            <div
              role="tablist"
              aria-label="Chọn giấy gói hoặc mẫu bó hoa gợi ý"
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === "paper"}
                onClick={() => setLeftTab("paper")}
                className={`flex flex-col items-center justify-center gap-1 rounded-[14px] py-2.5 text-[13px] font-semibold transition-all ${
                  leftTab === "paper"
                    ? "bg-[#5C164E] text-[#FFFDFB] shadow-[0_8px_20px_rgba(92,22,78,0.28)]"
                    : "border border-white/55 bg-white/25 text-[#5C164E] hover:bg-white/45"
                }`}
              >
                <Layers strokeWidth={1.7} className="h-[18px] w-[18px]" />
                <span>Giấy gói</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={leftTab === "preset"}
                onClick={() => setLeftTab("preset")}
                className={`flex flex-col items-center justify-center gap-1 rounded-[14px] py-2.5 text-[13px] font-semibold transition-all ${
                  leftTab === "preset"
                    ? "bg-[#5C164E] text-[#FFFDFB] shadow-[0_8px_20px_rgba(92,22,78,0.28)]"
                    : "border border-white/55 bg-white/25 text-[#5C164E] hover:bg-white/45"
                }`}
              >
                <Flower2 strokeWidth={1.7} className="h-[18px] w-[18px]" />
                <span>Chọn mẫu</span>
              </button>
            </div>

            {/* Scrollable Option List with Aesthetic Thin Plum Scrollbar (7 Wraps / Presets) */}
            <div className="glass-thin-scrollbar mt-3 max-h-[330px] space-y-2 overflow-y-auto pr-1">
              {leftTab === "preset"
                ? BOUQUET_PRESETS.map((preset) => {
                    const active = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset.id)}
                        aria-pressed={active}
                        className="liquid-glass-subcard flex w-full items-center justify-between gap-2 p-1.5 pr-3 text-left hover:bg-white/40"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`h-[68px] w-[68px] shrink-0 overflow-hidden rounded-[13px] bg-[#E5CCB4] transition-all lg:h-[74px] lg:w-[74px] ${
                              active
                                ? "border-2 border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.45)]"
                                : "border border-white/60"
                            }`}
                          >
                            <img
                              src={preset.thumbnail}
                              alt={preset.name}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover object-center"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-[12px] font-bold leading-snug text-[#5C164E]">
                              {preset.name}
                            </p>
                            <p className="mt-0.5 truncate text-[10.5px] text-[#5C164E]/75">
                              {preset.subtitle}
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            active
                              ? "bg-[#5C164E]"
                              : "border-[1.6px] border-[#5C164E]/80 bg-transparent"
                          }`}
                        >
                          {active && (
                            <span className="h-2 w-2 rounded-full bg-[#DFAA3B]" />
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
                        onClick={() => handleSelectPaper(paper.id)}
                        aria-pressed={active}
                        className="liquid-glass-subcard flex w-full items-center justify-between gap-2 p-1.5 pr-3 text-left hover:bg-white/40"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`h-[68px] w-[68px] shrink-0 overflow-hidden rounded-[13px] bg-[#E5CCB4] transition-all lg:h-[74px] lg:w-[74px] ${
                              active
                                ? "border-2 border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.45)]"
                                : "border border-white/60"
                            }`}
                          >
                            <img
                              src={paper.thumbImage}
                              alt={paper.name}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover object-center"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-[12px] font-bold leading-snug text-[#5C164E]">
                              {paper.name}
                            </p>
                            <p className="mt-0.5 text-[11px] font-semibold text-[#5C164E]/80">
                              +{formatVND(paper.price)}
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            active
                              ? "bg-[#5C164E]"
                              : "border-[1.6px] border-[#5C164E]/80 bg-transparent"
                          }`}
                        >
                          {active && (
                            <span className="h-2 w-2 rounded-full bg-[#DFAA3B]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
            </div>
          </div>
        </aside>

        {/* ============================================================
            CENTER COLUMN: LARGE REFERENCE-SCALE BOUQUET (w-[460px] h-[520px], -28deg)
            DEFAULT: EXACT CLEAN HERO CUTOUT | CUSTOMIZED: LIVE 3-LAYER STUDIO
            ============================================================ */}
        <section className="relative z-10 order-1 min-h-[450px] min-w-0 w-full overflow-visible md:order-2 md:h-full">
          {/* Strictly Centered Large Bouquet Wrapper */}
          <div
            style={{
              filter:
                effectiveTiltDeg === 0
                  ? "drop-shadow(-12px 18px 22px rgba(45, 18, 35, 0.38))"
                  : "drop-shadow(-16px 24px 28px rgba(45, 18, 35, 0.42))",
            }}
            className="absolute left-1/2 top-1/2 w-[380px] -translate-x-1/2 -translate-y-1/2 md:w-[420px] lg:w-[460px]"
          >
            {/* Large Tilted Bouquet / Standing Tote Container (460x520, -28deg laid or 0deg tote) */}
            <div
              style={{
                perspective: "1100px",
                transform: useHeroShowcase
                  ? angledLay
                    ? "rotate(-14deg)"
                    : "none"
                  : effectiveTiltDeg !== 0
                    ? `rotate(${effectiveTiltDeg}deg)`
                    : "none",
                filter: useHeroShowcase
                  ? "sepia(0.05) saturate(1.06) contrast(1.02)"
                  : "sepia(0.08) saturate(1.1) contrast(1.02)",
              }}
              className="relative mx-auto h-[430px] w-[380px] select-none transition-transform duration-300 md:h-[470px] md:w-[420px] lg:h-[520px] lg:w-[460px]"
            >
              {/* Grounded Contact Shadow Directly Under Standing Kraft Tote Base (0deg) */}
              {!useHeroShowcase && slotConfig.silhouette === "standing-tote" && (
                <>
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        "radial-gradient(ellipse at center, rgba(36, 12, 22, 0.56) 0%, rgba(45, 16, 28, 0.30) 46%, rgba(45, 16, 28, 0) 76%)",
                    }}
                    className="pointer-events-none absolute bottom-[0.5%] left-1/2 z-0 h-[30px] w-[62%] -translate-x-1/2 rounded-[50%] blur-[5px]"
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        "radial-gradient(ellipse at center, rgba(28, 8, 18, 0.62) 0%, rgba(36, 12, 22, 0.28) 65%, rgba(36, 12, 22, 0) 100%)",
                    }}
                    className="pointer-events-none absolute bottom-[2.8%] left-1/2 z-[1] h-[9px] w-[46%] -translate-x-1/2 rounded-[50%] blur-[2px]"
                  />
                </>
              )}
              {/* 1:1 Interactive Stage centered inside container */}
              <div
                ref={stageRef}
                onDragOver={handleStageDragOver}
                onDragLeave={handleStageDragLeave}
                onDrop={handleStageDrop}
                onMouseMove={handleStageMouseMove}
                onMouseLeave={handleStageMouseLeave}
                onClick={() => setSelectedUid(null)}
                className={`isolate absolute left-1/2 top-0 aspect-square h-full -translate-x-1/2 select-none ${
                  nightMode
                    ? "rounded-full bg-[radial-gradient(circle_at_50%_48%,rgba(54,14,46,0.86)_0%,rgba(28,8,24,0.62)_54%,rgba(28,8,24,0)_76%)]"
                    : ""
                } ${
                  isDragOverStage
                    ? "rounded-3xl ring-2 ring-dashed ring-[#5C164E]/65"
                    : ""
                }`}
              >
                {/* 3D Parallax Container */}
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
                  {useHeroShowcase ? (
                    <img
                      src={HERO_DEFAULT_BOUQUET_IMAGE}
                      alt="Bó hoa tulip kem hồng cúc họa mi thủ công DecoreX"
                      width={1080}
                      height={1080}
                      fetchPriority="high"
                      draggable={false}
                      className="pointer-events-none absolute inset-0 z-20 h-full w-full scale-[1.06] select-none object-contain"
                    />
                  ) : (
                    <>
                      {/* === LAYER 1 (z-10, position: absolute): BACK WRAPPING PAPER / BAG PNG === */}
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
                        className="pointer-events-none absolute inset-x-0 bottom-0 top-[2%] z-10 h-[96%] w-full select-none object-contain"
                      />

                      {/* Deep Warm Inner-Pocket Ambient Occlusion Shadow (stems sink inside paper folds) */}
                      <div
                        aria-hidden="true"
                        style={{
                          transform: enable3DDepth ? "translateZ(-10px)" : "none",
                          background: slotConfig.pocketShadowBg,
                        }}
                        className="pointer-events-none absolute inset-0 z-[15]"
                      />

                      {/* === LAYER 2 (z-20, position: absolute): STAGGERED STEMS & TUCKED FOLIAGE === */}
                      <div
                        style={{
                          clipPath: slotConfig.clipPath,
                          transformStyle: "preserve-3d",
                        }}
                        className="absolute inset-0 z-20"
                      >
                        {/* Tucked Foliage Sprigs Rooted Deep Inside Wrap Throat */}
                        {placedStems.length > 0 &&
                          (stemCounts["la-khuynh-diep"] || 0) < 2 &&
                          slotConfig.cushionLeaves.map((leaf) => (
                            <div
                              key={leaf.key}
                              aria-hidden="true"
                              style={{
                                left: `${leaf.x}%`,
                                top: `${leaf.y}%`,
                                width: "18%",
                                zIndex: leaf.zIndex,
                                transform: `translate(-50%, -22%) ${
                                  enable3DDepth ? "translateZ(-8px)" : ""
                                } rotate(${leaf.rotation}deg) scale(${
                                  leaf.flipX ? -leaf.scale : leaf.scale
                                }, ${leaf.scale})`,
                              }}
                              className="pointer-events-none absolute origin-[50%_22%] select-none"
                            >
                              <img
                                src="/images/builder/eucalyptus.png"
                                alt=""
                                draggable={false}
                                style={{
                                  filter: `brightness(${nightMode ? "0.84" : "0.93"}) contrast(1.02) drop-shadow(-3px 7px 9px rgba(58,28,18,0.32))`,
                                }}
                                className="h-auto w-full object-contain"
                              />
                            </div>
                          ))}

                        {placedStems.map((stem) => {
                          const def = getStemById(stem.stemId);
                          if (!def) return null;
                          const isSelected = stem.uid === selectedUid;
                          const isDragging = stem.uid === draggingUid;
                          const zDepthPx = Math.round(((stem.zIndex - 24) / 36) * 24);
                          const bright = getDepthBrightness(stem.zIndex, nightMode);
                          const baseFilter = isSelected
                            ? `brightness(${Math.max(1.03, bright).toFixed(2)}) drop-shadow(0 0 6px rgba(255,244,200,0.96)) drop-shadow(0 0 12px rgba(223,170,59,0.9))`
                            : `brightness(${bright.toFixed(2)}) contrast(1.03) drop-shadow(-4px 8px 10px rgba(58,28,18,${stem.zIndex >= 32 ? "0.35" : "0.28"}))`;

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

                        {/* V-Neck / Collar Lip Contact Shadow Cast Over Lower Stems */}
                        {slotConfig.lipShadowBg !== "none" && (
                          <div
                            aria-hidden="true"
                            style={{
                              background: slotConfig.lipShadowBg,
                            }}
                            className="pointer-events-none absolute inset-x-[27%] inset-y-0 z-[72]"
                          />
                        )}
                      </div>

                      {/* === LAYER 3 (z-30, position: absolute): FRONT PAPER FLAPS + SATIN RIBBON BOW === */}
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
                        className="pointer-events-none absolute inset-x-0 bottom-0 top-[2%] z-30 h-[96%] w-full select-none object-contain drop-shadow-[-4px_10px_16px_rgba(58,28,18,0.26)]"
                      />

                      {/* Subtle Warm Afternoon Sunlight Sheen from Upper-Right Window */}
                      <div
                        aria-hidden="true"
                        style={{
                          transform: enable3DDepth ? "translateZ(38px)" : "none",
                          background:
                            "radial-gradient(circle at 78% 18%, rgba(255,228,176,0.16) 0%, rgba(255,214,150,0.05) 38%, rgba(255,214,150,0) 68%)",
                        }}
                        className="pointer-events-none absolute inset-0 z-[35] mix-blend-soft-light"
                      />
                    </>
                  )}

                  {/* Optional Bokeh Fairy Lights */}
                  {hasFairyLights && (
                    <div
                      aria-hidden="true"
                      style={{
                        transform: enable3DDepth ? "translateZ(42px)" : "none",
                      }}
                      className="pointer-events-none absolute inset-0 z-40"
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

                  {/* Optional Clear Gift Bag Shimmer */}
                  {hasClearBag && (
                    <div
                      aria-hidden="true"
                      style={{
                        transform: enable3DDepth ? "translateZ(46px)" : "none",
                      }}
                      className="pointer-events-none absolute inset-x-[15%] bottom-[2%] top-[24%] z-40 rounded-xl border border-white/60 bg-gradient-to-br from-white/20 via-transparent to-white/10 shadow-[inset_0_0_24px_rgba(255,255,255,0.35)]"
                    />
                  )}
                </div>

                {isDragOverStage && (
                  <div className="pointer-events-none absolute inset-x-8 top-10 z-50 rounded-full bg-[#5C164E] px-4 py-2 text-center text-xs font-semibold text-white shadow-lg">
                    Thả tay để cắm nhành hoa len vào bó ✨
                  </div>
                )}

                {placedStems.length === 0 && (
                  <div className="glass-card pointer-events-none absolute inset-x-8 top-[24%] z-50 px-4 py-4 text-center">
                    <p className="font-display text-xl font-bold text-[#5C164E]">
                      Bấm chọn hoặc kéo hoa thả vào bó
                    </p>
                    <p className="mt-1 text-xs text-[#5C164E]/80">
                      Từng nhành hoa len thật sẽ tự nghiêng góc cắm gọn vào phễu giấy
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SUBTLE CORNER GEAR ICON (w-8 h-8 opacity-40 hover:opacity-100, Zero Visual Clutter) */}
          {!(toolsOpen || (selectedStemObj && selectedStemDef)) && (
            <button
              type="button"
              onClick={() => setToolsOpen(true)}
              aria-expanded={false}
              aria-label="Mở thanh công cụ chỉnh sửa bó hoa"
              title="Chỉnh sửa chi tiết"
              className="fixed bottom-3 right-3 z-30 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/30 text-[#5C164E] opacity-40 backdrop-blur-md transition-opacity duration-200 hover:bg-white/60 hover:opacity-100"
            >
              <Settings className="h-4 w-4" />
            </button>
          )}

          {/* SLIM SINGLE-ROW BOTTOM-EDGE EDIT BAR (Never Covers Ribbon Bow!) */}
          {(toolsOpen || (selectedStemObj && selectedStemDef)) && (
            <div className="no-scrollbar fixed bottom-2.5 left-1/2 z-40 flex max-w-[96vw] -translate-x-1/2 items-center gap-1.5 overflow-x-auto whitespace-nowrap rounded-full border border-white/65 bg-white/35 px-3 py-1.5 text-xs shadow-[0_8px_28px_rgba(92,22,78,0.18)] backdrop-blur-md">
              {selectedStemObj && selectedStemDef && (
                <div className="flex items-center gap-1 border-r border-white/60 pr-2">
                  <span className="max-w-[92px] truncate font-bold text-[#5C164E]">
                    {selectedStemDef.shortName}
                  </span>
                  <button
                    type="button"
                    aria-label="Lật chiều"
                    title="Lật chiều"
                    onClick={() =>
                      updateSelectedStem((s) => ({ ...s, flipX: !s.flipX }))
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E] hover:bg-white/80"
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
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E] hover:bg-white/80"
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
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E] hover:bg-white/80"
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
                          Math.round(clamp(s.scale - 0.08, 0.72, 1.32) * 100) /
                          100,
                      }))
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E] hover:bg-white/80"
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
                          Math.round(clamp(s.scale + 0.08, 0.72, 1.32) * 100) /
                          100,
                      }))
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E] hover:bg-white/80"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Lớp trước"
                    title="Lớp trước"
                    onClick={() =>
                      updateSelectedStem((s) => ({
                        ...s,
                        zIndex: Math.min(68, s.zIndex + 5),
                      }))
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E] hover:bg-white/80"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Lớp sau"
                    title="Lớp sau"
                    onClick={() =>
                      updateSelectedStem((s) => ({
                        ...s,
                        zIndex: Math.max(5, s.zIndex - 5),
                      }))
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E] hover:bg-white/80"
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
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E]"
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
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E]"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label="Nhân đôi"
                    title="Nhân đôi"
                    onClick={duplicateSelectedStem}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Xóa cành"
                    title="Xóa cành"
                    onClick={() => removePlacedStem(selectedStemObj.uid)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#991B1B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {toolsOpen && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleAutoArrange}
                    className="inline-flex items-center gap-1 rounded-full bg-[#5C164E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#440F3A]"
                  >
                    <Wand2 className="h-3 w-3 text-[#DFAA3B]" />
                    <span>Tự xếp</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleNightMode}
                    className="inline-flex items-center gap-1 rounded-full border border-white/65 bg-white/45 px-2.5 py-1 text-[11px] font-semibold text-[#5C164E]"
                  >
                    {nightMode ? (
                      <Sun className="h-3 w-3" />
                    ) : (
                      <Moon className="h-3 w-3" />
                    )}
                    <span>{nightMode ? "Ban ngày" : "Đèn đêm"}</span>
                  </button>
                  {slotConfig.defaultTiltDeg !== 0 && (
                    <button
                      type="button"
                      onClick={() => setAngledLay((v) => !v)}
                      className="rounded-full border border-white/65 bg-white/45 px-2.5 py-1 text-[11px] font-semibold text-[#5C164E]"
                    >
                      {angledLay ? "Dựng thẳng" : "Nghiêng -28°"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={undoStack.length === 0}
                    aria-label="Hoàn tác"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E] disabled:opacity-35"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={redoStack.length === 0}
                    aria-label="Làm lại"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E] disabled:opacity-35"
                  >
                    <Redo2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenZoomPreview}
                    className="inline-flex items-center gap-1 rounded-full border border-white/65 bg-white/45 px-2.5 py-1 text-[11px] font-semibold text-[#5C164E]"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>Soi nét</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex items-center gap-1 rounded-full border border-white/65 bg-white/45 px-2.5 py-1 text-[11px] font-semibold text-[#5C164E]"
                  >
                    <Download className="h-3 w-3" />
                    <span>PNG</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                aria-label="Đóng thanh chỉnh sửa"
                onClick={() => {
                  setToolsOpen(false);
                  setSelectedUid(null);
                }}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/65 bg-white/50 text-[#5C164E] hover:bg-white/85"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </section>

        {/* ============================================================
            RIGHT COLUMN (my-auto): FRAMELESS FLOATING FLOWERS + OPTIONS + STEPPER + PRICE + CTA
            ============================================================ */}
        <aside className="relative z-20 order-3 my-auto w-full md:order-3">
          <div className="glass-card p-4 lg:p-5">
            <section
              aria-roledescription="carousel"
              aria-label="Chọn nhành hoa len thêm vào bó"
            >
              <div className="flex items-center justify-between gap-1">
                <h2 className="font-display text-[18px] font-bold leading-snug text-[#5C164E] lg:text-[20px]">
                  Chọn hoa{" "}
                  <span className="font-sans text-[13px] font-medium text-[#5C164E]/85">
                    (thêm vào bó)
                  </span>
                </h2>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => scrollToCarouselPage(carouselPage - 1)}
                    aria-label="Xem nhóm hoa trước"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5C164E] transition-colors hover:bg-white/45"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToCarouselPage(carouselPage + 1)}
                    aria-label="Xem nhóm hoa tiếp theo"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5C164E] transition-colors hover:bg-white/45"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                ref={carouselRef}
                role="group"
                aria-label="12 mẫu hoa len đan thủ công"
                className="stem-carousel-track no-scrollbar mt-3"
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
                      {/* Completely frameless bloom floating directly over frosted glass (zero opaque box!) */}
                      <div className="group relative flex h-24 w-full items-start justify-center bg-transparent">
                        {qty > 0 && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeOneStemByType(stem.id);
                              }}
                              aria-label={`Bớt 1 ${stem.shortName}`}
                              className="absolute left-0 top-0 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#5C164E] shadow-sm hover:bg-white"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="pointer-events-none absolute right-0 top-0 z-10 rounded-full bg-[#5C164E] px-1.5 py-0.5 text-[9.5px] font-bold text-white shadow-sm">
                              ×{qty}
                            </span>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => addStem(stem.id)}
                          aria-label={`Thêm ${stem.name} (${formatVND(stem.price)}) vào bó hoa`}
                          className="flex h-24 w-full items-start justify-center overflow-hidden bg-transparent focus:outline-none"
                        >
                          <img
                            src={stem.imageUrl}
                            alt={stem.name}
                            loading={idx < 6 ? "eager" : "lazy"}
                            decoding="async"
                            draggable={false}
                            style={{
                              maskImage:
                                "linear-gradient(to bottom, #000 58%, rgba(0,0,0,0.82) 72%, transparent 88%)",
                              WebkitMaskImage:
                                "linear-gradient(to bottom, #000 58%, rgba(0,0,0,0.82) 72%, transparent 88%)",
                            }}
                            className="pointer-events-none h-[112px] w-full origin-top scale-[1.16] select-none object-contain object-top drop-shadow-[0_8px_10px_rgba(45,18,35,0.24)] transition-transform duration-200 group-hover:scale-[1.24]"
                          />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => addStem(stem.id)}
                        className="mt-1.5 text-center text-[12px] font-semibold leading-tight text-[#5C164E] hover:underline"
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

              {/* Page Marker Dots */}
              <nav
                aria-label="Chọn trang nhành hoa"
                className="mt-1.5 flex items-center justify-center gap-1"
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
                      className="inline-flex h-5 w-5 items-center justify-center"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all ${
                          active
                            ? "w-4 bg-[#5C164E]"
                            : "w-1.5 bg-[#5C164E]/30 hover:bg-[#5C164E]/55"
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>
            </section>

            <hr className="my-3 border-white/55" />

            {/* Expandable "Tùy chọn bổ sung >" */}
            <div>
              <button
                type="button"
                onClick={() => setAddonsExpanded((v) => !v)}
                aria-expanded={addonsExpanded}
                className="flex w-full items-center justify-between py-0.5 text-left"
              >
                <span className="font-display text-[18px] font-bold text-[#5C164E] lg:text-[20px]">
                  Tùy chọn bổ sung
                </span>
                <ChevronRight
                  className={`h-5 w-5 text-[#5C164E] transition-transform duration-200 ${
                    addonsExpanded ? "rotate-90" : ""
                  }`}
                />
              </button>

              {addonsExpanded && (
                <div className="mt-2.5 max-h-[168px] space-y-2 overflow-y-auto rounded-2xl border border-white/60 bg-white/30 p-2.5 text-xs text-[#5C164E]">
                  {BOUQUET_ADDONS.map((addon) => {
                    const checked = addonIds.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-1.5 py-1 hover:bg-white/40"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="h-4 w-4 accent-[#5C164E]"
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
                      className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold"
                    >
                      <Gift className="h-3.5 w-3.5" />
                      <span>Lời nhắn viết thiệp miễn phí</span>
                    </label>
                    <input
                      id="custom-bouquet-card"
                      type="text"
                      maxLength={140}
                      value={cardMessage}
                      onChange={(e) => setCardMessage(e.target.value)}
                      placeholder="Nhập lời chúc gửi kèm..."
                      className="liquid-glass-input !py-1.5 !text-xs"
                    />
                  </div>

                  {onOpenWholesale && (
                    <div className="border-t border-white/55 pt-2">
                      <button
                        type="button"
                        onClick={onOpenWholesale}
                        className="text-[11px] font-semibold text-[#5C164E] underline underline-offset-2 hover:opacity-80"
                      >
                        Đặt sỉ móc khóa / quà sự kiện số lượng lớn →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quantity Stepper + Live Bold Total */}
            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/30 px-2 py-1">
                <button
                  type="button"
                  onClick={() => setBouquetQty((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng bó hoa"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5C164E] hover:bg-white/55"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-6 text-center text-[15px] font-bold text-[#5C164E]">
                  {bouquetQty}
                </span>
                <button
                  type="button"
                  onClick={() => setBouquetQty((q) => Math.min(20, q + 1))}
                  aria-label="Tăng số lượng bó hoa"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5C164E] hover:bg-white/55"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <span className="text-[24px] font-bold tracking-tight text-[#5C164E] lg:text-[26px]">
                {formatVND(pricing.grandTotal)}
              </span>
            </div>

            <p className="mt-2 rounded-xl border border-[#DFAA3B]/45 bg-[#FFF8E8]/75 px-3 py-2 text-[11px] leading-relaxed text-[#5C164E]">
              Bó tự mix là sản phẩm đặt làm riêng: cần cọc {SITE_CONFIG.customBouquetDepositPercent}% (
              {formatVND(Math.round(pricing.grandTotal * SITE_CONFIG.customBouquetDepositPercent / 100))}) qua VietQR để xưởng nhận làm. Phần còn lại và phí giao hàng thanh toán khi nhận.
            </p>

            {/* Primary #5C164E Add-to-Cart Button */}
            <button
              type="button"
              onClick={handleAddBouquetToCart}
              className="btn-plum-solid mt-3.5 flex w-full items-center justify-center gap-2.5 py-3 text-[15px] font-semibold"
            >
              <ShoppingCart strokeWidth={1.85} className="h-[18px] w-[18px]" />
              <span>Thêm vào giỏ</span>
            </button>
          </div>
        </aside>
      </div>

      {/* High-Resolution 1440×1440 Zoom Inspector Modal */}
      <ModalDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        ariaLabel="Xem cận cảnh độ nét bó hoa len tự thiết kế"
        variant="center"
        className="!max-w-2xl"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-white/60 pb-3">
            <div>
              <h3 className="font-display text-2xl font-bold italic text-[#5C164E]">
                Soi Cận Từng Mũi Móc Len (1440×1440 HD)
              </h3>
              <p className="text-xs text-[#5C164E]/80">
                {selectedPaper.name} • {placedStems.length} nhành hoa len •{" "}
                {formatVND(pricing.unitTotal)}
              </p>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => setPreviewOpen(false)}
              aria-label="Đóng cửa sổ xem lớn"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/65 bg-white/45 text-[#5C164E]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-white/65 bg-white/40">
            {isRenderingPreview ? (
              <div className="flex aspect-square items-center justify-center text-sm font-medium text-[#5C164E]/80">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/75 bg-white/45 px-4 py-2.5 text-xs font-semibold text-[#5C164E] hover:bg-white/75"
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
