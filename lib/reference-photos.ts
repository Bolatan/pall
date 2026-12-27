// Bundled public reference photographs; contextual captions must not imply that
// a future event has already taken place or that the venue is confirmed.
const cc='https://creativecommons.org/licenses/by-sa/4.0/',zero='https://creativecommons.org/publicdomain/zero/1.0/';
const photo=(image:string,file:string,imageCredit:string,imageCaption:string,imageLicenseUrl=cc)=>({image,imageSourceUrl:'https://commons.wikimedia.org/wiki/File:'+file,imageCredit,imageCaption,imageLicenseUrl});
export const referencePhotos={
 campus:photo('/ife/oau.webp','Landscape_of_Obafemi_Awolowo_University_in_Ile-Ife.jpg','Tufoto','OAU campus landscape (contextual photograph). Resized WebP.'),
 science:photo('/ife/oau-science-faculty.jpg','Faculty_of_sciences_side_view_Building_at_Obafemi_Awolowo_University.jpg','Pink Edit','Faculty of Science building, OAU, September 2026 (campus context; exact event room not confirmed). Resized photograph.',zero),
 chemistry:photo('/ife/oau-chemistry.png','Department_of_Chemistry_Obafemi_Awolowo_University_1.jpg','Samchem','Department of Chemistry, OAU, June 2026 (campus context; not the confirmed competition room). Resized photograph.',zero),
 palace:photo('/ife/palace.webp','Front_Gate_of_the_Ooni_of_Ife_Palace,_Ile_Ife.jpg','BigDareLibrary','Front gate of Ilé Odùà, the Ooni’s Palace. Resized WebP.',zero),
 olojo:photo('/ife/olojo.webp','Olojo_festival_2020.jpg_14.jpg','Comradeayobami','Archive photograph of the 2020 Ọlọ́jọ́ Festival. Resized WebP.'),
 oduduwa:photo('/ife/oduduwa.webp','Oduduwa_02.jpg','Tunde Akangbe','Odùduwà monument, a later commemorative sculpture. Resized WebP.'),
 oranmiyan:photo('/ife/oranmiyan.webp','Oranmiyan%27s_staff_(Opa_Oranmiyan)_at_the_Oranmiyan_groove.jpg','The_AyeniPaul','Ọ̀pá Ọ̀rànmíyàn stone staff at its grove. Resized WebP.'),
 bronze:photo('/ife/bronze.webp','Ife_bronze_head.jpg','CloudyMyst','Ife bronze head photographed at Ilorin National Museum. Resized WebP.'),
 obatala:photo('/ife/obatala-temple.png','Obatala_Temple_Ile_Ife.jpg','Theguycalledrae','Ọbàtálá Temple in Ilé-Ifẹ̀, 2024. Resized photograph.',zero),
 ifa:photo('https://upload.wikimedia.org/wikipedia/commons/f/fd/Oke_Itase.jpg','Oke_Itase.jpg','Oni Isese','Ifá heritage site at Òkè Ìtasẹ̀, 2022 (contextual photograph).'),
 olokun:photo('/ife/ori-olokun.png','Ori_Olokun_at_Ile-Ife_in_Osun_State_01.jpg','Abby’s Lens','Ori Olokun monument (contextual public monument). Resized photograph.'),
};
export const eventReferencePhotos:Partial<Record<string,ReturnType<typeof photo>>>={
 'ife-2027-global-game-jam-oau':{...referencePhotos.campus,imageCaption:'OAU campus landscape (contextual image, not a photograph of the Game Jam or Opolo Innovation Hub). Resized WebP.'},
 'ife-2027-aje-visitor-programme':{...referencePhotos.palace,imageCaption:'Archive photograph of the palace front gate (contextual image; the proposed visitor programme is not palace-confirmed). Resized WebP.'},
 'ife-2027-oau-science-conference':referencePhotos.science,
 'ife-2027-oau-science-quiz-final':referencePhotos.chemistry,
 'ife-2027-obatala-review':referencePhotos.obatala,
 'ife-2027-ifa-agbaye-review':referencePhotos.ifa,
 'ife-2027-olojo-review':referencePhotos.olojo,
};
