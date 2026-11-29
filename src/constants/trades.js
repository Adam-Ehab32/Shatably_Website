export const TRADES = [
  { id: "electrician", label: "Electrician" },
  { id: "carpenter", label: "Carpenter" },
  { id: "plumber", label: "Plumber" },
  { id: "painter", label: "Painter" },
];

export function getTradeLabel(id) {
  return TRADES.find((trade) => trade.id === id)?.label ?? id;
}

