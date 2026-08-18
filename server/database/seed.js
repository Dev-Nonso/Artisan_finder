/**
 * FILE PURPOSE:
 * Database Seeder Script to populate MongoDB with initial demo data.
 * Seeds: 1 Admin, 10 Customers, 20 Skilled Artisans with linked ArtisanProfiles, and sample Bookings.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - mongoose: Required for connecting to MongoDB and executing document insertion operations.
 * - dotenv: Loads MONGO_URI environment variables from .env.
 * - User: Mongoose model representing user accounts.
 * - ArtisanProfile: Mongoose model representing trade profiles.
 * - Booking: Mongoose model representing service appointments.
 * 
 * HOW BCRYPT / PRE-SAVE WORKS DURING SEEDING:
 * Passing plain text passwords to `User.create()` invokes the Mongoose `pre('save')` hook in `User.js`,
 * ensuring all generated seed users have properly hashed passwords in the database.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const Booking = require('../models/Booking');

// Load environment configuration
dotenv.config({ path: '../.env' });
if (!process.env.MONGO_URI) {
  dotenv.config();
}

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb+srv://artisan_finder:Ogbonnaya15@artisanfinder.2jmlci6.mongodb.net/artisan_finder';
    await mongoose.connect(mongoUri);
    console.log('[Seeder] Connected to MongoDB for database seeding...');

    // Clear existing collections
    await User.deleteMany({});
    await ArtisanProfile.deleteMany({});
    await Booking.deleteMany({});
    console.log('[Seeder] Cleared existing User, ArtisanProfile, and Booking collections.');

    // 1. Super Admin & Admin Users
    const superAdminUser = {
      name: 'Super System Administrator',
      email: 'superadmin@artisanfinder.ng',
      phone: '08000001111',
      password: 'Password123!',
      role: 'superadmin',
      city: 'Abuja FCT',
      state: 'Abuja FCT',
      isVerified: true,
      bio: 'Super Administrator overseeing entire Nigerian trade platform operations.',
    };

    const adminUser = {
      name: 'System Admin',
      email: 'admin@artisanfinder.ng',
      phone: '08011112222',
      password: 'Password123!',
      role: 'admin',
      city: 'Lagos',
      state: 'Lagos',
      isVerified: true,
      bio: 'Platform administrator monitoring quality service across Nigeria.',
    };

    // 2. 10 Customers
    const customerData = [
      { name: 'Adebayo Ogunlesi', email: 'adebayo@example.com', phone: '08023456781', city: 'Ikeja', state: 'Lagos', address: '14 Allen Avenue' },
      { name: 'Chidimma Okonkwo', email: 'chidimma@example.com', phone: '08034567892', city: 'Lekki', state: 'Lagos', address: 'Admiralty Way Phase 1' },
      { name: 'Emeka Nwosu', email: 'emeka@example.com', phone: '08045678903', city: 'Enugu', state: 'Enugu', address: 'Independence Layout' },
      { name: 'Fatima Abubakar', email: 'fatima@example.com', phone: '08056789014', city: 'Kano', state: 'Kano', address: 'Business District Road' },
      { name: 'Funke Akindele', email: 'funke@example.com', phone: '08067890125', city: 'Ibadan', state: 'Oyo', address: 'Bodija Estate' },
      { name: 'Tunde Bakare', email: 'tunde@example.com', phone: '08078901236', city: 'Victoria Island', state: 'Lagos', address: 'Ahmadu Bello Way' },
      { name: 'Nneka Eze', email: 'nneka@example.com', phone: '08089012347', city: 'Port Harcourt', state: 'Rivers', address: 'GRA Phase 2' },
      { name: 'Usman Garba', email: 'usman@example.com', phone: '08090123458', city: 'Garki', state: 'Abuja FCT', address: 'Area 11 Garki' },
      { name: 'Bisi Adeyemi', email: 'bisi@example.com', phone: '07012345679', city: 'Surulere', state: 'Lagos', address: 'Adeniran Ogunsanya St' },
      { name: 'Kalu Idika', email: 'kalu@example.com', phone: '07023456780', city: 'Aba', state: 'Abia', address: 'Faulks Road Market' },
    ].map((cust) => ({ ...cust, password: 'Password123!', role: 'customer', isVerified: true }));

    // 3. 20 Skilled Artisans across Nigerian trades & cities
    const artisanSeedList = [
      {
        name: 'Olumide Electricians Ltd (Tunde)',
        email: 'tunde.electrician@artisan.ng',
        phone: '08039991111',
        profession: 'Electrician',
        hourlyRate: 3500,
        yearsOfExperience: 8,
        rating: 4.9,
        totalReviews: 42,
        isVerified: true,
        city: 'Ikeja',
        state: 'Lagos',
        skills: ['House Wiring', 'Inverter Installation', 'Generator Changeover', 'Fault Isolation'],
        serviceArea: 'Lagos Mainland, Ikeja, Maryland',
        bio: 'Certified electrical engineer specializing in home wiring, inverter installations, generator changeover switches, and fault isolation.',
      },
      {
        name: 'Chukwudi Plumbing Services',
        email: 'chukwudi.plumber@artisan.ng',
        phone: '08039992222',
        profession: 'Plumber',
        hourlyRate: 3000,
        yearsOfExperience: 10,
        rating: 4.8,
        totalReviews: 35,
        isVerified: true,
        city: 'Surulere',
        state: 'Lagos',
        skills: ['Pipe Repairs', 'Water Heater', 'Borehole Connection', 'Bathroom Fitting'],
        serviceArea: 'Surulere, Yaba, Ebute Metta',
        bio: 'Expert plumber handling pipe repairs, water heater installation, borehole connections, and bathroom fittings.',
      },
      {
        name: 'Babatunde Woodcraft & Joinery',
        email: 'babatunde.carpenter@artisan.ng',
        phone: '08039993333',
        profession: 'Carpenter',
        hourlyRate: 4000,
        yearsOfExperience: 12,
        rating: 4.7,
        totalReviews: 29,
        isVerified: true,
        city: 'Yaba',
        state: 'Lagos',
        skills: ['Kitchen Cabinets', 'Wardrobes', 'Flush Doors', 'Office Furniture'],
        serviceArea: 'Yaba, Akoka, Shomolu',
        bio: 'Master carpenter specializing in kitchen cabinets, wardrobes, wooden doors, and custom office furniture.',
      },
      {
        name: 'Kabiru Metal & Arc Welders',
        email: 'kabiru.welder@artisan.ng',
        phone: '08039994444',
        profession: 'Welder',
        hourlyRate: 3500,
        yearsOfExperience: 7,
        rating: 4.6,
        totalReviews: 18,
        isVerified: true,
        city: 'Garki',
        state: 'Abuja FCT',
        skills: ['Burglar Proofing', 'Iron Gates', 'Water Tank Stands', 'Arc Welding'],
        serviceArea: 'Garki, Asokoro, Wuse',
        bio: 'Precision metal fabrication, burglar proofing, iron gates, water tank stands, and structural welding.',
      },
      {
        name: 'Blessing Stitches Couture',
        email: 'blessing.tailor@artisan.ng',
        phone: '08039995555',
        profession: 'Tailor',
        hourlyRate: 2500,
        yearsOfExperience: 9,
        rating: 4.9,
        totalReviews: 54,
        isVerified: true,
        city: 'Lekki',
        state: 'Lagos',
        skills: ['Aso-Ebi', 'Agbada', 'Senator Suits', 'Female Fashion'],
        serviceArea: 'Lekki Phase 1, Ikoyi, Victoria Island',
        bio: 'Bespoke Nigerian traditional attire (Aso-Ebi, Agbada, Senator suits) and modern female fashion design.',
      },
      {
        name: 'Graceful Touch Hair & Glam',
        email: 'grace.hairstylist@artisan.ng',
        phone: '08039996666',
        profession: 'Hair Stylist',
        hourlyRate: 3000,
        yearsOfExperience: 6,
        rating: 4.9,
        totalReviews: 68,
        isVerified: true,
        city: 'Victoria Island',
        state: 'Lagos',
        skills: ['Knotless Braids', 'Dreadlocks', 'Wig Installation', 'Hair Treatment'],
        serviceArea: 'Victoria Island, Oniru, Ikoyi',
        bio: 'Professional mobile hairstylist: knotless braids, dreadlocks, wig installation, and hair treatment.',
      },
      {
        name: 'Engr. Festus Auto Repairs',
        email: 'festus.mechanic@artisan.ng',
        phone: '08039997777',
        profession: 'Mechanic',
        hourlyRate: 5000,
        yearsOfExperience: 15,
        rating: 4.8,
        totalReviews: 47,
        isVerified: true,
        city: 'Ibadan',
        state: 'Oyo',
        skills: ['Engine Overhaul', 'Computer Scanning', 'Brake Systems', 'Suspension'],
        serviceArea: 'Ibadan North, Bodija, Ring Road',
        bio: 'Diagnostic automobile specialist for Toyota, Honda, Mercedes, and Lexus engines, brakes, and suspensions.',
      },
      {
        name: 'CoolBreeze AC & Refrigeration',
        email: 'coolbreeze.actech@artisan.ng',
        phone: '08039998888',
        profession: 'AC Technician',
        hourlyRate: 3500,
        yearsOfExperience: 8,
        rating: 4.8,
        totalReviews: 38,
        isVerified: true,
        city: 'Port Harcourt',
        state: 'Rivers',
        skills: ['Split AC Installation', 'Gas Refilling', 'Compressor Repair', 'Servicing'],
        serviceArea: 'Port Harcourt GRA, Rumuola, Aba Road',
        bio: 'Split & central AC installation, gas refilling, compressor repairs, and preventive maintenance.',
      },
      {
        name: 'Crown POP Ceiling Designers',
        email: 'crown.pop@artisan.ng',
        phone: '08039999999',
        profession: 'POP Installer',
        hourlyRate: 4500,
        yearsOfExperience: 9,
        rating: 4.7,
        totalReviews: 22,
        isVerified: true,
        city: 'Wuse 2',
        state: 'Abuja FCT',
        skills: ['POP Ceilings', 'Wall Screeding', '3D Wall Panels', 'Lighting Setup'],
        serviceArea: 'Wuse 2, Maitama, Jabi',
        bio: 'Modern Plaster of Paris (POP) ceiling design, screeding, wall paneling, and architectural lighting setups.',
      },
      {
        name: 'Musa Bricklaying & Masonry',
        email: 'musa.bricklayer@artisan.ng',
        phone: '08030001111',
        profession: 'Bricklayer',
        hourlyRate: 3000,
        yearsOfExperience: 11,
        rating: 4.5,
        totalReviews: 15,
        isVerified: true,
        city: 'Kano',
        state: 'Kano',
        skills: ['Blocklaying', 'Foundation Work', 'Plastering', 'Stone Cladding'],
        serviceArea: 'Kano Municipal, Fagge, Nassarawa',
        bio: 'Blocklaying, concrete foundation work, plastering, stone cladding, and fence construction.',
      },
      {
        name: 'SparkleClean Home & Office',
        email: 'sparkle.cleaner@artisan.ng',
        phone: '08030002222',
        profession: 'Cleaner',
        hourlyRate: 2000,
        yearsOfExperience: 5,
        rating: 4.9,
        totalReviews: 62,
        isVerified: true,
        city: 'Enugu',
        state: 'Enugu',
        skills: ['Post-Construction', 'Fumigation', 'Sofa Shampooing', 'Rug Washing'],
        serviceArea: 'Independence Layout, Trans Ekulu, Ogui',
        bio: 'Deep post-construction cleaning, residential fumigation, sofa shampooing, and rug washing.',
      },
      {
        name: 'Master Tiler Usman',
        email: 'usman.tiler@artisan.ng',
        phone: '08030003333',
        profession: 'Tiler',
        hourlyRate: 3500,
        yearsOfExperience: 10,
        rating: 4.8,
        totalReviews: 31,
        isVerified: true,
        city: 'Kaduna',
        state: 'Kaduna',
        skills: ['Granite Tiles', 'Marble Flooring', 'Vitrified Tiles', 'Wall Tiling'],
        serviceArea: 'Kaduna North, Barnawa, Sabo',
        bio: 'Granite, marble, ceramic, and vitrified floor/wall tile installation with laser accuracy.',
      },
      {
        name: 'GreenSun Solar Solutions',
        email: 'greensun.solar@artisan.ng',
        phone: '08030004444',
        profession: 'Solar Installer',
        hourlyRate: 6000,
        yearsOfExperience: 7,
        rating: 5.0,
        totalReviews: 41,
        isVerified: true,
        city: 'Lekki',
        state: 'Lagos',
        skills: ['Solar Panels', 'MPPT Controllers', 'Lithium Batteries', 'Hybrid Inverters'],
        serviceArea: 'Lekki, Ajah, Chevron, Ikate',
        bio: 'Renewable energy engineering: Solar panel mounting, MPPT charge controllers, lithium battery banks, and hybrid inverters.',
      },
      {
        name: 'Goodness Aluminum & Glass',
        email: 'goodness.aluminum@artisan.ng',
        phone: '08030005555',
        profession: 'Carpenter',
        hourlyRate: 3800,
        yearsOfExperience: 8,
        rating: 4.6,
        totalReviews: 19,
        isVerified: true,
        city: 'Benin City',
        state: 'Edo',
        skills: ['Aluminum Roofing', 'Sliding Glass', 'Casement Windows', 'Office Partitioning'],
        serviceArea: 'GRA Benin, Ekenwan, Airport Road',
        bio: 'Aluminum long-span roofing sheets, sliding glass windows, casement doors, and office partitioning.',
      },
      {
        name: 'Suleiman Auto Electrician',
        email: 'suleiman.autoelec@artisan.ng',
        phone: '08030006666',
        profession: 'Electrician',
        hourlyRate: 3200,
        yearsOfExperience: 6,
        rating: 4.7,
        totalReviews: 27,
        isVerified: true,
        city: 'Maitama',
        state: 'Abuja FCT',
        skills: ['ECU Scanning', 'Key Coding', 'Alternator Rebuild', 'Wiring Repair'],
        serviceArea: 'Maitama, Guzape, Mabushi',
        bio: 'Car ECU computer scanning, key coding, alternator rebuilding, starter motor repair, and wiring troubleshooting.',
      },
      {
        name: 'Victoria Painting & Wall Art',
        email: 'victoria.painter@artisan.ng',
        phone: '08030007777',
        profession: 'POP Installer',
        hourlyRate: 2800,
        yearsOfExperience: 5,
        rating: 4.8,
        totalReviews: 33,
        isVerified: true,
        city: 'Abeokuta',
        state: 'Ogun',
        skills: ['Wall Painting', '3D Wallpaper', 'Damp Proofing', 'Satin Finish'],
        serviceArea: 'Abeokuta South, Ibara, Oke-Mosan',
        bio: 'Interior/exterior wall painting, 3D wallpaper installation, damp-proof treatment, and satin finish application.',
      },
      {
        name: 'Dele Generator Repairs',
        email: 'dele.generator@artisan.ng',
        phone: '08030008888',
        profession: 'Mechanic',
        hourlyRate: 3000,
        yearsOfExperience: 12,
        rating: 4.7,
        totalReviews: 40,
        isVerified: true,
        city: 'Surulere',
        state: 'Lagos',
        skills: ['Soundproof Diesel Gen', 'Perkins Repairs', 'Petrol Generator', 'Changeover Switch'],
        serviceArea: 'Surulere, Mushin, Costain',
        bio: 'Heavy-duty diesel soundproof generator repair (Mikano, Perkins, Marapco) and small petrol generator servicing.',
      },
      {
        name: 'Kemi Beauty & Spa Salon',
        email: 'kemi.hairstylist@artisan.ng',
        phone: '08030009999',
        profession: 'Hair Stylist',
        hourlyRate: 2800,
        yearsOfExperience: 7,
        rating: 4.9,
        totalReviews: 50,
        isVerified: true,
        city: 'Ikeja',
        state: 'Lagos',
        skills: ['Pedicure & Manicure', 'Bridal Makeup', 'Locs Maintenance', 'Braiding'],
        serviceArea: 'Ikeja GRA, Allen, Toyin Street',
        bio: 'Pedicure, manicure, bridal makeup, locs maintenance, and African hair braiding.',
      },
      {
        name: 'Gabriel Auto Body & Spray Painter',
        email: 'gabriel.spraypainter@artisan.ng',
        phone: '08030000000',
        profession: 'Mechanic',
        hourlyRate: 4000,
        yearsOfExperience: 11,
        rating: 4.6,
        totalReviews: 23,
        isVerified: true,
        city: 'Port Harcourt',
        state: 'Rivers',
        skills: ['Oven Spray Painting', 'Panel Beating', 'Accident Repair', 'Headlight Polish'],
        serviceArea: 'Port Harcourt City, Diobu, Garrison',
        bio: 'Oven-baked car spray painting, panel beating, accident repair, and headlight restoration.',
      },
      {
        name: 'SmartHome Solar & Inverter Tech',
        email: 'smarthome.solar@artisan.ng',
        phone: '08031110000',
        profession: 'Solar Installer',
        hourlyRate: 5500,
        yearsOfExperience: 6,
        rating: 4.9,
        totalReviews: 36,
        isVerified: true,
        city: 'Ibadan',
        state: 'Oyo',
        skills: ['Power Auditing', 'Panel Cleaning', 'Battery Balancing', 'Home Automation'],
        serviceArea: 'Ibadan South, Challenge, Oluyole',
        bio: 'Off-grid and grid-tied solar power auditing, panel cleaning, battery balancing, and smart home automation.',
      },
    ];

    // Create Super Admin & Admin
    await User.create(superAdminUser);
    console.log('[Seeder] Created Super Admin Account (superadmin@artisanfinder.ng / Password123!)');

    await User.create(adminUser);
    console.log('[Seeder] Created Admin Account (admin@artisanfinder.ng / Password123!)');

    // Create Customers
    const createdCustomers = await User.create(customerData);
    console.log('[Seeder] Created 10 Customer Accounts.');

    // Create Artisans + ArtisanProfiles
    const createdArtisanUsers = [];
    const createdArtisanProfiles = [];

    for (const artData of artisanSeedList) {
      const userDoc = await User.create({
        name: artData.name,
        email: artData.email,
        phone: artData.phone,
        password: 'Password123!',
        role: 'artisan',
        profession: artData.profession,
        hourlyRate: artData.hourlyRate,
        city: artData.city,
        state: artData.state,
        isVerified: artData.isVerified,
        bio: artData.bio,
      });

      createdArtisanUsers.push(userDoc);

      const profileDoc = await ArtisanProfile.create({
        userId: userDoc._id,
        profession: artData.profession,
        skills: artData.skills,
        yearsOfExperience: artData.yearsOfExperience,
        hourlyRate: artData.hourlyRate,
        serviceArea: artData.serviceArea,
        availability: 'Mondays - Saturdays (8:00 AM - 6:00 PM)',
        description: artData.bio,
        rating: artData.rating,
        totalReviews: artData.totalReviews,
        completedJobs: Math.floor(artData.totalReviews * 0.8),
        isVerified: artData.isVerified,
      });

      createdArtisanProfiles.push(profileDoc);
    }
    console.log('[Seeder] Created 20 Nigerian Artisan Accounts and linked ArtisanProfiles.');

    // 4. Seed sample Bookings
    const sampleBookings = [
      {
        customer: createdCustomers[0]._id,
        artisan: createdArtisanUsers[0]._id,
        artisanProfile: createdArtisanProfiles[0]._id,
        bookingDate: new Date(Date.now() + 86400000 * 2), // 2 days from now
        service: 'Inverter Installation and Changeover Switch',
        address: '14 Allen Avenue, Ikeja, Lagos',
        status: 'Pending',
        price: 7000,
        notes: 'Please bring testing equipment for 3.5kVA inverter system.',
      },
      {
        customer: createdCustomers[1]._id,
        artisan: createdArtisanUsers[1]._id,
        artisanProfile: createdArtisanProfiles[1]._id,
        bookingDate: new Date(Date.now() + 86400000 * 4), // 4 days from now
        service: 'Borehole Pipe Repair and Pump Inspection',
        address: 'Admiralty Way Phase 1, Lekki, Lagos',
        status: 'Accepted',
        price: 6000,
        notes: 'Water pressure in upper floor bathrooms is low.',
      },
      {
        customer: createdCustomers[2]._id,
        artisan: createdArtisanUsers[4]._id,
        artisanProfile: createdArtisanProfiles[4]._id,
        bookingDate: new Date(Date.now() - 86400000 * 3), // 3 days ago
        service: 'Custom Senator Suit Tailoring',
        address: 'Independence Layout, Enugu',
        status: 'Completed',
        price: 15000,
        notes: 'Measurement already taken.',
      },
    ];

    await Booking.create(sampleBookings);
    console.log('[Seeder] Created sample service Bookings.');

    console.log('[Seeder] Seeding Completed Successfully! 🎉');
    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error] Failed to seed database:', error);
    process.exit(1);
  }
};

seedData();
