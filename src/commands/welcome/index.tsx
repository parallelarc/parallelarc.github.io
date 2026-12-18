import {
  FoxTrigger,
  HeroContainer,
  PreImg,
  PreName,
  PreNameMobile,
  PreWrapper,
  RainbowText,
  WelcomeInstructions,
  CommandShortcut,
} from "../../components/styles/Commands.styled";
import { WELCOME_CONTENT } from "../../content/siteData";
import { enMessages } from "../../i18n";
import { useTerminalStore } from "../../stores/terminalStore";

function Welcome({ onCommand }: { onCommand?: (command: string) => void }) {
  const welcome = WELCOME_CONTENT;
  const t = enMessages;
  const runCommand = (command: string) => {
    if (onCommand) {
      onCommand(command);
      return;
    }
    const terminal = useTerminalStore.getState();
    if (terminal.interactiveMode.active) {
      terminal.setDismissMessage(0, "Blog dialog dismissed");
      terminal.setInteractiveMode(false, null);
    }
    terminal.addToHistory(command);
    terminal.resetInputState();
    requestAnimationFrame(() => {
      document
        .querySelector('[data-testid="latest-output"]')
        ?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  };

  return (
    <HeroContainer data-testid="welcome">
      <div className="info-section">
        <FoxTrigger
          type="button"
          $variant="desktop"
          data-fox-trigger="desktop"
          onClick={() => runCommand("/fox")}
          aria-label={t.home.openFoxGalleryAria}
          title={t.home.foxTriggerTitle}
        >
          <PreName>
            {String.raw`

░▒▓████████▓▒░▒▓██████▓▒░░▒▓█▓▒░░▒▓█▓▒░ 
░▒▓█▓▒░     ░▒▓█▓▒░░▒▓█▓▒░▒▓█▓▒░░▒▓█▓▒░ 
░▒▓█▓▒░     ░▒▓█▓▒░░▒▓█▓▒░▒▓█▓▒░░▒▓█▓▒░ 
░▒▓██████▓▒░░▒▓█▓▒░░▒▓█▓▒░░▒▓██████▓▒░  
░▒▓█▓▒░     ░▒▓█▓▒░░▒▓█▓▒░▒▓█▓▒░░▒▓█▓▒░ 
░▒▓█▓▒░     ░▒▓█▓▒░░▒▓█▓▒░▒▓█▓▒░░▒▓█▓▒░ 
░▒▓█▓▒░      ░▒▓██████▓▒░░▒▓█▓▒░░▒▓█▓▒░ 
`}
          </PreName>
        </FoxTrigger>
        <PreWrapper>
          <FoxTrigger
            type="button"
            $variant="mobile"
            data-fox-trigger="mobile"
            onClick={() => runCommand("/fox")}
            aria-label={t.home.openFoxGalleryAria}
            title={t.home.foxTriggerTitle}
          >
            <PreNameMobile>
              {String.raw`

▗▄▄▄▖ ▗▄▖ ▗▖  ▗▖
▐▌   ▐▌ ▐▌ ▝▚▞▘ 
▐▛▀▀▘▐▌ ▐▌  ▐▌  
▐▌   ▝▚▄▞▘▗▞▘▝▚▖
          `}
            </PreNameMobile>
          </FoxTrigger>
        </PreWrapper>
        <RainbowText>
          {welcome.headline}
          <br />
          {welcome.intro}
          <br />
          {welcome.philosophy}
        </RainbowText>
        {!onCommand && (
          <WelcomeInstructions>
            Type or tap{" "}
            <CommandShortcut
              type="button"
              onClick={() => runCommand(welcome.exploreCommand)}
            >
              {welcome.exploreCommand}
            </CommandShortcut>
            {" to explore."}
            <br />
            Try{" "}
            {welcome.tryCommands.map((command, index) => (
              <span key={command}>
                {index > 0 && ", "}
                <CommandShortcut
                  type="button"
                  onClick={() => runCommand(command)}
                >
                  {command}
                </CommandShortcut>
              </span>
            ))}
            .
          </WelcomeInstructions>
        )}
      </div>
      <div className="illu-section">
        <FoxTrigger
          type="button"
          $variant="illustration"
          data-fox-trigger="illustration"
          onClick={() => runCommand("/fox")}
          aria-label={t.home.openFoxGalleryAria}
          title={t.home.foxTriggerTitle}
        >
          <PreImg>
            {`
          .:.
         JB#BGJ^                             .~7YGP~
        7&GPG####Y:                        ^5##GG&@#^
        B#7!P&&@&&&P^                   .7B&&&&&GY#@Y
        B#J^^P&&&&&##P^.              .?#&&&&&&P!7#&P
        ?&P^~P&&@&&#GBBJ7J5YYYYJJJY5P?G&#&&&&&B?^Y&&!
         P#?!5#&&&&&P5GBJYGGPPPPPPPG5G#B#&&&&#G7!G&G
         ^BBYYPB&&&#Y7GBYPGPPPPPPPGPG#Y5B&&&#G?~?P#!
         :&&B?!7JPB#BY5#PGPPGGPPGGGBBYPB###&&BJ!?#&.
         .&&#Y7?Y5GB##GGBPPPGGGPGGGGPGBBBG5PJ!~!5&P
          !#GYY5PPPPPPGGPPPPPPPPPPPPPGGGGBGPJ77J#&^
          :JJJ55YY55555PGPPPPPP55PPPPPPPGGGGP55YYPB7
         .J5YY5555P55555PPPPP555PPPPPPPGPPP5YYYYJ7.
         ?YYYYYYYJ?JJ!JJ5PPP5555YJYJ5YY5P55P5Y555YJ^
       .!YY5PPGPPPP5PJ!?5PPPPPP577JJ5JYYPPP55YY55555!
       ?55PB&&&&&&##GPJ5GPPPPGPJ?YPGPG#######GP55Y5557
       :YG&&&&&&&&&&&#BBGGGGGBG5?JP#&&@&@@@@@&#P555557
       :G&&&&&&&&&&&&&##BBBB#B##GP#&&&&&&&&&&&&#PY555^
       ^!5B&&&&&&&&&#&&#&#####&&&#&&&&&&&&&&&&&&#G55Y7
      .!!!7YB&&&&&&&&&&BPPPGB&&&B#&&&&&&&&&&&&&&#GYJ7!
       :77!!?5B&&&&&&&#7!~!~7#&#JG&&&&&&&&&&&&#GPJ77J~
        .7777?YB&&&&&&&5?~7JG&#PPB#&&&&&&&&&&#G5?7??J.
         .777!!?Y5#&&&&&#GB#&&&#&&&&#BPJY5JJ?7!!7????
          .~!!!!~~75#@&&&&&&&&&&&#PJ!~^~^^^~^~!!!77?7~.
            ^!!!!~~~!5GBB55GGBGY7~^^~~~^^^~~~^~!!7!7.
             .~!!~~~~~~~~^^~~~^^^~^~^~^^^~^^~~!!7!7
               .~~!!!~~~~^^~~^^~~~^^^^^~~^~!!!7!7
                  .:^^~^^~~~^~^~^~^^^~~~~!!!!!~
                         .!^~~^~~~~~^^^^~~~~!!!!^
                         ^!~~~~~~~~~^^^^~~~~~!!!:
                         7~~~~~~~~~~~~~~~~~~~!!!.
                        .7!!~~~~~~~^^~~~~~~~~!~!.
                         ^!!!!!!~~~~~~~~~!!!!!!~
                             .:^^~!~!~!!!!!~~~^.
         `}
          </PreImg>
        </FoxTrigger>
      </div>
    </HeroContainer>
  );
}

export default Welcome;
