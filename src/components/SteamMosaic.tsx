import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { FaTrophy } from "react-icons/fa6";
import type { ContactGalleryImage } from "../content/siteData";
import {
  buildCascadingRows,
  DEFAULT_VISIBLE_ROWS,
  getGameKey,
  sortGamesByWeight,
  type SteamGame,
  type SteamSnapshot,
} from "../utils/steamMosaicLayout";
import {
  ContactGallery,
  ContactGalleryItem,
  GalleryCaption,
} from "./styles/Commands.styled";
import {
  GameDetailActions,
  GameDetailBody,
  GameDetailButton,
  GameDetailContent,
  GameDetailDialog,
  GameDetailHeader,
  GameDetailHero,
  GameDetailMetaList,
  GameDetailNav,
  GameDetailTag,
  PerfectCornerBadge,
  PerfectDetailTag,
  SteamActionLink,
  SteamCascadeRow,
  SteamFooter,
  SteamMosaicSection,
  SteamTileButton,
  SteamToggleButton,
  SteamWallFrame,
} from "./styles/SteamMosaic.styled";

const STEAM_DATA_URL = "/steam/games.json";
let cachedSnapshot: SteamSnapshot | null | undefined;
let inflightRequest: Promise<SteamSnapshot | null> | null = null;

export function resetSteamSnapshotCache() {
  cachedSnapshot = undefined;
  inflightRequest = null;
}

async function loadSteamSnapshot(): Promise<SteamSnapshot | null> {
  if (cachedSnapshot !== undefined) return cachedSnapshot;
  if (!inflightRequest) {
    inflightRequest = fetch(STEAM_DATA_URL)
      .then(async response => {
        if (!response.ok) return null;
        const data = (await response.json()) as SteamSnapshot;
        if (!data || !Array.isArray(data.games) || data.games.length === 0) {
          return null;
        }
        return data;
      })
      .catch(() => null)
      .then(result => {
        cachedSnapshot = result;
        inflightRequest = null;
        return result;
      });
  }
  return inflightRequest;
}

function formatUpdatedDate(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "";
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatStoreLinkLabel(game: SteamGame): string {
  if (!game.platform || game.platform === "Steam") {
    return "Open on Steam ↗";
  }
  return `Open on ${game.platform} ↗`;
}

function getAchievementStats(game: SteamGame) {
  const ach = game.achievements;
  if (!ach || ach.total <= 0) return null;
  const unlocked = Math.min(Math.max(0, ach.unlocked), ach.total);
  const percent = Math.round((unlocked / ach.total) * 100);
  const isPerfect = unlocked === ach.total;
  return { unlocked, total: ach.total, percent, isPerfect };
}

const OPEN_DURATION_MS = 320;
const CLOSE_DURATION_MS = 210;
const OPEN_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const CLOSE_EASING = "cubic-bezier(0.4, 0, 0.85, 0.85)";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function computeFlipTransform(
  fromRect: DOMRect | null | undefined,
  dialogRect: DOMRect
): string {
  if (!fromRect || fromRect.width <= 0 || dialogRect.width <= 0) {
    return "translate3d(0, 12px, 0) scale(0.92)";
  }
  const fromCenterX = fromRect.left + fromRect.width / 2;
  const fromCenterY = fromRect.top + fromRect.height / 2;
  const toCenterX = dialogRect.left + dialogRect.width / 2;
  const toCenterY = dialogRect.top + dialogRect.height / 2;
  const dx = fromCenterX - toCenterX;
  const dy = fromCenterY - toCenterY;
  const rawScale = fromRect.width / dialogRect.width;
  const scale = Math.min(0.92, Math.max(0.32, rawScale));
  return `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(
    1
  )}px, 0) scale(${scale.toFixed(3)})`;
}

function GameDetailModal({
  games,
  initialKey,
  getTileRect,
  onClose,
}: {
  games: SteamGame[];
  initialKey: string;
  getTileRect: (key: string) => DOMRect | null;
  onClose: () => void;
}) {
  const initialIndex = Math.max(
    0,
    games.findIndex(item => getGameKey(item) === initialKey)
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [phase, setPhase] = useState<"entering" | "open" | "closing">(
    "entering"
  );
  const game = games[activeIndex];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const openerRef = useRef(
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
  );
  const titleId = useId();

  const move = (step: number) =>
    setActiveIndex(index => (index + step + games.length) % games.length);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;

    const dialog = dialogRef.current;
    const dialogRect = dialog?.getBoundingClientRect();
    const canAnimate =
      Boolean(dialog) &&
      Boolean(dialogRect && dialogRect.width > 0) &&
      !prefersReducedMotion();

    if (!canAnimate || !dialog || !dialogRect) {
      onClose();
      return;
    }

    const currentKey = game ? getGameKey(game) : initialKey;
    const targetRect = getTileRect(currentKey);
    const targetTransform = computeFlipTransform(targetRect, dialogRect);

    setPhase("closing");
    dialog.style.transition = `transform ${CLOSE_DURATION_MS}ms ${CLOSE_EASING}, opacity ${CLOSE_DURATION_MS}ms ease`;
    dialog.style.transform = targetTransform;
    dialog.style.opacity = "0";

    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, CLOSE_DURATION_MS);
  }, [game, getTileRect, initialKey, onClose]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";

    const dialogRect = dialog.getBoundingClientRect();
    const shouldAnimate = dialogRect.width > 0 && !prefersReducedMotion();
    let raf1 = 0;
    let raf2 = 0;

    if (shouldAnimate) {
      const originRect = getTileRect(initialKey);
      dialog.style.transition = "none";
      dialog.style.transform = computeFlipTransform(originRect, dialogRect);
      dialog.style.opacity = "0.2";

      // Commit the initial FLIP frame, then spring smoothly into the centered resting card.
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          if (closingRef.current || !dialogRef.current) return;
          setPhase("open");
          dialog.style.transition = `transform ${OPEN_DURATION_MS}ms ${OPEN_EASING}, opacity ${Math.round(
            OPEN_DURATION_MS * 0.75
          )}ms ease-out`;
          dialog.style.transform = "translate3d(0, 0, 0) scale(1)";
          dialog.style.opacity = "1";
        });
      });
    } else {
      setPhase("open");
    }

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      dialog.close();
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus({ preventScroll: true });
    };
  }, [getTileRect, initialKey]);

  if (!game) return null;

  const platformLabel =
    game.source === "steam-family"
      ? "Steam · Family Shared"
      : game.platform || "Steam";
  const achievementStats = getAchievementStats(game);

  return createPortal(
    <GameDetailDialog
      ref={dialogRef}
      data-phase={phase}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        requestClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) requestClose();
      }}
      onKeyDown={event => {
        event.stopPropagation();
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (
          games.length > 1 &&
          (event.key === "ArrowLeft" || event.key === "ArrowRight")
        ) {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <GameDetailContent key={getGameKey(game)}>
        <GameDetailHero>
          <img src={game.imageUrl} alt={game.name} />
        </GameDetailHero>
        <GameDetailBody>
          <GameDetailHeader>
            <h2 id={titleId}>{game.name}</h2>
            <GameDetailButton
              type="button"
              aria-label="Close game details"
              onClick={requestClose}
            >
              [ Close × ]
            </GameDetailButton>
          </GameDetailHeader>

          <GameDetailMetaList>
            <GameDetailTag>{platformLabel}</GameDetailTag>
            {typeof game.percentPositive === "number" && (
              <GameDetailTag>{game.percentPositive}% positive</GameDetailTag>
            )}
            {typeof game.reviewCount === "number" && game.reviewCount > 0 && (
              <GameDetailTag>
                {game.reviewCount.toLocaleString("en-US")} reviews
              </GameDetailTag>
            )}
            {typeof game.personalRating === "number" && (
              <GameDetailTag>My rating: {game.personalRating}/10</GameDetailTag>
            )}
            {achievementStats?.isPerfect && (
              <PerfectDetailTag>
                <FaTrophy aria-hidden="true" />
                Perfect Game
              </PerfectDetailTag>
            )}
          </GameDetailMetaList>

          <GameDetailActions>
            {games.length > 1 ? (
              <GameDetailNav>
                <GameDetailButton
                  type="button"
                  aria-label="Previous game"
                  onClick={() => move(-1)}
                >
                  ← Prev
                </GameDetailButton>
                <GameDetailButton
                  type="button"
                  aria-label="Next game"
                  onClick={() => move(1)}
                >
                  Next →
                </GameDetailButton>
              </GameDetailNav>
            ) : (
              <span />
            )}
            {game.storeUrl && (
              <SteamActionLink
                href={game.storeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {formatStoreLinkLabel(game)}
              </SteamActionLink>
            )}
          </GameDetailActions>
        </GameDetailBody>
      </GameDetailContent>
    </GameDetailDialog>,
    document.body
  );
}

export default function SteamMosaic({
  title,
  fallbackGallery,
  onOpenFallback,
}: {
  title: string;
  fallbackGallery?: ContactGalleryImage[];
  onOpenFallback?: (index: number) => void;
}) {
  const [snapshot, setSnapshot] = useState<SteamSnapshot | null | undefined>(
    cachedSnapshot
  );
  const [openGameKey, setOpenGameKey] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const tileRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const getTileRect = useCallback((key: string): DOMRect | null => {
    const el = tileRefs.current.get(key);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 ? rect : null;
  }, []);

  useEffect(() => {
    let active = true;
    loadSteamSnapshot().then(result => {
      if (active) setSnapshot(result);
    });
    return () => {
      active = false;
    };
  }, []);

  const orderedGames = useMemo(
    () => sortGamesByWeight(snapshot?.games ?? []),
    [snapshot]
  );
  const allRows = useMemo(
    () => buildCascadingRows(orderedGames),
    [orderedGames]
  );

  // Graceful fallback to the existing static collage when live JSON is absent.
  if (!snapshot) {
    if (!fallbackGallery || fallbackGallery.length === 0) return null;
    return (
      <ContactGallery aria-label={`${title} collection preview`}>
        {fallbackGallery.map((image, index) => (
          <ContactGalleryItem
            as="button"
            type="button"
            aria-label={`Open ${title} photos`}
            key={image.src}
            onClick={() => onOpenFallback?.(index)}
          >
            <img
              src={image.src}
              alt={image.alt}
              loading="lazy"
              decoding="async"
            />
            <GalleryCaption aria-hidden="true">
              Click to inspect ↗
            </GalleryCaption>
          </ContactGalleryItem>
        ))}
      </ContactGallery>
    );
  }

  const hasOverflow = allRows.length > DEFAULT_VISIBLE_ROWS;
  const visibleRows = showAll
    ? allRows
    : allRows.slice(0, DEFAULT_VISIBLE_ROWS);
  const visibleCount = visibleRows.reduce(
    (sum, row) => sum + row.items.length,
    0
  );
  const hiddenCount = orderedGames.length - visibleCount;
  const updatedLabel = formatUpdatedDate(snapshot.generatedAt);

  return (
    <SteamMosaicSection data-testid="steam-mosaic">
      <SteamWallFrame role="group" aria-label="Interactive game gallery">
        {visibleRows.map(row => (
          <SteamCascadeRow key={row.rowIndex} $columns={row.items.length}>
            {row.items.map(({ key, game }) => {
              const ach = getAchievementStats(game);
              return (
                <SteamTileButton
                  key={key}
                  ref={node => {
                    if (node) {
                      tileRefs.current.set(key, node);
                    } else {
                      tileRefs.current.delete(key);
                    }
                  }}
                  type="button"
                  aria-label={
                    ach?.isPerfect
                      ? `Inspect ${game.name} (Perfect Game)`
                      : `Inspect ${game.name}`
                  }
                  onClick={() => setOpenGameKey(key)}
                >
                  <img
                    src={game.imageUrl}
                    alt={game.name}
                    loading="lazy"
                    decoding="async"
                  />
                  {ach?.isPerfect && (
                    <PerfectCornerBadge
                      aria-hidden="true"
                      data-testid="perfect-badge"
                    >
                      <FaTrophy />
                    </PerfectCornerBadge>
                  )}
                </SteamTileButton>
              );
            })}
          </SteamCascadeRow>
        ))}
      </SteamWallFrame>

      {(updatedLabel || hasOverflow) && (
        <SteamFooter>
          <span>{updatedLabel ? `Updated ${updatedLabel}` : ""}</span>
          {hasOverflow && (
            <SteamToggleButton
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll(prev => !prev)}
            >
              {showAll ? "Show less ↑" : `Show more (+${hiddenCount}) ↓`}
            </SteamToggleButton>
          )}
        </SteamFooter>
      )}

      {openGameKey && (
        <GameDetailModal
          games={orderedGames}
          initialKey={openGameKey}
          getTileRect={getTileRect}
          onClose={() => setOpenGameKey(null)}
        />
      )}
    </SteamMosaicSection>
  );
}
