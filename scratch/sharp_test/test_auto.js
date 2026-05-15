const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const file = 'auto-svg.tsx';
const svgDir = path.join(__dirname, '../../src/assets/svg');

(async () => {
  const content = fs.readFileSync(path.join(svgDir, file), 'utf8');
  let svgContent = content.match(/<Svg[\s\S]*?<\/Svg>/)[0];
  
  // Remove the <G rotation...> I just added
  svgContent = svgContent.replace(/<G rotation={-120} origin="24, 24">/g, '');
  svgContent = svgContent.replace(/<\/G>\s*<\/Svg>/g, '</Svg>');
  
  svgContent = svgContent.replace(/<Svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
  svgContent = svgContent.replace(/<\/Svg>/, '</svg>');
  svgContent = svgContent.replace(/<Path/g, '<path');
  svgContent = svgContent.replace(/{\.\.\.props}/g, '');
  
  svgContent = svgContent.replace(/([a-zA-Z]+)={([^}]+)}/g, (match, p1, p2) => {
    return `${p1}="${p2.replace(/['"]/g, '')}"`;
  });
  
  const buffer = Buffer.from(svgContent);
  const angles = [0, -60, -120, 60, 120];
  for (const angle of angles) {
    const outPath = path.join(__dirname, `auto_${angle}.png`);
    await sharp(buffer).rotate(angle, { background: { r: 255, g: 255, b: 255, alpha: 1 } }).resize(200, 200).png().toFile(outPath);
    console.log('Saved', outPath);
  }
})();
