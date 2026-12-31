import { projects } from "@/content/site";

/** Only projects cleared for publishing are shown. */
export const visibleProjects = projects.filter((p) => p.confirmed);
