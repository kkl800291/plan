export interface TravelPreferences {
  destination: string;
  departureCity: string;
  travelMode: "flight" | "train" | "drive" | "flexible";
  startDate: string;
  endDate: string;
  travelers: number;
  budget: "economy" | "moderate" | "luxury";
  interests: string[];
}

export interface Activity {
  id: string;
  time: string;
  title: string;
  description: string;
  location: string;
  address: string;
  duration: string;
  type: "attraction" | "food" | "transport" | "hotel" | "activity";
  highlight: string;
  rating?: number;
  openTime?: string;
  bestTime?: string;
  mustTry?: string[];
  insiderTip?: string;
  transitFrom?: string;
  cost?: string;
  costDetail?: string;
  whyRecommend?: string;
  caveat?: string;
  bookingTip?: string;
  tags?: string[];
  coordinates?: { lat: number; lng: number };
}

export interface DayWeather {
  date: string;
  condition: string;
  tempHigh: number;
  tempLow: number;
  icon: string;
  dressing: string;
}

export interface DayCost {
  food: number;
  attraction: number;
  transport: number;
  hotel: number;
  total: number;
}

export interface DayPlan {
  day: number;
  date: string;
  theme: string;
  themeEmoji: string;
  weather?: DayWeather;
  cost: DayCost;
  activities: Activity[];
}

export interface TravelSegment {
  from: string;
  to: string;
  mode: string;
  duration: string;
  cost: string;
  tip: string;
}

export interface Itinerary {
  destination: string;
  totalDays: number;
  summary: string;
  bestSeason: string;
  avgTemp: string;
  tips: string[];
  packingList: string[];
  totalBudget: { min: number; max: number; currency: string };
  travelSegment?: TravelSegment;
  dailyPlans: DayPlan[];
}
