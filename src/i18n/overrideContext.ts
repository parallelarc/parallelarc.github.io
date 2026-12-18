import { createContext } from "react";
import type { Locale } from "../stores/localeStore";

export const LocaleOverrideContext = createContext<Locale | null>(null);
