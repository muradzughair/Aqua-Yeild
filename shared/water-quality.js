/* =========================================================================
   AquaYield — water-quality rules, shared by the dashboard and the simulation.

   Species: barramundi (Lates calcarifer) in Red Sea water (~40.5 ppt).
   This is the only place the safe ranges are defined.

     below critMin | critMin..safeMin | safeMin..safeMax | safeMax..critMax | above critMax
       critical    |     warning      |       safe       |     warning      |   critical

   A missing critMin/critMax means there is no critical level on that side.
   gaugeMin/gaugeMax only set the scale of the dashboard gauge.

   These limits are planning values from published guidance plus our own
   estimates. Have a fish-farm expert confirm them before using real fish.
   ========================================================================= */
const WaterQuality = (() => {
  const LIMITS = {
    do:         { unit:'mg/L', decimals:1, gaugeMin:0,  gaugeMax:12,   critMin:4,  safeMin:5,   safeMax:8,    critMax:9 },
    ph:         { unit:'',     decimals:1, gaugeMin:6,  gaugeMax:9.5,  critMin:7,  safeMin:7.5, safeMax:8.3,  critMax:8.5 },
    temp:       { unit:'°C',   decimals:1, gaugeMin:16, gaugeMax:38,   critMin:22, safeMin:26,  safeMax:30,   critMax:32 },
    // the sensor reads TOTAL ammonia; these limits apply to the toxic part (NH₃-N)
    ammonia:    { unit:'mg/L', decimals:2, gaugeMin:0,  gaugeMax:0.06, safeMin:0,  safeMax:0.02, critMax:0.04 },
    turb:       { unit:'NTU',  decimals:1, gaugeMin:0,  gaugeMax:35,   safeMin:0,  safeMax:15,  critMax:25 },
    salinity:   { unit:'ppt',  decimals:1, gaugeMin:30, gaugeMax:50,   critMin:35, safeMin:38,  safeMax:42,   critMax:45 },
    waterlevel: { unit:'%',    decimals:0, gaugeMin:0,  gaugeMax:100,  critMin:60, safeMin:80,  safeMax:100 },
  };

  const isNum = v => typeof v === 'number' && !isNaN(v);

  /* Toxic (un-ionized) ammonia, mg/L NH₃-N, from total ammonia-N.
     Seawater pKa from Bell et al. (2007), temperature in °C, salinity in ppt.
     Returns null when a reading it depends on is missing. */
  function toxicAmmonia({ ammonia, ph, temp, salinity }){
    if(![ammonia, ph, temp, salinity].every(isNum)) return null;
    const pKa = 10.0423 - 0.0315536*temp + 0.003071*salinity;
    return ammonia / (1 + Math.pow(10, pKa - ph));
  }

  /* The number the limits apply to: the reading itself, or the toxic part for ammonia. */
  function judged(key, readings){
    if(key === 'ammonia') return toxicAmmonia(readings);
    return isNum(readings[key]) ? readings[key] : null;
  }

  /* 'ok' | 'warn' | 'crit', or null when there is not enough data to tell */
  function severity(key, readings){
    const l = LIMITS[key], v = judged(key, readings);
    if(!l || v === null) return null;
    if(v < l.critMin || v > l.critMax) return 'crit';   // comparisons with undefined are false
    if(v < l.safeMin || v > l.safeMax) return 'warn';
    return 'ok';
  }

  function worst(readings){
    const all = Object.keys(LIMITS).map(k => severity(k, readings));
    return all.includes('crit') ? 'crit' : all.includes('warn') ? 'warn' : 'ok';
  }

  function format(key, value){
    return String(Number(value.toFixed(LIMITS[key].decimals)));
  }

  return { LIMITS, toxicAmmonia, judged, severity, worst, format };
})();
