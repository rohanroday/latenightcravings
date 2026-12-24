// Everything the shop sells. Change a price here and it changes everywhere on the page.
// Later: the "products" and "combos" tables.
export const combos = [
  { id: "mini", name: "Mini Combo", price: 499, image: "mini.jpg", width: 536, height: 640,
    contents: "Chicken chilly, 1 coke and your pick of:", options: ["Chicken chowmin", "Fried rice"] },
  { id: "veg", name: "Pure Veg Combo", price: 550, image: "veg.jpg", width: 585, height: 640,
    contents: "Veg manchurian, green salad, 1 coke and your pick of:", options: ["Veg fried rice", "Veg chowmin"] },
  { id: "special", name: "Late Night Special", price: 999, image: "special.jpg", width: 480, height: 640,
    contents: "2 fried rice, chicken chilly, spicy wings and a coke." },
  { id: "pack", name: "Combo Pack", price: 1199, image: "pack.jpg", width: 516, height: 640,
    contents: "2 chicken fried rice, chilly chicken, spicy wings, dry fry and 4 cokes." },
  { id: "family", name: "Family Combo Pack", price: 1999, image: "family.jpg", width: 480, height: 640,
    contents: "5 chicken fried rice, 2 chicken chilly, 2 chicken wings and 2 cokes." },
];

// "panel" is the fold of the leaflet a section is printed on: 1 left, 2 middle, 3 right.
export const menu = [
  { id: "ramen", name: "Ramen", panel: 1, width: 960, height: 764, items: [
    { name: "Chicken thukpa", price: 190, note: "Winter special" },
    { name: "Ramen with veggies", price: 250 },
    { name: "Ramen with egg", price: 270 },
    { name: "Chicken ramen", price: 300 },
    { name: "Cheese ramen", price: 300 },
  ] },
  { id: "rice", name: "Rice", panel: 1, width: 760, height: 621, items: [
    { name: "Plain rice", price: 120 },
    { name: "Chicken fried rice", price: 200 },
    { name: "Veg fried rice", price: 170 },
    { name: "Egg fried rice", price: 180 },
    { name: "Mix fried rice", price: 230 },
    { name: "Chicken karchi marchi", price: 250 },
  ] },
  { id: "spicy", name: "Hot & Spicy", panel: 2, width: 760, height: 491, items: [
    { name: "Chicken chilly", price: 290 },
    { name: "Chicken curry", price: 280 },
    { name: "Chicken sadeko", price: 270 },
    { name: "Dragon chicken", price: 300 },
    { name: "Korean fried chicken", price: 300 },
    { name: "Drumsticks", price: 350 },
    { name: "BBQ spicy wings", price: 300 },
  ] },
  { id: "salads", name: "Salads", panel: 2, width: 760, height: 659, items: [
    { name: "Green salad", price: 150 },
    { name: "Fruit salad", price: 299 },
  ] },
  { id: "chinese", name: "Chinese", panel: 3, width: 760, height: 655, items: [
    { name: "Chicken chowmin", price: 200 },
    { name: "Veg chowmin", price: 170 },
    { name: "Egg chowmin", price: 180 },
    { name: "Veg pakora", price: 220 },
    { name: "Chicken pakora", price: 170 },
    { name: "Peri peri fries", price: 200 },
    { name: "Fries", price: 150 },
    { name: "Wai Wai sadeko", price: 150 },
  ] },
];
