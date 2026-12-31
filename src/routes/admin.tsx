import { createFileRoute } from "@tanstack/react-router";
import AdminApp from "@/admin/AdminApp";

export const Route = createFileRoute("/admin")({
  component: AdminApp,
  head: () => ({
    meta: [
      { title: "Admin Panel | NOVA PLAY" },
      { name: "description", content: "NOVA PLAY Operator Management Console" },
      { property: "og:title", content: "Admin Panel | NOVA PLAY" },
      { property: "og:description", content: "NOVA PLAY Operator Management Console" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
