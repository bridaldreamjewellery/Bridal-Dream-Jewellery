export const shop = {
  name: "Bridal Dream",
  area: "Ichhra Bazar, Lahore, Pakistan",
  contacts: [
    { name: "M Babar", role: "Owner", display: "0307 0139254", wa: "923070139254" },
    { name: "M Areeb Husain", role: null, display: "0326 4131918", wa: "923264131918" },
  ],
};

export const waLink = (wa, text = "Hello Bridal Dream, I would like to know about your jewellery.") =>
  `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;