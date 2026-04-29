import { useState, useEffect, useRef, useCallback } from "react";

const C = {bg:'#f7f3ee',surface:'#fff',border:'#e8e0d5',text:'#1a1208',text2:'#8a7a6a',accent:'#c0392b',gold:'#d4a843',teal:'#1a7a6e',shadow:'rgba(26,18,8,0.1)'};
const CAT_LABELS = {'🕌':'مساجد','🏰':'قلاع وقصور','🏛️':'متاحف','🍽️':'مطاعم','🍰':'حلويات وكافيهات','🌅':'إطلالات','🌿':'منتزهات','🛍️':'أسواق','🌊':'شواطئ','🌄':'طبيعة','⛪':'أديرة','🎈':'مغامرات'};
const SYSTEM_PROMPT = 'أنت مساعد سياحي لتركيا. ابحث في الإنترنت عن المعلم واجمع معلوماته الحقيقية وصورة من ويكيبيديا أو مصدر موثوق. أجب فقط بـ JSON صالح بدون أي نص خارجه:\n{"name":"الاسم بالعربي","city":"المدينة بالعربي","cat":"رمز من: 🕌 أو 🏰 أو 🏛️ أو 🍽️ أو 🌿 أو 🛍️ أو 🌊 أو 🌄","desc":"جملة واحدة قصيرة جداً","hours":"أوقات العمل","price":"رسوم الدخول","phone":"","rating":"من 5","mapQuery":"الاسم بالإنجليزي","imgUrl":"رابط صورة مباشر https"}';

const DEFAULT_CITIES = [
  {id:'istanbul',name:'إسطنبول',emoji:'🕌',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Hagia_Sophia_Istanbul_2023.jpg/600px-Hagia_Sophia_Istanbul_2023.jpg'},
  {id:'antalya',name:'أنطاليا',emoji:'🌊',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/600px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'trabzon',name:'طرابزون',emoji:'🏔️',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/600px-Sumela_Monastery_2.jpg'},
];

const DEFAULT_LANDMARKS = [
  {id:'hagia',name:'آيا صوفيا',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'كنيسة تحولت لمسجد عام 1453م، تحفة معمارية بيزنطية فريدة',hours:'9:00 ص - 6:00 م',price:'مجاني',rating:'4.9',phone:'+90 212 522 1750',map:'https://maps.google.com/?q=Hagia+Sophia+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Hagia_Sophia_Istanbul_2023.jpg/800px-Hagia_Sophia_Istanbul_2023.jpg'},
  {id:'bluemosque',name:'المسجد الأزرق',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'مسجد سلطان أحمد بمآذنه الست وبلاطاته الإزنيقية الزرقاء',hours:'8:00 ص - 10:00 م',price:'مجاني',rating:'4.8',phone:'+90 212 458 4468',map:'https://maps.google.com/?q=Blue+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg/800px-Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg'},
  {id:'suleymaniye',name:'جامع السليمانية',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'أكبر مساجد إسطنبول بناه السلطان سليمان القانوني عام 1558م',hours:'9:00 ص - 5:00 م',price:'مجاني',rating:'4.8',phone:'+90 212 522 0298',map:'https://maps.google.com/?q=Suleymaniye+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},
  {id:'eyup_sultan',name:'مسجد أبو أيوب الأنصاري',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'أقدس المواقع الإسلامية في إسطنبول',hours:'طوال اليوم',price:'مجاني',rating:'4.9',phone:'+90 212 581 8970',map:'https://maps.google.com/?q=Eyup+Sultan+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Ey%C3%BCp_Sultan_Mosque_courtyard.jpg/800px-Ey%C3%BCp_Sultan_Mosque_courtyard.jpg'},
  {id:'topkapi',name:'قصر طوب قابي',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'مقر السلاطين العثمانيين لأكثر من 400 عام',hours:'9:00 ص - 5:00 م',price:'650 ليرة',rating:'4.7',phone:'+90 212 512 0480',map:'https://maps.google.com/?q=Topkapi+Palace+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Topkap%C4%B1_Palace_from_Bosphorus_2.jpg/800px-Topkap%C4%B1_Palace_from_Bosphorus_2.jpg'},
  {id:'dolmabahce',name:'قصر دولمة بهشة',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'قصر عثماني فخم على البوسفور بُني عام 1856م',hours:'9:00 ص - 4:00 م',price:'750 ليرة',rating:'4.7',phone:'+90 212 236 9000',map:'https://maps.google.com/?q=Dolmabahce+Palace+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Dolmabahce_Palace_from_the_Bosphorus.jpg/800px-Dolmabahce_Palace_from_the_Bosphorus.jpg'},
  {id:'basilica_cistern',name:'صهريج البازيليكا',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'صهريج بيزنطي تحت الأرض بـ 336 عموداً رخامياً',hours:'9:00 ص - 5:30 م',price:'300 ليرة',rating:'4.7',phone:'+90 212 512 1570',map:'https://maps.google.com/?q=Basilica+Cistern+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Basilica_Cistern_2014_07.jpg/800px-Basilica_Cistern_2014_07.jpg'},
  {id:'galata_tower',name:'برج غلطة',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'برج حجري من القرن 14 بمنظر بانورامي على إسطنبول',hours:'9:00 ص - 8:00 م',price:'400 ليرة',rating:'4.6',phone:'+90 212 293 8180',map:'https://maps.google.com/?q=Galata+Tower+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'grand_bazaar',name:'البازار الكبير',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'أقدم الأسواق المغطاة في العالم، بُني عام 1455م',hours:'8:30 ص - 7:00 م',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Grand+Bazaar+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'spice_bazaar',name:'سوق البهارات',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'سوق تاريخي مليء بالبهارات والحلويات التركية',hours:'8:00 ص - 7:30 م',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Egyptian+Spice+Bazaar+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'emirgan',name:'منتزه إمير غان',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'منتزه على البوسفور يشتهر بمهرجان التوليب السنوي',hours:'7:00 ص - 10:00 م',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Emirgan+Park+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Emirgan_Park_tulips.jpg/800px-Emirgan_Park_tulips.jpg'},
  {id:'adalar',name:'جزر الأميرات',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'جزر في بحر مرمرة بعمارة عثمانية خشبية بلا سيارات',hours:'طوال اليوم',price:'تذكرة العبارة 50 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Princes+Islands+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},
  // ── مساجد إسطنبول إضافية ──
  {id:'mosque_nusretiye',name:'مسجد نصرتية',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'مسجد عثماني باروكي نادر في توبخانه على ضفاف البوسفور',hours:'طوال اليوم',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Nusretiye+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},
  {id:'mosque_arab',name:'جامع العرب',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'من أقدم المساجد في إسطنبول تاريخياً، يعود لعصر الفتوحات الإسلامية',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Arab+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},
  {id:'mosque_sokollu',name:'مسجد سوكوللو محمد باشا',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'مسجد سنان المعماري العبقري في كاديرغا بأجمل بلاط إزنيق في إسطنبول',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Sokollu+Mehmet+Pasha+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},
  {id:'mosque_zeyrek',name:'مسجد زيرك',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'كنيسة بيزنطية تحولت لمسجد في زيرك، ثاني أكبر بناء بيزنطي في المدينة',hours:'طوال اليوم',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Zeyrek+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},

  // ── قصور إسطنبول إضافية ──
  {id:'palace_ciragan',name:'قصر تشيراغان',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'قصر عثماني فخم على البوسفور تحوّل إلى فندق كمبينسكي 5 نجوم',hours:'طوال اليوم',price:'مجاني للزيارة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Ciragan+Palace+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Dolmabahce_Palace_from_the_Bosphorus.jpg/800px-Dolmabahce_Palace_from_the_Bosphorus.jpg'},
  {id:'palace_ihlamur',name:'قصر إهلامور',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'قصر عثماني أنيق وسط حديقة في نيشانتاشي من القرن 19 المذهل',hours:'9:00ص-4:00م',price:'100 ليرة',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Ihlamur+Palace+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Topkap%C4%B1_Palace_from_Bosphorus_2.jpg/800px-Topkap%C4%B1_Palace_from_Bosphorus_2.jpg'},

  // ── متاحف إسطنبول ──
  {id:'museum_turkish_islamic',name:'متحف الفنون التركية الإسلامية',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'أغنى متحف للفنون الإسلامية في العالم بسجاجيد ومخطوطات وتحف نادرة',hours:'9:00ص-7:00م',price:'200 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Turkish+Islamic+Arts+Museum+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Basilica_Cistern_2014_07.jpg/800px-Basilica_Cistern_2014_07.jpg'},
  {id:'museum_istanbul_archaeology',name:'متحف إسطنبول الأثري',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'من أكبر متاحف العالم بـ 1 مليون قطعة أثرية من حضارات الشرق الأوسط',hours:'9:00ص-7:00م',price:'200 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Istanbul+Archaeology+Museum',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Basilica_Cistern_2014_07.jpg/800px-Basilica_Cistern_2014_07.jpg'},
  {id:'museum_pera',name:'متحف بيرا',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'متحف فني حديث في بيوغلو بأعمال فنية أوروبية وعثمانية رائعة',hours:'10:00ص-7:00م',price:'200 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Pera+Museum+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'museum_miniaturk',name:'مينياتورك',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'حديقة مصغرات أبرز معالم تركيا بمقياس 1:25، تجربة فريدة للعائلات',hours:'9:00ص-7:00م',price:'150 ليرة',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Miniaturk+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Basilica_Cistern_2014_07.jpg/800px-Basilica_Cistern_2014_07.jpg'},
  {id:'museum_rahmi_koc',name:'متحف رحمي كوتش',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'متحف الصناعة والتكنولوجيا في حسن باشا بسفن وسيارات وطائرات أثرية',hours:'10:00ص-5:00م',price:'150 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Rahmi+Koc+Museum+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Basilica_Cistern_2014_07.jpg/800px-Basilica_Cistern_2014_07.jpg'},
  {id:'museum_sakip_sabanci',name:'متحف صابانجي',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'متحف الخط والفنون الإسلامية في إمرغان بإطلالة بديعة على البوسفور',hours:'10:00ص-6:00م',price:'200 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Sakip+Sabanci+Museum+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},

  // ── أحياء وشوارع مشهورة ──
  {id:'district_beyoglu',name:'حي بيوغلو وشارع الاستقلال',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'أشهر شوارع إسطنبول الحديثة بمحلاته وكافيهاته ومطاعمه وحياته الليلية',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Istiklal+Avenue+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'district_karakoy',name:'حي كاراكوي',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'حي عصري على القرن الذهبي بمقاهٍ تريندية ومطاعم وغاليريهات فنية',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Karakoy+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'district_kadikoy',name:'حي كاديكوي',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'أكثر أحياء الجانب الآسيوي حيوية بأسواقه وكافيهاته وأسواق الكتب',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Kadikoy+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},
  {id:'district_balat',name:'حي بالات',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'حي تاريخي ملون بمبانيه العثمانية الملونة، من أكثر أحياء إسطنبول تصويراً',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Balat+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'district_uskudar',name:'حي أسكودار',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'الجانب الآسيوي العريق بكورنيشه الجميل وإطلالاته الساحرة على البوسفور',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Uskudar+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},

  // ── شواطئ وبحيرات ──
  {id:'beach_florya',name:'شاطئ فلوريا',cityId:'istanbul',city:'إسطنبول',cat:'🌊',desc:'شاطئ بحر مرمرة في الجانب الأوروبي مع منتزه جميل وأجواء عائلية',hours:'طوال اليوم',price:'مجاني',rating:'4.4',phone:'',map:'https://maps.google.com/?q=Florya+Beach+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},
  {id:'beach_sile',name:'شاطئ شيلا',cityId:'istanbul',city:'إسطنبول',cat:'🌊',desc:'أجمل شواطئ البحر الأسود قرب إسطنبول برماله الذهبية ومياهه الزرقاء',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Sile+Beach+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},
  {id:'lake_kucukcekmece',name:'بحيرة كوجوك تشكمجه',cityId:'istanbul',city:'إسطنبول',cat:'🌊',desc:'بحيرة هادئة على الجانب الأوروبي محاطة بالمقاهي والمطاعم',hours:'طوال اليوم',price:'مجاني',rating:'4.4',phone:'',map:'https://maps.google.com/?q=Kucukcekmece+Lake+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Emirgan_Park_tulips.jpg/800px-Emirgan_Park_tulips.jpg'},

  // ── مطاعم إضافية ──
  {id:'rest_mikla_food',name:'مطعم ميكلا للطعام',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'مطعم راقٍ بإطلالة بانورامية على البوسفور، مأكولات تركية عصرية فاخرة',hours:'7:00م-12:00ص',price:'800-1500 ليرة',rating:'4.9',phone:'+90 212 293 5656',map:'https://maps.google.com/?q=Mikla+Restaurant+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'rest_huqqa',name:'مطعم هوكا بيبيك',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'مطعم راقٍ في بيبيك بإطلالة بانورامية مذهلة على البوسفور',hours:'9:00ص-12:00ص',price:'400-900 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Huqqa+Restaurant+Bebek+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Rumelihisari.jpg/800px-Rumelihisari.jpg'},
  {id:'rest_kababci',name:'كبابجي أوستا',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'كباب تركي أصيل بالفحم في الفاتح، من أشهر مطاعم الكباب الشعبية',hours:'10:00ص-11:00م',price:'150-300 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Kababci+Istanbul+Fatih',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'rest_adalar_fish',name:'مطاعم سمك الجزر',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'مطاعم الأسماك الطازجة في جزر الأميرات بأجواء بحرية رائعة',hours:'10:00ص-10:00م',price:'200-500 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Fish+Restaurant+Buyukada+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},
  {id:'rest_simit_sarayi',name:'سيميت سراي',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'سلسلة الخبز التركي الشهيرة لوجبة الفطور بأسعار شعبية في كل مكان',hours:'7:00ص-11:00م',price:'50-150 ليرة',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Simit+Sarayi+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},

  // ── حلويات إضافية ──
  {id:'sweet_bolulu',name:'بولولو حسن أوستا',cityId:'istanbul',city:'إسطنبول',cat:'🍰',desc:'أشهر محل حلويات الحليب في إسطنبول، كازانديبي وسوتلاك وآيس كريم',hours:'8:00ص-11:00م',price:'50-120 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Bolulu+Hasan+Usta+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'sweet_faruk',name:'فاروق جولوغلو',cityId:'istanbul',city:'إسطنبول',cat:'🍰',desc:'سلسلة حلويات شهيرة بكنافة وبقلاوة عالية الجودة في تقسيم',hours:'9:00ص-11:00م',price:'100-250 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Faruk+Gulluoglu+Taksim+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},

  // ── كافيهات إطلالات إضافية ──
  {id:'cafe_uskudar_bosphorus',name:'كافيهات كورنيش أسكودار',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'كافيهات أسكودار الشهيرة بإطلالة مباشرة على البوسفور وبرج العذراء',hours:'8:00ص-12:00ص',price:'100-250 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Uskudar+Bosphorus+Cafe+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/K%C4%B1z_Kulesi_-_panoramio.jpg/800px-K%C4%B1z_Kulesi_-_panoramio.jpg'},
  {id:'cafe_rumeli_hisari',name:'كافيه روملي حصار',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'كافيه بجوار القلعة التاريخية بإطلالة ساحرة على أضيق نقطة في البوسفور',hours:'9:00ص-11:00م',price:'100-200 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Rumeli+Hisari+Cafe+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Rumelihisari.jpg/800px-Rumelihisari.jpg'},
  {id:'cafe_balat',name:'كافيهات بالات الملونة',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'كافيهات بوهيمية في حي بالات التاريخي الملون مع إطلالات على القرن الذهبي',hours:'9:00ص-10:00م',price:'80-200 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Balat+Cafe+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},

  // ── مولات إضافية ──
  {id:'mall_marmara',name:'مرمرة بارك',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'مول ضخم 140,000م² بـ 300 متجر في إسطنبول الأوروبية',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Marmara+Park+Mall+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'mall_venezia',name:'فينيسيا مول',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'مول فاخر بقنوات مائية وقوارب بتصميم إيطالي فريد في إسطنبول',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Viaport+Venezia+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'mall_akmerkez',name:'أكميركيز مول',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'من أكبر مولات بشكتاش، 250 متجراً بماركات الأقمشة والأزياء',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Akmerkez+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},

  // ── مناطق سياحية إضافية ──
  {id:'taksim_square',name:'ميدان تقسيم',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'أشهر ميادين إسطنبول وقلبها النابض، ملتقى السياح والحياة العصرية',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Taksim+Square+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'princes_island_buyukada',name:'جزيرة بيوكادا',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'أكبر جزر الأميرات برحلات الدراجات والعربات بلا سيارات وشوارع هادئة',hours:'طوال اليوم',price:'تذكرة العبارة 80 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Buyukada+Princes+Island+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},
  {id:'istanbul_modern',name:'متحف إسطنبول للفنون الحديثة',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'أبرز متاحف الفن المعاصر في تركيا بإطلالة رائعة على البوسفور في توبهانه',hours:'10:00ص-6:00م',price:'200 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Istanbul+Modern+Museum',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'turkuazoo',name:'تيركوازو أكواريوم',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'أكواريوم إسطنبول الضخم في فورم مول بأكثر من 10,000 كائن بحري',hours:'10:00ص-10:00م',price:'300 ليرة',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Turkuazoo+Aquarium+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Basilica_Cistern_2014_07.jpg/800px-Basilica_Cistern_2014_07.jpg'},

  // ── شواطئ أنطاليا ──
  {id:'konyaali',name:'شاطئ كونيالتي',cityId:'antalya',city:'أنطاليا',cat:'🌊',desc:'أشهر شواطئ أنطاليا، يمتد كيلومترات على البحر الأبيض المتوسط بمياه فيروزية',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Konyaalti+Beach+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'lara_beach',name:'شاطئ لارا',cityId:'antalya',city:'أنطاليا',cat:'🌊',desc:'شاطئ رملي ذهبي فاخر يضم كبرى الفنادق والمنتجعات على المتوسط',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Lara+Beach+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'cleopatra_beach',name:'شاطئ كليوباترا',cityId:'antalya',city:'أنطاليا',cat:'🌊',desc:'شاطئ ألانيا الأسطوري برماله الذهبية، ارتبط بأسطورة كليوباترا وأنطونيوس',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Cleopatra+Beach+Alanya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'cirali_beach',name:'شاطئ سيرالي',cityId:'antalya',city:'أنطاليا',cat:'🌊',desc:'شاطئ هادئ بمياه صافية في كيمير محاط بالغابات الخضراء وآثار أوليمبوس',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Cirali+Beach+Kemer+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'kaputas_beach',name:'شاطئ كابوتاش',cityId:'antalya',city:'أنطاليا',cat:'🌊',desc:'شاطئ خلاب بين جروف صخرية بمياه فيروزية ساحرة قرب كاش',hours:'9:00ص-7:30م',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Kaputas+Beach+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},

  // ── شلالات أنطاليا ──
  {id:'dudan_waterfall',name:'شلال دودان',cityId:'antalya',city:'أنطاليا',cat:'🌄',desc:'شلال مذهل يتدفق مباشرة إلى البحر الأبيض المتوسط من ارتفاع 40 متراً',hours:'8:00ص-8:00م',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Duden+Waterfall+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Pamukkale_02.jpg/800px-Pamukkale_02.jpg'},
  {id:'kursunlu_waterfall',name:'شلال كورشونلو',cityId:'antalya',city:'أنطاليا',cat:'🌄',desc:'شلال وسط حديقة طبيعية بأشجار الصنوبر، ملاذ مثالي للتنزه والاسترخاء',hours:'8:00ص-7:00م',price:'50 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Kursunlu+Waterfall+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Pamukkale_02.jpg/800px-Pamukkale_02.jpg'},
  {id:'manavgat_waterfall',name:'شلال مانافجات',cityId:'antalya',city:'أنطاليا',cat:'🌄',desc:'شلال عريض مشهور يقع 72 كم من أنطاليا، من أجمل وجهات الطبيعة',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Manavgat+Waterfall+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Pamukkale_02.jpg/800px-Pamukkale_02.jpg'},

  // ── طبيعة وجبال ──
  {id:'pamukkale',name:'باموك كاله',cityId:'antalya',city:'أنطاليا',cat:'🌄',desc:'تشكيلات كلسية بيضاء ساحرة مع برك حرارية طبيعية دافئة',hours:'6:00ص-9:00م',price:'300 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Pamukkale+Turkey',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Pamukkale_02.jpg/800px-Pamukkale_02.jpg'},
  {id:'koprulu_canyon',name:'وادي كوبرولو',cityId:'antalya',city:'أنطاليا',cat:'🌄',desc:'وادٍ خلاب بنهر يصلح للرافتينغ وسط الجبال الخضراء، مغامرة لا تُنسى',hours:'8:00ص-6:00م',price:'200-400 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Koprulu+Canyon+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Pamukkale_02.jpg/800px-Pamukkale_02.jpg'},
  {id:'taurus_mountains',name:'جبال طوروس',cityId:'antalya',city:'أنطاليا',cat:'🌄',desc:'سلسلة جبال بديعة تطوّق أنطاليا بالثلوج والغابات والمناظر الخلابة',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Taurus+Mountains+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Pamukkale_02.jpg/800px-Pamukkale_02.jpg'},
  {id:'saklikent_gorge',name:'وادي ساكليكنت',cityId:'antalya',city:'أنطاليا',cat:'🌄',desc:'وادٍ عميق بمياه باردة تخترق الصخور بين فتحية وأنطاليا، تجربة فريدة',hours:'8:00ص-7:00م',price:'100 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Saklikent+Gorge+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Pamukkale_02.jpg/800px-Pamukkale_02.jpg'},

  // ── معالم تاريخية ──
  {id:'hadrians_gate',name:'بوابة هادريان',cityId:'antalya',city:'أنطاليا',cat:'🏛️',desc:'بوابة رومانية أثرية من ثلاثة أقواس ضخمة بُنيت 130م، رمز أنطاليا التاريخي',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Hadrians+Gate+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Hadrianus_Gate_Antalya.jpg/800px-Hadrianus_Gate_Antalya.jpg'},
  {id:'kalecik_old_town',name:'البلدة القديمة كاليتشي',cityId:'antalya',city:'أنطاليا',cat:'🏛️',desc:'حي تاريخي بأزقة مرصوفة ومنازل عثمانية وميناء قديم ساحر',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Kaleici+Old+Town+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Hadrianus_Gate_Antalya.jpg/800px-Hadrianus_Gate_Antalya.jpg'},
  {id:'antalya_museum',name:'متحف أنطاليا الأثري',cityId:'antalya',city:'أنطاليا',cat:'🏛️',desc:'من أغنى متاحف تركيا بالآثار الرومانية واليونانية والبيزنطية النادرة',hours:'9:00ص-7:00م',price:'200 ليرة',rating:'4.7',phone:'+90 242 238 5688',map:'https://maps.google.com/?q=Antalya+Archaeological+Museum',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Hadrianus_Gate_Antalya.jpg/800px-Hadrianus_Gate_Antalya.jpg'},
  {id:'yivli_minaret',name:'مسجد يفلي منارة',cityId:'antalya',city:'أنطاليا',cat:'🕌',desc:'مئذنة سلجوقية مزدانة من القرن 13 بارتفاع 40م، رمز أنطاليا الإسلامي',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Yivli+Minaret+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Hadrianus_Gate_Antalya.jpg/800px-Hadrianus_Gate_Antalya.jpg'},
  {id:'alanya_castle',name:'قلعة ألانيا',cityId:'antalya',city:'أنطاليا',cat:'🏰',desc:'قلعة سلجوقية شامخة على قمة صخرية تطل على شواطئ ألانيا من ارتفاع 250م',hours:'8:00ص-7:00م',price:'150 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Alanya+Castle+Turkey',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Alanya_Castle.jpg/800px-Alanya_Castle.jpg'},
  {id:'red_tower_alanya',name:'البرج الأحمر ألانيا',cityId:'antalya',city:'أنطاليا',cat:'🏰',desc:'برج سلجوقي أحمر من القرن 13 على الشاطئ، أيقونة ألانيا الأثرية',hours:'9:00ص-6:00م',price:'100 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Red+Tower+Alanya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Alanya_Castle.jpg/800px-Alanya_Castle.jpg'},
  {id:'aspendos',name:'مسرح أسبندوس',cityId:'antalya',city:'أنطاليا',cat:'🏛️',desc:'أروع مسرح روماني محفوظ في العالم، بُني عام 155م ويستوعب 15000 شخص',hours:'9:00ص-7:00م',price:'200 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Aspendos+Theatre+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Aspendos_Theatre.jpg/800px-Aspendos_Theatre.jpg'},
  {id:'perge',name:'مدينة بيرجه الأثرية',cityId:'antalya',city:'أنطاليا',cat:'🏛️',desc:'مدينة هيلينية رومانية بأعمدة ضخمة وبوابات وملعب أثري رائع',hours:'8:00ص-7:00م',price:'200 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Perge+Ancient+City+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Aspendos_Theatre.jpg/800px-Aspendos_Theatre.jpg'},
  {id:'termessos',name:'مدينة تيرميسوس الأثرية',cityId:'antalya',city:'أنطاليا',cat:'🏛️',desc:'مدينة أثرية غامضة على قمة جبل طوروس لم يفتحها الإسكندر الأكبر',hours:'8:00ص-5:00م',price:'100 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Termessos+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Aspendos_Theatre.jpg/800px-Aspendos_Theatre.jpg'},

  // ── مغامرات وترفيه ──
  {id:'land_of_legends',name:'أرض الأساطير',cityId:'antalya',city:'أنطاليا',cat:'🎈',desc:'أضخم مدينة ترفيه في تركيا بمدينة مائية وفندق 5 نجوم على 639000م²',hours:'10:00ص-11:00م',price:'500-900 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Land+of+Legends+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'antalya_aquarium',name:'أكواريوم أنطاليا',cityId:'antalya',city:'أنطاليا',cat:'🎈',desc:'من أكبر أكواريومات العالم بنفق زجاجي 131م وآلاف المخلوقات البحرية',hours:'10:00ص-10:00م',price:'350-450 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Antalya+Aquarium',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'olympos_teleferik',name:'تلفريك أوليمبوس',cityId:'antalya',city:'أنطاليا',cat:'🎈',desc:'تلفريك كيمير يصعد لارتفاع 1706م بإطلالة خيالية على المتوسط والجبال',hours:'9:00ص-10:00م',price:'300-400 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Olympos+Teleferik+Kemer+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'alanya_teleferik',name:'تلفريك ألانيا',cityId:'antalya',city:'أنطاليا',cat:'🎈',desc:'تلفريك ألانيا على ارتفاع 900م بإطلالة بانورامية على القلعة والشواطئ',hours:'9:00ص-9:00م',price:'200-300 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Alanya+Teleferik',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'rafting_koprulu',name:'رافتينغ وادي كوبرولو',cityId:'antalya',city:'أنطاليا',cat:'🎈',desc:'أشهر رياضة مائية في تركيا، تجديف بين الجبال في نهر كوبرولو المتدفق',hours:'8:00ص-5:00م',price:'350-500 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Koprulu+Canyon+Rafting+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Pamukkale_02.jpg/800px-Pamukkale_02.jpg'},
  {id:'damlatas_cave',name:'كهف داملاتاش',cityId:'antalya',city:'أنطاليا',cat:'🎈',desc:'كهف ألانيا الشهير بقطراته المتجمدة وهوائه المعالج لأمراض الجهاز التنفسي',hours:'9:00ص-5:00م',price:'100 ليرة',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Damlatas+Cave+Alanya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'dinopark',name:'دينو بارك',cityId:'antalya',city:'أنطاليا',cat:'🎈',desc:'حديقة الديناصورات المتحركة بمجسمات ضخمة بالحجم الطبيعي، للعائلات والأطفال',hours:'10:00ص-9:00م',price:'200-300 ليرة',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Dinopark+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},

  // ── منتزهات وحدائق ──
  {id:'ataturk_park_antalya',name:'حديقة أتاتورك',cityId:'antalya',city:'أنطاليا',cat:'🌿',desc:'حديقة مطلة على البحر الأبيض المتوسط في قلب أنطاليا، مكان هدوء ونزهة',hours:'طوال اليوم',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Ataturk+Park+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'karaalioglu_park',name:'منتزه كاراعلي أوغلو',cityId:'antalya',city:'أنطاليا',cat:'🌿',desc:'منتزه تاريخي على الأسوار الرومانية بإطلالة مدهشة على البحر وجبال طوروس',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Karaalioglu+Park+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'antalya_zoo',name:'حديقة حيوانات أنطاليا',cityId:'antalya',city:'أنطاليا',cat:'🌿',desc:'800 حيوان من 80 نوع مع بحيرات اصطناعية ومنزل زواحف وطيور',hours:'9:00ص-6:00م',price:'150 ليرة',rating:'4.4',phone:'',map:'https://maps.google.com/?q=Antalya+Zoo',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},

  // ── مولات وأسواق ──
  {id:'mall_terrapark',name:'مول تيرا سيتي',cityId:'antalya',city:'أنطاليا',cat:'🛍️',desc:'أكبر مولات أنطاليا بأكثر من 250 متجراً وسينما ومطاعم متنوعة',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=TerraCity+Mall+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'mall_mark',name:'مول مارك أنطاليا',cityId:'antalya',city:'أنطاليا',cat:'🛍️',desc:'مول شعبي في وسط أنطاليا بمحلات متنوعة وأسعار مناسبة',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.4',phone:'',map:'https://maps.google.com/?q=Mark+Antalya+Mall',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'market_antalya_bazaar',name:'بازار أنطاليا الشعبي',cityId:'antalya',city:'أنطاليا',cat:'🛍️',desc:'سوق شعبي تقليدي بالبهارات والتوابل والمشغولات اليدوية التركية',hours:'8:00ص-8:00م',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Antalya+Bazaar',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'old_marina',name:'الميناء القديم',cityId:'antalya',city:'أنطاليا',cat:'🛍️',desc:'ميناء أنطاليا التاريخي بمطاعمه وكافيهاته ومحلاته على الشاطئ الساحر',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Old+Marina+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Hadrianus_Gate_Antalya.jpg/800px-Hadrianus_Gate_Antalya.jpg'},

  // ── مطاعم ──
  {id:'rest_antalya_liman',name:'مطاعم الميناء القديم',cityId:'antalya',city:'أنطاليا',cat:'🍽️',desc:'مطاعم السمك الطازج في الميناء القديم بأجواء بحرية رومانسية رائعة',hours:'12:00م-12:00ص',price:'300-700 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Old+Marina+Restaurants+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Hadrianus_Gate_Antalya.jpg/800px-Hadrianus_Gate_Antalya.jpg'},
  {id:'rest_hasanaga',name:'مطعم حسن أغا',cityId:'antalya',city:'أنطاليا',cat:'🍽️',desc:'مطعم شعبي أصيل في كاليتشي بكباب وأطباق أنطاليا التقليدية الأصيلة',hours:'11:00ص-11:00م',price:'150-350 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Hasanaga+Restaurant+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Hadrianus_Gate_Antalya.jpg/800px-Hadrianus_Gate_Antalya.jpg'},

  // ── إطلالات ──
  {id:'view_antalya_cliff',name:'إطلالة جروف أنطاليا',cityId:'antalya',city:'أنطاليا',cat:'🌅',desc:'إطلالة بانورامية ساحرة من الجروف الصخرية فوق شاطئ كونيالتي',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Antalya+Cliff+View',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'view_olympos_summit',name:'قمة تلفريك أوليمبوس',cityId:'antalya',city:'أنطاليا',cat:'🌅',desc:'إطلالة 360° من أعلى نقطة في كيمير على البحر والجبال معاً',hours:'9:00ص-9:00م',price:'300-400 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Olympos+Cable+Car+Summit+Kemer',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Konyaalt%C4%B1_Beach.jpg/800px-Konyaalt%C4%B1_Beach.jpg'},
  {id:'view_marina_sunset',name:'غروب الميناء القديم',cityId:'antalya',city:'أنطاليا',cat:'🌅',desc:'أجمل غروب شمس في أنطاليا من كافيهات الميناء القديم الساحلية',hours:'5:00م-12:00ص',price:'مجاني للمشي',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Old+Harbour+Antalya',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Hadrianus_Gate_Antalya.jpg/800px-Hadrianus_Gate_Antalya.jpg'},
  // ── معالم تاريخية وأديرة طرابزون ──
  {id:'sumela',name:'دير سوميلا',cityId:'trabzon',city:'طرابزون',cat:'⛪',desc:'دير بيزنطي مذهل منحوت في الصخر عام 386م على ارتفاع 1200م، أيقونة الشمال التركي',hours:'9:00ص-5:00م',price:'200 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Sumela+Monastery+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'hagia_sophia_trabzon',name:'متحف آيا صوفيا طرابزون',cityId:'trabzon',city:'طرابزون',cat:'🕌',desc:'كنيسة بيزنطية من القرن 13 تحولت إلى مسجد، تحتوي على لوحات جدارية نادرة',hours:'9:00ص-7:00م',price:'100 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Hagia+Sophia+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'ataturk_palace_trabzon',name:'قصر أتاتورك طرابزون',cityId:'trabzon',city:'طرابزون',cat:'🏰',desc:'قصر أبيض أنيق بُني 1890م يضم أثاثاً تاريخياً وصوراً عسكرية نادرة لأتاتورك',hours:'9:00ص-5:00م',price:'100 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Ataturk+Palace+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'trabzon_castle',name:'قلعة طرابزون التاريخية',cityId:'trabzon',city:'طرابزون',cat:'🏰',desc:'قلعة تاريخية عريقة بطرازها المعماري المذهل تطل على المدينة والبحر الأسود',hours:'9:00ص-5:00م',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Trabzon+Castle',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'iskender_pasha_mosque',name:'مسجد إسكندر باشا',cityId:'trabzon',city:'طرابزون',cat:'🕌',desc:'مسجد تاريخي عثماني في ميدان المدينة القديمة، من أبرز معالم طرابزون الإسلامية',hours:'طوال اليوم',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Iskender+Pasha+Mosque+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'trabzon_museum',name:'متحف طرابزون',cityId:'trabzon',city:'طرابزون',cat:'🏛️',desc:'يحتوي على مخطوطات إسلامية ومسيحية نادرة وآيات قرآنية بالخط العثماني القديم',hours:'9:00ص-5:00م',price:'50 ليرة',rating:'4.4',phone:'',map:'https://maps.google.com/?q=Trabzon+Museum',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── بحيرات طبيعية ──
  {id:'uzungol',name:'بحيرة أوزنجول',cityId:'trabzon',city:'طرابزون',cat:'🌿',desc:'بحيرة ساحرة بين الجبال والغيوم على بُعد 96 كم من طرابزون، جنة الشمال التركي',hours:'طوال اليوم',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Uzungol+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'sera_lake',name:'بحيرة سيراجول',cityId:'trabzon',city:'طرابزون',cat:'🌿',desc:'بحيرة طبيعية هادئة على بُعد 25 كم، بها قوارب وقهاوي ونشاطات عائلية ممتعة',hours:'8:00ص-9:00م',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Seragol+Lake+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},

  // ── مرتفعات وطبيعة ──
  {id:'sultan_murat_highlands',name:'مرتفعات سلطان مراد',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'مرتفعات خلابة بمروج خضراء والسحاب تحت قدميك، تخييم وركوب خيل وشلالات',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Sultan+Murat+Yaylasi+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'haydarnabi_plateau',name:'مرتفعات حيدر نبي',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'هضبة على ارتفاع 1700م على بُعد 50 كم، بأجواء باردة وإطلالات جبلية ساحرة',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Haydarnabi+Plateau+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'ayder_highlands',name:'مرتفعات آيدر',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'مرتفعات ريزا الشهيرة بينابيعها الحارة وشلالاتها وطبيعتها الخضراء الفاتنة',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Ayder+Plateau+Rize+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'boztepe_hill',name:'تلة بوزتبه',cityId:'trabzon',city:'طرابزون',cat:'🌅',desc:'أشهر إطلالة في طرابزون على المدينة والبحر الأسود، مقاهي شاي وشيشة بمناظر خيالية',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Boztepe+Hill+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'rize_tea_gardens',name:'حدائق الشاي ريزا',cityId:'trabzon',city:'طرابزون',cat:'🌿',desc:'مزارع الشاي الخضراء المتدرجة في ريزا القريبة، مشهد ريفي ساحر لا يُنسى',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Rize+Tea+Gardens',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},

  // ── كهوف ومغامرات ──
  {id:'chal_cave',name:'مغارة تشال',cityId:'trabzon',city:'طرابزون',cat:'🎈',desc:'ثاني أطول مغارة في العالم بدهاليز 8 كم، تجربة استكشاف فريدة لمحبي المغامرة',hours:'9:00ص-5:00م',price:'150 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Cal+Cave+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'karaca_cave',name:'مغارة كاراجا',cityId:'trabzon',city:'طرابزون',cat:'🎈',desc:'مغارة طبيعية جميلة في المنطقة بتشكيلات صخرية رائعة وأجواء استكشافية مميزة',hours:'9:00ص-5:00م',price:'100 ليرة',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Karaca+Cave+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── شلالات طرابزون وريزا ──
  {id:'palovit_waterfall',name:'شلال بالوفيت',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'من أجمل شلالات تركيا في حديقة كاشكار الوطنية بريزا، ينحدر بقوة من ارتفاع 15م وسط غابات كثيفة',hours:'طوال اليوم',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Palovit+Waterfall+Rize+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'bulut_waterfall',name:'شلال بولوت',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'من أطول شلالات تركيا بارتفاع 250م، تنحدر مياهه من جبال كاكار وسط غابات خضراء ساحرة',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Bulut+Waterfall+Rize+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'agaran_waterfall',name:'شلال أغاران',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'شلال ريزا الرغوي الساحر، مياهه تتدفق كالرغوة البيضاء بين مساحات خضراء هادئة',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Agaran+Waterfall+Rize',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'uzungol_waterfall',name:'شلال أوزنجول',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'شلال جميل بمحاذاة بحيرة أوزنجول الشهيرة، يضيف سحراً إضافياً للمنطقة',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Uzungol+Waterfall+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'ucaarsu_waterfall',name:'شلال أوتشارسو',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'شلال يقع على بُعد 85 كم من طرابزون محاط بغابات خضراء كثيفة، مكان مثالي للاسترخاء',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Ucaarsu+Waterfall+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'aytash_waterfall',name:'شلال أيتاش أسماسو',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'من أعلى شلالات طرابزون بارتفاع 120م في منطقة أراكلي وسط غابات كثيفة',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Aytash+Asmasu+Waterfall+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'sampa_waterfall',name:'شلال سامبا',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'شلال خيالي ينحدر من ارتفاع 100م في أكشاباط، يحد ثلاث قرى بمشهد طبيعي رائع',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Sampa+Waterfall+Akcaabat+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── بحيرات جبلية ──
  {id:'balik_golu',name:'بحيرة الأسماك',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'بحيرة جبلية هادئة على ارتفاع 1000م قرب أوزنجول، بعيدة عن الازدحام وخاصة جداً',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Balik+Golu+Lake+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'kara_gol_artvin',name:'البحيرة السوداء',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'من أجمل بحيرات الشمال التركي في أرتفين على حدود جورجيا، محاطة بالغابات مع قوارب للتنزه',hours:'طوال اليوم',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Karagol+Lake+Artvin',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},

  // ── مرتفعات وقمم جبلية ──
  {id:'pokut_plateau',name:'مرتفعات بوكوت',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'أعلى نقطة في الشمال التركي على ارتفاع 2075م، يُشرف على شلال بالوفيت وقلعة الجرس العثمانية',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Pokut+Plateau+Rize+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'kaçkar_mountains',name:'جبال كاتشار',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'سلسلة جبال ريزا الشاهقة تضم أعلى قمة في الشمال التركي، وجهة المتسلقين ومحبي الطبيعة',hours:'طوال اليوم',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Kackar+Mountains+Rize+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'hamsiköy_plateau',name:'قرية همسي كوي',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'قرية جبلية هادئة على بُعد 100 كم تشتهر بشلالاتها وجداول المياه وطبيعتها المعتدلة صيفاً',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Hamsiköy+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},

  // ── ينابيع حارة ومحميات ──
  {id:'ayder_hot_springs',name:'الينابيع الحارة آيدر',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'حمامات معدنية كبريتية طبيعية في آيدر ريزا بفوائد علاجية رائعة وسط الجبال',hours:'8:00ص-10:00م',price:'150-300 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Ayder+Hot+Springs+Rize',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'kaçkar_national_park',name:'الحديقة الوطنية كاشكار',cityId:'trabzon',city:'طرابزون',cat:'🌿',desc:'محمية طبيعية ضخمة تضم أعلى قمم الشمال التركي وشلالات وبحيرات وغابات بكر',hours:'طوال اليوم',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Kackar+National+Park+Rize',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},

  // ── مواقع أرتفين القريبة ──
  {id:'artvin_city',name:'مدينة أرتفين',cityId:'trabzon',city:'طرابزون',cat:'🌿',desc:'مدينة جبلية خلابة قرب الحدود الجورجية بطبيعة ساحرة وغابات كثيفة وأودية عميقة',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Artvin+City+Turkey',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'borçka_canyon',name:'وادي بورتشكا',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'وادٍ عميق خلاب في أرتفين مع نهر رائع وغابات معتدلة، مناسب للتخييم والتنزه',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Borcka+Canyon+Artvin',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},

  // ── جسور أثرية ──
  {id:'senyuva_bridge',name:'جسر شان يوفو',cityId:'trabzon',city:'طرابزون',cat:'🏛️',desc:'جسر حجري عثماني عمره أكثر من 100 عام فوق نهر فارتينا في ريزا، مكان ساحر للتصوير',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Senyuva+Bridge+Rize',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'zil_castle_rize',name:'قلعة زيل ريزا',cityId:'trabzon',city:'طرابزون',cat:'🏰',desc:'قلعة أثرية فوق تل بارتفاع 750م قرب نهر فارتينا، تجمع التاريخ بالطبيعة بشكل فريد',hours:'9:00ص-6:00م',price:'50 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Zil+Castle+Rize',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── شلالات ──
  {id:'trabzon_waterfall',name:'شلالات طرابزون',cityId:'trabzon',city:'طرابزون',cat:'🌄',desc:'سلسلة شلالات بديعة متناثرة في الغابات الخضراء حول المدينة',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Trabzon+Waterfalls',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── ميادين وأسواق ──
  {id:'ataturk_square_trabzon',name:'ميدان أتاتورك',cityId:'trabzon',city:'طرابزون',cat:'🏛️',desc:'قلب طرابزون النابض بفنادق ومطاعم ومقاهٍ، وسوق الشارع الطويل الشهير',hours:'طوال اليوم',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Ataturk+Square+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'trabzon_bazaar',name:'البازار الشعبي طرابزون',cityId:'trabzon',city:'طرابزون',cat:'🛍️',desc:'سوق شعبي بالمكسرات والبندق والحلقوم ومنتجات البحر الأسود التقليدية',hours:'8:00ص-8:00م',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Trabzon+Bazaar',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'jawahir_outlet_trabzon',name:'جواهر أوتليت طرابزون',cityId:'trabzon',city:'طرابزون',cat:'🛍️',desc:'من أشهر مولات طرابزون بمحلات متنوعة وأسعار مناسبة في قلب المدينة',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.4',phone:'',map:'https://maps.google.com/?q=Jawahir+Outlet+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── شاطئ وكورنيش ──
  {id:'trabzon_seafront',name:'كورنيش طرابزون',cityId:'trabzon',city:'طرابزون',cat:'🌊',desc:'الكورنيش الجميل على البحر الأسود بمطاعم ومقاهٍ وإطلالة بحرية ساحرة',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Trabzon+Seafront+Black+Sea',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── مطاعم ──
  {id:'rest_hamsi_trabzon',name:'مطاعم سمك الهمسي',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'سمك الهمسي الشهير أكلة طرابزون الأولى، مقلي أو مشوي بطرق تقليدية أصيلة',hours:'11:00ص-11:00م',price:'100-300 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Hamsi+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  // ── مطاعم مشاوي ولحوم ──
  {id:'rest_jamil_usta',name:'مطعم جميل أوستا',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'أعرق مطاعم طرابزون منذ 70 عاماً، شيش طاووق وسمك مشوي وبقلاوة منزلية مجانية',hours:'11:00ص-11:00م',price:'150-350 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Cemil+Usta+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_nihat_usta',name:'مطعم نهاد أوستا',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'من أشهر مطاعم أكشاباط بكباب عادنة وشيش لحم وريش لحم مشوي على الفحم',hours:'10:00ص-11:00م',price:'120-300 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Nihat+Usta+Restaurant+Akcaabat+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_marjan',name:'مطعم مرجان',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'مطعم شهير في أكشاباط بإطلالة على البحر الأسود، مأكولات تركية ومشاوي أصيلة',hours:'11:00ص-11:00م',price:'150-350 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Mercan+Restaurant+Akcaabat+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_akpinar',name:'مطعم أكبينار',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'مطعم مشهور في أكشاباط متخصص في اللحوم والمأكولات البحرية الطازجة',hours:'10:00ص-11:00م',price:'130-300 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Akpinar+Restaurant+Akcaabat+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_harran',name:'مطعم حران كلاس',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'في ميدان طرابزون، دجاج مشوي وكفتة وكنافة شهية، تقييمات عربية ممتازة',hours:'9:00ص-11:00م',price:'100-250 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Harran+Klas+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_sultan_palace',name:'مطعم قصر السلطان',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'أجواء فاخرة بمأكولات بحرية ومشاوي متنوعة في قلب طرابزون',hours:'12:00م-12:00ص',price:'200-500 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Sultan+Palace+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_kababjim',name:'مطعم كبابجيم',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'شيش دجاج ولحم تندور وخبز طازج، خدمة سريعة وطاقم ودود في ميدان طرابزون',hours:'10:00ص-11:00م',price:'100-250 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Kababcim+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_ihsan_hatay',name:'مطعم إحسان هاتاي',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'أطباق هاتاي الجنوبية الأصيلة في طرابزون، كباب وكنافة بالجبن لا تُنسى',hours:'10:00ص-11:00م',price:'120-280 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Ihsan+Hatay+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── مطاعم الأسماك والمأكولات البحرية ──
  {id:'rest_balik_jim',name:'مطعم باليك جيم',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'أفضل مطعم سمك في طرابزون، أسماك مشوية ومقلية بتشكيلة رائعة، بعض الكادر يتحدث العربية',hours:'11:00ص-11:00م',price:'200-500 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Balik+Jim+Fish+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_bordo_mavi',name:'مطعم بوردو مافي',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'من أفضل مطاعم المأكولات البحرية، سلمون وهامور وقريدس وطاجن وعروض متنوعة',hours:'11:00ص-11:00م',price:'200-500 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Bordo+Mavi+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_sofia_garden',name:'مطعم صوفيا جاردن',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'مطعم راقٍ بإطلالة ساحلية على البحر الأسود، مأكولات بحرية وشاورما وفطور شهي',hours:'8:00ص-12:00ص',price:'200-500 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Sofia+Garden+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── مطاعم الشواء الذاتي ──
  {id:'rest_camlik_mangal',name:'مطعم شاملك مانجال',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'تجربة الشواء الذاتي الشهيرة في طرابزون، مشاوي ومقبلات وجلسات مريحة للعائلات',hours:'11:00ص-12:00ص',price:'150-400 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Camlik+Mangal+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_sultan_mangal',name:'مطعم سلطان مانجال',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'مطعم شواء ذاتي مشهور في طرابزون بأجواء عائلية مميزة وأسعار مناسبة',hours:'11:00ص-12:00ص',price:'130-350 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Sultan+Mangal+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_cephanelik',name:'مطعم جيبهانليك',cityId:'trabzon',city:'طرابزون',cat:'🍰',desc:'مطعم ومقهى رومانسي في بناء أثري، الأفضل للعرسان بأجواء عثمانية فريدة',hours:'9:00ص-12:00ص',price:'200-500 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Cephanelik+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  // ── فطور وحلويات ──
  {id:'rest_boztepe_breakfast',name:'مطاعم فطور بوزتبه',cityId:'trabzon',city:'طرابزون',cat:'🍰',desc:'فطور تركي فاخر على تلة بوزتبه بإطلالة بانورامية لا تُنسى على طرابزون والبحر',hours:'7:00ص-12:00م',price:'150-300 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Boztepe+Breakfast+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'rest_nusret_trabzon',name:'مطعم نصرت طرابزون',cityId:'trabzon',city:'طرابزون',cat:'🍽️',desc:'فرع نصرت العالمي في طرابزون، ستيك فاخر وأطباق لحم مشوية راقية',hours:'12:00م-12:00ص',price:'400-900 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Nusret+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},
  {id:'rest_chardaq',name:'مطعم تشارداك',cityId:'trabzon',city:'طرابزون',cat:'🍰',desc:'أفضل مطعم معجنات وفطائر اللحم والجبنة الدسمة في طرابزون',hours:'8:00ص-10:00م',price:'80-200 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Cardak+Restaurant+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Sumela_Monastery_2.jpg/800px-Sumela_Monastery_2.jpg'},

  {id:'rest_uzungol_cafe',name:'كافيهات أوزنجول',cityId:'trabzon',city:'طرابزون',cat:'🍰',desc:'كافيهات وأكواخ خشبية على ضفاف بحيرة أوزنجول بأجواء رومانسية ساحرة',hours:'8:00ص-11:00م',price:'100-250 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Uzungol+Cafe+Restaurant',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},

  // ── إطلالات ──
  {id:'view_boztepe_night',name:'إطلالة بوزتبه الليلية',cityId:'trabzon',city:'طرابزون',cat:'🌅',desc:'أجمل منظر ليلي في الشمال التركي لطرابزون المضاءة وأمواج البحر الأسود',hours:'طوال اليوم',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Boztepe+Night+View+Trabzon',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'view_uzungol_sunrise',name:'شروق الشمس على أوزنجول',cityId:'trabzon',city:'طرابزون',cat:'🌅',desc:'أجمل شروق شمس في تركيا وسط ضباب الجبال يعكس أشعته على مياه البحيرة',hours:'طوال اليوم',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Uzungol+Sunrise+View',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Uzungol.jpg/800px-Uzungol.jpg'},
  {id:'r_hamdi',name:'مطعم حمدي',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'كباب تركي أصيل مع إطلالة على القرن الذهبي منذ 1969م',hours:'12:00 م - 11:30 م',price:'300-700 ليرة',rating:'4.7',phone:'+90 212 528 0390',map:'https://maps.google.com/?q=Hamdi+Restaurant+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'sweet_hafiz',name:'حافظ مصطفى 1864',cityId:'istanbul',city:'إسطنبول',cat:'🍰',desc:'أقدم وأشهر محل حلويات في إسطنبول منذ 1864، بقلاوة وحلقوم',hours:'8:00ص-12:00ص',price:'100-300 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Hafiz+Mustafa+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'hist_bosphorus',name:'مضيق البوسفور',cityId:'istanbul',city:'إسطنبول',cat:'🌊',desc:'المضيق الفريد الذي يقسم إسطنبول بين قارتين، رحلات بحرية رائعة',hours:'طوال اليوم',price:'50-200 ليرة للرحلة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Bosphorus+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},
  {id:'view_camlica',name:'تل تشامليجا',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'أعلى نقطة في إسطنبول بمنظر بانورامي على البوسفور والقارتين',hours:'9:00ص-11:00م',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Camlica+Hill+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/B%C3%BCy%C3%BCk_%C3%87aml%C4%B1ca_hill.jpg/800px-B%C3%BCy%C3%BCk_%C3%87aml%C4%B1ca_hill.jpg'},
  {id:'castle_rumeli',name:'قلعة روملي حصار',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'بنيت في 4 أشهر بأمر الفاتح تمهيداً لفتح القسطنطينية',hours:'9:00ص-5:00م',price:'150 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Rumeli+Hisari+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Rumelihisari.jpg/800px-Rumelihisari.jpg'},
  {id:'mall_jawahir',name:'جواهر مول',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'أشهر مولات إسطنبول للعرب، 280 متجر على 6 طوابق في شيشلي',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Cevahir+Mall+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Cevahir_AVM.jpg/800px-Cevahir_AVM.jpg'},
  {id:'park_belgrade',name:'غابات بلغراد',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'أشهر غابات إسطنبول للتنزه والسفاري بين المساحات الخضراء الواسعة',hours:'8:00ص-9:00م',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Belgrade+Forest+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Emirgan_Park_tulips.jpg/800px-Emirgan_Park_tulips.jpg'},
  {id:'hist_virgin_tower',name:'برج العذراء',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'برج أسطوري وسط البوسفور بين القارتين بتاريخ يمتد 2500 عام',hours:'9:00ص-7:00م',price:'200 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Maiden+Tower+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/K%C4%B1z_Kulesi_-_panoramio.jpg/800px-K%C4%B1z_Kulesi_-_panoramio.jpg'},

  // ── مساجد إسطنبول الإضافية ──
  {id:'mosque_fatih',name:'جامع الفاتح',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'بناه السلطان محمد الفاتح بعد فتح القسطنطينية مباشرة عام 1463م',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Fatih+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Fatih_mosque_%281%29.jpg/800px-Fatih_mosque_%281%29.jpg'},
  {id:'mosque_yeni',name:'الجامع الجديد',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'جامع مهيب عند القرن الذهبي بجوار سوق البهارات، بُني 1663م',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Yeni+Cami+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Yeni_Cami_Mosque_by_night.jpg/800px-Yeni_Cami_Mosque_by_night.jpg'},
  {id:'mosque_rustem',name:'مسجد رستم باشا',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'جوهرة مخفية بأروع بلاط إزنيق الملون، صممه المعمار سنان',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Rustem+Pasha+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},
  {id:'mosque_camlica',name:'مسجد تشامليجا',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'أكبر مساجد تركيا على تل تشامليجا بالجانب الآسيوي، افتُتح 2019م',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Camlica+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/%C3%87aml%C4%B1ca_Camii_%28cropped%29.jpg/800px-%C3%87aml%C4%B1ca_Camii_%28cropped%29.jpg'},
  {id:'mosque_beyazit',name:'مسجد بايزيد',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'أقدم المساجد العثمانية الباقية في إسطنبول، بُني 1506م',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Beyazit+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Beyazit_mosque_front.jpg/800px-Beyazit_mosque_front.jpg'},
  {id:'mosque_mihrimah',name:'مسجد ميهريماه سلطان',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'تحفة المعمار سنان في أسكودار، يضيء بالشمس بشكل ساحر',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Mihrimah+Sultan+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Ey%C3%BCp_Sultan_Mosque_courtyard.jpg/800px-Ey%C3%BCp_Sultan_Mosque_courtyard.jpg'},
  {id:'mosque_selim',name:'مسجد سليم الأول',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'من أقدم المساجد العثمانية على الهضبة الخامسة مطلاً على القرن الذهبي',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Yavuz+Selim+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},
  {id:'ortakoy',name:'مسجد أورتاكوي',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'مسجد رخامي باروكي على ضفاف البوسفور أسفل جسر الشهداء',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Ortakoy+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Ey%C3%BCp_Sultan_Mosque_courtyard.jpg/800px-Ey%C3%BCp_Sultan_Mosque_courtyard.jpg'},
  {id:'mosque_laleli',name:'مسجد لالالي',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'مسجد باروكي أنيق من القرن الثامن عشر في قلب إسطنبول التجاري',hours:'طوال اليوم',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Laleli+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},
  {id:'mosque_kılıc',name:'مسجد قيلج علي باشا',cityId:'istanbul',city:'إسطنبول',cat:'🕌',desc:'مسجد القرن السادس عشر في توبخانه بتصميم سنان الفريد',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Kilic+Ali+Pasha+Mosque+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},

  // ── قصور إسطنبول ──
  {id:'palace_yildiz',name:'قصر يلدز',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'أشهر القصور العثمانية في بشكتاش وسط حديقة واسعة',hours:'9:00ص-5:00م',price:'150 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Yildiz+Palace+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Topkap%C4%B1_Palace_from_Bosphorus_2.jpg/800px-Topkap%C4%B1_Palace_from_Bosphorus_2.jpg'},
  {id:'palace_beylerbeyi',name:'قصر بيلربيي',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'قصر رائع في الجانب الآسيوي يجمع الطراز الشرقي والغربي',hours:'9:00ص-4:00م',price:'200 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Beylerbeyi+Palace+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Dolmabahce_Palace_from_the_Bosphorus.jpg/800px-Dolmabahce_Palace_from_the_Bosphorus.jpg'},
  {id:'palace_hidiv',name:'قصر الخديوي',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'قصر مصري أنيق بُني 1907م في بيكوز بإطلالة على البوسفور',hours:'10:00ص-6:00م',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Hidiv+Kasri+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Dolmabahce_Palace_from_the_Bosphorus.jpg/800px-Dolmabahce_Palace_from_the_Bosphorus.jpg'},
  {id:'palace_kucuksu',name:'قصر كوجوكسو',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'قصر صغير باروكي فاتن على ضفة البوسفور الآسيوية',hours:'9:00ص-4:00م',price:'100 ليرة',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Kucuksu+Palace+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Dolmabahce_Palace_from_the_Bosphorus.jpg/800px-Dolmabahce_Palace_from_the_Bosphorus.jpg'},

  // ── قلاع إسطنبول ──
  {id:'castle_anadolu',name:'قلعة أناضول حصار',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'أقدم مبنى تركي في إسطنبول بُني 1395م على الجانب الآسيوي',hours:'9:00ص-5:00م',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Anadolu+Hisari+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Rumelihisari.jpg/800px-Rumelihisari.jpg'},
  {id:'castle_yedikule',name:'قلعة يديكوله',cityId:'istanbul',city:'إسطنبول',cat:'🏰',desc:'قلعة السبع أبراج التاريخية عند أسوار القسطنطينية العريقة',hours:'9:00ص-5:00م',price:'100 ليرة',rating:'4.4',phone:'',map:'https://maps.google.com/?q=Yedikule+Fortress+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Rumelihisari.jpg/800px-Rumelihisari.jpg'},

  // ── معالم تاريخية ──
  {id:'hist_walls',name:'أسوار القسطنطينية',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'أسوار عمرها 1600 عام حمت القسطنطينية لقرون، من روائع الهندسة العسكرية',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Constantinople+Walls+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Rumelihisari.jpg/800px-Rumelihisari.jpg'},
  {id:'hist_hippodrome',name:'ميدان السباق الهيبودروم',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'ميدان بيزنطي يضم عمود الأفعى وإبرة كليوباترا التاريخيتين',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Hippodrome+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Basilica_Cistern_2014_07.jpg/800px-Basilica_Cistern_2014_07.jpg'},
  {id:'hist_galata_bridge',name:'جسر غلطة',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'جسر تاريخي فوق القرن الذهبي، رمز إسطنبول وملتقى الصيادين',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Galata+Bridge+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'hist_sultanahmet',name:'منطقة السلطان أحمد',cityId:'istanbul',city:'إسطنبول',cat:'🏛️',desc:'قلب إسطنبول التاريخي يجمع أعظم معالمها في بقعة واحدة',hours:'طوال اليوم',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Sultanahmet+Square+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg/800px-Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg'},
  {id:'hist_golden_horn',name:'القرن الذهبي',cityId:'istanbul',city:'إسطنبول',cat:'🌊',desc:'الخليج التاريخي الذي شكّل ثروة إسطنبول التجارية عبر العصور',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Golden+Horn+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'hist_bosphorus_bridge',name:'جسر البوسفور',cityId:'istanbul',city:'إسطنبول',cat:'🌊',desc:'جسر الشهداء الأشهر يربط قارتين فوق مضيق البوسفور بطول 1560م',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Bosphorus+Bridge+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},

  // ── مولات إسطنبول ──
  {id:'mall_of_istanbul',name:'مول أوف إسطنبول',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'من أكبر مولات تركيا، 350 متجراً ومدينة ألعاب ضخمة',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Mall+of+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'mall_istinye',name:'إستينيا بارك',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'من أفخم مجمعات التسوق في إسطنبول، 300 متجر بماركات عالمية',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Istinye+Park+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'mall_zorlu',name:'زورلو سنتر',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'مول 5 نجوم في بشكتاش بأرقى الماركات العالمية',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Zorlu+Center+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'mall_emaar',name:'إعمار مول',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'من أكبر مولات تركيا، افتُتح 2017 في أسكودار بتصميم فاخر',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Emaar+Square+Mall+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'market_nisantasi',name:'شارع نيشانتاشي',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'أرقى شوارع التسوق في إسطنبول بأفخم الماركات العالمية',hours:'9:00ص-10:00م',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Nisantasi+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'market_mahmutpasa',name:'سوق محمود باشا',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'سوق شعبي للملابس والأقمشة بأسعار رخيصة في الفاتح',hours:'8:00ص-7:00م',price:'مجاني',rating:'4.4',phone:'',map:'https://maps.google.com/?q=Mahmutpasa+Bazaar+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'market_laleli',name:'سوق لالالي',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'سوق الجملة الأشهر للملابس والأقمشة بأسعار الجملة',hours:'8:00ص-7:00م',price:'مجاني',rating:'4.3',phone:'',map:'https://maps.google.com/?q=Laleli+Market+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'market_arasta',name:'سوق أراستا',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'سوق المشغولات اليدوية خلف المسجد الأزرق بالسلطان أحمد',hours:'9:00ص-6:00م',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Arasta+Bazaar+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'market_bagdat',name:'شارع بغداد',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'أشهر شوارع التسوق في الجانب الآسيوي بمحلات راقية',hours:'9:00ص-10:00م',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Bagdat+Avenue+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'mall_212',name:'مول 212 أوت ليت',cityId:'istanbul',city:'إسطنبول',cat:'🛍️',desc:'أرخص مولات إسطنبول، 175 متجراً بأسعار مخفضة في باجلار',hours:'10:00ص-10:00م',price:'مجاني',rating:'4.4',phone:'',map:'https://maps.google.com/?q=212+Istanbul+Power+Outlet',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},

  // ── منتزهات وحدائق ──
  {id:'park_gulhane',name:'حديقة جولهانه',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'حديقة تاريخية بجوار قصر طوب قابي مع إطلالة رائعة على البوسفور',hours:'طوال اليوم',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Gulhane+Park+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Emirgan_Park_tulips.jpg/800px-Emirgan_Park_tulips.jpg'},
  {id:'park_belgrade',name:'غابات بلغراد',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'أشهر غابات إسطنبول للتنزه بين المساحات الخضراء الواسعة',hours:'8:00ص-9:00م',price:'مجاني',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Belgrade+Forest+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Emirgan_Park_tulips.jpg/800px-Emirgan_Park_tulips.jpg'},
  {id:'park_camlica',name:'تل تشامليجا',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'أعلى نقطة في إسطنبول بمنظر بانورامي على البوسفور والقارتين',hours:'9:00ص-11:00م',price:'مجاني',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Camlica+Hill+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/B%C3%BCy%C3%BCk_%C3%87aml%C4%B1ca_hill.jpg/800px-B%C3%BCy%C3%BCk_%C3%87aml%C4%B1ca_hill.jpg'},
  {id:'park_polonezkoy',name:'قرية بولونيزكوي',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'قرية بولندية تاريخية في غابة خضراء شمال شرق إسطنبول',hours:'طوال اليوم',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Polonezkoy+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Emirgan_Park_tulips.jpg/800px-Emirgan_Park_tulips.jpg'},
  {id:'park_buyukcekmece',name:'بحيرة بيوك تشكمجه',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'بحيرة طبيعية ساحرة على الطرف الأوروبي مع مناظر خلابة',hours:'طوال اليوم',price:'مجاني',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Buyukcekmece+Lake+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Emirgan_Park_tulips.jpg/800px-Emirgan_Park_tulips.jpg'},
  {id:'park_maçka',name:'منتزه ماتشكا',cityId:'istanbul',city:'إسطنبول',cat:'🌿',desc:'منتزه شعبي في بشكتاش مع تلفريك ومسارات للتنزه',hours:'7:00ص-10:00م',price:'مجاني',rating:'4.5',phone:'',map:'https://maps.google.com/?q=Macka+Park+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Emirgan_Park_tulips.jpg/800px-Emirgan_Park_tulips.jpg'},

  // ── مطاعم شعبية مشهورة ──
  {id:'rest_nusret',name:'نصرت ستيك هاوس',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'مطعم الشيف نصرت الشهير عالمياً للحوم الفاخرة',hours:'12:00م-12:00ص',price:'600-1200 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Nusr-Et+Steakhouse+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'rest_sultanahmet_kofteci',name:'كفتجي السلطان أحمد',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'أشهر مطعم كفتة شعبي في قلب السلطان أحمد، بساطة وأصالة',hours:'11:00ص-10:00م',price:'100-200 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Sultanahmet+Koftecisi+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg/800px-Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg'},
  {id:'rest_balik_ekmek',name:'سندويش السمك أمينونو',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'تجربة شعبية لا تُنسى، سمك مشوي طازج في خبز على شاطئ القرن الذهبي',hours:'8:00ص-12:00ص',price:'50-80 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Balik+Ekmek+Eminonu+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'rest_durumcu_emmi',name:'دورومجو إمي',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'أشهر محل دوروم شعبي في بيوغلو، طابور دائم حتى الفجر',hours:'12:00م-3:00ص',price:'80-150 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Durumcu+Emmi+Beyoglu+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'rest_medine',name:'مطعم المدينة',cityId:'istanbul',city:'إسطنبول',cat:'🍽️',desc:'من أشهر مطاعم تقسيم بكباب وخاروف محشي على أنغام الموسيقى',hours:'12:00م-12:00ص',price:'300-700 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Al+Madina+Restaurant+Taksim+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},

  // ── حلويات ──
  {id:'sweet_karakoy',name:'كاراكوي جولوغلو',cityId:'istanbul',city:'إسطنبول',cat:'🍰',desc:'أشهر محل بقلاوة منذ 1871، بقلاوة فستق وجوز بالطريقة العثمانية',hours:'8:00ص-10:00م',price:'100-250 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Karakoy+Gulluoglu+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'sweet_saray',name:'سراي مهلبيجيسي',cityId:'istanbul',city:'إسطنبول',cat:'🍰',desc:'محل حلويات الحليب التاريخي منذ 1935، مهلبية وسوتلاك وكازانديبي',hours:'8:00ص-11:00م',price:'60-150 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Saray+Muhallebicisi+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'sweet_haci_bekir',name:'حاجي بكير أفندي',cityId:'istanbul',city:'إسطنبول',cat:'🍰',desc:'أقدم محل لوكوم في العالم منذ 1777، لوكوم بنكهات لا تُعد',hours:'9:00ص-9:00م',price:'80-200 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Haci+Bekir+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg/800px-Grand_Bazaar%2C_Istanbul%2C_Turkey_%2848022551056%29.jpg'},
  {id:'sweet_kunefe',name:'كنافة العاصي هاتاي',cityId:'istanbul',city:'إسطنبول',cat:'🍰',desc:'أشهر كنافة في إسطنبول بالجبن الطازج منذ 1960، فروع في كل المدينة',hours:'10:00ص-12:00ص',price:'80-150 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Asi+Hatay+Kunefe+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},
  {id:'sweet_koska',name:'كوسكا للحلويات',cityId:'istanbul',city:'إسطنبول',cat:'🍰',desc:'علامة تجارية عريقة، 36 نوعاً من اللوكوم وحلاوة الطحينية الأشهر',hours:'9:00ص-9:00م',price:'80-200 ليرة',rating:'4.6',phone:'',map:'https://maps.google.com/?q=Koska+Helvacisi+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Spice_bazaar_istanbul.jpg/800px-Spice_bazaar_istanbul.jpg'},

  // ── إطلالات وكافيهات البوسفور ──
  {id:'view_camlica_tower',name:'برج تشامليجا',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'أطول برج في تركيا ارتفاعه 369م بمطعم ومنصة مشاهدة 360°',hours:'10:00ص-10:00م',price:'350 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Camlica+Tower+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/%C3%87aml%C4%B1ca_Camii_%28cropped%29.jpg/800px-%C3%87aml%C4%B1ca_Camii_%28cropped%29.jpg'},
  {id:'view_mikla',name:'مطعم ميكلا',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'مطعم على سطح فندق مرمرة بيرا بإطلالة ذهبية على إسطنبول',hours:'7:00م-12:00ص',price:'800-1500 ليرة',rating:'4.9',phone:'+90 212 293 5656',map:'https://maps.google.com/?q=Mikla+Restaurant+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'view_pierre_loti',name:'كافيه بيير لوتي',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'كافيه تاريخي يصل إليه التلفريك بإطلالة ساحرة على القرن الذهبي',hours:'8:00ص-12:00ص',price:'100-250 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=Pierre+Loti+Cafe+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Emirgan_Park_tulips.jpg/800px-Emirgan_Park_tulips.jpg'},
  {id:'view_bosphorus_cruise',name:'جولة البوسفور البحرية',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'أجمل جولة بحرية في العالم بين إطلالات القصور والجوامع والجسور',hours:'9:00ص-8:00م',price:'150-400 ليرة',rating:'4.9',phone:'',map:'https://maps.google.com/?q=Bosphorus+Cruise+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Dolmabahce_Palace_from_the_Bosphorus.jpg/800px-Dolmabahce_Palace_from_the_Bosphorus.jpg'},
  {id:'view_suleymaniye_terrace',name:'تراس السليمانية',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'أفضل إطلالة على القرن الذهبي والمدينة القديمة من حديقة السليمانية',hours:'طوال اليوم',price:'مجاني',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Suleymaniye+Terrace+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suleymaniye_Mosque_in_Istanbul.jpg/800px-Suleymaniye_Mosque_in_Istanbul.jpg'},
  {id:'view_ortakoy',name:'منطقة أورتاكوي',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'حي أورتاكوي الساحر أسفل جسر البوسفور بكافيهاته ومطاعمه الرومانسية',hours:'طوال اليوم',price:'مجاني للمشي',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Ortakoy+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Ey%C3%BCp_Sultan_Mosque_courtyard.jpg/800px-Ey%C3%BCp_Sultan_Mosque_courtyard.jpg'},
  {id:'view_bebek',name:'كافيهات بيبيك',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'منطقة بيبيك الراقية بكافيهاتها المطلة مباشرة على البوسفور',hours:'8:00ص-12:00ص',price:'150-350 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Bebek+Cafe+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Rumelihisari.jpg/800px-Rumelihisari.jpg'},
  {id:'view_360',name:'مطعم 360 إسطنبول',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'مطعم على سطح أحد أبراج بيوغلو بإطلالة 360 درجة على المدينة كلها',hours:'12:00م-2:00ص',price:'400-900 ليرة',rating:'4.7',phone:'',map:'https://maps.google.com/?q=360+Istanbul+Restaurant',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Galata_tower_10.jpg/800px-Galata_tower_10.jpg'},
  {id:'view_ulus',name:'حديقة أولوس بارك',cityId:'istanbul',city:'إسطنبول',cat:'🌅',desc:'كافيه راقٍ في أورتاكوي بإطلالة بانورامية خيالية على جسر البوسفور',hours:'9:00ص-1:00ص',price:'200-500 ليرة',rating:'4.8',phone:'',map:'https://maps.google.com/?q=Ulus+Park+Cafe+Istanbul',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/B%C3%BCy%C3%BCkada_view.jpg/800px-B%C3%BCy%C3%BCkada_view.jpg'},
];

const grid3 = {display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginBottom:20};
const imgWrap = {position:'relative',width:'100%',height:110,overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',background:'#f7f3ee'};
const imgFull = {position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover'};
const cardBase = {background:'white',borderRadius:16,overflow:'hidden',cursor:'pointer',boxShadow:'0 4px 16px rgba(26,18,8,0.1)',position:'relative'};
const inp = {width:'100%',padding:'11px 13px',border:'1.5px solid #e8e0d5',borderRadius:10,fontFamily:"'Tajawal',sans-serif",fontSize:14,color:'#1a1208',background:'#f7f3ee',direction:'rtl',outline:'none',boxSizing:'border-box'};
const panel = {background:'white',borderRadius:18,padding:20,border:'1px solid #e8e0d5',marginBottom:18,boxShadow:'0 4px 16px rgba(26,18,8,0.1)'};

const LmGridCard = ({ lm, saved, onOpen, onDelete }) => {
  const [imgErr, setImgErr] = useState(false);
  const isSaved = saved.includes(lm.id);
  const grads={'🕌':'135deg,#1a3a5c,#2980b9','🏰':'135deg,#4a1942,#8e44ad','🏛️':'135deg,#1a4a2e,#27ae60','🍽️':'135deg,#7b2d00,#e67e22','🍰':'135deg,#6b1a4a,#e91e8c','🌿':'135deg,#1a4a1a,#2ecc71','🛍️':'135deg,#4a2800,#d35400','🌊':'135deg,#003366,#0099cc','🌄':'135deg,#3d2b00,#f39c12','⛪':'135deg,#2c2c54,#6c5ce7','🌅':'135deg,#0a2a4a,#f77f00','🎈':'135deg,#4a0000,#c0392b'};
  const grad=grads[lm.cat]||'135deg,#1a1208,#c0392b';
  return (
    <div style={cardBase}>
      {isSaved && <span style={{position:'absolute',top:5,right:5,fontSize:12,zIndex:4}}>❤️</span>}
      <div style={{...imgWrap,position:'relative'}} onClick={()=>onOpen(lm.id)}>
        {lm.img && !imgErr
          ? <img style={imgFull} src={lm.img} alt={lm.name} onError={()=>setImgErr(true)}/>
          : <div style={{...imgFull,background:`linear-gradient(${grad})`}}/>
        }
        <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.38)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'8px',textAlign:'center'}}>
          <div style={{color:'white',fontSize:17,fontWeight:900,lineHeight:1.3,textShadow:'0 2px 6px rgba(0,0,0,0.6)',overflow:'hidden',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical'}}>{lm.name}</div>
          <div style={{color:'#f8d470',fontSize:11,marginTop:4,fontWeight:600}}>⭐ {lm.rating||'4.5'}</div>
        </div>
      </div>
    </div>
  );
};

const CityCard = ({ city, count, onOpen }) => {
  const [imgErr, setImgErr] = useState(false);
  return (
    <div style={cardBase} onClick={()=>onOpen(city.id)}>
      <div style={{...imgWrap,position:'relative'}}>
        {city.img && !imgErr
          ? <img style={imgFull} src={city.img} alt={city.name} onError={()=>setImgErr(true)}/>
          : <div style={{...imgFull,background:'linear-gradient(135deg,#1a1208,#c0392b)'}}/>}
        <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.38)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'8px',textAlign:'center'}}>
          <div style={{color:'white',fontSize:20,fontWeight:900,lineHeight:1.3,textShadow:'0 2px 6px rgba(0,0,0,0.6)'}}>{city.name}</div>
          <div style={{color:'rgba(255,255,255,0.85)',fontSize:11,marginTop:4,fontWeight:600}}>{count} معلم</div>
        </div>
      </div>
    </div>
  );
};

const LmDetailPage = ({ lm, saved, onToggleSave, onDelete, onBack, onLightbox }) => {
  const [imgErr, setImgErr] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isSaved = saved.includes(lm.id);
  const btnBase = {padding:11,borderRadius:11,border:'none',fontFamily:"'Tajawal',sans-serif",fontSize:13,fontWeight:700,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:5};
  return (
    <div style={{background:'white',borderRadius:18,overflow:'hidden',boxShadow:'0 4px 20px rgba(26,18,8,0.1)',marginBottom:16,border:'1px solid #e8e0d5'}}>
      {lm.img&&!imgErr
        ? <img style={{width:'100%',height:210,objectFit:'cover',display:'block',cursor:'zoom-in'}} src={lm.img} alt={lm.name} onError={()=>setImgErr(true)} onClick={()=>onLightbox(lm.img)}/>
        : <div style={{width:'100%',height:210,display:'flex',alignItems:'center',justifyContent:'center',fontSize:80,background:'linear-gradient(135deg,#c0392b,#e67e22)'}}>{lm.cat}</div>
      }
      <div style={{padding:18}}>
        <button style={{background:'#c0392b',border:'none',color:'white',borderRadius:12,padding:'10px 24px',fontFamily:"'Tajawal',sans-serif",fontSize:17,fontWeight:900,cursor:'pointer',marginBottom:14,display:'block'}} onClick={onBack}>رجوع</button>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
          <div style={{fontSize:21,fontWeight:900}}>{lm.name}</div>
          <span style={{fontSize:11,background:'rgba(192,57,43,0.1)',color:'#c0392b',padding:'4px 10px',borderRadius:20,fontWeight:700,flexShrink:0}}>📍 {lm.city}</span>
        </div>
        <div style={{fontSize:14,color:'#8a7a6a',lineHeight:1.7,marginBottom:14}}>{lm.desc}</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:14}}>
          {[['🕐 أوقات العمل',lm.hours||'غير محدد'],['🎫 رسوم الدخول',lm.price||'غير محدد'],['⭐ التقييم',(lm.rating||'4.5')+' / 5'],['📞 الهاتف',lm.phone||'غير متوفر']].map(([l,v])=>(
            <div key={l} style={{background:'#f7f3ee',borderRadius:10,padding:'10px 12px',border:'1px solid #e8e0d5'}}>
              <div style={{fontSize:10,color:'#8a7a6a',fontWeight:700,marginBottom:3}}>{l}</div>
              <div style={{fontSize:12,fontWeight:600}}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
          <button style={{...btnBase,flex:1,background:'#1a7a6e',color:'white',minWidth:80}} onClick={()=>window.open(lm.map||`https://maps.google.com/?q=${encodeURIComponent(lm.name)}`,'_blank','noopener')}>🗺️ الموقع</button>
          <button style={{...btnBase,flex:1,background:isSaved?'#d4a843':'#f7f3ee',color:isSaved?'white':'#1a1208',border:isSaved?'none':'1.5px solid #e8e0d5',minWidth:80}} onClick={()=>onToggleSave(lm.id)}>{isSaved?'❤️ محفوظ':'🤍 حفظ'}</button>
          {!confirmDelete
            ? <button style={{...btnBase,background:'#e74c3c',color:'white',padding:'11px 14px'}} onClick={()=>setConfirmDelete(true)}>🗑️ حذف</button>
            : <div style={{display:'flex',gap:6,flex:1}}>
                <button style={{...btnBase,flex:1,background:'#e74c3c',color:'white',fontSize:12}} onClick={()=>onDelete(lm.id)}>✓ تأكيد الحذف</button>
                <button style={{...btnBase,flex:1,background:'#888',color:'white',fontSize:12}} onClick={()=>setConfirmDelete(false)}>✕ إلغاء</button>
              </div>
          }
        </div>
      </div>
    </div>
  );
};

const AddPage = ({ cities, onSaveLm, onAddCity, showToast }) => {
  const [aiName, setAiName] = useState('');
  const [aiFetching, setAiFetching] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);
  const [aiCityId, setAiCityId] = useState(cities[0]?.id||'');
  const [ncName, setNcName] = useState('');
  const [ncEmoji, setNcEmoji] = useState('');

  const fetchInfo = async () => {
    if (!aiName.trim()) { showToast('يرجى إدخال اسم المعلم'); return; }
    setAiFetching(true); setAiPreview(null);
    try {
      const msg = `ابحث عن معلومات وصورة للمعلم: "${aiName}" في تركيا. الوصف جملة قصيرة جداً. النتيجة كـ JSON فقط.`;
      let resp = await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-ipc':'true'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:2000,system:SYSTEM_PROMPT,tools:[{type:'web_search_20250305',name:'web_search'}],messages:[{role:'user',content:msg}]})});
      let data = await resp.json();
      if (data.stop_reason==='tool_use') {
        const tr = data.content.filter(b=>b.type==='tool_use').map(b=>({type:'tool_result',tool_use_id:b.id,content:'تم.'}));
        resp = await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-ipc':'true'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1000,system:SYSTEM_PROMPT,tools:[{type:'web_search_20250305',name:'web_search'}],messages:[{role:'user',content:msg},{role:'assistant',content:data.content},{role:'user',content:tr}]})});
        data = await resp.json();
      }
      let text=''; for(let i=data.content.length-1;i>=0;i--){if(data.content[i].type==='text'){text=data.content[i].text;break;}}
      const m=text.replace(/```json|```/g,'').trim().match(/\{[\s\S]*\}/);
      const info=JSON.parse(m[0]);
      let img=info.imgUrl||'';
      if(!img&&info.mapQuery){try{const r=await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(info.mapQuery)}`);const d=await r.json();if(d.thumbnail?.source)img=d.thumbnail.source.replace(/\/\d+px-/,'/800px-');}catch{}}
      const mc=cities.find(c=>c.name===info.city||c.name.includes(info.city)||(info.city||'').includes(c.name));
      setAiPreview({id:'lm_'+Date.now(),name:info.name||aiName,city:mc?mc.name:info.city,cityId:mc?mc.id:'',cat:info.cat||'🏛️',desc:info.desc||'',hours:info.hours||'غير محدد',price:info.price||'غير محدد',phone:info.phone||'',rating:info.rating||'4.5',map:`https://maps.google.com/?q=${encodeURIComponent(info.mapQuery||aiName)}`,img});
      setAiCityId(mc?mc.id:(cities[0]?.id||''));
    } catch(e){showToast('⚠️ خطأ: '+e.message);}
    setAiFetching(false);
  };

  const savePending = () => {
    if(!aiPreview||!aiCityId){showToast('يرجى اختيار المدينة');return;}
    const city=cities.find(c=>c.id===aiCityId);
    onSaveLm({...aiPreview,cityId:aiCityId,city:city?.name||aiPreview.city});
    setAiPreview(null);setAiName('');
  };

  const addCity = () => {
    if(!ncName.trim()){showToast('يرجى إدخال اسم المدينة');return;}
    onAddCity(ncName.trim(),ncEmoji.trim()||'🏙️');
    setNcName('');setNcEmoji('');
  };

  const lbl={fontSize:12,fontWeight:700,color:'#8a7a6a',display:'block',marginBottom:4};
  const bigBtn=(bg)=>({width:'100%',padding:13,borderRadius:11,border:'none',background:bg,color:'white',fontFamily:"'Tajawal',sans-serif",fontSize:15,fontWeight:700,cursor:'pointer'});

  return (
    <>
      <div style={panel}>
        <div style={{fontSize:15,fontWeight:700,marginBottom:10}}>🤖 إضافة معلم بالذكاء الاصطناعي</div>
        <p style={{fontSize:13,color:'#8a7a6a',marginBottom:14,lineHeight:1.6}}>اكتب اسم المعلم وسيجلب التطبيق معلوماته من الإنترنت</p>
        <div style={{display:'flex',gap:8,marginBottom:14}}>
          <input style={{...inp,flex:1}} value={aiName} onChange={e=>setAiName(e.target.value)} placeholder="مثال: جامع السليمانية" onKeyDown={e=>e.key==='Enter'&&fetchInfo()}/>
          <button style={{padding:'11px 16px',borderRadius:12,border:'none',background:'#c0392b',color:'white',fontFamily:"'Tajawal',sans-serif",fontSize:13,fontWeight:700,cursor:aiFetching?'not-allowed':'pointer',opacity:aiFetching?0.5:1,whiteSpace:'nowrap'}} disabled={aiFetching} onClick={fetchInfo}>{aiFetching?'⏳':'✨ جلب'}</button>
        </div>
        {aiFetching&&<div style={{textAlign:'center',padding:20,color:'#8a7a6a'}}><div style={{width:30,height:30,border:'3px solid #e8e0d5',borderTopColor:'#c0392b',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 10px'}}/><div style={{fontSize:13}}>🔍 يبحث عن: {aiName}</div></div>}
        {aiPreview&&<>
          <div style={{background:'#f7f3ee',border:'1.5px solid #c0392b',borderRadius:14,padding:16,marginBottom:14}}>
            <div style={{fontSize:13,fontWeight:700,color:'#c0392b',marginBottom:10}}>✨ تم جلب المعلومات</div>
            {aiPreview.img&&<img src={aiPreview.img} style={{width:'100%',height:150,objectFit:'cover',borderRadius:10,marginBottom:12}} onError={e=>e.target.style.display='none'} alt=""/>}
            {[['📍 الاسم',aiPreview.name],['🗂️ الفئة',`${aiPreview.cat} ${CAT_LABELS[aiPreview.cat]||''}`],['📝 الوصف',aiPreview.desc],['🕐 الأوقات',aiPreview.hours],['🎫 الدخول',aiPreview.price]].map(([l,v])=>(
              <div key={l} style={{display:'flex',gap:8,marginBottom:7,fontSize:13}}><span style={{fontWeight:700,color:'#8a7a6a',flexShrink:0,minWidth:90}}>{l}</span><span>{v}</span></div>
            ))}
            <div style={{display:'flex',gap:8,marginBottom:7,fontSize:13,alignItems:'center'}}>
              <span style={{fontWeight:700,color:'#8a7a6a',flexShrink:0,minWidth:90}}>🏙️ المدينة</span>
              <select value={aiCityId} onChange={e=>setAiCityId(e.target.value)} style={{padding:'5px 10px',fontSize:12,fontFamily:"'Tajawal',sans-serif",border:'1.5px solid #e8e0d5',borderRadius:8,background:'#f7f3ee'}}>
                {cities.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <button style={{...bigBtn('#c0392b'),flex:1}} onClick={savePending}>💾 حفظ</button>
            <button style={{flex:1,padding:13,borderRadius:11,border:'1.5px solid #e8e0d5',background:'#f7f3ee',color:'#1a1208',fontFamily:"'Tajawal',sans-serif",fontSize:15,fontWeight:700,cursor:'pointer'}} onClick={()=>setAiPreview(null)}>✕ إلغاء</button>
          </div>
        </>}
      </div>
      <div style={panel}>
        <div style={{fontSize:15,fontWeight:700,marginBottom:14}}>🏙️ إضافة مدينة جديدة</div>
        <div style={{marginBottom:11}}><label style={lbl}>اسم المدينة</label><input style={inp} value={ncName} onChange={e=>setNcName(e.target.value)} placeholder="مثال: بورصة"/></div>
        <div style={{marginBottom:14}}><label style={lbl}>الرمز التعبيري</label><input style={inp} value={ncEmoji} onChange={e=>setNcEmoji(e.target.value)} placeholder="مثال: 🏔️"/></div>
        <button style={bigBtn('#c0392b')} onClick={addCity}>➕ إضافة المدينة</button>
      </div>
    </>
  );
};

export default function App() {
  const [cities, setCities] = useState(DEFAULT_CITIES);
  const [landmarks, setLandmarks] = useState(DEFAULT_LANDMARKS);
  const [saved, setSaved] = useState([]);
  // Note: data resets on page refresh (localStorage not available here)
  const [page, setPage] = useState('home');
  const [history, setHistory] = useState([]);
  const [cityId, setCityId] = useState(null);
  const [cat, setCat] = useState('الكل');
  const [lmId, setLmId] = useState(null);
  const [searchQ, setSearchQ] = useState('');
  const [searchRes, setSearchRes] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [toast, setToast] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const tRef = useRef(null);

  const showToast = (msg)=>{ clearTimeout(tRef.current); setToast(msg); setToastOn(true); tRef.current=setTimeout(()=>setToastOn(false),3000); };

  const go = (newPage, extra={})=>{
    setHistory(h=>[...h,page]);
    setPage(newPage);
    if(extra.cityId!==undefined) setCityId(extra.cityId);
    if(extra.lmId!==undefined)   setLmId(extra.lmId);
    if(extra.cat!==undefined)    setCat(extra.cat);
  };

  const goBack = ()=>{ setHistory(h=>{ const prev=h[h.length-1]||'home'; setPage(prev); return h.slice(0,-1); }); };

  const toggleSave = (id)=>{ setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]); showToast(saved.includes(id)?'تم الإزالة':'❤️ تم الحفظ!'); };
  const deleteLm   = (id)=>{ setLandmarks(l=>l.filter(x=>x.id!==id)); setSaved(s=>s.filter(x=>x!==id)); showToast('🗑️ تم الحذف'); };
  const deleteLmFromDetail = (id)=>{ deleteLm(id); goBack(); };
  const onSaveLm   = (lm)=>{ setLandmarks(l=>[...l,lm]); showToast('✅ تم الحفظ!'); go('lm',{lmId:lm.id}); };
  const onAddCity  = (name,emoji)=>{ if(cities.find(c=>c.name===name)){showToast('المدينة موجودة');return;} setCities(c=>[...c,{id:'city_'+Date.now(),name,emoji,img:''}]); showToast('✅ تمت الإضافة!'); };
  const cityCount  = (id)=>landmarks.filter(l=>l.cityId===id).length;
  const openCity   = (id)=>go('city',{cityId:id,cat:'الكل'});
  const openLm     = (id)=>go('lm',{lmId:id});

  const doSearch = ()=>{
    if(!searchQ.trim()) return;
    const q=searchQ.toLowerCase();
    const lmRes=landmarks.filter(l=>l.name.toLowerCase().includes(q)||(l.desc||'').toLowerCase().includes(q)||l.city.toLowerCase().includes(q));
    const cityRes=cities.filter(c=>c.name.toLowerCase().includes(q));
    if(lmRes.length===1&&!cityRes.length){openLm(lmRes[0].id);setSearchRes(null);return;}
    if(cityRes.length===1&&!lmRes.length){openCity(cityRes[0].id);setSearchRes(null);return;}
    setSearchRes({lmRes,cityRes,q:searchQ}); setPage('home');
  };

  const mainTab = ['home','saved','add'].includes(page)?page:null;
  const tabSt   = (a)=>({flexShrink:0,padding:'8px 16px',borderRadius:20,border:`1.5px solid ${a?C.accent:C.border}`,background:a?C.accent:'white',fontFamily:"'Tajawal',sans-serif",fontSize:13,fontWeight:600,color:a?'white':C.text2,cursor:'pointer',whiteSpace:'nowrap'});
  const sec     = {fontSize:17,fontWeight:900,color:C.text,margin:'16px 0 12px'};

  const currentLm   = landmarks.find(l=>l.id===lmId);
  const currentCity = cities.find(c=>c.id===cityId);

  return (
    <div style={{fontFamily:"'Tajawal',sans-serif",background:C.bg,color:C.text,minHeight:'100vh',direction:'rtl',maxWidth:700,margin:'0 auto'}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&family=Playfair+Display:wght@700;900&display=swap');@keyframes wave{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes spin{to{transform:rotate(360deg)}}*{box-sizing:border-box;margin:0;padding:0;}::-webkit-scrollbar{display:none;}`}</style>

      <div style={{background:'linear-gradient(135deg,#1a1208 0%,#2d1b0e 40%,#c0392b 100%)',padding:'36px 20px 55px',textAlign:'center',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',fontSize:180,opacity:0.05,top:-10,left:-10,pointerEvents:'none'}}>🕌</div>
        <div style={{fontSize:48,marginBottom:8,display:'inline-block',animation:'wave 2s ease-in-out infinite'}}>🇹🇷</div>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:32,fontWeight:900,color:'white',marginBottom:4}}>معالم تركيا</div>
        <div style={{fontSize:13,color:'rgba(255,255,255,0.6)'}}>اكتشف أجمل الوجهات السياحية</div>
      </div>

      <div style={{padding:'0 16px',marginTop:-26,position:'relative',zIndex:10}}>
        <div style={{display:'flex',background:'white',borderRadius:14,boxShadow:'0 8px 30px rgba(26,18,8,0.1)',overflow:'hidden',border:'1.5px solid #e8e0d5'}}>
          <input style={{flex:1,padding:'15px 16px',border:'none',fontFamily:"'Tajawal',sans-serif",fontSize:15,background:'transparent',direction:'rtl',outline:'none',color:'#1a1208'}} value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder="ابحث عن معلم أو مدينة..." onKeyDown={e=>e.key==='Enter'&&doSearch()}/>
          <button style={{padding:'14px 18px',background:C.accent,color:'white',border:'none',fontSize:20,cursor:'pointer'}} onClick={doSearch}>🔍</button>
        </div>
      </div>

      <div style={{display:'flex',gap:6,overflowX:'auto',padding:'16px 16px 0',scrollbarWidth:'none'}}>
        {[{id:'home',l:'🏠 الرئيسية'},{id:'saved',l:'❤️ المفضلة'},{id:'add',l:'➕ إضافة'}].map(t=>(
          <button key={t.id} style={tabSt(mainTab===t.id)} onClick={()=>{setPage(t.id);setSearchRes(null);}}>{t.l}</button>
        ))}
      </div>

      <div style={{padding:'14px 16px 40px'}}>

        {page==='home'&&<>
          {searchRes&&(searchRes.lmRes.length>0||searchRes.cityRes.length>0)?<>
            {searchRes.cityRes.length>0&&<><div style={sec}>🏙️ مدن</div><div style={grid3}>{searchRes.cityRes.map(c=><CityCard key={c.id} city={c} count={cityCount(c.id)} onOpen={openCity}/>)}</div></>}
            {searchRes.lmRes.length>0&&<><div style={sec}>🗺️ معالم</div><div style={grid3}>{searchRes.lmRes.map(l=><LmGridCard key={l.id} lm={l} saved={saved} onOpen={openLm} onDelete={deleteLm}/>)}</div></>}
          </>:searchRes?<div style={{background:'white',borderRadius:16,padding:28,textAlign:'center',color:C.text2,marginBottom:14,border:'1px solid #e8e0d5'}}><div style={{fontSize:44,marginBottom:8}}>🔍</div><div>لا نتائج لـ <strong>{searchRes.q}</strong></div></div>:null}
          {!searchRes&&<>
            <div style={grid3}>{cities.map(c=><CityCard key={c.id} city={c} count={cityCount(c.id)} onOpen={openCity}/>)}</div>
          </>}
        </>}

        {page==='city'&&currentCity&&(()=>{
          const all=landmarks.filter(l=>l.cityId===cityId);
          const cats=[...new Set(all.map(l=>l.cat))];
          const catCounts={};
          all.forEach(l=>{catCounts[l.cat]=(catCounts[l.cat]||0)+1;});
          const gradients={'🕌':'135deg,#1a3a5c,#2980b9','🏰':'135deg,#4a1942,#8e44ad','🏛️':'135deg,#1a4a2e,#27ae60','🍽️':'135deg,#7b2d00,#e67e22','🍰':'135deg,#6b1a4a,#e91e8c','🌿':'135deg,#1a4a1a,#2ecc71','🛍️':'135deg,#4a2800,#d35400','🌊':'135deg,#003366,#0099cc','🌄':'135deg,#3d2b00,#f39c12','⛪':'135deg,#2c2c54,#6c5ce7','🌅':'135deg,#0a2a4a,#f77f00','🎈':'135deg,#4a0000,#c0392b'};
          return <>
            <button onClick={goBack} style={{background:'#c0392b',border:'none',color:'white',borderRadius:12,padding:'10px 22px',fontFamily:"'Tajawal',sans-serif",fontSize:17,fontWeight:900,cursor:'pointer',marginBottom:12,display:'block'}}>رجوع</button>
            <div style={{background:'linear-gradient(135deg,#1a1208,#c0392b)',borderRadius:16,marginBottom:16,color:'white',overflow:'hidden'}}>
              {currentCity.img&&<img style={{width:'100%',height:140,objectFit:'cover',display:'block',opacity:0.6}} src={currentCity.img} alt={currentCity.name} onError={e=>e.target.style.display='none'}/>}
              <div style={{padding:'14px 16px 16px'}}>
                <div style={{fontSize:22,fontWeight:900,marginBottom:3}}>{currentCity.name}</div>
                <div style={{fontSize:13,opacity:0.8}}>{all.length} معلم سياحي</div>
              </div>
            </div>
            <div style={grid3}>
              {cats.map(c=>{
                const grad=gradients[c]||'135deg,#1a1208,#c0392b';
                return (
                  <div key={c} style={{...cardBase,overflow:'hidden',cursor:'pointer'}} onClick={()=>go('cat',{cat:c})}>
                    <div style={{...imgWrap,background:`linear-gradient(${grad})`,position:'relative'}}>
                      <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'8px',textAlign:'center'}}>
                        <div style={{color:'white',fontSize:20,fontWeight:900,lineHeight:1.3,textShadow:'0 2px 6px rgba(0,0,0,0.5)'}}>{CAT_LABELS[c]||c}</div>
                        <div style={{color:'rgba(255,255,255,0.85)',fontSize:11,marginTop:4,fontWeight:600}}>{catCounts[c]} معلم</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>;
        })()}

        {page==='cat'&&currentCity&&(()=>{
          const all=landmarks.filter(l=>l.cityId===cityId);
          const filtered=all.filter(l=>l.cat===cat);
          const title=`${CAT_LABELS[cat]||cat}`;
          return <>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:16}}>
              <button onClick={goBack} style={{background:C.accent,border:'none',color:'white',borderRadius:12,padding:'10px 22px',fontFamily:"'Tajawal',sans-serif",fontSize:17,fontWeight:900,cursor:'pointer',flexShrink:0}}>رجوع</button>
              <div style={{fontSize:15,fontWeight:900,flex:1}}>{currentCity.name} · {title}</div>
            </div>
            <div style={grid3}>
              {filtered.length>0?filtered.map(l=><LmGridCard key={l.id} lm={l} saved={saved} onOpen={openLm} onDelete={deleteLm}/>):
                <div style={{textAlign:'center',padding:'40px 20px',color:C.text2,gridColumn:'1/-1'}}><div style={{fontSize:44,marginBottom:10}}>{cat}</div><div>لا توجد معالم</div></div>}
            </div>
          </>;
        })()}

        {page==='lm'&&currentLm&&<LmDetailPage lm={currentLm} saved={saved} onToggleSave={toggleSave} onDelete={deleteLmFromDetail} onBack={goBack} onLightbox={setLightbox}/>}

        {page==='saved'&&<>
          <div style={sec}>❤️ المحفوظة</div>
          {landmarks.filter(l=>saved.includes(l.id)).length>0
            ?<div style={grid3}>{landmarks.filter(l=>saved.includes(l.id)).map(l=><LmGridCard key={l.id} lm={l} saved={saved} onOpen={openLm} onDelete={deleteLm}/>)}</div>
            :<div style={{textAlign:'center',padding:'50px 20px',color:C.text2}}><div style={{fontSize:50,marginBottom:10}}>❤️</div><div>لم تحفظ أي معالم بعد</div></div>}
        </>}

        {page==='add'&&<AddPage cities={cities} onSaveLm={onSaveLm} onAddCity={onAddCity} showToast={showToast}/>}
      </div>

      {lightbox&&<div style={{display:'flex',position:'fixed',inset:0,background:'rgba(0,0,0,0.92)',zIndex:9999,alignItems:'center',justifyContent:'center'}} onClick={()=>setLightbox(null)}>
        <button style={{position:'absolute',top:18,left:18,fontSize:28,color:'white',cursor:'pointer',background:'rgba(255,255,255,0.15)',border:'none',width:40,height:40,borderRadius:'50%'}} onClick={()=>setLightbox(null)}>✕</button>
        <img src={lightbox} style={{maxWidth:'95vw',maxHeight:'90vh',borderRadius:12}} alt=""/>
      </div>}

      <div style={{position:'fixed',bottom:24,left:'50%',transform:`translateX(-50%) translateY(${toastOn?0:80}px)`,background:'#1a1208',color:'white',borderRadius:12,padding:'12px 22px',fontSize:14,zIndex:9999,transition:'transform 0.3s',whiteSpace:'nowrap',pointerEvents:'none'}}>{toast}</div>
    </div>
  );
}
