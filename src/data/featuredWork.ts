import { featuredSelection, projects } from "./projects";
import { carouselPlaceholderProjects } from "./carouselProjects";

// Only the fields rendered on the homepage cross the server/client boundary.
export const featuredWork = featuredSelection.map((item, index) => {
  const project = projects[index];
  const story = carouselPlaceholderProjects.find(p => p.slug === item.slug);
  if (!story) throw new Error(`Missing featured project: ${item.slug}`);
  return {
    ...item,
    title: story.title,
    alt: story.alt,
    image: project.image,
    year: project.year,
    technologies: project.technologies.slice(0, 3),
  };
});

export type FeaturedWork = (typeof featuredWork)[number];
