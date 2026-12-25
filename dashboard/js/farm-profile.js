/* =========================================================================
   AquaYield — the farm the AI is advising.

   Edit this file when the farm changes; the AI reads it with every request.
   Everything here is an invented TEST FARM until a real one is connected.
   ========================================================================= */
const FARM_PROFILE = {
  isTestFarm: true,
  location: 'Aqaba, Jordan (hot desert climate, Red Sea coast)',
  system: 'Recirculating aquaculture system (RAS), indoor tanks',
  species: 'Barramundi / Asian seabass (Lates calcarifer)',
  water: 'Red Sea water, about 40.5 ppt salinity',

  tankCount: 3,
  tankVolumeM3: 10,
  fishPerTank: 500,
  averageFishWeightG: 250,

  // ESTIMATE, not a verified value: replace it with the feed supplier's table.
  feedPercentOfBodyWeightPerDay: 2,
  mealsPerDay: 2,

  // The AI may only suggest using equipment from this list.
  equipment: [
    'aerator',
    'backup oxygen supply',
    'water pump',
    'mechanical filter',
    'biofilter',
    'heater',
    'water exchange with new seawater',
    'backup generator',
  ],
};
