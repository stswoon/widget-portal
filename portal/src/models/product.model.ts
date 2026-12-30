export interface ProductDto {
  id: string;
  name: string;
  genre: string;
  img: string;
  price: number;
  description: string;
  badge?: string;
  type: "key";
  launchers: string[];
  regions: string[];
  editions: string[];
  aliases?: string[];
  meta: { release: string; age: string; dev: string; publisher: string };
  sysMin: [string, string][];
  sysRec: [string, string][];
}

export interface GenreDto {
  id: string;
  label: string;
}
