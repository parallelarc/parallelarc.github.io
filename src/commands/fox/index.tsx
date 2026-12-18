import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { resolveAsset } from "../../components/TransitionPhoto";
import {
  FoxCard,
  FoxEmptyGrid,
  FoxLightboxAura,
  FoxLightboxClose,
  FoxLightboxDialog,
  FoxLightboxNavBtn,
  FoxLightboxStage,
  FoxLightboxStrip,
  FoxLightboxThumb,
  FoxMasonry,
  FoxMasonryColumn,
  FoxPlaceholderCard,
  FoxWrapper,
} from "../../components/styles/FoxGallery.styled";
import { getSiteData, type FoxPhoto } from "../../content/siteData";
import { usePhotoGestures } from "../../hooks/usePhotoGestures";
import { useI18n } from "../../i18n";

type IndexedPhoto = {
  photo: FoxPhoto;
  index: number;
};

function distributeColumns(
  photos: FoxPhoto[],
  columnCount: number
): IndexedPhoto[][] {
  const columns: IndexedPhoto[][] = Array.from(
    { length: columnCount },
    () => []
  );
  const heights = Array.from({ length: columnCount }, () => 0);

  photos.forEach((photo, index) => {
    let shortest = 0;
    for (let i = 1; i < columnCount; i += 1) {
      if (heights[i] < heights[shortest]) shortest = i;
    }
    const ratio =
      photo.width && photo.height ? photo.height / photo.width : 0.75;
    columns[shortest].push({ photo, index });
    heights[shortest] += ratio;
  });

  return columns;
}

function useColumnCount() {
  const [columns, setColumns] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return 3;
    return window.matchMedia("(min-width: 640px)").matches ? 3 : 2;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(min-width: 640px)");
    const update = () => setColumns(mq.matches ? 3 : 2);
    update();
    if (mq.addEventListener) {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  return columns;
}

function FoxSilhouette() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M12 14L24 24L32 21L40 24L52 14L50 34L32 52L14 34L12 14Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M16 32L32 42L48 32"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        opacity="0.45"
      />
      <circle cx="25" cy="31" r="2" fill="currentColor" />
      <circle cx="39" cy="31" r="2" fill="currentColor" />
      <path d="M29 41L32 44L35 41H29Z" fill="currentColor" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "left" ? (
        <path d="M15 18l-6-6 6-6" />
      ) : (
        <path d="M9 18l6-6-6-6" />
      )}
    </svg>
  );
}

function FoxLightbox({
  title,
  photos,
  initialIndex,
  onClose,
}: {
  title: string;
  photos: FoxPhoto[];
  initialIndex: number;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const selected = photos[activeIndex];
  const isOpen = Boolean(selected);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef(
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
  );
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const move = useCallback(
    (step: number) =>
      setActiveIndex(index => (index + step + photos.length) % photos.length),
    [photos.length]
  );

  const stageGestures = usePhotoGestures<HTMLDivElement>(
    move,
    photos.length > 1
  );

  useEffect(() => {
    if (!isOpen || !dialogRef.current) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const strip = dialogRef.current?.querySelector("[data-fox-strip]");
    const activeThumb = strip?.querySelector<HTMLButtonElement>(
      '[aria-current="true"]'
    );
    if (strip && activeThumb) {
      const left =
        activeThumb.offsetLeft -
        strip.clientWidth / 2 +
        activeThumb.clientWidth / 2;
      strip.scrollTo({ left, behavior: "smooth" });
    }
  }, [activeIndex, isOpen]);

  // Preload adjacent photos so switching feels instantaneous
  useEffect(() => {
    if (!isOpen || photos.length < 2) return;
    const prev = photos[(activeIndex - 1 + photos.length) % photos.length];
    const next = photos[(activeIndex + 1) % photos.length];
    [prev, next].forEach(item => {
      const img = new Image();
      img.src = resolveAsset(item.src);
    });
  }, [activeIndex, isOpen, photos]);

  if (!selected) return null;

  const src = resolveAsset(selected.src);

  return createPortal(
    <FoxLightboxDialog
      ref={dialogRef}
      aria-label={title}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={event => {
        event.stopPropagation();
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Tab") {
          const buttons =
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
              "button:not(:disabled)"
            );
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <FoxLightboxAura
        key={`aura-${selected.id}`}
        src={resolveAsset(selected.thumbSrc ?? selected.src)}
        alt=""
        aria-hidden="true"
      />

      <FoxLightboxClose
        type="button"
        aria-label={t.fox.closeAria}
        onClick={onClose}
      >
        <CloseIcon />
      </FoxLightboxClose>

      <FoxLightboxStage
        {...stageGestures}
        onClick={event => {
          if ((event.target as HTMLElement).closest("button")) return;
          if (
            (event.target as HTMLElement).matches("img[data-lightbox-photo]")
          ) {
            return;
          }
          onClose();
        }}
        onTouchStart={event => {
          const touch = event.touches[0];
          touchStart.current =
            event.touches.length === 1
              ? { x: touch.clientX, y: touch.clientY }
              : null;
        }}
        onTouchMove={event => {
          if (event.touches.length !== 1) touchStart.current = null;
        }}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
        onTouchEnd={event => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start || event.touches.length > 0) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            move(dx < 0 ? 1 : -1);
          }
        }}
      >
        {photos.length > 1 && (
          <FoxLightboxNavBtn
            type="button"
            $side="prev"
            aria-label={t.album.prevPhotoAria}
            onClick={() => move(-1)}
          >
            <ChevronIcon direction="left" />
          </FoxLightboxNavBtn>
        )}

        <img
          key={selected.id}
          data-lightbox-photo
          src={src}
          alt={selected.alt}
          decoding="async"
          draggable={false}
        />

        {photos.length > 1 && (
          <FoxLightboxNavBtn
            type="button"
            $side="next"
            aria-label={t.album.nextPhotoAria}
            onClick={() => move(1)}
          >
            <ChevronIcon direction="right" />
          </FoxLightboxNavBtn>
        )}
      </FoxLightboxStage>

      {photos.length > 1 && (
        <FoxLightboxStrip data-fox-strip aria-label={t.album.allPhotosAria}>
          {photos.map((photo, index) => (
            <FoxLightboxThumb
              key={photo.id}
              type="button"
              $active={index === activeIndex}
              aria-current={index === activeIndex ? "true" : undefined}
              aria-label={t.album.thumbAria(index + 1, photo.alt)}
              onClick={() => setActiveIndex(index)}
            >
              <img
                src={resolveAsset(photo.thumbSrc ?? photo.src)}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />
            </FoxLightboxThumb>
          ))}
        </FoxLightboxStrip>
      )}
    </FoxLightboxDialog>,
    document.body
  );
}

function Fox() {
  const { locale, t } = useI18n();
  const fox = getSiteData(locale).fox;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [loadedIds, setLoadedIds] = useState<Record<string, boolean>>({});
  const columnCount = useColumnCount();

  const photos = fox.photos;

  const masonryColumns = useMemo(
    () => distributeColumns(photos, columnCount),
    [photos, columnCount]
  );

  const markLoaded = useCallback((id: string) => {
    setLoadedIds(prev => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  return (
    <FoxWrapper data-testid="fox" aria-label={fox.title}>
      {photos.length > 0 ? (
        <FoxMasonry
          $columns={columnCount}
          data-testid="fox-masonry"
          aria-label={t.fox.galleryAria}
        >
          {masonryColumns.map((column, colIdx) => (
            <FoxMasonryColumn key={`col-${colIdx}`}>
              {column.map(({ photo, index }) => {
                const aspectRatio =
                  photo.width && photo.height
                    ? `${photo.width} / ${photo.height}`
                    : "4 / 3";
                const isLoaded = Boolean(loadedIds[photo.id]);

                return (
                  <FoxCard
                    key={photo.id}
                    type="button"
                    $aspectRatio={aspectRatio}
                    $delay={index * 24}
                    $loaded={isLoaded}
                    aria-label={photo.alt}
                    onClick={() => setActiveIndex(index)}
                  >
                    <img
                      ref={node => {
                        if (node?.complete && node.naturalWidth > 0) {
                          markLoaded(photo.id);
                        }
                      }}
                      src={resolveAsset(photo.thumbSrc ?? photo.src)}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      decoding="async"
                      onLoad={() => markLoaded(photo.id)}
                      onError={() => markLoaded(photo.id)}
                    />
                  </FoxCard>
                );
              })}
            </FoxMasonryColumn>
          ))}
        </FoxMasonry>
      ) : (
        <FoxEmptyGrid aria-label={t.fox.placeholderAria}>
          {Array.from({ length: 6 }, (_, i) => (
            <FoxPlaceholderCard key={i}>
              <FoxSilhouette />
            </FoxPlaceholderCard>
          ))}
        </FoxEmptyGrid>
      )}

      {activeIndex !== null && photos.length > 0 && (
        <FoxLightbox
          title={fox.title}
          photos={photos}
          initialIndex={activeIndex}
          onClose={() => setActiveIndex(null)}
        />
      )}
    </FoxWrapper>
  );
}

export default Fox;
