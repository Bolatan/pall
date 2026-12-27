// Self-hosted, openly licensed photographs. Credits below and in the site footer.
export const ifeImages = {
  palace: '/ife/palace.webp',
  ooni: '/ife/ooni.webp',
  bronze: '/ife/bronze.webp',
  oduduwa: '/ife/oduduwa.webp',
  oranmiyan: '/ife/oranmiyan.webp',
  olojo: '/ife/olojo.webp',
  oau: '/ife/oau.webp',
} as const;

export const ifeImageCredits = [
  { image: ifeImages.palace, subject: 'Palace gate', author: 'BigDareLibrary', source: 'https://commons.wikimedia.org/wiki/File:Front_Gate_of_the_Ooni_of_Ife_Palace,_Ile_Ife.jpg', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  { image: ifeImages.ooni, subject: 'Ooni portrait', author: 'Leyeaa', source: 'https://commons.wikimedia.org/wiki/File:Ooni_Ogunwusi_Enitan_Adeyeye.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  { image: ifeImages.bronze, subject: 'Ife bronze head (Ilorin National Museum)', author: 'CloudyMyst', source: 'https://commons.wikimedia.org/wiki/File:Ife_bronze_head.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  { image: ifeImages.oduduwa, subject: 'Oduduwa statue', author: 'Tunde Akangbe', source: 'https://commons.wikimedia.org/wiki/File:Oduduwa_02.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  { image: ifeImages.oranmiyan, subject: 'Opa Oranmiyan', author: 'The_AyeniPaul', source: "https://commons.wikimedia.org/wiki/File:Oranmiyan%27s_staff_(Opa_Oranmiyan)_at_the_Oranmiyan_groove.jpg", license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  { image: ifeImages.olojo, subject: 'Olojo Festival, 2020', author: 'Comradeayobami', source: 'https://commons.wikimedia.org/wiki/File:Olojo_festival_2020.jpg_14.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  { image: '/ife/oau-science-faculty.jpg', subject: 'OAU Faculty of Science', author: 'Pink Edit', source: 'https://commons.wikimedia.org/wiki/File:Faculty_of_sciences_side_view_Building_at_Obafemi_Awolowo_University.jpg', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  { image: '/ife/oau-chemistry.png', subject: 'OAU Department of Chemistry', author: 'Samchem', source: 'https://commons.wikimedia.org/wiki/File:Department_of_Chemistry_Obafemi_Awolowo_University_1.jpg', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  { image: ifeImages.oau, subject: 'OAU Motion Ground', author: 'Tufoto', source: 'https://commons.wikimedia.org/wiki/File:Landscape_of_Obafemi_Awolowo_University_in_Ile-Ife.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
] as const;

export const ifeMapQuery = 'Ooni of Ife Palace, Enuwa Square, Ile-Ife, Osun State, Nigeria';
export const ifeMapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ifeMapQuery);
export const ifeMapEmbed = 'https://maps.google.com/maps?q=' + encodeURIComponent(ifeMapQuery) + '&output=embed';
export const officialPalaceContactUrl = 'https://www.oonirisa.org/contact';
