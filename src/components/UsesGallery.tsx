import styled from "styled-components";
import { getSiteData } from "../content/siteData";
import { useI18n } from "../i18n";
import { LocaleInk } from "./styles/Mobile.styled";

const UsesLayout = styled.div`
  display: grid;
  gap: 39px;
  padding-top: 15px;

  @media (max-width: 600px) {
    padding-top: 2px;
    gap: 30px;
  }
`;

const GroupRow = styled.section`
  --line: 54px;
  --gap: clamp(28px, 3.6vw, 34px);
  display: grid;
  grid-template-columns: 19% minmax(0, 1fr);
  align-items: start;
  overflow: clip;
  overflow-clip-margin: 6px;

  h2 {
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.08em;
    line-height: var(--line);
    color: ${({ theme }) => theme.colors?.primary};
  }

  @media (max-width: 600px) {
    --line: 50px;
    --gap: 24px;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;

    h2 {
      line-height: 28px;
    }
  }
`;

const ItemList = styled.ul`
  list-style: none;
  margin: 0 calc(-1 * var(--gap)) 0 0;
  padding: 0;
  font: 400 clamp(19px, 3.2vw, 23px) / 1.32 "Iowan Old Style",
    "Palatino Linotype", Palatino, Baskerville, "Times New Roman", "Songti SC",
    "Noto Serif SC", "Source Han Serif SC", SimSun, serif;
  letter-spacing: -0.025em;
  text-wrap: balance;
  overflow: clip;
  overflow-clip-margin: 6px;

  li {
    display: inline;
  }

  li[data-starts-row]::before {
    content: "";
    display: block;
  }

  li > span {
    position: relative;
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
    max-width: calc(100% - var(--gap));
    min-height: var(--line);
    margin-right: var(--gap);
    gap: 8px;
    overflow-wrap: anywhere;
  }

  /* A separator in the gap is clipped automatically at each line start. */
  li > span::before {
    content: "";
    position: absolute;
    left: calc(var(--gap) / -2);
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors?.primary};
    pointer-events: none;
  }

  @media (max-width: 600px) {
    font-size: clamp(18px, 4.8vw, 20px);
  }
`;

const ItemName = styled.span`
  &:lang(zh-CN) {
    font-size: 0.85em;
    letter-spacing: 0.025em;
  }
`;

const ItemLink = styled.a`
  display: inline-flex;
  align-items: center;
  min-height: var(--line);
  color: inherit;
  text-decoration: underline;
  text-decoration-color: transparent;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;

  &:hover,
  &:focus-visible {
    color: ${({ theme }) => theme.colors?.primary};
    text-decoration-color: currentColor;
  }

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
    border-radius: 2px;
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: color 0.18s ease, text-decoration-color 0.18s ease;
  }
`;

const ItemMeta = styled.small`
  font: 500 11px/1.5 "IBM Plex Mono", monospace;
  letter-spacing: 0.065em;
  color: ${({ theme }) => theme.colors?.text[200]};
`;

export default function UsesGallery() {
  const { locale, switchCount } = useI18n();
  const { groups } = getSiteData(locale).uses;

  return (
    <UsesLayout data-testid="uses">
      {groups.map((group, index) => (
        <LocaleInk
          key={`${group.id}-${locale}`}
          $animate={switchCount > 0}
          $delayMs={index * 30}
        >
          <GroupRow aria-labelledby={`uses-group-${group.id}`}>
            <h2 id={`uses-group-${group.id}`}>{group.title}</h2>
            <ItemList>
              {group.items.map(item => (
                <li key={item.id} data-starts-row={item.startsRow || undefined}>
                  <span>
                    <ItemLink
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ItemName
                        lang={
                          /[\u4e00-\u9fff]/.test(item.name) ? "zh-CN" : "en"
                        }
                      >
                        {item.name}
                      </ItemName>
                    </ItemLink>
                    {item.meta && <ItemMeta>{item.meta}</ItemMeta>}
                  </span>
                </li>
              ))}
            </ItemList>
          </GroupRow>
        </LocaleInk>
      ))}
    </UsesLayout>
  );
}
