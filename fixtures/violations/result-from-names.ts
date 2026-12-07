const format = (x: string) => x;
const trim = (x: string) => x;
const read = (x: string) => x;

export const clean = (text: string) => {
  return format(trim(read(text)));
};
