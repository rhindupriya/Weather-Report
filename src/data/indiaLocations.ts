export type IndiaRegion =
  | 'North'
  | 'South'
  | 'East'
  | 'West'
  | 'Central'
  | 'Northeast'
  | 'Islands';

export interface IndiaLocation {
  id: string;
  name: string;
  state: string;
  region: IndiaRegion;
  lat: number;
  lon: number;
  isCapital?: boolean;
  isMetro?: boolean;
}

export const INDIA_LOCATIONS: IndiaLocation[] = [
  // North India
  { id: 'new-delhi', name: 'New Delhi', state: 'Delhi (NCT)', region: 'North', lat: 28.6139, lon: 77.2090, isCapital: true, isMetro: true },
  { id: 'chandigarh', name: 'Chandigarh', state: 'Chandigarh / Punjab & Haryana', region: 'North', lat: 30.7333, lon: 76.7794, isCapital: true },
  { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', region: 'North', lat: 26.9124, lon: 75.7873, isCapital: true, isMetro: true },
  { id: 'jaisalmer', name: 'Jaisalmer', state: 'Rajasthan', region: 'North', lat: 26.9157, lon: 70.9083 },
  { id: 'udaipur', name: 'Udaipur', state: 'Rajasthan', region: 'North', lat: 24.5854, lon: 73.7125 },
  { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', region: 'North', lat: 26.8467, lon: 80.9462, isCapital: true, isMetro: true },
  { id: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', region: 'North', lat: 25.3176, lon: 82.9739 },
  { id: 'agra', name: 'Agra', state: 'Uttar Pradesh', region: 'North', lat: 27.1767, lon: 78.0081 },
  { id: 'dehradun', name: 'Dehradun', state: 'Uttarakhand', region: 'North', lat: 30.3165, lon: 78.0322, isCapital: true },
  { id: 'shimla', name: 'Shimla', state: 'Himachal Pradesh', region: 'North', lat: 31.1048, lon: 77.1734, isCapital: true },
  { id: 'srinagar', name: 'Srinagar', state: 'Jammu & Kashmir', region: 'North', lat: 34.0837, lon: 74.7973, isCapital: true },
  { id: 'jammu', name: 'Jammu', state: 'Jammu & Kashmir', region: 'North', lat: 32.7266, lon: 74.8570 },
  { id: 'leh', name: 'Leh', state: 'Ladakh', region: 'North', lat: 34.1526, lon: 77.5771, isCapital: true },
  { id: 'amritsar', name: 'Amritsar', state: 'Punjab', region: 'North', lat: 31.6340, lon: 74.8723 },
  { id: 'gurugram', name: 'Gurugram', state: 'Haryana', region: 'North', lat: 28.4595, lon: 77.0266 },

  // West India
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', region: 'West', lat: 19.0760, lon: 72.8777, isCapital: true, isMetro: true },
  { id: 'pune', name: 'Pune', state: 'Maharashtra', region: 'West', lat: 18.5204, lon: 73.8567, isMetro: true },
  { id: 'nagpur', name: 'Nagpur', state: 'Maharashtra', region: 'West', lat: 21.1458, lon: 79.0882 },
  { id: 'gandhinagar', name: 'Gandhinagar', state: 'Gujarat', region: 'West', lat: 23.2156, lon: 72.6369, isCapital: true },
  { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', region: 'West', lat: 23.0225, lon: 72.5714, isMetro: true },
  { id: 'surat', name: 'Surat', state: 'Gujarat', region: 'West', lat: 21.1702, lon: 72.8311 },
  { id: 'panaji', name: 'Panaji', state: 'Goa', region: 'West', lat: 15.4909, lon: 73.8278, isCapital: true },
  { id: 'daman', name: 'Daman', state: 'Dadra & Nagar Haveli and Daman & Diu', region: 'West', lat: 20.3974, lon: 72.8328, isCapital: true },

  // Central India
  { id: 'bhopal', name: 'Bhopal', state: 'Madhya Pradesh', region: 'Central', lat: 23.2599, lon: 77.4126, isCapital: true },
  { id: 'indore', name: 'Indore', state: 'Madhya Pradesh', region: 'Central', lat: 22.7196, lon: 75.8577, isMetro: true },
  { id: 'raipur', name: 'Raipur', state: 'Chhattisgarh', region: 'Central', lat: 21.2514, lon: 81.6296, isCapital: true },

  // South India
  { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', region: 'South', lat: 12.9716, lon: 77.5946, isCapital: true, isMetro: true },
  { id: 'mysuru', name: 'Mysuru', state: 'Karnataka', region: 'South', lat: 12.2958, lon: 76.6394 },
  { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu', region: 'South', lat: 13.0827, lon: 80.2707, isCapital: true, isMetro: true },
  { id: 'coimbatore', name: 'Coimbatore', state: 'Tamil Nadu', region: 'South', lat: 11.0168, lon: 76.9558 },
  { id: 'madurai', name: 'Madurai', state: 'Tamil Nadu', region: 'South', lat: 9.9252, lon: 78.1198 },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', region: 'South', lat: 17.3850, lon: 78.4867, isCapital: true, isMetro: true },
  { id: 'thiruvananthapuram', name: 'Thiruvananthapuram', state: 'Kerala', region: 'South', lat: 8.5241, lon: 76.9366, isCapital: true },
  { id: 'kochi', name: 'Kochi', state: 'Kerala', region: 'South', lat: 9.9312, lon: 76.2673, isMetro: true },
  { id: 'amaravati', name: 'Amaravati', state: 'Andhra Pradesh', region: 'South', lat: 16.5151, lon: 80.5186, isCapital: true },
  { id: 'visakhapatnam', name: 'Visakhapatnam', state: 'Andhra Pradesh', region: 'South', lat: 17.6868, lon: 83.2185 },
  { id: 'puducherry', name: 'Puducherry', state: 'Puducherry', region: 'South', lat: 11.9416, lon: 79.8083, isCapital: true },

  // East India
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', region: 'East', lat: 22.5726, lon: 88.3639, isCapital: true, isMetro: true },
  { id: 'darjeeling', name: 'Darjeeling', state: 'West Bengal', region: 'East', lat: 27.0410, lon: 88.2663 },
  { id: 'patna', name: 'Patna', state: 'Bihar', region: 'East', lat: 25.5941, lon: 85.1376, isCapital: true },
  { id: 'ranchi', name: 'Ranchi', state: 'Jharkhand', region: 'East', lat: 23.3441, lon: 85.3096, isCapital: true },
  { id: 'bhubaneswar', name: 'Bhubaneswar', state: 'Odisha', region: 'East', lat: 20.2961, lon: 85.8245, isCapital: true },

  // Northeast India
  { id: 'guwahati', name: 'Guwahati', state: 'Assam', region: 'Northeast', lat: 26.1445, lon: 91.7362, isMetro: true },
  { id: 'dispur', name: 'Dispur', state: 'Assam', region: 'Northeast', lat: 26.1433, lon: 91.7898, isCapital: true },
  { id: 'gangtok', name: 'Gangtok', state: 'Sikkim', region: 'Northeast', lat: 27.3314, lon: 88.6138, isCapital: true },
  { id: 'shillong', name: 'Shillong', state: 'Meghalaya', region: 'Northeast', lat: 25.5788, lon: 91.8933, isCapital: true },
  { id: 'itanagar', name: 'Itanagar', state: 'Arunachal Pradesh', region: 'Northeast', lat: 27.0844, lon: 93.6053, isCapital: true },
  { id: 'kohima', name: 'Kohima', state: 'Nagaland', region: 'Northeast', lat: 25.6751, lon: 94.1086, isCapital: true },
  { id: 'imphal', name: 'Imphal', state: 'Manipur', region: 'Northeast', lat: 24.8170, lon: 93.9368, isCapital: true },
  { id: 'aizawl', name: 'Aizawl', state: 'Mizoram', region: 'Northeast', lat: 23.7271, lon: 92.7176, isCapital: true },
  { id: 'agartala', name: 'Agartala', state: 'Tripura', region: 'Northeast', lat: 23.8315, lon: 91.2868, isCapital: true },

  // Island Territories
  { id: 'port-blair', name: 'Sri Vijaya Puram (Port Blair)', state: 'Andaman & Nicobar Islands', region: 'Islands', lat: 11.6234, lon: 92.7265, isCapital: true },
  { id: 'kavaratti', name: 'Kavaratti', state: 'Lakshadweep', region: 'Islands', lat: 10.5593, lon: 72.6358, isCapital: true },
];

export const INDIA_REGIONS: ('All' | IndiaRegion)[] = [
  'All',
  'North',
  'West',
  'Central',
  'South',
  'East',
  'Northeast',
  'Islands',
];

export const FEATURED_METRO_IDS = [
  'new-delhi',
  'mumbai',
  'bengaluru',
  'chennai',
  'kolkata',
  'hyderabad',
  'ahmedabad',
  'guwahati',
];
