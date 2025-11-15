// data/demoproducts.js
const demoProducts = [
  // PHONES - Budget Range
  {
    name: "Realme 11 Pro",
    category: "phone",
    price: 23999,
    specifications: {
      "RAM": "8GB",
      "Storage": "128GB",
      "Camera": "100MP",
      "Display": "6.7-inch AMOLED",
      "Battery": "5000mAh",
      "Processor": "MediaTek Dimensity 7050"
    },
    description: "Best camera phone under 25k with curved AMOLED display",
    inStock: true
  },
  {
    name: "Poco X6 Pro",
    category: "phone",
    price: 26999,
    specifications: {
      "RAM": "12GB",
      "Storage": "256GB",
      "Camera": "64MP",
      "Display": "6.67-inch AMOLED",
      "Battery": "5000mAh",
      "Processor": "MediaTek Dimensity 8300"
    },
    description: "Gaming powerhouse with flagship processor",
    inStock: true
  },
  {
    name: "Samsung Galaxy M34 5G",
    category: "phone",
    price: 18999,
    specifications: {
      "RAM": "8GB",
      "Storage": "128GB",
      "Camera": "50MP",
      "Display": "6.5-inch Super AMOLED",
      "Battery": "6000mAh",
      "Processor": "Exynos 1280"
    },
    description: "Massive battery life with vibrant display",
    inStock: true
  },

  // PHONES - Mid Range
  {
    name: "OnePlus Nord 3",
    category: "phone",
    price: 33999,
    specifications: {
      "RAM": "8GB",
      "Storage": "128GB",
      "Camera": "50MP",
      "Display": "6.74-inch AMOLED",
      "Battery": "5000mAh",
      "Processor": "MediaTek Dimensity 9000"
    },
    description: "Premium mid-range with 80W fast charging",
    inStock: true
  },
  {
    name: "Samsung Galaxy S23 FE",
    category: "phone",
    price: 34999,
    specifications: {
      "RAM": "8GB",
      "Storage": "128GB",
      "Camera": "50MP",
      "Display": "6.4-inch AMOLED",
      "Battery": "4500mAh",
      "Processor": "Exynos 2200"
    },
    description: "Flagship features at mid-range price",
    inStock: true
  },
  {
    name: "Vivo V30 Pro",
    category: "phone",
    price: 41999,
    specifications: {
      "RAM": "12GB",
      "Storage": "256GB",
      "Camera": "50MP with OIS",
      "Display": "6.78-inch AMOLED",
      "Battery": "5000mAh",
      "Processor": "MediaTek Dimensity 8200"
    },
    description: "Exceptional camera with portrait mode",
    inStock: true
  },

  // PHONES - Premium
  {
    name: "iPhone 14",
    category: "phone",
    price: 59999,
    specifications: {
      "RAM": "6GB",
      "Storage": "128GB",
      "Camera": "12MP Dual",
      "Display": "6.1-inch Super Retina XDR",
      "Battery": "3279mAh",
      "Processor": "A15 Bionic"
    },
    description: "Apple's latest with A15 Bionic chip",
    inStock: true
  },
  {
    name: "Samsung Galaxy S24",
    category: "phone",
    price: 79999,
    specifications: {
      "RAM": "8GB",
      "Storage": "256GB",
      "Camera": "50MP Triple",
      "Display": "6.2-inch Dynamic AMOLED",
      "Battery": "4000mAh",
      "Processor": "Snapdragon 8 Gen 3"
    },
    description: "Latest Samsung flagship with AI features",
    inStock: true
  },
  {
    name: "Google Pixel 8",
    category: "phone",
    price: 75999,
    specifications: {
      "RAM": "8GB",
      "Storage": "128GB",
      "Camera": "50MP with AI",
      "Display": "6.2-inch OLED",
      "Battery": "4575mAh",
      "Processor": "Google Tensor G3"
    },
    description: "Best computational photography",
    inStock: true
  },

  // LAPTOPS - Budget
  {
    name: "HP 15s",
    category: "laptop",
    price: 38999,
    specifications: {
      "Processor": "Intel Core i3 12th Gen",
      "RAM": "8GB",
      "Storage": "512GB SSD",
      "Display": "15.6-inch FHD",
      "Graphics": "Intel UHD"
    },
    description: "Perfect for students and basic tasks",
    inStock: true
  },
  {
    name: "Lenovo IdeaPad Slim 3",
    category: "laptop",
    price: 42999,
    specifications: {
      "Processor": "AMD Ryzen 5 5500U",
      "RAM": "8GB",
      "Storage": "512GB SSD",
      "Display": "15.6-inch FHD",
      "Graphics": "AMD Radeon"
    },
    description: "Great battery life and performance",
    inStock: true
  },

  // LAPTOPS - Mid Range
  {
    name: "ASUS Vivobook 15",
    category: "laptop",
    price: 54999,
    specifications: {
      "Processor": "Intel Core i5 12th Gen",
      "RAM": "16GB",
      "Storage": "512GB SSD",
      "Display": "15.6-inch FHD",
      "Graphics": "Intel Iris Xe"
    },
    description: "Perfect for work and light gaming",
    inStock: true
  },
  {
    name: "Acer Aspire 7",
    category: "laptop",
    price: 62999,
    specifications: {
      "Processor": "Intel Core i5 12th Gen",
      "RAM": "16GB",
      "Storage": "512GB SSD",
      "Display": "15.6-inch FHD",
      "Graphics": "NVIDIA GTX 1650"
    },
    description: "Entry level gaming laptop",
    inStock: true
  },
  {
    name: "Dell Inspiron 15",
    category: "laptop",
    price: 58999,
    specifications: {
      "Processor": "Intel Core i5 13th Gen",
      "RAM": "16GB",
      "Storage": "512GB SSD",
      "Display": "15.6-inch FHD",
      "Graphics": "Intel Iris Xe"
    },
    description: "Reliable performance for professionals",
    inStock: true
  },

  // LAPTOPS - Premium
  {
    name: "MacBook Air M2",
    category: "laptop",
    price: 99999,
    specifications: {
      "Processor": "Apple M2",
      "RAM": "8GB",
      "Storage": "256GB SSD",
      "Display": "13.6-inch Liquid Retina",
      "Battery": "18 hours"
    },
    description: "Apple's lightweight powerful laptop",
    inStock: true
  },
  {
    name: "Dell XPS 13",
    category: "laptop",
    price: 89999,
    specifications: {
      "Processor": "Intel Core i7 13th Gen",
      "RAM": "16GB",
      "Storage": "512GB SSD",
      "Display": "13.4-inch FHD+",
      "Graphics": "Intel Iris Xe"
    },
    description: "Premium ultrabook for professionals",
    inStock: true
  },
  {
    name: "ASUS ROG Strix G15",
    category: "laptop",
    price: 124999,
    specifications: {
      "Processor": "AMD Ryzen 7 6800H",
      "RAM": "16GB",
      "Storage": "1TB SSD",
      "Display": "15.6-inch QHD 165Hz",
      "Graphics": "NVIDIA RTX 4060"
    },
    description: "High-end gaming laptop",
    inStock: true
  },

  // WATCHES
  {
    name: "Noise ColorFit Pro 4",
    category: "watch",
    price: 2999,
    specifications: {
      "Display": "1.72-inch AMOLED",
      "Battery": "7 days",
      "Features": "Heart rate, SpO2",
      "Water Resistance": "IP68"
    },
    description: "Budget smartwatch with great features",
    inStock: true
  },
  {
    name: "Amazfit GTR 4",
    category: "watch",
    price: 14999,
    specifications: {
      "Display": "1.43-inch AMOLED",
      "Battery": "14 days",
      "Features": "GPS, Heart rate, SpO2",
      "Water Resistance": "5ATM"
    },
    description: "Premium fitness tracking",
    inStock: true
  },
  {
    name: "Apple Watch SE (2nd Gen)",
    category: "watch",
    price: 29999,
    specifications: {
      "Display": "1.78-inch Retina",
      "Battery": "18 hours",
      "Features": "Heart rate, ECG, Crash detection",
      "Water Resistance": "50m"
    },
    description: "Apple ecosystem integration",
    inStock: true
  },

  // ACCESSORIES
  {
    name: "boAt Airdopes 131",
    category: "accessory",
    price: 1299,
    specifications: {
      "Type": "TWS Earbuds",
      "Battery": "15 hours",
      "Features": "IPX4, Bluetooth 5.0",
      "Driver": "8mm"
    },
    description: "Budget TWS with good sound",
    inStock: true
  },
  {
    name: "OnePlus Bullets Z2",
    category: "accessory",
    price: 2299,
    specifications: {
      "Type": "Neckband",
      "Battery": "30 hours",
      "Features": "Fast Charge, IP55",
      "Driver": "12.4mm"
    },
    description: "Long battery life neckband",
    inStock: true
  },
  {
    name: "Sony WH-1000XM4",
    category: "accessory",
    price: 24999,
    specifications: {
      "Type": "Over-ear Headphones",
      "Battery": "30 hours",
      "Features": "Active ANC, LDAC",
      "Driver": "40mm"
    },
    description: "Industry leading noise cancellation",
    inStock: true
  },
  {
    name: "Apple AirPods Pro (2nd Gen)",
    category: "accessory",
    price: 26999,
    specifications: {
      "Type": "TWS Earbuds",
      "Battery": "6 hours",
      "Features": "Active ANC, Spatial Audio",
      "Driver": "Custom"
    },
    description: "Premium ANC earbuds for iOS",
    inStock: true
  }
];

export default demoProducts;