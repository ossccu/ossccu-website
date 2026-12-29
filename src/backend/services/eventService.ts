import { CommunityEvent, CommunityEventInput } from "@/frontend/types/event";
import { db, isDbConnected } from "@/database";
import { events } from "@/database/schema";
import { eq, desc } from "drizzle-orm";

export const DEFAULT_EVENTS: CommunityEvent[] = [
  {
    id: "evt-1",
    title: "OSSCCU Full-Stack Web Bootcamp 2025",
    description:
      "A comprehensive hands-on bootcamp where students master modern web development, TypeScript, Next.js, and automated CI/CD workflows to build production open-source software.",
    date: "March 15, 2025",
    time: "10:00 AM - 4:00 PM",
    venue: "Main Campus Computer Lab 4",
    type: "bootcamp",
    status: "upcoming",
    registrationUrl: "#contact",
    bannerImage:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
    createdAt: "2025-01-10T10:00:00.000Z",
  },
  {
    id: "evt-2",
    title: "Git & Open-Source Mastery Workshop",
    description:
      "Hands-on masterclass covering professional Git workflows, branching strategies, writing clean pull requests, and contributing to open-source organizations.",
    date: "February 24, 2025",
    time: "2:00 PM - 4:30 PM",
    venue: "CSE Lab 3, City University",
    type: "workshop",
    status: "upcoming",
    registrationUrl: "#contact",
    bannerImage:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    createdAt: "2025-01-15T10:00:00.000Z",
  },
  {
    id: "evt-3",
    title: "Cloud & DevOps Intensive Bootcamp",
    description:
      "Intensive bootcamp focused on Docker, containerization, cloud deployment, and infrastructure orchestration for university student projects.",
    date: "April 10, 2025",
    time: "11:00 AM - 3:00 PM",
    venue: "Campus Auditorium Lab",
    type: "bootcamp",
    status: "upcoming",
    registrationUrl: "#contact",
    bannerImage:
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
    createdAt: "2025-01-05T10:00:00.000Z",
  },
];

const STORAGE_KEY = "ossccu_community_events_v1";
let memoryEvents: CommunityEvent[] | null = null;

function loadEventsFromStorage(): CommunityEvent[] {
  if (typeof window === "undefined") {
    return DEFAULT_EVENTS;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_EVENTS));
      return DEFAULT_EVENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_EVENTS;
  } catch {
    return DEFAULT_EVENTS;
  }
}

function saveEventsToStorage(items: CommunityEvent[]) {
  memoryEvents = items;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignored
    }
  }
}

export const eventService = {
  async getEvents(): Promise<CommunityEvent[]> {
    if (isDbConnected && db) {
      try {
        const rows = await db.select().from(events).orderBy(desc(events.createdAt));
        return rows.map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          date: r.date,
          time: r.time || undefined,
          venue: r.venue || undefined,
          type: r.type as CommunityEvent["type"],
          status: r.status as CommunityEvent["status"],
          registrationUrl: r.registrationUrl || undefined,
          bannerImage: r.bannerImage || undefined,
          createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
        }));
      } catch (err) {
        console.warn("Drizzle event query failed, falling back to local store:", err);
      }
    }

    if (!memoryEvents) {
      memoryEvents = loadEventsFromStorage();
    }
    return [...memoryEvents];
  },

  async getUpcomingEvents(): Promise<CommunityEvent[]> {
    const all = await this.getEvents();
    return all.filter((e) => e.status === "upcoming" || e.status === "ongoing");
  },

  async createEvent(input: CommunityEventInput): Promise<CommunityEvent> {
    const now = new Date().toISOString();
    const newEvent: CommunityEvent = {
      ...input,
      id: `evt-${Date.now().toString(36)}`,
      createdAt: now,
    };

    if (isDbConnected && db) {
      try {
        const [inserted] = await db
          .insert(events)
          .values({
            title: input.title,
            description: input.description,
            date: input.date,
            time: input.time || null,
            venue: input.venue || null,
            type: input.type,
            status: input.status,
            registrationUrl: input.registrationUrl || null,
            bannerImage: input.bannerImage || null,
          })
          .returning();

        if (inserted) {
          return {
            id: inserted.id,
            title: inserted.title,
            description: inserted.description,
            date: inserted.date,
            time: inserted.time || undefined,
            venue: inserted.venue || undefined,
            type: inserted.type as CommunityEvent["type"],
            status: inserted.status as CommunityEvent["status"],
            registrationUrl: inserted.registrationUrl || undefined,
            bannerImage: inserted.bannerImage || undefined,
            createdAt: inserted.createdAt?.toISOString(),
          };
        }
      } catch (err) {
        console.warn("Drizzle event insert failed, saving locally:", err);
      }
    }

    const current = await this.getEvents();
    saveEventsToStorage([newEvent, ...current]);
    return newEvent;
  },

  async updateEvent(id: string, input: Partial<CommunityEventInput>): Promise<CommunityEvent | null> {
    if (isDbConnected && db) {
      try {
        const updateData: any = {};
        if (input.title !== undefined) updateData.title = input.title;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.date !== undefined) updateData.date = input.date;
        if (input.time !== undefined) updateData.time = input.time || null;
        if (input.venue !== undefined) updateData.venue = input.venue || null;
        if (input.type !== undefined) updateData.type = input.type;
        if (input.status !== undefined) updateData.status = input.status;
        if (input.registrationUrl !== undefined) updateData.registrationUrl = input.registrationUrl || null;
        if (input.bannerImage !== undefined) updateData.bannerImage = input.bannerImage || null;

        await db.update(events).set(updateData).where(eq(events.id, id));
      } catch (err) {
        console.warn("Drizzle updateEvent failed:", err);
      }
    }

    const current = await this.getEvents();
    const idx = current.findIndex((e) => e.id === id);
    if (idx >= 0) {
      current[idx] = { ...current[idx], ...input };
      saveEventsToStorage([...current]);
      return current[idx];
    }
    return null;
  },

  async deleteEvent(id: string): Promise<boolean> {
    if (isDbConnected && db) {
      try {
        await db.delete(events).where(eq(events.id, id));
      } catch (err) {
        console.warn("Drizzle deleteEvent failed:", err);
      }
    }

    const current = await this.getEvents();
    const filtered = current.filter((e) => e.id !== id);
    saveEventsToStorage(filtered);
    return true;
  },
};
