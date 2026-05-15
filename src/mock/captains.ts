import { Captain } from '../types';

export const MOCK_CAPTAINS: Captain[] = [
  {
    id: 'cap_001',
    name: 'Rajesh Kumar',
    rating: 4.8,
    vehicleNumber: 'MH 12 AB 1234',
    vehicleModel: 'Bajaj RE Auto',
    vehicleType: 'auto',
    phone: '+91 98765 43210',
    seats: 3,
    fare: 241.99,
  },
  {
    id: 'cap_002',
    name: 'Suresh Patil',
    rating: 4.6,
    vehicleNumber: 'MH 14 CD 5678',
    vehicleModel: 'Honda Activa 6G',
    vehicleType: 'scooty',
    phone: '+91 98765 12345',
    seats: 1,
    fare: 119.50,
  },
  {
    id: 'cap_003',
    name: 'Amit Singh',
    rating: 4.9,
    vehicleNumber: 'MH 12 XY 9012',
    vehicleModel: 'Suzuki Desire',
    vehicleType: 'car',
    phone: '+91 99887 65432',
    seats: 4,
    fare: 495.00,
  },
  {
    id: 'cap_004',
    name: 'Priya Sharma',
    rating: 4.7,
    vehicleNumber: 'MH 12 ZZ 1122',
    vehicleModel: 'Toyota Innova',
    vehicleType: 'taxi',
    phone: '+91 91234 56789',
    seats: 6,
    fare: 750.00,
  },
];

export function getRandomCaptain(): Captain {
  return MOCK_CAPTAINS[Math.floor(Math.random() * MOCK_CAPTAINS.length)];
}
