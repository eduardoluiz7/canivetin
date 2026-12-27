/**
 * Orientação gravada no EXIF de um JPG, de 1 a 8 (1 = já está em pé).
 * Celular costuma salvar a foto deitada e só anotar o giro. O navegador respeita a anotação,
 * mas o leitor de PDF não.
 */
export function orientacaoJpeg(bytes: Uint8Array): number {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return 1;
  let p = 2;
  while (p + 4 <= v.byteLength) {
    const marcador = v.getUint16(p);
    // Depois do início dos dados da imagem (FFDA) não há mais cabeçalho.
    if (marcador >> 8 !== 0xff || marcador === 0xffda) return 1;
    const fim = p + 2 + v.getUint16(p + 2);
    if (fim > v.byteLength) return 1;
    // "Exif\0\0" e, em seguida, um bloco TIFF.
    if (marcador === 0xffe1 && fim >= p + 18 && v.getUint32(p + 4) === 0x45786966) {
      const tiff = p + 10;
      const le = v.getUint16(tiff) === 0x4949;
      const ifd = tiff + v.getUint32(tiff + 4, le);
      if (ifd + 2 > fim) return 1;
      const total = v.getUint16(ifd, le);
      for (let i = 0; i < total; i++) {
        const item = ifd + 2 + i * 12;
        if (item + 12 > fim) return 1;
        if (v.getUint16(item, le) === 0x0112) {
          const o = v.getUint16(item + 8, le);
          return o >= 1 && o <= 8 ? o : 1;
        }
      }
      return 1;
    }
    p = fim;
  }
  return 1;
}
