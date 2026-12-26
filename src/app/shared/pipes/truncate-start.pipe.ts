import { Pipe, PipeTransform } from '@angular/core';
import { truncateStart } from '../helpers/string.helpers';

/**
 * Truncate a string to its last `limit` characters with a leading ellipsis (e.g.
 * '…officedocument' / '…4f45868167'), keeping the TAIL. The counterpart to TruncatePipe, which
 * trims the end. Delegates to string.helpers.truncateStart so the logic has one tested home.
 *
 * Usage: {{ value | truncateStart:10 }}
 */
@Pipe({
  name: 'truncateStart',
})
export class TruncateStartPipe implements PipeTransform {
  transform(value: string | null | undefined, limit = 10, ellipsis = '…'): string {
    return truncateStart(value, limit, ellipsis);
  }
}
