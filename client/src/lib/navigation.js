/**
 * Primary navigation order MUST stay identical to PRD §4.1:
 * Home, Products, Offers/Discount, Trending, Infant, Baby, Boys, Girls, Special Child, Videos, About Us., Contact.
 *
 * Static navigation decision (task 1.B.1): stored here to keep fixed order guaranteed
 * and conserve MongoDB Atlas Free reads.
 */

/** @type {import("./contracts").NavSubItem[]} */
export const PRODUCTS_DROPDOWN_ITEMS = [
  {
    label: "Shop All",
    labelBn: "সব পণ্য",
    href: "/products/shop-all",
    description: "Search, filter, and sort the full catalog.",
  },
  {
    label: "New Arrivals",
    labelBn: "নতুন পণ্য",
    href: "/products/new-arrivals",
    description: "Latest published additions by availability date.",
  },
  {
    label: "Best Sellers",
    labelBn: "সর্বাধিক বিক্রিত",
    href: "/products/best-sellers",
    description: "Curated until qualifying order sales data exists.",
  },
  {
    label: "Bags & Accessories",
    labelBn: "ব্যাগ ও এক্সেসরিজ",
    href: "/products/bags-and-accessories",
    description: "Everyday carry and family accessories.",
  },
  {
    label: "Lifestyle",
    labelBn: "লাইফস্টাইল",
    href: "/products/lifestyle",
    description: "Calm essentials for home and outings.",
  },
];

/** @type {import("./contracts").NavItem[]} */
export const PRIMARY_NAV_ITEMS = [
  { id: "home", label: "Home", labelBn: "হোম", href: "/" },
  {
    id: "products",
    label: "Products",
    labelBn: "পণ্যসমূহ",
    href: "/products",
    children: PRODUCTS_DROPDOWN_ITEMS,
  },
  { id: "offers", label: "Offers/Discount", labelBn: "অফার/ছাড়", href: "/offers" },
  { id: "trending", label: "Trending", labelBn: "ট্রেন্ডিং", href: "/trending" },
  { id: "infant", label: "Infant", labelBn: "নবজাতক", href: "/infant" },
  { id: "baby", label: "Baby", labelBn: "শিশু", href: "/baby" },
  { id: "boys", label: "Boys", labelBn: "ছেলে শিশু", href: "/boys" },
  { id: "girls", label: "Girls", labelBn: "মেয়ে শিশু", href: "/girls" },
  { id: "special-child", label: "Special Child", labelBn: "বিশেষ চাহিদা", href: "/special-child" },
  { id: "videos", label: "Videos", labelBn: "ভিডিও", href: "/videos" },
  { id: "about", label: "About Us.", labelBn: "আমাদের সম্পর্কে", href: "/about" },
  { id: "contact", label: "Contact", labelBn: "যোগাযোগ", href: "/contact" },
];

export const SECONDARY_NAV_ITEMS = [
  { id: "parents", label: "Parents", labelBn: "অভিভাবক কর্নার", href: "/parents" },
  { id: "reviews", label: "Reviews", labelBn: "রিভিউ", href: "/reviews" },
  { id: "complaints", label: "Complaints", labelBn: "অভিযোগ", href: "/complaints" },
  { id: "returns", label: "Returns & Refunds", labelBn: "রিটার্ন ও রিফান্ড", href: "/returns" },
];

export const PUBLIC_CONTACT_LINKS = {
  whatsappUrl: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
    ? `https://wa.me/${String(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER).replace(/[^0-9]/g, "")}`
    : "",
  messengerUrl: process.env.NEXT_PUBLIC_MESSENGER_USERNAME
    ? `https://m.me/${String(process.env.NEXT_PUBLIC_MESSENGER_USERNAME).trim()}`
    : "",
};
