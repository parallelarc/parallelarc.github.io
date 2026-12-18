import styled from "styled-components";
import {
  CmdLink,
  CmdList,
  HelpWrapper,
  ProjectsIntro,
} from "../../components/styles/Commands.styled";
import { getSiteData } from "../../content/siteData";
import { useLocale } from "../../i18n";

const ProductLink = styled(CmdLink)`
  white-space: normal;
  overflow-wrap: anywhere;
`;

function Uses() {
  const locale = useLocale();
  const uses = getSiteData(locale).uses;

  return (
    <HelpWrapper data-testid="uses">
      <ProjectsIntro>{uses.intro}</ProjectsIntro>
      {uses.groups.map(group => (
        <div key={group.id}>
          <CmdList>
            <strong>{group.title}</strong>
          </CmdList>
          {group.items.map(item => (
            <CmdList key={item.id}>
              {"  · "}
              <ProductLink
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.name}
              </ProductLink>
              {item.meta ? ` — ${item.meta}` : ""}
            </CmdList>
          ))}
        </div>
      ))}
    </HelpWrapper>
  );
}

export default Uses;
