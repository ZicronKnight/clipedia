// patch-opening-studio.mjs
import fs from "node:fs";
import path from "node:path";

const CANDIDATE_PATHS = [
  "OpeningStudio.tsx",
  "components/studio/OpeningStudio.tsx",
  "src/components/studio/OpeningStudio.tsx",
  "src/components/OpeningStudio.tsx",
  "components/OpeningStudio.tsx",
];

const targetPath = CANDIDATE_PATHS.find((p) => fs.existsSync(p));
if (!targetPath) {
  console.error("❌ No se encontró OpeningStudio.tsx en las rutas habituales:", CANDIDATE_PATHS);
  process.exit(1);
}

let code = fs.readFileSync(targetPath, "utf8");

// 1. Corregir orientación vertical (eje Y invertido) en drawRetroPalmSvg
const oldRetroPalmFn = `function drawRetroPalmSvg(ctx: CanvasRenderingContext2D, baseX: number, baseY: number, height: number, flip = 1) {
  try {
    if (typeof Path2D === "undefined") return;
    retroPalmPath ||= new Path2D(RETRO_PALM_PATH_DATA);
    const unit = height / 5810;
    ctx.save();
    ctx.translate(baseX, baseY - height);
    ctx.scale(unit * flip, unit);
    ctx.fillStyle = "#090719";
    ctx.shadowColor = "#ff4fc8";
    ctx.shadowBlur = height * 0.018;
    ctx.fill(retroPalmPath);
    ctx.restore();
  } catch { /* Keep the rest of the preset usable if Path2D is unavailable. */ }
}`;

const newRetroPalmFn = `function drawRetroPalmSvg(ctx: CanvasRenderingContext2D, baseX: number, baseY: number, height: number, flip = 1) {
  try {
    if (typeof Path2D === "undefined") return;
    retroPalmPath ||= new Path2D(RETRO_PALM_PATH_DATA);
    const unit = height / 5810;
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.scale(unit * flip, -unit);
    ctx.fillStyle = "#090719";
    ctx.shadowColor = "#ff4fc8";
    ctx.shadowBlur = height * 0.018;
    ctx.fill(retroPalmPath);
    ctx.restore();
  } catch { /* Keep the rest of the preset usable if Path2D is unavailable. */ }
}`;

if (!code.includes(oldRetroPalmFn)) {
  console.error("❌ No se encontró el bloque exacto de drawRetroPalmSvg.");
  process.exit(1);
}
code = code.replace(oldRetroPalmFn, newRetroPalmFn);

// 2. Agregar el SVG base + las 8 manchas animables de Paint Splash
const paintSplashHelpers = [
  "// SVG de Paint Splash suministrado por el usuario (base con halos + 8 manchas animables)",
  'const PAINT_SPLASH_BASE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><radialGradient id="halo0"><stop offset="0" stop-color="#4757c4" stop-opacity=".32"/><stop offset=".55" stop-color="#4757c4" stop-opacity=".12"/><stop offset="1" stop-color="#4757c4" stop-opacity="0"/></radialGradient><radialGradient id="halo1"><stop offset="0" stop-color="#16b9ea" stop-opacity=".32"/><stop offset=".55" stop-color="#16b9ea" stop-opacity=".12"/><stop offset="1" stop-color="#16b9ea" stop-opacity="0"/></radialGradient><radialGradient id="halo2"><stop offset="0" stop-color="#2fb454" stop-opacity=".32"/><stop offset=".55" stop-color="#2fb454" stop-opacity=".12"/><stop offset="1" stop-color="#2fb454" stop-opacity="0"/></radialGradient><radialGradient id="halo3"><stop offset="0" stop-color="#ee1a80" stop-opacity=".32"/><stop offset=".55" stop-color="#ee1a80" stop-opacity=".12"/><stop offset="1" stop-color="#ee1a80" stop-opacity="0"/></radialGradient><radialGradient id="halo4"><stop offset="0" stop-color="#b55fc9" stop-opacity=".32"/><stop offset=".55" stop-color="#b55fc9" stop-opacity=".12"/><stop offset="1" stop-color="#b55fc9" stop-opacity="0"/></radialGradient><radialGradient id="halo5"><stop offset="0" stop-color="#f9a13b" stop-opacity=".32"/><stop offset=".55" stop-color="#f9a13b" stop-opacity=".12"/><stop offset="1" stop-color="#f9a13b" stop-opacity="0"/></radialGradient></defs><circle cx="100.3" cy="81.7" r="312.5" fill="url(#halo2)" opacity="0.55"/><circle cx="1816.4" cy="103.7" r="304.9" fill="url(#halo4)" opacity="0.55"/><circle cx="82.1" cy="997.9" r="276.9" fill="url(#halo5)" opacity="0.55"/><circle cx="1810.6" cy="984.9" r="320.0" fill="url(#halo3)" opacity="0.55"/><circle cx="710.4" cy="19.5" r="172.1" fill="url(#halo0)" opacity="0.55"/><circle cx="1330.5" cy="1056.4" r="201.5" fill="url(#halo1)" opacity="0.55"/><circle cx="13.6" cy="559.4" r="189.3" fill="url(#halo2)" opacity="0.55"/><circle cx="1907.1" cy="532.2" r="168.2" fill="url(#halo4)" opacity="0.55"/><circle cx="1275.0" cy="40.6" r="180.0" fill="url(#halo5)" opacity="0.55"/><circle cx="620.2" cy="1049.8" r="158.8" fill="url(#halo3)" opacity="0.55"/><circle cx="358.1" cy="322.4" r="126.1" fill="url(#halo0)" opacity="0.55"/><circle cx="1583.4" cy="722.0" r="124.0" fill="url(#halo1)" opacity="0.55"/><circle cx="1563.3" cy="298.0" r="125.6" fill="url(#halo2)" opacity="0.55"/></svg>`;',
  "",
  "type PaintSplatGroup = {",
  "  cx: number;",
  "  cy: number;",
  "  delay: number;",
  "  svg: string;",
  "};",
  "",
  "const PAINT_SPLASH_GROUPS: PaintSplatGroup[] = [",
  "  {",
  "    cx: 110,",
  "    cy: 110,",
  "    delay: 0.0,",
  '    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 154.7 240.4 C 153.5 258.0 142.8 259.2 135.3 260.7 C 127.8 262.1 116.8 266.1 109.7 249.2 C 102.6 232.3 99.3 165.8 92.7 159.4 C 86.0 153.1 77.9 201.9 70.0 211.3 C 62.1 220.6 51.9 218.2 45.4 215.5 C 38.8 212.8 30.1 206.5 30.8 195.2 C 31.5 183.9 56.7 150.8 49.6 147.6 C 42.6 144.4 2.3 172.6 -11.6 175.8 C -25.5 179.1 -30.3 172.4 -33.8 166.9 C -37.3 161.5 -42.3 154.3 -32.4 143.0 C -22.5 131.7 32.3 109.6 25.5 99.2 C 18.6 88.7 -54.7 87.6 -73.4 80.4 C -92.1 73.1 -87.7 63.1 -86.7 55.7 C -85.6 48.2 -86.0 36.7 -67.1 35.6 C -48.2 34.4 40.6 63.2 26.7 48.9 C 12.9 34.5 -122.4 -24.2 -150.4 -50.5 C -178.5 -76.8 -152.3 -95.4 -141.8 -108.9 C -131.2 -122.3 -120.0 -151.7 -87.1 -131.0 C -54.2 -110.2 31.4 3.1 55.6 15.5 C 79.8 28.0 54.2 -41.4 58.0 -56.2 C 61.8 -71.1 70.9 -72.5 78.4 -73.6 C 85.9 -74.7 96.9 -72.1 102.8 -62.6 C 108.7 -53.0 108.7 -15.6 113.8 -16.5 C 118.8 -17.3 124.6 -58.7 133.2 -67.9 C 141.7 -77.1 156.4 -75.3 165.0 -71.7 C 173.5 -68.1 186.0 -60.8 184.5 -46.3 C 182.9 -31.8 147.2 14.1 155.7 15.3 C 164.2 16.4 217.1 -32.9 235.5 -39.6 C 254.0 -46.2 261.4 -32.9 266.7 -24.7 C 271.9 -16.4 280.4 -3.7 267.1 9.8 C 253.8 23.3 187.4 42.8 187.0 56.3 C 186.7 69.8 250.1 81.0 264.9 90.9 C 279.8 100.7 277.7 108.2 276.3 115.5 C 275.0 122.7 274.5 133.4 256.7 134.1 C 238.8 134.8 163.8 108.4 169.1 119.5 C 174.4 130.7 269.2 181.0 288.4 200.9 C 307.6 220.8 291.2 230.8 284.4 238.8 C 277.6 246.8 271.4 262.7 247.6 248.7 C 223.9 234.7 157.5 156.3 142.0 155.0 C 126.5 153.6 155.8 222.8 154.7 240.4 Z" fill="#2fb454"/><circle cx="240.5" cy="-127.7" r="12.9" fill="#2fb454"/><ellipse cx="-68.4" cy="382.9" rx="32.1" ry="18.9" transform="rotate(119 -68.4 382.9)" fill="#2fb454"/><ellipse cx="-188.4" cy="-89.7" rx="26.2" ry="15.4" transform="rotate(211 -188.4 -89.7)" fill="#2fb454"/><circle cx="299.0" cy="-41.8" r="16.2" fill="#2fb454"/><circle cx="-210.2" cy="78.0" r="25.3" fill="#2fb454"/><circle cx="-73.5" cy="172.4" r="3.9" fill="#2fb454" opacity=".9"/><circle cx="297.3" cy="442.1" r="4.3" fill="#2fb454" opacity=".9"/><circle cx="152.2" cy="-177.1" r="4.9" fill="#2fb454" opacity=".9"/><circle cx="-230.6" cy="286.8" r="2.1" fill="#2fb454" opacity=".9"/><circle cx="357.0" cy="219.7" r="3.2" fill="#2fb454" opacity=".9"/><circle cx="-42.2" cy="-125.6" r="3.0" fill="#2fb454" opacity=".9"/><line x1="76.2" y1="116.4" x2="76.2" y2="280.8" stroke="#2fb454" stroke-width="17.4" stroke-linecap="round"/><circle cx="76.2" cy="280.8" r="13.0" fill="#2fb454"/></g></svg>`,',
  "  },",
  "  {",
  "    cx: 1810,",
  "    cy: 120,",
  "    delay: 0.08,",
  '    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1855.9 -54.9 C 1869.6 -65.4 1882.4 -61.6 1892.0 -57.1 C 1901.5 -52.6 1917.0 -46.3 1913.2 -28.0 C 1909.5 -9.7 1866.8 43.5 1869.4 52.7 C 1872.0 61.9 1915.4 29.1 1928.9 27.3 C 1942.4 25.4 1947.4 34.8 1950.5 41.4 C 1953.5 48.1 1956.0 57.9 1947.4 67.1 C 1938.7 76.3 1892.7 88.9 1898.8 96.6 C 1904.9 104.2 1968.1 105.6 1984.2 113.0 C 2000.3 120.3 1997.0 132.5 1995.3 140.6 C 1993.6 148.6 1990.7 160.4 1974.2 161.5 C 1957.7 162.6 1885.6 128.9 1896.3 147.2 C 1907.1 165.5 2018.7 240.6 2038.7 271.2 C 2058.7 301.8 2030.3 318.4 2016.3 330.8 C 2002.2 343.2 1983.0 371.8 1954.3 345.5 C 1925.6 319.1 1863.1 193.6 1844.1 172.8 C 1825.2 152.1 1844.9 210.7 1840.7 220.9 C 1836.5 231.1 1826.3 233.6 1819.0 233.8 C 1811.7 233.9 1802.3 228.3 1796.8 221.8 C 1791.2 215.2 1793.3 192.5 1785.7 194.4 C 1778.0 196.4 1761.8 227.6 1751.0 233.5 C 1740.2 239.4 1728.1 235.0 1721.1 229.7 C 1714.2 224.5 1705.8 214.8 1709.3 202.0 C 1712.9 189.2 1748.7 161.8 1742.4 152.9 C 1736.0 144.0 1686.2 153.3 1671.2 148.7 C 1656.2 144.1 1653.7 133.8 1652.6 125.4 C 1651.5 117.0 1650.0 104.5 1664.5 98.1 C 1679.0 91.8 1746.4 99.5 1739.5 87.3 C 1732.6 75.0 1642.5 41.9 1623.1 24.8 C 1603.7 7.6 1617.3 -5.8 1623.3 -15.5 C 1629.3 -25.3 1635.9 -42.5 1659.2 -33.7 C 1682.5 -25.0 1750.1 34.2 1763.3 37.0 C 1776.4 39.8 1739.7 -4.1 1738.1 -16.9 C 1736.5 -29.6 1746.7 -36.3 1753.8 -39.5 C 1761.0 -42.6 1771.8 -43.2 1781.1 -35.6 C 1790.4 -28.1 1797.3 9.2 1809.7 6.0 C 1822.2 2.7 1842.2 -44.4 1855.9 -54.9 Z" fill="#b55fc9"/><ellipse cx="1626.8" cy="-57.7" rx="27.9" ry="16.4" transform="rotate(220 1626.8 -57.7)" fill="#b55fc9"/><circle cx="2107.3" cy="82.8" r="10.9" fill="#b55fc9"/><circle cx="1675.9" cy="-231.4" r="10.2" fill="#b55fc9"/><circle cx="1501.9" cy="344.8" r="4.4" fill="#b55fc9" opacity=".9"/><circle cx="2130.4" cy="57.9" r="3.6" fill="#b55fc9" opacity=".9"/><circle cx="1673.9" cy="325.6" r="2.3" fill="#b55fc9" opacity=".9"/><circle cx="1621.0" cy="301.3" r="3.2" fill="#b55fc9" opacity=".9"/><circle cx="2146.4" cy="302.4" r="2.2" fill="#b55fc9" opacity=".9"/><circle cx="1558.5" cy="159.4" r="3.6" fill="#b55fc9" opacity=".9"/><circle cx="2216.9" cy="110.0" r="2.6" fill="#b55fc9" opacity=".9"/><circle cx="1519.1" cy="161.7" r="3.6" fill="#b55fc9" opacity=".9"/><circle cx="1485.0" cy="53.1" r="2.0" fill="#b55fc9" opacity=".9"/><line x1="1777.7" y1="137.6" x2="1777.7" y2="318.7" stroke="#b55fc9" stroke-width="16.9" stroke-linecap="round"/><circle cx="1777.7" cy="318.7" r="12.7" fill="#b55fc9"/></g></svg>`,',
  "  },",
  "  {",
  "    cx: 85,",
  "    cy: 990,",
  "    delay: 0.16,",
  '    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 87.4 852.4 C 94.6 841.1 110.6 841.9 120.2 844.3 C 129.9 846.7 145.5 850.8 145.4 866.8 C 145.4 882.8 113.8 929.7 120.1 940.2 C 126.4 950.6 169.0 928.3 183.2 929.6 C 197.3 930.8 201.6 939.8 204.7 947.5 C 207.9 955.1 211.0 967.2 202.0 975.4 C 193.0 983.6 147.9 990.9 151.0 996.7 C 154.0 1002.5 207.8 1002.9 220.5 1010.1 C 233.3 1017.3 229.7 1031.3 227.2 1039.9 C 224.8 1048.4 220.6 1060.5 205.7 1061.4 C 190.9 1062.3 143.8 1032.9 138.1 1045.3 C 132.5 1057.8 170.0 1116.2 171.6 1136.0 C 173.2 1155.8 157.7 1160.4 147.6 1164.4 C 137.4 1168.4 122.3 1176.9 110.7 1160.0 C 99.1 1143.1 89.9 1054.3 77.9 1063.0 C 66.0 1071.7 52.7 1186.2 39.0 1212.2 C 25.4 1238.3 7.7 1224.0 -3.9 1219.4 C -15.5 1214.9 -36.3 1212.5 -30.7 1185.2 C -25.2 1157.8 33.5 1071.5 29.6 1055.5 C 25.8 1039.5 -34.9 1088.0 -53.7 1089.2 C -72.6 1090.4 -79.3 1073.7 -83.6 1062.6 C -88.0 1051.5 -96.4 1033.4 -79.7 1022.8 C -63.0 1012.1 12.2 1003.5 16.8 998.8 C 21.3 994.2 -39.7 1001.0 -52.4 994.7 C -65.1 988.3 -61.9 970.7 -59.3 960.6 C -56.7 950.6 -49.9 935.6 -36.5 934.4 C -23.2 933.3 24.3 972.0 20.9 953.9 C 17.5 935.7 -49.7 854.1 -57.0 825.3 C -64.2 796.5 -37.7 788.2 -22.7 781.0 C -7.6 773.7 16.7 759.8 33.4 781.7 C 50.1 803.6 68.5 900.6 77.5 912.4 C 86.5 924.2 80.3 863.8 87.4 852.4 Z" fill="#f9a13b"/><ellipse cx="-209.8" cy="1111.8" rx="34.2" ry="20.1" transform="rotate(159 -209.8 1111.8)" fill="#f9a13b"/><circle cx="-114.1" cy="1231.4" r="21.1" fill="#f9a13b"/><circle cx="338.0" cy="801.2" r="21.6" fill="#f9a13b"/><ellipse cx="278.2" cy="877.9" rx="31.1" ry="18.3" transform="rotate(329 278.2 877.9)" fill="#f9a13b"/><circle cx="127.7" cy="1262.8" r="15.5" fill="#f9a13b"/><circle cx="-152.3" cy="978.2" r="4.0" fill="#f9a13b" opacity=".9"/><circle cx="39.0" cy="1160.1" r="3.1" fill="#f9a13b" opacity=".9"/><circle cx="255.3" cy="1035.8" r="4.8" fill="#f9a13b" opacity=".9"/><circle cx="310.8" cy="965.5" r="4.3" fill="#f9a13b" opacity=".9"/><circle cx="106.9" cy="1331.6" r="2.4" fill="#f9a13b" opacity=".9"/></g></svg>`,',
  "  },",
  "  {",
  "    cx: 1810,",
  "    cy: 985,",
  "    delay: 0.24,",
  '    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1802.9 1237.1 C 1792.0 1266.3 1773.7 1257.0 1761.4 1254.7 C 1749.0 1252.5 1727.9 1256.2 1728.8 1223.6 C 1729.7 1191.1 1770.5 1075.7 1767.0 1059.5 C 1763.5 1043.3 1723.5 1117.0 1707.8 1126.3 C 1692.1 1135.6 1679.9 1123.2 1672.5 1115.4 C 1665.2 1107.6 1655.0 1094.4 1663.7 1079.6 C 1672.4 1064.8 1727.6 1035.3 1724.7 1026.5 C 1721.8 1017.8 1662.4 1030.5 1646.2 1026.9 C 1629.9 1023.3 1628.1 1013.0 1627.2 1005.1 C 1626.4 997.3 1624.3 985.3 1641.0 979.8 C 1657.6 974.2 1730.3 982.8 1727.2 971.8 C 1724.0 960.7 1640.5 928.5 1622.3 913.3 C 1604.2 898.1 1613.9 888.3 1618.2 880.4 C 1622.5 872.5 1628.0 860.6 1648.0 866.0 C 1668.1 871.3 1729.6 915.3 1738.4 912.6 C 1747.3 910.0 1703.9 865.7 1701.0 850.1 C 1698.1 834.4 1711.4 823.8 1720.9 818.7 C 1730.4 813.6 1746.2 806.5 1758.0 819.3 C 1769.7 832.1 1781.7 899.6 1791.4 895.5 C 1801.2 891.5 1806.4 813.9 1816.7 795.1 C 1827.0 776.4 1842.4 780.7 1853.2 783.0 C 1864.0 785.2 1880.2 789.8 1881.7 808.8 C 1883.2 827.8 1854.7 891.9 1862.1 896.9 C 1869.5 902.0 1910.2 847.5 1926.2 839.0 C 1942.2 830.5 1951.7 839.6 1957.9 846.2 C 1964.0 852.7 1976.2 860.6 1963.2 878.2 C 1950.1 895.8 1873.9 945.1 1879.5 951.8 C 1885.0 958.6 1972.8 919.8 1996.5 918.8 C 2020.2 917.9 2019.6 935.7 2021.5 946.0 C 2023.4 956.2 2030.2 971.6 2007.9 980.3 C 1985.5 989.0 1893.8 989.7 1887.5 998.0 C 1881.1 1006.3 1955.5 1019.7 1969.9 1030.1 C 1984.3 1040.5 1977.6 1052.6 1974.0 1060.4 C 1970.4 1068.2 1965.9 1081.1 1948.3 1076.9 C 1930.6 1072.7 1873.8 1026.9 1868.1 1035.3 C 1862.3 1043.8 1909.0 1107.5 1913.9 1127.5 C 1918.8 1147.5 1905.5 1151.3 1897.4 1155.5 C 1889.2 1159.6 1876.8 1164.9 1865.0 1152.3 C 1853.2 1139.8 1836.8 1065.8 1826.4 1079.9 C 1816.1 1094.1 1813.7 1208.0 1802.9 1237.1 Z" fill="#ee1a80"/><circle cx="1979.5" cy="1136.1" r="13.4" fill="#ee1a80"/><ellipse cx="1624.0" cy="720.0" rx="45.2" ry="26.6" transform="rotate(235 1624.0 720.0)" fill="#ee1a80"/><circle cx="2057.9" cy="1004.2" r="10.8" fill="#ee1a80"/><circle cx="2040.1" cy="1079.1" r="21.4" fill="#ee1a80"/><circle cx="2053.5" cy="753.5" r="20.7" fill="#ee1a80"/><circle cx="1951.0" cy="708.8" r="3.4" fill="#ee1a80" opacity=".9"/><circle cx="1833.5" cy="1264.9" r="1.6" fill="#ee1a80" opacity=".9"/><circle cx="1643.9" cy="1149.4" r="4.6" fill="#ee1a80" opacity=".9"/><circle cx="1865.4" cy="1246.8" r="4.8" fill="#ee1a80" opacity=".9"/><circle cx="1875.0" cy="1194.4" r="2.3" fill="#ee1a80" opacity=".9"/><circle cx="1505.9" cy="1282.0" r="3.7" fill="#ee1a80" opacity=".9"/><circle cx="2137.3" cy="1016.8" r="1.7" fill="#ee1a80" opacity=".9"/><circle cx="2230.6" cy="894.4" r="3.2" fill="#ee1a80" opacity=".9"/><circle cx="1759.3" cy="605.4" r="4.6" fill="#ee1a80" opacity=".9"/></g></svg>`,',
  "  },",
  "  {",
  "    cx: 700,",
  "    cy: 35,",
  "    delay: 0.32,",
  '    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 781.4 21.0 C 787.2 25.4 786.5 33.5 785.2 38.8 C 783.8 44.1 779.5 50.8 773.3 52.6 C 767.1 54.3 749.6 43.9 747.7 49.1 C 745.9 54.2 761.1 75.4 762.0 83.5 C 763.0 91.7 757.6 95.6 753.4 97.9 C 749.2 100.2 742.7 103.1 736.7 97.5 C 730.7 91.8 720.4 60.5 717.6 64.2 C 714.8 68.0 723.4 109.2 719.8 119.9 C 716.3 130.6 703.7 129.2 696.4 128.2 C 689.0 127.3 677.7 124.7 675.8 114.2 C 673.9 103.7 695.8 62.1 684.9 65.1 C 673.9 68.1 627.0 122.7 610.0 132.2 C 592.9 141.8 587.9 129.0 582.7 122.6 C 577.6 116.2 565.9 108.9 579.1 94.0 C 592.2 79.0 653.4 44.1 661.8 32.8 C 670.2 21.5 635.8 30.5 629.3 26.4 C 622.8 22.2 622.0 13.6 622.7 7.8 C 623.5 2.0 625.5 -6.9 634.0 -8.4 C 642.5 -9.8 677.3 10.8 673.8 -0.8 C 670.3 -12.4 620.4 -60.3 613.1 -77.9 C 605.8 -95.6 621.7 -101.5 630.1 -106.8 C 638.5 -112.2 651.5 -123.3 663.5 -110.0 C 675.5 -96.6 695.2 -32.2 701.8 -26.7 C 708.4 -21.1 699.8 -67.1 703.1 -76.8 C 706.4 -86.4 715.9 -85.4 721.8 -84.8 C 727.7 -84.2 737.0 -83.5 738.3 -72.9 C 739.7 -62.4 725.0 -27.8 729.8 -21.5 C 734.6 -15.1 758.3 -33.9 767.0 -34.9 C 775.6 -35.8 779.2 -31.1 781.8 -27.0 C 784.5 -22.9 788.2 -16.8 783.0 -10.3 C 777.7 -3.7 750.6 6.9 750.4 12.2 C 750.1 17.4 775.6 16.6 781.4 21.0 Z" fill="#4757c4"/><ellipse cx="622.6" cy="129.6" rx="21.0" ry="12.4" transform="rotate(129 622.6 129.6)" fill="#4757c4"/><circle cx="518.5" cy="91.7" r="11.7" fill="#4757c4"/><circle cx="595.1" cy="-18.9" r="9.7" fill="#4757c4"/><circle cx="644.8" cy="177.5" r="3.9" fill="#4757c4" opacity=".9"/><circle cx="831.1" cy="-143.1" r="4.5" fill="#4757c4" opacity=".9"/><circle cx="671.1" cy="-107.6" r="4.0" fill="#4757c4" opacity=".9"/><circle cx="672.2" cy="-153.1" r="2.4" fill="#4757c4" opacity=".9"/><circle cx="798.7" cy="115.1" r="2.9" fill="#4757c4" opacity=".9"/><circle cx="604.9" cy="-141.8" r="2.8" fill="#4757c4" opacity=".9"/><circle cx="807.7" cy="-151.7" r="3.2" fill="#4757c4" opacity=".9"/></g></svg>`,',
  "  },",
  "  {",
  "    cx: 1340,",
  "    cy: 1055,",
  "    delay: 0.4,",
  '    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1325.3 977.2 C 1330.2 970.9 1340.4 970.5 1347.1 971.8 C 1353.8 973.1 1362.0 978.5 1365.2 985.1 C 1368.5 991.7 1356.7 1019.9 1366.6 1011.4 C 1376.5 1002.9 1408.9 944.0 1424.6 933.8 C 1440.2 923.6 1453.1 941.0 1460.6 950.2 C 1468.1 959.3 1482.1 972.8 1469.4 988.7 C 1456.8 1004.6 1390.6 1033.6 1384.6 1045.5 C 1378.7 1057.4 1424.7 1053.9 1433.9 1060.3 C 1443.0 1066.7 1441.3 1076.9 1439.5 1083.9 C 1437.8 1090.8 1433.7 1099.7 1423.4 1102.0 C 1413.0 1104.2 1382.6 1086.3 1377.4 1097.2 C 1372.1 1108.2 1392.7 1152.4 1391.9 1167.5 C 1391.1 1182.5 1380.5 1185.2 1372.7 1187.7 C 1365.0 1190.2 1354.2 1195.5 1345.3 1182.4 C 1336.4 1169.4 1330.0 1114.5 1319.5 1109.6 C 1308.9 1104.8 1292.2 1146.6 1282.1 1153.2 C 1271.9 1159.9 1264.1 1153.8 1258.7 1149.6 C 1253.2 1145.4 1245.4 1139.6 1249.2 1127.9 C 1253.0 1116.2 1279.6 1086.5 1281.4 1079.2 C 1283.3 1071.8 1265.4 1085.6 1260.1 1083.8 C 1254.7 1082.1 1250.1 1074.1 1249.3 1068.7 C 1248.4 1063.2 1249.2 1055.9 1255.1 1051.0 C 1261.1 1046.2 1288.4 1048.0 1285.1 1039.6 C 1281.7 1031.2 1241.7 1012.0 1235.2 1000.5 C 1228.7 989.1 1239.3 977.7 1246.1 971.0 C 1252.9 964.3 1263.9 954.0 1275.8 960.4 C 1287.8 966.9 1309.7 1006.8 1317.9 1009.6 C 1326.1 1012.4 1320.4 983.5 1325.3 977.2 Z" fill="#16b9ea"/><circle cx="1387.2" cy="919.5" r="10.1" fill="#16b9ea"/><ellipse cx="1176.8" cy="1123.8" rx="16.0" ry="9.4" transform="rotate(156 1176.8 1123.8)" fill="#16b9ea"/><circle cx="1473.3" cy="1108.7" r="15.1" fill="#16b9ea"/><circle cx="1196.4" cy="1136.3" r="14.1" fill="#16b9ea"/><ellipse cx="1387.9" cy="1243.9" rx="19.8" ry="11.6" transform="rotate(73 1387.9 1243.9)" fill="#16b9ea"/><circle cx="1177.5" cy="996.8" r="2.0" fill="#16b9ea" opacity=".9"/><circle cx="1535.6" cy="1106.4" r="1.9" fill="#16b9ea" opacity=".9"/><circle cx="1378.6" cy="1200.8" r="4.5" fill="#16b9ea" opacity=".9"/><circle cx="1481.9" cy="881.1" r="4.4" fill="#16b9ea" opacity=".9"/><circle cx="1140.3" cy="1180.2" r="2.7" fill="#16b9ea" opacity=".9"/></g></svg>`,',
  "  },",
  "  {",
  "    cx: 25,",
  "    cy: 560,",
  "    delay: 0.48,",
  '    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M -77.5 545.3 C -84.2 539.4 -83.4 533.5 -81.9 529.0 C -80.5 524.5 -76.9 519.4 -68.9 518.2 C -60.9 517.1 -31.2 531.5 -33.9 522.2 C -36.6 513.0 -78.3 476.7 -85.3 462.7 C -92.2 448.7 -81.5 442.7 -75.5 438.3 C -69.5 433.9 -62.2 423.3 -49.3 436.2 C -36.3 449.1 -6.3 509.4 2.3 515.9 C 10.9 522.3 -0.0 483.0 2.3 474.8 C 4.6 466.6 11.6 466.5 16.2 466.6 C 20.7 466.7 27.0 467.9 29.6 475.5 C 32.2 483.1 25.8 510.5 31.8 512.3 C 37.8 514.1 56.9 489.5 65.8 486.3 C 74.7 483.0 81.1 488.6 85.2 493.0 C 89.3 497.4 94.2 505.2 90.5 512.9 C 86.7 520.6 57.6 537.4 62.8 539.1 C 68.1 540.8 109.8 522.6 122.1 523.2 C 134.4 523.9 135.9 535.8 136.8 543.0 C 137.8 550.1 139.8 561.7 127.8 565.9 C 115.8 570.1 71.6 562.7 64.9 568.1 C 58.2 573.6 84.0 590.8 87.6 598.4 C 91.2 606.0 89.1 610.2 86.6 613.6 C 84.0 617.1 80.3 621.1 72.3 619.0 C 64.3 616.9 36.9 582.6 38.4 600.9 C 40.0 619.2 78.5 703.4 81.4 728.7 C 84.4 754.1 66.0 750.9 56.3 753.0 C 46.6 755.1 31.1 765.6 23.3 741.5 C 15.5 717.5 16.4 623.8 9.4 608.7 C 2.4 593.7 -10.9 644.1 -18.7 651.3 C -26.6 658.5 -33.1 654.6 -37.9 651.9 C -42.6 649.3 -49.9 646.0 -47.4 635.4 C -44.9 624.7 -21.4 593.4 -22.8 588.0 C -24.2 582.6 -48.1 601.7 -55.6 602.9 C -63.2 604.1 -66.2 598.7 -67.9 595.0 C -69.5 591.3 -69.7 585.7 -65.4 580.6 C -61.0 575.5 -39.7 570.1 -41.7 564.3 C -43.7 558.4 -70.8 551.2 -77.5 545.3 Z" fill="#2fb454"/><circle cx="4.0" cy="396.7" r="6.4" fill="#2fb454"/><ellipse cx="33.7" cy="378.7" rx="17.4" ry="10.2" transform="rotate(276 33.7 378.7)" fill="#2fb454"/><circle cx="233.5" cy="587.3" r="10.3" fill="#2fb454"/><circle cx="68.3" cy="700.0" r="13.1" fill="#2fb454"/><circle cx="-47.6" cy="343.6" r="15.6" fill="#2fb454"/><circle cx="-87.3" cy="626.1" r="3.4" fill="#2fb454" opacity=".9"/><circle cx="157.5" cy="531.4" r="2.7" fill="#2fb454" opacity=".9"/><circle cx="-127.4" cy="536.4" r="2.7" fill="#2fb454" opacity=".9"/><circle cx="-116.0" cy="452.3" r="3.3" fill="#2fb454" opacity=".9"/><circle cx="73.8" cy="321.0" r="4.8" fill="#2fb454" opacity=".9"/><circle cx="143.6" cy="710.5" r="2.1" fill="#2fb454" opacity=".9"/><circle cx="-10.4" cy="356.3" r="2.2" fill="#2fb454" opacity=".9"/></g></svg>`,',
  "  },",
  "  {",
  "    cx: 1905,",
  "    cy: 540,",
  "    delay: 0.56,",
  '    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1979.9 564.6 C 1984.7 571.7 1981.5 576.8 1978.9 580.6 C 1976.4 584.4 1972.4 590.4 1964.4 587.6 C 1956.5 584.7 1928.1 552.5 1931.4 563.5 C 1934.8 574.6 1979.4 634.5 1984.5 653.8 C 1989.6 673.0 1971.3 675.4 1962.0 678.9 C 1952.7 682.4 1937.2 690.5 1928.6 674.7 C 1919.9 658.8 1916.4 591.3 1910.1 583.8 C 1903.7 576.3 1896.6 621.1 1890.5 629.5 C 1884.4 637.9 1878.3 635.7 1873.7 634.1 C 1869.1 632.6 1862.2 631.8 1862.9 620.4 C 1863.6 609.1 1882.8 569.9 1877.8 566.1 C 1872.8 562.3 1843.6 594.2 1833.0 597.5 C 1822.4 600.7 1817.3 591.4 1814.0 585.7 C 1810.8 580.0 1804.7 571.1 1813.4 563.4 C 1822.1 555.6 1866.3 545.9 1866.4 539.0 C 1866.5 532.1 1823.4 527.4 1813.8 521.8 C 1804.2 516.2 1807.4 510.0 1808.7 505.4 C 1809.9 500.7 1810.8 493.0 1821.5 493.8 C 1832.1 494.5 1866.9 510.6 1872.4 509.9 C 1878.0 509.2 1856.9 495.0 1854.6 489.4 C 1852.3 483.8 1855.9 479.1 1858.9 476.6 C 1861.8 474.1 1867.2 472.2 1872.1 474.2 C 1877.1 476.2 1885.2 495.5 1888.4 488.8 C 1891.7 482.0 1887.7 444.6 1891.8 433.8 C 1895.9 423.0 1906.1 423.7 1913.0 424.1 C 1919.9 424.4 1931.1 425.1 1933.1 436.0 C 1935.0 446.9 1918.0 491.4 1924.8 489.4 C 1931.5 487.4 1961.0 433.9 1973.6 424.1 C 1986.2 414.3 1994.4 425.1 2000.3 430.6 C 2006.2 436.0 2018.5 442.5 2009.1 456.6 C 1999.6 470.8 1947.8 508.0 1943.5 515.4 C 1939.1 522.8 1974.5 501.4 1982.9 501.0 C 1991.4 500.6 1993.1 508.4 1994.1 512.9 C 1995.2 517.5 1996.3 524.4 1989.0 528.5 C 1981.7 532.6 1951.9 531.6 1950.4 537.6 C 1948.9 543.6 1975.2 557.4 1979.9 564.6 Z" fill="#b55fc9"/><circle cx="2048.5" cy="589.7" r="8.5" fill="#b55fc9"/><circle cx="1867.0" cy="712.6" r="14.0" fill="#b55fc9"/><circle cx="2055.6" cy="650.0" r="9.4" fill="#b55fc9"/><circle cx="1815.3" cy="472.9" r="3.4" fill="#b55fc9" opacity=".9"/><circle cx="2075.3" cy="564.9" r="4.8" fill="#b55fc9" opacity=".9"/><circle cx="2021.0" cy="395.0" r="3.9" fill="#b55fc9" opacity=".9"/><circle cx="1958.8" cy="365.4" r="4.0" fill="#b55fc9" opacity=".9"/><circle cx="1754.3" cy="622.1" r="3.7" fill="#b55fc9" opacity=".9"/></g></svg>`,',
  "  },",
  "  {",
  "    cx: 1275,",
  "    cy: 45,",
  "    delay: 0.64,",
  '    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1195.1 154.6 C 1179.2 163.8 1170.5 150.4 1163.8 143.1 C 1157.0 135.9 1143.1 125.2 1154.9 110.9 C 1166.7 96.6 1229.1 66.5 1234.7 57.3 C 1240.3 48.2 1197.6 58.9 1188.3 56.0 C 1179.1 53.0 1179.3 45.0 1179.3 39.6 C 1179.4 34.2 1181.3 26.7 1188.7 23.4 C 1196.0 20.2 1221.9 24.6 1223.5 19.9 C 1225.1 15.3 1202.0 2.3 1198.3 -4.7 C 1194.6 -11.7 1198.0 -18.3 1201.3 -22.1 C 1204.6 -26.0 1209.8 -30.9 1218.1 -27.9 C 1226.3 -24.8 1246.8 9.3 1250.8 -3.6 C 1254.8 -16.6 1239.3 -85.6 1242.0 -105.3 C 1244.7 -125.0 1258.5 -121.4 1267.2 -121.8 C 1275.8 -122.3 1289.4 -127.6 1293.8 -107.8 C 1298.2 -88.1 1289.6 -12.5 1293.3 -3.4 C 1297.1 5.8 1308.6 -45.0 1316.2 -52.9 C 1323.8 -60.7 1333.4 -54.1 1338.9 -50.2 C 1344.3 -46.4 1352.8 -40.9 1349.0 -29.8 C 1345.1 -18.7 1311.2 7.2 1315.8 16.6 C 1320.3 25.9 1364.4 21.4 1376.1 26.1 C 1387.8 30.8 1386.2 38.6 1385.9 44.7 C 1385.7 50.8 1384.9 59.1 1374.8 62.5 C 1364.6 65.9 1329.0 62.5 1325.0 65.2 C 1320.9 67.8 1346.7 73.3 1350.7 78.3 C 1354.6 83.3 1351.7 91.4 1348.8 95.3 C 1345.9 99.3 1340.6 103.5 1333.0 102.0 C 1325.5 100.6 1309.3 80.2 1303.6 86.4 C 1297.9 92.6 1302.7 128.4 1298.9 139.1 C 1295.1 149.8 1287.1 150.3 1281.0 150.6 C 1274.8 151.0 1265.6 151.6 1261.9 141.1 C 1258.3 130.6 1270.4 85.5 1259.3 87.7 C 1248.1 90.0 1211.1 145.4 1195.1 154.6 Z" fill="#f9a13b"/><circle cx="1121.2" cy="152.3" r="8.6" fill="#f9a13b"/><ellipse cx="1135.4" cy="157.0" rx="10.4" ry="6.1" transform="rotate(140 1135.4 157.0)" fill="#f9a13b"/><circle cx="1387.0" cy="108.1" r="7.4" fill="#f9a13b"/><circle cx="1264.3" cy="192.9" r="11.1" fill="#f9a13b"/><circle cx="1426.2" cy="202.3" r="3.0" fill="#f9a13b" opacity=".9"/><circle cx="1266.9" cy="-89.1" r="2.7" fill="#f9a13b" opacity=".9"/><circle cx="1393.0" cy="32.5" r="4.3" fill="#f9a13b" opacity=".9"/><circle cx="1296.3" cy="-104.8" r="2.8" fill="#f9a13b" opacity=".9"/><circle cx="1212.8" cy="-104.8" r="3.6" fill="#f9a13b" opacity=".9"/><circle cx="1223.1" cy="160.4" r="3.5" fill="#f9a13b" opacity=".9"/><circle cx="1297.0" cy="186.3" r="2.5" fill="#f9a13b" opacity=".9"/></g></svg>`,',
  "  },",
  "];",
  "",
  "let paintSplashBaseImg: HTMLImageElement | null = null;",
  "let paintSplashSplatImgs: (HTMLImageElement | null)[] = [];",
  "let paintSplashLoading = false;",
  "",
  "function loadSvgAsImage(svgText: string, onLoad?: () => void): HTMLImageElement | null {",
  '  if (typeof window === "undefined") return null;',
  '  const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });',
  "  const url = URL.createObjectURL(blob);",
  "  const img = new Image();",
  "  img.onload = () => {",
  "    URL.revokeObjectURL(url);",
  "    onLoad?.();",
  "  };",
  "  img.onerror = () => {",
  "    URL.revokeObjectURL(url);",
  "  };",
  "  img.src = url;",
  "  return img;",
  "}",
  "",
  "function ensurePaintSplashAssets(onLoad?: () => void): boolean {",
  '  if (typeof window === "undefined") return false;',
  "  if (!paintSplashLoading) {",
  "    paintSplashLoading = true;",
  "    paintSplashBaseImg = loadSvgAsImage(PAINT_SPLASH_BASE_SVG, onLoad);",
  "    paintSplashSplatImgs = PAINT_SPLASH_GROUPS.map((g) => loadSvgAsImage(g.svg, onLoad));",
  "  }",
  "  return Boolean(paintSplashBaseImg && paintSplashBaseImg.complete && paintSplashBaseImg.naturalWidth > 0);",
  "}",
  "",
  "function drawPaintSplashScene(",
  "  ctx: CanvasRenderingContext2D,",
  "  w: number,",
  "  h: number,",
  "  t: number,",
  "  transparentBg: boolean",
  ") {",
  "  ensurePaintSplashAssets();",
  "",
  "  const svgW = 1920;",
  "  const svgH = 1080;",
  "  const scale = Math.max(w / svgW, h / svgH);",
  "  const drawW = svgW * scale;",
  "  const drawH = svgH * scale;",
  "  const offsetX = (w - drawW) / 2;",
  "  const offsetY = (h - drawH) / 2;",
  "",
  "  ctx.save();",
  "  if (!transparentBg) {",
  '    ctx.fillStyle = "#171a2e";',
  "    ctx.fillRect(0, 0, w, h);",
  "  }",
  "",
  "  if (paintSplashBaseImg && paintSplashBaseImg.complete && paintSplashBaseImg.naturalWidth > 0) {",
  "    ctx.drawImage(paintSplashBaseImg, offsetX, offsetY, drawW, drawH);",
  "  }",
  "",
  "  // Animación pop escalonada en las manchas de pintura + leve respiración",
  "  PAINT_SPLASH_GROUPS.forEach((grp, idx) => {",
  "    const img = paintSplashSplatImgs[idx];",
  "    if (!img || !img.complete || img.naturalWidth === 0) return;",
  "",
  "    const localT = Math.max(0, t - grp.delay);",
  "    const popProgress = clamp(localT / 0.48, 0, 1);",
  "    const popScale = easeOutBack(popProgress);",
  "    const breath = popProgress >= 1 ? 1 + Math.sin(t * 1.4 + idx * 0.9) * 0.015 : 1;",
  "    const finalScale = Math.max(0.001, popScale * breath);",
  "",
  "    const pivotX = offsetX + grp.cx * scale;",
  "    const pivotY = offsetY + grp.cy * scale;",
  "",
  "    ctx.save();",
  "    ctx.globalAlpha = clamp(popProgress * 1.6, 0, 1);",
  "    ctx.translate(pivotX, pivotY);",
  "    ctx.scale(finalScale, finalScale);",
  "    ctx.translate(-pivotX, -pivotY);",
  "    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);",
  "    ctx.restore();",
  "  });",
  "",
  "  ctx.restore();",
  "}",
].join("\n");

const targetAnchor = "// Exact palm silhouette supplied by the user as SVG (original viewBox 374x581).";
if (!code.includes(targetAnchor)) {
  console.error("❌ No se encontró el ancla para insertar los helpers de Paint Splash.");
  process.exit(1);
}
code = code.replace(targetAnchor, `${paintSplashHelpers}\n\n${targetAnchor}`);

// 3. Evitar que drawPresetDetailLayer dibuje partículas pesadas encima de paint-splash
code = code.replace(
  'if (preset.id === "space-journey") return;',
  'if (preset.id === "space-journey" || preset.id === "paint-splash") return;'
);

// 4. Reemplazar el case "paint-splash" en drawPresetBackdrop
const oldPaintCase = `    case "paint-splash":
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      PARTICLES.slice(0, 20).forEach((p, idx) => {
        const sx = p.x * w;
        const sy = p.y * h;
        const sr = minDim * (0.04 + (idx % 5) * 0.025);
        ctx.fillStyle = \`\${idx % 2 === 0 ? primary : secondary}44\`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      break;`;

const newPaintCase = `    case "paint-splash":
      drawPaintSplashScene(ctx, w, h, t, transparentBg);
      break;`;

if (!code.includes(oldPaintCase)) {
  console.error("❌ No se encontró el bloque case 'paint-splash' en drawPresetBackdrop.");
  process.exit(1);
}
code = code.replace(oldPaintCase, newPaintCase);

// 5. Precargar las imágenes SVG en PresetThumbnail y OpeningStudio
code = code.replace(
  `    if (preset.id === "space-journey" && !getSpaceJourneyImage(() => setSvgTick((n) => n + 1))) {
      // Espera al callback onload para redibujar la miniatura
    }`,
  `    if (preset.id === "space-journey" && !getSpaceJourneyImage(() => setSvgTick((n) => n + 1))) {
      // Espera al callback onload para redibujar la miniatura
    }
    if (preset.id === "paint-splash" && !ensurePaintSplashAssets(() => setSvgTick((n) => n + 1))) {
      // Espera al callback onload para redibujar la miniatura
    }`
);

code = code.replace(
  `  useEffect(() => {
    getSpaceJourneyImage(() => setSpaceSvgReady((n) => n + 1));
  }, []);`,
  `  useEffect(() => {
    getSpaceJourneyImage(() => setSpaceSvgReady((n) => n + 1));
    ensurePaintSplashAssets(() => setSpaceSvgReady((n) => n + 1));
  }, []);`
);

// 6. Ajustar bgTop / bgBottom del preset paint-splash en PRESETS al #171a2e de tu SVG
code = code.replace(
  '{ id: "paint-splash", name: "Paint Splash", subtitle: "Intro con salpicaduras", primary: "#22d3ee", secondary: "#d946ef", bgTop: "#050814", bgBottom: "#180a29", font: "Impact", skewDeg: -5 },',
  '{ id: "paint-splash", name: "Paint Splash", subtitle: "Intro con salpicaduras", primary: "#22d3ee", secondary: "#ee1a80", bgTop: "#171a2e", bgBottom: "#171a2e", font: "Impact", skewDeg: -5 },'
);

fs.writeFileSync(targetPath, code, "utf8");
console.log("✅ Parche aplicado correctamente en " + path.resolve(targetPath));