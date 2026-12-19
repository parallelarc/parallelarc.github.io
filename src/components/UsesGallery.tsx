import styled from "styled-components";
import { getSiteData, type UsesCategory } from "../content/siteData";
import { useI18n } from "../i18n";
import { LIST_TITLE_FONT, LocaleInk } from "./styles/Mobile.styled";

const UsesLayout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
  padding-top: 10px;

  @media (max-width: 600px) {
    padding-top: 2px;
    gap: 14px;
  }
`;

const CategoryRow = styled.section`
  --line: 50px;
  --gap: clamp(24px, 3.6vw, 32px);
  display: grid;
  grid-template-columns: max(108px, 17%) minmax(0, 1fr);
  align-items: start;
  overflow: clip;
  overflow-clip-margin: 6px;

  h2 {
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.06em;
    line-height: var(--line);
    color: ${({ theme }) => theme.colors?.primary};
  }

  @media (max-width: 600px) {
    --line: 45px;
    --gap: clamp(18px, 5.6vw, 22px);
  }

  @media (max-width: 480px) {
    grid-template-columns: minmax(0, 1fr);

    h2 {
      line-height: 26px;
    }
  }

  @media (min-width: 360px) and (max-width: 600px) {
    &:lang(zh-CN) {
      grid-template-columns: 16% minmax(0, 1fr);

      h2 {
        line-height: var(--line);
      }
    }
  }
`;

const ItemList = styled.ul`
  list-style: none;
  margin: 0 calc(-1 * var(--gap)) 0 0;
  padding: 0;
  font: 400 clamp(19px, 3.2vw, 23px) / 1.32 ${LIST_TITLE_FONT};
  letter-spacing: -0.025em;
  text-wrap: balance;
  overflow: clip;
  overflow-clip-margin: 6px;

  li {
    display: inline;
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
  white-space: nowrap;
  color: ${({ theme }) => theme.colors?.text[200]};
`;

function Category({ category }: { category: UsesCategory }) {
  const headingId = `uses-category-${category.id}`;

  return (
    <CategoryRow>
      <h2 id={headingId}>{category.title}</h2>
      <ItemList aria-labelledby={headingId}>
        {category.items.map(item => (
          <li key={item.id}>
            <span>
              <ItemLink
                href={item.url}
                title={item.fullName}
                aria-label={item.fullName}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ItemName
                  lang={/[\u4e00-\u9fff]/.test(item.name) ? "zh-CN" : "en"}
                >
                  {item.name}
                </ItemName>
              </ItemLink>
              {item.meta && <ItemMeta>{item.meta}</ItemMeta>}
            </span>
          </li>
        ))}
      </ItemList>
    </CategoryRow>
  );
}

export default function UsesGallery() {
  const { locale, switchCount } = useI18n();
  const { categories } = getSiteData(locale).uses;

  return (
    <UsesLayout data-testid="uses">
      {categories.map((category, index) => (
        <LocaleInk
          key={`${category.id}-${locale}`}
          $animate={switchCount > 0}
          $delayMs={index * 20}
        >
          <Category category={category} />
        </LocaleInk>
      ))}
    </UsesLayout>
  );
}
