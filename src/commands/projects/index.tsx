import {
  ProjectsIntro,
  ProjectTitle,
  ProjectLayout,
  TextPanel,
  ProjectDesc,
  Link,
} from "../../components/styles/Commands.styled";
import { CraftLink, LocaleInk } from "../../components/styles/Mobile.styled";
import ProjectAlbum from "../../components/ProjectAlbum";
import { getSiteData, type ProjectImage } from "../../content/siteData";
import { useI18n } from "../../i18n";

function Projects({ browse = false }: { browse?: boolean } = {}) {
  const { locale, switchCount, t } = useI18n();
  const projects = getSiteData(locale).projects;
  const sites: Record<string, string> = {
    "github.com": "GitHub",
    "www.vbot.cn": t.projects.website,
  };
  const animateInk = switchCount > 0;
  const TitleLink = browse ? CraftLink : Link;

  return (
    <div data-testid="projects">
      {!browse && (
        <LocaleInk key={`projects-intro-${locale}`} $animate={animateInk}>
          <ProjectsIntro>{projects.intro}</ProjectsIntro>
        </LocaleInk>
      )}
      {projects.items.map((project, index) => {
        const host = new URL(project.url).hostname;
        const imageIds = [
          ...new Set(
            project.albumGroups?.flatMap(group => group.imageIds) || []
          ),
        ];
        const images = imageIds
          .map(id => projects.images.find(image => image.id === id))
          .filter((image): image is ProjectImage => Boolean(image));

        return (
          <ProjectLayout as="article" key={project.id}>
            <TextPanel>
              <ProjectTitle as="h2">
                {!browse && `${index + 1}. `}
                <TitleLink
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {browse && (
                    <span aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  )}
                  {project.title}
                  {browse && (
                    <small aria-hidden="true">{sites[host] ?? host} ↗</small>
                  )}
                </TitleLink>
              </ProjectTitle>
              <LocaleInk
                key={`project-desc-${project.id}-${locale}`}
                $animate={animateInk}
                $delayMs={index * 30}
              >
                <ProjectDesc as="p">{project.desc}</ProjectDesc>
              </LocaleInk>
            </TextPanel>
            {images.length > 0 && (
              <ProjectAlbum
                title={project.title}
                images={images}
                previewImageIds={project.previewImageIds}
                strip={browse}
              />
            )}
          </ProjectLayout>
        );
      })}
    </div>
  );
}

export default Projects;
