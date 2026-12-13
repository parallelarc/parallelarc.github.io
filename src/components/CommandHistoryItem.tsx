import styled from "styled-components";
import { commandRegistry } from "../core/CommandRegistry";
import { useTerminalStore } from "../stores/terminalStore";
import Output from "./Output";
import { termContext } from "../contexts/TerminalContext";
import { Empty, CommandBlock } from "./styles/Terminal.styled";
import { HistoryPrompt } from "./styles/TerminalInfo.styled";
import { OutputContainer } from "./styles/Output.styled";
import { CommandShortcut } from "./styles/Commands.styled";

const FallbackHint = styled.p`
  margin-top: 0.35rem;
  font-size: 0.86rem;
  color: ${({ theme }) => theme.colors?.text[300]};
`;

type CommandHistoryItemProps = {
  cmdH: string;
  index: number;
  dismissMessage?: string;
};

const QUICK_COMMANDS = ["help", "about", "projects", "blogs"];

function CommandHistoryItem({
  cmdH,
  index,
  dismissMessage,
}: CommandHistoryItemProps) {
  const resolved = commandRegistry.resolveInput(cmdH);
  const normalizedCommand = resolved.commandName;
  const args = resolved.args;
  const validCommand = commandRegistry.get(normalizedCommand);

  const contextValue = { arg: args, index, isLatest: index === 0 };
  const suggestions =
    !validCommand && cmdH ? commandRegistry.suggest(cmdH) : [];

  const runSuggested = (name: string) => {
    const terminal = useTerminalStore.getState();
    terminal.addToHistory(`/${name}`);
    terminal.resetInputState();
    requestAnimationFrame(() => {
      document
        .querySelector('[data-testid="latest-output"]')
        ?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  };

  return (
    <div>
      <CommandBlock>
        <HistoryPrompt>❯</HistoryPrompt>
        <span data-testid="input-command">{cmdH}</span>
      </CommandBlock>
      {dismissMessage ? (
        <OutputContainer>{dismissMessage}</OutputContainer>
      ) : validCommand ? (
        <termContext.Provider value={contextValue}>
          <Output index={index} cmd={normalizedCommand} />
        </termContext.Provider>
      ) : cmdH === "" ? (
        <Empty />
      ) : (
        <OutputContainer data-testid={`not-found-${index}`}>
          <div>command not found: {cmdH}</div>
          <FallbackHint>
            {suggestions.length > 0 ? (
              <>
                Did you mean{" "}
                {suggestions.map((name, idx) => (
                  <span key={name}>
                    {idx > 0 && " or "}
                    <CommandShortcut
                      type="button"
                      onClick={() => runSuggested(name)}
                    >
                      /{name}
                    </CommandShortcut>
                  </span>
                ))}
                ?
              </>
            ) : (
              <>
                Try{" "}
                {QUICK_COMMANDS.map((name, idx) => (
                  <span key={name}>
                    {idx > 0 && ", "}
                    <CommandShortcut
                      type="button"
                      onClick={() => runSuggested(name)}
                    >
                      /{name}
                    </CommandShortcut>
                  </span>
                ))}
                .
              </>
            )}
          </FallbackHint>
        </OutputContainer>
      )}
    </div>
  );
}

export default CommandHistoryItem;
