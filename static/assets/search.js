export const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'');
export function rank({title,note,tags},term) {
  if(!term) return 1;
  if(title === term) return 12;
  if(tags.includes(term)) return 10;
  if(title.includes(term)) return 9;
  if(tags.some(tag=>tag.startsWith(term))) return 8;
  if(note.includes(term) || tags.some(tag=>tag.includes(term))) return 6;
  // Longer phrases such as “狗狗相当于人类几岁” may include only one of our keywords.
  const lengths = [title,...tags].filter(tag=>tag.length>=2 && term.includes(tag)).map(tag=>tag.length);
  return lengths.length ? 4 + Math.min(1, Math.max(...lengths) / 10) : 0;
}
