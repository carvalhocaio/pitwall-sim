import type { TeamCustomization } from "./types";

export interface GridTemplate {
  id: string;
  code: string;
  name: string;
  number: number;
  team: string;
  color: string;
  skill: number; // -0.40 (fastest) .. +0.45 (backmarker) seconds/lap
}

export const DEFAULT_TEAM: TeamCustomization = {
  teamName: "Karasuno GP",
  primaryColor: "#F59E0B",
  driver1Name: "Caio Carvalho",
  driver1Code: "CAR",
  driver1Number: 11,
  driver2Name: "Hinata Shoyo",
  driver2Code: "HIN",
  driver2Number: 27,
};

export const TEAM_COLOR_PRESETS = [
  { label: "Karasuno Amber", hex: "#F59E0B" },
  { label: "Papaya Orange", hex: "#FF8000" },
  { label: "Rosso Corsa", hex: "#E10600" },
  { label: "Cyan Petronas", hex: "#00D2BE" },
  { label: "Cobalt Racing", hex: "#3671C6" },
  { label: "British Emerald", hex: "#229971" },
];

export const RIVAL_GRID: GridTemplate[] = [
  { id: "ver", code: "VER", name: "Max Verstappen", number: 1, team: "Red Bull", color: "#3671C6", skill: -0.42 },
  { id: "nor", code: "NOR", name: "Lando Norris", number: 4, team: "McLaren", color: "#FF8000", skill: -0.38 },
  { id: "lec", code: "LEC", name: "Charles Leclerc", number: 16, team: "Ferrari", color: "#E80020", skill: -0.34 },
  { id: "pia", code: "PIA", name: "Oscar Piastri", number: 81, team: "McLaren", color: "#FF8000", skill: -0.3 },
  { id: "ham", code: "HAM", name: "Lewis Hamilton", number: 44, team: "Ferrari", color: "#E80020", skill: -0.26 },
  { id: "rus", code: "RUS", name: "George Russell", number: 63, team: "Mercedes", color: "#27F4D2", skill: -0.22 },
  { id: "ant", code: "ANT", name: "Kimi Antonelli", number: 12, team: "Mercedes", color: "#27F4D2", skill: -0.14 },
  { id: "had", code: "HAD", name: "Isack Hadjar", number: 6, team: "Red Bull", color: "#3671C6", skill: -0.06 },
  { id: "alo", code: "ALO", name: "Fernando Alonso", number: 14, team: "Aston Martin", color: "#229971", skill: -0.04 },
  { id: "sai", code: "SAI", name: "Carlos Sainz", number: 55, team: "Williams", color: "#64C4FF", skill: 0.02 },
  { id: "alb", code: "ALB", name: "Alex Albon", number: 23, team: "Williams", color: "#64C4FF", skill: 0.08 },
  { id: "gas", code: "GAS", name: "Pierre Gasly", number: 10, team: "Alpine", color: "#FF87BC", skill: 0.14 },
  { id: "bor", code: "BOR", name: "Gabriel Bortoleto", number: 5, team: "Audi", color: "#B6BABD", skill: 0.18 },
  { id: "hul", code: "HUL", name: "Nico Hulkenberg", number: 27, team: "Audi", color: "#B6BABD", skill: 0.22 },
  { id: "bea", code: "BEA", name: "Oliver Bearman", number: 87, team: "Haas", color: "#9CA3AF", skill: 0.26 },
  { id: "oco", code: "OCO", name: "Esteban Ocon", number: 31, team: "Haas", color: "#9CA3AF", skill: 0.3 },
  { id: "law", code: "LAW", name: "Liam Lawson", number: 30, team: "Racing Bulls", color: "#6692FF", skill: 0.34 },
  { id: "str", code: "STR", name: "Lance Stroll", number: 18, team: "Aston Martin", color: "#229971", skill: 0.42 },
];
