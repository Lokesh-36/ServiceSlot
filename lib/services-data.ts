export interface Service {
  id: string
  name: string
  description: string
  icon: string
  category: string
  basePrice: number
  image: string
}

export interface ServiceProvider {
  id: string
  name: string
  email: string
  phone: string
  location: string
  serviceCategory: string
  rating: number
  reviews: number
  experience: string
  availability: string[]
  pricePerHour: number
  avatar: string
  verified: boolean
}

export interface Booking {
  id: string
  customerId: string
  customerName: string
  customerPhone: string
  customerAvatar?: string
  providerId: string
  providerName: string
  providerPhone: string
  providerAvatar?: string
  serviceId: string
  serviceName: string
  date: string
  timeSlot: string
  status: "pending" | "confirmed" | "completed" | "cancelled"
  address: string
  notes?: string
  totalAmount: number
  createdAt: string
}

export const services: Service[] = [
  {
    id: "1",
    name: "Electrician",
    description: "Wiring, repairs, installations & electrical maintenance",
    icon: "Zap",
    category: "electrical",
    basePrice: 299,
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=300&fit=crop"
  },
  {
    id: "2",
    name: "Plumber",
    description: "Pipe repairs, leakage fixing & bathroom installations",
    icon: "Droplets",
    category: "plumbing",
    basePrice: 349,
    image: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&h=300&fit=crop"
  },
  {
    id: "3",
    name: "Home Cleaning",
    description: "Deep cleaning, sanitization & regular maintenance",
    icon: "Sparkles",
    category: "cleaning",
    basePrice: 499,
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop"
  },
  {
    id: "4",
    name: "AC Repair",
    description: "AC servicing, gas refilling & installation",
    icon: "Wind",
    category: "appliance",
    basePrice: 399,
    image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=300&fit=crop"
  },
  {
    id: "5",
    name: "Carpenter",
    description: "Furniture repair, assembly & custom woodwork",
    icon: "Hammer",
    category: "carpentry",
    basePrice: 449,
    image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&h=300&fit=crop"
  },
  {
    id: "6",
    name: "Painting",
    description: "Interior & exterior painting, wall textures",
    icon: "Paintbrush",
    category: "painting",
    basePrice: 599,
    image: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400&h=300&fit=crop"
  },
  {
    id: "7",
    name: "Pest Control",
    description: "Termite treatment, cockroach & mosquito control",
    icon: "Bug",
    category: "pest",
    basePrice: 799,
    image: "https://images.unsplash.com/photo-1632935190508-17be0f0d6159?w=400&h=300&fit=crop"
  },
  {
    id: "8",
    name: "Appliance Repair",
    description: "Washing machine, refrigerator & microwave repair",
    icon: "Wrench",
    category: "appliance",
    basePrice: 349,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop"
  }
]

export const serviceProviders: ServiceProvider[] = [
  {
    id: "p1",
    name: "Vijay Kumar",
    email: "vijay@provider.com",
    phone: "9876543211",
    location: "Andheri, Mumbai",
    serviceCategory: "electrical",
    rating: 4.8,
    reviews: 156,
    experience: "8 years",
    availability: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
    pricePerHour: 350,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
    verified: true
  },
  {
    id: "p2",
    name: "Rajesh Singh",
    email: "rajesh@provider.com",
    phone: "9876543212",
    location: "Bandra, Mumbai",
    serviceCategory: "plumbing",
    rating: 4.6,
    reviews: 89,
    experience: "5 years",
    availability: ["08:00", "09:00", "10:00", "11:00", "15:00", "17:00"],
    pricePerHour: 400,
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
    verified: true
  },
  {
    id: "p3",
    name: "Priya Sharma",
    email: "priya@provider.com",
    phone: "9876543213",
    location: "Powai, Mumbai",
    serviceCategory: "cleaning",
    rating: 4.9,
    reviews: 234,
    experience: "6 years",
    availability: ["07:00", "08:00", "09:00", "10:00", "14:00", "15:00"],
    pricePerHour: 300,
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
    verified: true
  },
  {
    id: "p4",
    name: "Amit Patel",
    email: "amit@provider.com",
    phone: "9876543214",
    location: "Thane, Mumbai",
    serviceCategory: "appliance",
    rating: 4.7,
    reviews: 112,
    experience: "10 years",
    availability: ["09:00", "11:00", "12:00", "14:00", "16:00", "17:00"],
    pricePerHour: 450,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face",
    verified: true
  },
  {
    id: "p5",
    name: "Suresh Reddy",
    email: "suresh@provider.com",
    phone: "9876543215",
    location: "Dadar, Mumbai",
    serviceCategory: "carpentry",
    rating: 4.5,
    reviews: 67,
    experience: "12 years",
    availability: ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00"],
    pricePerHour: 500,
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=face",
    verified: false
  }
]

export const mockBookings: Booking[] = [
  {
    id: "b1",
    customerId: "1",
    customerName: "Rahul Sharma",
    customerPhone: "9876543210",
    providerId: "p1",
    providerName: "Vijay Kumar",
    providerPhone: "9876543211",
    serviceId: "1",
    serviceName: "Electrician",
    date: "2026-03-20",
    timeSlot: "10:00 AM",
    status: "confirmed",
    address: "123, Andheri West, Mumbai - 400058",
    notes: "Need to fix 3 switches and check wiring",
    totalAmount: 700,
    createdAt: "2026-03-18T10:30:00"
  },
  {
    id: "b2",
    customerId: "1",
    customerName: "Rahul Sharma",
    customerPhone: "9876543210",
    providerId: "p3",
    providerName: "Priya Sharma",
    providerPhone: "9876543213",
    serviceId: "3",
    serviceName: "Home Cleaning",
    date: "2026-03-22",
    timeSlot: "09:00 AM",
    status: "pending",
    address: "123, Andheri West, Mumbai - 400058",
    notes: "Deep cleaning for 2BHK flat",
    totalAmount: 1500,
    createdAt: "2026-03-19T14:20:00"
  },
  {
    id: "b3",
    customerId: "2",
    customerName: "Neha Gupta",
    customerPhone: "9876543220",
    providerId: "p2",
    providerName: "Rajesh Singh",
    providerPhone: "9876543212",
    serviceId: "2",
    serviceName: "Plumber",
    date: "2026-03-19",
    timeSlot: "11:00 AM",
    status: "completed",
    address: "456, Bandra East, Mumbai - 400051",
    totalAmount: 800,
    createdAt: "2026-03-17T09:15:00"
  }
]

export const timeSlots = [
  "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM"
]

export const locations = [
  // Maharashtra - Mumbai
  "Andheri, Mumbai",
  "Bandra, Mumbai",
  "Powai, Mumbai",
  "Thane, Mumbai",
  "Dadar, Mumbai",
  "Juhu, Mumbai",
  "Borivali, Mumbai",
  "Malad, Mumbai",
  "Goregaon, Mumbai",
  "Kurla, Mumbai",
  "Colaba, Mumbai",
  "Worli, Mumbai",
  "Lower Parel, Mumbai",
  "Vashi, Navi Mumbai",
  "Kharghar, Navi Mumbai",
  "Panvel, Navi Mumbai",
  // Maharashtra - Pune
  "Koregaon Park, Pune",
  "Kothrud, Pune",
  "Hinjewadi, Pune",
  "Baner, Pune",
  "Viman Nagar, Pune",
  "Wakad, Pune",
  "Hadapsar, Pune",
  "Kharadi, Pune",
  "Aundh, Pune",
  "Shivaji Nagar, Pune",
  // Maharashtra - Other
  "Nagpur, Maharashtra",
  "Nashik, Maharashtra",
  "Aurangabad, Maharashtra",
  "Solapur, Maharashtra",
  "Kolhapur, Maharashtra",
  // Delhi NCR
  "Connaught Place, Delhi",
  "Dwarka, Delhi",
  "Rohini, Delhi",
  "Saket, Delhi",
  "Lajpat Nagar, Delhi",
  "Karol Bagh, Delhi",
  "Pitampura, Delhi",
  "Janakpuri, Delhi",
  "Vasant Kunj, Delhi",
  "Nehru Place, Delhi",
  "Greater Kailash, Delhi",
  "Defence Colony, Delhi",
  "South Extension, Delhi",
  "Rajouri Garden, Delhi",
  "Preet Vihar, Delhi",
  "Sector 18, Noida",
  "Sector 62, Noida",
  "Sector 125, Noida",
  "Greater Noida, UP",
  "Sector 14, Gurgaon",
  "Sector 29, Gurgaon",
  "DLF Phase 1, Gurgaon",
  "DLF Phase 3, Gurgaon",
  "MG Road, Gurgaon",
  "Sohna Road, Gurgaon",
  "Cyber City, Gurgaon",
  "Sector 56, Gurgaon",
  "Golf Course Road, Gurgaon",
  "Ghaziabad, UP",
  "Faridabad, Haryana",
  // Karnataka - Bangalore
  "Koramangala, Bangalore",
  "Indiranagar, Bangalore",
  "Whitefield, Bangalore",
  "HSR Layout, Bangalore",
  "Electronic City, Bangalore",
  "JP Nagar, Bangalore",
  "Marathahalli, Bangalore",
  "BTM Layout, Bangalore",
  "Jayanagar, Bangalore",
  "Malleshwaram, Bangalore",
  "Yelahanka, Bangalore",
  "Hebbal, Bangalore",
  "Bannerghatta Road, Bangalore",
  "MG Road, Bangalore",
  "Brigade Road, Bangalore",
  "Rajajinagar, Bangalore",
  "Basavanagudi, Bangalore",
  "Banashankari, Bangalore",
  // Karnataka - Other
  "Mysore, Karnataka",
  "Mangalore, Karnataka",
  "Hubli, Karnataka",
  "Belgaum, Karnataka",
  // Tamil Nadu - Chennai
  "T Nagar, Chennai",
  "Anna Nagar, Chennai",
  "Adyar, Chennai",
  "Velachery, Chennai",
  "OMR, Chennai",
  "Porur, Chennai",
  "Guindy, Chennai",
  "Nungambakkam, Chennai",
  "Mylapore, Chennai",
  "Besant Nagar, Chennai",
  "Tambaram, Chennai",
  "Perambur, Chennai",
  "Egmore, Chennai",
  "Vadapalani, Chennai",
  "Ashok Nagar, Chennai",
  // Tamil Nadu - Other
  "Coimbatore, Tamil Nadu",
  "Madurai, Tamil Nadu",
  "Trichy, Tamil Nadu",
  "Salem, Tamil Nadu",
  "Tirunelveli, Tamil Nadu",
  // Telangana - Hyderabad
  "Banjara Hills, Hyderabad",
  "Jubilee Hills, Hyderabad",
  "Hitech City, Hyderabad",
  "Gachibowli, Hyderabad",
  "Madhapur, Hyderabad",
  "Kondapur, Hyderabad",
  "Kukatpally, Hyderabad",
  "Ameerpet, Hyderabad",
  "Secunderabad, Hyderabad",
  "Begumpet, Hyderabad",
  "LB Nagar, Hyderabad",
  "Dilsukhnagar, Hyderabad",
  "Manikonda, Hyderabad",
  "Miyapur, Hyderabad",
  "ECIL, Hyderabad",
  // Telangana - Other
  "Warangal, Telangana",
  "Nizamabad, Telangana",
  "Karimnagar, Telangana",
  // Andhra Pradesh
  "Visakhapatnam, Andhra Pradesh",
  "Vijayawada, Andhra Pradesh",
  "Guntur, Andhra Pradesh",
  "Tirupati, Andhra Pradesh",
  "Nellore, Andhra Pradesh",
  "Kurnool, Andhra Pradesh",
  "Rajahmundry, Andhra Pradesh",
  // Gujarat - Ahmedabad
  "SG Highway, Ahmedabad",
  "Satellite, Ahmedabad",
  "Navrangpura, Ahmedabad",
  "Prahlad Nagar, Ahmedabad",
  "Bopal, Ahmedabad",
  "Vastrapur, Ahmedabad",
  "Maninagar, Ahmedabad",
  "Chandkheda, Ahmedabad",
  "Thaltej, Ahmedabad",
  "Bodakdev, Ahmedabad",
  // Gujarat - Other
  "Surat, Gujarat",
  "Vadodara, Gujarat",
  "Rajkot, Gujarat",
  "Gandhinagar, Gujarat",
  "Bhavnagar, Gujarat",
  "Jamnagar, Gujarat",
  // West Bengal - Kolkata
  "Salt Lake, Kolkata",
  "New Town, Kolkata",
  "Park Street, Kolkata",
  "Ballygunge, Kolkata",
  "Behala, Kolkata",
  "Dumdum, Kolkata",
  "Howrah, Kolkata",
  "Jadavpur, Kolkata",
  "Garia, Kolkata",
  "Tollygunge, Kolkata",
  "Kasba, Kolkata",
  "Lake Town, Kolkata",
  "Gariahat, Kolkata",
  // West Bengal - Other
  "Siliguri, West Bengal",
  "Durgapur, West Bengal",
  "Asansol, West Bengal",
  // Rajasthan
  "Jaipur, Rajasthan",
  "Jodhpur, Rajasthan",
  "Udaipur, Rajasthan",
  "Kota, Rajasthan",
  "Ajmer, Rajasthan",
  "Bikaner, Rajasthan",
  // Madhya Pradesh
  "Indore, Madhya Pradesh",
  "Bhopal, Madhya Pradesh",
  "Jabalpur, Madhya Pradesh",
  "Gwalior, Madhya Pradesh",
  "Ujjain, Madhya Pradesh",
  // Uttar Pradesh
  "Lucknow, Uttar Pradesh",
  "Kanpur, Uttar Pradesh",
  "Agra, Uttar Pradesh",
  "Varanasi, Uttar Pradesh",
  "Prayagraj, Uttar Pradesh",
  "Meerut, Uttar Pradesh",
  "Gorakhpur, Uttar Pradesh",
  "Aligarh, Uttar Pradesh",
  "Bareilly, Uttar Pradesh",
  // Bihar
  "Patna, Bihar",
  "Gaya, Bihar",
  "Muzaffarpur, Bihar",
  "Bhagalpur, Bihar",
  // Odisha
  "Bhubaneswar, Odisha",
  "Cuttack, Odisha",
  "Rourkela, Odisha",
  // Kerala
  "Thiruvananthapuram, Kerala",
  "Kochi, Kerala",
  "Kozhikode, Kerala",
  "Thrissur, Kerala",
  "Kollam, Kerala",
  "Kannur, Kerala",
  // Punjab
  "Chandigarh, Punjab",
  "Ludhiana, Punjab",
  "Amritsar, Punjab",
  "Jalandhar, Punjab",
  "Patiala, Punjab",
  "Mohali, Punjab",
  // Haryana
  "Ambala, Haryana",
  "Panipat, Haryana",
  "Karnal, Haryana",
  "Hisar, Haryana",
  "Rohtak, Haryana",
  // Uttarakhand
  "Dehradun, Uttarakhand",
  "Haridwar, Uttarakhand",
  "Rishikesh, Uttarakhand",
  // Jharkhand
  "Ranchi, Jharkhand",
  "Jamshedpur, Jharkhand",
  "Dhanbad, Jharkhand",
  "Bokaro, Jharkhand",
  // Chhattisgarh
  "Raipur, Chhattisgarh",
  "Bilaspur, Chhattisgarh",
  "Durg, Chhattisgarh",
  // Assam
  "Guwahati, Assam",
  "Silchar, Assam",
  "Dibrugarh, Assam",
  // Goa
  "Panaji, Goa",
  "Margao, Goa",
  "Vasco da Gama, Goa",
  // Jammu & Kashmir
  "Srinagar, J&K",
  "Jammu, J&K",
  // Himachal Pradesh
  "Shimla, Himachal Pradesh",
  "Manali, Himachal Pradesh",
  "Dharamshala, Himachal Pradesh",
  // Northeast
  "Shillong, Meghalaya",
  "Imphal, Manipur",
  "Aizawl, Mizoram",
  "Agartala, Tripura",
  "Itanagar, Arunachal Pradesh",
  "Kohima, Nagaland",
  "Gangtok, Sikkim"
]
