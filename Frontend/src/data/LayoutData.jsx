// src/data/LayoutData.js

export const THEATRE_CONFIGS = {
  "pvr-phoenix": {
    name: "PVR Cinemas - Phoenix Mall",
    location: "Mumbai",
    sections: [
      {
        id: "std",
        label: "Standard",
        price: 180,
        rows: 8,
        cols: 12,
        prefix: "S"
      },
      {
        id: "vip",
        label: "VIP Couples",
        price: 350,
        rows: 2,
        cols: 6,
        prefix: "V"
      },
      {
        id: "prm",
        label: "Premium Recliner",
        price: 500,
        rows: 4,
        cols: 10,
        prefix: "R"
      }
    ]
  },
  "inox-rcity": {
    name: "INOX - R City Mall",
    location: "Mumbai",
    sections: [
      {
        id: "std",
        label: "Standard",
        price: 150,
        rows: 6,
        cols: 15,
        prefix: "S"
      },
      {
        id: "vip",
        label: "VIP Couples",
        price: 350,
        rows: 2,
        cols: 6,
        prefix: "V"
      },
      {
        id: "prm",
        label: "Premium Recliner",
        price: 500,
        rows: 4,
        cols: 10,
        prefix: "R"
      }
      // Add more sections as needed...
    ]
  },
  "cinepolis-seasons": {
    name: "Cinepolis - Seasons Mall",
    location: "Pune",
    sections: [
      {
        id: "std",
        label: "Standard",
        price: 130,
        rows: 6,
        cols: 15,
        prefix: "S"
      },
      {
        id: "vip",
        label: "VIP Couples",
        price: 350,
        rows: 2,
        cols: 6,
        prefix: "V"
      },
      {
        id: "prm",
        label: "Premium Recliner",
        price: 500,
        rows: 4,
        cols: 10,
        prefix: "R"
      }
      // Add more sections as needed...
    ]
  }
};