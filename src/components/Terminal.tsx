import { useRef } from "react";
import { LocaleOverrideProvider } from "../i18n";
import { useTerminalStore } from "../stores/terminalStore";
import { useGlobalFocus } from "../hooks/useGlobalFocus";
import CommandHistoryItem from "./CommandHistoryItem";
import TerminalComposer from "./TerminalComposer";
import { Wrapper } from "./styles/Terminal.styled";

function Terminal({
  embedded = false,
  touchMode = false,
}: {
  embedded?: boolean;
  touchMode?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const cmdHistory = useTerminalStore(s => s.history);
  const interactiveMode = useTerminalStore(s => s.interactiveMode);

  useGlobalFocus({ containerRef, inputRef });

  return (
    <LocaleOverrideProvider locale="en">
      <Wrapper
        $embedded={embedded}
        data-testid="terminal-wrapper"
        lang="en"
        translate="no"
        className="notranslate"
        ref={containerRef}
      >
        {!interactiveMode.active && (
          <TerminalComposer inputRef={inputRef} touchMode={touchMode} />
        )}

        {cmdHistory.map((entry, index) => (
          <CommandHistoryItem
            key={entry.id}
            cmdH={entry.command}
            index={index}
            dismissMessage={entry.dismissMessage}
          />
        ))}
      </Wrapper>
    </LocaleOverrideProvider>
  );
}

export default Terminal;
