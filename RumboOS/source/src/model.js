export const areas=['Salud','Familia','Dinero','Trabajo','Aprendizaje','Ocio'];
export function scoreArea(a){return Math.round((a.energia+a.enfoque+a.satisfaccion)/3)}
export function decisionScore(d){return Math.round(d.impacto*2+d.valores*2+d.reversibilidad-d.costo-d.riesgo)}
export function projection({ahorro,inversion,estudio,salud},years){const r=1+inversion/1000;return {patrimonio:Math.round(ahorro*12*years*Math.pow(r,years/2)),habilidad:Math.min(100,Math.round(20+estudio*years*1.4)),energia:Math.max(5,Math.min(100,Math.round(55+salud*years*.8-years*1.2)))}}
