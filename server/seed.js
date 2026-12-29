const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Professional = require("./models/Professional");
const Ambulance = require("./models/Ambulance");

dotenv.config();

const doctors = [
  {
    name: "Dr. Ananya Sharma",
    type: "doctor",
    specialization: "Cardiologist",
    location: "Kolkata",
    rating: 4.8,
    rate: 900,
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    availableDays: ["Monday", "Wednesday", "Friday"],
    availableTimes: ["10:00 AM", "1:00 PM", "4:00 PM"],
  },
  {
    name: "Dr. Rahul Sen",
    type: "doctor",
    specialization: "Dermatologist",
    location: "Kolkata",
    rating: 4.6,
    rate: 700,
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
    availableDays: ["Tuesday", "Thursday", "Saturday"],
    availableTimes: ["11:00 AM", "2:00 PM", "5:00 PM"],
  },
  {
    name: "Dr. Priya Das",
    type: "doctor",
    specialization: "Neurologist",
    location: "Kolkata",
    rating: 4.9,
    rate: 1100,
    image:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=600&q=80",
    availableDays: ["Monday", "Tuesday", "Friday"],
    availableTimes: ["9:00 AM", "1:00 PM", "6:00 PM"],
  },
  {
    name: "Dr. Sneha Sadhukhan",
    type: "doctor",
    specialization: "Gynecologist",
    location: "Kolkata",
    rating: 4.8,
    rate: 900,
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    availableDays: ["Monday", "Wednesday", "Friday"],
    availableTimes: ["10:00 AM", "1:00 PM", "4:00 PM"],
  },
];

const nurses = [
  {
    name: "RN. Disani Malo",
    type: "nurse",
    specialization: "Registered Nurse",
    location: "Kolkata",
    rating: 5.0,
    rate: 500,
    image:
      "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=600&q=80",
    availableDays: ["Monday", "Tuesday", "Friday"],
    availableTimes: ["9:00 AM", "1:00 PM", "6:00 PM"],
  },
  {
    name: "Nurse Anjali Roy",
    type: "nurse",
    specialization: "Staff Nurse",
    location: "Kolkata",
    rating: 4.8,
    rate: 400,
    image:
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=600&q=80",
    availableDays: ["Monday", "Tuesday", "Friday"],
    availableTimes: ["10:00 AM", "2:00 PM", "5:00 PM"],
  },
  {
    name: "Nurse Sneha Paul",
    type: "nurse",
    specialization: "Critical Care Nurse",
    location: "Kolkata",
    rating: 4.9,
    rate: 650,
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80",
    availableDays: ["Tuesday", "Thursday", "Saturday"],
    availableTimes: ["9:00 AM", "12:00 PM", "4:00 PM"],
  },
];

const ambulances = [
  {
    name: "Basic Life Support Ambulance",
    specialization: "BLS · Oxygen & first aid onboard",
    location: "Kolkata",
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1625258111307-3e929842d9b5?fm=jpg&q=80&w=900&auto=format&fit=crop",
    eta: "8-12 min",
    baseFare: 500,
    perKm: 20,
    features: ["Oxygen support", "First-aid kit", "Trained EMT"],
  },
  {
    name: "Advanced Life Support Ambulance",
    specialization: "ALS · Ventilator & paramedic onboard",
    location: "Kolkata",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1599700403969-f77b3aa74837?fm=jpg&q=80&w=900&auto=format&fit=crop",
    eta: "10-15 min",
    baseFare: 900,
    perKm: 30,
    features: ["Ventilator", "Defibrillator", "Paramedic onboard"],
  },
  {
    name: "ICU Cardiac Ambulance",
    specialization: "ICU · Critical care nurse onboard",
    location: "Kolkata",
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1690520760201-e0a37f372b67?fm=jpg&q=80&w=900&auto=format&fit=crop",
    eta: "12-18 min",
    baseFare: 1500,
    perKm: 45,
    features: ["ICU setup", "Cardiac monitor", "Critical care nurse"],
  },
];

async function runSeed() {
  if (!process.env.MONGO_URI) {
    throw new Error("Missing MONGO_URI in .env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  await Professional.deleteMany({});
  await Ambulance.deleteMany({});

  await Professional.insertMany([...doctors, ...nurses]);
  await Ambulance.insertMany(ambulances);

  console.log("Seed completed");
  await mongoose.disconnect();
}

runSeed().catch(async (error) => {
  console.error("Seed failed", error);
  try {
    await mongoose.disconnect();
  } catch (_err) {
    // Ignore disconnect errors on failure path.
  }
  process.exit(1);
});
