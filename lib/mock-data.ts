export type Category = {
  id: string;
  name: string;
  color: string;
  count: number;
};

export type NotePermission = "Owner" | "Can edit" | "Can view";

export type Note = {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  updatedAt: string;
  categoryId: string | null;
  categoryName: string | null;
  collaborators: number;
  permission: NotePermission;
  isPinned?: boolean;
};

export type SharedNote = {
  id: string;
  title: string;
  owner: string;
  permission: "View" | "Edit";
  updatedAt: string;
  excerpt: string;
};

export const categories: Category[] = [
  { id: "all", name: "All notes", color: "#f97316", count: 12 },
  { id: "product", name: "Product", color: "#0f766e", count: 4 },
  { id: "personal", name: "Personal", color: "#e11d48", count: 3 },
  { id: "research", name: "Research", color: "#4f46e5", count: 3 },
  { id: "ops", name: "Ops", color: "#ca8a04", count: 2 }
];

export const notes: Note[] = [
  {
    id: "launch-checklist",
    title: "Launch checklist",
    content:
      "Finalize onboarding copy, run the deployment checklist, confirm note sharing permissions, and schedule smoke tests across desktop and mobile before launch day.",
    excerpt: "Finalize onboarding copy, run the deployment checklist, confirm note sharing permissions...",
    updatedAt: "2 hours ago",
    categoryId: "ops",
    categoryName: "Ops",
    collaborators: 3,
    permission: "Owner",
    isPinned: true
  },
  {
    id: "customer-interviews",
    title: "Customer interview synthesis",
    content:
      "People want fast capture, lightweight structure, and frictionless sharing. Categories are helpful only when they feel optional instead of mandatory.",
    excerpt: "People want fast capture, lightweight structure, and frictionless sharing...",
    updatedAt: "Yesterday",
    categoryId: "research",
    categoryName: "Research",
    collaborators: 1,
    permission: "Owner"
  },
  {
    id: "content-calendar",
    title: "Content calendar ideas",
    content:
      "Build a four-week content theme around thoughtful work, note organization, and team collaboration. Each week should tie into a product tutorial.",
    excerpt: "Build a four-week content theme around thoughtful work, note organization...",
    updatedAt: "3 days ago",
    categoryId: "product",
    categoryName: "Product",
    collaborators: 2,
    permission: "Can edit"
  },
  {
    id: "weekend-list",
    title: "Weekend reset list",
    content:
      "Groceries, laundry, call parents, update reading notes, and plan one low-effort dinner for Sunday evening.",
    excerpt: "Groceries, laundry, call parents, update reading notes...",
    updatedAt: "4 days ago",
    categoryId: "personal",
    categoryName: "Personal",
    collaborators: 0,
    permission: "Owner"
  }
];

export const sharedNotes: SharedNote[] = [
  {
    id: "design-review",
    title: "Design review notes",
    owner: "Anika",
    permission: "Edit",
    updatedAt: "1 hour ago",
    excerpt: "Capture feedback for the onboarding flow and landing page responsiveness."
  },
  {
    id: "team-retro",
    title: "Team retro highlights",
    owner: "Marcus",
    permission: "View",
    updatedAt: "5 hours ago",
    excerpt: "Wins, blockers, and experiments to carry into the next sprint."
  }
];

export const noteDetails = Object.fromEntries(
  notes.map((note) => [
    note.id,
    {
      ...note,
      content: `${note.content}\n\nThis starter project currently uses mock data so we can move quickly on the interface and page structure. The next implementation pass should connect this editor to Prisma-backed CRUD endpoints and session-aware ownership checks.`
    }
  ])
) as Record<string, Note>;
