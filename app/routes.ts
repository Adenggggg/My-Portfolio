import { type RouteConfig, route, index, layout } from "@react-router/dev/routes";

export default [
  layout("routes/_layout.tsx", [
    index("routes/_index.tsx"),
    route("home", "routes/home/index.tsx"),
    route("projects", "routes/projects/index.tsx"),
    route("projects/timon", "routes/projects/timon.tsx"),
    route("projects/saving-tracker", "routes/projects/saving-tracker.tsx"),
    route("videos", "routes/videos/index.tsx"),
    route("designs", "routes/designs/index.tsx"),
    route("certificates", "routes/certificates/index.tsx"),
    route("api/contact", "routes/api/contact.ts"),
    route("api/github-contributions", "routes/api/github-contributions.ts"),
  ]),
] satisfies RouteConfig;