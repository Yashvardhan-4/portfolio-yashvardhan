import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { ProjectDetailView } from "@/components/work/ProjectDetailView";

const SITE_URL = "https://www.yashvardhanborude.tech";

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const project = projects.find((p) => p.slug === params.slug);
  if (!project) {
    return { title: "Project Not Found" };
  }

  const title = `${project.title} — Case Study`;
  const description = project.summary || project.subtitle;
  const canonicalUrl = `${SITE_URL}/projects/${project.slug}`;

  return {
    title,
    description,
    keywords: [
      project.title,
      ...project.technologies,
      "Yashvardhan Borude",
      "PCCOE Pune",
      "Software Engineering",
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${project.title} — Yashvardhan Borude`,
      description,
      url: canonicalUrl,
      siteName: "Yashvardhan Borude Portfolio",
      type: "article",
      images: [{ url: project.image }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Yashvardhan Borude`,
      description,
    },
  };
}

export default function ProjectDetailPage({ params }: Props) {
  const idx = projects.findIndex((p) => p.slug === params.slug);
  if (idx === -1) {
    notFound();
  }

  const project = projects[idx];
  const prevProject = projects[(idx - 1 + projects.length) % projects.length];
  const nextProject = projects[(idx + 1) % projects.length];
  const projectUrl = `${SITE_URL}/projects/${project.slug}`;

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.summary,
    author: { "@type": "Person", name: "Yashvardhan Borude", url: SITE_URL },
    programmingLanguage: project.technologies,
    codeRepository: project.githubUrl || SITE_URL,
    url: projectUrl,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Projects", item: `${SITE_URL}/projects` },
      { "@type": "ListItem", position: 3, name: project.title, item: projectUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProjectDetailView
        project={project}
        prevProject={prevProject}
        nextProject={nextProject}
      />
    </>
  );
}
