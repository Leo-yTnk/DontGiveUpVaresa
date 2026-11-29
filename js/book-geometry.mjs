// Single coordinate system for artwork and paper.
export function bookGeometry(w,h,mobile) {
  const scale=mobile?Math.max(w/1672,h/941):Math.min(w/1672,h/941);
  const x=(w-1672*scale)/2,y=(h-941*scale)/2;
  const inset=mobile?Math.max(10,w*.045):0;
  return {scale,x,y,
    left:mobile?Math.max(inset,x+194*scale):x+194*scale,
    top:y+145*scale,
    right:mobile?Math.min(w-inset,x+1468*scale):x+1468*scale,
    bottom:y+790*scale};
}
