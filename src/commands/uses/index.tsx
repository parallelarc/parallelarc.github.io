import styled from "styled-components";
import {
  CmdLink,
  CmdList,
  HelpWrapper,
  ProjectsIntro,
} from "../../components/styles/Commands.styled";
import { getSiteData } from "../../content/siteData";
import { useLocale } from "../../i18n";

const CategoryTitle = styled(CmdList)`
  color: ${({ theme }) => theme.colors?.primary};
  font-weight: 700;
`;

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
      {uses.categories.map(category => (
        <div key={category.id}>
          <CategoryTitle as="h2">{category.title}</CategoryTitle>
          {category.items.map(item => (
            <CmdList key={item.id}>
              {"  · "}
              <ProductLink
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.fullName ?? item.name}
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
