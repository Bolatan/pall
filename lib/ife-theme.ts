// Images are openly licensed; source pages and credits appear in the site footer.
export const ifeImages = {
  palace: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg/1280px-Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg',
  ooni: 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Ooni_Ogunwusi_Enitan_Adeyeye.jpg',
  bronze: 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Ife_bronze_head.jpg',
} as const;

export const ifeMapQuery = 'Ooni of Ife Palace, Enuwa Square, Ile-Ife, Osun State, Nigeria';
export const ifeMapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ifeMapQuery);
export const ifeMapEmbed = 'https://maps.google.com/maps?q=' + encodeURIComponent(ifeMapQuery) + '&output=embed';
export const officialPalaceContactUrl = 'https://www.oonirisa.org/contact';
