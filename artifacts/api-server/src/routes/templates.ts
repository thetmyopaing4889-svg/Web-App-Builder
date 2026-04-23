import { Router, type IRouter } from "express";
import {
  ListFruitsResponse,
  ListCostumesResponse,
  ListScenesResponse,
  ListFestivalsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const fruits = [
  { id: "tamarind", name: "Tamarind", nameMm: "မန်ကျည်းသီး", promptText: "tamarind fruit baby character, brown round face with tiny leaves on head" },
  { id: "mango", name: "Mango", nameMm: "သရက်သီး", promptText: "mango fruit baby character, yellow-orange oval face with green leaves" },
  { id: "banana", name: "Banana", nameMm: "ငှက်ပျောသီး", promptText: "banana fruit baby character, yellow curved body, cheerful expression" },
  { id: "coconut", name: "Coconut", nameMm: "အုန်းသီး", promptText: "coconut fruit baby character, round brown face with fibrous hair and green palm fronds" },
  { id: "durian", name: "Durian", nameMm: "သဲချော်သီး", promptText: "durian fruit baby character, spiky yellow-green armor body, proud expression" },
  { id: "jackfruit", name: "Jackfruit", nameMm: "ဖနောင့်သီး", promptText: "jackfruit baby character, large bumpy yellow-green body, gentle giant expression" },
  { id: "watermelon", name: "Watermelon", nameMm: "ဖရဲသီး", promptText: "watermelon baby character, round green-striped body with red cheeks" },
  { id: "strawberry", name: "Strawberry", nameMm: "စတော်ဘယ်ရီ", promptText: "strawberry baby character, bright red dimpled face with green leafy hat" },
  { id: "pineapple", name: "Pineapple", nameMm: "နာနတ်သီး", promptText: "pineapple baby character, golden spiky crown, textured body, curious eyes" },
  { id: "apple", name: "Apple", nameMm: "ပန်းသီး", promptText: "apple baby character, red round shiny face, leaf on head, sweet smile" },
];

const costumes = [
  { id: "paso_longyi", name: "Paso (Longyi)", nameMm: "ပုဆိုး (လုံချည်)", promptText: "wearing traditional Myanmar paso longyi, checkered silk pattern" },
  { id: "htamein", name: "Htamein (Women's Longyi)", nameMm: "ထဘီ", promptText: "wearing traditional htamein, colorful silk wrap skirt" },
  { id: "eingyi", name: "Eingyi (Jacket)", nameMm: "အင်္ကျီ", promptText: "wearing eingyi traditional Myanmar jacket, embroidered collar" },
  { id: "gaung_baung", name: "Gaung Baung (Headpiece)", nameMm: "ဂေါင်းပေါင်း", promptText: "wearing gaung baung traditional head wrap, formal Myanmar ceremonial headdress" },
  { id: "thanaka", name: "Thanaka Face Paint", nameMm: "သနပ်ခါး", promptText: "with thanaka paste applied on cheeks in circular pattern, traditional Myanmar cosmetic" },
  { id: "shan_costume", name: "Shan Costume", nameMm: "ရှမ်းဝတ်စုံ", promptText: "wearing Shan ethnic colorful costume with embroidered patterns" },
  { id: "kachin_costume", name: "Kachin Costume", nameMm: "ကချင်ဝတ်စုံ", promptText: "wearing Kachin ethnic festival costume with intricate silver jewelry" },
  { id: "full_traditional", name: "Full Traditional Outfit", nameMm: "ရိုးရာဝတ်စုံပြည့်", promptText: "wearing complete traditional Myanmar ceremonial outfit with paso/htamein, eingyi, and gaung baung" },
];

const scenes = [
  { id: "shwedagon", name: "Shwedagon Pagoda", nameMm: "ရွှေတိဂုံဘုရား", promptText: "in front of the golden Shwedagon Pagoda, Myanmar, glittering spire background" },
  { id: "bagan", name: "Bagan Temples", nameMm: "ပုဂံဘုရားများ", promptText: "among ancient Bagan pagodas at sunset, Myanmar, misty valley of temples" },
  { id: "inle_lake", name: "Inle Lake", nameMm: "အင်းလေးကန်", promptText: "at Inle Lake, Myanmar, traditional leg-rowing fisherman style, floating gardens" },
  { id: "monastery", name: "Buddhist Monastery", nameMm: "ကျောင်းတိုက်", promptText: "at a peaceful Myanmar Buddhist monastery, wooden architecture, saffron-robed monks" },
  { id: "teashop", name: "Myanmar Tea Shop", nameMm: "လက်ဖက်ရည်ဆိုင်", promptText: "at a traditional Myanmar lahpet tea shop, low tables, colorful teacups" },
  { id: "market", name: "Street Market", nameMm: "ဈေးတန်းများ", promptText: "at a vibrant Myanmar street market, colorful produce stalls, traditional sellers" },
  { id: "rice_fields", name: "Rice Fields", nameMm: "စပါးကွင်းများ", promptText: "in lush Myanmar rice paddies at golden hour, countryside village background" },
  { id: "yangon_streets", name: "Yangon Streets", nameMm: "ရန်ကုန်လမ်းများ", promptText: "on colonial Yangon streets, vintage British-era buildings, tropical city" },
];

const festivals = [
  { id: "thingyan", name: "Thingyan Water Festival", nameMm: "သင်္ကြန်ပွဲ", promptText: "celebrating Thingyan Myanmar water festival, splashing water, festive atmosphere, traditional decorations" },
  { id: "thadingyut", name: "Thadingyut Light Festival", nameMm: "သာဒင်းကြွပ်ပွဲ", promptText: "during Thadingyut festival of lights, Myanmar, candles and lanterns glowing, nighttime celebration" },
  { id: "tazaungdaing", name: "Tazaungdaing Festival", nameMm: "တန်ဆောင်တိုင်ပွဲ", promptText: "at Tazaungdaing balloon festival, glowing hot air balloons, Myanmar night sky celebration" },
  { id: "burmese_new_year", name: "Myanmar New Year", nameMm: "မြန်မာနှစ်သစ်", promptText: "Myanmar new year celebration, traditional merit-making ceremonies, festive decorations" },
];

router.get("/templates/fruits", async (_req, res): Promise<void> => {
  res.json(ListFruitsResponse.parse({ items: fruits }));
});

router.get("/templates/costumes", async (_req, res): Promise<void> => {
  res.json(ListCostumesResponse.parse({ items: costumes }));
});

router.get("/templates/scenes", async (_req, res): Promise<void> => {
  res.json(ListScenesResponse.parse({ items: scenes }));
});

router.get("/templates/festivals", async (_req, res): Promise<void> => {
  res.json(ListFestivalsResponse.parse({ items: festivals }));
});

export default router;
