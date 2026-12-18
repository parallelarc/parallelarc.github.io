import { lazy, Suspense, useEffect, useState } from "react";
import { useBrowseNavigation } from "../hooks/useBrowseNavigation";
import { useI18n } from "../i18n";

const PortfolioShell = lazy(() => import("./PortfolioShell"));
const COMPACT_QUERY =
  "(max-width: 767px), (max-width: 1023px) and (pointer: coarse)";

function Portfolio() {
  const navigation = useBrowseNavigation();
  const { t } = useI18n();
  const [compact, setCompact] = useState(
    () => window.matchMedia(COMPACT_QUERY).matches
  );
  useEffect(() => {
    const media = window.matchMedia(COMPACT_QUERY);
    const update = () => setCompact(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  // Browse mode is the default across all viewports; explicit #/terminal URLs
  // preserve the visitor's choice across viewport changes and navigation.
  return (
    <Suspense fallback={<p role="status">{t.shell.loading}</p>}>
      <PortfolioShell navigation={navigation} compact={compact} />
    </Suspense>
  );
}

export default Portfolio;
