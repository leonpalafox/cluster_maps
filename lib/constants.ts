export const INITIAL_VIEW_STATE = {
  longitude: -102.5528,
  latitude: 23.6345,
  zoom: 5,
  minZoom: 4,
  maxZoom: 16,
  pitch: 0,
  bearing: 0,
};

export const MEXICO_BOUNDS: [[number, number], [number, number]] = [
  [-118.4, 14.5], // SW
  [-86.7, 32.7],  // NE
];

// State centers for fly-to functionality
export const STATE_CENTERS: Record<string, { longitude: number; latitude: number; zoom: number; name: string }> = {
  "1":  { name: "Aguascalientes",      longitude: -102.296, latitude: 21.885,  zoom: 10 },
  "2":  { name: "Baja California",     longitude: -115.236, latitude: 30.843,  zoom: 7  },
  "3":  { name: "Baja California Sur", longitude: -110.683, latitude: 26.044,  zoom: 7  },
  "4":  { name: "Campeche",            longitude: -90.535,  latitude: 19.030,  zoom: 8  },
  "5":  { name: "Coahuila",            longitude: -101.706, latitude: 27.059,  zoom: 7  },
  "6":  { name: "Colima",              longitude: -103.724, latitude: 19.245,  zoom: 10 },
  "7":  { name: "Chiapas",             longitude: -92.914,  latitude: 16.756,  zoom: 8  },
  "8":  { name: "Chihuahua",           longitude: -106.069, latitude: 28.633,  zoom: 7  },
  "9":  { name: "Ciudad de México",    longitude: -99.133,  latitude: 19.432,  zoom: 11 },
  "10": { name: "Durango",             longitude: -104.653, latitude: 24.022,  zoom: 8  },
  "11": { name: "Guanajuato",          longitude: -101.257, latitude: 21.019,  zoom: 9  },
  "12": { name: "Guerrero",            longitude: -100.052, latitude: 17.550,  zoom: 8  },
  "13": { name: "Hidalgo",             longitude: -98.760,  latitude: 20.096,  zoom: 9  },
  "14": { name: "Jalisco",             longitude: -103.347, latitude: 20.660,  zoom: 8  },
  "15": { name: "Estado de México",    longitude: -99.613,  latitude: 19.359,  zoom: 9  },
  "16": { name: "Michoacán",           longitude: -101.967, latitude: 19.566,  zoom: 8  },
  "17": { name: "Morelos",             longitude: -99.010,  latitude: 18.681,  zoom: 10 },
  "18": { name: "Nayarit",             longitude: -104.895, latitude: 21.751,  zoom: 9  },
  "19": { name: "Nuevo León",          longitude: -99.996,  latitude: 25.592,  zoom: 8  },
  "20": { name: "Oaxaca",              longitude: -96.726,  latitude: 17.073,  zoom: 8  },
  "21": { name: "Puebla",              longitude: -97.921,  latitude: 18.873,  zoom: 9  },
  "22": { name: "Querétaro",           longitude: -100.392, latitude: 20.588,  zoom: 9  },
  "23": { name: "Quintana Roo",        longitude: -87.677,  latitude: 19.181,  zoom: 8  },
  "24": { name: "San Luis Potosí",     longitude: -100.986, latitude: 22.151,  zoom: 8  },
  "25": { name: "Sinaloa",             longitude: -107.399, latitude: 25.174,  zoom: 8  },
  "26": { name: "Sonora",              longitude: -110.955, latitude: 29.073,  zoom: 7  },
  "27": { name: "Tabasco",             longitude: -92.917,  latitude: 17.841,  zoom: 9  },
  "28": { name: "Tamaulipas",          longitude: -98.836,  latitude: 24.265,  zoom: 8  },
  "29": { name: "Tlaxcala",            longitude: -98.237,  latitude: 19.319,  zoom: 10 },
  "30": { name: "Veracruz",            longitude: -96.135,  latitude: 19.181,  zoom: 8  },
  "31": { name: "Yucatán",             longitude: -89.593,  latitude: 20.710,  zoom: 9  },
  "32": { name: "Zacatecas",           longitude: -102.583, latitude: 22.771,  zoom: 8  },
};

export const INDICATOR_LABELS: Record<string, string> = {
  POB_TOTAL: "Población total",
  P6A14NAE:  "Pob. 6–14 sin asistir a la escuela (%)",
  SBASC:     "Sin educación básica (%)",
  PSDSS:     "Sin derechohabiencia a servicios de salud (%)",
  OVSDE:     "Viviendas sin drenaje (%)",
  OVSEE:     "Viviendas sin energía eléctrica (%)",
  OVSAE:     "Viviendas sin agua entubada (%)",
  OVPT:      "Viviendas con piso de tierra (%)",
  OVSREF:    "Viviendas sin refrigerador (%)",
  OVSINT:    "Viviendas sin internet (%)",
  OVSCEL:    "Viviendas sin celular (%)",
  OVHAC:     "Viviendas con hacinamiento (%)",
};

export const INDICATOR_KEYS = [
  "P6A14NAE",
  "SBASC",
  "PSDSS",
  "OVSDE",
  "OVSEE",
  "OVSAE",
  "OVPT",
  "OVSREF",
  "OVSINT",
  "OVSCEL",
  "OVHAC",
] as const;

export const PMTILES_URL = "/ageb_marginalization.pmtiles";
export const CARTO_POSITRON_STYLE =
  "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
