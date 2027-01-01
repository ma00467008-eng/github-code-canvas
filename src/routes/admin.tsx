import { createFileRoute } from "@tanstack/react-router";
import AdminApp from "@/admin/AdminApp";

export const Route = createFileRoute("/admin")({
  component: AdminApp,
  head: () => ({
    meta: [
      { title: "Admin Panel | NOVAPLAY" },
      { name: "description", content: "NOVAPLAY Operator Management Console" },
      { property: "og:title", content: "Admin Panel | NOVAPLAY" },
      { property: "og:description", content: "NOVAPLAY Operator Management Console" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
