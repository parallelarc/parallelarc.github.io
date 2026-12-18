import {
  ProjectsIntro,
  ProjectTitle,
  ProjectLayout,
  TextPanel,
  ProjectDesc,
  Link,
} from "../../components/styles/Commands.styled";
import { LocaleInk } from "../../components/styles/Mobile.styled";
import ProjectAlbum from "../../components/ProjectAlbum";
import { getSiteData, type ProjectImage } from "../../content/siteData";
import { useI18n } from "../../i18n";

function Projects({ showIntro = true }: { showIntro?: boolean } = {}) {
  const { locale, switchCount } = useI18n();
  const projects = getSiteData(locale).projects;
  const animateInk = switchCount > 0;

  return (
    <div data-testid="projects">
      {showIntro && (
        <LocaleInk key={`projects-intro-${locale}`} $animate={animateInk}>
          <ProjectsIntro>{projects.intro}</ProjectsIntro>
        </LocaleInk>
      )}
      {projects.items.map((project, index) => {
        const imageIds = [
          ...new Set(
            project.albumGroups?.flatMap(group => group.imageIds) || []
          ),
        ];
        const images = imageIds
          .map(id => projects.images.find(image => image.id === id))
          .filter((image): image is ProjectImage => Boolean(image));

        return (
          <ProjectLayout key={project.id}>
            <TextPanel>
              <ProjectTitle>
                {`${project.id}. `}
                <Link
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {project.title}
                </Link>
              </ProjectTitle>
              <LocaleInk
                key={`project-desc-${project.id}-${locale}`}
                $animate={animateInk}
                $delayMs={index * 30}
              >
                <ProjectDesc>{project.desc}</ProjectDesc>
              </LocaleInk>
            </TextPanel>
            {images.length > 0 && (
              <ProjectAlbum
                title={project.title}
                images={images}
                previewImageIds={project.previewImageIds}
              />
            )}
          </ProjectLayout>
        );
      })}
    </div>
  );
}

export default Projects;
