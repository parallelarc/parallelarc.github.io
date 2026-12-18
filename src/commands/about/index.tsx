import {
  AboutWrapper,
  HighlightSpan,
} from "../../components/styles/Commands.styled";
import { getSiteData } from "../../content/siteData";
import { useLocale } from "../../i18n";

function About({ showGreeting = true }: { showGreeting?: boolean }) {
  const locale = useLocale();
  const about = getSiteData(locale).about;

  return (
    <AboutWrapper data-testid="about">
      {showGreeting && (
        <p>
          {about.introPrefix} <HighlightSpan>{about.displayName}</HighlightSpan>
          {about.introSuffix ?? "."}
        </p>
      )}
      {about.paragraphs.map(paragraph => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </AboutWrapper>
  );
}

export default About;
