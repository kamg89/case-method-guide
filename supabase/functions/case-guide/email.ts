export const normalizeEmail=(value:unknown)=>typeof value==='string'?value.trim().toLowerCase():'';
export const validEmail=(value:string)=>value.length<=80&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
