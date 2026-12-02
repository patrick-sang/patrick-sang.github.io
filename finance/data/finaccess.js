/* ------------------------------------------------------------------
   2024 FinAccess Household Survey — county indicators
   Source: Central Bank of Kenya / KNBS / FSD Kenya, "2024 FinAccess
   Household Survey" (December 2024), Table 2.2 (change in inclusion
   2021 vs 2024) and Appendix 4 (clusters and households by county).
   All values are percentages of adults unless noted.
   ------------------------------------------------------------------ */

window.FINACCESS = {
  national: {
    inc2024: 84.8,
    inc2021: 83.7,
    excl2024: 9.9,
    excl2021: 11.6,
    informal2024: 5.2,
    informal2021: 4.7,
    mobileDaily2024: 52.6,
    mobileDaily2021: 23.6,
    healthy2024: 18.3,
    healthy2021: 17.1,
    default2024: 16.6,
    default2021: 10.7,
    credit: 64.0,
    savers: 68.1,
    literacy: 42.1,
    greenInvestment: 34,
    pwd: 77.9
  },

  mostIncluded: ["Kiambu", "Nairobi City", "Kirinyaga", "Nyeri", "Isiolo", "Mandera"],
  mostExcluded: ["Turkana", "West Pokot", "Elgeyo-Marakwet", "Trans Nzoia", "Migori", "Narok"],

  counties: [
    { code: 1,  name: "Mombasa",          geo: "Mombasa",         f2024: 87.6, f2021: 89.9, change: -2.3, households: 690,  clusters: 46 },
    { code: 2,  name: "Kwale",            geo: "Kwale",           f2024: 79.7, f2021: 73.0, change: 6.7,  households: 570,  clusters: 38 },
    { code: 3,  name: "Kilifi",           geo: "Kilifi",          f2024: 77.9, f2021: 74.4, change: 3.5,  households: 645,  clusters: 43 },
    { code: 4,  name: "Tana River",       geo: "Tana River",      f2024: 77.4, f2021: 71.2, change: 6.2,  households: 450,  clusters: 30 },
    { code: 5,  name: "Lamu",             geo: "Lamu",            f2024: 88.8, f2021: 84.2, change: 4.6,  households: 375,  clusters: 25 },
    { code: 6,  name: "Taita-Taveta",     geo: "Taita Taveta",    f2024: 90.5, f2021: 82.0, change: 8.5,  households: 495,  clusters: 33 },
    { code: 7,  name: "Garissa",          geo: "Garissa",         f2024: 87.1, f2021: 60.8, change: 26.3, households: 540,  clusters: 36 },
    { code: 8,  name: "Wajir",            geo: "Wajir",           f2024: 85.6, f2021: 86.5, change: -0.9, households: 540,  clusters: 36 },
    { code: 9,  name: "Mandera",          geo: "Mandera",         f2024: 89.7, f2021: 83.9, change: 5.8,  households: 525,  clusters: 35 },
    { code: 10, name: "Marsabit",         geo: "Marsabit",        f2024: 79.1, f2021: 78.4, change: 0.7,  households: 465,  clusters: 31 },
    { code: 11, name: "Isiolo",           geo: "Isiolo",          f2024: 91.5, f2021: 87.8, change: 3.7,  households: 435,  clusters: 29 },
    { code: 12, name: "Meru",             geo: "Meru",            f2024: 84.0, f2021: 81.0, change: 3.0,  households: 720,  clusters: 48 },
    { code: 13, name: "Tharaka-Nithi",    geo: "Tharaka",         f2024: 85.9, f2021: 84.5, change: 1.4,  households: 510,  clusters: 34 },
    { code: 14, name: "Embu",             geo: "Embu",            f2024: 90.9, f2021: 87.6, change: 3.3,  households: 585,  clusters: 39 },
    { code: 15, name: "Kitui",            geo: "Kitui",           f2024: 81.2, f2021: 80.4, change: 0.8,  households: 645,  clusters: 43 },
    { code: 16, name: "Machakos",         geo: "Machakos",        f2024: 88.2, f2021: 89.6, change: -1.4, households: 705,  clusters: 47 },
    { code: 17, name: "Makueni",          geo: "Makueni",         f2024: 81.9, f2021: 87.6, change: -5.7, households: 615,  clusters: 41 },
    { code: 18, name: "Nyandarua",        geo: "Nyandarua",       f2024: 87.9, f2021: 81.1, change: 6.8,  households: 585,  clusters: 39 },
    { code: 19, name: "Nyeri",            geo: "Nyeri",           f2024: 91.6, f2021: 93.8, change: -2.2, households: 630,  clusters: 42 },
    { code: 20, name: "Kirinyaga",        geo: "Kirinyaga",       f2024: 92.8, f2021: 92.1, change: 0.7,  households: 585,  clusters: 39 },
    { code: 21, name: "Murang'a",         geo: "Murang'a",        f2024: 86.6, f2021: 92.8, change: -6.2, households: 675,  clusters: 45 },
    { code: 22, name: "Kiambu",           geo: "Kiambu",          f2024: 94.0, f2021: 91.8, change: 2.2,  households: 840,  clusters: 56 },
    { code: 23, name: "Turkana",          geo: "Turkana",         f2024: 65.9, f2021: 60.3, change: 5.6,  households: 555,  clusters: 37 },
    { code: 24, name: "West Pokot",       geo: "West Pokot",      f2024: 48.5, f2021: 57.6, change: -9.1, households: 525,  clusters: 35 },
    { code: 25, name: "Samburu",          geo: "Samburu",         f2024: 80.5, f2021: 68.5, change: 12.0, households: 450,  clusters: 30 },
    { code: 26, name: "Trans Nzoia",      geo: "Trans Nzoia",     f2024: 77.5, f2021: 89.3, change: -11.8, households: 600, clusters: 40 },
    { code: 27, name: "Uasin Gishu",      geo: "Uasin Gishu",     f2024: 90.2, f2021: 87.6, change: 2.6,  households: 660,  clusters: 44 },
    { code: 28, name: "Elgeyo-Marakwet",  geo: "Elgeyo-Marakwet", f2024: 84.7, f2021: 73.7, change: 11.0, households: 495,  clusters: 33 },
    { code: 29, name: "Nandi",            geo: "Nandi",           f2024: 88.3, f2021: 79.2, change: 9.1,  households: 600,  clusters: 40 },
    { code: 30, name: "Baringo",          geo: "Baringo",         f2024: 76.3, f2021: 74.9, change: 1.4,  households: 540,  clusters: 36 },
    { code: 31, name: "Laikipia",         geo: "Laikipia",        f2024: 86.4, f2021: 83.4, change: 3.0,  households: 540,  clusters: 36 },
    { code: 32, name: "Nakuru",           geo: "Nakuru",          f2024: 84.5, f2021: 87.8, change: -3.3, households: 780,  clusters: 52 },
    { code: 33, name: "Narok",            geo: "Narok",           f2024: 73.1, f2021: 64.9, change: 8.2,  households: 615,  clusters: 41 },
    { code: 34, name: "Kajiado",          geo: "Kajiado",         f2024: 86.1, f2021: 88.7, change: -2.6, households: 675,  clusters: 45 },
    { code: 35, name: "Kericho",          geo: "Kericho",         f2024: 79.0, f2021: 85.8, change: -6.8, households: 600,  clusters: 40 },
    { code: 36, name: "Bomet",            geo: "Bomet",           f2024: 82.7, f2021: 78.6, change: 4.1,  households: 585,  clusters: 39 },
    { code: 37, name: "Kakamega",         geo: "Kakamega",        f2024: 79.6, f2021: 79.6, change: 0,    households: 705,  clusters: 47 },
    { code: 38, name: "Vihiga",           geo: "Vihiga",          f2024: 79.1, f2021: 79.1, change: 0,    households: 555,  clusters: 37 },
    { code: 39, name: "Bungoma",          geo: "Bungoma",         f2024: 78.5, f2021: 73.9, change: 4.6,  households: 675,  clusters: 45 },
    { code: 40, name: "Busia",            geo: "Busia",           f2024: 76.9, f2021: 78.2, change: -1.3, households: 585,  clusters: 39 },
    { code: 41, name: "Siaya",            geo: "Siaya",           f2024: 81.9, f2021: 83.8, change: -1.9, households: 630,  clusters: 42 },
    { code: 42, name: "Kisumu",           geo: "Kisumu",          f2024: 91.2, f2021: 88.1, change: 3.1,  households: 645,  clusters: 43 },
    { code: 43, name: "Homa Bay",         geo: "Homa Bay",        f2024: 83.3, f2021: 81.7, change: 1.6,  households: 645,  clusters: 43 },
    { code: 44, name: "Migori",           geo: "Migori",          f2024: 72.9, f2021: 75.5, change: -2.6, households: 615,  clusters: 41 },
    { code: 45, name: "Kisii",            geo: "Kisii",           f2024: 86.7, f2021: 81.1, change: 5.6,  households: 660,  clusters: 44 },
    { code: 46, name: "Nyamira",          geo: "Nyamira",         f2024: 85.4, f2021: 76.9, change: 8.5,  households: 555,  clusters: 37 },
    { code: 47, name: "Nairobi City",     geo: "Nairobi",         f2024: 93.7, f2021: 95.0, change: -1.3, households: 960,  clusters: 64 }
  ]
};
