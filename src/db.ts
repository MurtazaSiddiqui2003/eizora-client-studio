import Dexie, { type Table } from "dexie";

export type LeadStage = "New" | "Contacted" | "Qualified" | "Proposal sent" | "Won" | "Lost";
export type Client = { id?: number; name: string; company?: string; email?: string; phone?: string; notes?: string; createdAt: string };
export type Lead = { id?: number; name: string; company?: string; email?: string; source?: string; value: number; stage: LeadStage; followUp?: string; createdAt: string };
export type Project = { id?: number; name: string; clientId?: number; clientName?: string; status: "Planning" | "In progress" | "On hold" | "Completed"; dueDate?: string; budget: number; createdAt: string };

class ClientStudioDB extends Dexie {
  clients!: Table<Client, number>;
  leads!: Table<Lead, number>;
  projects!: Table<Project, number>;
  constructor() {
    super("eizora-client-studio");
    this.version(1).stores({
      clients: "++id, name, company, email, createdAt",
      leads: "++id, name, company, email, stage, followUp, createdAt",
      projects: "++id, name, clientId, status, dueDate, createdAt"
    });
  }
}
export const db = new ClientStudioDB();