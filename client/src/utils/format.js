export const pkr = (n) => "PKR " + new Intl.NumberFormat("en-PK").format(Number(n) || 0);

// Price that should be shown: the discounted one when the listing has an offer
export const shownPrice = (l) => (l.offer ? l.discountPrice : l.regularPrice);

export const FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e3f1ee"/><path d="M120 190v-50l80-50 80 50v50z" fill="#0f6b5c" opacity=".35"/></svg>',
  );

export const DEFAULT_AVATAR = "/default-avatar.svg";
// The old database default photo is treated as "no photo" so everyone gets the same fixed picture
export const avatarOf = (user) =>
  user?.avatar && !user.avatar.includes("lirp.cdn-website.com") ? user.avatar : DEFAULT_AVATAR;
