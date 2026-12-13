import styled from "styled-components";
import { commandRegistry } from "../../core/CommandRegistry";
import { useTerminalStore } from "../../stores/terminalStore";
import {
  CommandShortcut,
  HelpWrapper,
  ProjectsIntro,
} from "../../components/styles/Commands.styled";

const HelpRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
`;

const HelpRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

const HelpCmdCol = styled.span`
  flex: 0 0 6.5rem;
`;

const HelpDescCol = styled.span`
  color: ${({ theme }) => theme.colors?.text[200]};
`;

function Help() {
  const visibleCommands = commandRegistry.getVisible();

  const runCommand = (name: string) => {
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
    <HelpWrapper data-testid="help">
      <ProjectsIntro>
        Available commands (type or tap any command to run):
      </ProjectsIntro>
      <HelpRows>
        {visibleCommands.map(cmd => (
          <HelpRow key={cmd.name}>
            <HelpCmdCol>
              <CommandShortcut
                type="button"
                onClick={() => runCommand(cmd.name)}
              >
                /{cmd.name}
              </CommandShortcut>
            </HelpCmdCol>
            <HelpDescCol>{cmd.description}</HelpDescCol>
          </HelpRow>
        ))}
      </HelpRows>
    </HelpWrapper>
  );
}

export default Help;
