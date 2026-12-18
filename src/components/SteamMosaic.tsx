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
import { useI18n } from "../i18n";
import {
  buildCascadingRows,
  buildCompactMosaicRows,
  CASCADE_TIER_SIZES,
  COMPACT_DEFAULT_VISIBLE_ROWS,
  STEAM_HEADER_HEIGHT,
  STEAM_HEADER_WIDTH,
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
  GameDetailTag,
  PerfectCornerBadge,
  PerfectDetailTag,
  PerfectHeroBadge,
  PerfectHeroSheen,
  SteamActionLink,
  SteamCascadeRow,
  SteamFooter,
  SteamMosaicSection,
  SteamSkeletonTile,
  SteamTileButton,
  SteamTileCaption,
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
  game,
  gameKey,
  getTileRect,
  onClose,
}: {
  game: SteamGame;
  gameKey: string;
  getTileRect: (key: string) => DOMRect | null;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<"entering" | "open" | "closing">(
    "entering"
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const openerRef = useRef(
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
  );
  const titleId = useId();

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

    const targetRect = getTileRect(gameKey);
    const targetTransform = computeFlipTransform(targetRect, dialogRect);

    setPhase("closing");
    dialog.style.transition = `transform ${CLOSE_DURATION_MS}ms ${CLOSE_EASING}, opacity ${CLOSE_DURATION_MS}ms ease`;
    dialog.style.transform = targetTransform;
    dialog.style.opacity = "0";

    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, CLOSE_DURATION_MS);
  }, [gameKey, getTileRect, onClose]);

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
      const originRect = getTileRect(gameKey);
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
  }, [gameKey, getTileRect]);

  const platformLabel = game.platform || "Steam";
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
      }}
    >
      <GameDetailContent>
        <GameDetailHero>
          <img
            src={game.imageUrl}
            alt={game.name}
            width={STEAM_HEADER_WIDTH}
            height={STEAM_HEADER_HEIGHT}
            decoding="async"
          />
          {achievementStats?.isPerfect && (
            <PerfectHeroBadge
              aria-hidden="true"
              data-testid="detail-perfect-badge"
            >
              <PerfectHeroSheen />
              <FaTrophy />
            </PerfectHeroBadge>
          )}
        </GameDetailHero>
        <GameDetailBody>
          <GameDetailHeader>
            <h2 id={titleId}>{game.name}</h2>
            <GameDetailButton
              type="button"
              aria-label={t.steam.closeDetailAria}
              onClick={requestClose}
            >
              {t.album.closeButton}
            </GameDetailButton>
          </GameDetailHeader>

          <GameDetailMetaList>
            <GameDetailTag>{platformLabel}</GameDetailTag>
            {typeof game.percentPositive === "number" && (
              <GameDetailTag>
                {t.steam.positiveRate(game.percentPositive)}
              </GameDetailTag>
            )}
            {typeof game.reviewCount === "number" && game.reviewCount > 0 && (
              <GameDetailTag>
                {t.steam.reviewCount(game.reviewCount)}
              </GameDetailTag>
            )}
            {typeof game.personalRating === "number" && (
              <GameDetailTag>
                {t.steam.personalRating(game.personalRating)}
              </GameDetailTag>
            )}
            {achievementStats?.isPerfect && (
              <PerfectDetailTag>
                <FaTrophy aria-hidden="true" />
                {t.steam.perfectGame}
              </PerfectDetailTag>
            )}
          </GameDetailMetaList>

          {game.storeUrl && (
            <GameDetailActions>
              <SteamActionLink
                href={game.storeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.steam.openOnPlatform(game.platform)}
              </SteamActionLink>
            </GameDetailActions>
          )}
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
  const { t } = useI18n();
  const [snapshot, setSnapshot] = useState<SteamSnapshot | null | undefined>(
    cachedSnapshot
  );
  const [openGameKey, setOpenGameKey] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [compactWall, setCompactWall] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 479px)").matches
      : false
  );
  const tileRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const media = window.matchMedia("(max-width: 479px)");
    const update = () => setCompactWall(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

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
    () =>
      compactWall
        ? buildCompactMosaicRows(orderedGames)
        : buildCascadingRows(orderedGames),
    [orderedGames, compactWall]
  );
  const openGame = useMemo(
    () =>
      openGameKey
        ? orderedGames.find(item => getGameKey(item) === openGameKey) ?? null
        : null,
    [openGameKey, orderedGames]
  );

  const defaultVisibleRows = compactWall
    ? COMPACT_DEFAULT_VISIBLE_ROWS
    : DEFAULT_VISIBLE_ROWS;

  if (snapshot === undefined) {
    return (
      <SteamMosaicSection data-testid="steam-mosaic-loading" aria-busy="true">
        <SteamWallFrame>
          {Array.from({ length: defaultVisibleRows }, (_, row) => {
            const columns = compactWall
              ? row === 0
                ? 2
                : 3
              : CASCADE_TIER_SIZES[row];
            return (
              <SteamCascadeRow key={row} $columns={columns}>
                {Array.from({ length: columns }, (_, column) => (
                  <SteamSkeletonTile key={column} />
                ))}
              </SteamCascadeRow>
            );
          })}
        </SteamWallFrame>
      </SteamMosaicSection>
    );
  }

  if (snapshot === null) {
    if (!fallbackGallery || fallbackGallery.length === 0) return null;
    return (
      <ContactGallery aria-label={t.contact.collectionPreviewAria(title)}>
        {fallbackGallery.map((image, index) => (
          <ContactGalleryItem
            as="button"
            type="button"
            aria-label={t.contact.openCollectionAria(title)}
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
              {t.contact.clickToInspect}
            </GalleryCaption>
          </ContactGalleryItem>
        ))}
      </ContactGallery>
    );
  }

  const hasOverflow = allRows.length > defaultVisibleRows;
  const visibleRows = showAll ? allRows : allRows.slice(0, defaultVisibleRows);
  const visibleCount = visibleRows.reduce(
    (sum, row) => sum + row.items.length,
    0
  );
  const hiddenCount = orderedGames.length - visibleCount;
  const updatedLabel = formatUpdatedDate(snapshot.generatedAt);

  return (
    <SteamMosaicSection data-testid="steam-mosaic">
      <SteamWallFrame role="group" aria-label={t.steam.galleryAria}>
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
                  aria-label={t.steam.inspectGameAria(
                    game.name,
                    Boolean(ach?.isPerfect)
                  )}
                  onClick={() => setOpenGameKey(key)}
                >
                  <img
                    src={game.imageUrl}
                    alt={game.name}
                    width={STEAM_HEADER_WIDTH}
                    height={STEAM_HEADER_HEIGHT}
                    loading={row.rowIndex === 0 ? "eager" : "lazy"}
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
                  <SteamTileCaption aria-hidden="true">
                    {game.name}
                  </SteamTileCaption>
                </SteamTileButton>
              );
            })}
          </SteamCascadeRow>
        ))}
      </SteamWallFrame>

      {(updatedLabel || hasOverflow) && (
        <SteamFooter>
          <span>{updatedLabel ? t.steam.updatedAt(updatedLabel) : ""}</span>
          {hasOverflow && (
            <SteamToggleButton
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll(prev => !prev)}
            >
              {showAll ? t.steam.showLess : t.steam.showMore(hiddenCount)}
            </SteamToggleButton>
          )}
        </SteamFooter>
      )}

      {openGame && openGameKey && (
        <GameDetailModal
          game={openGame}
          gameKey={openGameKey}
          getTileRect={getTileRect}
          onClose={() => setOpenGameKey(null)}
        />
      )}
    </SteamMosaicSection>
  );
}
