export type DogBreedId =
  | 'shiba'
  | 'corgi'
  | 'golden'
  | 'husky'
  | 'poodle'
  | 'frenchie'
  | 'dachshund'
  | 'samoyed'
  | 'collie';

export interface DogBreed {
  id: DogBreedId;
  nameZh: string;
  nameEn: string;
  bioZh: string;
  bioEn: string;
  price: number;
  accentColor: string;
}

export const DOG_BREEDS: DogBreed[] = [
  {
    id: 'shiba',
    nameZh: '微笑柴犬',
    nameEn: 'Shiba Inu',
    bioZh: '忠誠又傲嬌的療癒系看板汪',
    bioEn: 'Loyal, cozy, and full of proud smiles',
    price: 0,
    accentColor: '#E59044',
  },
  {
    id: 'corgi',
    nameZh: '短腿柯基',
    nameEn: 'Pembroke Corgi',
    bioZh: '大耳朵配毛茸茸屁屁，活力滿點',
    bioEn: 'Big perky ears and endless happy energy',
    price: 60,
    accentColor: '#DF8B3B',
  },
  {
    id: 'golden',
    nameZh: '黃金獵犬',
    nameEn: 'Golden Retriever',
    bioZh: '溫柔暖男代表，眼神永遠充滿愛',
    bioEn: 'Gentle sunshine pup with a heart of gold',
    price: 100,
    accentColor: '#E0A94F',
  },
  {
    id: 'poodle',
    nameZh: '捲毛貴賓',
    nameEn: 'Toy Poodle',
    bioZh: '蓬鬆焦糖雲朵造型，聰明機靈',
    bioEn: 'Fluffy caramel curls and clever deduction',
    price: 140,
    accentColor: '#C57B48',
  },
  {
    id: 'frenchie',
    nameZh: '奶油法鬥',
    nameEn: 'French Bulldog',
    bioZh: '可愛蝙蝠耳與呆萌微笑，最愛午睡',
    bioEn: 'Charming bat ears and cozy nap vibes',
    price: 180,
    accentColor: '#D6B99B',
  },
  {
    id: 'dachshund',
    nameZh: '巧克力臘腸',
    nameEn: 'Dachshund',
    bioZh: '長長垂耳配好奇心，嗅出每個線索',
    bioEn: 'Long velvety ears built to sniff out clues',
    price: 220,
    accentColor: '#8B5A3C',
  },
  {
    id: 'husky',
    nameZh: '冰藍哈士奇',
    nameEn: 'Siberian Husky',
    bioZh: '帥氣狼系外型與清澈冰藍雙眼',
    bioEn: 'Striking arctic coat and icy blue eyes',
    price: 280,
    accentColor: '#758CA3',
  },
  {
    id: 'samoyed',
    nameZh: '微笑天使薩摩耶',
    nameEn: 'Samoyed',
    bioZh: '雪白軟綿大雲朵，療癒指數破表',
    bioEn: 'Snowy smiling cloud of pure joy',
    price: 340,
    accentColor: '#9FB6D4',
  },
  {
    id: 'collie',
    nameZh: '學霸邊境牧羊犬',
    nameEn: 'Border Collie',
    bioZh: '犬界智商第一，最擅長高難度數獨',
    bioEn: 'Top-tier puzzle genius in classic tuxedo fur',
    price: 420,
    accentColor: '#4A5568',
  },
];
