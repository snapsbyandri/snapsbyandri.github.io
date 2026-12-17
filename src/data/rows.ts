interface Shape {
  aspect: number;
}

const ROW_SIZES = [2, 3, 4];
const TARGET_ASPECT = 3.35;

export function desktopRows<Photo extends Shape>(photos: Photo[]): Photo[][] {
  if (photos.length === 1) return [photos];

  const best: { cost: number; rows: Photo[][] }[] = [{ cost: 0, rows: [] }];
  for (let end = 1; end <= photos.length; end++) {
    best[end] = { cost: Infinity, rows: [] };
    for (const size of ROW_SIZES.filter((size) => size <= end)) {
      const row = photos.slice(end - size, end);
      const aspect = row.reduce((sum, photo) => sum + photo.aspect, 0);
      const before = best[end - size];
      const cost = before.cost + (aspect - TARGET_ASPECT) ** 2;
      if (cost < best[end].cost) best[end] = { cost, rows: [...before.rows, row] };
    }
  }
  return best[photos.length].rows;
}

export function mobileRows<Photo extends Shape>(photos: Photo[]): Photo[][] {
  const rows: Photo[][] = [];
  let halfRow: Photo[] | undefined;
  for (const photo of photos) {
    if (photo.aspect >= 1) {
      rows.push([photo]);
    } else if (halfRow) {
      halfRow.push(photo);
      halfRow = undefined;
    } else {
      halfRow = [photo];
      rows.push(halfRow);
    }
  }
  return rows;
}
