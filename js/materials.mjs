// Generated from assets/genshin/manifest.json.
import { mealGoal } from "./campaign.mjs?v=5.2.0";
export const materials = {
  "escoffier": {
    "name": "Escoffier",
    "filename": "escoffier.png",
    "rarity": null
  },
  "vajrada-lasca": {
    "name": "Lasca de Ametista Vajrada",
    "filename": "vajrada-lasca.png",
    "rarity": 2
  },
  "vajrada-fragmento": {
    "name": "Fragmento de Ametista Vajrada",
    "filename": "vajrada-fragmento.png",
    "rarity": 3
  },
  "vajrada-pedaco": {
    "name": "Pedaço de Ametista Vajrada",
    "filename": "vajrada-pedaco.png",
    "rarity": 4
  },
  "vajrada-gema": {
    "name": "Gema de Ametista Vajrada",
    "filename": "vajrada-gema.png",
    "rarity": 5
  },
  "florgema-celeste": {
    "name": "Florgema Celeste",
    "filename": "florgema-celeste.png",
    "rarity": 1
  },
  "presa-juvenil": {
    "name": "Presa Juvenil",
    "filename": "presa-juvenil.png",
    "rarity": 1
  },
  "presa-veterana": {
    "name": "Presa Veterana",
    "filename": "presa-veterana.png",
    "rarity": 2
  },
  "presa-tirana": {
    "name": "Presa Tirana",
    "filename": "presa-tirana.png",
    "rarity": 3
  },
  "nucleo-estatua-apagado": {
    "name": "Núcleo da Estátua Apagado",
    "filename": "nucleo-estatua-apagado.png",
    "rarity": 4
  },
  "mora": {
    "name": "Mora",
    "filename": "mora.png",
    "rarity": 3
  }
};
export const ascensions = [
  {
    "level": 20,
    "cost": {
      "mora": 20000,
      "vajrada-lasca": 1,
      "presa-juvenil": 3,
      "florgema-celeste": 3,
      "nucleo-estatua-apagado": 0
    }
  },
  {
    "level": 40,
    "cost": {
      "mora": 40000,
      "vajrada-fragmento": 3,
      "presa-juvenil": 15,
      "florgema-celeste": 10,
      "nucleo-estatua-apagado": 2
    }
  },
  {
    "level": 50,
    "cost": {
      "mora": 60000,
      "vajrada-fragmento": 6,
      "presa-veterana": 12,
      "florgema-celeste": 20,
      "nucleo-estatua-apagado": 4
    }
  },
  {
    "level": 60,
    "cost": {
      "mora": 80000,
      "vajrada-pedaco": 3,
      "presa-veterana": 18,
      "florgema-celeste": 30,
      "nucleo-estatua-apagado": 8
    }
  },
  {
    "level": 70,
    "cost": {
      "mora": 100000,
      "vajrada-pedaco": 6,
      "presa-tirana": 12,
      "florgema-celeste": 45,
      "nucleo-estatua-apagado": 12
    }
  },
  {
    "level": 80,
    "cost": {
      "mora": 120000,
      "vajrada-gema": 6,
      "presa-tirana": 24,
      "florgema-celeste": 60,
      "nucleo-estatua-apagado": 20
    }
  }
];
// Distribute the exact cost of each tier over the missions needed to unlock it.
// This keeps existing saves compatible and makes all six ascensions reachable.
export function materialBundle(ordinal,total) {
 if(ordinal<1 || total<1)return {};
 if(ordinal>total)return {mora:10000};
 let start=0;
 for(const tier of ascensions){
  const end=Math.ceil(tier.level*total/89);
  if(ordinal<=end){
   const span=end-start;
   return Object.fromEntries(Object.entries(tier.cost).map(([id,n])=>[id,Math.floor(n*(ordinal-start)/span)-Math.floor(n*(ordinal-start-1)/span)]).filter(([,n])=>n>0));
  }
  start=end;
 }
 return {mora:10000};
}
export function materialInventory(all,journal,bag){
 const wonKeys=new Set(bag.won.map(m=>m.key));
 const ordered=[...new Set((journal.completed??[]).filter(r=>r.id?.startsWith("mission-")).map(r=>r.id.slice(8)).filter(k=>wonKeys.has(k)))];
 for(const m of bag.won)if(!ordered.includes(m.key))ordered.push(m.key);
 const stock={};
 for(let i=1;i<=ordered.length;i++)for(const [id,n] of Object.entries(materialBundle(i,Math.min(mealGoal, all.length))))stock[id]=(stock[id]??0)+n;
 for(const tier of ascensions.slice(0,bag.ascensions))for(const [id,n] of Object.entries(tier.cost))stock[id]=(stock[id]??0)-n;
 return {stock,ordered,next:ascensions[bag.ascensions]};
}
