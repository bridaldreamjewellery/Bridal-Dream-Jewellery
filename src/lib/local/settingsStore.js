import { LocalStore } from "./LocalStore";

/** The visitor's preferences, kept in this browser only. */
export const settingsStore = new LocalStore("settings", { payment: "cod" });