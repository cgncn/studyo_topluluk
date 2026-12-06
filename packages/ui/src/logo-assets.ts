import white from './assets/el-izi-beyaz.png';
import ink from './assets/el-izi-derin-su.png';
import vermilion from './assets/el-izi-vermilyon.png';

/**
 * The only file that knows where the handprint images live. Temporary concept PNGs from
 * docs/design-system/assets/Logos; replace these three imports when the final SVG arrives.
 */
export const MARK_SRC = { vermilion, white, ink } as const;
