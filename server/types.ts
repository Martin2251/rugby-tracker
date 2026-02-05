export interface RugbyGame {
  id: number;
  date: string; // Added this for scheduled times
  status: { 
    long: string; 
    short: string;
    timer: string | null 
  };
  teams: {
    home: { name: string; logo: string };
    away: { name: string; logo: string };
  };
  scores: { 
    home: number | null; 
    away: number | null 
  };
}