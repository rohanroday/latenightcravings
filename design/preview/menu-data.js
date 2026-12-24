// Everything the shop sells. Later this becomes the products table.
window.LNC = {
  numbers: [
    { id: "8101668117", label: "81016 68117" },
    { id: "6296894831", label: "62968 94831" },
  ],
  hours: { open: 12, close: 4 }, // 12 PM to 4 AM, India time
  combos: [
    { id: "mini", name: "Mini Combo", price: 499, img: "combo-mini.jpg", w: 536, h: 640,
      has: "Chicken chilly, 1 coke and your pick of:", options: ["Chicken chowmin", "Fried rice"] },
    { id: "veg", name: "Pure Veg Combo", price: 550, img: "combo-veg.jpg", w: 585, h: 640,
      has: "Veg manchurian, green salad, 1 coke and your pick of:", options: ["Veg fried rice", "Veg chowmin"] },
    { id: "special", name: "Late Night Special", price: 999, img: "combo-special.jpg", w: 480, h: 640,
      has: "2 fried rice, chicken chilly, spicy wings and a coke." },
    { id: "pack", name: "Combo Pack", price: 1199, img: "combo-pack.jpg", w: 516, h: 640,
      has: "2 chicken fried rice, chilly chicken, spicy wings, dry fry and 4 cokes." },
    { id: "family", name: "Family Combo Pack", price: 1999, img: "combo-family.jpg", w: 480, h: 640,
      has: "5 chicken fried rice, 2 chicken chilly, 2 chicken wings and 2 cokes." },
  ],
  // panel = which fold of the leaflet the section is printed on
  menu: [
    { id: "ramen", name: "Ramen", panel: 1, w: 960, h: 764, items: [
      ["Chicken thukpa", 190, "Winter special"], ["Ramen with veggies", 250], ["Ramen with egg", 270], ["Chicken ramen", 300], ["Cheese ramen", 300]] },
    { id: "spicy", name: "Hot & Spicy", panel: 2, w: 760, h: 491, items: [
      ["Chicken chilly", 290], ["Chicken curry", 280], ["Chicken sadeko", 270], ["Dragon chicken", 300], ["Korean fried chicken", 300], ["Drumsticks", 350], ["BBQ spicy wings", 300]] },
    { id: "rice", name: "Rice", panel: 1, w: 760, h: 621, items: [
      ["Plain rice", 120], ["Chicken fried rice", 200], ["Veg fried rice", 170], ["Egg fried rice", 180], ["Mix fried rice", 230], ["Chicken karchi marchi", 250]] },
    { id: "chinese", name: "Chinese", panel: 3, w: 760, h: 655, items: [
      ["Chicken chowmin", 200], ["Veg chowmin", 170], ["Egg chowmin", 180], ["Veg pakora", 220], ["Chicken pakora", 170], ["Peri peri fries", 200], ["Fries", 150], ["Wai Wai sadeko", 150]] },
    { id: "salads", name: "Salads", panel: 2, w: 760, h: 659, items: [["Green salad", 150], ["Fruit salad", 299]] },
  ],
};
