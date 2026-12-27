import { matchPath } from "react-router-dom";
import { HOME_TITLE, SITE_NAME } from "../seo/site";

// Every page behind the login, with its browser-tab title. The build also uses this list:
// the host serves these addresses, and answers 404 for anything else.
export const APP_ROUTES = [
  ["/dashboard", "Home"],
  ["/profile", "Your profile"],
  ["/career-path", "My roadmaps"],
  ["/roadmap-list", "Fields"],
  ["/form", "New roadmap"],
  ["/roadmap", "Roadmap"],
  ["/roadmap/:id", "Roadmap"],
  ["/static-roadmap", "Sample roadmap"],
  ["/whiteboard", "Whiteboard"],
  ["/pod", "My pods"],
  ["/explore", "Find pods"],
  ["/create-pod", "New pod"],
  ["/resource", "Files"],
  ["/folder/:folderName", "Files"],
  ["/task-creation", "Tasks"],
  ["/submission", "Tasks"],
  ["/learn/:phaseId", "Lesson"],
  ["/quiz/:phaseId", "Quiz"],
];

export const titleFor = (pathname) => {
  if (pathname === "/") return HOME_TITLE;
  const [, name] = APP_ROUTES.find(([path]) => matchPath(path, pathname)) ?? [];
  return `${name ?? "Page not found"} | ${SITE_NAME}`;
};
